#!/usr/bin/env python3
"""As datas de um papel antigo: escritas por extenso, com mês abreviado e grafia de época.

  python3 ferramentas/datas.py ler "Aos vinte e tres dias do mez de 8bro de mil oitocentos e setenta e dous"
  python3 ferramentas/datas.py ler minha-familia/evidencias/1872_batismo_bento.txt      todas as datas do texto
  python3 ferramentas/datas.py ler "nascido a cinco do corrente" --do-papel 20/05/1880
  python3 ferramentas/datas.py idade 12/05/1870:45 1882:60            quando nasceu quem tinha 45 anos num papel e 60 no outro
  python3 ferramentas/datas.py semana 12/02/1787                    em que dia da semana caiu
  python3 ferramentas/datas.py semana segunda 12/02 --de 1780 --ate 1795      em que anos o dia 12/02 foi segunda
  python3 ferramentas/datas.py festa 1850                           Cinzas, Ramos, Páscoa, Corpus Christi e as outras daquele ano
  python3 ferramentas/datas.py festa "véspera de São João" 1870
  python3 ferramentas/datas.py festa "domingo de Páscoa" 31/03 --de 1800 --ate 1900      em que anos a Páscoa foi em 31 de março
  python3 ferramentas/datas.py converte "3 floréal an onze"         calendário da Revolução Francesa: França, Bélgica e parte da Itália
  python3 ferramentas/datas.py converte "明治三十七年五月十二日"       ano japonês, em letra de lá ou em "Meiji 37"
  python3 ferramentas/datas.py converte 12/05/1880 --juliano        calendário antigo: Rússia até 1918, igreja ortodoxa

Resolve também o que depende da data do papel: "a cinco do corrente", "do mez proximo passado", "falleceu hontem", "de idade
de dous mezes". A data do papel é a primeira completa do texto, ou a de --do-papel.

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
MESMO, PASSADO = set("corrente presente dito mesmo sobredito referido supradito deste".split()), set("proximo passado findo preterito p pp".split())
UNIDADES = {"anno": 0, "annos": 0, "ano": 0, "anos": 0, "mez": 1, "mezes": 1, "mes": 1, "meses": 1, "semana": 2, "semanas": 2, "dia": 3, "dias": 3}
ACONTECEU = re.compile(r"fal+ec|morr|nasc|sepult|enterr|pari[ou]")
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


def juliano(d, m, a):
    """O mesmo dia no nosso calendário, para uma data escrita no calendário antigo."""
    b = (14 - m) // 12
    y, x = a + 4800 - b, m + 12 * b - 3
    return datetime.date.fromordinal(d + (153 * x + 2) // 5 + 365 * y + y // 4 - 32083 - 1721425)


def dia_da_semana(d):
    """Portugal e as colônias mudaram de calendário em 15 de outubro de 1582. Antes disso a conta é pelo antigo."""
    return SEMANA[(d if d >= datetime.date(1582, 10, 15) else juliano(d.day, d.month, d.year)).weekday()]


def anos_em_que_foi(semana, d, m, de, ate):
    return [a for a in range(de, ate + 1) if valida(d, m, a) and dia_da_semana(valida(d, m, a)) == semana]


# As que andam com a Páscoa, em dias antes ou depois dela, e as de dia certo, pelo calendário que valia até 1969
MOVEIS = {"Septuagésima": -63, "Sexagésima": -56, "Quinquagésima, domingo de Carnaval": -49, "Terça-feira de Carnaval, Entrudo": -47, "Quarta-feira de Cinzas": -46, "Domingo de Ramos": -7, "Quinta-feira Santa, Endoenças": -3,
          "Sexta-feira Santa, da Paixão": -2, "Sábado de Aleluia": -1, "Páscoa, domingo da Ressurreição": 0, "Pascoela, Dominga in Albis": 7, "Ascensão": 39, "Pentecostes, Espírito Santo": 49, "Santíssima Trindade": 56, "Corpus Christi, Corpo de Deus": 60}
FIXAS = {"Ano-Bom, Circuncisão": (1, 1), "Reis, Epifania": (6, 1), "São Sebastião": (20, 1), "Nossa Senhora das Candeias, Purificação": (2, 2), "São José": (19, 3), "Anunciação, Encarnação": (25, 3), "Santa Cruz": (3, 5), "Santo Antônio": (13, 6),
         "São João": (24, 6), "São Pedro": (29, 6), "Santiago, São Tiago": (25, 7), "Santana, Santa Ana": (26, 7), "Bom Jesus, Transfiguração": (6, 8), "São Lourenço": (10, 8), "Assunção, Nossa Senhora da Glória": (15, 8), "São Bartolomeu": (24, 8),
         "Natividade de Nossa Senhora": (8, 9), "São Miguel": (29, 9), "Todos os Santos": (1, 11), "Finados": (2, 11), "São Martinho": (11, 11), "Santa Catarina": (25, 11), "Santo André": (30, 11), "Conceição": (8, 12), "Santa Luzia": (13, 12),
         "Natal": (25, 12), "Santo Estêvão": (26, 12), "Santos Inocentes": (28, 12), "São Silvestre": (31, 12)}

ADVENTO = "Primeiro domingo do Advento"


def pascoa(a):
    """O domingo de Páscoa do ano. Até 1582 a conta e o dia são do calendário antigo."""
    if a <= 1582:
        d = (19 * (a % 19) + 15) % 30
        n = d + (2 * (a % 4) + 4 * (a % 7) - d + 34) % 7 + 114
    else:
        b, c, x = a // 100, a % 100, a % 19
        h = (19 * x + b - b // 4 - (b - (b + 8) // 25 + 1) // 3 + 15) % 30
        k = (32 + 2 * (b % 4) + 2 * (c // 4) - h - c % 4) % 7
        n = h + k - 7 * ((x + 11 * h + 22 * k) // 451) + 114
    return datetime.date(a, n // 31, n % 31 + 1)


def festas(a):
    """{nome: dia} de todas as festas do ano, em ordem."""
    r = {**{n: pascoa(a) + datetime.timedelta(d) for n, d in MOVEIS.items()}, **{n: datetime.date(a, m, d) for n, (d, m) in FIXAS.items()}}
    natal = datetime.date(a, 12, 25)
    r[ADVENTO] = natal - datetime.timedelta((natal.weekday() + 1) % 7 or 7) - datetime.timedelta(21)
    return dict(sorted(r.items(), key=lambda x: x[1]))


def acha_festa(pedido):
    """(nome, dias a somar): "véspera de São João" é o dia anterior. Aceita grafia antiga: Paschoa, Annunciação, Assumpção."""
    def palavras(x):
        liso = re.sub(r"mp(?=[ct])", "n", re.sub(r"(?<=[cpt])h", "", "".join(y for y, _ in reta(x))))
        return {som(y) for y in re.findall(r"[a-z]+", liso)}

    dela = palavras(pedido) - palavras("dia de da do dos domingo festa santo santa sto sta são nossa senhora n s sra feira no na em véspera")
    achadas = [n for n in [*MOVEIS, *FIXAS, ADVENTO] if dela and all(any(y.startswith(x) for y in palavras(n)) for x in dela)]
    if len(achadas) != 1:
        sys.exit((f"\"{pedido}\" pode ser: {'; '.join(achadas)}." if achadas else f"Não conheço a festa \"{pedido}\".") + " Veja os nomes com: datas.py festa 1850")
    return achadas[0], -1 if re.search(r"v[ée]spera", pedido, re.I) else 0


# Os meses da Revolução Francesa, em francês e em italiano. O 13 são os dias que sobravam no fim do ano
REVOLUCAO = {n: m for m, nomes in enumerate("vendemiaire vendemmiale vendemmiaio|brumaire brumale brumaio|frimaire frimale frimaio|nivose nevoso|pluviose piovoso|ventose ventoso|germinal germile germinale|floreal fiorile floreale|"
             "prairial pratile|messidor messidoro|thermidor termidoro|fructidor fruttidoro|complementaire complementaires complementare".split("|"), 1) for n in nomes.split()}
FRANCES = {p: n for n, grafias in {1: "un premier primo", 2: "deux", 3: "trois", 4: "quatre", 5: "cinq cinquieme", 6: "six", 7: "sept", 8: "huit", 9: "neuf neuvieme", 10: "dix", 11: "onze", 12: "douze", 13: "treize", 14: "quatorze", 15: "quinze", 16: "seize",
           20: "vingt", 30: "trente"}.items() for g in grafias.split() for p in (g, re.sub(r"e$", "", g) + "ieme")}
ROMANOS = {x: n for n, x in enumerate("i ii iii iv v vi vii viii ix x xi xii xiii xiv".split(), 1)}
# O que somar ao ano de cada imperador, e o último ano dele. Os mais velhos aparecem nos avós de quem embarcou
ERAS = {"tenpo 天保": (1829, 15), "koka 弘化": (1843, 5), "kaei 嘉永": (1847, 7), "ansei 安政": (1853, 7), "manen 万延 萬延": (1859, 2), "bunkyu 文久": (1860, 4), "genji 元治": (1863, 2), "keio 慶応 慶應": (1864, 4),
        "meiji 明治": (1867, 45), "taisho 大正": (1911, 15), "showa 昭和": (1925, 64), "heisei 平成": (1988, 31), "reiwa 令和": (2018, 99)}
ALGARISMOS = {x: n for n, grafias in {0: "〇零", 1: "一壱壹元", 2: "二弐貳", 3: "三参參", 4: "四", 5: "五伍", 6: "六", 7: "七", 8: "八", 9: "九", 10: "十拾", 20: "廿", 30: "卅"}.items() for x in grafias}


def da_revolucao(texto):
    """"3 floréal an onze", "trois floréal an XI" ou "3 fiorile anno XI" vira data. None se não for desse calendário."""
    p = re.findall(r"[a-z]+|\d+", "".join(x for x, _ in reta(texto)))
    mes = next((i for i, x in enumerate(p) if x in REVOLUCAO), None)
    if mes is None:
        return None

    def valor(palavras):
        return sum(int(x) if x.isdigit() else FRANCES.get(x, 0) for x in palavras)

    an = next((i for i, x in enumerate(p[:-1]) if x in ("an", "anno", "annee", "lan")), None)
    ano = 0 if an is None else ROMANOS.get(p[an + 1]) or valor(p[an + 1:an + 2])
    i = mes
    while i and (p[i - 1] in FRANCES or p[i - 1].isdigit() or p[i - 1] in ("et", "jour", "jours", "giorno", "du", "mois", "de")):
        i -= 1
    dia, m = valor(p[i:mes]), REVOLUCAO[p[mes]]
    if not 1 <= ano <= 14 or not 1 <= dia <= (30 if m < 13 else 6 if ano in (3, 7, 11) else 5):
        sys.exit(f"Reconheci o mês em \"{texto}\", mas não o dia ou o ano. Escreva assim: 3 floréal an 11. O calendário foi do ano 1 ao 14.")
    return datetime.date(1792, 9, 22) + datetime.timedelta((ano - 1) * 365 + ano // 4 + (m - 1) * 30 + dia - 1)


def do_japao(texto):
    """(ano, mês, dia) do ano do imperador. Mês e dia são None se não vierem. None se não houver era no texto."""
    liso = unicodedata.normalize("NFKC", texto).lower().replace("'", "")
    liso = "".join(x for x in unicodedata.normalize("NFD", liso) if x != "\u0304")  # Taishō e Shōwa sem o traço
    numero = f"([{''.join(ALGARISMOS)}]+|\\d+)"
    for nomes, (soma, ultimo) in ERAS.items():
        m = re.search(rf"(?:{'|'.join(nomes.split())})\s*{numero}(?:\s*[年/.-]\s*{numero}\s*[月/.-]\s*{numero})?", liso)
        if m:
            n, mes, dia = (x if x is None else int(x) if x.isdigit() and x.isascii() else algarismo(x) for x in m.groups())
            if not 1 <= n <= ultimo:
                sys.exit(f"{nomes.split()[0].title()} foi até o ano {ultimo}. Releia o número.")
            return soma + n, mes, dia
    return None


def algarismo(x):
    """三十七 é 37, 廿一 é 21, 拾弐 é 12."""
    total, unidade = 0, 0
    for n in map(ALGARISMOS.get, x):
        total, unidade = (total + max(unidade, 1) * 10, 0) if n == 10 else (total + n, 0) if n > 10 else (total, unidade * 10 + n)
    return total + unidade


def le_semana(palavras, sem_feira=False):
    """O dia da semana escrito em uma lista de palavras: "segunda feira", "2.ª fr.ª", "sabbado". None se não houver.
    No texto, "segunda" sozinha pode ser a segunda filha: só vale com "feira" ao lado."""
    for i, x in enumerate(palavras):
        x, seguinte = str(x), str(palavras[i + 1]) if i + 1 < len(palavras) else ""
        if x in ("sabado", "sabbado", "sabb", "domingo"):
            return "domingo" if x == "domingo" else "sábado"
        n = next((n for n, y in enumerate("segunda terca quarta quinta sexta".split()) if x in (y, f"{n + 2}a", str(n + 2))), None)
        if n is not None and (sem_feira and x.isalpha() or re.fullmatch(r"feira|fra|fa|feyra|fera", seguinte)):
            return SEMANA[n]
    return None


def valida(d, m, a):
    try:
        return datetime.date(a, m, d)
    except ValueError:
        return None


def recua(d, anos=0, meses=0):
    """O mesmo dia, tantos anos e meses antes. Dia 31 em mês curto vira o último do mês."""
    a, m = divmod(d.year * 12 + d.month - 1 - anos * 12 - meses, 12)
    return datetime.date(a, m + 1, min(d.day, (datetime.date(a + (m + 1) // 12, (m + 1) % 12 + 1, 1) - datetime.timedelta(1)).day))


def nasceu(de, ate, anos=0, meses=0, dias=0):
    """(de, até) do nascimento de quem tinha esta idade em um papel feito entre `de` e `ate`."""
    um = datetime.timedelta(1)
    if dias:  # "oito dias" costuma ser uma semana, e "quinze dias" são duas
        return recua(de, anos, meses) - dias * um, min(recua(ate, anos, meses) - (dias - 1) * um, ate)
    return recua(de, anos, meses + 1) + um if meses else recua(de, anos + 1) + um, recua(ate, anos, meses)


def pelo_papel(t, base, usadas):
    """As datas que só se resolvem com a data do papel. `usadas` são as palavras que já entraram em uma data completa."""
    p, r = t.p, []

    def poe(i, j, de, ate, como):
        r.append({"trecho": t.trecho(i, j), "de": de, "ate": ate, "como": como, "onde": p[i][1]})

    def palavras(i, j):
        return [x[0] for x in p[max(i, 0):j]]

    i = 0
    while i < len(p):
        x, j = p[i][0], i + 1
        if i in usadas:
            pass
        elif x in ("hoje", "hontem", "ontem", "anteontem", "antehontem"):
            if any(ACONTECEU.match(str(y)) for y in palavras(i - 6, i + 4)):
                antes = x.startswith("ante") or i > 0 and p[i - 1][0] == "ante"
                d = base - datetime.timedelta(0 if x == "hoje" else 2 if antes else 1)
                poe(i, i, d, d, "pela data do papel")
        elif isinstance(x, int) and j < len(p) and p[j][0] in UNIDADES:
            idade, k = [0, 0, 0, 0], i  # anos, meses, semanas, dias
            while k + 1 < len(p) and isinstance(p[k][0], int) and p[k + 1][0] in UNIDADES:
                idade[UNIDADES[p[k + 1][0]]] += p[k][0]
                j = k + 2
                k = j + (j < len(p) and p[j][0] == "e")
            antes, depois = palavras(i - 4, i), palavras(j, j + 3)
            if idade[0] + idade[1] / 12 + idade[2] / 52 + idade[3] / 365 > 130:
                pass  # "de 1872 annos" é o ano, não a idade
            elif "idade" in antes + depois or antes[-1:] and antes[-1] in ("de", "com", "tem", "tendo", "tinha", "contando") or any(str(y).startswith("nascid") for y in antes + depois):
                de, ate = nasceu(base, base, idade[0], idade[1], idade[2] * 7 + idade[3])
                poe(i, j - 1, de, ate, "nascimento, pela idade")
        elif isinstance(x, int) and 1 <= x <= 31:
            while j < len(p) and j - i < 9 and p[j][0] in MEIO | MESMO | PASSADO | {"e", "anno", "ano"}:
                j += 1
            ditas = set(palavras(i + 1, j))
            while p[j - 1][0] in ("e", "de", "do", "da", "o", "em", "no") and j > i + 1:  # não leva a sobra: "do corrente, e de sua mulher"
                j -= 1
            if ditas & {"proximo", "passado", "findo", "preterito"} or ditas & MESMO:
                mes = recua(base.replace(day=1), meses=0 if ditas & MESMO and not ditas & PASSADO else 1)
                d = valida(x, mes.month, mes.year)
                poe(i, j - 1, d, d, "pela data do papel" if d else f"{x} de {MESES[mes.month - 1]} de {mes.year} não existe. Releia o dia na foto")
        i = max(j, i + 1)
    return r


def ler(texto, do_papel=None):
    """[{trecho, de, ate, como}] de cada data do texto, na ordem em que aparecem. `do_papel` é a data dele, se o texto não disser."""
    t, r, usadas = Texto(texto), [], set()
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
        antes = next((q for q in range(j - 1, max(j - 14, -1), -1) if q not in usadas and isinstance(p[q][0], int) and 1400 <= p[q][0] <= 2100), None) if ano is None and dia else None
        if antes is not None:  # "No anno de mil oitocentos e setenta, aos vinte de março"
            ano, inicio, fim = p[antes][0], antes, i
        else:
            inicio, fim = (j if dia else i), (k if ano else i)
        if ano and dia:
            d = valida(dia, mes, ano)
            escrita = le_semana([x[0] for x in p[max(inicio - 4, 0):fim + 5]])
            como = "" if d else f"{dia} de {MESES[mes - 1]} de {ano} não existe. Releia o dia na foto"
            if d and escrita and escrita != dia_da_semana(d):
                perto = sorted(anos_em_que_foi(escrita, dia, mes, ano - 11, ano + 11), key=lambda a: abs(a - ano))[:3]
                como = f"mas o papel diz {escrita}. Releia o ano: {dia:02}/{mes:02} foi {escrita} em {', '.join(map(str, sorted(perto)))}"
            r.append({"trecho": t.trecho(inicio, fim), "de": d, "ate": d, "como": como, "onde": onde})
        elif ano:
            r.append({"trecho": t.trecho(inicio, fim), "de": datetime.date(ano, mes, 1), "ate": datetime.date(ano + mes // 12, mes % 12 + 1, 1) - datetime.timedelta(1), "como": "sem o dia", "onde": onde})
        elif dia:
            while k < len(p) and k - i < 9 and p[k][0] in ANO | MESMO:  # "de abril do mesmo anno"
                fim, k = (k if p[k][0] in ("anno", "ano") else fim), k + 1
            r.append({"trecho": t.trecho(inicio, fim), "de": None, "ate": None, "como": f"{dia} de {MESES[mes - 1]}, sem o ano", "onde": onde, "dia": dia, "mes": mes})
        if dia or ano:
            usadas |= set(range(inicio, fim + 1))
    r.sort(key=lambda x: x["onde"])
    base = do_papel or next((x["de"] for x in r if x["de"] and x["de"] == x["ate"]), None)
    if base:
        for x in r:
            if "mes" in x:  # o nascimento vem antes do batismo: dezembro, em papel de janeiro, é do ano anterior
                depois = (x["mes"], x["dia"]) > (base.month, base.day)
                x["de"] = x["ate"] = valida(x["dia"], x["mes"], base.year - depois)
                x["como"] = ("o ano é o anterior ao do papel, por dedução" if depois else "o ano é o do papel") if x["de"] else x["como"]
        r = sorted(r + pelo_papel(t, base, usadas), key=lambda x: x["onde"])
    return [{k: x[k] for k in ("trecho", "de", "ate", "como", "dia", "mes") if k in x} for x in r]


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
    papel = ler(o.do_papel)[:1] if o.do_papel else []
    if o.do_papel and not (papel and papel[0]["de"] and papel[0]["de"] == papel[0]["ate"]):
        sys.exit(f"Não entendi \"{o.do_papel}\". Escreva a data do papel assim: 20/05/1880")
    achadas = ler(texto, papel[0]["de"] if papel else None)
    if not achadas:
        sys.exit("Não achei data nenhuma. Ele lê datas em português, por extenso ou em número: mande o trecho como está no papel.")
    for x in achadas:
        print(f"{mostra(x)}\n    \"{x['trecho']}\"")


def le_idade(pedido):
    """"12/05/1870:45", "1882:60" ou "20/05/1880:2 meses" vira (papel, de, até, anos, meses, dias)."""
    papel, _, idade = pedido.rpartition(":")
    m = re.fullmatch(r"(\d{1,3})\s*(a|anos?|m|mes|mês|meses|s|semanas?|d|dias?)?", idade.strip().lower())
    so_ano = re.fullmatch(r"1[4-9]\d\d|20\d\d", papel.strip())
    achada = [{"de": datetime.date(int(papel), 1, 1), "ate": datetime.date(int(papel), 12, 31)}] if so_ano else ler(papel)[:1]
    if not m or not achada or not achada[0]["de"] or (m[2] or "a")[0] == "a" and int(m[1]) > 130:
        sys.exit(f"Não entendi \"{pedido}\". Escreva a data do papel, dois pontos e a idade: 12/05/1870:45, 1882:60 ou \"20/05/1880:2 meses\".")
    n, u = int(m[1]), (m[2] or "a")[0]
    return papel.strip(), achada[0]["de"], achada[0]["ate"], n if u == "a" else 0, n if u == "m" else 0, n * 7 if u == "s" else n if u == "d" else 0


def cmd_idade(o):
    contas = []
    for pedido in o.papeis:
        papel, de, ate, anos, meses, dias = le_idade(pedido)
        a, b = nasceu(de, ate, anos, meses, dias)
        contas.append({"papel": papel, "de": a, "ate": b, "anos": anos, "quando": de})
        redonda = " Idade redonda: pode ter sido arredondada." if anos >= 20 and anos % 5 == 0 else ""
        print(f"{papel}, com {pedido.rpartition(':')[2].strip()}{' anos' if pedido.rpartition(':')[2].strip().isdigit() else ''}: nasceu entre {a:%d/%m/%Y} e {b:%d/%m/%Y}.{redonda}")
    cedo, tarde = max(contas, key=lambda x: x["de"]), min(contas, key=lambda x: x["ate"])
    perto = min(contas, key=lambda x: x["anos"])
    if len(contas) > 1:
        print()
        if cedo["de"] <= tarde["ate"]:
            print(f"Todos cabem entre {cedo['de']:%d/%m/%Y} e {tarde['ate']:%d/%m/%Y}.")
        else:
            n = (cedo["de"] - tarde["ate"]).days / 365.25
            quanto = "menos de um ano separa" if n < 0.8 else "cerca de um ano separa" if n < 1.5 else f"uns {n:.0f} anos separam"
            print(f"Não há dia que sirva para todos: {quanto} o papel de {tarde['papel']} do de {cedo['papel']}.")
        print("Não tire a média: anote cada idade com o papel dela." + (f" Costuma pesar mais o que foi feito mais perto do nascimento, o de {perto['papel']}." if len({x["anos"] for x in contas}) > 1 else ""))
    # idade de adulto erra em 5 anos ou mais; a de criança, pouco
    crianca = [x for x in contas if x["anos"] < 15]
    base, folga = (crianca, 1) if crianca else (contas, 5)
    print(f"Para procurar o batismo: de {min(x['de'] for x in base).year - folga} a {max(x['ate'] for x in base).year + folga}.")


def cmd_semana(o):
    pedido = " ".join(o.quando)
    escrita, achadas = le_semana([x[0] for x in Texto(pedido).p], sem_feira=True), ler(pedido)
    d = next((x["de"] for x in achadas if x["de"] and x["de"] == x["ate"]), None)
    if d:
        print(f"{d:%d/%m/%Y} foi {dia_da_semana(d)}." + ("" if not escrita or escrita == dia_da_semana(d) else f" Não foi {escrita}: releia o dia ou o ano."))
        if d < datetime.date(1582, 10, 15):
            print("A conta é pelo calendário antigo, que valia antes de 15/10/1582.")
        return
    m = re.search(r"\b(\d{1,2})[/.-](\d{1,2})\b", pedido)
    dia, mes = map(int, m.groups()) if m else next(((x["dia"], x["mes"]) for x in achadas if "mes" in x), (0, 0))
    if not escrita or not valida(dia, mes, 2000):
        sys.exit('Diga a data inteira (12/02/1787), ou o dia da semana e o dia do mês (segunda 12/02), com --de e --ate.')
    if o.ate < o.de or o.ate - o.de > 300:
        sys.exit("O período vai de --de até --ate, com até 300 anos.")
    anos = anos_em_que_foi(escrita, dia, mes, o.de, o.ate)
    print(f"{dia:02}/{mes:02} foi {escrita} em: {', '.join(map(str, anos)) or 'nenhum ano deste período'}.")
    print("A conta escolhe entre anos próximos. Não acha o ano sozinha: o mesmo dia costuma voltar a cada 5, 6 ou 11 anos.")


def cmd_festa(o):
    pedido = " ".join(o.qual)
    ano = re.search(r"\b(1[4-9]\d\d|20\d\d)\b", pedido)
    m = None if ano else re.search(r"\b(\d{1,2})[/.-](\d{1,2})\b", pedido)
    nome = re.sub(r"[\d/.-]+", " ", pedido).strip()
    if ano and not nome:
        for n, d in festas(int(ano.group())).items():
            print(f"{d:%d/%m}  {dia_da_semana(d):<14} {n}")
    elif ano:
        festa, soma = acha_festa(nome)
        d = festas(int(ano.group()))[festa] + datetime.timedelta(soma)
        print(f"{'Véspera de ' if soma else ''}{festa}, {ano.group()}: {d:%d/%m/%Y}, {dia_da_semana(d)}.")
    elif m and nome:
        festa, soma = acha_festa(nome)
        dias = {a: festas(a)[festa] + datetime.timedelta(soma) for a in range(o.de, o.ate + 1)}
        anos = [a for a, d in dias.items() if (d.day, d.month) == (int(m[1]), int(m[2]))]
        print(f"{'Véspera de ' if soma else ''}{festa} em {int(m[1]):02}/{int(m[2]):02}: {', '.join(map(str, anos)) or 'nenhum ano deste período'}.")
    else:
        sys.exit("Diga o ano (festa 1850), a festa e o ano (festa ramos 1850), ou a festa e o dia (festa páscoa 31/03).")


def cmd_converte(o):
    pedido = " ".join(o.data)
    if o.juliano:
        d = next((x["de"] for x in ler(pedido) if x["de"] and x["de"] == x["ate"]), None)
        if not d:
            sys.exit("Diga a data inteira, como 12/05/1880.")
        novo = juliano(d.day, d.month, d.year)
        print(f"{d:%d/%m/%Y} no calendário antigo é {novo:%d/%m/%Y} no nosso, {SEMANA[novo.weekday()]}. Anote as duas.")
        return
    d, japao = da_revolucao(pedido), do_japao(pedido)
    if d:
        print(f"{pedido}: {d:%d/%m/%Y}, {dia_da_semana(d)}.")
    elif japao:
        ano, mes, dia = japao
        if not mes:
            print(f"{pedido}: {ano}." + (" No ano da troca de imperador, o mesmo ano tem dois nomes." if ano in (1868, 1912, 1926, 1989, 2019) else ""))
        elif ano < 1873:
            print(f"{pedido}: {ano}, dia {dia} do mês {mes} do calendário antigo do Japão. O dia e o mês não batem com os nossos, e o fim daquele ano já pode ser janeiro ou fevereiro de {ano + 1}.")
        else:
            d = valida(dia, mes, ano)
            print(f"{pedido}: {d:%d/%m/%Y}, {dia_da_semana(d)}." if d else f"{pedido}: o dia {dia:02}/{mes:02}/{ano} não existe. Releia.")
    else:
        sys.exit("Não reconheci o calendário. Exemplos: \"3 floréal an 11\", \"Showa 5\", ou 12/05/1880 --juliano.")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(required=True, metavar="o que fazer")
    p = sub.add_parser("ler", help="as datas de um texto antigo")
    p.add_argument("texto", help="o texto, ou o arquivo .txt com a transcrição")
    p.add_argument("--do-papel", help="a data do papel, quando o texto só diz \"do corrente\" ou \"do dito anno\"")
    p.set_defaults(faz=cmd_ler)
    p = sub.add_parser("idade", help="entre que dias nasceu quem tinha tal idade em tal papel")
    p.add_argument("papeis", nargs="+", help="DATA:IDADE, um para cada papel. Exemplos: 12/05/1870:45  1882:60  \"20/05/1880:2 meses\"")
    p.set_defaults(faz=cmd_idade)
    p = sub.add_parser("semana", help="em que dia da semana caiu, ou em que anos ele cai naquele dia")
    p.add_argument("quando", nargs="+", help="12/02/1787, ou segunda 12/02")
    p.add_argument("--de", type=int, default=1700, help="primeiro ano (1700)")
    p.add_argument("--ate", type=int, default=1950, help="último ano (1950)")
    p.set_defaults(faz=cmd_semana)
    p = sub.add_parser("festa", help="o dia das festas da igreja em um ano")
    p.add_argument("qual", nargs="+", help="1850, ou \"domingo de Ramos\" 1850, ou páscoa 31/03")
    p.add_argument("--de", type=int, default=1700, help="primeiro ano (1700)")
    p.add_argument("--ate", type=int, default=1950, help="último ano (1950)")
    p.set_defaults(faz=cmd_festa)
    p = sub.add_parser("converte", help="data de outro calendário: Revolução Francesa, Japão, Rússia")
    p.add_argument("data", nargs="+", help="\"3 floréal an 11\", \"Showa 5\", \"明治37年5月12日\", ou 12/05/1880 com --juliano")
    p.add_argument("--juliano", action="store_true", help="a data está no calendário antigo, usado na Rússia até 1918")
    p.set_defaults(faz=cmd_converte)
    o = ap.parse_args(argv)
    o.faz(o)


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
