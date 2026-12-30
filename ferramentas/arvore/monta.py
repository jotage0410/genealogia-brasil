#!/usr/bin/env python3
"""Junta modelo, css, js, dados e fotos em um arquivo HTML só, que abre sem internet.

Uso:
  python3 monta.py [pasta_dos_dados] [pasta_das_fotos] [saida] [--sem-vivos]

Se faltar um caminho, vale: dados = ./dados, fotos = ../fotos (ao lado da pasta dos dados),
saida = arvore.html, também ao lado da pasta dos dados. Com --sem-vivos, a saída padrão é arvore-sem-vivos.html.

Não altera os dados. O que vier fora do formato é pulado e avisado na tela.
De quem está vivo, só o nome, o sexo e o lugar na família entram na página. Com --sem-vivos, nem o nome.
"""
import argparse, base64, datetime, html, json, pathlib, re, shutil, subprocess, sys, tempfile, unicodedata

AQUI = pathlib.Path(__file__).resolve().parent
TETO = 15 * 1024 * 1024  # tamanho máximo do arquivo, antes de encolher as fotos
IDADE = 110              # sem notícia de morte, quem nasceu há menos anos que isso conta como vivo
FILHO, ADULTO = 12, 14   # ninguém teve filho antes dessa idade, nem casou ou assinou papel antes da outra
NIVEIS = {'provado', 'certo', 'provavel', 'familia', 'pista'}
DE = {4: 'avô, pai do pai', 5: 'avó, mãe do pai', 6: 'avô, pai da mãe', 7: 'avó, mãe da mãe'}
ESCONDIDO = 'Pessoa viva'
# Só o verbo: Morretes, Morrinhos e Morro do Chapéu são cidades, e não notícia de morte
MORTE = re.compile(r'\bmorr(?:e|eu|em|er|era|eram|endo|ia|iam|id[oa]s?)\b|\bfalec|\bóbito|\bfoi enterrad|\bfoi sepultad|†', re.I)
NASCEU = re.compile(r'(?:[oa] )?(?:registrad|batizad|nascid|recém|beb[êé]|criança)', re.I)  # papel de quem o registro é
DE_ADULTO = re.compile(r'(?:Casa(?:-se)?|Batizam?|Registram?|É (?:padrinho|madrinha|testemunha|nomead[oa])) |(?:[oa] )?(?:pai|mãe|noiv[oa]|espos[oa]|padrinho|madrinha|testemunha|vi[úu]v[oa]|av[ôó])\b', re.I)  # fato ou papel de gente grande
JA_ADULTO = re.compile(r'\b(?:cas(?:ou|ad[oa])|vi[úu]v[oa]|padrinho|madrinha|testemunha)\b[^.;\d]{0,30}(?:\d{1,2}/){0,2}(\d{4})(?!\d)', re.I)
REGISTRO_DE = re.compile(r'(?:Batismo|Registro|Nascimento|Certidão de (?:nascimento|batismo)|Registro de nascimento) d[aeo] ([^,(]+)', re.I)
VIDA_NA_NOTA = re.compile(r'(?:cerca de )?(?:\d{1,2}/\d{1,2}/\d{4} (?:a|até) \d{1,2}/\d{1,2}/\d{4}\b|\d{4} (?:a|até) \d{4}\W*$)')  # "14/08/1936 a 09/11/1996, no Rio"
SEM_NOTICIA = re.compile(r'não (?:se sabe|sabemos|há notícia)|sem notícia|se (?:já )?morreu|não (?:morreu|faleceu)', re.I)
_COMECO = r'\W*(?:(?:nasceu|nascid[oa]|batizad[oa]|registrad[oa])\s+)?'
SEM_LIMITE = re.compile(_COMECO + r'(?:depois de|após|a partir de)\b', re.I)  # nascimento sem ano máximo
ENTRE = re.compile(_COMECO + r'entre\b.*?(?<!\d)(\d{4})(?!\d).*?(?<!\d)(\d{4})(?!\d)', re.I)
BLOCOS = {'cap': '', 'p': 'x', 'cita': 'x', 'saiba': 'x', 'papel': 'docs', 'candidatos': 'l', 'linha': 'l', 'conta': 'l'}  # tipo de bloco da história: o campo que não pode faltar
LIGACAO = {'da', 'de', 'do', 'das', 'dos', 'e', 'di', 'della', 'del', 'von', 'van'}


# ---------- pequenas ajudas ----------

def lista(v):
    return v if isinstance(v, list) else [v] if v else []


def ano_de(v):
    """1901, "1901" ou "cerca de 1901" viram 1901. Sem ano, None."""
    if isinstance(v, bool):
        return None
    if isinstance(v, int):
        return v
    m = re.search(r'(?<!\d)\d{4}(?!\d)', v) if isinstance(v, str) else None
    return int(m[0]) if m else None


def limites_do_nascimento(*textos):
    """(o último ano em que a pessoa pode ter nascido, o ano depois do qual nasceu). Em "entre 1900 e 1950" vale 1950, e não 1900.
    "Depois de 1900" não tem limite: não prova que a pessoa já morreu."""
    t = next((str(t) for t in textos if ano_de(t)), '')
    if SEM_LIMITE.match(t):
        return None, ano_de(t)
    m = ENTRE.match(t)
    return (max(int(m[1]), int(m[2])) if m else None), None


def nasceu_ate(hoje, ano, *textos):
    """O último ano em que a pessoa pode ter nascido, ou None quando a data não prova nada. A lista de nomes (nomes.py) usa a mesma conta."""
    limite, apos = limites_do_nascimento(*textos)
    if apos:  # "depois de 1900" vale como sem data, a não ser que o próprio ano já seja recente
        return apos if apos > hoje - IDADE else None
    return limite or ano_de(ano) or next((ano_de(t) for t in textos if ano_de(t)), None)


def outra_arvore(v, sem_vivos, avisos):
    """O link para a segunda página da família, como a do casal que criou e a do casal de sangue. Só vale arquivo da mesma pasta."""
    if not v:
        return None
    arq, nome = (str(v.get(k) or '').strip() for k in ('arquivo', 'nome')) if isinstance(v, dict) else ('', '')
    if not nome or not re.fullmatch(r'[\w][\w .-]*\.html', arq):
        avisos.append('familia.json: "outra_arvore" precisa de "nome" e de "arquivo", que é o nome de um .html da mesma pasta. O botão não entrou')
        return None
    if sem_vivos and not arq.endswith('-sem-vivos.html'):  # a página sem os nomes nunca leva para a que tem
        arq = arq[:-5] + '-sem-vivos.html'
    return {'arquivo': arq, 'nome': nome}


FORCA_NIVEL = {'provado': 4, 'certo': 4, 'provavel': 3, 'familia': 2, 'pista': 1}


def ger(pos):
    return pos.bit_length()


def e_ancestral(a, b):
    """Uma posição está na linha direta acima da outra? Pais e avós nunca são a mesma pessoa que o descendente."""
    x, y = (a, b) if a < b else (b, a)
    return x >= 1 and (y >> (y.bit_length() - x.bit_length())) == x


def auto_implexo(todas_validas, bf, e_fora, docs, hoje, avisos, ponteiros_manuais):
    """Quando duas posições são a mesma pessoa (por mesmo código de ficha, mesmo casal/pais ou regra em familia.json)
    e ninguém escreveu 'mesmo_que' à mão, escolhe a posição principal e aponta as outras para ela."""
    def acima_manual(pos):
        c = pos >> 1
        while c >= 1:
            if c in ponteiros_manuais:
                return True
            c >>= 1
        return False

    candidatos = [p for p in todas_validas if not e_fora(p['pos']) and not acima_manual(p['pos'])]
    por_pos = {p['pos']: p for p in candidatos}
    vivos_heur = {p['pos'] for p in candidatos if p.get('vivo') is True or parece_viva(p, docs, hoje) is not None}
    proibidos = set()
    for par in lista(bf.get('pessoas_distintas')):
        ps = [q for q in lista(par) if isinstance(q, int) and not isinstance(q, bool)]
        if len(ps) < 2:
            avisos.append(f'familia.json: item em "pessoas_distintas" precisa de pelo menos duas posições: {par}')
            continue
        for i, a in enumerate(ps):
            for b in ps[i + 1:]:
                proibidos.add((min(a, b), max(a, b)))

    uf = {pos: pos for pos in por_pos}
    membros = {pos: {pos} for pos in por_pos}
    canon_manual = {}

    def raiz(x):
        while uf[x] != x:
            uf[x] = uf[uf[x]]
            x = uf[x]
        return x

    def pode_unir(ra, rb, explicito=False):
        if ra == rb:
            return False
        for a in membros[ra]:
            for b in membros[rb]:
                if e_ancestral(a, b):
                    if explicito:
                        avisos.append(f'familia.json: posições {a} e {b} estão na mesma linha direta e não podem ser a mesma pessoa')
                    return False
                if not explicito and (min(a, b), max(a, b)) in proibidos:
                    return False
        return True

    def une(a, b, explicito=False):
        ra, rb = raiz(a), raiz(b)
        if not pode_unir(ra, rb, explicito):
            return False
        if ra > rb:
            ra, rb = rb, ra
        uf[rb] = ra
        membros[ra] |= membros.pop(rb)
        if rb in canon_manual and ra not in canon_manual:
            canon_manual[ra] = canon_manual.pop(rb)
        else:
            canon_manual.pop(rb, None)
        return True

    for pos, p in por_pos.items():
        mq = p.get('mesmo_que')
        if mq in por_pos and une(pos, mq, explicito=True):
            canon_manual[raiz(pos)] = mq

    def nome_norm(p):
        return ' '.join(dobra(str(p.get('nome') or '')).lower().split())

    def sexo_de(p):
        return p.get('sexo') if p.get('sexo') in ('M', 'F') else ('F' if p['pos'] % 2 else 'M')

    def ano_nasc(p):
        n = p.get('nasc')
        if isinstance(n, dict) and ano_de(n.get('ano') or n.get('texto')):
            return ano_de(n.get('ano') or n.get('texto'))
        if isinstance(n, (str, int)) and not isinstance(n, bool) and ano_de(n):
            return ano_de(n)
        a = str(p.get('anos') or '')
        if re.search(r'citad|casad|morreu|falec|viv[ia]', a, re.I) and not re.search(r'\d{4}\s*(?:a|até|-|\u2013)\s*\d{4}|nasc|batiz|cerca de \d{4}', a, re.I):
            return None
        return ano_de(a)

    def ano_morte(p):
        m = p.get('morte')
        if isinstance(m, dict) and ano_de(m.get('ano') or m.get('texto')):
            return ano_de(m.get('ano') or m.get('texto'))
        if isinstance(m, (str, int)) and not isinstance(m, bool) and ano_de(m):
            return ano_de(m)
        mm = re.search(r'\d{4}\s*(?:a|até|-|\u2013)\s*(\d{4})', str(p.get('anos') or ''))
        return int(mm[1]) if mm else None

    def anos_ancora(p):
        xs = [ano_nasc(p), ano_morte(p), *(ano_de(f.get('ano')) for f in lista(p.get('fatos')) if isinstance(f, dict))]
        xs = [x for x in xs if x]
        if not xs and p.get('anos'):
            xs = [int(m) for m in re.findall(r'(?<!\d)\d{4}(?!\d)', str(p['anos']))]
        return xs

    def compativeis_tempo(a, b, janela=15):
        na, nb = ano_nasc(a), ano_nasc(b)
        if na and nb and abs(na - nb) > janela:
            return False
        ma, mb = ano_morte(a), ano_morte(b)
        if ma and mb and abs(ma - mb) > janela:
            return False
        aa, ab = anos_ancora(a), anos_ancora(b)
        if aa and ab and (min(aa) - max(ab) > 35 or min(ab) - max(aa) > 35):
            return False
        return True

    todos_vivos_flag = {p['pos'] for p in todas_validas if p.get('vivo') is True}
    for grupo in lista(bf.get('mesma_pessoa')):
        ps = [q for q in lista(grupo) if isinstance(q, int) and not isinstance(q, bool)]
        if len(ps) < 2:
            avisos.append(f'familia.json: item em "mesma_pessoa" precisa de pelo menos duas posições: {grupo}')
            continue
        validos = [q for q in ps if q in por_pos]
        if any(q in todos_vivos_flag for q in ps) or (validos and parece_viva_grupo([por_pos[q] for q in validos], docs, hoje) is not None):
            avisos.append(f'familia.json: "mesma_pessoa" não pode incluir pessoa viva: {grupo}')
            continue
        if len(validos) < len(ps):
            avisos.append(f'familia.json: posição de "mesma_pessoa" não existe em pessoas.json: {[q for q in ps if q not in por_pos]}')
        for q in validos[1:]:
            une(validos[0], q, explicito=True)

    por_id = {}
    for p in candidatos:
        fid = str(p.get('id') or '').strip()
        if fid:
            por_id.setdefault(fid, []).append(p)
    for fid, l in por_id.items():
        for i, a in enumerate(l):
            for b in l[i + 1:]:
                if sexo_de(a) != sexo_de(b) or not compativeis_tempo(a, b, janela=25):
                    avisos.append(f'código {fid} repetido em fichas incompatíveis ({a["pos"]} e {b["pos"]}): não foram juntadas')
                    continue
                une(a['pos'], b['pos'])

    mortos_heur = [p for p in candidatos if p['pos'] not in vivos_heur]
    sozinhas = set()  # quem foi juntado pelo nome, para avisar no fim
    mudou = True
    while mudou:
        mudou = False
        por_nome = {}
        for p in mortos_heur:
            nm = nome_norm(p)
            if len(nm.split()) >= 2:
                por_nome.setdefault((nm, sexo_de(p)), []).append(p)
        for l in por_nome.values():
            if len(l) < 2:
                continue
            for i, a in enumerate(l):
                for b in l[i + 1:]:
                    pa, pb = a['pos'], b['pos']
                    if raiz(pa) == raiz(pb):
                        continue
                    ida, idb = str(a.get('id') or '').strip(), str(b.get('id') or '').strip()
                    if ida and idb and ida != idb:
                        continue
                    if not compativeis_tempo(a, b, janela=15):
                        continue
                    filho_igual = pa > 1 and pb > 1 and (pa >> 1) in uf and (pb >> 1) in uf and raiz(pa >> 1) == raiz(pb >> 1)
                    ca, cb = por_pos.get(pa ^ 1), por_pos.get(pb ^ 1)
                    conj_igual = bool(ca and cb and ca['pos'] not in vivos_heur and cb['pos'] not in vivos_heur and (raiz(ca['pos']) == raiz(cb['pos']) or (
                        nome_norm(ca) == nome_norm(cb) and len(nome_norm(ca).split()) >= 2 and compativeis_tempo(ca, cb, janela=15))))
                    fa, fb = por_pos.get(2 * pa), por_pos.get(2 * pb)
                    ma, mb = por_pos.get(2 * pa + 1), por_pos.get(2 * pb + 1)
                    pai_ok = bool(fa and fb and fa['pos'] not in vivos_heur and fb['pos'] not in vivos_heur and (raiz(fa['pos']) == raiz(fb['pos']) or (
                        nome_norm(fa) == nome_norm(fb) and len(nome_norm(fa).split()) >= 2 and compativeis_tempo(fa, fb, janela=15))))
                    mae_ok = bool(ma and mb and ma['pos'] not in vivos_heur and mb['pos'] not in vivos_heur and (raiz(ma['pos']) == raiz(mb['pos']) or (
                        nome_norm(ma) == nome_norm(mb) and len(nome_norm(ma).split()) >= 2 and compativeis_tempo(ma, mb, janela=15))))
                    # nome igual sozinho não basta: sem data dos dois lados, só junta se o parente ao lado já for a mesma pessoa
                    com_data = bool(anos_ancora(a) and anos_ancora(b))
                    if not com_data:
                        conj_igual = conj_igual and raiz(ca['pos']) == raiz(cb['pos'])
                    pais_iguais = (pai_ok or mae_ok) and (com_data or (pai_ok and mae_ok and raiz(fa['pos']) == raiz(fb['pos']) and raiz(ma['pos']) == raiz(mb['pos'])))
                    if (filho_igual or conj_igual or pais_iguais) and une(pa, pb):
                        mudou = True
                        sozinhas.update((pa, pb))

    memo_acima = {}

    def acima(pos):
        if pos not in memo_acima:
            memo_acima[pos] = sum(1 + acima(q) for q in (2 * pos, 2 * pos + 1) if q in por_pos)
        return memo_acima[pos]

    def forca_caminho(pos):
        f, c = 4, pos
        while c > 1:
            if c in por_pos:
                nv = por_pos[c].get('nivel')
                f = min(f, FORCA_NIVEL[nv] if nv in FORCA_NIVEL else (4 if c in vivos_heur else 2))
            c >>= 1
        return f

    canon_de, juntadas = {}, []
    for rg, occs in sorted(membros.items(), key=lambda kv: min(kv[1])):
        if len(occs) == 1:
            only = next(iter(occs))
            canon_de[only] = only
            continue
        ordenadas = sorted(occs)
        canon = canon_manual.get(rg)
        if canon not in occs:
            canon = min(ordenadas, key=lambda q: (
                0 if (q == 1 or canon_de.get(q >> 1, q >> 1) == (q >> 1)) else 1,
                -forca_caminho(q),
                -acima(q),
                q,
            ))
        c_ficha = por_pos[canon]
        for q in ordenadas:
            if q != canon:
                for k in ('sexo', 'anos', 'nasc', 'morte', 'titulo', 'id'):
                    if not c_ficha.get(k) and por_pos[q].get(k):
                        v = por_pos[q][k]
                        c_ficha[k] = dict(v) if isinstance(v, dict) else v
                if por_pos[q].get('outros_nomes'):
                    atuais = [str(x) for x in lista(c_ficha.get('outros_nomes')) if x]
                    for x in lista(por_pos[q].get('outros_nomes')):
                        if x and str(x) not in atuais and str(x) != c_ficha['nome']:
                            atuais.append(str(x))
                    if atuais:
                        c_ficha['outros_nomes'] = atuais
        for q in ordenadas:
            canon_de[q] = canon
            if q == canon:
                por_pos[q].pop('mesmo_que', None)
            else:
                por_pos[q]['mesmo_que'] = canon
                if q in sozinhas or canon in sozinhas:
                    juntadas.append(f'{q} e {canon}')
    if juntadas:
        avisos.append('juntei como a mesma pessoa, pelo nome, pela época e pela família: ' + ', '.join(juntadas)
                      + '. Confira. Se forem duas pessoas, ponha o par em "pessoas_distintas", no familia.json')


def dobra(s):
    """Tira os acentos sem mudar o número de letras, para achar a mesma palavra escrita de outro jeito."""
    return ''.join(unicodedata.normalize('NFD', c)[0] for c in s)


def sobrenome(nome):
    p = [w for w in str(nome or '').split()[1:] if w.lower() not in LIGACAO]
    while len(p) > 1 and re.fullmatch(r'filho|neto|j[úu]nior|sobrinho|segundo', p[-1], re.I):
        p.pop()
    return p[-1] if p else ''


# ---------- ler os arquivos ----------

def le(pasta, nome, chave, avisos, obrigatorio=False):
    f = pasta / nome
    if not f.is_file():
        if obrigatorio:
            raise SystemExit(f'Não achei {f}. A página precisa pelo menos desse arquivo.')
        return {}
    try:
        d = json.loads(unicodedata.normalize('NFC', f.read_text('utf-8-sig')))
    except (OSError, ValueError) as e:
        if obrigatorio:
            raise SystemExit(f'Não deu para ler {f}: {e}')
        avisos.append(f'{nome}: não deu para ler ({e})')
        return {}
    if isinstance(d, dict):
        return d
    if isinstance(d, list) and chave:
        return {chave: d}
    avisos.append(f'{nome}: formato desconhecido, ficou de fora')
    return {}


def junta_anotados(dados, avisos):
    """Todos os anotados*.json da pasta: cada parente manda o seu. A mesma ficha em dois arquivos entra uma vez, e vale a corrigida por último."""
    arqs, por, conta = sorted(dados.glob('anotados*.json')), {}, []
    hora = lambda x: str(x.get('mudado') or x.get('anotado') or '')
    for f in arqs:
        l = fichas(le(dados, f.name, 'parentes', avisos), 'parentes', f.name, avisos)
        conta.append(f'{sum(not x.get("mesmo_que") for x in l)} de {f.name}')
        for i, x in enumerate(l):
            k = apelido(x.get('slug') or x.get('nome')) or f'{f.name}{i}'
            velho = por.get(k)
            if not velho or velho[0] != f.name and hora(x) > hora(velho[1]):
                por[k] = (f.name, x)
            elif velho[0] == f.name:  # dois na mesma lista: quem avisa é entra()
                por[f'{k} {f.name}{i}'] = (f.name, x)
    return [x for _, x in por.values()], conta


def fichas(d, chave, nome, avisos):
    """A lista de fichas, sem o que não for ficha."""
    r = []
    for x in lista(d.get(chave)):
        if isinstance(x, dict):
            r.append(x)
        else:
            avisos.append(f'{nome}: item pulado, não é uma ficha: {str(x)[:40]}')
    return r


# ---------- quem está vivo ----------

def tem_morte(texto):
    """O texto diz que a pessoa morreu? Vale data, "já falecida", "1901 a 1980"."""
    t = str(texto or '')
    faixas = re.sub(r'\b(?:citad[oa]s?|entre)\b[^,;.]*', '', t, flags=re.I)  # "citada de 1950 a 1960" e "entre 1940-1945" não são nascimento e morte
    return not SEM_NOTICIA.search(t) and bool(MORTE.search(t) or re.search(r'\d{4}\s*(?:a|até|-|\u2013)\s*\d{4}', faixas))


def morreu_no_texto(x, t):
    """Há notícia da morte em `t`, o que se escreveu da pessoa? Uma faixa de anos só vale como nascimento e morte no campo "anos", ou quando a nota
    começa por ela com dia e mês, ou é só ela. "Prefeito de 1973 a 1976" e "morou lá de 1975 a 1990" não dizem que alguém morreu."""
    if SEM_NOTICIA.search(t):
        return False
    return tem_morte(x.get('anos')) or bool(MORTE.search(t)) or bool(VIDA_NA_NOTA.match(str(x.get('nota') or '')))


def vida_de(registros, docs=(), posicoes=()):
    """Resume tudo o que se escreveu da mesma pessoa. dito: a ficha diz que vive. morreu: há notícia da morte, no ano `morte` se ele é conhecido.
    nasc: o ano em que nasceu. ate: o último ano em que pode ter nascido, por ter casado ou aparecido num papel. visto: um ano solto num texto, que só serve de pista.
    depois: "nasceu depois de 1950", que não diz até quando. teto: o mesmo que `ate`, contando também os pais e os filhos. Quem preenche é Gente.vidas()."""
    v = {'dito': any(x.get('vivo') is True for x in registros), 'morreu': False, 'morte': None, 'teto': None}
    nascs, ate, visto, depois = [], [], [], []
    for x in registros:
        t = str(x.get('anos') or '') if posicoes else '; '.join(str(x.get(k) or '') for k in ('anos', 'nota', 'relacao'))
        n = quando(x.get('nasc'))
        limite, apos = limites_do_nascimento(n and n['texto'], x.get('anos'), *(() if posicoes else (x.get('nota'),)))
        m = quando(x.get('morte'))
        if morreu_no_texto(x, t) or m and not SEM_NOTICIA.search(m['texto']) and (m['ano'] or tem_morte(m['texto'])):
            f = re.search(r'\d{4}\s*(?:a|até|-|\u2013)\s*(?:\d{1,2}/){0,2}(\d{4})', str(x.get('anos') or ''))
            v['morreu'], v['morte'] = True, v['morte'] or (m or {}).get('ano') or f and int(f[1])
        for f in fatos_de(x):
            if re.match(r'(?:Morre|Morreu|Falece|Faleceu)\b(?! (?:o|a) )', str(f.get('texto') or '')):
                v['morreu'], v['morte'] = True, v['morte'] or ano_de(f.get('ano'))
            ate.append((ano_de(f.get('ano')) or 9999) - (ADULTO if DE_ADULTO.match(str(f.get('texto') or '')) else 0))
        nascs.append(0 if apos else limite or ano_nasc(x) or 0)
        depois.append(apos or 0)
        ate += [u['ano'] - ADULTO for y in [x, *fichas_de(x, 'pares')] for u in casamentos(y) if u['ano']]
        ate += [u - ADULTO for u in (ano_de(c.get('ano')) or ano_de(c.get('texto')) for c in lista(x.get('casou_com')) if isinstance(c, dict)) if u]
        ate += [int(m[1]) - ADULTO for m in JA_ADULTO.finditer(t) if 'nasc' not in m[0]]
        ate += [int(a) for a in ([] if limite or apos else re.findall(r'(?<!\d)\d{4}(?!\d)', str(x.get('anos') or ''))) + re.findall(r'\bregistrad[oa]\b[^.;\d]{0,30}(?:\d{1,2}/){0,2}(\d{4})(?!\d)', t, re.I)]  # "citado em 1941": nesse ano já existia
        visto.append(0 if limite or apos else ano_de(t) or 0)
    for d in docs:
        for x in lista(d.get('papeis')):
            if isinstance(x, dict) and x.get('pos') in posicoes:
                papel = str(x.get('papel') or '')
                if re.search('óbito', str(d.get('tipo'))) and re.match(r'(?:[oa] )?falecid', papel, re.I) or re.search(r'já falecid', papel, re.I):
                    v['morreu'] = True
                ate.append((ano_de(d.get('ano')) or 9999) - (ADULTO if DE_ADULTO.match(papel) else 0))
    v['depois'] = max(depois, default=0) or None
    v['nasc'], v['ate'], v['visto'] = max(nascs, default=0) or None, min((a for a in ate if a < 9900), default=None), max(visto, default=0) or None
    return v


def decide(v, geracao, hoje):
    """'sim': a ficha diz que vive. 'talvez': não há notícia da morte e podia estar viva, então fica protegida. 'nao': já morreu."""
    if v['dito'] or v['morreu']:
        return 'sim' if v['dito'] else 'nao'
    if v['depois'] and v['depois'] > hoje - IDADE:
        return 'talvez'
    if not v['nasc'] and v['teto'] and v['teto'] <= hoje - IDADE:
        return 'nao'
    ano = v['nasc'] or v['ate'] or v['visto']
    return ('talvez' if ano > hoje - IDADE else 'nao') if ano else 'talvez' if geracao <= 3 else 'nao'


def motivo_de(v):
    if v['depois']:
        return f'nascimento depois de {v["depois"]} e nenhuma notícia da morte'
    return f'nascimento em {v["nasc"]} e nenhuma notícia da morte' if v['nasc'] else f'primeira notícia em {v["ate"] or v["visto"]} e nenhuma da morte' if v['ate'] or v['visto'] else 'nenhuma data, e é de uma geração recente'


def parece_viva(p, docs, hoje):
    """Sem notícia de morte e nova o bastante para estar viva. Devolve o motivo, ou None."""
    return parece_viva_grupo([p], docs, hoje)


def parece_viva_grupo(membros, docs, hoje):
    """Uma pessoa e seus ponteiros mesmo_que, como um grupo só. Olha só o que se escreveu dela: quem olha os parentes é Gente.vidas()."""
    posicoes = {m['pos'] for m in membros}
    v = {**vida_de(membros, docs, posicoes), 'dito': False}
    return motivo_de(v) if decide(v, min(map(ger, posicoes)), hoje) == 'talvez' else None


def so_a_prova(d, nome, n):
    """O registro de nascimento de quem está vivo: fica quem são os pais, e sai tudo que diz quando e onde foi."""
    tipo = d['tipo']
    return {'slug': f'registro-{n}', 'titulo': d['titulo'] if not re.search(r'\d', d['titulo']) else f'{tipo[:1].upper()}{tipo[1:]} de {nome}', 'tipo': tipo, 'data': None, 'ano': None, 'lugar': None, 'foto': None, 'link': None, 'transcricao': None,
            'explicacao': 'É o registro de alguém que está vivo. Por isso a data, o lugar e a foto não aparecem aqui.', 'papeis': d['papeis'], 'lido': None, '_vivo': True, '_nasc': True}


def quando(v):
    """Nascimento ou morte, escrito como ano, como texto ou como ficha inteira."""
    v = {'texto': str(v)} if isinstance(v, (str, int)) and not isinstance(v, bool) and v else v if isinstance(v, dict) else None
    t = str(v.get('texto') or v.get('ano') or '') if v else ''
    return {'texto': t, 'ano': ano_de(v.get('ano')) or ano_de(t), 'lugar': v.get('lugar') or None} if t else None


def casamentos(x):
    """O campo casamento, escrito como ano, como texto, como ficha ou como lista."""
    r = []
    for v in lista(x.get('casamento')):
        v = {'texto': str(v)} if isinstance(v, (str, int)) and not isinstance(v, bool) else v
        if isinstance(v, dict):
            t = str(v.get('texto') or v.get('ano') or '')
            r.append({'com': v.get('com'), 'ano': ano_de(v.get('ano')) or ano_de(t), 'texto': t or None, 'lugar': v.get('lugar') or None})
    return r


def fichas_de(x, k):
    """Os parentes escritos dentro de uma ficha. O lugar nesta lista é o número que a página usa no endereço."""
    return [y for y in lista(x.get(k)) if isinstance(y, dict) and y.get('nome')]


def fatos_de(x):
    return [f for f in lista(x.get('fatos')) if isinstance(f, dict)]


def origem_certa(x, onde, avisos):
    """O campo origem, escrito à mão: um lugar, ou uma ficha com o lugar dentro."""
    v = x.get('origem')
    if v is None or isinstance(v, str) and v.strip() or isinstance(v, dict) and isinstance(v.get('lugar'), str) and v['lugar'].strip():
        return
    x.pop('origem')
    if v:
        avisos.append(f'{onde}: "origem" fora do formato, saiu. Escreva "Portugal" ou {{"lugar": "Portugal", "provavel": true}}')


SO_DO_VIVO = ('id', 'pos', 'nome', 'sexo', 'rel', 'relacao', 'lado', 'par', 'par_id', 'nivel', 'ordem', 'mesmo_que', 'filho_de', 'irmao_de', 'casou_com', 'novo', 'anotado', 'mudado', 'filhos', 'irmaos', 'pares', 'outro_lado')


def parente(x, geracao, hoje, tratados, nomes, com_vivos=False):
    """Irmão, tio, sobrinho ou outro par. Se está vivo, ou pode estar, ficam só o nome, o sexo e o lugar na família. Com com_vivos, fica tudo."""
    x = dict(x)
    vida = x.pop('_vida', None) or decide(vida_de([x]), geracao, hoje)
    vivo = vida != 'nao'
    if vivo and x.get('vivo') is not True and str(x['nome']) not in tratados:
        tratados.append(str(x['nome']))
    for k, g in (('filhos', geracao - 1), ('irmaos', geracao), ('pares', geracao)):
        if x.get(k):
            x[k] = [parente(y, g, hoje, tratados, nomes, com_vivos) for y in fichas_de(x, k)]
    if x.get('outro_lado'):  # o outro pai ou a outra mãe de um meio-irmão, e quem vem acima: cada um com a posição na árvore do irmão
        x['outro_lado'] = [parente(y, geracao + ger(y['pos']) - 1, hoje, tratados, nomes, com_vivos) for y in fichas_de(x, 'outro_lado') if isinstance(y.get('pos'), int) and not isinstance(y['pos'], bool) and y['pos'] > 1]
    if vivo and not com_vivos:
        nomes.update({str(n): x.get('sexo') for n in lista(x.get('outros_nomes')) if n})  # sai da ficha, mas ainda precisa sair dos textos
        x = {k: x[k] for k in SO_DO_VIVO if x.get(k)}
        for k in ('rel', 'relacao'):
            if re.search(r'\d', str(x.get(k) or '')):  # "filho, nascido em 1980" conta quando a pessoa nasceu
                x[k] = 'parente' if re.search(r'\d', re.split('[,;(]', x[k])[0]) else re.split('[,;(]', x[k])[0].strip()
        for y in x.get('pares') or []:
            y.pop('casamento', None)
    x['vivo'] = vivo
    if vida == 'talvez':
        x['sem_noticia'] = True  # ninguém disse que vive: a página não pode dizer
    return x


# ---------- quem é quem, com os parentes de lado ----------

TITULOS = set('conego padre pe frei monsenhor capitao major alferes tenente coronel sargento ajudante dr dra doutor doutora d dona dom sr sra barao baronesa visconde comendador'.split())
SUFIXOS = {'filho', 'neto', 'junior', 'jr', 'sobrinho', 'segundo', 'segunda', 'terceiro', 'terceira'}
COMPOSTOS = {'maria', 'ana', 'jose', 'joao', 'antonio', 'antonia', 'fransisco', 'fransisca', 'manuel', 'luis', 'joaquin', 'pedro'}  # como som() os deixa. Costumam ter um segundo nome
SONS = [(re.compile(a), b) for a, b in (
    ('ph', 'f'), ('th', 't'), ('ch(?=r)', 'c'), ('^h', ''), ('y', 'i'), ('w', 'v'), ('k', 'c'), ('z', 's'), ('c(?=[ei])', 's'), ('g(?=[ei])', 'j'), ('(?<=[aeiou])[cp](?=t)', ''),
    ('(?<=[aeiou])[gm](?=n)', ''), (r'(.)\1+', r'\1'), ('m(?![aeiou])', 'n'), ('oe(?=l$)', 'ue'), ('ae(?=s$)', 'ai'))]
SEM_NOME = re.compile(r'(?:outr[oa]s?|mais|sem nome|nao|alguns|algumas|varios|varias|\d+)\b', re.I)
DUVIDA = re.compile(r'provavel|quase certo|talvez|possivel|pode ser')
POSICAO = re.compile(r'p\d+')


def apelido(s):
    """O slug de um nome: "Marcos Andiroba" vira marcos-andiroba."""
    return re.sub(r'[^a-z0-9]+', '-', dobra(str(s or '')).lower()).strip('-')


def som(w):
    """A palavra como se fala, para Isolina e Izolina serem a mesma. Só serve para comparar."""
    w = re.sub(r'[^a-z0-9]', '', dobra(w.lower().replace('ç', 's')))
    for r, por in SONS:
        w = r.sub(por, w)
    return w


def escritas(nome):
    """"Izolina (ou Isolina) Jequitibá" são dois jeitos de escrever. O apelido entre aspas sai."""
    s = re.sub('["\u201c\u201d][^"\u201c\u201d]*["\u201c\u201d]', ' ', str(nome or ''))
    m = re.search(r'(\S+)\s*\(\s*ou\s+([^)]+)\)', s, re.I)
    return [' '.join(re.sub(r'\([^)]*\)', ' ', t).split()) for t in ([s[:m.start()] + x + s[m.end():] for x in (m[1], m[2])] if m else [s])]


def pecas(nome):
    r = []
    for t in escritas(nome):
        p = [w for w in re.split(r'[\s,.;]+', t) if w and w.lower() not in LIGACAO | {'o', 'a'}]
        while len(p) > 1 and dobra(p[0]).lower() in TITULOS:
            p.pop(0)
        r.append([x for x in map(som, p) if x])
    return [p for p in r if p]


def mesmo_nome(curto, longo):
    """2: é o mesmo nome. 1: o primeiro é um pedaço do segundo, como "Fulgêncio" e "Fulgêncio Jequitibá". 0: não é."""
    achou = 0
    for a in pecas(curto):
        for b in pecas(longo):
            if a == b:
                return 2
            if len(a) < len(b) and a[0] == b[0] and set(a) <= set(b) and SUFIXOS & set(a) == SUFIXOS & set(b):
                achou = 1
    return achou


def ano_nasc(x):
    """O ano em que nasceu, quando está escrito com clareza. "Casou em 1897" e "morreu em 1917" não servem."""
    n = quando(x.get('nasc'))
    if n and n['ano']:
        return n['ano']
    for t in (str(x.get('anos') or ''), str(x.get('nota') or '')):
        m = re.match(r'(?:cerca de |por volta de )?(?:\d{1,2}/\d{1,2}/)?(\d{4})\b', t, re.I) or re.search(r'\b(?:nasc\w+|batizad[oa])\b[^.;]{0,45}?(?<!\d)(\d{4})\b', t, re.I)
        if m and 'entre' not in m[0]:
            return int(m[1])
    return None


def anos_da_nota(nota):
    """"14/08/1936 a 09/11/1996, no Rio" vira "1936 a 1996", para caber embaixo do nome."""
    t, data = str(nota or ''), r'(?:\d{1,2}/)?(?:\d{1,2}/)?(\d{4})\b'
    m = re.match(rf'(cerca de )?{data} (?:a|até) {data}', t)
    if m and VIDA_NA_NOTA.match(t):
        return f'{m[1] or ""}{m[2]} a {m[3]}'
    n = re.search(rf'\b(nasceu|batizad[oa]) ((?:[^\W\d]+ ){{1,5}}){data}', t, re.I)
    f, c = re.search(rf'\b(?:morreu|faleceu)\b[^.;\d]{{0,30}}{data}', t, re.I), re.search(rf'\bcasou em {data}', t, re.I)
    if n:
        cerca = 'volta' in n[2] or 'cerca' in n[2] or 'prov' in n[2]
        return f'{"cerca de " if cerca else ""}{n[3]} a {f[1]}' if f else f'cerca de {n[3]}' if cerca else f'{n[1].lower()} em {n[3]}'
    return f'morreu em {f[1]}' if f else f'casou em {c[1]}' if c else None


class Gente:
    """Todo mundo que está nos arquivos, cada um com um endereço, sem repetir ninguém.

    p8 é a posição 8. 8:3 é o irmão número 3 dela, 8:p0 o primeiro par, 8:f0 o primeiro filho escrito na ficha dela.
    8:3/0 é filho do irmão, 8:3/p0 é par dele, 8:3/i0 é irmão dele. 8:e2 veio da linha 2 de irmaos_e_filhos.
    s:slug veio de parentes.json, e n:slug de anotados.json. A página (js/1b-familia.js) usa os mesmos endereços."""

    def __init__(self, validas, avisos):
        self.nos, self.igual, self.avisos, self.vivo, self.vida = {}, {}, avisos, {}, {}
        self.novos, self.mudou, self.linhas = [], [], []
        self.conta = {'linhas': 0, 'nomes': 0, 'entraram': 0, 'juntaram': 0, 'fora': []}
        por_pos = {p['pos']: p for p in sorted(validas, key=lambda p: p['pos'])}
        for pos, p in por_pos.items():
            self.planta(f'p{pos}', p)
            if p.get('mesmo_que') in por_pos:
                self.igual[f'p{pos}'] = f'p{p["mesmo_que"]}'
        for pos in por_pos:
            self.filho(f'p{pos}', [f'p{q}' for q in (2 * pos, 2 * pos + 1) if q in por_pos])
            self.casamento_da_posicao(pos, por_pos)
        for pos, p in por_pos.items():
            self.desce(f'p{pos}', p)
        for id in list(self.nos):
            self.mesma_pessoa(id, self.endereco(id))
        for pos, p in por_pos.items():
            self.le_linhas(pos, p)

    # ----- o quadro -----

    def planta(self, id, x, e_par=False):
        """Põe a pessoa e os pares dela. Os filhos e irmãos vêm depois, em desce(), porque apontam para os pares."""
        if not POSICAO.fullmatch(id):
            self.arruma(x, e_par)
        self.nos[id] = {'x': x, 'pais': [], 'pares': [], 'soltos': [], 'g': None}
        for i, y in enumerate(fichas_de(x, 'pares')):
            k = self.dentro(id, f'p{i}')
            self.planta(k, y, True)
            self.liga('pares', id, k)

    @staticmethod
    def dentro(id, i):
        return f'{id[1:]}:{i}' if POSICAO.fullmatch(id) else f'{id}/{i}'

    def liga(self, k, a, b):
        for x, y in ((a, b), (b, a)):
            if y not in self.nos[x][k]:
                self.nos[x][k].append(y)

    def c(self, id):
        """O endereço que vale, quando a mesma pessoa tem mais de um."""
        visto = set()
        while id in self.igual and id not in visto:
            visto.add(id)
            id = self.igual[id]
        return id

    def filho(self, id, pais):
        """Liga aos pais, no máximo dois. Devolve se entrou alguém."""
        l, antes = self.nos[self.c(id)]['pais'], len(self.nos[self.c(id)]['pais'])
        for q in pais:
            q = self.c(q)
            if q != self.c(id) and q not in map(self.c, l) and len(l) < 2:
                l.append(q)
        return len(l) > antes

    def _une(self, id, l):
        return [q for q in dict.fromkeys(map(self.c, l)) if q != self.c(id)]

    def _todos(self, id, k):  # o que foi escrito em cada um dos endereços da mesma pessoa
        return [q for i, n in self.nos.items() if self.c(i) == self.c(id) for q in n[k]]

    def pais(self, id):
        return self._une(id, self.nos[self.c(id)]['pais'])

    def filhos(self, id):
        return [k for k in self.nos if k not in self.igual and self.c(id) in self.pais(k)]

    def pares(self, id):
        return self._une(id, self._todos(id, 'pares') + [q for f in self.filhos(id) for q in self.pais(f)])

    def irmaos(self, id):
        return self._une(id, [f for p in self.pais(id) for f in self.filhos(p)] + self._todos(id, 'soltos'))

    def acima(self, id):
        visto, fila = [], self.pais(id)
        for q in fila:
            if q not in visto:
                visto.append(q)
                fila += self.pais(q)
        return visto

    def nome(self, id):
        return str(self.nos[id]['x']['nome'])

    def endereco(self, id):
        """O jeito de escrever esse endereço nos arquivos."""
        if POSICAO.fullmatch(id):
            return id
        if '/' not in id and id[:2] in ('s:', 'n:'):
            return id[2:]
        return f'{self.endereco(id.rpartition("/")[0] or "p" + id.partition(":")[0])}>{self.nome(id)}'

    # ----- o que está escrito dentro das fichas -----

    def arruma(self, x, e_par):
        """Datas e casamentos num formato só. O casamento de um parente passa para o par dele."""
        for k in ('nasc', 'morte'):
            if k in x:
                x[k] = quando(x[k])
        n, m = ((x.get(k) or {}).get('ano') for k in ('nasc', 'morte'))
        if not x.get('anos') and (n or m):
            x['anos'] = f'{n} a {m}' if n and m else f'nasceu em {n}' if n else f'morreu em {m}'
        l, ps = casamentos(x), fichas_de(x, 'pares')
        x.pop('casamento', None)
        for u in l:
            com = u.pop('com')
            certos = [y for y in ps if mesmo_nome(com, y['nome'])] if com else ps
            if e_par or not ps and not com:
                x.setdefault('casamento', u)
            elif len(certos) == 1:
                certos[0]['casamento'] = u
            elif com and not certos:
                x['pares'] = lista(x.get('pares')) + [{'nome': str(com), 'casamento': u}]
            else:
                self.avisos.append(f'{x["nome"]}: em "casamento", diga em "com" com quem foi. Há {len(ps)} pessoas em "pares"')

    def casamento_da_posicao(self, pos, por_pos):
        p, casal = por_pos[pos], por_pos.get(pos ^ 1) if pos > 1 else None
        l, ps = casamentos(p), fichas_de(p, 'pares')
        p.pop('casamento', None)
        for u in l:
            com = u.pop('com')
            certos = [y for y in ps if com and mesmo_nome(com, y['nome'])]
            if len(certos) == 1:
                certos[0].setdefault('casamento', u)
            elif casal and (not com or mesmo_nome(com, casal['nome'])):
                p['casamento'] = u
            else:
                self.avisos.append(f'{pos} {p["nome"]}: "casamento" não entrou. ' + (f'{com} não está em "pares"' if com else 'Diga em "com" com quem foi, e ponha a pessoa em "pares"'))

    def do_par(self, y, donos, onde):
        """O campo "par" de um filho ou irmão leva o nome de quem está em "pares" do pai ou da mãe. Devolve os dois."""
        l = [(q, k) for q in donos for k in self._todos(q, 'pares') if ':' in k]
        for n in (2, 1):
            certos = [t for t in l if mesmo_nome(y['par'], self.nome(t[1])) == n]
            if len(certos) == 1:
                y['par'], y['par_id'] = self.nome(certos[0][1]), certos[0][1]
                return certos[0]
        self.avisos.append(f'{onde}: "par" diz {y["par"]}, que não está em "pares"' + (f' de {" nem de ".join(map(self.endereco, donos))}' if donos else ''))
        return None

    def desce(self, id, x, com=None):
        """Filhos, irmãos e pares escritos dentro de uma ficha, em qualquer profundidade. com: o outro pai, quando se desce por um par."""
        ps = [self.dentro(id, f'p{i}') for i in range(len(fichas_de(x, 'pares')))]
        for k in ps:
            self.desce(k, self.nos[k]['x'], id)
        posicao = POSICAO.fullmatch(id)
        for i, y in enumerate(fichas_de(x, 'filhos')):
            k = self.dentro(id, f'f{i}' if posicao else i)
            self.planta(k, y)
            so_um = y.get('par') == '?' and bool(y.pop('par'))
            outro = com or (self.do_par(y, [id], f'{self.endereco(id)}, filho {y["nome"]}') or (0, 0))[1] if y.get('par') or com else None
            if not outro and not so_um and not y.get('par') and len(ps) == 1:  # um casamento só: é dele
                outro = y['par_id'] = ps[0]
            elif not outro and not so_um and len(ps) > 1:
                self.avisos.append(f'{self.endereco(id)}: o filho {y["nome"]} não diz de qual casamento é. Ponha em "par" o nome da mãe ou do pai')
            self.filho(k, [id, outro] if outro else [id])
            self.desce(k, y)
        for i, y in enumerate(fichas_de(x, 'irmaos')):
            k = self.dentro(id, i if posicao else f'i{i}')
            self.planta(k, y)
            q = 2 * int(self.c(id)[1:]) if posicao else 0
            donos = [f'p{q + n}' for n, l in enumerate(('pai', 'mae')) if posicao and f'p{q + n}' in self.nos and y.get('lado') in (None, '', l)]
            par = posicao and y.get('par') and self.do_par(y, donos, f'{id}, irmão {y["nome"]}')
            if par:
                y['lado'] = 'mae' if par[0] == f'p{q + 1}' else 'pai'
            if par or donos:
                self.filho(k, par or donos)
            else:
                self.liga('soltos', k, id)
            self.desce(k, y)

    def mesma_pessoa(self, id, onde):
        """mesmo_que dentro de um parente: a pessoa já está em outro lugar da árvore."""
        x = self.nos[id]['x']
        if POSICAO.fullmatch(id) or x.get('mesmo_que') is None:
            return
        q, erro = self.acha(x['mesmo_que'])
        if q and q in self.acima(id):
            erro = 'Aponta para o pai, a mãe ou alguém acima dela'
        elif q and q != self.c(id):
            pais = self.pais(id)
            self.igual[id] = x['mesmo_que'] = q
            self.filho(q, [p for p in pais if p != q and q not in self.acima(p)])
            if q not in self.acima(q):
                return
            del self.igual[id]
            erro = 'Assim a pessoa viraria antepassada de si mesma'
        self.avisos.append(f'{onde}: "mesmo_que" não vale. {erro or "Aponta para a própria pessoa"}')
        x.pop('mesmo_que')

    # ----- irmaos_e_filhos: texto livre, quase sempre repetido -----

    def le_linhas(self, pos, p):
        """Junta cada linha com quem já está na árvore. Quem falta entra. Quem não dá para saber fica só na ficha."""
        id, espera, usados = f'p{pos}', [], set()
        for i, x in enumerate(fichas_de(p, 'irmaos_e_filhos')):
            self.conta['linhas'] += 1
            rel, nota, nome = dobra(str(x.get('relacao') or '')).lower(), str(x.get('nota') or ''), str(x['nome'])
            tipo = 'filho' if rel.startswith('filh') else 'irmao' if re.match(r'(?:mei[oa][- ]?)?irma', rel) else None
            varios = bool(re.match(r'(?:filh[oa]|irmao|irma)s\b', rel))
            nomes = [n for n in re.split(r',\s*|\s+e\s+', nome) if n] if varios else [nome]
            for j, n in enumerate(nomes):
                self.conta['nomes'] += 1
                y = {'nome': n, 'sexo': x.get('sexo') or (None if varios else 'F' if re.match(r'filha|irma(?!o)|meia', rel) else 'M'), 'nota': nota or None, 'relacao': x.get('relacao'), 'vivo': x.get('vivo'),
                     'nivel': x['nivel'] if x.get('nivel') in NIVEIS else 'familia' if 'segundo a familia' in rel else 'provavel' if DUVIDA.search(rel) or re.match('(?:muito )?provavel', dobra(nota).lower()) else 'certo'}
                y['anos'] = x.get('anos') or (None if varios else anos_da_nota(nota))
                if 'sem nome' in rel or SEM_NOME.match(dobra(n)):
                    self.fora(pos, x, y, 'não diz o nome de ninguém')
                elif not tipo:
                    self.fora(pos, x, y, f'"{x.get("relacao") or ""}" não diz de quem é filho. Para entrar no desenho, ponha em parentes.json')
                else:
                    espera.append((f'{pos}:e{i}' + (f'-{j}' if varios else ''), x, y, self.outro_pai(id, y) if tipo == 'filho' else None, tipo))
        for igual in (2, 1):  # primeiro os nomes iguais, depois os que são um pedaço do outro
            resto = []
            for k, x, y, com, tipo in espera:
                pais = ([id, com] if com else [id]) if tipo == 'filho' else self.pais(id)
                l = [q for q in (self.candidatos(id, com) if tipo == 'filho' else self.irmaos(id)) if q not in usados and mesmo_nome(y['nome'], self.nome(q)) >= igual and self.combina(y, self.nos[q]['x'])]
                if igual == 1:
                    l = [q for q in l if not POSICAO.fullmatch(q)]  # o próprio antepassado, só com o nome igual
                if len(l) == 1 and (igual == 2 or self.seguro(y, l[0])):
                    usados.add(l[0])
                    self.conta['juntaram'] += 1
                    self.linhas.append((x, y, l[0], 0))
                    if self.filho(l[0], pais) and l[0] not in self.novos:
                        self.mudou.append(l[0])
                        if self.nos[l[0]]['x'].get('lado'):
                            self.avisos.append(f'{self.endereco(l[0])} está com "lado", como meio-irmão, mas a ficha {pos} diz que é filho dali também. Ficou como filho dos dois: corrija um dos lugares')
                elif l:
                    self.fora(pos, x, y, f'pode ser {" ou ".join(map(self.nome, l))}. Na dúvida, não juntei: escreva o nome inteiro nos dois lugares')
                elif igual == 2:
                    resto.append((k, x, y, com, tipo))
                else:
                    self.conta['entraram'] += 1
                    self.planta(k, y)
                    self.novos.append(k)
                    usados.add(k)
                    self.linhas.append((x, y, k, 0))
                    if pais:
                        self.filho(k, pais)
                    else:
                        self.liga('soltos', k, id)
            espera = resto

    def fora(self, pos, x, y, porque):
        self.linhas.append((x, y, None, ger(pos) - 1))
        self.conta['fora'].append(f'{pos}: {y["nome"]}: {porque}')

    def outro_pai(self, id, y):
        """"filho, com Odete Imbuia" e "com Odete. Nasceu em 1904" dizem quem é a mãe."""
        nome = r"((?:[A-ZÀ-Þ][\w'-]+|d[aeo]s?)(?:\s+(?:[A-ZÀ-Þ][\w'-]+|d[aeo]s?))*)"
        m = re.search(r',\s*com ' + nome, str(y['relacao'] or '')) or re.match('com ' + nome, str(y['nota'] or ''))
        l = [q for q in self.pares(id) if mesmo_nome(m[1], self.nome(q))] if m else []
        if m and len(l) != 1:
            self.avisos.append(f'{id}: em irmaos_e_filhos, {y["nome"]} é "com {m[1]}", que não está em "pares" dessa ficha')
        return l[0] if len(l) == 1 else None

    def candidatos(self, id, com):
        """Quem pode ser esse filho: os filhos da pessoa, e os do par dela que ainda não têm os dois pais."""
        l = [q for q in self.filhos(id) if not com or com in self.pais(q) or len(self.pais(q)) < 2]
        return l + [q for par in ([com] if com else self.pares(id)) for q in self.filhos(par) if q not in l and len(self.pais(q)) < 2]

    @staticmethod
    def combina(a, b):
        x, y = ano_nasc(a), ano_nasc(b)
        return not (a.get('sexo') and b.get('sexo') and a['sexo'] != b['sexo']) and not (x and y and abs(x - y) > 3)

    def seguro(self, y, q):
        """"Maria" e "Maria José" podem ser duas irmãs. Só junta se o resto é sobrenome da casa ou se o ano é o mesmo."""
        a, b, x = pecas(y['nome'])[0], pecas(self.nome(q))[0], self.nos[q]['x']
        casa = {w for p in self.pais(q) for l in pecas(self.nome(p)) for w in l[1:]}
        return len(a) > 1 or a[0] not in COMPOSTOS or b[1] in casa or bool(ano_nasc(y)) and ano_nasc(y) == ano_nasc(x)

    # ----- parentes.json e anotados.json -----

    def acha(self, ref):
        """A pessoa de um endereço escrito num arquivo: (endereço, None) ou (None, o que está errado)."""
        partes = [t.strip() for t in str(ref if isinstance(ref, (str, int)) else '').split('>')]
        s, m = partes[0], re.fullmatch(r'p?\s*(\d+)', partes[0], re.I)
        id = f'p{int(m[1])}' if m else s if s in self.nos else next((k + apelido(s) for k in ('s:', 'n:') if k + apelido(s) in self.nos), None)
        if m and id not in self.nos:
            return None, f'Não há ninguém na posição {int(m[1])}'
        if not id:
            iguais = [f'"{self.endereco(q)}"' for q in self.nos if q not in self.igual and s and mesmo_nome(s, self.nome(q)) == 2][:3]
            return None, f'Não achei "{s}". ' + (f'Você quis dizer {" ou ".join(iguais)}?' if iguais else 'Use a posição ("p4"), alguém ao lado dela ("p4>Nome") ou o slug de quem está neste arquivo')
        for t in partes[1:]:
            volta = self._une(id, self.irmaos(id) + self.pares(id) + self.filhos(id))
            l = next((l for l in ([q for q in volta if mesmo_nome(t, self.nome(q)) >= n] for n in (2, 1)) if l), [])
            if len(l) != 1:
                nomes = ', '.join(map(self.nome, l or volta)) or 'ninguém'
                return None, f'"{t}" pode ser mais de uma pessoa ao lado de {self.endereco(id)}: {nomes}' if l else f'Não achei "{t}" ao lado de {self.endereco(id)}. Ali há: {nomes}'
            id = l[0]
        return self.c(id), None

    def e_endereco(self, s):
        return not isinstance(s, str) or bool(re.search(r'[>:]|^\s*p?\d+\s*$', s)) or s == s.lower() or any(k + apelido(s) in self.nos for k in ('s:', 'n:'))

    def entra(self, arquivos):
        """Quem foi escrito fora das fichas. arquivos: [(letra do endereço, nome do arquivo, fichas)]."""
        todos = []
        for letra, arq, l in arquivos:
            for x in l:
                nome, s = ' '.join(str(x.get('nome') or '').split()), apelido(x.get('slug') or x.get('nome'))
                if not nome or not s:
                    self.avisos.append(f'{arq}: parente sem nome, pulado: {x.get("slug") or ""}')
                elif f'{letra}:{s}' in self.nos:
                    self.avisos.append(f'{arq}: há dois com o slug "{s}". O segundo, {nome}, ficou de fora: dê outro slug a ele')
                elif f's:{s}' in self.nos:
                    self.avisos.append(f'{arq}: "{s}" já está em parentes.json, e valeu o de lá. Pode apagar daqui')
                else:
                    self.nos[f'{letra}:{s}'] = {'x': {**x, 'nome': nome}}
                    todos.append((f'{letra}:{s}', f'{arq}, {s}'))
        for id, onde in todos:
            x, l = self.nos[id]['x'], []
            for u in lista(x.get('casou_com')):
                u = u if isinstance(u, dict) else {'com': u}
                if self.e_endereco(u.get('com')):
                    l.append(u)
                    continue
                # um nome que não é endereço: a pessoa entra junto, como par
                x['pares'] = lista(x.get('pares')) + [{**{k: v for k, v in u.items() if k not in ('com', 'ano', 'texto', 'lugar')}, 'nome': ' '.join(u['com'].split()), 'casamento': {k: u.get(k) for k in ('ano', 'texto', 'lugar')} if u.get('ano') or u.get('texto') else None}]
            x['casou_com'] = l
        for id, onde in todos:
            self.planta(id, self.nos[id]['x'])
        for id, onde in todos:
            self.desce(id, self.nos[id]['x'])
        for id, onde in todos:
            self.mesma_pessoa(id, onde)
        for id, onde in todos:
            x, l = self.nos[id]['x'], []
            for u in x['casou_com']:
                q, erro = self.acha(u.get('com'))
                if q and q != self.c(id):
                    self.liga('pares', self.c(id), q)
                    l.append({k: v for k, v in {**(casamentos({'casamento': u}) or [{}])[0], 'com': q, 'ordem': u.get('ordem'), 'nivel': u.get('nivel') if u.get('nivel') in NIVEIS else None}.items() if v})
                else:
                    self.avisos.append(f'{onde}: "casou_com" não vale. {erro or "Aponta para a própria pessoa"}')
            x['casou_com'] = l
        for id, onde in todos:
            self.poe_pais(id, onde)
        self.geracoes()
        for id, onde in todos:
            if self.nos[id]['g'] is None:
                self.avisos.append(f'{onde}: não se liga a ninguém da árvore, e ficou de fora. Confira "filho_de", "irmao_de" e "casou_com"')
                self.nos = {k: n for k, n in self.nos.items() if k != id and not k.startswith(id + '/')}
            else:
                self.novos.append(id)

    def poe_pais(self, id, onde):
        x, pais = self.nos[id]['x'], []
        refs = x.get('filho_de') if isinstance(x.get('filho_de'), list) else lista(x.get('filho_de'))
        so_um = any(r in (None, '', '?') for r in refs)
        for r in refs:
            if r in (None, '', '?'):
                continue
            q, erro = self.acha(r)
            if q and q != self.c(id) and self.c(id) not in self.acima(q):
                pais += [q] if q not in pais else []
            else:
                so_um = True
                self.avisos.append(f'{onde}: "filho_de" não vale. {erro or "Assim a pessoa viraria antepassada de si mesma"}')
        if len(pais) > 2:
            self.avisos.append(f'{onde}: "filho_de" tem mais de dois. Valeram os dois primeiros')
        if len(pais) == 1 and not so_um:
            l = [q for q in self.pares(pais[0]) if q != self.c(id)]
            if len(l) == 1:
                self.avisos.append(f'{onde}: "filho_de" só diz {self.nome(pais[0])}. Entrou como filho do casal, com {self.nome(l[0])}. Se não é, escreva ["{self.endereco(pais[0])}", "?"]')
                pais.append(l[0])
            elif l:
                self.avisos.append(f'{onde}: {self.nome(pais[0])} teve mais de um par. Diga os dois em "filho_de", para o filho ficar no casamento certo')
        self.filho(id, pais[:2])
        if x.get('irmao_de') is not None:
            q, erro = self.acha(x.pop('irmao_de'))
            if not q or q == self.c(id) or self.c(id) in self.acima(q):
                self.avisos.append(f'{onde}: "irmao_de" não vale. {erro or "Aponta para a própria pessoa, ou para alguém abaixo dela"}')
            elif self.pais(q):
                lado = {'pai': 'M', 'mae': 'F'}.get(x.get('lado'))
                self.filho(id, [k for k in self.pais(q) if not lado or self.nos[k]['x'].get('sexo') in (None, lado)])
            else:
                x['irmao_de'] = q
                self.liga('soltos', id, q)
        for q in self.irmaos(id):
            if id not in self.igual and mesmo_nome(self.nome(id), self.nome(q)) == 2 and self.combina(x, self.nos[q]['x']):
                self.avisos.append(f'{onde}: {self.endereco(q)} tem o mesmo nome e os mesmos pais. Entraram como duas pessoas. Se é uma só, ponha "mesmo_que": "{self.endereco(q)}"')

    # ----- gerações, quem está vivo e o que vai para a página -----

    def geracoes(self):
        """A geração de cada um, contada como ger(): 1 é a pessoa 1, 2 são os pais, 0 são os filhos dela."""
        viz = {k: [] for k in self.nos}
        for k, n in self.nos.items():
            n['g'] = ger(int(k[1:])) if POSICAO.fullmatch(k) else None
            for q, d in [(q, 1) for q in n['pais']] + [(q, 0) for q in n['pares'] + n['soltos'] + [self.c(k)] * (k in self.igual)]:
                viz[k].append((self.c(q), d))
                viz[self.c(q)].append((k, -d))
        fila = [k for k, n in self.nos.items() if n['g'] is not None]
        for k in fila:
            for q, d in viz[k]:
                if self.nos[q]['g'] is None:
                    self.nos[q]['g'] = self.nos[k]['g'] + d
                    fila.append(q)

    def vidas(self, da_posicao, hoje):
        """Uma decisão por pessoa, com tudo o que se escreveu dela em todos os lugares e com o que se sabe dos pais e dos filhos.
        da_posicao(pos) dá o resumo e a geração de um antepassado, que o monta() já juntou."""
        self.geracoes()
        escrito, g = {}, {}
        for k, n in self.nos.items():
            escrito.setdefault(self.c(k), []).append(n['x'])
            g[self.c(k)] = min(n['g'], g.get(self.c(k), 99))
        for x, y, k, _ in self.linhas:
            if k:
                escrito[self.c(k)].append(y)
        vida = {}
        for a in escrito:
            vida[a] = vida_de(escrito[a])
            if POSICAO.fullmatch(a):
                v, g[a] = da_posicao(int(a[1:]))
                vida[a] = {**v, 'nasc': v['nasc'] or vida[a]['nasc'], 'depois': v['depois'] or vida[a]['depois'], 'ate': min(filter(None, (v['ate'], vida[a]['ate'])), default=None)}
            vida[a]['teto'] = vida[a]['ate']
        # O filho nasceu quando os pais já eram grandes, e antes de eles morrerem. O ano escrito na ficha vale mais do que essa conta.
        pais, mudou = {a: self.pais(a) for a in vida}, True
        while mudou:
            mudou = False
            for a, l in pais.items():
                for q in l:
                    e, m = vida[a]['nasc'] or vida[a]['teto'], vida[q]['morte']
                    for b, ano in ((q, e and e - FILHO), (a, m and m + (self.nos[q]['x'].get('sexo') != 'F'))):
                        if ano and not vida[b]['nasc'] and ano < (vida[b]['teto'] or 9999):
                            vida[b]['teto'], mudou = ano, True
        self.resumo = vida
        for k, n in self.nos.items():
            self.vida[k] = decide(vida[self.c(k)], g[self.c(k)], hoje)
            self.vivo[k] = self.vida[k] != 'nao'
            if not POSICAO.fullmatch(k):
                n['x']['_vida'] = self.vida[k]
        for x, y, k, gx in self.linhas:  # a linha segue a pessoa. Se um dos nomes dela está vivo, protege a linha toda
            x['_vida'] = max(x.get('_vida') or 'nao', self.vida[k] if k else decide(vida_de([y]), gx, hoje), key=('nao', 'talvez', 'sim').index)

    def saida(self, com_vivos=False):
        """O que a página recebe em "parentes": quem não está escrito dentro da ficha de um antepassado. Pares de (ficha, geração)."""
        r = []
        for k in self.novos:
            x = {a: b for a, b in self.nos[k]['x'].items() if a not in ('slug', 'relacao')}
            vivo = lambda u: not com_vivos and (self.vivo[k] or self.vivo[self.c(u['com'])])
            x['casou_com'] = [{a: b for a, b in u.items() if a in ('com', 'ordem', 'nivel')} if vivo(u) else u for u in x.get('casou_com') or []]
            r.append(({**x, 'id': k, 'filho_de': self.pais(k), 'novo': k.startswith('n:')}, self.nos[k]['g']))
        for k in dict.fromkeys(self.mudou):  # já está numa ficha, mas a linha disse quem é o outro pai
            r.append(({'id': k + '+', 'nome': self.nome(k), 'mesmo_que': k, 'filho_de': self.pais(k), '_vida': self.vida[k]}, self.nos[k]['g']))
        return r


# ---------- tirar os nomes dos vivos de todos os textos ----------

class Esconde:
    """Troca o nome de quem está vivo por "Pessoa viva" em qualquer texto.

    Vale o nome inteiro, com ou sem acento, em letra grande ou pequena, e também o primeiro nome sozinho
    quando nenhum falecido tem o mesmo. O nome de um falecido nunca é cortado no meio, nem quando o papel
    escreve de outro jeito (Resende e Rezende). Num papel de mais de 110 anos só sai o nome inteiro de quem a
    família disse que vive: ali, "Joaquim de Souza" é outra pessoa. A página (js/1b-familia.js) segue a mesma regra."""

    ANTES, DEPOIS = r'(?<![^\W\d_])', r'(?![^\W\d_])'
    SANTO = ''.join(f'(?<!{x} )' for x in ('Sao', 'Santa', 'Santo', 'S.', 'Sta.', 'Senhora', 'SAO', 'SANTA', 'SANTO', 'SENHORA')).replace('.', r'\.')  # "Santa Clara" não é a Clara da família
    ARTIGO = {'': '', 'a': '', 'o': '', 'da': 'de ', 'do': 'de ', 'na': 'em ', 'no': 'em ', 'pela': 'por ', 'pelo': 'por ', 'ao': 'a ', 'à': 'a '}
    MAIS = re.compile(r"\s+(d[aeo]s?\s+)?([A-ZÀ-Þ][\w'’-]+)")

    def __init__(self, vivos, mortos, lugares=(), ditos=None, papeis=()):
        """ditos: os que a família disse que vivem; sem isso, todos. papeis: os nomes que os documentos citam."""
        self.vivos = {v: s for v, s in vivos.items() if v and v != ESCONDIDO}  # nome: sexo
        self.ditos = set(self.vivos) if ditos is None else set(ditos)
        self.mortos = {m for m in mortos if m}
        self.trocas, self.velhos = 0, set()  # velhos: os textos antigos já prontos, em que ficou nome igual ao de um vivo
        partes = lambda n: [w for w in re.split(r'[\s.]+', dobra(n)) if w]
        fortes = lambda n: [w for w in partes(n)[1:] if w.lower() not in LIGACAO and len(w) > 1]
        primeiros = {partes(m)[0].lower() for m in self.mortos if partes(m)}
        primeiros |= {dobra(n).lower() for n in lugares if ' ' not in n}  # uma cidade pode ter nome de gente
        todos = sorted({re.escape(w) for v in self.vivos for w in fortes(v)}, key=len, reverse=True)
        self.regras, self.sos, self.ambiguos = [], set(), set()  # regras: (o que trocar, sexo, é o nome inteiro?, foi dito que vive?)
        for v in sorted(self.vivos, key=len, reverse=True):
            p = partes(v)
            if not p:
                continue
            self.regras.append((re.compile(self.ANTES + r'[\W_]+'.join(map(re.escape, p)) + self.DEPOIS, re.I), self.vivos[v], len(p) > 1, v in self.ditos and len(p) > 1))
            so = p[0].lower() not in primeiros
            resto = todos if so else [re.escape(w) for w in fortes(v)]
            (self.sos if so else self.ambiguos).add(p[0])
            nome = f'(?:{re.escape(p[0])}|{re.escape(p[0].upper())})'
            liga = r'(?:\s+(?:(?:d[aeo]s?|e)\s+)?(?i:' + '|'.join(resto) + '))' if resto else ''
            if so or liga:
                self.regras.append((re.compile(self.ANTES + self.SANTO + nome + (liga + ('*' if so else '+') if liga else '') + self.DEPOIS), self.vivos[v], False, False))
        fixos = {m for n in self.mortos for m in (n, ' '.join(n.split()[:2]))} | {n for n in lugares if ' ' in n}
        fixos = sorted((r'\s+'.join(map(re.escape, dobra(m).split())) for m in fixos), key=len, reverse=True)
        self.fixos = re.compile(self.ANTES + '(?:' + '|'.join(fixos) + ')' + self.DEPOIS, re.I) if fixos else None
        # para saber que o nome no texto é de outra pessoa
        sons = lambda l: {tuple(q) for n in l for q in pecas(n) if len(q) > 1}
        self.som_mortos, self.som_vivos = sons(self.mortos), sons(self.vivos)
        self.sobrenomes_vivos = {som(w) for v in self.vivos for w in fortes(v)} | {som(w) for n in lugares for w in n.split()}
        self.sobrenomes = {som(w) for n in [*self.mortos, *papeis] for w in fortes(n)} - self.sobrenomes_vivos

    def e_outro(self, s, a, b):
        """O pedaço de s entre a e b é o nome de quem já morreu, ou de gente de fora da família?"""
        nome, sons, fim, m = s[a:b], [], b, True
        while m and (m := self.MAIS.match(s, fim)):  # o nome inteiro, como está escrito ali
            nome, fim = nome + m[0], m.end()
        sons = tuple(x for x in (som(w) for w in nome.split() if w.lower() not in LIGACAO) if x)
        if sons not in self.som_vivos and any(sons[:len(q)] == q for q in self.som_mortos):
            return True
        m = self.MAIS.match(s, b)
        return bool(m) and som(m[2]) not in self.sobrenomes_vivos and bool(m[1] or som(m[2]) in self.sobrenomes)

    def acha(self, s, r, inteiro):
        """Onde a regra r vale em s, sem os nomes que são de outra pessoa."""
        d = dobra(s)
        fixos = [m.span() for m in self.fixos.finditer(d)] if self.fixos else []
        for a, b in (m.span() for m in r.finditer(d)):
            if not any(x <= a and y >= b and y - x > b - a for x, y in fixos) and (inteiro or not self.e_outro(s, a, b)):
                yield a, b

    def texto(self, s, antigo=False):
        for r, sexo, inteiro, dito in self.regras:
            if antigo and not dito:
                continue
            sai, fim = [], 0
            for a, b in self.acha(s, r, inteiro):
                art = re.search(r'(?<![^\W_])([oa]|[dn][oa]|pel[oa]|ao|à) $', s[:a], re.I)
                i = art.start(1) if art else a
                comeco = not s[:i].strip() or re.search(r'[.!?:"\u201c]\s*$', s[:i])
                t = art[1].lower() if art else ''
                t = ('a ' if t == 'a' and sexo == 'M' else self.ARTIGO[t]) + 'uma pessoa viva'  # "deu a Paulo" não é artigo
                if comeco:
                    t = ESCONDIDO if not art else t[0].upper() + t[1:]
                sai += [s[fim:i], t]
                fim = b
                self.trocas += 1
            s = ''.join(sai) + s[fim:]
        if antigo:
            self.velhos.add(s)
        return s

    def tudo(self, v, menos=(), antigo=False):
        if isinstance(v, str):
            return self.texto(v, antigo)
        if isinstance(v, list):
            return [self.tudo(x, menos, antigo) for x in v]
        if isinstance(v, dict):
            return {k: x if k in menos else self.tudo(x, menos, antigo) for k, x in v.items()}
        return v

    def restos(self, v):
        """Os nomes de vivos que ainda aparecem nos dados prontos."""
        if isinstance(v, (dict, list)):
            return [n for x in (v.values() if isinstance(v, dict) else v) for n in self.restos(x)]
        if not isinstance(v, str) or v in self.mortos:
            return []
        return [v[a:b] for r, _, inteiro, dito in self.regras if dito or v not in self.velhos for a, b in self.acha(v, r, inteiro)]

    def no_arquivo(self, texto):
        """A última olhada, no arquivo inteiro: o nome completo de quem a família disse que vive."""
        d, iguais = dobra(texto), {dobra(m).lower() for m in self.mortos}
        return [v for v in self.ditos if ' ' in v and v in self.vivos and dobra(v).lower() not in iguais and any(not self.dentro(d, m.span()) for m in re.finditer(self.ANTES + r'\s+'.join(map(re.escape, dobra(v).split())) + self.DEPOIS, d, re.I))]

    def dentro(self, d, span):  # faz parte do nome de um falecido?
        a, b = span
        return bool(self.fixos) and any(m.start() <= a - max(0, a - 80) and m.end() >= b - max(0, a - 80) and m.end() - m.start() > b - a for m in self.fixos.finditer(d[max(0, a - 80):b + 80]))


# ---------- a montagem ----------

def quem_vive(dados, hoje=None):
    """({nome: sexo} de quem está vivo ou pode estar, {nomes dos falecidos}), com os parentes de todos os arquivos.
    É a mesma conta da página. O lançamento e as provas usam para não escrever o nome de quem vive."""
    return monta(dados, '.', hoje=hoje, so_nomes=True)


def monta(dados, fotos, sem_vivos=False, hoje=None, com_vivos=False, so_nomes=False, enderecos=None):
    """Lê a pasta dos dados e devolve (html, avisos, conta). so_nomes: para antes, e devolve quem_vive().
    enderecos: {nome da foto: endereço}, para site/app.py. A página busca as fotos no site, em vez de levá-las dentro."""
    dados, fotos = pathlib.Path(dados), pathlib.Path(fotos)
    hoje = hoje or datetime.date.today().year
    avisos = []
    bp = le(dados, 'pessoas.json', 'pessoas', avisos, obrigatorio=True)
    bd, bl = le(dados, 'documentos.json', 'documentos', avisos), le(dados, 'lugares.json', 'lugares', avisos)
    bh, bf = le(dados, 'historias.json', 'historias', avisos), le(dados, 'familia.json', None, avisos)
    anotados, de_onde = junta_anotados(dados, avisos)
    lados = [('s', 'parentes.json', fichas(le(dados, 'parentes.json', 'parentes', avisos), 'parentes', 'parentes.json', avisos)), ('n', 'anotados.json', anotados)]

    # familia.json: tudo nele é opcional
    fora = set()
    for q in lista(bf.get('fora')):
        if isinstance(q, int) and q > 1:
            fora.add(q)
        else:
            avisos.append(f'familia.json: posição de "fora" não vale: {q}')

    def e_fora(pos):  # a posição fora e quem viria acima dela
        while pos > 1:
            if pos in fora:
                return True
            pos >>= 1
        return False

    # pessoas: primeiro resolve grupos de implexo (mesmo_que) e decide vivo/morto por grupo
    # ANTES de aplicar 'fora', para que uma canônica viva em 'fora' continue protegendo seus ponteiros.
    brutos_p = fichas(bp, 'pessoas', 'pessoas.json', avisos)
    brutos = fichas(bd, 'documentos', 'documentos.json', avisos)

    todas_validas = []
    por_pos_todos = {}
    for raw in brutos_p:
        pos = raw.get('pos')
        if not isinstance(pos, int) or isinstance(pos, bool) or pos < 1 or not raw.get('nome') or pos in por_pos_todos:
            avisos.append(f'pessoa pulada (sem posição, sem nome ou repetida): {pos} {raw.get("nome")}')
            continue
        p = dict(raw)
        p['nome'] = ' '.join(str(p['nome']).split())
        if p.get('conjuge'):  # outro jeito de escrever "pares"
            p['pares'] = lista(p.get('pares')) + [y for y in fichas_de(p, 'conjuge') if y['nome'] not in [z['nome'] for z in fichas_de(p, 'pares')]]
        p.pop('conjuge', None)
        por_pos_todos[pos] = p
        todas_validas.append(p)

    # Resolve mesmo_que em cada ficha (sem ciclos nem alvos inexistentes) considerando também quem está em 'fora'
    raiz_grupo = {}
    for p in todas_validas:
        pos = p['pos']
        mq = p.get('mesmo_que')
        if mq is None:
            raiz_grupo[pos] = pos
            continue
        if not isinstance(mq, int) or isinstance(mq, bool) or mq < 1 or mq == pos:
            if not e_fora(pos):
                avisos.append(f'{pos} {p["nome"]}: mesmo_que inválido ({mq}), ignorado')
            p.pop('mesmo_que', None)
            raiz_grupo[pos] = pos
        elif mq not in por_pos_todos:
            if not e_fora(pos):
                avisos.append(f'{pos} {p["nome"]}: mesmo_que aponta para posição que não existe ({mq}), ignorado')
            p.pop('mesmo_que', None)
            raiz_grupo[pos] = pos
        else:
            vistos_mq, atual = {pos}, mq
            while atual in por_pos_todos and por_pos_todos[atual].get('mesmo_que') is not None:
                prox = por_pos_todos[atual].get('mesmo_que')
                if not isinstance(prox, int) or isinstance(prox, bool) or prox < 1 or prox in vistos_mq or prox not in por_pos_todos:
                    atual = None
                    break
                vistos_mq.add(prox)
                atual = prox
            if atual is None:
                if not e_fora(pos):
                    avisos.append(f'{pos} {p["nome"]}: ciclo em mesmo_que, ignorado')
                p.pop('mesmo_que', None)
                raiz_grupo[pos] = pos
            else:
                p['mesmo_que'] = atual
                raiz_grupo[pos] = atual

    ponteiros_manuais = {p['pos']: p['mesmo_que'] for p in todas_validas if p.get('mesmo_que') and not e_fora(p['pos'])}
    auto_implexo(todas_validas, bf, e_fora, brutos, hoje, avisos, ponteiros_manuais)
    for p in todas_validas:
        mq = p.get('mesmo_que')
        raiz_grupo[p['pos']] = mq if mq in por_pos_todos else p['pos']

    # Agrupa canônica + ponteiros (incluindo quem está em 'fora') e decide vivo/morto antes de chamar anota()
    grupos = {}
    for p in todas_validas:
        grupos.setdefault(raiz_grupo[p['pos']], []).append(p)

    resumo = {r: vida_de(l, brutos, {m['pos'] for m in l}) for r, l in grupos.items()}
    geracao = {r: min(ger(m['pos']) for m in l) for r, l in grupos.items()}

    # Agora aplica 'fora'; ponteiros cuja canônica saiu herdam dados e proteções do grupo
    validas = []
    por_pos_bruto = {}
    for p in todas_validas:
        pos = p['pos']
        if e_fora(pos):
            avisos.append(f'posição {pos} fora por escolha da família: não entrou')
            continue
        por_pos_bruto[pos] = p
        validas.append(p)

    # Se a canônica de um grupo saiu por 'fora', promove o primeiro membro visível (ou limpa mesmo_que)
    nova_canon = {}
    for p in validas:
        raiz_g = raiz_grupo[p['pos']]
        if p.get('mesmo_que') and p['mesmo_que'] not in por_pos_bruto:
            if raiz_g not in nova_canon:
                nova_canon[raiz_g] = p['pos']
                p.pop('mesmo_que', None)
            else:
                p['mesmo_que'] = nova_canon[raiz_g]

    # quem é quem, com os parentes de lado: junta os repetidos antes de decidir quem está vivo
    gente = Gente(validas, avisos)
    gente.entra(lados)
    gente.vidas(lambda pos: (resumo[raiz_grupo[pos]], geracao[raiz_grupo[pos]]), hoje)
    vida = {r: decide(v, geracao[r], hoje) for r, v in resumo.items()}  # vale para quem está em "fora". Dos outros, os parentes também contam
    vida.update({raiz_grupo[p['pos']]: gente.vida[f'p{p["pos"]}'] for p in validas})
    grupo_vivo = {r: v != 'nao' for r, v in vida.items()}

    pessoas, vistos, vivos, nomes_vivos, nomes_mortos, ditos = [], set(), set(), {}, set(), set()

    def anota(x, desce=True):
        formas = {str(x['nome']), *(n for n in escritas(x['nome']) if n)}  # "Izolina (ou Isolina)" são dois nomes
        if x.get('vivo'):
            nomes_vivos.update({n: x.get('sexo') for n in formas})
            ditos.update(() if x.get('sem_noticia') else formas)
        else:
            nomes_mortos.update(formas, (str(n) for n in lista(x.get('outros_nomes'))))
        for y in [y for k in ('filhos', 'irmaos', 'pares', 'outro_lado') for y in x.get(k) or []] if desce else ():
            anota(y)

    def nivel_certo(x, onde, padrao='certo'):
        if x.get('nivel') not in NIVEIS:
            if x.get('nivel'):
                avisos.append(f'{onde}: {x["nivel"]}')
            x['nivel'] = 'familia' if x.get('nivel') else padrao

    def dos_lados(p, campos):
        """Irmãos, pares e outros parentes da ficha, já sem o que não se mostra de quem está vivo."""
        pos, tratados = p['pos'], []
        for k in campos:
            ok = [x for x in lista(p.get(k)) if isinstance(x, dict) and x.get('nome')]
            if len(ok) < len(lista(p.get(k))):
                avisos.append(f'{pos}: em "{k}", {len(lista(p.get(k))) - len(ok)} sem nome, pulado')
            p[k] = [parente(x, ger(pos) - (k in ('filhos', 'irmaos_e_filhos')), hoje, tratados, nomes_vivos, com_vivos) for x in ok]
            for x in p[k]:
                if k != 'irmaos_e_filhos':
                    nivel_certo(x, f'{pos}: nível desconhecido em "{k}"', 'familia' if k == 'pares' else 'certo')
                if k == 'pares' and p['vivo'] and not com_vivos:
                    x.pop('casamento', None)
                anota(x)
        if tratados:
            avisos.append(f'{pos} {p["nome"]}: parentes sem notícia de morte, tratados como vivos: {", ".join(tratados)}')

    motivo_avisado = set()
    for p in validas:
        pos = p['pos']
        vistos.add(pos)
        raiz_g = raiz_grupo[pos]
        canon = por_pos_todos[raiz_g]
        if pos != raiz_g and not grupo_vivo[raiz_g]:
            for k in ('sexo', 'anos', 'nasc', 'morte', 'titulo', 'id'):
                if not p.get(k) and canon.get(k):
                    p[k] = dict(canon[k]) if isinstance(canon[k], dict) else canon[k]
            if not p.get('outros_nomes') and canon.get('outros_nomes'):
                p['outros_nomes'] = list(canon['outros_nomes'])
        if vida[raiz_g] == 'talvez' and raiz_g not in motivo_avisado:
            motivo_avisado.add(raiz_g)
            avisos.append(f'{pos} {p["nome"]}: {motivo_de(gente.resumo[gente.c(f"p{pos}")])}. Foi tratada como viva, e a página diz "sem notícia da morte". Se já morreu, preencha "morte" (sem data, escreva "Já morreu")')
        p['vivo'] = grupo_vivo[raiz_g]
        if grupo_vivo[raiz_g]:
            vivos.add(pos)
            nomes_grupo = []
            for m in grupos[raiz_g]:
                nomes_grupo.append(m['nome'])
                nomes_grupo.extend(map(str, lista(m.get('outros_nomes'))))
            nomes_vivos.update({n: p.get('sexo') or canon.get('sexo') for n in nomes_grupo})
            ficha_viva = {'pos': pos, 'nome': p['nome'], 'sexo': p.get('sexo') or canon.get('sexo'), 'vivo': True, 'nivel': p['nivel'] if p.get('nivel') in NIVEIS else 'certo'}
            if vida[raiz_g] == 'sim':
                ditos.update(nomes_grupo)
            else:
                ficha_viva['sem_noticia'] = p['sem_noticia'] = True
        if grupo_vivo[raiz_g] and not com_vivos:  # de quem está vivo só entram o nome, o sexo e a família
            if p.get('mesmo_que'):
                ficha_viva['mesmo_que'] = p['mesmo_que']
            else:
                campos = [k for k in ('irmaos', 'pares', 'filhos') if p.get(k)]
                ficha_viva.update({k: p[k] for k in campos})
                dos_lados(ficha_viva, campos)
            pessoas.append(ficha_viva)
            continue
        if p['vivo']:
            p['nivel'] = p.get('nivel') or 'certo'
        origem_certa(p, f'{pos} {p["nome"]}', avisos)
        if p.get('nivel') not in NIVEIS:
            avisos.append(f'{pos} {p["nome"]}: nível desconhecido ({p.get("nivel")}), virou "familia"')
            p['nivel'] = 'familia'
        for k in ('nasc', 'morte'):
            v = p.get(k)
            v = {'texto': str(v)} if isinstance(v, (str, int)) and v else v if isinstance(v, dict) else None
            if v:
                v = {'texto': str(v.get('texto') or v.get('ano') or ''), 'ano': ano_de(v.get('ano')), 'lugar': v.get('lugar') or None, **({'pais': str(v['pais'])} if v.get('pais') else {})}
            p[k] = v
        for k in ('outros_nomes', 'historia', 'duvidas'):
            p[k] = [str(x) for x in lista(p.get(k)) if x]
        fatos = []
        for f in lista(p.get('fatos')):
            if isinstance(f, dict) and f.get('texto'):
                fatos.append({**f, 'texto': str(f['texto']), 'ano': ano_de(f.get('ano')), 'docs': [str(x) for x in lista(f.get('docs'))]})
            else:
                avisos.append(f'{pos}: fato pulado, sem texto')
        p['fatos'] = fatos
        p['passo'] = p.get('passo') if isinstance(p.get('passo'), dict) else {}
        p['passo']['docs'] = [str(x) for x in lista(p['passo'].get('docs'))]
        if p.get('casamento') and not com_vivos and grupo_vivo[raiz_grupo[pos ^ 1]]:  # a data também é de quem está vivo
            p.pop('casamento')
        dos_lados(p, ('irmaos', 'pares', 'irmaos_e_filhos') + (('filhos',) if p.get('filhos') else ()))
        anota(p, False)  # os de lado já passaram por dos_lados()
        pessoas.append(p)
    parentes, tratados = [], []
    for x, g in gente.saida(com_vivos):
        x = parente(x, g, hoje, tratados, nomes_vivos, com_vivos)
        nivel_certo(x, f'{x["id"]}: nível desconhecido')
        anota(x)
        parentes.append(x)
    if tratados:
        avisos.append(f'parentes sem notícia de morte, tratados como pessoa viva: {", ".join(tratados)}')
    for x in [y for p in pessoas for k in DENTRO for z in p.get(k) or [] for y in cada(z)] + [y for x in parentes for y in cada(x)]:
        origem_certa(x, x['nome'], avisos)
    if so_nomes:
        return nomes_vivos, nomes_mortos
    if 1 not in vistos:
        raise SystemExit('pessoas.json: falta a posição 1. É dela que a árvore sobe.')
    for pos in sorted(vistos):
        if pos > 1 and pos >> 1 not in vistos:
            avisos.append(f'{pos}: o filho dela ou dele ({pos >> 1}) não está na lista')

    # avisa se há antepassados pendurados acima de um ponteiro mesmo_que escrito à mão (eles ficam fora do desenho)
    ponteiros = {p['pos']: p['mesmo_que'] for p in pessoas if p.get('mesmo_que') and p['pos'] in ponteiros_manuais}
    for pos in sorted(vistos):
        anc = pos >> 1
        while anc >= 1:
            if anc in ponteiros:
                avisos.append(f'{pos}: está acima de um ponteiro mesmo_que (posição {anc}); mova os pais para a posição canônica {ponteiros[anc]}')
                break
            anc >>= 1

    # documentos
    cru = {d['slug']: d for d in brutos if isinstance(d.get('slug'), str)}
    chaves_vivas = {dobra(n).lower() for n in nomes_vivos} - {dobra(n).lower() for n in nomes_mortos}
    so_de_vivo = lambda n: bool(n) and dobra(' '.join(str(n).split())).lower() in chaves_vivas
    docs, slugs, registros = [], set(), {}  # registros: o papel de nascimento de quem está vivo, pelo slug que ele tinha. O slug costuma ter o ano
    for d in brutos:
        s = d.get('slug')
        if not isinstance(s, str) or not re.fullmatch(r'[\w-]+', s) or not d.get('titulo') or s in slugs:
            avisos.append(f'documento pulado (sem título, repetido ou com slug que não vale): {s}')
            continue
        slugs.add(s)
        d = {**d, 'titulo': str(d['titulo']), 'ano': ano_de(d.get('ano')), 'tipo': str(d.get('tipo') or 'papel')}
        d['papeis'] = [x for x in lista(d.get('papeis')) if isinstance(x, dict) and (x.get('pos') or x.get('nome')) and not (isinstance(x.get('pos'), int) and e_fora(x['pos']))]
        d['_vivo'] = any(x.get('pos') in vivos for x in d['papeis'])
        dono = next((por_pos_todos[x['pos']]['nome'] if x.get('pos') in vivos else str(x['nome']) for x in d['papeis'] if (x.get('pos') in vivos or not x.get('pos') and so_de_vivo(x.get('nome'))) and NASCEU.match(str(x.get('papel') or ''))), None)
        no_titulo = REGISTRO_DE.match(d['titulo'])
        dono = dono or no_titulo and so_de_vivo(no_titulo[1]) and no_titulo[1]
        d['_nasc'] = bool(dono) and not com_vivos
        d['_vivo'] = d['_vivo'] and not com_vivos
        if d['_nasc']:
            avisos.append(f'{s}: é o registro de uma pessoa viva. A data, o lugar, a foto, o link e o texto saíram. Ficou só o que prova quem são os pais')
            d = so_a_prova(d, dono, len(registros) + 1)
            registros[s] = d
        elif d['_vivo']:
            avisos.append(f'{s}: cita pessoa viva, o papel dela saiu')
        if d['_vivo']:
            d['papeis'] = [x for x in d['papeis'] if x.get('pos') not in vivos and not (d['_nasc'] and so_de_vivo(x.get('nome')))]
        if d.get('link') and not re.match(r'https?://', str(d['link'])):
            avisos.append(f'{s}: o link não começa com http, saiu')
            d['link'] = None
        docs.append(d)

    if registros:
        slugs = {registros[s]['slug'] if s in registros else s for s in slugs}
        aponta = lambda v: {k: registros[x]['slug'] if k == 'doc' and x in registros else [registros[y]['slug'] if isinstance(y, str) and y in registros else y for y in x] if k == 'docs' and isinstance(x, list) else aponta(x) for k, x in v.items()} if isinstance(v, dict) \
            else [aponta(x) for x in v] if isinstance(v, list) else re.sub(r'\[\[([\w-]+)\|', lambda m: f'[[{registros[m[1]]["slug"] if m[1] in registros else m[1]}|', v) if isinstance(v, str) else v
        dias = {str(d.get(k)) for d in brutos if d.get('slug') in registros for k in ('data',) if d.get(k)}
        for p in pessoas:  # "Registra o filho" no dia do papel conta a mesma coisa
            sai = [f for f in p.get('fatos') or [] if any(s in registros and ano_de(cru[s].get('ano')) == f['ano'] for s in f['docs']) or str(f.get('data')) in dias]
            if sai:
                p['fatos'] = [f for f in p['fatos'] if f not in sai]
                avisos.append(f'{p["pos"]} {p["nome"]}: saiu o fato que conta quando nasceu uma pessoa viva: {"; ".join(f["texto"][:60] for f in sai)}')
        pessoas, parentes, bh, bp = aponta(pessoas), aponta(parentes), aponta(bh), aponta(bp)
        for onde, x in [(f'{p["pos"]} {p["nome"]}', p) for p in pessoas] + [(x['nome'], x) for x in parentes] + [(f'história {h.get("slug")}', h) for h in lista(bh.get('historias')) if isinstance(h, dict)]:
            for dia in dias & set(re.findall(r'\d{1,2}/\d{1,2}/\d{4}', json.dumps(x, ensure_ascii=False))):
                avisos.append(f'{onde}: o texto ainda diz {dia}, o dia do registro de uma pessoa viva. Tire')

    # lugares
    lugares, ls = [], set()
    for l in fichas(bl, 'lugares', 'lugares.json', avisos):
        n = lambda k: isinstance(l.get(k), (int, float)) and not isinstance(l.get(k), bool)
        if l.get('slug') and l.get('nome') and n('lat') and n('lon') and abs(l['lat']) <= 85 and abs(l['lon']) <= 180 and l['slug'] not in ls:
            ls.add(l['slug'])
            lugares.append(l)
        else:
            avisos.append(f'lugar pulado (sem slug, sem nome, sem latitude e longitude, ou repetido): {l.get("slug") or l.get("nome")}')

    # histórias
    historias = []
    for h in fichas(bh, 'historias', 'historias.json', avisos):
        if not h.get('slug') or not h.get('titulo') or not isinstance(h.get('blocos'), list) or any(x['slug'] == h['slug'] for x in historias):
            avisos.append(f'história pulada (sem slug, sem título, sem blocos ou repetida): {h.get("slug")}')
            continue
        h = {'resumo': '', 'lugar': '', **h, 'anos': str(h.get('anos') or '?')}
        certos = [b for b in h['blocos'] if isinstance(b, dict) and b.get('t') in BLOCOS and (not BLOCOS[b['t']] or b.get(BLOCOS[b['t']]))]
        if len(certos) < len(h['blocos']):
            avisos.append(f'história {h["slug"]}: blocos pulados, de tipo desconhecido ou vazios: {len(h["blocos"]) - len(certos)}')
        h['blocos'] = certos
        for b in h['blocos']:
            if b['t'] == 'cap':
                b['data'], b['tit'] = str(b.get('data') or ''), str(b.get('tit') or '')
            if b['t'] in ('candidatos', 'linha'):
                b['l'] = [{**x, 'data': str(x.get('data') or '')} for x in lista(b['l']) if isinstance(x, dict)]
            if b['t'] == 'conta':
                b['l'] = [x for x in lista(b['l']) if isinstance(x, list) and len(x) == 2]
            for k in ('x', 'docs', 'l', 'f'):
                if k in b:
                    b[k] = lista(b[k])
        for k in ('firme', 'lado', 'falta', 'fontes'):
            h[k] = [str(x) for x in lista(h.get(k))]
        h['liga'] = [q for q in lista(h.get('liga')) if isinstance(q, int)]
        h['quem'] = [q for q in lista(h.get('quem')) if isinstance(q, list) and len(q) == 2]
        historias.append(h)
        citados = [k for b in h['blocos'] for k in (b.get('docs') or []) + ([b['doc']] if b.get('doc') else [])] + re.findall(r'\[\[([\w-]+)\|', json.dumps(h['blocos'], ensure_ascii=False))
        avisos += [f'história {h["slug"]}: documento citado não existe: {k}' for k in citados if k not in slugs]
        avisos += [f'história {h["slug"]}: pessoa não existe: {q}' for q in [x[0] for x in h['quem']] + h['liga'] if q not in vistos]

    # citações que não levam a lugar nenhum
    for p in pessoas:
        citados = list((p.get('passo') or {}).get('docs') or [])
        lug = [(p.get(k) or {}).get('lugar') for k in ('nasc', 'morte')]
        for f in p.get('fatos') or []:
            citados += f['docs']
            lug.append(f.get('lugar'))
        avisos += [f'{p["pos"]}: documento citado não existe: {s}' for s in citados if s not in slugs]
        avisos += [f'{p["pos"]}: lugar sem ficha: {s}' for s in lug if s and s not in ls]
    for x in [y for p in pessoas for k in DENTRO for z in p.get(k) or [] for y in cada(z)] + [y for x in parentes for y in cada(x)]:
        avisos += [f'{x["nome"]}: documento citado não existe: {s}' for s in lista(x.get('docs')) if s not in slugs]
        avisos += [f'{x["nome"]}: lugar sem ficha: {s}' for s in ((x.get(k) or {}).get('lugar') for k in ('nasc', 'morte', 'casamento')) if s and s not in ls]
    for d in docs:
        if d.get('lugar') and d['lugar'] not in ls:
            avisos.append(f'{d["slug"]}: lugar sem ficha: {d["lugar"]}')
        for x in d['papeis']:
            if x.get('pos') and x['pos'] not in vistos:
                avisos.append(f'{d["slug"]}: papel aponta para posição que não existe: {x["pos"]}')

    # nomes dos ramos: os que a família escolheu, ou os sobrenomes
    nome_de = {p['pos']: p['nome'] for p in pessoas}
    escolhidos = bf.get('ramos') if isinstance(bf.get('ramos'), dict) else {}
    ramos = {}
    for r, de in DE.items():
        e = escolhidos.get(str(r))
        e = e.get('nome') if isinstance(e, dict) else e
        dela, do_pai = sobrenome(nome_de.get(r)), sobrenome(nome_de.get(2 * r))
        if r % 2 and dela and do_pai and som(dela) not in {som(w) for q in (2 * r, 2 * r + 1) for w in str(nome_de.get(q) or '').split()}:
            dela = do_pai  # o último nome da avó costuma ser o do marido. O daquele lado é o do pai dela
        ramos[r] = str(e) if e else dela or do_pai or de[0].upper() + de[1:]
    vezes = [som(n) for n in ramos.values()]
    ramos = {r: n if escolhidos.get(str(r)) or vezes.count(som(n)) < 2 else f'{n} ({DE[r]})' for r, n in ramos.items()}
    curtos = bf.get('nomes_curtos') if isinstance(bf.get('nomes_curtos'), dict) else {}
    familia = {'titulo': str(bf.get('titulo') or 'Nossa família'), 'ramos': {r: {'nome': n} for r, n in ramos.items()}, 'fora': sorted(fora),
               'nomes_curtos': {k: str(v) for k, v in curtos.items() if str(k).isdigit() and (com_vivos or int(k) not in vivos)},
               'outra_arvore': outra_arvore(bf.get('outra_arvore'), sem_vivos, avisos), 'sem_vivos': bool(sem_vivos), 'com_vivos': bool(com_vivos), 'feita': datetime.date.today().strftime('%d/%m/%Y')}
    titulos = bf.get('lados') if isinstance(bf.get('lados'), dict) else {}  # o título de quando a página mostra um lado só
    if any(titulos.get(k) for k in ('pai', 'mae')):
        familia['lados'] = {k: str(titulos[k]) for k in ('pai', 'mae') if titulos.get(k)}
    descartados = fichas(bp, 'descartados', 'pessoas.json', avisos)

    # fotos
    arqs = {}
    for d in docs:
        if not d.get('foto'):
            d['foto'] = None
            continue
        if enderecos is not None:
            d['foto'] = d['foto'] if d['foto'] in enderecos else None
            continue
        f = fotos / pathlib.Path(str(d['foto'])).name
        if not f.is_file():
            avisos.append(f'{d["slug"]}: foto não encontrada: {d["foto"]}')
            d['foto'] = None
        elif not mime(f.read_bytes()[:16]):
            avisos.append(f'{d["slug"]}: a foto não é JPG, PNG nem WebP: {d["foto"]}')
            d['foto'] = None
        else:
            arqs[d['foto']] = f

    esc = None
    if sem_vivos:
        esc = Esconde(nomes_vivos, nomes_mortos, {str(l[k]) for l in lugares for k in ('nome', 'regiao') if l.get(k)}, ditos, {str(x['nome']) for d in docs for x in d['papeis'] if x.get('nome')})
        for n in sorted(set(nomes_vivos) & nomes_mortos):
            avisos.append(f'há uma pessoa viva e uma falecida com o mesmo nome ({n}): o nome da falecida ficou na ficha dela')
        pessoas, parentes, docs, historias, arqs = tira_vivos(esc, pessoas, parentes, docs, historias, arqs, avisos, hoje - IDADE)
        lugares, descartados, familia = esc.tudo(lugares, ('slug', 'nome', 'regiao')), esc.tudo(descartados), esc.tudo(familia)
        novos = {d['_era']: d['slug'] for d in docs}
        for x in descartados:
            x['docs'] = [novos[k] for k in lista(x.get('docs')) if k in novos]
        for n in sorted(esc.ambiguos):
            t = json.dumps([[{k: v for k, v in p.items() if k not in ('nome', 'outros_nomes')} for p in pessoas], parentes, docs, historias, descartados], ensure_ascii=False)
            t = esc.fixos.sub(' ', dobra(t)) if esc.fixos else dobra(t)
            if re.search(Esconde.ANTES + re.escape(n) + Esconde.DEPOIS, t):
                avisos.append(f'os textos citam "{n}" sem sobrenome. Há gente viva e falecida com esse primeiro nome: confira quem é')
    for d in docs:
        d['cita_vivo'] = bool(d.pop('_vivo', None)) or foto_sem_leitura(d, hoje - IDADE)  # a página não mostra a foto dele quando os nomes estão escondidos
        d.pop('_nasc', None)
        d.pop('_era', None)

    css = '\n'.join(f.read_text('utf-8') for f in [AQUI / 'estilo.css', *sorted((AQUI / 'css').glob('*.css'))])
    js = '\n'.join(f.read_text('utf-8') for f in sorted((AQUI / 'js').glob('*.js')))
    modelo = (AQUI / 'modelo.html').read_text('utf-8').replace('/*TITULO*/', html.escape(familia['titulo']))
    pacote = {'familia': familia, 'pessoas': pessoas, 'parentes': parentes, 'documentos': docs, 'lugares': lugares, 'historias': historias, 'descartados': descartados}

    def junta(imagens):
        t = json.dumps({**pacote, 'fotos': imagens}, ensure_ascii=False, separators=(',', ':'))
        t = t.replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
        h = modelo
        for k, v in (('/*CSS*/', css), ('/*DADOS*/', t), ('/*JS*/', js)):
            a, b = h.split(k, 1)
            h = a + v + b
        return h

    if enderecos is not None:
        familia['no_site'] = True
    imagens = embute(arqs) if enderecos is None else enderecos
    pagina = junta(imagens)
    if len(pagina.encode()) > TETO:
        antes, prog = len(pagina.encode()), redimensionador() if arqs else None
        mb = lambda n: f'{n / 1048576:.1f}'.replace('.', ',') + ' MB'
        quantas = 0
        if prog:
            imagens, quantas = encolhe(arqs, imagens, antes - TETO, prog)
            pagina = junta(imagens)
        agora, limite = len(pagina.encode()), TETO // 1048576
        if agora <= TETO:
            avisos.append(f'as {quantas} fotos mais pesadas, de {len(arqs)}, foram encolhidas para a página caber em {limite} MB. Eram {mb(antes)}, ficaram {mb(agora)}. Os seus arquivos continuam como estavam')
        else:
            maiores = [f'{k} ({mb(len(imagens[k]) * 3 // 4)})' for k in sorted(imagens, key=lambda k: -len(imagens[k]))[:3]]
            avisos.append(f'o arquivo ficou com {mb(agora)}, acima de {limite}. ' + ('As fotos já foram encolhidas o que dava. ' if quantas else f'O {prog} não conseguiu diminuir as fotos. ' if prog else 'Nenhum programa para encolher fotos foi encontrado (sips no macOS, ImageMagick ou ffmpeg). ' if arqs else '')
                          + (f'As maiores são {", ".join(maiores)}. Troque por fotos menores ou tire alguma' if maiores else 'Não é por causa das fotos: são os textos'))

    if esc:  # última conferência, no arquivo já pronto. Se sobrou algum nome, nada é gravado.
        sobrou = esc.restos(pacote) + esc.no_arquivo(junta({}))
        if sobrou:
            raise SystemExit(f'Não gravei: ainda há {len(set(sobrou))} nome de gente viva no arquivo. Confira nos dados: {", ".join(sorted(set(sobrou)))}')
    conta = {'pessoas': len(pessoas), 'documentos': len(docs), 'fotos': len(arqs), 'lugares': len(lugares), 'historias': len(historias), 'vivos': len(vivos),
             'parentes': len({gente.c(k) for k in gente.nos} - {f'p{q}' for q in vistos}),
             'lados_vivos': len({gente.c(k) for k, v in gente.vivo.items() if v} - {f'p{q}' for q in vistos}), 'linhas': gente.conta, 'anotados': de_onde}
    return pagina, avisos, conta


DENTRO = ('irmaos', 'pares', 'filhos', 'irmaos_e_filhos', 'outro_lado')
DE_LADO = ('irmaos', 'pares', 'conjuge', 'filhos', 'irmaos_e_filhos')  # onde os parentes ficam na ficha de um antepassado, em pessoas.json


def cada(x):
    """A ficha e todos os parentes escritos dentro dela."""
    yield x
    for k in DENTRO:
        for y in x.get(k) or []:
            yield from cada(y)


QUEM_CONTOU = re.compile(r'Quem contou\b')


def sem_contou(x):
    """Quem contou quase sempre está vivo, e pode nem estar na árvore: nesta versão, sai."""
    return {k: v for k, v in x.items() if k != 'contou' and not (k == 'por_que' and QUEM_CONTOU.match(str(v or '')))}


def foto_sem_leitura(d, limite):
    """Foto de papel recente que ninguém transcreveu: pode ter o nome de gente viva, e nada aqui avisa."""
    return bool(d.get('foto')) and not d.get('transcricao') and not (d['ano'] and d['ano'] <= limite)


def tira_vivos(esc, pessoas, parentes, docs, historias, arqs, avisos, limite):
    """A versão que pode ser mostrada: sem os nomes, e sem as fotos de papéis que citam gente viva.
    Até o ano `limite` ninguém que está vivo tinha nascido: o papel, o fato e a citação dessa época ficam como são."""
    antigo = lambda ano: bool(ano) and ano <= limite
    velhos = {d['slug'] for d in docs if antigo(d['ano'])}
    # o endereço de quem está em parentes.json tem o nome dentro: vira um número
    novo_id = {x['id']: f'{x["id"][0]}:{i}' for i, x in enumerate(parentes, 1) if x['id'][:2] in ('s:', 'n:')}

    def endereco(v):
        if isinstance(v, list):
            return [endereco(q) for q in v]
        if isinstance(v, dict):
            return {k: endereco(q) if k == 'com' else esc.tudo(q, ('lugar',)) for k, q in v.items()}
        a, b, c = v.partition('/') if isinstance(v, str) else (v, '', '')
        return f'{novo_id[a]}{b}{c}' if a in novo_id else v

    def limpa(l):
        r = []
        for x in map(sem_contou, l):
            y = {k: v if k in ('nome', 'outros_nomes', 'par', *DENTRO) else endereco(v) if k in ('id', 'par_id', 'mesmo_que', 'filho_de', 'irmao_de', 'casou_com') else esc.tudo(v, ('docs', 'hist', 'lugar')) for k, v in x.items()}
            y['nome'] = ESCONDIDO if x['vivo'] else x['nome']
            if y.get('par') and (y['par'] in esc.vivos or not x.get('par_id')):
                y['par'] = ESCONDIDO
            for k in DENTRO:
                if x.get(k):
                    y[k] = limpa(x[k])
            r.append(y)
        return r

    novas = []
    for p in map(sem_contou, pessoas):
        if p['vivo']:
            novas.append({**p, 'nome': ESCONDIDO, **{k: limpa(p[k]) for k in DENTRO if p.get(k)}})
            continue
        q = {k: v if k in ('nome', 'outros_nomes', 'id', *DENTRO) else [esc.tudo(f, ('lugar', 'docs'), antigo(f['ano'])) for f in v] if k == 'fatos' else esc.tudo(v, ('lugar', 'docs')) for k, v in p.items()}
        novas.append({**q, **{k: limpa(p[k]) for k in DENTRO if k in p}})
    lados = limpa(parentes)

    ficam, troca, imagens = [], {}, {}
    for d in docs:
        if d['_nasc'] or d['_vivo'] and not d['papeis']:
            avisos.append(f'{d["slug"]}: é de gente viva, não entrou nesta versão')
            continue
        antes, velho = esc.trocas, d['slug'] in velhos
        n = {k: v if k in ('slug', 'foto', 'link', 'lugar') else esc.tudo(v, (), velho and k in ('titulo', 'transcricao', 'papeis')) for k, v in d.items()}
        n = {**n, '_era': d['slug'], 'slug': f'papel-{len(ficam) + 1}'}
        cita = d['_vivo'] or not velho and esc.trocas > antes
        if cita or foto_sem_leitura(d, limite):  # a foto e o original mostram o nome. No papel antigo, só a nossa explicação fala de hoje
            if d.get('foto'):
                avisos.append(f'{d["slug"]}: {"cita pessoa viva" if cita else "a foto é de menos de 110 anos e não tem transcrição, então pode citar alguém vivo"}, a foto não entrou nesta versão')
            n['foto'] = n['link'] = None
        elif d.get('foto'):
            n['foto'] = f'foto-{len(ficam) + 1}'
            imagens[n['foto']] = arqs[d['foto']]
        troca[d['slug']] = n['slug']
        ficam.append(n)

    segue = lambda l: [troca[k] for k in l if k in troca]
    for p in novas:
        for x in p.get('fatos') or []:
            x['docs'] = segue(x['docs'])
        if p.get('passo'):
            p['passo']['docs'] = segue(p['passo']['docs'])
    todos = [y for x in novas + lados for y in cada(x)]
    for x in todos:
        if x.get('docs'):
            x['docs'] = segue(lista(x['docs']))

    contos = []
    for i, h in enumerate(historias, 1):
        liga = lambda s: re.sub(r'\[\[([\w-]+)\|([^\]]+)\]\]', lambda m: f'[[{troca[m[1]]}|{m[2]}]]' if m[1] in troca else m[2], s)
        h = json.loads(liga(json.dumps(h, ensure_ascii=False)))
        parte, blocos = None, []
        for b in h['blocos']:
            if b['t'] == 'cap':
                parte = ano_de(b['data']) or parte
            if b['t'] == 'linha':
                b['l'] = [esc.tudo(x, (), antigo(ano_de(x['data']))) for x in b['l']]
            blocos.append(esc.tudo(b, ('doc', 'docs', *(['l'] if b['t'] == 'linha' else [])), b['t'] == 'cita' and (b['doc'] in velhos if b.get('doc') else antigo(parte))))
        h = {**esc.tudo({**h, 'blocos': None}, ('slug',)), 'blocos': blocos}
        for b in h['blocos']:
            if b.get('docs'):
                b['docs'] = segue(b['docs'])
            if b.get('doc'):
                b['doc'] = troca.get(b['doc'])
        contos.append((h, i))
    renome = {h['slug']: f'historia-{i}' for h, i in contos}
    for h, i in contos:
        h['slug'] = f'historia-{i}'
    for x in todos:
        if x.get('hist'):
            x['hist'] = [renome[k] for k in lista(x['hist']) if k in renome]
    return novas, lados, ficam, [h for h, _ in contos], imagens


def mime(b):
    return 'image/png' if b[:4] == b'\x89PNG' else 'image/webp' if b[8:12] == b'WEBP' else 'image/jpeg' if b[:2] == b'\xff\xd8' else None


def redimensionador():
    """Primeiro programa disponível para reduzir fotos: sips (Mac), magick/convert (ImageMagick) ou ffmpeg."""
    # No Windows, "convert" no PATH costuma ser o utilitário de disco System32\convert.exe.
    candidatos = ('sips', 'magick', 'ffmpeg') if sys.platform == 'win32' else ('sips', 'magick', 'convert', 'ffmpeg')
    for nome in candidatos:
        if shutil.which(nome):
            return nome
    return None


def embute(arqs, lado=None, q=None, programa=None):
    """As fotos viram texto dentro da página. Com lado e q, encolhe antes."""
    out = {}
    prog = programa or (redimensionador() if lado else None)
    with tempfile.TemporaryDirectory() as t:
        for i, (nome, f) in enumerate(sorted(arqs.items())):
            b = f.read_bytes()
            if lado and prog:
                s = pathlib.Path(t) / f'{i}.jpg'
                if prog == 'sips':
                    cmd = ['sips', '-Z', str(lado), '-s', 'format', 'jpeg', '-s', 'formatOptions', str(q), str(f), '--out', str(s)]
                elif prog in ('magick', 'convert'):
                    cmd = [prog, str(f), '-resize', f'{lado}x{lado}>', '-quality', str(q), str(s)]
                else:
                    qv = str(max(2, round((100 - q) / 3)))
                    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', str(f), '-vf', f"scale='min({lado},iw)':'min({lado},ih)':force_original_aspect_ratio=decrease", '-q:v', qv, str(s)]
                r = subprocess.run(cmd, capture_output=True)
                if r.returncode == 0 and s.is_file() and s.stat().st_size < len(b):
                    b = s.read_bytes()
            out[nome] = f'data:{mime(b)};base64,' + base64.b64encode(b).decode()
    return out


def corte(tamanhos, falta):
    """O maior tamanho que uma foto pode ter para a conta fechar: só as que passam dele precisam encolher."""
    l = [*sorted(tamanhos, reverse=True), 0]
    return next((c for i in range(1, len(l)) if (c := (sum(l[:i]) - falta) / i) >= l[i]), 0)


def encolhe(arqs, imagens, sobra, prog):
    """Encolhe só o que precisa, começando pelas fotos mais pesadas. As leves ficam como estão. Devolve (imagens, quantas mudaram)."""
    novas = dict(imagens)
    for lado, q in ((2000, 72), (1700, 66), (1400, 60), (1200, 55), (1000, 50)):
        falta = sobra - sum(len(imagens[k]) - len(v) for k, v in novas.items())
        if falta <= 0:
            break
        maximo = corte([len(v) for v in novas.values()], falta)
        for k in sorted((k for k in novas if len(novas[k]) > maximo), key=lambda k: -len(novas[k])):
            if falta <= 0:
                break
            menor = embute({k: arqs[k]}, lado, q, prog)[k]
            if len(menor) < len(novas[k]):
                falta -= len(novas[k]) - len(menor)
                novas[k] = menor
    return novas, sum(novas[k] != imagens[k] for k in novas)


def main(argv=None):
    a = argparse.ArgumentParser(description='Junta os dados e as fotos da família em uma página só, que abre sem internet.')
    a.add_argument('dados', nargs='?', default='dados', help='pasta com pessoas.json e os outros (padrão: ./dados)')
    a.add_argument('fotos', nargs='?', help='pasta das fotos (padrão: fotos, ao lado da pasta dos dados)')
    a.add_argument('saida', nargs='?', help='arquivo que será criado (padrão: arvore.html, ao lado da pasta dos dados)')
    a.add_argument('--sem-vivos', action='store_true', help='troca o nome de quem está vivo por "Pessoa viva" dentro do próprio arquivo')
    a.add_argument('--com-vivos', action='store_true', help='põe também as datas, os lugares e os documentos de quem está vivo. Só para guardar em casa: nunca em site aberto')
    o = a.parse_args(argv)
    dados = pathlib.Path(o.dados).resolve()
    fotos = pathlib.Path(o.fotos) if o.fotos else dados.parent / 'fotos'
    if o.sem_vivos and o.com_vivos:
        raise SystemExit('--sem-vivos e --com-vivos pedem coisas contrárias: escolha uma.')
    saida = pathlib.Path(o.saida) if o.saida else dados.parent / ('arvore-sem-vivos.html' if o.sem_vivos else 'arvore.html')
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    pagina, avisos, n = monta(dados, fotos, o.sem_vivos, com_vivos=o.com_vivos)
    saida.write_text(pagina, 'utf-8')
    print(f'{saida}  {len(pagina.encode()) / 1048576:.1f} MB. Pessoas: {n["pessoas"]}, documentos: {n["documentos"]}, fotos: {n["fotos"]}, lugares: {n["lugares"]}, histórias: {n["historias"]}.')
    print(f' {n["vivos"]} {"pessoa viva" if n["vivos"] == 1 else "pessoas vivas"}: ' + ('os nomes não estão no arquivo.' if o.sem_vivos else 'com os dados, por causa de --com-vivos. NÃO ponha este arquivo em site aberto.' if o.com_vivos else 'só o nome, o sexo e o lugar na família estão no arquivo. Para mostrar a outras pessoas, use --sem-vivos.'))
    c = n['linhas']
    print(f' Parentes de lado: {n["parentes"]}, com {n["lados_vivos"]} {"pessoa viva" if n["lados_vivos"] == 1 else "pessoas vivas"}.' + (f' Em irmaos_e_filhos há {c["linhas"]} linhas, com {c["nomes"]} nomes: {c["juntaram"]} já estavam na árvore, {c["entraram"]} {"entrou" if c["entraram"] == 1 else "entraram"} agora e {len(c["fora"])} {"ficou" if len(c["fora"]) == 1 else "ficaram"} só na ficha.' if c['linhas'] else ''))
    if n['anotados']:
        print(f' Anotados na página: {", ".join(n["anotados"])}.')
    for x in c['fora']:
        print('  só na ficha:', x)
    for x in avisos:
        print(' aviso:', x)


if __name__ == '__main__':
    main()
