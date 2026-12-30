#!/usr/bin/env python3
"""Consulta o acervo por partes, sem carregar textos inteiros.

  acervo.py buscar "termos" [-n 5]    melhores seções (português ou inglês)
  acervo.py secoes TEXTO              sumário numerado de um texto
  acervo.py ler TEXTO [N ...]         seções N; sem N, o texto inteiro
  acervo.py mapa [TEMA]               títulos e resumos (tema: 02, escrever...)
"""
import argparse, math, re, sys, unicodedata
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent / "references" / "textos"

# português -> termos do acervo em inglês
SIN = {
 "arvore": "tree", "antepassado": "ancestor", "ancestral": "ancestor", "bisavo": "grandfather grandmother ancestor",
 "avo": "grandfather grandmother", "pai": "father parent", "mae": "mother parent", "pais": "parents parent",
 "filho": "child son", "filha": "daughter child", "sobrenome": "surname name", "nome": "name", "homonimo": "conflated identities persons merged merging", "mesmo": "same", "mesma": "same", "pessoa": "person", "pessoas": "persons people",
 "grafia": "spelling", "certidao": "certificate record", "obito": "death", "morte": "death", "morreu": "died death", "nascimento": "birth",
 "casamento": "marriage", "batismo": "baptism", "igreja": "church", "censo": "census", "inventario": "inventory estate probate",
 "testamento": "will probate", "escritura": "deed", "terra": "land", "imposto": "tax", "jornal": "newspaper", "foto": "photo",
 "fotografia": "photo", "restaurar": "restoring", "manuscrito": "handwriting handwritten", "letra": "handwriting",
 "transcrever": "transcribe transcription", "transcricao": "transcription", "traduzir": "translate translation", "indice": "index",
 "original": "original", "prova": "proof proved evidence", "provar": "proof prove evidence", "erro": "error wrong mistake", "errado": "wrong error",
 "certa": "correct", "certo": "correct right", "conflito": "conflict", "data": "date", "conferir": "check verify measure", "checar": "check verify", "parar": "finished stop enough",
 "bastante": "enough", "suficiente": "enough", "terminar": "finish finished", "organizar": "organize", "bagunca": "organize jumble",
 "arquivo": "file folder archive", "pasta": "folder", "diario": "log making", "buscar": "search find", "busca": "search", "pesquisa": "research",
 "lacuna": "gap", "contexto": "context historical", "epoca": "historical", "escrever": "write writing", "historia": "story history",
 "cronica": "chronicle", "rascunho": "draft", "roteiro": "outline", "abertura": "opening hook", "cortar": "cut", "voz": "voice",
 "estilo": "voice style", "tema": "themes", "credito": "credit attribution", "citar": "citation cite", "citacao": "citation", "plagio": "plagiarism plagiarizes",
 "copiaram": "copied plagiarizes", "copiou": "copied plagiarizes", "golpe": "scam", "senha": "password", "privacidade": "privacy", "vivo": "living", "viva": "living",
 "termos": "terms service", "memoria": "memory", "configurar": "settings setup", "ferramenta": "tool", "modelo": "model", "gratis": "free",
 "agente": "agent", "robo": "agent bot", "enxame": "swarm", "inventa": "invents invented fabricated", "inventou": "invents invented fabricated",
 "mentir": "lies", "mente": "lies", "alucinacao": "invents fabricated", "trapaca": "cheating", "errar": "error", "guerra": "war",
 "imigrante": "immigrant", "imagem": "image", "imagens": "images", "livro": "book", "parente": "relative family", "familia": "family",
 "recenseador": "enumerator", "coluna": "columns", "vizinho": "neighbor", "falar": "voice talk", "ditar": "voice dictate", "treinador": "coach",
 "melhor": "best", "escolher": "choose", "comparar": "comparison test", "iniciante": "beginners", "comecar": "start", "travado": "stuck stall",
 "bloqueio": "stuck", "curso": "course lesson", "legista": "coroner", "vocabulario": "vocabulary", "significa": "means vocabulary",
}
VAZIAS = set("a o as os um uma de do da dos das em no na nos nas e ou que se com por para pra como qual quais quando onde meu minha meus minhas "
             "eu ele ela isso esse essa este esta ja nao mais muito ser foi sao tem ter the a an of to in on for and or is are my i it how what do does "
             "did with was were be this that you your can ia ai fazer faco tudo".split())

def norm(s):
    s = unicodedata.normalize("NFKD", s.lower())
    return "".join(c for c in s if not unicodedata.combining(c))

def raiz(p):
    for f in ("ies", "ing", "ed", "es", "s"):
        if p.endswith(f) and len(p) - len(f) >= 3:
            return p[:-len(f)] + ("y" if f == "ies" else "")
    return p[:-1] if p.endswith("e") and len(p) > 4 else p

def palavras(s):
    return [p for p in re.findall(r"[a-z0-9]+", norm(s)) if p not in VAZIAS and len(p) > 1]

def sinonimos(p):
    for c in (p, p[:-1], p[:-2], p[:-1] + "o", p[:-2] + "ao", p[:-3] + "ao", p[:-3] + "ar"):
        if c in SIN:
            return SIN[c].split()
    return []

def carregar(cam):
    t = cam.read_text(encoding="utf-8")
    meta, corpo = {}, t
    if t.startswith("---\n"):
        cab, corpo = t[4:].split("\n---\n", 1)
        for l in cab.splitlines():
            k, _, v = l.partition(":")
            meta[k.strip()] = v.strip().strip('"').replace('\\"', '"')
    secs, tit, buf, cerca = [], "(abertura)", [], False
    for l in corpo.splitlines():
        if l.startswith("```"):
            cerca = not cerca
        m = None if cerca else re.match(r"#{2,6} (.+)", l)
        if m:
            secs.append((tit, "\n".join(buf).strip())); tit, buf = m[1].strip(), [l]
        else:
            buf.append(l)
    secs.append((tit, "\n".join(buf).strip()))
    return meta, [s for s in secs if s[1]]

def textos():
    return sorted(BASE.glob("*/*.md"))

def achar(nome):
    n = nome.removesuffix(".md").split("/")[-1]
    todos = textos()
    c = [t for t in todos if t.stem == n] or [t for t in todos if n in t.stem]
    if len(c) == 1:
        return c[0]
    if c:
        sys.exit("Mais de um texto: " + ", ".join(t.stem for t in c))
    import difflib
    p = difflib.get_close_matches(n, [t.stem for t in todos], 3, 0.4)
    sys.exit(f"Texto '{n}' não existe." + (f" Parecidos: {', '.join(p)}" if p else " Use 'buscar'."))

def tok(s):
    return len(s) // 4

def buscar(q, n):
    grupos = []  # cada palavra da pergunta vira um grupo de termos equivalentes
    for p in dict.fromkeys(palavras(q)):
        g = {raiz(p): 1.0}
        for s in sinonimos(p):
            g.setdefault(raiz(s), 0.9)
        grupos.append(g)
    if not grupos:
        sys.exit("Use termos mais específicos.")
    docs, df = [], {}
    for cam in textos():
        meta, secs = carregar(cam)
        cab = {raiz(p) for p in palavras(meta.get("titulo", "") + " " + cam.stem.replace("-", " "))}
        res = {raiz(p) for p in palavras(meta.get("resumo_pt", ""))}
        for i, (tit, txt) in enumerate(secs):
            c = {}
            for p in palavras(txt):
                r = raiz(p); c[r] = c.get(r, 0) + 1
            for r in c: df[r] = df.get(r, 0) + 1
            docs.append((cam, meta, i, tit, txt, c, cab, res, {raiz(p) for p in palavras(tit)}))
    N = len(docs); med = sum(sum(d[5].values()) for d in docs) / N
    melhor = {}
    for cam, meta, i, tit, txt, c, cab, res, st in docs:
        tam = max(sum(c.values()), 60); s = 0
        for g in grupos:
            pts = []
            for r, peso in g.items():
                idf = math.log(1 + (N - df.get(r, 0) + .5) / (df.get(r, 0) + .5))
                f = c.get(r, 0)
                pts.append(peso * idf * (f * 2.2 / (f + 1.2 * (.25 + .75 * tam / med)) + 1.1 * (r in cab) + 1.3 * (r in res) + .8 * (r in st)))
            pts.sort(reverse=True)
            s += pts[0] + .3 * sum(pts[1:])
        if cam.parent.name.startswith(("07", "09")): s *= .75
        if s > melhor.get(cam, (0,))[0]:
            melhor[cam] = (s, i, tit, txt, meta)
    top = sorted(melhor.items(), key=lambda x: -x[1][0])[:n]
    if not top:
        print("Nada encontrado. Tente um termo em inglês ou 'mapa'."); return
    for cam, (s, i, tit, txt, meta) in top:
        print(f"{cam.stem} · seção {i}: {tit} (~{tok(txt)} tokens) [{meta.get('atualizado') or meta.get('publicado', 's/d')}]\n    {meta.get('resumo_pt', '')}")
    print("\nLer: acervo.py ler TEXTO SEÇÃO. Nada serve? Repita com um termo em inglês ou use: acervo.py mapa TEMA")

def secoes(nome):
    cam = achar(nome); meta, secs = carregar(cam)
    print(f"{meta.get('titulo', cam.stem)}\n{meta.get('resumo_pt', '')}\npublicado {meta.get('publicado', '-')} · atualizado {meta.get('atualizado', '-')} · {meta.get('fonte', '')}\n")
    for i, (t, x) in enumerate(secs):
        print(f"{i:3} {t} (~{tok(x)} tokens)")

def ler(nome, ns):
    cam = achar(nome); meta, secs = carregar(cam)
    ruins = [n for n in ns if not 0 <= n < len(secs)]
    if ruins:
        sys.exit(f"Seção inexistente: {ruins}. O texto vai de 0 a {len(secs) - 1}.")
    print("\n\n".join(secs[n][1] for n in (ns or range(len(secs)))))
    print(f"\n[fonte: {meta.get('titulo', cam.stem)} · {meta.get('autor', 'Denyse Allen')} · {meta.get('atualizado') or meta.get('publicado', 's/d')} · {meta.get('fonte', '')}]")

def mapa(tema):
    ult = None
    for cam in textos():
        if tema and norm(tema) not in norm(cam.parent.name): continue
        if cam.parent.name != ult:
            ult = cam.parent.name; print(f"\n## {ult}")
        m, _ = carregar(cam)
        print(f"- {cam.stem} ({m.get('palavras', '?')} palavras): {m.get('resumo_pt', '')}" if tema else f"- {cam.stem}: {m.get('resumo_pt', '')}")
    if ult is None:
        sys.exit("Tema não encontrado. Temas: " + ", ".join(sorted({c.parent.name for c in textos()})))

def main():
    try: sys.stdout.reconfigure(encoding="utf-8")
    except AttributeError: pass
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = a.add_subparsers(dest="c", required=True)
    b = s.add_parser("buscar"); b.add_argument("termos", nargs="+"); b.add_argument("-n", type=int, default=5)
    x = s.add_parser("secoes"); x.add_argument("texto")
    l = s.add_parser("ler"); l.add_argument("texto"); l.add_argument("n", nargs="*", type=int)
    m = s.add_parser("mapa"); m.add_argument("tema", nargs="?")
    v = a.parse_args()
    if v.c == "buscar": buscar(" ".join(v.termos), v.n)
    elif v.c == "secoes": secoes(v.texto)
    elif v.c == "ler": ler(v.texto, v.n)
    else: mapa(v.tema)

if __name__ == "__main__":
    main()
