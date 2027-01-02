/* Árvore em leque, aberta em volta de uma pessoa. Cada geração é um anel, cada pessoa uma fatia, cada avô ou avó uma cor.
   O desenho é feito na medida da tela: com zoom 1, uma unidade é um ponto da tela.

   O leque são camadas, uma em cima da outra, que a placa de vídeo move sem pintar de novo:
     #svgLeque     as fatias e as bandeiras. É nela que se clica e por onde o teclado anda.
     #lequeLetras  os nomes, os selos da firmeza e os rótulos
     #lequeVeu     clareia o resto quando alguém é apontado
     #lequeLuz     o caminho aceso, da pessoa apontada até o centro
   Arrastar só muda a posição das camadas. No zoom elas esticam, e quando ele para tudo é escrito de novo, no tamanho certo (assenta).

   O selo da firmeza fica na emenda entre a fatia e a de baixo, porque é da ligação entre pai e filho que ele fala. */
const RAD = Math.PI / 180;
const LH = 1.13, FA = .82;                              // altura de linha e tamanho dos anos (a árvore em caixas também usa)
const partes = s => !s ? [] : s.length > 19 && s.includes(', ') ? [s.slice(0, s.indexOf(', ') + 1), s.slice(s.indexOf(', ') + 2)] : s.length > 19 && s.includes(' a ') ? [s.slice(0, s.indexOf(' a ')), s.slice(s.indexOf(' a ') + 1)] : [s];

const LEQ = {
  vao: 2,                                               // o fio entre as fatias
  folha: 7, eixo: 9, eixoDeitado: 26,                   // entre um avô e outro, e entre o lado do pai e o da mãe
  falta: 90,                                            // até onde vai o tom de quem falta descobrir
  beira: 44,                                            // sobra em volta do desenho, para os rótulos
  letras: [32, 28, 25, 22, 20, 18, 16.5, 15, 14, 13, 12, 11.5, 11], // os únicos tamanhos de nome
  miudas: [10, 9, 8, 7]                                 // o que sobra para a fatia estreita. Menor que isso não se escreve: aparece ao chegar perto
};
/* Segundo nome que faz parte do nome de batismo: "Maria Rosa", "João Baptista". O resto é sobrenome. */
const LEQ_COMUM = /^(Maria|José|João|Anna|Ana|Ant[oôó]ni[oa]|Joann?a|Manoel|Manuel|Francisc[oa]|Luiz|Pedro)$/;
const LEQ_SEGUNDO = /^(Maria|José|João|Ant[oôó]ni[oa]|Ann?a|Augusto|Batista|Baptista|Carlos|Eduardo|Emília|Fernand[oa]|Francisc[oa]|Henrique|Helena|I[sz]abel|Joaquim|Joaquina|Luiza?|Manoel|Manuel|Paul[oa]|Pedro|Rita|Rosa|Teresa|Tere[sz]inha|Vicente|da Conceição|da Natividade|das Dores|do Carmo|de Jesus|de Lourdes|do Amparo|do Rosário|Aparecida)$/;

/* "do Amor Divino" e "do Coração de Jesus" são um nome só */
const leqPedacos = s => pedacos(s).reduce((r, x) => { const j = r.length ? r[r.length - 1] + ' ' + x : ''; if (/^do (Amor Divino|Coração de Jesus|Espírito Santo|Sacramento)$/.test(j)) r[r.length - 1] = j; else r.push(x); return r; }, []);
/* Parte um texto em n linhas que caibam em "max" (medido em letras). Evita largar "de" ou "da" no fim da linha, e nunca os deixa sozinhos.
   letra: 'b' é o nome em negrito, 'nome' o nome mais fino e 'ui' as datas e os convites */
const LEQ_DE = /^(d[aeo]s?|e|em|[ao]s?|entre)$/i, leqLarg = (s, letra) => letra === 'b' ? largura(s, true) : largura(s, false, letra);
function leqLinhas(s, n, letra = 'b', max = 99) {
  max = Math.floor(max * 20) / 20; const k = 'L' + n + letra + max + s; if (memoQ.has(k)) return memoQ.get(k);
  const p = s.split(/\s+/); let bom = null;
  const anda = (i, falta, l, pena) => {
    for (let j = falta === 1 ? p.length : i + 1; j <= p.length - falta + 1; j++) {
      const m = p.slice(i, j); if (m.length === 1 && LEQ_DE.test(m[0])) continue;
      const q = pena + (j < p.length && LEQ_DE.test(m[m.length - 1]) ? 1.5 : 0), t = [...l, m.join(' ')];
      if (falta > 1) { anda(j, falta - 1, t, q); continue; }
      const w = Math.max(...t.map(x => leqLarg(x, letra))), nota = w + q + (w > max ? 50 + w * 9 : 0);
      if (!bom || nota < bom.nota - 1e-6) bom = { l: t, w, nota };
    }
  };
  if (p.length >= n) anda(0, n, [], 0);
  memoQ.set(k, bom); return bom;
}

const PARADA = 'translate(0px,0px)';
const leque = {
  svg: $('#svgLeque'), entrou: false,
  geo: new Map(), C: new Map(), acesas: new Map(), andando: null, camadas: [],
  raiz: 1, raizFeita: 1, quer: 0, kB: 1, aneis: [], R: 0, abre: 180, deitado: false, vez: 0,

  monta() {
    const s = this.svg, q = $('#quadro'), novo = (tag, id) => { const e = tag === 'svg' ? S('svg', { 'aria-hidden': 'true' }) : document.createElement(tag); e.id = id; e.classList.add('lq-fora'); return e; };
    s.setAttribute('aria-label', 'Árvore em leque. Use as setas para andar, Enter para abrir a pessoa e espaço para ver o leque a partir dela.');
    this.mundo = S('g', { class: 'mundo' }); for (const k of ['guias', 'celas', 'marcas']) this.mundo.append(this[k] = S('g', { class: k }));
    this.defs = S('defs'); s.append(this.defs, this.mundo);
    this.veu = novo('div', 'lequeVeu'); this.luz = novo('svg', 'lequeLuz'); this.letras = S('svg', { id: 'lequeLetras', class: 'lqL', 'aria-hidden': 'true' }); s.after(this.letras, this.veu, this.luz);
    this.veu.hidden = true; this.luz.toggleAttribute('hidden', true);
    this.veuM = new Mola({ sempre: true, resposta: .3, aoMudar: v => { this.veu.hidden = v < .004; this.veu.style.opacity = v < .004 ? '' : n2(v); } }); // de leve para quem só passa o mouse, mais forte com a ficha aberta
    this.luzM = new Mola({ sempre: true, resposta: .24, aoMudar: v => { const some = v < .004 && !this.luzM.alvo; this.luz.toggleAttribute('hidden', some); this.luz.style.opacity = some ? '' : n2(v); if (some) this.limpaLuz(); } });

    // quem ouve o dedo é o quadro, que não sai do lugar: as camadas andam embaixo dele
    const meu = f => e => { if (estado.modo === 'leque' && (/^pointer(up|cancel)$/.test(e.type) || !e.target.closest?.('button,nav'))) f(e); };
    const palco = { addEventListener: (t, f, o) => q.addEventListener(t, meu(f), o), getBoundingClientRect: () => q.getBoundingClientRect(), setPointerCapture: id => q.setPointerCapture(id), classList: q.classList, get clientWidth() { return q.clientWidth; }, get clientHeight() { return q.clientHeight; } };
    this.vista = new Vista(palco, (x, y, k) => this.move(x, y, k), { min: .5, max: 7 });

    this.bAbre = document.createElement('button'); this.bAbre.id = 'lequeAbre'; this.bAbre.type = 'button'; this.bAbre.hidden = true; this.bAbre.textContent = 'Ver o leque a partir daqui';
    this.bAbre.addEventListener('click', () => estado.sel && this.abreDe(estado.sel));
    this.volta = novo('nav', 'lequeVolta'); this.volta.hidden = true; this.volta.setAttribute('aria-label', 'Caminho de volta');
    this.volta.addEventListener('click', e => { const b = e.target.closest('[data-raiz]'); if (b) this.abreDe(+b.dataset.raiz, !e.detail); });
    q.append(this.volta);
    this.ouve(); ligaPalco(this);
  },

  /* Toque, dois toques e o teclado nas partes que faltam. Vem antes do que ligaPalco faz com o leque e com a árvore */
  ouve() {
    const s = this.svg, cela = e => { const c = e.target.closest?.('[data-pos]'); return c ? +c.dataset.pos : 0; };
    // depois de um clique, o navegador não conta como foco à vista o que as setas alcançam: aqui a tecla é lembrada
    s.addEventListener('focusin', e => { if (this.tecla && cela(e)) acende(this, cela(e)); });
    // a fatia responde quando o dedo encosta, não quando ele sai
    s.addEventListener('pointerdown', e => { this.tecla = false; const p = cela(e), c = this.C.get(p); if (e.button || !c || c.tipo === 'vazia') return; if (e.pointerType !== 'mouse') { this.sobre = p; acende(this, c.tipo === 'falta' ? p >>> 1 : p); } this.aperta(p, true); });
    for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { this.aperta(0); if (e.pointerType !== 'mouse' && this.sobre) { this.sobre = 0; if (this.vista.arrastou || t === 'pointercancel') acende(this, 0); else setTimeout(() => { if (!this.sobre) acende(this, 0); }, 260); } });
    // a ficha abre no próprio toque. Se vier o segundo, ela fecha e o leque muda de centro
    s.addEventListener('click', e => {
      const p = cela(e), c = this.C.get(p); this.ult = c ? { pos: p, t: performance.now(), x: e.clientX, y: e.clientY } : null;
      if (c?.tipo === 'pessoa') { e.stopPropagation(); escondeDica(); abrePessoa(p); }
    }, true);
    // o segundo toque é ouvido na página inteira: a ficha já pode ter chegado embaixo do dedo, e o desenho, ter andado. Vale quem estava no primeiro
    document.addEventListener('click', e => {
      const u = this.ult; if (!u || estado.modo !== 'leque' || estado.aba !== 'arvore' || performance.now() - u.t > 420 || Math.hypot(e.clientX - u.x, e.clientY - u.y) > 18) return;
      this.ult = null; e.stopPropagation(); e.preventDefault(); const q = this.novaRaiz(u.pos); if (q) this.abreDe(q);
    }, true);
    s.addEventListener('keydown', e => { // o que falta descobrir também se alcança com as setas
      const p = cela(e), c = this.C.get(p); if (!c) return; let q = 0; if (/^Arrow/.test(e.key)) { this.tecla = true; this.sobre = 0; escondeDica(); }
      if (c.tipo === 'falta') { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); abreFalta(p, !!c.dois); return; } if (e.key === 'ArrowDown') q = p >>> 1; else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') q = this.C.has(p ^ 1) ? p ^ 1 : 0; }
      else if (e.key === 'ArrowUp' && ![2 * p, 2 * p + 1].some(x => this.C.get(x)?.tipo === 'pessoa')) q = [2 * p, 2 * p + 1].find(x => this.C.has(x));
      if (q) { e.preventDefault(); e.stopPropagation(); focaCasa(this, q); }
    }, true);
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || e.defaultPrevented || estado.aba !== 'arvore' || estado.modo !== 'leque' || this.raiz === 1 || busca.open || visor.open) return;
      e.preventDefault(); this.abreDe(this.raiz >>> 1, true);
    });
  },
  novaRaiz(pos) { const q = pos === this.raiz ? pos >>> 1 : pos; return q && this.temPais(q) ? q : 0; }, // dois toques no centro voltam uma geração

  /* ---- Medidas: em que posição o leque abre e a grossura de cada anel ---- */
  rel(pos) { return ger(pos) - ger(this.raiz) + 1; },
  dentro(pos, r = this.raiz) { return ger(pos) >= ger(r) && pos >>> (ger(pos) - ger(r)) === r; },
  temPais: pos => [2 * pos, 2 * pos + 1].some(q => PES.has(q) && !FORA.has(q) && (estado.pistas || !ePista(q))),
  fundo(r) { let m = 1; for (const c of casas(MAXG, estado.pistas).values()) if (c.tipo === 'pessoa' && this.dentro(c.pos, r)) m = Math.max(m, ger(c.pos) - ger(r) + 1); return m; },
  livre() { const { w, h } = this.vista.tamanho(); return { l: 0, r: w, t: casca.t, b: h - casca.b, w, h: h - casca.t - casca.b }; }, // a tela sem os comandos, com ou sem ficha aberta

  medidas(G) {
    const { w, h } = this.livre(), cel = celular();
    const deitado = this.deitado = h > w * 1.1;
    this.base = deitado ? 0 : 32; this.topo = deitado ? (this.raiz > 1 && cel ? 52 : 8) : 14;
    let R, A = 180;
    if (deitado) {
      R = w - (cel ? 18 : 60); const meia = (h - this.topo - 22) / 2;
      if (R > meia) { const q = Math.asin(Math.min(1, meia / R)) / RAD; A = Math.max(104, 2 * q); R = Math.min(R, meia / Math.sin(A / 2 * RAD)); }
    } else R = Math.min(w / 2 - 16, h - this.base - this.topo);
    const peso = deitado ? g => g === 1 ? 1.08 : 1 : G < 5 ? g => [0, 1.35, .9][g] || 1 : g => [0, 1.72, .66, .8, .88][g] || 1;
    let resto = 0, r = 0; for (let g = 2; g <= G; g++) resto += peso(g);
    // o miolo não encolhe demais com muitos anéis nem incha com poucos
    const c1 = Math.max(deitado ? 74 : 112, Math.min(deitado ? 96 : 196, R / (resto + peso(1)) * peso(1))), u = Math.min(deitado ? 120 : 150, (R - c1) / resto);
    this.risca2 = (deitado ? (u < 46 ? 12 : LEQ.eixoDeitado) : LEQ.eixo) / 2; // meio vão entre os dois lados
    this.aneis = [null];
    for (let g = 1; g <= G; g++) { const t = g === 1 ? c1 : u * peso(g); this.aneis[g] = [r, r + t]; r += t; }
    this.R = r; if (deitado) { const m = (h - this.topo - 22) / 2; A = this.R <= m ? 180 : Math.max(A, 2 * Math.asin(m / this.R) / RAD); } // leque raso abre mais
    this.abre = A; this.G = G;
  },

  /* Quanto cada casa precisa, em graus, para o nome curto caber */
  precisa(pos, m) {
    if (m.has(pos)) return m.get(pos);
    const c = this.C.get(pos), g = this.rel(pos), [r0, r1] = this.aneis[g], t = r1 - r0; let px;
    if (c.tipo === 'falta') px = t > 84 ? 32 : t > 60 ? 15 : 9;
    else if (c.tipo === 'vazia') px = 13;
    else if (t < 45) px = 16; // anel fino: nenhum nome cabe, então todos ganham o mesmo
    else {
      const f = celular() ? 12 : Math.min(15, this.corpo('raio', t)), l = this.curtos.get(pos).l, W = (t - 7) / f; let n = 6;
      for (const s of l) for (let i = 1; i < n; i++) { const q = leqLinhas(s, i, 'b', W); if (q && q.w <= W) { n = i; break; } }
      px = ((n > 4 ? 2 : Math.max(n, 2)) - 1) * f * 1.06 + f * .92 + 5;
    }
    px += this.beirada(pos);
    let a = px / (r0 + t * .2) / RAD;
    a = Math.max(a, [2 * pos, 2 * pos + 1].filter(q => this.C.has(q)).reduce((s, q) => s + this.precisa(q, m), 0));
    m.set(pos, a); return a;
  },

  /* Quanto os respiros maiores (entre avós e no eixo) tiram desta casa */
  beirada(pos) {
    const g = this.rel(pos), d = pos - (this.raiz * 2 ** (g - 1)), ex = this.risca2 - LEQ.vao / 2, fo = (LEQ.folha - LEQ.vao) / 2; if (g < 2) return 0; if (g === 2) return ex;
    const f = d >>> (g - 3), m = (1 << (g - 3)) - 1, r = d & m;
    return (r === 0 ? [0, fo, ex, fo][f] : 0) + (r === m ? [fo, ex, fo, 0][f] : 0);
  },

  calcula() {
    while (this.raiz > 1 && !this.temPais(this.raiz)) this.raiz >>>= 1;
    const fundo = this.fundo(this.raiz);
    if (!this.quer || estado.geracoes !== this.mostradas) this.quer = estado.geracoes; // foi o usuário que mudou
    const G = estado.geracoes = this.mostradas = Math.min(this.quer, fundo); this.fundoR = fundo;
    this.C = new Map([...casas(ger(this.raiz) - 1 + G, estado.pistas)].filter(([p]) => this.dentro(p)));
    this.medidas(G); this.apelida();
    const m = new Map(), out = new Map(), A0 = 90 - this.abre / 2, A1 = 90 + this.abre / 2, r = this.raiz, tem = q => this.C.get(q)?.tipo === 'pessoa', eixo = 90, juntas = new Set();
    const poe = (pos, a0, a1) => {
      const [r0, r1] = this.aneis[this.rel(pos)]; out.set(pos, { a0, a1, r0, r1, e0: 0, e1: 0 });
      const f = [2 * pos, 2 * pos + 1].filter(q => this.C.has(q)); if (!f.length) return;
      if (pos === r) { poe(2 * r, eixo, A1); if (this.C.has(2 * r + 1)) poe(2 * r + 1, A0, eixo); return; }
      let p = this.precisa(f[0], m) / f.reduce((s, q) => s + this.precisa(q, m), 0);
      if (this.rel(pos) === 2 && f.every(tem)) p = Math.max(.34, Math.min(.66, p)); // nenhum avô fica magro
      const am = f.length > 1 ? a1 - (a1 - a0) * p : a0;
      if (this.rel(pos) === 2) juntas.add(am);
      poe(f[0], am, a1); if (f.length > 1) poe(f[1], a0, am);
    };
    poe(r, 0, 180);
    // pai e mãe desconhecidos são uma pergunta só
    for (const [q, c] of [...this.C]) if (c.tipo === 'falta' && !(q % 2) && this.C.get(q + 1)?.tipo === 'falta') { const a = out.get(q), b = out.get(q + 1); a.a0 = b.a0; c.dois = 1; this.C.delete(q + 1); out.delete(q + 1); }
    for (const [q, c] of [...this.C]) if (!(q % 2) && c.tipo === 'pessoa' && jaNoLeque(q) && this.C.has(q + 1) && jaNoLeque(q + 1)) { out.get(q).a0 = out.get(q + 1).a0; this.C.delete(q + 1); out.delete(q + 1); }
    for (const [q, c] of this.C) if (c.tipo === 'falta') { const z = out.get(q); z.r1 = Math.min(z.r1, z.r0 + LEQ.falta); }
    const perto = (a, b) => Math.abs(a - b) < 1e-6, ex = this.risca2;
    const beira = a => perto(a, eixo) ? ex : perto(a, A0) || perto(a, A1) ? 0 : [...juntas].some(j => perto(j, a)) ? LEQ.folha / 2 : LEQ.vao / 2;
    for (const [q, z] of out) if (q !== r) { z.e0 = beira(z.a0); z.e1 = beira(z.a1); }
    return out;
  },

  /* ---- Nomes curtos: primeiro nome e último sobrenome, sem deixar dois parentes iguais ---- */
  apelida() {
    // a última saída é só o nome de batismo, quando mais ninguém no leque tem o mesmo
    const c = this.curtos = new Map(), vistos = new Map();
    const conta = (s, pos) => { const k = chato(s); if (!vistos.has(k)) vistos.set(k, new Set()); vistos.get(k).add(pos); };
    for (const { pos, tipo } of this.C.values()) if (tipo === 'pessoa') {
      const cru = estado.esconder && VIVOS.has(pos) ? ESCONDIDO : PES.get(pos).nome, p = leqPedacos(cru), u = p.length - 1;
      const l = VIVOS.has(pos) && estado.esconder || p.length < 3 ? [cru] : LEQ_COMUM.test(p[0]) && LEQ_SEGUNDO.test(p[1]) ? [[p[0], p[1], p[u]].join(' '), p[0] + ' ' + p[u]] : [p[0] + ' ' + p[u]];
      const ult = p[u].replace(/^d[aeo]s? (?!(Amor Divino|Coração de Jesus|Espírito Santo|Jesus|Conceição|Carmo|Encarnação|Soledade|Natividade|Amparo|Nazareth|Paixão|Assunção)$)/, ''); if (ult !== p[u] && p.length > 2 && cru !== ESCONDIDO) l.push(p[0] + ' ' + ult); // último recurso: sem o "de"
      const p1 = LEQ_COMUM.test(p[0]) ? p[1] && LEQ_SEGUNDO.test(p[1]) && p.length > 2 ? p[0] + ' ' + p[1] : '' : p.length > 1 ? p[0] : '';
      c.set(pos, { l, cru, so: cru === ESCONDIDO ? '' : p1, fim: ult !== p[u] && p.length > 2 ? l[l.length - 1] : null }); if (FAM.nomes_curtos[pos] && cru !== ESCONDIDO) { l.splice(0, l.length, FAM.nomes_curtos[pos]); // o nome curto que a família escolheu
        Object.assign(c.get(pos), { so: '', fim: null }); } if (cru !== ESCONDIDO) new Set(l.map(chato)).forEach(s => conta(s, pos));
    }
    for (const [pos, x] of c) if (x.cru !== ESCONDIDO) {
      const outros = [...c].filter(([q, y]) => q !== pos && chato(y.cru) === chato(x.cru)).map(y => y[0]); // mesmo nome inteiro
      if (x.so && [...c].some(([q, y]) => q !== pos && y.so && chato(y.so) === chato(x.so))) x.so = '';
      x.gemeo = outros.length > 0;
      if (x.gemeo && outros.every(q => q < pos)) continue; // o mais antigo fica com o nome curto; o mais novo, com o inteiro e os anos
      const l = x.l.filter(s => vistos.get(chato(s)).size < 2); x.l = l.length ? l : [x.cru]; if (!x.l.includes(x.fim)) x.fim = null;
    }
  },

  /* ---- Formas ---- */
  pt(r, a) { const t = a * RAD; return this.deitado ? [r * Math.sin(t), r * Math.cos(t)] : [r * Math.cos(t), -r * Math.sin(t)]; },
  setor(z, { ins = 0, c = 5 } = {}) { // ins: quanto a forma encolhe por dentro (negativo: cresce)
    let r0 = Math.max(.01, z.r0 + (z.r0 > 1 ? LEQ.vao / 2 : 0) + ins); const r1 = z.r1 - LEQ.vao / 2 - ins; if (r1 - r0 < .8) return '';
    const e0 = z.e0 + ins, e1 = z.e1 + ins, b0 = z.a0 * RAD, b1 = z.a1 * RAD;
    const A0 = r => b0 + Math.asin(Math.max(-1, Math.min(1, e0 / r))), A1 = r => b1 - Math.asin(Math.max(-1, Math.min(1, e1 / r))), larg = r => A1(r) - A0(r);
    if (larg(r1) * r1 < .6) return '';
    if (larg(r0) < 0) { let a = r0, b = r1; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (larg(m) < 0) a = m; else b = m; } r0 = b; }
    const c1 = Math.min(c, larg(r1) * r1 / 2.2, (r1 - r0) / 2.2), c0 = Math.min(c, larg(r0) * r0 / 2.2, (r1 - r0) / 2.2);
    const p = (r, a) => { const [x, y] = this.pt(r, a / RAD); return n2(x) + ' ' + n2(y); };
    const g1 = larg(r1) - 2 * c1 / r1 > Math.PI ? 1 : 0, g0 = larg(r0) > Math.PI ? 1 : 0;
    return `M${p(r0, A1(r0) - c0 / r0)}Q${p(r0, A1(r0))} ${p(r0 + c0, A1(r0 + c0))}L${p(r1 - c1, A1(r1 - c1))}Q${p(r1, A1(r1))} ${p(r1, A1(r1) - c1 / r1)}A${n2(r1)} ${n2(r1)} 0 ${g1} 1 ${p(r1, A0(r1) + c1 / r1)}Q${p(r1, A0(r1))} ${p(r1 - c1, A0(r1 - c1))}L${p(r0 + c0, A0(r0 + c0))}Q${p(r0, A0(r0))} ${p(r0, A0(r0) + c0 / r0)}A${n2(r0)} ${n2(r0)} 0 ${g0} 0 ${p(r0, A1(r0) - c0 / r0)}Z`;
  },
  arco(r, a0, a1) { const p = this.pt(r, a1), q = this.pt(r, a0); return `M${n2(p[0])} ${n2(p[1])}A${n2(r)} ${n2(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${n2(q[0])} ${n2(q[1])}`; },
  meio(z, r = (z.r0 + z.r1) / 2) { return (z.a0 + z.a1) / 2 + (Math.asin(Math.min(1, z.e0 / r)) - Math.asin(Math.min(1, z.e1 / r))) / 2 / RAD; }, // o ângulo do meio da fatia

  /* ---- Letra ---- */
  corpo(modo, t) { // o maior nome que um anel desta grossura pode ter, para o anel falar numa voz só
    const l = modo === 'curva' ? [[46, 13], [56, 15], [68, 16.5], [82, 18], [104, 20], [150, 22], [230, 25], [320, 28]] : [[58, 11], [64, 11.5], [74, 12], [86, 13], [100, 14], [118, 15], [146, 16.5], [190, 18], [250, 20], [330, 22], [430, 25]], f = (l.find(x => t < x[0]) || [0, modo === 'curva' ? 32 : 28])[1];
    return celular() ? Math.max(12, f) : f;
  },
  /* Põe um texto (s) e os anos (a) dentro da fatia, sem encostar em nada do que já está nela. Tudo em pontos da tela.
     modo: 'curva' segue o anel; 'raio' sai do centro. o.pedras: { r, q, a } os selos e a bandeira, com raio q */
  encaixa(z, k, { modo, s, a = '', f, fa = f, lh, la = fa * 1.14, ap = 0, letra = 'b', pedras = [], linhas = 5, junto }) {
    const R0 = z.r0 * k, R1 = z.r1 * k, t = R1 - R0, rm = (R0 + R1) / 2, e = (z.e0 + z.e1) * k, da = (z.a1 - z.a0) * RAD, am = this.meio(z), alt = (n, m) => (m ? n * lh + m * la - (la - fa * .9) : (n - 1) * lh + f * .92);
    const anos = W => { if (!a) return []; for (let n = 1; n < (a.length > 24 ? 4 : 3); n++) { const q = leqLinhas(a, n, 'ui', W / fa); if (q && q.w * fa <= W) return q.l; } return null; };
    if (modo === 'raio') {
      const W = t - 6 - ap, al = anos(W), tan = Math.tan(Math.min(1.4, da / 2)), sinal = this.deitado || am <= 90 ? 1 : -1; if (!al) return null;
      for (let n = 1; n <= linhas; n++) {
        const q = leqLinhas(s, n, letra, W / f); if (!q || q.w * f > W) continue;
        const H = alt(n, al.length), larg = [...q.l.map(y => leqLarg(y, letra) * f), ...al.map(y => leqLarg(y, 'ui') * fa)], wt = Math.max(...larg);
        for (const cr of junto ? [R0 + 9 + wt / 2] : [rm, R1 - 3 - ap / 2 - wt / 2, R0 + 3 + ap / 2 + wt / 2]) if (H <= 2 * (cr - wt / 2) * tan - e - .5 - ap * .45 && !larg.some((w, i) => {
          const y0 = -H / 2 + (i < n ? i * lh : n * lh + (i - n) * la), y1 = y0 + (i < n ? f : fa) * .95;
          return pedras.some(p => { const d = (am - p.a) * RAD, dx = Math.max(0, Math.abs(p.r * Math.cos(d) - cr) - w / 2), y = sinal * p.r * Math.sin(d), dy = Math.max(0, y0 - y, y - y1); return dx * dx + dy * dy < p.q * p.q; });
        })) return { modo, f, fa, l: q.l, al, H, lh, la, cr, letra };
      }
      return null;
    }
    for (let n = 1; n < Math.min(5, linhas + 1); n++) {
      const W = da * R0 - e - 10 - ap, q = leqLinhas(s, n, letra, (da * rm - e - 10 - ap) / f); if (!q) continue; const al = anos(W); if (!al) return null;
      const H = alt(n, al.length); if (H > t - 8 - ap) return null;
      const meio = junto ? R0 + 11 + H / 2 : rm, lin = [...q.l.map((y, i) => [leqLarg(y, letra) * f, meio + H / 2 - i * lh - f * .84, f]), ...al.map((y, i) => [leqLarg(y, 'ui') * fa, meio + H / 2 - n * lh - i * la - fa * .88, fa])];
      if (lin.every(([w, r, tam]) => w <= da * r - e - 10 - ap && !pedras.some(p => { const dx = Math.max(0, Math.abs(am - p.a) * RAD * p.r - w / 2 * p.r / r), dy = Math.max(0, r - tam * .2 - p.r, p.r - r - tam * .74); return dx * dx + dy * dy < p.q * p.q; }))) return { modo, f, fa, l: q.l, al, H, lh, la, cr: meio, letra };
    }
    return null;
  },
  /* Em curva no alto do leque, reto nos lados: assim quase ninguém precisa virar a cabeça */
  modos(pos, z) {
    if (this.deitado) return ['raio']; const da = (z.a1 - z.a0) * RAD, rm = (z.r0 + z.r1) / 2, t = z.r1 - z.r0, largo = da * rm / t, lado = Math.abs(this.meio(z) - 90);
    return this.rel(pos) === 2 || largo > (lado < 34 ? .95 : lado < 50 ? 1.5 : lado < 62 ? 2.6 : 9) ? ['curva', 'raio'] : ['raio', 'curva'];
  },
  /* O melhor texto que cabe na casa: primeiro o nome inteiro com os anos, por último só o nome curto */
  cabeTexto(pos, z, k, pedras = []) {
    const t = (z.r1 - z.r0) * k, x = this.curtos.get(pos), vivo = oculto(pos), min = celular() ? 12 : 11, cheio = nome(pos), ja = jaNoLeque(pos), an = vivo || ja ? '' : anos(PES.get(pos)), nomes = ja ? jaEm(pos) : [...new Set([cheio, x.cru, ...x.l])], longo = s => s === cheio || s === x.cru;
    const op = []; for (const s of nomes) { if (an) op.push([s, an]); if (!x.gemeo || !an || s !== cheio) op.push([s, '']); }
    op.sort((a, b) => !longo(a[0]) - !longo(b[0])); // nome inteiro sem anos vale mais que nome curto com anos
    const curtosAntes = l => [...l.filter(o => !longo(o[0])), ...l.filter(o => longo(o[0]))]; // sem respiro, o nome curto vale mais que o inteiro espremido
    const bons = op.filter(o => o[0] !== x.fim || nomes.length < 2), ultimos = op.filter(o => !bons.includes(o)), so = x.so && !ja ? [[x.so, '']] : [];
    const acha = modo => {
      const f0 = this.corpo(modo, t), fs = LEQ.letras.filter(f => f <= f0 && f >= min);
      for (const [lista, aps] of [[bons, [5, 2]], [ultimos, [5, 2]], [bons, [0]], [ultimos, [0]], [so, [0, -1.9]]]) for (let i = 0; i < fs.length; i += 2) for (const ap of aps) for (const f of fs.slice(i, i + 2)) {
        const fa = Math.max(min, Math.round(f * .8 * 2) / 2);
        for (const [s, a] of ap > 2 ? lista : curtosAntes(lista)) { const b = this.encaixa(z, k, { modo, s, a, f, fa, lh: f * (ap > 0 ? LH : 1.06), ap, letra: ap >= 0 || modo === 'curva' ? 'b' : 'nome', pedras }); if (b) return Object.assign(b, { nota: f * (longo(s) ? 1.15 : 1) * (a || !an ? 1.1 : 1) * (lista === so ? .7 : 1) }); }
      }
      return null;
    };
    if (t > 40) { const [m, n] = this.modos(pos, z), a = acha(m), b = n && (!a || a.nota < 15) ? acha(n) : null; if (a && (!b || a.nota > b.nota * .72)) return a; if (b) return b; }
    if (x.cru === ESCONDIDO && t < 26) return null;
    const cp = pedras.filter(p => p.q < 5 || p.band), cm = pedras.filter(p => p.band); // fatia estreita: letra miúda
    for (const f of LEQ.miudas) for (const s of new Set([...x.l, x.so, ...(f < 9 ? [leqPedacos(x.cru)[0]] : [])])) if (s) for (const modo of this.modos(pos, z)) for (const letra of ['b', 'nome']) { const b = this.encaixa(z, k, { modo, s, f, lh: f * 1.04, ap: -2, letra, pedras: f > 8 ? cp : cm }); if (b) return b; }
    return null;
  },
  poeTexto(e, z, b, k) { // escreve o que encaixa() achou
    const { modo, l, al, letra } = b, f = b.f / k, fa = b.fa / k, lh = b.lh / k, la = b.la / k, H = b.H / k, am = this.meio(z), rm = b.cr / k, cl = letra === 'b' ? null : letra === 'ui' ? 'cv' : 'leve';
    if (modo === 'raio') {
      const [x, y] = this.pt(rm, am), g = S('g', { transform: `translate(${n2(x)} ${n2(y)}) rotate(${n2(this.deitado ? 90 - am : am > 90 ? 180 - am : -am)})` }); e.append(g);
      l.forEach((s, i) => g.append(S('text', { y: n2(-H / 2 + i * lh + f * .84), 'font-size': n2(f), 'text-anchor': 'middle', class: cl }, s)));
      al.forEach((s, i) => g.append(S('text', { y: n2(-H / 2 + l.length * lh + i * la + fa * .88), 'font-size': n2(fa), 'text-anchor': 'middle', class: 'an' }, s)));
      return;
    }
    l.forEach((s, i) => this.emCurva(e, s, rm + H / 2 - i * lh - f * .84, am, f, cl, leqLarg(s, letra)));
    al.forEach((s, i) => this.emCurva(e, s, rm + H / 2 - l.length * lh - i * la - fa * .88, am, fa, 'an', leqLarg(s, 'ui')));
  },
  emCurva(e, s, r, am, f, cl, larg) {
    const id = `lq${++this.vez}`, v = Math.min(88, larg * f / r / RAD / 2 + 6);
    e.append(S('path', { id, d: this.arco(r, am - v, am + v), fill: 'none' }), S('text', { 'font-size': n2(f), 'text-anchor': 'middle', class: cl }, S('textPath', { href: '#' + id, startOffset: '50%' }, s)));
  },

  /* ---- Tudo que se lê, escrito para o tamanho em que o desenho está na tela. Fica pronto fora da tela, uma pessoa por vez, para poder ser feito aos poucos ---- */
  escreve(k = this.kB) { const o = this.escrita(k); let r; do r = o.next(); while (!r.done); return r.value; },
  *escrita(k) {
    const g = {}, m = S('g', {}), marcas = [], ditos = new Map(), frases = new Map();
    for (const c of ['rotulos', 'letreiro', 'selos', 'miolo']) m.append(g[c] = S('g', { class: c }));
    this.pontas = new Set(); // as fatias de quem falta, e as da beira, que levam na ponta a bandeira de quem está embaixo
    const falta1 = ([p]) => this.C.get(p).tipo === 'falta';
    for (const [pos, z] of [...this.geo].sort((a, b) => falta1(a) - falta1(b))) {
      const c = this.C.get(pos); if (pos === this.raiz || c.tipo === 'vazia') continue; yield;
      const t = (z.r1 - z.r0) * k, am = this.meio(z), L = ((z.a1 - z.a0) * RAD * (z.r0 + z.r1) / 2 - z.e0 - z.e1) * k, menor = Math.min(t, L), pedras = [], vivo = oculto(pos), falta = c.tipo === 'falta';
      const rs = r => ({ r: r * k, q: this.raioSelo(menor) + 1.6 });
      if (!vivo && !falta) pedras.push({ ...rs(z.r0), a: this.meio(z, z.r0) }); // o selo da emenda de baixo, e os dos pais, na de cima
      for (const q of [2 * pos, 2 * pos + 1]) { const y = this.geo.get(q); if (y && !oculto(q) && this.C.get(q).tipo === 'pessoa') pedras.push({ ...rs(z.r1), a: this.meio(y, y.r0) }); }
      if (falta) { const sobe = this.pontas.has(z) ? 9.5 : 0, b = this.convite(pos, z, k, sobe), e = S('g', { class: 'rot cv-l', 'data-de': pos }); if (b) this.poeTexto(e, z, b, k); else { const [x, y] = this.pt(z.r0 + (9.5 + sobe) / k, am), i = Math.min(4.2, Math.max(2.8, L * .2)); e.append(S('circle', { class: 'ponta', cx: n2(x), cy: n2(y), r: n2(i / k) }), seloSVG('falta', x, y, i / k)); } g.rotulos.append(e); }
      else {
        const { b, band } = this.nomeEBandeira(pos, z, k, menor, pedras); if (band && !jaNoLeque(pos)) marcas.push(band);
        if (b) { const e = S('g', { class: `rot t${ramo(pos)} n-${c.nivel}`, 'data-de': pos }); this.poeTexto(e, z, b, k); g.rotulos.append(e); ditos.set(pos, b.f); frases.set(pos, [b.modo, ...b.l, ...b.al].join('|')); }
        if (this.rel(pos) === this.G && this.G < this.fundoR && this.temPais(pos)) { // a família continua para fora do desenho
          const e = S('g', { class: `segue t${ramo(pos)}` }), r = z.r1 + (this.pontas.has(pos) ? 16 : 6) / k; for (const i of [-1, 0, 1]) { const [x, y] = this.pt(r, am + i * 5.5 / k / r / RAD); e.append(S('circle', { cx: n2(x), cy: n2(y), r: n2(1.35 / k) })); } g.selos.append(e);
        }
      }
      if (!vivo && !falta) { const a = this.meio(z, z.r0), [x, y] = this.pt(z.r0, a), r = this.raioSelo(menor), e = S('g', { class: `selo-e t${ramo(pos)}`, 'data-selo': pos }, S('circle', { class: 'furo', cx: n2(x), cy: n2(y), r: n2((r + 1.5) / k) }), seloSVG(c.nivel, x, y, r / k)); g.selos.append(e); }
    }
    yield; this.letreiros(k, g.letreiro); this.nomeDoMiolo(k, g.miolo); return { m, marcas, ditos, frases };
  },
  raioSelo: menor => Math.max(2.6, Math.min(5, 1.5 + menor * .036)),
  /* O nome e a bandeira de onde a pessoa nasceu, que fica no canto de fora da fatia. Faltou lugar: primeiro saem os anos; depois a bandeira vai para a ponta,
     já do lado de fora, se ali não há ninguém; por último o nome encurta. Se nem assim cabe, ela não aparece, porque o nome vale mais. Quem decide se há bandeira é marcaOrigem(), igual em todas as vistas */
  nomeEBandeira(pos, z, k, menor, pedras) {
    const r = Math.max(5, Math.min(8, menor * .088)), m = marcaOrigem('p' + pos, r, -r, 0, { r, fora: 0 }), so = () => this.cabeTexto(pos, z, k, pedras), larga = menor >= 52; if (!m) return { b: so() };
    const poe = (r, rb, a, [x, y] = this.pt(rb, a)) => S('g', { transform: `translate(${n2(x)} ${n2(y)}) scale(${n2(1 / k * 100) / 100})`, 'data-band': pos }, marcaOrigem('p' + pos, r, -r, 0, { r, fora: 0 }));
    let nu = null, quase = null; const dela = this.meio(z) > 90;
    if (menor >= 34) for (const [q, lado] of larga ? [[r, dela]] : [[r, dela], [r, !dela], [4.5, dela], [4.5, !dela]]) {
      const rb = z.r1 * k - q - 3.4, a = lado ? z.a0 + Math.asin(Math.min(1, (z.e0 * k + q + 2.4) / rb)) / RAD : z.a1 - Math.asin(Math.min(1, (z.e1 * k + q + 2.4) / rb)) / RAD, pedra = { r: rb, a, q: q + 1.6, band: true }, b = this.cabeTexto(pos, z, k, [...pedras, pedra]);
      if (!b || b.f < (larga ? 11 : 10) && !(b.f >= (nu ||= so())?.f)) continue;
      const e = { b, band: poe(q, rb / k, a) }; if (larga || b.l.join(' ') === (nu ||= so())?.l.join(' ')) return e; quase ||= e;
    }
    nu ||= so(); if (!nu) return {}; const livre = [2 * pos, 2 * pos + 1].map(q => [q, this.geo.get(q)]).filter(([q, y]) => y && this.C.get(q).tipo !== 'pessoa').map(x => x[1]), cheia = [2 * pos, 2 * pos + 1].some(q => this.C.get(q)?.tipo === 'pessoa'), onde = livre[0] || !cheia && z;
    const am = onde && this.meio(onde, z.r1), [ux, uy] = this.pt(1, am || 0), rf = z.r1 * k + Math.max(3.4, Math.abs(ux) * 6.5 + Math.abs(uy) * 4.5 - 2.4);
    if (onde && (onde.a1 - onde.a0) * RAD * rf > 6) { this.pontas.add(livre[0] ? onde : pos); return { b: nu, band: poe(5, rf / k, am) }; }
    return quase || { b: nu };
  },
  /* O que falta descobrir vira pergunta, quando há lugar para ela */
  pergunta(pos) {
    const f = pos >>> 1, quem = estado.esconder && VIVOS.has(f) ? '' : ' de ' + primeiro(f), c = this.C.get(pos);
    return c?.dois ? ['Quem eram os pais' + quem + '?', 'Quem eram os pais?'] : pos % 2 ? ['Quem era a mãe' + quem + '?', 'Quem era a mãe?'] : ['Quem era o pai' + quem + '?', 'Quem era o pai?'];
  },
  convite(pos, z, k, sobe = 0) {
    if ((z.r1 - z.r0) * k < 54) return null; z = { ...z, r0: z.r0 + sobe / k }; const f0 = (z.r1 - z.r0) * k > 150 ? 15 : 12.5, min = celular() ? 12 : 11.5;
    for (const s of this.pergunta(pos)) for (const modo of this.modos(pos, z)) for (const f of [15, 14, 13, 12.5, 12, 11.5]) if (f <= f0 && f >= min) { const b = this.encaixa(z, k, { modo, s, f, lh: f * 1.25, ap: 3, letra: 'ui', linhas: 3, junto: true }); if (b) return b; }
    return null;
  },

  /* O nome de cada ramo, encostado no contorno dele, e o das gerações na base */
  letreiros(k, e) {
    const r = this.raiz, R = this.R, gr = ger(r), P = 1 / k;
    if (this.deitado) {
      const { h } = this.livre(), y = (h - this.topo) / 2, dele = r === 1 ? '' : eMulher(r) ? ' dela' : ' dele';
      ['Lado do pai', 'Lado da mãe'].forEach((s, i) => this.C.get(2 * r + i)?.tipo !== 'vazia' && k > .8 && e.append(S('text', { class: 'gera', x: 2, y: n1(i ? y - 8 : -y + 14), 'font-size': n2(13.5 * P) }, s + dele)));
      const l = []; for (let g = 2; g <= this.G; g++) { const s = GRUPO[gr + g - 2] || '', [a, b] = this.aneis[g], x = (a + b) / 2, w = largura(s, false, 'ui') * 13 * P; if (!l.some(q => Math.abs(q[0] - x) < (q[1] + w) / 2 + 5 * P)) { l.push([x, w]); e.append(S('text', { class: 'gera', x: n2(x), y: n2(4.5 * P), 'font-size': n2(13 * P), 'text-anchor': 'middle' }, s)); } }
      return;
    }
    for (const i of [0, 1]) { // de fora para dentro: se não há lugar para todas, falta uma do meio
      const l = []; for (let g = this.G; g >= 2; g--) {
        const s = g === 2 ? (GRAU[gr] || [])[i] : GRUPO[gr + g - 2], [a, b] = this.aneis[g], x = (a + b) / 2, w = largura(s || '', false, 'ui') * 12.5 * P; if (!s || this.C.get(2 * r + i)?.tipo === 'vazia' || l.some(q => Math.abs(q[0] - x) < (q[1] + w) / 2 + 6 * P)) continue;
        l.push([x, w]); e.append(S('text', { class: 'gera', x: n2(i ? x : -x), y: n2(21 * P), 'font-size': n2(12.5 * P), 'text-anchor': 'middle' }, s));
      }
    }
    if (gr > 2 || k < .7) return;
    const postos = [], G = [...this.geo].filter(([p]) => p !== r).map(([p, y]) => [y.r0, y.r1 + (this.pontas.has(p) ? 14 : 5) * P, y.a0, y.a1]);
    for (const q of r === 1 ? [4, 5, 6, 7] : [2 * r, 2 * r + 1]) {
      const z = this.geo.get(q); if (!z || this.C.get(q)?.tipo !== 'pessoa') continue;
      const cheio = RAMOS[ramo(q)].nome, f = 16.5 * P; let bom = null;
      for (const txt of new Set([cheio, cheio.replace(/\s*\(.*$/, '')])) for (let larg = leqLarg(txt, 'b'), rr = z.r1 + 10 * P; !bom && rr <= R + 10 * P; rr += 3 * Math.max(P, .6)) {
        const v = larg * f / rr / RAD / 2 + 1.2, anel = G.filter(y => y[1] > rr && y[0] < rr + f), livre = am => am - v > 1 && am + v < 179 && (am > 90 ? am - v > 90.4 : am + v < 89.6) && !anel.some(y => y[2] < am + v && y[3] > am - v) && !postos.some(o => Math.abs(o.rr - rr) < f * 1.6 && Math.abs(o.am - am) < o.v + v);
        const am0 = (z.a0 + z.a1) / 2; for (const d of [0, 3, -3, 6, -6, 10, -10, 14, -14, 18, -18]) if (am0 + d > z.a0 && am0 + d < z.a1 && livre(am0 + d)) { bom = { txt, rr, am: am0 + d, v }; break; }
      }
      if (bom) { postos.push(bom); const h = S('g', { class: `t${ramo(q)}` }); this.emCurva(h, bom.txt, bom.rr, bom.am, f, 'folhaT', leqLarg(bom.txt, 'b')); e.append(h); }
    }
  },

  /* O centro: o nome de quem abre o leque, solto no papel */
  nomeDoMiolo(k, e) {
    const pos = this.raiz, r = this.aneis[1][1] * k, x = this.curtos.get(pos), P = 1 / k; if (r < 46) return;
    if (this.deitado) {
      const RD = r - 5; for (const s of [x.cru, ...x.l]) for (const t of [18, 17, 16, 15, 14, 13, 12]) for (let n = 1; n < 6; n++) {
        const q = leqLinhas(s, n), H = n * t * LH; if (!q || !q.l.every((l, i) => { const y = Math.max(Math.abs(-H / 2 + i * t * LH), Math.abs(-H / 2 + (i + 1) * t * LH) - 2); return y < RD && leqLarg(l, 'b') * t <= Math.sqrt(RD * RD - y * y) - 4; })) continue;
        q.l.forEach((l, i) => e.append(S('text', { x: n2(2 * P), y: n2((-H / 2 + (i + .8) * t * LH) * P), 'font-size': n2(t * P), class: 'mt' }, l))); return;
      }
      return;
    }
    const RR = r - 8, fl = RR > 150 ? 15 : RR > 115 ? 14 : 12.5, p = PES.get(pos), n = pos === 1 ? pendurados(1) : 0;
    const lin = pos === 1 ? [n > 1 ? `${n} antepassados` : ''] : [oculto(pos) ? '' : anos(p), maiuscula(grau(pos)) + daRaiz()], ls = lin.filter(Boolean), al = fl * 1.36, pe = RR > 145 ? 20 : 12; let bom = null, y0 = 0;
    for (const linhas of [ls.length, 0]) { // de longe, fica só o nome
      ls.length = linhas; y0 = pe + linhas * al + 4;
      for (const s of [nome(pos), ...x.l]) { for (const t of [44, 40, 36, 33, 30, 28, 26, 24, 22, 20, 18, 16.5, 15, 14, 13, 12]) {
        if (t > RR / 4.4) continue;
        for (let n = 1; n < 5; n++) { const sobe = Math.max(0, Math.min(RR * .2, (RR - y0 - n * t * 1.05) * .42)); for (const d of [sobe, sobe / 2, 0]) { const q = this.emArco(s, n, t, y0 + d, RR - 6); if (q) { if (!bom || t - 3 * n > bom.t - 3 * bom.n) bom = { q, t, n, sobe: d }; break; } } }
        if (bom && t < bom.t - 6) break;
      } if (bom) break; }
      if (bom) break;
    }
    if (!bom) return;
    bom.q.forEach((l, i) => e.append(S('text', { class: 'mt', y: n2(-(bom.sobe + y0 + (bom.n - 1 - i) * bom.t * 1.05 + bom.t * .2) * P), 'font-size': n2(bom.t * P), 'text-anchor': 'middle' }, l)));
    ls.forEach((s, i) => e.append(S('text', { class: 'mn', y: n2(-(bom.sobe + pe + (ls.length - 1 - i) * al) * P), 'font-size': n2(fl * P), 'text-anchor': 'middle' }, s)));
  },
  /* Parte o nome em n linhas que cabem embaixo da curva do miolo */
  emArco(s, n, t, y0, R) {
    const p = s.split(' '), lim = [...Array(n)].map((_, i) => { const y = y0 + (n - i) * t * 1.05 - t * .12; return y < R ? 2 * Math.sqrt(R * R - y * y) - 4 - t * .5 : 0; }); let bom = null;
    const anda = (i, l, nota) => {
      if (l.length === n) { if (i === p.length && (!bom || nota < bom.nota)) bom = { l, nota }; return; }
      for (let j = i + 1; j <= p.length; j++) { const x = p.slice(i, j).join(' '), w = leqLarg(x, 'b') * t * .985; if (w > lim[l.length]) break; if (j - i === 1 && LEQ_DE.test(x)) continue; anda(j, [...l, x], nota + (w / t) ** 2 + (LEQ_DE.test(p[j - 1]) ? 6 : 0)); }
    };
    anda(0, [], 0); return bom && bom.l;
  },

  /* ---- Camadas ---- */
  /* De muito perto a camada não cresce mais: a placa de vídeo estica o resto, e a letra continua nítida. Uma camada de 8 mil pontos engasga */
  veste(e, z) { const b = this.vb, k = Math.min(z, 2.5); e.setAttribute('viewBox', `${b.x} ${b.y} ${b.w} ${b.h}`); Object.assign(e.style, { width: n2(b.w * k) + 'px', height: n2(b.h * k) + 'px' }); e.style.setProperty('--px', n2(1 / z * 1000) / 1000); e.kL = k; },
  moldura() { const R = this.R, B = LEQ.beira, s = Math.ceil(Math.sin(Math.min(90, this.abre / 2) * RAD) * R); this.vb = this.deitado ? { x: -12, y: -s - B, w: Math.ceil(R) + 12 + B, h: 2 * (s + B) } : { x: -Math.ceil(R) - B, y: -Math.ceil(R) - B, w: 2 * (Math.ceil(R) + B), h: Math.ceil(R) + 2 * B }; this.vista.caixa = this.deitado ? { x0: 0, x1: R, y0: -s, y1: s } : { x0: -R, x1: R, y0: -R, y1: this.base }; },
  move(x, y, k) {
    const V = this.vista, b = this.vb, vai = V.meta?.k, o = this.obra; if (!b) return; if (k !== this.kDito) { this.kDito = k; queueMicrotask(() => porcento.anda()); } // a ficha também aproxima e afasta
    // no meio do zoom só o tamanho das camadas muda. Os nomes novos são feitos aos poucos e entram quando ele para
    clearTimeout(this.tA); if (vai && Math.abs(vai / this.kB - 1) > .002) this.prepara(vai);
    else if (!vai && Math.abs(k / this.kB - 1) > .002) { if (!V.mov && calmo() && !V.gesto && !V.dedos.size && !(performance.now() - V.tW < 200)) { this.assenta(k); return; } if (!V.mov && o?.pronta && Math.abs(o.k / k - 1) < 1e-4) this.estreia(o); else this.tA = setTimeout(() => this.prepara(V.k), 150); }
    const grande = [this.svg, ...this.camadas, this.luz].find(e => (vai || k) / e.kL < .5); if (grande) this.veste(grande, vai || k); // afastando muito, encolher a camada de perto custa mais que pintar uma menor
    const d = devicePixelRatio || 1; for (const e of [this.svg, this.luz, ...this.camadas]) { const q = k / e.kL, igual = Math.abs(q - 1) < 1e-4, f = v => igual ? Math.round(v * d) / d : n2(v); e.style.transform = `translate(${f(x + b.x * k)}px,${f(y + b.y * k)}px)${igual ? '' : ` scale(${q.toFixed(5)})`}`; }
  },
  /* Escreve para o zoom k sem mexer no que está na tela, um pouco por quadro */
  prepara(k) {
    if (this.obra && Math.abs(this.obra.k / k - 1) < 1e-4) return; const o = this.obra = { k, faz: this.escrita(k) };
    const passo = () => { if (this.obra !== o) return; const t = performance.now(); let r; do r = o.faz.next(); while (!r.done && performance.now() - t < 6); if (!r.done) { requestAnimationFrame(passo); return; } o.pronta = r.value; this.estreia(o); };
    requestAnimationFrame(passo);
  },
  /* A vista parou: os nomes novos são pintados aos poucos, ainda sem aparecer. Pintar todos num quadro só engasga */
  estreia(o) {
    const V = this.vista, serve = () => this.obra === o && !V.mov && Math.abs(V.k / o.k - 1) < 1e-4; if (o.nova || !serve()) return;
    const n = o.nova = this.camada(o.k), rot = o.pronta.m.firstChild, l = [...rot.children]; rot.replaceChildren(); n.append(o.pronta.m); n.style.opacity = .01; this.letras.before(n); this.camadas.push(n);
    const passo = () => { if (!serve()) { n.remove(); this.camadas = this.camadas.filter(e => e !== n); if (this.obra === o) this.obra = null; return; } if (l.length) { rot.append(...l.splice(0, 22)); requestAnimationFrame(passo); } else this.assenta(o.k, o); };
    this.move(V.x, V.y, V.k); requestAnimationFrame(passo);
  },
  camada(k) { const e = S('svg', { 'aria-hidden': 'true', class: 'lqL lq-fora' }); this.veste(e, k); return e; },
  /* As camadas ganham o tamanho certo, uma por quadro. Quem continua escrito igual só fica nítido; o resto se troca */
  assenta(k, o = null) {
    clearTimeout(this.tA); if (!this.vb || Math.abs(k / this.kB - 1) < 1e-4) return; const p = o?.pronta || this.escreve(k), f = this.frases, d = this.ditos, q = k / this.kB;
    this.kB = k; this.trocaLetras(140, 0, p, { nova: o?.nova, igual: pos => f.get(pos) === p.frases.get(pos) && Math.abs(d.get(pos) * q / p.ditos.get(pos) - 1) < .04 });
    const fatias = () => { this.veste(this.svg, k); this.marcas.replaceChildren(...p.marcas); this.move(this.vista.x, this.vista.y, this.vista.k); }, luz = () => { this.veste(this.luz, k); this.move(this.vista.x, this.vista.y, this.vista.k); this.refazLuz(); };
    if (!o) { fatias(); luz(); return; } const passa = l => requestAnimationFrame(() => { if (this.kB !== k || this.ditos !== p.ditos) return; l.shift()(); if (l.length) passa(l); }); passa([fatias, luz]);
  },
  /* Troca os nomes: o velho apaga enquanto o novo acende, e sem espera nunca há um quadro sem nomes. No zoom (igual), quem está escrito igual não pisca */
  trocaLetras(ms = 0, espera = 0, p = this.escreve(), { nova, igual } = {}) {
    const velha = this.letras; if (calmo()) ms = espera = 0; for (const e of this.camadas) if (e !== velha && e !== nova) e.remove(); this.obra = null; this.ditos = p.ditos; this.frases = p.frases;
    if (!nova) { nova = this.camada(this.kB); nova.append(p.m); velha.before(nova); }
    velha.removeAttribute('id'); velha.classList.add('lq-fora'); nova.classList.remove('lq-fora'); nova.id = 'lequeLetras'; nova.style.opacity = ''; this.letras = nova; this.camadas = [nova];
    if (!igual) this.marcas.replaceChildren(...p.marcas); if (!ms) { velha.remove(); return; }
    const tira = () => { velha.remove(); this.camadas = this.camadas.filter(e => e !== velha); }, de = igual ? .4 : 0; this.camadas.push(velha);
    if (igual) { for (const e of $$('.letreiro,.selos,.miolo', velha)) e.remove(); for (const e of $$('[data-de]', velha)) if (!igual(+e.dataset.de)) e.remove(); }
    else velha.animate([{ opacity: getComputedStyle(velha).opacity }, { opacity: 0 }], { duration: Math.min(ms, 160), easing: 'ease-out', fill: 'forwards' }).finished.then(tira, tira);
    // mola, e não animate(): quando uma animação de opacidade acaba, o Safari mede a letra de novo, no tamanho do meio do zoom
    nova.style.opacity = de; this.mL?.para(); const m = this.mL = new Mola({ valor: de, resposta: ms / 1000, aoMudar: v => { nova.style.opacity = Math.min(1, v); }, aoParar: () => { if (igual) tira(); } }); if (espera) setTimeout(() => { if (this.mL === m) m.vai(1); }, espera); else m.vai(1);
  },
  get g() { const a = this.mundo, b = this.letras; return a && { getBoundingClientRect() { const p = a.getBoundingClientRect(), q = b.firstElementChild?.getBoundingClientRect() || p, x = Math.min(p.left, q.left), y = Math.min(p.top, q.top), r = Math.max(p.right, q.right), t = Math.max(p.bottom, q.bottom); return { left: x, top: y, right: r, bottom: t, x, y, width: r - x, height: t - y }; } }; }, // o contorno do desenho inteiro, para a imagem salva

  /* Na primeira vez, em janela baixa, começa com menos gerações para os nomes caberem. "Todas" mostra o resto */
  quantas() {
    if (this.quer || celular()) return;
    const max = estado.geracoes; for (let g = max; g >= 6; g--) {
      estado.geracoes = g; const l = [...this.calcula()].filter(([p]) => p !== this.raiz && this.C.get(p).tipo === 'pessoa');
      if (l.filter(([p, z]) => !(this.cabeTexto(p, z, 1)?.f > 9.5)).length <= l.length * .2) return;
    }
  },

  /* ---- Desenho. jeito: 'sobe' (o leque se abre do centro), 'muda' (cada fatia anda de onde está para o lugar novo) ou nada ---- */
  desenha(jeito) {
    if (calmo()) jeito = null;
    this.quantas();
    const velho = this.ondeEstao(), vR = this.raizFeita, vA = this.aneis, vG = this.G, vL = [90 - this.abre / 2, 90 + this.abre / 2], novo = this.calcula(), r = this.raiz; this.geo = novo; this.raizFeita = r;
    if (jeito === 'muda' && !velho.size) jeito = null;
    relogio.desliga(this.passo); this.andando = null; this.moldura(); const k = this.kB = this.vista.k; this.veste(this.svg, k); this.veste(this.luz, k);
    this.fundos(); this.celas.replaceChildren();
    const itens = [], ponte = jeito === 'muda' ? this.ponte(velho, novo, vR, r, vA, vG, vL) : null, foco = novo.has(estado.sel) ? estado.sel : r;
    for (const [pos, z] of [...novo].sort((a, b) => (this.C.get(b[0]).tipo === 'falta') - (this.C.get(a[0]).tipo === 'falta') || ger(a[0]) - ger(b[0]) || b[1].a0 - a[1].a0)) {
      const c = this.C.get(pos), e = S('g', { class: 'cel' + (c.tipo === 'falta' ? ' lac' : ''), 'data-pos': pos, 'data-dois': c.dois }), p = this.casa(pos); e.append(p); this.celas.append(e);
      if (c.tipo === 'vazia') e.setAttribute('aria-hidden', 'true'); else { e.setAttribute('role', 'button'); e.setAttribute('tabindex', pos === foco ? 0 : -1); e.setAttribute('aria-label', c.tipo === 'falta' ? this.pergunta(pos)[0] : rotuloFala(pos)); }
      const de = jeito === 'sobe' ? { a0: 90, a1: 90, r0: z.r0 * .8, r1: z.r0 * .8, e0: 0, e1: 0 } : ponte && (velho.get(pos)?.z || ponte.chega(pos, z)); itens.push({ pos, z, p, de, v: velho.get(pos)?.v, at: jeito === 'sobe' ? Math.max(0, this.rel(pos) - 2) * Math.min(.045, .3 / this.G) : 0 });
    }
    if (ponte) for (const [pos, { z, v }] of velho) if (!novo.has(pos) && ponte.tipos.get(pos) === 'pessoa') { const p = S('path', { class: `casa t${ramo(pos)} n-${nivel(pos)}` }); this.celas.prepend(p); itens.push({ pos, z: ponte.vai(pos, z), p, de: z, v, some: true }); }
    this.volta1(); this.botoesG(); if (estado.modo === 'leque') legenda();
    const ms = jeito === 'sobe' ? 340 : jeito ? 240 : 0, espera = jeito === 'sobe' ? 400 : !jeito || vR === r ? 0 : 330; this.trocaLetras(ms, espera); this.move(this.vista.x, this.vista.y, k);
    if (jeito) this.marcas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, delay: espera, easing: 'ease-out', fill: 'backwards' }); // letra e bandeira só entram com a fatia quase no lugar
    if (jeito) this.anda(itens, jeito === 'sobe' ? .34 : .42); else for (const i of itens) i.p.setAttribute('d', this.setor(i.z));
    this.refazLuz(); if (estado.sel || this.alvo) this.acende(estado.sel || 0);
  },
  casa(pos) {
    const c = this.C.get(pos), r = pos === this.raiz; if (c.tipo === 'falta') return S('path', { class: 'casa n-falta', style: `fill:url(#lqv${ramo(pos >>> 1)}-${this.rel(pos)})` });
    return S('path', { class: `casa t${ramo(pos)} ${r ? 'disco' : 'n-' + (c.tipo === 'pessoa' ? c.nivel : c.tipo)}${c.tipo === 'pessoa' && esperaDe(pos).length ? ' esp' : ''}` });
  },
  /* As linhas de cada geração e o tom que se perde para fora, onde a família ainda não é conhecida */
  fundos() {
    const A0 = 90 - this.abre / 2, A1 = 90 + this.abre / 2, ex = r => Math.asin(this.risca2 / r) / RAD, d = []; this.guias.replaceChildren(); this.defs.replaceChildren();
    for (let g = 2; g <= this.G; g++) { const r = this.aneis[g][1]; d.push(this.arco(r, 90 + ex(r), A1), this.arco(r, A0, 90 - ex(r))); }
    this.guias.append(S('path', { class: 'guia', d: d.join('') }));
    for (const id of new Set([...this.C.values()].filter(c => c.tipo === 'falta').map(c => `${ramo(c.pos >>> 1)}-${this.rel(c.pos)}`))) {
      const [t, g] = id.split('-').map(Number), r0 = this.aneis[g][0], r1 = Math.min(this.aneis[g][1], r0 + LEQ.falta), cor = (o, a) => S('stop', { offset: n2(o * 1000) / 1000, 'stop-color': 'currentColor', 'stop-opacity': a });
      for (const b of ['lqv', 'lqb']) this.defs.append(S('radialGradient', { id: b + id, class: `${b} t${t}`, gradientUnits: 'userSpaceOnUse', cx: 0, cy: 0, r: n2(r1) }, cor(r0 / r1, .95), cor((r0 + (r1 - r0) * .55) / r1, .5), cor(1, 0)));
    }
  },

  /* ---- Movimento das fatias: uma mola para cada medida de cada fatia. Mudar de ideia no meio continua de onde elas estão, com a velocidade que tinham ---- */
  anda(itens, resposta) {
    const W = forcaDe(resposta), M = ['a0', 'a1', 'r0', 'r1', 'e0', 'e1'], base = relogio.base(), dura = resposta * 1.62 + Math.max(...itens.map(i => i.at || 0)); let t0 = null;
    this.andando = { itens, em(i, s) { const z = {}, v = {}; s = Math.max(0, s - (i.at || 0)); for (const m of M) { const [d, q] = oscila(i.de[m] - i.z[m], i.v?.[m] || 0, W, 1, s); z[m] = i.z[m] + d; v[m] = q; } return { z, v }; }, s: 0 };
    const A = this.andando; this.svg.classList.add('abrindo');
    this.passo = t => {
      t0 ??= relogio.inicio(base, t); A.s = (t - t0) / 1000; const fim = A.s >= dura;
      for (const i of itens) { if (fim && i.some) i.p.remove(); else i.p.setAttribute('d', this.setor(fim ? i.z : A.em(i, A.s).z)); }
      if (fim) { this.andando = null; this.svg.classList.remove('abrindo'); } return !fim;
    };
    for (const i of itens) i.p.setAttribute('d', this.setor(i.de)); relogio.liga(this.passo);
  },
  ondeEstao() { const A = this.andando; return new Map(A ? A.itens.filter(i => !i.some).map(i => [i.pos, A.em(i, A.s)]) : [...this.geo].map(([p, z]) => [p, { z, v: null }])); },
  /* De onde vem quem chega e para onde vai quem sai */
  ponte(velho, novo, a, b, vA, vG, vL) {
    const tipos = new Map([...velho.keys()].map(p => [p, PES.has(p) && !FORA.has(p) ? 'pessoa' : 'falta'])), L = [90 - this.abre / 2, 90 + this.abre / 2];
    const re = (x, [i, j], [m, n]) => m + (n - m) * Math.max(0, Math.min(1, (x - i) / (j - i || 1)));
    const anel = (g, An, Gn) => g < 1 ? [0, 0] : g > Gn ? [An[Gn][1], An[Gn][1]] : An[g];
    const some = z => ({ ...z, r1: z.r0 });
    const beira = (p, z) => { const q = velho.get(p >>> 1)?.z; return q ? { ...z, a0: q.a0 + (q.a1 - q.a0) * (p % 2 ? 0 : .5), a1: q.a0 + (q.a1 - q.a0) * (p % 2 ? .5 : 1), r0: q.r1, r1: q.r1 } : { ...z, r0: this.R, r1: this.R }; }; // brota da beira de quem já estava
    if (a === b) return { tipos, chega: beira, vai: (p, z) => { const q = novo.get(p >>> 1); return q ? { ...z, a0: q.a0 + (q.a1 - q.a0) * (p % 2 ? 0 : .5), a1: q.a0 + (q.a1 - q.a0) * (p % 2 ? .5 : 1), r0: q.r1, r1: q.r1 } : { ...z, r0: this.R, r1: this.R }; } };
    const passa = (z, de, para, raios) => ({ a0: re(z.a0, de, para), a1: re(z.a1, de, para), r0: raios[0], r1: raios[1], e0: 0, e1: 0 });
    const vb = velho.get(b)?.z, na = novo.get(a);
    if (vb) { const I = [vb.a0, vb.a1]; // para fora: a pessoa vira o centro
      return { tipos, chega: (p, z) => passa(z, L, I, anel(ger(p) - ger(a) + 1, vA, vG)), vai: (p, z) => passa(z, I, L, anel(ger(p) - ger(b) + 1, this.aneis, this.G)) }; }
    if (na) { const I = [na.a0, na.a1]; // para dentro: o centro volta para o lugar dele no anel
      return { tipos, chega: (p, z) => passa(z, I, vL, anel(ger(p) - ger(a) + 1, vA, vG)), vai: (p, z) => passa(z, vL, I, anel(ger(p) - ger(b) + 1, this.aneis, this.G)) }; }
    return { tipos, chega: (p, z) => some(z), vai: (p, z) => some(z) };
  },

  /* ---- Tela ---- */
  cabe(ms) {
    const { w, h } = this.vista.tamanho(), l = this.trazendo ? this.livre() : areaLivre(w, h), V = this.vista, W = l.r - l.l, H = l.b - l.t, R = this.R, s = Math.sin(this.abre / 2 * RAD) * R; let k, x, y;
    if (this.deitado) { k = Math.min(1, W / (R + 20), H / (2 * s + this.topo + 22)); x = l.l + Math.max(10, (W - R * k) / 2.4); y = l.t + this.topo + (H - this.topo - 10) / 2; }
    else { k = Math.min(1, W / (2 * R + 20), H / (R + this.base + this.topo)); x = (l.l + l.r) / 2; y = l.t + (H + (R + this.topo - this.base) * k) / 2; if (k < 1) y = Math.min(y, l.b - this.base); }
    const k0 = V.k; V.tocado = false; V.vai(x, y, k, ms); if (ms !== 0 && V.k !== k0) this.surge(); this.botoesG();
  },
  /* Com menos movimento, o leque já está no lugar novo: ele só acende de leve, uma vez */
  surge() { if (calmo()) for (const e of [this.svg, this.letras]) e.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' }); },
  inicio(ms) { this.cabe(ms); },
  sai() { this.ult = null; this.sobre = 0; this.apagaJa(); this.bAbre.hidden = true; },
  redimensiona() { this.desenha(); if (!this.vista.tocado) this.cabe(0); else this.vista.poe(); },
  refaz() { if (estado.modo !== 'leque' || estado.aba !== 'arvore') { this.obra = null; this.geo = new Map(); this.letras.replaceChildren(); for (const e of this.camadas) if (e !== this.letras) e.remove(); this.camadas = this.camadas.filter(e => e === this.letras); this.limpaLuz(); } }, // fora da vista não sobra nome escrito
  /* O botão de abrir o leque nesta pessoa mora na ficha dela: em cima do desenho, taparia um nome */
  botaoPoe() {
    if (painel.hidden) return; const b = this.bAbre, q = estado.sel, onde = $('.acoesF', painel); b.hidden = !(q && onde && estado.modo === 'leque' && !estado.irm && !estado.gente && !estado.falta && q !== this.raiz && this.C.has(q) && this.temPais(q));
    if (b.hidden) b.remove(); else if (b.nextSibling !== onde) onde.before(b);
  },
  botoesG() { // o contador fala do leque que está aberto agora
    if (estado.modo !== 'leque') return;
    $('#gNum').textContent = `${this.G} ${this.G > 1 ? 'gerações' : 'geração'}`; $('#gMenos').disabled = this.G <= 3; $('#gMais').disabled = $('#gTodas').disabled = this.G >= this.fundoR;
  },

  /* ---- Acender a pessoa e o caminho dela até o centro ---- */
  acende(pos) {
    const tipo = q => this.C.get(q)?.tipo, at = document.activeElement, foco = this.svg.contains(at) && (this.tecla || at.matches(':focus-visible')) && at.closest('.cel'), pf = foco ? +foco.dataset.pos : 0, lac = tipo(this.sobre) === 'falta' ? this.sobre : tipo(pos) === 'falta' ? pos : 0, l = lac ? [lac] : []; if (lac) pos = lac >>> 1;
    if (tipo(pos) === 'pessoa' && (pos !== this.raiz || lac)) for (let q = pos; q >= this.raiz && this.dentro(q); q >>>= 1) l.push(q);
    this.alvo = l[0] || 0; this.botaoPoe(); if (!this.vb) return; this.celas.querySelector(`[data-pos="${this.raiz}"]`)?.classList.toggle('foco', pf === this.raiz);
    if (l.length) for (const [q, n] of this.acesas) if (!l.includes(q)) { this.acesas.delete(q); n.m?.para(); if (calmo()) n.e.remove(); else n.e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: 'forwards' }).finished.then(() => n.e.remove(), () => {}); }
    let nova = false; if (l.length) this.luz.toggleAttribute('hidden', false);
    l.forEach((q, i) => { if (!this.acesas.has(q)) { this.acendeUma(q, i); nova = true; } const n = this.acesas.get(q); n.e.classList.toggle('alvo', !i); n.e.classList.toggle('foco', q === pf); if (!i) this.luz.append(n.e); this.ergue(n, i ? 0 : 1); });
    if (nova) { this.luz.style.opacity ||= 0; this.medeLuz(); }
    this.luzM.vai(l.length ? 1 : 0); this.veuM.vai(!l.length ? 0 : estado.sel && !painel.hidden ? 1 : .55);
  },
  apagaJa() { this.alvo = 0; this.luzM.poe(0); this.veuM.poe(0); },
  /* O Safari mede a letra no tamanho em que a camada está. Para não sair mais larga no meio de um zoom, ela é medida com a camada parada.
     PARADA não é "none": passar de sem transformação para com transformação faz medir de novo, no tamanho errado */
  medeLuz() { const e = this.luz, tr = e.style.transform; if (!tr.includes('scale')) return; e.style.transform = PARADA; e.getBoundingClientRect(); e.style.transform = tr; },
  acendeUma(pos, i) {
    const e = S('g', { class: 'lz' + (this.C.get(pos).tipo === 'falta' ? ' lac' : '') }), n = { e, z: this.geo.get(pos), ps: [] }, t = pos === this.raiz ? [this.letras.querySelector('.miolo')] : [this.marcas.querySelector(`[data-band="${pos}"]`), ...$$(`[data-de="${pos}"],[data-selo="${pos}"]`, this.letras)]; this.acesas.set(pos, n);
    n.ps = pos === this.raiz ? [] : this.C.get(pos).tipo === 'falta' ? [S('path', { class: 'tom', style: `fill:url(#lqb${ramo(pos >>> 1)}-${this.rel(pos)})` })] : [S('path', { class: 'chao' }), this.casa(pos), S('path', { class: `brilho t${ramo(pos)}` })]; e.append(...n.ps);
    for (const x of t) if (x) { const c = x.cloneNode(true); for (const y of [c, ...c.querySelectorAll('[data-bandeira]')]) y.removeAttribute('data-bandeira'); for (const y of c.querySelectorAll('[id]')) { const id = 'z' + y.id; c.querySelectorAll(`[href="#${y.id}"]`).forEach(h => h.setAttribute('href', '#' + id)); y.id = id; } e.append(c); }
    this.luz.prepend(e); n.v = 0; this.pintaLuz(n);
    if (!calmo() && this.luzM.valor > .02) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130, delay: Math.min(i, 8) * 18, fill: 'backwards', easing: 'ease-out' });
  },
  pintaLuz(n) { const d = this.setor(n.z, { ins: -2.6 * n.v / this.kB, c: 5 + n.v / this.kB }); for (const p of n.ps) p.setAttribute('d', d); },
  ergue(n, ate) { if (!n.ps.length) return; n.m ||= new Mola({ valor: n.v, resposta: .22, aoMudar: v => { n.v = v; this.pintaLuz(n); } }); if (n.m.alvo !== ate) n.m.vai(ate); },
  aperta(pos, sim) { const n = this.acesas.get(pos || this.apertada); this.apertada = sim ? pos : 0; if (n) this.ergue(n, sim ? .25 : n.e.classList.contains('alvo') ? 1 : 0); },
  limpaLuz() { for (const n of this.acesas.values()) n.m?.para(); this.acesas.clear(); this.luz.replaceChildren(); },
  refazLuz() { const p = this.alvo; this.limpaLuz(); if (p && this.C.has(p) && this.luzM.alvo) { this.acende(p); for (const n of this.acesas.values()) if (n.m) n.m.poe(n.m.alvo); } else this.apagaJa(); },

  /* ---- Ver o leque a partir de outra pessoa, e voltar ---- */
  alterna(pos) { if (pos !== this.raiz && this.temPais(pos)) this.abreDe(pos, true); },
  abreDe(pos, foco) {
    if (pos === this.raiz || !PES.has(pos) || !this.temPais(pos)) return;
    escondeDica(); this.sobre = 0; if (!painel.hidden) fechaPainel(); estado.sel = null; this.apagaJa();
    if (this.raiz === 1) this.quer1 = this.quer; // na volta, o primeiro leque abre com as mesmas gerações
    if (pos === 1 && this.quer1) this.quer = estado.geracoes = this.mostradas = this.quer1;
    this.raiz = pos; this.desenha('muda'); this.cabe(calmo() ? 0 : 520);
    avisa(`O leque agora abre em ${nome(pos)}.`);
    if (foco) this.celas.querySelector(`[data-pos="${pos}"]`)?.focus({ preventScroll: true });
  },
  volta1() {
    const r = this.raiz, e = this.volta; e.hidden = r === 1; if (r === 1) { e.replaceChildren(); return; }
    const c = [...caminho(r), 1].reverse(), curto = q => estado.esconder && VIVOS.has(q) ? ESCONDIDO : primeiro(q), diz = q => esc(curto(q) + (c.some(x => x !== q && curto(x) === curto(q)) && q > 1 ? ', ' + grau(q) : ''));
    e.innerHTML = `<button type="button" class="vd volta-l" data-raiz="1" aria-label="${semRaiz() ? 'Voltar para o começo' : `Voltar para ${esc(primeiro(1))}`}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m14.500 5.500-6.500 6.500 6.500 6.500"/></svg>${semRaiz() ? 'Voltar para o começo' : `Voltar para ${esc(primeiro(1))}`}</button><ol>${c.slice(1).map(q => q === r ? `<li aria-current="true">${diz(q)}</li>` : `<li><button type="button" data-raiz="${q}" aria-label="Ver o leque a partir de ${esc(nome(q))}">${diz(q)}</button></li>`).join('')}</ol>`;
    requestAnimationFrame(() => { const o = $('ol', e); if (o) o.scrollLeft = 1e4; });
  },

  /* ---- Levar a tela até a pessoa ---- */
  onde(pos) { const z = this.geo.get(pos); if (!z) return null; const [x, y] = pos === this.raiz ? this.pt(z.r1 * .45, 90) : this.pt((z.r0 + z.r1) / 2, this.meio(z)); return { x, y, w: (z.r1 - z.r0) / 2, minK: 1 }; },
  /* Com a ficha dela aberta, a fatia sai de baixo da ficha. Só vem para perto quem ainda não se lê. Andando pelas setas, a tela só se mexe se for preciso */
  traz(pos, perto) {
    this.trazendo = false; const o = this.onde(pos), V = this.vista; if (!o) return; if (this.C.get(pos)?.tipo === 'falta') perto = false;
    const { w, h } = V.tamanho(), l = areaLivre(w, h), seLe = (this.ditos.get(pos) || 0) * V.k / this.kB >= (celular() ? 11.9 : 10.9);
    const W = l.r - l.l, H = l.b - l.t, z = this.geo.get(pos), perto1 = perto || !seLe && estado.sel === pos && !painel.hidden; let k = V.k;
    if (perto1 && pos !== this.raiz) { const t = z.r1 - z.r0, L = (z.a1 - z.a0) * RAD * (z.r0 + z.r1) / 2; k = Math.max(k, Math.min(celular() ? 2.2 : 1.9, Math.min(W, H) * .4 / Math.hypot(t, Math.min(L, t * 1.6)))); if (k < V.k * 1.06) k = V.k; }
    const f = Math.min((o.w + 34) * k, W / 2, H / 2), mx = (l.l + l.r) / 2, my = (l.t + l.b) / 2, px = V.x + o.x * k, py = V.y + o.y * k, aperta = (v, a, b) => Math.max(a, Math.min(b, v)); let x = V.x, y = V.y;
    if (k !== V.k) { x = mx - o.x * k; y = my - o.y * k; if (!this.deitado) { const s = l.b - this.base; if (y < s) y = Math.min(s, y + (my - l.t) * .3); } }
    else { x += aperta(px, l.l + f, l.r - f) - px; y += aperta(py, l.t + f, l.b - f) - py; }
    if (Math.abs(x - V.x) + Math.abs(y - V.y) < 2 && k === V.k) return;
    V.vai(x, y, k, 460); this.surge();
  },
  mostra(pos) { // garante que a pessoa está no desenho
    if (this.dentro(pos) && this.rel(pos) <= this.G) return false;
    this.trazendo = true;
    if (celular()) { this.quer = Math.max(3, this.quer || 5); this.raiz = ger(pos) <= this.quer ? 1 : pos >>> 3; estado.geracoes = this.mostradas = this.quer; }
    else { if (!this.dentro(pos)) this.raiz = 1; this.quer = Math.max(this.quer, this.rel(pos)); estado.geracoes = this.mostradas = this.quer; }
    return true;
  },
  vizinho(pos, d) {
    const l = [...this.C.values()].filter(c => c.tipo === 'pessoa' && ger(c.pos) === ger(pos)).map(c => c.pos).sort((a, b) => a - b);
    return l[l.indexOf(pos) + d];
  },

  /* Onde cada pessoa está na tela, para o voo entre as vistas: um quadrado que cabe dentro da fatia, só de quem está à vista */
  pontos() {
    const m = new Map(), q = $('#quadro').getBoundingClientRect(), V = this.vista;
    for (const [pos, z] of this.geo) {
      if (this.C.get(pos)?.tipo !== 'pessoa') continue; const r = pos === this.raiz, o = this.onde(pos), l = (r ? z.r1 * .5 : Math.min(z.r1 - z.r0, (z.a1 - z.a0) * RAD * (z.r0 + z.r1) / 2 - z.e0 - z.e1) * .74) * V.k, x = q.left + V.x + o.x * V.k - l / 2, y = q.top + V.y + o.y * V.k - l / 2;
      if (l > 0 && x + l > q.left && x < q.right && y + l > q.top && y < q.bottom) m.set('p' + pos, { x, y, w: l, h: l, r: l * .3, cor: 't' + ramo(pos) });
    }
    return m;
  },

  legenda() {
    const li = ['provado', 'certo', 'provavel', 'familia', ...(estado.pistas ? ['pista'] : []), 'falta'].map(n => `<li>${casaPequena(n, 4)}${NIVEIS[n].rot}</li>`).join('');
    return `<ul>${li}${legendaEspera()}${this.G < this.fundoR ? '<li><svg class="casaL t4 segue" viewBox="0 0 30 20" aria-hidden="true"><circle cx="9" cy="10" r="1.8"/><circle cx="15" cy="10" r="1.8"/><circle cx="21" cy="10" r="1.8"/></svg>A família continua</li>' : ''}</ul>${this.deitado || ger(this.raiz) > 2 ? `<ul class="tint">${(ger(this.raiz) < 3 ? RAMOS_SIM.filter(r => this.dentro(r) || ger(this.raiz) < 3 && this.C.has(r)) : [ramo(this.raiz)]).map(r => `<li class="t${r}"><i></i>${esc(RAMOS[r].nome)}</li>`).join('')}</ul>` : ''}`;
  }
};
