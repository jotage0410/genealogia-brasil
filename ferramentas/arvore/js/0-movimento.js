'use strict';
/* Movimento: um relógio só, molas exatas e o voo entre as vistas.
   Este arquivo é colado antes de todos os outros: aqui em cima nada pode usar $, estado ou calmo(). Só dentro das funções. */

/* ---- O relógio. Chama cada parte uma vez por quadro e para sozinho quando nada se move ---- */
const relogio = (() => {
  const vivos = new Set(); let raf = 0, ultimo = 0;
  const passa = t => {
    raf = 0; ultimo = t;
    try { for (const f of [...vivos]) if (vivos.delete(f) && f(t)) vivos.add(f); } finally { if (vivos.size && !raf) raf = requestAnimationFrame(passa); }
  };
  return {
    liga(f) { vivos.add(f); raf ||= requestAnimationFrame(passa); },
    desliga(f) { vivos.delete(f); if (!vivos.size && raf) { cancelAnimationFrame(raf); raf = 0; } },
    /* De quando conta um movimento que começa agora: do último quadro, se o relógio já andava */
    base() { const t = performance.now(); return raf && t - ultimo < 40 ? ultimo : t; },
    /* Se o primeiro quadro demorou (a vista nova ainda estava sendo desenhada), o movimento não começa pela metade */
    inicio: (base, t) => Math.min(t, Math.max(base, t - 17)),
    get parado() { return !vivos.size; }
  };
})();

/* A conta exata da mola: d é a distância até o alvo, v a velocidade, w a força, z o freio (1 não balança), s os segundos.
   Devolve [distância, velocidade]. Por ser exata, o caminho é o mesmo a 30, 60 ou 120 quadros. */
function oscila(d, v, w, z, s) {
  if (z > .999 && z < 1.001) { const b = v + w * d, e = Math.exp(-w * s), x = d + b * s; return [x * e, (b - w * x) * e]; }
  if (z < 1) {
    const q = w * Math.sqrt(1 - z * z), b = (v + z * w * d) / q, e = Math.exp(-z * w * s), c = Math.cos(q * s), n = Math.sin(q * s);
    return [e * (d * c + b * n), e * ((b * q - z * w * d) * c - (d * q + z * w * b) * n)];
  }
  const q = w * Math.sqrt(z * z - 1), i = q - z * w, j = -q - z * w, a = (v - j * d) / (i - j), b = d - a, m = a * Math.exp(i * s), n = b * Math.exp(j * s);
  return [m + n, m * i + n * j];
}
const forcaDe = resposta => 2 * Math.PI / Math.max(.01, resposta);

/* Mola de um número. `resposta` é a pressa, em segundos; `amortece` 1 chega sem balançar, .8 balança um pouco (só depois de um arremesso).
   Mudar o alvo no meio do caminho continua da posição e da velocidade de agora. */
class Mola {
  constructor({ valor = 0, resposta = .38, amortece = 1, aoMudar, aoParar, sempre = false } = {}) {
    Object.assign(this, { valor, alvo: valor, velocidade: 0, resposta, amortece, aoMudar, aoParar, sempre, andando: false }); // sempre: anda mesmo com menos movimento (só para opacidade)
    this.passo = t => {
      this.t0 ??= relogio.inicio(this.base, t);
      const [d, v] = oscila(this.d, this.v, this.w, this.amortece, (t - this.t0) / 1000);
      if (Math.abs(d) < this.fim && Math.abs(v) < this.fim * this.w) { this.chega(); return this.andando; }
      this.valor = this.alvo + d; this.velocidade = v; this.aoMudar?.(this.valor, this); return this.andando;
    };
  }
  vai(alvo, { velocidade, resposta, amortece } = {}) {
    if (velocidade != null) this.velocidade = velocidade; if (resposta) this.resposta = resposta; if (amortece) this.amortece = amortece;
    this.alvo = alvo;
    if (!this.sempre && calmo() || alvo === this.valor && !this.velocidade) { this.chega(); return this; }
    this.d = this.valor - alvo; this.v = this.velocidade; this.w = forcaDe(this.resposta); this.fim = Math.max(1e-5, Math.min(.25, (Math.abs(this.d) + Math.abs(this.v) / this.w) * 5e-4));
    this.base = relogio.base(); this.t0 = null; this.andando = true; relogio.liga(this.passo); return this;
  }
  chega() { this.andando = false; relogio.desliga(this.passo); this.valor = this.alvo; this.velocidade = 0; this.aoMudar?.(this.valor, this); if (!this.andando) this.aoParar?.(this); }
  poe(v) { this.para(); this.valor = this.alvo = v; this.aoMudar?.(v, this); return this; }
  para() { this.andando = false; relogio.desliga(this.passo); this.alvo = this.valor; this.velocidade = 0; return this; }
}

/* Quanto ainda anda algo solto a v pontos por segundo, freando sozinho */
const projeta = (v, d = .998) => v / 1000 * d / (1 - d);
/* Passou da borda: o desenho acompanha cada vez menos */
const elastico = (sobra, tamanho) => sobra * tamanho * .55 / (tamanho + .55 * Math.abs(sobra) || 1);

/* Os últimos pontos do dedo. Dedo que parou antes de soltar tem velocidade zero. */
class Rastro {
  constructor() { this.p = []; }
  limpa() { this.p.length = 0; return this; }
  poe(x, y = 0, t = performance.now()) { const p = this.p; p.push({ x, y, t }); while (p.length > 2 && t - p[0].t > 80) p.shift(); return this; }
  velocidade(t = performance.now()) {
    const p = this.p, b = p[p.length - 1]; if (p.length < 2 || t - b.t > 50) return { x: 0, y: 0 };
    const a = p.find(q => b.t - q.t <= 40 && q !== b) || p[p.length - 2], s = (b.t - a.t) / 1000;
    return s < .003 ? { x: 0, y: 0 } : { x: (b.x - a.x) / s, y: (b.y - a.y) / s };
  }
}

/* ---- Abrir de onde foi tocado e fechar para lá ----
   abreDe(el, origem) e fechaPara(el, origem): `origem` é o botão, um retângulo ou um ponto {x, y}. Sem origem (tecla, busca), não anima.
   Devolvem uma Promise: true se chegou ao fim, false se foi interrompido pelo contrário. Quem chama esconde o elemento assim que fechar:
     if (await fechaPara(menu, botao)) menu.hidden = true;
   Opções: { de: tamanho com que nasce, inteiro: true para crescer do tamanho exato da origem (um papel da galeria), resposta }.
   Usa a propriedade `scale`, e não `transform`, para não brigar com o que a folha de estilo já põe no elemento. */
const { abreDe, fechaPara } = (() => {
  const abertos = new WeakMap();
  const caixa = o => { const r = o?.getBoundingClientRect ? o.getBoundingClientRect() : o; return r && { x: r.left ?? r.x ?? 0, y: r.top ?? r.y ?? 0, w: r.width || 0, h: r.height || 0 }; };
  function ancora(e, origem, op) { // o ponto da tela em volta do qual o elemento cresce
    const el = e.el, o = caixa(origem), r = el.getBoundingClientRect(); if (!r.width) return;
    const cs = getComputedStyle(el).transform, m = cs && cs !== 'none' ? new DOMMatrix(cs) : { e: 0, f: 0 }, cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    e.de = op.de ?? (op.inteiro && o.w ? Math.max(.04, Math.min(.96, o.w / r.width)) : Math.max(r.width, r.height) < 420 ? .72 : .86);
    const p = (c, a, l) => op.inteiro ? (c - e.de * (a + l / 2)) / (1 - e.de) : c;
    el.style.transformOrigin = `${p(cx, r.left, r.width) - r.left + m.e}px ${p(cy, r.top, r.height) - r.top + m.f}px`;
  }
  const pinta = (e, p) => { const s = e.el.style; if (!e.calmo) s.scale = e.de + (1 - e.de) * p; s.opacity = Math.max(0, Math.min(1, e.calmo ? p : p * 1.9)); };
  const limpa = e => { for (const k of ['scale', 'opacity', 'transformOrigin', 'willChange', 'pointerEvents']) e.el.style[k] = ''; };
  function vai(el, origem, op, abre) {
    let e = abertos.get(el);
    if (!e) { e = { el, de: .86, pronto: null }; e.mola = new Mola({ valor: abre ? 0 : 1, sempre: true, aoMudar: p => pinta(e, p), aoParar: () => { const f = e.pronto; e.pronto = null; if (e.mola.alvo === 1) limpa(e); else requestAnimationFrame(() => { if (!e.mola.andando && !e.mola.valor) limpa(e); }); f?.(true); } }); abertos.set(el, e); }
    e.pronto?.(false); e.pronto = null;
    if (abre && el.hasAttribute('hidden')) { el.removeAttribute('hidden'); if (!e.mola.andando) e.mola.valor = 0; } else if (abre && !e.mola.andando && el.style.opacity === '') e.mola.valor = 0; else if (!abre && !e.mola.andando) e.mola.valor = 1;
    if (!origem) { e.mola.poe(abre ? 1 : 0); limpa(e); return Promise.resolve(true); }
    e.calmo = calmo(); el.style.willChange = e.calmo ? 'opacity' : 'scale, opacity';
    el.style.pointerEvents = abre ? '' : 'none'; // fechando, já deixa clicar no que está atrás
    if (!e.mola.andando && !e.calmo) { el.style.scale = ''; ancora(e, origem, op); }
    return new Promise(f => { e.pronto = f; pinta(e, e.mola.valor); e.mola.vai(abre ? 1 : 0, { resposta: op.resposta || (e.calmo ? .16 : abre ? .34 : .26) }); });
  }
  return { abreDe: (el, origem, op = {}) => vai(el, origem, op, true), fechaPara: (el, origem, op = {}) => vai(el, origem, op, false) };
})();

/* ---- Trocar de lugar sem pular ----
   anda(els, mexe): mede, roda mexe(), mede de novo e leva cada um do lugar velho ao novo. `els` é a caixa que tem os [data-chave],
   uma lista deles ou uma função que devolve a lista. Funciona se mexe() refaz os elementos, porque quem liga um ao outro é a chave. */
const anda = (() => {
  const molas = new WeakMap(), LONGE = 120;
  const tela = r => r.bottom > -LONGE && r.top < innerHeight + LONGE && r.right > -LONGE && r.left < innerWidth + LONGE;
  const lista = els => { const l = typeof els === 'function' ? els() : els instanceof Element ? els.querySelectorAll('[data-chave]') : els; return [...l].filter(e => e.dataset.chave !== undefined); };
  function mola(e) {
    let m = molas.get(e); if (m) return m;
    const svg = e instanceof SVGElement && e.parentNode.getScreenCTM?.(), k = svg ? svg.a || 1 : 1, poe = () => { e.style.translate = m.x.valor || m.y.valor ? `${m.x.valor / k}px ${m.y.valor / k}px` : ''; };
    m = { x: new Mola({ aoMudar: poe }), y: new Mola({ aoMudar: poe }) }; molas.set(e, m); return m;
  }
  function despede(e, r, pai) { // quem saiu some no lugar onde estava
    const c = e.cloneNode(true); for (const x of [c, ...c.querySelectorAll('[id]')]) x.removeAttribute('id');
    c.removeAttribute('hidden'); c.removeAttribute('data-chave'); c.setAttribute('aria-hidden', 'true'); c.inert = true;
    Object.assign(c.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, translate: 'none', pointerEvents: 'none', zIndex: 1 });
    pai.append(c); const q = c.getBoundingClientRect(); c.style.left = 2 * r.left - q.left + 'px'; c.style.top = 2 * r.top - q.top + 'px'; // uma caixa de vidro muda o que é `fixed`
    const f = () => c.remove(); c.animate([{ opacity: 1 }, { opacity: 0, scale: calmo() ? 1 : .96 }], { duration: 160, easing: 'ease-out' }).finished.then(f, f);
  }
  return function (els, mexe) {
    const antes = new Map(), l0 = lista(els), pais = new Set(l0.map(e => e.parentElement));
    for (const e of l0) { const m = molas.get(e); antes.set(e.dataset.chave, { e, r: e.getBoundingClientRect(), vx: m?.x.velocidade || 0, vy: m?.y.velocidade || 0, pai: e.parentElement, svg: e instanceof SVGElement }); }
    mexe();
    const l1 = els instanceof Element || typeof els === 'function' ? lista(els) : [...pais].flatMap(p => p?.isConnected ? [...p.querySelectorAll(':scope > [data-chave]')] : []);
    const c = calmo(), ate = []; for (const e of l1) { const m = molas.get(e); if (m) for (const q of [m.x, m.y]) { q.para(); q.valor = q.alvo = 0; q.aoParar?.(); q.aoParar = null; } e.style.translate = ''; }
    const depois = l1.map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width || r.height), ficou = new Set(depois.map(([e]) => e.dataset.chave));
    for (const [e, r] of depois) {
      const a = antes.get(e.dataset.chave);
      if (!a || !a.r.width && !a.r.height) { if (tela(r)) ate.push(e.animate([{ opacity: 0, scale: c ? 1 : .96 }, { opacity: 1, scale: 1 }], { duration: c ? 160 : 240, easing: 'cubic-bezier(.23,1,.32,1)' }).finished.catch(() => {})); continue; }
      const dx = a.r.left - r.left, dy = a.r.top - r.top; if (c || Math.abs(dx) + Math.abs(dy) < .5 || !tela(a.r) && !tela(r)) continue;
      const m = mola(e); m.x.poe(dx); m.y.poe(dy);
      ate.push(...[[m.x, a.vx], [m.y, a.vy]].map(([q, v]) => new Promise(f => { q.aoParar = f; q.vai(0, { velocidade: v }); })));
    }
    for (const [k, a] of antes) if (!ficou.has(k) && !a.svg && a.r.width && tela(a.r) && a.pai?.isConnected) despede(a.e, a.r, a.pai);
    return Promise.all(ate).then(() => {});
  };
})();

/* ---- O voo entre as vistas ----
   voo(de, para, { sai }): `de` e `para` são Map(id -> { x, y, w, h, r, cor }), como o getBoundingClientRect: x e y são o canto de cima à esquerda, na tela.
   `r` é o raio do canto (metade do tamanho num ponto redondo) e `cor` é uma cor, `var(--x)` ou o nome do ramo ('t5').
   Chame DEPOIS de trocar a vista, na mesma tarefa: a nova começa apagada e vai acendendo enquanto os pontos chegam, para nunca ficar tela sem nada para ler.
   Com pouca gente o voo é mais curto: três pontos no meio de uma tela branca não dizem nada.
   `sai` é o palco da vista velha: ele fica mais um instante na tela, sumindo, em vez de piscar.
   Chamar de novo no meio parte de onde os pontos estão, com a velocidade que tinham. Tocar na tela apressa o fim.
   Devolve uma Promise: true se chegou, false se outro voo tomou o lugar. */
const voo = (() => {
  const W = forcaDe(.5), CHEGA = 620, LEQUE = 130, MAX = 400, POUCOS = 15, liso = p => p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p), mix = (a, b, p) => a + (b - a) * p;
  let ar = null; // o voo de agora
  const geracao = id => { const m = /^p?(\d+)(:.*)?$/.exec(id); return m ? 32 - Math.clz32(+m[1]) + (m[2] ? .5 : 0) : typeof gerDe === 'function' ? Math.abs(gerDe(id) || 0) + 1.5 : 3; };
  const tinta = (w, h, d) => Math.max(.14, Math.min(1, 5 * d * d / (w * h || 1))); // casa grande é clara, ponto é cheio: a mesma tinta, espalhada ou junta

  function cores() {
    const memo = new Map(), e = document.createElement('i'); e.hidden = true;
    return { de(c) {
      if (!memo.has(c)) { let v = c || '#888'; if (/^t\d$/.test(v) || v.includes('var(')) { document.body.append(e); e.className = /^t\d$/.test(v) ? v : ''; e.style.color = e.className ? 'var(--t)' : v; v = getComputedStyle(e).color; e.remove(); } memo.set(c, v); }
      return memo.get(c);
    } };
  }
  /* Onde está um ponto, s segundos depois de sair */
  function onde(p, s) {
    if (s <= 0) return { x: p.x0, y: p.y0, w: p.w0, h: p.h0, q: p.q0, n: p.n0, a: p.n0 * tinta(p.w0, p.h0, p.d), vx: 0, vy: 0 };
    const i = liso(s / .2), f = liso((s - .36) / .28), m = (a, b) => mix(mix(a, p.d, i), b, f);
    if (p.some) { const w = mix(p.w0, p.d, i), h = mix(p.h0, p.d, i), n = p.n0 * (1 - liso(s / .24)); return { x: p.x0, y: p.y0, w, h, q: mix(p.q0, 1, i), n, a: n * tinta(w, h, p.d), vx: 0, vy: 0 }; }
    const [x, vx] = oscila(p.x0 - p.x1, p.vx, W, 1, s), [y, vy] = oscila(p.y0 - p.y1, p.vy, W, 1, s), w = m(p.w0, p.w1), h = m(p.h0, p.h1), n = mix(p.n0, 1, liso(s / .12));
    return { x: p.x1 + x, y: p.y1 + y, w, h, q: mix(mix(p.q0, 1, i), p.q1, f), n, a: n * tinta(w, h, p.d), vx, vy };
  }
  function pinta(v, t) {
    const c = v.c; c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0); c.clearRect(0, 0, v.r.width, v.r.height); c.lineCap = 'round';
    for (const p of v.pontos) {
      const o = p.o = onde(p, (t - v.t0 - p.atraso) / 1000 * v.ritmo); o.vx *= v.ritmo; o.vy *= v.ritmo; if (o.a < .01) continue;
      const x = o.x - v.r.left, y = o.y - v.r.top; c.globalAlpha = o.a;
      if ((o.vx || o.vy) && o.q > .8 && Math.max(o.w, o.h) < Math.min(2.4 * p.d, 1.7 * Math.min(o.w, o.h))) { const e = Math.min(.013, 1.5 * p.d / Math.hypot(o.vx, o.vy)); c.strokeStyle = p.cor; c.lineWidth = Math.min(o.w, o.h); c.beginPath(); c.moveTo(x, y); c.lineTo(x - o.vx * e - .01, y - o.vy * e); c.stroke(); continue; } // já é ponto: estica um pouco, conforme a velocidade
      c.fillStyle = p.cor; c.beginPath(); c.roundRect(x - o.w / 2, y - o.h / 2, o.w, o.h, Math.min(o.w, o.h) / 2 * o.q); c.fill();
    }
  }
  const agora = e => +getComputedStyle(e).opacity, some = (e, a, b, ms, op) => e.animate([{ opacity: a }, { opacity: b }], { duration: ms, easing: 'ease-out', fill: 'both', ...op });

  function fecha(v, chegou) {
    if (ar === v) ar = null; relogio.desliga(v.passo); for (const [q, f] of v.ouve) removeEventListener(q, f, true);
    v.anims.forEach(a => a.cancel()); v.tela?.remove(); v.sai?.style.removeProperty('display'); v.pronto(chegou);
  }
  /* A pessoa mexeu na tela: a vista nova acende já e os pontos somem no caminho */
  function apressa(v, ms = 110) {
    if (v.pressa) return; v.pressa = true; const o = v.vistas.map(agora), z = v.tela ? agora(v.tela) : 0; v.anims.forEach(a => a.cancel());
    v.anims = v.vistas.map((e, i) => some(e, o[i], 1, ms)); if (v.tela) v.anims.push(some(v.tela, z, 0, ms)); v.ate = performance.now() + ms;
  }

  return function voo(de, para, { sai = null } = {}) {
    const quadro = document.getElementById('quadro'), velho = ar, vivos = new Map(); if (!quadro) return Promise.resolve(false);
    const vistas = [...quadro.children].filter(e => e !== velho?.tela && e !== sai && !e.hasAttribute('hidden') && getComputedStyle(e).display !== 'none'), opSai = sai && velho ? agora(sai) : 1;
    if (velho) { for (const p of velho.pontos) if (p.o && !p.some) vivos.set(p.id, p.o); fecha(velho, false); }
    let pronto; const fim = new Promise(f => { pronto = f; }), v = ar = { pontos: [], vistas, sai, anims: [], ouve: [], ritmo: 1, pronto, base: relogio.base(), t0: null };
    if (sai) { sai.style.setProperty('display', 'block', 'important'); const a = some(sai, opSai, 0, 200); v.anims.push(a); a.finished.then(() => { sai.style.removeProperty('display'); a.cancel(); }, () => {}); } // o `hidden` é de quem troca a vista: aqui ninguém mexe nele
    v.passo = t => {
      if (!velho && !v.viu) { v.viu = true; return true; } // o primeiro quadro é o mais caro, porque pinta a vista nova inteira: o voo só conta depois dele
      if (v.t0 == null) { v.t0 = relogio.inicio(v.base, t); v.luz?.forEach(a => { a.currentTime = t - v.t0; }); } // a luz da vista nova e os pontos contam do mesmo instante
      if (v.tela) pinta(v, t); if (t < (v.ate ?? v.t0 + v.dura)) return true;
      fecha(v, true); return false;
    };
    if (calmo() || !para?.size) { v.dura = 180; v.anims.push(...vistas.map(e => some(e, 0, 1, 180))); relogio.liga(v.passo); return fim; }

    const r = v.r = quadro.getBoundingClientRect(), cor = cores(), perto = q => q && q.x + q.w > r.left - 60 && q.x < r.right + 60 && q.y + q.h > r.top - 60 && q.y < r.bottom + 60;
    const meio = q => { const k = Math.min(1, 120 / Math.max(q.w, q.h, 1)); return { x: q.x + q.w / 2, y: q.y + q.h / 2, w: Math.max(1, q.w * k), h: Math.max(1, q.h * k), q: Math.min(1, 2 * (q.r || 0) / (Math.min(q.w, q.h) || 1)) }; }; // casa muito grande vira mancha: aqui ela tem no máximo 120 de lado
    const partida = id => vivos.get(id) || (de?.has(id) ? meio(de.get(id)) : null), par = [...para.keys()].filter(partida).map(id => ({ ...meio(para.get(id)), id }));
    /* Quem não estava na vista velha nasce de um parente que estava: o irmão, do irmão; o avô, do filho dele. Sem parente, de quem fica mais perto. */
    const berco = (id, z) => {
      const m = /^p?(\d+)(:.*)?$/.exec(id); if (m) for (let q = m[2] ? +m[1] : +m[1] >> 1; q; q >>= 1) { const o = partida('p' + q); if (o) return o; }
      let b = null, bd = 1e12; for (const q of par) { const d = (q.x - z.x) ** 2 + (q.y - z.y) ** 2; if (d < bd) { bd = d; b = q; } } return b && partida(b.id);
    };
    const l = [];
    for (const [id, z] of para) {
      const b = meio(z), o = partida(id), a = o || berco(id, b); if (!a || !perto(z) && !(o && perto({ x: a.x, y: a.y, w: a.w, h: a.h }))) continue;
      const m = Math.min(b.w, b.h, o ? a.w : 99, o ? a.h : 99) / 2, d = 2 * Math.max(Math.min(3, Math.max(1.8, m * 1.6)), Math.min(6.5, m)), dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, veloz = Math.hypot(a.vx || 0, a.vy || 0) > 40;
      const g = veloz ? 0 : Math.min(84, L * .16) * W * Math.E / L; // o arco: um empurrão de lado, que a mola desfaz. Todos para o mesmo lado, como um giro
      l.push({ id, x0: a.x, y0: a.y, x1: b.x, y1: b.y, vx: (veloz ? a.vx : 0) + dy * g, vy: (veloz ? a.vy : 0) - dx * g, w0: o ? a.w : d, h0: o ? a.h : d, q0: o ? a.q : 1, w1: b.w, h1: b.h, q1: b.q, d, n0: o ? a.n ?? 1 : 0, veloz, cor: cor.de(z.cor || de?.get(id)?.cor), g: geracao(id) });
    }
    for (const [id, z] of de || []) if (!para.has(id) && perto(z)) { const a = partida(id), d = 2 * Math.max(2, Math.min(6, a.w / 2, a.h / 2)); l.push({ id, some: true, x0: a.x, y0: a.y, w0: a.w, h0: a.h, q0: a.q, n0: a.n ?? 1, d, cor: cor.de(z.cor), g: geracao(id) }); }
    l.sort((a, b) => a.g - b.g); l.length = Math.min(l.length, MAX); const gs = [...new Set(l.map(p => p.g))], u = Math.min(26, LEQUE / (gs.length || 1));
    let resto = 0; l.forEach((p, i) => { p.atraso = p.veloz || p.some ? 0 : gs.indexOf(p.g) * u + i * 7 % 5 * 6; resto = Math.max(resto, p.atraso); });
    const muitos = Math.min(1, Math.max(0, (l.length - POUCOS) / 60)); v.ritmo = 1.35 - .35 * muitos;
    v.pontos = l.reverse(); v.dura = CHEGA / v.ritmo + resto; // a pessoa 1 fica por cima

    const c = v.tela = document.createElement('canvas'); v.dpr = Math.min(3, devicePixelRatio || 1); c.width = Math.round(r.width * v.dpr); c.height = Math.round(r.height * v.dpr); c.setAttribute('aria-hidden', 'true');
    Object.assign(c.style, { position: 'absolute', left: 0, top: 0, width: r.width + 'px', height: r.height + 'px', pointerEvents: 'none', zIndex: 2 }); v.c = c.getContext('2d'); quadro.append(c);
    const acende = .15 + .33 * muitos; // os pontos somem junto, antes de crescer por cima das letras
    v.luz = vistas.map(e => e.animate([{ opacity: 0 }, { opacity: 0, offset: acende, easing: 'ease-out' }, { opacity: 1, offset: acende + .32 }, { opacity: 1 }], { duration: v.dura, fill: 'both' }));
    v.luz.push(c.animate([{ opacity: 1 }, { opacity: 1, offset: acende + .12 }, { opacity: 0, offset: acende + .42 }, { opacity: 0 }], { duration: v.dura, fill: 'both' })); v.anims.push(...v.luz);
    for (const q of ['pointerdown', 'wheel']) v.ouve.push([q, e => { if (quadro.contains(e.target)) apressa(v); }]); v.ouve.push(['resize', () => apressa(v, 1)]);
    for (const [q, f] of v.ouve) addEventListener(q, f, { capture: true, passive: true });
    v.t0 = null; pinta({ ...v, t0: 0 }, 0); v.t0 = null; relogio.liga(v.passo); return fim;
  };
})();
