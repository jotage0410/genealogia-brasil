#!/usr/bin/env python3
"""Que papel falta de cada pessoa da família, e por qual começar.

Quem já morreu deixou três papéis que costumam dizer os pais: o do nascimento (batismo ou registro), o do casamento
e o do óbito. O script junta a árvore, o índice de papéis e o diário de buscas e diz o que já está em casa, o que só
foi visto em índice e o que falta. O papel que tira mais dúvida de uma vez vem primeiro.

  python3 ferramentas/faltam.py                           os dez que mais ajudam agora
  python3 ferramentas/faltam.py --todos                   uma linha por pessoa, com os três papéis
  python3 ferramentas/faltam.py --pessoa "Bento Jatobá"   tudo de uma pessoa
  python3 ferramentas/faltam.py --dados exemplo/arvore/dados
  python3 ferramentas/faltam.py --planilha                a lista inteira em minha-familia/o-que-falta.csv, para abrir no Excel

A planilha serve para dividir a busca com os primos: escreva quem vai procurar em "quem" e o que quiser em "anotacao".
Rode de novo quando achar papel: a lista se atualiza, e o que vocês escreveram fica.

Lê minha-familia/arvore/dados/, arquivos.csv e buscas.csv. Ainda não há árvore? Usa minha-familia/nomes.csv. Só grava
arquivo com --planilha, e não acessa a internet. Gente viva, ou que pode estar viva, fica de fora.
"""
import argparse
import datetime
import functools
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
sys.path.insert(0, str(AQUI / "arvore"))
import arquivos  # noqa: E402
import auditar  # noqa: E402
import buscas  # noqa: E402
import monta  # noqa: E402
import nomes  # noqa: E402
import tabela_csv  # noqa: E402

CASA = AQUI.parent / "minha-familia"
FONTES = AQUI.parent / "fontes"
HOJE = datetime.date.today().year
CIVIL = 1889  # começo do registro civil no país todo: metodos/07-certidoes.md
UFS = dict(zip("ac al ap am ba ce df es go ma mt ms mg pa pb pr pe pi rj rn rs ro rr sc sp se to".split(),
               "acre alagoas amapa amazonas bahia ceara distrito-federal espirito-santo goias maranhao mato-grosso mato-grosso-do-sul minas-gerais para paraiba "
               "parana pernambuco piaui rio-de-janeiro rio-grande-do-norte rio-grande-do-sul rondonia roraima santa-catarina sao-paulo sergipe tocantins".split()))
# De quem é o papel: "o batizado" e "a noiva" são; "pai do noivo" e "viúva" só aparecem nele
FATOS = {
    "nascimento": (re.compile(r"batis|batiz|nasc|certid", re.I), re.compile(r"^(?:[oa]s?\s+|quem\s+(?:foi\s+)?)?(?:filh[oa]\s+)?(?:nasceu|registrad|batizad|nascid|rec[ée]m|beb[êe]|crian[çc]a)", re.I)),
    "casamento": (re.compile(r"casam|matrim|proclam|habilita|edital|certid", re.I), re.compile(r"^(?:[oa]s?\s+)?(?:noiv|nubent|contraent|espos|marid|c[ôo]njug)", re.I)),
    "óbito": (re.compile(r"[óo]bito|falec|sepult|enterr|certid", re.I), re.compile(r"^(?:[oa]s?\s+|quem\s+(?:foi\s+|j[áa]\s+)?)?(?:morreu|faleceu|falecid|finad|defunt|mort|enterrad|sepultad)", re.I)),
}
NO_DIARIO = {"nascimento": re.compile(r"batis|batiz|nasc"), "casamento": re.compile(r"casam|casou|matrim|noiv|proclam"), "óbito": re.compile(r"obito|morte|morreu|falec|sepult|enterr")}
CASOU = re.compile(r"\bcas(?:a|ou|am|aram)(?:-se)? (?:\w+ )?com\b|^(?:se )?cas(?:ou|a-se|ou-se)\b", re.I)  # "testemunha no casamento da filha" não é o dela
SO_INDICE = re.compile(r"[íi]ndice|resumo|autom[áa]tic", re.I)
NIVEL = {"provavel": "provável", "familia": "só memória da família", "pista": "só uma pista"}
ORDEM = {"indice": 0, "achado": 0, "metade": 1, "nunca": 2, "zero": 3}


# ---------- as pessoas ----------

def ano(bloco, texto="", morte=False):
    """(ano, é aproximado?) do bloco nasc ou morte da ficha, ou do resumo "1901 a 1980"."""
    a, aprox, _ = auditar._ano_e_aprox(bloco, texto, "morte" if morte else "nasc")
    return a, aprox


def limites(bloco, texto="", morte=False):
    """(ano, de, até, como sabe). "Antes de" vem sem o primeiro limite, e "depois de", sem o último. "Por volta de" tem folga de 5."""
    a, aprox, _, de, ate = auditar._limites_data(bloco, texto, "morte" if morte else "nasc")
    if not aprox:
        return a, a, a, ""
    if de and ate:
        return a, de, ate, f"por volta de {a}" if (de, ate) == (a - 5, a + 5) else "pela data da ficha"
    return a, de, ate, f"a ficha só diz {'desde' if de else 'até'} quando"


class Arvore:
    """A árvore lida uma vez, com quem é quem e quem está vivo."""

    def __init__(self, pasta, hoje=HOJE):
        pasta, avisos = Path(pasta), []
        bf = monta.le(pasta, "familia.json", None, avisos)
        self.titulo, self.hoje = bf.get("titulo") or "Sua família", hoje
        self.fora = {q for q in monta.lista(bf.get("fora")) if isinstance(q, int) and q > 1}
        self.docs = monta.fichas(monta.le(pasta, "documentos.json", "documentos", avisos), "documentos", "documentos.json", avisos)
        self.lugares = {x.get("slug"): x for x in monta.fichas(monta.le(pasta, "lugares.json", "lugares", avisos), "lugares", "lugares.json", avisos)}
        self.p = {x["pos"]: x for x in monta.fichas(monta.le(pasta, "pessoas.json", "pessoas", avisos, obrigatorio=True), "pessoas", "pessoas.json", avisos)
                  if isinstance(x.get("pos"), int) and not isinstance(x["pos"], bool) and x["pos"] >= 1 and not self.e_fora(x["pos"])}
        citam, self.papeis_de = {}, {}  # {posição: papéis}, como está escrito, e com quem aparece em dois ramos em uma posição só
        for d in self.docs:
            for q in sorted({x["pos"] for x in monta.lista(d.get("papeis")) if isinstance(x, dict) and isinstance(x.get("pos"), int)}):
                citam.setdefault(q, []).append(d)
        grupos = {}
        for pos in self.p:
            grupos.setdefault(self.dono(pos), []).append(self.p[pos])
        self.vivas = {d for d, g in grupos.items() if any(x.get("vivo") is True for x in g) or monta.parece_viva_grupo(g, [d for x in g for d in citam.get(x["pos"], ())], hoje)}
        for d in self.docs:
            for q in sorted({self.dono(x["pos"]) for x in monta.lista(d.get("papeis")) if isinstance(x, dict) and isinstance(x.get("pos"), int)}):
                self.papeis_de.setdefault(q, []).append(d)
        self.fracos = {x["pos"]: x for x in auditar.auditar(pasta, hoje)["passos_fracos"]}

    def e_fora(self, pos):
        return any(pos >> i in self.fora for i in range(pos.bit_length()))

    def dono(self, pos):
        """A mesma pessoa pode estar em duas posições (mesmo_que). Vale a primeira ficha, e é acima dela que estão os pais."""
        if pos not in self.p:
            filho = self.dono(pos >> 1) if pos > 1 else pos
            return pos if pos <= 1 or filho == pos >> 1 else self.dono(2 * filho + pos % 2)
        vistos = set()
        while pos in self.p and self.p[pos].get("mesmo_que") in self.p and pos not in vistos:
            vistos.add(pos)
            pos = self.p[pos]["mesmo_que"]
        return pos

    def mortos(self):
        return [q for q in sorted(self.p) if self.dono(q) == q and q not in self.vivas]

    def nome(self, pos):
        return str(self.p[pos].get("nome") or f"posição {pos}")

    def nomes(self, pos):
        return [self.nome(pos), *map(str, monta.lista(self.p[pos].get("outros_nomes")))]

    def lugar(self, slug):
        if not slug:
            return None
        x = self.lugares.get(slug) or {}
        return {"nome": x.get("nome") or str(slug).replace("-", " ").title(), "regiao": x.get("regiao") or ""}

    def caminho_fraco(self, pos):
        """O primeiro passo fraco entre a raiz e a pessoa. Antes de subir por ela, é ele que falta provar."""
        q = pos
        fracos = []
        while q > 1:
            if q in self.fracos:
                fracos.append(q)
            q >>= 1
        return fracos[-1] if fracos else None


# ---------- quando e onde ----------

def filhos(a, pos):
    """Anos em que nasceram os filhos: o da linha e os irmãos dele que são dos dois pais."""
    f = a.p.get(pos >> 1) or {}
    if (pos >> 1) in a.vivas:  # da pessoa viva não se usa nem a data
        return []
    irmaos = [nomes.anos_do_resumo(i.get("anos")) for i in monta.lista(f.get("irmaos")) if isinstance(i, dict) and not i.get("lado") and i.get("vivo") is not True]
    todos = [ano(f.get("nasc"), f.get("anos"))[0]] + [nasceu for nasceu, morreu in irmaos if nasceu and (morreu or nasceu <= a.hoje - nomes.VIVO)]
    return sorted(x for x in todos if x)


def fatos_da_ficha(p):
    return [f for f in monta.lista(p.get("fatos")) if isinstance(f, dict)]


def janela(a, pos, fato):
    """(de, até, como sabe, lugar). como: "" quando está na ficha, ou a conta que foi feita."""
    p, crias = a.p[pos], filhos(a, pos)
    nasc, n_de, n_ate, n_como = limites(p.get("nasc"), p.get("anos"))
    n_lugar = (p.get("nasc") or {}).get("lugar") if isinstance(p.get("nasc"), dict) else None
    if fato == "nascimento":
        if nasc:  # o lado que a ficha deixou aberto sai da idade do filho mais velho. Sem filho, são 50 anos
            cedo, tarde = (crias[0] - 50, crias[0] - 15) if crias else (nasc, nasc)
            return n_de or (cedo if cedo < nasc else nasc - 50), n_ate or (tarde if tarde > nasc else min(nasc + 50, a.hoje)), n_como, a.lugar(n_lugar)
        return (crias[0] - 50, crias[0] - 15, "pela idade do filho", a.lugar(n_lugar)) if crias else (None, None, "", a.lugar(n_lugar))
    if fato == "óbito":
        morte, m_de, m_ate, m_como = limites(p.get("morte"), p.get("anos"), morte=True)
        m_lugar = (p.get("morte") or {}).get("lugar") if isinstance(p.get("morte"), dict) else None
        if morte:  # antes de: desde o último filho, ou o nascimento. Depois de: até os 100 anos
            return m_de or max((x for x in (nasc, *crias) if x and x < morte), default=morte - 50), m_ate or max(morte, min((nasc or morte) + 100, a.hoje)), m_como, a.lugar(m_lugar)
        vivo_em = [x for x in [nasc, *crias, *(monta.ano_de(f.get("ano")) for f in fatos_da_ficha(p))] if x]
        return (max(vivo_em), min(min(vivo_em) + 100, a.hoje), "depois da última notícia", a.lugar(m_lugar)) if vivo_em else (None, None, "", a.lugar(m_lugar))
    par = a.p.get(pos ^ 1) or {}
    for f in fatos_da_ficha(p) + fatos_da_ficha(par):
        if CASOU.search(str(f.get("texto") or "")) and monta.ano_de(f.get("ano")):
            casou, c_de, c_ate, c_como = limites({"ano": f["ano"], "texto": f.get("data")})
            return c_de or casou - 20, c_ate or max(casou, min(casou + 20, a.hoje)), c_como, a.lugar(f.get("lugar"))  # o lado aberto vai até 20 anos
    # sem o dia do casamento, os palpites são a terra da noiva e o lugar onde nasceu o filho
    perto_dela = [a.lugar(x["nasc"]["lugar"]) for x in (a.p.get(pos | 1), None if (pos >> 1) in a.vivas else a.p.get(pos >> 1), p) if x and isinstance(x.get("nasc"), dict) and x["nasc"].get("lugar")]
    palpites = list(dict.fromkeys(x["nome"] for x in perto_dela))[:2]
    lugar = {**perto_dela[0], "nome": "talvez em " + " ou ".join(palpites)} if palpites else None
    if not crias:
        return None, None, "", lugar
    # "antes de 1880" não diz a idade mínima, e em "entre 1860 e 1895" ela sai de 1860
    idade = [(x if como.startswith("por volta") else de) + 14 for x, de, _, como in (limites(y.get("nasc"), y.get("anos")) for y in (p, par)) if de]
    return min(max([crias[0] - 20, *idade]), crias[0]), crias[0] + 1, "antes do primeiro filho que se conhece", lugar


def no_brasil(lugar):
    """O apelido do estado, "" quando não se sabe, None quando é outro país."""
    r = arquivos.apelido((lugar or {}).get("regiao", "").split(",")[0].replace("-", " ")).replace("brasil", "")
    return UFS.get(r, r) if not r or r in UFS or r in UFS.values() else None


def onde(fato, de, ate, lugar):
    estado = no_brasil(lugar)
    if estado is None:
        return f"fora do Brasil ({lugar['regiao']}). Veja metodos/11-imigrantes.md"
    igreja, cartorio = {"nascimento": ("igreja (batismo)", "cartório (nascimento)"), "casamento": ("igreja", "cartório"), "óbito": ("igreja (enterro)", "cartório (óbito)")}[fato]
    r = f"{cartorio} e {igreja}" if de and de >= CIVIL else igreja if ate and ate < CIVIL else f"{igreja} e, de {CIVIL} em diante, {cartorio}"
    guia = f"fontes/{estado}.md" if estado and (FONTES / f"{estado}.md").exists() else "fontes/estados.md" if estado else ""
    return r + (f". Guia: {guia}" if guia else "")


# ---------- o que já existe ----------

@functools.lru_cache(maxsize=None)
def sons(texto):
    """Como as palavras do nome soam: Jathobá e Jatobá são o mesmo."""
    return tuple(buscas.som(x) for x in buscas.pedacos(texto))


def tem_nome(nomes_dela, texto):
    """O primeiro e o último nome estão no texto, com qualquer grafia?"""
    if "*" in texto:  # busca com curinga: "Jatob*"
        dele = buscas.pedacos(texto)
        return any(p and all(any(buscas.bate(x, y) for y in dele) for x in (p[0], p[-1])) for p in map(buscas.pedacos, nomes_dela))
    dele = sons(texto)
    return any(p and p[0] in dele and p[-1] in dele for p in map(sons, nomes_dela))


class PorNome:
    """As linhas de uma planilha em que um nome aparece, mesmo com outra grafia. Rápido também com milhares de linhas."""

    def __init__(self, linhas, coluna):
        self.linhas, self.coluna, self.por_som = list(linhas), coluna, {}
        self.curinga = {n for n, x in enumerate(self.linhas) if "*" in x[coluna]}
        for n, x in enumerate(self.linhas):
            for s in sons(x[coluna]):
                self.por_som.setdefault(s, set()).add(n)

    def de(self, nomes_dela):
        r = {n for n in self.curinga if tem_nome(nomes_dela, self.linhas[n][self.coluna])}
        for p in filter(None, map(sons, nomes_dela)):
            r |= self.por_som.get(p[0], set()) & self.por_som.get(p[-1], set())
        return [self.linhas[n] for n in sorted(r)]


def mais_novas(diario):
    """Uma linha por busca: a anotação mais nova. É a conta de buscas.ultimas, feita por grupo para não demorar."""
    grupos = {}
    for b in diario:
        grupos.setdefault(buscas.chave(b), []).append(b)
    return [x for g in grupos.values() for x in buscas.ultimas(g)]


def perto(ano_do_papel, de, ate):
    return not ano_do_papel or not de or de - 5 <= ano_do_papel <= ate + 5


def papeis(a, pos, fato, indice, de, ate):
    """[(descrição, lido na imagem?, é batismo?)] dos papéis em que a pessoa é a dona."""
    tipo, titular = FATOS[fato]
    r = []
    for d in a.papeis_de.get(pos, ()):
        if tipo.search(str(d.get("tipo") or "")) and any(isinstance(x, dict) and isinstance(x.get("pos"), int) and a.dono(x["pos"]) == pos and titular.match(str(x.get("papel") or "")) for x in monta.lista(d.get("papeis"))):
            r.append((d.get("titulo") or d.get("slug"), not SO_INDICE.search(str(d.get("lido") or "")), "batis" in str(d.get("tipo")).lower()))
    dela = a.nomes(pos)
    return r + do_indice(dela, fato, indice.de(dela), de, ate)


def do_indice(nomes_dela, fato, indice, de, ate):
    """Os papéis de arquivos.csv. O dono é o primeiro nome da linha; no casamento, os dois primeiros."""
    r = []
    for x in indice:
        if not FATOS[fato][0].search(x["tipo"]) or not any(tem_nome(nomes_dela, d) for d in nomes.partes(x["pessoas"])[:2 if fato == "casamento" else 1]):
            continue
        do_papel = nomes.ano_de(x["ano"])
        # "certidão" não diz de quê: só vale se for do ano exato do fato
        if perto(do_papel, de, ate) if "certid" not in x["tipo"].lower() else do_papel and de == ate == do_papel:
            r.append((x["arquivo"], not SO_INDICE.search(x["lido"]), "batis" in x["tipo"].lower()))
    return r


def do_diario(fato, diario, de, ate):
    """Das buscas com o nome da pessoa, as que procuravam este papel."""
    r = []
    for b in diario:
        texto = nomes.limpo(" ".join(b[c] for c in ("procurei", "onde", "li", "resultado")))
        citados = {f for f, rx in NO_DIARIO.items() if rx.search(texto)}
        # sem o tipo de papel e sem os anos, não dá para saber o que foi procurado
        if fato in citados or not citados and b["anos"] and de:
            if not de or buscas.cruza(b["anos"], f"{de} {ate}"):
                r.append(b)
    return r


# "filho de Simão Jatobá" diz quem é a pessoa, e não mais uma que se procura
NOME_INTEIRO = re.compile(r"(?!filh|pai|m[ãa]e|vi[úu]v|casad|espos|irm)(?:.*:\s*)?(?:\w+ d[aeo]s? )?[A-ZÀ-Þ][\w'-]+(?: (?:d[aeo]s? |e )?[A-ZÀ-Þ][\w'-]+)+")


def e_dela(b, nomes_dela):
    """Uma linha do diário pode juntar várias pessoas, como "batismos: Bento Jatobá; Rita Curió". Aí o achado só vale para quem o resultado diz.

    "Bento Jatobá; Bento Jathobá" são as grafias de uma pessoa só."""
    lista = [x for x in re.split(r"[;,|\n]", b["procurei"]) if NOME_INTEIRO.fullmatch(x.strip())]
    return len(lista) < 2 or all(tem_nome(nomes_dela, x) for x in lista) or tem_nome(nomes_dela, b["resultado"])


def situacao(tem, procuras, nomes_dela=()):
    """(estado, frase). estado: tem, indice, achado, metade, zero ou nunca."""
    if any(imagem for _, imagem, _ in tem):
        return "tem", next(t for t, imagem, _ in tem if imagem)
    if tem:
        return "indice", f"só o índice ou o resumo ({tem[0][0]}). Falta abrir a imagem"
    acertou = [b for b in procuras if not buscas.falhou(b) and not buscas.ZERO.match(nomes.limpo(b["resultado"])) and b["resultado"]]
    dela = next((b for b in acertou if e_dela(b, nomes_dela)), None)
    if dela:
        return "achado", f"o diário diz que achou, em {dela['onde']}: \"{dela['resultado']}\". Falta guardar o papel"
    aberta = next((b for b in procuras if buscas.falhou(b) or b["falta"] or buscas.sem_teste(b)), None)
    if aberta:
        motivo = "o site falhou" if buscas.falhou(aberta) else f"falta ler {aberta['falta']}" if aberta["falta"] else "o zero não foi testado"
        return "metade", f"busca pela metade, em {aberta['onde']}: {motivo}"
    if acertou:
        return "metade", f"o diário tem uma busca de várias pessoas, em {acertou[0]['onde']}: \"{acertou[0]['resultado']}\". Confira se esta foi achada, e anote uma linha só dela"
    if procuras:
        return "zero", f"já procurado em {len(procuras)} {'lugar' if len(procuras) == 1 else 'lugares'}, sem achar: {'; '.join(b['onde'] for b in procuras[:3])}"
    return "nunca", "ninguém procurou ainda"


# ---------- o que cada papel resolve ----------

def nomeados(a, pos, fato, de, ate, lugar, ja_tem_batismo=False):
    """As posições que o papel costuma nomear: metodos/06-leitura-de-documentos.md."""
    civil = no_brasil(lugar) is not None and (ate or 0) >= CIVIL
    if fato == "nascimento":
        return ([] if ja_tem_batismo else [2 * pos, 2 * pos + 1]) + (list(range(4 * pos, 4 * pos + 4)) if civil else [])
    if fato == "óbito":  # o óbito da igreja só às vezes diz os pais
        return [2 * pos, 2 * pos + 1] if civil else []
    return [pos ^ 1, 2 * pos, 2 * pos + 1, 2 * (pos ^ 1), 2 * (pos ^ 1) + 1]


def resolve(a, posicoes):
    """(peso, [frases]). Confirmar um passo fraco vale mais, e vale mais ainda se houver gente acima dele."""
    peso, confirma, descobre = 0, [], 0
    for q in posicoes:
        if a.e_fora(q):
            continue
        d = a.dono(q)
        if d not in a.p:
            descobre += 1
        elif d in a.fracos and d not in a.vivas:
            x = a.fracos[d]
            peso += 2 + x["pendurados"]
            confirma.append(f"{a.nome(d)} ({NIVEL.get(x['nivel'], x['nivel'])}{', com ' + str(x['pendurados']) + ' acima' if x['pendurados'] else ''})")
    frases = ([f"pode confirmar {' e '.join(confirma)}"] if confirma else []) + ([f"pode dizer {descobre} {'nome que falta' if descobre == 1 else 'nomes que faltam'}"] if descobre else [])
    return peso + descobre, frases


def titulo(a, pos, fato, civil, lugar):
    if fato == "casamento":
        par = pos ^ 1
        return f"Casamento de {a.nome(pos)} com {a.nome(par)}" if par in a.p else f"Casamento de {a.nome(pos)}"
    nascimento = "Nascimento ou batismo" if no_brasil(lugar) is None else "Registro de nascimento" if civil else "Batismo"
    return f"{nascimento if fato == 'nascimento' else 'Óbito'} de {a.nome(pos)}"


def da_arvore(pasta, indice=(), diario=(), hoje=HOJE):
    """Lê a árvore e devolve {titulo, pessoas, vivos, papeis}. Cada papel diz a situação, o porquê e onde procurar."""
    a, itens, pessoas, casamentos = Arvore(pasta, hoje), [], [], {}
    indice, diario = PorNome(indice, "pessoas"), PorNome(mais_novas(diario), "procurei")
    for pos in a.mortos():
        dela = {"pos": pos, "nome": a.nome(pos), "anos": str(a.p[pos].get("anos") or ""), "papeis": {}}
        pessoas.append(dela)
        procuras = diario.de(a.nomes(pos))
        for fato in FATOS:
            par = pos ^ 1
            if fato == "casamento":
                if pos == 1 or a.e_fora(par) or a.dono(par) in a.vivas:
                    continue
                if par in a.p and a.dono(par) == par and pos > par:  # o casamento é um papel só, dos dois
                    dela["papeis"][fato] = casamentos.get(par, "")
                    continue
            de, ate, como, lugar = janela(a, pos, fato)
            tem = papeis(a, pos, fato, indice, de, ate) or (papeis(a, par, fato, indice, de, ate) if fato == "casamento" and par in a.p else [])
            dos_dois = [*a.nomes(pos), *(a.nomes(par) if fato == "casamento" and par in a.p else [])]
            estado, frase = situacao(tem, do_diario(fato, procuras, de, ate), dos_dois)
            civil = no_brasil(lugar) is not None and (de or 0) >= CIVIL
            so_batismo = estado == "tem" and fato == "nascimento" and civil and all(b for _, _, b in tem)
            peso, porque = resolve(a, nomeados(a, pos, fato, de, ate, lugar, so_batismo))
            if so_batismo and peso:  # o batismo diz os pais; o registro civil diz também os quatro avós
                extra = situacao([], [b for b in do_diario(fato, procuras, de, ate) if "cartorio" in nomes.limpo(b["onde"] + b["li"])], dos_dois)
                estado_item, frase = extra[0], f"o batismo já está em casa. O do cartório traz também os avós: {extra[1]}"
            else:
                estado_item = estado
            dela["papeis"][fato] = estado
            if fato == "casamento":
                casamentos[pos] = estado
            itens.append({"pos": pos, "fato": fato, "titulo": titulo(a, pos, fato, civil, lugar), "situacao": estado_item, "frase": frase, "de": de, "ate": ate, "como": como, "lugar": (lugar or {}).get("nome", ""),
                          "onde": onde(fato, de, ate, lugar), "peso": peso, "porque": porque, "antes": a.nome(a.caminho_fraco(pos)) if a.caminho_fraco(pos) else "", "extra": bool(so_batismo and peso)})
    faltam = [i for i in itens if i["situacao"] != "tem"]
    faltam.sort(key=lambda i: (bool(i["antes"]), i["situacao"] == "zero", -i["peso"], ORDEM[i["situacao"]], monta.ger(i["pos"]), i["pos"]))
    return {"titulo": a.titulo, "pessoas": pessoas, "vivos": len({a.dono(q) for q in a.p} & a.vivas), "papeis": faltam}


def da_lista(linhas, indice=(), diario=(), hoje=HOJE):
    """Sem árvore ainda: a mesma conta com nomes.csv. Do mais novo para o mais velho, porque não há posição."""
    itens, pessoas = [], []
    indice, diario = PorNome(indice, "pessoas"), PorNome(mais_novas(diario), "procurei")
    linhas = [x for x in linhas if not x["tipo"] or nomes.limpo(x["tipo"]) == "familia"]
    mortos = [x for x in linhas if x["morreu"] or (nomes.ano_de(x["nasceu"]) or hoje) <= hoje - nomes.VIVO]
    sem_data = sum(not x["morreu"] and not nomes.ano_de(x["nasceu"]) for x in linhas)
    vivos, nomes_dos_mortos, casais = len(linhas) - len(mortos) - sem_data, {nomes.limpo(x["nome"]) for x in mortos}, set()
    for x in mortos:
        nasc, morte = nomes.ano_de(x["nasceu"]), nomes.ano_de(x["morreu"])
        dela = {"pos": None, "nome": x["nome"], "anos": " a ".join(str(v) for v in (nasc, morte) if v), "papeis": {}}
        pessoas.append(dela)
        nomes_dela, lugar = [x["nome"], *nomes.partes(x["outras_formas"])], (nomes.partes(x["lugares"]) or [""])[0]
        procuras = diario.de(nomes_dela)
        regiao = next((u for t in reversed(re.split(r"[,/(]", lugar)) for u in [UFS.get(arquivos.apelido(t), arquivos.apelido(t))] if u in UFS.values()), "")
        casal = frozenset((nomes.limpo(x["nome"]), nomes.limpo(x["conjuge"])))
        com_par = nomes.limpo(x["conjuge"]) in nomes_dos_mortos and casal not in casais
        casais.add(casal)
        for fato, de in (("nascimento", nasc), *([("casamento", None)] if com_par else []), ("óbito", morte)):
            ate = de
            estado, frase = situacao(do_indice(nomes_dela, fato, indice.de(nomes_dela), de, ate), do_diario(fato, procuras, de, ate), [*nomes_dela, *([x["conjuge"]] if fato == "casamento" else [])])
            dela["papeis"][fato] = estado
            if estado != "tem":
                itens.append({"pos": None, "fato": fato, "titulo": {"nascimento": "Nascimento ou batismo de ", "casamento": "Casamento de ", "óbito": "Óbito de "}[fato] + x["nome"] + (f" com {x['conjuge']}" if fato == "casamento" else ""), "situacao": estado, "frase": frase, "de": de, "ate": ate, "como": "", "lugar": lugar,
                              "onde": onde(fato, de, ate, {"regiao": regiao}), "peso": 0 if x["pais"] else 2, "porque": [] if x["pais"] else ["pode dizer os pais, que faltam na lista"], "antes": "", "extra": False, "_ano": nasc or morte or 0})
    itens.sort(key=lambda i: (i["situacao"] == "zero", -i["peso"], -i.pop("_ano"), ORDEM[i["situacao"]]))
    return {"titulo": "Sua lista de nomes", "pessoas": pessoas, "vivos": vivos, "sem_data": sem_data, "papeis": itens}


# ---------- o que a pessoa lê ----------

def quando(i):
    if not i["de"]:
        return "ano desconhecido"
    if i["de"] == i["ate"]:
        return str(i["de"])
    return i["como"] if i["como"].startswith("por volta") else f"entre {i['de']} e {i['ate']}, {i['como']}"


def conta_um(i, n=None):
    r = [f"{f'{n}. ' if n else ''}{i['titulo']} ({', '.join(x for x in (quando(i), i['lugar']) if x)})"]
    if i["porque"]:
        r.append(f"   Por quê: {'. E '.join(i['porque'])}.")
    if i["antes"]:
        r.append(f"   Antes: o passo até {i['antes']} ainda é fraco. Confirme esse primeiro.")
    return r + [f"   Onde: {i['onde']}.", f"   Situação: {i['frase']}."]


PLANILHA = ["titulo", "quando", "lugar", "situacao", "onde", "porque", "quem", "anotacao"]


def grava_planilha(r, caminho):
    """Grava um papel por linha. O que a família escreveu na planilha de antes fica, mesmo se o papel saiu da lista. Devolve quantos saíram."""
    with tabela_csv.trava(caminho):
        antes = {}
        for x in tabela_csv.ler(caminho, PLANILHA, ("titulo", "quem", "anotacao"), "titulo"):
            antes.setdefault(nomes.limpo(x["titulo"]), []).append(x)
        linhas, titulos = [], {}
        for i in r["papeis"]:
            titulos[nomes.limpo(i["titulo"])] = titulos.get(nomes.limpo(i["titulo"]), 0) + 1
        for i in r["papeis"]:
            iguais = antes.get(nomes.limpo(i["titulo"])) or []  # pai e filho de mesmo nome têm o mesmo título: vale a data e o lugar
            velha = next((x for x in iguais if (x["quando"], x["lugar"]) == (quando(i), i["lugar"])), None) or (iguais[0] if len(iguais) == 1 and titulos[nomes.limpo(i["titulo"])] == 1 else None)
            if velha:
                iguais.remove(velha)
            velha = velha or {}
            linhas.append({**velha, "titulo": i["titulo"], "quando": quando(i), "lugar": i["lugar"], "situacao": i["frase"], "onde": i["onde"], "porque": ". E ".join(i["porque"])})
        sairam = [x for l in antes.values() for x in l if any(v for c, v in x.items() if c not in PLANILHA[:6])]
        for x in sairam:
            x["situacao"] = "não falta mais, ou mudou de nome"
        tabela_csv.gravar(caminho, linhas + sairam, PLANILHA)
    return len(sairam)


def resumo(r):
    linhas = [f"{r['titulo']}: {len(r['pessoas'])} {'pessoa que já morreu' if len(r['pessoas']) == 1 else 'pessoas que já morreram'}. Gente viva não entra ({r['vivos']})."]
    posicoes = {p["pos"] for p in r["pessoas"]}
    for fato in FATOS:
        # o casamento é um papel só para os dois: conta uma vez
        s = [p["papeis"][fato] for p in r["pessoas"] if p["papeis"].get(fato) and not (fato == "casamento" and p["pos"] is not None and p["pos"] % 2 and p["pos"] - 1 in posicoes)]
        if s:
            linhas.append(f"  {fato:<11} {s.count('tem')} de {len(s)} em casa" + (f", {s.count('indice')} só no índice" if "indice" in s else ""))
    if r.get("sem_data"):
        linhas.append(f"  {r['sem_data']} sem data nenhuma ficaram de fora: podem estar vivas. Pergunte à família.")
    return linhas


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dados", type=Path, default=CASA / "arvore" / "dados", help="pasta com pessoas.json")
    ap.add_argument("--pessoa", help="só os papéis de uma pessoa")
    ap.add_argument("--todos", action="store_true", help="uma linha por pessoa")
    ap.add_argument("--quantos", type=int, default=10, help="quantos papéis mostrar (10)")
    ap.add_argument("--json", action="store_true", help="imprime tudo em JSON")
    ap.add_argument("--planilha", nargs="?", const="", metavar="ARQUIVO.csv", help="grava a lista inteira em uma planilha (minha-familia/o-que-falta.csv)")
    o = ap.parse_args(argv)
    da_casa = o.dados.resolve() == (CASA / "arvore" / "dados").resolve()
    if o.planilha is not None:
        if o.pessoa:
            ap.error("a planilha é da família inteira: use --planilha sem --pessoa")
        if not o.planilha and not da_casa:
            ap.error("com --dados, diga onde gravar: --planilha ARQUIVO.csv")
        if o.planilha and not o.planilha.lower().endswith(".csv"):
            ap.error("o nome da planilha precisa terminar em .csv")
    indice, diario = (arquivos.ler(CASA), buscas.ler(buscas.DIARIO)) if da_casa else ([], [])
    if (o.dados / "pessoas.json").is_file():
        r = da_arvore(o.dados, indice, diario)
    elif da_casa and nomes.ler():
        r = da_lista(nomes.ler(), indice, diario)
    else:
        sys.exit(f"Não achei {o.dados / 'pessoas.json'} nem minha-familia/nomes.csv. Comece pela lista de nomes: python3 ferramentas/nomes.py anotar \"NOME\"")
    if o.pessoa:
        quem = [p for p in r["pessoas"] if tem_nome([p["nome"]], o.pessoa) or tem_nome([o.pessoa], p["nome"])]
        if not quem:
            sys.exit(f"\"{o.pessoa}\" não está entre as pessoas que já morreram desta família.")
        r["pessoas"] = quem
        r["papeis"] = [i for i in r["papeis"] if any(i["pos"] == p["pos"] or i["fato"] == "casamento" and p["pos"] and i["pos"] == p["pos"] ^ 1 for p in quem) and (i["pos"] or any(p["nome"] in i["titulo"] for p in quem))]
    if o.planilha is not None:
        destino = Path(o.planilha or CASA / "o-que-falta.csv")
        sairam = grava_planilha(r, destino)
        print(f"Gravei {len(r['papeis'])} papéis em {destino}." + (f" No fim ficaram {sairam} que não faltam mais, com o que vocês escreveram." if sairam else ""))
        print("Tem o nome dos antepassados: mande para a família, e não ponha em site aberto.")
        return
    if o.json:
        print(json.dumps(r, ensure_ascii=False, indent=1))
        return
    print("\n".join(resumo(r)))
    if o.todos:
        sinal = {"tem": "em casa", "indice": "só índice", "achado": "guardar", "metade": "pela metade", "zero": "não achado", "nunca": "falta", "": "falta"}
        print()
        for p in r["pessoas"]:
            print(f"{p['nome']}{f' ({p_anos})' if (p_anos := p['anos']) else ''}: " + "; ".join(f"{f} {sinal[s]}" for f, s in p["papeis"].items()))
        return
    lista = r["papeis"] if o.pessoa else r["papeis"][:max(o.quantos, 1)]
    print("\nNão falta nenhum papel." if not lista else f"\n{'O que falta' if o.pessoa else 'Comece por estes'}. O papel que tira mais dúvida vem primeiro.\n")
    print("\n\n".join("\n".join(conta_um(i, n)) for n, i in enumerate(lista, 1)))
    if len(r["papeis"]) > len(lista):
        print(f"\nHá mais {len(r['papeis']) - len(lista)}. Veja com --quantos {len(r['papeis'])}, ou uma linha por pessoa com --todos.")


if __name__ == "__main__":
    for saida in (sys.stdout, sys.stderr):  # o Windows usa outra letra por padrão, e o acento quebra
        if hasattr(saida, "reconfigure"):
            saida.reconfigure(encoding="utf-8", errors="replace")
    main()
