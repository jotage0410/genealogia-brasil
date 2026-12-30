/* Mapa: de onde a família veio, onde ela viveu e por onde andou.
   Quatro alturas. De longe, um círculo por estado ou país, com quantos nasceram ali (a mesma conta do Resumo, resumoOrigens) e um anel repartido
   pela cor dos ramos, mais claro onde é só provável. Mais perto, um por cidade, com quantos antepassados aparecem nos papéis dali. Depois cada cidade se abre em pontos, uma pessoa cada. Bem perto, os pontos viram uma lista com os nomes.
   O chão (1a-geo.js) vai em canvas, com as cores dos tokens. Círculos, pontos, nomes e caminhos vão em SVG por cima, para ter teclado e leitor de tela.
   O mapa abre no Brasil. País de fora, enquanto não está na tela, é uma etiqueta na beira, ligada por um arco: tocar leva até lá.
   Arrastar só empurra as duas folhas já pintadas: nada é desenhado de novo enquanto o dedo anda.
   A classe mMarg marca o que não entra na imagem salva (6d-imagem.js). */
const mapa = (() => {
  const palco = $('#palcoMapa');
  palco.innerHTML = `<div class="mJan"><canvas class="mBase mMarg" aria-hidden="true"></canvas><canvas class="mFoto" width="1" height="1" aria-hidden="true"></canvas><svg role="group" aria-label="Mapa com as pessoas da família. Use Tab para ir de um lugar a outro, as setas para andar entre eles e Enter para abrir."></svg></div>
    <div class="mBeiras"><svg aria-hidden="true"></svg></div>
    <section class="mCartao mMarg" aria-label="Lugares"></section>
    <button type="button" class="mAbre mMarg" data-menu="menuLugares" aria-haspopup="dialog" aria-expanded="false"></button>
    <div class="mFala" hidden><b></b><p></p></div><div class="mTempo" role="group" aria-label="Anos"></div>`;
  const jan = $('.mJan', palco), tela = $('.mBase', palco), svg = $('.mJan svg', palco), beira = $('.mBeiras', palco), cartao = $('.mCartao', palco), abre = $('.mAbre', palco), fala = $('.mFala', palco), temp = $('.mTempo', palco);
  /* No celular a lista de lugares é uma folha: a casca cuida de abrir, fechar e arrastar todo .menu */
  const folha = document.createElement('div'); Object.assign(folha, { className: 'menu mFolhaL', id: 'menuLugares', tabIndex: -1, hidden: true }); folha.setAttribute('role', 'dialog'); folha.setAttribute('aria-label', 'Lugares'); $('#menuOutros').after(folha);
  const conta = document.createElement('div'); conta.className = 'mConta'; cartao.append(conta);

  /* ---------- Projeção: Mercator, em graus. Um grau de longitude vale k pixels ---------- */
  const RAD = Math.PI / 180, my = lat => -Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2)) / RAD;
  const lerp = (a, b, t) => a + (b - a) * t, lim = (a, b, x) => Math.max(a, Math.min(b, x)), passa01 = (a, b, x) => lim(0, 1, (x - a) / (b - a));

  /* ---------- Quem esteve onde ----------
     Nasceu e morreu: só de nasc.lugar e morte.lugar.
     Viveu ou apareceu: o fato conta algo que a própria pessoa fez ali (casou, batizou um filho, foi padrinho, trabalhou, teve casa).
     Só citada: o papel é dali, mas fala da pessoa de longe, ou depois de ela morrer. Na dúvida, fica aqui.
     Talvez: o próprio texto diz "pode ser", "deve ser", "se for ele". */
  const ESTEVE = /^(Nasce\b|Já nasce|É batizad[oa]|Batizam? |Casa (com|a|o|no|na) |Casa [A-Z]|(É|Foi) (padrinho|madrinha|testemunha|nomead[oa]|suspens[oa]|juiz|pres[oa])|Mora |Já mora |Morre,|Morre (com|sem|em \p{Lu}[^.]*\.)|Tem casa|Passa para|Dirige|Pede |(Ele e [\p{L}]+ )?[Rr]ecebem? |Deixa |Aposenta-se|Agradece|Representa |Abre |Está na lista d[eo] |Está viv[oa]|Sai o edital de casamento com|Vai para|Escreve|Volta |Faz o inventário|Doa |Perde |No registro d[ao] filh[ao]|Aparece como (mãe|pai) no registro)|Foi el[ea] quem/u;
  const TALVEZ = /\b(pode ser|deve ser|é provável|talvez|se for el[ea]|falta confirmar)/i;
  const ATO = /\b(batiza|batismo|casa com|examina|é padrinho|é madrinha|assina)\b/i;
  const POSSE = /^Tem casa/; // ter casa no lugar não prova viagem
  const ultimaData = s => { const l = String(s || '').match(/\d{2}\/\d{2}\/\d{4}/g); return l ? dataNum(l[l.length - 1]) : 0; };
  function depoisDaMorte(p, f) {
    const m = p.morte; if (!m || !f.ano) return false;
    const cheia = /^\d{2}\/\d{2}\/\d{4}$/.test(f.data || ''), u = ultimaData(m.texto);
    if (m.ano) return f.ano > m.ano || (f.ano === m.ano && cheia && u > 0 && dataNum(f.data) > u);
    return /antes de|^entre /.test(m.texto || '') && u > 0 && (cheia ? dataNum(f.data) >= u : f.ano > Math.floor(u / 10000));
  }
  function tipoFato(p, f) { // 'viveu', 'citada' ou '' (fala de outra pessoa)
    const papel = (f.docs || []).flatMap(k => DOCS.get(k)?.papeis || []).filter(x => x.pos === p.pos).map(x => x.papel || '').join(', '), incerto = TALVEZ.test(f.texto);
    if ((f.docs || []).length && !papel && !ESTEVE.test(f.texto)) return { t: '' };
    if (/já falecid/.test(papel) || /já tinha(m)? morrido\.?$|^Já (era|tinha)/i.test(f.texto) && !ESTEVE.test(f.texto) || depoisDaMorte(p, f)) return { t: 'citada' };
    if (ESTEVE.test(f.texto) || (incerto && papel && ATO.test(f.texto))) return { t: 'viveu', talvez: incerto };
    return { t: 'citada' };
  }

  /* ---------- Regiões e lugares ----------
     Região é a última parte do campo "regiao" do lugar: "Minas Gerais", "Portugal". As regiões, a ordem delas e os enquadramentos saem dos dados. */
  const SIGLA = Object.fromEntries('AC Acre,AL Alagoas,AP Amapá,AM Amazonas,BA Bahia,CE Ceará,DF Distrito Federal,ES Espírito Santo,GO Goiás,MA Maranhão,MT Mato Grosso,MS Mato Grosso do Sul,MG Minas Gerais,PA Pará,PB Paraíba,PR Paraná,PE Pernambuco,PI Piauí,RJ Rio de Janeiro,RN Rio Grande do Norte,RS Rio Grande do Sul,RO Rondônia,RR Roraima,SC Santa Catarina,SP São Paulo,SE Sergipe,TO Tocantins'.split(',').map(s => [s.slice(3), s.slice(0, 2)]));
  const regDe = l => String(l.regiao || '').split(',').pop().trim() || l.nome;
  const aprox = l => /aproximad/i.test(l.nota || '');
  const MESMO = .02; // em graus, uns 2 km: lugares mais juntos que isso dividem o mesmo ponto
  let pares = [], lugs = new Map(), regs = new Map(), ordem = [], viagens = [], fora = [], porPos = new Map(), anoMin = 9999, anoMax = 0, feito = '';
  let memoO = null; const origens = () => memoO ||= new Map((r => [...r.estados, ...r.paises].map(x => [x.nome, x]))(resumoOrigens())), siglaDe = n => origens().get(n)?.codigo || SIGLA[n];
  function junta() {
    lugs = new Map(); regs = new Map(); pares = []; viagens = []; fora = []; porPos = new Map();
    const novo = x => Object.assign(x, { gente: [], n: 0, nc: 0, alvo: 0, a: mola(.46), s: mola(.4, 1), some: mola(.3, 1) }), reg = n => { if (!regs.has(n)) regs.set(n, novo({ nome: n, chave: n, reg: null, lugs: [] })); return regs.get(n); };
    const papeis = new Map(); for (const d of DOCS.values()) if (d.lugar) papeis.set(d.lugar, (papeis.get(d.lugar) || 0) + 1);
    for (const [s, l] of LUG) { const r = reg(regDe(l)), o = novo({ slug: s, chave: s, nome: l.nome, l, reg: r, X: l.lon, Y: my(l.lat), aprox: aprox(l), papeis: papeis.get(s) || 0, par: null, juntos: [], p: mola(.5), alvoP: 0 }); lugs.set(s, o); r.lugs.push(o); }
    anoMin = 9999; anoMax = 0;
    for (const p of D.pessoas) {
      if (oculto(p.pos) || ePonteiro(p.pos) || acimaDePonteiro(p.pos) || (ePista(p.pos) && !estado.pistas)) continue;
      const m = new Map(), paradas = [], par = lug => { if (!m.has(lug)) m.set(lug, { pos: p.pos, lug, reg: lug.reg, nasceu: null, morreu: null, viveu: [], citada: [], ano: null }); return m.get(lug); };
      const vida = (z, c) => {
        const lug = z?.lugar && lugs.get(z.lugar), s = String(z?.texto || ''); if (!lug) return;
        const talvez = /provável|\?/.test(s.replace(/\([^)]*\)(?=,)/g, '')), q = par(lug); q[c] = { ano: z.ano, talvez, batismo: /^batizad/.test(s) };
        paradas.push({ q, ano: z.ano, talvez, ord: c === 'nasceu' ? -1 : 1e12 });
      };
      vida(p.nasc, 'nasceu');
      for (const f of [...(p.fatos || [])].sort((a, b) => (a.data ? dataNum(a.data) : (a.ano || 9999) * 1e4) - (b.data ? dataNum(b.data) : (b.ano || 9999) * 1e4))) {
        const lug = lugs.get(f.lugar), t = lug && tipoFato(p, f); if (!t || !t.t) continue;
        const q = par(lug); if (!(t.t === 'viveu' && ((/^Morre/.test(f.texto) && p.morte?.lugar === f.lugar) || (/^Nasce/.test(f.texto) && p.nasc?.lugar === f.lugar)))) q[t.t].push({ ano: f.ano, talvez: t.talvez, f });
        if (t.t === 'viveu' && !POSSE.test(f.texto)) paradas.push({ q, ano: f.ano, talvez: t.talvez, ord: f.data ? dataNum(f.data) : (f.ano || 9999) * 1e4 });
      }
      vida(p.morte, 'morreu');
      if (!m.size) { fora.push(p.pos); continue; }
      const anosDe = q => [q.nasceu?.ano, q.morreu?.ano, ...q.viveu.map(x => x.ano), ...q.citada.map(x => x.ano)].filter(Boolean), l = [...m.values()], todos = l.flatMap(anosDe);
      for (const q of l) {
        q.pres = !!(q.nasceu || q.morreu || q.viveu.length);
        q.talvez = q.pres && ![q.nasceu, q.morreu, ...q.viveu].some(x => x && !x.talvez);
        const a = anosDe(q); q.ano = q.nasceu && !q.nasceu.ano ? (todos.length ? Math.min(...todos) : null) : a.length ? Math.min(...a) : null;
        for (const x of a) { anoMin = Math.min(anoMin, x); anoMax = Math.max(anoMax, x); }
        q.lug.gente.push(q); pares.push(q);
      }
      porPos.set(p.pos, l);
      // caminho: junta paradas seguidas no mesmo lugar
      const cam = []; for (const s of paradas.sort((a, b) => a.ord - b.ord)) { const u = cam[cam.length - 1]; if (u && u.q === s.q) { u.fim = s.ano || u.fim; u.talvez = u.talvez && s.talvez; } else cam.push({ q: s.q, ini: s.ano, fim: s.ano, talvez: s.talvez }); }
      l.cam = cam;
      for (let i = 1; i < cam.length; i++) { const a = cam[i - 1], b = cam[i]; viagens.push({ pos: p.pos, i, de: a.q, para: b.q, ini: a.fim, fim: b.ini, talvez: !!(a.talvez || b.talvez), grande: a.q.reg !== b.q.reg, on: false }); }
    }
    // duas viagens entre as mesmas regiões: cada uma faz a sua curva
    const vezes = new Map(); for (const v of viagens) { const [a, b] = v.grande ? [v.de.reg.nome, v.para.reg.nome] : [v.de.lug.slug, v.para.lug.slug], n = vezes.get(a + '|' + b) || 0; v.rep = n; vezes.set(a + '|' + b, n + 1); }
    for (const r of regs.values()) { // uma pessoa por região: a primeira presença dela ali é a que vale de longe
      const g = new Map(); for (const l of r.lugs) for (const q of l.gente) { const u = g.get(q.pos); if (!u || (!u.pres && q.pres)) g.set(q.pos, q); }
      r.gente = [...g.values()]; r.X = r.Y = 0; let t = 0; const com = r.lugs.filter(l => l.gente.length);
      for (const l of com.length ? com : r.lugs) { const w = l.gente.length || 1; r.X += l.X * w; r.Y += l.Y * w; t += w; } r.X /= t || 1; r.Y /= t || 1;
      const vaga = arruma(r.gente); r.gente.forEach((q, i) => { q.vr = vaga[i]; }); for (const l of r.lugs) for (const q of l.gente) q.vr = g.get(q.pos).vr; r.papeis = r.lugs.reduce((a, l) => a + l.papeis, 0);
    }
    for (const l of lugs.values()) { const vaga = arruma(l.gente); l.gente.forEach((q, i) => { q.vl = vaga[i]; }); }
    // lugares no mesmo ponto: quem tem mais gente fica, e os outros descem para baixo da lista dele quando os nomes se abrem
    const l = [...lugs.values()].sort((a, b) => b.gente.length - a.gente.length);
    l.forEach((a, i) => { if (!a.par) for (const b of l.slice(i + 1)) if (!b.par && b.reg === a.reg && Math.hypot(a.X - b.X, a.Y - b.Y) < MESMO) { b.par = a; a.juntos.push(b); } });
    for (const [n, o] of origens()) { // quem nasceu em cada um, por ramo. Um lugar sem nenhum papel também entra, se a origem de alguém é de lá
      let r = regs.get(n); const g = GEO.nomes.find(x => x[0] === n); if (!r && g) { r = reg(n); r.X = g[1]; r.Y = my(g[2]); r.gente = []; r.papeis = 0; }
      if (r) r.nat = o.ids.map(id => ({ id, ramo: noDe(id).ramo ?? 0, provavel: origemDe(id).provavel }));
    }
    ordem = [...regs.values()].sort((a, b) => (b.nat?.length || 0) - (a.nat?.length || 0) || b.gente.length - a.gente.length || b.papeis - a.papeis || a.nome.localeCompare(b.nome, 'pt'));
  }
  /* Buquê de girassol, em unidades de um ponto. As vagas são repartidas em gomos, um por ramo; dentro do gomo, quem é mais novo fica no meio e quem só é citado, na beira. */
  const raioDe = n => n ? (n < 7 ? (n === 1 ? 0 : 1 / (2 * Math.sin(Math.PI / n))) : .57 * Math.sqrt(n)) + .5 : .5;
  const chaveOrd = (a, b) => ramo(a.pos) - ramo(b.pos) || !!b.pres - !!a.pres || ger(a.pos) - ger(b.pos) || a.pos - b.pos;
  function arruma(l) {
    l.sort(chaveOrd); const n = l.length, v = [];
    for (let i = 0; i < n; i++) { const a = n < 7 ? -Math.PI / 2 + Math.PI / n + i * 2 * Math.PI / n : i * 2.399963, r = n < 7 ? (n === 1 ? 0 : 1 / (2 * Math.sin(Math.PI / n))) : .57 * Math.sqrt(i + .5); v.push([Math.cos(a) * r, Math.sin(a) * r]); }
    const giro = ([x, y]) => (Math.atan2(x, -y) + 2 * Math.PI) % (2 * Math.PI); v.sort((a, b) => giro(a) - giro(b));
    const out = []; for (let i = 0; i < n;) { let j = i; while (j < n && ramo(l[j].pos) === ramo(l[i].pos)) j++; out.push(...v.slice(i, j).sort((a, b) => Math.hypot(...a) - Math.hypot(...b))); i = j; }
    return out;
  }

  /* ---------- O chão ---------- */
  const VAL = new Uint8Array(128); 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'.split('').forEach((c, i) => { VAL[c.charCodeAt(0)] = i; });
  const cru = s => { let i = 0, x = 0, y = 0; const r = [], n = () => { let u = 0, b, d = 0; do { b = VAL[s.charCodeAt(i++)]; u |= (b & 31) << d; d += 5; } while (b & 32); return u & 1 ? -((u + 1) >> 1) : u >> 1; }; while (i < s.length) { x += n(); y += n(); r.push([x, y]); } return r; };
  const proj = p => p.map(([x, y]) => [x * GEO.passo, my(y * GEO.passo)]), caixaP = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; } return [a, b, c, d]; };
  let geo = null;
  const rala = (p, t) => { // tira o que não se vê de longe
      const n = p.length, f = new Uint8Array(n), pil = [[0, n - 1]]; f[0] = f[n - 1] = 1;
      while (pil.length) { const [i, j] = pil.pop(), [ax, ay] = p[i], bx = p[j][0] - ax, by = p[j][1] - ay, L = bx * bx + by * by; let m = 0, k = 0; for (let q = i + 1; q < j; q++) { const x = p[q][0] - ax, y = p[q][1] - ay, u = L ? lim(0, 1, (x * bx + y * by) / L) : 0, d = Math.hypot(x - u * bx, y - u * by); if (d > m) { m = d; k = q; } } if (m > t) { f[k] = 1; pil.push([i, k], [k, j]); } }
      return p.filter((_, i) => f[i]);
  };
  function abreGeo() {
    const le = l => l.map(s => { const c = cru(s), p = proj(c); return { cru: c, p, c: caixaP(p) }; }), terra = le(GEO.terra), div = le(GEO.divisas), ufs = le(GEO.estados);
    const reto = (P, p, fecha) => { P.moveTo(...p[0]); for (let i = 1; i < p.length; i++) P.lineTo(...p[i]); if (fecha) P.closePath(); };
    const longe = new Path2D(), divL = new Path2D(), ufL = new Path2D(); terra.forEach(({ p, c }) => { if (Math.max(c[2] - c[0], c[3] - c[1]) > .22) reto(longe, rala(p, .055), true); }); div.forEach(({ p }) => reto(divL, rala(p, .06))); ufs.forEach(({ p }) => reto(ufL, rala(p, .04)));
    geo = { terra, div, ufs, longe, divL, ufL, perto: null };
  }
  /* De perto, só o pedaço em volta da tela, com os cantos arredondados */
  function perto(b) {
    const corta = (p, e, s, v) => { const r = []; for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], da = (a[e] - v) * s, dc = (c[e] - v) * s; if (da >= 0) r.push(a); if (da >= 0 !== dc >= 0) { const t = da / (da - dc); r.push([lerp(a[0], c[0], t), lerp(a[1], c[1], t)]); } } return r; };
    const P = new Path2D();
    for (const { p, c } of geo.terra) {
      if (c[0] > b[2] || c[2] < b[0] || c[1] > b[3] || c[3] < b[1]) continue;
      let q = p; if (c[0] < b[0] || c[2] > b[2] || c[1] < b[1] || c[3] > b[3]) { q = corta(q, 0, 1, b[0]); q = corta(q, 0, -1, b[2]); q = corta(q, 1, 1, b[1]); q = corta(q, 1, -1, b[3]); }
      const n = q.length; if (n < 3) continue;
      P.moveTo((q[n - 1][0] + q[0][0]) / 2, (q[n - 1][1] + q[0][1]) / 2);
      for (let i = 0; i < n; i++) { const a = q[i], d = q[(i + 1) % n]; P.quadraticCurveTo(a[0], a[1], (a[0] + d[0]) / 2, (a[1] + d[1]) / 2); }
      P.closePath();
    }
    return P;
  }
  function pertoL(l, b) { // divisas: só os pedaços que passam pela tela
    const P = new Path2D();
    for (const { p, c } of l) {
      if (c[0] > b[2] || c[2] < b[0] || c[1] > b[3] || c[3] < b[1]) continue; let on = false;
      for (let i = 1; i < p.length; i++) {
        const [x, y] = p[i - 1], [u, z] = p[i]; if (Math.max(x, u) < b[0] || Math.min(x, u) > b[2] || Math.max(y, z) < b[1] || Math.min(y, z) > b[3]) { on = false; continue; }
        if (!on) P.moveTo(x, y); on = true; const q = p[i + 1]; if (q) P.quadraticCurveTo(u, z, (u + q[0]) / 2, (z + q[1]) / 2); else P.lineTo(u, z);
      }
    }
    return P;
  }

  /* O desenho inteiro de um estado ou país. O 1a-geo.js só tem linhas soltas: a costa, as divisas dos países e as dos estados.
     Aqui as que passam em volta viram uma rede: as que se cruzam ganham um nó, e a ponta que ficou perto de outra linha é ligada a ela.
     Depois é só andar pela rede com a mão na parede da esquerda, a partir de um ponto de dentro, até voltar ao começo.
     Tudo em passos inteiros do GEO, com o norte para cima. */
  const ILHAS = { Portugal: [[-27.5, 38.5, 4], [-16.9, 32.8, 1]], Espanha: [[-15.7, 28.3, 3], [2.9, 39.6, 1.8]], Itália: [[9, 40.1, 1.5], [14, 37.5, 1.6]], Japão: [[142.8, 43.3, 2.6], [131.2, 32.8, 2], [133.4, 33.7, 1.4]], Grécia: [[24.9, 35.2, 1.4]], França: [[9.1, 42.1, .8]] };
  function rosto(lon, lat, raio) {
    const passo = GEO.passo, s = [lon / passo + .37, lat / passo + .41], R = raio / passo, FOLGA = 150, Q = 200, K = p => Math.round(p[0] * 100) * 1e8 + Math.round(p[1] * 100), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const bate = o => { const c = o.cc ||= caixaP(o.cru); return c[0] < s[0] + R && c[2] > s[0] - R && c[1] < s[1] + R && c[3] > s[1] - R; }, linhas = [...geo.div, ...geo.ufs].filter(bate), segs = [], viz = new Map(), liga = (a, b) => { const k = K(a), q = K(b); if (k === q) return; if (!viz.has(k)) viz.set(k, { p: a, v: new Map() }); if (!viz.has(q)) viz.set(q, { p: b, v: new Map() }); viz.get(k).v.set(q, b); viz.get(q).v.set(k, a); };
    const poe = (a, b, o) => { const g = { a, b, o, x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]), w: dist(a, b), nos: null, vez: 0 }; if (g.w) segs.push(g); return g; };
    for (const o of geo.terra) if (bate(o)) for (let i = 0, p = o.cru; i < p.length; i++) poe(p[i], p[(i + 1) % p.length], o);
    for (const o of linhas) o.g = o.cru.slice(1).map((b, i) => poe(o.cru[i], b, o));
    for (const g of segs) liga(g.a, g.b); const grau = p => viz.get(K(p))?.v.size || 0, no = (g, p) => { (g.nos ||= []).push(p); };
    const grade = new Map(), cels = (x0, y0, x1, y1, f) => { for (let x = Math.floor(x0 / Q); x <= Math.floor(x1 / Q); x++) for (let y = Math.floor(y0 / Q); y <= Math.floor(y1 / Q); y++) for (const g of grade.get(x * 1e5 + y) || []) f(g); };
    for (const g of segs) if (g.w < 8000) for (let x = Math.floor(g.x0 / Q); x <= Math.floor(g.x1 / Q); x++) for (let y = Math.floor(g.y0 / Q); y <= Math.floor(g.y1 / Q); y++) { const k = x * 1e5 + y; if (!grade.has(k)) grade.set(k, []); grade.get(k).push(g); }
    let vez = 0;
    for (const o of linhas) for (const h of o.g) { // onde duas linhas se cruzam
      vez++; const { a, b } = h, rx = b[0] - a[0], ry = b[1] - a[1]; if (!h.w) continue;
      cels(h.x0, h.y0, h.x1, h.y1, g => {
        if (g.vez === vez || g.o === o || g.x1 < h.x0 || g.x0 > h.x1 || g.y1 < h.y0 || g.y0 > h.y1) return; g.vez = vez; const sx = g.b[0] - g.a[0], sy = g.b[1] - g.a[1], d = rx * sy - ry * sx, ka = K(a), kb = K(b); if (!d || [g.a, g.b].some(p => K(p) === ka || K(p) === kb)) return;
        const t = ((g.a[0] - a[0]) * sy - (g.a[1] - a[1]) * sx) / d, u = ((g.a[0] - a[0]) * ry - (g.a[1] - a[1]) * rx) / d; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) { const x = [Math.round((a[0] + t * rx) * 100) / 100, Math.round((a[1] + t * ry) * 100) / 100]; no(g, x); no(h, x); }
      });
    }
    const pontas = new Map(), liga2 = [], cand = []; // as pontas soltas
    for (const o of linhas) for (const g of [o.g, [...o.g].reverse()]) {
      const p = g === o.g ? o.cru[0] : o.cru[o.cru.length - 1]; if (grau(p) !== 1 || pontas.has(K(p))) continue;
      let anda = 0, cruza = false; for (const h of g) { if (h.nos) cruza = true; anda += h.w; if (anda > FOLGA || cruza) break; } if (cruza) continue;
      const q = { p, solta: true }; pontas.set(K(p), q); vez++;
      cels(p[0] - FOLGA, p[1] - FOLGA, p[0] + FOLGA, p[1] + FOLGA, h => { if (h.vez === vez || h.o === o) return; h.vez = vez; const dx = h.b[0] - h.a[0], dy = h.b[1] - h.a[1], u = lim(0, 1, ((p[0] - h.a[0]) * dx + (p[1] - h.a[1]) * dy) / (h.w * h.w)), x = [h.a[0] + u * dx, h.a[1] + u * dy], d = dist(x, p); if (d < FOLGA) cand.push({ d, q, h, u, x }); });
    }
    const daVolta = (p, h, x, ate) => { const m = new Map([[K(p), 0]]), f = [p]; for (const a of f) { const d = m.get(K(a)); for (const [k, b] of viz.get(K(a)).v) { const w = d + dist(a, b); if (w < ate && !(m.get(k) <= w)) { m.set(k, w); f.push(b); } } } return [h.a, h.b].some(a => m.get(K(a)) + dist(a, x) < ate); }; // já dá para chegar lá sem ligar?
    for (const { d, q, h, u, x } of cand.sort((a, b) => a.d - b.d)) {
      if (!q.solta) continue; const v = u <= 0 ? h.a : u >= 1 ? h.b : d < 4 ? q.p : x; if (daVolta(q.p, h, v, d * 4)) continue;
      q.solta = false; const o = pontas.get(K(v)); if (o) o.solta = false; if (u > 0 && u < 1) { no(h, v); liga(v, h.a); liga(v, h.b); } if (v !== q.p) { liga2.push([v, q.p]); liga(v, q.p); }
    }
    viz.clear(); const fios = []; const fio = (a, b) => { if (K(a) !== K(b)) { liga(a, b); fios.push([a, b]); } };
    for (const g of segs) { let a = g.a; if (g.nos) for (const p of g.nos.sort((p, q) => dist(p, g.a) - dist(q, g.a))) { fio(a, p); a = p; } fio(a, g.b); } for (const [a, b] of liga2) fio(a, b);
    const cruz = []; for (const [a, b] of fios) if (a[1] > s[1] !== b[1] > s[1]) { const x = a[0] + (s[1] - a[1]) / (b[1] - a[1]) * (b[0] - a[0]); if (x > s[0]) cruz.push([x, a, b]); }
    for (const [, p, q] of cruz.sort((a, b) => a[0] - b[0]).slice(0, 10)) {
      let [a, b] = p[1] < q[1] ? [p, q] : [q, p], n = 0; const a0 = K(a), b0 = K(b), r = [a];
      do {
        if (r.length > 1 && K(r[r.length - 2]) === K(b)) r.pop(); else r.push(b); const v = viz.get(K(b)).v, ka = K(a), ang = Math.atan2(a[1] - b[1], a[0] - b[0]); let m = 9, c = null; // o beco sem saída se desfaz na volta
        for (const [k, x] of v) { if (k === ka && v.size > 1) continue; let t = (ang - Math.atan2(x[1] - b[1], x[0] - b[0])) % (2 * Math.PI); if (t <= 1e-12) t += 2 * Math.PI; if (t < m) { m = t; c = x; } } a = b; b = c;
      } while ((K(a) !== a0 || K(b) !== b0) && ++n < 12000);
      let dentro = false, A = 0; for (let i = 0; i < r.length; i++) { const [x, y] = r[i], [u, z] = r[(i + 1) % r.length]; A += x * z - u * y; if (y > s[1] !== z > s[1] && s[0] < x + (s[1] - y) / (z - y) * (u - x)) dentro = !dentro; }
      if (n >= 12000 || A <= 0 || !dentro) continue; const c = caixaP(r); return c[0] < s[0] - R || c[2] > s[0] + R || c[1] < s[1] - R || c[3] > s[1] + R ? null : r; // passou da janela: faltaram linhas
    }
    return null;
  }
  const contornos = new Map();
  function contorno(r) { // { d: o desenho em graus já projetados, longe: o mesmo com menos pontos, c: a caixa dele } ou null
    if (contornos.has(r.nome)) return contornos.get(r.nome);
    const n = GEO.nomes.find(x => x[0] === r.nome), l = r.lugs.find(l => l.gente.length) || r.lugs[0], onde = n ? [n[1], n[2]] : [l.l.lon, l.l.lat]; let f = null;
    if (r.nome !== 'Brasil') for (const raio of [7, 14, 34]) if (f = rosto(...onde, raio)) break;
    let x = null; if (f) {
      const c = caixaP(f), g = 1 / GEO.passo, ilhas = geo.terra.filter(o => { const q = o.cc ||= caixaP(o.cru), mx = (q[0] + q[2]) / 2, my = (q[1] + q[3]) / 2; if (q[2] - q[0] > 4.5 * g || q[3] - q[1] > 4.5 * g) return false; // as ilhas dele: coladas na costa, conhecidas, ou com um lugar da família
        if ((ILHAS[r.nome] || []).some(([a, b, d]) => Math.hypot(mx - a * g, my - b * g) < d * g) || r.lugs.some(l => l.l.lon * g > q[0] - 40 && l.l.lon * g < q[2] + 40 && l.l.lat * g > q[1] - 40 && l.l.lat * g < q[3] + 40)) return true;
        return q[0] < c[2] + 60 && q[2] > c[0] - 60 && q[1] < c[3] + 60 && q[3] > c[1] - 60 && o.cru.some(p => f.some(v => Math.abs(v[0] - p[0]) + Math.abs(v[1] - p[1]) < 60)); });
      const P = proj(f); x = { c: caixaP(P), longe: [P, ...ilhas.map(o => o.p)].map(p => 'M' + rala(p, .04).map(([a, b]) => a.toFixed(2) + ' ' + b.toFixed(2)).join('L') + 'Z').join(''), d: [P, ...ilhas.map(o => o.p)].map(p => p.map((q, i) => { const a = p[(i + 1) % p.length], m = [(q[0] + a[0]) / 2, (q[1] + a[1]) / 2], f = ([x, y]) => x.toFixed(3) + ' ' + y.toFixed(3); return i ? `Q${f(q)} ${f(m)}` : `M${f(m)}`; }).join('') + 'Z').join('') }; // cantos arredondados como os do chão
    }
    contornos.set(r.nome, x); return x;
  }

  /* ---------- Vista: a mesma da página, com borda elástica e um voo que sobe e desce em vez de atravessar o mundo rente ao chão ---------- */
  const MUNDO = { x0: -180, x1: 180, y0: my(79), y1: my(-57) };
  class VistaMapa extends Vista {
    limites(k) { const { w, h } = this.tamanho(), e = (t, a, b, m) => { const lo = t - b * k - m, hi = m - a * k; return lo > hi ? [(lo + hi) / 2, (lo + hi) / 2] : [lo, hi]; }; return { x: e(w, MUNDO.x0, MUNDO.x1, 0), y: e(h, MUNDO.y0, MUNDO.y1, h * .3) }; }
    vai(x, y, k, ms) {
      if (ms !== 0) porcento.anda();
      k = lim(this.min, this.max, k); const { w, h } = this.tamanho(), w0 = w / this.k, w1 = w / k, ax = (w / 2 - this.x) / this.k, ay = (h / 2 - this.y) / this.k, dx = (w / 2 - x) / k - ax, dy = (h / 2 - y) / k - ay, d = Math.hypot(dx, dy);
      if (calmo() && ms !== 0 && w && d + Math.abs(w1 - w0) > w0 * .02) jan.animate([{ opacity: .15 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }); // com menos movimento, troca de lugar e clareia
      if (calmo() || ms === 0 || !w || d < w0 * .6 && Math.abs(Math.log2(w0 / w1)) < 1.2) { super.vai(x, y, k, ms ?? 480); return; }
      const R = 1.38, R2 = R * R, d2 = d * d, b0 = (w1 * w1 - w0 * w0 + R2 * R2 * d2) / (2 * w0 * R2 * d || 1), b1 = (w1 * w1 - w0 * w0 - R2 * R2 * d2) / (2 * w1 * R2 * d || 1);
      const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), raso = d < 1e-9 * w0 || !isFinite(r1 - r0), tam = raso ? Math.abs(Math.log(w1 / w0)) / R : (r1 - r0) / R, T = ms ? ms / 1000 : lim(.7, 1.5, tam * .42), c = Math.cosh(r0);
      this.move('vai', s => {
        const e = lim(0, 1, s / T), z = (1 - oscila(1, 0, 8.5, 1, e)[0]) / (1 - oscila(1, 0, 8.5, 1, 1)[0]) * tam; let u, v;
        if (raso) { u = z / (tam || 1); v = w0 * Math.exp((w1 < w0 ? -1 : 1) * R * z); } else { u = w0 / (R2 * d) * (c * Math.tanh(R * z + r0) - Math.sinh(r0)); v = w0 * c / Math.cosh(R * z + r0); }
        const q = w / v; return [w / 2 - (ax + dx * u) * q, h / 2 - (ay + dy * u) * q, q];
      }, T, { fica: [x, y, k] }); this.meta = { x, y, k };
    }
  }

  /* ---------- Medidas ---------- */
  let G = null, V, est = { ramo: 0, ano: null, foco: 0, lugar: [], reg: '', em: null }, W = 0, H = 0, cel = false, sujo = true, zona = null; // est.em: o círculo debaixo do mouse
  const mola = (resposta, valor = 0) => new Mola({ valor, resposta, aoMudar: () => { sujo = true; pede(); } });
  const FN = { reg: () => `600 ${cel ? 16 : 18}px ${LETRA.nome}`, lug: () => `500 ${cel ? 13 : 13.5}px ${LETRA.ui}`, nm: () => `500 ${cel ? 13 : 14}px ${LETRA.nome}`, tit: () => `600 ${cel ? 16 : 17}px ${LETRA.nome}`, geo: () => `500 12px ${LETRA.ui}`, arco: () => `500 12.5px ${LETRA.ui}` };
  const larg = (s, f) => { medidor.font = f; return medidor.measureText(s).width; };
  const quantos = (n, a = 'pessoa', b = 'pessoas') => `${n} ${n === 1 ? a : b}`;
  const curto = pos => { const s = semTitulo(pos).split(' ').filter(x => !/^d[aeo]s?$/.test(x)), a = primeiro(pos); const u = s[s.length - 1]; return a.endsWith(u) ? a : `${a} ${u}`; };
  const nomeMapa = pos => { const t = semTitulo(pos); if (!cel && t.length < 27) return t; const c = curto(pos), p = c.split(' '); return cel && p.length > 2 && c.length > 17 ? `${p[0]} ${p[1][0]}. ${p.slice(2).join(' ')}` : c; };
  const visivel = q => (!est.ramo || ramo(q.pos) === est.ramo) && (est.ano == null || (q.ano != null && q.ano <= est.ano));
  const ESP = () => cel ? 14.5 : 16.5, RP = () => cel ? 5.4 : 6; // distância entre pontos abertos e raio de cada um
  const raioN = (o, n, nc) => n ? o.lugs ? (cel ? 13.5 + 1.75 * Math.sqrt(n) : 15.5 + 2.3 * Math.sqrt(n)) : (cel ? 10.5 + 1.9 * Math.sqrt(n) : 12 + 2.4 * Math.sqrt(n)) : nc ? 8 : 5;
  const partesDe = l => { const m = new Map(); for (const [c, prov] of l) { const x = m.get(c) || m.set(c, [c, 0, 0]).get(c); x[1]++; if (prov) x[2]++; } return [...m.values()].sort((a, b) => a[0] - b[0]); }; // [ramo, quantos, quantos só prováveis]
  const nascidos = r => (r.nat || []).filter(x => !est.ramo || x.ramo === est.ramo), porOrigem = () => est.ano == null; // com um ano marcado, o número passa a contar quem já apareceu nos papéis

  /* A lista com os nomes, que nasce em cima do lugar: uma, duas ou três colunas, conforme a gente */
  const LH = () => cel ? 30 : 26;
  function medeLista(l) {
    const n = l.gente.length; if (!n) { l.cx = [-10, -10, 10, 10]; return; }
    const lh = LH(), nc = n <= 6 ? 1 : n <= 26 || cel ? 2 : 3, nl = Math.ceil(n / nc), extra = (cel ? 26 : 28) + 24, cw = [];
    l.gente.forEach((q, i) => { q.nm = nomeMapa(q.pos); q.wn = larg(q.nm, FN.nm()); const c = Math.floor(i / nl); cw[c] = Math.max(cw[c] || 0, q.wn + extra); });
    const w = Math.max(cw.reduce((a, b) => a + b, 0) + (cw.length - 1) * 8, larg(l.nome, FN.tit()) + (l.aprox ? 20 : 0)) + 26, h = nl * lh + 50, x0 = -w / 2, y0 = -h / 2; l.cx = [x0, y0, -x0, -y0]; let x = x0 + 14;
    cw.forEach((c, i) => { l.gente.slice(i * nl, (i + 1) * nl).forEach((q, j) => { q.vn = [x + 7, y0 + 42 + (j + .5) * lh]; q.fim = x + c - 6; }); x += c + 8; });
  }

  /* ---------- Quando cada círculo se abre ---------- */
  const NK = 118, K0 = 2.2, PK = Math.log(1.08), grau1 = k => lim(0, NK - 1.001, Math.log(k / K0) / PK); // o que depende do zoom é calculado antes, em degraus de 8%, e lido com uma média entre dois degraus
  const desl = (o, k) => { const t = o.des; if (!t) return [0, 0]; const u = grau1(k), i = Math.floor(u); return [lerp(t[2 * i], t[2 * i + 2], u - i), lerp(t[2 * i + 1], t[2 * i + 3], u - i)]; };
  const rL = (l, k) => k >= l.kPonto && l.gente.length ? l.rp : l.r0; // o raio que o lugar vai ter neste zoom
  const cReg = (r, k) => { const [a, b] = desl(r, k); return [r.X * k + a, r.Y * k + b]; };
  const altoDe = l => l.gente.length ? l.cx[3] - l.cx[1] + 12 : 28;
  function centro(l, k, ab = 0) { // o meio do lugar: fechado, com o desvio de quem tem vizinho perto; com os nomes abertos, no ponto certo
    const [a, b] = desl(l, k); let y = 0;
    if (l.par) { if (!l.gente.length) ab = ab || l.par.a.valor; y = l.par.gente.length ? l.par.cx[3] : 20; for (const o of l.par.juntos) { if (o === l) break; y += altoDe(o); } y += l.gente.length ? 12 - l.cx[1] : 20; }
    return [l.X * k + lerp(a, 0, ab), l.Y * k + lerp(b, y, ab)];
  }
  /* Círculos que se tapariam são afastados, o mínimo que der, e ficam presos por um fio ao ponto certo.
     Vai do zoom mais perto para o mais longe, e cada degrau começa de onde o outro parou: assim nada pula. */
  function afasta() {
    const R = [...regs.values()], L = [...lugs.values()], tudo = [...R, ...L]; for (const o of tudo) { o.des = new Float64Array(NK * 2); o.sx = o.sy = 0; }
    for (let i = NK - 1; i >= 0; i--) {
      const k = K0 * Math.exp(PK * i), D = [];
      for (const r of R) if (k < r.kAbre * 1.09) D.push({ o: r, r, reg: true, x: r.X * k, y: r.Y * k, z: r.r0 });
      for (const l of L) if (k > l.reg.kAbre * .86) D.push({ o: l, r: l.reg, reg: false, x: l.X * k, y: l.Y * k, z: rL(l, k) });
      for (const d of D) { d.a = d.x + d.o.sx; d.b = d.y + d.o.sy; }
      for (let n = 0; n < 60; n++) {
        let bateu = false; if (n < 52) for (const d of D) { d.a += (d.x - d.a) * .07; d.b += (d.y - d.b) * .07; }
        for (let p = 0; p < D.length; p++) for (let q = p + 1; q < D.length; q++) {
          const A = D[p], B = D[q]; if (A.reg !== B.reg && A.r === B.r) continue;
          let dx = B.a - A.a, dy = B.b - A.b; const m = A.z + B.z + 7; if (Math.abs(dx) >= m || Math.abs(dy) >= m) continue;
          let h = Math.hypot(dx, dy); if (h >= m) continue; const f = m - h; if (h < .01) { dx = Math.cos(q * 2.4); dy = Math.sin(q * 2.4); h = 1; }
          const w = B.z * B.z / (A.z * A.z + B.z * B.z); A.a -= dx / h * f * w; A.b -= dy / h * f * w; B.a += dx / h * f * (1 - w); B.b += dy / h * f * (1 - w); bateu = true;
        }
        if (!bateu && D.every(d => Math.abs(d.a - d.x) + Math.abs(d.b - d.y) < .2)) break;
      }
      for (const d of D) { d.o.sx = d.a - d.x; d.o.sy = d.b - d.y; } for (const o of tudo) { o.des[2 * i] = o.sx; o.des[2 * i + 1] = o.sy; }
    }
  }
  function limiares() {
    const L = [...lugs.values()], longe = (a, b) => Math.hypot(a.X - b.X, a.Y - b.Y), solto = (l, z) => Math.max(0, ...L.filter(o => o !== l && o.par !== l && l.par !== o).map(o => (z + o.r0 + 6) / longe(l, o)));
    for (const o of [...regs.values(), ...L]) { o.r0 = raioN(o, o.nat ? Math.max(o.nat.length, o.gente.length) : o.lugs ? 0 : o.gente.filter(q => q.pres).length, o.gente.length); o.des = null; }
    for (const l of L) { l.rp = raioDe(l.gente.length) * ESP() + 8; l.kNome = l.kPonto = 1e9; }
    for (const r of regs.values()) { // a região se abre quando as cidades dela já não se tapam, ou quando ela está quase toda enquadrada
      r.kAbre = 1e9; if (!r.lugs.length) continue; r.kAbre = 0; const cheio = quadroDe(r).k; let k = 0; r.lugs.forEach((a, i) => { for (const b of r.lugs.slice(i + 1)) if (a.par !== b && b.par !== a && !(a.par && a.par === b.par)) k = Math.max(k, (a.r0 + b.r0) * .95 / longe(a, b)); });
      r.kAbre = Math.max(24, Math.min(k, cheio * .52)); for (const l of r.lugs) l.kPonto = Math.max(r.kAbre * 1.3, solto(l, l.rp));
    }
    // os nomes se abrem quando a lista não encosta em ninguém. Começa pelos lugares com pouca gente
    const caixa = (l, k, ab) => { const [x, y] = centro(l, k, ab && l.gente.length ? 1 : 0); if (ab && l.gente.length) return [x + l.cx[0] - 6, y + l.cx[1] - 6, x + l.cx[2] + 6, y + l.cx[3] + 6]; const z = rL(l, k) + 2; return [x - z, y - z, x + z, y + z]; };
    const falta = new Set(L.filter(l => l.gente.length && !l.par).map(l => [l, ...l.juntos]).sort((a, b) => a.reduce((s, l) => s + l.gente.length, 0) - b.reduce((s, l) => s + l.gente.length, 0)));
    for (let z = 24; z < 16000 && falta.size; z *= 1.05) {
      const bx = new Map(L.map(o => [o, caixa(o, z, o.kNome <= z)]));
      for (const g of falta) {
        if (z < g[0].reg.kAbre * 1.6) continue; const cs = g.map(l => { if (l.gente.length) return caixa(l, z, true); const [x, y] = centro(l, z, 1); return [x - 12, y - 12, x + 150, y + 12]; });
        if (L.some(o => { if (g.includes(o)) return false; const d = bx.get(o); return cs.some(c => c[0] < d[2] && d[0] < c[2] && c[1] < d[3] && d[1] < c[3]); })) continue;
        falta.delete(g); g.forEach((l, i) => { if (l.gente.length) { l.kNome = z; bx.set(l, cs[i]); } });
      }
    }
    for (const g of falta) for (const l of g) if (l.gente.length) l.kNome = Math.max(4200, l.reg.kAbre * 1.6);
    for (const l of L) l.kPonto = Math.min(l.kPonto, l.kNome);
    afasta(); V.max = Math.max(4200, Math.max(0, ...L.filter(l => l.kNome < 1e8).map(l => l.kNome)) * 1.5);
  }

  /* ---------- Enquadrar ---------- */
  function livre() { // o que sobra da tela, sem o cartão dos lugares e a barra dos anos
    if (zona) return zona; const l = areaLivre(W, H);
    if (!cel) { if (cartao.offsetWidth) l.l += cartao.offsetWidth + 12; if (temp.offsetHeight) l.b -= temp.offsetHeight + 4; if (!fala.hidden) l.b -= 66; } else if (painel.hidden) l.b -= fala.hidden ? 118 : 146;
    if (l.r - l.l < 120) l.l = Math.max(0, l.r - 120); return zona = l;
  }
  function encaixa(b, f, kmax = 1e9, kmin = 0) { // b em graus já projetados
    const l = livre(), aw = Math.max(60, l.r - l.l - f.l - f.r), ah = Math.max(60, l.b - l.t - f.t - f.b), k = Math.max(kmin, Math.min(kmax, aw / Math.max(1e-6, b[2] - b[0]), ah / Math.max(1e-6, b[3] - b[1])));
    return { k, x: l.l + f.l + aw / 2 - (b[0] + b[2]) / 2 * k, y: l.t + f.t + ah / 2 - (b[1] + b[3]) / 2 * k };
  }
  /* o maior zoom em que tudo o que se vê desses lugares cabe na parte livre da tela */
  function encaixaLug(ls, f, kmax, kmin = 1.5) {
    const l = livre(), aw = l.r - l.l - f.l - f.r, ah = l.b - l.t - f.t - f.b; let k = kmax, b;
    for (; ; k /= 1.03) {
      b = [1e9, 1e9, -1e9, -1e9]; const poe = (x, y, x0, y0, x1, y1) => { b[0] = Math.min(b[0], x + x0); b[1] = Math.min(b[1], y + y0); b[2] = Math.max(b[2], x + x1); b[3] = Math.max(b[3], y + y1); };
      for (const o of ls) { if (k < o.reg.kAbre) { const [x, y] = cReg(o.reg, k), z = o.reg.r0 + 4; poe(x, y, -z, -z, z, z); continue; } const ab = k >= o.kNome, [x, y] = centro(o, k, ab ? 1 : 0); if (ab) poe(x, y, ...o.cx); else { const z = rL(o, k); poe(x, y, -z, -z, z, z); } }
      if (k <= Math.max(kmin, V.min) || (b[2] - b[0] <= aw && b[3] - b[1] <= ah)) break;
    }
    return { k, x: l.l + f.l + aw / 2 - (b[0] + b[2]) / 2, y: l.t + f.t + ah / 2 - (b[1] + b[3]) / 2 };
  }
  const folga = () => cel ? { t: 26, r: 26, b: 18, l: 26 } : { t: 36, r: 60, b: 24, l: 60 };
  function quadroDe(r) { // as cidades da região
    if (!r.lugs.length) return quadroEstado(r); const l = r.lugs.filter(o => o.gente.length), kmin = r.kAbre * 1.04;
    return encaixaLug(l.length ? l : r.lugs, cel ? { t: 24, r: 60, b: 20, l: 60 } : { t: 30, r: 150, b: 24, l: 110 }, Math.max(r.lugs.length > 1 ? 900 : 260, kmin), kmin);
  }
  function quadroEstado(r) { // o estado inteiro
    const c = contorno(r)?.c, f = folga(), us = r.lugs.filter(l => !c || l.X > c[0] - 4 && l.X < c[2] + 4 && l.Y > c[1] - 4 && l.Y < c[3] + 4), g = us.length ? us : r.lugs.length ? r.lugs : [r], m = c ? 0 : 2.5;
    return encaixa([Math.min(c ? c[0] : 1e9, ...g.map(l => l.X - m)), Math.min(c ? c[1] : 1e9, ...g.map(l => l.Y - m)), Math.max(c ? c[2] : -1e9, ...g.map(l => l.X + m)), Math.max(c ? c[3] : -1e9, ...g.map(l => l.Y + m))], f, 260);
  }
  const daqui = r => !!SIGLA[r.nome] || r.nome === 'Brasil', BRASIL = [-74, my(5.4), -34.6, my(-33.9)];
  function mundo() { // ao abrir: o Brasil, mais perto dos estados onde há gente. Quem é de fora fica na beira
    const l = [...lugs.values(), ...[...regs.values()].filter(r => !r.lugs.length)], aqui = [...regs.values()].filter(daqui);
    if (aqui.length || !l.length) {
      const f = cel ? { t: 34, r: 24, b: 10, l: 6 } : { t: H < 520 ? 10 : 40, r: 30, b: 14, l: 30 }, a = encaixa(BRASIL, f, 22); if (!l.length) return a;
      const xs = aqui.flatMap(r => r.lugs.length ? r.lugs.map(o => o.X) : [r.X]), ys = aqui.flatMap(r => r.lugs.length ? r.lugs.map(o => o.Y) : [r.Y]), b = [Math.min(...xs) - 5, Math.min(...ys) - 5, Math.max(...xs) + 5, Math.max(...ys) + 5], perto = encaixa(b, f).k, k = Math.min(22, lim(a.k, a.k * 1.45, perto * .7)), u = (k / a.k - 1) / .45, m = BRASIL.map((x, i) => lerp(x, b[i], Math.min(1, u))), z = livre();
      return { k, x: (z.l + f.l + z.r - f.r) / 2 - (m[0] + m[2]) / 2 * k, y: (z.t + f.t + z.b - f.b) / 2 - (m[1] + m[3]) / 2 * k };
    }
    const X = l.map(o => o.X), Y = l.map(o => o.Y), f = 2.5, a = encaixa([Math.min(...X) - f, Math.min(...Y) - f, Math.max(...X) + f, Math.max(...Y) + f], folga(), 30); return encaixaLug([...lugs.values()], cel ? { t: 30, r: 44, b: 30, l: 60 } : H < 520 ? { t: 14, r: 40, b: 14, l: 40 } : { t: 40, r: 90, b: 40, l: 90 }, a.k);
  }

  /* ---------- O desenho de cima: SVG ---------- */
  const CAM = ['tons', 'luz', 'geo', 'fios', 'arcos', 'rodas', 'folhas', 'gente', 'rots', 'anosV'];
  function constroi() {
    const ch = [estado.pistas, estado.esconder, estado.origem, cel, W, H].join(); if (ch === feito) return; feito = ch; zona = null;
    est.reg = regs.has(est.reg) ? est.reg : ''; junta(); if (!geo) abreGeo(); nomesG.clear();
    G = S('g'); G.cam = {}; svg.replaceChildren(S('defs', {}, S('radialGradient', { id: 'mSombra' }, ...[[.68, .2], [.84, .09], [1, 0]].map(([o, a]) => S('stop', { offset: o, 'stop-opacity': a })))), G); for (const k of CAM) G.append(G.cam[k] = S('g', { class: 'm-' + k }));
    G.cam.luz.append(G.luz = S('path', { class: 'mLuz', 'vector-effect': 'non-scaling-stroke' })); luzDe = '';
    for (const o of [...regs.values(), ...lugs.values()]) {
      const at = o.lugs ? { 'data-r': o.nome } : { 'data-l': o.slug }; o.pos = null; o.ver = 0; o.raio = 0; o.vazio = false;
      o.fio = S('path', { class: 'mFio' }); o.pino = S('circle', { class: 'mPino', r: 2.6 }); G.cam.fios.append(o.fio, o.pino);
      o.miolo = S('g'); o.sm = S('circle', { cy: 1.5, fill: 'url(#mSombra)' }); o.disco = S('circle', { class: `mDisco${o.aprox ? ' aprox' : ''}` }); o.anel = S('circle', { class: 'mAnel' });
      o.el = S('g', { class: 'mRoda', role: 'button', tabindex: 0, ...at }, o.sm, o.disco, o.miolo, o.anel); G.cam.rodas.append(o.el);
      o.rot = S('g', { class: 'mRot' + (o.lugs ? ' reg' : ''), 'aria-hidden': 'true', ...at }, o.toque = S('rect', { class: 'alvo' }), o.tx = S('text')); G.cam.rots.append(o.rot);
      const sg = o.lugs && estado.origem !== 'nao' && siglaDe(o.nome), dx = sg ? 28 : 0; if (sg) o.rot.append(bandeiraSVG(sg, 10.5, 11.5, 8)); // a bandeira do estado vai colada ao nome
      o.w = dx + larg(o.nome, o.lugs ? FN.reg() : FN.lug()); o.h = o.lugs ? 22 : 18; if (dx) o.tx.setAttribute('x', dx); if (o.lugs) { o.rot.append(o.sub = S('text', { class: 'mSub', x: dx, y: 33 })); o.sub.textContent = 'em papéis'; G.cam.tons.append(o.tom = S('path', { class: 'mTom', 'vector-effect': 'non-scaling-stroke' })); o.tomD = 0; o.tomA = mola(.6, contornos.has(o.nome) ? 1 : 0); } o.tx.textContent = o.nome; o.tx.setAttribute('y', o.lugs ? 17 : 14); for (const [a, x] of Object.entries({ x: -6, y: -5, width: o.w + 12, height: o.h + 10 })) o.toque.setAttribute(a, n1(x));
      if (!o.lugs) { medeLista(o); o.folha = null; }
    }
    // na ordem do mais novo para o mais antigo, os citados por baixo
    for (const q of [...pares].sort((a, b) => a.pres - b.pres || b.pos - a.pos)) {
      const l = q.lug, t = ramo(q.pos), rp = RP();
      q.sf = S('g', {}, S('circle', { class: 'fd', r: rp + 1.5 }), seloSVG(nivel(q.pos), 0, 0, rp + .4)); if (q.talvez) q.sf.append(S('circle', { class: 'orb', r: rp + 2.6 }));
      q.el = S('g', { class: `cel mP t${t}${q.pres ? '' : ' so'}`, 'data-pos': q.pos, 'data-l': l.slug, tabindex: -1, role: 'button', 'aria-label': `${rotuloFala(q.pos)}. ${relacao(q)}` }, q.sf); G.cam.gente.append(q.el);
      const lh = LH(), x0 = -13, x1 = q.fim - q.vn[0]; q.ng = S('g', { class: 'mNome' }, S('rect', { class: 'alvo', x: x0, y: -lh / 2, width: n1(x1 - x0 + 4), height: lh, rx: 8 }), S('text', { x: 13, y: 4.8 })); q.ng.lastChild.textContent = q.nm;
      q.ng.append(marcaOrigem('p' + q.pos, x1 - 12, -6.5, 13, { r: 6.5, fora: 0 }) || ''); q.el.prepend(q.ng);
    }
    for (const v of viagens) { v.el = null; v.h = v.c = null; }
    montaBeiras(); contagem(true); limiares(); q0 = null; sujo = true; if (!k0) V.x = V.y = 0; preparaContornos();
  }
  function listaSVG(l) { // o cartão em que os nomes ficam
    const [x, y, z, w] = l.cx, r = (d, c) => S('rect', { class: c, x: x - d, y: y - d + (d ? 3 : 0), width: z - x + 2 * d, height: w - y + 2 * d, rx: 16 + d }), t = S('text', { class: 'mTit', x: x + 16, y: y + 27 }); t.textContent = l.nome;
    l.folha = S('g', { class: 'mLista', role: 'button', tabindex: 0, 'data-l': l.slug, 'aria-label': `${l.nome}, ${quantos(l.gente.length)}. Abrir o lugar` }, ...[14, 11.5, 9, 7, 5, 3, 1].map(d => r(d, 'mSomb')), r(0, 'mPapel'), t); if (l.aprox) l.folha.append(S('circle', { class: 'mAprox', cx: x + 16 + larg(l.nome, FN.tit()) + 13, cy: y + 21, r: 5 }));
    G.cam.folhas.append(l.folha);
  }

  /* Quantos aparecem com o ano e o ramo de agora. O círculo cresce ou encolhe com mola */
  const arco = (r, a, b) => { const p = t => `${n2(Math.cos(t) * r)} ${n2(Math.sin(t) * r)}`, g = b - a; return g > 6.28 ? `M${p(a)}A${n2(r)} ${n2(r)} 0 1 1 ${p(a + Math.PI)}A${n2(r)} ${n2(r)} 0 1 1 ${p(a)}` : `M${p(a)}A${n2(r)} ${n2(r)} 0 ${g > Math.PI ? 1 : 0} 1 ${p(b)}`; };
  function contagem(novo) {
    const filtro = est.ano != null || !!est.ramo;
    for (const o of [...regs.values(), ...lugs.values()]) {
      const g = o.lugs ? [...new Set(o.gente.map(q => q.pos))].map(p => { const l = porPos.get(p).filter(q => q.reg === o && visivel(q)); return l.length ? { pos: p, pres: l.some(q => q.pres) } : null; }).filter(Boolean) : o.gente.filter(visivel);
      const nat = o.lugs && porOrigem() ? nascidos(o) : null; o.np = g.filter(q => q.pres).length; o.n = nat ? nat.length : o.np; o.nc = nat ? nat.length ? 0 : g.length : g.length - o.n; o.partes = partesDe(nat ? nat.map(x => [x.ramo, x.provavel]) : g.filter(q => q.pres).map(q => [ramo(q.pos)]));
      if (o.sub) { const s = !porOrigem() && o.n > 0; o.h = s ? 38 : 22; o.sub.style.display = s ? '' : 'none'; } const ch = o.partes.join('|') + '/' + o.nc, vazio = !o.n && !g.length && (filtro || !o.papeis); if (!novo && ch === o.ch && vazio === o.vazio) continue; o.ch = ch;
      const r0 = o.raio * o.s.valor, r = raioN(o, o.n, o.nc);
      if (vazio) { if (!o.vazio || novo) { o.vazio = true; o.s.vai(0); } }
      else { o.vazio = false; o.raio = r; vesteRoda(o); if (novo || !est.ano && !filtro && !r0) o.s.poe(1); else { o.s.valor = lim(0, 1.6, r0 / r); o.s.vai(1, { resposta: .42 }); if (est.ano != null && r > r0 + .2) pulsa(o); } }
      o.fala = o.lugs ? `${o.nome}: ${[nat?.length ? diz(o) : '', o.np ? `${quantos(o.np)} em papéis` : g.length ? `${g.length} só citad${g.length > 1 ? 'as' : 'a'}` : ''].filter(Boolean).join('. ') || (vazio ? 'ninguém até aqui' : quantos(o.papeis, 'papel', 'papéis'))}` : `${o.nome}, ${o.n ? quantos(o.n) : ''}${o.nc ? `${o.n ? ' e mais ' : ''}${o.nc} só citad${o.nc > 1 ? 'as' : 'a'}` : ''}${!g.length ? vazio ? 'ninguém até aqui' : quantos(o.papeis, 'papel', 'papéis') : ''}${o.aprox ? ', ponto aproximado' : ''}`; o.el.setAttribute('aria-label', o.fala + (o.lugs ? '. Chegar perto' : '. Abrir o lugar'));
    }
    sujoR = sujo = true; vesteBeiras(); pintaConta();
  }
  /* Quantos nasceram ali: o certo e o provável nunca se misturam numa frase só */
  function diz(r, curto) { // curto: para a pílula do celular
    const l = nascidos(r), p = l.filter(x => x.provavel).length, c = l.length - p; return !p ? `${c} ${c > 1 ? 'nasceram' : 'nasceu'} aqui` : !c ? `${p} ${p > 1 ? 'devem' : 'deve'} ter nascido aqui` : `${c} ${c > 1 ? 'nasceram' : 'nasceu'}${curto ? `, ${p}` : ` aqui, ${p > 1 ? `outros ${p}` : 'mais um'}`} é provável`;
  }
  function vesteRoda(o) { // o anel repartido pela cor dos ramos, com o número no meio
    const r = o.raio, e = Math.max(2.8, r * .15), rr = r - e / 2 - 1.6, t = o.n, vao = o.partes.length > 1 ? (e * .28 + 1.6) / rr : 0, f = []; let a = -Math.PI / 2; o.disco.classList.toggle('so', !t);
    for (const [c, n, prov] of o.partes) { // de cada ramo, primeiro os certos e depois, em cor clara, os prováveis
      const b = a + 2 * Math.PI * n / t, a1 = a + vao / 2, b1 = Math.max(a1 + .02, b - vao / 2), m = b1 - (b1 - a1) * (prov || 0) / n, poe = (x, y, k) => f.push(S('path', { class: `mArco t${c}${k}`, 'stroke-width': n2(e), d: arco(rr, x, y) })); if (n > (prov || 0)) poe(a1, m, ''); if (prov) poe(m, b1, ' prov'); a = b;
    }
    if (t) { const z = lim(11.5, 24, r * (t > 99 ? .58 : .7)), x = S('text', { class: 'mNum', y: n1(z * .355), 'text-anchor': 'middle', 'font-size': n1(z) }); x.textContent = t; f.push(x); } else if (!o.nc || o.lugs) f.push(S('circle', { class: 'mSoPapel', r: 3 }));
    o.miolo.replaceChildren(...f);
  }
  function pulsa(o) { // chegou gente: um anel sai do círculo
    if (calmo() || !o.at) return; const c = S('circle', { class: `mPulso t${o.partes.at(-1)?.[0] || 0}`, r: o.raio }); o.el.prepend(c); const f = () => c.remove(); c.animate([{ r: o.raio + 'px', opacity: .55 }, { r: o.raio + 16 + 'px', opacity: 0 }], { duration: 800, easing: 'cubic-bezier(.23,1,.32,1)' }).finished.then(f, f);
  }

  /* Texto da relação da pessoa com o lugar */
  /* Texto da relação da pessoa com o lugar */
  function relacao(q, aqui = 'aqui') {
    const f = eMulher(q.pos), r = [], ano = x => x.ano ? ` em ${x.ano}` : '', faixa = l => { const a = [...new Set(l.map(x => x.ano).filter(Boolean))].sort((x, y) => x - y); return !a.length ? '' : a.length === 1 ? ` em ${a[0]}` : ` de ${a[0]} a ${a[a.length - 1]}`; };
    if (q.nasceu) r.push(q.nasceu.batismo ? `foi batizad${f ? 'a' : 'o'} ${aqui}${ano(q.nasceu)}` : `${q.nasceu.talvez ? 'deve ter nascido' : 'nasceu'} ${aqui}${ano(q.nasceu)}`);
    if (q.viveu.length && !(q.nasceu?.ano && q.viveu.every(x => x.ano === q.nasceu.ano))) { const c = q.viveu.filter(x => !x.talvez); r.push(c.length ? `viveu ou apareceu ${aqui}${faixa(c)}` : `talvez tenha ${aqui ? 'aparecido ' + aqui : 'aparecido'}${faixa(q.viveu)}`); }
    if (q.morreu) r.push(`${q.morreu.talvez ? 'deve ter morrido' : 'morreu'} ${aqui}${ano(q.morreu)}`);
    if (!r.length) r.push(`só é citad${f ? 'a' : 'o'} ${aqui}${faixa(q.citada)}`);
    const s = r.length > 1 ? r.slice(0, -1).join(', ') + ' e ' + r[r.length - 1] : r[0];
    return maiuscula(s.replace(/ {2,}/g, ' ').trim());
  }

  /* ---------- Um quadro ----------
     Arrastar não desenha nada: o SVG e o canvas, já pintados com uma folga em volta da tela, só são empurrados. Zoom, abertura e contagem refazem o SVG. */
  const FOLGA = .22; // quanto as duas folhas passam da tela, de cada lado
  let k0 = 0, q0 = null, sujoR = true, seco = true, raiz = { x: 0, y: 0 }, base = null, tq = 0, ligado = false, focar = null;
  function pede() { if (!ligado) { ligado = true; relogio.liga(quadro); } }
  function quadro() {
    ligado = false; if (!G || !W || estado.modo !== 'mapa') return false;
    if (V.k !== k0 || sujo) desenhaTudo(); segueChao(); if (V.raf) pede(); return false;
  }
  function aplica(x, y, k) {
    if (k !== k0 || !G) pede(); else { empurra(); segueChao(); }
    beiras(); clearTimeout(tq); tq = setTimeout(assenta, 150);
  }
  function empurra() { // o SVG anda inteiro. Longe demais do lugar em que foi desenhado, é refeito em volta da tela
    const dx = V.x - raiz.x, dy = V.y - raiz.y; if (Math.abs(dx) > W * FOLGA || Math.abs(dy) > H * FOLGA) { sujo = true; pede(); }
    svg.style.transform = dx || dy ? `translate3d(${n2(dx)}px,${n2(dy)}px,0)` : 'none';
  }
  function assenta() { // parou: tudo volta a ficar nítido e no lugar certo
    clearTimeout(tq); if (!G || !W) return; if (V.raf || V.dedos.size) { tq = setTimeout(assenta, 150); return; }
    if (raiz.x !== V.x || raiz.y !== V.y) desenhaTudo(); if (base && (base.k !== V.k || Math.abs(base.x - V.x) > W * FOLGA * .5 || Math.abs(base.y - V.y) > H * FOLGA * .5)) pintaChao();
    marcaConta(); if (focar) { const o = focar; focar = null; const l = o.lugs ? [...o.lugs].sort((a, b) => b.n - a.n)[0] : o; (o.lugs && !o.alvo ? o.el : l.alvo && l.folha || l.el).focus({ preventScroll: true }); }
  }
  /* Quem deve estar aberto neste zoom. Um pouco de folga na volta, para não abrir e fechar na beirada */
  function decide(k) {
    let mudou = false; const dela = cel && est.foco && !painel.hidden && new Set(porPos.get(est.foco)?.map(q => q.lug)); // no celular, com a ficha de alguém por cima, só os lugares dela se abrem
    const vai = (m, a) => { if (seco) m.poe(a); else if (m.alvo !== a) m.vai(a); };
    for (const r of regs.values()) {
      const a = k >= r.kAbre * (r.alvo ? .93 : 1) ? 1 : 0; if (r.alvo !== a) mudou = true; r.alvo = a; vai(r.a, a);
      for (const l of r.lugs) { const pode = a && l.gente.length && (!dela || dela.has(l)), n = pode && k >= l.kNome * (l.alvo ? .95 : 1) ? 1 : 0, p = n || pode && k >= l.kPonto * (l.alvoP ? .94 : 1) ? 1 : 0; if (l.alvo !== n || l.alvoP !== p) mudou = true; l.alvo = n; l.alvoP = p; vai(l.a, n); vai(l.p, p); }
    }
    return mudou;
  }
  const tr = (e, x, y, s) => { const t = `translate(${n1(x)} ${n1(y)})${s != null && s !== 1 ? ` scale(${Math.round(s * 1e3) / 1e3})` : ''}`; if (e._t !== t) { e._t = t; e.setAttribute('transform', t); } };
  const op = (e, o) => { o = n2(o); if (e._o !== o) { const b = !e._o, a = !o; e._o = o; e.style.opacity = o === 1 ? '' : o; if (a !== b || a) e.style.display = a ? 'none' : ''; } return o > 0; };
  const RAIO = (c, r) => { r = n1(r); if (c._r !== r) { c._r = r; c.setAttribute('r', r); } };
  const RAIZ = () => { raiz = { x: V.x, y: V.y }; G.setAttribute('transform', `translate(${n2(V.x + Math.round(W * FOLGA))} ${n2(V.y + Math.round(H * FOLGA))})`); svg.style.transform = 'none'; };
  function desenhaTudo() {
    const k = V.k; sujo = false; RAIZ(); if (decide(k)) { sujoR = true; if (est.reg) mudaArcos(); } const q = Math.round(Math.log2(k) * 8);
    if (q !== q0 || sujoR) { q0 = q; sujoR = false; rotula(k); }
    coloca(k); k0 = k; seco = false; sujo = false;
  }
  const apagado = o => est.foco && !porPos.get(est.foco)?.some(q => q.lug === o || q.reg === o);
  function coloca(k) {
    const m = [-V.x - W * FOLGA, -V.y - H * FOLGA, -V.x + W * (1 + FOLGA), -V.y + H * (1 + FOLGA)], perto = (x, y, r) => x + r > m[0] && y + r > m[1] && x - r < m[2] && y - r < m[3], esp = ESP();
    const roda = (o, x, y, alfa, escala, R, mi) => { // o círculo, do tamanho de agora
      o.at = [x, y]; o.zr = R * escala; if (!op(o.el, perto(x, y, R + 30) && escala > .02 ? alfa : 0)) return; tr(o.el, x, y, escala); RAIO(o.disco, R); RAIO(o.sm, R + Math.min(6, 1.5 + R * .35)); RAIO(o.anel, R + 3.4); op(o.miolo, mi);
    };
    const fio = (o, x, y, alfa) => { // preso ao ponto certo do mapa, quando foi para o lado
      const px = o.X * k, py = o.Y * k, d = Math.hypot(x - px, y - py), so = d > o.zr + 3 && perto(px, py, 40) ? alfa : 0; if (op(o.pino, so)) { tr(o.pino, px, py); op(o.fio, so); o.fio.setAttribute('d', `M${n1(px)} ${n1(py)}L${n1(x)} ${n1(y)}`); } else op(o.fio, 0);
    };
    for (const r of regs.values()) {
      const [rx, ry] = cReg(r, k), v = r.a.valor, s = r.s.valor, ap = apagado(r) ? .28 : 1; roda(r, rx, ry, (1 - passa01(0, .6, v)) * ap, s * (1 - .35 * v), r.raio, 1); fio(r, rx, ry, (1 - passa01(0, .4, v)) * lim(0, 1, s) * ap); poeRot(r, rx, ry, 1 - passa01(0, .35, v), ap);
      for (const l of r.lugs) {
        const p = l.p.valor, q = l.a.valor, [cx, cy] = centro(l, k, q), x = lerp(rx, cx, v), y = lerp(ry, cy, v), al = apagado(l) ? .28 : 1, sl = l.s.valor, R = lerp(l.raio, l.gente.length ? l.rp : l.raio, p), vis = passa01(.12, .7, v);
        roda(l, x, y, vis * (1 - passa01(.1, .7, q)) * al, lerp(.35, 1, v) * lerp(sl, l.vazio ? sl : 1, p), R, 1 - passa01(0, .5, p)); fio(l, x, y, vis * (1 - passa01(0, .5, q)) * lim(0, 1, sl) * al); poeRot(l, x, y, passa01(.5, 1, v) * (1 - passa01(0, .4, q)), al);
        if (q > .01 && !l.folha) listaSVG(l); if (l.folha && op(l.folha, perto(x, y, l.cx[2] + l.cx[3]) ? passa01(.15, .75, q) : 0)) tr(l.folha, x, y, lerp(.9, 1, q));
        for (const g of l.gente) {
          const ve = visivel(g), a = ve && p > .02 && perto(x, y, l.rp + l.cx[2] + l.cx[3]) ? passa01(.05, .55, p) : 0; g.x = x + lerp(g.vl[0] * esp * p, g.vn[0], q); g.y = y + lerp(g.vl[1] * esp * p, g.vn[1], q); g.ap = a > .4;
          if (!op(g.el, a * (est.foco && est.foco !== g.pos ? lerp(.3, .72, q) : 1))) continue; tr(g.el, g.x, g.y); tr(g.sf, 0, 0, lerp(.35, 1, p) * (g.pres ? 1 : .66)); op(g.ng, passa01(.45, 1, q));
        }
      }
    }
    tons(k); luz(k); arcos(k); beiras(); for (const [e, x, y] of geoV) tr(e, x * k, y * k);
  }
  function poeRot(o, x, y, ve, ap) {
    if (!op(o.rot, o.pos != null && o.ver && !o.vazio ? ve * ap : 0)) return;
    const [a, b] = lado(o.pos, o.zr, o.w, o.h); tr(o.rot, x + a, y + b);
  }

  /* ---------- Rótulos que não se tapam ---------- */
  const lado = (i, z, w, h) => { const d = z * .72 + 4; return [[z + 7, -h / 2], [-z - 7 - w, -h / 2], [-w / 2, z + 5], [-w / 2, -z - 4 - h], [d, -d - h + 8], [d, d - 8], [-d - w, -d - h + 8], [-d - w, d - 8]][i]; };
  const nomesG = new Map(); let geoV = [], caixas = [];
  const noMar = (e, x, y) => e.classList.toggle('noMar', !medidor.isPointInPath(geo.longe, x, y, 'evenodd')); // a borda do nome tem a cor do que está embaixo
  function rotula(k) {
    const ob = (beiras(), postas.map(b => ({ o: b, b: [b.x - b.w / 2 - V.x - 4, b.y - 20 - V.y, b.x + b.w / 2 - V.x + 4, b.y + 20 - V.y] }))), liv = livre(), jn = [liv.l + 6 - V.x, liv.t - V.y, liv.r - 6 - V.x, liv.b - V.y], F = [];
    const area = (b, o) => { const x = Math.min(b[2], o[2]) - Math.max(b[0], o[0]), y = Math.min(b[3], o[3]) - Math.max(b[1], o[1]); return x > 0 && y > 0 ? x * y : 0; };
    const bola = (b, c) => { const dx = Math.max(b[0] - c[0], 0, c[0] - b[2]), dy = Math.max(b[1] - c[1], 0, c[1] - b[3]), d = c[2] - Math.hypot(dx, dy); return d > 0 ? d * 26 + 40 : 0; }; // c: [x, y, raio]
    const soma = (b, eu) => ob.reduce((s, o) => s + (o.o === eu ? 0 : o.c ? bola(b, o.c) : area(b, o.b)), 0), fora1 = (b, x, y) => x > jn[0] && x < jn[2] && y > jn[1] && y < jn[3] && (b[0] < jn[0] || b[2] > jn[2] || b[1] < jn[1] || b[3] > jn[3]);
    for (const r of regs.values()) {
      if (!r.alvo) { const [x, y] = cReg(r, k); if (!r.vazio) { ob.push({ o: r, c: [x, y, r.raio + 2] }); F.push({ o: r, x, y, z: r.raio }); } continue; }
      for (const l of r.lugs) { if (l.vazio) continue; const [x, y] = centro(l, k, l.alvo); if (l.alvo) { ob.push({ o: l, b: [x + l.cx[0], y + l.cx[1], x + l.cx[2], y + l.cx[3]] }); l.ver = 0; continue; } const z = l.alvoP ? l.rp : l.raio; ob.push({ o: l, c: [x, y, z + 2] }); F.push({ o: l, x, y, z }); }
    }
    for (const { o, x, y, z } of F.sort((a, b) => !!b.o.lugs - !!a.o.lugs || b.o.n - a.o.n || b.o.papeis - a.o.papeis)) {
      let m = 0, mn = 1e9, mb = null; for (let i = 0; i < 8; i++) { const [a, c] = lado(i, z, o.w, o.h), b = [x + a - 2, y + c, x + a + o.w + 2, y + c + o.h], s = soma(b, o) + (fora1(b, x, y) ? 420 : 0) + i * 3 - (o.pos === i ? 9 : 0); if (s < mn) { mn = s; m = i; mb = b; } }
      const ver = o.lugs ? mn < 900 : mn < 60; if (o.pos !== m || !o.ver && ver) { if (o.pos != null && !seco && !calmo()) o.tx.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }); o.pos = m; } o.ver = ver ? 1 : 0; if (ver) { ob.push({ o, b: mb }); noMar(o.rot, (mb[0] + mb[2]) / 2 / k, (mb[1] + mb[3]) / 2 / k); }
    }
    caixas = ob.map(o => o.b || [o.c[0] - o.c[2], o.c[1] - o.c[2], o.c[0] + o.c[2], o.c[1] + o.c[2]]); // os anos dos caminhos desviam daqui
    // nomes de estados e países, bem de leve, só onde sobra lugar
    for (const [e] of geoV) op(e, 0); geoV = []; const FX = { 0: [30, 260], 1: [15, 64], 2: [22, 90], 3: [46, 170] };
    for (const [t, lo, la, p] of GEO.nomes) {
      const [a, b] = FX[p]; if (k < a || k > b || t === 'Brasil' || regs.has(t) && (!regs.get(t).alvo || est.reg === t)) continue; const X = lo, Y = my(la), x = X * k, y = Y * k;       const w = larg(t, FN.geo()), c = [x - w / 2 - 5, y - 9, x + w / 2 + 5, y + 9]; if (c[0] < jn[0] || c[2] > jn[2] || c[1] < jn[1] || c[3] > jn[3] || soma(c) > 0) continue; let e = nomesG.get(t); if (!e) { e = S('text', { 'text-anchor': 'middle', y: 4 }); e.textContent = t; nomesG.set(t, e); G.cam.geo.append(e); } noMar(e, X, Y); geoV.push([e, X, Y]); op(e, Math.min(1, Math.log2(k / a) * 4 + .3, Math.log2(b / k) * 4 + .3)); ob.push({ b: c });
    }
  }

  /* ---------- O estado escolhido ---------- */
  let luzDe = ''; const mLuz = new Mola({ resposta: .5, aoMudar: () => { sujo = true; pede(); } });
  function luz(k) {
    const r = regs.get(est.reg); if (r && luzDe !== r.nome) { const c = contorno(r); luzDe = r.nome; G.luz.setAttribute('d', c?.d || ''); }
    if (op(G.luz, mLuz.valor * (1 - passa01(200, 430, k)))) G.luz.setAttribute('transform', `scale(${k})`);
  }
  /* Onde nasceu gente, o chão ganha cor: mais forte onde nasceram mais. O desenho de cada estado fica pronto um de cada vez, quando nada se move, e ele acende */
  let tc = 0; function preparaContornos() { clearTimeout(tc); const l = ordem.filter(r => !contornos.has(r.nome)), f = () => { const r = l.shift(); if (!r) return; if (V.raf || V.dedos.size || estado.modo !== 'mapa' || $('#quadro > canvas')) l.unshift(r); else { contorno(r); r.tomA.vai(1); } tc = setTimeout(f, 60); }; tc = setTimeout(f, 420); }
  function tons(k) {
    const max = Math.sqrt(Math.max(1, ...ordem.map(r => r.nat?.length || 0))), some = 1 - passa01(200, 430, k);
    for (const r of regs.values()) {
      const c = r.nat && contornos.get(r.nome), n = !r.n ? 0 : porOrigem() ? r.n : r.nat?.length || 0, a = c && n ? r.tomA.valor * lim(0, 1, r.s.valor) * some * (.1 + .14 * Math.sqrt(n) / max) * (est.foco ? .5 : 1 - .6 * mLuz.valor) : 0, x = V.x, y = V.y;
      if (!op(r.tom, c && c.c[2] * k + x > -W * FOLGA && c.c[0] * k + x < W * (1 + FOLGA) && c.c[3] * k + y > -H * FOLGA && c.c[1] * k + y < H * (1 + FOLGA) ? a : 0)) continue;
      const d = k < 34 ? 1 : 2; if (r.tomD !== d) { r.tomD = d; r.tom.setAttribute('d', d === 1 ? c.longe : c.d); } r.tom.setAttribute('transform', `scale(${k})`);
    }
  }

  /* ---------- Quem é de fora, na beira da tela ----------
     Fica numa folha à parte, por cima, para o arrasto não redesenhar o mapa. A etiqueta escorrega pela beira e some quando o país entra na tela. */
  let postas = [], deFora = [];
  function montaBeiras() {
    $$('button', beira).forEach(b => b.remove()); const tela = $('svg', beira); tela.replaceChildren(); postas = []; const aqui = ordem.filter(daqui); deFora = aqui.length ? ordem.filter(r => !daqui(r)) : [];
    for (const r of deFora) {
      const n = new Map(); for (const v of viagens) if (v.grande) for (const [a, b] of [[v.de.reg, v.para.reg], [v.para.reg, v.de.reg]]) if (a === r && daqui(b)) n.set(b, (n.get(b) || 0) + 1);
      r.porta = [...n].sort((a, b) => b[1] - a[1])[0]?.[0] || aqui[0]; r.on = false; r.bw = 0; r.risco = S('path'); r.pe = S('circle', { r: 3 }); tela.append(r.gb = S('g', {}, r.risco, r.pe));
      r.be = document.createElement('button'); r.be.type = 'button'; r.be.className = 'mBe'; r.be.dataset.r = r.nome; r.be.inert = true; r.be.innerHTML = `${emblema(r, 20)}<b>${T(r.nome)}</b><small></small>`; beira.append(r.be);
    }
  }
  function vesteBeiras() { for (const r of deFora) { const s = porOrigem() ? r.n ? String(r.n) : r.np ? `${r.np} em papéis` : 'só papéis' : `${r.n} em papéis`; if (r.be.lastChild.textContent !== s) { r.be.lastChild.textContent = s; r.bw = 0; } r.be.setAttribute('aria-label', `${r.fala}. Ir até lá`); r.gb.setAttribute('class', `t${r.partes[0] ? r.partes.reduce((a, b) => b[1] > a[1] ? b : a)[0] : 0}${r.on ? ' on' : ''}`); } }
  function beiras() {
    postas = []; if (!deFora.length || !W) return; beira.classList.toggle('seco', seco); const longe = V.k <= (V.cem || 0) * 1.7 && !est.foco && !est.reg && !est.lugar.length, z = livre(), k = V.k, alto = 22;
    for (const r of deFora) {
      const [a, b] = cReg(r, k), x = V.x + a, y = V.y + b, sim = longe && !r.vazio && !(x > z.l + 24 && x < z.r - 24 && y > z.t + 18 && y < z.b - 18);
      if (r.on !== sim) { r.on = sim; r.be.inert = !sim; r.be.classList.toggle('on', sim); r.gb.classList.toggle('on', sim); } if (!sim) continue;
      const w = r.bw ||= r.be.offsetWidth, [c, d] = cReg(r.porta, k), px = V.x + c, py = V.y + d, J = [z.l + w / 2 + 8, z.t + alto + 4, z.r - w / 2 - 8, z.b - alto], qx = lim(J[0], J[2], px), qy = lim(J[1], J[3], py), dx = x - qx, dy = y - qy; // onde a reta até o país cruza a beira
      const u = Math.min(1, dx > 0 ? (J[2] - qx) / dx : dx < 0 ? (J[0] - qx) / dx : 1, dy > 0 ? (J[3] - qy) / dy : dy < 0 ? (J[1] - qy) / dy : 1); const p = { r, w, px, py, x: qx + dx * u, y: qy + dy * u, J }; if (H < 520 || Math.abs(p.y - J[1]) > 1 && Math.abs(p.y - J[3]) > 1 || Math.hypot(p.x - px, p.y - py) < (r.porta.zr || 0) + 90) { p.x = H < 520 ? x > px ? J[2] : J[0] : lim(J[0], J[2], x); p.y = lim(J[1], J[3], y); } postas.push(p); // no meio da lateral ela taparia o litoral: vai para o canto daquele lado
    }
    postas.sort((a, b) => a.x - b.x); for (let n = 0; n < 6; n++) for (let i = 1; i < postas.length; i++) for (let j = 0; j < i; j++) { // duas na mesma beira não se tapam
      const a = postas[j], b = postas[i], fx = (a.w + b.w) / 2 + 8 - Math.abs(b.x - a.x), fy = alto * 2 + 2 - Math.abs(b.y - a.y); if (fx <= 0 || fy <= 0) continue;
      if (Math.abs(a.y - b.y) < alto && a.x - fx > a.J[0]) a.x -= fx; else { const [c, d] = a.y > b.y ? [a, b] : [b, a]; c.y = Math.min(c.J[3], c.y + fy); if (c.y - d.y < alto * 2) d.y = Math.max(d.J[1], d.y - fy); }
    }
    for (const { r, x, y, w, px, py } of postas) {
      r.be.style.transform = `translate(${n1(x - w / 2)}px,${n1(y)}px) translateY(-50%)`; const dx = x - px, dy = y - py, L = Math.hypot(dx, dy) || 1, f = L * .2, cx = (px + x) / 2 - dy / L * f, cy = (py + y) / 2 + dx / L * f, c = Math.hypot(cx - px, cy - py) || 1, R = (r.porta.zr || 0) + 5, ax = px + (cx - px) / c * R, ay = py + (cy - py) / c * R;
      if (L < R + 40 || r.porta.a.alvo || r.porta.vazio) { r.risco.setAttribute('d', ''); r.pe.setAttribute('r', 0); continue; } r.risco.setAttribute('d', `M${n1(ax)} ${n1(ay)}Q${n1(cx)} ${n1(cy)} ${n1(x)} ${n1(y)}`); r.pe.setAttribute('r', 3); r.pe.setAttribute('cx', n1(ax)); r.pe.setAttribute('cy', n1(ay));
    }
  }

  /* ---------- Caminhos de quem se mudou ----------
     Só aparecem quando são chamados: a pessoa ou o círculo debaixo do mouse, o estado escolhido, ou o ano que está passando. Nunca mais de seis. */
  const MAXA = 6, noAno = new Map();
  function quaisArcos() {
    const ok = v => visivel(v.de) && visivel(v.para), ord = l => l.sort((a, b) => a.talvez - b.talvez || (a.fim || 9999) - (b.fim || 9999)).slice(0, MAXA);
    if (est.foco) return viagens.filter(v => v.pos === est.foco && ok(v)).slice(0, 12); if (est.ano != null && noAno.size) return [...noAno.keys()];
    const r = regs.get(est.reg), o = est.em || (r?.alvo ? null : r); if (!o || est.ano != null) return []; const tem = v => o.lugs ? v.grande && (v.de.reg === o || v.para.reg === o) : v.de.lug === o || v.para.lug === o;
    const vi = new Set(); return ord(viagens.filter(v => ok(v) && tem(v) && !vi.has(v.pos + '|' + v.para.lug.slug) && vi.add(v.pos + '|' + v.para.lug.slug)));
  }
  function mudaArcos() {
    if (!G) return; const l = quaisArcos(); viagens.forEach(v => { if (v.on && !l.includes(v)) { v.on = false; clearTimeout(v.t); if (v.h) { v.h.vai(v.h.valor); v.c.vai(1, { resposta: .42 }); } } });
    l.forEach((v, i) => { if (v.on) return; v.on = true; if (!v.el) fazArco(v); clearTimeout(v.t); if (v.c.valor > .02) v.h.poe(0); v.c.poe(0); const f = () => { if (v.on) v.h.vai(1, { resposta: est.ano != null ? .95 : .75 }); }; if (calmo() || !i) f(); else v.t = setTimeout(f, i * (est.foco ? 260 : 80)); }); // a pessoa anda um trecho depois do outro
    sujo = true; pede();
  }
  let nG = 0;
  function fazArco(v) {
    const id = 'mg' + (++nG), t = ramo(v.pos); v.gr = S('linearGradient', { id, gradientUnits: 'userSpaceOnUse' }, S('stop', { offset: 0, 'stop-opacity': .16 }), S('stop', { offset: .55 }), S('stop', { offset: 1 })); svg.firstChild.append(v.gr);
    v.f = S('path', { class: `mCam${v.talvez ? ' tz' : ''}`, stroke: `url(#${id})` }); v.b = S('path', { class: 'mCamF' }); v.z = S('circle', { class: 'mChega', r: 3.6 }); v.z0 = S('circle', { class: 'mSai', r: 2.4 }); v.tx = S('text', { class: 'mCamT' });
    v.el = S('g', { class: `mV t${t}`, 'data-arco': v.pos }, v.b, v.f, v.z0, v.z); G.cam.arcos.append(v.el); G.cam.anosV.append(v.tx); v.tx.classList.add('t' + t); v.h = mola(.75); v.c = mola(.42); corArco(v);
  }
  const corArco = v => { for (const s of v.gr.children) s.setAttribute('stop-color', cor.t[ramo(v.pos)]); };
  function ponta(q) { // de onde o traço sai, ou aonde chega: a pessoa, se já é um ponto, ou o círculo em que ela está
    const r = q.reg, l = q.lug; if (r.a.valor < .5) return [...r.at, r.zr + 3]; if (l.p.valor > .5) return est.foco ? [q.x, q.y, 9] : l.a.valor > .5 ? [...l.at, Math.min(l.cx[2], l.cx[3]) + 4] : [...l.at, l.zr + 3]; return [...l.at, l.zr + 3];
  }
  function arcos(k) {
    const textos = [], z = livre(), tl = [z.l + 4 - V.x, z.t - V.y, z.r - 4 - V.x, z.b - V.y];
    for (const v of viagens) {
      if (!v.el) continue; const h = v.h.valor, c = v.c.valor, A = h > .004 && c < .996 ? ponta(v.de) : null, B = A && ponta(v.para), dx = A && B[0] - A[0], dy = A && B[1] - A[1], L = A && Math.hypot(dx, dy);
      if (!A || L < A[2] + B[2] + 12) { op(v.el, 0); op(v.tx, 0); continue; } op(v.el, 1);
      const nx = -dy / L, ny = dx / L, f = L * ((v.grande ? L < 320 ? .2 : .17 : .24) + .075 * Math.min(4, v.rep)) * 1.84, cx = (A[0] + B[0]) / 2 + nx * f, cy = (A[1] + B[1]) / 2 + ny * f, em = t => { const u = 1 - t; return [u * u * A[0] + 2 * u * t * cx + t * t * B[0], u * u * A[1] + 2 * u * t * cy + t * t * B[1]]; };
      const acha = (P, r, a, b) => { for (let i = 0; i < 20; i++) { const m = (a + b) / 2, [x, y] = em(m); Math.hypot(x - P[0], y - P[1]) < r ? a = m : b = m; } return b; }, t0 = acha(A, A[2], 0, .5), t1 = acha(B, B[2] + 3, 1, .5); if (t1 - t0 < .04) { op(v.el, 0); op(v.tx, 0); continue; }
      const a = lerp(t0, t1, c), b = lerp(t0, t1, h), P = em(a), Q = em(b), mx = (1 - a) * (1 - b) * A[0] + ((1 - a) * b + (1 - b) * a) * cx + a * b * B[0], mY = (1 - a) * (1 - b) * A[1] + ((1 - a) * b + (1 - b) * a) * cy + a * b * B[1], d = `M${n1(P[0])} ${n1(P[1])}Q${n1(mx)} ${n1(mY)} ${n1(Q[0])} ${n1(Q[1])}`;
      const g0 = em(t0), g1 = em(t1); for (const [n, x] of [['x1', g0[0]], ['y1', g0[1]], ['x2', g1[0]], ['y2', g1[1]]]) v.gr.setAttribute(n, n1(x));
      for (const e of [v.f, v.b]) e.setAttribute('d', d); tr(v.z, ...Q, Math.min(1, h * 7) * (1 - passa01(.8, 1, c))); tr(v.z0, ...g0, Math.min(1, h * 7) * (1 - passa01(0, .2, c)));
      // quem e quando, escrito em cima do traço
      const s = est.foco ? v.fim || v.ini ? String(v.fim || v.ini) : '' : `${primeiro(v.pos)}${v.fim ? ', ' + v.fim : ''}`, w = larg(s, FN.arco()); let ok = 0;
      if (s && L > 90) for (const u of [.5, .4, .6, .32, .68]) { const [X, m] = em(lerp(t0, t1, u)), Y = m + 4.5, q = [X - w / 2 - 3, Y - 12, X + w / 2 + 3, Y + 5]; if (q[0] < tl[0] || q[2] > tl[2] || q[1] < tl[1] || q[3] > tl[3] || [...textos, ...caixas].some(o => q[0] < o[2] && o[0] < q[2] && q[1] < o[3] && o[1] < q[3])) continue; textos.push(q); if (v.tx._s !== s) v.tx.textContent = v.tx._s = s; if (v.tx._q !== q0 + u) { v.tx._q = q0 + u; noMar(v.tx, X / k, m / k); } tr(v.tx, X, Y); ok = 1; break; }
      op(v.tx, ok * passa01(.45, .8, h) * (1 - passa01(0, .4, c)));
    }
  }

  /* ---------- O chão: canvas ---------- */
  const cor = { t: {} };
  function leCores() { // de novo a cada troca de tema
    const s = getComputedStyle(jan); for (const k of ['mar', 'terra', 'div', 'uf']) cor[k] = s.getPropertyValue('--m-' + k).trim();
    const e = document.createElement('i'); jan.append(e); for (const r of [0, 4, 5, 6, 7]) { e.className = 't' + r; cor.t[r] = getComputedStyle(e).getPropertyValue('--t').trim(); } e.remove();
  }
  function pinta(x, y, k, w, h, d, ctx) { // o mundo num quadro de w por h, com o ponto (0, 0) dele em x, y
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = cor.mar; ctx.fillRect(0, 0, w, h);
    let P = geo.longe, D1 = geo.divL, D2 = geo.ufL;
    if (k > 26) {
      const c = geo.perto, a = [-x / k, -y / k, (w - x) / k, (h - y) / k];
      if (!c || c.b[0] > a[0] || c.b[1] > a[1] || c.b[2] < a[2] || c.b[3] < a[3] || k > c.k * 3 || k < c.k / 3) { const w = a[2] - a[0], h = a[3] - a[1], b = [a[0] - w * .6, a[1] - h * .6, a[2] + w * .6, a[3] + h * .6]; geo.perto = { b, k, P: perto(b), D1: pertoL(geo.div, b), D2: pertoL(geo.ufs, b) }; }
      ({ P, D1, D2 } = geo.perto);
    }
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = ctx.lineCap = 'round';
    ctx.fillStyle = cor.terra; ctx.fill(P, 'evenodd'); ctx.strokeStyle = cor.div; ctx.lineWidth = lim(.7, 1.4, .7 + Math.log2(k / 8) * .14) / k; ctx.stroke(D1);
    ctx.globalAlpha = lim(0, 1, Math.log2(k / 7)); if (ctx.globalAlpha > .02) { ctx.strokeStyle = cor.uf; ctx.lineWidth = lim(.6, 1.2, .6 + Math.log2(k / 12) * .14) / k; ctx.stroke(D2); }
    ctx.restore();
  }
  function pintaChao() {
    const d = Math.min(2, devicePixelRatio || 1), mw = Math.round(W * FOLGA), mh = Math.round(H * FOLGA), w = W + 2 * mw, h = H + 2 * mh, s = tela.style;
    if (tela.width !== Math.round(w * d) || tela.height !== Math.round(h * d)) { tela.width = Math.round(w * d); tela.height = Math.round(h * d); Object.assign(s, { left: -mw + 'px', top: -mh + 'px', width: w + 'px', height: h + 'px', transformOrigin: `${mw}px ${mh}px` }); }
    pinta(V.x + mw, V.y + mh, V.k, w, h, d, tela.getContext('2d', { alpha: false })); base = { x: V.x, y: V.y, k: V.k, mw, mh }; s.transform = 'none';
  }
  function segueChao() { // o chão já pintado acompanha a vista. Só é pintado de novo quando falta um pedaço ou quando cresceu demais
    if (!base) { pintaChao(); return; } const g = V.k / base.k, dx = V.x - base.x * g, dy = V.y - base.y * g, { mw, mh } = base;
    if (g > 1.2 || g < .84 || dx - mw * g > 0 || dy - mh * g > 0 || (W + mw) * g + dx < W || (H + mh) * g + dy < H) { pintaChao(); return; }
    tela.style.transform = g === 1 ? `translate3d(${n2(dx)}px,${n2(dy)}px,0)` : `translate3d(${n2(dx)}px,${n2(dy)}px,0) scale(${g})`;
  }
  document.addEventListener('tema', () => { leCores(); if (!G) return; for (const v of viagens) if (v.el) corArco(v); if (base && estado.modo === 'mapa') { base = null; pintaChao(); } else base = null; });

  /* ---------- Cartão dos lugares ----------
     No computador ele flutua à esquerda. No celular é uma folha, e o botão que a abre diz onde a pessoa está. */
  const numDe = r => porOrigem() ? r.n ? String(r.n) : est.ramo && !r.gente.some(visivel) ? '0' : 'só papéis' : r.n ? String(r.n) : r.nc ? 'só citad' + (r.nc > 1 ? 'as' : 'a') : '0', emPapeis = r => porOrigem() && r.np ? `${r.np} em papéis` : '', emblema = (r, tam) => { const c = siglaDe(r.nome); return c ? bandeira(c, { tam }) : icone('lugar'); };
  function htmlLista() {
    const semPino = [...origens().values()].filter(o => !regs.has(o.nome)); // "Brasil, sem saber o estado" e país que o mapa não tem
    return `<h2>${porOrigem() ? 'Onde a família nasceu' : 'Nos papéis, até este ano'}</h2><div class="mLins">${ordem.map(r => `<button type="button" data-vai="${esc(r.nome)}" aria-label="${esc(r.fala)}">${emblema(r, 24)}<span><b>${T(r.nome)}</b><small>${emPapeis(r)}</small></span><em${r.n ? '' : ' class="so"'}>${numDe(r)}</em></button>`).join('')}${porOrigem() && !est.ramo ? semPino.map(o => `<p>${bandeira(o.codigo, { tam: 24 })}<span><b>${T(o.nome)}</b></span><em>${o.total}</em></p>`).join('') : ''}</div>${fora.length ? `<button type="button" class="mSem" data-fora>${quantos(fora.length, 'antepassado', 'antepassados')} sem lugar nos papéis</button>` : ''}<p class="notaM">${!ordem.length ? 'Os lugares aparecem aqui quando algum papel disser onde alguém viveu.' : porOrigem() ? 'Certos e prováveis juntos. De perto, cada cidade conta os antepassados que aparecem nos papéis dela. Quem está vivo não entra no mapa.' : 'O número conta os antepassados que já apareceram nos papéis de cada lugar.'}</p>`;
  }
  const MOSTRA = 8, dentroDe = r => V.k > quadroEstado(r).k * 1.1; let todos = false; // dentroDe: já chegou mais perto que o contorno inteiro
  function htmlReg(r) { // o estado escolhido: a bandeira, quantos e quem. Certo e provável em listas separadas
    const q = id => noDe(id)?.pos || 1e9, em = l => l.sort((a, b) => q(a) - q(b)), nat = r.nat || [], c = em(nat.filter(x => !x.provavel).map(x => x.id)), p = em(nat.filter(x => x.provavel).map(x => x.id)), so = nat.length ? [] : em(r.gente.filter(g => g.pres).map(g => 'p' + g.pos)), sg = siglaDe(r.nome);
    const pres = r.gente.filter(g => g.pres).length, cid = r.lugs.filter(l => l.gente.length).length, n = c.length + p.length + so.length, corta = !todos && n > MOSTRA + 2, perto = r.lugs.length && (pres || r.lugs.length > 1);
    const linha = (n, t, m) => `<div><dt>${n}</dt><dd>${t}${m ? `<small>${m}</small>` : ''}</dd></div>`, grupo = (l, tit, provavel) => l.length ? `<h3>${tit}</h3><div class="mQuem">${(corta ? l.slice(0, provavel ? Math.max(4, MOSTRA - c.length) : MOSTRA) : l).map(id => provavel ? linhaGente(id).replace(/<\/button>$/, bandeira(sg, { provavel, tam: 20 }) + '$&') : linhaGente(id)).join('')}</div>` : '';
    return `<button type="button" class="mVolta" data-volta>${icone('volta')}Lugares</button><header>${emblema(r, 52)}<h2 tabindex="-1">${T(r.nome)}</h2></header>
      <dl>${nat.length ? linha(nat.length, c.length ? nat.length > 1 ? 'nasceram aqui' : 'nasceu aqui' : p.length > 1 ? 'devem ter nascido aqui' : 'deve ter nascido aqui', !p.length ? 'com certeza' : !c.length ? 'falta achar o papel' : `${c.length} com certeza, ${p.length} é provável`) : ''}${pres ? linha(pres, `${pres > 1 ? 'antepassados aparecem' : 'antepassado aparece'} em papéis daqui`, quantos(cid, 'lugar', 'lugares')) : r.papeis ? linha(r.papeis, `${r.papeis === 1 ? 'papel' : 'papéis'} daqui`, 'nenhum prova que alguém viveu aqui') : ''}</dl>
      ${perto ? `<button type="button" class="bt${dentroDe(r) ? '' : ' forte'}" data-perto>${dentroDe(r) ? `Ver o ${SIGLA[r.nome] ? 'estado' : 'país'} inteiro` : cid === 1 ? 'Chegar perto' : 'Ver as cidades'}</button>` : r.lugs.length ? `<button type="button" class="bt forte" data-lug="${esc(r.lugs[0].slug)}">Ver os papéis</button>` : ''}
      ${grupo(c, c.length > 1 ? 'Nasceram aqui' : 'Nasceu aqui')}${grupo(p, p.length > 1 ? 'Devem ter nascido aqui' : 'Deve ter nascido aqui', true)}${grupo(so, 'Quem aparece aqui')}${corta ? `<button type="button" class="mSem" data-todos>Mostrar as ${n} pessoas</button>` : ''}`;
  }
  let chConta = '';
  function pintaConta(anda) {
    const r = regs.get(est.reg), ch = r ? r.nome + todos + dentroDe(r) : 'lista' + ordem.map(r => r.nome) + fora.length + porOrigem() + !!est.ramo;
    abre.innerHTML = r ? `${emblema(r, 30)}<span>${T(r.nome)}<small>${r.nat?.length ? diz(r, true) : r.np ? `${quantos(r.np)} em papéis` : 'só papéis'}</small></span>` : `${icone('lugar')}<span>Lugares</span>`; abre.classList.toggle('reg', !!r); abre.setAttribute('aria-label', r ? `${r.fala}. Ver quem é daqui` : 'Lugares');
    if (ch === chConta && !anda) { if (!r) for (const c of [conta, folha]) $$('[data-vai]', c).forEach(b => { const g = regs.get(b.dataset.vai); b.lastChild.textContent = numDe(g); b.lastChild.className = g.n ? '' : 'so'; $('small', b).textContent = emPapeis(g); b.setAttribute('aria-label', g.fala); }); return; }
    const trocou = chConta && !ch.startsWith(chConta.slice(0, 5)), h = r ? htmlReg(r) : htmlLista(); chConta = ch; for (const c of [conta, folha]) { const y = c.scrollTop; c.innerHTML = c === folha ? `<div class="mConta">${h}</div>` : h; c.scrollTop = trocou ? 0 : y; }
    if (trocou && !calmo()) conta.animate([{ opacity: 0, transform: `translateX(${r ? 14 : -14}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' });
    zona = null;
  }
  function marcaConta() { // parado perto de um lugar: a linha dele fica marcada
    const l = livre(), cx = ((l.l + l.r) / 2 - V.x) / V.k, cy = ((l.t + l.b) / 2 - V.y) / V.k; let q = '', m = 1e9; if (V.k > 40) for (const r of regs.values()) { const d = Math.hypot(r.X - cx, r.Y - cy) * V.k; if (d < m && d < W) { m = d; q = r.nome; } }
    if (est.reg) { pintaConta(); return; } for (const c of [conta, folha]) $$('[data-vai]', c).forEach(b => b.toggleAttribute('data-aqui', b.dataset.vai === q));
  }
  /* Escolher um estado: ele acende, a tela enquadra o contorno e o cartão conta quem é de lá. Escolher de novo chega às cidades. */
  function escolhe(n, perto) {
    const r = regs.get(n); if (!r) return; if (est.reg === n || perto) { mergulha(r); if (est.reg === n) return; } limpa(); todos = false; est.reg = n; est.em = null; mLuz.poe(0); mLuz.vai(1, { resposta: .5 }); if (!painel.hidden) fechaPainel();
    pintaConta(); if (!perto) { const a = quadroEstado(r); V.tocado = true; V.vai(a.x, a.y, a.k); } sujoR = true; mudaArcos(); avisa(r.fala + '.');
  }
  function mergulha(r) { const a = quadroDe(r); V.tocado = true; V.vai(a.x, a.y, a.k); }
  function desfaz(longe) { if (!est.reg) return; est.reg = ''; mLuz.vai(0, { resposta: .3 }); pintaConta(); sujoR = true; mudaArcos(); if (longe) obj.cabe(); }
  const cliqueConta = e => {
    const b = e.target.closest('button'), nf = b?.closest('.menu'); if (!b) return; const d = b.dataset, some = () => nf && menu.fecha(false, false);
    if (d.vai) { some(); escolhe(d.vai); if (!nf && !e.detail) $('h2', conta)?.focus({ preventScroll: true }); } else if (d.volta !== undefined) { desfaz(true); if (!e.detail) $('button', nf ? folha : conta)?.focus({ preventScroll: true }); }
    else if (d.todos !== undefined) { todos = true; pintaConta(); } else if (d.fora !== undefined) { some(); abreFora(); } else if (d.lug) { some(); obj.abreLugar(d.lug); }
    else if (d.perto !== undefined) { some(); const r = regs.get(est.reg); if (dentroDe(r)) { const a = quadroEstado(r); V.vai(a.x, a.y, a.k); } else mergulha(r); }
    else if (d.gente) { some(); abreGente(d.gente); } else if (d.abre) some(); // o resto quem faz é a página
  };
  conta.addEventListener('click', cliqueConta); folha.addEventListener('click', cliqueConta);

  /* ---------- Fichas no painel ---------- */
  const linhaP = (pos, txt) => linhaGente('p' + pos, txt, { so: true });
  function htmlLugar(l) {
    const ev = eventos().filter(e => e.lugar === l.slug), pres = l.gente.filter(q => q.pres), cit = new Map(l.gente.filter(q => !q.pres).map(q => [q.pos, relacao(q, '').replace(/^Só é citad/, 'Citad')]));
    for (const e of ev) if (e.doc) for (const x of e.doc.papeis || []) if (x.pos && PES.has(x.pos) && !oculto(x.pos) && (estado.pistas || !ePista(x.pos)) && !pres.some(q => q.pos === x.pos) && !cit.has(x.pos)) cit.set(x.pos, `${maiuscula(x.papel || 'citada')}, em ${e.ano}`);
    const so = [...cit].sort((a, b) => a[0] - b[0]), c = siglaDe(l.reg.nome);
    return `<section class="fLug"><header class="pcab t0"><h2 tabindex="-1">${T(l.nome)}</h2><p class="par">${c && l.l.regiao ? bandeira(c, { tam: 18 }) : ''}<span>${T(l.l.regiao || '')}</span></p></header>
      ${l.l.nota ? `<p class="notaP">${T(l.l.nota)}</p>` : ''}
      <div class="bl">${pres.length ? `<h3>${pres.length > 1 ? pres.length + ' pessoas passaram por aqui' : 'Uma pessoa passou por aqui'}</h3>${[...pres].sort((a, b) => a.pos - b.pos).map(q => linhaP(q.pos, relacao(q, ''))).join('')}` : '<h3>Só papéis</h3><p class="notaP">Nenhum fato da vida de alguém da árvore foi achado aqui.</p>'}</div>
      ${so.length ? `<div class="bl"><h3>Só citados</h3><p class="notaP">O papel é daqui, mas não prova que a pessoa esteve aqui.</p>${so.map(([p, t]) => linhaP(p, t)).join('')}</div>` : ''}
      ${ev.length ? `<div class="bl"><h3>Ano a ano</h3><ol class="mAnos">${ev.map(e => `<li><button type="button" ${e.doc ? `data-doc="${esc(e.doc.slug)}"` : `data-abre="${e.gente[0]}"`}><b>${e.ano}</b><span>${T(e.titulo)}${e.doc || e.gente.every(p => e.titulo.includes(nomeCru(p))) ? '' : `<small>${T(e.gente.map(nome).join(', '))}</small>`}</span></button></li>`).join('')}</ol></div>` : ''}</section>`;
  }
  function abreFora() {
    estado.sel = null; estado.irm = estado.gente = null; est.lugar = []; const soCit = [...porPos].filter(([, l]) => !l.some(q => q.pres)).map(([p]) => p);
    abrePainel(`<div data-fora-mapa><header class="pcab t0"><h2 tabindex="-1">Fora do mapa</h2><p class="par">${!fora.length ? 'Todo mundo que já morreu tem algum lugar nos papéis.' : fora.length > 1 ? 'Nenhum papel que lemos diz um lugar da vida destas pessoas.' : 'Nenhum papel que lemos diz um lugar da vida desta pessoa.'}</p></header><div class="bl">${fora.map(p => linhaP(p, [grau(p), anos(PES.get(p))].filter(Boolean).join(', '))).join('')}</div>${soCit.length ? `<div class="bl"><h3>No mapa, mas só citadas</h3><p class="notaP">O nome está em papéis de um lugar. Nada prova que estiveram nele.</p>${soCit.map(p => linhaP(p, porPos.get(p).map(q => relacao(q, emLugar(q.lug)).replace(/^Só é/, 'É')).join('. '))).join('')}</div>` : ''}</div>`);
    obj.acende(0);
  }
  const fichaAberta = () => !painel.hidden && $('.fLug', painel);

  /* ---------- Os anos ----------
     O relógio é o mesmo das Datas (3b-datas.js). O mapa só o segue depois que alguém toca aqui: antes disso, mostra todos os anos. */
  let fatosAno = [], frase = {}, segue = false;
  function montaTempo() {
    temp.dataset.anos = ''; temp.innerHTML = `<button type="button" class="bt forte mPlay"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8.500 6.300c0-.9 1-1.450 1.750-.95l8.200 5.700c.65.450.65 1.450 0 1.900l-8.200 5.700c-.750.500-1.750 0-1.750-.950z"/><path class="b" d="M8.750 6v12M15.250 6v12"/></svg><span>Tocar os anos</span></button><small></small><div class="mTrilho"><svg aria-hidden="true"><path/><path class="on"/></svg><i></i><input type="range" step="1" aria-label="Mostrar até o ano"></div><small></small><button type="button" class="mVel" hidden></button><button type="button" class="mTodos" hidden aria-label="Voltar a todos os anos">${icone('fecha')}</button>`;
    const r = $('input', temp), tri = $('.mTrilho', temp); let puxa = false; r.addEventListener('input', () => vaiAno(+r.value));
    const em = e => { const q = tri.getBoundingClientRect(); vaiAno(Math.round(lerp(+r.min, +r.max, lim(0, 1, (e.clientX - q.left) / q.width)))); }; // o dedo pode cair em qualquer ponto da régua
    tri.addEventListener('pointerdown', e => { if (e.button > 0) return; puxa = true; try { tri.setPointerCapture(e.pointerId); } catch { /* o dedo já saiu */ } em(e); }); tri.addEventListener('pointermove', e => { if (puxa) em(e); }); for (const n of ['pointerup', 'pointercancel']) tri.addEventListener(n, () => { puxa = false; });
    $('.mPlay', temp).addEventListener('click', () => anos.tocando ? anos.pausa() : comecaTempo()); $('.mVel', temp).addEventListener('click', () => { const l = [1, 2, 4]; anos.velocidade = l[(l.indexOf(anos.velocidade) + 1) % 3]; botaoAno(); }); $('.mTodos', temp).addEventListener('click', e => { todosAnos(); if (!e.detail) $('.mPlay', temp).focus(); });
    anos.aoMudar(a => { if (estado.modo !== 'mapa' || !segue) return; if (a > anoMax + 1) { anos.pausa(); setTimeout(() => { if (segue && !anos.tocando) todosAnos(); }, 900); } else poeAno(a); botaoAno(); });
    new ResizeObserver(() => requestAnimationFrame(() => { if (G && $('.mTrilho', temp).clientWidth) ajustaTempo(); })).observe(tri); // no quadro seguinte: mudar tamanho dentro do aviso dá erro no navegador
  }
  const vaiAno = a => { segue = true; anos.pausa(); anos.poe(a); poeAno(a); };
  function todosAnos() { segue = false; if (anos.tocando) anos.pausa(); poeAno(null); botaoAno(); if (!V.tocado && estado.modo === 'mapa') obj.cabe(); }
  function comecaTempo() {
    if (!painel.hidden) fechaPainel(); limpa(); desfaz(); segue = true; if (est.ano == null || est.ano >= anoMax) { anos.poe(anoMin - 1); poeAno(anoMin - 1); }
    const n = new Map(); for (const x of fatosAno) n.set(x.ano, (n.get(x.ano) || 0) + 1); anos.toca(anos.compasso(anoMin - 1, anoMax + 1, a => .2 + .8 * Math.sqrt(Math.min(4, n.get(a) || 0)))); botaoAno(); // corre onde não há papel, demora onde há
    const l = livre(), g = pares.filter(q => q.pres); if (!V.tocado || g.filter(q => { const x = V.x + q.lug.X * V.k, y = V.y + q.lug.Y * V.k; return x > l.l && x < l.r && y > l.t && y < l.b; }).length < g.length / 2) obj.cabe(); // a tela enquadra a família toda, se ninguém a mexeu ou se quase todos ficaram de fora
  }
  function paraTempo() { if (anos.tocando) anos.pausa(); }
  function botaoAno() { const t = anos.tocando, b = $('.mPlay', temp); temp.classList.toggle('tocando', t); $('span', b).textContent = t ? 'Pausar' : est.ano != null ? 'Continuar' : 'Tocar os anos'; b.setAttribute('aria-label', $('span', b).textContent); $('.mTodos', temp).hidden = est.ano == null; const v = $('.mVel', temp); v.hidden = !t; v.textContent = String(anos.velocidade).replace('.', ',') + '×'; v.setAttribute('aria-label', `Velocidade ${v.textContent}. Mudar`); }
  function ajustaTempo() {
    temp.hidden = anoMin >= anoMax; if (temp.hidden) return; // sem lugar com ano, não há o que tocar
    const r = $('input', temp), s = $('.mTrilho svg', temp), w = $('.mTrilho', temp).clientWidth || 300, passo = 4, nb = Math.floor(w / passo), c = new Array(nb).fill(0), poe = a => { c[Math.min(nb - 1, Math.floor((a - anoMin) / (anoMax - anoMin) * nb))]++; }; r.min = anoMin; r.max = anoMax; fatosAno = [];
    for (const [pos, l] of porPos) { const p = PES.get(pos), no = s => l.find(o => o.lug.slug === s); for (const f of p.fatos || []) { const q = f.ano && f.lugar && no(f.lugar); if (q) { fatosAno.push({ ano: f.ano, n: f.data ? dataNum(f.data) : f.ano * 1e4, pos, texto: f.texto, q, vi: q.viveu.some(x => x.f === f) }); poe(f.ano); } } for (const [k, t] of [['nasc', 'nasce'], ['morte', 'morre']]) { const z = p[k], q = z?.ano && z.lugar && no(z.lugar); if (q) { fatosAno.push({ ano: z.ano, n: z.ano * 1e4 + 9e3, pos, verbo: k === 'nasc' && /^batizad/.test(z.texto) ? `é batizad${eMulher(pos) ? 'a' : 'o'}` : t, q, vi: true }); poe(z.ano); } } }
    fatosAno.sort((x, y) => x.n - y.n); s.setAttribute('viewBox', `0 0 ${w} 32`); const mx = Math.sqrt(Math.max(1, ...c)), d = c.map((n, i) => { const h = n ? 3 + 19 * Math.sqrt(n) / mx : 0; return `M${i * passo + 2} ${n1(27 - h)}v${n1(h || .01)}`; }).join(''); $$('path', s).forEach(p => p.setAttribute('d', d));
    const m = $$(':scope>small', temp); m[0].textContent = anoMin; m[1].textContent = anoMax; falaTempo(true);
  }
  function falaTempo(quieto) {
    const f = est.ano == null ? 1 : lim(0, 1, (est.ano - anoMin) / (anoMax - anoMin)), r = $('input', temp); r.value = est.ano ?? anoMax; r.setAttribute('aria-valuetext', est.ano == null ? 'Todos os anos' : `Até ${est.ano}`); temp.style.setProperty('--p', n2(f * 100) + '%'); temp.classList.toggle('ano', est.ano != null);
    if (est.ano == null) { fala.hidden = true; return; } fala.hidden = false; fala.firstChild.textContent = est.ano;
    let u = null; for (const x of fatosAno) { if (x.ano > est.ano) break; if (visivel(x.q) && (x.vi || !u || u.ano < x.ano && !u.vi)) u = x; }
    const v = [...noAno.keys()].find(v => v.grande), dito = v || u, agora = performance.now(); if (dito === frase.de && !quieto || anos.tocando && !quieto && !v && frase.de && agora - frase.t < 1500) return; frase = { de: dito, t: agora }; // a frase fica na tela tempo bastante para ler. "Ninguém ainda" sai assim que alguém aparece
    fala.lastChild.innerHTML = v ? `Em ${v.fim}, <b>${T(nome(v.pos))}</b> vai ${T(deLugar(v.de.lug))} para ${T(comArtigo(v.para.lug))}.` : u ? `Em ${u.ano}, <b>${T(nome(u.pos))}</b>${u.verbo ? ` ${u.verbo} ${T(emLugar(u.q.lug))}.` : `, ${T(emLugar(u.q.lug))}: ${T((x => x[0].toLowerCase() + x.slice(1))(/^.{8,}?\.(?= |$)/.exec(u.texto)?.[0] || u.texto))}`}` : 'Ninguém ainda.';
  }
  function poeAno(a) {
    if (a === est.ano) return; const de = est.ano; est.ano = a; document.body.classList.toggle('com-ano', a != null); zona = null;
    if (a == null) { noAno.forEach(t => clearTimeout(t)); noAno.clear(); } else for (const v of viagens) { // quem se mudou neste ano: o caminho se desenha e se recolhe
      const agora = v.fim && v.fim <= a && v.fim > (de != null && de < a ? de : a - 1), t = noAno.get(v); if (agora && visivel(v.de) && visivel(v.para) && noAno.size < MAXA) { clearTimeout(t); noAno.set(v, setTimeout(() => { noAno.delete(v); mudaArcos(); }, anos.tocando ? 2300 : 6000)); } else if (t && v.fim > a) { clearTimeout(t); noAno.delete(v); }
    }
    contagem(); mudaArcos(); falaTempo(); botaoAno();
  }

  /* ---------- Dica ---------- */
  const artigo = n => /^(Ilha|Vila|Fazenda|Freguesia|Aldeia|Colônia|Província|Comarca|Paraíba|Bahia) ?/.test(n) ? 'a' : /^(Rio de Janeiro|Rio Grande|Porto$|Sítio |Arraial |Engenho |Povoado |Distrito )/.test(n) ? 'o' : '';
  const emLugar = l => `${{ a: 'na', o: 'no' }[artigo(l.nome)] || 'em'} ${l.nome}`, deLugar = l => `d${artigo(l.nome) || 'e'} ${l.nome}`, comArtigo = l => `${artigo(l.nome) ? artigo(l.nome) + ' ' : ''}${l.nome}`;
  function htmlPonto(q) {
    const c = porPos.get(q.pos).cam;
    return `<b>${T(nome(q.pos))}</b><span>${T([maiuscula(grau(q.pos)), anos(PES.get(q.pos))].filter(Boolean).join(', '))}</span><span class="dn">${selo(nivel(q.pos), ramo(q.pos))}${NIVEIS[nivel(q.pos)].rot}</span><span class="mDr">${T(relacao(q, emLugar(q.lug)))}.</span>${c.length > 1 ? `<span class="mDr">Passou por ${T(c.map(s => s.q.lug.nome + (s.ini ? ' em ' + s.ini : '')).join(', '))}.</span>` : ''}`;
  }

  /* ---------- Mouse, toque e teclado ---------- */
  let sobre = 0, ult = null, tEm = 0;
  const naTela = () => { const r = jan.getBoundingClientRect(); return [r.left + V.x, r.top + V.y]; };
  function dicaDe(q) { const [a, b] = naTela(), r = q.lug.a.valor > .5 ? LH() / 2 : 9; mostraDica(htmlPonto(q), a + q.x + (r > 9 ? Math.min(90, q.wn / 2) : 0), b + q.y - r + 6, b + q.y + r - 6); }
  function perto1(e, raio) { const [a, b] = naTela(), x = e.clientX - a, y = e.clientY - b; let m = null, md = raio; for (const q of pares) { if (!q.ap) continue; const d = Math.hypot(q.x - x, q.y - y); if (d < md) { md = d; m = q; } } return m; }
  const doPonto = e => { const g = e.target.closest?.('.mP'); return g ? porPos.get(+g.dataset.pos)?.find(q => q.lug.slug === g.dataset.l) : null; }, doAlvo = t => t?.dataset.r ? regs.get(t.dataset.r) : lugs.get(t?.dataset.l), ALVO = '.mRoda,.mRot,.mLista';
  function marcaSobre(o) { // o círculo debaixo do mouse mostra os caminhos dele
    if (est.em === o) return; est.em?.el.classList.remove('sobre'); est.em = o; o?.el.classList.add('sobre'); clearTimeout(tEm); tEm = setTimeout(mudaArcos, o ? 90 : 160);
    if (o && !o.ver && o.at) { const [a, b] = naTela(); mostraDica(`<b>${T(o.nome)}</b><span>${o.lugs && o.n && porOrigem() ? diz(o) : o.n ? `${quantos(o.n)} em papéis` : 'Só papéis'}</span>`, a + o.at[0], b + o.at[1] - o.zr, b + o.at[1] + o.zr); } else if (!sobre) escondeDica();
  }
  jan.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || V.arrastou || V.dedos.size || !G) return; const q = doPonto(e) || perto1(e, 11);
    if (q) { jan.classList.add('mao'); marcaSobre(null); if (ult !== q) { ult = q; if (sobre !== q.pos) { sobre = q.pos; obj.acende(q.pos); } dicaDe(q); } return; }
    const o = doAlvo(e.target.closest?.(ALVO)); jan.classList.toggle('mao', !!o); obj.apaga(); marcaSobre(o && !o.alvo ? o : null);
  });
  jan.addEventListener('pointerleave', () => { if (!G) return; obj.apaga(); marcaSobre(null); });
  const limpa = () => { sobre = 0; ult = null; marcaSobre(null); escondeDica(); if (!estado.sel && est.foco) obj.acende(0); };
  const abreAlvo = o => o.lugs ? escolhe(o.nome) : obj.abreLugar(o.slug);
  jan.addEventListener('click', e => {
    if (!G) return; const dedo = e.pointerType === 'touch', q = doPonto(e) || perto1(e, dedo ? 20 : 11); escondeDica(); if (q) { abrePessoa(q.pos); return; }
    const o = doAlvo(e.target.closest?.(ALVO)); if (o) { abreAlvo(o); return; }
    if (dedo) { const [a, b] = naTela(), x = e.clientX - a, y = e.clientY - b; let m = null, md = 22; for (const g of [...regs.values()].flatMap(r => r.alvo ? r.lugs : [r])) { if (g.vazio || !g.at || g.a.valor > .5) continue; const d = Math.hypot(g.at[0] - x, g.at[1] - y) - g.zr; if (d < md) { md = d; m = g; } } if (m) { abreAlvo(m); return; } } // o dedo caiu do lado
    if (est.reg) { const [a, b] = naTela(), c = contorno(regs.get(est.reg)), x = (e.clientX - a) / V.k, y = (e.clientY - b) / V.k; if (!c || x < c.c[0] || x > c.c[2] || y < c.c[1] || y > c.c[3]) desfaz(); }
  });
  /* Setas: vai para o vizinho mais perto naquela direção, seja lugar ou pessoa */
  const andaveis = () => [...regs.values()].flatMap(r => r.alvo ? r.lugs.flatMap(l => [...(l.vazio ? [] : [{ e: l.alvo ? l.folha : l.el, x: l.at[0], y: l.at[1] + (l.alvo ? l.cx[1] + 20 : 0) }]), ...l.gente.filter(q => q.ap).map(q => ({ e: q.el, x: q.x, y: q.y, q }))]) : r.vazio ? [] : [(b => b ? { e: r.be, x: b.x - V.x, y: b.y - V.y } : { e: r.el, x: r.at[0], y: r.at[1] })(postas.find(b => b.r === r))]).filter(o => o.e);
  const tecla = e => {
    const at = e.target.closest?.('.mRoda,.mLista,.mP,.mBe'); if (!at) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (at.dataset.pos) { abrePessoa(+at.dataset.pos); return; } const o = doAlvo(at); if (o.lugs) focar = o; abreAlvo(o); return; }
    if (e.key === 'Escape' && est.reg) { e.preventDefault(); e.stopPropagation(); desfaz(true); return; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation();
    const l = andaveis(), a = l.find(o => o.e === at); if (!a) return; let m = null, mn = 1e12;
    for (const o of l) { if (o === a) continue; const x = o.x - a.x, y = o.y - a.y, f = x * d[0] + y * d[1], z = Math.abs(x * d[1]) + Math.abs(y * d[0]); if (f < 2 || z > f * 2.6) continue; const s = f + z * 1.7; if (s < mn) { mn = s; m = o; } }
    if (m) foca(m);
  };
  jan.addEventListener('keydown', tecla); beira.addEventListener('keydown', tecla); beira.addEventListener('click', e => { const r = regs.get(e.target.closest('.mBe')?.dataset.r); if (r) escolhe(r.nome); });
  function foca(o) { // o foco nunca fica fora da tela
    if (o.q) { $$('.mP[tabindex="0"]', svg).forEach(c => c.setAttribute('tabindex', -1)); o.e.setAttribute('tabindex', 0); } o.e.focus({ preventScroll: true }); if (o.e.matches('.mBe')) return;
    const l = livre(), f = Math.min(70, (l.r - l.l) / 4), px = V.x + o.x, py = V.y + o.y, nx = lim(l.l + f, l.r - f, px), ny = lim(l.t + 40, l.b - 40, py); if (nx !== px || ny !== py) { V.tocado = true; V.vai(V.x + nx - px, V.y + ny - py, V.k, 260); if (o.q) setTimeout(() => { if (document.activeElement === o.e) dicaDe(o.q); }, 300); }
  }
  jan.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible')) return; const q = doPonto(e); if (q) { obj.acende(q.pos); dicaDe(q); return; }
    escondeDica(); obj.acende(0); const o = doAlvo(e.target); if (!o?.at) return; est.em = o; mudaArcos(); const l = livre(), x = V.x + o.at[0], y = V.y + o.at[1]; if (x < l.l || x > l.r || y < l.t || y > l.b) foca({ e: e.target, x: o.at[0], y: o.at[1] });
  });
  jan.addEventListener('focusout', () => { if (!sobre) { escondeDica(); est.em = null; obj.acende(0); } });

  /* ---------- Controles: ramo ---------- */
  function controles() {
    const c = $('#ctlMapa'), ops = [[0, 'Todos os ramos'], ...RAMOS_SIM.map(r => [r, RAMOS[r].nome])];
    c.innerHTML = `<label class="mSel"><span class="so-fala">Mostrar o ramo</span><select>${ops.map(([r, b]) => `<option value="${r}"${est.ramo === r ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label>`; $('select', c).onchange = e => poeRamo(+e.target.value);
  }
  function poeRamo(r) { est.ramo = r; $('#ctlMapa select').value = r; contagem(); falaTempo(true); mudaArcos(); avisa(r ? `Só o ramo ${RAMOS[r].nome}.` : 'Todos os ramos.'); }

  /* ---------- O jeito de ver ---------- */
  const obj = {
    palco, svg, C: new Map(), entrou: false, vista: null,
    monta() { leCores(); V = this.vista = new VistaMapa(jan, aplica, { min: 3, max: 5000 }); montaTempo(); controles(); },
    mede() { const { w, h } = V.mede(); if (!w) return; const c = celular(); if (w !== W || h !== H || c !== cel) { W = w; H = h; cel = c; base = null; const x = Math.round(w * FOLGA), y = Math.round(h * FOLGA); Object.assign(svg.style, { left: -x + 'px', top: -y + 'px', width: w + 2 * x + 'px', height: h + 2 * y + 'px' }); } zona = null; V.min = Math.min(Math.max(W / 360, H / (MUNDO.y1 - MUNDO.y0)), H < 520 ? 1.5 : 99); // no celular deitado, o mundo pode ficar menor que a tela
      svg.classList.toggle('cel-m', cel); },
    desenha() {
      this.mede(); if (!W) return; memoO = null; constroi(); if (V.tocado) seco = true; ajustaTempo(); this.C = new Map([...porPos.keys()].map(pos => [pos, { pos, tipo: 'pessoa' }])); est.foco = estado.sel && porPos.has(estado.sel) ? estado.sel : 0; seco = sujo = sujoR = true;
      if (V.tocado || k0) { desenhaTudo(); if (!base) pintaChao(); else segueChao(); } pintaConta(true); if (est.foco || est.ano != null) this.acende(estado.sel);
    },
    inicio(ms) { this.cabe(ms); }, cabe(ms) { if (!W) return; zona = null; if (est.reg) desfaz(); const a = mundo(); V.cem = a.k; V.vai(a.x, a.y, a.k, ms); V.tocado = false; if (!ms) { seco = true; desenhaTudo(); segueChao(); } },
    redimensiona() { const t = V.tocado, cx = (W / 2 - V.x) / V.k, cy = (H / 2 - V.y) / V.k; this.desenha(); if (!t) this.cabe(0); else { V.x = W / 2 - cx * V.k; V.y = H / 2 - cy * V.k; V.poe(); } },
    refaz() { memoO = null; feito = chConta = ''; if (!G) return; if (!V.tocado && estado.modo === 'mapa' && estado.aba === 'arvore') this.cabe(0); const f = fichaAberta(); if (f && est.lugar.length) { const r = $('.rolo', painel), y = r.scrollTop; r.innerHTML = est.lugar.filter(s => lugs.has(s)).map(s => htmlLugar(lugs.get(s))).join(''); r.scrollTop = y; } },
    sai() { paraTempo(); limpa(); if (!painel.hidden && $('.fLug,[data-fora-mapa]', painel)) fechaPainel(); document.body.classList.remove('com-ano'); if (est.ano != null) { segue = false; poeAno(null); } },
    mostra(pos) { if (est.ramo && ramo(pos) !== est.ramo) poeRamo(0); if (est.ano != null) todosAnos(); return false; },
    onde(pos) { const q = porPos.get(pos)?.[0]; return q ? { x: q.x / V.k, y: q.y / V.k, minK: 1 } : null; },
    vizinho() { return 0; }, marcaCaminho() {},
    pintaEm(ctx, d) { if (!V.raf) desenhaTudo(); leCores(); pinta(V.x, V.y, V.k, W, H, d, ctx); }, // a imagem para salvar: o chão de novo, em tamanho maior, e o resto do desenho no lugar certo
    pontos() { // cada pessoa uma vez, no lugar em que mais aparece; de longe, dentro do círculo em que ela está contada
      const m = new Map(); if (!G || !W) return m; if (V.k !== k0 || sujo) desenhaTudo(); const [a, b] = naTela(), j = jan.getBoundingClientRect();
      for (const [pos, l] of porPos) { let me = null, mn = 1e9; for (const q of l) {
        const r = q.reg, o = r.a.alvo ? q.lug : r, solto = r.a.alvo && q.lug.p.alvo, z = solto ? RP() * (q.pres ? 1 : .66) : 4, [cx, cy] = r.a.alvo ? centro(q.lug, V.k, q.lug.a.alvo) : cReg(r, V.k), v = solto ? q.lug.a.alvo ? q.vn : q.vl.map(x => x * ESP()) : (r.a.alvo ? q.vl : q.vr).map(x => x * (o.raio - 7) / raioDe(o.gente.length)), x = a + cx + v[0], y = b + cy + v[1];
        const na = !r.a.alvo && postas.find(b => b.r === r); if (visivel(q) && na && mn > 5e3) { mn = 5e3; me = { x: j.left + na.x - 4, y: j.top + na.y - 4, w: 8, h: 8, r: 4, cor: 't' + ramo(pos) }; continue; } // quem é de fora voa para a etiqueta
        if (!visivel(q) || x < j.left || x > j.right || y < j.top || y > j.bottom) continue; const s = (q.pres ? 0 : 1e4) + (q.nasceu ? 0 : 100); if (s < mn) { mn = s; me = { x: x - z, y: y - z, w: 2 * z, h: 2 * z, r: z, cor: 't' + ramo(pos) }; }
      } if (me) m.set('p' + pos, me); }
      return m;
    },
    apaga() { if (!sobre) return; sobre = 0; ult = null; escondeDica(); this.acende(0); },
    acende(pos) {
      const p = pos || sobre || estado.sel || 0, f = p && porPos.has(p) ? p : 0; if (!G) return; zona = null;
      const l = fichaAberta() ? est.lugar : []; if (!l.length) { const u = est.lugar[0]; est.lugar = []; if (u && painel.hidden && estado.modo === 'mapa') setTimeout(() => { const a = document.activeElement, o = lugs.get(u); if (a === document.body || painel.contains(a)) (o.alvo && o.folha || o.el).focus({ preventScroll: true }); }, 40); }
      for (const g of lugs.values()) { const s = l.includes(g.slug); g.el.classList.toggle('sel', s); g.rot.classList.toggle('sel', s); g.folha?.classList.toggle('sel', s); }
      $$('.aceso', svg).forEach(e => e.classList.remove('aceso')); if (f) for (const q of porPos.get(f)) { q.el.classList.add('aceso'); if (!q.el.parentNode.contains(document.activeElement)) q.el.parentNode.append(q.el); }
      if (est.foco !== f) { est.foco = f; } mudaArcos();
    },
    traz(pos, chega) {
      const l = pos && porPos.get(pos); if (!pos) return; zona = null; if (!l) { const n = noDe('p' + pos); recado(!omite(n) ? `${nome(pos)} não tem lugar nos papéis.` : n?.semNoticia ? 'Sem notícia da morte, o mapa não mostra os lugares da pessoa.' : 'O mapa não mostra onde está quem vive.'); return; }
      const ps = l.some(q => q.pres) ? l.filter(q => q.pres) : l, us = [...new Set(ps.map(q => q.lug))], v = livre(), cabeJa = !V.raf && ps.every(q => { const x = V.x + q.x, y = V.y + q.y; return q.ap && x > v.l + 40 && x < v.r - 40 && y > v.t + 30 && y < v.b - 30; });
      if (cabeJa && !chega) return; V.tocado = true; if (us.length === 1) { vaiLug(us[0]); return; }
      const f = cel && !painel.hidden ? { t: 14, r: 44, b: 14, l: 44 } : folga(), um = new Set(us.map(o => o.reg)).size === 1, a = encaixaLug(us, um ? { ...f, r: f.r + 20 } : f, um ? Math.max(...us.map(o => o.kNome < 1e8 ? o.kNome : 0)) * 1.05 : 400, um ? us[0].reg.kAbre * 1.05 : 3); V.vai(a.x, a.y, a.k);
    },
    abreLugar(slugs) {
      const ss = String(slugs || '').split(',').filter(s => lugs.has(s)); if (!ss.length) return; estado.sel = null; estado.irm = estado.gente = null; sobre = 0; est.em = null; est.lugar = ss; if (est.ano != null) todosAnos(); escondeDica(); if (est.reg) desfaz();
      abrePainel(ss.map(s => htmlLugar(lugs.get(s))).join('')); this.acende(0); V.tocado = true; const l = ss.map(s => lugs.get(s)); if (l.every(o => o === l[0] || o.par === l[0] || l[0].par === o)) vaiLug(l[0]); else { const a = encaixaLug(l, folga(), 1600); V.vai(a.x, a.y, a.k); }
    }
  };
  function vaiLug(l) { // chega até os nomes se abrirem, com a lista inteira na parte livre. No celular, com a ficha por cima, só mostra onde fica
    zona = null; const v = livre(), curto = cel && !painel.hidden || v.b - v.t < l.cx[3] - l.cx[1] + 20 || v.r - v.l < l.cx[2] - l.cx[0] + 20, k = curto ? Math.max(l.reg.kAbre * 1.2, Math.min(l.kPonto * 1.05, l.kNome * .93)) : l.gente.length ? Math.max(l.kNome * 1.05, l.reg.kAbre * 1.05) : Math.max(l.reg.kAbre * 1.3, quadroDe(l.reg).k * 1.5), [x, y] = centro(l, k, !curto && l.gente.length ? 1 : 0);
    V.vai((v.l + v.r) / 2 - x, (v.t + v.b) / 2 - y, k);
  }
  const am = (d, t) => `<li><svg class="amostra mAm t0" viewBox="-9 -9 18 18" aria-hidden="true">${d}</svg>${t}</li>`;
  obj.legenda = () => `<ul>${['provado', 'certo', 'provavel', 'familia', 'pista'].filter(n => n !== 'pista' || estado.pistas).map(n => `<li>${amostra(n, 0)}${NIVEIS[n].rot}</li>`).join('')}</ul>
    <ul>${am('<circle r="4.4" class="mCheio"/><circle r="7.8" class="orb"/>', 'Talvez tenha passado por aqui')}${am('<circle r="2.8" class="mCheio"/>', 'Só citada em papel daqui')}${am('<circle r="7.4" class="mDisco aprox"/>', 'Lugar com ponto aproximado')}${am('<circle r="7.4" class="mDisco so"/><circle r="2.6" class="mSoPapel"/>', 'Lugar que só tem papel')}${am('<path d="M-8 5Q-1-9 8 3" class="mCam"/><circle cx="7.5" cy="2.5" r="2.2" class="mCheio"/>', 'Caminho de quem se mudou')}</ul>
    <ul class="tint">${RAMOS_SIM.map(r => `<li class="t${r}"><i></i>${esc(RAMOS[r].nome)}</li>`).join('')}</ul><p class="mFonte">Contorno: Natural Earth.</p>`;
  obj._ = { est, get pares() { return pares; }, get lugs() { return lugs; }, get regs() { return regs; }, get viagens() { return viagens; }, get fora() { return fora; }, porPos: p => porPos.get(p), relacao, escolhe, poeAno, comecaTempo, contorno, get chao() { return base; } };
  return obj;
})();
