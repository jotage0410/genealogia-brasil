/* Histórias: o texto comprido, com os papéis, o que cada palavra queria dizer e o que ainda é só versão de um lado */
const HIST = D.historias || [], HORD = [...HIST].sort((a, b) => parseInt(a.anos, 10) - parseInt(b.anos, 10)); // no índice, da mais antiga para a mais nova
let histSel = HIST.some(h => h.slug === guarda.le('historia')) ? guarda.le('historia') : HIST[0]?.slug;
const comLinks = s => T(s).replace(/\[\[([\w-]+)\|([^\]]+)\]\]/g, (_, k, t) => doc1(k, t));
const paraH = l => l.map(x => `<p>${comLinks(x)}</p>`).join('');
const BLOCO = {
  cap: b => `<h4 class="ln capH"><span class="mg">${esc(b.data)}${b.sub ? `<small>${esc(b.sub)}</small>` : ''}</span>${T(b.tit)}</h4>`,
  p: b => paraH(b.x),
  cita: b => `<figure class="citaH"><blockquote class="pautado">${b.x.map(x => `<p>${T(x)}</p>`).join('')}</blockquote><figcaption>${T(b.de)}${b.doc && DOCS.has(b.doc) ? `${/[.!?]$/.test(b.de) ? '' : '.'} ${doc1(b.doc, foto(DOCS.get(b.doc)) ? 'Ver a página' : 'Ver o papel')}` : ''}</figcaption></figure>`,
  saiba: b => `<aside class="saibaH"><h5>${T(b.tit)}</h5>${paraH(b.x)}</aside>`,
  papel: b => `<div class="papeisH">${b.docs.map(k => DOCS.get(k)).filter(d => d && foto(d)).map(d => `<button type="button" data-doc="${esc(d.slug)}"><img src="${foto(d)}" alt="" loading="lazy" decoding="async"><span>${T(d.titulo)}</span></button>`).join('')}</div>`,
  candidatos: b => `<div class="homensH">${b.l.map((x, i) => `<section class="h-${i % 3 + 1}"><h5>${T(x.n)}</h5><p><b>${T(x.f)}</b></p><p>${T(x.x)}</p><small>${T(x.v)}</small></section>`).join('')}</div>`,
  linha: b => `<ol class="linhaH">${b.l.map(x => `<li class="ln h-${x.h || 0}${x.fraco ? ' fraco' : ''}"><span class="mg">${esc(x.data)}${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span>${x.h && b.nomes?.[x.h - 1] ? `<b class="deH">${T(b.nomes[x.h - 1])}${x.duv ? '?' : ''}</b>` : ''}<p>${comLinks(x.x)}</p>${x.como ? `<small>${comLinks(x.como)}</small>` : ''}</li>`).join('')}</ol>`,
  conta: b => `<div class="contaH"><table><caption class="so-fala">${T(b.tit || 'Conta')}</caption>${b.l.map(([a, n]) => `<tr><th scope="row">${T(a)}</th><td>${esc(n)}</td></tr>`).join('')}</table>${(b.f || []).map(x => `<p>${T(x)}</p>`).join('')}</div>`
};
function pagHistorias() {
  const h = HIST.find(x => x.slug === histSel) || HIST[0]; if (!h) return;
  const i = HORD.indexOf(h), prox = HORD[(i + 1) % HORD.length], caps = h.blocos.filter(b => b.t === 'cap'), col = (t, l) => `<div><h4>${t}</h4>${l.map(x => `<p>${T(x)}</p>`).join('')}</div>`;
  $('#aba-historias').innerHTML = `<div class="folha histF">${cabeca('Histórias', 'O que os papéis contam quando a gente lê até o fim. O texto azul, na pauta, é o original, com a escrita da época. O resto é explicação de quem pesquisou.')}
    <ul class="indiceH">${HORD.map(x => `<li class="ln"><span class="mg">${esc(x.anos.split(' ')[0])}</span><button type="button" data-hist="${esc(x.slug)}"${x === h ? ' aria-current="true"' : ''}><b>${T(x.titulo)}</b><span>${T(x.resumo)}</span></button></li>`).join('')}</ul>
    <article class="histA" id="hist" aria-labelledby="histT"><header><h3 id="histT" tabindex="-1">${T(h.titulo)}</h3><p class="ondeH">${T(h.lugar)}, ${esc(h.anos)}</p>
      <div class="quem">${h.quem.filter(([q]) => PES.has(q)).map(([q, t]) => chipPessoa(q, T(t))).join('')}</div>
      <p class="copiaP"><button type="button" class="bt copiaH" data-copiar>Copiar para o WhatsApp</button></p></header>
      <details class="guia partesH"${largo.matches ? ' open' : ''}><summary>Partes desta história</summary><ol>${caps.map((b, n) => `<li><button type="button" data-parte="${n}"><b>${esc(b.data)}</b><span>${T(b.tit)}</span></button></li>`).join('')}</ol><button type="button" class="lk voltaH" data-indice>Todas as histórias</button></details>
      <div class="textoH">${h.blocos.map(b => BLOCO[b.t]?.(b) || '').join('')}</div>
      <footer class="fimH"><div class="tres">${col('O que está firme', h.firme)}${col('O que é versão ou lembrança', h.lado)}${col('O que falta achar', h.falta)}</div>
        <h4>De onde veio</h4>${h.fontes.map(x => `<p>${T(x)}</p>`).join('')}
        <p class="proxH">${prox !== h ? `<button type="button" class="bt" data-hist="${esc(prox.slug)}">Próxima: ${T(prox.titulo)}</button>` : ''}<button type="button" class="bt" data-indice>Todas as histórias</button><button type="button" class="bt copiaH" data-copiar>Copiar para o WhatsApp</button><button type="button" class="bt impr" data-imprimir>Imprimir esta história</button></p></footer></article></div>`;
  segue($('#aba-historias'), '.capH', e => { const n = $$('#hist .capH').indexOf(e); marcaUm($$('.partesH [data-parte]'), b => +b.dataset.parte === n); });
}
PAGINAS.historias = pagHistorias;
function vaiHist(k) { if (visor.open) visor.close(); histSel = k; guarda.poe('historia', k); feitas.delete('historias'); if (estado.aba === 'historias') { pagHistorias(); feitas.add('historias'); } else aba('historias'); $('#hist')?.scrollIntoView({ block: 'start' }); $('#histT')?.focus({ preventScroll: true }); }
document.addEventListener('click', e => { const b = e.target.closest('[data-hist]'); if (b && !b.closest('#busca')) { e.preventDefault(); vaiHist(b.dataset.hist); } });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-parte],[data-indice]'), anda = calmo() ? 'auto' : 'smooth'; if (!b) return;
  if (b.dataset.parte) { const g = b.closest('details'); if (!largo.matches) g.open = false; $$('#hist .capH')[+b.dataset.parte].scrollIntoView({ block: 'start', behavior: anda }); }
  else { $('#aba-historias').scrollTo({ top: 0, behavior: anda }); $('.indiceH [aria-current]')?.focus({ preventScroll: true }); }
});
const histDe = pos => HIST.filter(h => h.liga.includes(pos));

/* O texto da história pronto para colar no WhatsApp: *negrito*, _itálico_ e > citação, sem os links dos papéis */
const semLinks = s => troca(String(s ?? '')).replace(/\[\[[\w-]+\|([^\]]+)\]\]/g, '$1').trim();
const forte = s => `*${semLinks(s).replace(/\*/g, '')}*`, leve = s => `_${semLinks(s).replace(/_/g, ' ')}_`;
const ZAP = {
  cap: b => forte(`${b.data}: ${b.tit}`),
  p: b => b.x.map(semLinks).join('\n\n'),
  cita: b => `${b.x.map(x => `> ${semLinks(x)}`).join('\n')}\n${leve(b.de)}`,
  saiba: b => `${forte(b.tit)}\n${b.x.map(semLinks).join('\n\n')}`,
  candidatos: b => b.l.map(x => `${forte(x.n)}\n${[x.f, x.x, x.v].filter(Boolean).map(semLinks).join('\n')}`).join('\n\n'),
  linha: b => b.l.map(x => `- ${forte(x.data)}${x.h && b.nomes?.[x.h - 1] ? ` ${semLinks(b.nomes[x.h - 1])}${x.duv ? '?' : ''}:` : ''} ${semLinks(x.x)}`).join('\n'),
  conta: b => [b.tit && forte(b.tit), ...b.l.map(([a, n]) => `- ${semLinks(a)}: ${semLinks(n)}`), ...(b.f || []).map(semLinks)].filter(Boolean).join('\n')
};
function textoZap(h) {
  const lista = (t, l) => l?.length ? `${forte(t)}\n${l.map(x => `- ${semLinks(x)}`).join('\n')}` : '';
  return [`${forte(h.titulo)}\n${leve(`${h.lugar}, ${h.anos}`)}`, ...h.blocos.map(b => ZAP[b.t]?.(b)), lista('O que ainda não é certo', h.lado), lista('O que falta achar', h.falta), lista('De onde veio', h.fontes)].filter(Boolean).join('\n\n');
}
async function copia(t) { // aberto direto do disco, alguns navegadores não têm navigator.clipboard: aí vale o jeito antigo
  try { await navigator.clipboard.writeText(t); return true; } catch { /* tenta o outro */ }
  const c = document.createElement('textarea'), foco = document.activeElement; c.value = t; c.readOnly = true; c.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
  document.body.append(c); c.select(); c.setSelectionRange(0, t.length);
  let foi = false; try { foi = document.execCommand('copy'); } catch { /* sem jeito */ }
  c.remove(); foco?.focus({ preventScroll: true }); return foi;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-copiar]'), h = b && HIST.find(x => x.slug === histSel); if (!h) return;
  b.setAttribute('aria-live', 'polite'); b.textContent = await copia(textoZap(h)) ? 'Copiado! Agora cole no WhatsApp' : 'Não consegui copiar';
  clearTimeout(b._volta); b._volta = setTimeout(() => { b.textContent = 'Copiar para o WhatsApp'; }, 4000);
});
