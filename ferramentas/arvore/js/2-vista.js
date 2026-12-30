/* Arrastar, zoom com roda, com dois dedos e com botões. Serve para o leque, a árvore, o mapa e as fotos.
   Com o dedo na tela, o desenho é o dedo. Solto, a física termina: desliza, encosta na borda e volta com mola. Tudo pode ser pego no meio.
   No trackpad, dois dedos arrastam e a pinça dá zoom. A roda de um mouse comum dá zoom.

   Quem usa: x, y, k (onde está), tocado, caixa, margem, kCabe, raf (diferente de zero enquanto anda), meta (para onde vai), arrastou,
   vai(x, y, k, ms), zoom(f, cx, cy), poe(), cabe(ms), alvo(caixa, margem, kmax), para(), tamanho().
   Quem herda e troca o poe() continua mandando nos limites, sem a borda elástica. Para ter a borda elástica, troque limites(k) em vez de poe(). */
const FREIO = .997; // quanto sobra da velocidade a cada milésimo depois de soltar
const DE_TOCAR = '[data-pos],[data-irm],[data-seta],[data-pilula],[data-l],[data-r],[data-arco],button,a,input,select';

class Vista {
  constructor(palco, aplica, { min = .05, max = 12, aoMudar } = {}) {
    Object.assign(this, { palco, aplica, min, max, aoMudar, x: 0, y: 0, k: 1, tocado: false, caixa: null, margem: null, raf: 0, meta: null });
    this.dedos = new Map(); this.arrastou = false; this.rastro = new Rastro(); this.mov = null; this.surdo = 0;
    this.mole = this.poe === Vista.prototype.poe; this.passo = t => this.tique(t);
    this.ouveRoda(); this.ouveDedos();
    // um arrasto não pode virar clique, nem o toque que só parou o desenho
    palco.addEventListener('click', e => { if (this.arrastou || performance.now() < this.surdo) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }

  /* ---- Medidas e limites ---- */
  mede() { return { w: this.palco.clientWidth || this.palco.getBoundingClientRect().width, h: this.palco.clientHeight || this.palco.getBoundingClientRect().height }; }
  tamanho() { return this.med || this.mede(); }
  limites(k) { // até onde x e y podem ir: sempre sobra um pedaço à vista
    const c = this.caixa, { w, h } = this.tamanho(); if (!c || !w) return null;
    const f = Math.max(90, Math.min(w, h) * .2); return { x: [f - c.x1 * k, w - f - c.x0 * k], y: [f - c.y1 * k, h - f - c.y0 * k] };
  }
  dentro(x, y, k) { const l = this.limites(k); return l ? { x: Math.min(l.x[1], Math.max(l.x[0], x)), y: Math.min(l.y[1], Math.max(l.y[0], y)), k } : { x, y, k }; }
  pinta() { this.med ||= this.mede(); this.aplica(this.x, this.y, this.k); this.aoMudar && this.aoMudar(this); this.med = null; } // a tela é medida uma vez só, antes de mexer nela
  poe() { this.med = this.mede(); Object.assign(this, this.dentro(this.x, this.y, this.k)); this.pinta(); }
  aperta(k) { return Math.max(Math.min(this.min, this.k), Math.min(Math.max(this.max, this.k), k)); }

  /* ---- O que anda sozinho. `f(s)` diz onde a vista está s segundos depois; `dura` é quando termina ---- */
  move(tipo, f, dura, op) { this.para(); this.mov = { tipo, f, dura, base: relogio.base(), t0: null, ...op }; this.raf = -1; relogio.liga(this.passo); }
  tique(t) {
    const m = this.mov; if (!m) return false;
    if (m.u && (m.u[0] !== this.x || m.u[1] !== this.y || m.u[2] !== this.k)) { this.para(); return false; } // outra parte da página pôs a vista em outro lugar: vale ela
    m.t0 ??= relogio.inicio(m.base, t); m.s = (t - m.t0) / 1000;
    const fim = m.s >= m.dura; [this.x, this.y, this.k] = fim && m.fica || m.f(m.s);
    if (fim) { this.mov = this.meta = null; this.raf = 0; }
    if (this.mole && !m.preso && !fim) this.pinta(); else this.poe();
    m.u = [this.x, this.y, this.k]; return !!this.mov;
  }
  /* A velocidade de agora: x e y em pontos por segundo, z no expoente do zoom */
  ritmo() {
    const m = this.mov; if (!m?.s) return { x: 0, y: 0, z: 0 };
    const h = Math.min(.004, m.s), a = m.f(m.s), b = m.f(m.s - h); return { x: (a[0] - b[0]) / h, y: (a[1] - b[1]) / h, z: Math.log(a[2] / b[2]) / h };
  }
  para() { relogio.desliga(this.passo); if (this.raf > 0) cancelAnimationFrame(this.raf); this.raf = 0; this.mov = this.meta = null; clearTimeout(this.tR); }

  /* Vai até um lugar. O caminho é um zoom em volta do ponto que não se mexe; a velocidade que já havia se soma e some aos poucos. */
  vai(x, y, k, ms = 420) {
    const v = this.ritmo(), x0 = this.x, y0 = this.y, k0 = this.k; this.para(); if (this.mole) ({ x, y, k } = this.dentro(x, y, k));
    if (calmo() || !ms || !this.tamanho().w) { this.x = x; this.y = y; this.k = k; this.poe(); return; }
    const W = forcaDe(ms / 1000 * .92), r = Math.log(k / k0), zoom = Math.abs(k - k0) > k0 * 1e-4, longe = Math.abs(x - x0) + Math.abs(y - y0) + Math.abs(r) * 900 + (Math.abs(v.x) + Math.abs(v.y) + Math.abs(v.z) * 900) / W;
    if (longe < .2) { this.x = x; this.y = y; this.k = k; this.poe(); return; }
    this.move('vai', s => {
      const e = 1 - oscila(1, 0, W, 1, s)[0], resto = s * Math.exp(-W * s), q = k0 * Math.exp(r * e), u = zoom ? (q - k0) / (k - k0) : e;
      return [x0 + (x - x0) * u + v.x * resto, y0 + (y - y0) * u + v.y * resto, q * Math.exp(v.z * resto)];
    }, this.demora(longe, W), { fica: [x, y, k] });
    this.meta = { x, y, k };
  }
  demora(d, W) { return (Math.log(Math.max(1, d / .3)) + 2.6) / W; } // até faltar menos de um terço de ponto

  /* Depois de soltar: cada eixo desliza por conta própria. Se passa da borda, a mola traz de volta */
  desliza(vx, vy) {
    const { w, h } = this.tamanho(), l = this.limites(this.k), c = this.caixa, k = this.k;
    const eixo = (p, v, lim, meio, a, b) => {
      if (!lim) return this.deriva(p, v, -1e9, 1e9);
      // o arremesso não leva a árvore embora: ela para quando a beira chega ao meio da tela
      const fora = p < lim[0] || p > lim[1]; return this.deriva(p, v, fora ? lim[0] : Math.max(lim[0], Math.min(p, meio - b * k)), fora ? lim[1] : Math.min(lim[1], Math.max(p, meio - a * k)));
    };
    const X = eixo(this.x, vx, l?.x, w / 2, c?.x0, c?.x1), Y = eixo(this.y, vy, l?.y, h / 2, c?.y0, c?.y1), ate = Math.max(X.ate, Y.ate);
    if (ate > 0) this.move('solto', s => [X.f(Math.min(s, X.ate)), Y.f(Math.min(s, Y.ate)), k], ate);
  }
  deriva(p, v, lo, hi) {
    const T = -.001 / Math.log(FREIO), W = forcaDe(.42), anda = s => p + v * T * (1 - Math.exp(-s / T)), fim = p + v * T;
    if (p < lo || p > hi) { const a = p < lo ? lo : hi; return { f: s => a + oscila(p - a, v, W, 1, s)[0], ate: this.demora(Math.abs(p - a) + Math.abs(v) / W, W) }; }
    if (Math.abs(v) < 40) return { f: () => p, ate: 0 };
    if (fim >= lo && fim <= hi) return { f: anda, ate: T * Math.log(Math.abs(v) / 14) };
    const a = fim < lo ? lo : hi, tb = -T * Math.log(Math.max(1e-6, 1 - (a - p) / (v * T))), vb = v * Math.exp(-tb / T);
    return { f: s => s < tb ? anda(s) : a + oscila(0, vb, W, 1, s - tb)[0], ate: tb + this.demora(Math.abs(vb) / W, W) };
  }
  /* Parou fora do lugar? Volta. */
  acomoda() {
    const { w, h } = this.tamanho(), k = this.elasK ? Math.max(this.faixa[0], Math.min(this.faixa[1], this.k)) : this.k;
    if (k !== this.k) { const [cx, cy] = this.centro || [w / 2, h / 2], g = k / this.k; this.elasK = false; this.vai(cx - (cx - this.x) * g, cy - (cy - this.y) * g, k, 320); return; }
    const d = this.dentro(this.x, this.y, this.k); if (d.x === this.x && d.y === this.y) return;
    if (calmo() || !this.mole) this.poe(); else this.desliza(0, 0);
  }
  estica(v, l, t) { if (!l) return v; return calmo() ? Math.max(l[0], Math.min(l[1], v)) : v < l[0] ? l[0] - elastico(l[0] - v, t) : v > l[1] ? l[1] + elastico(v - l[1], t) : v; }
  desestica(v, l, t) { // o contrário: onde o dedo teria de estar para o desenho estar aqui
    if (!l || v >= l[0] && v <= l[1]) return v; const o = Math.min(v < l[0] ? l[0] - v : v - l[1], t * .95), s = o * t / (.55 * (t - o)); return v < l[0] ? l[0] - s : l[1] + s;
  }

  /* ---- Zoom ---- */
  zoom(f, cx, cy) {
    const { w, h } = this.tamanho(), solto = cx == null; cx ??= w / 2; cy ??= h / 2;
    const de = solto && this.meta?.k || this.k, k = this.aperta(de * f), g = k / this.k, x = cx - (cx - this.x) * g, y = cy - (cy - this.y) * g;
    if (solto) { this.vai(x, y, k, 260); return; } // veio de um botão
    this.para(); this.x = x; this.y = y; this.k = k; this.poe();
  }
  /* A roda do mouse anda aos trancos. O zoom persegue a soma deles, preso ao ponteiro. */
  roda(dz, cx, cy) {
    const m = this.mov?.tipo === 'roda' ? this.mov : null, v = m ? this.ritmo().z : 0, z0 = Math.log(this.k), a = Math.log(this.aperta(Math.exp((m ? m.alvo : z0) + dz)));
    if (calmo()) { this.zoom(Math.exp(a - z0), cx, cy); return; }
    const px = (cx - this.x) / this.k, py = (cy - this.y) / this.k, W = forcaDe(.26), f = s => { const k = Math.exp(a + oscila(z0 - a, v, W, 1, s)[0]); return [cx - px * k, cy - py * k, k]; };
    this.move('roda', f, this.demora(Math.abs(a - z0) * 900, W), { alvo: a, preso: true });
  }
  /* Dente de roda ou trackpad? O navegador não conta. O trackpad manda passos pequenos, inteiros e também de lado; a roda, saltos. */
  dente(e) {
    const d = Math.abs(e.deltaY), n = Math.abs(e.wheelDeltaY || 0);
    if (e.deltaMode) return true; if (e.ctrlKey) return d >= 40; if (e.deltaX) return false;
    return n > 0 && n % 120 === 0 && Math.abs(n - d * 3) > 1 || d >= 50 || 'GestureEvent' in window && !Number.isInteger(d);
  }
  ouveRoda() {
    const p = this.palco;
    p.addEventListener('wheel', e => {
      const passo = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 400 : 1; e.preventDefault(); if (this.gesto || this.dedos.size) return;
      const r = p.getBoundingClientRect(), cx = e.clientX - r.left, cy = e.clientY - r.top, novo = !(e.timeStamp - this.tW < 160); this.tW = e.timeStamp;
      if (novo || e.deltaX) this.eDente = this.dente(e); // decide no começo de cada gesto e não muda no meio
      escondeDica(); this.tocado = true; const dy = e.deltaY * passo;
      if (this.eDente) { if (dy) this.roda(-Math.sign(dy) * Math.max(.05, Math.min(.2, Math.abs(dy) * .0032)), cx, cy); }
      else if (e.ctrlKey || e.metaKey) this.zoom(Math.exp(-Math.max(-40, Math.min(40, dy)) * .012), cx, cy);
      else this.empurra(-e.deltaX * passo, -dy, novo);
    }, { passive: false });
    // a pinça do trackpad no Safari vem por outro caminho
    p.addEventListener('gesturestart', e => { e.preventDefault(); if (this.dedos.size) return; const r = p.getBoundingClientRect(); this.para(); escondeDica(); this.gesto = { cx: e.clientX - r.left, cy: e.clientY - r.top, x: this.x, y: this.y, k: this.k }; });
    p.addEventListener('gesturechange', e => { e.preventDefault(); const g = this.gesto; if (!g || !(e.scale > 0)) return; this.tocado = true; this.poeK(g.k * e.scale, g.cx, g.cy, g); });
    p.addEventListener('gestureend', e => { e.preventDefault(); if (this.gesto) { this.gesto = null; this.acomoda(); } });
  }
  /* Dois dedos no trackpad. Na borda, o empurrão que o Mac continua mandando depois que os dedos saíram não segura a volta */
  empurra(dx, dy, novo) {
    const n = Math.hypot(dx, dy), { w, h } = this.tamanho(), l = this.mole ? this.limites(this.k) : null;
    if (novo) this.cansou = this.queda = 0; this.queda = n < this.nU ? this.queda + 1 : n > this.nU ? 0 : this.queda; this.nU = n;
    const sobra = (x, y) => l ? Math.max(0, l.x[0] - x, x - l.x[1]) + Math.max(0, l.y[0] - y, y - l.y[1]) : 0, x = this.estica(this.desestica(this.x, l?.x, w) + dx, l?.x, w), y = this.estica(this.desestica(this.y, l?.y, h) + dy, l?.y, h), s = sobra(x, y);
    if (this.cansou && s >= sobra(this.x, this.y)) return;
    this.cansou = 0; this.para(); this.x = x; this.y = y;
    if (!l) { this.poe(); return; }
    this.pinta(); if (!s) return;
    if (this.queda >= 4) { this.cansou = 1; this.acomoda(); } else this.tR = setTimeout(() => { if (!this.dedos.size) this.acomoda(); }, 90);
  }
  /* Zoom com os dedos: passa um pouco do limite, com resistência */
  poeK(k, cx, cy, g) {
    if (this.mole && !calmo()) {
      if (!this.elasK) this.faixa = [Math.min(this.min, g.k), Math.max(this.max, g.k)];
      const [lo, hi] = this.faixa, f = k > hi ? hi * Math.exp(elastico(Math.log(k / hi), .6)) : k < lo ? lo * Math.exp(-elastico(Math.log(lo / k), .6)) : k;
      this.elasK = f !== k; k = f; this.centro = [cx, cy];
    }
    else k = this.aperta(k);
    const q = k / g.k; this.k = k; this.x = cx - (g.cx - g.x) * q; this.y = cy - (g.cy - g.y) * q;
    if (!this.mole) { this.poe(); return; }
    const l = this.limites(k), { w, h } = this.tamanho(); this.x = this.estica(this.x, l?.x, w); this.y = this.estica(this.y, l?.y, h); this.pinta();
  }

  /* ---- Dedos e mouse ---- */
  juntos() { const [a, b] = this.dedos.values(), r = this.quadro; return { cx: (b ? (a.x + b.x) / 2 : a.x) - r.left, cy: (b ? (a.y + b.y) / 2 : a.y) - r.top, q: b ? Math.hypot(a.x - b.x, a.y - b.y) || 1 : 1 }; }
  agarra() { // daqui em diante o desenho anda grudado nos dedos, a partir de onde está agora
    this.quadro = this.palco.getBoundingClientRect(); const l = this.mole ? this.limites(this.k) : null, { w, h } = this.tamanho();
    this.g = { ...this.juntos(), x: this.desestica(this.x, l?.x, w), y: this.desestica(this.y, l?.y, h), k: this.k }; this.u = [this.x, this.y, this.k];
  }
  segue(e) {
    if (this.u[0] !== this.x || this.u[1] !== this.y || this.u[2] !== this.k) this.agarra();
    const g = this.g, { cx, cy, q } = this.juntos(); this.tocado = true; this.rastro.poe(cx, cy, e.timeStamp);
    if (this.dedos.size > 1) this.poeK(g.k * q / g.q, cx, cy, g);
    else {
      const x = g.x + cx - g.cx, y = g.y + cy - g.cy, l = this.mole ? this.limites(this.k) : null, { w, h } = this.tamanho();
      this.x = this.estica(x, l?.x, w); this.y = this.estica(y, l?.y, h);
      if (l) this.pinta(); else { this.poe(); if (this.x !== x || this.y !== y) this.agarra(); }
    }
    this.u = [this.x, this.y, this.k];
  }
  ouveDedos() {
    const p = this.palco, prende = id => { try { p.setPointerCapture(id); } catch { /* o ponteiro já saiu */ } };
    const comeca = () => { this.arrastou = true; this.dedos.forEach((_, id) => prende(id)); p.classList.add('arrastando'); escondeDica(); this.agarra(); this.rastro.limpa(); };
    const solta = e => {
      if (!this.dedos.delete(e.pointerId)) return;
      if (this.dedos.size) { this.rastro.limpa(); this.agarra(); return; } // quem ficou continua arrastando, sem pulo
      removeEventListener('pointerup', solta); p.classList.remove('arrastando');
      if (this.arrastou) this.larga(e); else if (this.pegou) { this.surdo = performance.now() + (e.pointerType === 'touch' ? 380 : 30); this.acomoda(); }
      else if (!this.toque(e)) { const r = this.retoma; if (r) this.vai(r.x, r.y, r.k); else this.acomoda(); } // um toque no meio do caminho não deixa a vista pela metade
      this.retoma = null; setTimeout(() => { this.arrastou = false; }, 0);
    };
    p.addEventListener('pointerdown', e => {
      if (e.button > 0) return; const v = this.mov?.tipo === 'solto' ? this.ritmo() : null, meta = this.meta;
      this.para(); this.dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.dedos.size === 1) { this.ini = { x: e.clientX, y: e.clientY }; this.arrastou = false; this.pegou = !!v && Math.hypot(v.x, v.y) > 120; this.retoma = meta; addEventListener('pointerup', solta); }
      this.rastro.limpa(); this.agarra();
    });
    p.addEventListener('pointermove', e => {
      const d = this.dedos.get(e.pointerId); if (!d) return; d.x = e.clientX; d.y = e.clientY;
      if (!this.arrastou) {
        const n = Math.hypot(d.x - this.ini.x, d.y - this.ini.y), folga = e.pointerType === 'touch' ? 8 : 5; if (this.dedos.size === 1 && n < folga) return; comeca();
        if (this.dedos.size === 1) { this.g.cx -= (d.x - this.ini.x) * (1 - folga / n); this.g.cy -= (d.y - this.ini.y) * (1 - folga / n); } // só a folga se perde: o resto do primeiro passo conta
      }
      this.segue(e);
    });
    p.addEventListener('pointerup', solta); p.addEventListener('pointercancel', solta);
  }
  larga(e) {
    const v = e.type === 'pointercancel' || calmo() ? { x: 0, y: 0 } : this.rastro.velocidade(e.timeStamp), n = Math.hypot(v.x, v.y), f = Math.min(1, 5200 / (n || 1));
    if (this.elasK || n < 60) { this.acomoda(); return; }
    const { w, h } = this.tamanho(), l = this.mole ? this.limites(this.k) : null, freio = (p, q, t) => { if (!q || p >= q[0] && p <= q[1]) return 1; const o = Math.abs(this.desestica(p, q, t) - (p < q[0] ? q[0] : q[1])); return .55 * (t / (t + .55 * o)) ** 2; }; // na borda o desenho já andava menos que o dedo
    this.desliza(v.x * f * freio(this.x, l?.x, w), v.y * f * freio(this.y, l?.y, h));
  }
  /* Dois toques no vazio aproximam. Em cima de uma pessoa, o toque é dela. */
  toque(e) {
    const u = this.ult; this.ult = null; if (e.type === 'pointercancel' || e.target.closest?.(DE_TOCAR)) return false;
    if (!u || e.timeStamp - u.t > 320 || Math.hypot(e.clientX - u.x, e.clientY - u.y) > 28) { this.ult = { t: e.timeStamp, x: e.clientX, y: e.clientY }; return false; }
    const cx = e.clientX - this.quadro.left, cy = e.clientY - this.quadro.top; escondeDica();
    if (this.k > this.max * .95 && this.kCabe) { this.cabe(); return true; }
    const k = this.aperta(this.k * (e.shiftKey || this.k > this.max * .95 ? 1 / 2.2 : 2.2)), g = k / this.k; this.tocado = true; this.vai(cx - (cx - this.x) * g, cy - (cy - this.y) * g, k, 400); return true;
  }

  /* Cabe tudo dentro da caixa, com margens */
  alvo(c, m, kmax = 4) {
    const { w, h } = this.tamanho(), lw = Math.max(40, w - m.l - m.r), lh = Math.max(40, h - m.t - m.b);
    const k = Math.min(kmax, lw / (c.x1 - c.x0), lh / (c.y1 - c.y0));
    return { k, x: m.l + (lw - (c.x1 - c.x0) * k) / 2 - c.x0 * k, y: m.t + (lh - (c.y1 - c.y0) * k) / 2 - c.y0 * k };
  }
  cabe(ms) { const a = this.alvo(this.caixa, this.margem || { t: 20, r: 20, b: 20, l: 20 }, this.kCabe); this.tocado = false; this.vai(a.x, a.y, a.k, ms); }
}
