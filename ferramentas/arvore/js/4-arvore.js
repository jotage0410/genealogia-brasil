/* Árvore: a pessoa da posição 1 embaixo e os antepassados para cima, uma faixa por geração.
   O casal é uma peça só, a cápsula: os dois cartões juntos, os outros casamentos ao lado e o ano no pé. A linha dos filhos sai dali.
   Os parentes de lado (irmãos, meios-irmãos, a família deles) ficam para fora do casal, em grupos: js/4b-irmaos.js.
   Cada um está na faixa da sua geração. O filho do irmão de um antepassado desce para uma fileira só de primos, em cima dos casais da mesma faixa. O neto passa entre os casais.

   calcula() dá o lugar de cada peça; desenha() leva cada uma de onde está até lá, com uma mola só, e as linhas são refeitas a cada quadro
   a partir das peças. Por isso abrir um ramo no meio de outro movimento continua de onde estava, e nenhuma linha se solta.
   Quem chega ou sai vai em levas: um grupo só acende ou apaga. Apagar centenas de peças uma a uma é o que fazia a árvore grande engasgar. */
const A_LARG = 148, A_ALTO = 88, A_RAIZ = 176, A_FALTA = 34, A_OUTRO = 136; // cartão do antepassado, o da pessoa 1, o lugar de quem falta e o do outro casamento
const A_PAD = 6, A_JUNTO = 8, A_ENTRE = 32, A_FORA = 14, A_GRUPOS = 20; // folga da cápsula, vão entre os dois do casal, entre cápsulas, da cápsula ao primeiro grupo e entre grupos
const A_SOBE = 64, A_DEGRAU = 9, A_CURVA = 13, A_FORCA = forcaDe(.44); // vão entre gerações, distância entre linhas que se cruzariam, canto da linha e a força da mola
const A_MUITOS = 120; // mais gente que isso mudando de lugar de uma vez, em vez de cada um andar, o desenho troca por inteiro
const A_LE = 1, A_PERTO = .66, A_LONGE = .46, A_TODA = .1; // o zoom em que a menor letra tem 12 pontos, o menor em que os ramos fechados cabem, o zoom abaixo do qual o cartão mostra só o primeiro nome, grande, e o menor em que a árvore toda ainda se entende

/* O primeiro nome, do maior tamanho que couber, em uma ou duas linhas */
function longeDe(s, w, h, f) {
  const [a, b] = [1, 2].map(n => { const q = quebra(s, n); return q && { l: q.l, f: Math.min(f, (w - 14) / q.w, (h - 12) / n / 1.05) }; }), q = b && b.f > a.f * 1.2 ? b : a;
  return S('g', { class: 'longeT' }, ...q.l.map((t, i) => S('text', { x: 0, y: n2(q.f * (.34 + (i - (q.l.length - 1) / 2) * 1.05)), 'font-size': n2(q.f), 'text-anchor': 'middle' }, t)));
}
/* De longe a bandeira cresce, presa ao canto do cartão, para continuar bandeira. Quem faz crescer é o estilo. */
const cantoDaBandeira = (b, w, h) => S('g', { class: 'bdC', style: `transform-origin:${n2(w / 2 + 5)}px ${n2(-h / 2)}px` }, b);
/* Do ponto (x0, y0) até (x1, y1), virando na altura ym, com os cantos redondos */
function desceLinha(x0, y0, ym, x1, y1) {
  const dx = x1 - x0, s = Math.sign(dx), r = Math.max(0, Math.min(A_CURVA, Math.abs(dx) / 2, ym - y0, y1 - ym)); if (Math.abs(dx) < .7) return `M${n2(x1)} ${n2(y0)}V${n2(y1)}`;
  return `M${n2(x0)} ${n2(y0)}V${n2(ym - r)}Q${n2(x0)} ${n2(ym)} ${n2(x0 + s * r)} ${n2(ym)}H${n2(x1 - s * r)}Q${n2(x1)} ${n2(ym)} ${n2(x1)} ${n2(ym + r)}V${n2(y1)}`;
}
/* O galho dos irmãos sai da linha que vai do casal (x0) até o filho (x1) e chega ao grupo (xg) */
function galho(x0, ym, x1, xg, yg) {
  const r = A_CURVA, fim = s => `H${n2(xg - s * r)}Q${n2(xg)} ${n2(ym)} ${n2(xg)} ${n2(ym + r)}V${n2(yg)}`, a = Math.min(x0, x1), b = Math.max(x0, x1);
  if (b - a > 2 * r && xg > a - .5 && xg < b + .5 && Math.abs(xg - x1) > r) { // no meio do caminho: desce direto da linha, ou da curva dela
    const s = Math.sign(x1 - x0), d = Math.abs(xg - x0); if (d < 2 * r) return `M${n2(xg)} ${n2(d < r ? ym - r * (1 - Math.sqrt(Math.max(0, d) / r)) ** 2 : ym)}V${n2(yg)}`;
    return `M${n2(xg - s * r)} ${n2(ym)}Q${n2(xg)} ${n2(ym)} ${n2(xg)} ${n2(ym + r)}V${n2(yg)}`;
  }
  const s = Math.sign(xg - x0) || 1; if (Math.abs(xg - x0) < 2 * r) return desceLinha(x0, ym - r, ym, xg, yg);
  if (b - a > 2 * r && Math.sign(x1 - x0) === s) return `M${n2(x1 - s * r)} ${n2(ym)}${fim(s)}`; // passa do filho e continua
  return `M${n2(x0)} ${n2(ym - r)}Q${n2(x0)} ${n2(ym)} ${n2(x0 + s * r)} ${n2(ym)}${fim(s)}`; // sai para o outro lado
}
/* O trilho de uma coluna de irmãos: vem do botão (a), desce ao lado dos cartões e entra em cada um */
function trilhoDe(a, l) { const y = a.y, x = trilhoX(l); return `M${n2(a.x)} ${n2(y)}` + (Math.abs(x - a.x) < a.q.w / 2 - 4 ? `M${n2(x)} ${n2(y)}` : `H${n2(x - Math.sign(x - a.x) * 7)}Q${n2(x)} ${n2(y)} ${n2(x)} ${n2(y + 7)}`) + entraEm(x, l); }
const trilhoX = l => l[0].x - l[0].q.w / 2 - l[0].pad - L_TRILHO, degrau = b => b.y - b.q.h / 2 + 15;
function entraEm(x, l) { let d = `V${n2(degrau(l[l.length - 1]) - 7)}`; for (const b of l) { const y = degrau(b); d += `M${n2(x)} ${n2(y - 7)}Q${n2(x)} ${n2(y)} ${n2(x + 7)} ${n2(y)}H${n2(b.x - b.q.w / 2 - b.pad)}`; } return d; }

const arvore = {
  svg: $('#svgArvore'), C: new Map(), geo: new Map(), postos: new Set(), vivos: new Map(), riscos: new Map(), levas: new Set(), entrou: false, sobre: 0,

  monta() {
    const s = this.svg, G = k => this[k] = S('g', { class: k });
    this.mundo = S('g', { class: 'mundo' }); for (const k of ['capsulas', 'marca', 'finos', 'fios', 'cartoes', 'anosC']) this.mundo.append(G(k));
    s.append(G('faixas'), this.mundo, G('nomesG'));
    this.vista = new Vista(s, (x, y, k) => this.poeVista(x, y, k), { min: .09, max: 3, aoMudar: () => this.mapaVista() });
    this.passo = t => this.tique(t); this.liga(); this.ligaMapa();
    document.addEventListener('gente', () => { this.chegou = this.entrou; }); // alguém foi anotado: a próxima pintura leva cada um ao novo lugar
  },
  /* O pedaço que vai para a imagem salva: a árvore e os nomes das gerações */
  get g() { return { getBoundingClientRect: () => { const a = this.mundo.getBoundingClientRect(), l = Math.min(a.left, ...(this.linhasG || []).filter(l => l.t && l.jeito).map(l => l.t.getBoundingClientRect().left)), r = a.right; return { left: l, right: r, top: a.top, bottom: a.bottom, width: r - l, height: a.height }; } }; },

  temPais(pos) { return [2 * pos, 2 * pos + 1].some(q => this.C.get(q)?.tipo === 'pessoa'); },
  aberto(pos) { return !estado.fechados.has(pos); },
  acimaDe(pos) { let n = 0; const g = ger(pos); for (const c of this.C.values()) if (c.tipo === 'pessoa' && c.pos > pos && c.pos >>> (ger(c.pos) - g) === pos) n++; return n; },

  /* ---------- Lugar de cada um ---------- */
  /* Os pais de n, com os outros casamentos e os grupos de irmãos. As medidas contam do meio do casal. */
  bloco(n) {
    const tem = [2 * n, 2 * n + 1].filter(q => this.C.get(q).tipo !== 'vazia'), pessoa = q => this.C.get(q).tipo === 'pessoa', M = [];
    for (const q of tem) {
      const eu = { ch: 'p' + q, tipo: this.C.get(q).tipo, pos: q, w: pessoa(q) ? A_LARG : A_FALTA, h: A_ALTO }, ou = pessoa(q) ? this.outros(q) : [];
      if (ladoDe(q) < 0) M.push(...ou.reverse(), eu); else M.push(eu, ...ou);
    }
    return this.enfileira({ n, g: this.juntas?.nivel.get(n) ?? ger(n) + 1, donos: tem.filter(pessoa) }, M, tem.map(q => 'p' + q), tem.filter(pessoa).flatMap(q => this.grupos(q).map(g => [g, ladoDe(q)])));
  },
  blocoRaiz() { // quem casou com a pessoa 1 fica à esquerda dela, e os irmãos, à direita. Os meios-irmãos por parte de pai ficam do lado do pai
    return this.enfileira({ n: 0, g: 1, donos: [1] }, [...this.outros(1).reverse(), { ch: 'p1', tipo: 'pessoa', pos: 1, w: A_RAIZ, h: A_ALTO }], ['p1'], this.grupos(1).map(g => [g, g.meio && g.dono % 2 === 0 ? -1 : 1]), gruposFilhos());
  },
  outros(q) { return outrosPares(q).map((u, i) => ({ ch: `o${q}>${u.par}`, tipo: 'outro', id: u.par, dono: q, u, i, w: A_OUTRO, h: A_ALTO })); },
  grupos(q) { return this.aberto(q) || !this.temPais(q) ? gruposDe(q).filter(g => g.tipo === 'solto' || this.temPais(q)) : []; },
  /* De onde, a partir do meio do casal, sai a linha dos filhos de um casamento: g: { par, dono } */
  saiEm(b, g) { const m = g.par && b.M.find(q => q.id === g.par && (g.dono == null || q.dono === g.dono)), dono = b.M.find(q => q.ch === 'p' + (g.dono || 1)); return !m ? dono.dx : m.i ? m.dx : (Math.min(m.dx + m.w / 2, dono.dx + dono.w / 2) + Math.max(m.dx - m.w / 2, dono.dx - dono.w / 2)) / 2; },
  enfileira(b, M, meio, grupos, filhos = []) {
    let x = 0; for (const m of M) { m.dx = x + m.w / 2; x += m.w + A_JUNTO; }
    const a = M.find(m => m.ch === meio[0]), z = M.find(m => m.ch === meio[1]), c = z ? (a.dx + a.w / 2 + z.dx - z.w / 2) / 2 : a.dx; for (const m of M) m.dx -= c;
    const pad = M.length > 1 ? A_PAD : 0, k = 2 * b.g, E = new Map([[k, [M[0].dx - M[0].w / 2 - pad, M[M.length - 1].dx + M[M.length - 1].w / 2 + pad]]]), G = [], r = { nos: [], caps: [], fam: [], longe: [], tr: [] };
    Object.assign(b, { M, meio, capsula: M.length > 1, E, G, k, ...r }); const larg = [...E.get(k)];
    if (k > 2) { const l = [0, ...this.grupos(b.n).filter(g => g.meio).map(g => this.saiEm(b, g))].filter(v => v > larg[0] && v < larg[1]); E.set(k - 1, [Math.min(...l) - 14, Math.max(...l) + 14]); } // por aqui descem as linhas do casal
    const poe = (p, x) => { p.dx = x; for (const q of p.nos) b.nos.push({ ...q, x: q.x + x }); b.caps.push(...p.caps); b.tr.push(...p.tr); for (const f of p.fam) b.fam.push({ ...f, o: f.o + x, t: f.t.map(v => v + x) }); for (const f of p.longe) b.longe.push({ ...f, x: f.x + x }); junta2(E, p.E, x); G.push(p); };
    if (filhos.length) { // os filhos da pessoa 1, um grupo por casamento, cada um embaixo do seu
      const l = filhos.map(g => { const p = pecaGrupo(g, 0, 0); return { p, E: p.E, x0: p.x, quer: this.saiEm(b, g) - p.x }; }).sort((q, w) => q.quer + q.x0 - w.quer - w.x0); this.junta(l, 24); for (const q of l) poe(q.p, q.x);
    }
    grupos.forEach(([g, lado], i) => { const p = pecaGrupo(g, lado, k); poe(p, aoLado(E, p.E, lado, grupos.slice(0, i).some(y => y[1] === lado) ? A_GRUPOS : A_FORA)); });
    return b;
  },
  /* Os netos dos irmãos de um antepassado passam rente ao casal b, do lado de fora, e ficam na fileira de baixo. up: o casal de cima, de onde eles vêm. */
  desceLonge(b, up, lado) {
    const l = up.longe.map(f => ({ ...f, lado: lado || Math.sign(f.x) || 1 })).sort((p, q) => p.lado * (p.x - q.x));
    for (const f of l) {
      const F = new Map([[b.k, [-9, 9]]]); junta2(F, f.set.E, -f.set.meio); const x = aoLado(b.E, F, f.lado, 12), r = { nos: [], caps: [], fam: [], longe: [], tr: [] }; junta2(b.E, F, x); espalha(f.set, x - f.set.meio, r);
      b.nos.push(...r.nos); b.caps.push(...r.caps); b.fam.push(...r.fam); b.longe.push(...r.longe); b.canais.push({ ...f, de: up, xc: x, t: f.set.cols.map(z => x - f.set.meio + z.entra) });
    }
  },
  /* Lugares mais perto do ideal que respeitam a ordem e as distâncias */
  junta(l, vao = A_ENTRE) {
    const p = []; l.forEach((b, i) => { p[i] = i ? Math.max(...l.slice(0, i).map((a, j) => p[j] + aoLado(a.E, b.E, 1, vao))) : 0; });
    const m = []; l.forEach((b, i) => { m.push({ v: b.quer - p[i], n: 1 }); while (m.length > 1 && m[m.length - 2].v > m[m.length - 1].v) { const z = m.pop(), q = m.pop(); m.push({ v: (z.v * z.n + q.v * q.n) / (z.n + q.n), n: z.n + q.n }); } });
    let i = 0; for (const q of m) for (let k = 0; k < q.n; k++, i++) l[i].x = q.v + p[i];
  },
  /* Em que altura cada família vira a linha, para uma não passar por cima da outra. f: { ch, o: de onde sai, t: onde chega } */
  alturas(l) {
    const v = new Map(l.map(f => [f, 0])), F = 9, acima = [];
    for (const f of l) { const xs = f.o == null ? f.t : [f.o, ...f.t]; f.a = Math.min(...xs); f.b = Math.max(...xs); }
    l.forEach((p, i) => l.slice(i + 1).forEach(q => {
      if (p.a > q.b + F || q.a > p.b + F || p.b - p.a < 1 && q.b - q.a < 1) return; const em = (x, f) => x != null && x > f.a - F && x < f.b + F, custo = (alto, baixo) => alto.t.filter(x => em(x, baixo)).length + em(baixo.o, alto);
      const pq = custo(p, q), qp = custo(q, p); acima.push(pq <= qp ? [p, q] : [q, p]);
    }));
    for (let n = 0; n < Math.min(l.length, 7); n++) for (const [alto, baixo] of acima) v.set(alto, Math.max(v.get(alto), Math.min(6, v.get(baixo) + 1)));
    let m = 0; for (const f of l) { f.v = v.get(f); m = Math.max(m, f.v); } return m;
  },
  calcula() {
    this.C = casas(MAXG, estado.pistas); this.postos.clear(); const filas = [], N = new Map(), xDe = new Map(), poe = (ch, q) => N.set(ch, { ...q, ch });
    this.juntas = juntasDe(this); const J = this.juntas, raiz = this.blocoRaiz(), sobe = b => { b.canais = []; (filas[b.g] ||= []).push(b); for (const q of b.g > 1 ? b.donos : [1]) if (this.temPais(q) && this.aberto(q) && !J.fora.has(q)) { const up = this.bloco(q); sobe(up); if (up.g === b.g + 1) this.desceLonge(b, up, q > 1 && ladoDe(q)); } }; sobe(raiz);
    raiz.x = 0; for (let g = 1; g < filas.length; g++) { if (g > 1) { for (const b of filas[g]) { const f = [b.n, ...(J.principal.get(b.n) || [])]; b.quer = f.reduce((s, c) => s + xDe.get(c), 0) / f.length; } filas[g].sort((a, b) => (J.principal.size ? a.quer - b.quer : 0) || a.n - b.n); this.junta(filas[g]); } for (const b of filas[g]) for (const m of b.M) if (m.pos) xDe.set(m.pos, b.x + m.dx); }

    /* As famílias que descem para cada fileira, e a altura em que a linha vira */
    const porK = new Map(), fam = this.familias = [], poeF = (k, f) => { f.k = k; fam.push(f); if (!porK.has(k)) porK.set(k, []); porK.get(k).push(f); return f; };
    for (const b of filas.flat()) {
      for (const p of b.G) { const g = p.g, x = b.x + p.dx + p.x; if (g.tipo === 'filhos') poeF(0, { ch: g.chave, tipo: 'filhos', o: b.x + this.saiEm(b, g), t: [x], g, entra: p.entra, bloco: b }); else if (g.tipo === 'solto') poeF(b.k, { ch: g.chave, tipo: 'solto', o: null, t: [xDe.get(g.c), x], g, entra: p.entra }); }
      for (const f of b.fam) poeF(f.kk, { ...f, o: f.o + b.x, t: f.t.map(v => v + b.x) });
      for (const f of b.canais) { const c = { ch: f.ch + '|c', o: f.de.x + f.x, t: [b.x + f.xc] }; poeF(b.k, c); poe('x' + f.ch, { tipo: 'num', x: b.x + f.xc, y: 0, w: 0, h: 0 }); poeF(f.kk, { ...f, tipo: 'filhos2', canal: c.ch, kc: b.k, xc: b.x + f.xc, o: b.x + f.xc, t: f.t.map(v => v + b.x) }); }
      if (b.g > 1) {
        const dona = n => filas.flat().find(q => q.donos.includes(n)), c = dona(b.n), dele = c.G.filter(p => p.g.c === b.n), xg = p => c.x + p.dx + p.x, casal = dele.find(p => p.g.tipo === 'casal');
        const junta = J.principal.has(b.n); for (const n of [b.n, ...(J.principal.get(b.n) || [])]) { const cn = dona(n), eu = n === b.n && casal, pontes = pontesDe(filas, b, cn, xDe.get(n), n, poe, poeF); poeF(cn.k, { ch: 'n' + n, tipo: 'tronco', n, bloco: b, junta, pontes, o: pontes.length ? pontes[pontes.length - 1].x : b.x, t: [xDe.get(n), ...(eu ? [xg(eu)] : [])], casal: eu || undefined }); }
        for (const p of dele) if (p.g.tipo === 'par' || p.g.tipo === 'so') poeF(c.k, { ch: p.g.chave, tipo: p.g.tipo, bloco: b, o: b.x + this.saiEm(b, p.g), t: [xg(p)], g: p.g, entra: p.entra });
      }
    }
    const H = new Map(), Y = new Map(), alto = new Map(), ks = [...new Set(filas.flat().flatMap(b => [b.k, ...b.nos.map(q => q.k)]))].sort((a, b) => b - a), capAlta = new Map();
    for (const k of ks) { const l = porK.get(k) || []; alto.set(k, A_SOBE + this.alturas(l) * A_DEGRAU); for (const f of l) poe('l' + f.ch, { tipo: 'num', x: f.v * A_DEGRAU, y: 0, w: 0, h: 0 }); H.set(k, k > 1 && k % 2 === 0 ? A_ALTO : 0); }
    for (const b of filas.flat()) { for (const q of b.nos) H.set(q.k, Math.max(H.get(q.k), q.y + q.h / 2)); for (const c of b.caps) { const q = b.nos.find(q => q.ch === c.ch); H.set(q.k, Math.max(H.get(q.k), q.y + q.h / 2 + A_PAD)); if (c.anos.length) capAlta.set(q.k, 9); } }

    /* As fileiras, a partir da pessoa 1, no zero: cada uma tem a altura do que está nela */
    const i1 = ks.indexOf(2); Y.set(2, 0); for (let i = i1 - 1; i >= 0; i--) Y.set(ks[i], Y.get(ks[i + 1]) - alto.get(ks[i + 1]) - H.get(ks[i])); for (let i = i1 + 1; i < ks.length; i++) Y.set(ks[i], Y.get(ks[i - 1]) + H.get(ks[i - 1]) + alto.get(ks[i]));
    for (const k of ks) poe('y' + k, { tipo: 'num', x: 0, y: Y.get(k), w: 0, h: 0 });
    for (const b of filas.flat()) {
      for (const m of b.M) poe(m.ch, { ...m, x: b.x + m.dx, y: Y.get(b.k) + A_ALTO / 2, gr: b.g, seta: m.tipo !== 'pessoa' ? 0 : !this.temPais(m.pos) ? 1 : this.aberto(m.pos) ? 1 : 2, de: m.pos ? (m.pos > 1 ? 'p' + (m.pos >>> 1) : null) : 'p' + m.dono });
      for (const q of b.nos) poe(q.ch, { ...q, x: b.x + q.x, y: Y.get(q.k) + q.y, gr: q.k > 0 ? q.k >>> 1 : q.k / 2 });
    }
    /* As faixas. A de uma geração vai da beira de baixo da geração de cima até a beira de baixo dela. z0 a z1: o vão livre no alto da faixa, onde o nome cabe sem tocar em ninguém */
    this.linhasG = []; const gs = [...new Set(ks.map(k => k > 0 ? k >>> 1 : k / 2))], pe = k => Y.get(k) + H.get(k), beira = k => k === undefined ? null : Math.max(pe(k) + 8 + (capAlta.get(k) || 0), k > 1 && k % 2 === 0 ? Y.get(k) + A_ALTO + 17 : 0);
    gs.forEach((g, i) => {
      const l = ks.filter(k => (k > 0 ? k >>> 1 : k / 2) === g), topo = Y.get(l[0]), emCima = ks[ks.indexOf(l[0]) - 1], fim = l[l.length - 1], y0 = i ? beira(emCima) : topo - 44, y1 = i < gs.length - 1 ? beira(fim) : pe(fim) + 22;
      this.linhasG.push({ g, ch: 'b' + g, setas: l[0] % 2 === 0 && g > 0, folga: i ? y0 - pe(emCima) - A_PAD : 40, vao: topo - y0 }); poe('b' + g, { tipo: 'num', x: y0, y: y1, w: 0, h: 0 });
    });
    this.blocos = filas.flat(); this.trilhos = this.blocos.flatMap(b => b.tr); this.caps = this.blocos.flatMap(b => b.caps);
    const l = [...N.values()].filter(q => q.w), u = this.linhasG;
    this.vista.caixa = { x0: Math.min(...l.map(q => q.x - q.w / 2)) - A_PAD, x1: Math.max(...l.map(q => q.x + q.w / 2)) + A_PAD, y0: Math.min(...u.map(q => N.get(q.ch).x)) + 6, y1: Math.max(...u.map(q => N.get(q.ch).y - 8)) };
    return N;
  },

  /* ---------- Cartões ---------- */
  cartao(q) {
    const { pos, w, h } = q, c = this.C.get(pos), tr = ramo(pos), x = -w / 2, y = -h / 2, fora = S('g', { class: 'pes' });
    if (q.tipo === 'falta') { fora.append(S('g', { class: 'cel vaga', 'data-pos': pos, 'data-ch': q.ch, 'aria-hidden': 'true' }, S('rect', { class: 'alvo', x, y, width: w, height: h, rx: 10 }), S('text', { class: 'duvida', x: 0, y: 6, 'font-size': 17, 'text-anchor': 'middle' }, '?'))); return fora; }
    const vivo = oculto(pos), raiz = pos === 1, e = S('g', { class: `cel t${tr} n-${c.nivel}`, 'data-pos': pos, 'data-ch': q.ch, role: 'button', tabindex: -1, 'aria-label': rotuloFala(pos) }), mi = S('g', { class: 'mi' });
    mi.append(S('rect', { class: `casa n-${c.nivel}${esperaDe(pos).length ? ' esp' : ''}`, x: x + .6, y: y + .6, width: w - 1.2, height: h - 1.2, rx: 12 }));
    const cabe = w - 24, q12 = medeAnos(anos(PES.get(pos)), cabe - (vivo || raiz ? 0 : 14), 12), an = q12.l, sobra = h - 23 - an.length * 14, ret = retratoDe('p' + pos), rh = Math.min(50, sobra), dx = ret ? rh * .75 + 8 : 0; let m = medeNome(nome(pos), cabe - dx, raiz ? 17 : 14.5, 9, 3); while (m.l.length * m.f * 1.17 > sobra && m.f > 9) m = medeNome(nome(pos), cabe - dx, m.f - .5, 9, 3); // com retrato, o nome fica ao lado dele
    const t = S('g', { class: 'txt' }), ya = h / 2 - 12 - Math.max(0, an.length - 1) * 14;
    if (ret) t.append(retratoSVG(ret, x + 10, y + 10, rh * .75, rh));
    t.append(...linhasTexto(m.l, x + 12 + dx, y + 10 + m.f * .92, m.f, m.f * 1.17, { class: 'nm' }), ...linhasTexto(an, x + 12 + (vivo || raiz ? 0 : 14), ya, q12.f, 14, { class: 'an' }));
    if (!vivo && !raiz) t.append(seloSVG(c.nivel, x + 16.5, ya - 4.1, 5));
    mi.append(t, longeDe(primeiro(pos), w, h, 27)); const b = marcaOrigem('p' + pos, x, y, w); if (b) mi.append(cantoDaBandeira(b, w, h)); e.append(mi); fora.append(e);
    if (this.temPais(pos)) {
      const ab = this.aberto(pos), n = ab ? 0 : this.acimaDe(pos), L = 39 + String(n).length * 7.4, s = S('g', { class: `seta t${tr}${ab ? '' : ' fechada'}`, 'data-seta': pos, 'data-ch': 's' + pos, role: 'button', tabindex: -1, 'aria-expanded': ab, 'aria-label': `${ab ? 'Fechar' : 'Abrir'} os antepassados de ${nome(pos)}${ab ? '' : `: ${n}`}` });
      s.append(S('rect', { class: 'alvo', x: -26, y: y - 38, width: 52, height: 42 })); const v = S('g', { class: 'mi' }); s.append(v);
      if (ab) v.append(S('circle', { class: 'bola', cx: 0, cy: y - 13, r: 8.5 }), S('path', { class: 'v', d: `M-3.4 ${y - 14.7}l3.4 3.4 3.4-3.4` }));
      else v.append(S('rect', { class: 'bola', x: n2(-L / 2), y: y - 25, width: n2(L), height: 22, rx: 11 }), S('path', { class: 'v', d: `M${n2(-L / 2 + 9)} ${y - 12.3}l3.4-3.4 3.4 3.4` }), S('text', { x: n2(L / 2 - 9), y: y - 9.8, 'text-anchor': 'end', 'font-size': 12 }, '+' + n));
      fora.append(s);
    } else if (c.nivel !== 'pista' && [2 * pos, 2 * pos + 1].some(z => this.C.get(z)?.tipo === 'falta')) {
      fora.append(S('g', { class: 'broto', 'data-pos': 2 * pos, 'data-dois': 1, 'aria-hidden': 'true' }, S('rect', { class: 'alvo', x: -20, y: y - 34, width: 40, height: 34 }), S('circle', { cx: 0, cy: y - 13, r: 8.5 }), S('text', { x: 0, y: y - 9, 'text-anchor': 'middle', 'font-size': 11.5 }, '?')));
    }
    return fora;
  },
  outro(q) { // o outro casamento de um antepassado: do tamanho do cartão dele, com a cara de parente de lado
    const cabe = q.w - 32; let m = medeNome(nomeDe(q.id), cabe, 13.5, 9.5, 3); const an = medeAnos(anosDe(q.id), cabe, 12); return cartaoLado({ ...q, m: { ...m, an: an.l, fa: an.f, x: omite(noDe(q.id)) ? 12 : 23, h: q.h } });
  },
  peca(q) { return q.tipo === 'lado' ? cartaoLado(q) : q.tipo === 'outro' ? this.outro(q) : q.tipo === 'grupo' ? cartaoGrupo(q) : this.cartao(q); },
  assina(q) { // muda quando o cartão precisa ser feito de novo
    const id = q.pos ? 'p' + q.pos : q.id, x = q.pos ? [this.temPais(q.pos), this.aberto(q.pos), this.aberto(q.pos) || this.acimaDe(q.pos), this.C.get(q.pos).nivel] : q.g?.itens ? [q.g.rot, q.g.sub] : [q.txt, q.fam?.rot, q.par];
    return [q.tipo, q.w, q.h, id && nomeDe(id), estado.esconder, estado.origem, ...x].join('|');
  },

  /* ---------- Desenhar e andar ---------- */
  comeco() { // árvore grande abre pelas gerações de perto, com letra que dá para ler
    this.C = casas(MAXG, estado.pistas); const { w, h } = this.vista.tamanho(), a = areaLivre(w, h), fecha = G => { estado.fechados.clear(); for (const c of [...this.C.values()]) if (c.tipo === 'pessoa' && ger(c.pos) === G && this.temPais(c.pos)) estado.fechados.add(c.pos); };
    let G = celular() ? Math.min(MAXG, 4) : MAXG;
    for (; !celular() && G > 4; G--) { fecha(G); this.calcula(); const c = this.vista.caixa; if (Math.min((a.r - a.l - 142) / (c.x1 - c.x0), (a.b - a.t - 12) / (c.y1 - c.y0)) >= .9) break; }
    fecha(G); this.comecou = true; this.adianta();
  },
  /* Mede os nomes de todos aos poucos, com a página parada: assim abrir tudo não espera por isso */
  adianta() { const l = [...GENTE.keys()], passo = () => { for (const t = performance.now(); l.length && performance.now() - t < 5;) { const id = l.pop(); if (seVe(id) && noDe(id).id === id && !noDe(id).pos) { medeLado(id, L_LARG); medeLado(id, L_PAR); for (const n of [1, 2]) quebra(curtoDe(id), n); } } if (l.length) setTimeout(passo, 30); }; setTimeout(passo, 1200); },
  desenha(jeito, fixo) {
    if (!this.comecou) this.comeco(); if (this.irmaosEram !== estado.irmaos) { if (this.irmaosEram !== undefined) estado.abre = null; this.irmaosEram = estado.irmaos; }
    if (this.chegou) { jeito ||= 'muda'; this.chegou = false; }
    const novo = this.calcula(), velho = this.geo, vai = new Map(), mexe = jeito === 'muda' && !calmo() && this.vivos.size > 0, voa = mexe && this.quantos(velho, novo) > A_MUITOS && this.foto(typeof fixo === 'number' ? 'p' + fixo : fixo || 'p1'), anda = mexe && !voa, foco = document.activeElement?.closest?.('#svgArvore [data-ch]')?.dataset.ch; this.geo = novo;
    if (jeito === 'muda') { this.mudou = performance.now(); porcento.anda(); }
    /* Quem chega nasce de quem já estava; quem sai volta para lá */
    const berco = (q, mapa) => { for (let d = q.de, i = 0; d && i < 40; i++) { const o = mapa.get(d); if (o) return o; d = (novo.get(d) || velho.get(d))?.de; } return null; };
    for (const [ch, q] of novo) {
      let a = this.vivos.get(ch); const nova = !a || a.sai;
      if (!a) { const o = anda && q.tipo !== 'num' && berco(q, this.vivos); a = { x: o ? o.x : q.x, y: o ? o.y : q.y, vx: 0, vy: 0 }; this.vivos.set(ch, a); }
      a.q = q; a.sai = false; a.tx = q.x; a.ty = q.y; if (q.tipo === 'num') continue;
      const s = this.assina(q); if (a.s !== s) { const e = this.peca(q); if (a.e) a.e.replaceWith(e); else if (!anda) this.cartoes.append(e); a.e = e; a.s = s; a.posto = ''; }
      if (nova && anda) this.poeLeva(a, 'cartoes', 1, vai); const ab = q.tipo === 'grupo' ? q.aberto : q.fam ? q.fam.aberta : null;
      if (ab !== null) { const b = q.tipo === 'grupo' ? a.e : a.e.querySelector('.fam'); b.classList.toggle('aberta', !!ab); viraSetinha(b.querySelector('.v'), ab); b.setAttribute('aria-expanded', !!ab); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/^(Abrir|Fechar)/, ab ? 'Fechar' : 'Abrir')); }
    }
    for (const [ch, a] of this.vivos) if (!novo.has(ch)) {
      if (!anda || a.q.tipo === 'num') { a.e?.remove(); this.vivos.delete(ch); continue; }
      const o = berco(a.q, novo); a.sai = true; a.tx = o ? o.x : a.q.x; a.ty = o ? o.y : a.q.y; this.poeLeva(a, 'cartoes', 0, vai);
    }
    this.risca(anda, vai); this.faixasPoe(); this.poeFocavel(foco); this.sobre = 0; this.marcaCaminho(estado.sel); this.mapaDesenha(); $('#ctlArvore').classList.toggle('aberta', !this.temFechado());
    this.ancora = anda && fixo ? this.vivos.get(typeof fixo === 'number' ? 'p' + fixo : fixo) : null; const leva = this.leva = fixo ? this.falta(typeof fixo === 'number' ? 'p' + fixo : fixo, velho) : null;
    if (!anda) { // no lugar, na hora. Quem não pode sair do lugar segura a vista
      const f = fixo && velho.get(typeof fixo === 'number' ? 'p' + fixo : fixo), g = fixo && novo.get(typeof fixo === 'number' ? 'p' + fixo : fixo), V = this.vista;
      relogio.desliga(this.passo); this.andando = false; for (const a of this.vivos.values()) Object.assign(a, { x: a.tx, y: a.ty, vx: 0, vy: 0 }); this.fimLevas();
      if (f && g) { V.x += (f.x - g.x) * V.k + (leva?.x || 0); V.y += (f.y - g.y) * V.k + (leva?.y || 0); } this.pinta(true); this.vista.pinta(); if (voa) queueMicrotask(() => this.voa(voa)); if (jeito === 'sobe' && !calmo()) this.nasce(); return;
    }
    let longe = 1, n = 0; for (const a of this.vivos.values()) { a.dx = a.x - a.tx; a.dy = a.y - a.ty; a.bx = a.vx + A_FORCA * a.dx; a.by = a.vy + A_FORCA * a.dy; a.quieto = !(a.dx || a.dy || a.L || a.vx || a.vy); if (!a.quieto) { n++; longe = Math.max(longe, Math.abs(a.dx) + Math.abs(a.dy) + (Math.abs(a.vx) + Math.abs(a.vy)) / A_FORCA); } }
    for (const L of this.levas) { L.d0 = L.o - L.para; L.bo = L.vo + A_FORCA * L.d0; } this.poucas = n < 120;
    this.base = relogio.base(); this.t0 = null; this.dura = (Math.log(longe / .3) + 2.6) / A_FORCA; this.andando = true; this.pinta(true); relogio.liga(this.passo);
  },
  quantos(velho, novo) { let n = 0; for (const [ch, q] of novo) { const o = q.w && velho.get(ch); if (q.w && (!o || Math.abs(o.x - q.x) + Math.abs(o.y - q.y) > 1)) n++; } for (const [ch, q] of velho) if (q.w && !novo.has(ch)) n++; return n; },
  /* Muita gente muda de uma vez: o desenho de antes e o de agora viram duas fotos presas no mesmo ponto (a peça ch). A placa de vídeo leva as duas juntas, uma apaga e a outra acende.
     Nada é pintado de novo no caminho, e por isso a árvore grande abre lisa. */
  foto(ch) {
    const V = this.vista, a = this.vivos.get(ch) || this.vivos.get('p1'), e = this.svg.cloneNode(true), c = getComputedStyle(this.svg), m = new DOMMatrixReadOnly(this.voando ? c.transform : 'none'), px = V.x + a.x * V.k, py = V.y + a.y * V.k, luz = this.voando ? +c.opacity : 1;
    this.pousa(); e.setAttribute('aria-hidden', 'true'); e.style.pointerEvents = 'none'; for (const x of $$('[tabindex]', e)) x.removeAttribute('tabindex'); this.svg.after(e);
    return { ch: this.vivos.get(ch) ? ch : 'p1', e, px, py, kv: V.k, k: V.k * m.a, x: m.e + px * m.a, y: m.f + py * m.a, luz };
  },
  voa(f) {
    const V = this.vista, meta = V.meta; if (meta) V.vai(meta.x, meta.y, meta.k, 0); const b = this.geo.get(f.ch) || this.geo.get('p1'), k1 = V.k, x1 = V.x + b.x * k1, y1 = V.y + b.y * k1, W = forcaDe(.4), ms = 560, N = 28, A = [], B = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N * ms / 1000, e = i === N ? 1 : 1 - oscila(1, 0, W, 1, s)[0], k = f.k * (k1 / f.k) ** e, u = Math.abs(k1 - f.k) > f.k * 1e-3 ? (k - f.k) / (k1 - f.k) : e, x = f.x + (x1 - f.x) * u, y = f.y + (y1 - f.y) * u, em = (px, py, z) => `translate(${n2(x - px * z)}px,${n2(y - py * z)}px) scale(${z.toFixed(4)})`;
      A.push({ transform: em(f.px, f.py, k / f.kv), opacity: n2(f.luz * Math.max(0, 1 - s / .2)) }); B.push({ transform: em(x1, y1, k / k1), opacity: n2(Math.max(0, Math.min(1, (s - .05) / .24))) });
    }
    this.svg.classList.add('voa'); f.e.classList.add('voa'); const op = { duration: ms, fill: 'both' }, a = f.e.animate(A, op), z = this.svg.animate(B, op), eu = this.voando = { fim: () => { a.cancel(); z.cancel(); f.e.remove(); } }; z.finished.then(() => { if (this.voando === eu) this.pousa(); }, () => {});
  },
  pousa() { const v = this.voando; if (!v) return; this.voando = null; v.fim(); this.svg.classList.remove('voa'); },
  tique(t) {
    if (!this.andando) return false; this.t0 ??= relogio.inicio(this.base, t); const s = (t - this.t0) / 1000, fim = s >= this.dura, E = fim ? 0 : Math.exp(-A_FORCA * s), A = this.ancora, ax = A?.x, ay = A?.y;
    const m = (d, b) => { const x = (d + b * s) * E; return [x, fim ? 0 : b * E - A_FORCA * x]; };
    for (const a of this.vivos.values()) { if (a.quieto) continue; let r = m(a.dx, a.bx); a.x = a.tx + r[0]; a.vx = r[1]; r = m(a.dy, a.by); a.y = a.ty + r[0]; a.vy = r[1]; }
    for (const L of this.levas) { const z = m(L.d0, L.bo); L.o = L.para + z[0]; L.vo = z[1]; }
    if (fim) { this.andando = false; this.ancora = null; for (const a of this.vivos.values()) a.quieto = true; this.fimLevas(); }
    this.pinta(fim); const V = this.vista; if (A && !V.mov) {
      V.x -= (A.x - ax) * V.k; V.y -= (A.y - ay) * V.k; const l = this.leva; if (l) { const f = fim ? 1 : 1 - (1 + A_FORCA * s) * E; V.x += l.x * (f - l.f); V.y += l.y * (f - l.f); l.f = f; }
    }
    V.pinta(); return this.andando;
  },
  /* Quem foi tocado não sai do lugar. A não ser que o que abriu ficasse fora da tela: aí a vista anda junto, só o bastante, sem ele sumir. */
  falta(ch, velho) {
    const q = this.geo.get(ch), v = this.vivos.get(ch); if (!q || !v) return null; const pos = q.tipo === 'pessoa' && q.pos, l = [...this.geo.values()].filter(p => p.w && !velho.has(p.ch) && (pos ? p.pos >>> 1 === pos : p.de === ch)); if (!l.length) return null;
    const V = this.vista, { w, h } = V.tamanho(), a = areaLivre(w, h), sx = V.x + v.x * V.k, sy = V.y + v.y * V.k, X = x => sx + (x - q.x) * V.k, Y = y => sy + (y - q.y) * V.k, F = 14;
    const eixo = (de, ate, eu0, eu1, lo, hi) => { let d = ate > hi ? hi - ate : 0; if (de + d < lo) d = lo - de; return d > 0 ? Math.max(0, Math.min(d, hi - eu1)) : Math.min(0, Math.max(d, lo - eu0)); };
    const x = eixo(X(Math.min(...l.map(p => p.x - p.w / 2))) - F, X(Math.max(...l.map(p => p.x + p.w / 2))) + F, X(q.x - q.w / 2) - F, X(q.x + q.w / 2) + F, a.l, a.r), y = eixo(Y(Math.min(...l.map(p => p.y - p.h / 2 - (pos ? 26 : 0)))) - 4, Y(Math.max(...l.map(p => p.y + p.h / 2))) + F, Y(q.y - q.h / 2) - F, Y(q.y + q.h / 2) + F, a.t, a.b);
    return x || y ? { x, y, f: 0 } : null;
  },
  /* Põe x (peça ou linha) no grupo de quem chega (para: 1) ou sai (para: 0). Quem muda de ideia no meio continua da luz em que estava.
     O grupo fica na página depois do movimento, com os botões dentro. O nome dele não pode ser o de um botão: o estilo de "apertado" encolheria todos os cartões do grupo, e o clique cairia ao lado. */
  poeLeva(x, camada, para, vai) {
    const L = x.L; if (L ? L.para === para : para && x.e.isConnected) return; const k = `${L ? L.id : ''}|${para}`; let D = vai.get(k);
    if (!D) { D = { id: this.nLevas = (this.nLevas || 0) + 1, o: L ? L.o : 1 - para, vo: L ? L.vo : 0, para, g: {} }; vai.set(k, D); this.levas.add(D); }
    if (!D.g[camada]) { D.g[camada] = S('g', { class: para ? 'levaA' : 'levaA sai' }); this[camada].prepend(D.g[camada]); } // por trás de quem fica
    D.g[camada].append(x.e); x.L = D;
  },
  fimLevas() {
    for (const L of this.levas) for (const g of Object.values(L.g)) if (L.para) g.style.opacity = ''; else g.remove();
    for (const m of [this.vivos, this.riscos]) for (const [ch, x] of m) if (x.L) { if (!x.L.para) m.delete(ch); x.L = null; }
    this.levas.clear(); for (const g of $$('.levaA', this.mundo)) if (!g.firstChild) g.remove();
  },
  /* Põe na tela o que mudou de lugar */
  pinta(tudo) {
    for (const a of this.vivos.values()) {
      if (!a.e || a.quieto && !tudo) continue; const k = a.L && this.poucas ? .72 + .28 * Math.max(0, Math.min(1, a.L.o)) : 1, p = `translate(${n2(a.x)} ${n2(a.y)})${k < .999 ? ` scale(${k.toFixed(3)})` : ''}`; if (a.posto !== p) a.e.setAttribute('transform', a.posto = p);
    }
    for (const L of this.levas) { const o = Math.max(0, Math.min(1, (L.o - .3) / .7)).toFixed(3); if (L.dito !== o) { L.dito = o; for (const g of Object.values(L.g)) g.style.opacity = o; } }
    const P = ch => this.vivos.get(ch);
    for (const r of this.riscos.values()) { const l = r.usa.map(P); if (l.some(a => !a) || !tudo && l.every(a => a.quieto)) continue; r.poe(r.e, P); }
    for (const m of this.marcas || []) m.poe(m.e, P);
  },
  nasce() { // só na abertura da página: a árvore sobe, uma geração depois da outra
    const at = g => Math.max(0, g - 1) * 75; for (const a of this.vivos.values()) if (a.e) { a.e.classList.add('sobeA'); a.e.style.setProperty('--at', at(a.q.gr) + 'ms'); }
    for (const r of this.riscos.values()) { r.e.classList.add('sobeF'); r.e.style.setProperty('--at', at(this.vivos.get(r.usa[0])?.q.gr || 1) + 60 + 'ms'); }
    clearTimeout(this.tN); this.tN = setTimeout(() => $$('.sobeA,.sobeF', this.svg).forEach(x => x.classList.remove('sobeA', 'sobeF')), at(this.linhasG.length) + 700);
  },

  /* Cápsulas, linhas e anos: tudo que se desenha a partir do lugar das peças. usa: as peças de que depende */
  risca(anda, vai) {
    const novo = new Map(), X = b => entre(b.meio)[1], d = (e, v) => e.setAttribute('d', v), topo = a => a.y - a.q.h / 2;
    const poe = (ch, camada, cls, usa, f, cria, h) => novo.set(ch, { camada, cls, usa, poe: f, cria, h });
    const nivelDe = l => FORCA[l] === 4 ? 'firme' : l, forte = b => b.donos.map(q => this.C.get(q).nivel).sort((x, y) => FORCA[y] - FORCA[x])[0], pista = l => l.every(id => noDe(id).nivel === 'pista');
    const saiDe = (b, g) => { // de onde sai a linha dos filhos de outro casamento, ou de um só dos pais
      const m = g.par && b.M.find(q => q.id === g.par && (g.dono == null || q.dono === g.dono)), dono = 'p' + (g.dono || 1); return m ? m.i ? entre([m.ch]) : entre([m.ch, dono]) : entre([dono]);
    };
    /* O meio de uma peça, ou o vão entre duas */
    const entre = l => [l, l.length < 2 ? P => P(l[0]).x : P => { const a = P(l[0]), z = P(l[1]); return (Math.min(a.x + a.q.w / 2, z.x + z.q.w / 2) + Math.max(a.x - a.q.w / 2, z.x - z.q.w / 2)) / 2; }];
    const capsula = (ch, itens, h) => poe('c' + ch, 'capsulas', 'capsula', itens, (e, P) => { const l = itens.map(P), x0 = Math.min(...l.map(a => a.x - a.q.w / 2)) - A_PAD, x1 = Math.max(...l.map(a => a.x + a.q.w / 2)) + A_PAD; for (const [k, v] of [['x', x0], ['y', topo(l[0]) - A_PAD], ['width', x1 - x0]]) e.setAttribute(k, n2(v)); }, () => S('rect', { height: n2(h), rx: 17 }), h);
    const selo = (ch, usa, x, tx, fala) => { const w = Math.ceil(largura(tx, false, 'ui') * 12) + 20; poe('a' + ch + tx, 'anosC', 'anoC', usa, (e, P) => { const a = P(usa[0]); e.setAttribute('transform', `translate(${n2(x(P))} ${n2(a.y + a.q.h / 2 + A_PAD)})`); }, () => S('g', {}, S('title', {}, `${fala}: ${tx}`), S('rect', { x: -w / 2, y: -9.5, width: w, height: 19, rx: 9.5 }), S('text', { x: 0, y: 4.2, 'font-size': 12, 'text-anchor': 'middle' }, tx))); };
    for (const b of this.blocos) {
      if (b.capsula) capsula(b.n, b.M.map(m => m.ch), A_ALTO + 2 * A_PAD);
      if (b.donos.length === 2) { // o casal que está na árvore: o número é de quem casou mais de uma vez
        const q = b.donos.find(q => vezes(idDe(q)) > 1) || b.donos[0], u = unioesDe(idDe(q)).find(u => u.par === idDe(q ^ 1)), tx = [u ? rotUniao(idDe(q), u) : '', caminhosAte(b.donos)].filter(Boolean).join(', '); if (tx) selo(b.n, b.meio, X(b), tx, `${nome(b.donos[0])} e ${nome(b.donos[1])}`);
      }
      for (const m of b.M) if (m.u) { const tx = rotUniao(idDe(m.dono), m.u), [usa, x] = saiDe(b, { par: m.id, dono: m.dono }); if (tx) selo(m.ch, usa, x, tx, `${nome(m.dono)} e ${nomeDe(m.id)}`); }
    }
    for (const c of this.caps) { capsula(c.ch, c.itens, c.h); c.anos.forEach((a, i) => { const [usa, x] = entre(a.usa); selo(`${c.ch}/${i}`, usa, x, a.tx, a.fala); }); }
    const ramal = (ch, l, P) => { const a = P(ch); return { x: a.x, y: a.y, q: a.q, pad: l }; };
    for (const f of this.familias) {
      if (!f.tipo) continue; const b = f.bloco, l = 'l' + f.ch, y = 'y' + f.k, cor = f.n || f.g?.c || 1, y0 = P => P(b.M[0].ch).y + A_ALTO / 2 + (b.capsula ? A_PAD : 0), ym = P => P(y).y - (f.k % 2 ? 20 : 27) - P(l).x;
      if (f.tipo === 'tronco') {
        const n = 'p' + f.n, X0 = X(b), pt = f.pontes || [], usaP = pt.flatMap(q => ['x' + q.ch, 'l' + q.ch, 'y' + q.k]), x = pt.length ? P => P('x' + pt[pt.length - 1].ch).x : X0; poe('f' + f.n, 'fios', `fio t${ramo(f.n)} f-${nivelDe(forte(b))}`, [n, l, y, ...b.meio, ...usaP], (e, P) => { const a = P(n); let s = '', xx = X0(P), yy = y0(P); for (const q of pt) { const xc = P('x' + q.ch).x, v = P('y' + q.k).y - 27 - P('l' + q.ch).x; s += desceLinha(xx, yy, v, xc, v + A_CURVA); xx = xc; yy = v + A_CURVA; } d(e, s + desceLinha(xx, yy, ym(P), a.x, topo(a))); });
        if (f.casal) { const g = f.casal.entra; poe('h' + f.ch, 'finos', `fino t${ramo(f.n)}${pista(f.casal.g.itens) ? ' pista' : ''}`, [g, n, l, y, ...b.meio, ...usaP], (e, P) => { const a = P(n), z = P(g); d(e, galho(x(P), ym(P), a.x, z.x, topo(z))); }); }
      } else if (f.tipo === 'solto') { const n = 'p' + f.g.c; poe('h' + f.ch, 'finos', `fino t${ramo(cor)}${f.g.outro ? ' pista' : ''}`, [f.entra, n, l, y], (e, P) => { const a = P(n), z = P(f.entra), v = ym(P), s = Math.sign(z.x - a.x), r = A_CURVA; d(e, `M${n2(a.x)} ${n2(topo(a))}V${n2(v + r)}Q${n2(a.x)} ${n2(v)} ${n2(a.x + s * r)} ${n2(v)}H${n2(z.x - s * r)}Q${n2(z.x)} ${n2(v)} ${n2(z.x)} ${n2(v + r)}V${n2(topo(z))}`); }); }
      else if (f.tipo === 'filhos2') { // dos filhos de um parente: a linha sai de baixo do casal dele e chega a cada coluna. Com canal, passa antes entre os casais da faixa
        const [usa, x] = entre(f.usa), cols = f.set.cols.map(colunaDe), can = f.canal && [`x${f.ch}`, 'l' + f.canal, 'y' + f.kc];
        poe('h' + f.ch, 'finos', `fino t${f.ramo}${pista(f.ids) ? ' pista' : ''}`, [...usa, l, y, ...(can || []), ...cols.flatMap(c => c.itens.map(q => q.ch))], (e, P) => {
          const a = P(usa[0]), v = ym(P); let x0 = x(P), yy = a.y + a.q.h / 2 + f.pad, s = ''; if (can) { const xc = P(can[0]).x; s = desceLinha(x0, yy, P(can[2]).y - 27 - P(can[1]).x, xc, v - A_CURVA); x0 = xc; yy = v - A_CURVA; }
          for (const c of cols) { const it = c.itens.map(q => ramal(q.ch, q.pad, P)); if (c.so) s += desceLinha(x0, yy, v, it[0].x, topo(it[0])); else { const xt = trilhoX(it); s += desceLinha(x0, yy, v, xt, Math.max(v + 8, degrau(it[0]) - 7)) + entraEm(xt, it); } } d(e, s);
        });
      } else { const [usa, x] = saiDe(b, f.g); poe('h' + f.ch, 'finos', `fino t${ramo(cor)}${pista(f.g.itens) ? ' pista' : ''}`, [f.entra, l, y, b.M[0].ch, ...usa], (e, P) => { const z = P(f.entra); d(e, desceLinha(x(P), y0(P), ym(P), z.x, topo(z))); }); }
    }
    for (const t of this.trilhos) poe(t.ch, 'finos', `fino t${t.ramo}`, [t.de, ...t.itens.map(q => q.ch)], (e, P) => d(e, trilhoDe(P(t.de), t.itens.map(q => ramal(q.ch, q.pad, P)))));
    for (const [ch, r] of novo) { const o = this.riscos.get(ch); r.L = o?.L; r.e = o?.e || (r.cria ? r.cria() : S('path')); if (anda) this.poeLeva(r, r.camada, 1, vai); else if (!o) this[r.camada].append(r.e); r.e.setAttribute('class', r.cls); if (r.h) r.e.setAttribute('height', n2(r.h)); }
    for (const [ch, r] of this.riscos) if (!novo.has(ch)) { if (anda) { this.poeLeva(r, r.camada, 0, vai); novo.set(ch, r); } else r.e.remove(); }
    this.riscos = novo;
  },

  /* As faixas das gerações. O nome fica preso à beira da tela, no vão entre uma geração e a outra, onde não há cartão nenhum. */
  faixasPoe() {
    this.faixas.replaceChildren(); this.nomesG.replaceChildren(); const porG = new Map(); for (const q of this.geo.values()) if (q.w) { if (!porG.has(q.gr)) porG.set(q.gr, []); porG.get(q.gr).push(q); }
    for (const l of this.linhasG) {
      l.cs = porG.get(l.g) || []; l.e = S('rect', { class: 'faixaG' + (l.g % 2 ? '' : ' listra'), x: 0 }); this.faixas.append(l.e); const as = l.g > 0 ? this.epoca(l.g) : '', nm = l.g === 1 ? (semRaiz() ? '' : primeiro(1)) : maiuscula(l.g > 0 ? GRUPO[l.g - 1] || 'antepassados' : ['filhos', 'netos', 'bisnetos', 'trinetos'][-l.g] || 'descendentes'); if (!nm) continue;
      const w = largura(nm, true) * 13 + 2; l.w0 = w + 18; l.w = w + (as ? largura(as, false, 'ui') * 12 + 10 : 0) + 18;
      l.t = S('g', { class: 'nomeG' }, S('rect', { x: 0, y: 0, width: n2(l.w), height: 21, rx: 10.5 }), S('text', { class: 'nm', x: 10, y: 15, 'font-size': 13 }, nm), as ? S('text', { class: 'an', x: n2(w + 16), y: 15, 'font-size': 12 }, as) : null); this.nomesG.append(l.t); l.alto = 21; l.jeito = 2;
    }
  },
  /* De que ano a que ano nasceram os antepassados de uma geração. Gente viva e pista ficam de fora. */
  epoca(g) {
    const l = []; for (const c of this.C.values()) if (c.tipo === 'pessoa' && ger(c.pos) === g && !oculto(c.pos) && c.nivel !== 'pista') { const p = PES.get(c.pos), a = p.nasc?.ano || +(/^(?:nasceu em |cerca de |por volta de )*(\d{4})/i.exec(p.anos || '') || [])[1]; if (a) l.push(a); }
    const a = Math.min(...l), b = Math.max(...l); return !l.length ? '' : a === b ? String(a) : `${a} a ${b}`;
  },
  poeVista(x, y, k) {
    this.mundo.setAttribute('transform', `translate(${n2(x)} ${n2(y)}) scale(${k.toFixed(4)})`); const { w, h } = this.vista.tamanho(), a = areaLivre(w, h);
    const longe = k < A_LONGE ? k < A_LONGE * .62 ? 2 : 1 : 0; if (this.longe !== longe) { this.longe = longe; this.svg.classList.toggle('longe', longe > 0); this.svg.classList.toggle('bemLonge', longe > 1); }
    for (const l of this.linhasG || []) {
      const b = this.vivos.get(l.ch); if (!b) continue; const t = y + b.x * k, p = y + b.y * k; l.e.setAttribute('y', n1(t)); l.e.setAttribute('height', n1(Math.max(0, p - t))); l.e.setAttribute('width', w); if (l.t) this.nomePoe(l, t, p, x, y, k, a);
    }
  },
  /* O nome de uma geração nunca cobre um cartão: mora no vão do alto da faixa e, se a faixa sobe para trás dos comandos, espera embaixo deles.
     Se ali passa alguém, primeiro perde os anos e depois some. jeito: 2 inteiro, 1 só o nome, 0 escondido. */
  nomePoe(l, t, p, x, y, k, a) {
    const longe = this.longe > 0, z0 = t - (longe ? l.folga * k : 0), livre = (l.vao + (longe ? l.folga : 0) - (longe ? 4 : l.setas ? 25 : 6)) * k, alto = Math.round(Math.max(10, Math.min(21, livre))), X = celular() ? 8 : 14, yy = Math.max(z0 + Math.max(0, Math.min(3, (livre - alto) / 2)), Math.min(a.t + 3, p - alto - 3));
    let jeito = yy + alto > a.b - 4 || yy < a.t - 6 || Math.min(p, a.b) - Math.max(z0, a.t) < Math.min(40, (p - z0) * .96) ? 0 : 2;
    const bate = w => l.cs.some(q => { const sx = x + q.x * k, sy = y + q.y * k, sobra = q.tipo !== 'pessoa' || !q.seta ? 0 : longe ? q.seta > 1 ? 40 : 0 : 27; return sx - q.w / 2 * k < X + w + 3 && sx + q.w / 2 * k > X - 3 && sy - (q.h / 2 + sobra) * k < yy + alto && sy + q.h / 2 * k > yy; });
    if (jeito && (alto > livre + 1.5 || yy > z0 + 4)) { if (bate(l.w)) jeito = l.w0 < l.w && !bate(l.w0) ? 1 : 0; }
    if (l.alto !== alto || l.jeito !== jeito) {
      const r = l.t.firstChild; if (jeito) { r.setAttribute('width', n2(jeito > 1 ? l.w : l.w0)); l.t.classList.toggle('so', jeito < 2); } l.t.style.opacity = jeito ? '' : 0; l.t.style.visibility = jeito ? '' : 'hidden';
      if (l.alto !== alto) { r.setAttribute('height', alto); r.setAttribute('rx', alto / 2); const f = alto < 14 ? 12 : 13; for (const e of l.t.querySelectorAll('text')) { e.setAttribute('y', n1(alto / 2 + f * .345)); if (e.matches('.nm')) e.setAttribute('font-size', f); } } l.alto = alto; l.jeito = jeito;
    }
    if (jeito) l.t.setAttribute('transform', `translate(${X} ${n1(yy)})`);
  },

  /* ---------- Vista ---------- */
  margens() { // a legenda aberta fica no canto de baixo, à direita: a árvore cabe ao lado dela
    const lg = $('#legenda'), V = this.vista, { w, h } = V.tamanho(), a = areaLivre(w, h), c = celular(); V.margem = { l: c ? 10 : w > 1100 ? 118 : 24, r: w - a.r + (c ? 10 : lg.open && painel.hidden ? lg.offsetWidth + 30 : 24), t: a.t + (c ? 6 : 46), b: h - a.b + (c ? 10 : 4) }; V.kCabe = 1.1;
  },
  cabe(ms) {
    if (ms === 0 && performance.now() - this.mudou < 80) return; // logo depois de abrir um ramo, ninguém pula: quem vem em seguida é o traz()
    this.margens(); const V = this.vista, m = V.margem, falta = [...estado.fechados].some(q => this.geo.has('p' + q)), sobe = (V.tamanho().h - m.t - m.b) / (V.caixa.y1 - V.caixa.y0 + A_ALTO + A_SOBE + 26);
    if (falta && sobe >= 1) V.kCabe = Math.min(V.kCabe, sobe); const c = V.alvo(V.caixa, m, V.kCabe);
    V.tocado = false; V.vai(c.x, c.y, c.k, ms); porcento.anda();
  },
  inicio(ms) { // inteira, se toda letra der para ler. Se não, começa perto: a pessoa 1 embaixo, os pais e os avós para cima
    const V = this.vista, { w, h } = V.tamanho(), a = areaLivre(w, h); this.margens(); if (V.alvo(V.caixa, V.margem, 1).k >= A_LE) { this.cabe(ms); return; }
    const o = this.enquadra(a, w); V.tocado = true; V.vai(o.x, o.y, o.k, ms);
  },
  /* De perto, o lugar em que mais gente aparece inteira e ninguém fica cortado pelos comandos. A pessoa 1 e os pais valem mais que todos, e os pais, mais que os filhos. */
  enquadra(a, w) {
    const p1 = this.geo.get('p1'), pais = this.geo.get('p2') || this.geo.get('p3'), c = this.vista.caixa, alto = a.b - a.t, k = Math.max(.72, Math.min(1, (w - 24) / (2 * A_LARG + A_JUNTO + 2 * A_PAD), pais ? (alto - 20) / (p1.y - pais.y + A_ALTO) : 1));
    const x = (c.x1 - c.x0) * k <= a.r - a.l - 16 ? (a.l + a.r) / 2 - (c.x0 + c.x1) / 2 * k : (a.l + a.r) / 2 - p1.x * k, tapa = celular() ? [w - 206, a.b - 58] : [w, a.b]; // no celular, Abrir tudo e o zoom ficam em cima do desenho
    const l = [...this.geo.values()].filter(q => q.w && (q.pos || q.id) && q.tipo !== 'falta').map(q => ({ e: x + (q.x - q.w / 2) * k, d: x + (q.x + q.w / 2) * k, t: (q.y - q.h / 2) * k - 4, b: (q.y + q.h / 2) * k + 4, v: q.pos === 1 ? 400 : q.pos && q.pos < 4 ? 60 : q.gr === 3 ? 12 : q.gr < 1 ? 8 : 4 })).filter(q => q.d > 20 && q.e < w - 20);
    let bom = null; for (let y = a.t + 10 - (p1.y - A_ALTO / 2) * k; y <= a.b - 8 - (p1.y + A_ALTO / 2) * k || !bom; y += 3) {
      let v = 0, t = 1e9, b = -1e9; for (const q of l) { const y0 = y + q.t, y1 = y + q.b; if (y1 <= a.t - 12 || y0 >= a.b + 14) continue; if (y0 >= a.t && y1 <= a.b && !(q.d > tapa[0] && y1 > tapa[1])) { v += q.v; t = Math.min(t, y0); b = Math.max(b, y1); } else v -= q.v * 1.5; }
      v -= Math.abs((t - a.t) - (a.b - b)) * .01; if (!bom || v > bom.v) bom = { v, y };
    }
    return { x, y: bom.y, k };
  },
  /* Onde pôr a vista para a pessoa 1 e os filhos dela ficarem no pé da tela. No celular, acima do mapinha. Árvore mais baixa que a tela fica no meio. */
  peDaTela(a, k) {
    const p = Math.max(this.geo.get('p1').y + A_ALTO / 2 + A_PAD, ...[...this.geo.values()].filter(q => q.w && q.gr < 1).map(q => q.y + q.h / 2)), pe = a.b - (celular() ? this.mapaMede().h + 24 : 18);
    return pe - p * k - Math.max(0, pe - a.t - (p - this.vista.caixa.y0) * k) / 2;
  },

  alterna(pos) {
    if (!this.temPais(pos)) return; const abre = estado.fechados.has(pos); if (abre) this.abreRamo(pos); else estado.fechados.add(pos);
    this.vista.tocado = true; this.desenha('muda', pos); avisa(`Ramo de ${nome(pos)} ${abre ? 'aberto' : 'fechado'}`);
  },
  abreRamo(pos) { // ramo pequeno abre inteiro; no grande, duas gerações por toque
    estado.fechados.delete(pos); const dentro = q => { const d = ger(q) - ger(pos); return d > 0 && q >>> d === pos ? d : 0; }, n = this.acimaDe(pos);
    for (const q of [...estado.fechados]) if (dentro(q) && (n <= 8 || dentro(q) < 2)) estado.fechados.delete(q);
    if (n > 8) for (const c of this.C.values()) if (c.tipo === 'pessoa' && dentro(c.pos) === 2 && this.temPais(c.pos)) estado.fechados.add(c.pos);
  },
  alternaGrupo(k) {
    abreLados(k); const f = k.startsWith('f|'), ch = f ? k.slice(2) : 'g' + k; this.vista.tocado = true; this.desenha('muda', ch); const e = $(`[data-pilula="${CSS.escape(k)}"]`, this.svg); if (e) avisa(e.getAttribute('aria-label').replace(/^Fechar/, 'Aberto').replace(/^Abrir/, 'Fechado'));
  },
  /* Sobra algum ramo, grupo ou família por abrir? É o que decide qual dos dois botões aparece quando só cabe um. */
  temFechado() { return [...this.geo.values()].some(q => q.tipo === 'grupo' ? !q.aberto : q.tipo === 'pessoa' ? this.temPais(q.pos) && !this.aberto(q.pos) : q.fam && !q.fam.aberta); },
  /* Abre a árvore inteira de uma vez, com todos os ramos e todos os parentes, e se afasta para mostrar tudo */
  tudo(abrir) {
    estado.fechados.clear(); estado.irmX.clear(); estado.abre = abrir;
    if (!abrir) for (const c of this.C.values()) if (c.pos > 1 && c.tipo === 'pessoa' && this.temPais(c.pos)) estado.fechados.add(c.pos);
    this.desenha('muda'); this.margens(); const V = this.vista, { w, h } = V.tamanho(), a = areaLivre(w, h), cabe = V.alvo(V.caixa, V.margem, V.kCabe).k; if (cabe >= (abrir ? A_TODA : A_PERTO)) { this.cabe(); return; }
    const k = abrir ? Math.max(A_TODA, Math.min(A_PERTO, (h - V.margem.t - V.margem.b) / (V.caixa.y1 - V.caixa.y0))) : A_PERTO; // larga demais para a tela: aparecem todas as gerações, com a pessoa 1 no meio, e o resto fica para os lados
    V.tocado = true; V.vai((a.l + a.r) / 2 - this.geo.get('p1').x * k, this.peDaTela(a, k), k);
  },
  /* Abre só o caminho até a pessoa. O que está dos lados continua fechado. */
  mostra(pos) {
    let m = false; const c = [1, ...caminho(pos).slice(1).reverse()]; if (!this.C.size) this.C = casas(MAXG, estado.pistas);
    for (const q of c) if (estado.fechados.delete(q)) { m = true; for (const z of [2 * q, 2 * q + 1]) if (this.C.get(z)?.tipo === 'pessoa' && this.temPais(z)) estado.fechados.add(z); }
    return m;
  },
  mostraLado(id) { // devolve o cartão da pessoa, abrindo o que for preciso
    const r = procuraLado(id); if (!r) return null; let m = this.mostra(r.c); if (!r.dono && this.temPais(r.c) && r.g.tipo !== 'filhos' && estado.fechados.has(r.c)) { this.mostra(2 * r.c); m = true; }
    if (r.g && !grupoAberto(r.g)) { abreLados(r.g.chave); m = true; } for (const ch of r.fam) if (!famAberta(ch)) { abreLados('f|' + ch); m = true; }
    if (m) this.desenha('muda'); return this.geo.has(r.ch) ? r.ch : null;
  },
  /* De quem é a ficha aberta: o antepassado ou o parente de lado */
  ladoAberto() { return estado.irm || estado.gente || null; },
  traz(alvo, perto) {
    const id = typeof alvo === 'string' ? alvo : alvo === estado.sel && this.ladoAberto() || alvo; let ch = typeof id === 'number' ? 'p' + id : this.mostraLado(id); if (!ch) ch = 'p' + estado.sel; if (!this.geo.has(ch)) { if (typeof id === 'number' && this.mostra(id)) this.desenha('muda'); if (!this.geo.has(ch)) return; }
    this.marcaCaminho(estado.sel); const q = { ...this.geo.get(ch) }, V = this.vista, { w, h } = V.tamanho(), a = areaLivre(w, h), k = perto ? Math.max(V.k, celular() ? .85 : .9) : Math.max(V.k, A_LONGE);
    const casal = (this.blocos.find(b => b.capsula && b.M.some(m => m.ch === ch))?.M || []).map(m => this.geo.get(m.ch)), x0 = Math.min(...casal.map(m => m.x - m.w / 2)), x1 = Math.max(...casal.map(m => m.x + m.w / 2)); // cabendo, o casal inteiro aparece
    if (casal.length && (x1 - x0) * k + 44 < a.r - a.l) { q.x = (x0 + x1) / 2; q.w = x1 - x0; }
    const fx = Math.min(q.w / 2 * k + 22, (a.r - a.l) / 2), fy = Math.min(q.h / 2 * k + 34, (a.b - a.t) / 2);
    const m = V.meta || V, px = m.x + q.x * m.k, py = m.y + q.y * m.k, preso = (v, l, r) => Math.max(l, Math.min(r, v)); let nx = preso(px, a.l + fx, a.r - fx), ny = preso(py, a.t + fy, a.b - fy);
    if (k !== m.k) { nx = preso(px, a.l + Math.min(fx * 1.5, (a.r - a.l) / 2), a.r - Math.min(fx * 1.5, (a.r - a.l) / 2)); } else if (nx === px && ny === py) return;
    this.ancora = null; V.vai(nx - q.x * k, ny - q.y * k, k); porcento.anda();
  },
  onde(pos) { const q = this.geo.get('p' + pos); return q && { x: q.x, y: q.y, w: q.w, minK: .9 }; },
  /* Onde cada um está na tela, para o voo entre as vistas */
  pontos() {
    const m = new Map(), R = this.svg.getBoundingClientRect(), V = this.vista; if (!R.width) return m;
    for (const a of this.vivos.values()) {
      const q = a.q; if (a.sai || !(q.pos && q.tipo === 'pessoa' || q.id)) continue; const id = q.pos ? 'p' + q.pos : noDe(q.id).id, w = q.w * V.k, h = q.h * V.k, x = R.left + V.x + a.x * V.k - w / 2, y = R.top + V.y + a.y * V.k - h / 2;
      if (x < R.right && x + w > R.left && y < R.bottom && y + h > R.top && !m.has(id)) m.set(id, { x, y, w, h, r: (q.pos ? 12 : 10) * V.k, cor: 't' + (q.pos ? ramo(q.pos) : noDe(q.id).ramo) });
    }
    return m;
  },
  refaz() { for (const a of this.vivos.values()) a.s = ''; memoCard.clear(); for (const [ch, r] of this.riscos) if (r.cria && r.camada === 'anosC') { r.e.remove(); this.riscos.delete(ch); } },

  /* ---------- O caminho até a pessoa 1 ---------- */
  acende(pos) { this.marcaCaminho(pos); this.poeFocavel(); },
  marcaCaminho(pos) {
    const lado = pos === estado.sel && this.ladoAberto(), alvo = lado ? procuraLado(lado)?.ch : pos && 'p' + pos, k = [pos, alvo].join(); if (this.marcado === k && this.marcaGeo === this.geo) return; this.marcado = k; this.marcaGeo = this.geo;
    this.marca.replaceChildren(); this.marcas = []; if (!pos || !this.geo.has('p' + pos)) return; const c = [...caminho(pos), 1].filter(q => this.geo.has('p' + q)), P = ch => this.vivos.get(ch);
    c.forEach((q, i) => { const f = q > 1 && this.riscos.get('f' + (q >>> 1)); if (f) this.marcas.push({ e: S('path', { class: 'mf', style: `--i:${i}` }), poe: e => e.setAttribute('d', f.e.getAttribute('d') || '') }); }); // a linha pode ainda não ter sido desenhada
    const anel = (ch, cls, i) => { const q = this.geo.get(ch); if (q) this.marcas.push({ e: S('rect', { class: cls, width: q.w + 6, height: q.h + 6, rx: q.pos ? 14.5 : 12.5, style: `--i:${i}` }), poe: (e, P) => { const a = P(ch); if (a) { e.setAttribute('x', n2(a.x - q.w / 2 - 3)); e.setAttribute('y', n2(a.y - q.h / 2 - 3)); } } }); };
    c.forEach((q, i) => { if ('p' + q !== alvo) anel('p' + q, 'mc', i); }); if (alvo) anel(alvo, 'mc alvo', 0);
    for (const m of this.marcas) { m.poe(m.e, P); this.marca.append(m.e); }
  },

  /* ---------- Mouse, toque e teclado ---------- */
  poeFocavel(foco) { // uma peça só entra na ordem do Tab; dali, as setas levam às outras
    const em = foco && $(`[data-ch="${CSS.escape(foco)}"]`, this.svg); if (em && em !== document.activeElement) em.focus({ preventScroll: true });
    const alvo = em || $(`.cel[data-pos="${estado.sel || 1}"]`, this.svg) || $('.cel[data-pos="1"]', this.svg); $$('[tabindex="0"]', this.svg).forEach(x => x !== alvo && x.setAttribute('tabindex', -1)); alvo?.setAttribute('tabindex', 0);
  },
  foca(ch) {
    const e = ch && $(`[data-ch="${CSS.escape(ch)}"]`, this.svg); if (!e) return; $$('[tabindex="0"]', this.svg).forEach(x => x.setAttribute('tabindex', -1)); e.setAttribute('tabindex', 0); e.focus({ preventScroll: true });
    const r = e.getBoundingClientRect(), V = this.vista, { w, h } = V.tamanho(), a = areaLivre(w, h), dx = Math.max(a.l + 24 - r.left, Math.min(0, a.r - 24 - r.right)), dy = Math.max(a.t + 24 - r.top, Math.min(0, a.b - 24 - r.bottom)); if (dx || dy) V.vai((V.meta?.x ?? V.x) + dx, (V.meta?.y ?? V.y) + dy, V.k);
  },
  /* A peça mais perto numa direção, do jeito que se vê */
  vizinha(e, dx, dy) {
    const r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let m = null, md = 1e9;
    for (const o of $$('[data-ch][tabindex]', this.svg)) { if (o === e || o.closest('.sai')) continue; const q = o.getBoundingClientRect(), x = q.left + q.width / 2 - cx, y = q.top + q.height / 2 - cy, vai = x * dx + y * dy, lado = Math.abs(x * dy + y * dx); if (vai < 4 || lado > vai * 2.5) continue; const d = vai + lado * 2.2; if (d < md) { md = d; m = o; } }
    return m?.dataset.ch;
  },
  liga() {
    const s = this.svg, em = e => e.target.closest?.('[data-seta],[data-pilula],[data-irm],[data-pos]'); let dito = null;
    const larga = () => { if (!dito) return; dito = null; escondeDica(); if (this.sobre) { this.sobre = 0; this.marcaCaminho(estado.sel); } }; this.apaga = larga;
    s.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || this.vista.arrastou || e.buttons) return; const c = em(e); if (!c || c.dataset.seta || c.dataset.pilula) { larga(); return; }
      if (dito !== c) { dito = c; const pos = +c.dataset.pos || 0, info = pos && this.C.get(pos); if (c.dataset.irm) { this.sobre = 0; this.marcaCaminho(estado.sel); } else if (info) { this.sobre = pos; this.marcaCaminho(info.tipo === 'falta' ? pos >>> 1 : pos); } dicaEm(c, c.dataset.irm ? htmlDicaLado(c.dataset.irm) : htmlDica({ ...info, dois: c.dataset.dois }), e); }
    });
    for (const t of ['pointerdown', 'wheel']) s.addEventListener(t, () => this.pousa(), { passive: true, capture: true }); // quem põe o dedo no meio da troca pega o desenho já no lugar
    s.addEventListener('pointerleave', larga); s.addEventListener('wheel', larga, { passive: true });
    const abre = c => {
      larga(); const d = c.dataset; if (d.seta) this.alterna(+d.seta); else if (d.pilula) this.alternaGrupo(d.pilula);
      else if (d.irm) abreGente(d.irm);
      else if (this.C.get(+d.pos).tipo === 'falta') abreFalta(+d.pos, !!d.dois); else abrePessoa(+d.pos);
    };
    s.addEventListener('click', e => { const c = em(e); if (c) { e.stopPropagation(); abre(c); } });
    s.addEventListener('keydown', e => {
      const c = em(e); if (!c || e.metaKey || e.ctrlKey || e.altKey) return; const pos = +c.dataset.pos || +c.dataset.seta || 0, tem = q => this.geo.has('p' + q) && this.C.get(q)?.tipo === 'pessoa'; let q;
      if (e.key === 'Enter') abre(c); else if (e.key === ' ') { if (pos) this.alterna(pos); else if (c.dataset.pilula) abre(c); else { const f = c.parentNode.querySelector('.fam'); if (f) this.alternaGrupo(f.dataset.pilula); } }
      else if (e.key === 'ArrowUp') q = c.dataset.pos && (tem(2 * pos) || tem(2 * pos + 1)) ? 'p' + (tem(2 * pos) ? 2 * pos : 2 * pos + 1) : c.dataset.pos && this.temPais(pos) ? 's' + pos : this.vizinha(c, 0, -1);
      else if (e.key === 'ArrowDown') q = c.dataset.seta ? 'p' + pos : pos > 1 ? 'p' + (pos >>> 1) : this.vizinha(c, 0, 1);
      else if (e.key === 'ArrowLeft') q = this.vizinha(c, -1, 0); else if (e.key === 'ArrowRight') q = this.vizinha(c, 1, 0); else return;
      e.preventDefault(); if (q) this.foca(q);
    });
    s.addEventListener('focusin', e => { const c = em(e); if (c?.dataset.pos && c.matches(':focus-visible')) this.marcaCaminho(+c.dataset.pos); });
    s.addEventListener('focusout', () => { if (!this.sobre) this.marcaCaminho(estado.sel); });
  },

  /* ---------- Legenda ---------- */
  legenda() {
    const casa = (x, w, n) => `<rect x="${x}" y="3" width="${w}" height="14" rx="3.5" class="casa n-${n}"/>`, fig = h => `<svg class="casaL t4" viewBox="0 0 30 20" aria-hidden="true">${h}</svg>`;
    return `<ul>${['provado', 'certo', 'provavel', 'familia', 'pista', 'falta'].map(n => `<li>${casaPequena(n, 4)}${NIVEIS[n].rot}</li>`).join('')}${legendaEspera()}</ul><ul class="tint">
      <li>${fig(`<rect class="capsula" x=".5" y=".5" width="29" height="19" rx="6"/>${casa(3, 11, 'provado')}${casa(16, 11, 'provado')}`)}Casal, com o ano do casamento</li>
      <li>${fig('<g class="deLado"><rect class="folhaL" x="2.5" y="3.5" width="25" height="13" rx="4"/></g>')}Parente de lado</li></ul><ul class="tint cores">${RAMOS_SIM.map(r => `<li class="t${r}"><i></i>${esc(RAMOS[r].nome)}</li>`).join('')}</ul>`;
  },

  /* ---------- Mapinha ---------- */
  mapaMede() { const c = this.vista.caixa, w = celular() ? 116 : 196, r = (c.y1 - c.y0) / (c.x1 - c.x0), h = Math.min(celular() ? 86 : 132, Math.max(48, w * r)); return { w, h, k: Math.min((w - 16) / (c.x1 - c.x0), (h - 16) / (c.y1 - c.y0)), c }; },
  mapaDesenha() {
    const s = $('#svgMapinha'), m = this.mapa = this.mapaMede(), X = x => n1(x * m.k + m.ox), Y = y => n1(y * m.k + m.oy); m.ox = (m.w - (m.c.x1 - m.c.x0) * m.k) / 2 - m.c.x0 * m.k; m.oy = (m.h - (m.c.y1 - m.c.y0) * m.k) / 2 - m.c.y0 * m.k;
    s.setAttribute('width', m.w); s.setAttribute('height', m.h); s.replaceChildren();
    for (const q of this.geo.values()) {
      const p = q.tipo === 'pessoa'; if (!p && !q.id && !(q.tipo === 'grupo' && !q.aberto)) continue; const w = Math.max(p ? 3 : 2, (q.w - 10) * m.k), h = Math.max(p ? 2.6 : 1.6, q.h * m.k * (p ? .9 : .7)), t = p ? ramo(q.pos) : noDe(q.id || q.g.itens[0]).ramo;
      s.append(S('rect', { class: p ? `mp t${t} n-${this.C.get(q.pos).nivel}` : `mp mi t${t}`, x: n1(X(q.x) - w / 2), y: n1(Y(q.y) - h / 2), width: n1(w), height: n1(h), rx: n1(Math.min(1.6, h / 2)) }));
    }
    s.append(this.jan = S('rect', { class: 'janela', rx: 4 })); this.mapaVista();
  },
  mapaVista() {
    const m = this.mapa; if (!m || !this.jan) return; const V = this.vista, { w, h } = V.tamanho(); if (!w) return;
    if (V.dedos.size || V.gesto || V.mov?.tipo === 'solto') { const e = $('#mapinha'); e.classList.add('anda'); clearTimeout(this.tM); this.tM = setTimeout(() => e.classList.remove('anda'), 2200); } // no celular ele só aparece enquanto se anda, para não morar em cima de ninguém
    const a = areaLivre(w, h), x = (a.l - V.x) / V.k * m.k + m.ox, y = (a.t - V.y) / V.k * m.k + m.oy, ww = (a.r - a.l) / V.k * m.k, hh = (a.b - a.t) / V.k * m.k, x0 = Math.max(1, x), y0 = Math.max(1, y), c = m.c;
    $('#mapinha').classList.toggle('sobra', V.x + c.x0 * V.k > a.l - 6 && V.x + c.x1 * V.k < a.r + 6 && V.y + c.y0 * V.k > a.t - 14 && V.y + c.y1 * V.k < a.b + 14); // com tudo à vista, o mapinha só taparia os cartões
    for (const [k, v] of [['x', x0], ['y', y0], ['width', Math.max(4, Math.min(m.w - 1, x + ww) - x0)], ['height', Math.max(4, Math.min(m.h - 1, y + hh) - y0)]]) this.jan.setAttribute(k, n1(v));
  },
  ligaMapa() {
    const s = $('#svgMapinha'); let on = false;
    const pula = (e, ms) => { const r = s.getBoundingClientRect(), m = this.mapa, V = this.vista, { w, h } = V.tamanho(), a = areaLivre(w, h), px = (e.clientX - r.left - m.ox) / m.k, py = (e.clientY - r.top - m.oy) / m.k; V.tocado = true; V.vai((a.l + a.r) / 2 - px * V.k, (a.t + a.b) / 2 - py * V.k, V.k, ms); };
    s.addEventListener('pointerdown', e => { on = true; s.setPointerCapture(e.pointerId); pula(e, 260); }); s.addEventListener('pointermove', e => on && pula(e, 0)); for (const q of ['pointerup', 'pointercancel']) s.addEventListener(q, () => { on = false; });
  }
};
