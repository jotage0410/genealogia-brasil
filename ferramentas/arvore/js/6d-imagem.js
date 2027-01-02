/* Compartilhar: um cartaz da família pronto para mandar, ou a vista de agora em imagem. Nada sai do computador sem a pessoa mandar.
     imagem.abre({ botao, pessoa, historia, documento })  a folha de compartilhar. Abre no que está na tela: a pessoa da ficha ou do meio da Família, a história ou o papel aberto.
       Também se pode dizer: pessoa ('p8' ou outro id de GENTE), historia ou documento (o slug)
     imagem.cartaz({ modelo, formato, escuro, sem, pessoa, historia, documento })  o mesmo cartaz, sem abrir nada: { arquivo, nome, w, h }
     imagem.faz()  a vista de agora, inteira e grande, para imprimir
     imagem.faz({ formato: 'poster', ramo, caminho })  a Árvore toda aberta, ou só de quem está na posição ramo para cima, do tamanho que for preciso para ler todo nome.
       Com caminho: true, o ramo vai com a descida até a pessoa 1
   Este arquivo tem cinco partes: a foto da vista, as peças do desenho, os cartazes, a folha e o papel. */
const imagem = (() => {
  /* ==================== 1. A foto da vista ====================
     Cada SVG vira uma figura com as cores e as letras já resolvidas, o mapa é pintado de novo em tamanho maior
     e o texto comum é escrito palavra por palavra no lugar em que está. */
  const FORA_DA_FOTO = '#quadro>canvas,.trilhaF,.convite:not(.falta),.verF,.maisI,.lq-fora,.mMarg,.mPlay,.mTrilho,.dt-anoG button,.dt-mais,.dt-tudo,.dt-trilho,summary,input,select,[hidden]';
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
      p.style.animation = p.style.transition = p.style.vectorEffect = 'none'; if (!p.style.transform) p.style.transformOrigin = ''; // o giro do estilo não vem junto: sem isto, o do atributo giraria em volta do ponto errado
      p.removeAttribute('class'); p.removeAttribute('aria-label'); p.removeAttribute('title');
    });
    some.forEach(p => p.remove());
    copia.style.transform = 'none'; copia.style.position = 'static'; copia.style.overflow = solto ? 'visible' : 'hidden';
    for (const [a, x] of Object.entries({ x: 0, y: 0, width: c.r - c.l, height: c.b - c.t })) copia.setAttribute(a, x);
    const w = v.r - v.l, h = v.b - v.t, fora = S('svg', { width: Math.ceil(w * k), height: Math.ceil(h * k), viewBox: `${v.l - c.l} ${v.t - c.t} ${w} ${h}`, preserveAspectRatio: 'none' }); fora.append(copia);
    const img = new Image(), abre = () => {
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(fora)], { type: 'image/svg+xml' }));
      return new Promise((sim, nao) => { img.onload = sim; img.onerror = () => nao(new Error('o desenho não abriu')); img.src = url; }).finally(() => URL.revokeObjectURL(url));
    };
    const esperando = D.medidas_fotos && [...copia.querySelectorAll('image[data-ret]:not([href])')].flatMap(e => {
      const p = esperaRetrato(e.dataset.ret);
      return p ? [p.then(src => { if (src) e.setAttribute('href', src); })] : [];
    });
    const pronta = esperando?.length ? Promise.all(esperando).then(abre) : abre();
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
    const fonte = letra(s), cor = s.color, vao = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; // lidos já: quando for pintar, a página pode ter voltado para o escuro
    return { corte, alfa, pinta: x => { x.font = fonte; x.fillStyle = cor; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; if ('letterSpacing' in x) x.letterSpacing = vao; const sobe = x.measureText('x').fontBoundingBoxAscent; for (const [p, l, t] of pals) x.fillText(p, l, t + sobe); } };
  }
  function anda(e, corte, alfa, k, l) {
    if (e.matches(FORA_DA_FOTO)) return; const s = getComputedStyle(e); if (s.display === 'none') return;
    alfa *= parseFloat(s.opacity);
    if (e.localName === 'svg') { const f = figura(e, corte, k); if (f) l.push({ ...f, corte, alfa }); return; }
    if (e.localName === 'canvas') { const c = caixaDe(e), t = document.createElement('canvas'); t.width = Math.round((c.r - c.l) * k); t.height = Math.round((c.b - c.t) * k); mapa.pintaEm(t.getContext('2d'), k); l.push({ corte, alfa, pinta: x => x.drawImage(t, c.l, c.t, c.r - c.l, c.b - c.t) }); return; }
    if (s.visibility !== 'hidden') { const f = fundo(e, s, corte, alfa); if (f) l.push(f); }
    if (s.overflowX !== 'visible' || s.overflowY !== 'visible') corte = corta(corte, caixaDe(e));
    for (const n of e.childNodes) { if (n.nodeType === 1) anda(n, corte, alfa, k, l); else if (n.nodeType === 3 && s.visibility !== 'hidden') { const t = texto(n, s, corte, alfa); if (t) l.push(t); } }
  }

  /* O pedaço da tela que vai para a foto: sem o vazio em volta do leque e das caixas */
  function pedaco() {
    const q = caixaDe($('#quadro')), v = atual(), leg = $('#legenda'), cl = leg.open && leg.offsetWidth ? caixaDe($('#legendaCorpo')) : null;
    if (estado.modo === 'datas') return cl ? junta(q, cl) : q;
    if (estado.modo === 'mapa') { const j = caixaDe($('.mJan', palcoDe(v))), t = $('.mTempo', palcoDe(v)); return { ...j, b: t.offsetHeight ? Math.min(j.b, caixaDe(t).t) : j.b }; }
    if (!v.g) return cl ? junta(q, cl) : q; // vista feita de HTML: sai o quadro inteiro
    const g = caixaDe(v.g), c = corta({ l: g.l - BORDA, t: g.t - BORDA, r: g.r + BORDA, b: g.b + BORDA }, q), p = vazia(c) ? q : c;
    return cl ? junta(p, { l: cl.l - BORDA, t: cl.t - BORDA, r: cl.r + BORDA, b: cl.b + BORDA }) : p;
  }
  const parou = async () => { // espera o que ainda está se mexendo na vista
    const fim = performance.now() + 2500; await new Promise(f => setTimeout(f, 60));
    while (performance.now() < fim && (atual().vista?.raf || $('#quadro > canvas') || document.getAnimations().some(a => a.playState === 'running' && a.effect?.getComputedTiming().endTime < 3000 && !a.effect.target?.closest?.('#folhaI')))) await new Promise(f => setTimeout(f, 60));
  };
  /* Roda f com a página clara ou escura, e com ou sem o nome dos vivos, e desfaz tudo na mesma tarefa: na tela, nada muda */
  const eEscuro = m => /^not all$|\(min-width: 0px\)|prefers-color-scheme:\s*dark/.test(m), blocosE = [], cata = l => { for (const r of l) { if (r.media && eEscuro(r.media.mediaText)) blocosE.push(r.media); if (r.cssRules) cata(r.cssRules); } }; for (const s of document.styleSheets) cata(s.cssRules);
  function noTema(escuro, f) {
    if (escuro === tema.escuro) return f(); if (!escuro) return tema.emClaro(f);
    const r = document.documentElement, troca = m => { for (const b of blocosE) b.mediaText = m; document.dispatchEvent(new Event('tema')); };
    r.classList.add('sem-anda'); troca('screen and (min-width: 0px)'); try { return f(); } finally { troca('not all'); void r.offsetWidth; r.classList.remove('sem-anda'); }
  }
  const semNomes = (sem, f) => { const era = estado.esconder; estado.esconder = sem; try { return f(); } finally { estado.esconder = era; } };
  function comNomes(sem, f) { // a vista inteira é refeita sem os nomes, como no botão "Esconder vivos"
    const era = estado.esconder; if (sem === era) return f();
    const r = !painel.hidden && $('.rolo', painel), nos = r ? [...r.childNodes] : [], y = r && r.scrollTop, v = atual().vista, { x, y: vy, k } = v; // a ficha aberta e o lugar da vista voltam como estavam. As Datas só desenham no quadro seguinte, e pedir os pontos faz desenhar já
    const refeita = s => { estado.esconder = s; refaz(); if (v.x !== x || v.y !== vy || v.k !== k) { Object.assign(v, { x, y: vy, k }); v.poe?.(); } };
    try { refeita(sem); atual().pontos?.(); return f(); } finally { refeita(era); if (r) { r.replaceChildren(...nos); r.scrollTop = y; } }
  }
  /* Colhe tudo que está na vista. escala(w, h) diz em que tamanho os desenhos precisam ficar prontos */
  /* A Árvore vista de longe só mostra o primeiro nome, para dar para ler na tela. Na imagem grande cabe o nome todo, e ela sai com ele. */
  const comNomeTodo = (perto, f) => { const l = perto && estado.modo === 'arvore' ? ['longe', 'bemLonge'].filter(c => arvore.svg.classList.contains(c)) : []; arvore.svg.classList.remove(...l); try { return f(); } finally { arvore.svg.classList.add(...l); } };
  /* O pôster: a Árvore com todos os ramos e parentes abertos, ou só de um antepassado (pos) para cima: ele embaixo, com os irmãos, e tudo o que está acima dele.
     Com caminho, o ramo vai também com a descida até a pessoa 1, e os outros lados ficam fechados.
     Não depende da janela nem do zoom: o quadro cresce até caber tudo no tamanho em que toda letra dá para ler, a foto é tirada e tudo volta ao que era, na mesma tarefa. Na tela, nada muda. */
  const P_BORDA = { l: 236, r: 44, t: 64, b: 40 }; // à esquerda moram os nomes das gerações; em cima, as setas da última fileira
  const ramoDe = op => op.formato === 'poster' && estado.modo === 'arvore' ? op.ramo > 1 ? op.ramo : 1 : 0;
  function comPoster(pos, caminho, f) {
    if (!pos) return f(); const some = [];
    const q = $('#quadro'), V = arvore.vista, era = { f: [...estado.fechados], i: [...estado.irmX], abre: estado.abre, x: V.x, y: V.y, k: V.k, tocado: V.tocado, css: q.style.cssText, casca: { t: casca.t, b: casca.b, e: casca.e, d: casca.d }, mudou: arvore.mudou };
    const poe = () => { arvore.chegou = false; V.med = null; arvore.desenha(); }, enche = (s, l) => { s.clear(); for (const x of l) s.add(x); };
    const noRamo = p => { const d = ger(p) - ger(pos); return d >= 0 ? p >>> d === pos : pos >>> -d === p; }; // dentro do ramo, ou no caminho dele até a pessoa 1
    try {
      enche(estado.fechados, [...arvore.C.values()].filter(c => c.tipo === 'pessoa' && c.pos > 1 && arvore.temPais(c.pos) && !noRamo(c.pos)).map(c => c.pos)); if (estado.irmaos) { estado.irmX.clear(); estado.abre = true; }
      poe(); let c = V.caixa; const B = P_BORDA;
      if (pos > 1 && !caminho) { // some o que não é do ramo: cada peça é de quem ela nasceu (o cartão, o grupo de irmãos, o parente de lado), e a linha, das peças que ela liga
        const dono = q => { for (let i = 0; q && i < 40; i++) { const m = /^p(\d+)$/.exec(q.ch); if (m) return +m[1]; q = arvore.geo.get(q.de); } return 0; }, dentro = p => { const d = ger(p) - ger(pos); return d >= 0 && p >>> d === pos; };
        const fica = q => q.tipo === 'num' || dentro(dono(q)) && !(q.tipo === 'outro' && q.dono === pos), l = []; // o outro casamento de quem está embaixo desce para os filhos: não é "para cima"
        for (const [ch, a] of arvore.vivos) { const q = arvore.geo.get(ch); if (!q || q.tipo === 'num') continue; if (fica(q)) l.push(q); else if (a.e) some.push(a.e); }
        for (const r of arvore.riscos.values()) if (r.e && r.usa.some(ch => { const q = arvore.geo.get(ch); return q && !fica(q); })) some.push(r.e);
        const gs = new Set(l.map(q => q.gr)); for (const g of arvore.linhasG || []) if (g.g < ger(pos) && !gs.has(g.g)) some.push(...[g.e, g.t].filter(Boolean)); // as faixas e os nomes das gerações de baixo também ficam de fora, a não ser que um primo do ramo more ali
        for (const e of some) e.style.display = 'none';
        if (l.length) c = { x0: Math.min(...l.map(q => q.x - q.w / 2)) - A_PAD, x1: Math.max(...l.map(q => q.x + q.w / 2)) + A_PAD, y0: Math.min(...l.map(q => q.y - q.h / 2)), y1: Math.max(...l.map(q => q.y + q.h / 2)) };
      }
      Object.assign(casca, { t: 0, b: 0, e: 0, d: 0 });
      q.style.cssText += `;position:absolute;inset:0 auto auto 0;width:${Math.ceil(c.x1 - c.x0 + B.l + B.r)}px;height:${Math.ceil(c.y1 - c.y0 + B.t + B.b)}px`;
      V.med = null; Object.assign(V, { x: B.l - c.x0, y: B.t - c.y0, k: 1 }); V.pinta(); return f();
    } finally {
      for (const e of some) e.style.display = ''; q.style.cssText = era.css; Object.assign(casca, era.casca); enche(estado.fechados, era.f); enche(estado.irmX, era.i); estado.abre = era.abre;
      poe(); Object.assign(V, { x: era.x, y: era.y, k: era.k, tocado: era.tocado }); V.med = null; V.pinta(); arvore.mudou = era.mudou;
    }
  }
  async function colhe(escala, { escuro = false, sem = estado.esconder, perto = false, poster = 0, caminho = false } = {}) {
    await parou(); const quadro = $('#quadro'), leg = $('#legenda'), l = [], r = { l }; if (estado.modo !== 'arvore') poster = 0;
    noTema(escuro, () => comNomes(sem, () => comPoster(poster, caminho, () => comNomeTodo(perto, () => {
      const c = r.c = poster ? caixaDe(quadro) : pedaco(); r.w = c.r - c.l; r.h = c.b - c.t; if (r.w < 2 || r.h < 2) throw new Error('a vista não está na tela'); r.k = escala(r.w, r.h);
      r.tinta = getComputedStyle($('.topo h1')).color; r.papel = getComputedStyle(document.body).backgroundColor; anda(quadro, c, 1, r.k, l); if (!poster && leg.open && leg.offsetWidth) anda(leg, c, 1, r.k, l);
    }))));
    await Promise.all(l.map(t => t.pronta)); return r;
  }
  const revela = (r, x, k, dx, dy) => { for (const t of r.l) { x.save(); x.setTransform(k, 0, 0, k, (dx - r.c.l) * k, (dy - r.c.t) * k); x.beginPath(); x.rect(t.corte.l, t.corte.t, t.corte.r - t.corte.l, t.corte.b - t.corte.t); x.clip(); x.globalAlpha = t.alfa; t.pinta(x); x.restore(); } };
  const ALTO = 74; // a faixa do título, em cima da vista
  const altoPoster = w => Math.round(Math.max(ALTO, Math.min(190, w / 24))); // no pôster o título cresce com a largura, para não sumir em cima de uma árvore de metros
  function inteira(r, k, alto = ALTO) { // a vista com o título em cima, em papel do tamanho dela
    const tela = document.createElement('canvas'), x = tela.getContext('2d'), tit = troca(FAM.titulo), b = BORDA * alto / ALTO; tela.width = Math.round(r.w * k); tela.height = Math.round((r.h + alto) * k);
    x.fillStyle = r.papel; x.fillRect(0, 0, tela.width, tela.height); let z = Math.round(34 * alto / ALTO); x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = r.tinta; x.textBaseline = 'middle';
    do { x.font = `600 ${z}px ${LETRA.nome}`; } while (x.measureText(tit).width > r.w - 2 * b && --z > 12); x.fillText(tit, b, alto / 2); revela(r, x, k, 0, alto); return tela;
  }
  const emPNG = tela => new Promise((sim, nao) => tela.toBlob(b => b ? sim(b) : nao(new Error('a imagem ficou grande demais')), 'image/png'));
  const slug = s => chato(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), hoje = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
  const nomeia = (sem, ...p) => [slug(semNomes(sem, tituloFam)) || 'arvore', ...p.map(slug), sem ? 'sem-vivos' : '', hoje()].filter(Boolean).join('-') + '.png';
  /* Sai em papel claro, a não ser que se peça o escuro. Grande o bastante para imprimir, sem passar do que o navegador aguenta (o celular aguenta menos).
     Com as caixas da árvore vistas de longe, a foto cresce até dar para ler os nomes. */
  /* O pôster não tem o teto da foto da tela: sai com a menor letra em 30 pontos, e só encolhe para não passar do que o navegador consegue guardar em uma imagem. */
  const P_LETRA = 2.5, tetoPoster = () => celular() ? { lado: 8000, area: 16e6 } : { lado: 16000, area: 1e8 };
  async function faz(op = {}) {
    const poster = ramoDe(op), sem = op.sem ?? estado.esconder, T = tetoPoster(), longe = estado.modo === 'arvore' ? 2.4 / atual().vista.k : 0;
    const r = await colhe((w, h) => poster ? Math.min(P_LETRA, T.lado / Math.max(w, h + altoPoster(w)), Math.sqrt(T.area / (w * (h + altoPoster(w))))) : Math.max(1, Math.min(Math.max(4, longe), 12000 / Math.max(w, h + ALTO), Math.sqrt((celular() ? 14e6 : 36e6) / (w * (h + ALTO))))), { ...op, perto: true, poster });
    const tela = inteira(r, r.k, poster ? altoPoster(r.w) : ALTO); return { arquivo: await emPNG(tela), nome: nomeia(sem, estado.modo, ...(poster ? ['poster', poster > 1 ? semNomes(sem, () => nome(poster)) : ''] : [])), w: tela.width, h: tela.height };
  }

  /* ==================== 2. As peças do desenho ====================
     Tudo é medido em pontos do cartaz (1080 de largura no Status). x é o contexto do canvas, já na escala certa. */
  const soDesenho = f => f === 'inteira' || f === 'poster'; // Tela e Pôster: só a vista, do tamanho dela
  const FORMATO = { status: [1080, 1920, 'Status'], quadrado: [1080, 1080, 'Quadrado'], deitado: [1920, 1080, 'Deitado'] };
  /* As cores saem da folha de estilo, das duas aparências, sem trocar a página de cor */
  const paletas = {};
  function paleta(escuro) {
    if (paletas[escuro]) return paletas[escuro]; const C = { escuro, r: {} }, le = l => { for (const r of l) {
      if (r.media) { if (escuro && eEscuro(r.media.mediaText)) le(r.cssRules); continue; }
      const t = /^\.t([04-7])$/.exec(r.selectorText || ''), raiz = r.selectorText === ':root'; if (!t && !raiz) continue; const para = t ? C.r[t[1]] ||= {} : C;
      for (const k of t ? ['t', 'c', 'c2', 'f'] : ['fundo', 'folha', 'folha2', 'tinta', 'tinta2', 'fio', 'fio2']) { const v = r.style.getPropertyValue('--' + k).trim(); if (v) para[k] = v; }
    } }; for (const s of document.styleSheets) le(s.cssRules); return paletas[escuro] = C;
  }
  const poeLetra = (x, t, peso, l, vao) => { x.font = `${peso} ${t}px ${LETRA[l]}`; if ('letterSpacing' in x) x.letterSpacing = n2(vao * t) + 'px'; };
  /* Um título que ocupa bem o lugar: escolhe o tamanho e onde partir o nome, sem cortar letra */
  function titulo(x, s, { larg, alto, max, linhas = 3, lh = 1.04, cor, vao = 0, peso = 600 }) { // em letra deste tamanho, apertar faz as serifas se tocarem
    let bom = null; poeLetra(x, 100, peso, 'nome', vao);
    for (let n = 1; n <= linhas; n++) {
      const l = n === 1 ? [s] : quebra(s, n)?.l; if (!l) break;
      const t = Math.min(max, larg / Math.max(...l.map(p => x.measureText(p).width)) * 99, alto / n / lh); if (!bom || t > bom.t * 1.12) bom = { l, t };
    }
    const { l, t } = bom, h = l.length * t * lh;
    return { h, t, l, pinta(X, y, alin = 'left') { poeLetra(x, t, peso, 'nome', vao); x.fillStyle = cor; x.textAlign = alin; x.textBaseline = 'alphabetic'; l.forEach((p, i) => x.fillText(p, X, y + t * lh * i + t * .86)); } };
  }
  /* Um texto que se acomoda: diminui até caber nas linhas que há e só então termina em reticências. corN: a cor dos números */
  function texto2(x, s, { larg, max, min = max * .8, linhas = 3, lh = 1.36, cor, corN, letra = 'nome', peso = 400, vao = letra === 'nome' ? -.008 : -.004 }) {
    const w = s.split(/ +/), mede = p => x.measureText(p).width; let t = max, l;
    const quebraEm = L => { const r = []; let a = ''; for (const p of w) { const q = a ? a + ' ' + p : p; if (a && mede(q) > L) { r.push(a); a = p; } else a = q; } r.push(a); return r; };
    for (;; t = Math.max(min, t - 1)) { poeLetra(x, t, peso, letra, vao); l = quebraEm(larg); if (l.length <= linhas && !l.some(p => mede(p) > larg) || t <= min) break; }
    if (l.length > linhas) { l.length = linhas; let u = l[linhas - 1]; while (u.includes(' ') && mede(u + '…') > larg) u = u.slice(0, u.lastIndexOf(' ')); l[linhas - 1] = u.replace(/[,;:.]?$/, '…'); }
    else if (l.length > 1) { let a = larg * .5, b = larg; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (quebraEm(m).length > l.length) a = m; else b = m; } l = quebraEm(b); } // as linhas ficam parecidas, sem palavra sozinha no fim
    const h = l.length * t * lh;
    return { h, t, l, w: Math.max(...l.map(mede)), pinta(X, y, alin = 'left') {
      poeLetra(x, t, peso, letra, vao); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
      l.forEach((p, i) => { const Y = y + t * lh * i + t * (lh / 2 + .34); let a = alin === 'center' ? X - mede(p) / 2 : X; for (const q of corN ? p.split(/(\d+)/) : [p]) { x.fillStyle = corN && /\d/.test(q) ? corN : cor; x.fillText(q, a, Y); a += mede(q); } });
    } };
  }
  /* Uma coluna de blocos { h, pinta(y) } com espaço entre eles, encaixada entre y0 e y1. ancora: 0 em cima, .5 no meio, 1 embaixo */
  function pilha(y0, y1, blocos, ancora = .5) {
    const l = blocos.filter(Boolean), alto = l.reduce((s, b, i) => s + b.h + (i ? b.antes ?? 0 : 0), 0); let y = y0 + Math.max(0, y1 - y0 - alto) * ancora;
    l.forEach((b, i) => { if (i) y += b.antes ?? 0; b.pinta(y); y += b.h; }); return y;
  }
  const bolinha = (x, X, Y, r, cor) => { x.fillStyle = cor; x.beginPath(); x.arc(X, Y, r, 0, 2 * Math.PI); x.fill(); };

  /* As bandeiras viram figura uma vez só, com as cores do cartaz escritas dentro. O aro é riscado depois, na espessura certa para o tamanho:
     inteiro em volta da certa, tracejado em volta da provável, como no resto da página. */
  const figuras = new Map();
  function bandeiraEm(codigo, C) {
    const k = `${codigo}|${C.escuro}`; if (figuras.has(k)) return figuras.get(k);
    const e = document.createElement('div'); e.innerHTML = bandeira(codigo, { tam: 60, redonda: true }); const s = e.firstChild; s.setAttribute('xmlns', NS); s.setAttribute('width', 720); s.setAttribute('height', 720);
    s.prepend(S('style', {}, `.bd-aro{display:none}.bd-base{fill:${C.folha}}.bd-neutro{fill:${C.folha2}}.bd-sigla{fill:${C.tinta2};font-family:${LETRA.ui};font-weight:600}`));
    const p = new Promise((sim, nao) => { const i = new Image(), u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)], { type: 'image/svg+xml' })); i.onload = () => { URL.revokeObjectURL(u); sim(i); }; i.onerror = () => { URL.revokeObjectURL(u); nao(new Error('a bandeira não abriu: ' + codigo)); }; i.src = u; });
    figuras.set(k, p); p.catch(() => figuras.delete(k)); return p;
  }
  function flama(x, img, X, Y, r, provavel, C, cor = C.tinta2) { // X e Y são o centro
    const d = provavel ? r * .84 : r, w = Math.max(1.5, Math.min(3, r * .035)); x.save(); if (provavel) x.globalAlpha = .8; x.drawImage(img, X - d, Y - d, 2 * d, 2 * d); x.globalAlpha = 1; x.lineWidth = w; x.strokeStyle = provavel ? cor : C.fio2;
    if (provavel) { const n = Math.max(12, Math.round(r / 5)), p = 2 * Math.PI * r / n; x.lineWidth = Math.max(2, w * .9); x.setLineDash([p * .58, p * .42]); } x.beginPath(); x.arc(X, Y, r - x.lineWidth / 2, 0, 7); x.stroke(); x.restore();
  }
  const mistura = (a, b, p) => { const l = s => [1, 3, 5].map(i => parseInt((s.length < 6 ? s.replace(/[^#]/g, '$&$&') : s).slice(i, i + 2), 16)), A = l(a), B = l(b); return `rgb(${A.map((v, i) => Math.round(v * p + B[i] * (1 - p)))})`; };

  /* ---------- O que os cartazes contam ---------- */
  const ANT = q => PES.has(q) && contas.ANT(q);
  let sabido = null; document.addEventListener('gente', () => { sabido = null; });
  function sabe() { // as mesmas contas da página Resumo
    if (sabido) return sabido; const gente = contas.gente(), lado = new Map();
    for (const n of gente) if (!n.pos) { const q = caminhoAte(n.id).map(id => GENTE.get(id).pos).filter(p => p && ANT(p)).pop() || 1; lado.set(q, [...(lado.get(q) || []), n]); } // cada parente de lado, junto do antepassado mais perto
    return sabido = { n: gente.length, G: contas.geracoes(), fundo: contas.fundo(), desde: contas.desde(gente), lado, mortos: gente.filter(n => !n.vivo) };
  }
  const frase = () => { const { n, G, desde } = sabe(); return n < 2 ? 'Uma pessoa, por enquanto' : `${n} pessoas em ${plu(G, 'geração', 'gerações')}${desde ? `, desde ${desde}` : ''}`; };
  const colados = s => s.replace(/, desde /, '|').replace(/ /g, '\u00a0').replace('|', ', desde\u00a0'); // se for em duas linhas, a quebra é antes de "desde"

  /* ==================== 3. Os cartazes ==================== */

  /* Uma casa do leque: um pedaço de anel de cantos redondos. a e b são ângulos, com o zero em cima; o vão entre as casas é igual de ponta a ponta */
  function setor(x, cx, cy, r1, r2, a, b, vao, raio) {
    const P = (r, z) => [cx + r * Math.sin(z), cy - r * Math.cos(z)], A = r => a + vao / 2 / r, B = r => b - vao / 2 / r, C = (r, z) => z - Math.PI / 2;
    const q = Math.max(0, Math.min(raio, (r2 - r1) / 2.2, (B(r2) - A(r2)) * r2 / 2.2, (B(r1) - A(r1)) * r1 / 2.05)); if (B(r1) <= A(r1)) return false;
    x.beginPath(); x.moveTo(...P(r1 + q, A(r1 + q))); x.lineTo(...P(r2 - q, A(r2 - q))); x.quadraticCurveTo(...P(r2, A(r2)), ...P(r2, A(r2) + q / r2)); x.arc(cx, cy, r2, C(r2, A(r2) + q / r2), C(r2, B(r2) - q / r2));
    x.quadraticCurveTo(...P(r2, B(r2)), ...P(r2 - q, B(r2 - q))); x.lineTo(...P(r1 + q, B(r1 + q))); x.quadraticCurveTo(...P(r1, B(r1)), ...P(r1, B(r1) - q / r1)); x.arc(cx, cy, r1, C(r1, B(r1) - q / r1), C(r1, A(r1) + q / r1), true); x.quadraticCurveTo(...P(r1, A(r1)), ...P(r1 + q, A(r1 + q))); x.closePath(); return true;
  }
  /* O leque inteiro. Cada casa é um antepassado e cada ponto entre as filas é um irmão, tio ou primo. Quem tem mais gente acima ganha mais lugar.
     A firmeza continua à vista: cor cheia no que é certo, cor pela metade no provável, só o contorno na memória da família.
     As medidas são de um leque de raio 1, para o desenho pronto crescer até encher o lugar dele no cartaz. */
  const formas = new Map(); document.addEventListener('gente', () => formas.clear());
  function forma(abre) {
    if (formas.has(abre)) return formas.get(abre);
    const { fundo: G, lado } = sabe(), r0 = G < 5 ? .24 : G < 8 ? .19 : .155, passo = (1 - r0) / Math.max(1, G - 1), casa = passo * (lado.size ? .7 : .95), sobe = q => ePonteiro(q) ? [] : [2 * q, 2 * q + 1].filter(z => ANT(z) && !(estado.juntar && ePonteiro(z))), memo = new Map(), casas = [], pts = [], c = { l: -r0 * .6, r: r0 * .6, t: -r0 * .6, b: r0 * .6 };
    const peso = q => { if (!memo.has(q)) memo.set(q, sobe(q).reduce((s, p) => s + peso(p), 0) || 1); return memo.get(q); }, cerca = (r, z) => { const X = r * Math.sin(z), Y = -r * Math.cos(z); c.l = Math.min(c.l, X); c.r = Math.max(c.r, X); c.t = Math.min(c.t, Y); c.b = Math.max(c.b, Y); };
    const vai = (q, a, b) => {
      const g = ger(q), r1 = r0 + Math.max(0, g - 2) * passo, r2 = q === 1 ? r0 * .72 : r1 + casa, s = sobe(q);
      if (q > 1) { casas.push({ r1, r2, a, b, k: VIVOS.has(q) || q < 4 ? 'certo' : nivel(q), t: ramo(q) }); for (let i = 0; i <= 12; i++) { cerca(r2, a + (b - a) * i / 12); cerca(r1, a + (b - a) * i / 12); } }
      pontos(lado.get(q) || [], a, b, r2 + passo * .02, s.length || q === 1 ? r1 + (q === 1 ? 0 : passo) : r2 + passo * .62); if (s.length < 2) { if (s.length) vai(s[0], a, b); return; }
      const [f, m] = s.map(p => peso(p) ** .8), z = a + (b - a) * (q === 1 ? .5 : Math.max(.2, Math.min(.8, f / (f + m)))); vai(s[0], a, z); vai(s[1], z, b);
    };
    const pontos = (l, a, b, ra, rb) => { // em uma, duas ou três fileiras, no tamanho que couber
      if (!l.length) return; let bom = null; for (let f = 1; f < 4; f++) { const n = Math.ceil(l.length / f), p = Math.min((b - a) * (ra + rb) / 2 / n, (rb - ra) / f), d = Math.min(p * .37, .0125); if (!bom || d > bom.d * 1.05) bom = { f, n, d }; }
      const { f, n, d } = bom, vr = Math.min((rb - ra) / f, d * 3.1); l.forEach((q, i) => { const j = Math.floor(i / n), r = f === 1 && rb - ra > d * 6 ? ra + d * 2.4 : (rb - ra > vr * f * 1.3 ? ra + vr * (j + .5) : ra + (rb - ra) * (j + .5) / f), na = Math.min(n, l.length - j * n), e = Math.min(d * 3.2 / r, (b - a) / na), z = (a + b) / 2 + (i % n - (na - 1) / 2) * e; pts.push({ r, z, d, t: q.ramo, meio: q.nivel === 'provavel' || q.nivel === 'familia' }); cerca(r + d, z); });
    };
    vai(1, -abre / 2, abre / 2); const F = { casas, pts, c, r0, w: c.r - c.l, h: c.b - c.t }; formas.set(abre, F); return F;
  }
  function pintaLeque(x, abre, X, Y, w, h, C, nome1) { // no meio do retângulo, do maior tamanho que couber
    const F = forma(abre), R = Math.min(w / F.w, h / F.h), cx = X + w / 2 - (F.c.l + F.c.r) / 2 * R, cy = Y + h / 2 - (F.c.t + F.c.b) / 2 * R, cor = r => C.r[r]?.t || C.r[0].t;
    for (const s of F.casas) if (setor(x, cx, cy, s.r1 * R, s.r2 * R, s.a, s.b, R * .009, R * .017)) {
      x.fillStyle = cor(s.t); x.globalAlpha = s.t ? { provavel: .5, familia: .14 }[s.k] || 1 : .3; x.fill(); x.globalAlpha = 1; if (s.k === 'familia') { x.strokeStyle = cor(s.t); x.lineWidth = R * .004; x.stroke(); }
    }
    for (const p of F.pts) { x.globalAlpha = p.meio ? .55 : .92; bolinha(x, cx + p.r * R * Math.sin(p.z), cy - p.r * R * Math.cos(p.z), p.d * R, cor(p.t)); } x.globalAlpha = 1;
    const r = F.r0 * .6 * R; bolinha(x, cx, cy, r, C.tinta); if (nome1) { const t = titulo(x, nome1, { larg: r * 1.55, alto: r * 1.1, max: r * .58, linhas: 2, cor: C.fundo, vao: -.012, lh: 1.02 }); t.pinta(cx, cy - t.h * .5, 'center'); }
  }
  /* Os quatro ramos, com a cor de cada um */
  function ramos(x, C, { larg, t, alin }) {
    const nu = r => RAMOS[r].nome.replace(/\s*\(.*\)$/, ''), l = RAMOS_SIM.map(r => [r, troca(RAMOS_SIM.some(q => q !== r && nu(q) === nu(r)) ? RAMOS[r].nome : nu(r))]), linhas = [[]], pt = t * .3, vao = t * 1.5; poeLetra(x, t, 500, 'ui', 0); let w = 0;
    for (const [r, s] of l) { const q = pt * 2 + t * .42 + x.measureText(s).width; if (w && w + vao + q > larg) { linhas.push([]); w = 0; } linhas.at(-1).push([r, s, q]); w += (w ? vao : 0) + q; }
    return { h: linhas.length * t * 1.7, pinta(X, y) { x.textBaseline = 'alphabetic'; x.textAlign = 'left'; poeLetra(x, t, 500, 'ui', 0); linhas.forEach((ln, i) => { let a = alin === 'center' ? X - (ln.reduce((s, q) => s + q[2], 0) + vao * (ln.length - 1)) / 2 : X; const Y = y + t * 1.7 * (i + .5); for (const [r, s, q] of ln) { bolinha(x, a + pt, Y, pt, C.r[r].t); x.fillStyle = C.tinta; x.fillText(s, a + pt * 2 + t * .42, Y + t * .35); a += q + vao; } }); } };
  }
  function cartazLeque(x, W, H, C, { sem }) {
    const deitado = W > H, alto = H > W, nm = sem && VIVOS.has(1) ? '' : primeiro(1), al = deitado ? 'left' : 'center', X = deitado ? 104 : W / 2, larg = deitado ? 740 : W - 2 * 84;
    const t = titulo(x, troca(FAM.titulo), { larg, alto: deitado ? 420 : alto ? 330 : 200, max: deitado ? 148 : alto ? 150 : 112, linhas: deitado ? 4 : 3, cor: C.tinta }), f = texto2(x, colados(frase()), { larg: deitado ? 700 : larg * .86, max: alto ? 50 : 42, min: 26, linhas: 2, lh: 1.32, cor: C.tinta2, corN: C.tinta }), r = ramos(x, C, { larg: larg * (deitado ? .92 : 1), t: alto ? 32 : 27, alin: al });
    const abre = (alto || deitado ? 290 : 208) * Math.PI / 180, blocos = [{ h: t.h, pinta: y => t.pinta(deitado ? X - 5 : X, y, al) }, { h: f.h, antes: alto ? 36 : 26, pinta: y => f.pinta(X, y, al) }, { h: r.h, antes: alto ? 60 : deitado ? 54 : 28, pinta: y => r.pinta(X, y) }];
    if (deitado) { pintaLeque(x, abre, 890, 72, W - 890 - 72, H - 144, C, nm); pilha(90, H - 90, blocos); return; }
    const y0 = alto ? 180 : 60, y1 = H - (alto ? 190 : 56), vao = alto ? 92 : 44, hT = blocos.reduce((s, b) => s + b.h + (b.antes || 0), 0), F = forma(abre), M = alto ? 60 : 70, h = Math.min(y1 - y0 - hT - vao, (W - 2 * M) * F.h / F.w);
    pilha(y0, y1, [{ h, pinta: y => pintaLeque(x, abre, M, y, W - 2 * M, h, C, nm) }, { ...blocos[0], antes: vao }, ...blocos.slice(1)]);
  }

  /* As bandeiras juntas, cada uma do tamanho de quantos vieram de lá. A maior no meio e as outras encostadas nela */
  function cacho(l, ax, ay) {
    const max = Math.sqrt(l[0].total), vao = max * .045, p = l.map((o, i) => { const r = Math.max(max * .27, Math.sqrt(o.total)), z = i * 2.39996 + .5, d = i ? max * (1.6 + i * .34) : 0; return { x: d * Math.cos(z), y: d * Math.sin(z), r }; }), e = ax / ay;
    for (let v = 0; v < 420; v++) { // todas são puxadas para o meio e empurram quem está no caminho
      const f = .03 * (1 - v / 460); for (const q of p) { q.x -= q.x * f / Math.max(1, e); q.y -= q.y * f * Math.min(1.6, Math.max(1, e)); }
      for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const a = p[i], b = p[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, falta = a.r + b.r + vao - d; if (falta > 0) { const k = falta / d, m = b.r ** 2 / (a.r ** 2 + b.r ** 2); a.x -= dx * k * m; a.y -= dy * k * m; b.x += dx * k * (1 - m); b.y += dy * k * (1 - m); } }
    }
    const c = { l: Math.min(...p.map(q => q.x - q.r)), r: Math.max(...p.map(q => q.x + q.r)), t: Math.min(...p.map(q => q.y - q.r)), b: Math.max(...p.map(q => q.y + q.r)) }; return { p, ...c, w: c.r - c.l, h: c.b - c.t };
  }
  const lugares = () => { const r = resumoOrigens(); return { r, l: [...r.estados, ...r.paises].sort((a, b) => (a.codigo === 'BR') - (b.codigo === 'BR') || b.total - a.total) }; };
  function cartazOrigens(x, W, H, C, { flamas }) {
    const { r, l } = lugares(), deitado = W > H, alto = H > W, M = deitado ? 104 : 84, larg = deitado ? 760 : W - 2 * M, cabe = deitado ? 7 : alto ? 8 : 6, vis = l.length > cabe ? l.slice(0, cabe - 1) : l, resto = l.length - vis.length, itens = resto ? [...vis, null] : vis;
    const t = titulo(x, 'De onde viemos', { larg, alto: 170, max: deitado ? 112 : alto ? 130 : 104, linhas: 1, cor: C.tinta }), fam = texto2(x, troca(FAM.titulo), { larg, max: alto ? 46 : 36, min: 24, linhas: 1, cor: C.tinta2 });
    const certeza = r.certas === 1 ? 'Uma pessoa nasceu ali com certeza.' : `${r.certas} pessoas nasceram ali com certeza.`, nota = texto2(x, !r.provaveis ? 'O lugar de cada um está nos papéis ou na memória da família.' : r.certas ? `${certeza} De ${r.provaveis === 1 ? 'outra' : `outras ${r.provaveis}`}, é o mais provável.` : 'São os lugares mais prováveis. Falta achar os papéis.', { larg, max: alto ? 32 : 27, min: 24, linhas: 2, cor: C.tinta2, letra: 'ui', lh: 1.38 });
    /* A lista: cada linha tem a bandeira, o número e o nome. No quadrado ela se arruma em colunas, se os nomes couberem */
    const lista = (() => {
      for (const col of alto || deitado ? [1] : vis.length === 3 ? [3, 2, 1] : [2, 1]) {
        const fil = Math.ceil(itens.length / col), hl = col === 3 ? 68 : Math.min(alto ? 104 : deitado ? 92 : 84, (alto ? 620 : deitado ? 500 : 204) / fil), tn = hl * .56, d = hl * .62, v = hl * .3, lc = (larg - (col - 1) * 36) / col; poeLetra(x, tn, 600, 'nome', -.01);
        const wn = Array.from({ length: col }, (_, c) => Math.max(0, ...itens.slice(c * fil, c * fil + fil).map(o => o ? x.measureText(o.total).width : 0))), diz = o => o.codigo === 'BR' ? 'Brasil, sem saber o estado' : o.nome;
        poeLetra(x, tn, 400, 'nome', -.008); if (col > 1 && itens.some((o, i) => o && d + v * 2 + wn[Math.floor(i / fil)] + x.measureText(diz(o)).width > lc)) continue;
        return { h: fil * hl, pinta: y => itens.forEach((o, i) => {
          const c = Math.floor(i / fil), X = M + c * (lc + 36), Y = y + i % fil * hl + hl / 2; if (!o) { const m = texto2(x, `e mais ${plu(resto, 'lugar', 'lugares')}`, { larg: lc, max: tn * .82, linhas: 1, cor: C.tinta2 }); m.pinta(X, Y - m.h / 2); return; }
          flama(x, flamas.get(o.codigo), X + d / 2, Y, d / 2, !o.certas, C); poeLetra(x, tn, 600, 'nome', -.01); x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.fillStyle = C.tinta; x.fillText(o.total, X + d + v + wn[c], Y + tn * .34);
          const nm = texto2(x, diz(o), { larg: lc - d - v * 2 - wn[c], max: tn, min: tn * .5, linhas: 1, lh: 1.36, cor: C.tinta2 }); nm.pinta(X + d + v * 2 + wn[c], Y - nm.h / 2);
        }) };
      }
    })();
    const blocos = [{ h: t.h, pinta: y => t.pinta(M - 4, y) }, { h: fam.h, antes: 8, pinta: y => fam.pinta(M, y) }, { ...lista, antes: alto ? 50 : 30 }, { h: nota.h, antes: alto ? 42 : 26, pinta: y => nota.pinta(M, y) }], hT = blocos.reduce((s, b, i) => s + b.h + (i ? b.antes : 0), 0);
    const arte = (w, h) => { const c = cacho(l, w, h), e = Math.min(w / c.w, h / c.h, (alto ? 330 : 230) / Math.max(...c.p.map(q => q.r))); return { h: c.h * e, pinta: (X, Y, al) => { const ox = X + (al === 'esq' ? 0 : w / 2 - c.w / 2 * e) - c.l * e, oy = Y - c.t * e; c.p.forEach((q, i) => flama(x, flamas.get(l[i].codigo), ox + q.x * e, oy + q.y * e, q.r * e, !l[i].certas, C)); } }; };
    if (deitado) { const a = arte(W - 104 - 930, H - 200); a.pinta(930, H / 2 - a.h / 2); pilha(80, H - 80, blocos); return; }
    const y0 = alto ? 180 : 60, y1 = H - (alto ? 180 : 60), vao = alto ? 84 : 44, a = arte(W - 2 * M, Math.min(820, y1 - y0 - hT - vao)); pilha(y0, y1, [{ h: a.h, pinta: y => a.pinta(M, y, 'esq') }, { ...blocos[0], antes: vao }, ...blocos.slice(1)]);
  }

  /* Uma frase da história da pessoa que faça sentido sozinha. Sem história, um fato com ano. Frase que ficaria falando de "uma pessoa viva" não entra. */
  function frasesDe(id) {
    const c = fichaDe(id), n = noDe(id), parte = p => p.replace(/\[\[[\w-]+\|([^\]]+)\]\]/g, '$1').split(/(?<=[^.!?\s]{3}[.!?])\s+(?=[\p{Lu}“"\d])/u), boa = s => s.length > 24 && s.length < 260 && !/pessoa viva/i.test(s); if (n.vivo) return [];
    const l = (c.historia?.length ? c.historia : n.nota ? [maiuscula(n.nota.replace(/\.$/, '')) + '.'] : []).flatMap(parte).map(troca).filter(boa); if (l.length) return l;
    return (c.fatos || []).filter(f => f.ano && !/^(?:Nasce|Morre)\b/.test(f.texto)).flatMap(f => { const s = parte(f.texto)[0]; return `Em ${f.ano}, ${s.charAt(0).toLowerCase()}${s.slice(1)}`; }).map(troca).filter(boa);
  }
  function ondeDe(id) { // o lugar em que nasceu. Sem certeza, diz
    const era = origemDe(id), l = LUG.get(noDe(id).nasc?.lugar), o = era && { ...era, provavel: era.provavel || /provavel|possivel|talvez|deve ter/.test(chato(noDe(id).nasc?.texto || '')) }; return o && { ...o, diz: o.codigo === 'BR' ? 'Brasil' : o.provavel ? `${o.nome}, é o mais provável` : [l && l.nome !== o.nome ? l.nome : '', o.nome].filter(Boolean).join(', ') };
  }
  /* O caminho do cartaz, da pessoa até hoje. De quem está vivo não há o que contar: o caminho começa no antepassado mais longe que ele tem e termina nele */
  const ate1 = pos => pos > 1 ? [...caminho(pos), 1].map(q => 'p' + q) : ['p1'];
  function ateHoje(id) {
    const n = noDe(id), l = caminhoAte(id); if (!n.vivo) return n.pos ? ate1(n.pos) : l.reverse();
    let fim = n.pos ? [id] : l.slice(l.findLastIndex(q => noDe(q).pos)); const casou = fim.findIndex((q, i) => i && !noDe(q).pais.includes(fim[i - 1])); if (casou > 0) fim = fim.slice(0, casou); // quem entrou pelo casamento mostra o caminho do par
    const q = noDe(fim[0])?.pos; if (!q) return [id]; const longe = [...PES.keys()].filter(r => ANT(r) && ger(r) > ger(q) && r >>> (ger(r) - ger(q)) === q).sort((x, y) => ger(y) - ger(x) || x - y)[0], d = longe ? ate1(longe) : []; return [...d.slice(0, d.indexOf('p' + q)), ...fim];
  }
  const limpo = s => s.replace(/\s*\(.*?\)/g, '');
  function cartazPessoa(x, W, H, C, { pessoa, sem, vez = 0, flamas }) {
    const n = noDe(pessoa), cam = ateHoje(n.id), a = n.vivo ? noDe(cam[0]) : n, deitado = W > H, alto = H > W, M = deitado ? 112 : 88, K = C.r[a.ramo ?? 0], larg = deitado ? 1010 : W - 2 * M, leve = mistura(K.f, K.c, .78), curto = id => noDe(id).pos ? primeiro(noDe(id).pos) : limpo(nomeDe(id)).split(' ')[0];
    x.fillStyle = K.c; x.fillRect(0, 0, W, H); const some = cam.map(id => noDe(id).vivo && sem), fim = cam.length - 1;
    const tit = fichaDe(n.id).titulo, quem = limpo(nomeDe(n.id)), todo = n.vivo && sem ? cam.length > 1 ? 'Quem veio antes' : 'Quem vive hoje' : tit && !quem.startsWith(tit) ? `${tit} ${quem}` : quem, an = n.vivo ? '' : maiuscula(troca(anosDe(n.id))), on = a.vivo || n.vivo && !sem ? null : ondeDe(a.id), dB = alto ? 68 : 56, fs = n.vivo ? a.vivo ? [] : [`De ${limpo(nomeDe(a.id))} até hoje são ${cam.length} gerações.`] : frasesDe(n.id), fam = texto2(x, troca(FAM.titulo), { larg: larg * .6, max: alto ? 32 : 28, min: 20, linhas: 1, cor: leve, letra: 'ui', peso: 500 });
    const anos2 = an && texto2(x, an, { larg, max: alto ? 50 : 42, linhas: 1, min: 28, cor: K.f, letra: 'ui', vao: -.012 }), lug = on && texto2(x, on.diz, { larg: larg - dB - 24, max: alto ? 40 : 34, min: 24, linhas: 1, cor: K.f, letra: 'ui', peso: 500 });
    /* O nome e a frase diminuem até sobrar lugar para o caminho */
    let cabeca, passoV; for (const f of [1, .8, .64, .5]) {
      const nm = titulo(x, todo, { larg, alto: (alto ? 600 : deitado ? 500 : 340) * f, max: (alto || deitado ? 170 : 126) * Math.max(.72, f), linhas: alto ? 5 : 4, lh: 1, cor: K.f }), fr = fs.length && texto2(x, fs[vez % fs.length], { larg: larg * .97, max: (alto ? 50 : deitado ? 44 : 38) * Math.max(.76, f), min: alto ? 34 : 28, linhas: alto ? 6 : deitado ? 5 : 4, lh: 1.36, cor: K.f });
      cabeca = [lug && { h: dB, pinta: y => { flama(x, flamas.get(on.codigo), M + dB / 2, y + dB / 2, dB / 2, on.provavel, C, K.f); lug.pinta(M + dB + 22, y + dB / 2 - lug.h / 2); } }, { h: nm.h, antes: alto ? 58 : 40, pinta: y => nm.pinta(M - 6, y) }, anos2 && { h: anos2.h, antes: alto ? 34 : 24, pinta: y => anos2.pinta(M, y) }, fr && { h: fr.h, antes: alto ? 50 : 32, pinta: y => fr.pinta(M, y) }].filter(Boolean);
      const sobra = (alto ? H - 190 - 96 - 90 - 180 : deitado ? H - 250 : H - 316) - cabeca.reduce((s, b, i) => s + b.h + (i ? b.antes : 0), 0); passoV = alto ? Math.min(76, sobra / Math.max(1, fim)) : 0; if (alto ? passoV >= 50 || fim > 10 && passoV >= 40 : sobra >= 0) break;
    }
    /* O caminho: um ponto por geração, na cor do ramo. Quem está vivo entra vazado e sem nome, e o último ponto é hoje */
    const risco = (x0, y0, x1, y1) => { x.strokeStyle = K.t; x.lineWidth = 4; x.globalAlpha = .42; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.globalAlpha = 1; };
    const ponto = (i, X, Y, r) => { bolinha(x, X, Y, r + 6, K.c); if (some[i] && i < fim) { x.strokeStyle = K.t; x.lineWidth = 4; x.beginPath(); x.arc(X, Y, r - 2, 0, 7); x.stroke(); } else bolinha(x, X, Y, r, i === fim ? K.f : C.r[noDe(cam[i]).ramo ?? 0].t); };
    const rotulo = (i, inteiro) => some[i] ? i === fim ? 'hoje' : '' : i && inteiro ? limpo(nomeDe(cam[i])) : curto(cam[i]);
    if (!alto && !deitado) {
      const Y = H - 190, passo = (W - 2 * M - 28) / Math.max(1, fim), nomes = cam.map((_, i) => rotulo(i)), poe = (i, t) => { poeLetra(x, t, !i || i === fim ? 600 : 400, nomes[i] === 'hoje' ? 'ui' : 'nome', 0); const w = x.measureText(nomes[i]).width; return { w, a: !i ? M : i === fim ? W - M - w : M + 14 + i * passo - w / 2 }; };
      const t = [27, 24].find(t => { let ate = -99; return nomes.every((s, i) => { if (!s) return true; const { w, a } = poe(i, t), ok = a > ate + 20; ate = a + w; return ok; }); }); if (fim) risco(M + 14, Y, W - M - 14, Y); // os nomes entram todos, ou só o da pessoa e hoje
      cam.forEach((id, i) => { const ponta = !i || i === fim; ponto(i, M + 14 + i * passo, Y, ponta ? 14 : 9); if (!nomes[i] || !t && !ponta) return; const { a } = poe(i, t || 27); x.fillStyle = ponta ? K.f : leve; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(nomes[i], a, Y + 56); });
      fam.pinta(M, H - 72 - fam.h / 2); pilha(68, Y - 58, cabeca, .42); return;
    }
    const X = deitado ? W - 560 : M + 16, passo = deitado ? Math.min(92, (H - 280) / Math.max(1, fim)) : Math.max(34, passoV), t = Math.min(alto ? 37 : 36, passo * .56), hC = fim * passo, wC = deitado ? 560 - 104 - 42 : larg - 60;
    const trilha = y => { if (fim) risco(X, y, X, y + hC); cam.forEach((_, i) => { const Y = y + i * passo, ponta = !i || i === fim, s = rotulo(i, true); ponto(i, X, Y, ponta ? Math.max(11, t * .42) : Math.max(7, t * .27)); if (s) { const p = texto2(x, s, { larg: wC, max: t, min: t * .66, linhas: 1, cor: ponta ? K.f : leve, letra: s === 'hoje' ? 'ui' : 'nome', peso: ponta ? 600 : 400 }); p.pinta(X + 42, Y - p.h / 2); } }); };
    if (deitado) { pilha(90, H - 160, cabeca, .5); trilha(H / 2 - hC / 2); fam.pinta(M, H - 96 - fam.h / 2); return; }
    const pe = H - 190; trilha(pe - hC - 96); fam.pinta(M, pe - fam.h / 2 + 8); pilha(180, pe - hC - 96 - 90, cabeca, .42);
  }

  /* ---------- Uma história, e um papel ---------- */
  const fotosD = new Map(), carrega = d => { if (!fotosD.has(d.slug)) { const i = new Image(), p = new Promise((sim, nao) => { i.onload = () => sim(i); i.onerror = () => nao(new Error('a foto não abriu: ' + d.slug)); }); i.src = foto(d); fotosD.set(d.slug, p); p.catch(() => fotosD.delete(d.slug)); } return fotosD.get(d.slug); };
  /* A foto do papel mostra tudo que está escrito nele, e nem sempre copiamos o papel inteiro. Na imagem que vai para fora, sem o nome dos vivos, só entra foto de papel de mais de 110 anos que não cite ninguém vivo. */
  const comFoto = (d, sem) => !!foto(d) && !(sem && !FAM.sem_vivos && (!(d.ano && d.ano <= LIMITE) || semNomes(true, () => citaVivo(d))));
  const historia = k => HIST.find(h => h.slug === k);
  function papelDe(h, sem) { // o que melhor enche o lugar da foto, como na capa da página
    const l = [...new Set([...h.blocos.flatMap(b => [...(b.docs || []), b.doc]), ...[...JSON.stringify(h.blocos).matchAll(/\[\[([\w-]+)\|/g)].map(m => m[1])])].map(k => DOCS.get(k)).filter(d => comFoto(d, sem));
    return l.map(d => [Math.abs(Math.log(pagina.proporcao(d) / 1.5)), d]).sort((a, b) => a[0] - b[0])[0]?.[1];
  }
  const semElo = s => troca(s).replace(/\[\[[\w-]+\|([^\]]+)\]\]/g, '$1');
  /* O papel com a sombra dele, do maior tamanho que couber em w por h. Com cobre, enche a largura e é cortado em cima e embaixo, como uma capa. Devolve o tamanho e quem o pinta */
  function papel(x, img, w, h, cobre) {
    const iw = img.naturalWidth, ih = img.naturalHeight, k = cobre ? w / iw : Math.min(w / iw, h / ih), l = iw * k, a = Math.min(h, ih * k), sh = a / k;
    return { w: l, h: a, pinta(X, Y) { x.save(); x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = 44 * x.getTransform().a; x.shadowOffsetY = 16 * x.getTransform().a; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(X, Y, l, a, 8); x.fill(); x.restore(); x.save(); x.beginPath(); x.roundRect(X, Y, l, a, 8); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, (ih - sh) / 2, iw, sh, X, Y, l, a); x.restore(); } };
  }
  function cartazHistoria(x, W, H, C, { historia: k, img }) {
    const h = historia(k), deitado = W > H, alto = H > W, M = deitado ? 104 : 84, K = C.r[h.quem.filter(([q]) => PES.has(q)).map(([q]) => ramo(q)).find(Boolean) || 0], leve = mistura(K.f, K.c, .78); x.fillStyle = K.c; x.fillRect(0, 0, W, H);
    const larg = deitado ? (img ? 800 : W - 2 * M) : W - 2 * M, cita = !img && h.blocos.find(b => b.t === 'cita')?.x[0], t = titulo(x, troca(h.titulo), { larg, alto: alto ? 440 : deitado ? 400 : 230, max: alto || deitado ? 132 : 92, linhas: 4, lh: 1.02, cor: K.f });
    const f = img && papel(x, img, deitado ? W - M - larg - M - 70 : larg, alto ? 700 : deitado ? H - 220 : 400, true), an = texto2(x, [h.anos, troca(h.lugar || '')].filter(Boolean).join(', '), { larg, max: alto ? 40 : 32, min: 24, linhas: 1, cor: leve, letra: 'ui', peso: 500 });
    const r = texto2(x, semElo(h.resumo || ''), { larg: larg * .97, max: alto ? 52 : deitado ? 42 : 36, min: 28, linhas: alto ? 6 : 5, lh: 1.36, cor: K.f }), q = cita && texto2(x, `\u201c${semElo(cita).replace(/^["\u201c]|["\u201d]$/g, '')}\u201d`, { larg: larg * .97, max: alto ? 46 : 36, min: 28, linhas: alto ? 7 : 4, lh: 1.4, cor: leve });
    const fam = texto2(x, troca(FAM.titulo), { larg: larg * .8, max: alto ? 32 : 28, min: 20, linhas: 1, cor: leve, letra: 'ui', peso: 500 }), pe = H - (alto ? 190 : deitado ? 96 : 76); fam.pinta(M, pe - fam.h / 2);
    const l = [{ h: an.h, antes: alto ? 76 : 40, pinta: y => an.pinta(M, y) }, { h: t.h, antes: alto ? 26 : 16, pinta: y => t.pinta(M - 5, y) }, { h: r.h, antes: alto ? 44 : 26, pinta: y => r.pinta(M, y) }, q && { h: q.h, antes: alto ? 56 : 34, pinta: y => q.pinta(M, y) }];
    if (deitado) { if (f) f.pinta(W - M - f.w, (H - f.h) / 2); pilha(90, pe - 70, l); return; }
    pilha(alto ? 180 : 72, pe - (alto ? 90 : 56), [f && { h: f.h, pinta: y => f.pinta(M, y) }, ...l], alto ? .5 : .4);
  }
  function cartazDocumento(x, W, H, C, { documento: k, img }) {
    const d = DOCS.get(k), deitado = W > H, alto = H > W, M = deitado ? 84 : 72, larg = deitado ? 640 : W - 2 * M, wP = deitado ? W - larg - 2 * M - 84 : W - 2 * M, hP = alto ? 1010 : deitado ? H - 170 : 590;
    const t = titulo(x, troca(d.titulo), { larg, alto: alto ? 270 : deitado ? 420 : 150, max: alto ? 92 : deitado ? 92 : 68, linhas: deitado ? 5 : 3, lh: 1.05, cor: C.tinta }), on = texto2(x, [dataBonita(d.data) || d.ano, lugarNome(d.lugar)].filter(Boolean).map(s => troca(String(s))).join(', ') || tipoNome(d.tipo), { larg, max: alto ? 42 : 34, min: 26, linhas: 2, cor: C.tinta2, letra: 'ui' }), fam = texto2(x, troca(FAM.titulo), { larg, max: alto ? 32 : 26, min: 20, linhas: 1, cor: C.tinta2, letra: 'ui', peso: 500 });
    let f = img && papel(x, img, wP, hP);
    if (!f) { // sem a foto, vai o que está escrito nele, em folha branca
      const m = alto ? 64 : 48, tx = texto2(x, semElo(d.transcricao || d.explicacao || tipoNome(d.tipo)).replace(/\s+/g, ' '), { larg: wP - 2 * m, max: alto ? 48 : 40, min: alto ? 34 : 28, linhas: Math.floor((hP - 2 * m) / ((alto ? 34 : 28) * 1.5)), lh: 1.5, cor: C.tinta }), h = tx.h + 2 * m;
      f = { w: wP, h, pinta(X, Y) { x.fillStyle = C.folha; x.beginPath(); x.roundRect(X, Y, wP, h, 24); x.fill(); x.strokeStyle = C.fio; x.lineWidth = 2; x.stroke(); tx.pinta(X + m, Y + m); } };
    }
    const nota = d.explicacao && (img || d.transcricao) && f.h < hP * .72 && !deitado ? texto2(x, semElo(d.explicacao).split(/(?<=[^.!?\s]{3}[.!?])\s+(?=\p{Lu})/u).slice(0, 2).join(' '), { larg, max: alto ? 40 : 30, min: alto ? 32 : 26, linhas: alto ? 5 : 2, lh: 1.4, cor: C.tinta }) : null;
    const l = [{ h: t.h, antes: alto ? 78 : 44, pinta: y => t.pinta(X0, y) }, { h: on.h, antes: alto ? 24 : 14, pinta: y => on.pinta(X0, y) }, nota && { h: nota.h, antes: alto ? 40 : 22, pinta: y => nota.pinta(X0, y) }], X0 = deitado ? W - M - larg : M, pe = H - (alto ? 190 : deitado ? 90 : 70); fam.pinta(X0, pe - fam.h / 2);
    if (deitado) { f.pinta(M + (wP - f.w) / 2, (H - f.h) / 2); pilha(90, pe - 60, l); return; }
    pilha(alto ? 180 : 64, pe - (alto ? 80 : 46), [{ h: f.h, pinta: y => f.pinta(M + (wP - f.w) / 2, y) }, ...l]);
  }

  /* A vista de agora, encaixada no cartaz */
  function cartazVista(x, W, H, C, { vista }) {
    const deitado = W > H, alto = H > W, M = deitado ? 72 : 60, tit = titulo(x, troca(FAM.titulo), { larg: W - 2 * M - (deitado ? 760 : 0), alto: deitado ? 84 : alto ? 260 : 100, max: deitado ? 68 : alto ? 124 : 84, linhas: alto ? 2 : 1, cor: C.tinta }), f = texto2(x, colados(frase()), { larg: deitado ? 720 : W - 2 * M - 80, max: alto ? 44 : 32, linhas: deitado ? 1 : 2, lh: 1.32, cor: C.tinta2, corN: C.tinta });
    const hT = deitado ? Math.max(tit.h, f.h) : tit.h + 18 + f.h, vao = alto ? 70 : 34, topo = alto ? 190 : deitado ? 56 : 60, pe = H - (alto ? 180 : deitado ? 48 : 52), w = W - 2 * (alto ? 40 : 44), k = Math.min(w / vista.w, (pe - topo - hT - vao) / vista.h), lw = vista.w * k, lh = vista.h * k, y0 = topo + (pe - topo - hT - vao - lh) * (alto ? .42 : .5);
    if (deitado) { tit.pinta(M, y0 + (hT - tit.h) / 2); f.pinta(W - M - f.w, y0 + (hT - f.h) / 2 + 6); } else { tit.pinta(W / 2, y0, 'center'); f.pinta(W / 2, y0 + tit.h + 18, 'center'); }
    const X = (W - lw) / 2, Y = y0 + hT + vao; x.save(); x.beginPath(); x.roundRect(X, Y, lw, lh, 26); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(vista.tela, X, Y, lw, lh); x.restore();
  }

  const MODELO = {
    documento: { n: 'Este documento', d: o => o.sem && temFoto(DOCS.get(o.documento)) && !comFoto(DOCS.get(o.documento), true) ? 'A foto não vai: este papel pode citar gente viva.' : '', pinta: cartazDocumento, img: o => comFoto(DOCS.get(o.documento), o.sem) && DOCS.get(o.documento) },
    historia: { n: 'Esta história', d: '', pinta: cartazHistoria, img: o => papelDe(historia(o.historia), o.sem) },
    leque: { n: 'O leque', d: () => 'Cada fatia é um antepassado.' + (sabe().lado.size ? ' Cada ponto é um irmão, tio ou primo.' : ''), pinta: cartazLeque },
    origens: { n: 'De onde viemos', d: 'Quanto maior a bandeira, mais gente nasceu ali.', pinta: cartazOrigens, flamas: () => lugares().l.map(o => o.codigo) },
    pessoa: { n: 'Uma pessoa', d: '', pinta: cartazPessoa, flamas: ({ pessoa }) => { const a = noDe(ateHoje(pessoa)[0]), o = !a.vivo && origemDe(a.id); return o ? [o.codigo] : []; } },
    vista: { n: 'A vista de agora', d: o => o.sem && soVivos() ? 'Aqui só há gente viva, e os nomes não vão.' : 'O que está na tela, do jeito que você deixou.', pinta: cartazVista }
  };
  /* A foto da vista para o cartaz: uma só para cada jeito, enquanto a folha está aberta */
  const fotos = new Map();
  function fotoDe(o) {
    const { escuro, sem, formato } = o, poster = ramoDe(o), perto = soDesenho(formato), chave = `${estado.modo}|${escuro}|${sem}|${perto}|${poster}|${!!o.caminho}`; if (fotos.has(chave)) return fotos.get(chave);
    const p = colhe((w, h) => poster ? Math.min(2, 2600 / Math.max(w, h)) : Math.min(3, Math.max(1, 1900 / w, 1500 / h)), { escuro, sem, perto, poster, caminho: !!o.caminho }).then(r => {
      const tela = document.createElement('canvas'), k = Math.min(r.k, Math.sqrt(9e6 / r.w / r.h)), x = tela.getContext('2d'); tela.width = Math.round(r.w * k); tela.height = Math.round(r.h * k); x.fillStyle = r.papel; x.fillRect(0, 0, tela.width, tela.height); revela(r, x, k, 0, 0); return { tela, w: r.w, h: r.h, papel: r.papel, tinta: r.tinta };
    }); fotos.set(chave, p); p.catch(() => fotos.delete(chave)); return p;
  }
  /* Busca o que o desenho precisa e devolve { W, H, pinta(x, k) }. pinta não espera nada: a prévia pequena e a imagem grande saem da mesma conta. */
  async function prepara(op) {
    const m = MODELO[op.modelo], C = paleta(op.escuro), mais = {}; if (m.flamas) mais.flamas = new Map(await Promise.all(m.flamas(op).map(async c => [c, await bandeiraEm(c, C)]))); if (op.modelo === 'vista') mais.vista = await fotoDe(op); const d = m.img?.(op); if (d) mais.img = await carrega(d);
    if (soDesenho(op.formato)) { const v = mais.vista, A = ramoDe(op) ? altoPoster(v.w) : ALTO, e = A / ALTO, W = v.w, H = v.h + A; return { W, H, pinta(x, k) { x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = v.papel; x.fillRect(0, 0, W, H); const t = titulo(x, troca(FAM.titulo), { larg: W - 2 * BORDA * e, alto: 40 * e, max: 34 * e, linhas: 1, cor: v.tinta, vao: 0 }); t.pinta(BORDA * e, (A - t.h) / 2); x.imageSmoothingQuality = 'high'; x.drawImage(v.tela, 0, A, v.w, v.h); } }; }
    const [W, H] = FORMATO[op.formato]; return { W, H, pinta(x, k) { x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = C.fundo; x.fillRect(0, 0, W, H); semNomes(op.sem, () => m.pinta(x, W, H, C, { ...op, ...mais })); } };
  }
  const tituloDe = o => (o.modelo === 'historia' ? historia(o.historia) : o.modelo === 'documento' ? DOCS.get(o.documento) : null)?.titulo || MODELO[o.modelo].n;
  async function cartaz(op = {}) {
    op = { modelo: 'leque', formato: 'status', escuro: false, sem: true, pessoa: 'p1', ...op }; if (estado.esconder) op.sem = true; if (soDesenho(op.formato)) return faz(op);
    const { W, H, pinta } = await prepara(op), tela = document.createElement('canvas'); tela.width = W; tela.height = H; pinta(tela.getContext('2d'), 1); const n = noDe(op.pessoa);
    return { arquivo: await emPNG(tela), nome: nomeia(op.sem, op.modelo === 'pessoa' ? n.vivo && op.sem ? 'pessoa' : nomeDe(n.id) : op.modelo === 'vista' ? estado.modo : semNomes(op.sem, () => troca(tituloDe(op))), op.formato), w: W, h: H };
  }

  /* ==================== 4. A folha de compartilhar ====================
     Uma janela no computador, que nasce do botão tocado, e uma folha que sobe no celular. Os cartazes ficam lado a lado e o dedo passa de um para o outro.
     "Sem nome de quem está vivo" volta ligado toda vez que ela abre: mostrar é sempre uma escolha de agora. */
  const folha = document.createElement('dialog'); folha.id = 'folhaI'; folha.setAttribute('aria-label', 'Compartilhar');
  const seg = (id, tit, l) => `<div class="linhaI"><span id="${id}">${tit}</span><div class="seg" role="group" aria-labelledby="${id}">${l}</div></div>`;
  folha.innerHTML = `<div class="veuI"></div><div class="fI" tabindex="-1" autofocus>
    <header class="topoI"><i class="alcaI" aria-hidden="true"></i><h2>Compartilhar</h2><button type="button" class="fechaI" data-i="fecha" aria-label="Fechar">${icone('fecha')}</button></header>
    <div class="palcoI"><div class="trilhoI">${Object.keys(MODELO).map(k => `<div class="cartaI" data-carta="${k}" role="img"></div>`).join('')}</div>
      <div class="legI"><p class="dizI"></p><div class="quemI" hidden><select aria-label="Quem vai no cartaz"></select><button type="button" class="bt" data-i="frase">Outra frase</button></div><div class="quemI ramoI" hidden><select aria-label="O que vai no pôster"></select><button type="button" class="bt" data-i="caminho" aria-pressed="false">Com o caminho até embaixo</button></div><button type="button" class="bt textoI" data-i="texto" hidden>${icone('copiar')}<span>Copiar o texto</span></button></div><p class="avisoI" role="status"></p></div>
    <div class="roloI"><div class="modI" role="group" aria-label="Modelo">${Object.entries(MODELO).map(([k, m]) => `<button type="button" data-modelo="${k}" aria-pressed="false"><span class="miniI"><canvas width="0" height="0" aria-hidden="true"></canvas></span><span>${m.n}</span></button>`).join('')}</div>
      <div class="duasI">${seg('rotForI', 'Formato', Object.entries(FORMATO).map(([k, f]) => `<button type="button" data-formato="${k}"><i class="f-${k}" aria-hidden="true"></i>${f[2]}</button>`).join('') + '<button type="button" data-formato="inteira" hidden>Tela</button><button type="button" data-formato="poster" hidden>Pôster</button>')}
      ${seg('rotCorI', 'Aparência', '<button type="button" data-cor="claro">Clara</button><button type="button" data-cor="escuro">Escura</button>')}</div></div>
    <footer class="peI"><button type="button" class="chave" data-i="vivos" role="switch" aria-checked="true"><span>Sem nome de quem está vivo<small></small></span><i aria-hidden="true"></i></button><button type="button" class="bt forte" data-i="manda">${icone('enviar')}<span>Compartilhar</span></button><button type="button" class="bt" data-i="salva">${icone('imagem')}<span>Salvar imagem</span></button><button type="button" class="bt" data-i="copia">${icone('copiar')}<span>Copiar imagem</span></button><button type="button" class="papelI" data-i="papel">${icone('imprimir')}<span></span></button></footer></div>`;
  document.body.append(folha);
  const fI = $('.fI', folha), veuI = $('.veuI', folha), palcoI = $('.palcoI', folha), avisoI = $('.avisoI', folha), quemI = $('.quemI', folha), escolha = $('select', quemI), ramoI = $('.ramoI', folha), ramoS = $('select', ramoI), CARTAS = Object.fromEntries($$('.cartaI', folha).map(e => [e.dataset.carta, e])), BT = Object.fromEntries($$('[data-i]', folha).map(b => [b.dataset.i, b]));
  const podeMandar = (() => { try { return !!navigator.canShare?.({ files: [new File([new Blob(['i'], { type: 'image/png' })], 'i.png', { type: 'image/png' })] }); } catch { return false; } })(), podeCopiar = typeof ClipboardItem === 'function' && !!navigator.clipboard?.write && isSecureContext;
  BT.manda.hidden = !podeMandar; BT.copia.hidden = !podeCopiar; BT.salva.classList.toggle('forte', !podeMandar);

  const op = { modelo: 'leque', formato: ['status', 'quadrado', 'deitado'].includes(guarda.le('cartaz')) ? guarda.le('cartaz') : celular() ? 'status' : 'quadrado', inteira: false, poster: false, ramo: 1, caminho: false, escuro: false, sem: true, pessoa: null, historia: null, documento: null, vez: 0 };
  let ordem = [], botaoI = null, voltas = 0, tecla = false, abrindo = Promise.resolve(), arrasto = null; // voltas: qual desenho é o de agora
  addEventListener('keydown', () => { tecla = true; }, true); addEventListener('pointerdown', () => { tecla = false; }, true);
  const fmtDe = m => m !== 'vista' ? op.formato : op.poster && estado.modo === 'arvore' ? 'poster' : op.inteira ? 'inteira' : op.formato;
  const opDe = m => ({ modelo: m, formato: fmtDe(m), escuro: op.escuro, sem: op.sem, ...(fmtDe(m) === 'poster' ? { ramo: op.ramo, caminho: op.ramo > 1 && op.caminho } : {}), ...(m === 'pessoa' ? { pessoa: op.pessoa, vez: op.vez } : m === 'historia' || m === 'documento' ? { [m]: op[m] } : {}) }), respira = ms => new Promise(f => setTimeout(f, ms || 0));

  /* ---------- Os cartazes lado a lado ---------- */
  const tamanhos = {}, meios = []; // o tamanho de cada cartaz e onde fica o meio dele, na fila
  const passa = new Mola({ resposta: .42, aoMudar: poeFila }); // qual cartaz está no meio: 0, 1, 2, ou entre dois
  const naFila = p => { const i = Math.max(0, Math.min(ordem.length - 2, Math.floor(p))), a = meios[i] ?? 0, b = meios[i + 1] ?? a + 300; return a + (b - a) * (p - i); };
  function poeFila(p) {
    const X = naFila(p); ordem.forEach((m, i) => { const e = CARTAS[m], d = Math.min(1, Math.abs(i - p)); e.style.transform = `translate(-50%,-50%) translateX(${n1(meios[i] - X)}px) scale(${n2(1 - .1 * d) + d * 1e-4})`; e.style.opacity = n2(1 - .62 * d); e.style.zIndex = Math.round(9 - Math.abs(i - p) * 2); e.style.visibility = Math.abs(i - p) > 1.7 ? 'hidden' : ''; });
  }
  function mede(prontos) {
    const W = palcoI.clientWidth, cel = celular(), H = palcoI.clientHeight - $('.legI', folha).offsetHeight, bx = cel ? 20 : 44, by = cel ? 6 : 30; let x = 0;
    ordem.forEach((m, i) => { const o = opDe(m), [w, h] = soDesenho(o.formato) ? prontos?.inteira || tamanhos[m]?.cru || [16, 9] : FORMATO[o.formato], k = Math.max(.02, Math.min((W - 2 * bx) / w, (H - by - (cel ? 4 : 10)) / h)), t = tamanhos[m] = { w: Math.round(w * k), h: Math.round(h * k), cru: [w, h] }; if (i) x += (tamanhos[ordem[i - 1]].w + t.w) / 2 * .95 + (cel ? 18 : 30); meios[i] = x; Object.assign(CARTAS[m].style, { width: t.w + 'px', height: t.h + 'px' }); });
    palcoI.style.setProperty('--ym', Math.round(by + (H - by) / 2 - (cel ? 2 : 5)) + 'px'); poeFila(passa.valor);
  }
  /* Põe o desenho novo por cima do velho. Quando o formato muda, os dois crescem juntos do tamanho velho ao novo */
  function troca2(carta, tela, antes, suave) {
    const velhas = [...carta.children]; carta.append(tela); if (!velhas.length) { if (suave) tela.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' }); return; }
    if (!suave) { velhas.forEach(e => e.remove()); return; }
    const t = tamanhos[carta.dataset.carta], muda = !calmo() && antes && (antes.w !== t.w || antes.h !== t.h), de = muda ? `scale(${n2(antes.w / t.w)},${n2(antes.h / t.h)})` : 'none', ms = muda ? 340 : 200, easing = 'cubic-bezier(.32,.72,0,1)';
    tela.animate([{ opacity: 0, transform: de }, { opacity: 1, offset: .6 }, { opacity: 1, transform: 'none' }], { duration: ms, easing });
    velhas.forEach(e => { const f = () => e.remove(); e.animate([{ opacity: 1, transform: de }, { opacity: 1, offset: .5 }, { opacity: 0, transform: 'none' }], { duration: ms, easing, fill: 'forwards' }).finished.then(f, f); });
  }
  const quieto = async eu => { while (eu === voltas && (passa.andando || arrasto)) await respira(40); }; // o trabalho pesado espera a mão parar
  /* Desenha a prévia: primeiro o cartaz do meio, na hora, e os outros depois, um de cada vez */
  async function desenha({ suave = true } = {}) {
    const eu = ++voltas, antes = { ...tamanhos }, i = ordem.indexOf(op.modelo); mede();
    for (const m of ordem.slice().sort((a, b) => Math.abs(ordem.indexOf(a) - i) - Math.abs(ordem.indexOf(b) - i))) {
      const chave = () => JSON.stringify([opDe(m), tamanhos[m].w, tamanhos[m].h]); if (CARTAS[m]._k === chave()) continue; // já está desenhado assim
      const o = opDe(m), pesado = m === 'vista' && !fotos.size; if (m !== op.modelo || pesado) { await abrindo; await respira(); await quieto(eu); } if (eu !== voltas || !folha.open) return;
      try {
        CARTAS[m].classList.toggle('esperaI', !CARTAS[m].firstChild); const p = await prepara(o); if (eu !== voltas || !folha.open) return; if (soDesenho(o.formato)) mede({ inteira: [p.W, p.H] }); const t = tamanhos[m], tela = document.createElement('canvas'), dpr = Math.min(3, devicePixelRatio || 1);
        tela.width = Math.round(t.w * dpr); tela.height = Math.round(t.h * dpr); p.pinta(tela.getContext('2d'), tela.width / p.W); CARTAS[m].classList.remove('esperaI'); CARTAS[m]._k = chave(); troca2(CARTAS[m], tela, antes[m], suave); CARTAS[m].setAttribute('aria-label', falaDe(o)); mini(m, tela);
      } catch (e) { console.warn('Cartaz:', e); if (m === op.modelo) avisaI('Este cartaz não saiu. Escolha outro modelo.'); }
    }
    await respira(450); await quieto(eu); if (eu === voltas && folha.open && !op.inteira && !op.poster) arquivoDe().catch(() => {}); // a imagem fica pronta antes do toque: mandar tem que ser na hora
  }
  /* Os cartazes do lado só são desenhados depois que a janela abriu. Até lá, cada um já tem a folha em branco, no formato certo */
  const folhaMini = (m, w, h) => { const c = $(`[data-modelo=${m}] canvas`, folha), L = 44 * Math.min(3, devicePixelRatio || 1), k = Math.min(L / w, L / h); c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.width = c.width / L * 44 + 'px'; return c; };
  function esperaTudo() { for (const m of ordem) { CARTAS[m].classList.add('esperaI'); folhaMini(m, tamanhos[m].w, tamanhos[m].h).classList.add('vaziaI'); } }
  function mini(m, tela) { const c = folhaMini(m, tela.width, tela.height), x = c.getContext('2d'); if (c.classList.contains('vaziaI')) { c.classList.remove('vaziaI'); if (!calmo()) c.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' }); } x.imageSmoothingQuality = 'high'; x.drawImage(tela, 0, 0, c.width, c.height); }
  const falaDe = o => semNomes(o.sem, () => `Prévia: ${MODELO[o.modelo].n}. ${o.modelo === 'pessoa' ? nomeDe(o.pessoa) : troca(o.historia || o.documento ? tituloDe(o) : FAM.titulo)}, ${o.escuro ? 'fundo escuro' : 'fundo claro'}.`);

  /* ---------- Os comandos ---------- */
  function marcaI() {
    $$('[data-modelo]', folha).forEach(b => { b.hidden = !ordem.includes(b.dataset.modelo); b.setAttribute('aria-pressed', b.dataset.modelo === op.modelo); }); const vista = op.modelo === 'vista', poster = vista && fmtDe('vista') === 'poster', tela = vista && !poster && op.inteira, tudo = poster || tela;
    $$('[data-formato]', folha).forEach(b => { const k = b.dataset.formato; if (k === 'inteira') b.hidden = !vista; if (k === 'poster') b.hidden = !vista || estado.modo !== 'arvore'; b.setAttribute('aria-pressed', k === 'inteira' ? tela : k === 'poster' ? poster : !tudo && k === op.formato); }); ramoI.hidden = !poster; BT.caminho.hidden = op.ramo < 2; BT.caminho.setAttribute('aria-pressed', op.caminho); folha.classList.toggle('comPoster', vista && estado.modo === 'arvore'); folha.classList.toggle('comInteira', vista);
    $$('[data-cor]', folha).forEach(b => b.setAttribute('aria-pressed', (b.dataset.cor === 'escuro') === op.escuro));
    const preso = estado.esconder, b = BT.vivos, s = $('small', b); b.hidden = !!FAM.sem_vivos; b.setAttribute('aria-checked', op.sem); b.disabled = preso; b.classList.toggle('mostraI', !op.sem);
    s.textContent = preso ? 'A imagem vai sem os nomes. O arquivo da página ainda os tem.' : !op.sem ? 'Atenção: os nomes vão aparecer.' : op.modelo === 'origens' ? 'Aqui não aparece nome de ninguém.' : 'Pode mandar para qualquer grupo. O arquivo da página, não.';
    quemI.hidden = op.modelo !== 'pessoa'; BT.texto.hidden = op.modelo !== 'historia'; const d = $('.dizI', folha), diz = MODELO[op.modelo].d; d.hidden = !quemI.hidden || !BT.texto.hidden || poster; d.textContent = tela ? 'Só o desenho, do tamanho da tela e bem nítido.' : typeof diz === 'function' ? diz(op) : diz;
    if (!quemI.hidden && op.pessoa) BT.frase.hidden = semNomes(op.sem, () => frasesDe(op.pessoa).length < 2);
  }
  function vaiPara(m, v = 0) {
    const i = ordem.indexOf(m); if (i < 0) return; const era = op.modelo; op.modelo = m; if (era !== m) marcaI();
    const joga = Math.abs(v) > 1.6; passa.vai(i, { velocidade: v || passa.velocidade, resposta: joga ? .36 : .42, amortece: joga ? .86 : 1 }); if (era !== m) desenha();
  }
  function listaGente() { // só quem já morreu. Quem está vivo entra se a ficha dele pediu
    const nm = id => `<option value="${esc(id)}">${esc([limpo(nomeDe(id)), noDe(id).vivo ? '' : troca(anosDe(id))].filter(Boolean).join(', '))}</option>`, l = sabe().mortos, a = l.filter(n => n.pos).sort((p, q) => p.pos - q.pos), b = l.filter(n => !n.pos).sort((p, q) => p.nome.localeCompare(q.nome, 'pt')), v = noDe(op.pessoa);
    escolha.innerHTML = semNomes(op.sem, () => (v?.vivo ? nm(v.id) : '') + (a.length ? `<optgroup label="Antepassados">${a.map(n => nm(n.id)).join('')}</optgroup>` : '') + (b.length ? `<optgroup label="Outros parentes">${b.map(n => nm(n.id)).join('')}</optgroup>` : '')); escolha.value = v ? v.id : '';
  }
  /* O pôster pode levar a árvore inteira ou só o ramo de um antepassado que tenha pais na árvore. Abre em quem está escolhido na tela. */
  function listaRamos() {
    const l = estado.modo === 'arvore' ? [...arvore.C.values()].filter(c => c.tipo === 'pessoa' && c.pos > 1 && arvore.temPais(c.pos)).map(c => c.pos).sort((a, b) => a - b) : [], G = new Map(); for (const p of l) G.set(ger(p), [...(G.get(ger(p)) || []), p]); if (!l.includes(op.ramo)) op.ramo = 1;
    ramoS.innerHTML = semNomes(op.sem, () => '<option value="1">A árvore inteira, toda aberta</option>' + [...G].map(([g, ps]) => `<optgroup label="A partir de um dos ${esc(GRUPO[g - 1] || 'antepassados')}">${ps.map(p => `<option value="${p}">De ${esc(limpo(nome(p)))} para cima</option>`).join('')}</optgroup>`).join('')); ramoS.value = op.ramo;
  }
  function quemNaTela() { // a ficha aberta ou, na Família, quem está no meio. De quem está vivo não há cartaz sem pedir
    const id = !painel.hidden ? estado.gente || estado.irm || (estado.sel ? 'p' + estado.sel : null) : estado.aba === 'arvore' && estado.modo === 'familia' ? familia.foco : null, n = id && noDe(id); return n && !n.vivo ? n.id : null;
  }
  function quemPrimeiro() { // quem foi escolhido da outra vez, ou quem tem mais para contar
    if (op.pessoa && noDe(op.pessoa) && !noDe(op.pessoa).vivo) return op.pessoa;
    const nota = n => { const c = fichaDe(n.id); return (c.historia?.length ? 4 : 0) + (n.anos ? 2 : 0) + (origemDe(n.id) ? 2 : 0) + (n.pos ? ger(n.pos) * .5 : 0) + Math.min(2, (c.historia || []).join(' ').length / 500); }; return sabe().mortos.map(n => [nota(n), n.id]).sort((a, b) => b[0] - a[0])[0]?.[1] || null;
  }

  /* Só entra o cartaz que tem o que mostrar. Sem os nomes, uma vista em que todos estão vivos seria uma fila de "Pessoa viva" */
  const soVivos = () => { const l = [...atual().pontos().keys()].map(noDe).filter(Boolean); return l.length > 0 && l.every(n => n.vivo); };
  function quais() {
    const tem = { documento: op.documento, historia: op.historia, leque: [...PES.keys()].some(q => q > 1 && ANT(q)), origens: lugares().l.length, pessoa: op.pessoa, vista: estado.aba === 'arvore' && !visor.open }, l = Object.keys(MODELO).filter(k => tem[k]);
    return l.length > 1 && op.sem && tem.vista && soVivos() ? l.filter(k => k !== 'vista') : l.length ? l : ['leque'];
  }
  function arruma() { ordem = quais(); for (const k in CARTAS) CARTAS[k].hidden = !ordem.includes(k); if (!ordem.includes(op.modelo)) op.modelo = ordem[0]; }

  /* ---------- Abrir e fechar ---------- */
  const visto = b => b?.isConnected && b.offsetWidth ? b : null, origem = () => visto(botaoI) || visto($('#bOutros')) || visto($('#bEnviar')), deOnde = () => origem() || { x: innerWidth / 2, y: innerHeight / 2 }; // no celular o botão mora no menu Mais
  const veuM = new Mola({ sempre: true, resposta: .32, aoMudar: v => { veuI.style.opacity = n2(Math.max(0, Math.min(1, v))); } }); let alto = 1;
  const desce = new Mola({ resposta: .4, aoMudar: y => { fI.style.transform = y ? `translateY(${n1(y)}px)` : ''; veuI.style.opacity = n2(Math.max(0, Math.min(1, 1 - y / alto))); }, aoParar: m => { m.fim2?.(); m.fim2 = null; } });
  /* abre({ pessoa: 'p8', botao }) ou, como a ficha chama, abre('p8', botao) */
  function abre(a = {}, b) {
    if (typeof a !== 'object') a = { pessoa: a }; const { pessoa, botao = b } = a || {}, n = pessoa != null && noDe(pessoa); if (folha.open && !folha.classList.contains('saindo')) return; botaoI = botao || null;
    escondeDica(); someRecado(); menu.fecha(true, false); Object.assign(op, { sem: true, inteira: false, poster: false, ramo: estado.sel || 1, caminho: false, vez: 0, escuro: tema.escuro }); avisoI.classList.remove('vale');
    const so = !!(n || a?.historia || a?.documento), k = a?.documento || !so && visor.open && visor.dataset.slug, h = a?.historia || !so && !visor.open && estado.aba === 'historias' && histSel, q = so || k || h ? null : quemNaTela();
    op.documento = DOCS.has(k) ? k : null; op.historia = h && historia(h) ? h : null; op.pessoa = n ? n.id : q || quemPrimeiro(); op.modelo = n || q ? 'pessoa' : op.documento ? 'documento' : op.historia ? 'historia' : /^(?:pessoa|documento|historia)$/.test(op.modelo) ? '' : op.modelo; arruma(); // abre no que está na tela
    $('span', BT.papel).textContent = visor.open ? 'Imprimir este documento' : !painel.hidden ? 'Imprimir esta ficha' : estado.aba === 'arvore' ? 'Imprimir a vista' : 'Imprimir esta página'; limpaCartas(); folha.classList.remove('saindo'); if (!folha.open) folha.showModal(); passa.poe(ordem.indexOf(op.modelo)); listaGente(); listaRamos(); marcaI(); mede(); esperaTudo();
    const naHora = tecla; if (celular()) { alto = fI.offsetHeight; veuM.para(); if (naHora) desce.poe(0); else { desce.poe(alto); abrindo = new Promise(f => { desce.fim2 = f; desce.vai(0, { velocidade: 0, resposta: .42 }); }); } } else { desce.poe(0); if (naHora) veuM.poe(1); else { veuM.poe(0); veuM.vai(1); abrindo = abreDe(fI, deOnde()); } }
    (naHora ? $(`[data-modelo=${op.modelo}]`, folha) : fI).focus({ preventScroll: true }); desenha({ suave: false });
  }
  function limpaCartas() { for (const k in CARTAS) { CARTAS[k].replaceChildren(); CARTAS[k]._k = ''; } fotos.clear(); fotosD.clear(); arquivoI = null; }
  async function fecha({ v = 0, naHora = tecla } = {}) {
    if (!folha.open || folha.classList.contains('saindo')) return; folha.classList.add('saindo'); voltas++; let foi = true;
    if (!naHora) { if (celular()) foi = await new Promise(f => { desce.fim2 = () => f(true); desce.vai(alto + 20, { velocidade: v, resposta: .32 }); }); else { veuM.vai(0, { resposta: .24 }); foi = await fechaPara(fI, deOnde()); } }
    if (foi && folha.classList.contains('saindo')) folha.close();
  }
  folha.addEventListener('close', () => { if (folha.open) return; /* o aviso chega um instante depois: se ela já abriu de novo, não é para esvaziar */ folha.classList.remove('saindo'); desce.poe(0); limpaCartas(); escolha.replaceChildren(); for (const e of [...$$('.miniI canvas', folha)]) e.width = e.height = 0; origem()?.focus({ preventScroll: true }); });
  folha.addEventListener('cancel', e => { if (e.target !== folha) return; e.preventDefault(); fecha(); }); veuI.addEventListener('click', () => fecha());

  /* ---------- Mandar, salvar, copiar ---------- */
  let arquivoI = null, tAviso = 0;
  const arquivoDe = () => { const o = opDe(op.modelo), k = JSON.stringify(o); if (arquivoI?.k !== k) { const p = cartaz(o); arquivoI = { k, p }; p.catch(() => { arquivoI = null; }); } return arquivoI.p; };
  function avisaI(t) { clearTimeout(tAviso); avisoI.textContent = t; avisoI.classList.add('vale'); tAviso = setTimeout(() => avisoI.classList.remove('vale'), 5200); }
  function baixa({ arquivo, nome: n }) { const a = document.createElement('a'); a.href = URL.createObjectURL(arquivo); a.download = n; folha.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
  async function fazCom(b, f, foi) { // o botão conta o que está acontecendo, sem mudar de tamanho
    if (b.dataset.vai) return; const s = $('span', b), era = b._era ||= s.textContent, demora = setTimeout(() => { s.textContent = 'Preparando…'; }, 180); b.dataset.vai = 1; clearTimeout(b._t);
    try { await f(); clearTimeout(demora); s.textContent = foi || era; if (foi) b.classList.add('foiI'); } catch (e) { clearTimeout(demora); s.textContent = era; if (e?.name !== 'AbortError') { console.warn('Compartilhar:', e); avisaI(e?.fala || 'Não deu certo. Tente salvar a imagem.'); } }
    delete b.dataset.vai; b._t = setTimeout(() => { s.textContent = era; b.classList.remove('foiI'); }, 2400);
  }
  const FAZ = {
    fecha: () => fecha(), frase: () => { op.vez++; desenha(); }, caminho: () => { op.caminho = !op.caminho; marcaI(); desenha(); },
    vivos: () => { op.sem = !op.sem; op.vez = 0; const i = ordem.indexOf(op.modelo); arruma(); if (ordem.indexOf(op.modelo) !== i) passa.poe(ordem.indexOf(op.modelo)); listaGente(); listaRamos(); marcaI(); desenha(); },
    texto: b => fazCom(b, async () => { if (!await copiaTexto(semNomes(op.sem, () => textoZap(historia(op.historia))), folha)) throw Object.assign(new Error('não copiou'), { fala: 'Não deu para copiar o texto. Salve a imagem.' }); }, 'Copiado. Cole na conversa'),
    manda: b => fazCom(b, async () => { const x = await arquivoDe(); try { await navigator.share({ files: [new File([x.arquivo], x.nome, { type: 'image/png' })] }); } catch (e) { if (e.name !== 'AbortError') e.fala = e.name === 'NotAllowedError' ? 'A imagem está pronta. Toque em Compartilhar de novo.' : 'Não deu para compartilhar por aqui. Salve a imagem e mande pelo aplicativo.'; throw e; } }),
    salva: b => fazCom(b, async () => baixa(await arquivoDe()), 'Imagem salva'),
    copia: b => fazCom(b, async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': arquivoDe().then(x => x.arquivo) })]); } catch (e) { e.fala = 'Não deu para copiar. Salve a imagem e mande pelo aplicativo.'; throw e; } }, 'Imagem copiada'), // a promessa vai dentro: o Safari só deixa copiar na hora do toque
    papel: async () => { await fecha({ naHora: true }); setTimeout(() => window.print(), 80); }
  };
  folha.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.i) { FAZ[d.i](b); return; } if (d.modelo) { vaiPara(d.modelo); return; }
    if (d.formato) { if (d.formato === 'poster') op.poster = true; else if (d.formato === 'inteira') { op.inteira = true; op.poster = false; } else { op.inteira = op.poster = false; op.formato = d.formato; guarda.poe('cartaz', d.formato); } marcaI(); desenha(); } else if (d.cor) { op.escuro = d.cor === 'escuro'; marcaI(); desenha(); }
  });
  escolha.addEventListener('change', () => { op.pessoa = escolha.value; op.vez = 0; marcaI(); desenha(); });
  ramoS.addEventListener('change', () => { op.ramo = +ramoS.value || 1; marcaI(); desenha(); });
  folha.addEventListener('keydown', e => { // nada do que se tecla aqui mexe na árvore que está atrás
    e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); fecha({ naHora: true }); return; }
    if (!/^Arrow(Left|Right|Up|Down)$/.test(e.key) || !e.target.matches('[data-modelo]')) return; const i = ordem.indexOf(op.modelo) + (/Left|Up/.test(e.key) ? -1 : 1); e.preventDefault(); if (ordem[i]) { vaiPara(ordem[i]); $(`[data-modelo=${ordem[i]}]`, folha).focus(); }
  });

  /* ---------- O dedo ----------
     De lado, passa os cartazes. Para baixo, no celular, leva a folha embora. Pode pegar no meio do caminho. */
  const rastroI = new Rastro(); let mudo = 0;
  fI.addEventListener('pointerdown', e => { if (arrasto || e.button > 0 || !e.target.closest('.palcoI,.topoI') || e.target.closest('button,select')) return; arrasto = { id: e.pointerId, x: e.clientX, y: e.clientY, p: passa.valor, d: desce.valor, palco: !!e.target.closest('.palcoI'), modo: '' }; if (passa.andando && arrasto.palco) { passa.para(); arrasto.modo = 'lado'; } rastroI.limpa().poe(e.clientX, e.clientY, e.timeStamp); });
  fI.addEventListener('pointermove', e => {
    const a = arrasto; if (!a || e.pointerId !== a.id) return; rastroI.poe(e.clientX, e.clientY, e.timeStamp); const dx = e.clientX - a.x, dy = e.clientY - a.y;
    if (!a.modo) { if (Math.hypot(dx, dy) < 6) return; a.modo = a.palco && Math.abs(dx) > Math.abs(dy) ? 'lado' : celular() ? 'puxa' : 'nada'; a.x = e.clientX; a.y = e.clientY; a.foi = true; if (a.modo !== 'nada') try { fI.setPointerCapture(e.pointerId); } catch { /* o dedo já saiu */ } return; }
    if (a.modo === 'lado') { if (Math.abs(dx) > 3) a.foi = true; const passo = largoDe(a.p), n = ordem.length - 1; let p = a.p - dx / passo; if (p < 0) p = -elastico(-p * passo, passo) / passo; if (p > n) p = n + elastico((p - n) * passo, passo) / passo; passa.poe(p); }
    else if (a.modo === 'puxa') { const y = a.d + dy; desce.poe(y < 0 ? -elastico(-y, alto) : y); }
  });
  const largoDe = p => { const i = Math.max(0, Math.min(ordem.length - 2, Math.round(p))); return Math.abs((meios[i + 1] ?? meios[i] + 300) - meios[i]) || 300; };
  const solta = e => {
    const a = arrasto; if (!a || e.pointerId !== a.id) return; arrasto = null; const v = e.type === 'pointercancel' ? { x: 0, y: 0 } : rastroI.velocidade(e.timeStamp); if (a.foi) mudo = performance.now() + 60;
    if (a.modo === 'lado') { const passo = largoDe(a.p), de = Math.round(a.p), i = Math.max(0, Math.min(ordem.length - 1, Math.max(de - 1, Math.min(de + 1, Math.round(passa.valor - projeta(v.x, .994) / passo))))); vaiPara(ordem[i], -v.x / passo); }
    else if (a.modo === 'puxa') { if (e.type !== 'pointercancel' && desce.valor + projeta(v.y, .99) > alto * .34) fecha({ v: v.y, naHora: false }); else desce.vai(0, { velocidade: v.y, resposta: .36 }); }
    else if (!a.modo) { const c = document.elementsFromPoint(e.clientX, e.clientY).find(q => q.classList?.contains('cartaI') || q.classList?.contains('telaI')), m = c?.closest('.cartaI')?.dataset.carta; if (m && m !== op.modelo) vaiPara(m); }
  };
  fI.addEventListener('pointerup', solta); fI.addEventListener('pointercancel', solta); fI.addEventListener('click', e => { if (performance.now() < mudo) { e.stopPropagation(); e.preventDefault(); } }, true);
  let tR = 0; new ResizeObserver(() => { if (!folha.open || !ordem.length) return; mede(); clearTimeout(tR); tR = setTimeout(() => { if (folha.open) { fotos.clear(); desenha({ suave: false }); } }, 220); }).observe(palcoI);

  $('#bEnviar').addEventListener('click', e => abre({ botao: e.currentTarget }));

  /* ==================== 5. O papel ====================
     A vista sai na folha deitada, do maior tamanho que couber. Página, ficha e documento saem em pé. As contas usam a folha A4 com as margens do css/print.css. */
  const deita = document.createElement('style'); deita.textContent = '@page{size:A4 landscape;margin:11mm 12mm}';
  addEventListener('beforeprint', () => {
    const q = $('#quadro'), w = q.clientWidth; if (!w || estado.aba !== 'arvore' || !painel.hidden || $('#visor').open) return; const fam = estado.modo === 'familia', h = fam && parseFloat(q.style.getPropertyValue('--alt')) || q.clientHeight;
    const cabe = (W, H) => { const k = Math.min(W / w, 1.4), a = Math.min(k, H / h); return n2(fam ? Math.max(a, k * .62) : a); }; // a família pode passar para a outra folha, para a letra não sumir
    for (const [k, v] of [['--pkE', cabe(688, 900)], ['--pkD', cabe(1030, 630)], ['--pw', w + 'px'], ['--ph', h + 'px']]) q.style.setProperty(k, v); document.head.append(deita);
  });
  addEventListener('afterprint', () => { deita.remove(); for (const k of ['--pkE', '--pkD', '--pw', '--ph']) $('#quadro').style.removeProperty(k); });

  return { faz, abre, cartaz };
})();
