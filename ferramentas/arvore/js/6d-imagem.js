/* Salvar imagem: desenha num PNG grande o que está na tela, no jeito escolhido, sem os botões.
   Nada sai do computador. Cada SVG vira uma figura com as cores e as letras já resolvidas, o mapa é pintado de novo em tamanho maior
   e o texto comum é escrito palavra por palavra no lugar em que está. */
const imagem = (() => {
  const FORA_DA_FOTO = '.lq-fora,.mMarg,.mPlay,.mTrilho,.mTempo output,.dt-anoG button,.dt-mais,.dt-tudo,.dt-trilho,summary,input,select,[hidden]';
  const DICA = '.mn.dc,.rV'; // "Clique em um nome" e "Chegar perto" só servem na tela
  const PROPS = ['fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'visibility', 'paint-order',
    'font-family', 'font-size', 'font-weight', 'font-style', 'font-variant-numeric', 'letter-spacing', 'word-spacing', 'text-anchor', 'dominant-baseline', 'text-decoration-line', 'color'];
  const BORDA = 22, corta = (a, b) => { const l = Math.max(a.l, b.l), t = Math.max(a.t, b.t); return { l, t, r: Math.max(l, Math.min(a.r, b.r)), b: Math.max(t, Math.min(a.b, b.b)) }; };
  const junta = (a, b) => ({ l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) });
  const caixaDe = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const vazia = c => c.r - c.l < .5 || c.b - c.t < .5;

  /* Um SVG da página, com tudo que vinha da folha de estilo escrito dentro dele */
  function figura(svg, corte, k) {
    const c = caixaDe(svg), solto = getComputedStyle(svg).overflow === 'visible' ? 6 : 0, v = corta({ l: c.l - solto, t: c.t - solto, r: c.r + solto, b: c.b + solto }, corte); if (vazia(v)) return null;
    const copia = svg.cloneNode(true), de = [svg, ...svg.querySelectorAll('*')], para = [copia, ...copia.querySelectorAll('*')], some = [];
    de.forEach((e, i) => {
      const p = para[i], s = getComputedStyle(e); if (e.matches(DICA) || s.display === 'none' && !e.closest('defs')) { some.push(p); return; }
      const m = s.vectorEffect === 'non-scaling-stroke' && e.getScreenCTM?.(), fixo = m ? 1 / Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1 : 1; // traço que não cresce com o zoom: vira a medida que ele tem na tela
      for (const x of PROPS) { let y = s.getPropertyValue(x); if (fixo !== 1 && (x === 'stroke-width' || x === 'stroke-dasharray')) y = y.replace(/[\d.]+/g, n => n * fixo); if (y) p.style.setProperty(x, y); }
      p.style.animation = p.style.transition = p.style.vectorEffect = 'none'; p.removeAttribute('class'); p.removeAttribute('aria-label'); p.removeAttribute('title');
    });
    some.forEach(p => p.remove());
    copia.style.transform = 'none'; copia.style.position = 'static'; copia.style.overflow = solto ? 'visible' : 'hidden';
    for (const [a, x] of Object.entries({ x: 0, y: 0, width: c.r - c.l, height: c.b - c.t })) copia.setAttribute(a, x);
    const w = v.r - v.l, h = v.b - v.t, fora = S('svg', { width: Math.ceil(w * k), height: Math.ceil(h * k), viewBox: `${v.l - c.l} ${v.t - c.t} ${w} ${h}`, preserveAspectRatio: 'none' }); fora.append(copia);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(fora)], { type: 'image/svg+xml' })), img = new Image();
    const pronta = new Promise((sim, nao) => { img.onload = sim; img.onerror = () => nao(new Error('o desenho não abriu')); }).finally(() => URL.revokeObjectURL(url)); img.src = url;
    return { pronta, pinta: x => x.drawImage(img, v.l, v.t, w, h) };
  }

  /* Fundo, borda e texto das partes que não são SVG */
  function fundo(e, s, corte, alfa) {
    const cor = s.backgroundImage !== 'none' ? s.backgroundImage.match(/(?:rgba?|color)\([^)]*\)/)?.[0] : s.backgroundColor, lados = ['Top', 'Right', 'Bottom', 'Left'].map(l => [s[`border${l}Style`] === 'none' ? 0 : parseFloat(s[`border${l}Width`]), s[`border${l}Color`]]);
    if ((!cor || /, 0\)$|\/ 0\)$/.test(cor)) && !lados.some(l => l[0])) return null;
    const rs = [...e.getClientRects()], raio = parseFloat(s.borderTopLeftRadius) || 0, igual = lados.every(l => l[0] === lados[0][0] && l[1] === lados[0][1]);
    return { corte, alfa, pinta: x => rs.forEach(r => {
      const g = lados[0][0], risca = (l, a, b, c, d) => { if (!l[0]) return; x.strokeStyle = l[1]; x.lineWidth = l[0]; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }, forma = m => { x.beginPath(); x.roundRect(r.left + m, r.top + m, Math.max(0, r.width - 2 * m), Math.max(0, r.height - 2 * m), Math.max(0, Math.min(raio, r.width / 2, r.height / 2) - m)); };
      if (cor) { x.fillStyle = cor; forma(0); x.fill(); }
      if (igual) { if (g) { x.strokeStyle = lados[0][1]; x.lineWidth = g; forma(g / 2); x.stroke(); } return; }
      const [t, d, b, l] = lados;
      risca(t, r.left, r.top + t[0] / 2, r.right, r.top + t[0] / 2); risca(d, r.right - d[0] / 2, r.top, r.right - d[0] / 2, r.bottom); risca(b, r.left, r.bottom - b[0] / 2, r.right, r.bottom - b[0] / 2); risca(l, r.left + l[0] / 2, r.top, r.left + l[0] / 2, r.bottom);
    }) };
  }
  const letra = s => `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  function texto(no, s, corte, alfa) {
    const pals = [], g = document.createRange();
    for (const m of no.data.matchAll(/\S+/g)) { g.setStart(no, m.index); g.setEnd(no, m.index + m[0].length); const r = g.getClientRects()[0]; if (r && r.width && r.bottom > corte.t && r.top < corte.b) pals.push([m[0], r.left, r.top]); }
    if (!pals.length) return null;
    return { corte, alfa, pinta: x => { x.font = letra(s); x.fillStyle = s.color; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; if ('letterSpacing' in x) x.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; const sobe = x.measureText('x').fontBoundingBoxAscent; for (const [p, l, t] of pals) x.fillText(p, l, t + sobe); } };
  }
  function anda(e, corte, alfa, k, l) {
    if (e.matches(FORA_DA_FOTO)) return; const s = getComputedStyle(e); if (s.display === 'none') return;
    alfa *= parseFloat(s.opacity);
    if (e.localName === 'svg') { const f = figura(e, corte, k); if (f) l.push({ ...f, corte, alfa }); return; }
    if (e.localName === 'canvas') { l.push({ corte, alfa, pinta: x => { const c = caixaDe(e), t = document.createElement('canvas'); t.width = Math.round((c.r - c.l) * k); t.height = Math.round((c.b - c.t) * k); mapa.pintaEm(t.getContext('2d'), k); x.drawImage(t, c.l, c.t, c.r - c.l, c.b - c.t); } }); return; }
    if (s.visibility !== 'hidden') { const f = fundo(e, s, corte, alfa); if (f) l.push(f); }
    if (s.overflowX !== 'visible' || s.overflowY !== 'visible') corte = corta(corte, caixaDe(e));
    for (const n of e.childNodes) { if (n.nodeType === 1) anda(n, corte, alfa, k, l); else if (n.nodeType === 3 && s.visibility !== 'hidden') { const t = texto(n, s, corte, alfa); if (t) l.push(t); } }
  }

  /* O pedaço da tela que vai para a foto: sem o vazio em volta do leque e das caixas */
  function pedaco() {
    const q = caixaDe($('#quadro')), v = atual(), leg = $('#legenda'), cl = leg.open && leg.offsetWidth ? caixaDe($('#legendaCorpo')) : null;
    if (estado.modo === 'datas') return cl ? junta(q, cl) : q;
    if (estado.modo === 'mapa') { const j = caixaDe($('.mJan', palcoDe(v))), t = $('.mTempo', palcoDe(v)); return { ...j, b: t.offsetHeight ? Math.min(j.b, caixaDe(t).t) : j.b }; }
    const g = caixaDe(v.g), c = corta({ l: g.l - BORDA, t: g.t - BORDA, r: g.r + BORDA, b: g.b + BORDA }, q), p = vazia(c) ? q : c;
    return cl ? junta(p, { l: cl.l - BORDA, t: cl.t - BORDA, r: cl.r + BORDA, b: cl.b + BORDA }) : p;
  }
  const parou = async () => { // espera o que ainda está se mexendo
    const fim = performance.now() + 1500; await new Promise(f => setTimeout(f, 60));
    while (performance.now() < fim && (atual().vista?.raf || document.getAnimations().some(a => a.playState === 'running' && a.effect?.getComputedTiming().endTime < 3000))) await new Promise(f => setTimeout(f, 60));
  };
  async function faz() {
    await parou();
    const c = pedaco(), w = c.r - c.l, h = c.b - c.t, tit = $('#bInicio').textContent, alto = 74, quadro = $('#quadro'), leg = $('#legenda');
    // grande o bastante para imprimir, sem passar do que o navegador aguenta (o celular aguenta menos)
    const longe = estado.modo === 'arvore' ? 2.4 / atual().vista.k : 0; // com as caixas vistas de longe, a foto cresce até dar para ler os nomes
    const k = Math.max(1, Math.min(Math.max(4, longe), 12000 / Math.max(w, h + alto), Math.sqrt((celular() ? 14e6 : 36e6) / (w * (h + alto)))));
    const l = []; anda(quadro, c, 1, k, l); if (leg.open && leg.offsetWidth) anda(leg, c, 1, k, l);
    await Promise.all(l.map(t => t.pronta));
    const tela = document.createElement('canvas'); tela.width = Math.round(w * k); tela.height = Math.round((h + alto) * k);
    const x = tela.getContext('2d'); x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--papel').trim() || '#fff'; x.fillRect(0, 0, tela.width, tela.height);
    const sT = getComputedStyle($('.topo h1')); let z = 34; x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = sT.color; x.textBaseline = 'middle';
    do { x.font = `700 ${z}px ${sT.fontFamily}`; } while (x.measureText(tit).width > w - 2 * BORDA && --z > 12); x.fillText(tit, BORDA, alto / 2);
    for (const t of l) { x.save(); x.setTransform(k, 0, 0, k, -c.l * k, (alto - c.t) * k); x.beginPath(); x.rect(t.corte.l, t.corte.t, t.corte.r - t.corte.l, t.corte.b - t.corte.t); x.clip(); x.globalAlpha = t.alfa; t.pinta(x); x.restore(); }
    const arquivo = await new Promise((sim, nao) => tela.toBlob(b => b ? sim(b) : nao(new Error('a imagem ficou grande demais')), 'image/png'));
    const d = new Date(), dia = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'), slug = chato(tit).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'arvore';
    return { arquivo, nome: `${slug}-${estado.modo}${estado.esconder ? '-sem-vivos' : ''}-${dia}.png`, w: tela.width, h: tela.height };
  }
  async function salva() {
    const b = $('#zImagem'), t = $('span', b); if (b.disabled) return; b.disabled = true; t.textContent = 'Salvando…'; b.classList.add('fala');
    try {
      const { arquivo, nome: n } = await faz(), a = document.createElement('a'); a.href = URL.createObjectURL(arquivo); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      t.textContent = 'Imagem pronta'; avisa('A imagem está pronta.');
    } catch (e) { console.warn('Salvar imagem:', e); t.textContent = 'Não deu certo'; avisa('Não deu para salvar a imagem.'); }
    b.disabled = false; setTimeout(() => { t.textContent = 'Salvar imagem'; b.classList.remove('fala'); }, 2600);
  }
  $('#zImagem').addEventListener('click', salva);
  return { faz };
})();
