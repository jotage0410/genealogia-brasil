"""Do formulário para a ficha, e de volta. O formato das fichas é o de ferramentas/arvore/README.md.

Toda função recebe a ficha antiga e só troca o que o formulário mostra: campo que o site não conhece continua lá.
"""
import re
import unicodedata

NIVEIS = {'provado': 'Provado: um registro lido diz o parentesco', 'certo': 'Certo: a família conhece a pessoa',
          'provavel': 'Provável: tudo encaixa, falta o registro', 'familia': 'Memória da família', 'pista': 'Pista: só uma possibilidade'}
LIDO = {'foto': 'Na imagem do original', 'transcricao': 'Em uma transcrição', 'resumo': 'No índice de um site', 'jornal': 'Em um jornal'}
TIPOS = ('batismo', 'nascimento', 'casamento', 'óbito', 'certidão', 'inventário', 'testamento', 'escritura', 'imigração', 'passaporte', 'jornal', 'carta', 'fotografia')
UFS = {'Acre': (-9, -70.5), 'Alagoas': (-9.6, -36.6), 'Amapá': (1.4, -51.8), 'Amazonas': (-4.2, -64.5), 'Bahia': (-12.5, -41.7), 'Ceará': (-5.2, -39.3),
       'Distrito Federal': (-15.8, -47.8), 'Espírito Santo': (-19.6, -40.7), 'Goiás': (-15.9, -49.6), 'Maranhão': (-5.1, -45.3), 'Mato Grosso': (-13, -56),
       'Mato Grosso do Sul': (-20.5, -54.8), 'Minas Gerais': (-18.5, -44.6), 'Pará': (-4, -53), 'Paraíba': (-7.1, -36.7), 'Paraná': (-24.6, -51.6),
       'Pernambuco': (-8.4, -37.9), 'Piauí': (-7.4, -42.7), 'Rio de Janeiro': (-22.2, -42.7), 'Rio Grande do Norte': (-5.8, -36.6),
       'Rio Grande do Sul': (-29.8, -53.3), 'Rondônia': (-10.9, -62.9), 'Roraima': (2.1, -61.4), 'Santa Catarina': (-27.3, -50.5), 'São Paulo': (-22.3, -48.7),
       'Sergipe': (-10.6, -37.4), 'Tocantins': (-10.2, -48.3)}
PAISES = {'Alemanha': (51.1, 10.4), 'Angola': (-12.3, 17.5), 'Argentina': (-35, -65), 'Áustria': (47.6, 14.1), 'Cabo Verde': (15.1, -23.6), 'Espanha': (40.2, -3.6),
          'Estados Unidos': (39.8, -98.6), 'França': (46.6, 2.4), 'Itália': (42.8, 12.6), 'Japão': (36.5, 138), 'Líbano': (33.9, 35.9), 'Moçambique': (-17.5, 35.5),
          'Países Baixos': (52.2, 5.5), 'Paraguai': (-23.4, -58.4), 'Polônia': (52.1, 19.4), 'Portugal': (39.7, -8.1), 'Síria': (35, 38.5), 'Suíça': (46.8, 8.2),
          'Ucrânia': (49, 31.4), 'Uruguai': (-32.8, -56)}
CENTROS = {**UFS, **PAISES}
APROXIMADA = 'Posição aproximada'
ANTEPASSADOS = {1: ('pai', 'mãe'), 2: ('avô', 'avó'), 3: ('bisavô', 'bisavó'), 4: ('trisavô', 'trisavó'), 5: ('tataravô', 'tataravó')}
GERACOES = {0: 'De onde a árvore parte', 1: 'Pais', 2: 'Avós', 3: 'Bisavós', 4: 'Trisavós', 5: 'Tataravós'}
BLOCOS = {'cita': 'citação', 'saiba': 'explicação', 'papel': 'fotos de documentos', 'linha': 'linha do tempo', 'candidatos': 'candidatos', 'conta': 'lista de valores'}
CAMPOS = {'irmaos': ('nome', 'sexo', 'vivo', 'anos'), 'pares': ('nome', 'sexo', 'anos'), 'conjuge': ('nome', 'sexo', 'vivo'), 'filhos': ('nome', 'sexo', 'vivo'),
          'fatos': ('data', 'texto', 'lugar'), 'papeis': ('pos', 'nome', 'papel')}


class Falta(ValueError):
    """O que a pessoa precisa corrigir, em português."""


def slug(texto, usados=()):
    s = unicodedata.normalize('NFKD', texto).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:60].strip('-') or 'sem-nome'
    base, n = s, 1
    while s in usados or s == 'novo':
        n += 1
        s = f'{base}-{n}'
    return s


def ano_de(t):
    m = re.search(r'(?<!\d)\d{4}(?!\d)', str(t or ''))
    return int(m[0]) if m else None


def geracao(pos):
    return pos.bit_length() - 1


def parentesco(pos):
    g = geracao(pos)
    if not g:
        return GERACOES[0]
    nome = ANTEPASSADOS.get(g, (f'{g - 1}º avô', f'{g - 1}ª avó'))[pos & 1]
    return nome if g == 1 else f'{nome} por parte de {"mãe" if pos >> (g - 1) & 1 else "pai"}'


def _t(f, k):
    return ' '.join((f.get(k) or '').split())


def _paragrafos(f, k):
    return [' '.join(x.split()) for x in re.split(r'\n\s*\n', (f.get(k) or '').replace('\r', '')) if x.strip()]


def _linhas(f, k):
    return [' '.join(x.split()) for x in (f.get(k) or '').replace('\r', '').split('\n') if x.strip()]


def _poe(d, k, v):
    """Campo vazio sai da ficha, para ela ficar igual à que foi escrita à mão."""
    if v in (None, '', [], {}):
        d.pop(k, None)
    else:
        d[k] = v


def _itens(f, nome, antigos, obrigatorio='nome'):
    """As linhas de uma lista do formulário. "_i" diz de que item antigo a linha veio."""
    r = []
    for i in sorted({int(m[1]) for k in f if (m := re.fullmatch(rf'{nome}-(\d{{1,4}})-\w+', k))}):
        o = f.get(f'{nome}-{i}-_i') or ''
        x = dict(antigos[int(o)]) if o.isdigit() and int(o) < len(antigos) and isinstance(antigos[int(o)], dict) else {}
        for c in CAMPOS[nome]:
            v = _t(f, f'{nome}-{i}-{c}')
            if c == 'vivo':
                antes = x.pop('vivo', None)
                if v:
                    x['vivo'] = v == 'sim'
                x['_morreu'] = v == 'nao' and antes is not False
            else:
                _poe(x, c, int(v) if c == 'pos' and v.isdigit() else v)
        if x.pop('_morreu', False) and not x.get('anos'):
            x['anos'] = 'já falecida' if x.get('sexo') == 'F' else 'já falecido'
        elif x.get('vivo') and str(x.get('anos')).startswith('já falecid'):
            del x['anos']
        if x.get(obrigatorio) or nome == 'papeis' and x.get('pos'):
            r.append(x)
    return r


def _quando(f, k, antigo, lugares):
    texto, lugar = _t(f, f'{k}-texto'), _t(f, f'{k}-lugar')
    if not texto and not lugar:
        return None
    d = dict(antigo or {})
    nome = next((l['nome'] for l in lugares if l.get('slug') == lugar), None)
    mudou = texto != d.get('texto', '') or lugar != d.get('lugar', '')  # o que a pessoa não tocou fica como estava
    if nome and mudou and not re.search(r'\b(em|no|na|nos|nas)\b', texto.lower()):
        texto = f'{texto}, em {nome}' if texto else f'Em {nome}'
    if texto != d.get('texto') or not d.get('ano'):
        _poe(d, 'ano', ano_de(texto))
    d['texto'] = texto
    _poe(d, 'lugar', lugar)
    return d


def _anos(n, m):
    def um(d):
        return d and d.get('ano') and ('cerca de ' if re.match(r'(cerca|por volta)', str(d.get('texto')).lower()) else '') + str(d['ano'])
    a, b = um(n), um(m)
    return f'{a} a {b}' if a and b else f'nasceu em {a}' if a and not a.startswith('cerca') else a or (f'morreu em {b}' if b else None)


def pessoa(f, antiga, chave, c):
    p = dict(antiga or {'pos': int(chave)})
    antes = _anos(p.get('nasc'), p.get('morte'))
    p['nome'] = _t(f, 'nome')
    if not p['nome']:
        raise Falta('Escreva o nome da pessoa.')
    for k in ('sexo', 'titulo', 'alerta', 'nivel'):
        _poe(p, k, _t(f, k))
    fs = _t(f, 'id').upper()
    if fs and not re.fullmatch(r'[A-Z0-9]{4}-[A-Z0-9]{3,4}', fs):
        raise Falta('O código do FamilySearch tem quatro letras ou números, um traço e mais três. Confira ou deixe em branco.')
    _poe(p, 'id', fs)
    _poe(p, 'outros_nomes', _linhas(f, 'outros_nomes'))
    _poe(p, 'nasc', _quando(f, 'nasc', p.get('nasc'), c['lugares']))
    _poe(p, 'morte', _quando(f, 'morte', p.get('morte'), c['lugares']))
    vivo = f.get('vivo')
    p.pop('vivo', None)
    if vivo:
        p['vivo'] = vivo == 'sim'
    if vivo == 'sim' and p.get('morte'):
        raise Falta('A ficha diz que a pessoa está viva e também tem a morte dela. Corrija um dos dois.')
    if vivo == 'nao' and not p.get('morte') and (antiga or {}).get('vivo') is not False:
        p['morte'] = {'texto': 'Já morreu'}  # sem isto, o montador trata como viva quem é de geração recente
    anos = _anos(p.get('nasc'), p.get('morte'))
    if anos != antes or not p.get('anos'):  # quem escreveu os anos à mão continua com o texto dela
        _poe(p, 'anos', anos)
    if p['pos'] > 1:
        s = dict(p.get('passo') or {}, filho_pos=p['pos'] // 2)
        for k in ('por_que', 'contra', 'falta'):
            _poe(s, k, ' '.join(_paragrafos(f, k)))
        _poe(s, 'docs', [d for d in f.getlist('docs') if any(d == x.get('slug') for x in c['documentos'])])
        _poe(p, 'passo', s if len(s) > 1 else None)
    _poe(p, 'historia', _paragrafos(f, 'historia'))
    _poe(p, 'duvidas', _linhas(f, 'duvidas'))
    for k in ('irmaos', 'pares') + (('conjuge', 'filhos') if p['pos'] == 1 else ()):
        antigos = p.get(k) if isinstance(p.get(k), list) else [p[k]] if p.get(k) else []
        _poe(p, k, _itens(f, k, antigos))
    fatos = _itens(f, 'fatos', p.get('fatos') or [], 'texto')
    for x in fatos:
        if 'ano' in x and 'data' in x and x['data'] == str(x['ano']) and not any(y.get('data') == x['data'] for y in p.get('fatos') or [] if y.get('ano') == x['ano']):
            del x['data']  # a ficha só tinha o ano, e foi ele que apareceu na tela
        if ano_de(x.get('data')) or 'ano' not in x:
            _poe(x, 'ano', ano_de(x.get('data')))
    _poe(p, 'fatos', sorted(fatos, key=lambda x: x.get('ano') or 9999))
    mq = f.get('mesmo_que') or ''
    _poe(p, 'mesmo_que', int(mq) if mq.isdigit() and int(mq) != p['pos'] else None)
    return p


def documento(f, antiga, chave, c):
    d = dict(antiga or {})
    d['titulo'] = _t(f, 'titulo')
    if not d['titulo']:
        raise Falta('Dê um título ao documento, como "Batismo de Joaquim".')
    d.setdefault('slug', slug(d['titulo'], {x.get('slug') for x in c['documentos']}))
    data = _t(f, 'data')
    if data != d.get('data') or not d.get('ano'):
        _poe(d, 'ano', ano_de(data))
    link = _t(f, 'link')
    if link and not re.match(r'https?://[^\s]+$', link):
        raise Falta('O link precisa começar com https://')
    foto = _t(f, 'foto')
    if foto and not re.fullmatch(r'[\w. -]{1,120}', foto):
        raise Falta('Não reconheci a foto. Envie de novo.')
    for k, v in (('data', data), ('tipo', _t(f, 'tipo').lower()), ('lugar', _t(f, 'lugar')), ('link', link), ('foto', foto), ('lido', _t(f, 'lido')),
                 ('transcricao', (f.get('transcricao') or '').replace('\r', '').strip()), ('explicacao', (f.get('explicacao') or '').replace('\r', '').strip())):
        _poe(d, k, v)
    papeis = _itens(f, 'papeis', d.get('papeis') or [], 'nome')
    for x in papeis:
        if x.get('pos'):
            x.pop('nome', None)
    _poe(d, 'papeis', papeis)
    return d


def lugar(f, antiga, chave, c):
    l = dict(antiga or {})
    l['nome'], regiao = _t(f, 'nome'), _t(f, 'regiao')
    if not l['nome']:
        raise Falta('Escreva o nome do lugar.')
    l.setdefault('slug', slug(l['nome'], {x.get('slug') for x in c['lugares']}))
    _poe(l, 'regiao', regiao)
    _poe(l, 'nota', _t(f, 'nota'))
    co = _t(f, 'coordenadas').replace('−', '-')
    if co:
        m = re.fullmatch(r'(-?\d{1,2}(?:\.\d+)?)\s*[,; ]\s*(-?\d{1,3}(?:\.\d+)?)', co)
        if not m or abs(float(m[1])) > 85 or abs(float(m[2])) > 180:
            raise Falta('Não entendi as coordenadas. Elas têm a forma -21.7609, -43.3502.')
        l['lat'], l['lon'] = float(m[1]), float(m[2])
    elif regiao in CENTROS:
        l['lat'], l['lon'] = CENTROS[regiao]
        l['nota'] = f'{APROXIMADA}: o centro de {regiao}.'
    else:
        raise Falta('Para o mapa, escolha um estado ou país da lista, ou cole as coordenadas do lugar.')
    return l


def blocos_em_texto(blocos):
    r = []
    for i, b in enumerate(blocos or []):
        if b.get('t') == 'cap':
            r.append('# ' + ' | '.join(str(x) for x in (b.get('data') or '', b.get('tit') or '', *([b['sub']] if b.get('sub') else []))))
        elif b.get('t') == 'p':
            r += [str(x) for x in (b['x'] if isinstance(b.get('x'), list) else [b.get('x') or ''])]
        else:
            r.append(f'{{bloco {i}: {BLOCOS.get(b.get("t"), "outro")}}}')
    return '\n\n'.join(r)


def texto_em_blocos(paragrafos, antigos):
    r = []
    for t in paragrafos:
        if m := re.fullmatch(r'\{bloco (\d{1,4}):[^}]*\}', t):
            if int(m[1]) < len(antigos):
                r.append(antigos[int(m[1])])
        elif t.startswith('#'):
            partes = [x.strip() for x in t.lstrip('# ').split('|')]
            if len(partes) == 1:
                partes = ['', partes[0]]
            r.append({'t': 'cap', 'data': partes[0], 'tit': partes[1], **({'sub': partes[2]} if len(partes) > 2 and partes[2] else {})})
        elif r and r[-1]['t'] == 'p' and r[-1].get('_novo'):
            r[-1]['x'].append(t)
        else:
            r.append({'t': 'p', 'x': [t], '_novo': True})
    for b in r:
        b.pop('_novo', None)
    return r


def historia(f, antiga, chave, c):
    h = dict(antiga or {})
    h['titulo'] = _t(f, 'titulo')
    if not h['titulo']:
        raise Falta('Dê um título à história.')
    h.setdefault('slug', slug(h['titulo'], {x.get('slug') for x in c['historias']}))
    for k in ('resumo', 'anos', 'lugar'):
        _poe(h, k, _t(f, k))
    h['blocos'] = texto_em_blocos(_paragrafos(f, 'texto'), h.get('blocos') or [])
    if not h['blocos']:
        raise Falta('Escreva a história.')
    antes = {q[0]: q for q in h.get('quem') or [] if isinstance(q, list) and len(q) == 2}
    h['liga'] = sorted(int(x) for x in f.getlist('liga') if x.isdigit())
    _poe(h, 'quem', [q for k, q in antes.items() if k in h['liga']])
    for k in ('firme', 'lado', 'falta', 'fontes'):
        _poe(h, k, _linhas(f, k))
    return h


def familia(f, antiga, chave, c):
    d = dict(antiga or {})
    d['titulo'] = _t(f, 'titulo')[:120]
    if not d['titulo']:
        raise Falta('Dê um nome para a família.')
    ramos = dict(d.get('ramos') or {})
    for r in '4567':
        _poe(ramos, r, {'nome': n} if (n := _t(f, f'ramo-{r}')) else None)
    _poe(d, 'ramos', ramos)
    return d


DE_FORM = {'pessoas': pessoa, 'documentos': documento, 'lugares': lugar, 'historias': historia, 'familia': familia}


def usos_do_lugar(c, s):
    """Quem cita o lugar, para não apagar um que está em uso."""
    r = [p['nome'] for p in c['pessoas'] if s in [(p.get(k) or {}).get('lugar') for k in ('nasc', 'morte')] + [x.get('lugar') for x in p.get('fatos') or []]]
    return r + [d['titulo'] for d in c['documentos'] if d.get('lugar') == s]
