#!/usr/bin/env python3
"""As datas de um papel antigo: escritas por extenso, com mês abreviado e grafia de época.

  python3 ferramentas/datas.py ler "Aos vinte e tres dias do mez de 8bro de mil oitocentos e setenta e dous"
  python3 ferramentas/datas.py ler minha-familia/evidencias/1872_batismo_bento.txt      todas as datas do texto

Não acessa a internet e não muda nenhum arquivo. Ele lê o que está escrito na transcrição, e a máquina troca "sessenta"
por "setenta": data que pesa numa conclusão se confere na foto.
"""
import argparse
import datetime
import re
import sys
import unicodedata
from pathlib import Path

SEMANA = ["segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado", "domingo"]
MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]
# Como o escrivão abreviava. O ponto e a letrinha do alto já saíram: "Janr.º" chega como "janro". 7bro é setembro, e não julho
ABREVIADOS = {1: "jan janro jano janero", 2: "fev fevro fevo febreiro fevero", 3: "mar mco marso", 4: "abr abrl abl", 5: "mayo", 6: "jun juno junh junho", 7: "jul julo julh", 8: "ago agto agt agosto",
              9: "set 7bro 7bre 7br 7mbro septembro setbro setro", 10: "out 8bro 8bre 8br octubro outbro outro8", 11: "nov 9bro 9bre 9br novbro", 12: "dez 10bro 10bre 10br xbro xbre xbr decembro dezbro desembro"}
NUMEROS = {1: "um uma primeiro", 2: "dois duas", 3: "tres", 4: "quatro", 5: "cinco", 6: "seis", 7: "sete", 8: "oito", 9: "nove", 10: "dez", 11: "onze", 12: "doze", 13: "treze", 14: "quatorze catorze", 15: "quinze",
           16: "dezesseis", 17: "dezessete", 18: "dezoito", 19: "dezenove", 20: "vinte", 30: "trinta", 40: "quarenta corenta", 50: "cinquenta cincoenta", 60: "sessenta", 70: "setenta", 80: "oitenta", 90: "noventa", 100: "cem cento",
           200: "duzentos", 300: "trezentos", 400: "quatrocentos", 500: "quinhentos", 600: "seiscentos", 700: "setecentos", 800: "oitocentos", 900: "novecentos", 1000: "mil"}
# O que pode vir entre o dia e o mês, e entre o mês e o ano: "do mez de", "do anno do nascimento de Nosso Senhor Jesus Christo de"
MEIO = set("de do da o dias dia mez mes no em d este deste".split())
ANO = set("de do da anno ano annos no nascimento nosso senhor n s j c sr snr snro jesus christo cristo era graca e d presente".split())


def reta(texto):
    """[(letra sem acento nem maiúscula, onde ela está no texto)]. "º" vira "o"."""
    return [(y, i) for i, x in enumerate(texto) for y in unicodedata.normalize("NFKD", x).lower() if not unicodedata.combining(y)]


def som(palavra):
    """A mesma palavra com grafias de época: dous e dois, trez e três, sinco e cinco, septe e sete, outo e oito, dezaseis e dezesseis."""
    p = re.sub(r"^h", "", palavra.replace("y", "i").replace("ctos", "centos"))
    p = re.sub(r"c(?=[ei])", "s", p.replace("z", "s").replace("pt", "t"))
    return re.sub(r"^desa", "dese", re.sub(r"(.)\1", r"\1", p).replace("ou", "oi"))


NUM = {som(p): n for n, grafias in NUMEROS.items() for p in grafias.split()}
MES = {**{unicodedata.normalize("NFKD", m).encode("ascii", "ignore").decode(): n for n, m in enumerate(MESES, 1)}, **{p: n for n, grafias in ABREVIADOS.items() for p in grafias.split()}}


class Texto:
    """O texto em palavras, com os números já somados. Cada pedaço é (palavra ou número, começo, fim)."""

    def __init__(self, texto):
        self.texto = re.sub(r"[-=]\s*\n\s*", "", texto)  # palavra partida no fim da linha
        letras = reta(self.texto)
        liso = "".join(x for x, _ in letras)
        soltas = []
        for m in re.finditer(r"[a-z0-9]+(?:[.:][a-z0-9]{1,4}(?![a-z0-9]))?", liso):
            junto = re.sub(r"[.:]", "", m.group())
            # "8.bro" e "1:872" são uma palavra só; "dias.de" são duas
            inteira = junto == m.group() or junto in MES or som(junto) in NUM or re.fullmatch(r"1\d{3}", junto)
            soltas += [(junto, m.start(), m.end())] if inteira else [(p.group(), m.start() + p.start(), m.start() + p.end()) for p in re.finditer(r"[a-z0-9]+", m.group())]
        self.p, i = [], 0
        while i < len(soltas):
            n, j = self._numero(soltas, i, liso)
            self.p.append((soltas[i][0] if n is None else n, letras[soltas[i][1]][1], letras[soltas[j - 1][2] - 1][1] + 1))
            i = j

    def _numero(self, soltas, i, liso):
        """(valor, onde continua). Soma "mil oitocentos e setenta e dous" e para na vírgula: em "e setenta, um menino", o um não é da conta."""
        def palavra(k):
            return soltas[k][0] if k < len(soltas) else ""

        def colada(k):
            return not liso[soltas[k - 1][2]:soltas[k][1]].strip()

        if palavra(i).isdigit():
            return int(palavra(i)), i + 1
        partes, j = [], i  # mil, oitocentos, setenta, dois
        while j < len(soltas):
            com_e = bool(partes) and palavra(j) == "e"
            k = j + com_e
            v, usou = NUM.get(som(palavra(k)), 0), 1
            if 2 <= v <= 9 and palavra(k + 1) in ("centos", "sentos") and colada(k + 1):  # "oito centos"
                v, usou = v * 100, 2
            elif 2 <= v <= 9 and palavra(k + 1) == "mil" and not partes:
                v, usou = v * 1000, 2
            # sem o "e", só depois de mil ou de centos: "mil oitocentos setenta"
            if not v or partes and not (v < partes[-1] and (com_e or v >= 10 and partes[-1] >= 100 and colada(k))):
                break
            partes.append(v)
            j = k + usou
        return (sum(partes), j) if partes else (None, i + 1)

    def trecho(self, i, j):
        return " ".join(self.texto[self.p[i][1]:self.p[j][2]].split())


def dia_da_semana(d):
    return SEMANA[d.weekday()]


def valida(d, m, a):
    try:
        return datetime.date(a, m, d)
    except ValueError:
        return None


def ler(texto):
    """[{trecho, de, ate, como}] de cada data do texto, na ordem em que aparecem."""
    t, r = Texto(texto), []
    p = t.p
    for m in re.finditer(r"\b(\d{1,2})[/.-](\d{1,2})[/.-](1[4-9]\d\d|20\d\d)\b", t.texto):
        d = valida(*map(int, m.groups()))
        if d:
            r.append({"trecho": m.group(), "de": d, "ate": d, "como": "", "onde": m.start()})
    for i, (palavra, onde, _) in enumerate(p):
        mes = MES.get(palavra)
        if palavra == 10 and i and isinstance(p[i - 1][0], int) and t.trecho(i, i).lower() == "dez":
            mes = 12  # "12 dez. 1880": aqui o dez é o mês
        if not mes or not i:
            continue
        j = i - 1
        while j > 0 and p[j][0] in MEIO:
            j -= 1
        dia = p[j][0] if isinstance(p[j][0], int) and 1 <= p[j][0] <= 31 else None
        k = i + 1
        while k < len(p) - 1 and p[k][0] in ANO and k - i < 14:
            k += 1
        ano = p[k][0] if k < len(p) and isinstance(p[k][0], int) and 1400 <= p[k][0] <= 2100 else None
        antes = next((q for q in range(j - 1, max(j - 14, -1), -1) if isinstance(p[q][0], int) and 1400 <= p[q][0] <= 2100), None) if ano is None and dia else None
        if antes is not None:  # "No anno de mil oitocentos e setenta, aos vinte de março"
            ano, inicio, fim = p[antes][0], antes, i
        else:
            inicio, fim = (j if dia else i), (k if ano else i)
        if ano and dia:
            d = valida(dia, mes, ano)
            r.append({"trecho": t.trecho(inicio, fim), "de": d, "ate": d, "como": "" if d else f"{dia} de {MESES[mes - 1]} de {ano} não existe. Releia o dia na foto", "onde": onde})
        elif ano:
            r.append({"trecho": t.trecho(inicio, fim), "de": datetime.date(ano, mes, 1), "ate": datetime.date(ano + mes // 12, mes % 12 + 1, 1) - datetime.timedelta(1), "como": "sem o dia", "onde": onde})
        elif dia:
            r.append({"trecho": t.trecho(inicio, fim), "de": None, "ate": None, "como": f"{dia} de {MESES[mes - 1]}, sem o ano", "onde": onde})
    r.sort(key=lambda x: x.pop("onde"))
    return r


def mostra(x):
    if not x["de"]:
        return x["como"]
    if x["de"] == x["ate"]:
        r = f"{x['de']:%d/%m/%Y}, {dia_da_semana(x['de'])}"
    else:
        r = f"entre {x['de']:%d/%m/%Y} e {x['ate']:%d/%m/%Y}"
    return r + (f" ({x['como']})" if x["como"] else "")


def cmd_ler(o):
    arquivo = Path(o.texto) if len(o.texto) < 260 and "\n" not in o.texto else None
    texto = arquivo.read_text("utf-8-sig", errors="replace") if arquivo and arquivo.is_file() else o.texto
    achadas = ler(texto)
    if not achadas:
        sys.exit("Não achei data nenhuma. Ele lê datas em português, por extenso ou em número: mande o trecho como está no papel.")
    for x in achadas:
        print(f"{mostra(x)}\n    \"{x['trecho']}\"")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(required=True, metavar="o que fazer")
    p = sub.add_parser("ler", help="as datas de um texto antigo")
    p.add_argument("texto", help="o texto, ou o arquivo .txt com a transcrição")
    p.set_defaults(faz=cmd_ler)
    o = ap.parse_args(argv)
    o.faz(o)


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
