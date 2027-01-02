#!/usr/bin/env python3
"""Começa a árvore por uma planilha do Excel: você preenche uma linha por pessoa, e o script monta a árvore.

  python3 ferramentas/planilha.py modelo minha-familia/familia.xlsx     cria a planilha em branco, com as instruções dentro
  python3 ferramentas/planilha.py ver minha-familia/familia.xlsx        confere a planilha e mostra a árvore, sem gravar
  python3 ferramentas/planilha.py montar minha-familia/familia.xlsx     grava em minha-familia/arvore/dados/

Serve para a planilha que a tia já tem, também em .csv ou no "Texto Unicode" do Excel (.txt). Só a coluna "nome" é obrigatória. As outras são: sexo, nascimento, lugar
de nascimento, casamento, morte, lugar da morte, pai, mãe, cônjuge e observações. A data pode ser "12/03/1880", "março de
1880", "1880" ou "cerca de 1880". Pai e mãe vão pelo nome, igual ao da linha deles; quem não tem linha própria também entra.

Na coluna da morte, "sim" quer dizer que a pessoa morreu e não se sabe quando. "Viva", "ainda vivo", "vivo em 2024", "não
sei" e "?" querem dizer que não há notícia de morte: a pessoa não entra como falecida.

A árvore sai da primeira pessoa da planilha para trás, ou de quem você disser em --raiz. Quem pode estar vivo fica só com o
nome, sem data nem lugar. Se já existe árvore, nada é gravado. Não instala nada e não acessa a internet.
"""
import argparse
import csv
import datetime
import io
import re
import sys
import tempfile
import zipfile
from pathlib import Path
from xml.etree import ElementTree
from xml.sax.saxutils import escape

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import buscar_texto  # noqa: E402
import datas  # noqa: E402
import gedcom  # noqa: E402
import nomes  # noqa: E402

DESTINO = AQUI.parent / "minha-familia" / "arvore" / "dados"
COLUNAS = {"nome": ("nome", "nome completo", "pessoa"), "sexo": ("sexo", "genero"),
           "nasceu": ("nascimento", "nasceu", "data de nascimento", "data nascimento", "nasc"), "onde_nasceu": ("lugar de nascimento", "local de nascimento", "nasceu em", "naturalidade", "natural de"),
           "casou": ("casamento", "casou", "data de casamento", "data do casamento"), "morreu": ("morte", "morreu", "falecimento", "obito", "data de morte", "data da morte", "data de falecimento"),
           "onde_morreu": ("lugar da morte", "lugar de morte", "local da morte", "local de falecimento", "morreu em"), "pai": ("pai", "nome do pai"), "mae": ("mae", "nome da mae"),
           "conjuge": ("conjuge", "marido ou mulher", "esposo", "esposa", "casado com", "casada com"), "notas": ("observacoes", "observacao", "notas", "obs", "historia")}
TITULOS = ["nome", "sexo", "nascimento", "lugar de nascimento", "casamento", "morte", "lugar da morte", "pai", "mãe", "cônjuge", "observações"]
LARGURAS = [30, 7, 18, 24, 18, 18, 24, 30, 30, 30, 50]
AJUDA = ["Como preencher", "Uma linha por pessoa. Comece por você e vá para trás: pais, avós, bisavós. O que não souber fica em branco.",
         "Pai, mãe e cônjuge: escreva o nome igual ao da linha dele. Se ele ainda não tem linha, tudo bem.",
         "Casou mais de uma vez? Separe os cônjuges com ponto e vírgula, e as datas do casamento também, na mesma ordem: Rita Curió; Ana Ipê e 1880; 1895.",
         "Datas: 12/03/1880, março de 1880, 1880, cerca de 1880 ou entre 1880 e 1885.", "Sexo: M ou F.",
         "Morte: se a pessoa morreu e você não sabe quando, escreva sim. Sem isso, quem nasceu há menos de 110 anos conta como vivo e só o nome entra na árvore.",
         "Duas pessoas com o mesmo nome? Ponha o ano depois do nome, também nas linhas dos filhos: Bento Jatobá (1850)."]
NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
REL = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
GRANDE = 50_000_000  # planilha maior que isto, aberta, não é uma lista de família
EPOCA = datetime.date(1899, 12, 30)
# A coluna da morte, já sem acento. "viveu até 1950" e "viúva" não entram aqui
VIVE = re.compile(r"\bviv(?:[oa]|e|endo)\b")
# "não está mais viva" e "morreu e deixou viva a irmã" são morte. "não morreu, está viva" não é
MORREU = re.compile(r"\bnao(?: \w+){0,2} viv(?:[oa]|e|endo)\b|(?<!nao )(?<!sem )\b(?:morr|falec|obito)")
NAO_SE_SABE = re.compile(r"[\s?\u2013\u2014-]*|n|nao(?: (?:sei|sabemos|se sabe|lembro|ha noticia|morreu|faleceu)\b.*)?|sem noticia.*")


# ---------- ler ----------

def abre_xml(z, nome):
    if z.getinfo(nome).file_size > GRANDE:
        sys.exit("A planilha é grande demais para uma lista de família.")
    bruto = z.read(nome)
    if b"<!DOCTYPE" in bruto or b"<!ENTITY" in bruto:  # o Excel nunca escreve isto
        sys.exit("A planilha tem uma parte que não reconheço. Abra no Excel e salve de novo como .xlsx.")
    return ElementTree.fromstring(bruto)


def e_data(codigo, formatos):
    if codigo in (14, 15, 16, 17, 22) or 27 <= codigo <= 36 or 50 <= codigo <= 58:
        return True
    f = re.sub(r'"[^"]*"|\[[^\]]*\]|\\.', "", formatos.get(codigo, "")).lower()
    return "y" in f or "a" in f and "m" in f and "d" in f


def ler_xlsx(caminho):
    """As linhas da primeira folha que tem a coluna "nome", com as datas do Excel já em dia/mês/ano."""
    try:
        z = zipfile.ZipFile(caminho)
        livro = abre_xml(z, "xl/workbook.xml")
    except (zipfile.BadZipFile, KeyError, ElementTree.ParseError):
        sys.exit(f"Não consegui abrir {caminho}. Planilha antiga (.xls) ou com senha: abra no Excel e salve como .xlsx ou .csv.")
    with z:
        tem = set(z.namelist())
        textos = ["".join(t.text or "" for t in s.iter(NS + "t")) for s in abre_xml(z, "xl/sharedStrings.xml").iter(NS + "si")] if "xl/sharedStrings.xml" in tem else []
        datas_de = set()
        if "xl/styles.xml" in tem:
            estilos = abre_xml(z, "xl/styles.xml")
            formatos = {int(f.get("numFmtId")): f.get("formatCode") or "" for f in estilos.iter(NS + "numFmt")}
            celulas = estilos.find(NS + "cellXfs")
            datas_de = {str(i) for i, x in enumerate(celulas if celulas is not None else []) if e_data(int(x.get("numFmtId") or 0), formatos)}
        pr = livro.find(NS + "workbookPr")
        epoca = datetime.date(1904, 1, 1) if pr is not None and pr.get("date1904") in ("1", "true") else EPOCA
        alvos = {r.get("Id"): r.get("Target") for r in abre_xml(z, "xl/_rels/workbook.xml.rels")}
        folhas = []
        for s in livro.iter(NS + "sheet"):
            alvo = (alvos.get(s.get(REL)) or "").lstrip("/")
            alvo = alvo if alvo.startswith("xl/") else "xl/" + alvo
            if alvo in tem and "worksheets" in alvo:
                folhas.append(tabela(abre_xml(z, alvo), textos, datas_de, epoca))
    return next((f for f in folhas if cabecalho(f)), folhas[0] if folhas else [])


def tabela(folha, textos, datas_de, epoca):
    linhas = []
    for linha in folha.iter(NS + "row"):
        valores = []
        for c in linha.iter(NS + "c"):
            letras = re.match(r"[A-Z]*", c.get("r") or "").group()
            n = 0
            for letra in letras:
                n = n * 26 + ord(letra) - 64
            n = n - 1 if letras else len(valores)
            if n > 500:
                continue
            valores += [""] * (n + 1 - len(valores))
            v, tipo = c.find(NS + "v"), c.get("t")
            bruto = v.text or "" if v is not None else ""
            if tipo == "s":
                valores[n] = textos[int(bruto)] if bruto.isdigit() and int(bruto) < len(textos) else ""
            elif tipo == "inlineStr":
                valores[n] = "".join(t.text or "" for t in c.iter(NS + "t"))
            elif tipo == "b":
                valores[n] = "sim" if bruto == "1" else ""
            elif tipo == "e":
                valores[n] = ""  # #N/D, #REF!
            elif tipo in (None, "n") and re.fullmatch(r"-?\d+(\.\d+)?(E[+-]?\d+)?", bruto):
                numero = float(bruto)
                # antes de 1º/3/1900 o Excel não faz a conta certa; e ano solto ("1880") em célula de data é ano mesmo
                if c.get("s") in datas_de and numero == int(numero) and 1500 <= numero <= 2100:
                    valores[n] = f"{int(numero)} ou {epoca + datetime.timedelta(int(numero)):%d/%m/%Y}"  # ano solto ou um dia de 1904 e 1905: data_ged escolhe e avisa
                elif c.get("s") in datas_de and 60 < numero < 60000:
                    valores[n] = f"{epoca + datetime.timedelta(int(numero)):%d/%m/%Y}"
                else:
                    valores[n] = str(int(numero)) if numero == int(numero) else bruto
            else:
                valores[n] = bruto
        linhas.append([x.strip() for x in valores])
    return linhas


def ler_csv(caminho):
    texto = buscar_texto.ler_texto(caminho)
    primeira = texto.split("\n", 1)[0]
    return [[c.strip() for c in x] for x in csv.reader(io.StringIO(texto, newline=""), delimiter=max(";\t,", key=primeira.count))]


def cabecalho(linhas):
    """(número da linha do título, {campo: coluna}) ou None. O título pode não ser a primeira linha."""
    for n, linha in enumerate(linhas[:15]):
        limpos = [nomes.limpo(c).strip(" :*") for c in linha]
        achou = {k: next(limpos.index(x) for x in aceitos if x in limpos) for k, aceitos in COLUNAS.items() if any(x in limpos for x in aceitos)}
        if "nome" in achou and len(achou) > 1:
            return n, achou
    return None


# ---------- entender ----------

def data_ged(texto):
    """(data no formato GEDCOM, entendeu?)"""
    t = nomes.limpo(texto)
    if not t:
        return "", True
    decada = re.fullmatch(r"(?:na |em )?(?:decada de|anos(?: de)?) (1[4-9]\d|20\d)0", t)
    if decada:
        return "BET {0}0 AND {0}9".format(decada[1]), True
    t = re.sub(r"^a partir de ", "depois de ", t)
    # "entre 1910 e 1920", "1910-1920": a dúvida continua, e a idade de quem pode estar vivo se conta pelo ano mais novo
    faixa = re.fullmatch(r"(?:entre |de )?(1[4-9]\d\d|20\d\d) ?(?:-|\u2013|/|a|ate|e|ou) ?(1[4-9]\d\d|20\d\d)", nomes.limpo(re.sub(r"(?<=\d)-(?=\d)", " - ", texto)))
    if faixa:
        return "BET {} AND {}".format(*sorted(faixa.groups())), True
    duas = re.fullmatch(r"(\d{4}) ou (\d\d/\d\d/\d{4})", t)
    if duas:  # célula de data do Excel: em 1597 é mais fácil ser 15/05/1904
        return data_ged(duas[2] if int(duas[1]) < 1700 else duas[1])[0], False
    antes = next((g for rx, g in ((r"^(?:cerca de|c(?:\.|(?= ?\d))|ca\.?|por volta de|aprox\w*\.?|uns|~)\s*", "ABT "), (r"^antes de\s*", "BEF "), (r"^(?:depois de|apos)\s*", "AFT ")) if re.match(rx, t)), "")
    m = re.fullmatch(r"(\d{4})-(\d\d)-(\d\d)(?:[ t].*)?", texto.strip().lower())  # no texto como veio: o limpo() junta "1880-03-12" em "18800312"
    lidas = [] if m else [x for x in datas.ler(texto) if x["de"]]
    try:
        d = datetime.date(*map(int, m.groups())) if m else lidas[0]["de"] if lidas and lidas[0]["de"] == lidas[0]["ate"] else None
    except ValueError:
        return "", False
    if d:
        return f"{antes}{d.day} {gedcom.NUM_MES_GED[d.month]} {d.year}", True
    m = re.search(rf"\b({'|'.join(gedcom.MESES_PT[1:])}|marco)\b\D+(\d{{4}})\b", t) or re.search(r"\b(\d{1,2})[/.-](\d{4})\b", texto)  # "03-1880": também no texto como veio
    if m:
        meses = [nomes.limpo(x) for x in gedcom.MESES_PT]
        n = int(m[1]) if m[1].isdigit() else meses.index(m[1])
        return (f"{antes}{gedcom.NUM_MES_GED[n]} {m[2]}", True) if 1 <= n <= 12 else ("", False)
    ano = nomes.ano_de(t)
    if ano and re.search(r"\d\?|\?\W*$|\b(?:mais ou menos|talvez|acho|provavel|aproximad)", t):
        antes = antes or "ABT "
    return (f"{antes}{ano}", bool(re.sub(r"[^\d]", "", t) == str(ano))) if ano else ("", False)


def sem_morte(texto):
    """A coluna da morte diz que a pessoa vive, ou que ninguém sabe: "ainda viva", "vivo em 2024", "não sei", "?"."""
    t = nomes.limpo(texto).strip(" .!")
    if VIVE.search(t):
        return not MORREU.search(t)
    return not nomes.ano_de(t) and bool(NAO_SE_SABE.fullmatch(t))


def chave(nome):
    return re.sub(r"\s+", " ", nomes.limpo(nome))


def entender(linhas):
    """(pessoas por ordem, avisos). Quem só aparece como pai, mãe ou cônjuge vira pessoa também."""
    achou = cabecalho(linhas)
    if not achou:
        sys.exit('Não achei a linha dos títulos. A planilha precisa de uma coluna "nome" e de mais uma, como "pai", "mãe" ou "nascimento".')
    inicio, onde = achou
    pessoas, avisos = {}, []
    sobra = [c for i, c in enumerate(linhas[inicio]) if c and i not in onde.values() and any(x[i:i + 1] not in ([], [""]) for x in linhas[inicio + 1:])]
    if sobra:
        avisos.append(f"não li {'a coluna' if len(sobra) == 1 else 'as colunas'} {', '.join(sobra)}. Cada coisa vai em uma coluna só, com um destes títulos: {', '.join(TITULOS)}")

    def nova(nome, sexo="", linha=None):
        return {"nome": re.sub(r"\s+", " ", nome).strip(), "sexo": sexo, "linha": linha, "pai": "", "mae": "", "conjuge": [], "casamentos": [], "notas": "", **{k: "" for k in ("nasceu", "onde_nasceu", "casou", "morreu", "onde_morreu")}}

    for n, linha in enumerate(linhas[inicio + 1:], inicio + 2):
        x = {k: (linha[i] if i < len(linha) else "").strip() for k, i in onde.items()}
        if not x["nome"]:
            if any(x.values()):
                avisos.append(f"linha {n}: sem nome, ficou de fora")
            continue
        k = chave(x["nome"])
        if k in pessoas:
            avisos.append(f"linha {n}: {x['nome']} já está na linha {pessoas[k]['linha']}. Ficou a primeira. Se são duas pessoas, ponha o ano depois do nome")
            continue
        p = pessoas[k] = nova(x["nome"], linha=n)
        s = nomes.limpo(x.get("sexo", ""))[:1]
        p["sexo"] = {"m": "M", "h": "M", "f": "F"}.get(s, "") if nomes.limpo(x.get("sexo", "")) != "mulher" else "F"
        for c in ("onde_nasceu", "onde_morreu", "notas"):
            p[c] = x.get(c, "")
        for c, rotulo in (("nasceu", "nascimento"), ("casou", "casamento"), ("morreu", "morte")):
            v = x.get(c, "")
            if c == "morreu" and nomes.limpo(v) in ("sim", "s", "x", "falecido", "falecida", "morto", "morta", "morreu"):
                p[c] = "Y"
                continue
            if c == "morreu" and sem_morte(v):
                continue
            if c == "casou" and re.search(r"[;|]", v):  # uma data para cada cônjuge
                lidas = [(d.strip(), *data_ged(d)) for d in re.split(r"[;|]", v)]
                p["casamentos"] = [ged for _, ged, _ in lidas]
                p[c] = next(filter(None, p["casamentos"]), "")
                avisos += [f"linha {n}: não entendi bem a data de casamento \"{d}\"" + (f", guardei {ged[-4:]}" if ged else ", ficou em branco") for d, ged, entendeu in lidas if not entendeu]
                continue
            p[c], entendeu = data_ged(v)
            if not entendeu:
                avisos.append(f"linha {n}: não entendi bem a data de {rotulo} \"{v}\"" + (f", guardei {p[c][-4:]}" if p[c] else ", ficou em branco"))
                if c == "morreu" and not p[c]:
                    p[c] = "Y"  # algo está escrito ali: a pessoa morreu
        p["pai"], p["mae"] = x.get("pai", ""), x.get("mae", "")
        p["conjuge"] = [c.strip() for c in re.split(r"[;|]", x.get("conjuge", "")) if c.strip()]
        if p["casou"] and len(p["conjuge"]) > 1 and len(p["casamentos"]) != len(p["conjuge"]):
            avisos.append(f"linha {n}: são {len(p['conjuge'])} cônjuges, e não sei de qual é a data de casamento \"{x['casou']}\". Escreva uma data para cada um, na mesma ordem, com ponto e vírgula. Não sabe uma? Deixe o lugar dela vazio")
    soltos_de = {}  # quem só aparece como pai ou mãe: {nome: {casal: filho}}
    for p in list(pessoas.values()):
        for papel, sexo in (("pai", "M"), ("mae", "F")):
            if p[papel]:
                q = pessoas.setdefault(chave(p[papel]), nova(p[papel], sexo))
                if q["sexo"] and q["sexo"] != sexo:
                    avisos.append(f"{q['nome']} está como {'pai' if papel == 'pai' else 'mãe'} de {p['nome']}, mas o sexo na linha dele é {q['sexo']}")
                q["sexo"] = q["sexo"] or sexo
                p[papel] = chave(p[papel])
                if not q["linha"]:
                    soltos_de.setdefault(p[papel], {}).setdefault((p["pai"], p["mae"]), p["nome"])
        p["conjuge"] = [chave(c) for c in p["conjuge"] if pessoas.setdefault(chave(c), nova(c, {"M": "F", "F": "M"}.get(p["sexo"], "")))]
    for k, p in pessoas.items():
        vistos, fila = set(), [p["pai"], p["mae"]]
        while fila:
            q = fila.pop()
            if q and q not in vistos:
                vistos.add(q)
                fila += [pessoas[q]["pai"], pessoas[q]["mae"]]
        if k in vistos:
            sys.exit(f"{p['nome']} aparece como antepassado de si mesmo. Deve haver duas pessoas com esse nome: ponha o ano depois do nome de uma delas, também nas linhas dos filhos.")
    for k in soltos_de:
        filhos = [p for p in pessoas.values() if k in (p["pai"], p["mae"])]
        outros = {p["mae"] if p["pai"] == k else p["pai"] for p in filhos} - {""}
        if len(outros) > 1:
            avisos.append(f"{pessoas[k]['nome']} aparece com mais de um par, como em {filhos[0]['nome']} e {filhos[-1]['nome']}, e ficou como uma pessoa só. São duas? Ponha o ano depois do nome de uma delas")
    # nomes quase iguais costumam ser a mesma pessoa escrita de dois jeitos
    soltos = [p for p in pessoas.values() if not p["linha"]]
    for p in soltos:
        quase = next((q["nome"] for q in pessoas.values() if q["linha"] and nomes.palavras(q["nome"]) and len(nomes.palavras(p["nome"])) > 1 and nomes.palavras(q["nome"])[0] == nomes.palavras(p["nome"])[0] and set(nomes.palavras(p["nome"])) < set(nomes.palavras(q["nome"]))), None)
        if quase:
            avisos.append(f"{p['nome']} não tem linha própria. É {quase}? Então escreva o nome igual")
    return pessoas, avisos


def limpa(texto):
    return re.sub(r"[\r\n]+", " ", texto).replace("@", "@@").strip()


def em_gedcom(pessoas):
    """O texto GEDCOM da planilha. O gedcom.py já sabe montar a árvore e proteger quem está vivo."""
    cod = {k: f"@P{n}@" for n, k in enumerate(pessoas, 1)}
    familias = {}
    for k, p in pessoas.items():
        if p["pai"] or p["mae"]:
            familias.setdefault((p["pai"], p["mae"]), {"filhos": [], "casou": ""})["filhos"].append(k)
    for k, p in pessoas.items():
        for i, c in enumerate(p["conjuge"]):
            par = (c, k) if p["sexo"] == "F" or pessoas[c]["sexo"] == "M" else (k, c)
            f = familias.setdefault(par, {"filhos": [], "casou": ""})
            if len(p["conjuge"]) == 1:
                f["casou"] = f["casou"] or p["casou"]
            elif len(p["casamentos"]) == len(p["conjuge"]):
                f["casou"] = f["casou"] or p["casamentos"][i]
    for k, p in pessoas.items():  # casamento sem a coluna do cônjuge: vale se só há um casal com a pessoa
        dela = [f for par, f in familias.items() if k in par]
        if p["casou"] and len(dela) == 1:
            dela[0]["casou"] = dela[0]["casou"] or p["casou"]
    linhas = ["0 HEAD", "1 CHAR UTF-8"]
    fam = {par: f"@F{n}@" for n, par in enumerate(familias, 1)}
    for k, p in pessoas.items():
        linhas += [f"0 {cod[k]} INDI", f"1 NAME {limpa(p['nome'])}"]
        if p["sexo"]:
            linhas.append(f"1 SEX {p['sexo']}")
        for tag, quando, onde in (("BIRT", p["nasceu"], p["onde_nasceu"]), ("DEAT", p["morreu"], p["onde_morreu"])):
            if quando or onde:
                linhas.append(f"1 {tag}{' Y' if tag == 'DEAT' else ''}")
                linhas += [f"2 DATE {quando}"] * (quando not in ("", "Y")) + [f"2 PLAC {limpa(onde)}"] * bool(onde)
        if p["notas"]:
            linhas.append(f"1 NOTE {limpa(p['notas'])}")
        linhas += [f"1 FAMC {fam[par]}" for par, f in familias.items() if k in f["filhos"]] + [f"1 FAMS {fam[par]}" for par in familias if k in par]
    for (h, w), f in familias.items():
        linhas.append(f"0 {fam[h, w]} FAM")
        linhas += [f"1 {tag} {cod[k]}" for tag, k in (("HUSB", h), ("WIFE", w)) if k] + [f"1 CHIL {cod[c]}" for c in f["filhos"]]
        if f["casou"]:
            linhas += ["1 MARR", f"2 DATE {f['casou']}"]
    return "\n".join([*linhas, "0 TRLR", ""]), cod


# ---------- modelo ----------

def coluna(n):
    return chr(65 + n)


def folha(linhas, larguras, negrito=(0,), trava=False):
    celulas = "".join(f'<row r="{n}">' + "".join(f'<c r="{coluna(i)}{n}" t="inlineStr" s="{1 if n - 1 in negrito else 2}"><is><t xml:space="preserve">{escape(v)}</t></is></c>' for i, v in enumerate(linha)) + "</row>" for n, linha in enumerate(linhas, 1))
    cols = "".join(f'<col min="{i}" max="{i}" width="{w}" style="2" customWidth="1"/>' for i, w in enumerate(larguras, 1))
    vista = '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' if trava else ""
    return f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="{NS[1:-1]}">{vista}<cols>{cols}</cols><sheetData>{celulas}</sheetData></worksheet>'


def modelo(caminho):
    """Uma planilha em branco. As células são de texto, para o Excel não trocar a data antiga por outra coisa."""
    r = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
    cab = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    partes = {
        "[Content_Types].xml": cab + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' + "".join(f'<Override PartName="/xl/worksheets/sheet{n}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' for n in (1, 2)) + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
        "_rels/.rels": cab + f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="{r}/officeDocument" Target="xl/workbook.xml"/></Relationships>',
        "xl/workbook.xml": cab + f'<workbook xmlns="{NS[1:-1]}" xmlns:r="{r}"><sheets><sheet name="Família" sheetId="1" r:id="rId1"/><sheet name="Como preencher" sheetId="2" r:id="rId2"/></sheets></workbook>',
        "xl/_rels/workbook.xml.rels": cab + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + "".join(f'<Relationship Id="rId{n}" Type="{r}/worksheet" Target="worksheets/sheet{n}.xml"/>' for n in (1, 2)) + f'<Relationship Id="rId3" Type="{r}/styles" Target="styles.xml"/></Relationships>',
        "xl/styles.xml": cab + f'<styleSheet xmlns="{NS[1:-1]}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2F5D50"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf numFmtId="49" fontId="1" fillId="2" xfId="0" applyFont="1" applyFill="1" applyNumberFormat="1"/><xf numFmtId="49" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs></styleSheet>',
        "xl/worksheets/sheet1.xml": folha([TITULOS], LARGURAS, trava=True), "xl/worksheets/sheet2.xml": folha([[x] for x in AJUDA], [110])}
    Path(caminho).parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(caminho, "x", zipfile.ZIP_DEFLATED) as z:
        for nome, texto in partes.items():
            z.writestr(nome, texto)


# ---------- comandos ----------

def desenho(pessoas, raiz, hoje, vivos):
    linhas, vistos = [], set()

    def anda(k, nivel, papel):
        p = pessoas[k]
        anos = "pode estar viva: só o nome entra" if k in vivos else ", ".join(x for x in (p["nasceu"] and "nasceu " + legivel(p["nasceu"]), p["morreu"] not in ("", "Y") and "morreu " + legivel(p["morreu"])) if x)
        linhas.append("  " * nivel + (f"{papel}: " if papel else "") + p["nome"] + (f" ({anos})" if anos else ""))
        if k in vistos:
            linhas[-1] += " (já apareceu acima: os pais eram parentes)"
            return
        vistos.add(k)
        for papel, q in (("pai", p["pai"]), ("mãe", p["mae"])):
            if q:
                anda(q, nivel + 1, papel)

    anda(raiz, 0, "")
    return linhas, [p["nome"] for k, p in pessoas.items() if k not in vistos]


def legivel(data):
    ano, dia, texto = gedcom.parse_data_ged(data)
    return texto or dia or str(ano)


def main(argv=None, hoje=None):
    hoje = hoje or datetime.date.today().year
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("comando", choices=("modelo", "ver", "montar"))
    ap.add_argument("planilha", type=Path, help="arquivo .xlsx ou .csv")
    ap.add_argument("--raiz", help="de quem a árvore parte (o normal é a primeira pessoa da planilha)")
    ap.add_argument("--dados", type=Path, default=DESTINO, help="onde gravar a árvore")
    o = ap.parse_args(argv)
    if o.comando == "modelo":
        if o.planilha.suffix.lower() != ".xlsx":
            sys.exit("O modelo é uma planilha do Excel: dê um nome que termine em .xlsx")
        try:
            modelo(o.planilha)
        except FileExistsError:
            sys.exit(f"Já existe {o.planilha}. Escolha outro nome.")
        print(f"Planilha em branco em {o.planilha}. Preencha, salve e rode: python3 ferramentas/planilha.py ver {o.planilha}")
        return
    if not o.planilha.is_file():
        sys.exit(f"Não achei {o.planilha}")
    pessoas, avisos = entender(ler_csv(o.planilha) if o.planilha.suffix.lower() in (".csv", ".tsv", ".txt") else ler_xlsx(o.planilha))
    if not pessoas:
        sys.exit("A planilha ainda não tem ninguém.")
    raiz = chave(o.raiz) if o.raiz else next(iter(pessoas))
    if raiz not in pessoas:
        sys.exit(f"Não achei {o.raiz} na planilha.")
    texto, cod = em_gedcom(pessoas)
    lidos, familias, _ = gedcom.parse_gedcom(texto)
    vivos = {k for k in pessoas if gedcom._pessoa_viva(lidos[cod[k]], lidos, familias, hoje)}
    linhas, fora = desenho(pessoas, raiz, hoje, vivos)
    if o.comando == "ver":
        print("\n".join(linhas))
        print(f"\n{len(pessoas)} pessoas, {len(linhas)} na linha de {pessoas[raiz]['nome']}.")
    if fora:
        print(f"Fora da linha direta: {', '.join(fora[:12])}{f' e mais {len(fora) - 12}' if len(fora) > 12 else ''}. Irmão de quem está na linha entra na ficha dele; os outros ficam só na planilha.")
    for a in avisos:
        print(f"Atenção: {a}.")
    if o.comando == "ver":
        print("\nNada foi gravado. Está certo? Troque ver por montar.")
        return
    if (o.dados / "pessoas.json").exists():
        sys.exit(f"Já existe uma árvore em {o.dados}. Para não apagar nada, monte em outra pasta com --dados e junte à mão.")
    with tempfile.TemporaryDirectory() as t:
        ged = Path(t) / "planilha.ged"
        ged.write_text(texto, "utf-8")
        r = gedcom.importar(ged, para_arvore=o.dados, raiz_id=cod[raiz], hoje=hoje)
    arq = o.dados / "pessoas.json"
    arq.write_text(arq.read_text("utf-8").replace("Importado de GEDCOM. Falta conferir o registro original.", "Veio da planilha da família. Falta achar o papel que prova."), "utf-8")
    print(f"{r['arvore_pessoas']} pessoas em {o.dados}. Agora rode: python3 ferramentas/faltam.py")


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
