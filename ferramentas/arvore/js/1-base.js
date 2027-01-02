'use strict';
/* Dados, nomes, níveis e parentesco. Tudo que aparece na tela passa por T() ou nome(). */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* ==================== A família inteira, ou um lado só ====================
   "2" é só o lado do pai e "3" só o lado da mãe: ele ou ela passa a ser a posição 1, e quem está acima ganha a posição que teria na árvore dele ou dela.
   "i" e um número é a família de um meio-irmão da posição 1: ele embaixo, o pai ou a mãe que os dois têm em comum com tudo que está acima,
   e o outro lado dele, que vem em `outro_lado` na ficha do irmão. A escolha fica guardada no aparelho e vale quando a página abre. */
const INTEIRA = JSON.parse($('#dados').textContent);
const UM = INTEIRA.pessoas.find(p => p.pos === 1);

/* O que a página lembra no aparelho. A aparência vale para todas as árvores. A vista, a pessoa, o lado e quem está escondido são só desta:
   duas famílias abertas no mesmo aparelho não trocam de lugar uma com a outra. A pessoa que estava no meio muda com o lado escolhido. */
const guarda = (() => {
  const lisa = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), esta = `:${lisa(INTEIRA.familia?.titulo || 'Nossa família')}:${lisa((UM?.nome || '').split(' ')[0])}`;
  const chave = k => 'nossa-familia:' + k + (['modo', 'foco', 'esconder', 'recorte'].includes(k) ? esta : '') + (k === 'foco' && RECORTE ? ':' + RECORTE : '');
  return {
    le(k) { try { return localStorage.getItem(chave(k)); } catch { return null; } },
    poe(k, v) { try { localStorage.setItem(chave(k), v); } catch { /* sem lugar para guardar: segue sem lembrar */ } }
  };
})();
const IRMAOS_R = (UM?.irmaos || []).map((x, i) => ({ x, i })).filter(({ x }) => (x.lado === 'pai' || x.lado === 'mae') && x.outro_lado?.length && !outroParente(x));
const RECORTES = [...[2, 3].filter(r => INTEIRA.pessoas.some(p => p.pos === r) && INTEIRA.pessoas.some(p => p.pos >>> 1 === r)).map(String), ...IRMAOS_R.map(q => 'i' + q.i)];
const RECORTE = RECORTES.includes(guarda.le('recorte')) ? guarda.le('recorte') : '';

/* r: 2 ou 3. Quem era a posição 1 e os irmãos dela viram filhos. O primo que estava escrito em `irmaos` continua primo, junto da ficha dela.
   Do outro lado só fica o outro pai ou a outra mãe deles, como par */
function recorta(d, r) {
  const g = q => 32 - Math.clz32(q), acha = q => d.pessoas.find(p => p.pos === q), novo = lugares(d, q => { const n = g(q) - g(r); return n >= 0 && q >>> n === r ? q - r * 2 ** n + 2 ** n : 0; });
  const um = acha(1), par = acha(r ^ 1), dela = acha(r), outro = r === 2 ? 'mae' : 'pai', irmaos = um?.irmaos || [], fica = irmaos.map(x => x.lado !== outro && !outroParente(x)), outros = numera(irmaos, x => x.lado !== outro && outroParente(x));
  // onde ficou cada um: a posição 1 e os irmãos entram depois dos filhos que já estavam escritos na ficha dela, e o par depois dos outros pares
  const K = (dela?.filhos || []).length, vagos = dela?.pares || [], j = vagos.findIndex(y => y.nome === par?.nome), P = j < 0 ? vagos.length : j, filho = irmaos.reduce((m, x, i) => fica[i] ? m.set(i, K + 1 + m.size) : m, new Map());
  const R = endereco(novo, (pos, resto) => {
    if (pos === (r ^ 1)) return resto ? '' : `1:p${P}`; if (pos !== 1) return null; if (!resto) return `1:f${K}`;
    const [a, ...l] = resto.split('/'), fim = l.length ? '/' + l.join('/') : ''; if (a[0] === 'e') return `1:e${1000 + +a.slice(1)}${fim}`;
    return /^\d/.test(a) ? filho.has(+a) ? `1:f${filho.get(+a)}${fim}` : outros.has(+a) ? `1:f${K}/i${outros.get(+a)}${fim}` : '' : `1:f${K}/${a.replace(/^f/, '')}${fim}`;
  });
  const { pes, resto } = monta2(d, novo, R, { eu: 'p1', par: `1:p${P}` }), raiz = pes.find(p => p.pos === 1);
  if (raiz && um) {
    const so = x => { const y = parente(x, R); delete y.lado; if (!x.lado && par) Object.assign(y, { par: par.nome, par_id: `1:p${P}` }); return y; }, eu = so(um); if (outros.size) eu.irmaos = [...outros.keys()].map(i => semLado(parente(irmaos[i], R)));
    raiz.filhos = [...(raiz.filhos || []), eu, ...irmaos.filter((x, i) => fica[i]).map(so)]; delete raiz.passo;
    if (par) { raiz.pares = [...(raiz.pares || [])]; raiz.pares[P] = { ...resumo(par), ...raiz.pares[P], ...((raiz.casamento || par.casamento) && { casamento: raiz.casamento || par.casamento }) }; } delete raiz.casamento;
  }
  // o nome de cada ramo: o sobrenome do avô ou da avó; na avó, o do pai dela, se já se sabe quem é
  const ramos = {}; for (const q of [4, 5, 6, 7]) { const a = pes.find(p => p.pos === q), pai = pes.find(p => p.pos === 2 * q), n = sobrenome((a && (a.sexo ? a.sexo === 'F' : q % 2) && pai || a)?.nome); if (n) ramos[q] = { nome: n }; }
  return { ...d, ...resto, familia: { ...d.familia, ...resto.familia, ramos, titulo: d.familia?.lados?.[r === 2 ? 'pai' : 'mae'] || `${d.familia?.titulo || 'Nossa família'}: lado ${r === 2 ? 'do pai' : 'da mãe'}` } };
}
/* i: o número do meio-irmão na lista da posição 1 */
function doIrmao(d, i) {
  const g = q => 32 - Math.clz32(q), acha = q => d.pessoas.find(p => p.pos === q), um = acha(1), x = um.irmaos[i], s = x.lado === 'mae' ? 3 : 2, o = s ^ 1, lado = q => q >>> (g(q) - 2), novo = lugares(d, q => q > 1 && lado(q) === s ? q : 0);
  const comum = acha(s), outro = acha(o), pares = comum?.pares || [], j = pares.findIndex(y => y.nome === x.par), P = j < 0 ? pares.length : j; // no pai ou na mãe em comum, os dois casamentos trocam de lugar
  const daqui = (y, k) => k !== i && (!y.lado || y.lado === x.lado), ficam = um.irmaos.map((y, k) => daqui(y, k) && !outroParente(y)), outros = numera(um.irmaos, (y, k) => daqui(y, k) && outroParente(y)), // o primo de quem era a posição 1 continua primo dela, e não do irmão
    irmao = ficam.reduce((m, sim, k) => sim ? m.set(k, m.size + 1) : m, new Map()), N = irmao.size + 1; // a posição 1 vira o primeiro irmão dele
  const R = endereco(novo, (pos, resto) => {
    if (pos === s && resto && j >= 0 && resto.split('/')[0] === 'p' + j) return resto.includes('/') ? '' : 'p' + o; if (pos === o) return resto ? '' : `${s}:p${P}`; if (pos !== 1) return null; if (!resto) return '1:0';
    const [a, ...l] = resto.split('/'), fim = l.length ? '/' + l.join('/') : ''; if (a[0] === 'e') return `1:e${1000 + +a.slice(1)}${fim}`; if (!/^\d/.test(a)) return `1:0/${a.replace(/^f/, '')}${fim}`;
    if (+a !== i) return irmao.has(+a) ? `1:${irmao.get(+a)}${fim}` : outros.has(+a) ? `1:0/i${outros.get(+a)}${fim}` : ''; if (!l.length) return 'p1'; // o que estava escrito dentro da ficha dele agora está na posição 1
    const [b, ...m] = l; return `1:${b[0] === 'i' ? N + +b.slice(1) : b[0] === 'p' ? b : 'f' + b}${m.length ? '/' + m.join('/') : ''}`;
  });
  const { pes, resto } = monta2(d, novo, R, { eu: 'p' + s, par: `${s}:p${P}` }, um);
  // quem vem pronto do monta.py tem a ficha inteira; quem vem de `outro_lado` só traz o nome, os anos e uma nota
  const ficha = (y, pos) => { const { par: _a, par_id: _b, lado: _c, outro_lado: _d, relacao: _e, rel: _f, casamento: _g, ...z } = y; return y.vivo && !d.familia?.com_vivos ? { ...z, pos, vivo: true, nivel: 'certo' }
    : { titulo: null, outros_nomes: [], id: null, nasc: null, morte: null, anos: null, fatos: [], irmaos: [], pares: [], irmaos_e_filhos: [], duvidas: [], alerta: null, ...z, pos, vivo: !!y.vivo, nivel: y.nivel || (y.vivo ? 'certo' : 'familia'), historia: y.nota ? [y.nota] : [], ...(pos > 1 ? { passo: { filho_pos: pos >>> 1, por_que: y.por_que || 'Está assim na memória da família.', contra: null, falta: 'Um papel que diga o parentesco.', docs: [] } } : {}) }; };
  const novos = x.outro_lado.filter(y => Number.isInteger(y.pos) && y.pos > 1 && lado(y.pos) === o && y.nome).map(y => ficha(y, y.pos)); if (j >= 0 && !novos.some(y => y.pos === o)) novos.push(ficha(pares[j], o));
  // os irmãos dele: quem era a posição 1 e os outros filhos do pai ou da mãe em comum. Com outro pai ou outra mãe, é meio-irmão
  const meio = (y, cheio) => { const { outro_lado: _, ...z } = parente(y, R); if (y !== um && y.lado && y.par === x.par) { delete z.lado; delete z.par; delete z.par_id; return z; } if (cheio) Object.assign(z, outro ? { par: outro.nome, par_id: `${s}:p${P}` } : {}); return { ...z, lado: x.lado }; };
  const eu = meio(um, true); if (outros.size) eu.irmaos = [...outros.keys()].map(k => semLado(parente(um.irmaos[k], R)));
  const dele = parente(x, R), raiz = { ...ficha(dele, 1), irmaos: [eu, ...um.irmaos.filter((y, k) => ficam[k]).map(y => meio(y, !y.lado)), ...(dele.irmaos || [])] };
  const c = pes.find(p => p.pos === s); if (c) { // o par dele vira o casal, e quem era o casal na família inteira vira par
    const antes = c.casamento || outro?.casamento, agora = pares[j]?.casamento; delete c.casamento; if (agora) c.casamento = agora;
    c.pares = [...(c.pares || [])]; if (outro) c.pares[P] = { ...resumo(outro), ...(antes && { casamento: antes }) }; else if (j >= 0) c.pares.splice(j, 1);
  }
  const ramos = {}; for (const q of [4, 5, 6, 7]) { const n = q >>> 1 === s ? d.familia?.ramos?.[q]?.nome : sobrenome((novos.find(y => y.pos === q) || novos.find(y => y.pos === o))?.nome); if (n) ramos[q] = { nome: n }; }
  return { ...d, ...resto, pessoas: [raiz, ...pes, ...novos].sort((a, b) => a.pos - b.pos), familia: { ...d.familia, ...resto.familia, ramos, titulo: tituloDoIrmao(x) } };
}
/* A palavra que diz que alguém escrito em `irmaos` não é irmão: "primo", "tia", "parente a confirmar". Vazia para quem é. Vale o primeiro parentesco escrito:
   "irmã, casou com o primo" é irmã, e "primo-irmão" é primo. "Caçula" e "mais velha" continuam irmãs. A mesma conta do monta.py */
function outroParente(x) {
  const t = String(x?.rel ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), m = /\b(?:irma(?:o|os|s)?|geme[oa]s?|prim[oa]s?|ti[oa]s?|sobrinh[oa]s?|(?:con)?cunhad[oa]s?|parentes?|a confirmar)\b/.exec(t)?.[0] || '';
  return /^(?:irma|geme)/.test(m) ? '' : /^parente|^a /.test(m) && /\ba confirmar\b/.test(t) ? 'parente a confirmar' : m;
}
const numera = (l, serve) => l.reduce((m, x, i) => serve(x, i) ? m.set(i, m.size) : m, new Map()), semLado = ({ lado: _a, par: _b, par_id: _c, ...y }) => y; // numera: índice velho -> índice novo de quem serve
const tituloDoIrmao = x => `Família de ${x.nome === 'Pessoa viva' ? 'uma pessoa viva' : x.nome}`;
const sobrenome = n => String(n || '').trim().split(/\s+/).pop();
const resumo = p => Object.fromEntries(['nome', 'sexo', 'vivo', 'sem_noticia', 'nivel', 'anos', 'nasc', 'morte'].filter(k => p[k] != null && (k !== 'nivel' || p.vivo || p.nivel)).map(k => [k, p[k]]));
/* Da posição na família inteira para a do recorte. base: a conta para quem é do lado escolhido; 0 é de fora.
   Quando a mesma pessoa está nos dois lados e a ficha principal ficou de fora, ela e quem está acima dela vêm para o lugar da que ficou. */
function lugares(d, base) {
  const g = q => 32 - Math.clz32(q), acima = (q, c) => { const n = g(q) - g(c); return n > 0 && q >>> n === c; }, m = new Map(d.pessoas.map(p => [p.pos, base(p.pos)]).filter(x => x[1])), tem = new Set(d.pessoas.map(p => p.pos));
  for (let volta = 0, p; volta < tem.size && (p = d.pessoas.find(p => m.has(p.pos) && p.mesmo_que && tem.has(p.mesmo_que) && !m.has(p.mesmo_que))); volta++) {
    const c = p.mesmo_que, v = m.get(p.pos); for (const q of tem) if (acima(q, p.pos)) m.delete(q);
    m.set(c, v); for (const q of tem) if (acima(q, c) && !m.has(q)) m.set(q, (v * 2 ** (g(q) - g(c))) + q - (c * 2 ** (g(q) - g(c))));
  }
  return q => { for (let a = q, k = 0; a > 1; a >>>= 1, k++) if (m.has(a)) return (m.get(a) * 2 ** k) + q - (a * 2 ** k); return base(q); }; // posição sem ninguém: conta a partir de quem está embaixo
}
/* Os endereços dos parentes de lado (ver js/1b-familia.js) mudam junto. sai(pos, resto) diz os casos que não seguem a posição; '' é de fora */
const endereco = (novo, sai) => id => {
  const cru = String(id), mais = cru.endsWith('+') ? '+' : '', m = /^(?:p?(\d+)|(\d+):(.+))$/.exec(mais ? cru.slice(0, -1) : cru); if (!m) return cru;
  const pos = +(m[1] || m[2]), q = novo(pos), v = sai(pos, m[3]) ?? (q ? m[3] ? `${q}:${m[3]}` : 'p' + q : ''); return v && v + mais;
};
function parente(x, R) { // a ficha de um parente de lado, com os endereços novos. O que é só de antepassado sai
  const { pos: _a, passo: _b, irmaos_e_filhos: _c, casamento, ...y } = x; if (casamento && !x.pos) y.casamento = casamento; if (x.pos) { delete y.irmaos; delete y.mesmo_que; delete y.id; }
  if (y.par_id && !(y.par_id = R(y.par_id))) { delete y.par_id; delete y.par; } if (y.mesmo_que != null && !(y.mesmo_que = R(y.mesmo_que))) delete y.mesmo_que;
  for (const k of ['irmaos', 'pares', 'filhos']) if (y[k]) y[k] = y[k].map(z => parente(z, R)); return y;
}
/* Pessoas, parentes, papéis e histórias que ficam. casal: { eu, par }, quem embaixo continua e com quem teve filhos; a família do par não vem. menos: ficha que muda de lugar */
function monta2(d, novo, R, casal, menos) {
  const lista = d.pessoas.filter(p => p !== menos && novo(p.pos)), pes = lista.filter(p => !(p.mesmo_que && novo(p.mesmo_que) === novo(p.pos))).map(p => {
    const ali = lista.find(q => q !== p && q.mesmo_que === p.pos && novo(q.pos) === novo(p.pos)), x = { ...p, ...(ali && { passo: ali.passo, nivel: ali.nivel }), pos: novo(p.pos) }; // o passo é o de quem estava neste lugar
    if (x.passo) x.passo = { ...x.passo, filho_pos: novo(x.passo.filho_pos) || 1 }; if (x.mesmo_que && !(x.mesmo_que = novo(x.mesmo_que))) delete x.mesmo_que;
    for (const k of ['irmaos', 'pares', 'filhos']) if (x[k]) x[k] = x[k].map(y => parente(y, R)); return x;
  });
  // parentes de fora das fichas: fica quem se liga a alguém que ficou, mesmo passando por outro parente
  const todos = (d.parentes || []).map(x => {
    const y = { ...parente(x, R), id: R(x.id) }, pais = (x.filho_de || []).map(R), dos = v => v && v !== casal.par; if (x.id.endsWith('+') && !y.mesmo_que) y.id = '';
    if (x.filho_de) y.filho_de = pais.filter(v => v && (dos(v) || pais.includes(casal.eu))); if (x.irmao_de && !dos(y.irmao_de = R(x.irmao_de))) delete y.irmao_de; if (x.casou_com) y.casou_com = x.casou_com.map(u => ({ ...u, com: R(u.com) })).filter(u => dos(u.com)); return y;
  }).filter(y => y.id), nomes = new Set(todos.map(y => y.id)), dono = v => { const s = String(v); return nomes.has(s) ? s : nomes.has(s.split('/')[0]) ? s.split('/')[0] : ''; };
  const ligas = y => [...(y.filho_de || []), y.irmao_de, ...(y.casou_com || []).map(u => u.com), y.mesmo_que].filter(Boolean), daqui = new Set(todos.filter(y => ligas(y).some(v => !dono(v))).map(y => y.id));
  for (let n = -1; n !== daqui.size;) { n = daqui.size; for (const y of todos) for (const v of ligas(y).map(dono).filter(Boolean)) if (daqui.has(y.id) || daqui.has(v)) { daqui.add(y.id); daqui.add(v); } }
  const parentes = todos.filter(y => daqui.has(y.id));
  // histórias: ficam as que falam de alguém deste lado. Os papéis citados nelas e nas fichas ficam também
  const historias = (d.historias || []).map(h => ({ ...h, liga: (h.liga || []).map(novo).filter(Boolean), quem: (h.quem || []).map(([q, t]) => [novo(q), t]).filter(x => x[0]) })).filter(h => h.liga.length || h.quem.length), texto = JSON.stringify(historias);
  const citados = new Set(), cita = x => { for (const k of [...(x.docs || []), ...(x.retrato?.docs || []), ...(x.passo?.docs || []), ...(x.fatos || []).flatMap(f => f.docs || [])]) citados.add(k); for (const k of ['irmaos', 'pares', 'filhos']) (x[k] || []).forEach(cita); }; pes.forEach(cita); parentes.forEach(cita);
  const vivos = new Set(d.pessoas.filter(p => p.vivo).map(p => p.pos)), documentos = (d.documentos || []).map(x => { // o papel de alguém vivo que saiu da lista continua contando, para a foto sumir com os vivos escondidos
    const l = x.papeis || [], y = { ...x, papeis: l.filter(z => !z.pos || novo(z.pos)).map(z => z.pos ? { ...z, pos: novo(z.pos) } : z) }; if (l.some(z => vivos.has(z.pos) && !novo(z.pos))) y.cita_vivo = true; return y;
  }).filter(x => x.papeis.some(z => z.pos) || citados.has(x.slug) || texto.includes(`[[${x.slug}|`) || texto.includes(`"${x.slug}"`));
  const tem = new Set(documentos.map(x => x.slug)), descartados = (d.descartados || []).filter(x => (x.docs || []).some(k => tem.has(k)));
  const nomes_curtos = {}; for (const [k, v] of Object.entries(d.familia?.nomes_curtos || {})) if (novo(+k)) nomes_curtos[novo(+k)] = v;
  return { pes, resto: { pessoas: pes, ...(d.parentes && { parentes }), documentos, historias, descartados, pesquisa: null, familia: { nomes_curtos, fora: (d.familia?.fora || []).map(novo).filter(Boolean) } } };
}
const D = RECORTE ? RECORTE[0] === 'i' ? doIrmao(INTEIRA, +RECORTE.slice(1)) : recorta(INTEIRA, +RECORTE) : INTEIRA;

const PES = new Map(D.pessoas.map(p => [p.pos, p]));
const DOCS = new Map(D.documentos.map(d => [d.slug, d]));
const LUG = new Map(D.lugares.map(l => [l.slug, l]));
const FAM = { titulo: 'Nossa família', ramos: {}, fora: [], nomes_curtos: {}, ...D.familia };
const VIVOS = new Set(D.pessoas.filter(p => p.vivo).map(p => p.pos));
/* De quem está vivo a página só mostra o nome e a família. Montada com --com-vivos, mostra tudo, até alguém tocar em "Esconder vivos". */
const omite = x => !!x?.vivo && !(FAM.com_vivos && !estado.esconder), oculto = pos => VIVOS.has(pos) && omite({ vivo: true });
const FORA = new Set(FAM.fora); // posições que a família escolheu não pesquisar: ficam em branco
const ESCONDIDO = 'Pessoa viva';
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const celular = () => innerWidth < 760;

const MODOS = ['familia', 'leque', 'arvore', 'datas', 'mapa'];
const lembra = (k, l, padrao) => l.includes(guarda.le(k)) ? guarda.le(k) : padrao;
const comecoEm = () => celular() ? 'familia' : 'leque'; // no celular a árvore inteira fica miúda: começa pela casa de uma pessoa
const estado = {
  aba: 'arvore',
  modo: lembra('modo', MODOS, comecoEm()),
  tema: lembra('tema', ['auto', 'claro', 'escuro'], 'auto'), origem: lembra('origem', ['bandeira', 'bolinha', 'nao'], 'bandeira'),
  pistas: true, esconder: !!FAM.sem_vivos || guarda.le('esconder') === 'sim', geracoes: 10, sel: null, fechados: new Set(),
  irmaos: guarda.le('irmaos') !== 'nao', juntar: guarda.le('juntar') ? guarda.le('juntar') === 'sim' : !!FAM.juntar_repetidos, irmX: new Set(), irm: null, gente: null, falta: 0 // irmX: os grupos que fogem da regra geral. gente: o parente de lado que está na ficha aberta. falta: a posição vazia, quando a ficha é a de uma pergunta
};

/* Claro, escuro ou igual ao aparelho. A escolha só troca a condição dos blocos "prefers-color-scheme:dark" da folha de estilo, de qualquer arquivo.
   Quem pinta em canvas escuta: document.addEventListener('tema', ...) e lê as cores de novo na hora.
   tema.emClaro(f) roda f com a página clara e volta, tudo na mesma tarefa: ninguém vê a troca. f não pode esperar nada. */
const tema = (() => {
  const RX = /\(prefers-color-scheme:\s*dark\)/, blocos = [], aparelho = matchMedia('(prefers-color-scheme: dark)'), metas = $$('meta[name=theme-color]');
  const cata = l => { for (const r of l) { if (r.media && RX.test(r.media.mediaText)) blocos.push([r.media, r.media.mediaText]); if (r.cssRules) cata(r.cssRules); } };
  for (const s of document.styleSheets) cata(s.cssRules);
  const escuro = () => estado.tema === 'auto' ? aparelho.matches : estado.tema === 'escuro';
  const aplica = e => { for (const [m, cru] of blocos) m.mediaText = e ? cru.replace(RX, '(min-width: 0px)') : 'not all'; metas.forEach(m => { m.content = e ? '#000000' : '#fbfbfd'; }); };
  const avisa = () => document.dispatchEvent(new Event('tema'));
  // a cor troca de uma vez: com a transição ligada, cada texto esperava o de fora acabar, e o último demorava quase um segundo para dar para ler
  const muda = () => { const r = document.documentElement; r.classList.add('sem-anda'); aplica(escuro()); avisa(); void r.offsetWidth; r.classList.remove('sem-anda'); };
  aparelho.addEventListener('change', muda);
  aplica(escuro());
  return {
    get escuro() { return escuro(); },
    poe(t) {
      estado.tema = t; guarda.poe('tema', t); if (document.startViewTransition && !calmo()) document.startViewTransition(muda); else muda();
    },
    emClaro(f) {
      if (!this.escuro) return f(); const r = document.documentElement;
      r.classList.add('sem-anda'); aplica(false); avisa(); try { return f(); } finally { aplica(true); avisa(); void r.offsetWidth; r.classList.remove('sem-anda'); }
    }
  };
})();
const icone = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`; // os desenhos estão no modelo.html

const maiuscula = s => s.charAt(0).toUpperCase() + s.slice(1);
const ger = pos => 32 - Math.clz32(pos);
const ePonteiro = pos => { const p = PES.get(pos); return !!(p && p.mesmo_que && PES.has(p.mesmo_que)); };
const acimaDePonteiro = pos => { for (let q = pos >>> 1; q >= 1; q >>>= 1) if (ePonteiro(q)) return true; return false; };
const MAXG = Math.max(1, ...[...PES.keys()].filter(q => !FORA.has(q) && !acimaDePonteiro(q)).map(ger));
const ramo = pos => ger(pos) < 3 ? 0 : pos >>> (ger(pos) - 3);
const eMulher = pos => { const p = PES.get(pos); return p && p.sexo ? p.sexo === 'F' : pos % 2 === 1; };
/* Um ramo por avô ou avó. O nome vem do familia.json ou dos sobrenomes. */
const RAMOS = Object.fromEntries([[4, 'avô, pai do pai'], [5, 'avó, mãe do pai'], [6, 'avô, pai da mãe'], [7, 'avó, mãe da mãe']].map(([r, de]) => [r, { nome: FAM.ramos[r]?.nome || maiuscula(de), de }]));
const RAMOS_SIM = [4, 5, 6, 7].filter(r => D.pessoas.some(p => !acimaDePonteiro(p.pos) && ramo(p.pos) === r)); // só os que têm gente
const NIVEIS = {
  provado: { rot: 'Provado', diz: 'Um registro de época, que nós lemos, diz o parentesco ou não deixa outra saída.' },
  certo: { rot: 'Certeza da família', diz: 'É pai, mãe ou avô de alguém vivo, ou está numa certidão de casa. A família conhece, mesmo sem a foto do papel aqui.' },
  provavel: { rot: 'Provável', diz: 'Encaixa e nada desmente, mas nenhum registro diz com todas as letras.' },
  familia: { rot: 'Memória da família', diz: 'A família conta ou já estava numa árvore, e ainda não achamos registro.' },
  pista: { rot: 'Possível, é pista', diz: 'Só uma possibilidade. Não conta como antepassado enquanto não houver prova.' },
  falta: { rot: 'Falta descobrir', diz: 'Ninguém sabe ainda.' }
};
const eNivel = k => Object.hasOwn(NIVEIS, k);
const FORCA = { provado: 4, certo: 4, provavel: 3, familia: 2, pista: 1 };
const nivel = pos => { const p = PES.get(pos); return p && eNivel(p.nivel) ? p.nivel : 'familia'; };
const firme = pos => FORCA[nivel(pos)] === 4;
const ePista = pos => !!PES.get(pos) && nivel(pos) === 'pista';

/* Texto */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const chato = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/* A palavra como se fala, só para comparar: Isolina e Izolina, Resende e Rezende, Manoel e Manuel. A mesma conta do monta.py */
const SONS = [[/ph/g, 'f'], [/th/g, 't'], [/ch(?=r)/g, 'c'], [/^h/, ''], [/y/g, 'i'], [/w/g, 'v'], [/k/g, 'c'], [/z/g, 's'], [/c(?=[ei])/g, 's'], [/g(?=[ei])/g, 'j'], [/(?<=[aeiou])[cp](?=t)/g, ''],
  [/(?<=[aeiou])[gm](?=n)/g, ''], [/(.)\1+/g, '$1'], [/m(?![aeiou])/g, 'n'], [/oe(?=l$)/, 'ue'], [/ae(?=s$)/, 'ai']];
const comoSoa = w => SONS.reduce((s, [r, por]) => s.replace(r, por), chato(String(w ?? '').toLowerCase().replace(/ç/g, 's')).replace(/[^a-z0-9]/g, ''));
const LIMITE = new Date().getFullYear() - 110; // quem nasceu até esse ano já morreu, e papel dessa época não cita gente viva
/* Esconder quem está vivo: troca o nome inteiro, e também o primeiro nome sozinho, quando nenhum falecido tem o mesmo.
   O nome de outra pessoa nunca é cortado no meio, e num papel de mais de 110 anos só sai o nome inteiro de quem a família disse que vive.
   Quem enche a lista é o js/1b-familia.js, que conhece todos os parentes: r é [o que trocar, sexo, é o nome inteiro, foi dito que vive],
   outro(texto, de, até) diz se ali o nome é de outra pessoa, e velhos() dá os textos de papel antigo em que há nome igual ao de um vivo. */
const TROCAS = { r: [], fixos: null, outro: () => false, velhos: () => [] };
const ARTIGO = { a: '', o: '', um: '', uma: '', da: 'de ', do: 'de ', na: 'em ', no: 'em ', pela: 'por ', pelo: 'por ', ao: 'a ', 'à': 'a ' };
const trocaVivos = (t, velho, antes = '') => TROCAS.r.reduce((a, [r, sexo, inteiro, dito]) => {
  if (velho && !dito) return a; let fixos = null;
  return a.replace(r, (tudo, art, nm, i) => {
    const de = i + tudo.length - nm.length, ate = i + tudo.length; fixos ||= TROCAS.fixos ? [...a.matchAll(TROCAS.fixos)].map(m => [m.index, m.index + m[0].length]) : [];
    if (fixos.some(([x, y]) => x <= de && y >= ate && y - x > ate - de) || !inteiro && TROCAS.outro(a, de, ate)) return tudo; // "Joaquim Jequitibá" é o avô falecido, e não o neto vivo que tem mais sobrenomes
    const comeco = !(antes + a.slice(0, i)).trim() || /[.!?:“]\s*$/.test(antes + a.slice(0, i)), g = art?.toLowerCase(), s = (!g ? '' : g === 'a' && sexo === 'M' ? 'a ' : ARTIGO[g]) + 'uma pessoa viva'; // "deu a Paulo" não é artigo
    return !comeco ? s : art ? maiuscula(s) : ESCONDIDO;
  });
}, t);
function escondeVivos(t, antes = '') {
  const novo = trocaVivos(t, false, antes); if (novo === t) return t;
  const l = t.toLowerCase(), v = TROCAS.velhos().find(q => q.length < 12 ? q === l : l.includes(q)); if (!v) return novo; // nome curto só vale se for o texto inteiro
  const i = l.indexOf(v), j = i + v.length, a = t.slice(0, i), b = t.slice(i, j); return escondeVivos(a, antes) + trocaVivos(b, true, antes + a) + escondeVivos(t.slice(j), antes + a + b);
}
const aspas = s => s.replace(/"([^"]*)"/g, '\u201c$1\u201d');
const troca = s => { const t = aspas(String(s ?? '')); return estado.esconder ? escondeVivos(t) : t; };
// o título pode ter o nome de quem está vivo: escondido, vira o título padrão
const tituloFam = () => estado.esconder && troca(FAM.titulo) !== aspas(FAM.titulo) ? 'Nossa família' : FAM.titulo;
const T = s => esc(troca(s));
const nomeCru = pos => { const p = PES.get(pos); return p ? [p.titulo, p.nome].filter(Boolean).join(' ') : ''; };
const nome = pos => estado.esconder && VIVOS.has(pos) ? ESCONDIDO : nomeCru(pos);
/* O primeiro nome, ou os dois primeiros quando o primeiro é comum demais */
const curto = nm => { const n = nm.split(' '); return /^(Maria|José|João|Anna|Ana|Antonio|Antônio|Antônia|Joanna|Manoel|Francisco)$/.test(n[0]) && n[1] && !/^d[aeo]s?$/.test(n[1]) ? n[0] + ' ' + n[1] : n[0]; };
const primeiro = pos => estado.esconder && VIVOS.has(pos) ? 'pessoa viva' : curto(PES.get(pos)?.nome || '');
const SEM_NOTICIA = 'sem notícia da morte'; // ninguém disse que vive. Fica protegido do mesmo jeito, mas a página não afirma
const anos = p => !p ? '' : VIVOS.has(p.pos) && (oculto(p.pos) || !p.anos) ? (p.sem_noticia ? SEM_NOTICIA : eMulher(p.pos) ? 'viva' : 'vivo') : (p.anos || '');
const semRaiz = () => estado.esconder && VIVOS.has(1); // o nome de quem está na posição 1 não pode aparecer
const daRaiz = () => semRaiz() ? '' : ' de ' + primeiro(1);
const ateRaiz = () => semRaiz() ? 'o começo da árvore' : primeiro(1);

const GRAU = [['', ''], ['pai', 'mãe'], ['avô', 'avó'], ['bisavô', 'bisavó'], ['trisavô', 'trisavó'], ['tataravô', 'tataravó'], ['pentavô', 'pentavó'], ['hexavô', 'hexavó'], ['heptavô', 'heptavó'], ['octavô', 'octavó'], ['nonavô', 'nonavó']];
const GRUPO = ['', 'pais', 'avós', 'bisavós', 'trisavós', 'tataravós', 'pentavós', 'hexavós', 'heptavós', 'octavós', 'nonavós'];
const grau = pos => pos === 1 ? '' : (GRAU[ger(pos) - 1] || ['antepassado', 'antepassada'])[eMulher(pos) ? 1 : 0];
const lado = pos => ger(pos) < 3 ? '' : (pos >>> (ger(pos) - 2)) === 2 ? 'pelo lado do pai' : 'pelo lado da mãe';
function parentesco(pos) {
  if (pos === 1) return 'É daqui que a árvore sobe';
  let s = maiuscula(grau(pos)) + daRaiz();
  if (lado(pos)) s += ', ' + lado(pos);
  const n = ger(pos) - 1;
  if (n > 4) s += `. São ${n} gerações acima`;
  return s;
}

/* O caminho até a pessoa 1 */
const caminho = pos => { const r = []; for (; pos > 1; pos >>>= 1) r.push(pos); return r; };
const passoDe = pos => { const p = PES.get(pos); return (p && p.passo) || {}; };
const pendurados = pos => new Set([...PES.keys()].filter(q => !ePista(q) && !acimaDePonteiro(q) && q > pos && (q >>> (ger(q) - ger(pos))) === pos).map(q => estado.juntar ? canonDe(q) : q)).size;

/* Documentos de uma pessoa: os que a citam e os que os fatos dela citam */
function docsDe(pos) {
  const p = PES.get(pos); if (!p || oculto(pos)) return [];
  const s = new Set(), eu = canonDe(pos), minhas = [pos, ...outrosLugares(pos)]; // quem está em dois lugares da árvore tem os papéis dos dois
  for (const d of DOCS.values()) if ((d.papeis || []).some(x => minhas.includes(x.pos) || x.pos === eu)) s.add(d.slug);
  for (const k of passoDe(pos).docs || []) if (DOCS.has(k)) s.add(k);
  for (const f of p.fatos || []) for (const k of f.docs || []) if (DOCS.has(k)) s.add(k);
  return [...s].map(k => DOCS.get(k)).sort((a, b) => (a.ano || 9999) - (b.ano || 9999));
}
const ramosDoDoc = d => [...new Set((d.papeis || []).map(x => ramo(x.pos)).filter(Boolean))];
/* Com os vivos escondidos, a foto do papel e o link do original mostrariam o nome que o texto tirou: os dois somem junto.
   É a mesma regra do --sem-vivos. O monta.py avisa em cita_vivo quando o papel de alguém vivo já saiu da lista ou quando ninguém leu o que está na foto. A conta fica guardada até a lista de nomes mudar. */
function citaVivo(d) {
  if (!d || !estado.esconder) return false; if (d.cita_vivo) return true; const memo = citaVivo.memo ||= new WeakMap(), m = memo.get(d); if (m?.r === TROCAS.r) return m.v;
  const papeis = d.papeis || [], v = papeis.some(x => VIVOS.has(x.pos)) || [d.titulo, d.transcricao, d.explicacao, d.data, ...papeis.flatMap(x => [x.nome, x.papel])].some(s => s && troca(s) !== aspas(String(s)));
  memo.set(d, { r: TROCAS.r, v }); return v;
}
const temFoto = d => !!D.fotos[d?.foto], foto = d => temFoto(d) && !citaVivo(d) ? D.fotos[d.foto] : null; // foto: a que pode aparecer agora
const lugarNome = s => LUG.has(s) ? LUG.get(s).nome : '';
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function dataBonita(s) {
  if (!s) return '';
  let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (m) return `${+m[1] === 1 ? '1º' : +m[1]} de ${MESES[m[2] - 1] || m[2]} de ${m[3]}`;
  m = /^(\d{1,2})\/(\d{4})$/.exec(s);
  if (m && MESES[m[1] - 1]) return `${MESES[m[1] - 1]} de ${m[2]}`;
  return s;
}
function diaMes(s) {
  const m = /^(\d{1,2})\/(\d{1,2})\/\d{4}$/.exec(s || '');
  if (m) return `${+m[1] === 1 ? '1º' : +m[1]} de ${MESES[m[2] - 1] || m[2]}`;
  const n = /^(\d{1,2})\/\d{4}$/.exec(s || '');
  if (n && MESES[n[1] - 1]) return MESES[n[1] - 1];
  return '';
}

/* Implexo: outras posições da árvore que são a mesma pessoa */
const canonDe = pos => { const p = PES.get(pos); return p && p.mesmo_que && PES.has(p.mesmo_que) ? p.mesmo_que : pos; };
function outrosLugares(pos) {
  const c = canonDe(pos);
  return [...PES.keys()].filter(q => q !== pos && !FORA.has(q) && !acimaDePonteiro(q) && canonDe(q) === c).sort((a, b) => a - b);
}

/* Quem aparece: pessoa, pista, casa vazia ou "?" */
function casas(maxG, pistas) {
  const m = new Map();
  const anda = pos => {
    const g = ger(pos);
    if (g > maxG) return;
    if (FORA.has(pos)) { m.set(pos, { pos, tipo: 'vazia' }); return; }
    const p = PES.get(pos), ok = p && (pistas || !ePista(pos));
    if (!ok) { m.set(pos, { pos, tipo: 'falta', nivel: 'falta' }); return; }
    m.set(pos, { pos, tipo: 'pessoa', nivel: pos === 1 ? 'raiz' : nivel(pos) });
    if (p.mesmo_que && PES.has(p.mesmo_que)) return; // a ascendência já está na posição canônica
    if (nivel(pos) === 'pista' && !PES.has(2 * pos) && !PES.has(2 * pos + 1)) return; // não se procura além de uma pista
    anda(2 * pos); anda(2 * pos + 1);
  };
  anda(1);
  return m;
}

/* SVG */
const NS = 'http://www.w3.org/2000/svg';
function S(tag, at = {}, ...f) {
  const e = document.createElementNS(NS, tag);
  for (const k in at) if (at[k] != null) e.setAttribute(k, at[k]);
  for (const x of f) if (x != null) e.append(x);
  return e;
}
const n1 = x => Math.round(x * 10) / 10, n2 = x => Math.round(x * 100) / 100;

/* Medir e quebrar nomes */
const medidor = document.createElement('canvas').getContext('2d');
const memo = new Map(), LETRA = Object.fromEntries(['nome', 'ui'].map(k => [k, getComputedStyle(document.documentElement).getPropertyValue('--' + k).trim()]));
/* Mede em 14 pontos, perto do tamanho em que o nome aparece: a letra do aparelho é mais larga quando é pequena.
   Negrito é nome de gente. Sem negrito pode ser nome leve ou data: sem dizer a letra ('nome' ou 'ui'), vale a mais larga. */
function largura(s, negrito, letra) {
  const k = (negrito ? 'b' : letra || 'n') + s;
  if (!memo.has(k)) {
    const mede = l => { medidor.font = `${negrito ? 600 : 400} 14px ${LETRA[l]}`; return medidor.measureText(s).width / 14; };
    memo.set(k, negrito ? mede('nome') : letra ? mede(letra) : Math.max(mede('nome'), mede('ui')));
  }
  return memo.get(k);
}
function pedacos(s) {
  const r = [];
  for (const w of s.split(/\s+/)) {
    if (r.length && /^(d[aeo]s?|de|e)$/i.test(r[r.length - 1].split(' ').pop())) r[r.length - 1] += ' ' + w; else r.push(w);
  }
  return r;
}
const memoQ = new Map();
/* Melhor jeito de partir o nome em n linhas (a linha mais larga fica a menor possível) */
function quebra(s, n) {
  const k = n + '|' + s; if (memoQ.has(k)) return memoQ.get(k);
  const p = pedacos(s); let melhor = null;
  if (p.length >= n) {
    const tenta = (i, falta, linhas) => {
      if (falta === 1) {
        const l = [...linhas, p.slice(i).join(' ')], w = Math.max(...l.map(x => largura(x, true)));
        if (!melhor || w < melhor.w - 1e-6) melhor = { l, w };
        return;
      }
      for (let j = i + 1; j <= p.length - falta + 1; j++) tenta(j, falta - 1, [...linhas, p.slice(i, j).join(' ')]);
    };
    tenta(0, n, []);
  }
  memoQ.set(k, melhor); return melhor;
}

/* Selo da firmeza. A forma diz o nível, mesmo sem cor: ponto cheio, ponto com anel, meio ponto, anel vazio, anel tracejado e "?".
   seloSVG devolve um <g> com centro em cx, cy e raio r. A cor é a do ramo (.t4 a .t7) em volta dele. */
function seloSVG(n, cx, cy, r) {
  const g = S('g', { class: 'sf sf-' + n }), a = .8 * r, anel = at => S('circle', { class: 'an', cx: n2(cx), cy: n2(cy), r: n2(a), 'stroke-width': n2(.23 * r), ...at }), ponto = q => S('circle', { class: 'ch', cx: n2(cx), cy: n2(cy), r: n2(q * r) });
  if (n === 'certo') g.append(anel(), ponto(.42));
  else if (n === 'provavel') g.append(anel(), S('path', { class: 'ch', d: `M${n2(cx)} ${n2(cy - a)}A${n2(a)} ${n2(a)} 0 0 0 ${n2(cx)} ${n2(cy + a)}z` }));
  else if (n === 'familia') g.append(anel());
  else if (n === 'pista') { const p = 2 * Math.PI * a / 8; g.append(anel({ 'stroke-dasharray': `${n2(p * .56)} ${n2(p * .44)}` })); }
  else if (n === 'falta') g.append(S('path', { class: 'in', 'stroke-width': 1.7, transform: `translate(${n2(cx)} ${n2(cy)}) scale(${n2(r / 6.4)})`, d: 'M-2.4-2.4A2.45 2.45 0 1 1 1.250-.25C.4.25 0 .75 0 1.600M0 4.350h.01' }));
  else g.append(ponto(.78));
  return g;
}
const seloHTML = (n, r, classe, L) => `<svg class="${classe} t${r}" viewBox="0 0 ${L} ${L}" aria-hidden="true">${seloSVG(n, L / 2, L / 2, L * .46).outerHTML}</svg>`;
const selo = (n, r = 0) => seloHTML(n, r, 'selo-f', 16);
const amostra = (n, r = 0) => seloHTML(n, r, 'amostra', 18);
/* A casa em miniatura, com o selo, como na árvore: para a legenda */
const casaPequena = (n, r = 0) => { const s = S('svg', { class: 'casaL t' + r, viewBox: '0 0 30 20', 'aria-hidden': 'true' }); if (n !== 'falta') s.append(S('rect', { x: .8, y: .8, width: 28.4, height: 18.4, rx: 5, class: 'casa n-' + n })); s.append(seloSVG(n, 15, 10, 5.6)); return s.outerHTML; };
/* Pedido já feito e ainda sem resposta: a casa ganha um tracejado laranja. `id`: a posição do antepassado, ou o endereço de quem está de lado */
const esperaDe = id => fichaDe(typeof id === 'number' ? 'p' + id : id).espera || [];
const legendaEspera = () => [...PES.keys()].some(q => esperaDe(q).length) ? '<li><svg class="casaL t4" viewBox="0 0 30 20" aria-hidden="true"><rect x="1.2" y="1.2" width="27.6" height="17.6" rx="5" class="casa esp"/></svg>À espera de resposta</li>' : '';
