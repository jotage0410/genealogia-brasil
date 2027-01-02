/* Liga tudo: as vistas, os menus, a busca e o que a página lembra. */
const JEITOS = { familia, leque, arvore, datas, mapa };
const atual = () => JEITOS[estado.modo];
const palcoDe = v => v.palco || v.svg;
const feitas = new Set();
const avisa = (() => { const e = document.createElement('div'); e.className = 'so-fala'; e.setAttribute('aria-live', 'polite'); document.body.append(e); return t => { e.textContent = t; }; })();
/* Recado curto na tela, que some sozinho. bt: { rotulo, faz } põe um botão nele */
const recado = (() => {
  const e = $('#recado'); let t = 0;
  return (texto, ms = 4200, cl = '', bt = null) => {
    clearTimeout(t); e.textContent = texto; e.className = cl; e.classList.toggle('comBt', !!bt); e.hidden = false; avisa(texto);
    if (bt) { const b = document.createElement('button'); b.type = 'button'; b.textContent = bt.rotulo; b.addEventListener('click', () => { e.hidden = true; bt.faz(); }); e.append(b); }
    t = setTimeout(() => { e.classList.add('foi'); t = setTimeout(() => { e.hidden = true; }, 320); }, ms);
  };
})();
const someRecado = () => { const e = $('#recado'); if (!e.hidden) e.classList.add('foi'); };
addEventListener('pointerdown', e => { if ($('#recado').matches('.comBt:not(.foi)') && !e.target.closest('#recado')) someRecado(); }, true); // o que tem botão demora mais: um toque fora tira

/* ---------- Vistas ---------- */
function legenda() {
  const v = atual(), casas = () => `<ul>${['provado', 'certo', 'provavel', 'familia', 'pista'].filter(n => n !== 'pista' || estado.pistas).map(n => `<li>${casaPequena(n, 4)}${NIVEIS[n].rot}</li>`).join('')}${estado.modo === 'familia' ? legendaEspera() : ''}</ul><ul class="tint">${RAMOS_SIM.map(r => `<li class="t${r}"><i></i>${esc(RAMOS[r].nome)}</li>`).join('')}</ul>`;
  $('#legendaCorpo').innerHTML = (v.legenda ? v.legenda() : casas()) + legendaOrigem();
}
const dedo = new Mola({ valor: MODOS.indexOf(estado.modo), resposta: .34, aoMudar: x => { $('.vistas .dedo').style.transform = `translateX(${n2(x * 100)}%)`; } });
function botoes() {
  $$('.vistas [data-modo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === estado.modo));
  document.body.dataset.modo = estado.modo;
  $$('[data-ctl]').forEach(e => { e.hidden = e.dataset.ctl !== estado.modo; }); $('#mapinha').hidden = estado.modo !== 'arvore';
  for (const [k, v] of Object.entries(JEITOS)) palcoDe(v).toggleAttribute('hidden', estado.modo !== k);
  $('#gNum').textContent = plu(estado.geracoes, 'geração', 'gerações'); $('#gMenos').disabled = estado.geracoes <= 3; $('#gMais').disabled = estado.geracoes >= MAXG; $('#gTodas').disabled = estado.geracoes >= MAXG;
  $('#bPistas').setAttribute('aria-checked', estado.pistas);
  $('#bIrmaos').hidden = estado.modo !== 'arvore'; $('#bIrmaos').setAttribute('aria-checked', estado.irmaos);
  $('#bJuntar').hidden = ![...PES.keys()].some(q => ePonteiro(q) && !acimaDePonteiro(q)); $('#bJuntar').setAttribute('aria-checked', estado.juntar);
  $('#bVivos').setAttribute('aria-checked', estado.esconder); $('#bLegenda').setAttribute('aria-checked', $('#legenda').open);
  $$('[data-tema]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tema === estado.tema)); $$('[data-origem]').forEach(b => b.setAttribute('aria-pressed', b.dataset.origem === estado.origem));
  if (!RECORTE && $('#bInicio span').textContent !== tituloFam()) { $('#bInicio span').textContent = document.title = tituloFam(); ajustaTitulo(); }
  ajeitaCtl();
}
/* Os comandos da vista ficam embaixo, à esquerda. No celular, ou se não há lugar ao lado das abas, vão para o menu "Como mostrar".
   Na Árvore, abrir e fechar tudo nunca se esconde: faltando lugar, fica só o botão que serve naquela hora. */
function ajeitaCtl() {
  const fora = $('#ctlVista'), menu = $('#ctlMenu'), cs = $$('[data-ctl]'), leva = c => { if (cs[0].parentNode !== c) c.append(...cs); };
  const tem = cs.some(c => !c.hidden && c.childElementCount); fora.hidden = menu.hidden = !tem; if (!tem || estado.aba !== 'arvore') return;
  const cabe = () => fora.scrollWidth <= fora.parentNode.clientWidth + 1; fora.classList.remove('um');
  if (!celular()) { leva(fora); if (cabe()) { menu.hidden = true; return; } }
  if (estado.modo === 'arvore') { fora.append($('#ctlArvore')); fora.classList.add('um'); if (celular() || cabe()) { menu.hidden = true; return; } }
  leva(menu); menu.append($('#ctlArvore')); fora.hidden = true;
}
/* Faz a vista chegar na hora, sem andar: o voo precisa saber onde cada um vai parar */
function semAndar(V, f) {
  const antes = []; for (const [k, i] of [['vai', 3], ['leva', 1]]) if (V[k]) { const o = V[k]; antes.push([k, Object.hasOwn(V, k) ? o : null]); V[k] = (...a) => { a[i] = 0; return o.apply(V, a); }; }
  try { f(); } finally { for (const [k, o] of antes) if (o) V[k] = o; else delete V[k]; }
}
/* O que decide o desenho de uma vista: tudo de `estado`, o tamanho da janela e quantas vezes a página já foi refeita.
   Se nada disso mudou desde que se saiu dela, a vista volta como estava, sem desenhar tudo de novo. */
let refeita = 0;
const retrato = () => JSON.stringify(estado, (k, v) => ['aba', 'modo', 'tema'].includes(k) ? undefined : v instanceof Set ? [...v] : v) + [innerWidth, innerHeight, refeita];
/* Entra na vista escolhida. Só na abertura da página a árvore sobe; vindo de outra vista, quem traz as pessoas é o voo */
function entra(voando, levado = null) { // levado: quem estava no meio da Família, sem ficha aberta
  const v = atual(), nova = !v.entrou, leva = levado ? antepassadoDe(levado) : 0, quem = estado.sel || leva; v.entrou = true;
  semAndar(v.vista, () => {
    if (nova || v.visto !== retrato()) v.desenha(); else acende(v, 0);
    if (nova) v.inicio(0); else if (!v.vista.tocado) v.cabe(0);
    if (nova && !voando) v.desenha('sobe');
    if (quem) { if (v.mostra(quem)) { v.desenha(); botoes(); } if (voando) traz(v, quem, true); if (leva) { acende(v, leva); if (v === arvore && !noDe(levado).pos) v.traz(levado, true); } }
  });
  if (estado.sel && !voando) setTimeout(() => traz(v, estado.sel, true), 30);
  porcento.anda();
}
function modo(m) {
  if (m === estado.modo || !JEITOS[m]) return;
  const velha = atual(), visivel = estado.aba === 'arvore', de = visivel ? velha.pontos() : null, leva = visivel && velha === familia && !estado.sel && familia.foco !== 'p1' ? familia.foco : null; if (visivel) velha.visto = retrato(); velha.sai?.();
  estado.modo = m; guarda.poe('modo', m); escondeDica(); someRecado(); dedo.vai(MODOS.indexOf(m)); botoes(); legenda();
  $(`.vistas [data-modo=${m}]`).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (!visivel) return;
  entra(true, leva); voo(de, atual().pontos(), { sai: palcoDe(velha) });
}
function aba(a) {
  if (a === estado.aba && a === 'arvore') return; if (estado.aba === 'arvore') atual().visto = retrato();
  estado.aba = a; escondeDica(); someRecado(); document.body.dataset.aba = a;
  $$('#abas [data-aba]').forEach(b => b.dataset.aba === a ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('#bOutros').toggleAttribute('aria-current', ['tempo', 'duvidas', 'pesquisa'].includes(a));
  $$('main > section').forEach(s => { s.hidden = s.id !== 'aba-' + a; });
  $('#zoom').hidden = a !== 'arvore';
  if (a === 'arvore') { ajeitaCtl(); entra(); } else { if (!painel.hidden) fechaPainel(); if (!feitas.has(a)) { PAGINAS[a](); feitas.add(a); } }
}
/* O que está fora da vista também perde os nomes. Cada parte se refaz inteira quando é aberta de novo. */
function limpaOcultos() {
  $$('.pagina[hidden]').forEach(s => s.replaceChildren()); escondeDica(); dica.replaceChildren(); dicaM.html = ''; if (!busca.open) { bLis.replaceChildren(); bTxt.value = ''; }
  const vistas = Object.entries(JEITOS).filter(([k]) => k !== estado.modo || estado.aba !== 'arvore').map(([, v]) => palcoDe(v));
  for (const x of [...vistas, ...$$('#quadro > .lq-fora').filter(e => e.hidden || vistas.includes(leque.svg))]) {
    const w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT); while (w.nextNode()) w.currentNode.data = escondeVivos(w.currentNode.data);
    [x, ...$$('[aria-label],[title]', x)].forEach(e => ['aria-label', 'title'].forEach(a => e.hasAttribute(a) && e.setAttribute(a, escondeVivos(e.getAttribute(a)))));
  }
}
function refaz(e) { // quando muda o que se pode mostrar, ou quando alguém é anotado
  const chega = e?.type === 'gente' && estado.aba === 'arvore' && atual() === familia && familia.vista.raf; // a Família já está levando a pessoa nova para o lugar: desenhar de novo cortaria o movimento
  refeita++; memo.clear(); memoQ.clear(); feitas.clear(); fichario = null; botoes(); legenda(); if (RECORTES.length) { recorte.poe(); ajustaTitulo(); }
  for (const v of Object.values(JEITOS)) if (!chega || v !== familia) v.refaz?.();
  if (estado.aba === 'arvore') { if (!chega) atual().desenha(); } else { const s = $('#aba-' + estado.aba), y = s.scrollTop; PAGINAS[estado.aba](); feitas.add(estado.aba); s.scrollTop = y; }
  if (estado.esconder) limpaOcultos();
  refazFicha();
}

/* ---------- Menus: um aberto por vez ----------
   No computador, o menu nasce do botão e volta para ele. No celular, é uma folha: sobe de baixo e desce com o dedo.
   Pelo teclado abre e fecha na hora. Qualquer botão com data-menu="id" abre o .menu com esse id. */
const menu = (() => {
  const veu = $('#veu'), livres = 'button:not(:disabled):not([hidden]),select,input,a[href]', folha = new Mola({ resposta: .36, aoMudar: poe, aoParar: m => { if (m.alvo > 0 && el === null) some(); } });
  let el = null, bt = null, sheet = null, alto = 1;
  function poe(y) { if (!sheet) return; sheet.style.transform = y ? `translateY(${n1(y)}px)` : ''; veu.style.opacity = Math.max(0, Math.min(1, 1 - y / alto)); }
  function some() { if (!sheet) return; sheet.hidden = veu.hidden = true; sheet.style.transform = veu.style.opacity = ''; sheet = null; }
  function lugar(m, b) { // perto do botão, sem sair da tela
    const r = b.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight, emCima = r.top > innerHeight / 2;
    m.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.right - w)) + 'px'; m.style.top = Math.max(12, emCima ? r.top - h - 8 : Math.min(innerHeight - h - 12, r.bottom + 8)) + 'px';
  }
  function abre(m, b, tecla) {
    if (el === m) { fecha(tecla); return; }
    if (el) fecha(true, false); if (sheet && sheet !== m) { folha.para(); some(); }
    el = m; bt = b; b?.setAttribute('aria-expanded', 'true'); escondeDica(); someRecado(); const voltando = !m.hidden; m.hidden = false; if (m.id === 'menuMostrar') botoes();
    if (celular()) {
      sheet = m; alto = m.offsetHeight; veu.hidden = false; veu.style.pointerEvents = ''; m.scrollTop = 0;
      if (tecla) folha.poe(0); else { if (!voltando) folha.poe(alto); folha.vai(0, { velocidade: 0, resposta: .38 }); }
    } else { if (!voltando) lugar(m, b); abreDe(m, tecla ? null : b); }
    (tecla ? $$(livres, m).find(x => x.offsetWidth) || m : m).focus({ preventScroll: true });
  }
  async function fecha(naHora, foco = true, v = 0) {
    if (!el) return; const m = el, b = bt; el = bt = null; b?.setAttribute('aria-expanded', 'false');
    if (foco && m.contains(document.activeElement)) (b?.offsetWidth ? b : document.body).focus({ preventScroll: true });
    if (sheet === m) { veu.style.pointerEvents = 'none'; if (naHora) { folha.poe(alto); some(); } else folha.vai(alto, { velocidade: v, resposta: .3 }); }
    else if (await fechaPara(m, naHora ? null : b) && el !== m) m.hidden = true;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-menu]'); if (b) { abre($('#' + b.dataset.menu), b, !e.detail); return; }
    const l = el && e.target.closest('.linhaM'); if (!l) return;
    const a = l.dataset.aciona && $('#' + l.dataset.aciona), t = !e.detail; fecha(t || !!a, !a); if (a?.dataset.menu) abre($('#' + a.dataset.menu), $('#bOutros'), t); else a?.click();
  });
  document.addEventListener('pointerdown', e => { if (el && !el.contains(e.target) && !bt?.contains(e.target)) fecha(false, false); }, true);
  document.addEventListener('keydown', e => {
    if (!el) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecha(true); return; }
    if (e.key !== 'Tab') return; // o Tab dá a volta dentro do menu
    const l = $$(livres, el).filter(x => x.offsetWidth), i = l.indexOf(document.activeElement), j = e.shiftKey ? i - 1 : i + 1; if (!l.length || i >= 0 && l[j]) return;
    e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus();
  }, true);
  /* A folha acompanha o dedo, resiste para cima e, solta com pressa para baixo, vai embora */
  const rastro = new Rastro(); let d = null, mudo = 0;
  for (const m of $$('.menu')) {
    m.addEventListener('pointerdown', e => { if (sheet !== m || e.target.closest('select') || m.scrollTop > 0) return; d = { id: e.pointerId, y: e.clientY, x: e.clientX, de: folha.valor, foi: false }; rastro.limpa().poe(0, e.clientY, e.timeStamp); });
    m.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return; const dy = e.clientY - d.y; rastro.poe(0, e.clientY, e.timeStamp);
      if (!d.foi) { if (Math.abs(dy) < 8 || dy < 0 && m.scrollHeight > m.clientHeight + 1) return; d.foi = true; d.y = e.clientY; d.de = folha.valor; try { m.setPointerCapture(e.pointerId); } catch { /* o dedo já saiu */ } return; }
      const y = d.de + dy; folha.poe(y < 0 ? -elastico(-y, alto) : y);
    });
    const solta = e => { if (!d || e.pointerId !== d.id) return; const foi = d.foi; d = null; if (!foi) return; mudo = performance.now() + 60; const v = rastro.velocidade(e.timeStamp).y; if (e.type === 'pointerup' && folha.valor + projeta(v, .99) > alto * .42) fecha(false, false, v); else folha.vai(0, { velocidade: v }); };
    m.addEventListener('pointerup', solta); m.addEventListener('pointercancel', solta);
    m.addEventListener('click', e => { if (performance.now() < mudo) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  return { abre, fecha, get aberto() { return el; } };
})();

/* ---------- Comandos ---------- */
$('#abas').addEventListener('click', e => { const b = e.target.closest('button[data-aba]'); if (!b) return; if (b.dataset.aba === 'arvore' && estado.aba === 'arvore') modo('arvore'); else aba(b.dataset.aba); }); // já nesta parte, tocar de novo em Árvore leva ao desenho da árvore
$$('[data-pula]').forEach(b => b.addEventListener('click', () => { // pelo teclado: sem passar por cada nome da página
  if (b.dataset.pula === 'partes') { ($$('#abas [aria-current]').find(x => x.offsetWidth) || $('#abas button')).focus(); return; }
  const s = $('#aba-' + estado.aba), alvo = estado.aba === 'arvore' ? $$('[tabindex="0"],button', palcoDe(atual())).find(x => x.getClientRects().length) : $('h2', s); if (alvo && !alvo.matches('button,a,[tabindex]')) alvo.tabIndex = -1; (alvo || s).focus();
}));
$('#bInicio').addEventListener('click', () => { if (estado.aba !== 'arvore') aba('arvore'); fechaPainel(); atual().cabe(); });
let querVer = ''; // o último botão tocado
$$('.vistas [data-modo]').forEach(b => b.addEventListener('click', () => {
  const m = querVer = b.dataset.modo; if (JEITOS[m].entrou) { modo(m); return; }
  dedo.vai(MODOS.indexOf(m)); requestAnimationFrame(() => setTimeout(() => { if (querVer === m) modo(m); }, 0)); // a primeira vez de uma vista custa mais: o botão responde antes
}));
const mudaG = g => { g = Math.max(3, Math.min(MAXG, g)); if (g === estado.geracoes) return; estado.geracoes = g; botoes(); leque.desenha('muda'); leque.cabe(); if (estado.sel && !leque.C.has(estado.sel)) fechaPainel(); };
$('#gMenos').addEventListener('click', () => mudaG(estado.geracoes - 1));
$('#gMais').addEventListener('click', () => mudaG(estado.geracoes + 1));
$('#gTodas').addEventListener('click', () => mudaG(MAXG));
for (const [b, abre] of [['#aAbrir', true], ['#aFechar', false]]) $(b).addEventListener('click', () => { arvore.tudo(abre); if (!$(b).offsetWidth) $(abre ? '#aFechar' : '#aAbrir').focus({ preventScroll: true }); avisa(abre ? 'Árvore toda aberta' : 'Ramos fechados'); });
$('#bPistas').addEventListener('click', () => {
  estado.pistas = !estado.pistas; fichario = null; botoes(); if (!estado.pistas && ePista(estado.sel)) fechaPainel();
  if (estado.aba !== 'arvore') return;
  const v = atual(), t = v.vista.tocado; v.desenha('muda', t && v === arvore ? (estado.sel || 1) : null); if (!t) { v.cabe(); if (estado.sel) setTimeout(() => traz(v, estado.sel, false), 480); }
});
$('#bIrmaos').addEventListener('click', () => {
  estado.irmaos = !estado.irmaos; estado.irmX.clear(); guarda.poe('irmaos', estado.irmaos ? 'sim' : 'nao'); botoes();
  const t = arvore.vista.tocado; arvore.desenha('muda', t ? estado.sel || 1 : null); if (!t) arvore.cabe();
  avisa(estado.irmaos ? 'Os irmãos estão à mostra.' : 'Os irmãos foram escondidos.');
});
$('#bJuntar').addEventListener('click', () => {
  estado.juntar = !estado.juntar; guarda.poe('juntar', estado.juntar ? 'sim' : 'nao'); refaz(); if (estado.aba === 'arvore' && !atual().vista.tocado) atual().cabe();
  avisa(estado.juntar ? 'Quem vem por dois ramos aparece uma vez só.' : 'Cada ramo mostra todos os seus antepassados.');
});
$('#bVivos').addEventListener('click', () => {
  estado.esconder = !estado.esconder; guarda.poe('esconder', estado.esconder ? 'sim' : 'nao'); refaz(); if (!estado.esconder) { avisa('Os nomes de quem está vivo voltaram.'); return; }
  if (celular()) menu.fecha(false, false); // o aviso fica embaixo da folha
  recado('Nomes escondidos aqui. O arquivo da página ainda tem os nomes: para mandar, use uma imagem ou a versão sem os vivos.', 12000, '', { rotulo: 'Compartilhar imagem', faz: () => imagem.abre({ botao: $('#bEnviar') }) });
});
$('#bLegenda').addEventListener('click', () => { const l = $('#legenda'); l.open = !l.open; guarda.poe('legenda', l.open ? 'sim' : 'nao'); if (l.open && celular()) menu.fecha(); });
$('#legenda').addEventListener('toggle', () => { const l = $('#legenda'), v = atual(); $('#bLegenda').setAttribute('aria-checked', l.open); if (!l.open) guarda.poe('legenda', 'nao'); if (estado.aba === 'arvore' && (v === leque || v === arvore) && v.entrou && !v.vista.tocado && painel.hidden) v.cabe(); });
$('#menuMostrar').addEventListener('click', e => {
  const b = e.target.closest('[data-tema],[data-origem]'); if (!b) return;
  if (b.dataset.tema) tema.poe(b.dataset.tema); else { estado.origem = b.dataset.origem; guarda.poe('origem', estado.origem); refaz(); }
  botoes();
});
const zoomBt = f => { const V = atual().vista; V.tocado = true; const { w, h } = V.tamanho(), k = Math.max(V.min, Math.min(V.max, (V.meta?.k ?? V.k) * f)), g = k / V.k, l = areaLivre(w, h), cx = (l.l + l.r) / 2, cy = (l.t + l.b) / 2; V.vai(cx - (cx - V.x) * g, cy - (cy - V.y) * g, k, 260); porcento.anda(); };
$('#zMais').addEventListener('click', () => zoomBt(1.45));
$('#zMenos').addEventListener('click', () => zoomBt(1 / 1.45));
$('#zTudo').addEventListener('click', () => { atual().cabe(); porcento.anda(); });
$('#zCheia').addEventListener('click', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => { recado('O navegador não deixou abrir em tela cheia.'); }); });
document.addEventListener('fullscreenchange', () => { const t = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; $('#zCheia').setAttribute('aria-label', t); $('#zCheia').title = t; });
if (!document.documentElement.requestFullscreen) $('#zCheia').hidden = true;

/* A porcentagem do zoom, enquanto a vista anda. Na árvore e no leque, 100% é o tamanho do desenho; nas datas e no mapa, tudo à vista (V.cem ou V.min) */
const porcento = (() => {
  let ate = 0, dito = '';
  const passo = t => {
    const v = atual(), V = v.vista, p = Math.round((V.cem ? V.k / V.cem : v.palco && V.min ? V.k / V.min : V.k) * 100), s = p < 1000 ? p + '%' : Math.round(p / 100) + '×';
    if (s !== dito) $('#zNum').textContent = dito = s; $('#zoom').classList.toggle('mexeu', !!V.tocado);
    return !!V.raf || t < ate;
  };
  const anda = () => { ate = performance.now() + 700; relogio.liga(passo); };
  for (const q of ['wheel', 'pointermove', 'pointerup', 'gesturechange']) $('#quadro').addEventListener(q, e => { if (q !== 'pointermove' || e.buttons) anda(); }, { passive: true });
  return { anda };
})();

/* Abre um lugar no mapa, venha de onde vier */
function vaiLugar(slugs) { if (visor.open) visor.close(); if (estado.aba !== 'arvore') aba('arvore'); modo('mapa'); mapa.abreLugar(slugs); }

/* Cliques que valem na página inteira */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-abre],[data-irm],[data-doc],[data-lugar],[data-fecha],[data-fr],[data-dec],[data-imprimir]'); if (!b) return;
  if (b.matches('a')) e.preventDefault();
  if (b.dataset.imprimir !== undefined) { setTimeout(() => window.print(), b.closest('.menu') ? 60 : 0); return; }
  if (b.dataset.abre) { if (visor.open) visor.close(); abrePessoa(+b.dataset.abre, { perto: true }); } // numa página de texto a ficha abre por cima, e a leitura continua onde estava
  else if (b.dataset.irm) { if (visor.open) visor.close(); abreIrmao(b.dataset.irm); }
  else if (b.dataset.doc) vaiDoc(b.dataset.doc, b.closest('#painel') ? [...new Set($$('#painel [data-doc]').map(x => x.dataset.doc))] : b.closest('#aba-documentos') ? $$('#aba-documentos [data-doc]').map(x => x.dataset.doc) : null);
  else if (b.dataset.lugar) vaiLugar(b.dataset.lugar);
  else if (b.dataset.fecha !== undefined) fechaPainel();
  else if (b.dataset.fr) { filtro[b.dataset.q] = +b.dataset.fr; (b.dataset.q === 'ramo' ? pagDocumentos : pagTempo)(); $(`#aba-${estado.aba} [data-fr="${b.dataset.fr}"]`)?.focus({ preventScroll: true }); }
  else if (b.dataset.dec) $('#dec-' + b.dataset.dec)?.scrollIntoView({ block: 'start', behavior: calmo() ? 'auto' : 'smooth' });
});
painel.addEventListener('click', e => { if (estado.aba !== 'arvore' && e.target.closest('[data-ver]')) aba('arvore'); }, true); // "Ver no mapa", de uma ficha aberta por cima de uma página
document.addEventListener('change', e => { if (e.target.id === 'fTipo') { filtro.tipo = e.target.value; pagDocumentos(); $('#fTipo').focus(); } });
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); busca.open ? busca.close() : abreBusca(); return; }
  if (e.key === 'Escape' && !busca.open && !visor.open && !painel.hidden) { e.preventDefault(); fechaPainel(); return; }
  if (estado.aba !== 'arvore' || busca.open || visor.open || menu.aberto || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input,select,textarea')) return;
  if (e.key === '+' || e.key === '=') $('#zMais').click(); else if (e.key === '-') $('#zMenos').click(); else if (e.key === '0') $('#zTudo').click();
});

/* ---------- Busca, com e sem acento ---------- */
const busca = $('#busca'), bTxt = $('#buscaTexto'), bLis = $('#buscaLista'); let bSel = 0, fichario = null;
$('#tecla').textContent = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl K';
function abreBusca() { if (visor.open) visor.close(); menu.fecha(true, false); escondeDica(); someRecado(); busca.showModal(); bTxt.value = ''; achaTudo(); bTxt.focus(); }
/* Tudo que se pode achar, já sem acento e com o texto pronto. Refeito quando muda quem pode aparecer.
   Cada ficha: q (o que abre), n (nome), o (outros nomes), g (o parentesco), s (o que vai embaixo), t (ramo) e o selo ou a foto. */
function fichas() {
  const f = (at, n, s, x = {}) => { const chaves = [n, ...(x.o || [])].map(chato); if (x.g) PARENTESCO.set(chaves, jeitosDeDizer(x.g)); return { at, n, s: s.filter(Boolean).join(', '), chaves, ...x }; };
  const gente = [...PES.keys()].filter(q => !FORA.has(q)).sort((a, b) => a - b).map(pos => { const p = PES.get(pos), v = oculto(pos); return f(`data-pos="${pos}"`, nome(pos), [pos > 1 ? maiuscula(grau(pos)) : '', lado(pos), anos(p)], { o: outrosDe('p' + pos), g: grau(pos), t: ramo(pos), selo: pos > 1 && !v ? nivel(pos) : '' }); });
  const par = [...GENTE.values()].filter(n => !n.pos && !n.mesmo).map(n => f(`data-gente="${esc(n.id)}"`, nomeDe(n.id), [maiuscula(relacaoCom(n.id)), anosDe(n.id)], { o: outrosDe(n.id), g: relacaoCom(n.id).split(' ')[0], t: n.ramo, selo: omite(n) ? '' : n.nivel }));
  const lugs = [...LUG.values()].map(l => f(`data-lug="${esc(l.slug)}"`, l.nome, [l.regiao], { ic: 'lugar' })), hist = HIST.map(h => f(`data-hist="${esc(h.slug)}"`, troca(h.titulo), [h.anos], { o: [troca(h.resumo)], ic: 'historias' }));
  const docs = ordemDocs().map(d => f(`data-slug="${esc(d.slug)}"`, troca(d.titulo), [tipoNome(d.tipo), dataBonita(d.data) || d.ano], { ic: 'documentos', foto: foto(d) }));
  return [['Antepassados', gente, 40], ['Outros parentes', par, 24], ['Histórias', hist, 6], ['Lugares', lugs, 6], ['Documentos', docs, 14]];
}
/* "vó", "vovô" e "avós" também acham a avó e o avô. Quem escreve o acento quer só um dos dois */
const PARENTESCO = new WeakMap(), SONS_DE = new WeakMap(), CARINHO = { pai: ['papai'], mãe: ['mamãe'], avô: ['vô', 'vovô'], avó: ['vó', 'vovó'], bisavô: ['bisa', 'biso', 'bisô'], bisavó: ['bisa'], tio: ['titio'], tia: ['titia'] };
const jeitosDeDizer = g => g.split('-').flatMap(x => [x, ...(CARINHO[x] || [])]).concat(g).flatMap(x => /av[ôó]$/.test(x) ? [x, x.replace(/av[ôó]$/, 'avós')] : /^(pai|mãe)$/.test(x) ? [x, 'pais'] : [x, x + 's']);
const dizem = (l, p) => l.some(x => { const y = chato(p) === p ? chato(x) : x; return y === p || p.length > 2 && !/[óô]$/.test(p) && y.startsWith(p); });
const sonsDe = c => { if (!SONS_DE.has(c)) SONS_DE.set(c, c.map(x => x.split(/[^a-z0-9]+/).filter(Boolean).map(comoSoa))); return SONS_DE.get(c); };
const digitado = (i = bTxt) => i.value.normalize('NFC').toLowerCase().trim().split(/\s+/).filter(Boolean);
/* 0 se falta alguma palavra. Vale mais o parentesco, o nome que começa igual e a palavra que começa igual. A que só soa igual (Manoel e Manuel) fica no fim */
function nota(chaves, q, pal, cru = pal) {
  const par = PARENTESCO.get(chaves), diz = cru.map(p => !!par && dizem(par, p)), sons = sonsDe(chaves); let m = 0;
  chaves.forEach((c, i) => {
    let soma = c.startsWith(q) ? 5 : 1; const w = ' ' + c;
    for (const [j, p] of pal.entries()) { const k = c.includes(p); if (diz[j]) soma += 9; else if (k) soma += w.includes(' ' + p) ? 2 : 0; else if (p.length > 2 && sons[i].includes(comoSoa(p))) soma -= .5; else return; }
    m = Math.max(m, .1, soma + (i ? 0 : 1));
  }); return m;
}
/* Uma letra a mais, a menos, trocada ou fora do lugar. Em palavra comprida, duas */
function distancia(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9; let x = [], y = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const z = [i]; for (let j = 1; j <= b.length; j++) z[j] = Math.min(y[j] + 1, z[j - 1] + 1, y[j - 1] + (a[i - 1] !== b[j - 1]), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? x[j - 2] + 1 : 9); x = y; y = z; }
  return y[b.length];
}
function parecido(chaves, pal, cru = pal) {
  const par = PARENTESCO.get(chaves), sons = sonsDe(chaves); let m = 9;
  chaves.forEach((c, i) => { let soma = 0; for (const [j, p] of pal.entries()) {
    if (par && dizem(par, cru[j]) || c.includes(p)) continue; const s = comoSoa(p), max = s.length < 4 ? 0 : s.length < 7 ? 1 : 2, d = Math.min(9, ...sons[i].map(w => Math.min(distancia(s, w, max), s.length > 4 && w.length > s.length ? distancia(s, w.slice(0, s.length), max) + .5 : 9))); if (d > max + .5) return; soma += d;
  } m = Math.min(m, soma); }); return m < 9 ? 10 - m : 0;
}
function realca(s, pal) { // marca no nome o que foi digitado
  const c = chato(s); if (c.length !== s.length || !pal.length) return esc(s);
  const m = new Array(s.length).fill(false); for (const p of pal) for (let i = (' ' + c).indexOf(' ' + p); i >= 0; i = (' ' + c).indexOf(' ' + p, i + 1)) m.fill(true, i, i + p.length);
  return s.replace(/[\s\S]/g, (x, i) => `${m[i] && !m[i - 1] ? '<mark>' : ''}${esc(x)}${m[i] && !m[i + 1] ? '</mark>' : ''}`);
}
let falaB = 0;
function achaTudo() {
  const cru = digitado(), pal = cru.map(chato), q = pal.join(' '); fichario ||= fichas();
  const linha = (x, leve) => {
    const ou = pal.length && x.t !== undefined && !nota([x.chaves[0]], q, pal) ? (x.o || []).find(o => nota([chato(o)], q, pal)) : '';
    const fig = x.foto ? `<img src="${x.foto}" alt="" loading="lazy" decoding="async">` : x.ic ? icone(x.ic) : x.selo ? selo(x.selo, x.t) : `<i class="ponto t${x.t}"></i>`;
    return `<div role="option" class="op${leve ? ' leve' : ''}" ${x.at}><span class="fig${x.t !== undefined ? ' t' + x.t : ''}">${fig}</span><span><b class="nm-b">${realca(x.n, pal)}</b><small>${esc([x.s, ou ? 'também ' + ou : ''].filter(Boolean).join(', '))}</small></span></div>`;
  };
  const poe = (l, conta) => l.map(x => [conta(x), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]);
  const grupos = fichario.map(([tit, l, max], i) => {
    if (!pal.length) return i ? null : [tit, l, false, l.length];
    const r = poe(l, x => nota(x.chaves, q, pal, cru)); return r.length && [tit, r.slice(0, max).map(x => x[1]), i > 1, r.length, i];
  }).filter(Boolean);
  if (pal.length && !grupos.some(g => g[4] < 2)) { const r = poe([...fichario[0][1], ...fichario[1][1]], x => parecido(x.chaves, pal, cru)); if (r.length) grupos.unshift(['Nomes parecidos', r.slice(0, 12).map(x => x[1]), false, r.length]); }
  bLis.innerHTML = grupos.map(([tit, l, leve]) => `<p class="gr" role="presentation">${tit}</p>${l.map(x => linha(x, leve)).join('')}`).join('');
  const nada = !grupos.length, dito = bTxt.value.trim(); bLis.hidden = nada; bTxt.setAttribute('aria-expanded', !nada); $('#buscaVazio').hidden = !nada;
  if (nada) $('#buscaVazio p').textContent = `Não achei nada com \u201c${dito}\u201d. Tente uma palavra só: o primeiro nome, o sobrenome, o parentesco ou a cidade.`;
  clearTimeout(falaB); const total = grupos.reduce((a, g) => a + g[3], 0); falaB = setTimeout(() => { if (busca.open) $('#buscaFala').textContent = !pal.length ? '' : nada ? `Nada com ${dito}` : plu(total, 'resultado', 'resultados'); }, 450); // espera a pessoa parar de digitar
  bSel = 0; bLis.scrollTop = 0; marcaOp();
}
function marcaOp() { const l = $$('.op', bLis); l.forEach((o, i) => { o.id = 'op' + i; o.setAttribute('aria-selected', i === bSel); }); if (bSel) l[bSel]?.scrollIntoView({ block: 'nearest' }); else bLis.scrollTop = 0; l[bSel] ? bTxt.setAttribute('aria-activedescendant', 'op' + bSel) : bTxt.removeAttribute('aria-activedescendant'); }
function escolhe(o) {
  if (!o) return; const d = o.dataset; busca.close();
  if (d.hist) { vaiHist(d.hist); return; } if (d.slug) { vaiDoc(d.slug); return; } if (d.lug) { vaiLugar(d.lug); return; }
  if (estado.aba !== 'arvore') aba('arvore'); const id = d.gente || 'p' + d.pos;
  if (celular() && estado.modo === 'familia' && painel.hidden) { if (!familia.vai(id)) palcoDe(familia).scrollTo({ top: 0, behavior: calmo() ? 'auto' : 'smooth' }); return; } // no celular a ficha tamparia a família: a pessoa vai para o meio, e a ficha é mais um toque
  if (d.gente) abreGente(id, { espia: true }); else abrePessoa(+d.pos, { perto: true, espia: true });
}
$('#buscaVazio button').addEventListener('click', () => { bTxt.value = ''; achaTudo(); bTxt.focus(); });
$('#bBuscar').addEventListener('click', abreBusca); $('#buscaFecha').addEventListener('click', () => busca.close());
bTxt.addEventListener('input', achaTudo);
bTxt.addEventListener('keydown', e => { const n = $$('.op', bLis).length; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (n) { bSel = (bSel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; marcaOp(); } } else if (e.key === 'Enter') { e.preventDefault(); escolhe($$('.op', bLis)[bSel]); } });
bLis.addEventListener('click', e => escolhe(e.target.closest('.op')));
for (const d of [busca, visor]) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- O Voltar do celular e do navegador ----------
   Cada coisa aberta vale um passo no histórico, sem mudar o endereço: a página de texto, a história, a ficha e cada pessoa por onde se passou, o menu, o papel.
   Voltar fecha só a de cima, pelo mesmo caminho do botão Fechar, e sai da página quando não há mais nada aberto.
   Quem abre e fecha não precisa saber daqui: a conta é feita de novo a cada mudança, e o histórico acompanha. */
(() => {
  const janelas = $$('dialog'), abertas = [], visivel = d => d.open && !d.classList.contains('saindo'), hist = $('#aba-historias');
  let camada = 0, mudo = 0, agendada = false, quem = null, antes = 0, trilha = [];
  const chave = () => JSON.stringify([estado.sel, estado.irm, estado.gente, estado.falta, estado.sel || !mapa._ ? 0 : [...mapa._.est.lugar]]), temVolta = () => $('.ptopo [data-volta]', painel);
  function daFicha() { // a ficha e as pessoas por onde ela passou, que o botão Voltar dela desfaz
    if (painel.hidden) { quem = null; antes = 0; return 0; }
    const k = chave(); if (quem !== k) { antes = !temVolta() ? 0 : quem === null ? 1 : daFicha.volta ? Math.max(1, antes - 1) : antes + 1; quem = k; } daFicha.volta = false; return 1 + antes;
  }
  function daFamilia() { // quem já esteve no meio
    const f = familia.foco, i = trilha.lastIndexOf(f); if (i >= 0) trilha.length = i + 1; else trilha.push(f); return estado.aba === 'arvore' && estado.modo === 'familia' ? trilha.length - 1 : 0;
  }
  // o navegador guarda poucos passos (50 no Chrome) e ignora quem pede para voltar mais que isso: depois de 40, um passo só vale por todos os outros, e cada Voltar continua fechando uma coisa
  const conta = () => Math.min(40, daFamilia() + (estado.aba !== 'arvore') + (estado.aba === 'historias' && !!$('[data-capas]', hist)) + daFicha() + !!menu.aberto + janelas.filter(visivel).length);
  function acerta() {
    agendada = false; if (mudo) return; const n = conta();
    try { for (; camada < n; camada++) history.pushState({ camada: camada + 1 }, ''); if (camada > n) recua(n); } catch { /* um visor de arquivos sem histórico, ou passos demais em poucos segundos: a próxima mudança tenta de novo */ }
  }
  function recua(n) { const d = n - camada; camada = n; mudo = setTimeout(() => { mudo = 0; acerta(); }, 600); history.go(d); }
  const olha = () => { if (!agendada) { agendada = true; queueMicrotask(acerta); } };
  function fecha(anda) { // a de cima. Devolve false se não há nada para fechar
    const d = abertas.filter(visivel).at(-1);
    if (d === visor) $('[data-vfecha]', visor).click(); else if (d === busca) busca.close(); else if (d) d.dispatchEvent(new Event('cancel', { cancelable: true }));
    else if (menu.aberto) menu.fecha(!anda); else if (temVolta()) temVolta().click(); else if (!painel.hidden) fechaPainel({ anda });
    else if (estado.aba === 'historias' && $('[data-capas]', hist)) $('[data-capas]', hist).click(); else if (estado.aba !== 'arvore') aba('arvore');
    else if (estado.modo === 'familia' && trilha.length > 1) familia.vai(trilha.at(-2)); else return false;
    return true;
  }
  addEventListener('popstate', e => {
    const k = e.state?.camada || 0; if (mudo) { clearTimeout(mudo); mudo = 0; camada = k; acerta(); return; }
    if (k < camada) for (let n = conta(); n > k && fecha(!e.hasUAVisualTransition); n = Math.min(n - 1, conta())); // segurar o Voltar pula vários de uma vez
    camada = k; acerta(); // uma janela que ficou aberta ganha o passo dela de novo, e o Avançar não tem o que reabrir
  });
  painel.addEventListener('click', e => { if (e.target.closest('.ptopo [data-volta]')) daFicha.volta = true; }, true);
  for (const d of janelas) new MutationObserver(() => { const i = abertas.indexOf(d); if (d.open && i < 0) abertas.push(d); else if (!d.open && i >= 0) abertas.splice(i, 1); olha(); }).observe(d, { attributeFilter: ['open', 'class'] });
  const o = new MutationObserver(olha); o.observe(painel, { attributeFilter: ['hidden'], childList: true }); o.observe(document.body, { attributeFilter: ['data-aba', 'data-modo'] }); o.observe(hist, { childList: true });
  $$('.menu').forEach(m => o.observe(m, { attributeFilter: ['hidden'] })); $$('[data-menu]').forEach(b => o.observe(b, { attributeFilter: ['aria-expanded'] })); o.observe(palcoDe(familia), { childList: true, subtree: true });
  camada = history.state?.camada || 0; olha(); // página recarregada no meio: os passos da vez passada saem
})();

/* ---------- Tamanho da janela ---------- */
/* O título é da família e pode ser comprido. Primeiro some o nome da outra árvore, depois a letra diminui, depois ele vai em duas linhas */
function ajustaTitulo() {
  const p = $('.titulo-p'), h = $('.topo h1'), b = $('#bInicio'); h.style.fontSize = ''; h.classList.remove('duas'); p.classList.remove('so-desenho');
  p.style.width = '100%'; const livre = p.clientWidth - 12, cabe = () => b.scrollWidth + ($('#aOutra').offsetWidth || $('#bInteira').offsetWidth || 0) <= livre; h.style.flex = 'none'; b.style.maxWidth = 'none';
  if (!cabe()) p.classList.add('so-desenho');
  for (const f of [17.5, 16]) if (!cabe()) h.style.fontSize = f + 'px';
  h.classList.toggle('duas', !cabe()); p.style.width = h.style.flex = b.style.maxWidth = '';
}
/* Página aberta numa aba escondida ou num painel fechado: a janela tem tamanho zero, e uma vista medida assim ficaria miúda para sempre. Espera a janela aparecer. */
const semTela = () => innerWidth < 80 || innerHeight < 80;
let rz = 0, largo0 = innerWidth, comecou = false;
addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => {
  if (semTela()) return; if (!comecou) { largo0 = innerWidth; arruma0(); comeca(); return; }
  if (innerWidth !== largo0) { largo0 = innerWidth; menu.fecha(true, false); } casca.mede(); ajustaTitulo(); ajeitaCtl();
  if (estado.aba === 'arvore') { const v = atual(); if (v.redimensiona) v.redimensiona(); else if (!v.vista.tocado) v.cabe(0); else v.vista.poe(); if (v === arvore) arvore.mapaDesenha(); porcento.anda(); }
  if (vfoto && visor.open && !vfoto.tocado) vfoto.cabe(0);
}); });

/* ---------- Começo ---------- */
document.body.dataset.aba = 'arvore';
if (!HIST.length) $('[data-aba=historias]').hidden = true; // sem histórias, a aba não aparece
$$('[data-aba=pesquisa],[data-ir=pesquisa]').forEach(b => { b.hidden = !PESQ; });
/* A família inteira ou um lado só. A troca refaz a página: as posições e os endereços de todo mundo mudam. Ver recorta e doIrmao, em js/1-base.js */
const recorte = (() => {
  const s = $('#sRecorte'), b = $('#bInteira'), diz = r => r[0] === 'i' ? troca(tituloDoIrmao(IRMAOS_R.find(q => 'i' + q.i === r).x)) : r === '2' ? 'Só o lado do pai' : 'Só o lado da mãe';
  const vai = r => { guarda.poe('recorte', r); if (guarda.le('recorte') === r) location.reload(); else { s.value = RECORTE; recado('Este navegador não deixa a página lembrar da escolha, e por isso ela não muda.'); } };
  const poe = () => { // os nomes mudam quando se esconde quem está vivo
    if (!RECORTES.length) return; s.innerHTML = `<option value="">Família inteira</option>${RECORTES.map(r => `<option value="${r}">${esc(diz(r))}</option>`).join('')}`; s.value = RECORTE; $('#linhaRecorte').hidden = false;
    if (RECORTE) { $('#bInicio span').textContent = document.title = troca(FAM.titulo); b.hidden = false; }
  };
  s.addEventListener('change', () => vai(s.value)); b.addEventListener('click', () => vai('')); poe(); return { poe };
})();
if (FAM.outra_arvore && !RECORTE) { const a = $('#aOutra'), t = FAM.outra_arvore.nome; a.href = encodeURIComponent(FAM.outra_arvore.arquivo); a.title = 'Abrir a outra árvore: ' + t; a.setAttribute('aria-label', a.title); $('span', a).textContent = t; a.hidden = false; }
if (FAM.sem_vivos) $('#bVivos').hidden = true; // nesta versão os nomes já não estão no arquivo
for (const v of Object.values(JEITOS)) v.monta();
document.addEventListener('gente', refaz); // alguém foi anotado na página. Depois das vistas, que preparam o movimento de quem chega
function arruma0() { // o que depende do tamanho da janela
  if (!guarda.le('modo')) estado.modo = comecoEm(); estado.geracoes = celular() ? 5 : 10; $('#legenda').open = !celular() && guarda.le('legenda') === 'sim';
  dedo.poe(MODOS.indexOf(estado.modo)); casca.mede(); legenda(); botoes(); ajustaTitulo();
}
arruma0();
let mexeu = false; for (const e of ['pointerdown', 'keydown', 'wheel']) addEventListener(e, () => { mexeu = true; someRecado(); }, { once: true, capture: true, passive: true });
/* Com a página parada, as Datas e o Mapa se desenham escondidos, para a primeira ida a eles não travar. Desiste no primeiro toque. */
function adianta(fila = ['mapa', 'datas']) {
  const [k, ...resto] = fila, v = JEITOS[k], p = v && palcoDe(v), quando = window.requestIdleCallback || (f => setTimeout(f, 60)); if (!v) return;
  quando(() => {
    if (mexeu || document.hidden || semTela() || estado.aba !== 'arvore' || atual().vista.raf) return;
    if (!v.entrou) {
      const era = estado.modo; p.style.visibility = 'hidden'; p.removeAttribute('hidden'); estado.modo = k;
      try { v.entrou = true; semAndar(v.vista, () => { v.desenha(); v.inicio(0); }); } finally { estado.modo = era; p.setAttribute('hidden', ''); p.style.visibility = ''; } v.visto = retrato();
    }
    setTimeout(() => adianta(resto), 400);
  });
}
const comeca = () => {
  if (semTela() || comecou) return; comecou = true; entra(); setTimeout(adianta, 2200);
  if (estado.esconder && !FAM.sem_vivos) recado('Os nomes de quem está vivo estão escondidos. Para ver, abra "Como mostrar".'); // foi a escolha da última vez
  if (!guarda.le('visitou')) setTimeout(() => { // primeira visita: uma dica só, que some sozinha ou no primeiro toque
    guarda.poe('visitou', 'sim'); if (mexeu || estado.aba !== 'arvore' || !painel.hidden || busca.open || menu.aberto || estado.modo === 'familia') return; // a Família já diz no alto o que fazer
    recado(matchMedia('(pointer: coarse)').matches ? 'Toque em uma pessoa' : 'Arraste para andar. Mude o desenho no alto.', 5200, 'dica1');
  }, 1800);
};
document.fonts?.ready ? document.fonts.ready.then(() => { memo.clear(); memoQ.clear(); ajustaTitulo(); comeca(); }) : comeca();
document.documentElement.dataset.js = 'pronta';
