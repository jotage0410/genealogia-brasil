#!/usr/bin/env python3
"""Importa e exporta arquivos GEDCOM 5.5.1 / 7.0 sem instalar nada.

  ver        diz o que há em um arquivo .ged, antes de importar, e o código de cada pessoa
  importar   lê um arquivo .ged e cria ou completa nomes.csv, e/ou cria arvore/dados/
  exportar   gera um arquivo .ged a partir de arvore/dados/ (com opção --sem-vivos)
  verificar  relê um .ged exportado e acusa restos de gente viva em notas, fontes e outros textos

Uso:
  python3 ferramentas/gedcom.py ver familia.ged
  python3 ferramentas/gedcom.py ver familia.ged --nome "Bento Jatobá"      o código dela, que o --raiz pede
  python3 ferramentas/gedcom.py importar familia.ged --para-nomes minha-familia/nomes.csv
  python3 ferramentas/gedcom.py importar familia.ged --para-arvore minha-familia/arvore/dados --raiz @I1@
  python3 ferramentas/gedcom.py exportar minha-familia/arvore/dados minha-familia/familia.ged
  python3 ferramentas/gedcom.py exportar minha-familia/arvore/dados minha-familia/publica.ged --sem-vivos
  python3 ferramentas/gedcom.py verificar minha-familia/publica.ged --dados minha-familia/arvore/dados

Gente viva (sem óbito e nascida há menos de 110 anos) não entra em nomes.csv
e, na árvore, só guarda nome e sexo. Com --sem-vivos, nem o nome sai no GEDCOM.
Nota ou fonte de falecido que cita alguém vivo do arquivo não é importada.
A cidade vai para lugares.json. Com o estado escrito, já entra com a posição no mapa, sem internet.
"""
import argparse
import datetime
import json
import re
import shutil
import sys
from collections import deque
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
sys.path.insert(0, str(AQUI / "arvore"))
import lugar  # noqa: E402
import monta  # noqa: E402
import nomes  # noqa: E402
import tabela_csv  # noqa: E402

MESES_GED = {
    "JAN": 1, "FEB": 2, "MAR": 3, "APR": 4, "MAY": 5, "JUN": 6,
    "JUL": 7, "AUG": 8, "SEP": 9, "OCT": 10, "NOV": 11, "DEC": 12,
}
NUM_MES_GED = {v: k for k, v in MESES_GED.items()}
MESES_PT = [
    "", "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
]
# "12 de março de 1890", "1º de maio de 1890" e "março de 1890"
DATA_POR_EXTENSO = re.compile(rf"\b(?:(\d{{1,2}})[ºo°]?\s+de\s+)?({'|'.join(MESES_PT[1:])}|marco)\s+de\s+(\d{{4}})\b", re.I)
NIVEL_ROTULO = {
    "provado": "Provado",
    "certo": "Certeza da família",
    "provavel": "Provável",
    "familia": "Memória da família",
    "pista": "Pista",
}
# De onde mais se veio, em português e como os sites exportam. Com acento: "França" é país, e "Franca" é cidade de São Paulo
PAISES = set("""alemanha|angola|argentina|armênia|áustria|áustria-hungria|bélgica|bolívia|cabo verde|chile|china|colômbia|coreia|coreia do sul|croácia|dinamarca|egito|escócia|eslovênia
espanha|estados unidos|eua|finlândia|frança|grécia|guiné-bissau|holanda|hungria|inglaterra|irlanda|israel|itália|japão|letônia|líbano|lituânia|luxemburgo|marrocos|moçambique|nigéria|noruega
países baixos|paraguai|peru|polônia|portugal|prússia|reino unido|república tcheca|romênia|rússia|síria|suécia|suíça|turquia|ucrânia|uruguai|venezuela
argentine|armenia|austria|austria-hungary|belgium|bolivia|cape verde|colombia|croatia|czech republic|denmark|egypt|england|españa|finland|france|germany|greece|hungary|ireland|italia|italy
japan|latvia|lebanon|lithuania|luxembourg|morocco|mozambique|netherlands|nigeria|norway|paraguay|poland|prussia|romania|russia|scotland|slovenia|south korea|spain|sweden|switzerland|syria
turkey|ukraine|united kingdom|united states|united states of america|uruguay|usa""".replace("\n", "|").split("|"))
SUFIXOS_NOME = {"filho", "filha", "neto", "neta", "junior", "júnior", "sobrinho", "sobrinha", "segundo", "terceiro"}

# Diacríticos ANSEL mais comuns em português (o combinador vem antes da letra)
ANSEL_COMB = {
    "\xe1": "\u0300", "\xe2": "\u0301", "\xe3": "\u0302", "\xe4": "\u0303",
    "\xe8": "\u0308", "\xf0": "\u0327",
}


def decodificar_gedcom(bruto):
    """Lê bytes de GEDCOM em UTF-8, UTF-8-SIG, UTF-16, CP1252 ou ANSEL básico."""
    if bruto[:2] in (b"\xff\xfe", b"\xfe\xff"):
        return bruto.decode("utf-16", errors="replace")
    if bruto.startswith(b"\xef\xbb\xbf"):
        return bruto.decode("utf-8-sig")
    try:
        texto = bruto.decode("utf-8")
        if re.search(r"(?m)^1 CHAR\s+ANSEL\b", texto):
            return _converter_ansel(bruto.decode("latin-1"))
        return texto
    except UnicodeDecodeError:
        texto = bruto.decode("latin-1")
        if re.search(r"(?m)^1 CHAR\s+ANSEL\b", texto):
            return _converter_ansel(texto)
        return bruto.decode("cp1252", errors="replace")


def _converter_ansel(texto):
    import unicodedata
    saida, i = [], 0
    while i < len(texto):
        ch = texto[i]
        if ch in ANSEL_COMB and i + 1 < len(texto):
            saida.append(unicodedata.normalize("NFC", texto[i + 1] + ANSEL_COMB[ch]))
            i += 2
        else:
            saida.append(ch)
            i += 1
    return "".join(saida)


TIPO_NOME = {"married": "casad", "maiden": "solteir"}
# A dúvida da data fora do padrão: com o ponto da abreviatura, por extenso ou em português
PREFIXOS_GED = (
    ("ABT", r"ABT|ABOUT|CIRCA|CA|C|CERCA DE|POR VOLTA DE"),
    ("EST", r"EST|ESTIMATED"),
    ("CAL", r"CAL|CALCULATED"),
    ("BEF", r"BEF|BEFORE|ANTES DE"),
    ("AFT", r"AFT|AFTER|DEPOIS DE|AP[ÓO]S"),
    ("BET", r"BET|BETWEEN|ENTRE"),
)


def _limpar_nome_ged(valor):
    return " ".join((valor or "").replace("/", " ").split())


def parse_data_ged(texto):
    """Interpreta data GEDCOM (ex: '12 NOV 1899', 'ABT 1901', 'BET 1880 AND 1885') -> (ano, data_br, texto_pt).

    Em intervalos BET ... AND ... e em faixas como "1910-1920", devolve o ano final para nunca subestimar a idade de quem pode estar vivo.
    """
    raw = " ".join((texto or "").strip().split())
    if not raw:
        return None, None, ""
    up = raw.upper()
    for padrao, formas in PREFIXOS_GED:
        up = re.sub(rf"^(?:{formas})\b\.?\s*(?=\w)", f"{padrao} ", up)
    m_bet = re.match(r"^(?:BET\s+.*?(\d{4}).*?(?:AND|\bE\b)|FROM\s+.*?(\d{4}).*?TO)\s+.*?(\d{4})", up)
    if m_bet:
        a1, a2 = int(m_bet.group(1) or m_bet.group(2)), int(m_bet.group(3))
        return max(a1, a2), None, f"entre {a1} e {a2}"
    # Fora do padrão, como a pessoa digitou: "1910-1920", "BET 1910-1920", "ABT 1910 - 1920"
    m_faixa = re.match(r"^(?:(?:BET|ABT|EST|CAL)\s+)?(\d{4})\s*[-\u2013]\s*(\d{4})$", up)
    if m_faixa:
        a1, a2 = int(m_faixa.group(1)), int(m_faixa.group(2))
        return max(a1, a2), None, f"entre {a1} e {a2}"
    m = re.match(r"^(ABT|EST|CAL|BEF|AFT|FROM)\s+(.+)$", up)
    pref, resto = (m.group(1), m.group(2)) if m else ("", up)
    if pref == "FROM":
        pref = "AFT"
    m_dmy = re.match(r"^(\d{1,2})\s+([A-Z]{3})\s+(\d{4})$", resto)
    if m_dmy and m_dmy.group(2) in MESES_GED:
        d, ms, a = int(m_dmy.group(1)), MESES_GED[m_dmy.group(2)], int(m_dmy.group(3))
        data_br = f"{d:02d}/{ms:02d}/{a:04d}"
        if not pref:
            return a, data_br, data_br
        rot = {"ABT": "por volta de", "EST": "por volta de", "CAL": "por volta de", "BEF": "antes de", "AFT": "depois de"}[pref]
        return a, None, f"{rot} {data_br}"
    m_my = re.match(r"^([A-Z]{3})\s+(\d{4})$", resto)
    if m_my and m_my.group(1) in MESES_GED:
        ms, a = MESES_GED[m_my.group(1)], int(m_my.group(2))
        data_br = f"{ms:02d}/{a:04d}"
        if not pref:
            return a, data_br, f"{MESES_PT[ms]} de {a}"
        rot = {"ABT": "por volta de", "EST": "por volta de", "CAL": "por volta de", "BEF": "antes de", "AFT": "depois de"}[pref]
        return a, None, f"{rot} {MESES_PT[ms]} de {a}"
    m_y = re.search(r"\b(\d{4})\b", resto)
    if m_y:
        a = int(m_y.group(1))
        if not pref:
            return a, None, str(a)
        rot = {"ABT": "por volta de", "EST": "por volta de", "CAL": "por volta de", "BEF": "antes de", "AFT": "depois de"}[pref]
        return a, None, f"{rot} {a}"
    return None, None, raw


def _mes(nome):
    return MESES_PT.index(nome.lower().replace("marco", "março"))


def _qualificador_antes(texto, inicio):
    """Retorna BEF/AFT/ABT somente se o qualificador vier colado antes da data em 'texto'."""
    antes = texto[:inicio].lower()
    antes = re.sub(
        r"(?:\d{1,2}\s+de\s+)?(?:janeiro|fevereiro|março|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\s+de\s+$",
        "",
        antes,
    )
    if re.search(r"antes\s+de\s+$", antes):
        return "BEF "
    if re.search(r"(?:depois\s+de|após|a\s+partir\s+de)\s+$", antes):
        return "AFT "
    if re.search(r"(?:(?:por volta|cerca)\s+de|c\.)\s+$", antes):
        return "ABT "
    return ""


def _faixa_dita(texto, ano=None):
    """(primeiro, último) ano de "1880 ou 1885" e de "década de 1880", no começo do texto. None quando não é isso, ou quando o ano da ficha é outro."""
    t = monta.MORREU.sub("", texto)
    ou, decada = monta.OU.match(t), monta.DECADA.match(t)
    if not ou and not decada:
        return None
    de, ate = sorted((int(ou[1]), int(ou[2]))) if ou else (int(decada[1] + "0"), int(decada[1] + "9"))
    a = monta.ano_de(ano)
    return (de, ate) if de < ate and (a is None or de <= a <= ate) else None


def para_data_ged(data=None, ano=None, texto=None):
    """Converte data brasileira / texto do kit para formato GEDCOM, sem fabricar data exata."""
    txt = str(texto or "")
    s = str(data or "").strip()
    if re.match(r"(?:entre|após|(?:antes|depois|por volta|cerca) de) ", s, re.I):  # a importação guarda assim o casamento "antes de 12/05/1880"
        txt, s = s, ""
    # Quando o campo estruturado 'data' está preenchido, a data é exata: nunca aplica prefixo do texto.
    if s:
        m = re.search(r"\b(\d{1,2})/(\d{1,2})/(\d{4})\b", s)
        if m:
            d, ms, a = int(m.group(1)), int(m.group(2)), int(m.group(3))
            if 1 <= ms <= 12:
                return f"{d} {NUM_MES_GED[ms]} {a}"
        m_my = re.search(r"\b(\d{1,2})/(\d{4})\b", s)
        if m_my:
            ms, a = int(m_my.group(1)), int(m_my.group(2))
            if 1 <= ms <= 12:
                return f"{NUM_MES_GED[ms]} {a}"
    faixa = _faixa_dita(txt, ano)
    if faixa:
        return "BET {} AND {}".format(*faixa)
    # Só aproveita DD/MM/AAAA do texto se não houver 'ano' ou se o ano da data bater com 'ano'.
    if txt:
        m = re.search(r"\b(\d{1,2})/(\d{1,2})/(\d{4})\b", txt)
        if m:
            d, ms, a = int(m.group(1)), int(m.group(2)), int(m.group(3))
            if 1 <= ms <= 12 and (ano is None or a == ano):
                return f"{_qualificador_antes(txt, m.start())}{d} {NUM_MES_GED[ms]} {a}"
        m_my = re.search(r"\b(\d{1,2})/(\d{4})\b", txt)
        if m_my:
            ms, a = int(m_my.group(1)), int(m_my.group(2))
            if 1 <= ms <= 12 and (ano is None or a == ano):
                return f"{_qualificador_antes(txt, m_my.start())}{NUM_MES_GED[ms]} {a}"
        for m in DATA_POR_EXTENSO.finditer(txt):
            dia, mes, a = m.group(1), _mes(m.group(2)), int(m.group(3))
            if ano is None or a == ano:
                return f"{_qualificador_antes(txt, m.start())}{f'{int(dia)} ' if dia else ''}{NUM_MES_GED[mes]} {a}"
    m_ent = re.search(r"entre\s+(\d{4})\s+e\s+(\d{4})", txt, re.I)
    if m_ent:
        return f"BET {m_ent.group(1)} AND {m_ent.group(2)}"
    a = ano or monta.ano_de(txt)
    if a:
        m_a = re.search(rf"\b{a}\b", txt)
        pref = _qualificador_antes(txt, m_a.start()) if m_a else ""
        return f"{pref}{a}"
    return ""


def _anos_para_ged(texto_anos):
    """Extrai (data_nasc_ged, data_morte_ged, morreu_sem_data) do campo resumo 'anos'."""
    t = str(texto_anos or "").strip()
    if not t:
        return "", "", False
    # as contas abaixo leem "12/3/1890" e "3/1890": passa a data por extenso para número
    low = DATA_POR_EXTENSO.sub(lambda m: "/".join(filter(None, (m[1], str(_mes(m[2])), m[3]))), t.lower())
    # "nasceu em 1880 ou 1885" é o mesmo que "nasceu entre 1880 e 1885"
    low = re.sub(r"\b(nasceu|nascid[oa]|batizad[oa]|morreu|faleceu|falecid[oa])\s+(?:em\s+)?(\d{4})\s+ou\s+(\d{4})\b", r"\1 entre \2 e \3", low)
    if re.match(r"^(?:citad[oa]|casad[oa]|casou|vivia)\b", low):
        return "", "", False

    def qual(trecho):
        if re.search(r"(?:(?:por volta|cerca)\s+de|c\.)\s*$", trecho):
            return "ABT "
        if re.search(r"antes\s+de\s*$", trecho):
            return "BEF "
        if re.search(r"(?:depois\s+de|após)\s*$", trecho):
            return "AFT "
        return ""

    m_faixa = re.match(
        r"^\s*((?:(?:por volta|cerca|antes|depois)\s+de\s+|após\s+|c\.\s+)?)(\d{4})\s*(?:a|até|-|\u2013)\s*((?:(?:por volta|cerca|antes|depois)\s+de\s+|após\s+|c\.\s+)?)(\d{4})\b",
        low,
    )
    if m_faixa:
        return f"{qual(m_faixa.group(1))}{m_faixa.group(2)}", f"{qual(m_faixa.group(3))}{m_faixa.group(4)}", False

    m_bebe = re.match(r"^\s*((?:(?:por volta|cerca)\s+de\s+|c\.\s+)?)(\d{4})\b.*morreu\s+beb[êe]", low)
    if m_bebe:
        d = f"{qual(m_bebe.group(1))}{m_bebe.group(2)}"
        return d, d, False

    def formatar_parte(pref_raw, data_str):
        p = qual(pref_raw)
        if "/" in data_str:
            dg = para_data_ged(data_str)
            return f"{p}{dg}" if dg else ""
        return f"{p}{data_str}"

    def entre(verbos):
        m = re.search(rf"\b(?:{verbos})\s+entre\s+(\d{{4}})\s+e\s+(\d{{4}})\b", low)
        return f"BET {m.group(1)} AND {m.group(2)}" if m else ""

    n_ged, m_ged, sem_data = entre("nasceu|nascid[oa]|batizad[oa]"), entre("morreu|faleceu|já falecid[oa]"), False
    m_n = re.search(
        r"\b(?:nasceu|nascid[oa]|batizad[oa])\s+(?:em\s+)?((?:(?:por volta|cerca|antes|depois)\s+de\s+|após\s+|c\.\s+)?)((?:\d{1,2}/)?(?:\d{1,2}/)?\d{4})\b",
        low,
    )
    if m_n:
        n_ged = formatar_parte(m_n.group(1), m_n.group(2))
    m_m = re.search(
        r"\b(?:morreu|faleceu|já falecid[oa])\s+(?:em\s+)?((?:(?:por volta|cerca|antes|depois)\s+de\s+|após\s+|c\.\s+)?)((?:\d{1,2}/)?(?:\d{1,2}/)?\d{4})\b",
        low,
    )
    if m_m:
        m_ged = formatar_parte(m_m.group(1), m_m.group(2))
    elif not m_ged and re.search(r"\b(?:morreu|faleceu|já falecid[oa])\b", low):
        sem_data = True

    if not n_ged and not sem_data:  # "cerca de 1859", sozinho ou antes de ", morreu antes de 1921"
        m_so = re.fullmatch(r"((?:(?:por volta|cerca|antes|depois)\s+de\s+|após\s+|c\.\s+)?)(\d{4})\??(?:,\s*morreu\b.*)?", low)
        if m_so:
            n_ged = f"{qual(m_so.group(1))}{m_so.group(2)}"
    return n_ged, m_ged, sem_data


def parse_gedcom(texto):
    """Converte o texto GEDCOM em dicionários (pessoas, familias, fontes), resolvendo NOTE/SNOTE."""
    raizes = []
    pilha = []
    for raw in texto.splitlines():
        linha = raw.rstrip("\r\n").lstrip()
        if not linha:
            continue
        m = re.match(r"^(\d+)\s+(?:(@[^@]+@)\s+)?([A-Za-z0-9_]+)(?: (.*))?$", linha)
        if not m:
            continue
        nivel = int(m.group(1))
        xref, tag, valor = m.group(2), m.group(3).upper(), (m.group(4) or "")
        if tag in ("CONT", "CONC") and pilha:
            alvo = pilha[-1]
            alvo["val"] = (alvo["val"] + "\n" + valor) if tag == "CONT" else (alvo["val"] + valor)
            continue
        no = {"nivel": nivel, "xref": xref, "tag": tag, "val": valor, "filhos": []}
        while len(pilha) > nivel:
            pilha.pop()
        if pilha:
            pilha[-1]["filhos"].append(no)
        else:
            raizes.append(no)
        pilha.append(no)

    def primeiro(no, tag):
        return next((f for f in no["filhos"] if f["tag"] == tag), None)

    def todos(no, tag):
        return [f for f in no["filhos"] if f["tag"] == tag]

    notas_globais = {}
    for r in raizes:
        if r["tag"] in ("NOTE", "SNOTE") and r["xref"]:
            notas_globais[r["xref"]] = r["val"].strip()

    def resolver_nota(valor):
        v = (valor or "").strip()
        if v.startswith("@") and v.endswith("@") and v in notas_globais:
            return notas_globais[v]
        return v

    fontes = {}
    for r in raizes:
        if r["tag"] == "SOUR" and r["xref"]:
            tit = primeiro(r, "TITL")
            aut = primeiro(r, "AUTH")
            nota = primeiro(r, "NOTE") or primeiro(r, "SNOTE")
            fontes[r["xref"]] = {
                "id": r["xref"],
                "titulo": (tit["val"] if tit else "").strip() or f"Fonte {r['xref'].strip('@')}",
                "autor": (aut["val"] if aut else "").strip(),
                "nota": resolver_nota(nota["val"] if nota else ""),
            }

    pessoas = {}
    for r in raizes:
        if r["tag"] != "INDI" or not r["xref"]:
            continue
        nomes_raw = [_limpar_nome_ged(n["val"]) for n in todos(r, "NAME") if _limpar_nome_ged(n["val"])]
        nome = nomes_raw[0] if nomes_raw else r["xref"].strip("@")
        sexo_no = primeiro(r, "SEX")
        sexo = sexo_no["val"].strip().upper()[:1] if sexo_no else ""
        if sexo not in ("M", "F"):
            sexo = ""
        outros = []
        for n in [n for n in todos(r, "NAME") if _limpar_nome_ged(n["val"])][1:]:  # "2 TYPE married" diz que é o nome de casada
            tipo = TIPO_NOME.get((primeiro(n, "TYPE") or {}).get("val", "").strip().lower())
            outros.append(_limpar_nome_ged(n["val"]) + (f" (de {tipo}{'o' if sexo == 'M' else 'a'})" if tipo else ""))

        def ler_evento(tags):
            candidatos = []
            for t in tags:
                for ev in todos(r, t):
                    d_no = primeiro(ev, "DATE")
                    p_no = primeiro(ev, "PLAC")
                    ano, data_br, txt = parse_data_ged(d_no["val"] if d_no else "")
                    lugar = (p_no["val"] if p_no else "").strip()
                    candidatos.append({"tag": t, "ano": ano, "data": data_br, "texto": txt, "lugar": lugar, "val": ev["val"].strip().upper()})
            if not candidatos:
                return None
            # Prefere o primeiro evento com data; evita que um BIRT/DEAT vazio esconda CHR/BURI com data
            # e não mistura o lugar de um evento com o tipo do outro.
            com_data = next((c for c in candidatos if c["ano"] is not None), None)
            if com_data:
                return com_data
            com_info = next((c for c in candidatos if c["val"] == "Y" or (c["val"] != "N" and (c["texto"] or c["lugar"]))), None)
            return com_info or candidatos[0]

        nasc = ler_evento(("BIRT", "CHR", "BAPM"))
        morte = ler_evento(("DEAT", "BURI"))
        notas = []
        for n in todos(r, "NOTE") + todos(r, "SNOTE"):
            txt_n = resolver_nota(n["val"])
            if txt_n:
                notas.append(txt_n)
        sours = [s["val"].strip() for s in todos(r, "SOUR") if s["val"].strip()]
        for ev in r["filhos"]:
            for s in todos(ev, "SOUR"):
                if s["val"].strip() and s["val"].strip() not in sours:
                    sours.append(s["val"].strip())
        pessoas[r["xref"]] = {
            "id": r["xref"],
            "nome": nome,
            "outros_nomes": outros,
            "sexo": sexo,
            "nasc": nasc,
            "morte": morte,
            "notas": notas,
            "fontes": sours,
            "famc": [f["val"].strip() for f in todos(r, "FAMC") if f["val"].strip()],
            "fams": [f["val"].strip() for f in todos(r, "FAMS") if f["val"].strip()],
        }

    familias = {}
    for r in raizes:
        if r["tag"] != "FAM" or not r["xref"]:
            continue
        marr = primeiro(r, "MARR")
        cas = None
        if marr:
            d_no, p_no = primeiro(marr, "DATE"), primeiro(marr, "PLAC")
            ano, data_br, txt = parse_data_ged(d_no["val"] if d_no else "")
            cas = {"ano": ano, "data": data_br, "texto": txt, "lugar": (p_no["val"] if p_no else "").strip()}
        familias[r["xref"]] = {
            "id": r["xref"],
            "husb": (primeiro(r, "HUSB")["val"].strip() if primeiro(r, "HUSB") else ""),
            "wife": (primeiro(r, "WIFE")["val"].strip() if primeiro(r, "WIFE") else ""),
            "chil": [c["val"].strip() for c in todos(r, "CHIL") if c["val"].strip()],
            "casamento": cas,
        }
    return pessoas, familias, fontes


def _tem_obito_confirmado(morte):
    """Aceita DEAT/BURI apenas com Y, data ou lugar; recusa '1 DEAT N' ou tag vazia."""
    if not morte:
        return False
    if morte.get("val") == "N":
        return False
    return bool(morte.get("ano") or morte.get("texto") or morte.get("lugar") or morte.get("val") == "Y")


def _ano_com_limite_superior(ev):
    """Retorna o ano se ele puder limitar a idade para cima (descarta AFT/FROM, que não têm teto)."""
    if not ev or not ev.get("ano"):
        return None
    if str(ev.get("texto") or "").lower().startswith("depois de "):
        return None
    return ev["ano"]


def _pai_ou_mae_morreu_antes_de(ano, p, pessoas, familias):
    """O óbito do pai ou da mãe limita o nascimento do filho. Sem data, ou "depois de", não serve."""
    for fid in p["famc"]:
        fam = familias.get(fid) or {}
        for gid in (fam.get("husb"), fam.get("wife")):
            morte = pessoas[gid].get("morte") if gid in pessoas else None
            if _tem_obito_confirmado(morte) and (_ano_com_limite_superior(morte) or ano) < ano:
                return True
    return False


def _pessoa_viva(p, pessoas, familias, hoje):
    """Regra dos 110 anos: sem óbito confirmado e nascida há menos de 110 anos (ou sem data recente)."""
    if _tem_obito_confirmado(p.get("morte")):
        return False
    nasc_ano = _ano_com_limite_superior(p.get("nasc"))
    if nasc_ano is None and _pai_ou_mae_morreu_antes_de(hoje - nomes.VIVO, p, pessoas, familias):
        return False  # nasceu, no máximo, no ano seguinte ao da morte
    if nasc_ano is not None:
        return nasc_ano > hoje - nomes.VIVO
    # Sem nascimento com teto nem óbito: exige, há pelo menos 100 anos, o casamento dela ou o nascimento, o casamento
    # ou a morte de um descendente: filho, neto, bisneto (pessoa teria mais de 110 hoje)
    abertas, vistas = list(p["fams"]), set()
    while abertas:
        fid = abertas.pop()
        fam = familias.get(fid)
        if not fam or fid in vistas:  # família repetida: casamento entre parentes, ou laço por erro no arquivo
            continue
        vistas.add(fid)
        eventos = [fam.get("casamento")]
        for cid in fam["chil"]:
            filho = pessoas.get(cid)
            if filho:
                eventos += [filho.get("nasc"), filho["morte"] if _tem_obito_confirmado(filho.get("morte")) else None]
                abertas += filho["fams"]
        if any(ano is not None and ano <= hoje - 100 for ano in map(_ano_com_limite_superior, eventos)):
            return False
    return True


def _verbo_evento(ev, sexo):
    """Batismo não é nascimento e enterro não é morte: diz qual dos dois o arquivo traz."""
    verbo = {"CHR": "batizad", "BAPM": "batizad", "BURI": "foi sepultad"}.get(ev.get("tag"))
    return verbo and verbo + ("a" if sexo == "F" else "o")


def _ano_em_duvida(ev):
    """ "antes de 1921", "depois de 1915", "entre 1910 e 1920" ou "por volta de 1859", só com o ano. Data certa: ""."""
    texto, ano = str(ev.get("texto") or ""), ev.get("ano")
    if re.fullmatch(r"entre \d{4} e \d{4}", texto):
        return texto
    m = re.match(r"(antes de|depois de|por volta de) (.+)", texto)
    if not m or not ano:
        return ""
    if m[2] != str(ano):  # "antes de 12/11/1921" pode ser em 1921: só com o ano, o certo é "antes de 1922". "Depois de", ao contrário
        ano += {"antes de": 1, "depois de": -1}.get(m[1], 0)
    return f"{m[1]} {ano}"


def _anos_resumo(p):
    """O texto embaixo do nome. Data em dúvida continua em dúvida: "cerca de 1859, morreu antes de 1921"."""
    nasc, morte = p.get("nasc") or {}, p.get("morte") or {}
    n = nasc.get("ano")
    m = morte.get("ano") if _tem_obito_confirmado(morte) else None
    nasceu, morreu = _ano_em_duvida(nasc), _ano_em_duvida(morte)
    cerca = nasceu.startswith("por volta de ")
    batismo = nasc.get("tag") in ("CHR", "BAPM")
    if n and m and not morreu and not batismo and (cerca or not nasceu):
        return f"{'cerca de ' if cerca else ''}{n} a {m}"
    if cerca and not batismo:
        inicio = f"cerca de {n}"
    else:
        inicio = f"{_verbo_evento(nasc, p['sexo']) if batismo else 'nasceu'} {nasceu or f'em {n}'}"
    fim = f"morreu {morreu or f'em {m}'}"
    return ", ".join(texto for ano, texto in ((n, inicio), (m, fim)) if ano) or None


def _ficha_do_lugar(texto):
    """O lugar do arquivo como o lugares.json pede: "Juiz de Fora, Minas Gerais, Brasil" vira {nome, regiao, lat, lon, nota}.

    Só o estado ou só o país não diz a cidade: devolve None, e o lugar fica no texto. A posição sai da tabela de municípios do
    lugar.py, sem internet, e só quando o estado está escrito: há uma cidade chamada Cedro no Ceará e outra em Pernambuco."""
    partes = [p for p in map(str.strip, texto.split(",")) if p]
    do_brasil = bool(partes) and nomes.limpo(partes[-1]) in ("brasil", "brazil")
    if do_brasil:
        partes.pop()
    if partes and not do_brasil and partes[-1].lower() in PAISES:
        regiao, uf = partes.pop(), ""
        nome = ", ".join(partes)
    else:
        nome, uf = lugar.separa(", ".join(partes))
        regiao = lugar.UFS.get(uf) or ("Brasil" if do_brasil else "")
        if not uf and lugar.sigla_uf(nome) and nomes.limpo(nome) not in ("sao paulo", "rio de janeiro"):  # os dois também são cidade
            return None
    if not re.search(r"[^\W\d_]{2}", nome):
        return None
    achados = lugar.escolhe(lugar.acha(nome, uf))[0] if uf else []
    achado = achados[0] if len(achados) == 1 else {}
    municipio = lugar.tabela()[achado["codigo"]] if achado else {}
    ponto = achado if achado.get("como") == "vila" else municipio
    lat, lon = (float(ponto[k]) if ponto.get(k) else None for k in ("lat", "lon"))
    nota = f"Ponto aproximado: é o de {municipio['nome']}." if achado.get("falta") and lat is not None else None
    return {"nome": nome, "regiao": regiao, "lat": lat, "lon": lon, "nota": nota}


class _Lugares:
    """As fichas do lugares.json. As que a pessoa já tinha ficam como estão, e entra só o lugar que falta."""

    def __init__(self, antes):
        self.antes, self.novos, self.so_no_texto, self.vistos, self.slugs = antes, [], [], {}, {}
        for x in monta.lista(antes.get("lugares")):
            if isinstance(x, dict) and x.get("slug"):
                self.slugs.setdefault(self.chave(x), x["slug"])

    @staticmethod
    def chave(x):
        regiao = str(x.get("regiao") or "")
        return nomes.limpo(str(x.get("nome") or "")), lugar.sigla_uf(regiao) or nomes.limpo(regiao)

    def slug(self, texto):
        """O slug do lugar escrito no arquivo, com a ficha criada se ela ainda não existe. None se o texto não diz a cidade."""
        if texto and texto not in self.vistos:
            ficha = _ficha_do_lugar(texto)
            if ficha and self.chave(ficha) not in self.slugs:
                base = monta.apelido(f"{ficha['nome']} {ficha['regiao']}") or "lugar"
                slug, n = base, 2
                while slug in self.slugs.values():
                    slug, n = f"{base}-{n}", n + 1
                self.slugs[self.chave(ficha)] = slug
                self.novos.append({"slug": slug, **ficha})
            elif not ficha:
                self.so_no_texto.append(texto)
            self.vistos[texto] = self.slugs[self.chave(ficha)] if ficha else None
        return self.vistos.get(texto)


def _texto_evento(ev, sexo="", slug=lambda texto: None):
    if not ev:
        return None
    if ev.get("tag") in ("DEAT", "BURI") and not _tem_obito_confirmado(ev):
        return None
    partes = [x for x in (ev.get("texto"), f"em {ev['lugar']}" if ev.get("lugar") else "") if x]
    if not partes and ev.get("tag") in ("DEAT", "BURI"):
        return {"texto": "Já morreu", "ano": None, "lugar": None}
    if not partes:
        return None
    texto, verbo = ", ".join(partes), _verbo_evento(ev, sexo)
    if verbo:
        liga = "em " if ev.get("texto") and not re.match(r"(?:entre|antes|depois|por volta)\b", texto) else ""
        texto = f"{verbo} {liga}{texto}"
    return {"texto": texto, "ano": ev.get("ano"), "lugar": slug(ev.get("lugar"))}


def _cita_vivo(pessoas, vivos_ids):
    """Devolve uma função que diz se um texto cita alguém vivo do arquivo.

    Vale o nome inteiro, o primeiro nome com um sobrenome e o primeiro nome sozinho quando nenhum falecido
    tem o mesmo. Na dúvida diz que sim: a nota continua no GEDCOM original."""
    def partes(nome):
        return [w for w in re.split(r"[\W_]+", monta.dobra(nome).lower()) if w]

    mortos = {tuple(partes(n)) for i, p in pessoas.items() if i not in vivos_ids for n in (p["nome"], *monta.ditos_assim(p["outros_nomes"]))}
    primeiros_mortos = {m[0] for m in mortos if m}
    vivos, sobrenomes, tamanhos = {}, {}, {}
    for i in vivos_ids:
        for n in (pessoas[i]["nome"], *monta.ditos_assim(pessoas[i]["outros_nomes"])):
            t = tuple(partes(n))
            if t:
                vivos.setdefault(t[0], set()).add(t)
                sobrenomes.setdefault(t[0], set()).update(t[1:])
    # Quantas palavras têm os nomes que começam assim: olha um trecho por tamanho, e não um por xará
    for t in (*mortos, *(t for ts in vivos.values() for t in ts)):
        if len(t) > 1:
            tamanhos.setdefault(t[0], set()).add(len(t))

    def cita(texto):
        achados = [(w.group().lower(), w.group()[0].isupper()) for w in re.finditer(r"[^\W_]+", monta.dobra(str(texto or "")))]
        w = [a for a, _ in achados]
        for i, (palavra, maiuscula) in enumerate(achados):
            candidatos = vivos.get(palavra)
            if not candidatos:
                continue
            trechos = [tuple(w[i:i + n]) for n in tamanhos.get(palavra, ()) if i + n <= len(w)]
            do_morto = max((len(t) for t in trechos if t in mortos), default=0)
            if any(t in candidatos and len(t) > do_morto for t in trechos):
                return True
            if do_morto:
                continue
            perto = {x for x in w[i + 1:i + 5] if len(x) > 1 and x not in monta.LIGACAO}
            if perto & sobrenomes[palavra]:
                return True
            if maiuscula and palavra not in primeiros_mortos:
                return True
        return False
    return cita


def _escolher_raiz(pessoas, familias):
    """Escolhe a pessoa mais jovem sem filhos cadastrados; no empate, a que vem primeiro no arquivo."""
    folhas = [p for p in pessoas.values() if not any(familias.get(f, {}).get("chil") for f in p["fams"])]
    candidatos = folhas or list(pessoas.values())
    if not candidatos:
        return None
    return max(candidatos, key=lambda p: p["nasc"]["ano"] if p.get("nasc") and p["nasc"]["ano"] else -9999)["id"]


def importar(caminho_ged, para_nomes=None, para_arvore=None, raiz_id=None, substituir=False, hoje=None):
    hoje = hoje or datetime.date.today().year
    texto = decodificar_gedcom(Path(caminho_ged).read_bytes())
    pessoas, familias, fontes = parse_gedcom(texto)
    if not pessoas:
        raise ValueError("Nenhuma pessoa (INDI) encontrada no arquivo GEDCOM.")

    vivos_ids = {pid for pid, p in pessoas.items() if _pessoa_viva(p, pessoas, familias, hoje)}
    resumo = {
        "total_gedcom": len(pessoas),
        "vivos": len(vivos_ids),
        "nomes_novos": 0,
        "arvore_pessoas": 0,
        "implexos": 0,
        "lugares_encontrados": set(),
        "lugares_novos": [],
        "lugares_no_texto": [],
        "backup": None,
        "textos_retirados": 0,
    }

    # A nota de um falecido pode falar de quem está vivo, até com data e endereço. Ela sai inteira aqui,
    # porque depois só os antepassados diretos ficam na árvore e ninguém mais saberia que aquele nome é de um vivo.
    cita = _cita_vivo(pessoas, vivos_ids)
    aviso_nota = "Texto não importado: cita uma pessoa viva. Está no arquivo GEDCOM original."
    for pid, p in pessoas.items():
        if pid not in vivos_ids:
            limpas = [n for n in p["notas"] if not cita(n)]
            resumo["textos_retirados"] += len(p["notas"]) - len(limpas)
            p["notas"] = limpas
    for f in fontes.values():
        if cita(f["titulo"]):
            f["titulo"], f["nota"] = f"Fonte {f['id'].strip('@')}", aviso_nota
            resumo["textos_retirados"] += 1
        elif cita(f["nota"]):
            f["nota"] = aviso_nota
            resumo["textos_retirados"] += 1

    for p in pessoas.values():
        if p["id"] in vivos_ids:
            continue
        for ev in (p.get("nasc"), p.get("morte")):
            if ev and ev.get("lugar"):
                resumo["lugares_encontrados"].add(ev["lugar"])

    # Valida destino e raiz da árvore antes de gravar qualquer arquivo (inclusive nomes.csv)
    raiz = None
    if para_arvore:
        pasta_check = Path(para_arvore)
        pessoas_check = pasta_check / "pessoas.json"
        if pessoas_check.exists() and not substituir:
            raise ValueError(
                f"Já existe {pessoas_check}. Para evitar apagar a árvore atual, passe --substituir "
                "(uma cópia datada dos arquivos antigos será guardada antes)."
            )
        nao_leu = []
        lugares = _Lugares(monta.le(pasta_check, "lugares.json", "lugares", nao_leu))
        if nao_leu:
            raise ValueError(f"{nao_leu[0]}. Conserte esse arquivo, ou tire da pasta, e rode de novo.")
        raiz = raiz_id or _escolher_raiz(pessoas, familias)
        if raiz not in pessoas:
            raise ValueError(f"Raiz {raiz} não encontrada no GEDCOM.")

    if para_nomes:
        caminho_csv = Path(para_nomes)
        with tabela_csv.trava(caminho_csv):
            lista = nomes.ler(caminho_csv) if caminho_csv.exists() else []
            entrou = mudou = 0
            por_nome, usadas = {}, set()
            for x in lista:
                por_nome.setdefault(nomes.limpo(x["nome"]), []).append(x)
            for pid, p in pessoas.items():
                if pid in vivos_ids:
                    continue
                pais_nomes = []
                for fid in p["famc"]:
                    fam = familias.get(fid)
                    if fam:
                        for gid in (fam["husb"], fam["wife"]):
                            if gid and gid in pessoas and gid not in vivos_ids:
                                pais_nomes.append(pessoas[gid]["nome"])
                conj_nomes = []
                for fid in p["fams"]:
                    fam = familias.get(fid)
                    if fam:
                        outro = fam["wife"] if fam["husb"] == pid else fam["husb"]
                        if outro and outro in pessoas and outro not in vivos_ids:
                            conj_nomes.append(pessoas[outro]["nome"])
                lugs = sorted({ev["lugar"] for ev in (p.get("nasc"), p.get("morte")) if ev and ev.get("lugar")})
                morte_ano = p["morte"]["ano"] if _tem_obito_confirmado(p.get("morte")) and p["morte"].get("ano") else ""
                nova = nomes.linha(
                    p["nome"],
                    outras_formas="|".join(p["outros_nomes"]),
                    sexo=p["sexo"],
                    nasceu=p["nasc"]["ano"] if p.get("nasc") and p["nasc"]["ano"] else "",
                    morreu=morte_ano,
                    lugares="|".join(lugs),
                    pais="|".join(dict.fromkeys(pais_nomes)),
                    conjuge="|".join(dict.fromkeys(conj_nomes)),
                    onde=f"GEDCOM {pid}",
                )
                # Dois códigos do arquivo são duas pessoas, mesmo com o nome igual: uma linha só serve para um código.
                xaras = por_nome.setdefault(nomes.limpo(nova["nome"]), [])
                livres = [x for x in xaras if id(x) not in usadas and nomes.mesma(x, nova)]
                igual = next((x for x in livres if x["onde"] == nova["onde"]), None)
                igual = igual or next((x for x in livres if not x["onde"].startswith("GEDCOM ")), None)
                igual = igual or next(iter(livres), None)
                if igual is None:
                    igual = nova
                    lista.append(nova)
                    xaras.append(nova)
                    entrou += 1
                else:
                    mudou += nomes.completar(igual, nova)
                usadas.add(id(igual))
            nomes.gravar(lista, caminho_csv)
            resumo["nomes_novos"] = entrou
            resumo["nomes_completados"] = mudou

    if para_arvore:
        pasta = Path(para_arvore)
        pessoas_arq = pasta / "pessoas.json"
        docs_arq = pasta / "documentos.json"
        pasta.mkdir(parents=True, exist_ok=True)
        arqs_arvore = [pasta / n for n in ("pessoas.json", "documentos.json", "familia.json", "historias.json", "lugares.json")]
        existentes = [a for a in arqs_arvore if a.exists()]
        if existentes:
            carimbo = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
            bkp = pasta / f"backup-{carimbo}"
            seq = 2
            while bkp.exists():
                bkp = pasta / f"backup-{carimbo}-{seq}"
                seq += 1
            bkp.mkdir()
            for arq in existentes:
                shutil.copy2(arq, bkp / arq.name)
            resumo["backup"] = str(bkp)
        pos_por_id = {}
        fichas = []
        docs_usados = {}
        fila = deque([(1, raiz)])
        while fila:
            pos, pid = fila.popleft()
            p = pessoas[pid]
            if pid in pos_por_id:
                fichas.append({
                    "pos": pos,
                    "nome": p["nome"],
                    "sexo": p["sexo"] or ("F" if pos % 2 else "M"),
                    "vivo": pid in vivos_ids,
                    "nivel": "familia",
                    "mesmo_que": pos_por_id[pid],
                })
                resumo["implexos"] += 1
                continue
            pos_por_id[pid] = pos
            vivo = pid in vivos_ids
            if vivo:
                fichas.append({"pos": pos, "nome": p["nome"], "sexo": p["sexo"] or None, "vivo": True})
            else:
                fatos = []
                if p.get("nasc") and p["nasc"]["ano"] and not re.match(r"^(?:entre|antes|depois)\b", str(p["nasc"].get("texto") or ""), re.I):
                    verbo = ("É batizada" if p["sexo"] == "F" else "É batizado") if p["nasc"]["tag"] in ("CHR", "BAPM") else "Nasce"
                    onde = f" em {p['nasc']['lugar']}" if p["nasc"]["lugar"] else ""
                    fatos.append({"ano": p["nasc"]["ano"], "data": p["nasc"]["data"], "texto": f"{verbo}{onde}.", "lugar": lugares.slug(p["nasc"]["lugar"]), "docs": []})
                for fid in p["fams"]:
                    fam = familias.get(fid)
                    if fam and fam["casamento"] and fam["casamento"]["ano"]:
                        outro_id = fam["wife"] if fam["husb"] == pid else fam["husb"]
                        outro = pessoas.get(outro_id)
                        if outro and outro_id not in vivos_ids:
                            cas = fam["casamento"]
                            onde = f" em {cas['lugar']}" if cas["lugar"] else ""
                            # "antes de 1880" vai na frase e na data: o ano sozinho pareceria certo
                            duvida = cas["texto"] if re.match(r"(?:entre|antes de|depois de|por volta de) ", cas["texto"]) else ""
                            quando = f" {duvida}{',' if onde else ''}" if duvida else ""
                            fatos.append({"ano": cas["ano"], "data": cas["data"] or duvida or None, "texto": f"Casa com {outro['nome']}{quando}{onde}.", "lugar": lugares.slug(cas["lugar"]), "docs": []})
                if (
                    _tem_obito_confirmado(p.get("morte"))
                    and p["morte"].get("ano")
                    and not re.match(r"^(?:entre|antes|depois)\b", str(p["morte"].get("texto") or ""), re.I)
                ):
                    onde = f" em {p['morte']['lugar']}" if p["morte"]["lugar"] else ""
                    verbo = ("É sepultada" if p["sexo"] == "F" else "É sepultado") if p["morte"]["tag"] == "BURI" else "Morre"
                    fatos.append({"ano": p["morte"]["ano"], "data": p["morte"]["data"], "texto": f"{verbo}{onde}.", "lugar": lugares.slug(p["morte"]["lugar"]), "docs": []})
                irmaos = []
                if p["famc"]:
                    fam_pais = familias.get(p["famc"][0])
                    if fam_pais:
                        for cid in fam_pais["chil"]:
                            if cid != pid and cid in pessoas:
                                irm = pessoas[cid]
                                iv = cid in vivos_ids
                                item_irm = {"nome": irm["nome"], "sexo": irm["sexo"] or None, "vivo": iv}
                                if not iv:
                                    item_irm["anos"] = _anos_resumo(irm)
                                    item_irm["nivel"] = "familia"
                                irmaos.append(item_irm)
                doc_slugs = []
                for sid in p["fontes"]:
                    if sid in fontes:
                        slug = re.sub(r"[^a-z0-9]+", "-", f"fonte-{sid.strip('@').lower()}").strip("-")
                        doc_slugs.append(slug)
                        d = docs_usados.setdefault(slug, {
                            "slug": slug,
                            "titulo": fontes[sid]["titulo"],
                            "data": None,
                            "ano": None,
                            "tipo": "papel",
                            "lugar": None,
                            "foto": None,
                            "link": None,
                            "transcricao": None,
                            "explicacao": fontes[sid]["nota"] or "Importado de GEDCOM. Confira o documento original.",
                            "papeis": [],
                            "lido": "resumo",
                        })
                        if not any(x.get("pos") == pos for x in d["papeis"]):
                            d["papeis"].append({"pos": pos, "papel": "citado na fonte"})
                ficha = {
                    "pos": pos,
                    "nome": p["nome"],
                    "sexo": p["sexo"] or ("F" if pos % 2 else "M"),
                    "vivo": False,
                    "outros_nomes": p["outros_nomes"],
                    "nasc": _texto_evento(p.get("nasc"), p["sexo"], lugares.slug),
                    "morte": _texto_evento(p.get("morte"), p["sexo"], lugares.slug),
                    "anos": _anos_resumo(p),
                    "nivel": "familia",
                    "passo": {
                        "filho_pos": pos >> 1 if pos > 1 else None,
                        "por_que": "Importado de GEDCOM. Falta conferir o registro original.",
                        "contra": None,
                        "falta": "Abrir a imagem do documento que prova este passo.",
                        "docs": doc_slugs,
                    } if pos > 1 else {},
                    "historia": p["notas"],
                    "fatos": fatos,
                    "irmaos": irmaos,
                    "pares": [],
                    "irmaos_e_filhos": [],
                    "duvidas": [],
                    "alerta": None,
                }
                fichas.append(ficha)
            if p["famc"]:
                fam_pais = familias.get(p["famc"][0])
                if fam_pais:
                    if fam_pais["husb"] and fam_pais["husb"] in pessoas:
                        fila.append((2 * pos, fam_pais["husb"]))
                    if fam_pais["wife"] and fam_pais["wife"] in pessoas:
                        fila.append((2 * pos + 1, fam_pais["wife"]))

        fichas.sort(key=lambda x: x["pos"])
        pessoas_arq.write_text(json.dumps({"pessoas": fichas, "descartados": []}, ensure_ascii=False, indent=2) + "\n", "utf-8")
        if lugares.novos:
            todos = [*monta.lista(lugares.antes.get("lugares")), *lugares.novos]
            (pasta / "lugares.json").write_text(json.dumps({**lugares.antes, "lugares": todos}, ensure_ascii=False, indent=2) + "\n", "utf-8")
        resumo["lugares_novos"], resumo["lugares_no_texto"] = lugares.novos, sorted(lugares.so_no_texto)
        # Trata os arquivos da árvore juntos: limpa documentos antigos e remove familia.json/historias.json
        # antigos (já salvos no backup) para não aplicar título, 'fora' ou histórias às posições da nova árvore.
        if docs_usados or docs_arq.exists():
            docs_arq.write_text(json.dumps({"documentos": list(docs_usados.values())}, ensure_ascii=False, indent=2) + "\n", "utf-8")
        for antigo in (pasta / "familia.json", pasta / "historias.json"):
            if antigo.exists():
                antigo.unlink()
        resumo["arvore_pessoas"] = len(fichas)
        resumo["raiz"] = f"{pessoas[raiz]['nome']} ({raiz})"

    resumo["lugares_encontrados"] = sorted(resumo["lugares_encontrados"])
    return resumo


def ver(caminho_ged, nome="", maximo=20, hoje=None):
    """O que há no arquivo, em linhas de texto. Não grava nada. De quem pode estar vivo sai só o nome."""
    import buscas  # noqa: PLC0415  só aqui: compara o nome pelo som, e Jathobá acha Jatobá

    hoje = hoje or datetime.date.today().year
    pessoas, familias, fontes = parse_gedcom(decodificar_gedcom(Path(caminho_ged).read_bytes()))
    if not pessoas:
        raise ValueError("Nenhuma pessoa (INDI) encontrada no arquivo GEDCOM.")
    vivos = {i for i, p in pessoas.items() if _pessoa_viva(p, pessoas, familias, hoje)}

    def quem(i):
        p = pessoas[i]
        if i in vivos:
            return f"{i}  {p['nome']} (pode estar viva: sem óbito no arquivo)"
        pais = [pessoas[g]["nome"] for f in p["famc"][:1] for g in (familias.get(f, {}).get("husb"), familias.get(f, {}).get("wife")) if g in pessoas and g not in vivos]
        resumo = _anos_resumo(p)
        return f"{i}  {p['nome']}" + (f", {resumo}" if resumo else "") + (f". Pais: {' e '.join(pais)}" if pais else "")

    def lista(ids):
        return [f"  {quem(i)}" for i in ids[:maximo]] + ([f"  e mais {len(ids) - maximo}. Para ver: --max {len(ids)}, ou --nome"] if len(ids) > maximo else [])

    if nome:
        pedido = buscas.pedacos(nome)
        achados = [i for i, p in pessoas.items() if any(all(any(buscas.bate(a, b) for b in buscas.pedacos(n)) for a in pedido) for n in [p["nome"], *p["outros_nomes"]])]
        return [f"{len(achados)} com esse nome:", *lista(achados)] if achados else [f"Ninguém com o nome \"{nome}\" no arquivo. Tente só o sobrenome."]
    anos = [ev["ano"] for i, p in pessoas.items() if i not in vivos for ev in (p.get("nasc"), p.get("morte")) if ev and ev.get("ano")]
    linhas = [f"Pessoas: {len(pessoas)}. Podem estar vivas: {len(vivos)}. Famílias: {len(familias)}. Fontes: {len(fontes)}."]
    if anos:
        linhas.append(f"Datas de quem já morreu: de {min(anos)} a {max(anos)}.")
    sem = sum(not (p.get("nasc") or {}).get("ano") for i, p in pessoas.items() if i not in vivos)
    if sem:
        linhas.append(f"Mortos sem ano de nascimento: {sem}.")
    raiz = _escolher_raiz(pessoas, familias)
    folhas = [i for i, p in pessoas.items() if i != raiz and not any(familias.get(f, {}).get("chil") for f in p["fams"])]
    folhas.sort(key=lambda i: -((pessoas[i].get("nasc") or {}).get("ano") or 0))
    linhas += ["", "A árvore começa em uma pessoa e sobe pelos pais. Se você não disser qual, começa em:", f"  {quem(raiz)}"]
    if folhas:
        linhas += ["", f"Outras pessoas sem filhos no arquivo, que também podem ser o começo: {len(folhas)}", *lista(folhas)]
    return [*linhas, "", f'Para importar: python3 ferramentas/gedcom.py importar "{caminho_ged}" --para-arvore minha-familia/arvore/dados --raiz "{raiz}"']


def _ged_linhas(nivel, tag, texto):
    """Formata um campo longo com CONT e CONC sem quebrar em espaço na borda."""
    partes = str(texto or "").replace("\r\n", "\n").split("\n")
    linhas = []
    for idx, pedaco in enumerate(partes):
        t = tag if idx == 0 else "CONT"
        n = nivel if idx == 0 else nivel + 1
        if len(pedaco) <= 200:
            linhas.append(f"{n} {t} {pedaco}".rstrip() if not pedaco.endswith(" ") else f"{n} {t} {pedaco}")
            continue
        pos = 0
        primeiro_bloco = True
        while pos < len(pedaco):
            fim = min(len(pedaco), pos + 200)
            # Evita cortar bem antes ou depois de espaço, mantendo espaços intactos no CONC
            if fim < len(pedaco) and (pedaco[fim - 1] == " " or pedaco[fim] == " "):
                ajuste = fim - 1
                while ajuste > pos + 50 and (pedaco[ajuste - 1] == " " or pedaco[ajuste] == " "):
                    ajuste -= 1
                if ajuste > pos + 50:
                    fim = ajuste
            fatia = pedaco[pos:fim]
            if primeiro_bloco:
                linhas.append(f"{n} {t} {fatia}")
                primeiro_bloco = False
            else:
                linhas.append(f"{nivel + 1} CONC {fatia}")
            pos = fim
    return linhas


def _nome_ged(nome):
    """Marca o sobrenome com barras (/Sobrenome/), sem confundir sufixos como Filho ou Neto."""
    partes = str(nome or "").strip().split()
    if len(partes) <= 1:
        return nome
    sufixos = []
    while len(partes) > 2 and partes[-1].lower() in SUFIXOS_NOME:
        sufixos.insert(0, partes.pop())
    inicio_sob = len(partes) - 1
    if inicio_sob > 1 and partes[inicio_sob - 1].lower() in ("da", "de", "do", "das", "dos"):
        inicio_sob -= 1
    base = f"{' '.join(partes[:inicio_sob])} /{' '.join(partes[inicio_sob:])}/"
    return f"{base} {' '.join(sufixos)}" if sufixos else base


def _fato_combina_conjuge(texto_fato, nome_outro, outros_nomes=()):
    """Confere se um fato 'Casa com ...' cita primeiro nome e sobrenome do cônjuge."""
    if not nome_outro:
        return True
    ft = nomes.limpo(texto_fato)
    for cand in (nome_outro, *(outros_nomes or ())):
        alvo = nomes.palavras(cand)
        if not alvo:
            continue
        tem_primeiro = bool(re.search(r"\b" + re.escape(alvo[0]) + r"\b", ft))
        if not tem_primeiro:
            continue
        if len(alvo) == 1 or re.search(r"\b" + re.escape(alvo[-1]) + r"\b", ft):
            return True
    return False


def exportar(pasta_dados, saida_ged, sem_vivos=False, hoje=None):
    """Exporta arvore/dados/*.json para GEDCOM 5.5.1 UTF-8."""
    hoje = hoje or datetime.date.today().year
    pasta = Path(pasta_dados)
    # Reusa exatamente a sanitização de vivos e 'fora' de monta.py
    pagina, avisos, _ = monta.monta(pasta, pasta.parent / "fotos", sem_vivos=sem_vivos, hoje=hoje)
    m = re.search(r'<script type="application/json" id="dados">(.*?)</script>', pagina, re.S)
    pacote = json.loads(m.group(1))
    pessoas = {p["pos"]: p for p in pacote["pessoas"]}
    # A página pula o lugar sem latitude e longitude. Aqui o nome basta
    fichas_lugar = monta.fichas(monta.le(pasta, "lugares.json", "lugares", []), "lugares", "lugares.json", [])
    lugares = {l["slug"]: l for l in reversed(fichas_lugar) if l.get("slug") and l.get("nome")}
    docs = {d["slug"]: d for d in pacote["documentos"]}

    def nome_lugar(slug):
        l = lugares.get(slug)
        if not l:
            return ""
        return f"{l['nome']}, {l['regiao']}" if l.get("regiao") else l["nome"]

    # Ignora ancestrais órfãos pendurados acima de um ponteiro mesmo_que
    ponteiros = {p["pos"] for p in pessoas.values() if p.get("mesmo_que")}

    def acima_de_ponteiro(pos):
        anc = pos >> 1
        while anc >= 1:
            if anc in ponteiros:
                return True
            anc >>= 1
        return False

    ativas = {pos: dict(p) for pos, p in pessoas.items() if not acima_de_ponteiro(pos)}
    # Se um ponteiro ativo apontava para uma canônica que saiu por estar acima de outro ponteiro,
    # limpa o mesmo_que desse ponteiro para que ele ganhe seu próprio registro INDI.
    for p in ativas.values():
        if p.get("mesmo_que") and p["mesmo_que"] not in ativas:
            p.pop("mesmo_que", None)

    # Resolve implexo: posições com mesmo_que apontam para o INDI canônico
    indi_por_pos = {}
    for pos in sorted(ativas):
        p = ativas[pos]
        alvo = p.get("mesmo_que")
        indi_por_pos[pos] = f"@I{alvo}@" if alvo and alvo in ativas else f"@I{pos}@"

    fams = {}
    fams_por_indi_s = {}
    famc_por_indi = {}
    extras_indi = []
    extra_seq = 1

    def obtem_fam(hid, wid):
        chave = (hid or "", wid or "")
        if chave not in fams:
            fid = f"@F{len(fams) + 1}@"
            fams[chave] = {"id": fid, "husb": hid or "", "wife": wid or "", "chil": [], "marr": None}
            if hid:
                fams_por_indi_s.setdefault(hid, []).append(fid)
            if wid:
                fams_por_indi_s.setdefault(wid, []).append(fid)
        return fams[chave]

    def achar_casamento(pai_pos, mae_pos):
        pai = ativas.get(pai_pos)
        mae = ativas.get(mae_pos)
        if pai and pai.get("mesmo_que") in ativas:
            pai = ativas[pai["mesmo_que"]]
        if mae and mae.get("mesmo_que") in ativas:
            mae = ativas[mae["mesmo_que"]]
        if (pai and pai.get("vivo")) or (mae and mae.get("vivo")):
            return None
        candidatos = []
        for gen, outro in ((pai, mae), (mae, pai)):
            if not gen or gen.get("vivo"):
                continue
            outro_nome = outro["nome"] if outro and not outro.get("vivo") else ""
            outro_outros = outro.get("outros_nomes") if outro and not outro.get("vivo") else ()
            do_gen = []
            for f in gen.get("fatos") or []:
                ft = f.get("texto") or ""
                if not re.match(r"Casa\b", ft, re.I):
                    continue
                if outro_nome and not _fato_combina_conjuge(ft, outro_nome, outro_outros):
                    continue
                if not outro_nome and (gen.get("pares") or []):
                    continue
                do_gen.append((para_data_ged(f.get("data"), f.get("ano"), ft), nome_lugar(f.get("lugar"))))
            if len(do_gen) > 1:
                return None
            candidatos.extend(do_gen)
        if not candidatos:
            return None
        # Se pai e mãe anotam o mesmo casamento (datas iguais ou mesmo ano), escolhe o registro mais detalhado;
        # se apontam para datas/anos diferentes, é ambíguo e não grava data.
        anos = {m.group(0) for dg, _ in candidatos for m in [re.search(r"\d{4}", dg or "")] if m}
        datas = {dg for dg, _ in candidatos if dg}
        if len(anos) > 1 or (len(datas) > 1 and not any(len(d) == 4 for d in datas)):
            return None
        return max(candidatos, key=lambda item: (len(item[0] or ""), len(item[1] or "")))

    for pos in sorted(ativas):
        p = ativas[pos]
        if p.get("mesmo_que"):
            continue
        pai_pos, mae_pos = 2 * pos, 2 * pos + 1
        hid = indi_por_pos.get(pai_pos, "")
        wid = indi_por_pos.get(mae_pos, "")
        if hid or wid:
            fam = obtem_fam(hid, wid)
            cid = indi_por_pos[pos]
            if cid not in fam["chil"]:
                fam["chil"].append(cid)
            famc_por_indi.setdefault(cid, fam["id"])
            if not fam["marr"]:
                fam["marr"] = achar_casamento(pai_pos, mae_pos)
            for irm in p.get("irmaos") or []:
                if irm.get("lado") or irm.get("par"):
                    continue
                xid = f"@IX{extra_seq}@"
                extra_seq += 1
                if monta.outro_parente(irm):  # primo, tio, cunhado: não é filho do casal. Sai solto, com o parentesco em nota
                    extras_indi.append((xid, irm, _ged_linhas(1, "NOTE", f"Parentesco com {p['nome']}: {irm['rel']}")))
                    continue
                extras_indi.append((xid, irm, [f"1 FAMC {fam['id']}"]))
                fam["chil"].append(xid)

    for pos in sorted(ativas):
        p = ativas[pos]
        if not p.get("mesmo_que"):
            continue
        filho_pos = pos >> 1
        if filho_pos not in ativas:
            continue
        pai_pos, mae_pos = 2 * filho_pos, 2 * filho_pos + 1
        hid = indi_por_pos.get(pai_pos, "")
        wid = indi_por_pos.get(mae_pos, "")
        if hid or wid:
            fam = obtem_fam(hid, wid)
            cid = indi_por_pos[filho_pos]
            if cid not in fam["chil"]:
                fam["chil"].append(cid)
            famc_por_indi.setdefault(cid, fam["id"])
            if not fam["marr"]:
                fam["marr"] = achar_casamento(pai_pos, mae_pos)

    hoje_str = datetime.date.today().strftime("%d %b %Y").upper()
    out = [
        "0 HEAD",
        "1 SOUR GenealogiaBrasil",
        "2 NAME Genealogia Brasil (ferramentas/gedcom.py)",
        f"1 DATE {hoje_str}",
        "1 GEDC",
        "2 VERS 5.5.1",
        "2 FORM LINEAGE-LINKED",
        "1 CHAR UTF-8",
        "1 LANG Portuguese",
    ]

    sour_id_por_slug = {slug: f"@S{i}@" for i, slug in enumerate(sorted(docs), 1)}

    for pos in sorted(ativas):
        p = ativas[pos]
        if p.get("mesmo_que"):
            continue
        iid = indi_por_pos[pos]
        out.append(f"0 {iid} INDI")
        out.append(f"1 NAME {_nome_ged(p['nome'])}")
        for outro in p.get("outros_nomes") or []:
            tipo = monta.DE_REGISTRO.search(str(outro))
            out.append(f"1 NAME {_nome_ged(monta.DE_REGISTRO.sub('', str(outro)))}")
            if tipo:
                out.append(f"2 TYPE {'married' if tipo[1].lower().startswith('casad') else 'maiden'}")
        if p.get("sexo") in ("M", "F"):
            out.append(f"1 SEX {p['sexo']}")
        if not p.get("vivo"):
            n_res, m_res, morreu_sem_data = _anos_para_ged(p.get("anos"))
            nasc = p.get("nasc") or {}
            if nasc.get("ano") or nasc.get("texto") or nasc.get("lugar"):
                tag = "CHR" if re.match(r"batizad", str(nasc.get("texto") or ""), re.I) else "BIRT"
                out.append(f"1 {tag}")
                dg = para_data_ged(None, nasc.get("ano"), nasc.get("texto"))
                if dg:
                    out.append(f"2 DATE {dg}")
                lg = nome_lugar(nasc.get("lugar"))
                if lg:
                    out.append(f"2 PLAC {lg}")
            elif n_res:
                tag_res = "CHR" if re.match(r"^\s*batizad[oa]\b", str(p.get("anos") or ""), re.I) else "BIRT"
                out.append(f"1 {tag_res}")
                out.append(f"2 DATE {n_res}")

            morte = p.get("morte") or {}
            if morte.get("ano") or morte.get("texto") or morte.get("lugar"):
                dg = para_data_ged(None, morte.get("ano"), morte.get("texto"))
                lg = nome_lugar(morte.get("lugar"))
                if re.match(r"(?:foi )?(?:sepultad|enterrad)", str(morte.get("texto") or ""), re.I):
                    out += ["1 DEAT Y", "1 BURI"]
                else:
                    out.append("1 DEAT" + (" Y" if not (dg or lg) else ""))
                if dg:
                    out.append(f"2 DATE {dg}")
                if lg:
                    out.append(f"2 PLAC {lg}")
            elif m_res or morreu_sem_data:
                out.append("1 DEAT" + (" Y" if not m_res else ""))
                if m_res:
                    out.append(f"2 DATE {m_res}")

            notas_linhas = []
            if pos > 1:
                rot = NIVEL_ROTULO.get(p.get("nivel"), p.get("nivel") or "")
                notas_linhas.append(f"Nível de prova do passo: {rot}.")
                passo = p.get("passo") or {}
                if passo.get("por_que"):
                    notas_linhas.append(f"Por quê: {passo['por_que']}")
                if passo.get("contra"):
                    notas_linhas.append(f"Pesa contra: {passo['contra']}")
                if passo.get("falta"):
                    notas_linhas.append(f"Falta: {passo['falta']}")
            for h in p.get("historia") or []:
                notas_linhas.append(h)
            if notas_linhas:
                out.extend(_ged_linhas(1, "NOTE", "\n".join(notas_linhas)))
            slugs_p = set((p.get("passo") or {}).get("docs") or [])
            for f in p.get("fatos") or []:
                slugs_p.update(f.get("docs") or [])
            for d in docs.values():
                if any(x.get("pos") == pos for x in d.get("papeis") or []):
                    slugs_p.add(d["slug"])
            for slug in sorted(slugs_p):
                if slug in sour_id_por_slug:
                    out.append(f"1 SOUR {sour_id_por_slug[slug]}")
        if iid in famc_por_indi:
            out.append(f"1 FAMC {famc_por_indi[iid]}")
        for fid in fams_por_indi_s.get(iid, ()):
            out.append(f"1 FAMS {fid}")

    for xid, irm, liga in extras_indi:
        out.append(f"0 {xid} INDI")
        out.append(f"1 NAME {_nome_ged(irm['nome'])}")
        if irm.get("sexo") in ("M", "F"):
            out.append(f"1 SEX {irm['sexo']}")
        if not irm.get("vivo") and irm.get("anos"):
            n_ged, m_ged, sem_data = _anos_para_ged(irm["anos"])
            if n_ged:
                tag_irm = "CHR" if re.match(r"^\s*batizad[oa]\b", str(irm.get("anos") or ""), re.I) else "BIRT"
                out.append(f"1 {tag_irm}")
                out.append(f"2 DATE {n_ged}")
            if m_ged or sem_data:
                out.append("1 DEAT" + (" Y" if not m_ged else ""))
                if m_ged:
                    out.append(f"2 DATE {m_ged}")
        out += liga

    for fam in fams.values():
        out.append(f"0 {fam['id']} FAM")
        if fam["husb"]:
            out.append(f"1 HUSB {fam['husb']}")
        if fam["wife"]:
            out.append(f"1 WIFE {fam['wife']}")
        for cid in fam["chil"]:
            out.append(f"1 CHIL {cid}")
        if fam["marr"]:
            dg, lg = fam["marr"]
            out.append("1 MARR")
            if dg:
                out.append(f"2 DATE {dg}")
            if lg:
                out.append(f"2 PLAC {lg}")

    for slug, sid in sour_id_por_slug.items():
        d = docs[slug]
        out.append(f"0 {sid} SOUR")
        out.extend(_ged_linhas(1, "TITL", d["titulo"]))
        detalhes = [x for x in (d.get("data"), nome_lugar(d.get("lugar")), d.get("explicacao"), d.get("link")) if x]
        if detalhes:
            out.extend(_ged_linhas(1, "NOTE", " | ".join(detalhes)))

    out.append("0 TRLR")
    Path(saida_ged).write_text("\n".join(out) + "\n", "utf-8")
    return {
        "pessoas": sum(1 for p in ativas.values() if not p.get("mesmo_que")) + len(extras_indi),
        "familias": len(fams),
        "fontes": len(sour_id_por_slug),
        "avisos": avisos,
    }



# ---------- verificar: restos de gente viva num GEDCOM que vai ser mostrado ----------

# Linhas de texto livre, onde o nome de alguém vivo pode ter sobrado.
TAGS_DE_TEXTO = {"NOTE", "SNOTE", "TEXT", "PAGE", "TITL", "SOUR", "AUTH", "PUBL", "ABBR", "WWW", "EMAIL",
                 "PHON", "ADDR", "ADR1", "ADR2", "CITY", "FILE", "OCCU", "RESI", "DSCR", "CAUS", "AGNC", "NICK"}
# O que pode ficar de quem está vivo, quando o registro dele continua no arquivo com "Pessoa viva".
SO_NOME_E_SEXO = {"NAME", "SEX", "FAMC", "FAMS", "CHAN", "RIN", "UID", "_UID"}
PONTEIRO = re.compile(r"^@[^@]+@$")


def _nomes_da_arvore(pasta_dados, hoje):
    """Nomes de quem está vivo e de quem já morreu, pela mesma regra que monta a página e o --sem-vivos."""
    pasta = Path(pasta_dados)
    pagina, _, _ = monta.monta(pasta, pasta.parent / "fotos", sem_vivos=False, hoje=hoje)
    pacote = json.loads(re.search(r'<script type="application/json" id="dados">(.*?)</script>', pagina, re.S).group(1))
    vivos, mortos, ids_vivos = {}, set(), set()

    def junta(x):
        if not isinstance(x, dict) or not x.get("nome"):
            return
        if x.get("vivo"):
            vivos[str(x["nome"])] = x.get("sexo")
            for n in monta.ditos_assim(x.get("outros_nomes")):
                vivos[n] = x.get("sexo")
        else:
            mortos.add(str(x["nome"]))
            mortos.update(monta.ditos_assim(x.get("outros_nomes")))

    for p in pacote["pessoas"]:
        junta(p)
        if p.get("vivo"):
            ids_vivos.add(f"@I{p['pos']}@")
        for chave in ("irmaos", "conjuge", "filhos", "pares", "outro_lado"):
            for x in p.get(chave) or []:
                junta(x)
                for y in (x.get("filhos") or []) if isinstance(x, dict) else []:
                    junta(y)
    lugares = {str(l[k]) for l in pacote.get("lugares") or [] for k in ("nome", "regiao") if l.get(k)}
    mais_vivos, mais_mortos = monta.quem_vive(pasta, hoje)  # e os de parentes.json e anotados.json
    vivos = {**mais_vivos, **vivos}
    return vivos, (mortos | mais_mortos) - set(vivos), ids_vivos, lugares


def _nomes_do_gedcom(caminho, hoje):
    """O mesmo, a partir de um .ged completo: quem está vivo sai pela regra dos 110 anos."""
    pessoas, familias, _ = parse_gedcom(decodificar_gedcom(Path(caminho).read_bytes()))
    if not pessoas:
        raise ValueError("Nenhuma pessoa (INDI) encontrada no GEDCOM completo.")
    vivos, mortos, ids_vivos = {}, set(), set()
    for pid, p in pessoas.items():
        nomes_p = [n for n in (p["nome"], *monta.ditos_assim(p["outros_nomes"])) if n]
        if _pessoa_viva(p, pessoas, familias, hoje):
            ids_vivos.add(pid)
            for n in nomes_p:
                vivos[n] = p.get("sexo")
        else:
            mortos.update(nomes_p)
    return vivos, mortos, ids_vivos, set()


def _registros_ged(texto):
    """Cada registro de nível 0, com as linhas de dentro. CONT e CONC voltam para a linha de cima."""
    registros = []
    atual = None
    for numero, raw in enumerate(texto.splitlines(), 1):
        linha = raw.rstrip("\r\n")
        if not linha.strip():
            continue
        m = re.match(r"^\s*(\d+)\s+(?:(@[^@]+@)\s+)?(\S+)(?: (.*))?$", linha)
        if not m:
            continue
        nivel, xref, tag, valor = int(m.group(1)), m.group(2), m.group(3).upper(), m.group(4) or ""
        if nivel == 0:
            atual = {"xref": xref, "tag": tag, "linhas": []}
            registros.append(atual)
            continue
        if atual is None:
            continue
        if tag in ("CONT", "CONC") and atual["linhas"]:
            alvo = atual["linhas"][-1]
            alvo["valor"] += ("\n" if tag == "CONT" else "") + valor
            continue
        atual["linhas"].append({"numero": numero, "nivel": nivel, "tag": tag, "valor": valor})
    return registros


def verificar(caminho_ged, dados=None, original=None, hoje=None):
    """Relê um GEDCOM que vai ser mostrado e acusa restos de gente viva.

    Procura o nome de quem está vivo em NOTE, TEXT, PAGE, TITL, SOUR e outros textos, e em nomes
    citados dentro de outros registros. Também acusa o registro de quem está vivo que ainda traz
    data, lugar, nota ou fonte, e o ponteiro para um registro que não está no arquivo.
    Devolve a lista de problemas, cada um com a linha, o registro, a etiqueta e o que foi achado."""
    hoje = hoje or datetime.date.today().year
    if dados:
        vivos, mortos, ids_vivos, lugares = _nomes_da_arvore(dados, hoje)
    else:
        vivos, mortos, ids_vivos, lugares = _nomes_do_gedcom(original, hoje)
    texto = decodificar_gedcom(Path(caminho_ged).read_bytes())
    registros = _registros_ged(texto)
    definidos = {r["xref"] for r in registros if r["xref"]}
    esc = monta.Esconde(vivos, mortos, lugares)
    problemas = []

    def onde(reg):
        return f"{reg['xref']} {reg['tag']}" if reg["xref"] else reg["tag"]

    for reg in registros:
        if reg["tag"] == "INDI" and reg["xref"] in ids_vivos:
            for l in reg["linhas"]:
                if l["nivel"] == 1 and l["tag"] not in SO_NOME_E_SEXO:
                    problemas.append({"linha": l["numero"], "registro": onde(reg), "tag": l["tag"],
                                      "achado": "dado de quem está vivo", "trecho": l["valor"][:80]})
        for l in reg["linhas"]:
            valor = l["valor"].strip()
            if PONTEIRO.match(valor):
                if l["tag"] in ("FAMC", "FAMS", "HUSB", "WIFE", "CHIL", "SOUR", "NOTE", "OBJE", "SUBM") and valor not in definidos:
                    problemas.append({"linha": l["numero"], "registro": onde(reg), "tag": l["tag"],
                                      "achado": f"ponteiro para registro que não está no arquivo: {valor}", "trecho": valor})
                continue
            nome_de_vivo = reg["tag"] == "INDI" and reg["xref"] in ids_vivos and l["tag"] == "NAME"
            if nome_de_vivo:
                if monta.dobra(valor.replace("/", "")).strip().lower() not in ("pessoa viva",):
                    achados = esc.restos(valor.replace("/", " "))
                    if achados or valor:
                        problemas.append({"linha": l["numero"], "registro": onde(reg), "tag": "NAME",
                                          "achado": "nome de quem está vivo no próprio registro", "trecho": valor})
                continue
            if l["tag"] == "NAME" or l["tag"] in TAGS_DE_TEXTO:
                for achado in sorted(set(esc.restos(valor.replace("/", " ")))):
                    problemas.append({"linha": l["numero"], "registro": onde(reg), "tag": l["tag"],
                                      "achado": f"cita quem está vivo: {achado}", "trecho": valor[:80]})
    # Primeiro nome que serve tanto para gente viva quanto para falecida: a regra não decide, e avisa.
    ambiguos = sorted(esc.ambiguos)
    avisos = []
    if ambiguos:
        corpo = "\n".join(l["valor"] for r in registros for l in r["linhas"]
                          if l["tag"] in TAGS_DE_TEXTO and not PONTEIRO.match(l["valor"].strip()))
        corpo = esc.fixos.sub(" ", monta.dobra(corpo)) if esc.fixos else monta.dobra(corpo)
        for n in ambiguos:
            if re.search(monta.Esconde.ANTES + re.escape(n) + monta.Esconde.DEPOIS, corpo):
                avisos.append(f'os textos citam "{n}" sem sobrenome, e há gente viva e falecida com esse primeiro nome: confira quem é')
    return {"problemas": problemas, "avisos": avisos, "vivos": len(vivos)}


def _alguns(lista, quantos=10):
    return "; ".join(lista[:quantos]) + (f" e mais {len(lista) - quantos}" if len(lista) > quantos else "")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    olha = sub.add_parser("ver", help="diz o que há em um .ged, sem gravar nada")
    olha.add_argument("arquivo", help="caminho do arquivo .ged")
    olha.add_argument("--nome", default="", help="só quem tem este nome, com o código que o --raiz pede")
    olha.add_argument("--max", type=int, default=20, help="quantas pessoas mostrar (20)")

    imp = sub.add_parser("importar", help="lê um .ged e gera nomes.csv e/ou arvore/dados/")
    imp.add_argument("arquivo", help="caminho do arquivo .ged")
    imp.add_argument("--para-nomes", help="caminho do nomes.csv a criar ou completar")
    imp.add_argument("--para-arvore", help="pasta onde gravar pessoas.json (e documentos.json)")
    imp.add_argument("--raiz", help="ID da pessoa na posição 1 (ex.: @I1@)")
    imp.add_argument("--substituir", action="store_true", help="permite trocar pessoas.json existente (cria cópia datada antes)")

    exp = sub.add_parser("exportar", help="gera um .ged a partir de arvore/dados/")
    exp.add_argument("dados", help="pasta com pessoas.json")
    exp.add_argument("saida", help="caminho do arquivo .ged a criar")
    exp.add_argument("--sem-vivos", action="store_true", help="remove nomes e dados de pessoas vivas")

    rele = sub.add_parser("verificar", help="relê um .ged que vai ser mostrado e acusa restos de gente viva")
    rele.add_argument("arquivo", help="o .ged exportado, de preferência com --sem-vivos")
    rele.add_argument("--dados", help="a pasta arvore/dados de onde ele saiu")
    rele.add_argument("--original", help="o .ged completo, com as pessoas vivas, de onde ele saiu")

    args = ap.parse_args(argv)
    if args.cmd == "verificar":
        if bool(args.dados) == bool(args.original):
            ap.error("use --dados PASTA ou --original ARQUIVO.ged, um dos dois: é de lá que saem os nomes de quem está vivo")
        try:
            r = verificar(args.arquivo, dados=args.dados, original=args.original)
        except (OSError, ValueError) as e:
            sys.exit(f"Não deu: {e}")
        print(f"Conferido {args.arquivo}: {r['vivos']} nome(s) de gente viva procurado(s).")
        for a in r["avisos"]:
            print(" aviso:", a)
        if not r["problemas"]:
            print("Nenhum resto de gente viva encontrado. Ainda assim, leia as notas: apelido e pista no texto escapam da busca por nome.")
            return
        print(f"{len(r['problemas'])} resto(s) de gente viva:")
        for p in r["problemas"]:
            print(f"  linha {p['linha']}, {p['registro']}, {p['tag']}: {p['achado']}" + (f" ({p['trecho']})" if p["trecho"] else ""))
        sys.exit(1)
    if args.cmd == "ver":
        try:
            print("\n".join(ver(args.arquivo, args.nome, max(args.max, 1))))
        except (OSError, ValueError) as e:
            sys.exit(f"Não deu: {e}")
    elif args.cmd == "importar":
        if not args.para_nomes and not args.para_arvore:
            ap.error("use --para-nomes e/ou --para-arvore")
        try:
            r = importar(args.arquivo, args.para_nomes, args.para_arvore, args.raiz, args.substituir)
        except (OSError, ValueError) as e:
            sys.exit(f"Não deu: {e}")
        print(f"Lido {args.arquivo}: {r['total_gedcom']} pessoas ({r['vivos']} tratadas como vivas).")
        if args.para_nomes:
            print(f"  nomes.csv: entraram {r['nomes_novos']}, completei {r.get('nomes_completados', 0)}.")
        if args.para_arvore:
            if r["backup"]:
                print(f"  cópia antiga guardada em: {r['backup']}")
            print(f"  árvore: {r['arvore_pessoas']} posições gravadas em {args.para_arvore}" + (f" ({r['implexos']} com implexo)." if r["implexos"] else "."))
            print(f"  a árvore parte de {r['raiz']}." + ("" if args.raiz else " Escolhi a pessoa sem filhos mais nova do arquivo. Se não é ela, "
                  "repita com --substituir --raiz e o código da pessoa certa, que no .ged vem antes de INDI, como @I1@."))
        if r["textos_retirados"]:
            print(f"  {r['textos_retirados']} nota(s) ou fonte(s) não entraram porque citam gente viva. Elas continuam no arquivo original.")
        if args.para_arvore:
            novos, sem = r["lugares_novos"], [l["nome"] for l in r["lugares_novos"] if l["lat"] is None]
            if novos:
                print(f"  lugares.json: entraram {len(novos)}, {len(novos) - len(sem)} já com a posição no mapa.")
            if sem:
                print(f"  sem a posição ({len(sem)}): {_alguns(sem)}. Falta o estado, é fora do Brasil ou não está na tabela. Ponha lat e lon em lugares.json se quiser no mapa.")
            if r["lugares_no_texto"]:
                print(f"  só no texto, porque não dizem a cidade ({len(r['lugares_no_texto'])}): {_alguns(r['lugares_no_texto'])}.")
        elif r["lugares_encontrados"]:
            print(f"  lugares citados: {len(r['lugares_encontrados'])}.")
    else:
        r = exportar(args.dados, args.saida, args.sem_vivos)
        print(f"Gravado {args.saida}: {r['pessoas']} pessoas, {r['familias']} famílias, {r['fontes']} fontes.")
        if args.sem_vivos:
            print("  versão sem nomes nem dados de pessoas vivas.")
        for a in r["avisos"]:
            print(" aviso:", a)


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
