#!/usr/bin/env python3
"""Lê um GEDCOM sem alterá-lo.

  gedcom.py pessoas  ARQ [termo]          ids e nomes, para achar a raiz
  gedcom.py auditar  ARQ --raiz ID        elos, rótulos, fontes, datas e campos errados
  gedcom.py comparar ANTIGO NOVO          diferenças pessoa por pessoa

Pessoas possivelmente vivas aparecem só pelo id; use --mostrar-vivos para ver os nomes
(a busca por termo em 'pessoas' mostra o nome achado).
O script mostra o que está anexado. Só abrir o registro diz se ele prova.
"""
import argparse, datetime, re, sys, unicodedata
from collections import defaultdict

HOJE = datetime.date.today().year
# do mais forte ao mais fraco
NIVEIS = [("provado", 5, r"provad[oa]s?|comprovad[oa]s?"), ("certo pela família", 4, r"certeza da fam[ií]lia"),
          ("provável", 3, r"prov[aá]ve(?:l|is)"), ("família", 2, r"mem[oó]ria da fam[ií]lia"), ("possível", 2, r"poss[ií]ve(?:l|is)"),
          ("em conflito", 1, r"em conflito"), ("pista", 1, r"pista"), ("não provado", 0, r"n[aã]o provad[oa]|sem apoio|em aberto")]
FORCA = {n: f for n, f, _ in NIVEIS}

class No:
    __slots__ = ("tag", "val", "id", "f")
    def __init__(s, tag, val="", id=None): s.tag, s.val, s.id, s.f = tag, val, id, []
    def todos(s, t): return [x for x in s.f if x.tag == t]
    def um(s, *ts):
        n = s
        for t in ts:
            n = next((x for x in n.f if x.tag == t), None)
            if n is None: return None
        return n
    def v(s, *ts):
        n = s.um(*ts); return n.val if n else ""
    def anda(s):
        for x in s.f:
            yield x; yield from x.anda()

def ler(arq):
    b = open(arq, "rb").read()
    if b[:2] in (b"\xff\xfe", b"\xfe\xff"): t = b.decode("utf-16")
    else:
        try: t = b.decode("utf-8-sig")
        except UnicodeDecodeError:
            t = b.decode("cp1252", "replace"); print("AVISO: arquivo não é UTF-8; acentos podem sair errados.\n")
    raiz = No("RAIZ"); pilha = [raiz]
    for l in t.splitlines():
        m = re.match(r"\s*(\d+)\s+(?:(@[^@]+@)\s+)?([A-Za-z0-9_]+)(?: (.*))?$", l)
        if not m:
            if l.strip() and len(pilha) > 1: pilha[-1].val += "\n" + l
            continue
        n = int(m[1]); tag = m[3].upper(); val = m[4] or ""
        if n + 1 > len(pilha): n = len(pilha) - 1
        del pilha[n + 1:]
        if tag in ("CONC", "CONT") and n: pilha[-1].val += ("\n" if tag == "CONT" else "") + val; continue
        x = No(tag, val, m[2]); pilha[-1].f.append(x); pilha.append(x)
    if not any(x.tag == "HEAD" for x in raiz.f): sys.exit("Não parece GEDCOM: falta a linha 0 HEAD.")
    return raiz

def anos(d): return [int(a) for a in re.findall(r"(?<!\d)(1[0-9]{3}|20[0-9]{2})(?!\d)", d or "")]

class Arvore:
    def __init__(s, arq):
        r = ler(arq)
        s.p = {x.id: x for x in r.f if x.tag == "INDI"}; s.fam = {x.id: x for x in r.f if x.tag == "FAM"}
        s.src = {x.id: x for x in r.f if x.tag == "SOUR"}; s.nota = {x.id: x for x in r.f if x.tag in ("NOTE", "SNOTE")}
        s.pais, s.filhos, s.famde = defaultdict(list), defaultdict(list), defaultdict(list)
        for fid, f in s.fam.items():
            for c in f.todos("CHIL"):
                s.famde[c.val].append(fid)
                for t in ("HUSB", "WIFE"):
                    for q in f.todos(t):
                        if q.val in s.p and c.val in s.p and q.val not in s.pais[c.val]: s.pais[c.val].append(q.val); s.filhos[q.val].append(c.val)
        s.vivo = {i: s._vivo(i) for i in s.p}
    def nome(s, i): return re.sub(r"\s+", " ", s.p[i].v("NAME").replace("/", " ")).strip() or "(sem nome)"
    def data(s, i, ev): return s.p[i].v(ev, "DATE")
    def _vivo(s, i):
        x = s.p[i]
        if x.um("DEAT") or x.um("BURI"): return False
        a = anos(x.v("BIRT", "DATE")) or anos(x.v("CHR", "DATE")) or anos(x.v("BAPM", "DATE"))
        if a: return HOJE - a[0] < 110
        # sem datas: morto se algum descendente nasceu há mais de 90 anos
        fila, vis = [i], set()
        while fila:
            q = fila.pop()
            for c in s.filhos.get(q, []):
                if c in vis: continue
                vis.add(c); fila.append(c)
                b = anos(s.p[c].v("BIRT", "DATE")) + anos(s.p[c].v("DEAT", "DATE"))
                if b and HOJE - min(b) > 90: return False
        return True
    def textos(s, i):
        out = []
        for x in s.p[i].anda():
            if x.tag == "NOTE": out.append(s.nota[x.val].val if x.val in s.nota else x.val)
            elif x.tag.startswith("_"): out.append(x.tag[1:] + ": " + x.val)
        return out
    def rotulo(s, i):
        """Só aceita rótulo declarado: 'Rótulo: x', 'Status: x' ou nota que comece por ele."""
        for t in s.textos(i):
            m = re.search(r"(?im)^\W*(?:r[oó]tulo|status|situa[cç][aã]o|confian[cç]a|prova|certeza|grau)[^:\n]{0,30}:\s*(.{1,40})", t)
            for trecho in ([m[1]] if m else []) + [t.strip()[:30]]:
                for n, _, p in sorted(NIVEIS, key=lambda z: z[1]):
                    if re.match(rf"(?i)\W*(?:{p})\b", trecho): return n
        return None
    def fontes(s, i):
        f = [x.val for x in s.p[i].anda() if x.tag == "SOUR"]
        for k in s.famde.get(i, []): f += [x.val for x in s.fam[k].anda() if x.tag == "SOUR"]
        return f

def ver(a, i, mostra): return f"{a.nome(i)} {i}" if mostra or not a.vivo[i] else f"[possivelmente viva] {i}"

def pessoas(a, termo, mostra):
    n = lambda z: "".join(c for c in unicodedata.normalize("NFKD", z.lower()) if not unicodedata.combining(c))
    for i in a.p:
        if not termo or n(termo) in n(a.nome(i)): print(ver(a, i, mostra or bool(termo)), "·", a.data(i, "BIRT") or "?", "-", a.data(i, "DEAT") or "?")

def auditar(a, raiz, mostra, lim):
    N = lambda i: ver(a, i, mostra)
    def lista(tit, ls, dica=""):
        print(f"\n## {tit}: {len(ls)}" + (f"\n{dica}" if dica and ls else ""))
        for l in ls[:lim]: print("- " + l)
        if len(ls) > lim: print(f"- ... e mais {len(ls) - lim} (use --limite)")
    print(f"{len(a.p)} pessoas · {len(a.fam)} famílias · {len(a.src)} fontes · {sum(a.vivo.values())} possivelmente vivas")
    if raiz not in a.p: sys.exit("Raiz não encontrada. Use 'pessoas ARQ termo' para achar o id.")
    # elos da linha direta: (filho, pai)
    ger, elos, fila = {raiz: 0}, [], [raiz]
    while fila:
        q = fila.pop(0)
        for p in a.pais.get(q, []):
            elos.append((q, p))
            if p not in ger: ger[p] = ger[q] + 1; fila.append(p)
    rot = {i: a.rotulo(i) for i in ger}; diretos = [i for i in ger if i != raiz]
    cont = defaultdict(int)
    for i in diretos: cont[rot[i] or "sem rótulo"] += 1
    print(f"Antepassados diretos: {len(diretos)} em {max(ger.values())} gerações · " + " · ".join(f"{k}: {v}" for k, v in cont.items()))
    if rot and not any(rot[i] for i in diretos): print("Nenhum rótulo reconhecido: a parte de elos fracos fica só com fontes. Leia as notas para saber como este arquivo marca a confiança.")
    acima = {}
    def sobe(i, vis=()):
        if i in acima: return acima[i]
        r = set()
        for p in a.pais.get(i, []):
            if p not in vis: r |= {p} | sobe(p, vis + (i,))
        acima[i] = r; return r
    sys.setrecursionlimit(10000)
    fr = []
    for c, p in elos:
        if rot[p] is None or FORCA[rot[p]] >= 5: continue
        fortes = [x for x in sobe(p) if rot.get(x) and FORCA[rot[x]] > FORCA[rot[p]]]
        if fortes: fr.append((len(fortes), c, p))
    fr.sort(key=lambda z: (-z[0] * (5 - FORCA[rot[z[2]]]), ger[z[2]]))  # pesa quantos dependem e quão fraco é
    lista("Elos fracos que sustentam rótulos mais fortes", [f"{N(p)} como pai/mãe de {N(c)}: {rot[p]}; {k} acima com rótulo mais forte" for k, c, p in fr],
          "O rótulo de quem está acima pode estar certo em si, mas a ligação até a raiz não passa do elo mais fraco.")
    sem = [(c, p) for c, p in elos if not a.fontes(p) and not a.fontes(c)]
    lista("'Provado' sem nenhuma fonte na ficha", [N(i) for i in diretos if rot[i] == "provado" and not a.fontes(i)], "O registro pode existir fora do arquivo. Procure antes de rebaixar.")
    lista("Elos sem fonte no filho, na família nem no pai/mãe", [f"{N(c)} <- {N(p)}" for c, p in sorted(sem, key=lambda z: ger[z[1]])])
    # datas
    imp = []
    def ex(i, ev):  # só anos sem qualificador ambíguo
        d = a.data(i, ev); y = anos(d)
        return y[0] if len(y) == 1 and not re.search(r"(?i)\b(bef|aft|abt|est|cal|bet|from|to)\b", d) else None
    for i in a.p:
        n, m = ex(i, "BIRT"), ex(i, "DEAT")
        if n and m and m < n: imp.append(f"{N(i)}: morte {m} antes do nascimento {n}")
        if n and m and m - n > 110: imp.append(f"{N(i)}: viveu {m - n} anos")
        for p in a.pais.get(i, []):
            pn, pm = ex(p, "BIRT"), ex(p, "DEAT"); mae = a.p[p].v("SEX") == "F"
            if n and pn and n - pn < 13: imp.append(f"{N(p)} tinha {n - pn} anos no nascimento de {N(i)}")
            if n and pn and n - pn > (52 if mae else 80): imp.append(f"{N(p)} tinha {n - pn} anos no nascimento de {N(i)}")
            if n and pm and n > pm + (0 if mae else 1): imp.append(f"{N(i)} nasceu em {n}, depois da morte de {N(p)} em {pm}")
        if i in sobe(i): imp.append(f"{N(i)}: aparece como antepassado de si mesmo")
        if len(a.famde.get(i, [])) > 1: imp.append(f"{N(i)}: ligado a mais de um casal de pais")
    lista("Datas e vínculos a conferir", imp)
    ruim = []
    for i in a.p:
        m = re.search(r"/([^/]*)/", a.p[i].v("NAME")); sn = m[1] if m else ""
        if re.search(r"[()\d?\"]|on-?line|(?i:\b(filho|neto|velho|moço|júnior|junior|viúva)\b)", sn): ruim.append(f"{N(i)}: sobrenome contém algo que talvez não seja sobrenome" + (f" ({sn})" if mostra or not a.vivo[i] else ""))
    lista("Campo de sobrenome a conferir", ruim)
    g = defaultdict(list)
    for i in a.p: g[(a.nome(i).lower())].append(i)
    lista("Nomes repetidos (duplicata ou homônimo?)", [f"{N(v[0])} = {', '.join(v[1:])}" for k, v in g.items() if len(v) > 1 and k != "(sem nome)"])
    usadas = {x.val for q in list(a.p.values()) + list(a.fam.values()) for x in q.anda() if x.tag == "SOUR"}
    lista("Fontes cadastradas e não ligadas a ninguém", [f"{i} {s.v('TITL')}" for i, s in a.src.items() if i not in usadas])
    if any(a.vivo.values()): print(f"\n## Privacidade\n{sum(a.vivo.values())} pessoas possivelmente vivas: " + ", ".join(i for i in a.p if a.vivo[i]) + "\nAvise: tire os dados delas de uma cópia antes de compartilhar ou publicar o arquivo.")
    print("\nO script não abre registros: confira cada ponto antes de mudar a árvore.")

def ficha(a, i):
    x = a.p[i]
    d = {"nome": a.nome(i), "pais": ", ".join(sorted(a.pais.get(i, []))), "rótulo": a.rotulo(i) or "", "fontes": ", ".join(sorted(set(a.fontes(i))))}
    for e in x.f:
        if e.um("DATE") or e.um("PLAC"): d[e.tag] = (d.get(e.tag, "") + " | " if e.tag in d else "") + f"{e.v('DATE')} {e.v('PLAC')}".strip()
    return d

def comparar(a, b, mostra, lim):
    so_a, so_b = [i for i in a.p if i not in b.p], [i for i in b.p if i not in a.p]
    print(f"pessoas {len(a.p)} -> {len(b.p)} · famílias {len(a.fam)} -> {len(b.fam)} · fontes {len(a.src)} -> {len(b.src)}")
    if a.p and len(so_a) > len(a.p) / 2: print("AVISO: a maioria dos ids mudou; a comparação por id não serve para estes arquivos.")
    for t, ar, l in (("Saíram", a, so_a), ("Entraram", b, so_b)):
        print(f"\n## {t}: {len(l)}"); [print("- " + ver(ar, i, mostra)) for i in l[:lim]]
    dif = []
    for i in a.p:
        if i in b.p:
            x, y = ficha(a, i), ficha(b, i); m = [k for k in {**x, **y} if x.get(k, "") != y.get(k, "")]
            if m: dif.append((i, [(k, x.get(k, ""), y.get(k, "")) for k in m]))
    print(f"\n## Mudaram: {len(dif)}")
    for i, m in dif[:lim]:
        oculto = (a.vivo[i] or b.vivo[i]) and not mostra
        print(f"- {ver(b, i, not oculto)}: " + ("; ".join(k for k, _, _ in m) if oculto else "; ".join(f"{k}: '{o}' -> '{n}'" for k, o, n in m)))
    if len(dif) > lim: print(f"- ... e mais {len(dif) - lim}")

def main():
    try: sys.stdout.reconfigure(encoding="utf-8")
    except AttributeError: pass
    c = argparse.ArgumentParser(add_help=False); c.add_argument("--mostrar-vivos", action="store_true"); c.add_argument("--limite", type=int, default=30)
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest="c", required=True)
    x = s.add_parser("pessoas", parents=[c]); x.add_argument("arq"); x.add_argument("termo", nargs="?")
    x = s.add_parser("auditar", parents=[c]); x.add_argument("arq"); x.add_argument("--raiz", required=True)
    x = s.add_parser("comparar", parents=[c]); x.add_argument("arq"); x.add_argument("novo")
    v = p.parse_args()
    try: a = Arvore(v.arq)
    except OSError as e: sys.exit(f"Não consegui abrir: {e}")
    if v.c == "pessoas": pessoas(a, v.termo, v.mostrar_vivos)
    elif v.c == "auditar": auditar(a, v.raiz if v.raiz.startswith("@") else f"@{v.raiz}@", v.mostrar_vivos, v.limite)
    else: comparar(a, Arvore(v.novo), v.mostrar_vivos, v.limite)

if __name__ == "__main__":
    try: main()
    except BrokenPipeError: sys.stderr.close()
