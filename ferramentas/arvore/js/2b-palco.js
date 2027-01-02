/* O que os jeitos de ver têm em comum: a dica, o mouse, o toque, o teclado, acender o caminho e trazer a pessoa para a tela. */
const rotuloFala = pos => [nome(pos), pos > 1 ? grau(pos) : '', anos(PES.get(pos)), pos > 1 && !oculto(pos) ? NIVEIS[nivel(pos)].rot : '', esperaDe(pos).length ? 'à espera de resposta' : ''].filter(Boolean).join(', ');

/* Dica: aparece em cima da casa e escorrega de uma casa para a outra. `baixo` é o pé da casa, para quando não há lugar em cima. */
const dica = $('#dica'), dicaM = { html: '', w: 0, h: 0 };
for (const e of ['x', 'y']) dicaM[e] = new Mola({ resposta: .2, aoMudar: () => { dica.style.transform = dicaM.x.valor || dicaM.y.valor ? `translate(${n1(dicaM.x.valor)}px,${n1(dicaM.y.valor)}px)` : ''; } });
function mostraDica(html, x, y, baixo) {
  const nova = dica.hidden, l0 = parseFloat(dica.style.left) || 0, t0 = parseFloat(dica.style.top) || 0;
  if (nova || html !== dicaM.html) { dica.innerHTML = dicaM.html = html; dica.hidden = false; dicaM.w = dica.offsetWidth; dicaM.h = dica.offsetHeight; }
  const l = Math.max(10, Math.min(innerWidth - dicaM.w - 10, x - dicaM.w / 2)), t = y - dicaM.h - 14 < 10 ? (baixo ?? y + 10) + 12 : y - dicaM.h - 14;
  dica.style.left = l + 'px'; dica.style.top = t + 'px';
  if (nova) { dicaM.x.poe(0); dicaM.y.poe(0); return; }
  for (const [m, d] of [[dicaM.x, l0 - l], [dicaM.y, t0 - t]]) if (d) { m.valor += d; m.vai(0); }
}
const escondeDica = () => { dica.hidden = true; };
function htmlDica(c) {
  if (c.tipo === 'falta') { const f = c.pos >>> 1; return `<b>Falta descobrir</b><span>${c.dois ? 'os pais' : c.pos % 2 ? 'a mãe' : 'o pai'} de ${esc(nome(f))}</span>`; }
  const p = PES.get(c.pos);
  return `<b>${esc(nome(c.pos))}</b><span>${[c.pos === 1 ? '' : maiuscula(grau(c.pos)), anos(p)].filter(Boolean).map(esc).join(', ')}</span>${c.pos > 1 && !oculto(c.pos) ? `<span class="dn">${selo(nivel(c.pos), ramo(c.pos))}${esc(NIVEIS[nivel(c.pos)].rot)}</span>` : ''}${esperaDe(c.pos).length ? '<span>À espera de resposta</span>' : ''}${p?.perspectivas && !RECORTE ? `<span>${p.perspectivas.length} linhas de pais</span>` : ''}`;
}
/* Casa pequena: a dica fica presa em cima dela. Casa grande, como as do leque: acompanha o mouse */
function dicaEm(alvo, html, e) {
  const r = alvo.getBoundingClientRect();
  if (r.width < 260 && r.height < 130) mostraDica(html, r.left + r.width / 2, r.top + 4, r.bottom - 4); else mostraDica(html, e.clientX, e.clientY - 6);
}

/* Mouse, toque e teclado do leque. A árvore, a família, as datas e o mapa têm os seus. */
function ligaPalco(v) {
  const s = v.svg;
  const cela = e => e.target.closest && e.target.closest('[data-pos]');
  s.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || v.vista.arrastou) return;
    const c = cela(e), pos = c ? +c.dataset.pos : 0, info = pos && v.C.get(pos);
    if (!info || info.tipo === 'vazia') { v.apaga(); return; }
    if (v.sobre !== pos) { v.sobre = pos; acende(v, info.tipo === 'falta' ? pos >>> 1 : pos); }
    dicaEm(c, htmlDica({ ...info, dois: c.dataset.dois }), e);
  });
  v.apaga = () => { if (!v.sobre) return; v.sobre = 0; escondeDica(); acende(v, 0); };
  s.addEventListener('pointerleave', v.apaga);
  s.addEventListener('wheel', v.apaga, { passive: true }); // a casa sai debaixo do mouse, e a dica ficaria para trás
  s.addEventListener('click', e => {
    const c = cela(e); if (!c) return;
    const pos = +c.dataset.pos, info = v.C.get(pos);
    if (info.tipo === 'vazia') return;
    escondeDica();
    if (info.tipo === 'falta') abreFalta(pos, !!c.dataset.dois); else abrePessoa(pos);
  });
  s.addEventListener('keydown', e => {
    const c = cela(e); if (!c) return;
    const pos = +c.dataset.pos; let q = 0;
    if (e.key === 'ArrowUp') q = [2 * pos, 2 * pos + 1].find(x => v.C.get(x)?.tipo === 'pessoa');
    else if (e.key === 'ArrowDown') q = pos >>> 1;
    else if (e.key === 'ArrowLeft') q = v.vizinho(pos, -1);
    else if (e.key === 'ArrowRight') q = v.vizinho(pos, 1);
    else if (e.key === 'Enter') { e.preventDefault(); abrePessoa(pos); return; }
    else if (e.key === ' ') { e.preventDefault(); if (v.alterna) v.alterna(pos); else abrePessoa(pos); return; }
    else return;
    e.preventDefault(); if (q) focaCasa(v, q);
  });
  s.addEventListener('focusin', e => { const c = cela(e); if (c && c.matches(':focus-visible')) { acende(v, +c.dataset.pos); } });
  s.addEventListener('focusout', () => { if (!v.sobre) acende(v, 0); });
}
function focaCasa(v, pos) {
  const e = $(`.cel[data-pos="${pos}"]`, v.svg); if (!e) return;
  $$('.cel[tabindex="0"]', v.svg).forEach(x => x.setAttribute('tabindex', -1));
  e.setAttribute('tabindex', 0); e.focus({ preventScroll: true }); traz(v, pos, false);
}
/* Acende o caminho até a pessoa 1, uma geração depois da outra, e apaga o resto um pouco */
function acende(v, pos) {
  if (v.acende) { v.acende(pos || estado.sel || 0); return; }
  v.svg.classList.toggle('foco', !!pos);
  $$('.aceso', v.svg).forEach(e => e.classList.remove('aceso'));
  if (pos) for (const q of [...caminho(pos), 1]) $$(`[data-pos="${q}"], [data-rot="${q}"], [data-fio="${q}"]${q > 1 ? `, [data-tronco="${q >>> 1}"]` : ''}`, v.svg).forEach(e => e.classList.add('aceso'));
  v.marcaCaminho(pos || estado.sel);
  if (v.marca) for (const c of ['.mf', '.mc']) $$(c, v.marca).forEach((e, i) => e.style.setProperty('--i', i));
}
/* Leva a vista até a pessoa, se ela estiver fora do pedaço livre da tela */
function traz(v, pos, perto) {
  if (v.traz) { v.traz(pos, perto); return; }
  const o = v.onde(pos); if (!o) return;
  const V = v.vista, { w, h } = V.tamanho(), livre = areaLivre(w, h);
  let k = V.k; if (perto) k = Math.max(k, Math.min(o.minK, 1.6));
  const px = V.x + o.x * V.k, py = V.y + o.y * V.k, f = 50;
  if (k === V.k && px > livre.l + f && px < livre.r - f && py > livre.t + f && py < livre.b - f * .6) return;
  const cx = (livre.l + livre.r) / 2, cy = (livre.t + livre.b) / 2;
  if (k !== V.k) { V.vai(cx - o.x * k, cy - o.y * k, k); return; }
  // só o quanto precisa
  const nx = Math.max(livre.l + f * 1.6, Math.min(livre.r - f * 1.6, px)), ny = Math.max(livre.t + f * 1.4, Math.min(livre.b - f * 1.2, py));
  V.vai(V.x + nx - px, V.y + ny - py, k);
}
/* O pedaço do quadro que nada tapa: o desenho usa a tela inteira e passa por baixo dos comandos e da ficha. */
const casca = { t: 68, b: 68, e: 0, d: 0, mede() { // e e d: o recorte do iPhone deitado, à esquerda e à direita
  this.t = $('#topo').offsetHeight; this.b = $('.barra').offsetHeight; const c = getComputedStyle($('#topo')); this.e = Math.max(0, parseFloat(c.paddingLeft) - 12); this.d = Math.max(0, parseFloat(c.paddingRight) - 12);
} };
function areaLivre(w, h) {
  const p = $('#painel'), aberto = !p.hidden, t = casca.t, b = h - casca.b;
  if (celular()) return { l: casca.e, r: w - casca.d, t, b: aberto ? Math.max(t + 120, Math.min(b, p.offsetTop)) : b };
  return { l: casca.e, r: aberto ? p.offsetLeft - 12 : w - casca.d, t, b };
}
