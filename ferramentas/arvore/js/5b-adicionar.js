/* Pôr um parente pela própria página: filho, irmão, par, pai ou mãe de qualquer pessoa da árvore.
   adicionar.abre({ de, como }, botao): de é o id da pessoa; como é 'filho', 'irmao', 'par', 'pai' ou 'mae'. Os dois podem faltar: aí a janela pergunta.
     Também aceita só o id, `relacao` no lugar de `como`, `outro` (o outro pai ou a outra mãe; null é "não se sabe") e `filhos` (de quem o par novo também é pai ou mãe).
   adicionar.lista(botao) abre "Anotados aqui". adicionar.meu(id) diz se a pessoa foi anotada neste aparelho. adicionar.dados() devolve o que vai para o arquivo:
     quem está guardado aqui e quem já veio do anotados.json, porque o arquivo baixado fica no lugar do velho.
   Na versão sem os vivos, ou com um lado só à mostra, ou dentro do site (lá quem cadastra é o site), adicionar é null e o botão some: os endereços que vão para o arquivo são os da família inteira.

   O que se guarda é o próprio dados/anotados.json: { "parentes": [...] }, no formato do parentes.json. Um pai ou uma mãe para quem já está na árvore
   vai em duas fichas: a da pessoa nova e outra, com "mesmo_que", que diz de quem ela é mãe ou pai.
   Quem corrige alguém que já foi para o arquivo guarda a ficha inteira de novo, com "mudado": a hora da correção. Vale sempre a mais nova. */

/* O que veio de dados/anotados.json, do jeito que se escreve nele. Lido agora, antes de alguém mudar de lugar. sem_noticia é conta do monta.py, e não o que a família disse:
   não volta para o arquivo. Só de bisavô para trás vai como vivo, porque ali, sem a data que o protegia, passaria por falecido. */
const DO_ARQUIVO = (D.parentes || []).filter(x => /^n:[^/+]+$/.test(x.id)).map(({ id, novo, filho_de: pais, casou_com: casou, irmao_de: irmao, mesmo_que: mesmo, ...x }) => ({
  slug: id.slice(2), ...(x.sem_noticia ? { ...x, vivo: (gerDe(id) ?? 9) > 2 || undefined, sem_noticia: undefined } : x), ...(pais?.length ? { filho_de: [...pais.map(refDe), '?'].slice(0, 2) } : {}), ...(irmao ? { irmao_de: refDe(irmao) } : {}), ...(casou?.length ? { casou_com: casou.map(u => ({ ...u, com: refDe(u.com) })) } : {}), ...(mesmo ? { mesmo_que: refDe(mesmo) } : {})
}));

/* "ordem", em casou_com, diz qual foi aquele casamento na vida de quem tem mais de um: 1 é o primeiro. "?" é "não se sabe", e aí nenhum casamento dele leva número. */
function ordenaPares() {
  const ditas = new Map();
  for (const [id, x] of [...(D.parentes || []).map(x => [x.id, x]), ...ANOTADOS.map(x => ['n:' + x.slug, x])]) for (const u of x.casou_com || []) {
    const eu = u.ordem && noDe(id), n = eu && noDe(achaRef(u.com)); if (n && eu.unioes.filter(y => y.par).length < 2) ditas.set(n, [...(ditas.get(n) || []), [eu.id, u.ordem]]);
  }
  for (const [n, l] of ditas) {
    const todas = n.unioes.filter(u => u.par), certas = l.filter(x => x[1] !== '?').sort((a, b) => a[1] - b[1]), r = todas.filter(u => !certas.some(x => x[0] === u.par)), sem = l.some(x => x[1] === '?'); if (todas.length < 2) continue;
    for (const [id, i] of certas) { const u = todas.find(u => u.par === id); if (u) r.splice(i - 1, 0, u); }
    r.forEach((u, i) => { u.ordem = sem ? null : i + 1; u.outra = l.some(x => x[0] === u.par && x[1] === '?'); }); n.unioes.splice(0, n.unioes.length, ...r, ...n.unioes.filter(u => !u.par)); // na mesma lista: quem aparece em dois lugares da árvore usa a mesma
  }
}
document.addEventListener('gente', ordenaPares, true); ordenaPares(); // antes de as vistas se refazerem

/* Quem foi anotado como pai ou mãe de um antepassado ocupa a posição dele: assim aparece no leque e na árvore, no lugar do "?".
   Vale para o que veio de dados/anotados.json e para o que está guardado no aparelho. Devolve a posição, ou null se não há lugar vago. */
const poeNaPosicao = (() => {
  /* A regra do pareceVivo, de js/1b-familia.js e do monta.py: na falta de notícia da morte, protege. g: a geração, 0 para a pessoa 1. filho: o ano em que nasceu um filho dela */
  const viva = (x, g, filho) => {
    if (x.vivo) return true; const SEM = /não (?:se sabe|sabemos|há notícia)|sem notícia|se (?:já )?morreu|não (?:morreu|faleceu)/i, t = [x.anos, x.nota].filter(Boolean).join('; '), m = String(x.morte?.texto ?? (typeof x.morte === 'object' ? '' : x.morte ?? ''));
    if (x.morte?.ano || m && !SEM.test(m) || /\bmorr|\bfalec|óbito|enterrad|sepultad|†|\d{4}\s*(?:a|até|-)\s*\d{4}/i.test(t) && !SEM.test(t)) return false;
    const a = x.nasc?.ano || +(/\d{4}/.exec(`${x.nasc?.texto ?? x.nasc ?? ''}; ${t}`) || [])[0]; const LIM = new Date().getFullYear() - 110; return a ? a > LIM : g <= 2 && !(filho && filho - 12 <= LIM);
  };
  const vaga = (f, x) => { const q = 2 * f + (x.sexo === 'F' ? 1 : 0); return PES.has(f) && !PES.has(q) && !FORA.has(q) && !ePonteiro(f) ? q : null; };
  const poe = (f, x) => {
    const pos = vaga(f, x); if (!pos) return null;
    const c = PES.get(f), v = viva(x, ger(pos) - 1, c.nasc?.ano || +(/^(?:cerca de )?(\d{4})/.exec(c.anos || '') || [])[1]), p = { ...(v ? { nome: x.nome, sexo: x.sexo, nivel: x.nivel, vivo: true, sem_noticia: !x.vivo, ...(x.filhos ? { filhos: x.filhos } : {}) } : x), pos, id: null, titulo: null, outros_nomes: !v && x.outros_nomes || [], nivel: x.nivel || 'familia', passo: { filho_pos: f, por_que: !v && x.por_que || null, docs: [] }, historia: [], fatos: [], duvidas: [], alerta: null, mesmo_que: null };
    for (const k of ['slug', 'filho_de', 'irmao_de', 'casou_com']) delete p[k];
    PES.set(pos, p); D.pessoas.push(p); D.pessoas.sort((a, b) => a.pos - b.pos); if (p.vivo) VIVOS.add(pos); return pos;
  };
  const tira = pos => { PES.delete(pos); VIVOS.delete(pos); const i = D.pessoas.findIndex(p => p.pos === pos); if (i >= 0) D.pessoas.splice(i, 1); };
  let mudou = false, foi = true; const l = D.parentes || [], veio = new Map(); // veio: slug -> posição de quem já estava no arquivo
  while (foi) { // um avô novo pode ser pai de um pai novo: repete enquanto alguém subir
    foi = false;
    for (const x of l.filter(x => /^n:/.test(x.id) && !x.mesmo_que)) {
      const f = [...l.filter(y => y.mesmo_que && (y.filho_de || []).includes(x.id)), ...(x.filhos || [])].map(y => /^p(\d+)$/.exec(y.mesmo_que || '')).find(Boolean), pos = f && poe(+f[1], x); if (!pos) continue;
      const de = v => v === x.id ? 'p' + pos : v; l.splice(l.indexOf(x), 1); veio.set(x.id.slice(2), pos); foi = mudou = true;
      for (const y of l) { if (y.filho_de) y.filho_de = y.filho_de.map(de); if (y.irmao_de) y.irmao_de = de(y.irmao_de); if (y.mesmo_que) y.mesmo_que = de(y.mesmo_que); for (const u of y.casou_com || []) u.com = de(u.com); }
    }
  }
  if (mudou) religa();
  return { poe, tira, viva, veio };
})();

/* Copia um texto. onde: a janela aberta, porque fora dela nada pode ser selecionado */
async function copiaTexto(t, onde = document.body) {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* aberto do disco, alguns navegadores não deixam: vale o jeito antigo */ }
  const e = document.createElement('textarea'); e.value = t; e.style.cssText = 'position:fixed;opacity:0;font-size:16px'; onde.append(e); e.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* sem jeito */ } e.remove(); return ok;
}

/* ==================== Entender o que se escreve sobre uma data ====================
   entende("uns 1930 em Campinas") devolve { texto, ano, lugar, cerca, fala }: texto é como vai para o arquivo; fala é a frase que confirma na tela.
   morte: é data de morte. perto: o ano em que se espera, para "12/03/32" cair no século certo. nasc: o ano em que nasceu, para "aos 80 anos". */
const entendeData = (() => {
  const MES = Object.fromEntries(MESES.flatMap((m, i) => [[chato(m), i + 1], [chato(m).slice(0, 3), i + 1]])), M = '(janeiro|fevereiro|março|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)\\.?';
  const FIM = '(?![\\p{L}\\d])', A = `(\\d{4}|\\d{2})${FIM}`, rx = s => new RegExp(`(?<![\\p{L}\\d/])${s}`, 'iu'), dois = n => String(n).padStart(2, '0');
  const CERCA = /(?:^|[\s,(])(?:uns|umas|cerca de|por volta d[eo]s?|mais ou menos(?: em)?|l[áa] por|l[áa] pelos|aproximadamente|acho que(?: foi)?(?: em)?|talvez(?: em)?|perto de|coisa de|pelos idos de|(?:no |em |pelo )?(?:in[íi]cio|começo|fim|final|meados) de)\s*$/i, ANTES = /(?:^|[\s,])(?:um pouco )?antes de\s*$/i, DEPOIS = /(?:^|[\s,])(?:um pouco )?(?:depois de|ap[óo]s|a partir de)\s*$/i;
  return (cru, { morte = false, perto = null, nasc = null } = {}) => {
    let t = String(cru ?? '').replace(/\s+/g, ' ').replace(/[\u2013\u2014]/g, '-').trim().replace(/[\s.;,]+$/, '');
    if (!t || /^(?:[-?]+|n(?:ão|ao)? (?:sei|se sabe|sabemos|lembro|me lembro).*|ningu[ée]m sabe.*)$/i.test(t)) return null;
    t = t.replace(/^(?:el[ea] )?(?:nasceu|nascid[oa]|morreu|faleceu|falecid[oa])\s+/i, '');
    const hoje = new Date().getFullYear(), seculo = a => { if (a.length === 4) return +a; const l = [1700, 1800, 1900, 2000].map(s => s + +a).filter(x => x <= hoje); if (perto) return l.reduce((m, x) => Math.abs(x - perto) < Math.abs(m - perto) ? x : m); return morte ? l.at(-1) : 1900 + +a; };
    let m, d = null; const tenta = (s, f) => { if (d) return; m = rx(s).exec(t); if (!m) return; const r = f(m); if (r) d = { i: m.index, n: m[0].length, ...r }; };
    const cheia = (dia, mes, a) => { const ano = seculo(a); return +dia >= 1 && +dia <= 31 && +mes >= 1 && +mes <= 12 && { ano, data: `${dois(dia)}/${dois(mes)}/${ano}` }; };
    tenta(`(\\d{4})-(\\d{1,2})-(\\d{1,2})${FIM}`, m => cheia(m[3], m[2], m[1]));
    tenta(`(\\d{1,2})[ºo°]?\\s?[/.-]\\s?(\\d{1,2})\\s?[/.-]\\s?${A}`, m => cheia(m[1], m[2], m[3]));
    tenta(`(\\d{1,2})[ºo°]?\\s+(?:de\\s+)?${M}\\s+(?:de\\s+)?${A}`, m => cheia(m[1], MES[chato(m[2])], m[3]));
    tenta(`(\\d{1,2})/(\\d{4})${FIM}`, m => +m[1] >= 1 && +m[1] <= 12 && { ano: +m[2], data: `${dois(m[1])}/${m[2]}` });
    tenta(`${M}\\s+(?:de\\s+)?(\\d{4})${FIM}`, m => ({ ano: +m[2], data: `${dois(MES[chato(m[1])])}/${m[2]}` }));
    tenta(`entre\\s+(\\d{4})\\s+e\\s+(\\d{4})${FIM}`, m => ({ ano: +m[1], data: `entre ${m[1]} e ${m[2]}`, cerca: true, dita: true }));
    tenta(`(\\d{4})\\s+ou\\s+(\\d{4})${FIM}`, m => ({ ano: +m[1], data: `${m[1]} ou ${m[2]}`, cerca: true, dita: true }));
    tenta(`(?:n?os\\s+)?(?:anos|década de|decada de)\\s+${A}`, m => { const a = Math.floor(seculo(m[1]) / 10) * 10; return { ano: a, data: `década de ${a}`, cerca: true, dita: true }; });
    tenta(`(1[5-9]\\d\\d|20\\d\\d)${FIM}(\\s?\\(?\\?\\)?)?`, m => ({ ano: +m[1], data: m[1], cerca: !!m[2] }));
    tenta(`(?:aos|com|tinha)\\s+(?:(?:uns|quase|mais de)\\s+)?(\\d{1,3})\\s+anos(?:\\s+de\\s+idade)?`, m => { const a = nasc ? nasc + +m[1] : null; return morte && { ano: a, data: `aos ${m[1]} anos${a ? `, por volta de ${a}` : ''}`, cerca: true, dita: true }; });
    let antes = d ? t.slice(0, d.i) : t, resto = d ? t.slice(d.i + d.n) : ''; const limpa = s => s.replace(/^[\s,;.:()-]+|[\s,;:(-]+$/g, '').replace(/^e\s+/, '').trim();
    if (d) {
      const corta = r => { const x = r.exec(antes); if (x) antes = antes.slice(0, x.index); return !!x; };
      if (corta(CERCA)) d.cerca = true; else if (corta(ANTES)) d.q = 'antes de'; else if (corta(DEPOIS)) d.q = 'depois de';
      antes = antes.replace(/(?:^|[\s,])(?:em|no ano de|no dia|dia|de)\s*$/i, '');
      if (/^\s*(?:mais ou menos|por a[íi]|acho|talvez)\b/i.test(resto)) { d.cerca = true; resto = resto.replace(/^\s*(?:mais ou menos|por a[íi]|acho(?: eu)?|talvez)\b/i, ''); }
      d.escrita = d.q ? `${d.q} ${d.data}` : d.cerca && !d.dita ? `por volta de ${d.data}` : d.data;
    }
    let onde = [antes, resto].map(limpa).filter(Boolean).join(', '); const c = ` ${chato(onde).replace(/[^a-z0-9]+/g, ' ')} `, l = [...LUG.values()].filter(x => c.includes(` ${chato(x.nome).replace(/[^a-z0-9]+/g, ' ')} `)).sort((a, b) => b.nome.length - a.nome.length)[0];
    if (onde && !/^(?:em|n[oa]s?|de|d[oa]s?|perto|ao|à|aos?|com)\s/i.test(onde) && (l || /^\p{Lu}/u.test(onde))) onde = 'em ' + onde;
    const dita = d && d.escrita.replace(/\d{1,2}\/(?:\d{1,2}\/)?\d{4}/, dataBonita);
    return { texto: [d?.escrita, onde].filter(Boolean).join(', '), ano: d?.ano || null, lugar: l?.slug || null, cerca: !!(d?.cerca || d?.q), q: d?.q || null, mapa: l?.nome || null, fala: d || l ? [dita, onde].filter(Boolean).join(', ') : null };
  };
})();

const adicionar = FAM.sem_vivos || FAM.no_site || RECORTE ? null : (() => {
  const plu = (n, um, mais) => `${n} ${n === 1 ? um : mais}`;
  /* ==================== O que está guardado ==================== */
  const lisa = s => chato(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), CHAVE = `anotados:${lisa(FAM.titulo)}:${lisa((PES.get(1)?.nome || '').split(' ')[0])}`; // o título e o primeiro nome de quem começa a árvore: duas famílias no mesmo aparelho não se misturam
  const guardaOk = () => { try { localStorage.setItem('nossa-familia:teste', '1'); localStorage.removeItem('nossa-familia:teste'); return true; } catch { return false; } }; // perguntado a cada vez: a memória do navegador também enche
  let lista = [], perdidos = new Set(), subiram = new Map(), salvo = true; // lista: as fichas do arquivo. subiram: slug -> posição
  const onde = new Map(); // o endereço escrito -> o id. Achado enquanto a árvore ainda não tem os anotados, que podem ter o mesmo nome
  const VIDA = ['anos', 'nasc', 'morte', 'contou', 'por_que', 'nota'], { viva, veio } = poeNaPosicao, agoraMesmo = () => new Date().toISOString().slice(0, 19);
  const doArq = new Map([...(D.parentes || []).filter(x => /^s:[^/+]+$/.test(x.id)).map(x => [x.id.slice(2), { ...x, slug: x.id.slice(2) }]), ...DO_ARQUIVO.map(x => [x.slug, x])]); // quem já está nos arquivos, do jeito que estava ao abrir a página
  const gente = () => lista.filter(x => !x.mesmo_que), fichaMinha = slug => gente().find(x => x.slug === slug), noArquivo = s => doArq.has(s);
  const slugDe = id => { const n = noDe(id); if (!n) return null; for (const [s, p] of [...subiram, ...veio]) if (n.id === 'p' + p) return fichaMinha(s) ? s : null; return /^[ns]:[^/]+$/.test(n.id) && fichaMinha(n.id.slice(2)) ? n.id.slice(2) : null; };
  const idMeu = slug => { const p = subiram.get(slug) || veio.get(slug); return p ? 'p' + p : (GENTE.has('s:' + slug) ? 's:' : 'n:') + slug; };
  const refDe2 = id => { const r = slugDe(id) || refDe(id); if (r && !slugDe(id)) onde.set(r, noDe(id).id); return r; };
  const idDe2 = ref => ref == null || ref === '?' ? null : fichaMinha(ref) ? idMeu(ref) : onde.get(ref) || (() => { const id = achaRef(ref); if (id) onde.set(ref, id); return id; })();

  /* Uma correção de quem já está no arquivo muda a ficha dele nesta página. O que ela dizia fica guardado, para poder voltar. */
  let emendas = [];
  function emenda() {
    const vivo = a => { if (a.pos) VIVOS[a.vivo ? 'add' : 'delete'](a.pos); };
    for (const [a, era] of emendas) { for (const k in a) delete a[k]; vivo(Object.assign(a, era)); } emendas = [];
    for (const x of gente()) if (noArquivo(x.slug)) {
      const id = idMeu(x.slug), a = id[0] === 'p' ? PES.get(+id.slice(1)) : (D.parentes || []).find(y => y.id === id); if (!a) continue;
      emendas.push([a, { ...a }]); a.vivo = viva(x, gerDe(id) ?? 0); a.sem_noticia = a.vivo && !x.vivo; a.nome = x.nome; a.sexo = x.sexo; for (const k of VIDA) a[k] = !a.vivo && x[k] || null; if (a.passo) a.passo = { ...a.passo, por_que: a.por_que }; vivo(a);
    }
  }
  /* Quem viraria antepassado de si mesmo fica de fora, como no monta.py. As ligações entram uma a uma, na ordem da lista: sai a que fecha a volta. */
  function emVolta() {
    const fora = new Set(), postas = new Set(), no = r => !r || r === '?' ? null : fichaMinha(r) ? r : idDe2(r), ligas = lista.filter(x => x.mesmo_que);
    const pais = (k, vi = new Set()) => {
      if (vi.has(k)) return []; vi.add(k); const x = fichaMinha(k), l = x ? !postas.has(k) ? [] : [...(x.filho_de || []).map(no), ...(x.irmao_de ? pais(no(x.irmao_de), vi) : [])] : paisDe(k).filter(q => !slugDe(q));
      return [...l, ...ligas.filter(y => no(y.mesmo_que) === k).flatMap(y => (y.filho_de || []).filter(r => postas.has(r)))].filter(Boolean);
    };
    for (const { slug } of gente()) { postas.add(slug); const vi = new Set(), fila = [slug]; let volta = false; for (const k of fila) for (const q of pais(k)) { if (q === slug) volta = true; if (!vi.has(q)) { vi.add(q); fila.push(q); } } if (volta) { postas.delete(slug); fora.add(slug); } }
    return fora;
  }

  /* Do formato do arquivo para a página, e a página se refaz */
  function aplica(nova) {
    lista = nova; for (const p of subiram.values()) poeNaPosicao.tira(p); subiram = new Map(); emenda(); const tortos = emVolta();
    const ligas = lista.filter(x => x.mesmo_que);
    for (let foi = true; foi;) { foi = false; for (const l of ligas) { const f = /^p(\d+)$/.exec(idDe2(l.mesmo_que) || ''); if (f) for (const s of l.filho_de || []) { const x = fichaMinha(s); if (!x || subiram.has(s) || noArquivo(s) || tortos.has(s)) continue; const pos = poeNaPosicao.poe(+f[1], x); if (pos) { subiram.set(s, pos); foi = true; } } } }
    const cru = v => v === '?' ? v : idDe2(v) || v, filhosDele = s => ligas.filter(l => (l.filho_de || []).includes(s)).flatMap(l => { const id = idDe2(l.mesmo_que); return id ? [{ nome: l.nome, sexo: l.sexo, mesmo_que: id }, ...gente().filter(y => y.irmao_de && idDe2(y.irmao_de) === id).map(y => ({ nome: y.nome, sexo: y.sexo, mesmo_que: idMeu(y.slug) }))] : []; });
    for (const [s, p] of subiram) { const f = filhosDele(s).filter(y => y.mesmo_que !== 'p' + (p >> 1)); if (f.length) PES.get(p).filhos = f; }
    marca(); // antes de a página se refazer: o selo muda a altura do cartão
    const r = religa(gente().filter(x => !subiram.has(x.slug) && !noArquivo(x.slug) && !tortos.has(x.slug)).map(x => ({ ...x, ...(x.filho_de ? { filho_de: x.filho_de.map(cru) } : {}), ...(x.irmao_de ? { irmao_de: cru(x.irmao_de) } : {}), ...(x.casou_com ? { casou_com: x.casou_com.map(u => typeof u === 'object' ? { ...u, com: cru(u.com) } : { com: cru(u) }) } : {}), filhos: [...(x.filhos || []), ...filhosDele(x.slug)] })));
    perdidos = new Set([...r.perdidos.map(x => x.slug), ...tortos]); return r;
  }
  /* O que sai daqui, para a mensagem e para o arquivo. As ligações vão primeiro: quem é irmão de alguém herda os pais já postos. De quem pode estar vivo, só o nome, o sexo e a família. */
  const pareceViva = x => { const n = noDe(idMeu(x.slug)); return n ? n.vivo : viva(x, 0); };
  const limpa = x => x.mesmo_que || !pareceViva(x) ? x : { ...Object.fromEntries(Object.entries(x).filter(([k]) => !VIDA.includes(k))), ...(x.casou_com ? { casou_com: x.casou_com.map(({ com, ordem }) => ({ com, ...(ordem ? { ordem } : {}) })) } : {}) };
  const emFila = l => ({ parentes: [...l.filter(x => x.mesmo_que), ...l.filter(x => !x.mesmo_que)].map(limpa) }), daqui = () => emFila(lista), dados = () => emFila([...DO_ARQUIVO.filter(x => !lista.some(y => y.slug === x.slug)), ...lista]);
  const BASE = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].filter(q => PES.has(q)).map(q => ['p' + q, PES.get(q).nome])); // quem começa a árvore vai junto no aparelho: é como se reconhece a mesma família depois de mudar o título ou o nome da pessoa 1
  function salva() { try { if (lista.length) localStorage.setItem('nossa-familia:' + CHAVE, JSON.stringify({ parentes: lista, base: BASE })); else localStorage.removeItem('nossa-familia:' + CHAVE); salvo = true; } catch { salvo = false; } }
  const muda = nova => { aplica(nova); salva(); };

  /* Só entra o que se conhece, no tamanho certo. De quem está vivo, só o nome, o sexo e a família.
     Ficha escrita à mão, sem slug, ganha um: o nome e três letras tiradas do que ela diz. A mesma ficha ganha sempre o mesmo, e duas pessoas de mesmo nome não se confundem. */
  const anoBom = a => +a >= 1000 && +a <= new Date().getFullYear() ? Math.floor(+a) : null, tresLetras = (...v) => { let h = 7; for (const c of JSON.stringify(v)) h = (h * 31 + c.codePointAt(0)) % 46656; return h.toString(36).padStart(3, '0'); };
  function confere(j) {
    const t = (v, n = 300) => typeof v === 'string' || typeof v === 'number' ? String(v).replace(/\s+/g, ' ').trim().slice(0, n) || null : null, ref = v => t(v, 200), quando = v => { const o = v && typeof v === 'object' ? v : { texto: v }, x = t(o.texto ?? o.ano); return x ? { texto: x, ano: anoBom(o.ano) || anoBom((/(?<!\d)\d{4}(?!\d)/.exec(x) || [])[0]), lugar: LUG.has(o.lugar) ? o.lugar : null } : null; };
    const um = x => {
      if (!x || typeof x !== 'object' || !t(x.nome, 120)) return null; const vivo = x.vivo === true, r = { slug: lisa(t(x.slug, 120)), nome: t(x.nome, 120), sexo: x.sexo === 'F' || x.sexo === 'M' ? x.sexo : null }; if (vivo) r.vivo = true;
      if (!vivo) for (const [k, v] of Object.entries({ anos: t(x.anos, 80), nasc: quando(x.nasc), morte: quando(x.morte), por_que: t(x.por_que, 600), contou: t(x.contou, 600), nota: t(x.nota, 600) })) if (v) r[k] = v;
      if (!x.mesmo_que) r.nivel = typeof x.nivel === 'string' && Object.hasOwn(NIVEIS, x.nivel) && x.nivel !== 'falta' ? x.nivel : 'familia';
      const pais = [x.filho_de ?? []].flat().map(ref).filter(Boolean).slice(0, 2), casou = [x.casou_com ?? []].flat().map(u => typeof u === 'object' ? { com: ref(u?.com), ...(!vivo && anoBom(u?.ano) ? { ano: anoBom(u.ano) } : {}), ...(u?.ordem === '?' || u?.ordem > 0 && u.ordem < 30 ? { ordem: u.ordem === '?' ? '?' : Math.floor(u.ordem) } : {}) } : { com: ref(u) }).filter(u => u.com);
      if (pais.length) r.filho_de = pais; if (ref(x.irmao_de)) r.irmao_de = ref(x.irmao_de); if (casou.length) r.casou_com = casou; if (ref(x.mesmo_que)) r.mesmo_que = ref(x.mesmo_que); if (t(x.anotado, 10)) r.anotado = t(x.anotado, 10); if (t(x.mudado, 19)) r.mudado = t(x.mudado, 19);
      return r;
    };
    const cru = Array.isArray(j) ? j : j?.parentes; if (!Array.isArray(cru)) return null; const l = cru.map(um).filter(Boolean), pelo = new Map();
    for (const x of l) if (!x.slug) { const k = lisa(x.nome); x.slug = `${k || 'pessoa'}-${tresLetras(x)}`; if (!pelo.has(k)) pelo.set(k, x.slug); }
    return religaRefs(l, r => { const k = lisa(r); return l.some(x => x.slug === k) ? k : pelo.get(k); });
  }
  /* Troca os endereços que apontam para outra ficha da mesma lista. novo(r) devolve o endereço novo, ou nada */
  const religaRefs = (l, novo) => { const f = v => { if (!v || v === '?') return v; const [a, ...b] = v.split('>'), k = /^p?\s*\d+$/i.test(a) ? null : novo(a.trim()); return k ? [k, ...b].join('>') : v; }; return l.map(x => ({ ...x, ...(x.filho_de ? { filho_de: x.filho_de.map(f) } : {}), ...(x.irmao_de ? { irmao_de: f(x.irmao_de) } : {}), ...(x.mesmo_que ? { mesmo_que: f(x.mesmo_que) } : {}), ...(x.casou_com ? { casou_com: x.casou_com.map(u => ({ ...u, com: f(u.com) })) } : {}) })); };
  const refsDe = x => [...(x.filho_de || []), x.irmao_de, x.mesmo_que, ...(x.casou_com || []).map(u => u.com)].filter(r => r && r !== '?');
  /* A mesma ficha, escrita de outro jeito? */
  const diz3 = x => JSON.stringify([x.nome, x.sexo || '', ...(x.vivo ? [] : VIDA.map(k => x[k]?.texto || x[k] || '')).filter(Boolean), (x.casou_com || []).map(u => u.ordem || '').join('')]), difere = (a, b) => { const [x, y] = confere([a, b]); return diz3(x) !== diz3(y); };
  const maisNova = (a, b) => (a.mudado || '') > (b.mudado || '');

  const leChave = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }; // estragado: vale como vazio
  function leGuardado() {
    const cru = leChave('nossa-familia:' + CHAVE), l = confere(cru) || [], fica = l.filter(x => { const a = doArq.get(x.slug); return !a || !x.mesmo_que && maisNova(x, a) && difere(x, a); }); // o que já foi para o arquivo sai daqui, menos a correção que ele ainda não tem
    const outras = deOutraChave(fica); fica.push(...outras.sim);
    for (const x of fica) for (const r of refsDe(x)) if (!fica.some(y => y.slug === r)) { const id = achaRef(r); if (id) onde.set(r, id); }
    const vivas = fica.filter(x => !x.mesmo_que || (x.filho_de || []).some(s => fica.some(y => y.slug === s))); if (vivas.length || lista.length) aplica(vivas); if (vivas.length !== l.length || outras.sim.length || vivas.length && !cru.base) salva();
    if (salvo) for (const k of outras.velhas) try { localStorage.removeItem(k); } catch { /* fica para a próxima vez */ }
  }
  /* A chave leva o título e o nome da pessoa 1. Quando um deles muda, a lista ficou na chave velha: se quem começa a árvore é a mesma gente, ela vem sozinha. Se só parece, a página pergunta. */
  let achados = [];
  function deOutraChave(minhas) {
    const r = { sim: [], velhas: [] }, deixa = (guarda.le('deixa') || '').split('\n'); let ks = []; achados = []; try { ks = Object.keys(localStorage).filter(k => k.startsWith('nossa-familia:anotados:') && k !== 'nossa-familia:' + CHAVE); } catch { /* sem memória */ }
    for (const k of ks) {
      const j = leChave(k), l = confere(j); if (!l?.length || deixa.includes(k)) continue; const [tit, um] = k.split(':').slice(2), meu = CHAVE.split(':'), b = j.base && typeof j.base === 'object' ? j.base : {}, tem = Object.keys(BASE).filter(p => typeof b[p] === 'string'), iguais = tem.filter(p => parecidos(b[p], BASE[p])).length;
      const casa = tem.length > 1 ? iguais >= tem.length * .6 : (tit === meu[1] || um === meu[2]) && l.every(x => refsDe(x).every(q => l.some(y => y.slug === q) || achaRef(q))), certo = casa && iguais >= tem.length * .6 && !!b.p1 && !!BASE.p1 && parecidos(b.p1, BASE.p1); if (!casa) continue;
      const novas = l.filter(x => !noArquivo(x.slug) && ![...minhas, ...r.sim].some(y => y.slug === x.slug)); if (certo || !novas.length) { r.sim.push(...novas); r.velhas.push(k); } else achados.push({ k, l: novas, n: novas.filter(x => !x.mesmo_que).length });
    }
    return r;
  }
  const quantosAntes = () => achados.reduce((s, a) => s + a.n, 0);
  function trazAntigos() {
    const antes = lista, n = quantosAntes(), eram = achados.map(a => [a.k, localStorage.getItem(a.k)]); muda([...lista, ...achados.flatMap(a => a.l).filter((x, i, l) => l.findIndex(y => y.slug === x.slug) === i)]); if (salvo) eram.forEach(([k]) => localStorage.removeItem(k)); achados = []; if (dlg.open) tela('lista', 0);
    pede(`${plu(n, 'pessoa voltou', 'pessoas voltaram')} para a árvore`, '', [['Desfazer', () => { muda(antes); try { for (const [k, v] of eram) localStorage.setItem(k, v); } catch { /* sem lugar */ } leGuardado(); if (dlg.open) tela('lista', 0); }]]);
  }
  function oferece() { // só quando a página ficou em dúvida
    const n = quantosAntes(); if (!n || dlg.open || !avisoE.hidden) return;
    pede(`Achei ${plu(n, 'pessoa anotada', 'pessoas anotadas')} antes`, n > 1 ? 'São desta árvore?' : 'É desta árvore?', [['Trazer', trazAntigos], ['Não', () => { guarda.poe('deixa', [guarda.le('deixa'), ...achados.map(a => a.k)].filter(Boolean).join('\n')); achados = []; }]], 30000);
  }

  /* ==================== Conversa: de quem se fala ==================== */
  const F = x => x === 'F' || x?.sexo === 'F', pSexo = (s, m, f, n = `${m} ou ${f}`) => s === 'F' ? f : s === 'M' ? m : n;
  const curto = id => { const n = noDe(id); if (!n) return ''; if (n.vivo && estado.esconder) return 'pessoa viva'; if (n.pos) return primeiro(n.pos); return curtoN(n.nome); };
  const curtoN = nome => { const p = nome.split(' '); return /^(Maria|José|João|Anna|Ana|Ant[oôó]ni[oa]|Joanna|Manoel|Manuel|Francisc[oa])$/i.test(p[0]) && p[1] && !/^d[aeo]s?$/i.test(p[1]) ? p[0] + ' ' + p[1] : p[0]; };
  const e2 = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : l[0] || '', nasceuEm = id => { const n = noDe(id); return !n || n.vivo ? null : n.nasc?.ano || +(/^(?:cerca de |por volta de )?(\d{4})/i.exec(n.anos || '') || /(?:nasc\w+|batizad[oa])\D{0,24}(\d{4})/i.exec(n.anos || '') || [])[1] || null; };
  const RELS = { filho: ['Filho', 'Filha'], irmao: ['Irmão', 'Irmã'], par: ['Marido', 'Mulher'], pai: ['Pai', 'Pai'], mae: ['Mãe', 'Mãe'] }, rel = s => s.como ? pSexo(s.sexo, ...RELS[s.como], s.como === 'pai' ? 'Pai' : s.como === 'mae' ? 'Mãe' : RELS[s.como].join(' ou ').replace(/ ou (.)/, (t, c) => ' ou ' + c.toLowerCase())) : '';
  const outrosPares = s => pares(s.de).map(u => u.par).filter(q => !s.edita || q !== noDe(idMeu(s.edita))?.id); // com quem mais a pessoa casou, do primeiro ao último
  const pares = id => unioesDe(id).filter(u => u.par), semPar = id => unioesDe(id).filter(u => !u.par).flatMap(u => u.filhos);
  const paisDo = id => { const l = paisDe(id); return [l.find(q => noDe(q).sexo !== 'F') || null, l.find(q => noDe(q).sexo === 'F') || null]; };
  const podePai = (id, i) => { const n = noDe(id), p = paisDo(id); return !p[i] && n.pais.length < 2 && !(n.pos && FORA.has(2 * n.pos + i)); };

  /* A frase que diz a ligação: "Filha de Zulmira e Hélio" */
  function frase(s) {
    const de = curto(s.de); if (s.como === 'filho') return `${rel(s)} de ${de}${s.outro ? ' e ' + curto(s.outro) : ''}`;
    if (s.como === 'irmao') { const [p, m] = paisDo(s.de), so = s.lado && [p, m][s.lado === 'mae' ? 1 : 0]; return `${rel(s)} de ${de}${so ? `, só por parte de ${s.lado === 'mae' ? 'mãe' : 'pai'}` : ''}`; }
    if (s.como === 'par') return `${rel(s)} de ${de}${s.filhos?.length ? ` e ${pSexo(s.sexo, 'pai', 'mãe')} de ${s.filhos.length > 3 ? plu(s.filhos.length, 'filho', 'filhos') : e2(s.filhos.map(curto))}` : ''}${s.vez > 0 && outrosPares(s).length === 1 ? `, ${s.vez > 1 ? 'depois' : 'antes'} de ${curto(outrosPares(s)[0])}` : ''}`;
    const ir = irmaosDe2(s); return `${rel(s)} de ${de}${ir.length ? ` e ${ir.length > 2 ? 'dos ' + plu(ir.length, 'irmão', 'irmãos') : e2(ir.map(x => 'de ' + curto(x)))}` : ''}`;
  }
  const irmaosDe2 = s => s.como === 'pai' || s.como === 'mae' ? irmaosDo(s.de).filter(x => !x.meio).map(x => x.id).filter(q => podePai(q, s.como === 'mae' ? 1 : 0)) : []; // o pai de um é o pai dos irmãos inteiros

  /* Gente que com certeza não está viva: aí nem se pergunta */
  const geraDela = s => gerDe(s.de) + (s.como === 'pai' || s.como === 'mae' ? 1 : s.como === 'filho' ? -1 : 0);
  function deOutroTempo(s) {
    if (noDe(s.de).vivo) return false; const a = nasceuEm(s.de), h = new Date().getFullYear(), g = geraDela(s);
    return a ? a < h - { filho: 185, irmao: 150, par: 160, pai: 95, mae: 95 }[s.como] : g >= 5;
  }
  const esperado = s => { const a = nasceuEm(s.de); return a && a + { filho: 28, irmao: 0, par: 0, pai: -30, mae: -27 }[s.como]; };

  /* Pelo primeiro nome se adivinha se é filho ou filha. Os nomes da própria árvore ensinam. */
  const palpite = (() => {
    const M = /^(luca|josua|nilma?r|davi|luiz|luis|joaquim|miguel|rafael|gabriel|daniel|samuel|valter|walter|artur|arthur|jorge|andre|felipe|henrique|jose|felix|vicente|alexandre|cesar|edgar|oscar|omar|nelson|wilson|edson|milton|ailton|washington|ivan|juan|joel|israel|manoel|manuel|raul|saul|ariel|abel|moises|tomas|lucas|matias|elias|isaias|jonas|messias|jeremias|ananias|zacarias|jair|valdir|valdemar|agenor|heitor|igor|vitor|victor|dante|clemente|valente|benjamim|serafim|crispim|onofre|honore|alcides|aristides|euclides|hercules|ulisses|carlos|marcos|domingos|santos)$/, W = /^(carmen|carmem|raquel|rachel|isabel|izabel|mabel|ester|esther|miriam|ines|beatriz|lourdes|dolores|merces|conceicao|assuncao|encarnacao|consolacao|purificacao|alice|irene|ivone|marlene|elisabete|elizabete|elisabeth|elizabeth|ruth|rute|judith|judite|edith|edite|iris|doris|gladys|nair|guiomar|leonor|eleonor|pilar|dagmar|solange|matilde|clotilde|cleide|neide|zenaide|adelaide|denise|eunice|berenice|nice|clarisse|clarice|beatrice|rose|marie|salome|noeme|noemi|raimunde|socorro|rosario|amparo|perpetuo|carmo|sueli|suely|nely|nelly|marli|marly|darci|iracy|jaci|juraci)$/;
    let ano = null, m = null; return nome => {
      const w = chato(nome.trim().split(/\s+/)[0] || ''); if (w.length < 3) return null;
      if (ano !== GENTE.size) { ano = GENTE.size; m = new Map(); for (const n of GENTE.values()) if (n.sexo) { const k = chato(n.nome.split(' ')[0]), c = m.get(k) || [0, 0]; c[F(n) ? 1 : 0]++; m.set(k, c); } }
      const c = m.get(w); if (c && c[0] !== c[1]) return c[1] > c[0] ? 'F' : 'M'; return M.test(w) ? 'M' : W.test(w) ? 'F' : /a$/.test(w) ? 'F' : /(o|os|on|or|ir|im)$/.test(w) ? 'M' : null;
    };
  })();

  /* ---------- quem já está na árvore com nome parecido ---------- */
  const som = w => chato(w.replace(/ç/gi, 's')).replace(/[^a-z0-9]/g, '').replace(/ph/g, 'f').replace(/th/g, 't').replace(/ch(?=r)/g, 'c').replace(/^h/, '').replace(/y/g, 'i').replace(/w/g, 'v').replace(/k/g, 'c').replace(/z/g, 's').replace(/c(?=[ei])/g, 's').replace(/g(?=[ei])/g, 'j').replace(/(.)\1+/g, '$1').replace(/m$/, 'n');
  const partes = s => s.replace(/["“(].*?["”)]/g, ' ').split(/\s+/).filter(w => w && !/^(?:d[aeo]s?|e|dona|d\.|seu|sr\.?|sra\.?|dr\.?|dra\.?|tia|tio|v[óô])$/i.test(w)).map(som).filter(Boolean);
  function quase(a, b) { // uma letra a mais, a menos ou trocada, em nome comprido
    if (a === b) return true; if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (a[i] === b[i] && i < a.length) i++; let j = 0; while (a[a.length - 1 - j] === b[b.length - 1 - j] && j < Math.min(a.length, b.length) - i) j++; return Math.max(a.length, b.length) - i - j <= 1;
  }
  const parecidos = (a, b) => { const [x, y] = [partes(a), partes(b)].sort((p, q) => p.length - q.length); return !!x.length && quase(x[0], y[0]) && x.slice(1).every(w => y.slice(1).some(z => quase(w, z))); };
  function jaExiste(s, nome) { // { id, diz } ou null
    const p = partes(nome); if (!p.length || p[0].length < 3) return null; const de = s.de, eu = s.edita && idMeu(s.edita), l = [], poe = (ids, diz) => ids.forEach(id => { if (id && id !== eu && !l.some(x => x.id === id)) l.push({ id, diz: diz(noDe(id)) }); }), n = curto(de);
    const casais = id => pares(id).map(u => u.par), par = x => pSexo(x.sexo, 'marido', 'mulher', 'par'), ir = x => pSexo(x.sexo, 'irmão', 'irmã');
    if (s.como === 'filho') for (const q of [de, s.outro].filter(Boolean)) poe(filhosDe(q), x => `${pSexo(x.sexo, 'filho', 'filha')} de ${curto(q)}`);
    if (s.como === 'irmao') { poe([de], x => 'a própria pessoa de quem você está falando'); poe(irmaosDo(de).map(x => x.id), x => `${ir(x)} de ${n}`); }
    if (s.como === 'par') poe(casais(de), x => `${par(x)} de ${n}`);
    const perto = l.find(x => parecidos(noDe(x.id).nome, nome)); if (perto) return perto;
    if (p.length < 2) return null; const longe = [...GENTE.values()].find(x => !x.mesmo && x.id !== eu && x.id !== de && partes(x.nome).length > 1 && partes(x.nome).join() === p.join()); // o mesmo nome inteiro, em outro canto da árvore
    return longe ? { id: longe.id, diz: longe.pos === 1 ? 'que começa a árvore' : relacaoCom(longe.id) + daRaiz(), longe: true } : null;
  }

  /* ==================== A janela ==================== */
  const dlg = document.createElement('dialog'); dlg.id = 'anota'; dlg.setAttribute('aria-labelledby', 'anotaT');
  dlg.innerHTML = `<div class="veuA"></div><form class="fA" novalidate autocomplete="off"><header class="altoA"><button type="button" class="redA" data-faz="volta" aria-label="Voltar um passo" title="Voltar">${icone('volta')}</button><i class="alcaA" aria-hidden="true"></i><button type="button" class="redA" data-faz="fecha" aria-label="Fechar" title="Fechar">${icone('fecha')}</button></header>
    <div class="miolo"><div class="perg"></div><div class="ligA" aria-hidden="true"></div><div class="resp"></div></div><footer class="peA"></footer></form>`;
  document.body.append(dlg);
  const fA = $('.fA', dlg), miolo = $('.miolo', dlg), perg = $('.perg', dlg), ligA = $('.ligA', dlg), resp = $('.resp', dlg), peA = $('.peA', dlg), veu = $('.veuA', dlg);
  let s = null, trilha = [], agora = '', origem = null, rascunho = null, fechando = false;

  /* No celular a folha sobe de baixo e desce com o dedo, pelo alto. No computador nasce do botão. */
  const sobe = new Mola({ resposta: .4, aoMudar: y => { fA.style.transform = y ? `translateY(${n1(y)}px)` : ''; veu.style.opacity = Math.max(0, 1 - y / (fA.offsetHeight || 1)); }, aoParar: m => { if (m.alvo > 0) some(); } });
  const some = () => { fechando = false; if (dlg.open) dlg.close(); fA.style.transform = veu.style.opacity = ''; };
  function mostra(b) {
    origem = b?.getBoundingClientRect && b.offsetWidth ? b : null; if (dlg.open && !fechando) return; const vinha = fechando; fechando = false; dlg.classList.remove('saindo'); if (!dlg.open) dlg.showModal(); teclado();
    if (celular()) { if (!vinha) sobe.poe(fA.offsetHeight + 20); sobe.vai(0, { velocidade: 0, resposta: .42 }); } else { sobe.poe(0); veu.style.opacity = ''; abreDe(fA, origem); }
  }
  async function fecha(para = origem, v = 0) {
    if (!dlg.open || fechando) return; fechando = true; dlg.classList.add('saindo');
    if (celular()) { sobe.vai(fA.offsetHeight + 20, { velocidade: v, resposta: .34 }); return; }
    if (await fechaPara(fA, para) && fechando) some();
  }
  dlg.addEventListener('close', () => { if (dlg.open) return; dlg.classList.remove('saindo'); fechando = false; perg.replaceChildren(); resp.replaceChildren(); peA.replaceChildren(); ligA.replaceChildren(); agora = ''; });
  dlg.addEventListener('cancel', e => { e.preventDefault(); desiste(); });
  const pendente = () => s?.edita && ['nome', 'vida', 'datas', 'vez'].includes(agora) && s.nome.trim() && difere({ ...ficha(), ...(s.como === 'par' ? { casou_com: [{ com: 'x', ordem: s.vez }] } : {}) }, { ...fichaMinha(s.edita), ...(s.como === 'par' ? { casou_com: [{ com: 'x', ordem: s.era.vez }] } : {}) });
  const desiste = (v = 0) => { if (pendente()) { conclui(); return; } // uma correção não se perde: fechar guarda, e o aviso deixa desfazer
     rascunho = s && agora !== 'lista' && agora !== 'traz' && (s.nome || s.nasc || s.morte || s.contou) && !s.edita ? { ...s, agora, trilha: [...trilha] } : null; fecha(origem, v); };
  dlg.addEventListener('keydown', e => { // as teclas daqui não mexem na árvore que está atrás
    e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); desiste(); return; }
    if (/^Arrow(Up|Down)$/.test(e.key) && e.target.closest('.op2')) { const l = $$('.op2', resp), i = l.indexOf(e.target.closest('.op2')); e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus(); }
  });
  for (const q of ['keyup', 'keypress']) dlg.addEventListener(q, e => e.stopPropagation());
  { // puxar pelo alto
    const alto = $('.altoA', dlg), rastro = new Rastro(); let d = null;
    alto.addEventListener('pointerdown', e => { if (!celular() || e.target.closest('button')) return; d = { id: e.pointerId, y: e.clientY - sobe.valor }; sobe.para(); rastro.limpa().poe(0, e.clientY, e.timeStamp); try { alto.setPointerCapture(e.pointerId); } catch { /* o dedo já saiu */ } });
    alto.addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; rastro.poe(0, e.clientY, e.timeStamp); const y = e.clientY - d.y; sobe.poe(y < 0 ? -elastico(-y, 400) : y); });
    const solta = e => { if (!d || e.pointerId !== d.id) return; d = null; const v = rastro.velocidade(e.timeStamp).y; if (e.type === 'pointerup' && sobe.valor + projeta(v, .99) > fA.offsetHeight * .4) desiste(v); else sobe.vai(0, { velocidade: v }); };
    alto.addEventListener('pointerup', solta); alto.addEventListener('pointercancel', solta);
  }
  /* O teclado do celular tampa o pé da página: a folha encolhe para o pedaço que sobra, e o campo em que se escreve continua inteiro à vista */
  const vv = window.visualViewport, teclado = () => {
    if (!vv || !dlg.open) return; const h = vv.height, era = dlg.className; dlg.style.setProperty('--vv', n1(h) + 'px'); dlg.style.setProperty('--vt', n1(vv.offsetTop) + 'px');
    dlg.classList.toggle('rasa', h < (vv.width < 560 ? 300 : 420)); dlg.classList.toggle('baixa', h < 600);
    if (era !== dlg.className && s && agora && !ligA.hidden && ligA.clientWidth) TELAS[agora]().cena?.(); // o desenho estava escondido, ou mudou de largura
    if (dlg.contains(document.activeElement) && document.activeElement.matches('input,textarea')) document.activeElement.scrollIntoView({ block: 'nearest' });
  };
  vv?.addEventListener('resize', teclado); vv?.addEventListener('scroll', teclado);

  /* ---------- o desenho da ligação ----------
     Os cartões têm lugar calculado e uma chave: de um passo para o outro, anda() leva cada um do lugar velho ao novo. */
  const no = (k, x, y, w, h, html, cl = '', tag = 'div', at = '') => ({ x, y, w, h, html: `<${tag} class="noA ${cl}" data-chave="${k}" ${at} style="left:${n1(x)}px;top:${n1(y)}px;width:${n1(w)}px;height:${n1(h)}px">${html}</${tag}>` });
  const pessoa = (id, k, x, y, w, h, sub = '') => { const n = noDe(id); return no(k, x, y, w, h, `<b>${T(nomeDe(id))}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`, `t${n.ramo} n-${n.pos === 1 ? 'raiz' : n.vivo ? 'provado' : n.nivel}`); };
  const cotovelo = (x0, y0, x1, y1, ym = (y0 + y1) / 2) => { const dx = x1 - x0; if (Math.abs(dx) < 1) return `M${n1(x0)} ${n1(y0)}V${n1(y1)}`; const z = Math.sign(dx), r = Math.min(10, Math.abs(dx) / 2, Math.abs(ym - y0), Math.abs(y1 - ym)); return `M${n1(x0)} ${n1(y0)}V${n1(ym - r)}Q${n1(x0)} ${n1(ym)} ${n1(x0 + z * r)} ${n1(ym)}H${n1(x1 - z * r)}Q${n1(x1)} ${n1(ym)} ${n1(x1)} ${n1(ym + r)}V${n1(y1)}`; };
  const meio = o => o.x + o.w / 2, pe = o => o.y + o.h, linha = (a, b) => `M${n1(a.x + a.w)} ${n1(a.y + a.h / 2)}H${n1(b.x)}`;
  function poeCena(nos, fios, h, novos = '') {
    const w = ligA.clientWidth, html = `<svg width="${w}" height="${h}" class="t${noDe(s.de).ramo}"><path d="${fios.join('')}"/><path class="nv" d="${novos}"/></svg>${nos.map(o => o.html).join('')}`;
    const troca = () => { ligA.style.height = h + 'px'; ligA.innerHTML = html; }; if (ligA.childElementCount && dlg.open && !fechando) anda(ligA, troca); else troca();
  }
  /* A família em volta, com os lugares vagos para tocar */
  function cenaLugares() {
    const w = ligA.clientWidth, id = s.de, fone = w < 420, vao = fone ? 14 : 24, cw = fone ? Math.min(136, w * .37) : 172, h = 70, ry = fone ? 56 : 54, lw = (w - cw - 2 * vao) / 2, cx = w / 2, [p, m] = paisDo(id), pw = Math.min(172, (w - 30) / 2), n = noDe(id);
    const vago = (como, x, y, lw2, t) => no('v-' + como, x, y, lw2, h, `${icone('mais')}<span>${t}</span>`, 'vagoA t' + n.ramo, 'button', `type="button" data-como="${como}"`);
    const cima = [0, 1].map(i => { const x = i ? cx + 15 : cx - 15 - pw, q = [p, m][i]; return q ? pessoa(q, i ? 'mae' : 'pai', x, 0, pw, h, i ? 'Mãe' : 'Pai') : podePai(id, i) ? vago(i ? 'mae' : 'pai', x, 0, pw, i ? 'Mãe' : 'Pai') : null; });
    const eu = pessoa(id, 'de', cx - cw / 2, h + ry, cw, h), ir = vago('irmao', 0, h + ry, lw, 'Irmão ou irmã'), par = vago('par', w - lw, h + ry, lw, 'Marido ou mulher'), fw = Math.max(cw, 150), fi = vago('filho', cx - fw / 2, 2 * (h + ry), fw, 'Filho ou filha');
    const [a, b] = cima, y0 = a && b ? h / 2 : h, x0 = a && b ? cx : a || b ? meio(a || b) : cx, ym = h + ry / 2;
    poeCena([a, b, eu, ir, par, fi].filter(Boolean), [a && b ? linha(a, b) : '', a || b ? cotovelo(x0, y0, cx, eu.y, ym) : '', a || b ? cotovelo(x0, y0, meio(ir), ir.y, ym) : `M${n1(ir.x + ir.w)} ${n1(ir.y + h / 2)}H${n1(eu.x)}`, linha(eu, par), cotovelo(cx, pe(eu), cx, fi.y)], 3 * h + 2 * ry);
  }
  /* Só quem importa para a ligação, com a pessoa nova no lugar dela */
  function cenaLigacao() {
    const w = ligA.clientWidth, id = s.de, h = 52, ry = 36, cw = Math.min(176, (w - 26) / 2), cx = w / 2, esq = cx - 13 - cw, dir = cx + 13, so = cx - cw / 2, nome = (s.nome || '').trim(), sel = selo('familia', noDe(id).ramo), ramoN = noDe(id).ramo;
    const novo = (x, y) => no('novo', x, y, cw, h, nome ? `${sel}<b>${esc(aspas(nome))}</b>` : `<i>?</i><span>${esc(rel(s))}</span>`, `novoA t${ramoN}${nome ? ' tem' : ''}`), dela = (x, y, sub) => pessoa(id, 'de', x, y, cw, h, sub);
    if (s.como === 'par') { const a = dela(esq, 0), b = novo(dir, 0); poeCena([a, b], [], h, linha(a, b)); return; }
    if (s.como === 'filho') {
      if (!s.outro) { const a = dela(so, 0), b = novo(so, h + ry); poeCena([a, b], [], 2 * h + ry, cotovelo(cx, h, cx, h + ry)); return; }
      const m = F(noDe(id)), a = m ? pessoa(s.outro, 'outro', esq, 0, cw, h) : dela(esq, 0), b = m ? dela(dir, 0) : pessoa(s.outro, 'outro', dir, 0, cw, h), c = novo(so, h + ry); poeCena([a, b, c], [linha(a, b)], 2 * h + ry, cotovelo(cx, h / 2, cx, h + ry, h + ry / 2)); return;
    }
    if (s.como === 'irmao') {
      const [p, m] = paisDo(id), l = [s.lado !== 'mae' && p, s.lado !== 'pai' && m].filter(Boolean), a = dela(esq, l.length ? h + ry : 22), b = novo(dir, l.length ? h + ry : 22), y = h + ry / 2;
      if (!l.length) { poeCena([a, b], [], h + 22, `M${n1(meio(a))} 22V14Q${n1(meio(a))} 4 ${n1(meio(a) + 10)} 4H${n1(meio(b) - 10)}Q${n1(meio(b))} 4 ${n1(meio(b))} 14V22`); return; }
      const c = l.length > 1 ? [pessoa(l[0], 'pai', esq, 0, cw, h), pessoa(l[1], 'mae', dir, 0, cw, h)] : [pessoa(l[0], l[0] === m ? 'mae' : 'pai', so, 0, cw, h)], y0 = l.length > 1 ? h / 2 : h; poeCena([...c, a, b], [l.length > 1 ? linha(...c) : '', cotovelo(cx, y0, meio(a), a.y, y)], 2 * h + ry, cotovelo(cx, y0, meio(b), b.y, y)); return;
    }
    const [p, m] = paisDo(id), mae = s.como === 'mae', o = mae ? p : m, a = dela(so, h + ry);
    if (!o) { const b = novo(so, 0); poeCena([b, a], [], 2 * h + ry, cotovelo(cx, h, cx, h + ry)); return; }
    const b = novo(mae ? dir : esq, 0), c = pessoa(o, mae ? 'pai' : 'mae', mae ? esq : dir, 0, cw, h); poeCena([b, c, a], [cotovelo(cx, h / 2, cx, h + ry, h + ry / 2)], 2 * h + ry, mae ? linha(c, b) : linha(b, c));
  }

  /* ---------- os passos ---------- */
  const opcao = (at, tit, sub = '', fig = '', cl = '') => `<button type="button" class="op2 ${cl}" ${at}>${fig}<span><b>${tit}</b>${sub ? `<small>${sub}</small>` : ''}</span>${icone('seta')}</button>`;
  const aviso = () => guardaOk() ? '' : `<p class="avisoA">${icone('duvidas')}<span>Este navegador não deixa guardar nada. Quem você anotar some quando a página fechar, a não ser que você baixe ou copie a lista antes.</span></p>`;
  const forte = t => `<button type="submit" class="bt forte">${t}</button>`;
  const TELAS = {
    quem: () => ({
      tit: 'É parente de quem?', resp: `<div class="buscaA">${icone('busca')}<input type="text" id="anotaQ" placeholder="Nome de alguém da árvore" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" role="combobox" aria-expanded="true" aria-controls="anotaL" aria-label="Nome de alguém da árvore"></div><div id="anotaL" role="listbox" aria-label="Pessoas"></div>`,
      pe: `<button type="button" class="pilhaA" data-faz="lista">${icone('lapis')}<span>Anotados aqui</span>${gente().length ? `<b>${gente().length}</b>` : ''}${icone('seta')}</button>`, foco: '#anotaQ', depois: achaQuem, vai: () => escolheQuem($(`#anotaL .op[aria-selected=true]`, dlg))
    }),
    como: () => ({ tit: `Quem falta na família de ${esc(curto(s.de))}?`, sub: 'Toque no lugar de quem você quer pôr.', cena: cenaLugares }),
    uniao: () => ({
      tit: `${rel(s)} de ${esc(curto(s.de))} com quem?`, resp: `<div class="ops">${pares(s.de).map(u => opcao(`data-outro="${esc(u.par)}"`, T(nomeDe(u.par)), T(maiuscula([u.casados ? u.ano ? `casaram em ${u.ano}` : 'casaram' : '', u.filhos.length ? plu(u.filhos.length, 'filho', 'filhos') : 'sem filhos na árvore'].filter(Boolean).join(', '))), `<i class="cor t${noDe(u.par).ramo}"></i>`)).join('')}${opcao('data-outro=""', 'Outra pessoa, ou não sei', 'Dá para dizer depois', '<i class="cor vazia"></i>')}</div>`
    }),
    vez: () => {
      const l = outrosPares(s).map(q => T(curto(q))), op = (v, t) => opcao(`data-vez="${v}"`, t, '', '', String(s.vez) === String(v) ? 'era' : ''), um = l.length === 1;
      return { tit: um ? `Foi antes ou depois de ${l[0]}?` : 'Em que ordem foi?', sub: `${esc(maiuscula(curto(s.de)))} já tem ${plu(l.length, 'casamento', 'casamentos')} na árvore.`, resp: `<div class="ops">${um ? op(1, 'Antes') + op(2, 'Depois') : op(1, `Antes de ${l[0]}`) + l.slice(1).map((q, i) => op(i + 2, `Entre ${l[i]} e ${q}`)).join('') + op(l.length + 1, `Depois de ${l.at(-1)}`)}${op('?', 'Não sei')}</div>` };
    },
    lado: () => { const [p, m] = paisDo(s.de); return { tit: 'Os pais são os mesmos?', cena: cenaLigacao, resp: `<div class="ops">${opcao('data-lado=""', 'Sim, os dois', `${T(nomeDe(p))} e ${T(nomeDe(m))}`)}${opcao('data-lado="pai"', 'Só o pai', T(nomeDe(p)))}${opcao('data-lado="mae"', 'Só a mãe', T(nomeDe(m)))}</div>` }; },
    prole: () => { const l = semPar(s.de), n = noDe(s.de); return { tit: `É também ${pSexo(n.sexo, 'a mãe', 'o pai', 'pai ou mãe')} ${l.length > 1 ? `dos filhos de ${esc(curto(s.de))}` : 'de ' + T(curto(l[0]))}?`, sub: `A árvore não diz com quem ${esc(curto(s.de))} teve ${T(e2(l.slice(0, 5).map(curto)))}${l.length > 5 ? ' e mais ' + (l.length - 5) : ''}.`, resp: `<div class="ops">${opcao('data-prole="1"', l.length > 1 ? `Sim, dos ${l.length}` : 'Sim')}${opcao('data-prole=""', 'Não, ou não sei')}</div>` }; },
    nome: () => ({
      tit: s.edita ? 'Como se chama?' : { pai: 'Como ele se chama?', mae: 'Como ela se chama?' }[s.como] || 'Como se chama?', sub: `<span class="fraseA">${T(frase(s))}</span>${troco()}`, cena: cenaLigacao,
      resp: `<label class="cpA"><span class="so-fala">Nome</span><input type="text" id="anotaN" class="nomeA" value="${esc(s.nome || '')}" placeholder="Nome, do jeito que você sabe" maxlength="120" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="next"></label>
        ${RELS[s.como][0] === RELS[s.como][1] ? '' : `<div class="seg" role="group" aria-label="${esc(RELS[s.como].join(' ou '))}">${['M', 'F'].map((x, i) => `<button type="button" data-sexo="${x}" aria-pressed="${s.sexo === x}">${RELS[s.como][i]}</button>`).join('')}</div>`}
        <div class="sobreA" role="group" aria-label="Completar com o sobrenome da família" hidden></div><div class="jaA" role="status" hidden></div>`,
      pe: forte(s.edita ? 'Guardar' : 'Continuar') + (s.edita ? `<button type="button" class="bt" data-faz="resto">Mudar datas e o resto</button>` : ''), foco: '#anotaN', depois: () => olhaNome(true), vai: () => vaiNome()
    }),
    vida: () => ({
      tit: `${esc(curtoN(s.nome))} ${s.sexo ? pSexo(s.sexo, 'está vivo', 'está viva') : 'ainda vive'}?`, sub: `<span class="fraseA">${T(frase(s))}</span>`, cena: cenaLigacao,
      resp: `<div class="ops">${opcao('data-vida="vivo"', 'Sim', 'Só o nome e o sexo, e acabou', '', s.vida === 'vivo' ? 'era' : '')}${opcao('data-vida="morto"', 'Não, já morreu', 'Se souber, conte quando e onde', '', s.vida === 'morto' ? 'era' : '')}${opcao('data-vida="talvez"', 'Não sei', 'Só o nome e o sexo, por cuidado', '', s.vida === 'talvez' ? 'era' : '')}</div>`
    }),
    datas: () => {
      const campo = (k, rot, ex, tecla) => `<div class="cpA"><label for="anota-${k}">${rot}</label><input type="text" id="anota-${k}" data-campo="${k}" value="${esc(s[k] || '')}" placeholder="${ex}" maxlength="200" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="${tecla}" aria-describedby="diz-${k}"><p class="dizA" id="diz-${k}" aria-live="polite"></p></div>`;
      return { tit: `O que se sabe da vida ${pSexo(s.sexo, 'dele', 'dela', 'de ' + esc(curtoN(s.nome)))}?`, sub: `Escreva do seu jeito. O que não souber, deixe em branco.${s.pulou ? ' <button type="button" class="lk" data-faz="vida">Ainda vive?</button>' : ''}`, resp: `${campo('nasc', 'Quando e onde nasceu', '12/03/1932 em Campinas', 'next')}${campo('morte', 'Quando e onde morreu', 'uns 1990, em Salvador', 'next')}
        <div class="cpA"><label for="anota-contou">Quem contou?</label><textarea id="anota-contou" data-campo="contou" rows="1" maxlength="600" placeholder="Tia Aurora, num almoço" autocapitalize="sentences" enterkeyhint="done">${esc(s.contou || '')}</textarea></div>`, pe: forte(s.edita ? 'Guardar' : 'Pôr na árvore'), foco: '#anota-nasc', depois: () => { entendi('nasc'); entendi('morte'); cresce($('#anota-contou')); }, vai: () => conclui() };
    },
    lista: telaLista, traz: telaTraz
  };
  /* A pergunta que só interessa a quem foge da regra fica num link, do lado da frase */
  const troco = () => {
    if (s.como === 'par') { const l = outrosPares(s); return l.length ? ` <button type="button" class="lk" data-faz="vez">${s.vez ? 'Trocar a ordem' : l.length > 1 ? 'Dizer em que ordem' : `Antes ou depois de ${T(curto(l[0]))}?`}</button>` : ''; } if (s.edita) return '';
    if (s.como === 'filho' && pares(s.de).length && !s.fixo) return ` <button type="button" class="lk" data-faz="uniao">${s.outro ? `Não é com ${pSexo(noDe(s.outro).sexo, 'ele', 'ela', 'essa pessoa')}?` : 'Dizer com quem'}</button>`; if (s.como === 'irmao' && paisDo(s.de).every(Boolean)) return ` <button type="button" class="lk" data-faz="lado">${s.lado ? 'Trocar' : 'Só por parte de um deles?'}</button>`; return '';
  };

  /* Põe um passo na tela. rumo: 1 para a frente, -1 para trás, 0 sem andar */
  function tela(qual, rumo = 1) {
    agora = qual; const t = TELAS[qual](); dlg.dataset.tela = qual; const voltar = trilha.length > 0; $('[data-faz=volta]', dlg).classList.toggle('sem', !voltar); $('[data-faz=volta]', dlg).disabled = !voltar;
    perg.innerHTML = `<h2 id="anotaT" tabindex="-1">${t.tit}</h2>${t.sub ? `<div class="subA">${t.sub}</div>` : ''}${voltar || qual === 'lista' ? '' : aviso()}`; resp.innerHTML = t.resp || ''; peA.innerHTML = t.pe || ''; peA.hidden = !t.pe; miolo.scrollTop = 0;
    ligA.hidden = !t.cena; if (t.cena) { ligA.toggleAttribute('aria-hidden', qual !== 'como'); if (qual !== 'como') ligA.setAttribute('aria-hidden', 'true'); t.cena(); } else ligA.replaceChildren();
    t.depois?.(); (t.foco && $(t.foco, dlg) || $('#anotaT', dlg)).focus({ preventScroll: true });
    if (rumo && dlg.open) for (const [e, i] of [[perg, 0], [resp, 1]]) e.animate(calmo() || dlg.classList.contains('rasa') ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${rumo * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: calmo() ? 160 : 300, delay: calmo() ? 0 : i * 40, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
  }
  const segue = qual => { trilha.push(agora); tela(qual); }, volta = () => { if (!trilha.length) return; const q = trilha.pop(); if (q === 'lista' && pendente()) conclui(true); else tela(q, -1); };
  fA.addEventListener('submit', e => { e.preventDefault(); if (!fechando) TELAS[agora]?.().vai?.(); });

  /* ---------- De quem? ---------- */
  function achaQuem() {
    const i = $('#anotaQ', dlg), L = $('#anotaL', dlg), q = chato(i.value.trim()), pal = q.split(/\s+/).filter(Boolean); fichario ||= fichas();
    const id = x => /data-pos="(\d+)"/.exec(x.at)?.[1] ? 'p' + /data-pos="(\d+)"/.exec(x.at)[1] : /data-gente="([^"]+)"/.exec(x.at)?.[1], todos = [...fichario[0][1], ...fichario[1][1]].filter(x => !(x.at.startsWith('data-pos') && ePonteiro(+/\d+/.exec(x.at)[0])));
    const linha = x => `<div role="option" class="op" data-id="${id(x)}"><span class="fig t${x.t}">${x.selo ? selo(x.selo, x.t) : `<i class="ponto t${x.t}"></i>`}</span><span><b class="nm-b">${realca(x.n, pal)}</b><small>${esc(maiuscula(x.s))}</small></span></div>`, grupo = (t, l) => l.length ? `<p class="gr" role="presentation">${t}</p>${l.map(linha).join('')}` : '';
    if (pal.length) { const cru = digitado(i), acha = conta => todos.map(x => [conta(x.chaves, cru), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]), r = acha((c, u) => nota(c, q, pal, u)); L.innerHTML = r.slice(0, 30).map(linha).join('') || grupo('Nomes parecidos', acha((c, u) => parecido(c, pal, u)).slice(0, 12)) || '<p class="vazio">Não achei ninguém. Tente uma palavra só: o primeiro nome, o sobrenome ou o parentesco.</p>'; }
    else { const a = s.aberta, um = todos.filter(x => id(x) === esc(a)), resto = todos.filter(x => id(x) !== esc(a)); L.innerHTML = grupo('Aberta agora', um) + grupo(um.length ? 'Ou outra pessoa' : 'Comece por alguém', resto.slice(0, 60)); }
    marcaQ(0); L.scrollTop = 0;
  }
  function marcaQ(i) { const l = $$('#anotaL .op', dlg); if (!l.length) return; i = (i + l.length) % l.length; l.forEach((o, j) => { o.id = 'aq' + j; o.setAttribute('aria-selected', i === j); }); if (i) l[i].scrollIntoView({ block: 'nearest' }); $('#anotaQ', dlg).setAttribute('aria-activedescendant', 'aq' + i); }
  function escolheQuem(o) { if (!o) return; const id = noDe(o.dataset.id)?.id; if (!id) return; if (s.de !== id) Object.assign(s, { de: id, como: null, outro: undefined, lado: null, filhos: null }); segue('como'); }

  /* ---------- Quem é ---------- */
  const depoisDaProle = () => outrosPares(s).length ? 'vez' : 'nome';
  function comecaComo(como, extra = {}) {
    if (s.como !== como) Object.assign(s, { sexo: como === 'pai' ? 'M' : como === 'mae' ? 'F' : s.dito ? s.sexo : null, outro: undefined, lado: null, filhos: null }); Object.assign(s, { como, fixo: 'outro' in extra }, extra);
    if (como === 'filho' && s.outro === undefined) { const l = pares(s.de); s.outro = l.length === 1 ? l[0].par : null; if (l.length > 1) return 'uniao'; }
    if (como === 'par') { s.vez = null; if (!s.dito) s.sexo = pSexo(noDe(s.de).sexo, 'F', 'M', null); return !s.filhos && semPar(s.de).length ? 'prole' : depoisDaProle(); }
    return 'nome';
  }

  /* ---------- Como se chama? ---------- */
  let espera = 0;
  function olhaNome(ja) {
    const i = $('#anotaN', dlg), nome = i.value.replace(/\s+/g, ' ').trimStart(), antes = !!(s.nome || '').trim(), mudou = s.nome !== nome; s.nome = nome;
    if (!s.dito && !['pai', 'mae', 'par'].includes(s.como)) { const x = palpite(nome); if (x !== s.sexo) { s.sexo = x; pintaSexo(); } }
    const c = $('.novoA', ligA), n = nome.trim(); if (c) { if (!!n !== antes) cenaLigacao(); else if (n) $('b', c).textContent = aspas(n); }
    const p = nome.trim().split(' ').filter(Boolean), sb = $('.sobreA', resp), l = p.length === 1 && p[0].length > 1 || (p.length === 2 && /^(Maria|José|João|Ana|Anna|Antônio|Antônia|Francisco|Francisca|Manoel)$/i.test(p[0])) ? sobrenomes(nome) : []; sb.hidden = !l.length; sb.innerHTML = l.map(x => `<button type="button" data-sobre="${esc(x)}">${esc(x)}</button>`).join('');
    clearTimeout(espera); if (mudou) s.outraPessoa = null; const e = jaExiste(s, nome); if (!e || ja) diz(e); else espera = setTimeout(() => diz(e), 380);
  }
  function pintaSexo() { $$('[data-sexo]', resp).forEach(b => b.setAttribute('aria-pressed', b.dataset.sexo === s.sexo)); const f = $('.fraseA', perg); if (f) f.textContent = troca(frase(s)); if (!(s.nome || '').trim()) { const r = $('.novoA span', ligA); if (r) r.textContent = rel(s); } }
  /* O sobrenome de quem já se sabe que é da família, a um toque */
  function sobrenomes(nome) {
    const de = noDe(s.de), l = s.como === 'filho' ? [s.de, s.outro] : s.como === 'irmao' ? [s.de, ...(s.lado ? [paisDo(s.de)[s.lado === 'mae' ? 1 : 0]] : paisDo(s.de))] : s.como === 'pai' || s.como === 'mae' ? [s.de] : [], tem = partes(nome), r = [];
    for (const id of l) { const n = id && noDe(id); if (!n || n.vivo && estado.esconder) continue; const p = n.nome.replace(/["“(].*?["”)]/g, ' ').replace(/,.*$/, '').split(/\s+/).filter(Boolean); while (p.length > 1 && /^(filho|filha|neto|neta|j[uú]nior|sobrinho)$/i.test(p.at(-1))) p.pop(); if (p.length < 2) continue; let x = p.at(-1); if (/^d[aeo]s?$/i.test(p.at(-2))) x = p.at(-2) + ' ' + x; if (!r.includes(x) && !tem.includes(som(p.at(-1)))) r.push(x); }
    return r.slice(0, 3);
  }
  function diz(e) {
    const j = $('.jaA', resp), b = $('.forte', peA); if (!j) return; const novo = e && e.id !== s.outraPessoa ? e : null, f = novo && F(noDe(novo.id)); s.ja = novo;
    j.hidden = !novo; j.innerHTML = novo ? `<p>Já existe <b>${T(nomeDe(novo.id))}</b>, ${T(novo.diz)}. É\u00a0${f ? 'ela' : 'ele'}?</p><button type="button" class="bt" data-faz="ela">É ${f ? 'ela' : 'ele'}</button>` : ''; if (b) b.textContent = novo ? 'É outra pessoa' : s.edita ? 'Guardar' : 'Continuar';
  }
  function vaiNome(resto) { // resto: na correção, segue para as datas em vez de guardar
    const i = $('#anotaN', dlg); s.nome = i.value.replace(/\s+/g, ' ').trim(); clearTimeout(espera);
    if (!s.nome) { i.focus(); i.setAttribute('aria-invalid', 'true'); i.placeholder = 'Escreva pelo menos o primeiro nome'; if (!calmo()) i.parentNode.animate([0, -6, 5, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 260, easing: 'ease-out' }); return; }
    const e = jaExiste(s, s.nome); if (e && e.id !== s.outraPessoa && s.ja?.id !== e.id) { diz(e); return; } if (e) s.outraPessoa = e.id; // o segundo toque responde "é outra pessoa"
    if (s.edita && !resto) { conclui(); return; }
    if (deOutroTempo(s)) { s.vida = 'morto'; s.pulou = true; segue('datas'); return; } s.pulou = false; segue('vida');
  }

  /* ---------- Datas ---------- */
  function lido(k) { const n = k === 'morte' ? entendeData(s.nasc, { perto: esperado(s) }) : null; return entendeData(s[k], k === 'morte' ? { morte: true, perto: n?.ano ? null : esperado(s) && Math.min(new Date().getFullYear(), esperado(s) + 60), nasc: n?.ano } : { perto: esperado(s) }); }
  function estranho(k, d) { // não proíbe nada: só pede para olhar de novo
    const h = new Date().getFullYear(), nasc = k === 'nasc' ? d : lido('nasc'); if (!d?.ano) return ''; if (d.ano > h) return `${d.ano} ainda não chegou. Confira o ano.`;
    if (k === 'morte') return nasc?.ano && d.ano < nasc.ano ? 'Assim teria morrido antes de nascer. Confira os anos.' : nasc?.ano && d.ano - nasc.ano > 112 ? `Assim teria vivido ${d.ano - nasc.ano} anos. Confira.` : '';
    const ps = s.como === 'filho' ? [s.de, s.outro] : s.como === 'irmao' ? paisDe(s.de) : [], cedo = ps.find(q => q && nasceuEm(q) && d.ano < nasceuEm(q) + 12); if (cedo) return `${curto(cedo)} nasceu em ${nasceuEm(cedo)}. Confira o ano.`;
    const a = nasceuEm(s.de); return (s.como === 'pai' || s.como === 'mae') && a && d.ano > a - 12 ? `${curto(s.de)} nasceu em ${a}. Confira o ano.` : '';
  }
  function entendi(k) {
    const p = $('#diz-' + k, dlg); if (!p) return; const d = lido(k), x = d && estranho(k, d); p.classList.toggle('olha', !!x);
    p.innerHTML = !d ? (s[k] || '').trim() ? 'Tudo bem, fica em branco.' : '' : x ? `${icone('duvidas')}${T(x)}` : d.fala ? `${icone(d.mapa ? 'lugar' : 'certo')}<span>${esc(maiuscula(d.fala))}</span>` : 'Fica escrito assim mesmo.';
  }
  const cresce = e => { e.style.height = 'auto'; e.style.height = Math.min(120, e.scrollHeight + 2) + 'px'; };

  /* ---------- Guardar ---------- */
  const novoSlug = nome => { let r; do r = `${lisa(nome) || 'pessoa'}-${Math.random().toString(36).slice(2, 5).padEnd(3, 'x')}`; while (GENTE.has('n:' + r) || GENTE.has('s:' + r)); return r; }; // três letras ao acaso: listas de dois parentes se juntam sem confundir ninguém
  const dia = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function anosDela(n, m, antiga) { // cabe embaixo do nome, e diz que a pessoa morreu quando a idade sozinha não diz
    const cerca = d => d.q ? `${d.q} ${d.ano}` : d.cerca ? `por volta de ${d.ano}` : `em ${d.ano}`, a = n?.ano && (n.q ? cerca(n) : n.cerca ? `cerca de ${n.ano}` : String(n.ano));
    if (a && m?.ano) return !m.cerca && !n.q ? `${a} a ${m.ano}` : `${n.q || n.cerca ? 'nasceu ' + cerca(n) : a}, morreu ${cerca(m)}`; if (a && n.ano < new Date().getFullYear() - 112) return n.cerca && !n.q ? a : `nasceu ${cerca(n)}`;
    return a ? `${n.q ? 'nasceu ' + a : a}, já morreu` : m?.ano ? `morreu ${cerca(m)}` : antiga ? null : 'já morreu';
  }
  function ficha() { // a pessoa que está na conversa, do jeito que vai para o arquivo. Na correção, o que ninguém mexeu fica como estava
    const velha = s.edita && fichaMinha(s.edita), x = { slug: s.edita || novoSlug(s.nome), nome: s.nome.replace(/\s+/g, ' ').trim(), sexo: s.sexo || null }, so = d => d && { texto: d.texto, ano: d.ano, lugar: d.lugar }, mesma = velha && ['vida', 'nasc', 'morte'].every(k => (s[k] || '') === (s.era[k] || ''));
    if (s.vida === 'vivo') x.vivo = true;
    else {
      const n = lido('nasc'), m = lido('morte'), c = (s.contou || '').replace(/\s+/g, ' ').trim(), an = mesma ? velha.anos : s.vida === 'morto' && anosDela(n, m, s.pulou && geraDela(s) >= 3); if (an) x.anos = an;
      if (mesma) { if (velha.nasc) x.nasc = velha.nasc; if (velha.morte) x.morte = velha.morte; } else if (s.vida === 'morto') { if (n) x.nasc = so(n); if (m) x.morte = so(m); }
      if (velha?.nota) x.nota = velha.nota; if (velha && c === (velha.contou || '')) { for (const k of ['contou', 'por_que']) if (velha[k]) x[k] = velha[k]; } else if (c && s.vida === 'morto') { x.contou = c; x.por_que = `Quem contou: ${/[.!?]$/.test(c) ? c : c + '.'}`; }
    }
    x.nivel = velha?.nivel || 'familia'; if (velha) for (const k of ['filho_de', 'irmao_de', 'casou_com', 'anotado', 'mudado']) if (velha[k]) x[k] = velha[k];
    return x;
  }
  /* A ordem é contada com todos os casamentos: quem já estava anotado aqui também ganha o número novo */
  function numera(l, x) {
    if (s.como !== 'par' || !s.vez) return l; const de = noDe(s.de).id, id = 'novo', seq = outrosPares(s); if (s.vez > 0) seq.splice(s.vez - 1, 0, id);
    return l.map(y => { if (!y.casou_com) return y; const eu = y.slug === x.slug, ordem = eu ? s.vez : seq.indexOf(noDe(idMeu(y.slug))?.id) + 1, u = y.casou_com.find(u => idDe2(u.com) === de && (eu || u.ordem > 0)); return !u || u.ordem === ordem || !ordem ? y : { ...y, casou_com: y.casou_com.map(v => v === u ? { ...v, ordem } : v), ...(eu ? {} : { mudado: agoraMesmo() }) }; });
  }
  function conclui(naLista) { // naLista: a correção veio de "Anotados aqui" e volta para lá
    const velha = s.edita && fichaMinha(s.edita), x = ficha(), nova = [];
    if (!velha) {
      const r = refDe2(s.de), liga = q => { const n = noDe(q), ps = n.pais.filter(y => y !== s.de); nova.push({ slug: 'liga-' + novoSlug(n.nome).slice(-3) + '-' + x.slug, nome: n.nome, sexo: n.sexo, mesmo_que: refDe2(q), filho_de: [x.slug, s.como === 'par' ? r : ps[0] ? refDe2(ps[0]) : '?'] }); };
      if (s.como === 'filho') x.filho_de = [r, s.outro ? refDe2(s.outro) : '?']; else if (s.como === 'par') x.casou_com = [{ com: r }];
      else if (s.como === 'irmao') { const [p, m] = paisDo(s.de), q = s.lado === 'pai' ? p : s.lado === 'mae' ? m : null; if (q) x.filho_de = [refDe2(q), '?']; else x.irmao_de = r; }
      if (s.como === 'pai' || s.como === 'mae') [s.de, ...irmaosDe2(s)].forEach(liga); if (s.como === 'par') (s.filhos || []).forEach(liga);
      x.anotado = dia();
    }
    const antes = lista, pedido = { de: s.de, como: s.como, ...(s.fixo || s.outro ? { outro: s.outro } : {}) }, edita = !!s.edita; rascunho = null; let depois = numera(velha ? lista.map(y => y.slug === x.slug ? x : y) : [...lista, ...nova, x], x);
    if (velha) { const y = depois.find(y => y.slug === x.slug); if (!difere(y, velha)) { s = null; if (naLista) tela('lista', -1); else fecha(origem); return; } depois = depois.map(z => z === y ? { ...y, mudado: agoraMesmo() } : z); }
    muda(depois); const id = noDe(idMeu(x.slug))?.id, casa = id && !naLista && mostraNaArvore(id, pedido.de), quem = id ? maiuscula(curto(id)) : 'A pessoa';
    if (naLista) tela('lista', -1); else fecha(casa || origem); pede(edita ? 'Corrigido' : `${quem} está na árvore`, !salvo ? 'Baixe a lista antes de fechar' : edita ? 'Mande a lista de novo, para a correção chegar' : 'Só neste aparelho', [['Desfazer', () => { if (dlg.open && !fechando) { muda(antes); tela('lista', 0); } else desfaz(antes, pedido.de); }], ...(edita || pedido.como === 'pai' || pedido.como === 'mae' ? [] : [['Pôr outro', b => abre(pedido.como === 'par' ? { de: pedido.de } : pedido, b)]])]);
  }
  function desfaz(antes, de) { fechaSeFor(antes); muda(antes); if (de && noDe(de)) mostraNaArvore(noDe(de).id, null, true); recado('Pronto, voltou como estava.'); }
  const fechaSeFor = depois => { const id = estado.gente || estado.sel && 'p' + estado.sel, m = id && slugDe(id); if (m && !depois.some(x => x.slug === m) && !painel.hidden) fechaPainel(); };
  const nomeMeu = x => { const n = noDe(idMeu(x.slug)); return n ? nomeDe(n.id) : estado.esconder && pareceViva(x) ? ESCONDIDO : troca(x.nome); };
  function apaga(slug) {
    const x = fichaMinha(slug); if (!x) return; if (noArquivo(slug)) { const antes = lista; muda(lista.filter(y => y !== x)); if (dlg.open) tela('lista', 0); pede('Correção desfeita', `Voltou a ser ${nomeDe(idMeu(slug))}`, [['Desfazer', () => { muda(antes); if (dlg.open) tela('lista', 0); }]]); return; }
    const nome = nomeMeu(x), antes = lista, de = vizinhoDe(x); let fica = lista, sai = new Set([slug]);
    for (let n = 0; n !== sai.size;) { // quem só se ligava a ela sai junto; quem tem outro pai ou outra mãe fica
      n = sai.size; fica = lista.filter(y => !sai.has(y.slug)); for (const y of fica) { const refs = [...(y.filho_de || []), y.irmao_de, ...(y.casou_com || []).map(u => u.com)].filter(r => r && r !== '?'); if (y.mesmo_que ? sai.has(y.mesmo_que) || (y.filho_de || []).some(r => sai.has(r)) : refs.length && refs.every(r => sai.has(r))) sai.add(y.slug); }
    }
    fica = fica.map(y => ({ ...y, ...(y.filho_de ? { filho_de: y.filho_de.map(r => sai.has(r) ? '?' : r) } : {}), ...(y.casou_com ? { casou_com: y.casou_com.filter(u => !sai.has(u.com)) } : {}) }));
    const mais = [...sai].filter(k => k !== slug && fichaMinha(k)).length; fechaSeFor(fica); muda(fica);
    if (dlg.open) tela('lista', 0); else if (de) mostraNaArvore(de, null, true);
    pede(`${nome} saiu da árvore${mais ? `, com ${plu(mais, 'pessoa ligada', 'pessoas ligadas')} só a ${x.sexo === 'F' ? 'ela' : x.sexo === 'M' ? 'ele' : 'essa pessoa'}` : ''}`, '', [['Desfazer', () => { muda(antes); if (dlg.open) tela('lista', 0); else mostraNaArvore(idMeu(slug), de); recado('Pronto, voltou para a árvore.'); }]]);
  }
  const vizinhoDe = x => { for (const r of [...(x.filho_de || []), x.irmao_de, ...(x.casou_com || []).map(u => u.com), ...[...lista, ...DO_ARQUIVO].filter(l => l.mesmo_que && l.filho_de?.includes(x.slug)).map(l => l.mesmo_que)]) { const id = idDe2(r); if (id && noDe(id)) return noDe(id).id; } return null; };
  function edita(slug, b) {
    const x = fichaMinha(slug), de = x && vizinhoDe(x); if (!x || !de) return; if (x.vivo && estado.esconder) { recado('Mostre os vivos de novo, em Como mostrar, para mudar esta anotação.'); return; }
    const pai = [...lista, ...DO_ARQUIVO].some(l => l.mesmo_que && l.filho_de?.includes(slug)) && !x.casou_com, como = pai ? (x.sexo === 'F' ? 'mae' : 'pai') : x.casou_com ? 'par' : x.irmao_de ? 'irmao' : 'filho', o = como === 'filho' && (x.filho_de || []).map(idDe2).filter(q => q && noDe(q) && noDe(q).id !== de)[0];
    const meio2 = como === 'filho' ? { outro: o ? noDe(o).id : null } : {}, so = !x.nasc && !x.morte && /^(\d{4}) (?:a|até|-) (\d{4})$/.exec(x.anos || ''); // ficha escrita à mão, só com os anos: eles já vêm nos campos
    s = { de, como, ...meio2, nome: x.nome, sexo: x.sexo, dito: !!x.sexo, vida: x.vivo ? 'vivo' : x.anos || x.nasc || x.morte || x.contou ? 'morto' : 'talvez', nasc: x.nasc?.texto || so?.[1] || '', morte: x.morte?.texto || so?.[2] || '', contou: x.contou || '', vez: como === 'par' ? x.casou_com[0].ordem || null : null, edita: slug, fixo: true }; s.era = { ...s };
    if (dlg.open) segue('nome'); else { trilha = []; mostra(b); tela('nome', 0); }
  }

  /* ---------- Mostrar na árvore ----------
     Se a vista de agora já mostra a pessoa, só anda até ela. Se não, vai para a Família, que mostra qualquer um. Devolve o cartão dela. */
  const cartao = id => { const n = noDe(id), v = palcoDe(atual()), c = CSS.escape; return $$(`[data-de="${c(id)}"],[data-irm="${c(id)}"]${n?.pos ? `,.cel[data-pos="${n.pos}"]` : ''}`, v).find(e => { const r = e.getBoundingClientRect(); return r.width > 24 && r.height > 14; }) || null; };
  function mostraNaArvore(id, de, quieto) {
    if (visor.open) visor.close(); if (estado.aba !== 'arvore') aba('arvore'); if (noDe(id)?.nivel === 'pista' && !estado.pistas) { estado.pistas = true; botoes(); }
    const v = atual(), pos = noDe(id)?.pos; let c = v === mapa || v === datas ? null : cartao(id), voa = false; if (c && celular() && !painel.hidden) fechaPainel();
    if (!c && v === arvore && !pos && !quieto) { arvore.traz(id); c = cartao(id); } // a Árvore abre o grupo em que a pessoa está, se ele cabe no desenho
    if (!c) { if (quieto) return null; if (!painel.hidden) fechaPainel(); if (v !== familia) { familia.vai(de && noDe(de) ? de : id, { ms: 0 }); modo('familia'); voa = !calmo(); } else if (de && noDe(de)) familia.vai(de); c = cartao(id); if (!c) { familia.vai(id); c = cartao(id); } }
    else if (pos && v !== familia) traz(v, pos, true);
    if (!quieto) setTimeout(() => brilha(id), voa ? 980 : 480); return c?.querySelector('.fd') || c;
  }
  function brilha(id, vez = 0) { // um anel que cresce uma vez em volta de quem chegou
    let e = cartao(id); if (!e) return; if (vez < 12 && e.closest('.andando')) { setTimeout(() => brilha(id, vez + 1), 100); return; } // com a família ainda andando, não se sabe onde ela vai parar
    const pal = palcoDe(atual()), l = areaLivre(pal.clientWidth || innerWidth, pal.clientHeight || innerHeight), r = e.getBoundingClientRect(), pe2 = avisoE.hidden ? l.b : Math.min(l.b, innerHeight - avisoE.offsetHeight - (parseFloat(getComputedStyle(avisoE).bottom) || 0)), fora = e.matches('.cx') && (r.bottom > pe2 - 16 || r.top < l.t + 60); // o aviso também tapa
    if (fora) { const meio = r.top - (l.t + 60 + pe2) / 2 + r.height / 2, resta = pal.scrollHeight - pal.clientHeight - pal.scrollTop, anda = meio > resta ? Math.max(resta, r.bottom - pe2 + 28) : meio; if (anda > resta) daFolga(pal, anda - resta); pal.scrollBy({ top: anda, behavior: calmo() ? 'auto' : 'smooth' }); }
    setTimeout(() => {
      e = cartao(id); if (!e || dlg.open && !fechando) return; const q = (e.querySelector('.fd,.casa,rect') || e).getBoundingClientRect(), a = document.createElement('div'); a.className = 'anelA'; Object.assign(a.style, { left: q.left + 'px', top: q.top + 'px', width: q.width + 'px', height: q.height + 'px' }); document.body.append(a);
      const f = () => a.remove(); a.animate(calmo() ? [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0 }] : [{ opacity: 0, transform: 'scale(.98)' }, { opacity: 1, transform: 'none', offset: .25 }, { opacity: 0, transform: `scale(${1 + 22 / q.width},${1 + 22 / q.height})` }], { duration: 1100, easing: 'cubic-bezier(.23,1,.32,1)' }).finished.then(f, f);
    }, fora ? 420 : 0);
  }

  /* No fim da página não há mais o que rolar, e o aviso taparia o cartão novo. Enquanto ele está na tela, o palco ganha um espaço embaixo */
  let palFolga = null, fimFolga = 0;
  function daFolga(pal, px) { clearTimeout(fimFolga); palFolga = pal; pal.style.setProperty('--folga', Math.ceil(px + (pal.classList.contains('folgaA') ? parseFloat(pal.style.getPropertyValue('--folga')) || 0 : 0)) + 'px'); pal.classList.add('folgaA'); }
  function tiraFolga() { // desce devagar até onde a página acaba, e só então tira o espaço
    const pal = palFolga; if (!pal) return; const tira = () => { pal.classList.remove('folgaA'); pal.style.removeProperty('--folga'); palFolga = null; }, fim = pal.scrollHeight - pal.clientHeight - (parseFloat(pal.style.getPropertyValue('--folga')) || 0);
    clearTimeout(fimFolga); if (calmo() || pal.scrollTop <= fim + 1) return tira(); pal.scrollTo({ top: Math.max(0, fim), behavior: 'smooth' }); fimFolga = setTimeout(tira, 600);
  }

  /* ---------- O aviso com botões ---------- */
  const avisoE = document.createElement('div'); avisoE.id = 'avisoA'; avisoE.hidden = true; avisoE.setAttribute('role', 'status'); document.body.append(avisoE); let fimAviso = 0, acoesAviso = [];
  function pede(tit, sub, acoes, ms = 9000) {
    clearTimeout(fimAviso); $('#recado').hidden = true; acoesAviso = acoes; avisoE.innerHTML = `<p><b>${esc(tit)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</p>${acoes.map(([t], i) => `<button type="button" data-i="${i}">${esc(t)}</button>`).join('')}`; avisoE.classList.remove('foi'); const dentro = dlg.open && !fechando; (dentro ? dlg : document.body).append(avisoE); avisoE.hidden = false; conta(ms);
    if (dentro) requestAnimationFrame(() => avisoE.style.setProperty('--pe', `${$('.peA', dlg)?.offsetHeight || 0}px`)); // no celular, o aviso fica acima dos botões da folha, e não em cima deles
  }
  const conta = ms => { clearTimeout(fimAviso); fimAviso = setTimeout(tiraAviso, ms); }, tiraAviso = () => { clearTimeout(fimAviso); if (avisoE.hidden) return; avisoE.classList.add('foi'); tiraFolga(); fimAviso = setTimeout(() => { avisoE.hidden = true; acoesAviso = []; }, 240); };
  avisoE.addEventListener('pointerenter', () => clearTimeout(fimAviso)); avisoE.addEventListener('focusin', () => clearTimeout(fimAviso)); for (const q of ['pointerleave', 'focusout']) avisoE.addEventListener(q, () => { if (!avisoE.classList.contains('foi')) conta(3500); });
  avisoE.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; e.stopPropagation(); const f = acoesAviso[+b.dataset.i][1]; tiraAviso(); f(b); });
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !avisoE.hidden && acoesAviso[0]?.[0] === 'Desfazer' && !e.target.closest?.('input,textarea')) { e.preventDefault(); const f = acoesAviso[0][1]; tiraAviso(); f(); } }, true);

  /* ==================== Anotados aqui ==================== */
  function ligacao(x) { // "filha de Otávio e Dalva": como a pessoa se liga a quem já estava na árvore. Vazio se perdeu a ligação
    const n = noDe(idMeu(x.slug)), de = vizinhoDe(x); if (!n || !de || perdidos.has(x.slug)) return ''; const l = [...lista, ...DO_ARQUIVO].filter(l => l.mesmo_que && l.filho_de?.includes(x.slug)).map(l => idDe2(l.mesmo_que)).filter(q => q && noDe(q));
    if (x.filho_de && n.pais.length) return `${pSexo(n.sexo, 'filho', 'filha')} de ${e2(n.pais.map(nomeDe))}`; if (x.irmao_de) return `${pSexo(n.sexo, 'irmão', 'irmã')} de ${nomeDe(de)}`; if (x.casou_com) return `${pSexo(n.sexo, 'marido', 'mulher', 'par')} de ${nomeDe(de)}`;
    return `${pSexo(n.sexo, 'pai', 'mãe')} de ${e2(l.slice(0, 3).map(nomeDe))}${l.length > 3 ? ` e mais ${l.length - 3}` : ''}`;
  }
  /* Com os vivos escondidos, a lista só sai se nada nela diz o nome de um: nem quem foi anotado, nem de quem é parente, nem por quem se passa para chegar nele, nem quem contou */
  const passaVivo = r => r.split('>').some((_, i, l) => noDe(idDe2(l.slice(0, i + 1).join('>')))?.vivo), citaVivo2 = v => !!v && troca(v) !== aspas(v);
  const temVivo = () => estado.esconder && dados().parentes.some(x => !x.mesmo_que && pareceViva(x) || refsDe(x).some(passaVivo) || VIDA.some(k => citaVivo2(x[k]?.texto || x[k])));
  function telaLista() {
    const l = [...gente()].reverse(), some2 = temVivo();
    const linha = x => { const n = noDe(idMeu(x.slug)), oculto = n?.vivo && estado.esconder, lg = ligacao(x), nm = nomeMeu(x), cor = doArq.get(x.slug); return `<li data-slug="${esc(x.slug)}"><button type="button" class="vaiA" data-faz="vai"${n ? '' : ' disabled'}><i class="cor t${n?.ramo ?? 0}"></i><span><b>${esc(nm)}</b><small>${cor ? `Correção de ${n?.vivo && estado.esconder ? 'uma pessoa viva' : T(cor.nome)}` : lg ? esc(maiuscula(lg)) : 'Não achei mais de quem é parente. Continua guardado aqui.'}</small></span></button>${n && !oculto ? `<button type="button" class="redA" data-faz="edita" aria-label="Editar ${esc(nm)}" title="Editar">${icone('lapis')}</button>` : ''}<button type="button" class="redA" data-faz="apaga" aria-label="Apagar ${esc(nm)}" title="Apagar">${icone('lixo')}</button></li>`; };
    return {
      tit: l.length ? 'Anotados aqui' : 'Ninguém anotado ainda', sub: l.length ? `${guardaOk() ? `${l.length > 1 ? 'Estas pessoas só existem' : 'Esta pessoa só existe'} neste aparelho até você mandar a lista.` : 'Este navegador não guarda nada. Mande ou baixe a lista antes de fechar a página.'}` : 'Quem você puser na árvore aparece nesta lista. Se um parente já mandou a lista dele, traga para cá.',
      resp: `${quantosAntes() ? `<p class="avisoA">${icone('duvidas')}<span>Achei ${plu(quantosAntes(), 'pessoa anotada', 'pessoas anotadas')} antes neste aparelho, que ${quantosAntes() > 1 ? 'parecem' : 'parece'} ser desta árvore. <button type="button" class="lk" data-faz="antigos">Trazer para cá</button></span></p>` : ''}${l.length ? `<ul class="listaA">${l.map(linha).join('')}</ul>` : ''}${some2 ? '<p class="avisoA">' + icone('duvidas') + '<span>Os vivos estão escondidos. Para mandar a lista, mostre os nomes de novo. <button type="button" class="lk" data-faz="mostra">Mostrar os vivos</button></span></p>' : ''}`,
      pe: `${l.length && !some2 ? `<button type="button" class="bt forte" data-faz="manda">${navigator.share && celular() ? 'Mandar a lista' : 'Copiar para mandar'}</button><button type="button" class="bt" data-faz="baixa">Baixar o arquivo</button>` : ''}<button type="button" class="bt${l.length ? ' leveA' : ' forte'}" data-faz="traz">Trazer uma lista</button>`, vai() {}
    };
  }
  /* Quem recebe entende lendo; no fim vai o arquivo, para um Claude ou para "Trazer uma lista" */
  function texto() {
    const conta2 = x => { const n = noDe(idMeu(x.slug)), v = x.vivo ? pSexo(x.sexo, 'Está vivo.', 'Está viva.', 'Está viva ou vivo.') : pareceViva(x) ? pSexo(x.sexo, 'Pode estar vivo.', 'Pode estar viva.', 'Pode estar viva ou vivo.') : '', q = [x.nasc && `Nasceu: ${x.nasc.texto}.`, x.morte ? `Morreu: ${x.morte.texto}.` : x.anos && 'Já morreu.', x.contou && `Quem contou: ${x.contou}${/[.!?]$/.test(x.contou) ? '' : '.'}`].filter(Boolean).join(' '); return `${nomeMeu(x)}${ligacao(x) ? ', ' + ligacao(x) : ''}.${v || q ? ' ' + (v || q) : ''}${x.mudado ? ' Anotação corrigida.' : ''}`; };
    const l = gente(); return `${plu(l.length, 'pessoa anotada', 'pessoas anotadas')} na árvore "${troca(FAM.titulo)}", em ${dataBonita(dia().split('-').reverse().join('/'))}\n\n${l.map((x, i) => `${i + 1}. ${conta2(x)}`).join('\n')}\n\nPara pôr na árvore de vez: junte as fichas abaixo em dados/anotados.json e monte a página de novo com o monta.py. Para ver em outro aparelho: copie esta mensagem inteira e cole em "${$('[data-aciona=bMais] span')?.textContent || 'Pôr parente'}", "Anotados aqui", "Trazer uma lista".\n\n${JSON.stringify(daqui())}\n`;
  }
  async function manda(b) {
    const t = texto(); if (navigator.share && celular()) { try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    if (await copiaTexto(t, dlg)) { b.textContent = 'Copiado. Cole na conversa'; avisa('Lista copiada'); setTimeout(() => { if (b.isConnected) b.textContent = 'Copiar para mandar'; }, 3200); } else { b.textContent = 'Não deu. Baixe o arquivo'; }
  }
  function baixa(b) {
    const j = dados(), n = j.parentes.filter(x => !x.mesmo_que).length, a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(j, null, 1) + '\n'], { type: 'application/json' })); a.download = 'anotados.json'; dlg.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); b.textContent = `Baixado, com ${plu(n, 'pessoa', 'pessoas')}`; avisa('Arquivo anotados.json baixado');
  }

  /* ---------- Trazer ----------
     Duas listas se encontram. A mesma ficha com outro texto é uma correção, e vale a mais nova. Gente que já está na árvore com outro endereço, anotada por outro parente, não entra de novo:
     com o mesmo nome e os mesmos pais, junta sozinha; com o nome só parecido, a página pergunta. */
  let vindo = null; // { l: o que chegou, resp: slug -> 'mesma' ou 'outra', r: o resultado da conta }
  function mesmaFicha(x, v) { // o endereço é igual. Os que a página cria têm três letras ao acaso: aí é a mesma pessoa. Os escritos à mão podem se repetir
    if ((x.anotado || x.mudado) && /-[a-z0-9]{3}$/.test(x.slug)) return true; if (!parecidos(x.nome, v.nome)) return false;
    const pais = y => y.filho_de ? y.filho_de.map(idDe2) : y.irmao_de && idDe2(y.irmao_de) ? paisDe(idDe2(y.irmao_de)) : [], par = y => (y.casou_com || []).map(u => idDe2(u.com)), bate = f => { const a = f(x).filter(Boolean), b = f(v).filter(Boolean); return !a.length || !b.length || a.every(q => b.includes(q)) || b.every(q => a.includes(q)); };
    return bate(pais) && bate(par);
  }
  /* Quem, na árvore, parece ser esta pessoa: { id, certa }. certa: o mesmo nome no mesmo lugar da família */
  function gemea(x, l, idR) {
    const lugar = new Map(), pais = (x.filho_de || []).map(idR).filter(Boolean), irmao = idR(x.irmao_de), anoDe = (n, k) => n[k]?.ano || null, longe = (a, b, d) => !!a && !!b && Math.abs(a - b) > d;
    for (const q of pais) for (const f of filhosDe(q)) lugar.set(f, pais.length === noDe(f).pais.length && pais.every(p => noDe(f).pais.includes(p))); if (irmao) for (const f of irmaosDo(irmao)) lugar.set(f.id, !f.meio);
    for (const u of x.casou_com || []) { const q = idR(u.com); if (q) for (const v of pares(q)) lugar.set(v.par, true); } for (const y of l) if (y.mesmo_que && y.filho_de?.includes(x.slug)) { const q = idR(y.mesmo_que); if (q) for (const p of paisDe(q)) lugar.set(p, true); }
    for (const [id, certo] of lugar) {
      const n = noDe(id); if (!parecidos(n.nome, x.nome) || n.sexo && x.sexo && n.sexo !== x.sexo || longe(anoDe(n, 'nasc'), anoDe(x, 'nasc'), 2) || longe(anoDe(n, 'morte'), anoDe(x, 'morte'), 0)) continue; // o segundo filho com o nome do primeiro, que morreu, é outra pessoa
      return { id: n.id, certa: certo && partes(n.nome).join() === partes(x.nome).join() };
    }
    return null;
  }
  function confronta(cru, resp) {
    const r = { novas: [], correcoes: [], duvidas: [], mesmas: new Map(), ganham: [], ja: 0 }, vistos = new Map(), nomes = new Map(), fica = [];
    for (let x of cru) { // primeiro os endereços repetidos
      if (x.mesmo_que) { if (!vistos.has(x.slug) && !lista.some(y => y.slug === x.slug) && !noArquivo(x.slug)) fica.push(x); vistos.set(x.slug, x); continue; }
      const era = x.slug; let v; for (;;) {
        v = vistos.get(x.slug); if (v && !difere(x, v) && refsDe(x).join() === refsDe(v).join()) break; if (!v) { v = fichaMinha(x.slug) || doArq.get(x.slug); if (!v || mesmaFicha(x, v)) break; } // dois iguais na mesma lista são duas pessoas: uma lista não traz duas versões da mesma
        x = { ...x, slug: `${era}-${tresLetras(x)}` }; if (!vistos.has(era)) nomes.set(era, x.slug);
      }
      if (vistos.has(x.slug)) continue; vistos.set(x.slug, x); if (!v) fica.push(x); else if (difere(x, v) && !maisNova(v, x)) r.correcoes.push({ x, v }); else r.ja++;
    }
    const l = religaRefs(fica, k => nomes.get(k)), gente2 = l.filter(x => !x.mesmo_que), idR = q => !q || q === '?' ? null : r.mesmas.get(q) || (gente2.some(x => x.slug === q) ? null : idDe2(q));
    for (let foi = true; foi;) { foi = false; for (const x of gente2) if (!r.mesmas.has(x.slug) && resp.get(x.slug) !== 'outra') { const g = gemea(x, l, idR); if (g && (g.certa || resp.get(x.slug) === 'mesma')) { r.mesmas.set(x.slug, g.id); foi = true; } } } // quem se acha ajuda a achar os filhos dele
    for (const x of gente2) if (!r.mesmas.has(x.slug)) { const g = !resp.has(x.slug) && gemea(x, l, idR); if (g) r.duvidas.push({ x, id: g.id }); else r.novas.push(x); }
    for (const x of gente2) if (r.mesmas.has(x.slug)) { const c = completa(x, r.mesmas.get(x.slug)); if (c) r.ganham.push(c); else r.ja++; }
    r.ligas = l.filter(y => y.mesmo_que && !(y.filho_de || []).every(q => { const id = idR(q); return q === '?' || id && paisDe(idR(y.mesmo_que)).includes(id); })); r.l = l; return r;
  }
  /* A mesma pessoa contada por dois parentes: o que um não sabia vem do outro. Só para quem foi anotado na página: a ficha de um antepassado muda no arquivo dela */
  function completa(x, id) {
    const s2 = slugDe(id) || [...veio].find(([, p]) => 'p' + p === id)?.[0] || /^n:([^/]+)$/.exec(id)?.[1], v = s2 && (fichaMinha(s2) || confere([doArq.get(s2)])[0]); if (!v || v.vivo || pareceViva(x)) return null;
    const falta = ['nasc', 'morte', 'contou', 'nota'].filter(k => !v[k] && x[k]); if (!falta.length) return null; const y = { ...v, mudado: agoraMesmo() }; for (const k of falta) y[k] = x[k]; if (falta.includes('contou')) y.por_que = x.por_que;
    if (falta.includes('nasc') || falta.includes('morte')) y.anos = anosDela(entendeData(y.nasc?.texto), entendeData(y.morte?.texto, { morte: true })) || v.anos; return y;
  }
  const nomeVindo = x => estado.esconder && pareceViva(x) ? ESCONDIDO : troca(x.nome);
  function telaTraz() {
    return { tit: 'Trazer uma lista', sub: 'Cole a mensagem que você recebeu, ou escolha o arquivo anotados.json.', resp: `<div class="cpA"><textarea id="anotaC" rows="5" placeholder="Cole aqui" aria-label="Mensagem com a lista" spellcheck="false" autocapitalize="off" autocorrect="off"></textarea><p class="dizA" id="diz-traz" aria-live="polite"></p></div><div class="duvA"></div><label class="bt arqA">${icone('documentos')}<span>Escolher um arquivo</span><input type="file" id="anotaF" accept=".json,.txt,application/json,text/plain"></label>`, pe: `<button type="submit" class="bt forte" disabled>Pôr na árvore</button>`, foco: '#anotaC', depois: () => { vindo = null; }, vai: juntaVindo };
  }
  function leTexto(t) { // acha as fichas no meio da mensagem
    const p = $('#diz-traz', dlg), b = $('.forte', peA); vindo = null; let j = null; if (t.trim()) for (let i = t.search(/[[{]/); i >= 0 && !j; i = (k => k < 0 ? -1 : i + 1 + k)(t.slice(i + 1).search(/\{\s*"parentes"/))) for (let f = t.lastIndexOf(t[i] === '[' ? ']' : '}'); f > i && !j; f = t.lastIndexOf(t[i] === '[' ? ']' : '}', f - 1)) { try { j = JSON.parse(t.slice(i, f + 1)); } catch { if (t.length > 2e5) break; } }
    const l = confere(j); p.classList.remove('olha'); $('.duvA', dlg).replaceChildren(); b.disabled = true; b.textContent = 'Pôr na árvore';
    if (!t.trim()) p.textContent = ''; else if (!l || !l.length) { p.classList.add('olha'); p.innerHTML = `${icone('duvidas')}<span>Não achei a lista aí. Copie a mensagem inteira, até o fim, ou peça o arquivo anotados.json.</span>`; }
    else { vindo = { l, resp: new Map() }; mostraVindo(); }
  }
  function mostraVindo() {
    const r = vindo.r = confronta(vindo.l, vindo.resp), b = $('.forte', peA), nv = r.novas.length, c = r.correcoes, d = r.duvidas, diz = [];
    if (nv) diz.push(`${plu(nv, 'pessoa nova', 'pessoas novas')}: ${e2(r.novas.slice(0, 4).map(nomeVindo))}${nv > 4 ? ` e mais ${nv - 4}` : ''}.`);
    if (c.length) diz.push(`${plu(c.length, 'correção', 'correções')}: ${e2(c.slice(0, 3).map(({ x, v }) => { const a = nomeVindo(v), n = nomeVindo(x); return a !== n ? `${a} passa a ser ${n}` : `muda o que se sabe de ${n}`; }))}${c.length > 3 ? ` e mais ${c.length - 3}` : ''}.`);
    if (r.ganham.length) diz.push(`${e2(r.ganham.slice(0, 3).map(nomeVindo))} já ${r.ganham.length > 1 ? 'estão' : 'está'} aqui, e ${r.ganham.length > 1 ? 'ganham' : 'ganha'} o que faltava.`); if (r.ja) diz.push(`${plu(r.ja, 'já está', 'já estão')} aqui.`);
    $('#diz-traz', dlg).innerHTML = diz.length ? `${icone('certo')}<span>${esc(diz.join(' '))}</span>` : '';
    const de = id => { const n = noDe(id), q = n.pais[0] || pares(id)[0]?.par; return !q ? '' : n.pais[0] ? `, ${pSexo(n.sexo, 'filho', 'filha')} de ${curto(q)}` : `, ${pSexo(n.sexo, 'marido', 'mulher', 'par')} de ${curto(q)}`; }, todas = [...d, ...r.l.filter(x => vindo.resp.has(x.slug)).map(x => ({ x, id: vindo.quem.get(x.slug) }))]; vindo.quem = new Map(todas.map(q => [q.x.slug, q.id]));
    $('.duvA', dlg).innerHTML = r.l.map(x => todas.find(q => q.x.slug === x.slug)).filter(Boolean).map(({ x, id }) => { const a = nomeVindo(x), n = nomeDe(id), k = vindo.resp.get(x.slug); return `<div class="jaA perA" data-slug="${esc(x.slug)}"><p>${a === n ? `Parece que <b>${esc(a)}</b> já está aqui` : `<b>${esc(a)}</b> parece ser <b>${esc(n)}</b>, que já está aqui`}${esc(troca(de(id)))}.</p><div class="seg" role="group" aria-label="É a mesma pessoa?"><button type="button" data-gem="mesma" aria-pressed="${k === 'mesma'}">É a mesma</button><button type="button" data-gem="outra" aria-pressed="${k === 'outra'}">É outra pessoa</button></div></div>`; }).join('');
    $('#anotaC', dlg).rows = todas.length ? 2 : 5; b.disabled = !!d.length || !(nv || c.length || r.ganham.length); b.textContent = d.length ? `Falta responder ${plu(d.length, 'pergunta', 'perguntas')}` : nv || !(c.length || r.ganham.length) ? 'Pôr na árvore' : c.length ? 'Corrigir' : 'Completar';
  }
  function juntaVindo() {
    if (!vindo?.r || $('.forte', peA).disabled) return; const { novas, ligas, correcoes, ganham, mesmas } = vindo.r, antes = lista, mudam = [...correcoes.map(c => c.x), ...ganham], era = new Set(gente().filter(x => noDe(idMeu(x.slug))).map(x => x.slug));
    muda([...lista.map(x => mudam.find(y => y.slug === x.slug) || x), ...mudam.filter(y => !lista.some(x => x.slug === y.slug)), ...religaRefs([...ligas, ...novas], k => mesmas.has(k) ? refDe2(mesmas.get(k)) : null)]); vindo = null;
    const entrou = novas.filter(x => !era.has(x.slug) && !perdidos.has(x.slug) && noDe(idMeu(x.slug))).length, fora = novas.filter(x => perdidos.has(x.slug)).length, cor = correcoes.length ? plu(correcoes.length, 'correção feita', 'correções feitas') : ''; trilha = trilha.filter(x => x !== 'lista' && x !== 'traz'); tela('lista', -1);
    pede(entrou ? `${plu(entrou, 'pessoa entrou', 'pessoas entraram')} na árvore` : cor || (fora ? 'Ninguém novo entrou' : 'As duas listas foram juntadas'), [entrou && cor, fora && `${plu(fora, 'não achou', 'não acharam')} de quem é parente`].filter(Boolean).join(', '), [['Desfazer', () => { muda(antes); if (dlg.open) tela('lista', 0); }]]);
  }

  /* ==================== Os toques ==================== */
  dlg.addEventListener('click', e => {
    if (e.target === veu || e.target === dlg) { desiste(); return; } const b = e.target.closest('button,.op'); if (!b || fechando) return; const d = b.dataset, x = d.faz;
    if (b.matches('.op')) { escolheQuem(b); return; }
    if (d.como) { segue(comecaComo(d.como)); return; } if (d.outro !== undefined) { s.outro = d.outro || null; if (trilha.at(-1) === 'nome') { trilha.pop(); tela('nome'); } else segue('nome'); return; } if (d.lado !== undefined) { s.lado = d.lado || null; trilha.pop(); tela('nome', -1); return; }
    if (d.prole !== undefined) { s.filhos = d.prole ? semPar(s.de) : []; segue(depoisDaProle()); return; }
    if (d.vez) { s.vez = +d.vez || '?'; if (trilha.at(-1) === 'nome') { trilha.pop(); tela('nome', -1); } else segue('nome'); return; }
    if (d.sexo) { s.sexo = d.sexo; s.dito = true; pintaSexo(); $('#anotaN', dlg).focus({ preventScroll: true }); return; }
    if (d.sobre) { const i = $('#anotaN', dlg); i.value = `${i.value.trim()} ${d.sobre}`; i.focus(); olhaNome(true); return; }
    if (d.gem) { vindo.resp.set(b.closest('[data-slug]').dataset.slug, d.gem); const k = b.closest('[data-slug]').dataset.slug; mostraVindo(); ($(`[data-slug="${CSS.escape(k)}"] [data-gem=${d.gem}]`, dlg) || $('.forte', peA)).focus({ preventScroll: true }); return; }
    if (d.vida) { s.vida = d.vida; if (d.vida === 'morto') segue('datas'); else conclui(); return; }
    if (x === 'volta') volta(); else if (x === 'fecha') desiste(); else if (x === 'lista' || x === 'traz') segue(x); else if (x === 'uniao' || x === 'lado' || x === 'vez') segue(x); else if (x === 'resto') vaiNome(true); else if (x === 'antigos') trazAntigos(); else if (x === 'vida') { s.pulou = false; trilha.pop(); trilha.push('nome'); tela('vida', -1); }
    else if (x === 'ela') { const id = s.ja.id; rascunho = null; s = null; fecha(origem); abreGente(id); }
    else if (x === 'vai') { const id = idMeu(b.closest('[data-slug]').dataset.slug), n = noDe(id); fecha(origem); if (n) { mostraNaArvore(n.id, null); } }
    else if (x === 'edita') edita(b.closest('[data-slug]').dataset.slug, b); else if (x === 'apaga') apaga(b.closest('[data-slug]').dataset.slug);
    else if (x === 'manda') manda(b); else if (x === 'baixa') baixa(b); else if (x === 'mostra') { $('#bVivos').click(); tela('lista', 0); }
  });
  dlg.addEventListener('input', e => {
    const i = e.target; if (i.id === 'anotaQ') achaQuem(); else if (i.id === 'anotaN') { i.removeAttribute('aria-invalid'); olhaNome(); } else if (i.id === 'anotaC') leTexto(i.value);
    else if (i.dataset.campo) { s[i.dataset.campo] = i.value; if (i.matches('textarea')) cresce(i); else { entendi(i.dataset.campo); if (i.dataset.campo === 'nasc') entendi('morte'); } }
  });
  dlg.addEventListener('change', e => { const f = e.target.id === 'anotaF' && e.target.files[0]; if (!f) return; if (f.size > 4e6) { leTexto('?'); return; } f.text().then(t => { if (agora !== 'traz') return; $('#anotaC', dlg).value = ''; leTexto(t); }); });
  dlg.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.target.id === 'anotaQ') { const l = $$('#anotaL .op', dlg), i = l.findIndex(o => o.getAttribute('aria-selected') === 'true'); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); marcaQ(i + (e.key === 'ArrowDown' ? 1 : -1)); } else if (e.key === 'Enter') { e.preventDefault(); escolheQuem(l[i]); } return; }
    if (e.key !== 'Enter' || !e.target.matches('input,textarea') || e.shiftKey && e.target.matches('textarea') || e.target.id === 'anotaC') return;
    e.preventDefault(); const l = $$('[data-campo]', resp), i = l.indexOf(e.target); if (i >= 0 && l[i + 1] && matchMedia('(pointer: coarse)').matches) { l[i + 1].focus(); return; } // no celular, Enter leva ao próximo campo; no último, guarda
    TELAS[agora]().vai?.();
  });
  dlg.addEventListener('focusin', e => { if (celular() && e.target.matches('[data-campo]')) setTimeout(() => e.target.isConnected && e.target.closest('.cpA').scrollIntoView({ block: 'nearest', behavior: calmo() ? 'auto' : 'smooth' }), 260); });

  /* ==================== Abrir ==================== */
  const abertaAgora = () => { const id = !painel.hidden && (estado.gente || estado.irm || estado.sel && 'p' + estado.sel) || estado.modo === 'familia' && estado.aba === 'arvore' && familia.foco || null; return id && noDe(id)?.id || null; };
  function abre(p = {}, b) {
    if (typeof p === 'string') p = { de: p }; const como = p.como || p.relacao || null, de = p.de ? noDe(p.de)?.id : null; tiraAviso(); escondeDica(); someRecado(); if (menu.aberto) menu.fecha(true, false);
    const r = rascunho; rascunho = null; s = { de, como: null, aberta: abertaAgora(), nome: '', sexo: null, dito: false }; trilha = [];
    if (r && r.de && (!de || r.de === de) && (!como || r.como === como) && noDe(r.de)) { const { agora: a, trilha: t, ...resto } = r; s = resto; trilha = t; mostra(b); tela(a, 0); return; } // a conversa que ficou pela metade continua de onde parou
    mostra(b); if (!de) { tela('quem', 0); return; } if (!como) { tela('como', 0); return; }
    const extra = {}; if ('outro' in p && como === 'filho') extra.outro = p.outro ? noDe(p.outro)?.id || null : null; if (p.filhos) extra.filhos = p.filhos.map(q => noDe(q)?.id).filter(Boolean); tela(comecaComo(como, extra), 0);
  }
  function abreLista(b) { tiraAviso(); escondeDica(); someRecado(); s = { de: null, aberta: abertaAgora(), nome: '' }; trilha = []; mostra(b); tela('lista', 0); }

  /* ==================== Na página ==================== */
  /* O selo "Anotado aqui" nos cartões da vista Família, e a tarja com Editar e Apagar na ficha */
  const folha = document.createElement('style'); document.head.append(folha);
  const itemMenu = $('#bAnotados'); itemMenu.addEventListener('click', () => setTimeout(abreLista, 0));
  function marca() {
    const n = gente().length, meus = `:is(${gente().map(x => `[data-de="${CSS.escape(idMeu(x.slug)).replace(/\\:/g, ':')}"]`).join(',')})`;
    folha.textContent = n ? `.cx${meus} .tx::after,.cx.foco${meus} .rel::after{content:"Anotado aqui"}` : '';
    itemMenu.hidden = !n; $('small', itemMenu).textContent = `${plu(n, 'pessoa', 'pessoas')}, só neste aparelho`;
  }
  new MutationObserver(() => {
    if (celular() && !painel.hidden && !avisoE.hidden) tiraAviso(); // a ficha ocupa o lugar do aviso
    const id = !painel.hidden && (estado.gente || estado.sel && !estado.irm && 'p' + estado.sel), slug = id && lista.length && slugDe(id), c = slug && $('.rolo .corpo', painel), n = slug && noDe(id); if (!c || $('.minhaA', c) || $('.nomeP h2,.pcab h2', painel)?.textContent.trim() !== (n.vivo && estado.esconder ? ESCONDIDO : aspas(n.nome))) return;
    const e = document.createElement('div'); e.className = 'minhaA'; e.innerHTML = `<p>${icone('lapis')}<span><b>Anotado aqui</b><small>Só neste aparelho, até você mandar a lista</small></span></p><div><button type="button" class="bt" data-m="edita">Editar</button><button type="button" class="bt" data-m="apaga">Apagar</button><button type="button" class="bt" data-m="manda">Mandar</button></div>`;
    e.addEventListener('click', k => { const b = k.target.closest('[data-m]'); if (!b) return; k.stopPropagation(); if (b.dataset.m === 'edita') edita(slug, b); else if (b.dataset.m === 'apaga') apaga(slug); else abreLista(b); }); c.prepend(e);
  }).observe(painel, { childList: true, subtree: true });

  /* "Esconder vivos" também tira o nome de quem contou, que quase sempre está vivo e pode nem estar na árvore. "Eu", "minha mãe" e "a tia" não são nome de ninguém: ficam. */
  const NAO_NOME = /^(?:eu|nós|n[oa]s?|[oa]s?|[oa] gente|el[ea]s?|me[ui]s?|minhas?|seus?|suas?|noss[oa]s?|um|uma|d[aeo]s?|em|e|com|por|que|foi|pai|mãe|papai|mamãe|v[ôó]|vov[ôó]|av[ôó]s?|bisav[ôó]|ti[oa]s?|titi[oa]|prim[oa]s?|irm(?:ão|ã|ãos|ãs)|filh[oa]s?|net[oa]s?|sobrinh[oa]s?|cunhad[oa]s?|sogr[oa]|genro|nora|padrinho|madrinha|marido|mulher|espos[oa]|vizinh[oa]s?|parentes?|família|todos|todo|mundo|gente|ninguém)$/iu;
  const temNome = s => (s.match(/[\p{L}'-]+/gu) || []).some(w => /^\p{Lu}/u.test(w) && !NAO_NOME.test(w));
  function escondeQuemContou() {
    const mortos = new Set([...GENTE.values()].filter(n => !n.vivo).map(n => partes(n.nome).join())), l = [...lista, ...(D.parentes || []), ...D.pessoas].map(x => x.contou).filter(c => c && temNome(c) && !mortos.has(partes(c).join()));
    for (const c of new Set(l)) TROCAS.r.unshift([new RegExp(`(?<!\\p{L})(?:([OAoa]|[dn][oa]|pel[oa]|ao|à) )?(${aspas(c).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?!\\p{L})`, 'gu'), null, true]);
  }
  document.addEventListener('gente', escondeQuemContou);
  addEventListener('storage', e => { if (e.key === 'nossa-familia:' + CHAVE && !dlg.open) leGuardado(); }); // anotado em outra janela da mesma página
  addEventListener('beforeunload', e => { if (!salvo && lista.length) { e.preventDefault(); e.returnValue = ''; } });
  marca(); leGuardado(); if (!lista.length) escondeQuemContou(); setTimeout(oferece, 1600);
  $('#bMais').addEventListener('click', e => abre({}, e.detail || celular() ? e.currentTarget : null));
  return { abre, lista: abreLista, dados, texto, meu: id => !!slugDe(id), get total() { return gente().length; } };
})();
if (!adicionar) for (const e of $$('#bMais,[data-aciona=bMais]')) e.hidden = true; // nesta versão não se anota
