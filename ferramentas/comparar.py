#!/usr/bin/env python3
"""Põe a sua árvore ao lado de outra: a do primo, a do MyHeritage, a do Geni, uma versão antiga da sua.

  python3 ferramentas/comparar.py primo.ged                          com a sua árvore, em minha-familia/arvore/dados
  python3 ferramentas/comparar.py primo.ged --pessoa "Bento Jatobá"  só o que toca nesta pessoa
  python3 ferramentas/comparar.py primo.ged --com outra.ged          duas quaisquer: arquivo .ged, pasta de dados ou nomes.csv
  python3 ferramentas/comparar.py em-outubro.ged --versao            a mesma árvore em outro dia: o que entrou, mudou e saiu de lá para cá

Diz quem é a mesma pessoa nas duas e por quê, o que só a outra tem, e onde as duas discordam. Nome igual não basta: ele pede
data, pai, mãe, cônjuge ou filho que combinem, e o que fica no meio do caminho vai para "talvez". Se as duas trazem o código
do FamilySearch, é ele que decide. Ainda não montou a árvore? Ele usa a lista de nomes, minha-familia/nomes.csv.

Árvore dos outros é pista. Antes de pôr na sua, pergunte de que papel saiu. Gente viva não aparece, de nenhum dos dois lados.
Não muda nenhum arquivo e não acessa a internet.
"""
import argparse
import datetime
import functools
import re
import sys
import tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
sys.path.insert(0, str(AQUI / "arvore"))
import buscas  # noqa: E402
import gedcom  # noqa: E402
import monta  # noqa: E402
import nomes  # noqa: E402

DADOS = AQUI.parent / "minha-familia" / "arvore" / "dados"
HOJE = datetime.date.today().year
# "de Jesus" e "dos Santos" não separam ninguém: quase toda família tem uma Maria de Jesus
DEVOCAO = set(map(buscas.som, "jesus santos espirito santo sacramento nascimento".split()))
# já "Maria da Conceição" e "Maria do Rosário" são duas irmãs: aqui o segundo nome vale como prenome
SEGUNDO = set(map(buscas.som, "conceicao rosario dores anjos carmo gloria penha gracas luz socorro encarnacao".split()))


@functools.lru_cache(maxsize=None)
def chave(nome):
    """(prenomes, sobrenomes) pelo som: Manoel e Manuel, Jathobá e Jatobá são o mesmo."""
    p = nomes.palavras(nome)
    while len(p) > 1 and p[-1] in gedcom.SUFIXOS_NOME:
        p = p[:-1]
    s, n = [buscas.som(x) for x in p], 1
    while n < len(s) and (s[n].startswith("=") or s[n] in SEGUNDO):  # o som de prenome conhecido começa com "="
        n += 1
    return tuple(s[:n]), tuple(x for x in s[n:] if x not in DEVOCAO and not x.startswith("="))


def bate(a, b):
    """Duas listas de chaves são da mesma pessoa? 3: nome e sobrenome. 2: um dos sobrenomes. 1: um dos dois não tem sobrenome. 0: não."""
    melhor = 0
    for pa, sa in a:
        for pb, sb in b:
            if not pa or not pb or not (set(pa) <= set(pb) or set(pb) <= set(pa)):  # Maria Rita e Maria Clara são duas
                continue
            x, y = set(sa), set(sb)
            nota = (3 if x <= y or y <= x or sa[-1] == sb[-1] else 2) if x & y else 1 if not x or not y else 0
            melhor = max(melhor, nota if pa[0] == pb[0] else nota - 1 if nota > 1 else 0)  # "Maria Rita" que assina só "Rita"
    return melhor


def da_lista(caminho):
    """nomes.csv em formato GEDCOM. Pais e cônjuge ali são só nomes: ligam à linha de quem tem o nome e a idade certos."""
    linhas = [x for x in nomes.ler(caminho) if x["tipo"] != "não é"]
    por_nome, saida, familias, soltos = {}, ["0 HEAD"], {}, {}
    for n, x in enumerate(linhas):
        por_nome.setdefault(nomes.limpo(x["nome"]), []).append(n)

    def quando_nasceu(n):  # "1850", "c1850" ou "12/05/1850"
        achado = re.search(r"\d{4}", linhas[n]["nasceu"])
        return int(achado.group()) if achado else None

    def pessoa(nome, de_quem, cabe):
        """O número de quem tem este nome e passa em `cabe`. Ninguém, ou mais de um? Fica só o nome."""
        servem = [n for n in por_nome.get(nomes.limpo(nome), []) if n != de_quem and cabe(quando_nasceu(n))]
        return f"@L{servem[0]}@" if len(servem) == 1 else soltos.setdefault(nomes.limpo(nome), (f"@S{len(soltos)}@", nome))[0]

    def mulher(k, nome):
        sexo = linhas[int(k[2:-1])]["sexo"] if k[1] == "L" else ""
        return sexo == "F" if sexo else (nomes.palavras(nome) or ["?"])[0].endswith("a")
    for n, x in enumerate(linhas):
        saida += [f"0 @L{n}@ INDI"] + [f"1 NAME {y}" for y in [x["nome"], *nomes.partes(x["outras_formas"])]] + ([f"1 SEX {x['sexo']}"] if x["sexo"] else [])
        for tag, valor in (("BIRT", x["nasceu"]), ("DEAT", x["morreu"])):
            quando = gedcom.para_data_ged(texto=re.sub(r"^c\.? ?(?=\d{4})", "por volta de ", valor))
            saida += [f"1 {tag}" + ("" if quando else " Y")] + ([f"2 DATE {quando}"] if quando else []) if quando or tag == "DEAT" else []  # na lista só entra falecido
        nasceu, casal = quando_nasceu(n), [None, None]
        for nome in nomes.partes(x["pais"])[:2]:
            k = pessoa(nome, n, lambda v: not v or not nasceu or 12 <= nasceu - v <= 80)
            casal[mulher(k, nome)] = k
        if any(casal):
            familias.setdefault(tuple(casal), []).append(f"@L{n}@")
        for nome in nomes.partes(x["conjuge"]):
            par = [f"@L{n}@", pessoa(nome, n, lambda v: not v or not nasceu or abs(nasceu - v) <= 40)]
            familias.setdefault(tuple(par[::-1] if x["sexo"] == "F" or not x["sexo"] and mulher(par[0], x["nome"]) else par), [])
    for k, nome in soltos.values():
        saida += [f"0 {k} INDI", f"1 NAME {nome}"]
    for n, ((h, w), filhos) in enumerate(familias.items()):
        saida += [f"0 @F{n}@ FAM"] + ([f"1 HUSB {h}"] if h else []) + ([f"1 WIFE {w}"] if w else []) + [f"1 CHIL {k}" for k in filhos]
    return "\n".join(saida)


class Arvore:
    """Uma árvore, venha de um .ged, da pasta de dados ou da lista de nomes: pessoas, com pai, mãe, cônjuges e filhos já ligados."""

    def __init__(self, caminho, hoje=HOJE):
        self.caminho = Path(caminho)
        codigos = {}
        if self.caminho.is_dir():
            codigos = {f"@I{x.get('pos')}@": x.get("id") for x in monta.fichas(monta.le(self.caminho, "pessoas.json", "pessoas", [], obrigatorio=True), "pessoas", "pessoas.json", []) if x.get("id")}
            with tempfile.TemporaryDirectory() as t:
                gedcom.exportar(self.caminho, Path(t) / "a.ged", sem_vivos=True, hoje=hoje)
                texto = (Path(t) / "a.ged").read_text("utf-8")
        elif self.caminho.suffix.lower() == ".csv" and self.caminho.is_file():
            texto = da_lista(self.caminho)
        elif self.caminho.is_file():
            texto = gedcom.decodificar_gedcom(self.caminho.read_bytes())
        else:
            sys.exit(f"Não achei {caminho}.")
        self.p, familias, _ = gedcom.parse_gedcom(texto)
        dono = None
        for linha in texto.splitlines():  # cada programa guarda o código do FamilySearch com um nome de campo: vale o formato dele
            inicio = re.match(r"\s*0 (?:(@[^@]+@) INDI)?", linha)
            dono = inicio[1] if inicio else dono
            c = re.fullmatch(r"\s*[1-9] \w+ ([A-Z0-9]{4}-[A-Z0-9]{3,4})\s*", linha)
            if dono and c:
                codigos.setdefault(dono, c[1])
        if not self.p:
            sys.exit(f"{caminho} não tem ninguém. É um arquivo GEDCOM, ou a pasta com pessoas.json?")
        for x in self.p.values():
            x.update(codigo=codigos.get(x["id"]), pai=None, mae=None, conjuges=[], filhos=[], casou={}, nomes=[x["nome"], *x["outros_nomes"]])
        for f in familias.values():
            casal = [q for q in (f["husb"], f["wife"]) if q in self.p]
            for k in filter(self.p.__contains__, f["chil"]):
                self.p[k]["pai"], self.p[k]["mae"] = self.p[k]["pai"] or (f["husb"] if f["husb"] in self.p else None), self.p[k]["mae"] or (f["wife"] if f["wife"] in self.p else None)
                for q in casal:
                    self.p[q]["filhos"].append(k)
            if len(casal) == 2:
                for q, par in (casal, casal[::-1]):
                    self.p[q]["conjuges"].append(par)
                    self.p[q]["casou"][par] = f["casamento"]
        for x in self.p.values():
            x["chaves"] = [chave(n) for n in x["nomes"]]
        for x in self.p.values():
            if x["sexo"] == "F":  # "Rita Jatobá", mulher de Bento Jatobá: o sobrenome é dele, e não prova nem derruba
                dele = {s for q in x["conjuges"] for _, sobrenomes in map(chave, self.p[q]["nomes"]) for s in sobrenomes}
                x["chaves"] = [(p, tuple(s for s in sobrenomes if s not in dele)) for p, sobrenomes in x["chaves"]]
        self.vivas = {k for k, x in self.p.items() if x["nome"] == monta.ESCONDIDO or gedcom._pessoa_viva(x, self.p, familias, hoje)}

    def mortos(self):
        return [k for k in self.p if k not in self.vivas]

    def acima(self, k):
        """Quantos antepassados mortos há acima desta pessoa."""
        vistos, fila = set(), [k]
        while fila:
            x = self.p[fila.pop()]
            for q in (x["pai"], x["mae"]):
                if q and q not in vistos and q not in self.vivas:
                    vistos.add(q)
                    fila.append(q)
        return len(vistos)


def ano(ev):
    return (ev or {}).get("ano")


def longe(a, b):
    """Quantos anos separam dois eventos. None quando um dos dois não tem data."""
    return abs(ano(a) - ano(b)) if ano(a) and ano(b) else None


def razoes(a, x, b, y):
    """(pontos, [o que combina], [o que não combina]) para x, da árvore a, ser y, da árvore b."""
    p, q = a.p[x], b.p[y]
    pontos, sim, nao = bate(p["chaves"], q["chaves"]), [], []
    if not pontos or p["sexo"] and q["sexo"] and p["sexo"] != q["sexo"]:
        return 0, [], []
    for campo, titulo in (("nasc", "nascimento"), ("morte", "morte")):
        e, f = p[campo], q[campo]
        d = longe(e, f)
        if d is not None:
            dia = d == 0 and e["data"] and e["data"] == f["data"] and len(e["data"]) == 10
            pontos += 5 if dia else 3 if d <= 1 else 1 if d <= 5 else -2 if d <= 12 else -6
            (sim if d <= 1 else nao if d > 5 else []).append(f"dia {'da' if campo == 'morte' else 'do'} {titulo}" if dia else titulo)
    for campo, titulo in (("pai", "pai"), ("mae", "mãe")):
        if p[campo] and q[campo]:
            n = bate(a.p[p[campo]]["chaves"], b.p[q[campo]]["chaves"])
            pontos += {3: 3, 2: 3, 1: 1, 0: -3}[n]
            (sim if n > 1 else nao if not n else []).append(titulo)
    for campo, titulo in (("conjuges", "cônjuge"), ("filhos", "filho")):
        n = sum(any(bate(a.p[i]["chaves"], b.p[j]["chaves"]) > 1 for j in q[campo]) for i in p[campo])
        if n:
            pontos += 3 if campo == "conjuges" or n > 1 else 2
            sim.append(titulo)
    return pontos, sim, nao


def mesmos_numeros(a, b):
    """Duas exportações do mesmo programa costumam repetir o número de cada pessoa. Só vale se a maioria dos nomes bate."""
    comuns = [k for k in a.mortos() if k in b.p and k not in b.vivas]
    batem = sum(bate(a.p[k]["chaves"], b.p[k]["chaves"]) > 0 for k in comuns)
    return comuns if comuns and batem >= 0.7 * len(comuns) else []


def casa(a, b, versao=False):
    """{pessoa de a: (pessoa de b, [o que combina])} de quem é o mesmo nas duas, e [(x, y, sim, não)] de quem talvez seja."""
    por_nome, notas, melhor = {}, {}, {}
    for y in b.mortos():
        for prenomes, sobrenomes in b.p[y]["chaves"]:
            for s in prenomes:
                for z in {*sobrenomes, "" if sobrenomes else "só o prenome", "todos"}:
                    por_nome.setdefault((s, z), set()).add(y)
    for x in a.mortos():
        servem = set()
        for prenomes, sobrenomes in a.p[x]["chaves"]:
            for s in prenomes:
                for z in (*sobrenomes, "só o prenome") if sobrenomes else ("todos",):
                    servem |= por_nome.get((s, z), set())
        for y in servem:
            pontos, sim, nao = razoes(a, x, b, y)
            if pontos >= 4 and sim:
                notas[x, y] = pontos, sim, nao
                for k in (("a", x), ("b", y)):
                    melhor[k] = sorted([*melhor.get(k, []), pontos])[-2:]

    def unica(x, y):  # é a melhor dos dois lados, e a segunda fica longe
        return all(m[-1] == notas[x, y][0] and (len(m) < 2 or m[-1] - m[-2] >= 3) for m in (melhor["a", x], melhor["b", y]))

    def irmaos(x, y):  # morria um filho, e o seguinte ganhava o nome: pai e mãe iguais não bastam se o nascimento é outro
        return set(notas[x, y][1]) <= {"pai", "mãe"} and (longe(a.p[x]["nasc"], b.p[y]["nasc"]) or 0) > 1
    pares, usados, fila = {}, set(), []

    def junta(x, y, sim):
        if x not in pares and y not in usados:
            pares[x] = y, sim
            usados.add(y)
            fila.append(x)

    do_codigo = {b.p[y]["codigo"]: y for y in b.mortos() if b.p[y]["codigo"]}
    for x in a.mortos():
        if a.p[x]["codigo"] in do_codigo:
            junta(x, do_codigo[a.p[x]["codigo"]], ["código do FamilySearch"])
    for x in mesmos_numeros(a, b) if versao else []:
        junta(x, x, ["o número no arquivo"])
    for (x, y), (_, sim, nao) in notas.items():
        # o nome, mais duas coisas que combinam (ou o mesmo dia), e nada contra: é a mesma pessoa
        if (len(sim) > 1 or sim[0].startswith("dia ")) and not nao and bate(a.p[x]["chaves"], b.p[y]["chaves"]) > 1 and unica(x, y) and not irmaos(x, y):
            junta(x, y, sim)
    while fila:  # e os pais, o cônjuge e os filhos de quem já se achou, mesmo com o nome pela metade
        x = fila.pop()
        p, q = a.p[x], b.p[pares[x][0]]
        perto = [("pai de", [p["pai"]], [q["pai"]]), ("mãe de", [p["mae"]], [q["mae"]]), ("cônjuge de", p["conjuges"], q["conjuges"]), ("filho de", p["filhos"], q["filhos"])]
        for titulo, daqui, de_la in perto:
            for i in daqui:
                if not i or i in pares or i in a.vivas:
                    continue
                servem = []
                for j in de_la:
                    if not j or j in usados or j in b.vivas or not bate(a.p[i]["chaves"], b.p[j]["chaves"]):
                        continue
                    d = max((v for v in (longe(a.p[i][e], b.p[j][e]) for e in ("nasc", "morte")) if v is not None), default=None)
                    # pai, mãe e cônjuge só há um. Filho de nome parecido pode ser outro irmão: o prenome tem que ser igual, e a data, perto
                    if (d or 0) <= 12 if titulo != "filho de" else (d or 0) <= 2 and {n for n, _ in a.p[i]["chaves"]} & {n for n, _ in b.p[j]["chaves"]}:
                        servem.append((5 if d is None else d, j))
                servem.sort()
                if servem and (len(servem) == 1 or servem[1][0] - servem[0][0] > 2):
                    junta(i, servem[0][1], [f"{titulo} {p['nome']}"])
    talvez = [(x, y, sim, nao) for (x, y), (_, sim, nao) in sorted(notas.items(), key=lambda n: -n[1][0]) if x not in pares and y not in usados]
    return pares, talvez


def data(ev):
    """A data como se lê. Batismo e enterro são ditos, porque não são o nascimento nem a morte."""
    tipo = {"CHR": " (batismo)", "BAPM": " (batismo)", "BURI": " (enterro)"}.get((ev or {}).get("tag"), "")
    return ((ev or {}).get("texto") or "") + tipo


def mesma_data(p, q):
    """"igual", "mais" (q diz mais), "menos" (p diz mais) ou "não" (as duas não podem estar certas)."""
    if not ano(p) or not ano(q):
        return "mais" if ano(q) else "menos" if ano(p) else "igual"
    solta = [bool(re.search(r"volta|antes|depois|entre", e["texto"])) for e in (p, q)]
    if any(solta):
        return "não" if longe(p, q) > 5 else "igual" if all(solta) else "menos" if solta[1] else "mais"
    a, b = p["data"] or "", q["data"] or ""  # "" quando só há o ano; "05/1850" quando falta o dia
    if ano(p) != ano(q) or not (a.endswith(b) or b.endswith(a)):
        return "não"
    return "igual" if a == b else "mais" if len(b) > len(a) else "menos"


def mesmo_lugar(a, b):
    """Um pode vir com mais detalhe que o outro: basta o primeiro nome de um estar no outro."""
    pais = {"", "brasil", "brazil", "portugal", "italia", "italy", "espanha", "spain", "alemanha", "germany"}
    x, y = ([p for p in map(nomes.limpo, s.split(",")) if p not in pais] for s in (a, b))
    return not x or not y or x[0] in y or y[0] in x


def rotulo(arvore, k):
    p = arvore.p[k]
    n, m = ano(p["nasc"]), ano(p["morte"])
    return p["nome"] + (f" ({n or '?'} a {m or '?'})" if n or m else "")


def diferencas(a, b, pares, lados=("na sua", "na outra")):
    """(o que só b tem, onde as duas discordam): listas de (peso, pessoa de a, texto). O peso 0 é um pai ou uma mãe."""
    aqui, la = lados
    so_b, briga, citados = [], [], set()
    volta, casais = {y: x for x, (y, _) in pares.items()}, set()
    for x, (y, _) in pares.items():
        c, d = a.p[x]["codigo"], b.p[y]["codigo"]
        if not bate(a.p[x]["chaves"], b.p[y]["chaves"]):
            briga.append((0, x, f"o nome: {aqui}, {a.p[x]['nome']}; {la}, {b.p[y]['nome']}"))
        if c and d and c != d:
            briga.append((1, x, f"código do FamilySearch: {aqui}, {c}; {la}, {d}. Uma das fichas pode ter sido unida a outra"))
        for campo, titulo in (("pai", "o pai"), ("mae", "a mãe")):
            i, j = a.p[x][campo], b.p[y][campo]
            if j and j not in b.vivas and not i:
                n = b.acima(j)
                so_b.append((0, x, f"{titulo}: {rotulo(b, j)}" + (f", e mais {n} acima" if n else "")))
                citados.add(j)
            elif i and j and i not in a.vivas and j not in b.vivas and pares.get(i, (None,))[0] != j:
                briga.append((0, x, f"{titulo}: {aqui}, {rotulo(a, i)}; {la}, {rotulo(b, j)}"))
                citados.add(j)
    for x, (y, _) in pares.items():
        p, q = a.p[x], b.p[y]
        for campo, titulo, trocado, do in (("nasc", "nascimento", ("CHR", "BAPM"), "do nascimento"), ("morte", "morte", ("BURI",), "da morte")):
            e, f = p[campo], q[campo]
            r = mesma_data(e, f)
            if r == "não" and ((e["tag"] in trocado) != (f["tag"] in trocado)) and longe(e, f) <= 1:  # o batismo de um lado, o nascimento do outro
                so_b.append((1, x, f"{titulo}: {data(f)} ({aqui}, {data(e)})"))
            elif r == "não":
                briga.append((1 if longe(e, f) > 5 else 2, x, f"{titulo}: {aqui}, {data(e)}; {la}, {data(f)}"))
            elif r == "mais":
                so_b.append((1, x, f"{titulo}: {data(f)}" + (f" ({aqui}, {data(e)})" if ano(e) else "")))
            onde, onde_la = (e or {}).get("lugar") or "", (f or {}).get("lugar") or ""
            if onde_la and not onde:
                so_b.append((2, x, f"lugar {do}: {onde_la}"))
            elif not mesmo_lugar(onde, onde_la):
                briga.append((2, x, f"lugar {do}: {aqui}, {onde}; {la}, {onde_la}"))
        for j in q["conjuges"]:
            i = volta.get(j)
            if i in p["casou"] and (j, y) not in casais:
                casais.add((y, j))
                e, f = p["casou"][i], q["casou"][j]
                r = mesma_data(e, f)
                if r in ("mais", "não"):
                    (so_b if r == "mais" else briga).append((1 if r == "mais" or longe(e, f) > 5 else 2, x, f"casamento com {a.p[i]['nome']}: " + (f"{aqui}, {data(e)}; {la}, {data(f)}" if r == "não" else data(f) + (f" ({aqui}, {data(e)})" if ano(e) else ""))))
                if (f or {}).get("lugar") and not (e or {}).get("lugar"):
                    so_b.append((2, x, f"lugar do casamento com {a.p[i]['nome']}: {f['lugar']}"))
        tem = {nomes.limpo(n) for n in p["nomes"]}
        for n in q["nomes"]:
            if nomes.limpo(n) not in tem and bate(p["chaves"], q["chaves"]):
                so_b.append((2, x, f"outra forma do nome: {n}"))
        for campo, titulo in (("conjuges", "cônjuge"), ("filhos", "filho")):
            for j in q[campo]:
                if j not in b.vivas and j not in volta and j not in citados:
                    so_b.append((3, x, f"{'filha' if titulo == 'filho' and b.p[j]['sexo'] == 'F' else titulo}: {rotulo(b, j)}"))
                    if campo == "filhos":
                        citados.add(j)  # aparece no pai: não precisa repetir na mãe
    return so_b, briga


def conta(n, um, varios):
    return f"{n} {um if n == 1 else varios}"


def mostra(titulo, itens, arvore, maximo):
    """Uma pessoa por vez, com o que há dela. Quem ganha um pai ou uma mãe vem primeiro."""
    dela = {}
    for peso, x, texto in sorted(itens, key=lambda i: i[0]):
        dela.setdefault(x, []).append(texto)
    if dela:
        print(f"\n{titulo}: {len(itens)}")
    for x, textos in list(dela.items())[:maximo]:
        print(f"  {rotulo(arvore, x)}")
        for texto in textos:
            print(f"      {texto}")
    if len(dela) > maximo:
        print(f"  e mais {conta(len(dela) - maximo, 'pessoa', 'pessoas')} (use --max)")


def falecidos(arvore):
    n = len(arvore.vivas)
    return conta(len(arvore.mortos()), "falecido", "falecidos") + (f" (e {n} que {'podem estar vivos' if n > 1 else 'pode estar vivo'}, sem nome aqui)" if n else "")


def mostra_versoes(antes, agora, maximo):
    pares, _ = casa(antes, agora, versao=True)
    volta = {y: (x, sim) for x, (y, sim) in pares.items()}
    entrou, mudou = diferencas(antes, agora, pares, ("antes", "agora"))
    saiu, _ = diferencas(agora, antes, volta, ("agora", "antes"))
    gente, foi = [y for y in agora.mortos() if y not in volta], [x for x in antes.mortos() if x not in pares]
    print(f"Antes, {falecidos(antes)}. Agora, {falecidos(agora)}.")
    for titulo, arvore, quem in (("GENTE QUE ENTROU", agora, gente), ("GENTE QUE SAIU", antes, foi)):
        if quem:
            print(f"\n{titulo}: {len(quem)}")
            for k in quem[:maximo]:
                filho = next((f"mãe de {rotulo(arvore, f)}" if arvore.p[f]["mae"] == k else f"pai de {rotulo(arvore, f)}" for f in arvore.p[k]["filhos"] if f not in arvore.vivas), "")
                pai = next((f"{'filha' if arvore.p[k]['sexo'] == 'F' else 'filho'} de {rotulo(arvore, q)}" for q in (arvore.p[k]["pai"], arvore.p[k]["mae"]) if q and q not in arvore.vivas), "")
                print(f"  {rotulo(arvore, k)}" + (f", {filho or pai}" if filho or pai else ""))
            if len(quem) > maximo:
                print(f"  e mais {conta(len(quem) - maximo, 'pessoa', 'pessoas')} (use --max)")
    mostra("ENTROU", entrou, antes, maximo)
    mostra("MUDOU", mudou, antes, maximo)
    mostra("SAIU", saiu, agora, maximo)
    if not (gente or foi or entrou or mudou or saiu):
        print("Nada mudou.")
    elif foi or saiu or mudou:
        print("\nO que mudou ou saiu sem você saber? Veja de que papel vinha antes de pôr de volta.")


def main(argv=None, hoje=HOJE):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("outra", help="a outra árvore: arquivo .ged ou pasta de dados")
    ap.add_argument("--com", default=str(DADOS if DADOS.is_dir() or not nomes.LISTA.is_file() else nomes.LISTA), help="a sua (padrão: minha-familia/arvore/dados ou, sem ela, nomes.csv)")
    ap.add_argument("--pessoa", help="só o que toca nesta pessoa, pelo nome")
    ap.add_argument("--max", type=int, default=20, help="quantas linhas mostrar de cada lista (20)")
    ap.add_argument("--pares", action="store_true", help="mostra quem é quem nas duas, e o que combina")
    ap.add_argument("--versao", action="store_true", help="a outra é a mesma árvore, em um dia mais antigo")
    o = ap.parse_args(argv)
    a, b = Arvore(o.com, hoje), Arvore(o.outra, hoje)
    if o.versao:
        return mostra_versoes(b, a, o.max)
    pares, talvez = casa(a, b)
    so_b, briga = diferencas(a, b, pares)
    so_a = len(diferencas(b, a, {y: (x, sim) for x, (y, sim) in pares.items()})[0])
    if o.pessoa:
        dela = {x for x in a.mortos() if bate([chave(o.pessoa)], a.p[x]["chaves"]) > 1 or nomes.limpo(o.pessoa) in nomes.limpo(a.p[x]["nome"])}
        if not dela:
            sys.exit(f"Não achei {o.pessoa} na sua árvore, entre os falecidos.")
        so_b, briga, talvez = [i for i in so_b if i[1] in dela], [i for i in briga if i[1] in dela], [i for i in talvez if i[0] in dela]
        for x in sorted(dela):
            if x not in pares and x not in {i[0] for i in talvez}:
                print(f"{rotulo(a, x)}: não achei na outra.")
    else:
        print(f"Na sua, {falecidos(a)}. Na outra, {falecidos(b)}. As mesmas pessoas: {len(pares)}.")
    if o.pares or o.pessoa:
        mostra("QUEM É QUEM", [(0, x, f"na outra, {rotulo(b, y)}. Combina: {', '.join(sim)}") for x, (y, sim) in pares.items() if not o.pessoa or x in dela], a, o.max)
    mostra("SÓ A OUTRA TEM", so_b, a, o.max)
    mostra("AS DUAS DISCORDAM", briga, a, o.max)
    mostra("TALVEZ SEJA A MESMA PESSOA", [(0, x, f"na outra, {rotulo(b, y)}. Combina: {', '.join(sim)}." + (f" Não combina: {', '.join(nao)}." if nao else "")) for x, y, sim, nao in talvez], a, o.max)
    if so_a and not o.pessoa:
        print(f"\nA sua tem {conta(so_a, 'informação', 'informações')} que a outra não tem. Dá para retribuir.")
    if so_b or briga:
        print("\nÁrvore dos outros é pista: pergunte de que papel saiu antes de pôr na sua.")


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
