#!/usr/bin/env python3
"""Faz das histórias um mural: uma página que abre direto pelos achados, para mandar a quem não vai abrir a árvore.

  python3 ferramentas/mural.py                         grava minha-familia/mural.html
  python3 ferramentas/mural.py --sem-vivos             sem o nome de quem está vivo, para mandar para fora da família
  python3 ferramentas/mural.py --titulo "Os Jatobá do Ipê"
  python3 ferramentas/mural.py --fotos-max 1100        fotos com até 1100 pontos no lado maior, para o arquivo ficar leve
  python3 ferramentas/mural.py --dados exemplo/arvore/dados --saida minha-familia/mural-exemplo.html

Cada história de historias.json vira um cartão com uma palavra ou um ano em letra grande e um pedaço do papel. Tocou, a história
abre inteira, com o que está provado, o que é lembrança e o que falta. No fim vêm as perguntas que só a família responde.

Para escolher a letra grande do cartão, ponha "destaque" na história: "1796", "Rita", "88 anos". Sem isso, vai o primeiro ano.
Sai dos mesmos dados da página da árvore, com o mesmo cuidado com quem está vivo. Não muda nenhum arquivo e não acessa a internet.
"""
import argparse
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import livro  # noqa: E402
from livro import VIVA, lado, peso, ramo, t  # noqa: E402

monta, CASA = livro.monta, livro.CASA
CORES = ("mar", "coral", "sol", "lilas")
PERGUNTAS = 12  # mais que isso ninguém lê até o fim
CSS = """
:root{color-scheme:light dark;--fundo:light-dark(#fff,#14121f);--tinta:light-dark(#1d1830,#f3eef6);--leve:light-dark(#575069,#b9b1c8);--fio:light-dark(#dcd6e2,#3a3450);--folha:light-dark(#fff,#221e33);--c:light-dark(#a31b34,#ff8c9c);
--grossa:"Bodoni 72","Bodoni MT","Playfair Display",Didot,"Noto Serif Display",Georgia,serif;--sans:"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--fundo);color:var(--tinta);font:17px/1.55 var(--sans);overflow-x:clip}
h1,h2,.grande{font-family:var(--grossa);font-weight:700;line-height:1.05;margin:0;text-wrap:balance}h2{font-size:clamp(30px,4.6vw,48px)}p{margin:0 0 .8em;max-width:66ch}small{color:var(--leve)}
:focus-visible{outline:3px solid var(--c);outline-offset:3px}dialog:focus-visible{outline:0}a{color:inherit}
.capa{position:relative;min-height:min(560px,80vh);overflow:hidden;color:#1d1830;background:linear-gradient(#ffd3b0,#f9a482 60%,#f58f70)}.capa svg{position:absolute;inset:auto 0 0;width:100%;height:100%}
.capa div,.meio{width:min(1240px,100% - 36px);margin:0 auto;position:relative}.capa div{padding-top:clamp(32px,7vh,72px)}.capa h1{font-size:clamp(38px,6vw,72px);max-width:13ch}.capa p{margin:16px 0 0;font-size:19px;max-width:34ch}
.meio{padding:clamp(40px,6vw,76px) 0}.chama{color:var(--leve);margin:10px 0 22px}
.filtro{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:22px}.filtro button{font:600 16px var(--sans);min-height:44px;padding:0 18px;border:2px solid var(--tinta);border-radius:22px;background:none;color:inherit;cursor:pointer}.filtro [aria-pressed=true]{background:var(--tinta);color:var(--fundo)}
.mural{display:flex;flex-wrap:wrap;gap:14px}.mural a{flex:1 1 300px;display:flex;flex-direction:column;min-height:310px;padding:22px;color:#1d1830;text-decoration:none;overflow:hidden;transition:transform .18s}.mural a:hover{transform:translateY(-4px)}.mural a.larga{flex-basis:460px;min-height:390px}.mural a[hidden]{display:none}
.grande{font-size:42px;overflow-wrap:anywhere}.larga .grande{font-size:clamp(44px,6.5vw,88px)}.mural b{font-size:21px;line-height:1.2;margin-top:auto;padding-top:18px;text-wrap:balance}.larga b{font-size:26px}.mural span:last-child{font-size:16px;line-height:1.45;margin-top:8px}
.tira{height:96px;margin:16px -22px 0;background-size:cover;background-position:50%;filter:grayscale(1) contrast(1.2);mix-blend-mode:multiply;opacity:.8}
.mural .mar,.topo.mar{background:#17527f;color:#fff}.mar .tira{mix-blend-mode:screen;filter:grayscale(1) invert(1) contrast(1.4)}.coral{background:#f58f70}.sol{background:#ffd05c}.lilas{background:#e3daec}
dialog{width:min(820px,100vw);max-width:100vw;max-height:94vh;padding:0;border:0;background:var(--folha);color:var(--tinta)}dialog::backdrop{background:#120d1fcc}
.topo{padding:28px clamp(18px,5vw,46px);color:#1d1830}.topo p{margin:10px 0 0}.topo h2{padding-right:48px}.fecha{position:sticky;top:10px;float:right;margin:10px 10px 0 0;width:44px;height:44px;border:0;border-radius:50%;background:#1d1830;color:#fff;font-size:20px;cursor:pointer;z-index:1}
.hist{padding:24px clamp(18px,5vw,46px) 36px}.hist h3{font-size:20px;line-height:1.25;margin:26px 0 8px}.hist h3 small{display:block;font-size:15px}.hist img{display:block;max-width:100%;max-height:440px;margin:0 auto 12px}
.hist h4{margin:0 0 8px}.papel,.saiba{border-top:1px solid var(--fio);padding:16px 0 4px;margin:18px 0}.cita,blockquote{margin:16px 0;font:italic 20px/1.45 Georgia,serif;white-space:pre-line}
.fatos{list-style:none;padding:0;display:grid;grid-template-columns:auto 1fr;gap:8px 18px}.fatos li{display:contents}
.perguntas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:0 48px;margin:0}.perguntas div{border-top:2px solid var(--tinta);padding:16px 0 22px}.perguntas dt{font-weight:700}.perguntas dd{margin:4px 0 0}
@media(max-width:800px){.capa svg{height:58%}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
@media print{.filtro,.fecha{display:none}.mural a{break-inside:avoid}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
"""
CENA = """<svg viewBox="0 0 1440 560" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><circle cx="1010" cy="250" r="128" fill="#ffe9c4"/><circle cx="1010" cy="250" r="94" fill="#fff6e0"/>
<path d="M0 400C180 330 330 350 500 385S860 300 1040 345 1300 320 1440 290V560H0Z" fill="#d9785f"/><path d="M0 440C260 390 420 440 640 425S1080 380 1440 405V560H0Z" fill="#a84d4b"/>
<path d="M0 560V492C300 450 560 500 820 474S1260 446 1440 462V560Z" fill="#17527f"/><path d="M0 560V520C300 486 600 530 860 504S1280 480 1440 496V560Z" fill="#0f3557"/>
<path d="M1236 470c10-60 8-120-4-190h34c-8 70-6 130 8 190Z" fill="#4a2a38"/><path d="M1246 340l-56-52 8-8 52 40Zm8-20l58-58 8 8-60 70Z" fill="#4a2a38"/>
<path d="M1090 262a52 52 0 0 1 62-62 70 70 0 0 1 124-40 62 62 0 0 1 106 40 50 50 0 0 1 36 84 44 44 0 0 1-60 12 70 70 0 0 1-104 6 64 64 0 0 1-94-4 46 46 0 0 1-70-36Z" fill="#17527f"/><path d="M1276 160a62 62 0 0 1 106 40 50 50 0 0 1 36 84 44 44 0 0 1-60 12 70 70 0 0 1-60 24c50-40 40-110-22-160Z" fill="#0f3557"/>
<path d="M850 478v-60h112v60Z" fill="#fff4e4"/><path d="M920 478v-60h42v60Z" fill="#eccfb6"/><path d="M836 420l70-46 70 46Z" fill="#c4203b"/><path d="M878 478v-34h20v34Z" fill="#4a2a38"/></svg>"""
JS = """
{const q=s=>document.querySelectorAll(s);
for(const a of q('.mural a')){const i=document.querySelector(a.hash+' img'),f=a.querySelector('.tira');if(i&&f)f.style.backgroundImage=`url("${i.src}")`;else if(f)f.remove()}
const abre=()=>{for(const d of q('dialog[open]'))if('#'+d.id!==location.hash)d.close();const d=/^#h\\d+$/.test(location.hash)&&document.querySelector(location.hash);if(d&&!d.open){d.showModal();d.scrollTop=0}};
for(const d of q('dialog')){d.onclick=e=>{if(e.target===d||e.target.closest('.fecha'))d.close()};d.onclose=()=>{if(location.hash==='#'+d.id)history.replaceState(null,'',location.pathname+location.search)}}
for(const b of q('.filtro button'))b.onclick=()=>{for(const x of q('.filtro button'))x.setAttribute('aria-pressed',x===b);for(const a of q('.mural a'))a.hidden=!!b.dataset.r&&!a.dataset.r.split(' ').includes(b.dataset.r)};
addEventListener('hashchange',abre);abre()}
"""


class Mural(livro.Livro):
    def ramos(self, h):
        """Os lados da família em que a história cai: 4, 5, 6 e 7."""
        quem = [x[0] if isinstance(x, list) and x else x for x in monta.lista(h.get("quem"))] + monta.lista(h.get("liga"))
        return sorted({ramo(q) for q in quem if isinstance(q, int) and not isinstance(q, bool) and q > 3} - {0})

    def nome_do_ramo(self, r):
        dado = (self.d["familia"].get("ramos") or {}).get(str(r))
        nome = dado.get("nome") if isinstance(dado, dict) else dado
        if not nome and r in self.p and self.p[r]["nome"] != VIVA:
            nome = monta.sobrenome(self.p[r]["nome"])
        return nome or ("Lado do pai" if r < 6 else "Lado da mãe")

    def papeis_citados(self, h):
        """Os papéis que o texto só cita por link entram no fim da história, com a foto."""
        texto = repr(h)
        slugs = re.findall(r"\[\[([^\]|]+)", texto) + [b["doc"] for b in h["blocos"] if isinstance(b, dict) and isinstance(b.get("doc"), str)]
        return "".join(self.papel(self.docs[s]) for s in dict.fromkeys(slugs) if s in self.docs)

    def destaque(self, h):
        if h.get("destaque"):
            return str(h["destaque"])
        m = re.search(r"\b1[5-9]\d\d\b|\b20\d\d\b", str(h.get("anos") or ""))
        return m[0] if m else ""

    def cartao(self, i, h, n):
        larga = " larga" if i < 2 and n > 2 else ""
        grande = self.destaque(h)
        return f'<a href="#h{i}" class="{CORES[i % 4]}{larga}" data-r="{" ".join(map(str, self.ramos(h)))}">' + (f'<span class="grande">{t(grande)}</span>' if grande else "") + \
            f'<span class="tira"></span><b>{t(h["titulo"])}</b><span>{livro.rico(h.get("resumo") or "", self.docs)}</span></a>'

    def inteira(self, i, h):
        self.mostrado = set()  # cada história leva os seus papéis, mesmo que outra já tenha mostrado
        corpo = self.historia(h)
        onde = ", ".join(str(x) for x in (h.get("lugar"), h.get("anos")) if x)
        corpo = re.sub(r'<div class="abre">.*?</div>', "", corpo, count=1, flags=re.S).replace("</article>", self.papeis_citados(h) + "</article>")
        return f'<dialog id="h{i}" aria-labelledby="t{i}"><button class="fecha" aria-label="Fechar">✕</button><div class="topo {CORES[i % 4]}"><h2 id="t{i}">{t(h["titulo"])}</h2>{f"<p>{t(onde)}</p>" if onde else ""}</div>{corpo}</dialog>'

    def perguntas(self):
        l = [(p["nome"], x) for q, p in sorted(self.p.items()) if not p.get("vivo") and self.dono(q) == q for x in monta.lista(p.get("duvidas")) if x][:PERGUNTAS]
        return '<section class="meio"><h2>O que a família pode responder</h2><p class="chama">Um nome, um apelido ou uma cidade já ajuda.</p><dl class="perguntas">' + \
            "".join(f"<div><dt>{t(n)}</dt><dd>{livro.rico(x, self.docs)}</dd></div>" for n, x in l) + "</dl></section>" if l else ""

    def monta(self, titulo=None):
        titulo = titulo or self.d["familia"].get("titulo") or "Nossa família"
        hs = self.d["historias"]
        n = len({self.dono(q) for q, p in self.p.items() if q > 1 and not p.get("vivo") and p.get("nivel") != "pista"})
        lados = sorted({r for h in hs for r in self.ramos(h)})
        filtro = '<div class="filtro"><button aria-pressed="true" data-r="">Todas</button>' + "".join(f'<button aria-pressed="false" data-r="{r}">{t(self.nome_do_ramo(r))}</button>' for r in lados) + "</div>" if len(lados) > 1 else ""
        conta = f"{len(hs)} {'história' if len(hs) == 1 else 'histórias'}" + (f" e {n} {'antepassado' if n == 1 else 'antepassados'} até agora." if n else ".")
        return f'''<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>{t(titulo)}</title><style>{CSS}</style></head>
<body><header class="capa">{CENA}<div><h1>{t(titulo)}</h1><p>{conta}</p></div></header>
<main><section class="meio"><h2>O que os papéis contaram</h2><p class="chama">Toque em uma história para ler inteira e ver de onde ela veio.</p>{filtro}<div class="mural">{"".join(self.cartao(i, h, len(hs)) for i, h in enumerate(hs))}</div></section>
{self.perguntas()}</main>
{"".join(self.inteira(i, h) for i, h in enumerate(hs))}
<script>{JS}</script></body></html>
'''


def main(argv=None, hoje=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dados", type=Path, default=CASA / "arvore" / "dados")
    ap.add_argument("--fotos", type=Path, default=None, help="o normal é a pasta fotos, ao lado dos dados")
    ap.add_argument("--saida", type=Path, help="o normal é minha-familia/mural.html, ou mural-sem-vivos.html com --sem-vivos")
    ap.add_argument("--titulo", help="o nome na capa (o normal é o da página da árvore)")
    ap.add_argument("--sem-vivos", action="store_true", help='quem está vivo vira "Pessoa viva"')
    ap.add_argument("--fotos-max", type=lado, metavar="PONTOS", help="o lado maior de cada foto, como 1100. As suas fotos não mudam, só a cópia que vai no mural")
    o = ap.parse_args(argv)
    if not (o.dados / "pessoas.json").is_file():
        sys.exit(f"Não achei a árvore em {o.dados}. Comece por ferramentas/arvore/README.md")
    mural = Mural(o.dados, o.fotos or o.dados.parent / "fotos", o.sem_vivos, hoje, o.fotos_max)
    if not mural.d.get("historias"):
        sys.exit("Ainda não há história para pôr no mural. Escreva a primeira em historias.json: um parágrafo e a fonte já bastam.")
    texto = mural.monta(o.titulo)
    o.saida = o.saida or CASA / ("mural-sem-vivos.html" if o.sem_vivos else "mural.html")  # uma não apaga a outra
    o.saida.parent.mkdir(parents=True, exist_ok=True)
    o.saida.write_text(texto, "utf-8")
    print(f"Mural com {len(mural.d['historias'])} história(s) em {o.saida}")
    print(*peso(texto, mural.d["fotos"], o.fotos_max), sep="\n")
    if not o.sem_vivos:
        print("Ele pode ter o nome de quem está vivo. Para mandar para fora da família, use --sem-vivos.")


if __name__ == "__main__":
    from saida import acentos
    acentos()
    main()
