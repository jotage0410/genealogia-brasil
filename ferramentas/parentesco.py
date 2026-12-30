#!/usr/bin/env python3
"""Lê o grau de parentesco que está no papel e diz em que geração procurar o antepassado que os noivos têm em comum.

  python3 ferramentas/parentesco.py papel "no terceiro grau de consanguinidade atingente ao segundo"

Entende a escrita antiga ("3.º gráo attingente ao 2.º", "mixto com o quarto", "duplicado"), mais de um parentesco no mesmo
papel, e os outros impedimentos: afinidade (viúvo que casa com a cunhada), parentesco espiritual (padrinho e comadre) e
pública honestidade (noivado desfeito).

A Igreja e a lei contam diferente. Até 1983, primos-irmãos eram segundo grau na Igreja, e na lei sempre foram quarto. O script
diz as duas contas. As regras, com os textos de 1707, 1917 e 1983, estão em metodos/06-leitura-de-documentos.md.
Não acessa a internet.
"""
import argparse
import re
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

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
        soma = max(m, n)
        return [f"{ORDINAL[soma].upper()} GRAU NA CONTA DA LEI", "A lei soma as gerações dos dois lados até o antepassado comum. Pode ser:",
                *(f"- {hoje_se_diz(soma - k, k)} (na conta da Igreja, {nome_do_grau(soma - k, k)})" for k in range(soma // 2, 0, -1))]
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


def cmd_papel(o):
    itens = le_graus(o.texto)
    if not itens:
        sys.exit('Não achei nenhum grau nesse texto. Copie o pedaço do papel, como "no terceiro grau de consanguinidade".')
    for x in itens:
        titulo, *resto = explica(x)
        print(titulo)
        for linha in resto:
            print(f"  {linha}")
        print()
    if any(x["tipo"] == "sangue" and not x["civil"] for x in itens):
        print("O pedido de dispensa virava um processo no bispado, e ele costuma trazer a árvore dos noivos. Veja metodos/06-leitura-de-documentos.md.")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="comando", required=True)
    p = sub.add_parser("papel", help="o que quer dizer o grau que está no papel")
    p.add_argument("texto", help="o pedaço do papel, entre aspas")
    p.set_defaults(func=cmd_papel)
    o = ap.parse_args(argv)
    o.func(o)


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
