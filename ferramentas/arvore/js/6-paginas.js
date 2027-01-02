/* As páginas de leitura: Resumo, Documentos, Ano a ano e Dúvidas. As Histórias moram em 6c-historias.js, o "ache a sua data" do Ano a ano em 6e-data.js, e os dois usam as peças daqui.
   Cada página se refaz inteira por PAGINAS[nome](); os filtros só mexem no que mudou. */
const filtro = { ramo: 0, tipo: '', tramo: 0, pessoa: 0, dec: 0, brasil: 0 };
const PAGINAS = {};
const dataNum = s => { const m = /^(?:(\d{1,2})\/)?(\d{1,2})\/(\d{4})$/.exec(s || ''); return m ? +m[3] * 10000 + +m[2] * 100 + +(m[1] || 0) : (+(/\d{4}/.exec(s || '') || [])[0] || 9999) * 10000; }; // "antes de 1880" fica em 1880
const ordemDocs = () => [...DOCS.values()].sort((a, b) => (a.ano || 9999) - (b.ano || 9999) || dataNum(a.data) - dataNum(b.data));
const plu = (n, um, mais) => `${n} ${n === 1 ? um : mais}`;
const decada = a => Math.floor(a / 10) * 10;

/* ==================== Peças das páginas ==================== */
const pagina = (() => {
  const cabeca = (t, s, mais = '') => `<header class="pgC"><h2>${t}</h2>${s ? `<p>${s}</p>` : ''}${mais}</header>`;
  const pessoa = (pos, extra = '') => `<button type="button" class="pgP t${ramo(pos)}" data-abre="${pos}">${pos > 1 && !oculto(pos) ? selo(nivel(pos), ramo(pos)) : '<i class="ponto"></i>'}<span><b>${T(nome(pos))}</b>${extra ? `<small>${extra}</small>` : ''}</span></button>`;
  const elo = (slug, txt) => DOCS.has(slug) ? `<a href="#" class="lk" data-doc="${esc(slug)}">${txt}</a>` : txt;
  const ramos = (at, qual) => RAMOS_SIM.length < 2 ? '' : `<button type="button" class="pil" data-fr="0" data-q="${qual}" aria-pressed="${!at}">Todos</button>${RAMOS_SIM.map(r => `<button type="button" class="pil t${r}" data-fr="${r}" data-q="${qual}" aria-pressed="${at === r}"><i></i><span>${esc(RAMOS[r].nome)}</span></button>`).join('')}`;

  /* ---------- O papel, no formato dele ---------- */
  /* Largura e altura da foto, lidas do começo do arquivo: tudo nasce no lugar certo e nada pula quando ela carrega */
  const props = new Map();
  function medidas(d) {
    if (props.has(d.foto)) return props.get(d.foto);
    const s = foto(d);
    if (!s?.startsWith('data:')) {
      const [w, h] = D.medidas_fotos?.[s] || [1e4, 1e4 / 1.5], m = { w, p: w / h };
      props.set(d.foto, m); return m;
    }
    const i0 = s.indexOf(',') + 1, le0 = n => atob(s.slice(i0, i0 + n)); let b = le0(64), w = 0, h = 0; const c = i => b.charCodeAt(i), be = i => c(i) * 256 + c(i + 1), le = i => c(i) + c(i + 1) * 256;
    if (b.startsWith('RIFF')) {
      const t = b.slice(12, 16);
      if (t === 'VP8X') { w = le(24) + c(26) * 65536 + 1; h = le(27) + c(29) * 65536 + 1; }
      else if (t === 'VP8L') { const v = le(21) + le(23) * 65536; w = v % 16384 + 1; h = Math.floor(v / 16384) % 16384 + 1; }
      else { w = le(26) % 16384; h = le(28) % 16384; }
    } else if (b.slice(1, 4) === 'PNG') { w = be(18); h = be(22); }
    else { b = le0(80000); for (let i = 2; i < b.length - 9 && c(i) === 255; i += 2 + be(i + 2)) { const m = c(i + 1); if (m >= 192 && m < 208 && m !== 196 && m !== 200 && m !== 204) { h = be(i + 5); w = be(i + 7); break; } } }
    const m = w > 0 && h > 0 ? { w, p: w / h } : { w: 1e4, p: 1.5 }; props.set(d.foto, m); return m;
  }
  const proporcao = d => medidas(d).p, largo = d => medidas(d).w; // largura dividida pela altura, e a largura em pontos
  const FORMA = [.52, 4.2], TIRA = .74; // tira muito comprida é cortada: enquadra() escolhe o pedaço com escrita
  const forma = d => foto(d) ? Math.max(FORMA[0], Math.min(FORMA[1], proporcao(d))) : TIRA;
  /* A caixa vem sem a foto. Quem põe é olha(), quando ela chega perto da tela. --l e --a: lados de um papel de área 1. */
  const papel = (d, classe = '') => { const p = forma(d), at = `style="--p:${n2(p)};--l:${n2(Math.sqrt(p))};--a:${n2(1 / Math.sqrt(p))}"`; return foto(d) ? `<span class="pap ${classe}" data-foto="${esc(d.slug)}" ${at}></span>` : `<span class="pap pap-t ${classe}" aria-hidden="true" ${at}><i>${esc(tipoNome(d.tipo))}</i>${d.transcricao ? `<span${d.transcricao.length < 130 ? ' class="curto"' : ''}>${T(d.transcricao.slice(0, 420))}</span>` : (d.explicacao ? `<span class="diz">${T(d.explicacao.length > 260 ? d.explicacao.slice(0, 260).replace(/\s+\S*$/, '') + '…' : d.explicacao)}</span>` : '<em>Ainda sem foto e sem texto</em>')}</span>`; };

  /* Miniatura cortada mostra o pedaço com mais escrita, e não o canto vazio do papel */
  const lupa = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), cortes = new Map();
  function enquadra(img) {
    const bw = img.clientWidth, bh = img.clientHeight, p = img.naturalWidth / img.naturalHeight; if (!bw || !bh || !p) return;
    const q = bw / bh, de = img.closest('[data-foto],[data-doc]')?.dataset, k = (de?.foto || de?.doc || '') + '|' + q.toFixed(1);
    if (Math.abs(p - q) < .04) return;
    if (!cortes.has(k)) {
      const W = 140, H = Math.max(10, Math.min(420, Math.round(W / p))), deitado = p > q, n = deitado ? W : H, soma = new Float64Array(n + 1);
      lupa.canvas.width = W; lupa.canvas.height = H; lupa.drawImage(img, 0, 0, W, H);
      const d = lupa.getImageData(0, 0, W, H).data, g = (x, y) => d[(y * W + x) * 4 + 1];
      for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) soma[(deitado ? x : y) + 1] += Math.min(50, Math.abs(g(x, y) - g(x + 1, y)) + Math.abs(g(x, y) - g(x, y + 1)));
      for (let i = 1; i <= n; i++) soma[i] += soma[i - 1];
      const jan = Math.min(n - 1, Math.round(deitado ? W * q / p : H * p / q)); let m = -1, at = 0;
      for (let i = 0; i + jan <= n; i++) { const v = (soma[i + jan] - soma[i]) * (1 - .12 * i / n); if (v > m) { m = v; at = i; } }
      const pc = Math.round(at / (n - jan) * 100); cortes.set(k, deitado ? `${pc}% 50%` : `50% ${pc}%`);
    }
    img.style.objectPosition = cortes.get(k);
  }
  document.addEventListener('load', e => { if (e.target.matches?.('.pap img,.selo img,.mini img')) enquadra(e.target); }, true);

  /* A foto só entra quando está perto da tela e sai quando fica longe: uma família pode ter centenas delas */
  const poe = (e, ja) => { if (e.firstElementChild) return; const i = new Image(); i.alt = ''; i.draggable = false; i.decoding = ja ? 'sync' : 'async'; i.src = foto(DOCS.get(e.dataset.foto)); e.append(i); };
  const tira = e => { const i = e.firstElementChild; if (i && i.style.visibility !== 'hidden') i.remove(); };
  const olheiros = new Map();
  function olha(sec) {
    if (!olheiros.has(sec)) olheiros.set(sec, new IntersectionObserver(l => { if (!sec.hidden) for (const x of l) x.isIntersecting ? poe(x.target) : tira(x.target); }, { root: sec, rootMargin: '900px 0px' }));
    const o = olheiros.get(sec); o.disconnect(); $$('[data-foto]', sec).forEach(e => o.observe(e));
  }
  /* A barra dos filtros, quando gruda no alto, tapa o que passa por trás dela até a beira da tela */
  const presas = new Map();
  function prende(sec) {
    presas.get(sec)?.disconnect(); const b = $('.filtrosP', sec); if (!b) return; const s = document.createElement('i'); s.className = 'fimP'; b.before(s);
    const o = new IntersectionObserver(l => { const x = l[l.length - 1]; if (x.rootBounds) b.classList.toggle('presa', !x.isIntersecting && x.boundingClientRect.top < x.rootBounds.top + 9); }, { root: sec, rootMargin: `-${parseFloat(getComputedStyle(sec).paddingTop) + 2}px 0px 0px 0px` }); o.observe(s); presas.set(sec, o);
  }
  const aberta = () => estado.aba !== 'arvore' && !visor.open && $('#aba-' + estado.aba);
  addEventListener('beforeprint', () => { const s = aberta(); if (s) $$('[data-foto]', s).forEach(e => poe(e, true)); });
  addEventListener('afterprint', () => { const s = aberta(); if (s) olha(s); });

  /* ---------- Movimento ---------- */
  /* Troca de lugar com anda(). Quem está fora da tela não atravessa a página inteira: só aparece no lugar novo. */
  function rearruma(caixa, mexe) {
    for (const e of $$('[data-chave]', caixa)) { const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { e.dataset.longe = e.dataset.chave; delete e.dataset.chave; } }
    const fim = anda(caixa, () => { for (const e of $$('[data-longe]', caixa)) { e.dataset.chave = e.dataset.longe; delete e.dataset.longe; } mexe(); });
    for (const e of $$('[inert]', caixa)) for (const x of [e, ...$$('[data-doc]', e)]) x.removeAttribute('data-doc'); // o que está saindo já não é um papel da lista
    return fim;
  }
  /* A entrada de uma página acontece só na primeira vez que ela é aberta */
  const vistas = new Set();
  function estreia(sec) { if (vistas.has(sec.id) || calmo()) return; vistas.add(sec.id); sec.classList.add('estreia'); setTimeout(() => sec.classList.remove('estreia'), 1300); }
  /* Diz em que parte da página a pessoa está enquanto rola */
  function segue(sec, alvos, marca) {
    let t = 0; const l = $$(alvos, sec);
    const ve = () => { if (sec.hidden) return; const y = sec.getBoundingClientRect().top + 190; let at = null; if (l.length && sec.scrollTop > 40 && sec.scrollTop + sec.clientHeight >= sec.scrollHeight - 4) at = l[l.length - 1]; else for (const e of l) { if (e.getBoundingClientRect().top > y) break; at = e; } marca(at); };
    sec.onscroll = () => { cancelAnimationFrame(t); t = requestAnimationFrame(ve); }; ve();
  }
  const rola = () => calmo() ? 'auto' : 'smooth';
  /* Botão que copia e conta o que aconteceu. O texto sai de f() na hora do clique */
  async function copiaDe(b, f, foi) {
    const s = $('span', b) || b, era = b._era ||= s.textContent; b.setAttribute('aria-live', 'polite'); s.textContent = await copia(f()) ? foi : 'Não consegui copiar'; clearTimeout(b._volta); b._volta = setTimeout(() => { s.textContent = era; }, 4000);
  }
  const btCopia = (at, t) => `<button type="button" class="bt btC" ${at}>${icone('copiar')}<span>${t}</span></button>`;
  return { cabeca, pessoa, elo, ramos, proporcao, largo, forma, papel, olha, prende, rearruma, estreia, segue, rola, copiaDe, btCopia };
})();

/* As contas da família. O Resumo e os cartazes dizem os mesmos números porque saem daqui. */
const contas = (() => {
  const ANT = q => !ePista(q) && !acimaDePonteiro(q) && !FORA.has(q);
  const gente = () => [...GENTE.values()].filter(n => !n.mesmo && n.nivel !== 'pista' && (!n.pos || ANT(n.pos))); // todo mundo da árvore, uma vez só, sem as pistas
  const quando = n => { const l = [n.nasc?.ano, n.morte?.ano, ...(fichaDe(n.id)?.fatos || []).map(f => f.ano)].filter(Boolean); return l.length ? Math.min(...l) : null; };
  const desde = l => { const a = Math.min(...l.filter(x => !x.vivo).map(x => quando(x) || Infinity)); return a < Infinity ? a : 0; }; // o ano mais antigo de alguém da árvore, e não de um papel qualquer
  const geracoes = () => { const l = gente().map(n => gerDe(n.id)).filter(g => g != null); return l.length ? Math.max(...l) - Math.min(...l) + 1 : 1; }; // da mais antiga à mais nova, contando filhos e sobrinhos
  const fundo = () => Math.max(1, ...[...PES.keys()].filter(ANT).map(ger)); // só a pessoa 1 e os antepassados: é o que o leque desenha
  return { ANT, gente, quando, desde, geracoes, fundo };
})();

/* ==================== Resumo ==================== */
PAGINAS.resumo = (() => {
  const sec = $('#aba-resumo'), { ANT, gente, quando } = contas;
  sec.addEventListener('click', e => { const b = e.target.closest('[data-gente]'); if (b) { e.preventDefault(); abreGente(b.dataset.gente); } });
  let texto = '';
  const deQuem = n => n.pos ? parentesco(n.pos).replace(/\. São \d+ gerações acima$/, '') : maiuscula(relacaoCom(n.id)) + daRaiz();
  const ponto = (n, cl = '') => `<i class="pt t${n.ramo ?? 0} ${cl}" data-g="${esc(n.id)}"></i>`;

  /* A copa: cada geração é uma fila, da mais antiga, em cima, até a pessoa 1, embaixo */
  function copa(todos) {
    const cs = [...casas(contas.fundo(), false).values()].filter(c => c.tipo !== 'vazia' && !(estado.juntar && c.tipo === 'pessoa' && ePonteiro(c.pos))), lado = new Map(); let h = '';
    for (const n of todos) if (!n.pos) { const g = gerDe(n.id); if (!lado.has(g)) lado.set(g, []); lado.get(g).push(n); }
    for (let g = Math.max(contas.fundo() - 1, ...lado.keys()); g >= Math.min(0, ...lado.keys()); g--) {
      const c = cs.filter(x => ger(x.pos) === g + 1).sort((a, b) => a.pos - b.pos), l = lado.get(g) || [], sim = c.filter(x => x.tipo === 'pessoa'), nao = c.length - sim.length, n = sim.length + l.length;
      const rot = g < 0 ? 'Mais novos' : g ? maiuscula(GRUPO[g] || `${g} gerações acima`) : semRaiz() ? ESCONDIDO : esc(primeiro(1));
      const cachos = [0, ...RAMOS_SIM].map(r => { const a = c.filter(x => ramo(x.pos) === r).map(x => x.tipo === 'pessoa' ? `<i class="pt mor t${r}" data-abre="${x.pos}" data-t="pessoa"></i>` : `<i class="pt nao" data-abre="${x.pos >>> 1}" data-t="falta" data-p="${x.pos}"></i>`), b = l.filter(x => (x.ramo ?? 0) === r).map(x => ponto(x)), m = b.length >>> 1; return a.length + b.length ? `<span>${[...b.slice(0, m), ...a, ...b.slice(m)].join('')}</span>` : ''; }).join('');
      h += `<li style="--i:${g + 1}"><b>${rot}</b><div role="img" aria-label="${rot}: ${plu(n, 'pessoa', 'pessoas')}${nao ? `, ${plu(nao, 'lugar', 'lugares')} por descobrir` : ''}">${cachos}</div><small aria-hidden="true">${n}</small></li>`;
    }
    return `<ol class="copa">${h}</ol>`;
  }
  function ramosR(q0) {
    const l = RAMOS_SIM.map(r => { const q = q0.filter(x => ramo(x) === r), g = Math.max(...q.map(ger)); return { r, n: q.length, g, topo: q.filter(x => ger(x) === g) }; }).filter(x => x.n); if (!l.length) return '';
    return `<ul class="rsR">${l.map(x => `<li class="t${x.r}"><h3><i></i>${esc(RAMOS[x.r].nome)}</h3><p>${maiuscula(RAMOS[x.r].de)}. ${plu(x.n, 'antepassado', 'antepassados')}, até os ${GRUPO[x.g - 1] || 'mais antigos'}.</p>${x.topo.slice(0, 2).map(q => pagina.pessoa(q)).join('')}${x.topo.length > 2 ? `<p class="mais">e mais ${x.topo.length - 2} nesta altura</p>` : ''}</li>`).join('')}</ul>`;
  }
  /* Quando a família se cruza: casamento entre parentes, dois irmãos com duas irmãs, e quem casou com dois irmãos. Vale para antepassado e para parente de lado */
  const elosG = l => l.map(id => { const n = noDe(id); return `<a href="#" class="lk" ${n.pos ? `data-abre="${n.pos}"` : `data-gente="${esc(n.id)}"`}>${T(nomeDe(id))}</a>`; }), eE = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0] || '';
  function cruzamentos() {
    const some = id => { const n = noDe(id); return !n || !(estado.pistas || n.nivel !== 'pista') || n.vivo && estado.esconder; }, casais = new Map(), sangue = [], trocas = [], dois = [], cartao = (t, l) => `<li><h4>${t}</h4>${l.filter(Boolean).map(x => `<p>${x}</p>`).join('')}</li>`;
    for (const n of GENTE.values()) if (!n.mesmo && !some(n.id)) for (const u of unioesDe(n.id)) if (u.par && !some(u.par)) { const p = noDe(u.par).id; casais.set([n.id, p].sort().join(), n.sexo === 'F' ? [p, n.id] : [n.id, p]); }
    const l = [...casais.values()], irmaos = new Map(), eIrmao = (a, b) => { if (!irmaos.has(a)) irmaos.set(a, new Set(irmaosDo(a).map(x => x.id))); return irmaos.get(a).has(b); };
    for (const [a, b] of l) { const r = eramParentes(a, b); if (r) sangue.push(cartao(eE(elosG([a, b])), [T(r.diz), r.comum.length && `${r.comum.length > 1 ? 'O casal de quem os dois descendem' : 'De quem os dois descendem'}: ${eE(elosG(r.comum))}.`, r.firme ? '' : 'Falta provar um dos passos.'])); }
    l.forEach(([a, b], i) => { for (const [c, d] of l.slice(i + 1)) if (new Set([a, b, c, d]).size === 4) { const [x, y] = eIrmao(a, c) && eIrmao(b, d) ? [[a, c], [b, d]] : eIrmao(a, d) && eIrmao(b, c) ? [[a, d], [b, c]] : []; if (x) { const q = z => porSexo2(z, 'irmãos', 'irmãs'); trocas.push(cartao(`${eE(elosG([a, b]))}, ${eE(elosG([c, d]))}`, [`${eE(x.map(z => T(nomeDe(z))))} eram ${q(x)}, e ${eE(y.map(z => T(nomeDe(z))))} também eram ${q(y)}. Os filhos dos dois casais são primos pelos dois lados.`])); } } });
    for (const n of GENTE.values()) if (!n.mesmo && !some(n.id)) { const ps = unioesDe(n.id).map(u => u.par && noDe(u.par).id).filter(p => p && !some(p)); ps.forEach((p, i) => { for (const q of ps.slice(i + 1)) if (eIrmao(p, q)) dois.push(cartao(elosG([n.id])[0], [`Formou família com ${eE(elosG([p, q]))}, que eram ${porSexo2([p, q], 'irmãos', 'irmãs')}.`])); }); }
    const tudo = [...sangue, ...trocas, ...dois]; if (!tudo.length) return '';
    return `<section class="rs" id="cruzaR"><h3>Quando a família se cruza</h3><p class="rsL">${eE([sangue.length && plu(sangue.length, 'casal que já era parente', 'casais que já eram parentes'), trocas.length && plu(trocas.length, 'par de irmãos casado com outro par de irmãos', 'pares de irmãos casados com outros pares de irmãos'), dois.length && plu(dois.length, 'pessoa que formou família com dois irmãos ou irmãs', 'pessoas que formaram família com dois irmãos ou irmãs')].filter(Boolean))}. Era comum onde as famílias moravam perto. Em casamento entre parentes, a Igreja pedia uma licença, a dispensa: o processo pode dizer quem são os avós dos dois.</p><ul class="rsX">${tudo.join('')}</ul></section>`;
  }
  const porSexo2 = (l, m, f) => l.every(id => noDe(id).sexo === 'F') ? f : m;
  function origens() {
    const r = resumoOrigens(), l = [...r.estados, ...r.paises]; if (!l.length) return '';
    const est = r.estados.filter(x => x.codigo !== 'BR'), fora = r.paises.map(x => esc(x.nome)), la = fora.length > 3 ? `${fora.length} países` : fora.join(', ').replace(/, ([^,]+)$/, ' e $1'), tit = est.length ? plu(est.length, 'estado do Brasil', 'estados do Brasil') + (la ? ` e, de fora, ${la}` : '') : la && `De fora do Brasil: ${la}`;
    const conta = x => [x.certas ? plu(x.certas, 'certa', 'certas') : '', x.provaveis ? plu(x.provaveis, 'provável', 'prováveis') : ''].filter(Boolean).join(' e ');
    return `<section class="rs"><h3>De onde viemos</h3><p class="rsL">${tit ? `${tit}. ` : ''}Cada ponto é uma pessoa: o cheio nasceu ali, o vazado deve ter nascido ali.${r.sem ? ` De ${r.sem === 1 ? 'uma pessoa' : `${r.sem} pessoas`} ainda não sabemos.` : ''}</p>
      <ul class="rsO">${l.map(x => { const o = x.ids.map(id => [noDe(id), origemDe(id).provavel]).sort((a, b) => a[1] - b[1] || (a[0].ramo ?? 0) - (b[0].ramo ?? 0)); return `<li>${bandeira(x.codigo, { provavel: !x.certas, tam: 56 })}<div class="rsNm"><b>${esc(x.nome)}</b><small>${conta(x)}</small></div><div class="pts" aria-hidden="true">${o.map(([n, p]) => ponto(n, p ? 'pr' : '')).join('')}</div></li>`; }).join('')}</ul>
      <p><button type="button" class="bt" data-vista="mapa">${icone('lugar')}Ver no mapa</button></p></section>`;
  }
  /* Quem viveu mais: só com nascimento e morte. Com os dois dias escritos a idade é exata */
  function idade(n) {
    const a = n.nasc, b = n.morte; if (!a?.ano || !b?.ano) return null; const dia = z => /\d{1,2}\/\d{1,2}\/\d{4}/.exec(z.texto || '')?.[0], x = dia(a), y = dia(b);
    return { n, exata: !!(x && y), a: b.ano - a.ano - (x && y && dataNum(y) % 10000 < dataNum(x) % 10000 ? 1 : 0) };
  }
  function maiores(todos, ev) {
    const mortos = todos.filter(n => !n.vivo), l = mortos.map(n => [quando(n), n]).filter(x => x[0]), a = l.length ? Math.min(...l.map(x => x[0])) : 0, no = l.filter(x => x[0] === a).map(x => x[1]).sort((p, q) => (gerDe(q.id) || 0) - (gerDe(p.id) || 0) || (p.pos || 1e6) - (q.pos || 1e6));
    const v = mortos.map(idade).filter(x => x && x.a > 0 && x.a < 116).sort((p, q) => q.a - p.a || q.exata - p.exata)[0], docs = ordemDocs().filter(d => d.ano), d = docs.find(foto) || docs[0], pr = no[0], doc = pr && ev.find(e => e.ano === a && e.doc && pr.pos && e.gente.includes(pr.pos)), de = !pr ? '' : pr.nasc?.ano === a ? (/cerca|volta|prov|segundo|\?/i.test(pr.nasc.texto || '') ? ' Nasceu por volta desse ano.' : ' Nasceu nesse ano.') : doc ? ` Aparece em: ${T(doc.titulo)}.` : pr.morte?.ano === a ? ' Morreu nesse ano.' : '';
    const cartao = (rot, num, nm, tx, at, x = '') => `<div class="rsM"><h4>${rot}</h4><button type="button" ${at}><strong>${num}</strong><b>${nm}</b></button><p>${tx}</p>${x}</div>`;
    texto = [v && `Quem viveu mais: ${nomeDe(v.n.id)}, ${v.exata ? '' : 'uns '}${v.a} anos.`, no.length && `A pessoa mais antiga: ${nomeDe(no[0].id)}, já em ${a}.`].filter(Boolean).join('\n');
    if (!no.length && !v && !d) return '';
    return `<section class="rs"><h3>Os mais velhos</h3><div class="rsV">${d ? `<button type="button" class="rsD" data-doc="${esc(d.slug)}">${pagina.papel(d)}<span><small>${d === docs[0] ? 'O papel mais velho' : 'O papel mais velho com foto'}</small><b>${T(d.titulo)}</b><small>${T([dataBonita(d.data) || d.ano, lugarNome(d.lugar)].filter(Boolean).join(', '))}</small></span></button>` : ''}
      ${no.length ? cartao('A pessoa mais antiga', a, T(nomeDe(no[0].id)), `${T(deQuem(no[0]))}.${de}`, `data-g="${esc(no[0].id)}"`, no.length > 1 ? `<p class="mais">No mesmo ano: ${no.slice(1, 4).map(n => `<button type="button" class="lk" data-g="${esc(n.id)}">${T(nomeDe(n.id))}</button>`).join(', ')}${no.length > 4 ? ` e mais ${no.length - 4}` : ''}.</p>` : '') : ''}
      ${v ? cartao('Quem viveu mais', `${v.exata ? '' : '<small>uns</small> '}${v.a} <small>anos</small>`, T(nomeDe(v.n.id)), `${T(deQuem(v.n))}, de ${v.n.nasc.ano} a ${v.n.morte.ano}.`, `data-g="${esc(v.n.id)}"`) : ''}</div></section>`;
  }
  /* Anna e Ana, Manoel e Manuel são o mesmo nome. Só conta quem já morreu. */
  const som = s => chato(s).replace(/ph/g, 'f').replace(/th/g, 't').replace(/y/g, 'i').replace(/z/g, 's').replace(/oe(?=l)/, 'ue').replace(/(.)\1+/g, '$1');
  function nomes(todos) {
    const m = new Map(); for (const n of todos) { const w = n.nome.split(' ')[0]; if (n.vivo || w.length < 3) continue; const k = som(w); if (!m.has(k)) m.set(k, []); m.get(k).push([w, n]); }
    let l = [...m.values()].sort((a, b) => b.length - a.length); const min = l[0]?.length > 5 ? 3 : 2; l = l.filter(x => x.length >= min).slice(0, 9); if (l.length < 2) return '';
    const jeito = x => { const c = new Map(); for (const [w] of x) c.set(w, (c.get(w) || 0) + 1); return [...c].sort((a, b) => b[1] - a[1])[0][0]; }, max = l[0].length; texto += `\nO nome que mais se repete: ${jeito(l[0])}, ${max} vezes.`;
    return `<section class="rs"><h3>Os nomes que voltam</h3><p class="rsL">${jeito(l[0])} é o nome que mais se repete: são ${max} pessoas. As escritas de cada época contam juntas, como Anna e Ana.</p><ul class="rsN">${l.map(x => `<li style="--n:${n2(Math.sqrt(x.length / max))}"><b>${esc(jeito(x))}</b><span aria-hidden="true">${x.map(([, n]) => ponto(n)).join('')}</span><small>${plu(x.length, 'pessoa', 'pessoas')}</small></li>`).join('')}</ul></section>`;
  }
  /* Os vivos não entram nesta conta, e a frase diz isso: o número do alto da página e o daqui têm de fechar */
  function firmeza(ant, vivos, n, f) {
    const um = f === 1, bom = f ? `: ${um ? 'tem' : 'têm'} registro lido ou ${um ? 'é' : 'são'} certeza da família.` : '.', quantos = f ? `${f}${vivos ? '' : ` de ${n}`} ${um ? 'está firme' : 'estão firmes'}` : 'Nenhum está firme ainda';
    if (!vivos) return `Conferimos a ligação de cada antepassado com o filho ou a filha. <b>${quantos}</b>${bom}`;
    return `Dos ${ant} antepassados, ${vivos === 1 ? '1 está vivo ou sem notícia da morte e fica' : `${vivos} estão vivos ou sem notícia da morte e ficam`} fora desta conta. ${n === 1 ? 'Do outro' : `Dos outros ${n}`}, conferimos a ligação com o filho ou a filha. <b>${quantos}</b>${bom}`;
  }
  function mostra() {
    const todos = gente(), q0 = [...PES.keys()].filter(ANT), pistas = [...PES.keys()].filter(q => ePista(q) && !acimaDePonteiro(q)), passos = q0.filter(q => q > 1 && !VIVOS.has(q) && !ePonteiro(q)), G = contas.geracoes(), rep = estado.juntar ? 0 : q0.filter(ePonteiro).length, ev = eventos(), docs = ordemDocs(), n = todos.length, ant = q0.length - rep - 1, de = n - ant - 1, vivos = ant - passos.length;
    const nv = ['provado', 'certo', 'provavel', 'familia'].map(k => [k, passos.filter(q => nivel(q) === k).length]), firmes = nv[0][1] + nv[1][1], pontas = q0.filter(q => !ePonteiro(q) && [2 * q, 2 * q + 1].some(x => !FORA.has(x) && (!PES.has(x) || ePista(x)))).length, duv = listaDuvidas(), desde = contas.desde(todos);
    const frase = n < 2 ? 'Uma pessoa, por enquanto' : `São ${n} pessoas em ${plu(G, 'geração', 'gerações').replace(' ', '\u00a0')}${desde ? `, desde\u00a0${desde}` : ''}`, r = resumoOrigens();
    const papeis = docs.length ? `${docs.length > 1 ? `de ${docs.length} papéis` : 'de um papel'} e da memória da família` : 'da memória da família';
    const tM = maiores(todos, ev), tN = nomes(todos); texto = [`*${semLinks(tituloFam())}*\n${frase.replace(/\u00a0/g, ' ')}.`, [...r.estados, ...r.paises].length && `De onde viemos: ${[...r.estados, ...r.paises].map(x => `${x.nome} (${x.total})`).join(', ')}.`, texto, 'O que se sabe vem ' + papeis + '.'].filter(Boolean).join('\n\n');
    sec.innerHTML = `<div class="pg rsP"><header class="rsC"><h2>${frase}</h2><p>${semRaiz() ? 'Uma pessoa viva' : esc(primeiro(1))}, ${plu(ant, 'antepassado', 'antepassados')}${de ? ` e ${plu(de, 'parente', 'parentes')} de lado: irmãos, tios e primos` : ''}. O que se sabe vem ${docs.length ? `de <a href="#" class="lk" data-ir="documentos">${plu(docs.length, 'papel', 'papéis')}</a> e ` : ''}da memória da família.</p></header>
      ${copa(todos)}<p class="rsG"><span><i class="pt mor"></i>Antepassado</span>${de ? '<span><i class="pt"></i>Irmão, tio ou primo</span>' : ''}<span><i class="pt nao"></i>Falta descobrir</span>${rep ? `<span>${plu(rep, 'ponto repete', 'pontos repetem')} alguém de outro ramo</span>` : ''}</p>
      ${ramosR(q0)}${origens()}${cruzamentos()}${tM}${tN}
      <section class="rs"><h3>O que está firme</h3><p class="rsL">${passos.length ? firmeza(ant, vivos, passos.length, firmes) : 'Ainda não há ligações para contar.'}</p>
        ${passos.length ? `<div class="rsF" aria-hidden="true">${nv.filter(x => x[1]).map(([k, x]) => `<i class="f-${k}" style="flex-grow:${x}"></i>`).join('')}</div>` : ''}
        <ul class="rsK">${[...nv, ['pista', pistas.length]].filter(x => x[1]).map(([k, x]) => `<li>${selo(k)}<strong>${x}</strong><h4>${NIVEIS[k].rot}</h4><p>${NIVEIS[k].diz}</p></li>`).join('')}</ul></section>
      <section class="rs"><h3>O que falta descobrir</h3><p class="rsL">${pontas ? `${pontas === 1 ? 'Em uma ponta' : `Em ${pontas} pontas`} da árvore ainda não sabemos quem vem antes. ` : ''}${duv.length ? `E ${duv.length === 1 ? 'há uma pergunta aberta. Você sabe a resposta?' : `há ${duv.length} perguntas abertas. Você sabe alguma?`}` : 'Não há pergunta aberta por enquanto.'}</p>
        ${duv.length ? `<ul class="rsQ">${duv.slice(0, 3).map(x => `<li><a href="#" data-duvida="${x.f}"><span>${perguntaDe(x)}</span>${icone('seta')}</a></li>`).join('')}</ul>${duv.length > 3 ? `<p><button type="button" class="bt" data-ir="duvidas">Ver as ${duv.length} perguntas</button></p>` : ''}` : ''}</section>
      ${D.descartados?.length ? `<section class="rs"><h3>Quem saiu da conta</h3><p class="rsL">Estes nomes foram estudados e não entraram na árvore.</p><ul class="rsX">${D.descartados.map(d => `<li><h4>${T(d.nome)}</h4>${d.papel ? `<p>${/^m[ãa]e/i.test(d.papel) ? 'Foi pensada' : 'Foi pensado'} como ${T(d.papel)}.${d.situacao ? ' ' + T(maiuscula(d.situacao)) + '.' : ''}</p>` : ''}<p>${T(d.motivo || d.por_que || '')}</p>${(d.docs || []).filter(k => DOCS.has(k)).map(k => `<p>${pagina.elo(k, T(DOCS.get(k).titulo))}</p>`).join('')}</li>`).join('')}</ul></section>` : ''}
      <footer class="pgF"><div>${pagina.btCopia('data-copia-resumo', 'Copiar o texto')}<button type="button" class="bt impr" data-imprimir>${icone('imprimir')}Imprimir o resumo</button></div>${FAM.feita ? `<p>Página montada em ${esc(FAM.feita)}.</p>` : ''}</footer></div>`;
    pagina.olha(sec); pagina.estreia(sec);
  }
  function dica(e) {
    const c = e.target.closest('.pt'), n = c?.dataset.g && noDe(c.dataset.g); if (!c || !c.dataset.g && !c.dataset.abre) { escondeDica(); return; }
    const o = n && c.closest('.rsO') && origemDe(n.id); mostraDica(n && !n.pos || o ? `<b>${T(nomeDe(n.id))}</b><span>${T(deQuem(n))}</span>${o ? `<span>${T(o.porque)}</span>` : ''}` : htmlDica(n ? { pos: n.pos, tipo: 'pessoa' } : { pos: +(c.dataset.p || c.dataset.abre), tipo: c.dataset.t }), e.clientX, e.clientY);
  }
  sec.addEventListener('mousemove', dica); sec.addEventListener('mouseleave', escondeDica);
  sec.addEventListener('click', e => { const b = e.target.closest('[data-copia-resumo]'), g = e.target.closest('[data-g]'); if (b) pagina.copiaDe(b, () => troca(texto), 'Copiado. Cole na conversa'); else if (g) abreGente(g.dataset.g); });
  return mostra;
})();

/* ==================== Documentos ==================== */
const pagDocumentos = PAGINAS.documentos = (() => {
  const sec = $('#aba-documentos'), papeis = new Map(), marcos = new Map(); let feito = -1, todos = [];
  const comPapel = () => [...PES.keys()].filter(q => !(estado.juntar && ePonteiro(q)) && !acimaDePonteiro(q) && !FORA.has(q) && docsDe(q).length);
  const cartao = d => `<button type="button" class="dcP" data-doc="${esc(d.slug)}" data-chave="${esc(d.slug)}" style="--l:${n2(Math.sqrt(pagina.forma(d)))};--g:${n2(pagina.forma(d) ** .64)}">${pagina.papel(d)}<span class="dcL"><b>${T(d.titulo)}</b><small>${esc([d.ano, tipoNome(d.tipo)].filter(Boolean).join(', '))}${ramosDoDoc(d).map(r => `<i class="t${r}"></i>`).join('')}</small></span></button>`;
  const epoca = d => d.ano ? Math.floor(d.ano / 50) * 50 : 0, escolha = (id, rot) => `<label class="pil"><span></span>${icone('seta')}<select id="${id}" aria-label="${rot}"></select></label>`;
  const de = h => { const t = document.createElement('template'); t.innerHTML = h; return [...t.content.children]; };
  function oQueTem() { // quantos dá para ver, quantos dá para ler e quantos ainda não têm nada
    const f = todos.filter(foto).length, t = todos.filter(d => !foto(d) && d.transcricao).length, s = todos.length - f - t;
    if (f === todos.length) return 'Toque em um para ver de perto.'; if (t === todos.length) return 'Ainda sem foto, mas dá para ler o texto.'; if (s === todos.length) return todos.every(d => d.explicacao) ? 'Ainda sem foto e sem texto. Toque para ler o resumo.' : 'Ainda sem foto e sem texto.';
    return [f && `${f} com foto`, t && `${t} só com o texto`, s && `${s} ainda sem ${f && t ? 'um nem outro' : 'foto e sem texto'}`].filter(Boolean).join(', ').replace(/, ([^,]+)$/, ' e $1') + '.';
  }
  function monta() {
    feito = refeita; todos = ordemDocs(); papeis.clear(); marcos.clear(); const com = todos.filter(d => d.ano);
    sec.innerHTML = `<div class="pg">${pagina.cabeca('Documentos', !todos.length ? 'Nenhum papel anotado ainda.' : `${plu(todos.length, 'papel', 'papéis')}${com.length > 1 ? `, de ${com[0].ano} a ${com[com.length - 1].ano}` : ''}. ${oQueTem()}`)}
      ${todos.length ? `<div class="filtrosP" role="group" aria-label="Filtrar os papéis"><div>${pagina.ramos(filtro.ramo, 'ramo')}${escolha('fPessoa', 'Pessoa')}${escolha('fDec', 'Década')}${escolha('fTipo', 'Tipo de papel')}<button type="button" class="pil limpa" data-limpa hidden>${icone('fecha')}<span>Limpar</span></button></div></div><div class="galeria"></div><p class="vazioP" hidden>Nenhum papel com essa escolha. <button type="button" class="lk" data-limpa>Ver todos</button></p>` : ''}</div>`;
    de(todos.map(cartao).join('')).forEach(e => papeis.set(e.dataset.doc, e));
    for (const k of new Set(todos.map(epoca))) marcos.set(k, de(`<section class="dcE"><h3 class="dcM" data-chave="m${k}">${k ? `${k}<small>a ${k + 49}</small>` : 'Sem data'}</h3></section>`)[0]);
  }
  function passa() {
    if (filtro.pessoa && filtro.ramo && ramo(filtro.pessoa) !== filtro.ramo) filtro.pessoa = 0;
    const dela = filtro.pessoa ? new Set(docsDe(filtro.pessoa).map(d => d.slug)) : null;
    const teste = { ramo: d => !filtro.ramo || ramosDoDoc(d).includes(filtro.ramo), pessoa: d => !dela || dela.has(d.slug), tipo: d => !filtro.tipo || d.tipo === filtro.tipo, dec: d => !filtro.dec || decada(d.ano) === filtro.dec };
    return (d, menos) => Object.keys(teste).every(k => k === menos || teste[k](d));
  }
  /* As pílulas dizem o que está escolhido, e cada lista conta quantos papéis sobram em cada opção */
  function pilulas(ok) {
    const conta = (k, f) => { const m = new Map(todos.filter(f).map(d => [f(d), 0])); for (const d of todos) if (m.has(f(d)) && ok(d, k)) m.set(f(d), m.get(f(d)) + 1); return [...m]; };
    const op = (v, t, n, at) => `<option value="${esc(v)}"${at ? ' selected' : ''}${n || at ? '' : ' disabled'}>${t}${at ? '' : ` (${n})`}</option>`, poe = (id, tudo, rot, h, dito) => { const s = $('#' + id), p = s.closest('.pil'); s.innerHTML = `<option value="">${tudo}</option>${h}`; $('span', p).textContent = dito || rot; p.classList.toggle('sim', !!dito); };
    const donos = RAMOS_SIM.map(r => { const q = comPapel().filter(x => ramo(x) === r && (estado.pistas || !ePista(x))).sort((a, b) => nome(a).localeCompare(nome(b), 'pt')); return q.length ? `<optgroup label="${esc(RAMOS[r].nome)}">${q.map(x => op(x, T(nome(x)) + (ePista(x) ? ', pista' : ''), docsDe(x).length, filtro.pessoa === x)).join('')}</optgroup>` : ''; }).join('');
    poe('fPessoa', 'Todas as pessoas', 'Pessoa', donos, filtro.pessoa ? nome(filtro.pessoa) : '');
    poe('fDec', 'Todas as décadas', 'Década', conta('dec', d => d.ano && decada(d.ano)).map(([k, n]) => op(k, `${k} a ${k + 9}`, n, filtro.dec === k)).join(''), filtro.dec ? `${filtro.dec} a ${filtro.dec + 9}` : '');
    poe('fTipo', 'Todos os tipos', 'Tipo', conta('tipo', d => d.tipo).sort((a, b) => b[1] - a[1]).map(([t, n]) => op(t, esc(tipoNome(t)), n, filtro.tipo === t)).join(''), filtro.tipo ? tipoNome(filtro.tipo) : '');
    $$('[data-fr]', sec).forEach(b => b.setAttribute('aria-pressed', +b.dataset.fr === filtro.ramo)); $('.limpa', sec).hidden = !(filtro.ramo || filtro.pessoa || filtro.tipo || filtro.dec);
  }
  return function () {
    const novo = feito !== refeita || !$('.pg', sec); if (novo) monta(); if (!todos.length) return;
    const ok = passa(), l = todos.filter(d => ok(d)), g = $('.galeria', sec), epocas = new Map(); pilulas(ok);
    for (const d of l) { const k = epoca(d); if (!epocas.has(k)) epocas.set(k, []); epocas.get(k).push(papeis.get(d.slug)); }
    const mexe = () => { g.replaceChildren(...[...epocas].map(([k, x]) => { const s = marcos.get(k); s.replaceChildren(s.firstElementChild, ...x); return s; })); $('.vazioP', sec).hidden = !!l.length; const y = g.offsetTop - $('.filtrosP', sec).offsetHeight - 12; if (!novo && sec.scrollTop > y) sec.scrollTop = Math.max(0, y); };
    if (novo) { mexe(); pagina.prende(sec); pagina.estreia(sec); } else { pagina.rearruma(g, mexe); avisa(l.length === todos.length ? 'Todos os papéis.' : plu(l.length, 'papel', 'papéis') + '.'); }
    pagina.olha(sec);
  };
})();
document.addEventListener('change', e => {
  const k = { fPessoa: 'pessoa', fDec: 'dec' }[e.target.id]; if (!k) return;
  filtro[k] = +e.target.value || 0; if (k === 'pessoa' && filtro.pessoa) filtro.ramo = 0; pagDocumentos();
});

/* ==================== Ano a ano ==================== */
/* O fato foi escrito dentro da ficha de alguém: "Nasce em Vicenza." Fora dela, o título tem de dizer de quem se fala. */
const VIDA = /^(nasce|nasceu|morre|morreu|falece|faleceu)(?=\s+(?:em|n[oa]s?|aos?|com|de)\s|\s*[,.;]|$)/i, CASOU = /^(?:casa|casou)(?:-se)? com /i;
const FRASE = /(?<!\b(?:D|N|S|R|Pe|Fr|Sr|Dr|Sra|Dra|Srta|St[oa]|Exm[oa]|Ilm[oa]|Cap|Ten|Cel|Maj|Prof|Rev|Av))\.\s+(?=[A-ZÀ-Ú"\u201c])/, semPonto = s => FRASE.test(s) ? s : s.replace(/\.$/, ''); // FRASE: onde a primeira frase acaba. Com duas, o ponto fica
const palavra1 = s => s.split(/[\s,.]/)[0];
let proprios = null; // as primeiras palavras dos nomes de gente e de lugar não perdem a maiúscula no meio da frase
function tituloDe(fato, quem) {
  const t = fato.trim(), l = quem.map(nomeCru), n = l.length > 2 ? `${l[0]} e mais ${l.length - 1}` : l.join(' e '), v = VIDA.exec(t);
  if (quem.some(q => t.includes(PES.get(q).nome) || palavra1(t) === palavra1(PES.get(q).nome))) return semPonto(t);
  if (v) return semPonto(`${v[1]} ${n}${t.slice(v[1].length)}`);
  if (CASOU.test(t)) return semPonto(`Casamento de ${n} com ${t.replace(CASOU, '')}`);
  proprios ||= new Set([...D.pessoas, ...D.lugares].map(x => palavra1(x.nome)));
  return semPonto(`${n}: ${proprios.has(palavra1(t)) ? t : t.charAt(0).toLowerCase() + t.slice(1)}`);
}
function eventos() {
  const ev = [];
  for (const d of DOCS.values()) if (d.ano) ev.push({ ano: d.ano, data: d.data, doc: d, titulo: d.titulo, gente: [...new Set((d.papeis || []).map(x => estado.juntar ? canonDe(x.pos) : x.pos))].filter(q => PES.has(q) && !FORA.has(q) && !acimaDePonteiro(q)), lugar: d.lugar });
  const vistos = new Map();
  for (const p of D.pessoas) {
    if (oculto(p.pos) || ePonteiro(p.pos) || acimaDePonteiro(p.pos)) continue;
    const temDoc = (ano, r) => [...DOCS.values()].some(d => d.ano === ano && (d.papeis || []).some(x => x.pos === p.pos && r.test(x.papel)));
    for (const f of p.fatos || []) if (f.ano && !(f.docs || []).some(k => DOCS.has(k))) {
      const k = [f.ano, f.texto, VIDA.test(f.texto) || CASOU.test(f.texto) ? p.pos : ''].join('|'); let e = vistos.get(k); // nascer, casar e morrer é de cada um; o resto pode ser o mesmo fato em duas fichas
      if (!e) { e = { ano: f.ano, data: f.data, gente: [], lugar: f.lugar, fato: true }; vistos.set(k, e); ev.push(e); }
      e.gente.push(p.pos); e.titulo = tituloDe(f.texto, e.gente);
    }
    const tem = (ano, r) => (p.fatos || []).some(f => f.ano === ano && r.test(f.texto));
    for (const [c, v, r1, r2] of [['nasc', 'Nasce', /nasc/i, /registrad|^quem nasceu/i], ['morte', 'Morre', /morr|óbito|falec/i, /falecid|finad|^quem (?:já )?(?:morreu|faleceu)/i]]) {
      const z = p[c]; if (!z || !z.ano || tem(z.ano, r1) || temDoc(z.ano, r2)) continue;
      if (c === 'nasc' && /^batizad/i.test(z.texto || '') && (tem(z.ano, /batizad/i) || temDoc(z.ano, /batizad/i))) continue; // só se sabe o batismo, e ele já está na lista
      const limite = /^(?:(?:nasceu|morreu|(?:foi )?(?:batizad|registrad|sepultad|enterrad)[oa])\s+)?(?:(?:entre|antes|depois|após|a partir)\b|(?:na )?d[ée]cada de|(?:em )?(?:(?:cerca|por volta) de )?(?:\d{1,2}\/){0,2}\d{4}\s+ou\s+(?:\d{1,2}\/){0,2}\d{4})/i.test(z.texto || ''); // "antes de 12/11/1870" não é o dia
      ev.push({ ano: z.ano, data: limite ? '' : (/\d{2}\/\d{2}\/\d{4}/.exec(z.texto) || [''])[0], titulo: `${v} ${nomeCru(p.pos)}`, gente: [p.pos], lugar: z.lugar, obs: limite || /cerca|por volta|provável|segundo|\?/.test(z.texto || '') ? z.texto : '' });
    }
  }
  return ev.sort((a, b) => a.ano - b.ano || dataNum(a.data) - dataNum(b.data));
}
/* O que mudou no Brasil e muda o papel que se procura. Cada um com o endereço da lei ou da fonte, vistos em 30/12/2026.
   [ano, dia, título, o que isso diz para a pesquisa, endereço] */
const LEGIN = 'https://www2.camara.leg.br/legin/fed/', BRASIL = [
  [1850, '04/09/1850', 'A lei proíbe de novo o tráfico de africanos', 'Desta vez ele acaba, em poucos anos. Quem aparece como africano em um papel quase sempre chegou antes.', LEGIN + 'leimp/1824-1899/lei-581-4-setembro-1850-559820-norma-pl.html'],
  [1850, '18/09/1850', 'Lei de Terras', 'Terra pública passa a ser vendida. O registro do vigário, feito nas paróquias nos anos seguintes, diz quem tinha terra e onde.', LEGIN + 'leimp/1824-1899/lei-601-18-setembro-1850-559842-norma-pl.html'],
  [1871, '28/09/1871', 'Lei do Ventre Livre', 'Filho de mulher escravizada nasce livre. O batismo dele costuma citar a lei e o nome da mãe.', LEGIN + 'leimp/1824-1899/lei-2040-28-setembro-1871-538828-norma-pl.html'],
  [1885, '28/09/1885', 'Lei dos Sexagenários', 'Manda matricular de novo os escravizados, com nome, idade e filiação.', LEGIN + 'leimp/1824-1899/lei-3270-28-setembro-1885-543466-norma-pl.html'],
  [1888, '13/05/1888', 'Lei Áurea', 'Acaba a escravidão. Muita gente passa a aparecer nos papéis com sobrenome.', LEGIN + 'leimp/1824-1899/lei-3353-13-maio-1888-533138-norma-pl.html'],
  [1889, '01/01/1889', 'Começa o registro civil em todo o país', 'Daqui para a frente, procure também no cartório. Antes, só na igreja, com poucas exceções.', LEGIN + 'decret/1824-1899/decreto-10044-22-setembro-1888-542833-publicacaooriginal-52347-pe.html'],
  [1889, '15/11/1889', 'Proclamação da República', 'Em dezembro, um decreto torna brasileiro o estrangeiro que já morava aqui e não disser que não quer.', LEGIN + 'decret/1824-1899/decreto-58-a-14-dezembro-1889-516792-publicacaooriginal-1-pe.html'],
  [1890, '24/01/1890', 'O casamento civil', 'Só ele passa a valer na lei. Casal que só casou na igreja depois disso pode aparecer como solteiro no cartório.', LEGIN + 'decret/1824-1899/decreto-181-24-janeiro-1890-507282-norma-pe.html'],
  [1908, '18/06/1908', 'O navio Kasato Maru chega a Santos', 'Começa a imigração japonesa.', 'https://www.ndl.go.jp/brasil/pt/column/kasatomaru.html'],
  [1918, '', 'Gripe espanhola', 'Muita morte junta, no fim do ano. O óbito às vezes diz só "gripe" ou "influenza".', 'https://revistapesquisa.fapesp.br/senhora-do-caos/'],
  [1932, '24/02/1932', 'As mulheres ganham o direito de votar', 'O título de eleitora passa a ser mais um papel para procurar.', LEGIN + 'decret/1930-1939/decreto-21076-24-fevereiro-1932-507583-publicacaooriginal-1-pe.html'],
  [1942, '', 'O cruzeiro toma o lugar do mil-réis', 'Um conto de réis vira mil cruzeiros.', 'https://www12.senado.leg.br/manualdecomunicacao/guia-de-economia/unidades-monetarias-brasileiras'],
  [1977, '26/12/1977', 'Lei do Divórcio', 'Antes dela havia desquite: o casal se separava e não podia casar de novo.', LEGIN + 'lei/1970-1979/lei-6515-26-dezembro-1977-366540-publicacaooriginal-1-pl.html']
].map(([ano, data, titulo, obs, link]) => ({ ano, data, titulo, obs, link, gente: [], brasil: true }));
const pagTempo = PAGINAS.tempo = (() => {
  const sec = $('#aba-tempo'); let feito = -1, todos = [];
  /* Num fato da ficha, o lugar que a linha de baixo já diz sai do título, e a segunda frase vira letra miúda */
  function escrito(e) {
    if (!e.fato) return [e.titulo, e.obs]; let t = e.titulo; const l = lugarNome(e.lugar);
    if (l && /^(nasce|morre|falece|casamento de )/i.test(t)) for (const liga of ['em', 'no', 'na', 'nos', 'nas']) {
      const i = t.indexOf(` ${liga} ${l}`), f = i + liga.length + l.length + 2; if (i > 0 && (f === t.length || /[,.;]/.test(t[f]))) { t = t.slice(0, i).replace(/,$/, '') + t.slice(f); break; }
    }
    const m = FRASE.exec(t); return m ? [t.slice(0, m.index), t.slice(m.index + m[0].length)] : [t, ''];
  }
  const doBrasil = (e, k) => `<li class="tpE tpB" data-chave="${k}"><div><p class="tpT">${esc(e.titulo)}</p><p class="tpO">${esc(e.obs)}</p><p class="qm">${e.data ? `<span class="tpD">${esc(diaMes(e.data))}</span>` : ''}<span>No Brasil</span><a href="${esc(e.link)}" target="_blank" rel="noopener noreferrer" aria-label="Ver a fonte: ${esc(e.titulo)}">Ver a fonte</a></p></div></li>`;
  function fato(e, k) {
    if (e.brasil) return doBrasil(e, k);
    const dm = diaMes(e.data), t = `<span class="tpD">${esc(dm)}</span>`, [tit, obs] = escrito(e);
    return `<li class="tpE t${ramo(e.gente[0] || 0)}${e.doc ? '' : ' semP'}" data-chave="${k}"><div>${e.doc ? `<button type="button" class="tpT" data-doc="${esc(e.doc.slug)}">${T(tit)}</button>` : `<p class="tpT">${T(tit)}</p>`}${obs ? `<p class="tpO">${T(maiuscula(obs))}</p>` : ''}
      <p class="qm">${dm ? t : ''}${e.lugar && LUG.has(e.lugar) ? `<button type="button" data-lugar="${esc(e.lugar)}">${T(lugarNome(e.lugar))}</button>` : ''}${e.gente.map(q => `<button type="button" class="qmP t${ramo(q)}" data-abre="${q}">${T(nome(q))}</button>`).join('')}</p></div>${e.doc && foto(e.doc) ? `<button type="button" class="tpF" data-doc="${esc(e.doc.slug)}" tabindex="-1" aria-hidden="true">${pagina.papel(e.doc)}</button>` : ''}</li>`;
  }
  /* A régua: uma linha por década, um ponto por fato. No celular ela fica na beira da tela, e o dedo corre por ela. */
  function regua(ev) {
    const dec = new Map(); for (const e of ev) { const k = decada(e.ano); if (!dec.has(k)) dec.set(k, []); dec.get(k).push(e); }
    const d0 = decada(todos[0].ano), d1 = decada(todos[todos.length - 1].ano), alto = Math.max(1, ...[...dec.values()].map(l => l.length)); let h = '';
    for (let k = d0; k <= d1; k += 10) { const l = dec.get(k) || []; h += `<button type="button" data-dec="${k}" ${l.length ? '' : 'disabled'} aria-label="Década de ${k}, ${plu(l.length, 'fato', 'fatos')}"><em${k % 50 && k !== d0 ? ' class="rg0"' : ''}>${k}</em><span style="--q:${n2(l.length / alto)}">${l.map(e => `<i class="t${filtro.tramo || ramo(e.gente[0] || 0)}${e.doc ? '' : ' semP'}"></i>`).join('')}</span></button>`; }
    return `<div class="tpR" style="--alto:${alto};--dec:${(d1 - d0) / 10 + 1}" role="group" aria-label="Ir para uma década">${h}<output hidden></output></div>`;
  }
  function lista(ev, novo) {
    const ano = new Map(); for (const e of ev) { if (!ano.has(e.ano)) ano.set(e.ano, []); ano.get(e.ano).push(e); } let ant = 0;
    return [...ano].map(([a, l], i) => { const k = decada(a), id = k !== ant ? ` id="dec-${k}"` : ''; ant = k; return `<li class="tpA${novo && i > 11 ? ' longe' : ''}" style="--n:${l.length}"${id}><h3 data-chave="a${a}">${a}</h3><ol>${l.map(e => fato(e, esc(`${a}${e.titulo}${e.gente[0] || ''}`))).join('')}</ol></li>`; }).join('');
  }
  /* A lista nasce inteira, mas o navegador só arruma os anos perto da tela (.longe no css). Os outros entram logo depois, uns poucos por quadro.
     Quem já desceu não vê nada pular: o ano que está no alto da tela fica onde está. Sem content-visibility, tudo entra de uma vez. */
  let fila = [], vez = 0;
  function arruma(n = Infinity) {
    if (!fila.length) return; const y = sec.getBoundingClientRect().top + 60, a = sec.scrollTop > 40 && $$('.tpA', sec).find(e => e.getBoundingClientRect().bottom > y), era = a && a.getBoundingClientRect().top;
    fila.splice(0, n).forEach(e => e.classList.remove('longe')); if (a) { const d = a.getBoundingClientRect().top - era; if (Math.abs(d) > .5) sec.scrollTop += d; }
  }
  function aosPoucos() {
    cancelAnimationFrame(vez); fila = $$('.longe', sec); if (!CSS.supports('content-visibility', 'auto')) { arruma(); return; }
    let t0 = 0; const passo = t => { // o começo é da entrada da página. Quem abriu já pulando para um ano (as Datas fazem isso) recebe tudo na hora
      if (!fila.length) return; if (sec.hidden || !sec.contains(fila[0]) || !t0 && sec.scrollTop > 40) arruma(); else if (t0 && t - t0 > (calmo() ? 0 : 360)) arruma(8); t0 ||= t; vez = requestAnimationFrame(passo);
    }; vez = requestAnimationFrame(passo);
  }
  for (const q of ['pointerdown', 'keydown', 'click']) sec.addEventListener(q, () => arruma(), true); // ir para uma década pede as alturas certas
  addEventListener('beforeprint', () => arruma());
  return function () {
    const novo = feito !== refeita || !$('.pg', sec); if (novo) { feito = refeita; todos = eventos(); } if (!todos.length) { sec.innerHTML = `<div class="pg">${pagina.cabeca('Ano a ano', 'Nenhum fato com ano anotado ainda.')}</div>`; return; }
    const ev = todos.filter(e => !filtro.tramo || e.gente.some(q => ramo(q) === filtro.tramo || outrosLugares(q).some(o => ramo(o) === filtro.tramo)));
    const noBrasil = BRASIL.filter(e => e.ano >= todos[0].ano && e.ano <= todos[todos.length - 1].ano), juntos = () => filtro.brasil ? [...ev, ...noBrasil].sort((a, b) => a.ano - b.ano || dataNum(a.data) - dataNum(b.data)) : ev;
    if (novo) sec.innerHTML = `<div class="pg tpP">${pagina.cabeca('Ano a ano', `De ${todos[0].ano} a ${todos[todos.length - 1].ano}, ${plu(todos.length, 'acontecimento', 'acontecimentos')}. O ponto cheio tem papel. O vazado ainda não. Para ver uma vida ao lado da outra, <a href="#" class="lk" data-ir="datas">abra as Datas</a>.`)}${suaData.html()}
      ${RAMOS_SIM.length > 1 || noBrasil.length ? `<div class="filtrosP" role="group" aria-label="O que mostrar"><div>${pagina.ramos(filtro.tramo, 'tramo')}${noBrasil.length ? `<button type="button" class="pil" data-brasil aria-pressed="${!!filtro.brasil}">No Brasil, nesses anos</button>` : ''}</div></div>` : ''}<div class="tpG"></div></div>`;
    const g = $('.tpG', sec), mexe = () => { g.innerHTML = `<ol class="tpL">${lista(juntos(), novo)}</ol>${regua(ev)}`; $('[data-brasil]', sec)?.setAttribute('aria-pressed', !!filtro.brasil); $$('[data-fr]', sec).forEach(b => b.setAttribute('aria-pressed', +b.dataset.fr === filtro.tramo)); if (novo) return; const y = g.offsetTop - ($('.filtrosP', sec)?.offsetHeight || 0) - 12; if (sec.scrollTop > y) sec.scrollTop = Math.max(0, y); };
    if (novo) { suaData.mostra(); mexe(); aosPoucos(); pagina.prende(sec); pagina.estreia(sec); } else { arruma(); pagina.rearruma(g, mexe); avisa(plu(ev.length, 'acontecimento', 'acontecimentos') + '.'); }
    pagina.olha(sec); pagina.segue(sec, '[id^=dec-]', e => { const k = e ? e.id.slice(4) : ''; for (const b of $$('.tpR button', sec)) b.dataset.dec === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
  };
})();
$('#aba-tempo').addEventListener('click', e => { if (e.target.closest('[data-brasil]')) { filtro.brasil = +!filtro.brasil; pagTempo(); } });
/* O dedo corre pela régua e a lista vai junto. O balão diz a década. */
{
  const sec = $('#aba-tempo'); let vai = null;
  const corre = e => {
    const r = vai.getBoundingClientRect(), l = $$('button', vai), i = Math.max(0, Math.min(l.length - 1, Math.floor((e.clientY - r.top) / r.height * l.length))), o = $('output', vai); let b = l[i];
    for (let d = 1; b?.disabled && d < l.length; d++) b = [l[i - d], l[i + d]].find(x => x && !x.disabled) || b; if (!b || b.disabled) return;
    o.hidden = false; o.textContent = b.dataset.dec; o.style.top = b.offsetTop + b.offsetHeight / 2 + 'px'; if (vai.dec !== b) { vai.dec = b; $('#dec-' + b.dataset.dec)?.scrollIntoView({ block: 'start' }); }
  };
  sec.addEventListener('pointerdown', e => { const r = e.button ? null : e.target.closest('.tpR'); if (!r) return; vai = r; r.dec = null; r.dataset.anda = ''; try { r.setPointerCapture(e.pointerId); } catch { /* o dedo já saiu */ } corre(e); });
  sec.addEventListener('pointermove', e => { if (vai) corre(e); });
  for (const q of ['pointerup', 'pointercancel']) sec.addEventListener(q, () => { if (!vai) return; $('output', vai).hidden = true; delete vai.dataset.anda; vai = null; });
}

/* ==================== Dúvidas ==================== */
function listaDuvidas() {
  const it = [];
  for (const [f] of PES) {
    if (ePista(f) || ePonteiro(f) || acimaDePonteiro(f)) continue;
    const ps = [2 * f, 2 * f + 1].filter(q => PES.has(q) && !oculto(q) && !firme(q)); if (!ps.length) continue;
    const pista = ps.some(ePista), dep = ps.filter(q => !ePista(q)).reduce((a, q) => a + 1 + pendurados(q), 0);
    it.push({ f, ps, pista, dep, peso: pista ? 4.5 : oculto(f) ? dep / 20 : dep });
  }
  return it.sort((a, b) => b.peso - a.peso || ger(a.f) - ger(b.f) || a.f - b.f);
}
const semTitulo = q => { if (estado.esconder && VIVOS.has(q)) return 'uma pessoa da família'; const t = PES.get(q)?.titulo, n = nome(q); return t && n.startsWith(t + ' ') ? n.slice(t.length + 1) : n; };
const perguntaCrua = x => `Quem ${x.ps.length > 1 ? 'são os pais' : x.ps[0] % 2 ? 'é a mãe' : 'é o pai'} de ${semTitulo(x.f)}?`, perguntaDe = x => T(perguntaCrua(x));
PAGINAS.duvidas = (() => {
  const sec = $('#aba-duvidas'), abertas = new Set(), junta = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
  const igual = (a, b, k) => (passoDe(a)[k] || '') === (passoDe(b)[k] || '');
  function parte(ps, k, t) {
    const l = ps.filter(q => passoDe(q)[k]); if (!l.length) return ''; if (l.length === 2 && igual(l[0], l[1], k)) return `<div><h4>${t}</h4><p>${T(passoDe(l[0])[k])}</p></div>`;
    return `<div><h4>${t}</h4>${l.map(q => `<p>${ps.length > 1 ? `<b>${T(primeiro(q))}.</b> ` : ''}${T(passoDe(q)[k])}</p>`).join('')}</div>`;
  }
  /* Certos para a família, mas sem o papel: juntos por quem tem o mesmo papel a procurar */
  function semPapel() {
    const l = [...PES.keys()].filter(q => !oculto(q) && !acimaDePonteiro(q) && !FORA.has(q) && nivel(q) === 'certo' && passoDe(q).falta).sort((a, b) => a - b), g = new Map();
    for (const q of l) { const k = passoDe(q).falta; if (!g.has(k)) g.set(k, []); g.get(k).push(q); } return { l, g };
  }
  /* O recado que se manda para um parente: diz a pergunta, o que já se acha e o que ajuda */
  function recadoDe(x) {
    const p = PES.get(x.f), a = oculto(x.f) ? '' : p.anos, q = perguntaCrua(x), l = x.ps.map(semTitulo);
    return troca(`Oi! Estou juntando a história da nossa família e parei nesta pergunta:\n\n*${q}*${a ? `\n(${a})` : ''}\n\n${x.ps.length > 1 ? 'Podem ser' : 'Pode ser'} ${junta(l)}, mas ainda falta confirmar.\n\nVocê lembra de um nome, um apelido, uma cidade? Tem alguma foto, santinho ou certidão guardada? Qualquer pedaço já ajuda.`);
  }
  const recadoPapel = l => troca(`Oi! Estou juntando os papéis da nossa família. Você tem guardada alguma certidão, foto ou carta destas pessoas?\n\n${l.slice(0, 14).map(q => `- ${semTitulo(q)}`).join('\n')}\n\nPode ser foto de celular mesmo. Obrigado!`);
  const corpo = x => parte(x.ps, 'por_que', 'O que se sabe') + parte(x.ps, 'contra', 'O que pesa contra') + parte(x.ps, 'falta', 'O que falta e onde procurar');
  function abre(f, sim, andando) {
    const li = $('#duv-' + f), c = $('.dvX', li), b = $('[data-sabe]', li); if (!c || c.hidden !== sim) return; sim ? abertas.add(f) : abertas.delete(f);
    const mexe = () => { c.hidden = !sim; li.classList.toggle('dvAb', sim); }; b.setAttribute('aria-expanded', sim); if (andando) { anda($('.dvL', sec), mexe); if (sim && !calmo()) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); } else mexe();
  }
  function pinta() {
    const it = listaDuvidas(), sp = semPapel();
    sec.innerHTML = `<div class="pg dvP">${pagina.cabeca('Dúvidas', it.length ? `${it.length === 1 ? 'Uma pergunta que ainda não tem' : `${it.length} perguntas que ainda não têm`} resposta certa. ${it.length > 1 ? 'Primeiro, as que seguram mais gente na árvore. ' : ''}Um nome, uma foto ou uma lembrança de um parente pode resolver.` : 'Nenhuma pergunta aberta por enquanto.')}
      ${it.length ? `<ol class="dvL">${it.map(x => { const c = corpo(x), ab = abertas.has(x.f); return `<li id="duv-${x.f}" class="t${ramo(x.f)}${ab ? ' dvAb' : ''}" data-chave="${x.f}"><h3 tabindex="-1">${perguntaDe(x)}</h3><div class="dvQ"><span>${x.ps.length > 1 ? 'Podem ser' : 'Pode ser'}</span>${x.ps.map(q => pagina.pessoa(q, NIVEIS[nivel(q)].rot)).join('')}</div>
        <p class="dvN">${x.pista ? 'É só pista: ainda não entra na conta.' : x.dep > x.ps.length ? `${x.dep} pessoas da árvore dependem desta resposta.` : 'Ninguém mais da árvore depende desta resposta.'}</p>
        <div class="dvB">${pagina.btCopia(`data-pergunta="${x.f}"`, 'Perguntar a um parente')}${c ? `<button type="button" class="bt liso" data-sabe="${x.f}" aria-expanded="${ab}" aria-controls="sab-${x.f}">O que já sabemos${icone('seta')}</button>` : ''}</div>${c ? `<div class="dvX" id="sab-${x.f}"${ab ? '' : ' hidden'}>${c}</div>` : ''}</li>`; }).join('')}</ol>` : ''}
      ${sp.l.length ? `<section class="dvG"><h3>Falta só a foto do papel</h3><p>${sp.l.length === 1 ? 'Desta pessoa' : `Destas ${sp.l.length} pessoas`} a família tem certeza. O papel serve para guardar e para chegar na geração de cima.</p><div class="dvB">${pagina.btCopia('data-pergunta="papel"', 'Perguntar a um parente')}</div>${[...sp.g].map(([k, qs]) => `<div class="dvK"><div>${qs.map(q => pagina.pessoa(q)).join('')}</div><p>${T(k)}</p></div>`).join('')}</section>` : ''}
      ${it.length || sp.l.length ? `<footer class="pgF"><div><button type="button" class="bt impr" data-imprimir>${icone('imprimir')}Imprimir a lista</button></div></footer>` : ''}</div>`;
    pagina.estreia(sec);
  }
  sec.addEventListener('click', e => {
    const p = e.target.closest('[data-pergunta]'), s = e.target.closest('[data-sabe]');
    if (p) pagina.copiaDe(p, () => p.dataset.pergunta === 'papel' ? recadoPapel(semPapel().l) : recadoDe(listaDuvidas().find(x => x.f === +p.dataset.pergunta)), 'Copiado! Agora é só mandar');
    else if (s) abre(+s.dataset.sabe, s.getAttribute('aria-expanded') !== 'true', !!e.detail);
  });
  pinta.vai = f => { aba('duvidas'); const li = $('#duv-' + f); if (!li) return; abre(f, true); li.scrollIntoView({ block: 'start' }); $('h3', li).focus({ preventScroll: true }); };
  return pinta;
})();

/* ==================== Atalhos entre as páginas ==================== */
$$('.pagina').forEach(s => { s.tabIndex = -1; });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ir],[data-duvida],[data-limpa],[data-vista]'); if (!b) return;
  if (b.matches('a')) e.preventDefault();
  if (b.dataset.limpa !== undefined) { Object.assign(filtro, { ramo: 0, pessoa: 0, tipo: '', dec: 0 }); pagDocumentos(); $('#aba-documentos [data-fr="0"],#fPessoa').focus({ preventScroll: true }); }
  else if (b.dataset.duvida) PAGINAS.duvidas.vai(+b.dataset.duvida);
  else if (b.dataset.vista || b.dataset.ir === 'datas') { if (estado.aba !== 'arvore') aba('arvore'); modo(b.dataset.vista || 'datas'); }
  else { aba(b.dataset.ir); $('#aba-' + b.dataset.ir).focus({ preventScroll: true }); }
});
/* A aba leva o foco para a página, e as teclas de rolar funcionam na hora. Tocar de novo na aba aberta volta ao começo. */
$('#abas').addEventListener('click', e => {
  const b = e.target.closest('[data-aba]'), s = b && b.dataset.aba !== 'arvore' && $('#aba-' + b.dataset.aba); if (!s) return;
  const ja = b.hasAttribute('aria-current');
  setTimeout(() => { s.focus({ preventScroll: true }); if (ja && !s.volta?.()) s.scrollTo({ top: 0, behavior: pagina.rola() }); });
});
