#!/usr/bin/env python3
"""Lista as grafias prováveis de um nome em papel antigo e no índice.

O escrivão escrevia de ouvido, e a máquina erra por cima. O script troca o que
costuma ser trocado (s e z, i e y, letra dobrada, ph e f, c e q...) e devolve:
  1. as grafias com uma troca, da mais comum para a mais rara;
  2. buscas com curinga, para sites que aceitam "?" (uma letra) e "*" (várias);
  3. uma expressão regular que pega todas, para usar em buscar_texto.py.

Uso:
  python3 grafias.py Menezes
  python3 grafias.py Moraes --duas      (inclui duas trocas ao mesmo tempo)
"""
import argparse
import itertools
import re
import unicodedata

# (pedaço, trocas). Vale a primeira linha que casar, então o mais longo vem antes.
TROCAS = [
    (r"aens$|aes$|ais$", ["aes", "ais", "aens"]),
    (r"oens$|oes$|oez$", ["oes", "oens", "oez"]),
    (r"ao$|am$", ["ao", "am", "an"]),
    (r"(?:mp|m|n)(?=[çc]a[om]$)", ["n", "mp", "m", "nn"]),
    (r"es$|ez$", ["es", "ez", "is"]),
    (r"ph|ff|f", ["f", "ph", "ff"]),
    (r"pt|t(?=ista)", ["t", "pt", "tt", "th", "ct"]),
    (r"th|tt|ct|t", ["t", "th", "tt", "ct"]),
    (r"ch", ["ch", "x", "c"]),
    (r"qu", ["qu", "cu", "gu", "co"]),
    (r"sc(?=[eiy])", ["sc", "c", "s", "ss"]),
    (r"(?<=[aeiou])c(?=[eiy])", ["c", "s", "z", "ss", "sc"]),
    (r"ss|ç|c(?=[eiy])|s|z", ["s", "z", "ss", "c"]),
    (r"cc|c|k|q", ["c", "cc", "k", "q", "g"]),
    (r"g(?=[eiy])|j", ["g", "j", "i"]),
    (r"gu(?=[eiy])", ["gu", "g"]),
    (r"g", ["g", "q", "c"]),
    (r"x", ["x", "ch", "s"]),
    (r"ll|l", ["l", "ll", "r"]),
    (r"rr|r", ["r", "rr", "l"]),
    (r"nn|n", ["n", "nn", "m"]),
    (r"mm|m", ["m", "mm", "n"]),
    (r"pp|p", ["p", "pp"]),
    (r"dd|d", ["d", "dd"]),
    (r"ei?a(?=s?$)", ["eia", "ea", "eya"]),
    (r"y|i", ["i", "y", "e"]),
    (r"e[iy](?=[jrx])", ["ei", "ey", "e"]),
    (r"a[iy](?=x)", ["ai", "ay", "a"]),
    (r"e", ["e", "i"]),
    (r"ou", ["ou", "o", "oi", "u", "ov"]),
    (r"o", ["o", "u"]),
    (r"v|w", ["v", "w", "u", "b"]),
    (r"u", ["u", "o", "v"]),
    (r"b", ["b", "v"]),
    (r"h", ["h", ""]),
]
VOGAIS = tuple("aeiouy")  # antes delas o escrivão às vezes põe um H que não existe


def limpo(texto):
    """Minúsculas e sem acento, mas guarda o ç para saber que tem som de s."""
    fora = []
    for letra in texto.lower():
        if letra == "ç":
            fora.append("ç")
            continue
        fora += [c for c in unicodedata.normalize("NFD", letra) if not unicodedata.combining(c)]
    return "".join(fora)


def pedacos(nome):
    """Quebra o nome em pedaços: [(o que está escrito, [trocas])]."""
    nome, i, saida = limpo(nome), 0, []
    while i < len(nome):
        for padrao, trocas in TROCAS:
            m = re.compile(padrao).match(nome, i)
            if m and m.group():
                atual = "c" if m.group() == "ç" else m.group()
                # letra dobrada no começo do nome quase não existe; H que cai (troca vazia) existe
                saida.append((atual, [t for t in trocas if t != atual and (i or not t or t[:1] != t[1:2])]))
                i = m.end()
                break
        else:
            saida.append((nome[i], []))
            i += 1
    return saida


def peso(pedaco):
    """Quanto menor, mais comum é a troca: som de s, i e y, finais em es e ais."""
    if pedaco in ("s", "ss", "z", "c", "es", "ez", "aes", "ais", "aens", "oes", "oens", "i", "y", "ph", "th"):
        return 0
    return 2 if pedaco in ("e", "o", "u") else 1


def variantes(nome, duas=False):
    p = pedacos(nome)
    base = [x for x, _ in p]
    vistos, saida = {"".join(base)}, []
    # Primeiro a troca mais comum de cada pedaço, depois a segunda mais comum...
    uma = sorted(
        ((ordem, i, t) for i, (_, ts) in enumerate(p) for ordem, t in enumerate(ts)),
        key=lambda x: (x[0] + peso(base[x[1]]), x[1]),
    )
    grupos = [[(i, t)] for _, i, t in uma]
    if duas:
        comuns = [(i, t) for ordem, i, t in uma if ordem == 0]
        grupos += [list(par) for par in itertools.combinations(comuns, 2) if par[0][0] != par[1][0]]
    for grupo in grupos:
        novo = list(base)
        for i, t in grupo:
            novo[i] = t
        novo = "".join(novo)
        if novo not in vistos:
            vistos.add(novo)
            saida.append(novo)
    if base and base[0] in VOGAIS:
        saida.append("h" + "".join(base))  # "Hermida" por "Ermida": é a mais rara, vai no fim
    return saida


def curingas(nome):
    """Uma busca por letra duvidosa. Mantém ao menos três letras certas."""
    p, saida = pedacos(nome), []
    for i, (atual, trocas) in enumerate(p):
        if not trocas or i == 0:
            continue
        # um "?" por letra do pedaço: "gom??" acha Gomes e Gomez, e "gom?" não acha nenhum dos dois
        sinal = "?" * len(atual) if all(len(t) == len(atual) for t in trocas[:2]) else "*"
        novo = "".join(sinal if j == i else x for j, (x, _) in enumerate(p))
        if len(re.sub(r"[?*]", "", novo)) >= 3 and novo not in saida:
            saida.append(novo)
    return saida


def expressao(nome):
    """Pega o nome certo e qualquer mistura das trocas, em texto sem acento."""
    p = pedacos(nome)
    return ("h?" if p and p[0][0] in VOGAIS else "") + "".join(
        re.escape(a) if not ts else "(?:" + "|".join(re.escape(x) for x in [a, *ts] if x) + ")" + ("?" if "" in ts else "")
        for a, ts in p
    )


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("nome", nargs="+", help="um ou mais nomes ou sobrenomes")
    ap.add_argument("--duas", action="store_true", help="inclui duas trocas ao mesmo tempo")
    ap.add_argument("--max", type=int, default=40, help="quantas grafias mostrar (padrão: 40)")
    args = ap.parse_args()
    for nome in args.nome:
        v = variantes(nome, args.duas)
        print(f"\n{nome}")
        print("  Grafias:  " + ", ".join(x.capitalize() for x in v[: args.max]) + (" ..." if len(v) > args.max else ""))
        print("  Curinga:  " + ", ".join(x.capitalize() for x in curingas(nome)))
        print("  Regex:    " + expressao(nome))
    print("\nTeste também: o sobrenome no lugar do nome, nome parecido no lugar do certo,")
    print("com e sem 'de', 'da', 'dos', e só o primeiro nome com o dos pais.")


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
