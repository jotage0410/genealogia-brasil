"""O site das famílias: entrar, cadastrar, ver a árvore e pedir uma explicação à IA.

Quem decide se a pessoa pode é o banco (as funções web_ de banco/tabelas.sql). Aqui só se mostra o que ele devolve.
Rodar no computador: GENEALOGIA_SITE_DATABASE_URL=... flask --app site/app run
"""
import hashlib
import json
import os
import re
import secrets
import sys
import tempfile
import uuid
from pathlib import Path

import psycopg
from flask import Flask, Response, abort, g, redirect, render_template, request, url_for
from psycopg.types.json import Jsonb

AQUI = Path(__file__).resolve().parent
ARVORE = AQUI / 'arvore' if (AQUI / 'arvore').is_dir() else AQUI.parent / 'ferramentas' / 'arvore'  # na Vercel, publicar.py copia para cá
sys.path[:0] = [str(AQUI), str(ARVORE)]
import fichas  # noqa: E402
import ia  # noqa: E402
import monta  # noqa: E402

app = Flask(__name__)
app.config.update(MAX_CONTENT_LENGTH=4_400_000, MAX_FORM_MEMORY_SIZE=2_000_000, MAX_FORM_PARTS=5000)
app.jinja_env.globals.update(F=fichas, IA=ia.PROVEDORES)
app.jinja_env.filters['ops'] = lambda l, k, n: sorted(((x[k], x.get(n) or x[k]) for x in l), key=lambda y: fichas.slug(str(y[1])))
app.jinja_env.filters['pares'] = lambda l: [(x, x) for x in l]
COOKIE = 'genealogia'
DIAS = 30


# ---------- banco ----------

class Nega(Exception):
    def __init__(self, codigo, texto):
        super().__init__(texto)
        self.codigo, self.texto = codigo, texto


def banco():
    if 'banco' not in g:
        url = os.environ.get('GENEALOGIA_SITE_DATABASE_URL')
        if not url:
            raise Nega(503, 'O site ainda não foi ligado ao banco.')
        # prepare_threshold=None: o pooler do Supabase não guarda comando preparado
        g.banco = psycopg.connect(url, autocommit=True, prepare_threshold=None, connect_timeout=8, **({} if 'sslmode=' in url or 'host=/' in url else {'sslmode': 'require'}))
    return g.banco


@app.teardown_appcontext
def fecha(_):
    if b := g.pop('banco', None):
        b.close()


def chama(funcao, *a, tabela=False):
    marcas = ', '.join(['%s'] * len(a))
    try:
        r = banco().execute(f'select {"* from " if tabela else ""}genealogia.{funcao}({marcas})', [Jsonb(x) if isinstance(x, dict) else x for x in a]).fetchone()
        return r if tabela else r[0]
    except psycopg.Error as e:
        if (e.sqlstate or '').startswith('GN'):
            raise Nega(int(e.sqlstate[2:]), e.diag.message_primary) from None
        app.logger.error('banco: %s em %s', e.sqlstate or type(e).__name__, funcao)  # sem a mensagem: ela pode trazer dado da família
        raise Nega(503, 'O banco não respondeu. Tente de novo daqui a pouco.') from None


# ---------- segurança ----------

@app.before_request
def antes():
    g.nonce = secrets.token_urlsafe(16)
    if request.method == 'POST':
        origem = request.headers.get('Origin')
        if origem not in (f'https://{request.host}', f'http://{request.host}'):
            abort(403)


@app.after_request
def depois(r):
    r.headers.setdefault('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; "
                         "frame-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
    r.headers['X-Content-Type-Options'] = 'nosniff'
    r.headers['Referrer-Policy'] = 'same-origin'
    r.headers['X-Robots-Tag'] = 'noindex, nofollow'
    r.headers.setdefault('Cache-Control', 'private, no-store')
    return r


def prova(senha, sal):
    return hashlib.scrypt(senha.encode(), salt=bytes.fromhex(sal), n=2**15, r=8, p=1, maxmem=2**26, dklen=32).hex()


def nova_senha(campo='senha'):
    s = request.form.get(campo) or ''
    if not 10 <= len(s) <= 200:
        raise fichas.Falta('A senha precisa ter pelo menos 10 letras ou números. Uma frase curta serve bem.')
    sal = secrets.token_hex(16)
    return sal, prova(s, sal)


def sessao():
    return request.cookies.get(COOKIE) or ''


def eu():
    if 'eu' not in g:
        if not sessao():
            raise Nega(401, 'Entre para continuar.')
        g.eu = chama('web_eu', sessao())
    return g.eu


def entra(token, destino):
    r = redirect(destino)
    r.set_cookie(COOKIE, token, max_age=DIAS * 86400, httponly=True, samesite='Lax', secure=request.is_secure or request.headers.get('X-Forwarded-Proto') == 'https')
    return r


def avisa(texto, tipo='ok'):
    """O recado vai no endereço seguinte, em um cookie curto que a próxima página apaga."""
    g.recado = (tipo, texto)


def vai(destino):
    r = redirect(destino, 303)
    if 'recado' in g:
        r.set_cookie('recado', json.dumps(g.recado).encode().hex(), max_age=60, httponly=True, samesite='Lax')
    return r


def pagina(nome, _status=200, **k):
    recado = None
    if c := request.cookies.get('recado'):
        try:
            recado = json.loads(bytes.fromhex(c))
        except ValueError:
            pass
    k.setdefault('erro', None)
    r = app.make_response((render_template(nome, recado=recado, **k), _status))
    if c:
        r.delete_cookie('recado')
    return r


def familia(slug):
    """O começo de toda página de família: quem é a pessoa e qual família. O banco confere de novo em cada chamada."""
    f = next((x for x in eu()['familias'] if x['slug'] == slug), None)
    if not f:
        raise Nega(404, 'Não achei essa família.')
    return f


@app.errorhandler(Nega)
def negou(e):
    if e.codigo == 401:
        if request.path.endswith('/foto'):
            return {'erro': e.texto}, 401
        r = redirect(url_for('entrar', volta=request.path if request.method == 'GET' and request.path != '/' else None))
        r.delete_cookie(COOKIE)
        return r
    if request.path.endswith('/foto'):
        return {'erro': e.texto}, e.codigo
    return pagina('recado.html', e.codigo, titulo='Não deu certo', texto=e.texto)


@app.errorhandler(404)
def nao_achei(_):
    return pagina('recado.html', 404, titulo='Página não encontrada', texto='O endereço pode ter mudado.')


@app.errorhandler(403)
def proibido(_):
    return pagina('recado.html', 403, titulo='Pedido recusado', texto='Abra a página de novo e repita.')


@app.errorhandler(413)
def grande(_):
    return ({'erro': 'A foto é grande demais.'}, 413) if request.path.endswith('/foto') else pagina('recado.html', 413, titulo='Texto grande demais', texto='Divida em partes.')


@app.errorhandler(500)
def quebrou(_):
    return pagina('recado.html', 500, titulo='Algo deu errado', texto='O erro ficou registrado. Tente de novo daqui a pouco.')


# ---------- entrar ----------

def volta_segura(v):
    return v if v and re.fullmatch(r'/(?!/)[\w/.-]*', v) else '/'


@app.route('/entrar', methods=['GET', 'POST'])
def entrar():
    erro, email = None, ''
    if request.method == 'POST':
        email, senha = (request.form.get('email') or '').strip()[:200], (request.form.get('senha') or '')[:200]
        ip = (request.headers.get('X-Real-Ip') or request.remote_addr or '?')[:60]
        sal = chama('web_sal', email)
        # e-mail sem conta também faz a conta toda, para o tempo da resposta não contar quem tem conta
        token = chama('web_entrar', email, prova(senha, sal or '00' * 16), ip)
        if token:
            return entra(token, volta_segura(request.form.get('volta')))
        erro = 'E-mail ou senha não conferem.'
    return pagina('entrar.html', 401 if erro else 200, erro=erro, email=email, volta=volta_segura(request.values.get('volta')))


@app.post('/sair')
def sair():
    if sessao():
        chama('web_sair', sessao())
    r = redirect(url_for('entrar'), 303)
    r.delete_cookie(COOKIE)
    return r


def endereco_do_convite(token):
    return url_for('convite', token=token, _external=True, _scheme='https' if request.headers.get('X-Forwarded-Proto') == 'https' else request.scheme)


@app.route('/convite/<token>', methods=['GET', 'POST'])
def convite(token):
    c = chama('web_convite', token)
    if not c:
        return pagina('recado.html', 410, titulo='Este link não vale mais', texto='Ele já foi usado ou passou dos 7 dias. Peça outro a quem mandou.')
    logado = None
    if sessao() and c['tipo'] in ('familia', 'nova'):
        try:
            logado = eu()
        except Nega:
            pass
    erro = None
    if request.method == 'POST':
        try:
            titulo = ' '.join((request.form.get('titulo') or '').split())[:120]
            if c['tipo'] == 'nova' and not titulo:
                raise fichas.Falta('Dê um nome para a família.')
            if logado and request.form.get('usar') == 'conta' and c['tipo'] == 'nova':
                avisa('Família criada. Comece pela pessoa de onde a árvore parte.')
                return vai(url_for('ficha', slug=chama('web_aceitar_nova_logado', sessao(), token, fichas.slug(titulo), titulo), parte='pessoas', chave='1'))
            if logado and request.form.get('usar') == 'conta':
                avisa('Pronto. A família já está na sua conta.')
                return vai(url_for('lista', slug=chama('web_aceitar_logado', sessao(), token), parte='pessoas'))
            nome, email = (request.form.get('nome') or '').strip()[:120], (request.form.get('email') or '').strip()[:200]
            if c['tipo'] != 'senha' and (not nome or not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+', email)):
                raise fichas.Falta('Escreva o seu nome e um e-mail válido.')
            if c['tipo'] == 'nova':
                r = chama('web_aceitar_nova', token, nome, email, *nova_senha(), fichas.slug(titulo), titulo)
                return entra(r['sessao'], url_for('ficha', slug=r['slug'], parte='pessoas', chave='1'))
            return entra(chama('web_aceitar', token, nome, email, *nova_senha()), '/')
        except fichas.Falta as e:
            erro = str(e)
        except Nega as e:
            if e.codigo != 409:
                raise
            erro = e.texto
    return pagina('convite.html', 422 if erro else 200, c=c, logado=logado, erro=erro)


# ---------- famílias ----------

@app.route('/', methods=['GET', 'POST'])
def inicio():
    e = eu()
    if request.method == 'POST' and request.form.get('acao') == 'convidar':
        return pagina('inicio.html', eu=e, link=endereco_do_convite(chama('web_convidar_nova', sessao())))
    if request.method == 'POST':
        titulo = ' '.join((request.form.get('titulo') or '').split())[:120]
        try:
            s = chama('web_criar_familia', sessao(), fichas.slug(titulo), titulo)
            avisa('Família criada. Comece pela pessoa de onde a árvore parte.')
            return vai(url_for('ficha', slug=s, parte='pessoas', chave='1'))
        except Nega as x:
            if x.codigo != 422:
                raise
            return pagina('inicio.html', 422, eu=e, erro=x.texto)
    return pagina('inicio.html', eu=e)


@app.get('/f/<slug>/<any(pessoas, documentos, lugares, historias):parte>')
def lista(slug, parte):
    f = familia(slug)
    c = chama('web_ler', sessao(), slug)
    por = {p['pos']: p for p in c['pessoas']}
    ger = {}
    for pos, p in sorted(por.items()):
        ger.setdefault(fichas.geracao(pos), []).append(p)
    return pagina(f'{parte}.html', eu=eu(), fam=f, aba=parte, c=c, por=por, geracoes=ger)


@app.route('/f/<slug>/<any(pessoas, documentos, lugares, historias, familia):parte>/<chave>', methods=['GET', 'POST'])
def ficha(slug, parte, chave):
    f = familia(slug)
    if parte == 'pessoas' and not (re.fullmatch(r'[1-9]\d{0,8}', chave) and int(chave) < 2**29) or parte == 'familia' and chave != 'ajustes':
        abort(404)
    c = chama('web_ler', sessao(), slug)
    guardada = chama('web_ficha', sessao(), slug, parte, chave) if chave != 'novo' else None
    if not guardada and chave != 'novo' and (parte != 'pessoas' or int(chave) > 1 and not any(p['pos'] == int(chave) // 2 for p in c['pessoas'])):
        abort(404)
    ver, marca, erro = guardada and guardada['ficha'], guardada and guardada['marca'], None
    if request.method == 'POST':
        marca = request.form.get('marca') or None
        try:
            if request.form.get('acao') == 'apagar':
                if parte == 'lugares' and (usos := fichas.usos_do_lugar(c, chave)):
                    raise fichas.Falta(f'Este lugar está em uso em: {", ".join(usos[:5])}. Troque lá primeiro.')
                chama('web_gravar', sessao(), slug, parte, chave, marca, None)
                avisa('Apagado.')
                return vai(url_for('lista', slug=slug, parte=parte))
            nova = fichas.DE_FORM[parte](request.form, ver, chave, c)
            chama('web_gravar', sessao(), slug, parte, chave if parte in ('pessoas', 'familia') else nova['slug'], marca, nova)
            avisa('Salvo.')
            if parte == 'familia':
                return vai(url_for('ficha', slug=slug, parte='familia', chave='ajustes'))
            return vai(url_for('lista', slug=slug, parte=parte) + (f'#p{chave}' if parte == 'pessoas' else ''))
        except (fichas.Falta, Nega) as x:
            if isinstance(x, Nega) and x.codigo not in (409, 422):
                raise
            erro = str(x)
            ver = _do_form(parte, chave, ver, c)
    return pagina(f'{"familia" if parte == "familia" else {"pessoas": "pessoa", "documentos": "documento", "lugares": "lugar", "historias": "historia"}[parte]}.html',
                  422 if erro else 200, eu=eu(), fam=f, aba=parte, c=c, por={p['pos']: p for p in c['pessoas']}, chave=chave, x=ver or {}, novo=not guardada, marca=marca or '', erro=erro)


def _do_form(parte, chave, ver, c):
    """Deu erro: mostra de volta o que a pessoa escreveu, e não o que estava guardado."""
    from werkzeug.datastructures import MultiDict
    form = MultiDict(request.form)
    if parte in ('pessoas', 'lugares') and not (form.get('nome') or '').strip():
        form['nome'] = ' '
    for tentativa in ({}, {'id': ''}, {'link': ''}, {'coordenadas': '', 'regiao': 'São Paulo'}, {'vivo': ''}):
        for k, v in tentativa.items():
            form[k] = v
        try:
            return fichas.DE_FORM[parte](form, ver, chave, c)
        except (fichas.Falta, ValueError):
            continue
    return ver


# ---------- fotos ----------

@app.post('/f/<slug>/foto')
def manda_foto(slug):
    familia(slug)
    b = request.get_data()
    tipo = monta.mime(b[:16])
    if not tipo:
        return {'erro': 'O arquivo não é uma foto JPG, PNG ou WebP.'}, 422
    if len(b) > 3_000_000:
        return {'erro': 'A foto é grande demais.'}, 413
    i = chama('web_foto_poe', sessao(), slug, tipo, b)
    return {'foto': f'{i}.{tipo[6:].replace("jpeg", "jpg")}'}


@app.get('/f/<slug>/foto/<nome>')
def foto(slug, nome):
    try:
        i = uuid.UUID(nome.split('.')[0])
    except ValueError:
        abort(404)
    r = chama('web_foto', sessao(), slug, i, tabela=True)
    if not r:
        abort(404)
    return Response(bytes(r[1]), mimetype=r[0], headers={'Cache-Control': 'private, max-age=3600', 'Content-Security-Policy': "default-src 'none'"})


# ---------- a árvore ----------

def com_pasta(c, f):
    """Põe a família em uma pasta de passagem, que é de onde o montador lê, e chama f com ela."""
    with tempfile.TemporaryDirectory() as t:
        for parte in ('documentos', 'lugares', 'historias'):
            Path(t, f'{parte}.json').write_text(json.dumps({parte: c[parte]}, ensure_ascii=False), 'utf-8')
        Path(t, 'familia.json').write_text(json.dumps(c['familia'], ensure_ascii=False), 'utf-8')
        Path(t, 'pessoas.json').write_text(json.dumps({'pessoas': c['pessoas']}, ensure_ascii=False), 'utf-8')
        return f(t)


def monta_arvore(c, **k):
    return com_pasta(c, lambda t: monta.monta(t, Path(t, 'fotos'), **k))


@app.get('/f/<slug>/arvore')
def arvore(slug):
    f = familia(slug)
    return pagina('quadro.html', eu=eu(), fam=f, aba='arvore')


@app.get('/f/<slug>/arvore/pagina')
def arvore_pagina(slug):
    f = familia(slug)
    if not f['pessoas']:
        abort(404)
    c = chama('web_ler', sessao(), slug)
    c['familia'].pop('outra_arvore', None)
    enderecos = {d['foto']: url_for('foto', slug=slug, nome=d['foto']) for d in c['documentos'] if re.fullmatch(r'[0-9a-f-]{36}\.\w{3,4}', str(d.get('foto') or ''))}
    h, _, _ = monta_arvore(c, com_vivos=True, enderecos=enderecos)
    # dentro do site, só roda o script que veio do montador: texto de convidado nunca vira código
    h = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', '', h, count=1)
    cabeca, resto = h.split('<style>', 1)
    estilo, corpo = resto.split('</style>', 1)
    h = cabeca.replace('<script>', f'<script nonce="{g.nonce}">') + '<style>' + estilo + '</style>' + corpo.replace('<script>', f'<script nonce="{g.nonce}">')
    return Response(h, mimetype='text/html', headers={'Content-Security-Policy': f"default-src 'none'; script-src 'nonce-{g.nonce}'; style-src 'unsafe-inline'; img-src 'self' data: blob:; "
                    "font-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'"})


# ---------- explicar com IA ----------

def vivos(c):
    """Nomes de quem está vivo, para a pergunta não levar nenhum para a IA."""
    return {monta.dobra(n) for n in com_pasta(c, monta.quem_vive)[0] if len(n.split()) > 1}


def cita_vivo(texto, nomes, falecidos):
    """O texto fala de alguém vivo? Vale o nome inteiro, ou só o primeiro nome com maiúscula, se nenhum falecido tem o mesmo."""
    def primeiro(n):
        return monta.dobra(str(n)).lower().split()[0]
    t = monta.dobra(texto).lower()
    soltos = {primeiro(n) for n in nomes} - {primeiro(p['nome']) for p in falecidos}
    return any(re.search(rf'\b{re.escape(n.lower())}\b', t) for n in nomes) or any(monta.dobra(w).lower() in soltos for w in re.findall(r'\b[^\W\d_]+', texto) if w[0].isupper())


@app.route('/f/<slug>/explicar', methods=['GET', 'POST'])
def explicar(slug):
    f, e = familia(slug), eu()
    c = chama('web_ler', sessao(), slug)
    ligada = chama('web_ia_ligada', sessao())
    pos = int(q) if (q := request.values.get('pessoa') or '').isdigit() else None
    texto = (request.form.get('pergunta') or '').strip()[:1500]
    resposta = erro = None
    falecidos = []
    if c['pessoas']:
        try:
            h, _, _ = monta_arvore(c, sem_vivos=True)
            pacote = json.loads(re.search(r'<script type="application/json" id="dados">(.*?)</script>', h, re.S)[1])
            falecidos = [p for p in pacote['pessoas'] if not p.get('vivo')]
        except SystemExit:
            pacote, erro = None, 'O nome de alguém vivo aparece nos textos desta família de um jeito que não consegui esconder. Por segurança, nada foi enviado para a IA. Confira histórias e observações.'
        if request.method == 'POST' and pacote:
            try:
                if pos and not any(p['pos'] == pos for p in falecidos):
                    raise ia.Erro('A IA só recebe dados de quem já morreu. Escolha outra pessoa.')
                if cita_vivo(texto, vivos(c), falecidos):
                    raise ia.Erro('A pergunta tem o nome de alguém vivo. Escreva sem o nome.')
                if not texto and not pos:
                    raise ia.Erro('Escreva a pergunta ou escolha uma pessoa.')
                p = chama('web_ia_pedir', sessao(), slug)
                resposta, ent, sai = ia.pergunta(p['provedor'], p['modelo'], ia.abre(p['provedor'], p['cifra']),
                                                 ia.mensagem(ia.contexto(pacote, pos), texto or 'Explique quem foi esta pessoa, como ela se liga à família, e quanto se pode confiar no que está escrito.'))
                chama('web_ia_anotar', sessao(), p['id'], ent, sai)
            except ia.Erro as x:
                erro = str(x)
            except Nega as x:
                if x.codigo not in (422, 429):
                    raise
                erro = x.texto
    return pagina('explicar.html', 422 if erro else 200, eu=e, fam=f, aba='explicar', c=c, falecidos=falecidos, pos=pos, texto=texto, resposta=resposta, erro=erro, ligada=ligada)


# ---------- convidados e histórico ----------

@app.route('/f/<slug>/convidados', methods=['GET', 'POST'])
def convidados(slug):
    f, link = familia(slug), None
    if request.method == 'POST':
        acao, quem = request.form.get('acao'), request.form.get('quem') or ''
        if acao == 'convidar':
            link = ('convite', chama('web_convidar', sessao(), slug))
        elif acao == 'senha' and quem.isdigit():
            link = ('senha', chama('web_link_senha', sessao(), int(quem)))
        elif acao == 'tirar' and quem.isdigit():
            chama('web_tirar', sessao(), slug, int(quem))
            avisa('Essa pessoa não entra mais nesta família.')
            return vai(url_for('convidados', slug=slug))
        if link:
            link = (link[0], endereco_do_convite(link[1]))
    return pagina('convidados.html', eu=eu(), fam=f, aba='convidados', membros=chama('web_membros', sessao(), slug), link=link)


@app.get('/f/<slug>/historico')
def historico(slug):
    f = familia(slug)
    c = chama('web_ler', sessao(), slug)
    nomes = {'pessoas': {str(p['pos']): p['nome'] for p in c['pessoas']}, **{k: {x['slug']: x.get('nome') or x.get('titulo') for x in c[k]} for k in ('documentos', 'lugares', 'historias')}}
    return pagina('historico.html', eu=eu(), fam=f, aba='historico', mudancas=chama('web_mudancas', sessao(), slug), nomes=nomes)


@app.post('/f/<slug>/apagar')
def apagar_familia(slug):
    f = familia(slug)
    if ' '.join((request.form.get('confirma') or '').split()) != f['titulo']:
        avisa('O nome não confere. Nada foi apagado.', 'erro')
        return vai(url_for('ficha', slug=slug, parte='familia', chave='ajustes'))
    chama('web_apagar_familia', sessao(), slug)
    avisa('Família apagada.')
    return vai('/')


# ---------- configurações ----------

@app.route('/configuracoes', methods=['GET', 'POST'])
def conta():
    e, erro = eu(), None
    if request.method == 'POST':
        try:
            if request.form.get('acao') == 'nome':
                chama('web_conta', sessao(), (request.form.get('nome') or '')[:120])
                avisa('Nome salvo.')
            else:
                sal = chama('web_sal', e['email'])
                if not chama('web_trocar_senha', sessao(), prova((request.form.get('atual') or '')[:200], sal), *nova_senha('nova')):
                    raise fichas.Falta('A senha atual não confere.')
                avisa('Senha trocada. As outras sessões foram fechadas.')
            return vai(url_for('conta'))
        except (fichas.Falta, Nega) as x:
            if isinstance(x, Nega) and x.codigo not in (422, 429):
                raise
            erro = str(x)
    return pagina('conta.html', 422 if erro else 200, eu=e, aba='configuracoes', secao='conta', erro=erro)


@app.route('/configuracoes/ia/<any(provedores, modelos, limite):secao>', methods=['GET', 'POST'])
def config_ia(secao):
    e, erro, listas = eu(), None, {}
    v = chama('web_ia_ver', sessao())
    provedor = request.form.get('provedor')
    if request.method == 'POST':
        acao = request.form.get('acao')
        if acao != 'limite' and provedor not in ia.PROVEDORES:
            abort(404)
        try:
            if acao == 'guardar':
                chave = (request.form.get('chave') or '').strip()
                if not re.fullmatch(r'[\x21-\x7e]{16,400}', chave):
                    raise ia.Erro('Isso não parece uma chave. Copie de novo, inteira.')
                ia.modelos(provedor, chave)  # só guarda a que funciona
                chama('web_ia_guardar', sessao(), provedor, ia.cifra(provedor, chave), chave[-4:])
                avisa('Chave testada e guardada. Agora escolha o modelo.')
                return vai(url_for('config_ia', secao='modelos'))
            if acao == 'apagar':
                chama('web_ia_apagar', sessao(), provedor)
                avisa('Chave apagada daqui. Se quiser, desative também no site do provedor.')
            elif acao == 'usar':
                modelo = request.form.get('modelo') or ''
                if not ia.MODELO.fullmatch(modelo):
                    raise ia.Erro('Escolha um modelo da lista.')
                chama('web_ia_usar', sessao(), provedor, modelo)
                avisa(f'A árvore agora usa {modelo}.')
            elif acao == 'limite':
                n = [request.form.get(k) or '' for k in ('dia', 'pessoa')]
                if not all(x.isdigit() and int(x) <= 10000 for x in n):
                    raise ia.Erro('Os limites vão de 0 a 10000.')
                chama('web_ia_limites', sessao(), int(n[0]), int(n[1]))
                avisa('Limites salvos.')
            return vai(url_for('config_ia', secao=secao))
        except ia.Erro as x:
            erro = str(x)
    if secao == 'modelos':
        for p in v['provedores']:
            try:
                listas[p] = ia.modelos(p, ia.abre(p, chama('web_ia_cifra', sessao(), p)))
            except ia.Erro as x:
                listas[p] = str(x)
    return pagina(f'ia_{secao}.html', 422 if erro else 200, eu=e, aba='configuracoes', secao=secao, v=v, listas=listas, erro=erro)
