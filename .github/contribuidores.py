#!/usr/bin/env python3
"""Faz o painel de quem ajudou o projeto: dois desenhos (tema claro e escuro) e uma página com os nomes e os links.

  python3 .github/contribuidores.py --saida painel

Opcional. Ligado, quem roda é o GitHub, em .github/workflows/contribuidores.yml, a cada mudança na main. O resultado vai para o ramo
"contribuidores". Como ligar e desligar está no começo daquele arquivo. Lê só o que é público: quem abriu cada pull request e cada issue, e o título.
Sem GITHUB_TOKEN também funciona, com o limite de 60 leituras por hora do GitHub.

O que é escrito à mão fica em .github/contribuidores.json: "trouxe" (o que cada pessoa trouxe), "tambem" (quem deu dica que não
aparece como pull request nem como issue resolvida) e "fora" (quem pediu para não aparecer).
"""
import argparse
import base64
import collections
import datetime
import html
import json
import os
import re
import urllib.request
from pathlib import Path

REPO, DONO = "jotage0410/genealogia-brasil", "jotage0410"
AQUI = Path(__file__).resolve().parent
ROBOS = {"claude", "copilot", "ghost"}
CORES = {"claro": dict(fundo="#fffdf8", fio="#e4dccf", tinta="#23201b", leve="#6b645a", trilho="#efe8dc", barra="#2f6d4f"),
         "escuro": dict(fundo="#1b1a17", fio="#3a362f", tinta="#f3ede2", leve="#b0a798", trilho="#2b2822", barra="#6fbf95")}


def resposta(url):
    cab = {"User-Agent": "contribuidores", "Accept": "application/vnd.github+json"}
    if os.environ.get("GITHUB_TOKEN") and url.startswith("https://api.github.com/"):
        cab["Authorization"] = "Bearer " + os.environ["GITHUB_TOKEN"]
    with urllib.request.urlopen(urllib.request.Request(url, headers=cab), timeout=30) as r:
        m = re.search(r'<([^>]+)>; rel="next"', r.headers.get("Link") or "")
        return r.read(), m and m[1]


def busca(url):
    return resposta(url)[0]


def le_tudo(resposta=resposta):
    """Issues e pull requests, do mais antigo ao mais novo. Para o GitHub, os dois vêm na mesma lista.
    Cada resposta diz o endereço da próxima: pedir pelo número da página dá erro depois de mil itens."""
    itens, url = [], f"https://api.github.com/repos/{REPO}/issues?state=all&sort=created&direction=asc&per_page=100"
    while url:
        pagina, url = resposta(url)
        itens += json.loads(pagina)
    return itens


def assuntos(titulos):
    """Sem texto escrito à mão, o que vem antes dos dois-pontos nos títulos: "Portugal: batismos de Braga" vira Portugal."""
    c = collections.Counter(m[1].strip() for x in titulos if (m := re.match(r"([^:·]{3,28})(?::| ·)\s", x)))
    return ", ".join(x for x, _ in c.most_common(4)) or titulos[-1][:70]


def conta(itens, mao):
    fora = {x.lower() for x in mao["fora"]} | ROBOS | {DONO}
    aceitos, resolvidas, gente, nome, foto = collections.defaultdict(list), 0, set(mao["tambem"]), {}, {}
    total = do_dono = 0
    for x in itens:
        u = x.get("user") or {}
        quem = u.get("login") or "ghost"
        pr = x.get("pull_request")
        foi = bool(pr and pr.get("merged_at"))
        total += foi
        do_dono += foi and quem.lower() == DONO
        resolvida = not pr and x.get("state") == "closed" and x.get("state_reason") == "completed"
        resolvidas += resolvida
        if u.get("type") == "Bot" or quem.lower() in fora or not (foi or resolvida):
            continue
        gente.add(quem)
        foto[quem] = u.get("avatar_url")
        if foi:
            aceitos[quem].append(x["title"])
    ordem = sorted(aceitos, key=lambda q: (-len(aceitos[q]), q.lower()))
    topo = [{"quem": q, "n": len(aceitos[q]), "lugar": 1 + sum(len(v) > len(aceitos[q]) for v in aceitos.values()), "foto": foto.get(q),
            "auto": q not in mao["trouxe"], "trouxe": mao["trouxe"].get(q) or assuntos(aceitos[q])} for i, q in enumerate(ordem) if i < 10 or len(aceitos[q]) == len(aceitos[ordem[9]])][:15]
    unicos = {}
    for q in sorted(gente):
        if q.lower() not in fora:
            unicos.setdefault(q.lower(), q)
    return {"aceitos": total, "pessoas": len(aceitos) + bool(do_dono), "resolvidas": resolvidas, "topo": topo,
            "gente": [unicos[k] for k in sorted(unicos)], "quantos": {q: len(v) for q, v in aceitos.items()}}


def t(x):
    return html.escape(str(x), quote=True)


def milhar(n):
    return f"{n:,}".replace(",", ".")


def corta(x, n):
    return x if len(x) <= n else x[:n].rsplit(" ", 1)[0].rstrip(" ,;:") + "…"


def retrato(url, busca=busca):
    """A foto vai dentro do desenho, porque o GitHub não deixa uma imagem buscar outra. Se não vier, fica a inicial."""
    try:
        b = busca(url + ("&" if "?" in url else "?") + "s=80")
    except (OSError, TypeError, ValueError):
        return None
    tipo = "image/png" if b[:4] == b"\x89PNG" else "image/jpeg" if b[:2] == b"\xff\xd8" else None
    return f"data:{tipo};base64,{base64.b64encode(b).decode()}" if tipo else None


def desenho(d, cor, fotos, quando):
    c, linha, cima = CORES[cor], 62, 132
    alto = cima + linha * len(d["topo"]) + 44
    maior = max([x["n"] for x in d["topo"]] or [1])
    r = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 {alto}" width="860" height="{alto}" role="img" font-family="-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,\'Noto Sans\',Helvetica,Arial,sans-serif">',
         f'<title>{milhar(d["aceitos"])} pull requests aceitos, de {milhar(d["pessoas"])} pessoas</title>',
         f'<rect x=".5" y=".5" width="859" height="{alto - 1}" rx="14" fill="{c["fundo"]}" stroke="{c["fio"]}"/>']
    for i, (n, rot) in enumerate(((d["aceitos"], "pull requests aceitos"), (d["pessoas"], "pessoas mandaram"), (d["resolvidas"], "issues resolvidas"))):
        r.append(f'<text x="{32 + 270 * i}" y="62" font-size="38" font-weight="700" fill="{c["tinta"]}">{milhar(n)}</text><text x="{32 + 270 * i}" y="86" font-size="14" fill="{c["leve"]}">{rot}</text>')
    r.append(f'<path d="M32 110H828" stroke="{c["fio"]}"/>')
    for i, x in enumerate(d["topo"]):
        y = cima + linha * i
        r.append(f'<text x="58" y="{y + 27}" font-size="15" text-anchor="end" fill="{c["leve"]}">{x["lugar"]}º</text>')
        f = fotos.get(x["quem"])
        if f:
            r.append(f'<clipPath id="c{i}"><circle cx="92" cy="{y + 22}" r="20"/></clipPath><image x="72" y="{y + 2}" width="40" height="40" clip-path="url(#c{i})" href="{f}"/>')
        else:
            r.append(f'<circle cx="92" cy="{y + 22}" r="20" fill="{c["trilho"]}"/><text x="92" y="{y + 28}" font-size="17" font-weight="600" text-anchor="middle" fill="{c["leve"]}">{t(x["quem"][:1].upper())}</text>')
        r.append(f'<text x="128" y="{y + 18}" font-size="16" font-weight="600" fill="{c["tinta"]}">{t(corta(x["quem"], 32))}</text><text x="128" y="{y + 38}" font-size="13" fill="{c["leve"]}">{t(corta(x["trouxe"].replace("`", ""), 70))}</text>')
        r.append(f'<rect x="600" y="{y + 17}" width="170" height="10" rx="5" fill="{c["trilho"]}"/><rect x="600" y="{y + 17}" width="{max(10, 170 * x["n"] / maior):.0f}" height="10" rx="5" fill="{c["barra"]}"/><text x="828" y="{y + 28}" font-size="17" font-weight="700" text-anchor="end" fill="{c["tinta"]}">{milhar(x["n"])}</text>')
    r.append(f'<text x="32" y="{alto - 20}" font-size="12.5" fill="{c["leve"]}">Atualizado sozinho em {quando}, sem contar quem mantém o projeto entre os que mais mandaram</text></svg>')
    return "\n".join(r) + "\n"


def md(x):
    return re.sub(r"([\\|\[\]*_`<>#@])", r"\\\1", x)


def pagina(d, quando):
    link = lambda q: f"[{md(q)}](https://github.com/{q})"
    lista = lambda q, n: f"[{milhar(n)}](https://github.com/{REPO}/pulls?q=is%3Apr+is%3Amerged+author%3A{q})"
    linhas = "\n".join(f'| {x["lugar"]}º | {link(x["quem"])} | {lista(x["quem"], x["n"])} | {md(x["trouxe"]) if x["auto"] else x["trouxe"]} |' for x in d["topo"])
    todos = ", ".join(link(q) + (f' ({lista(q, d["quantos"][q])})' if q in d["quantos"] else "") for q in d["gente"])
    return f"""# Quem ajudou o Genealogia Brasil

**{milhar(d["aceitos"])} pull requests aceitos, de {milhar(d["pessoas"])} pessoas**, e {milhar(d["resolvidas"])} issues resolvidas. A todo mundo: obrigado.

Esta página se atualiza sozinha. A última vez foi em {quando}. Não edite aqui: veja [como contribuir](https://github.com/{REPO}/blob/main/CONTRIBUTING.md).

## Quem mais mandou
O número abre a lista de cada pessoa. São os dez primeiros e quem empatou com o décimo. Quem mantém o projeto não entra nesta lista.

| | Quem | Aceitos | O que trouxe |
|---|---|---|---|
{linhas}

A conta mede quantidade, não valor. Uma dica só, no lugar certo, pode ser a que acha o avô de alguém.

## Todo mundo
{len(d["gente"])} pessoas mandaram pull request, abriram issue que foi resolvida ou deram dica que está nos guias. O número, quando há, é o de pull requests aceitos.

{todos}.

Faltou o seu nome, ou prefere não aparecer? Abra uma [issue](https://github.com/{REPO}/issues/new/choose).
"""


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--saida", type=Path, required=True, help="a pasta onde gravar")
    o = ap.parse_args(argv)
    mao = json.loads((AQUI / "contribuidores.json").read_text("utf-8"))
    d = conta(le_tudo(), mao)
    if not d["topo"]:
        raise SystemExit("O GitHub não devolveu nenhum pull request aceito. Não gravei nada, para não apagar o painel que já existe.")
    quando = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=3)).strftime("%d/%m/%Y, às %Hh%M")
    fotos = {x["quem"]: retrato(x["foto"]) for x in d["topo"]}
    o.saida.mkdir(parents=True, exist_ok=True)
    for cor in CORES:
        (o.saida / f"{cor}.svg").write_text(desenho(d, cor, fotos, quando), "utf-8")
    (o.saida / "README.md").write_text(pagina(d, quando), "utf-8")
    print(f'{d["aceitos"]} aceitos, {d["pessoas"]} pessoas, {len(d["gente"])} nomes. Primeiro: {d["topo"][0]["quem"]}, {d["topo"][0]["n"]}')


if __name__ == "__main__":
    main()
