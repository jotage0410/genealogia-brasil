/* Histórias: uma capa para cada uma e, dentro, a leitura: o texto, as palavras do papel, as fotos e o que ainda é só versão de um lado */
/* O ano que põe a história na ordem, tirado do texto livre de `anos`. Vale a primeira data escrita, em qualquer posição: "1908 a 1927" é 1908, "década de 1950" é 1950.
   Século conta do primeiro ano dele, em romano ou arábico: "século XVII" e "século 17" são 1601. "Antes de" e "até" ficam logo antes do ano, "depois de" e "após" logo depois.
   Sem data nenhuma, vai para o fim. No empate, fica a ordem do arquivo. */
const anoDaHist = s => {
  const m = /(?:(?<!\p{L})(?:(antes|até)|(depois|após))(?:\s+(?:d?[eoa]s?|anos?|cerca))*\s+)?(?:(?<![\d.])(\d{4})(?!\d)|(?<!\p{L})s[ée]c(?:ulos?|s?\.)\s*(?:(\d{1,2})(?!\d)|([ivx]+)(?![\p{L}\d])))/iu.exec(String(s ?? '').normalize('NFC')); if (!m) return 9999;
  const rom = r => [...r.toUpperCase()].map(c => ({ I: 1, V: 5, X: 10 })[c]).reduce((t, v, i, l) => t + (v < (l[i + 1] || 0) ? -v : v), 0);
  return (m[3] ? +m[3] : ((+m[4] || rom(m[5])) - 1) * 100 + 1) + (m[1] ? -.5 : m[2] ? .5 : 0);
};
const HIST = D.historias || [], HORD = [...HIST].sort((a, b) => anoDaHist(a.anos) - anoDaHist(b.anos)); // da mais antiga para a mais nova
let histSel = HIST.length === 1 ? HIST[0].slug : null; // sem escolha, a página mostra as capas
const { pagHistorias, vaiHist } = (() => {
  const sec = $('#aba-historias'), comLinks = s => T(s).replace(/\[\[([\w-]+)\|([^\]]+)\]\]/g, (_, k, t) => pagina.elo(k, t)), paras = l => l.map(x => `<p>${comLinks(x)}</p>`).join(''), so1 = HIST.length === 1;
  const docsDaH = h => [...new Set([...h.blocos.flatMap(b => [...(b.docs || []), b.doc]), ...[...JSON.stringify(h.blocos).matchAll(/\[\[([\w-]+)\|/g)].map(m => m[1])])].map(k => DOCS.get(k)).filter(foto);
  const gente = h => h.quem.filter(([q]) => PES.has(q)), corDe = h => 't' + (gente(h).map(([q]) => ramo(q)).find(Boolean) || 0);
  const nomesDe = h => gente(h).map(([q]) => T(primeiro(q))).join(', ').replace(/, ([^,]*)$/, ' e $1');

  /* A capa: um pedaço de um papel da história, na cor do ramo. Sem foto, são as palavras de alguém que estava lá. */
  const docDaCapa = h => docsDaH(h).find(d => d.slug === h.capa) || docsDaH(h).map(d => [Math.abs(Math.log(pagina.proporcao(d) / 1.7)) + Math.max(0, Math.log(1120 / pagina.largo(d))) / 2, d]).sort((a, b) => a[0] - b[0])[0]?.[1]; // a que a pessoa escolheu; sem escolha, perto do formato da capa e grande o bastante para não borrar
  /* Sem citação, a capa leva o começo do texto: o resumo já está escrito embaixo dela */
  const corrido = h => h.blocos.flatMap(b => b.t === 'p' ? b.x : []).join(' ').replace(/\[\[[\w-]+\|([^\]]+)\]\]/g, '$1'), comeco1 = h => { const t = corrido(h); return t.startsWith(h.resumo) ? '' : t; };
  function capa(h) {
    const d = docDaCapa(h), cita = h.blocos.find(b => b.t === 'cita')?.x[0], c = cita || comeco1(h) || h.resumo;
    return `<span class="capaF ${corDe(h)}">${d ? `<span class="pap" data-foto="${esc(d.slug)}"></span>` : `<q${cita ? '' : ' class="semA"'}>${T(c.length > 130 ? c.slice(0, 120).replace(/\s+\S*$/, '') + '\u2026' : c)}</q>`}</span>`;
  }
  const cartao = (h, forte) => `<li${forte ? ' class="forte"' : ''}><button type="button" data-hist="${esc(h.slug)}">${capa(h)}<span class="hsTx"><small>${esc(h.anos)}</small><b>${T(h.titulo)}</b><span>${T(h.resumo)}</span>${gente(h).length ? `<em class="${corDe(h)}"><i></i>${nomesDe(h)}</em>` : ''}</span></button></li>`;
  /* Muitas histórias: uma pílula por tema e a busca por palavra. Só com dois temas ou mais */
  const temas = [...new Set(HIST.map(h => h.tema).filter(t => typeof t === 'string' && t))].sort((a, b) => a.localeCompare(b, 'pt')), filtroH = { tema: '', q: '' };
  const pilT = (t, rot) => `<button type="button" class="pil" data-tema-h="${esc(t)}" aria-pressed="${filtroH.tema === t}"><span>${T(rot)}</span></button>`;
  const barra = () => temas.length < 2 ? '' : `<div class="buscaA buscaH">${icone('busca')}<input type="text" id="hsBusca" value="${esc(filtroH.q)}" placeholder="Título, nome, lugar ou palavra" aria-label="Procurar nas histórias" autocapitalize="none" autocomplete="off" spellcheck="false" enterkeyhint="search"></div><div class="filtrosP" role="group" aria-label="Filtrar as histórias"><div>${pilT('', 'Todas')}${temas.map(t => pilT(t, t)).join('')}</div></div>`;
  function filtra(fala) { // procura no que está à vista: nome escondido não se acha
    const pal = chato(filtroH.q).split(/\s+/).filter(Boolean); let n = 0;
    for (const li of $$('.hsL>li', sec)) { const h = HIST.find(x => x.slug === $('[data-hist]', li).dataset.hist), tudo = chato([h.titulo, h.resumo, h.lugar, h.anos, corrido(h)].map(T).join(' ')); li.hidden = !((!filtroH.tema || h.tema === filtroH.tema) && pal.every(p => tudo.includes(p))); n += !li.hidden; }
    $$('[data-tema-h]', sec).forEach(b => b.setAttribute('aria-pressed', b.dataset.temaH === filtroH.tema)); $('.hsL', sec).classList.toggle('soUma', n < HIST.length); $('.vazioP', sec).hidden = !!n; if (fala) avisa(n === HIST.length ? 'Todas as histórias.' : plu(n, 'história', 'histórias') + '.');
  }
  sec.addEventListener('input', e => { if (e.target.id === 'hsBusca') { filtroH.q = e.target.value; filtra(); } });
  const capas = () => `<div class="pg">${pagina.cabeca('Histórias', 'O que os papéis contam quando a gente lê até o fim.')}${barra()}<ul class="hsL">${[HIST[0], ...HORD.filter(h => h !== HIST[0])].map((h, i) => cartao(h, !i)).join('')}</ul>${temas.length < 2 ? '' : '<p class="vazioP" hidden>Nenhuma história com essa escolha. <button type="button" class="lk" data-limpa-h>Ver todas</button></p>'}</div>`;

  /* ---------- A leitura ---------- */
  function fotos(ds) { // em fileiras da mesma altura, cada papel no seu formato
    const l = ds.map(k => DOCS.get(k)).filter(d => d && foto(d)), filas = []; let soma = 9; for (const d of l) { const p = pagina.forma(d); if (soma + p > 5.4 && soma > 1.4) { filas.push([]); soma = 0; } filas[filas.length - 1].push(d); soma += p; }
    return filas.map(f => `<div class="hsF" style="--s:${n2(f.reduce((a, d) => a + pagina.forma(d), 0))}">${f.map(d => `<button type="button" data-doc="${esc(d.slug)}" style="--p:${n2(pagina.forma(d))}">${pagina.papel(d)}<span>${T(d.titulo)}</span></button>`).join('')}</div>`).join('');
  }
  let mostrados; // papéis que já apareceram nesta leitura: a mesma foto não se repete ao lado da citação
  const BLOCO = {
    cap: b => `<h3 class="hsC"><small>${esc(b.data)}${b.sub ? `, ${esc(b.sub)}` : ''}</small>${T(b.tit)}</h3>`,
    p: b => paras(b.x),
    cita: b => { const d = DOCS.get(b.doc), f = d && foto(d) && !mostrados.has(d.slug); if (f) mostrados.add(d.slug); return `<figure class="hsQ"><blockquote>${b.x.map(x => `<p>${T(x)}</p>`).join('')}</blockquote>${f ? `<button type="button" class="hsM" data-doc="${esc(d.slug)}" tabindex="-1" aria-hidden="true">${pagina.papel(d)}</button>` : ''}<figcaption>${T(b.de)}${d ? `${/[.!?]$/.test(b.de) ? '' : '.'} ${pagina.elo(b.doc, foto(d) ? 'Ver a página' : 'Ver o papel')}` : ''}</figcaption></figure>`; },
    saiba: b => `<aside class="hsS"><h4>${T(b.tit)}</h4>${paras(b.x)}</aside>`,
    papel: b => { b.docs.forEach(k => mostrados.add(k)); return fotos(b.docs); },
    candidatos: b => `<div class="hsH">${b.l.map((x, i) => `<section class="h-${i % 3 + 1}"><h4>${T(x.n)}</h4><p><b>${T(x.f)}</b></p><p>${T(x.x)}</p><small>${T(x.v)}</small></section>`).join('')}</div>`,
    linha: b => `<ol class="hsT">${b.l.map(x => `<li class="h-${x.h && b.nomes?.[x.h - 1] ? (x.h - 1) % 3 + 1 : 0}${x.fraco ? ' hsDuv' : ''}"><span>${esc(x.data)}${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span><div>${x.h && b.nomes?.[x.h - 1] ? `<b>${T(b.nomes[x.h - 1])}${x.duv ? '?' : ''}</b>` : ''}<p>${comLinks(x.x)}</p>${x.como ? `<small>${comLinks(x.como)}</small>` : ''}</div></li>`).join('')}</ol>`,
    conta: b => `<div class="hsN"><table><caption class="so-fala">${T(b.tit || 'Conta')}</caption>${b.l.map(([a, n]) => `<tr><th scope="row">${T(a)}</th><td>${esc(n)}</td></tr>`).join('')}</table>${(b.f || []).map(x => `<p>${T(x)}</p>`).join('')}</div>`
  };
  function leitura(h) {
    const caps = h.blocos.filter(b => b.t === 'cap'), prox = HORD[(HORD.indexOf(h) + 1) % HORD.length], col = (t, s, l) => l?.length ? `<section>${selo(s)}<h4>${t}</h4>${l.map(x => `<p>${T(x)}</p>`).join('')}</section>` : ''; mostrados = new Set();
    return `<div class="pg hsP">${so1 ? '' : `<button type="button" class="bt hsV" data-capas>${icone('volta')}Todas as histórias</button>`}<article id="hist" aria-labelledby="histT">
      <header class="hsA"><p>${T(h.lugar)}, ${esc(h.anos)}</p><h2 id="histT" tabindex="-1">${T(h.titulo)}</h2><p class="rs1">${T(h.resumo)}</p>
        ${gente(h).length ? `<div class="hsG" role="group" aria-label="Quem aparece">${gente(h).map(([q, t]) => pagina.pessoa(q, T(t))).join('')}</div>` : ''}<div class="hsB">${pagina.btCopia('data-copiar', 'Copiar o texto')}</div></header>
      ${docsDaH(h).length ? `<div class="hsK"></div>` : ''}
      <div class="hsX">${caps.length > 1 ? `<nav class="hsI" aria-label="Partes desta história"><button type="button" data-partes aria-expanded="false"><span>Partes desta história</span>${icone('seta')}</button><ol>${caps.map((b, n) => `<li><button type="button" data-parte="${n}"><small>${esc(b.data)}</small><span>${T(b.tit)}</span></button></li>`).join('')}</ol></nav>` : ''}
        <div class="hsY">${h.blocos.map(b => BLOCO[b.t]?.(b) || '').join('')}</div></div>
      <footer class="hsZ"><div class="hs3">${col('O que está firme', 'provado', h.firme)}${col('O que é versão ou lembrança', 'provavel', h.lado)}${col('O que falta achar', 'falta', h.falta)}</div>
        ${h.fontes?.length ? `<div class="hsO"><h4>De onde veio</h4>${h.fontes.map(x => `<p>${T(x)}</p>`).join('')}</div>` : ''}
        <div class="pgF"><div>${pagina.btCopia('data-copiar', 'Copiar o texto')}<button type="button" class="bt impr" data-imprimir>${icone('imprimir')}Imprimir esta história</button></div></div></footer></article>
      ${prox !== h ? `<div class="hsW"><p>Próxima história</p><ul class="hsL">${cartao(prox, true)}</ul></div>` : ''}</div>`;
  }
  /* Na leitura, a capa vai de ponta a ponta quando a foto aguenta. A foto menor não é esticada: aparece o papel inteiro, solto, no tamanho dele. A conta muda com a janela. */
  function poeCapa() {
    const k = $('.hsK', sec), h = k?.clientWidth && HIST.find(x => x.slug === histSel); if (!h) return; const d = docDaCapa(h), w = pagina.largo(d), cheia = String(w * 1.2 >= k.clientWidth); if (k.dataset.cheia === cheia) return;
    k.dataset.cheia = cheia; k.innerHTML = cheia === 'true' ? capa(h) : `<span class="hsSo" style="--p:${n2(pagina.forma(d))};--w:${w}px">${pagina.papel(d)}</span>`; pagina.olha(sec);
  }
  addEventListener('resize', poeCapa);
  let yCapas = 0; // onde a pessoa estava nas capas, para voltar ao mesmo lugar
  const partes = abre => { const n = $('.hsI', sec); if (!n) return; n.classList.toggle('hsAb', abre); $('[data-partes]', n).setAttribute('aria-expanded', abre); };
  function pinta() {
    const h = HIST.find(x => x.slug === histSel); if (!HIST.length) return; sec.innerHTML = h ? leitura(h) : capas(); sec.onscroll = null;
    if (!h && temas.length > 1) { filtra(); pagina.prende(sec); } pagina.estreia(sec); pagina.olha(sec); if (!h) return; poeCapa();
    const caps = h.blocos.filter(b => b.t === 'cap'), dito = $('[data-partes] span', sec), l = $$('.hsI [data-parte]', sec), alvos = $$('.hsC', sec), ol = $('.hsI ol', sec); if (!l.length) return;
    pagina.segue(sec, '.hsC', e => {
      const n = alvos.indexOf(e); if (ol.dataset.n === String(n)) return; ol.dataset.n = n; dito.textContent = n < 0 ? 'Partes desta história' : troca(caps[n].tit); l.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      const b = l[n]; if (b && ol.scrollHeight > ol.clientHeight) ol.scrollTop = b.offsetTop - ol.clientHeight / 2;
    });
  }
  function mostra(k, y = 0) { // troca de capas para leitura e de volta, dentro da mesma página
    if (!histSel && estado.aba === 'historias') yCapas = sec.scrollTop; histSel = k;
    if (estado.aba === 'historias') { pinta(); if (!calmo()) $('.pg', sec).animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' }); } else { feitas.delete('historias'); aba('historias'); }
    sec.scrollTop = y;
  }
  sec.volta = () => { if (!histSel || so1 || sec.scrollTop > 40) return false; const k = histSel; mostra(null, yCapas); $(`[data-hist="${CSS.escape(k)}"]`, sec)?.focus({ preventScroll: true }); return true; }; // tocar de novo na aba sobe; já no alto, volta para as capas
  sec.addEventListener('click', e => {
    const f = e.target.closest('[data-tema-h],[data-limpa-h]');
    if (f) { const limpa = f.dataset.limpaH !== undefined; filtroH.tema = limpa ? '' : f.dataset.temaH; if (limpa) { filtroH.q = $('#hsBusca', sec).value = ''; } filtra(true); if (limpa) $('#hsBusca', sec).focus({ preventScroll: true }); return; }
    const b = e.target.closest('[data-parte],[data-partes],[data-capas]'); if (!b) { partes(false); return; }
    if (b.dataset.capas !== undefined) { sec.scrollTop = 0; sec.volta(); } else if (b.dataset.partes !== undefined) partes(b.getAttribute('aria-expanded') !== 'true');
    else { partes(false); $$('.hsC', sec)[+b.dataset.parte].scrollIntoView({ block: 'start', behavior: pagina.rola() }); }
  });
  sec.addEventListener('keydown', e => { if (e.key === 'Escape' && $('.hsI.hsAb', sec)) { partes(false); $('[data-partes]', sec).focus(); } });
  return { pagHistorias: pinta, vaiHist(k) { if (visor.open) visor.close(); mostra(k); $('#histT')?.focus({ preventScroll: true }); } };
})();
PAGINAS.historias = pagHistorias;
document.addEventListener('click', e => { const b = e.target.closest('[data-hist]'); if (b && !b.closest('#busca')) { e.preventDefault(); vaiHist(b.dataset.hist); } });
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
document.addEventListener('click', e => {
  const b = e.target.closest('[data-copiar]'), h = b && HIST.find(x => x.slug === histSel); if (h) pagina.copiaDe(b, () => textoZap(h), 'Copiado. Cole na conversa');
});
