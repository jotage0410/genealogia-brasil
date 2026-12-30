#!/usr/bin/env python3
"""Lê o grau de parentesco que está no papel e diz em que geração procurar o antepassado que os noivos têm em comum.

  python3 ferramentas/parentesco.py papel "no terceiro grau de consanguinidade atingente ao segundo"
  python3 ferramentas/parentesco.py papel "terceiro atingente ao segundo grau" --casal "Bento Jatobá"
  python3 ferramentas/parentesco.py casais
  python3 ferramentas/parentesco.py entre "Bento Jatobá" "Rita Curió"     o que um é do outro. A raiz da árvore é "eu"

Com --casal, põe o papel ao lado da sua árvore: diz se o antepassado comum já está lá e, se não está, quem pode ser irmão de
quem e de quem ainda faltam os pais. O `casais` passa a árvore inteira: acha quem casou com parente, e deve ter processo de
dispensa para procurar, e lê os casamentos transcritos atrás de grau que ninguém seguiu. Usa minha-familia/arvore/dados, ou
outra pasta ou arquivo .ged em --dados.

Entende a escrita antiga ("3.º gráo attingente ao 2.º", "mixto com o quarto", "duplicado"), mais de um parentesco no mesmo
papel, e os outros impedimentos: afinidade (viúvo que casa com a cunhada), parentesco espiritual (padrinho e comadre) e
pública honestidade (noivado desfeito).

A Igreja e a lei contam diferente. Até 1983, primos-irmãos eram segundo grau na Igreja, e na lei sempre foram quarto. O script
diz as duas contas. As regras, com os textos de 1707, 1917 e 1983, estão em metodos/06-leitura-de-documentos.md.
Não muda nenhum arquivo e não acessa a internet. Gente viva fica de fora.
"""
import argparse
import datetime
import re
import sys
import tempfile
import unicodedata
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
sys.path.insert(0, str(AQUI / "arvore"))
import buscas  # noqa: E402
import faltam  # noqa: E402
import gedcom  # noqa: E402
import monta  # noqa: E402
import nomes  # noqa: E402

DADOS = AQUI.parent / "minha-familia" / "arvore" / "dados"
HOJE = datetime.date.today().year
DEVOCAO = set(map(buscas.som, "jesus santos espirito santo sacramento nascimento conceicao rosario".split()))  # não é sobrenome de família: quase toda casa tem

ORDINAL = ["", "primeiro", "segundo", "terceiro", "quarto", "quinto", "sexto", "sétimo", "oitavo"]
NUMERO = {"primeyro": 1, "primro": 1, "segdo": 2, "terceyro": 3, "tercro": 3, **{o: n for n, o in enumerate(ORDINAL[:6]) if o}, **{str(n): n for n in range(1, 6)}, **dict(zip(("i", "ii", "iii", "iv"), range(1, 5)))}
GRAU = re.compile(r"gra(?:u|o|us|os)|grs?")
LIGA = re.compile(r"at?tin(?:g|j)entes?|atinentes?|tocantes?|mi[sx]t[oa]s?|mesclad[oa]s?|misturad[oa]s?|desigua(?:l|es|is)")  # "terceiro atingente ao segundo"
MIUDAS = set("a ao aos o os as do da dos das de no na nos em por pelo pela e com para linha linhas transversal colateral collateral lateral obliqua igual iguais simples "
             "grau graus grao graos gr grs civil parentesco parentescos impedimento impedimentos dito ditos outro outra tambem mais vez vezes duas tres dobrado duplicado duplicados triplicado "
             "licita illicita ilicita licito illicito ilicito copula via vias lado lados".split())
TIPOS = [("sangue", re.compile(r"(?:con)?s[ae]n?gu?in|consang|sangue$|cogna.*natural")), ("afinidade", re.compile(r"aff?in")), ("espiritual", re.compile(r"esp[iy]ritua")), ("honestidade", re.compile(r"honest"))]
VEZES = {"duplicado": 2, "duplicados": 2, "dobrado": 2, "triplicado": 3}

DESCE = ["", "filho", "neto", "bisneto", "trineto", "tetraneto"]
SOBE = ["", "pai ou mãe", "avô ou avó", "bisavô ou bisavó", "trisavô ou trisavó", "tataravô ou tataravó"]
GERACAO = ["", "pais", "avós", "bisavós", "trisavós", "tataravós"]
DO_OUTRO = {(1, 1): "irmão ou irmã", (2, 1): "tio, tia, sobrinho ou sobrinha", (2, 2): "primo-irmão ou prima-irmã"}


def pedacos(texto):
    """As palavras do papel, sem acento: "3.º gráo" vira 3 e grao."""
    t = "".join(c for c in unicodedata.normalize("NFKD", texto.lower()) if not unicodedata.combining(c))
    t = re.sub(r"(\d)\s?[.°]?\s?o\b|(\d)[.]?(?:ro|do|to)\b", lambda m: (m[1] or m[2]) + " ", t)
    return re.findall(r"[a-z]+|\d+|[,;.:]", re.sub(r"\b(grs?)\.", r"\1 ", t))


def tipo_de(palavra):
    return next((t for t, r in TIPOS if r.match(palavra)), None)


def le_graus(texto):
    """Os parentescos que o texto diz: [{tipo, graus: (maior, menor), vezes, dois, civil}]. `dois`: pode ser um desigual ou dois diferentes."""
    t = pedacos(texto)

    def passa(x):
        return x in MIUDAS or x in ",;" or bool(LIGA.fullmatch(x) or GRAU.fullmatch(x) or tipo_de(x))
    ordinais = [i for i, x in enumerate(t) if x in NUMERO]
    # "segundo" também quer dizer "conforme", e 3 pode ser o dia: só conta o que encosta em "grau", ou o que está ligado a quem encosta
    graus = {i for i in ordinais if any(0 <= j < len(t) and GRAU.fullmatch(t[j]) for j in (i - 1, i + 1)) or i + 2 < len(t) and t[i + 1] in ("igual", "simples") and GRAU.fullmatch(t[i + 2])}
    novos = graus
    while novos:
        novos = {j for i, j in [*zip(ordinais, ordinais[1:]), *zip(ordinais[1:], ordinais)] if i in graus and j not in graus and all(map(passa, t[min(i, j) + 1:max(i, j)])) and (j + 1 == len(t) or t[j + 1] in ".:" or passa(t[j + 1]))}
        graus |= novos
    graus = sorted(graus)

    itens, n = [], 0
    while n < len(graus):
        i = f = graus[n]
        dois = False
        if n + 1 < len(graus):
            meio = t[i + 1:graus[n + 1]]
            forte = any(LIGA.fullmatch(x) for x in meio) or ("com" in meio or "para" in meio) and "," not in meio
            lista = n and t[i - 1] in ",;" and not itens[-1]["par"] or n + 2 < len(graus) and t[graus[n + 1] + 1:graus[n + 2]] in ([","], ["e"])
            dois = not forte and "e" in meio and not lista and not any(tipo_de(x) or x in ",;" or x in VEZES or x.startswith("vez") for x in meio)
            if forte or dois:
                n += 1
                f = graus[n]
        n += 1
        fim = graus[n] if n < len(graus) else len(t)
        depois = t[f + 1:fim]
        for corte, x in enumerate(depois):
            if x in ",;.:" or x == "e":
                depois = depois[:corte]
                break
        antes = t[itens[-1]["fim"] if itens else 0:i][::-1]
        tipo = next((tipo_de(x) for x in [*t[i:f], *depois] if tipo_de(x)), None)
        for x in antes if not tipo else ():
            tipo = tipo_de(x)
            if tipo or x not in MIUDAS:
                break
        perto = [*t[i:f], *depois]
        vezes = max([1] + [VEZES.get(x, 1) for x in perto] + [{"duas": 2, "2": 2, "tres": 3, "3": 3}.get(perto[k - 1], 1) for k, x in enumerate(perto) if x == "vezes" and k])
        par = sorted((NUMERO[t[i]], NUMERO[t[f]]), reverse=True)
        itens.append({"tipo": tipo, "graus": tuple(par), "vezes": vezes, "dois": dois and par[0] != par[1], "civil": "civil" in perto, "ilicita": any(re.match(r"ill?icit", x) for x in perto), "par": f != i, "fim": f + 1})
    no_texto = list(dict.fromkeys(filter(None, map(tipo_de, t))))
    for x in itens:
        x["tipo"] = x["tipo"] or (no_texto[0] if len(no_texto) == 1 else "sangue")
    itens += [{"tipo": k, "graus": None, "vezes": 1, "dois": False, "civil": False, "ilicita": False} for k in ("espiritual", "honestidade") if k in no_texto and k not in [x["tipo"] for x in itens]]
    if "afinidade" in no_texto and not itens:
        itens.append({"tipo": "afinidade", "graus": None, "vezes": 1, "dois": False, "civil": False, "ilicita": any(re.match(r"ill?icit", x) for x in t)})
    return itens


def nome_do_grau(m, n):
    return f"{ORDINAL[m]} grau igual" if m == n else f"{ORDINAL[m]} grau atingente ao {ORDINAL[n]}"


def servem(x):
    """Os graus que um parentesco do papel aceita. "Segundo e terceiro" pode ser um desigual ou dois, e a lei só diz a soma dos lados."""
    m, n = x["graus"]
    return [(m - k, k) for k in range(m // 2, 0, -1)] if x["civil"] else [(m, n), (m, m), (n, n)] if x["dois"] else [(m, n)]


def hoje_se_diz(m, n):
    """O parentesco em palavras de hoje. "Primo de segundo grau" fica de fora: cada família usa para uma coisa, e no papel antigo segundo grau é primo-irmão."""
    if n == 1:
        return "irmãos" if m == 1 else "tio e sobrinha, ou tia e sobrinho" if m == 2 else f"um é irmão ou irmã do {SOBE[m - 1].replace(' ou ', ' ou da ')} do outro"
    if n == 2:
        return "primos-irmãos" if m == 2 else f"um é primo-irmão do {SOBE[m - 2].replace(' ou ', ' ou da ')} do outro"
    return f"os dois são {DESCE[m - 2]}s de primos-irmãos" if m == n else f"um é {DESCE[m - 2]} e o outro é {DESCE[n - 2]} de primos-irmãos"


def explica(x):
    """As linhas que dizem o que o parentesco quer dizer e onde procurar."""
    if x["tipo"] == "espiritual":
        return ["PARENTESCO ESPIRITUAL", "Não é de sangue. Um batizou ou foi padrinho do outro, ou de um filho do outro.", "Onde procurar: nos batismos dos dois, e nos dos filhos de um casamento anterior. Veja os padrinhos."]
    if x["tipo"] == "honestidade":
        return ["PÚBLICA HONESTIDADE", "Não é de sangue. Um dos noivos já tinha contratado casamento com um parente próximo do outro: irmão, pai ou filho.", "Onde procurar: nos proclamas e processos de casamento das duas famílias, nos anos de antes."]
    m, n = x["graus"] or (None, None)
    if x["tipo"] == "afinidade":
        titulo = "AFINIDADE" + (" ILÍCITA" if x["ilicita"] else "") + (f", {nome_do_grau(m, n).upper()}" if m else "")
        quem = f"{DO_OUTRO.get((m, n)) or 'parente de sangue'} do outro" + (f" ({hoje_se_diz(m, n)})" if m and (m, n) not in DO_OUTRO else "")
        if x["ilicita"]:
            return [titulo, f"Um dos noivos teve relação, fora do casamento, com alguém que era {quem}.", "Onde procurar: no processo da dispensa, que às vezes diz o nome, e em batismo de filho natural."]
        return [titulo, f"Um dos noivos era viúvo, e o cônjuge morto era {quem}.", "Onde procurar: no primeiro casamento e no óbito desse cônjuge. Os pais dele levam à família do outro noivo."]
    if x["civil"]:
        return [f"{ORDINAL[m].upper()} GRAU NA CONTA DA LEI", "A lei soma as gerações dos dois lados até o antepassado comum. Pode ser:",
                *(f"- {hoje_se_diz(*g)} (na conta da Igreja, {nome_do_grau(*g)})" for g in servem(x))]
    casal = "do mesmo casal, ou da mesma pessoa"
    linhas = [nome_do_grau(m, n).upper() + (f", {['DUAS', 'TRÊS'][x['vezes'] - 2]} VEZES" if x["vezes"] > 1 else "")]
    linhas.append(f"Os dois são {DESCE[m]}s {casal}." if m == n else f"Um é {DESCE[m]} e o outro é {DESCE[n]} {casal}.")
    linhas.append(f"Hoje se diz: {hoje_se_diz(m, n)}.")
    if m > 2:
        linhas.append(f"Quem eram irmãos: um {SOBE[m - 1]} de um e um {SOBE[n - 1]} do outro." if n > 1 else f"Quem eram irmãos: um {SOBE[m - 1]} de um e o outro noivo.")
    linhas.append(f"Onde procurar: entre os {2 ** m} {GERACAO[m]} de cada um." if m == n else f"Onde procurar: entre os {2 ** m} {GERACAO[m]} de um e os {f'{2 ** n} ' if n > 1 else ''}{GERACAO[n]} do outro. O papel não diz qual é qual.")
    linhas.append(f"Na conta da lei: {ORDINAL[m + n] if m + n < len(ORDINAL) else f'{m + n}º'} grau.")
    if x["vezes"] > 1:
        linhas.append("São parentes por mais de um lado: há mais de um casal em comum para achar.")
    if x["dois"]:
        linhas.append(f"Pode ser também dois parentescos, um de {ORDINAL[n]} e outro de {ORDINAL[m]} grau. O processo da dispensa diz.")
    if m > 4:
        linhas.append("Acima do quarto grau não havia impedimento no Brasil. Confira a leitura na foto.")
    return linhas


class Familia:
    """A árvore, da pasta de dados ou de um .ged: quem são os pais de cada um e quem casou com quem."""

    def __init__(self, caminho, hoje=HOJE):
        caminho, self.casou, self.papeis = Path(caminho), {}, {}
        self.raiz = caminho.is_dir()
        if caminho.is_dir():
            with tempfile.TemporaryDirectory() as t:
                gedcom.exportar(caminho, Path(t) / "a.ged", sem_vivos=True, hoje=hoje)
                texto = (Path(t) / "a.ged").read_text("utf-8")
        elif caminho.is_file():
            texto = gedcom.decodificar_gedcom(caminho.read_bytes())
        else:
            sys.exit(f"Não achei a árvore em {caminho}.")
        self.p, familias, _ = gedcom.parse_gedcom(texto)
        self.vivas = {k for k, x in self.p.items() if x["nome"] == monta.ESCONDIDO or gedcom._pessoa_viva(x, self.p, familias, hoje)}
        self.pais, self.casais = {k: (None, None) for k in self.p}, []
        for f in familias.values():
            casal = tuple(q if q in self.p else None for q in (f["husb"], f["wife"]))
            for c in filter(self.p.__contains__, f["chil"]):
                self.pais[c] = tuple(tinha or novo for tinha, novo in zip(self.pais[c], casal))
            if all(casal):
                self.casais.append(casal)
                self.casou[casal] = (f["casamento"] or {}).get("ano")
        if caminho.is_dir():
            a = faltam.Arvore(caminho, hoje)
            for d in a.docs:  # os casamentos que já estão em casa, pelos noivos
                noivos = {f"@I{a.dono(x['pos'])}@" for x in monta.lista(d.get("papeis")) if isinstance(x, dict) and x.get("pos") in a.p and faltam.FATOS["casamento"][1].search(str(x.get("papel") or ""))}
                for casal in self.casais:
                    if noivos == set(casal):
                        self.papeis.setdefault(casal, []).append(d)

    def nome(self, k):
        return self.p[k]["nome"] if k not in self.vivas else "pessoa viva"

    def sons(self, k):
        return [[buscas.som(x) for x in nomes.palavras(n)] for n in (self.p[k]["nome"], *self.p[k]["outros_nomes"])]

    def acha(self, nome):
        """Quem se chama assim, com qualquer grafia. Gente viva não entra."""
        ano = re.search(r"\b\d{4}\b", nome)
        pedido = {buscas.som(x) for x in nomes.palavras(re.sub(r"\d+", " ", nome))}
        return [k for k in self.p if k not in self.vivas and any(pedido <= set(s) for s in self.sons(k))
                and (not ano or int(ano[0]) in [(self.p[k][e] or {}).get("ano") for e in ("nasc", "morte")])]

    def geracao(self, k, n):
        """Os caminhos de k até quem está n gerações acima. O último é a pessoa, ou None quando a árvore não sabe quem é."""
        linha = [(k,)]
        for _ in range(n):
            linha = [(*c, q) for c in linha for q in self.pais.get(c[-1], (None, None))]
        return linha

    def lacos(self, a, b, teto=4):
        """Os parentescos de sangue que a árvore mostra, do mais perto ao mais longe: (gerações de a, gerações de b, [o casal ou a pessoa em comum],
        caminho de a, caminho de b)."""
        subidas = []
        for k in (a, b):
            todos, linha = {}, [(k,)]
            for _ in range(teto + 1):
                for c in linha:
                    todos.setdefault(c[-1], []).append(c[:-1])
                linha = [(*c, q) for c in linha for q in self.pais[c[-1]] if q]
            subidas.append(todos)
        achados = {}
        for q in sorted(subidas[0].keys() & subidas[1].keys()):
            for c in subidas[0][q]:
                for d in subidas[1][q]:
                    if not set(c) & set(d):  # os dois caminhos só se encontram ali
                        achados.setdefault((c, d), []).append(q)
        return sorted(((len(c), len(d), troncos, c, d) for (c, d), troncos in achados.items()), key=lambda x: (max(x[:2]), x[0] + x[1]))


def junta(nomes_todos):
    *comeco, fim = nomes_todos
    return ", ".join(comeco) + (" e " if comeco else "") + fim


def no_sexo(f, k, masculino, feminino):
    return feminino if f.p[k]["sexo"] == "F" else masculino


def quem(f, k, n, dono):
    """"Manoel Jatobá (pai de Bento Jatobá)": k está n gerações acima do dono."""
    return f.nome(k) + (f" ({no_sexo(f, k, *SOBE[n].split(' ou '))} de {f.nome(dono)})" if n else "")


def podem_ser_irmaos(f, x, y):
    """(força, por quê) de x e y serem irmãos, ou None quando a árvore mostra que não são, ou não diz nada."""
    anos = [(f.p[k]["nasc"] or {}).get("ano") for k in (x, y)]
    if x == y or all(anos) and abs(anos[0] - anos[1]) > 40:
        return None
    iguais, outros = [], 0
    for p, q, titulo in zip(f.pais[x], f.pais[y], ("o pai", "a mãe")):
        if p and q:
            mesmo = any(a[0] == b[0] and set(a[1:]) & set(b[1:]) for a in f.sons(p) for b in f.sons(q))
            iguais += [f"{titulo} dos dois se chama {f.nome(p)}"] if mesmo else []
            outros += not mesmo
    if iguais:
        return 2, " e ".join(iguais)
    sobrenomes = [{s for n in f.sons(k) for s in n[1:] if not s.startswith("=")} - DEVOCAO for k in (x, y)]
    return (1, "o sobrenome é o mesmo") if outros < 2 and sobrenomes[0] & sobrenomes[1] else None


def o_que_procurar(f, x, y):
    """O próximo passo para saber se x e y são irmãos."""
    sabidos = [junta([f.nome(q) for q in f.pais[k] if q]) if any(f.pais[k]) else "" for k in (x, y)]
    if all(sabidos):
        return "Veja se é a mesma gente, com duas fichas."
    if not any(sabidos):
        return "Procure o batismo ou o casamento dos dois, que dizem os pais."
    k, outro = (x, y) if sabidos[0] else (y, x)
    return f"Na árvore, {f.nome(k)} é {no_sexo(f, k, 'filho', 'filha')} de {sabidos[0] or sabidos[1]}. Procure os pais de {f.nome(outro)}, no batismo ou no casamento."


def na_arvore(f, a, b, x):
    """As linhas que põem um grau do papel ao lado do que a árvore já sabe do casal."""
    m, n = x["graus"]
    lacos = f.lacos(a, b, max(4, m))
    batem = [t for i, j, t, *_ in lacos if (max(i, j), min(i, j)) in servem(x)]
    if batem:
        return [f"Já está na árvore: os dois descendem de {junta([f.nome(q) for q in t])}. O papel e a árvore combinam." for t in batem] + (["Mas o papel diz que são parentes por mais de um lado. Falta achar o outro."] if x["vezes"] > len(batem) else [])
    linhas = [f"A árvore mostra outro parentesco: {nome_do_grau(max(i, j), min(i, j))}, por {junta([f.nome(q) for q in t])}. Um dos dois está errado, ou eles são parentes por mais de um lado." for i, j, t, *_ in lacos if i and j]
    if not lacos:
        linhas.append("O antepassado comum ainda não está na árvore.")
    for (de, sobe), (para, desce) in [((a, m), (b, n))] + ([((b, m), (a, n))] if m != n else []):
        if m != n:
            linhas.append(f"Se {f.nome(de)} for {no_sexo(f, de, DESCE[sobe], DESCE[sobe][:-1] + 'a')}, e {f.nome(para)}, {no_sexo(f, para, DESCE[desce], DESCE[desce][:-1] + 'a')}:")
        lados = [(dono, g - 1, list(dict.fromkeys(c[-1] for c in f.geracao(dono, g - 1) if c[-1] and c[-1] not in f.vivas)), 2 ** (g - 1)) for dono, g in ((de, sobe), (para, desce))]
        pares = sorted(((r, p, q) for p in lados[0][2] for q in lados[1][2] for r in [podem_ser_irmaos(f, p, q)] if r), key=lambda x: -x[0][0])
        for (_, motivo), p, q in pares:
            linhas += [f"- Podem ser irmãos: {quem(f, p, lados[0][1], de)} e {quem(f, q, lados[1][1], para)}. Motivo: {motivo}.", f"  {o_que_procurar(f, p, q)}"]
        citados = {k for _, p, q in pares for k in (p, q)}
        faltam = [quem(f, k, g, dono) for dono, g, gente, _ in lados for k in gente if k not in citados and not all(f.pais[k])]
        if faltam:
            linhas.append(f"- Falta o pai ou a mãe de: {'; '.join(faltam)}.")
        linhas += [f"- {total - len(gente)} dos {total} {GERACAO[g]} de {f.nome(dono)} ainda não {'está' if total - len(gente) == 1 else 'estão'} na árvore." for dono, g, gente, total in lados if len(gente) < total]
    return linhas


def pedia_dispensa(m, n, ano):
    """Até que grau a Igreja exigia licença, na data do casamento. As regras e os links estão em metodos/06."""
    return max(m, n) <= 4 if ano <= 1918 else max(m, n) <= 3 if ano <= 1983 else m + n <= 4


def cmd_casais(o):
    f = Familia(o.dados, o.hoje)
    pela_arvore, pelo_papel = [], []
    mortos = [c for c in f.casais if not set(c) & f.vivas]
    for casal in mortos:
        a, b = casal
        ano, papeis = f.casou[casal], f.papeis.get(casal, [])
        lacos = [(max(i, j), min(i, j), t) for i, j, t, *_ in f.lacos(a, b) if i and j]
        lidos = [(str(d.get("titulo") or d.get("slug")), x) for d in papeis for x in le_graus(str(d.get("transcricao") or d.get("explicacao") or ""))]
        iguais = [(d, x) for d, x in lidos if x["tipo"] == "sangue" and {*servem(x)} & {(m, n) for m, n, _ in lacos}]
        faltam_na_arvore = [i for i in lidos if i not in iguais]
        titulo = f"{f.nome(a)} e {f.nome(b)}" + (f", {ano}" if ano else "")
        if lacos:
            linhas = [f"{nome_do_grau(m, n).capitalize()}, por {junta([f.nome(q) for q in t])}. Hoje se diz: {hoje_se_diz(m, n)}." for m, n, t in lacos]
            linhas += [f"O papel diz o mesmo: {d}." for d in dict.fromkeys(d for d, _ in iguais)]
            if ano and not iguais and not any(pedia_dispensa(m, n, ano) for m, n, _ in lacos):
                linhas.append(f"Em {ano} esse grau já não pedia dispensa.")
            else:
                linhas += [f"{d.get('titulo')} está em casa e não fala de dispensa. Releia a imagem até o fim." for d in papeis if d.get("transcricao") and not lidos]
                linhas.append("Procure o processo de dispensa no bispado: ele costuma trazer a árvore dos noivos, com gente que ainda não está na sua.")
            pela_arvore.append((titulo, linhas))
        if faltam_na_arvore:
            pelo_papel.append((titulo, [f"{explica(x)[0].capitalize()}. {explica(x)[1]} ({d})" for d, x in faltam_na_arvore]
                               + [f'Veja quem pode ser: python3 ferramentas/parentesco.py papel "{nome_do_grau(*x["graus"]) if not x["civil"] else ORDINAL[x["graus"][0]] + " grau civil"}" --casal "{f.nome(a)}"' for _, x in faltam_na_arvore if x["tipo"] == "sangue"]))
    for titulo, casos in (("PARENTES, PELA ÁRVORE", pela_arvore), ("PARENTES, PELO PAPEL, E A ÁRVORE AINDA NÃO MOSTRA", pelo_papel)):
        if casos:
            print(f"{titulo}: {len(casos)}")
        for nome, linhas in casos:
            print(f"  {nome}")
            for linha in linhas:
                print(f"      {linha}")
        print() if casos else None
    if not pela_arvore and not pelo_papel:
        print(f"Casais que olhei: {len(mortos)}. Nenhum mostra parentesco até o quarto grau, nem na árvore nem nos casamentos transcritos.")


def o_que_e(f, k, m, n):
    """O que k é do outro, com k a m gerações do antepassado comum, e o outro a n."""
    sexo = {"F": 1, "M": 0}.get(f.p[k]["sexo"], 0)
    if not m or not n:
        nomes_ = [*zip(("pai", "avô", "bisavô", "trisavô", "tataravô"), ("mãe", "avó", "bisavó", "trisavó", "tataravó"))] if not m else [(x, x[:-1] + "a") for x in DESCE[1:]]
        g = m or n
        return nomes_[g - 1][sexo] if g <= len(nomes_) else f"{'antepassado' if not m else 'descendente'} de {g} gerações {'acima' if not m else 'abaixo'}"
    if min(m, n) > 1:
        return None
    longe = max(m, n) - 1
    if not longe:
        return ("irmão", "irmã")[sexo]
    if n > m:  # irmão de um antepassado do outro
        return ("tio", "tia")[sexo] + ("" if longe == 1 else "-" + SOBE[longe].split(" ou ")[sexo] if longe < len(SOBE) else f" de {longe} gerações acima")
    return ("sobrinho", "sobrinha")[sexo] + ("" if longe == 1 else "-" + (DESCE[longe][:-1] + "oa"[sexo]) if longe < len(DESCE) else f" de {longe} gerações abaixo")


def uma(f, nome):
    """A pessoa de quem se fala. "eu" é a raiz da árvore, a única gente viva que se pode pedir."""
    if nomes.limpo(nome) == "eu":
        return "@I1@" if "@I1@" in f.p and f.raiz else sys.exit('"eu" só vale na pasta de dados da árvore, e não em arquivo .ged.')
    achados = f.acha(nome)
    exatos = [k for k in achados if nomes.limpo(f.p[k]["nome"]) == nomes.limpo(nome)]
    achados = exatos or achados
    if not achados:
        sys.exit(f"Não achei {nome} na árvore, entre os falecidos.")
    if len(achados) > 1:
        sys.exit(f"Há {len(achados)} pessoas com esse nome: " + "; ".join(f"{f.nome(k)} ({(f.p[k]['nasc'] or {}).get('ano') or '?'} a {(f.p[k]['morte'] or {}).get('ano') or '?'})" for k in achados[:10]) + ". Escreva o nome inteiro, ou acrescente o ano: \"Bento Jatobá 1850\".")
    return achados[0]


def cmd_entre(o):
    f = Familia(o.dados, o.hoje)
    a, b = uma(f, o.um), uma(f, o.outro)
    if a == b:
        sys.exit("São a mesma pessoa na árvore.")
    eu = "@I1@" if f.raiz else None

    def e_o_que(k, titulo, outro):
        """"Rita Curió é sua bisavó", "Rita Curió é tia de Bento Jatobá"."""
        return f"{f.nome(k)} é {('sua ' if f.p[k]['sexo'] == 'F' else 'seu ') + titulo if outro == eu else f'{titulo} de {f.nome(outro)}'}"
    lados = {}
    for m, n, troncos, c, d in f.lacos(a, b, 12):
        lados.setdefault((m, n, tuple(troncos)), []).append((c, d))
    for (m, n, troncos), caminhos in lados.items():
        por = f", por {junta([f.nome(q) for q in troncos])}" if m and n else ""
        if min(m, n) < 2:
            troca = b != eu and (m > n or a == eu)  # quem é mais velho vem primeiro: "Bento é avô de Rita". Mas quem fala é sempre "você"
            print((e_o_que(b, o_que_e(f, b, n, m), a) if troca else e_o_que(a, o_que_e(f, a, m, n), b)) + por + ".")
        else:
            print(f"{junta(['Você' if k == eu else f.nome(k) for k in sorted((a, b), key=lambda k: k != eu)])}: {hoje_se_diz(max(m, n), min(m, n))}{por}.")
        for c, d in caminhos:
            for k in (c, d):
                if k:
                    print("  " + " > ".join("você" if q == eu else f.nome(q) for q in (*k, troncos[0])))
        if m and n:
            print(f"  Na conta da Igreja até 1983: {nome_do_grau(max(m, n), min(m, n)) if max(m, n) < len(ORDINAL) else f'{max(m, n)}º grau'}. Na da lei: {m + n}º grau.")
    if sum(map(len, lados.values())) > 1:
        print(f"\nSão parentes por {sum(map(len, lados.values()))} lados.")
    if lados:
        return
    achou = False
    for k, outro in ((a, b), (b, a)):
        for par in [q for c in f.casais if k in c for q in c if q != k]:
            if par == outro:
                print(f"{f.nome(a)} e {f.nome(b)} são marido e mulher." if eu not in (a, b) else "São marido e mulher.")
                return
            for m, n, *_ in f.lacos(par, outro, 6)[:1]:
                achou = True
                print(f"{'Você' if k == eu else f.nome(k)} casou com {f.nome(par)}. " + (e_o_que(par, o_que_e(f, par, m, n), outro) if min(m, n) < 2 else f"{f.nome(par)} e {f.nome(outro) if outro != eu else 'você'}: {hoje_se_diz(max(m, n), min(m, n))}") + ".")
    if not achou:
        print("Não achei parentesco entre os dois nesta árvore.")


def casais_de(f, nome):
    pessoas = f.acha(nome)
    if not pessoas:
        sys.exit(f"Não achei {nome} na árvore, entre os falecidos.")
    casais = [c for c in f.casais if set(c) & set(pessoas) and not set(c) & f.vivas]
    if not casais:
        sys.exit(f"{nome} está na árvore, mas sem o marido ou a mulher.")
    if len(casais) > 3:
        sys.exit(f"Há {len(casais)} casais com esse nome. Escreva o nome inteiro de um deles: " + "; ".join(f"{f.nome(a)} e {f.nome(b)}" for a, b in casais[:10]) + ".")
    return casais


def cmd_papel(o):
    itens = le_graus(o.texto)
    if not itens:
        sys.exit('Não achei nenhum grau nesse texto. Copie o pedaço do papel, como "no terceiro grau de consanguinidade".')
    f = Familia(o.dados, o.hoje) if o.casal else None
    for x in itens:
        titulo, *resto = explica(x)
        print(titulo)
        for linha in resto:
            print(f"  {linha}")
        print()
        for a, b in casais_de(f, o.casal) if o.casal and x["tipo"] == "sangue" else ():
            for graus in servem(x) if x["civil"] else [x["graus"]]:
                print(f"  NA ÁRVORE, {f.nome(a)} e {f.nome(b)}" + (f", se for {nome_do_grau(*graus)} na conta da Igreja" if x["civil"] else ""))
                for linha in na_arvore(f, a, b, {**x, "graus": graus, "civil": False}):
                    print(f"  {linha}")
                print()
    if any(x["tipo"] == "sangue" and not x["civil"] for x in itens):
        print("O pedido de dispensa virava um processo no bispado, e ele costuma trazer a árvore dos noivos. Veja metodos/06-leitura-de-documentos.md.")


def main(argv=None, hoje=HOJE):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="comando", required=True)
    p = sub.add_parser("papel", help="o que quer dizer o grau que está no papel")
    p.add_argument("texto", help="o pedaço do papel, entre aspas")
    p.add_argument("--casal", metavar="NOME", help="o nome de um dos noivos, para comparar com a árvore")
    p.add_argument("--dados", default=str(DADOS), help="pasta de dados ou arquivo .ged (padrão: minha-familia/arvore/dados)")
    p.set_defaults(func=cmd_papel)
    p = sub.add_parser("casais", help="quem casou com parente, pela árvore e pelos casamentos transcritos")
    p.add_argument("--dados", default=str(DADOS), help="pasta de dados ou arquivo .ged (padrão: minha-familia/arvore/dados)")
    p.set_defaults(func=cmd_casais)
    p = sub.add_parser("entre", help="o que uma pessoa da árvore é da outra")
    p.add_argument("um", help='nome da primeira, ou "eu"')
    p.add_argument("outro", help='nome da segunda, ou "eu"')
    p.add_argument("--dados", default=str(DADOS), help="pasta de dados ou arquivo .ged (padrão: minha-familia/arvore/dados)")
    p.set_defaults(func=cmd_entre)
    o = ap.parse_args(argv)
    o.hoje = hoje
    o.func(o)


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
