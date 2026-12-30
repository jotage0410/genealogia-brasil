/* A família inteira num lugar só: quem é filho de quem, quem casou com quem, e os parentes de lado.
   GENTE: Map(id -> no). Uma pessoa, um nó, mesmo que ela apareça em três fichas.
   no = { id, pos, nome, sexo, vivo, semNoticia, anos, nivel, nasc, morte, nota, por_que, docs, ramo, novo, pais:[id], soltos:[id], mesmo,
          unioes:[{ par:id|null, ordem, ano, texto, data, lugar, nivel, casados, filhos:[id] }] }
   Os endereços (id) são os mesmos do monta.py:
     p8 posição 8 | 8:3 irmão dela | 8:p0 outro par | 8:f0 outro filho | 8:3/0 filho do irmão | 8:3/p0 par dele | 8:e2 veio de irmaos_e_filhos
     s:slug veio de parentes.json | n:slug foi anotado na página
   soltos: irmãos de quem ainda não se sabe os pais. mesmo: esta posição é a mesma pessoa de outra (implexo). Ao contar gente, pule quem tem mesmo.
   semNoticia: ninguém disse que vive, só não se achou a morte. Vem com vivo: true, para ficar protegido, mas a página não diz que está vivo.
   casados: há notícia do casamento. Sem ela, só se sabe que tiveram filhos.
   fichaDe(id): a ficha como está no arquivo, com tudo que ela tem. De quem está vivo vem vazia.
   Montada com --com-vivos, a página também tem as datas, a nota e os papéis de quem está vivo. Com "Esconder vivos" ligado, eles voltam a vir vazios (omite, em js/1-base.js).

   Anotar na página: religa(lista) recebe a lista inteira de quem foi anotado, no formato de dados/parentes.json, e refaz tudo.
   Quem desenha ouve document.addEventListener('gente', ...). refDe(id) dá o endereço que se escreve no arquivo, e achaRef(texto) faz o contrário. */
const GENTE = new Map();
let ANOTADOS = [];
const { noDe, nomeDe, anosDe, paisDe, unioesDe, filhosDe, irmaosDo, relacaoCom, caminhoAte, antepassadoDe, gerDe, abreGente, religa, refDe, achaRef, fichaDe } = (() => {
  const igual = new Map(), geracao = new Map(), memoRel = new Map(), crus = new Map(), fichas = l => (Array.isArray(l) ? l : l ? [l] : []).filter(x => x && x.nome);
  const C = id => { const v = new Set(); while (igual.has(id) && !v.has(id)) { v.add(id); id = igual.get(id); } return id; };
  const ePos = id => /^p\d+$/.test(id), dentro = (id, i) => ePos(id) ? `${id.slice(1)}:${i}` : `${id}/${i}`, soma = (l, x) => { if (x && !l.includes(x)) l.push(x); };

  /* Para comparar nomes escritos de outro jeito: Josefa e Josepha, Luiz e Luís */
  const som = s => chato(String(s ?? '').toLowerCase().replace(/ç/g, 's')).replace(/ph/g, 'f').replace(/th/g, 't').replace(/y/g, 'i').replace(/z/g, 's').replace(/(.)\1+/g, '$1').replace(/[^a-z0-9 ]/g, '').trim();
  const apelido = s => chato(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  /* O ano em que nasceu, quando está claro: serve para pôr irmãos em ordem */
  const nasceu = n => n.nasc?.ano || +(/^(?:cerca de |por volta de )?(\d{4})/i.exec(n.anos || '') || /(?:nasc\w+|batizad[oa])\D{0,24}(\d{4})/i.exec(n.anos || '') || [])[1] || null;
  /* Só quem tem ano muda de lugar entre si. Quem não tem fica onde a família escreveu. */
  const emOrdem = l => { const com = l.filter(id => nasceu(GENTE.get(id))).sort((a, b) => nasceu(GENTE.get(a)) - nasceu(GENTE.get(b))); return l.map(id => nasceu(GENTE.get(id)) ? com.shift() : id); };

  /* ---------- montar ---------- */
  let ligas, uni;
  function poe(id, x, r) {
    if (x.mesmo_que && !ePos(id)) { igual.set(id, typeof x.mesmo_que === 'number' ? 'p' + x.mesmo_que : x.mesmo_que); return; }
    crus.set(id, x); const viva = !!x.vivo;
    const no = { id, pos: ePos(id) ? +id.slice(1) : null, nome: x.nome, sexo: x.sexo || null, vivo: viva, semNoticia: viva && !!x.sem_noticia, nivel: eNivel(x.nivel) ? x.nivel : 'certo', ramo: r, novo: !!x.novo, pais: [], soltos: [], mesmo: null, unioes: [] };
    for (const k of ['anos', 'nasc', 'morte', 'nota', 'por_que', 'docs']) { let v = x[k] ?? null; Object.defineProperty(no, k, { enumerable: true, get: () => k === 'docs' ? !omite(no) && v || [] : omite(no) ? null : v, set: y => { v = y; } }); } // de quem está vivo, só nome, sexo e lugar na família
    GENTE.set(id, no);
  }
  const casa = (a, b, info = {}) => { if (a !== b) ligas.push([a, b, info]); };
  function desce(id, x, r, com) { // pares, filhos e irmãos escritos dentro de uma ficha
    const pares = fichas(x.pares), pos = ePos(id) ? +id.slice(1) : 0;
    pares.forEach((y, i) => { const k = dentro(id, 'p' + i); poe(k, y, r); casa(id, k, { ...y.casamento, ordem: y.ordem, nivel: y.nivel, casados: !pos || !!y.casamento }); desce(k, y, r, id); });
    fichas(x.filhos).forEach((y, i) => {
      const k = dentro(id, pos ? 'f' + i : i), j = pares.findIndex(p => p.nome === y.par);
      poe(k, y, r); uni.push([k, [id, com || y.par_id || (j >= 0 ? dentro(id, 'p' + j) : null)]]); desce(k, y, r);
    });
    if (!pos) { fichas(x.irmaos).forEach((y, i) => { const k = `${id}/i${i}`; poe(k, y, r); uni.push([k, [], id]); desce(k, y, r); }); return; }
    const eu = +C(id).slice(1), pais = [2 * eu, 2 * eu + 1].filter(q => PES.has(q) && !FORA.has(q));
    fichas(x.irmaos).forEach((y, i) => {
      const k = `${pos}:${i}`, meus = pais.filter(q => !y.lado || (y.lado === 'mae') === !!(q % 2)).map(q => 'p' + q);
      const par = y.par_id || (y.par && meus.flatMap(q => fichas(PES.get(+C(q).slice(1)).pares).map((p, j) => [p.nome, `${C(q).slice(1)}:p${j}`])).find(p => p[0] === y.par)?.[1]);
      poe(k, y, r); uni.push([k, par ? [`p${2 * eu + (y.lado === 'mae' ? 1 : 0)}`, par] : meus, meus.length ? null : id]); desce(k, y, r);
    });
  }

  function casamentoDe(a, b) { // ano e frase: do campo casamento, ou do fato "Casa com ..."
    const p = PES.get(a.pos); if (!p || (a.vivo || b.vivo) && !FAM.com_vivos) return null;
    if (p.casamento && b.pos === (a.pos ^ 1)) return p.casamento;
    const nm = som(b.nome.split(' ')[0]);
    return (p.fatos || []).filter(f => { const m = /\bcasa(?:-se)?\b([^.;]*?)\bcom\s+(?:[oa]\s+)?(?:d(?:ona|\.)\s+)?([^\s,.;]+)/i.exec(f.texto); return m && som(m[2]) === nm; })
      .sort((x, y) => (x.ano || 9999) - (y.ano || 9999)).map(f => ({ ano: f.ano, texto: f.texto, data: f.data, lugar: f.lugar }))[0] || null;
  }

  function monta(anotados) {
    GENTE.clear(); igual.clear(); geracao.clear(); memoRel.clear(); crus.clear(); ligas = []; uni = [];
    const pessoas = D.pessoas.filter(p => !FORA.has(p.pos));
    for (const p of pessoas) { poe('p' + p.pos, p, ramo(p.pos)); if (ePonteiro(p.pos)) igual.set('p' + p.pos, 'p' + p.mesmo_que); }
    for (const p of pessoas) { desce('p' + p.pos, p, ramo(p.pos)); if (!ePonteiro(p.pos)) uni.push(['p' + p.pos, [2 * p.pos, 2 * p.pos + 1].filter(q => PES.has(q) && !FORA.has(q)).map(q => 'p' + q)]); }
    for (const x of D.parentes || []) { poe(x.id, x, null); desce(x.id, x, null); }
    for (const x of D.parentes || []) {
      uni.push([x.id, x.filho_de || [], x.irmao_de]);
      for (const u of x.casou_com || []) casa(x.id, u.com, { ...u, casados: true });
    }
    liga(); if (anotados.length) { anota(anotados); liga(); }
    geracoes();
    for (const [id, no] of GENTE) { // o ponteiro mostra a família da pessoa de verdade
      const c = C(id), v = c !== id && GENTE.get(c); if (v) Object.assign(no, { mesmo: c, pais: v.pais, unioes: v.unioes, soltos: v.soltos });
    }
  }

  /* Dos pares e filhos escritos para pais e casamentos de cada um */
  function liga() {
    const casais = new Map(), chave = (a, b) => b ? [a, b].sort().join('+') : a + '+?';
    const casal = (a, b) => { const k = chave(a, b); if (!casais.has(k)) casais.set(k, { a, b, filhos: [], ordem: {} }); return casais.get(k); };
    for (const n of GENTE.values()) { n.pais = []; n.unioes = []; n.soltos = []; }
    for (const [f, pais, solto] of uni) {
      const n = GENTE.get(C(f)); if (!n) continue;
      for (const q of pais) { const c = q && C(q); if (c && c !== n.id && GENTE.has(c) && n.pais.length < 2) soma(n.pais, c); }
      const s = solto && GENTE.get(C(solto)); if (s && s !== n) { soma(n.soltos, s.id); soma(s.soltos, n.id); }
    }
    for (const n of GENTE.values()) { n.pais.sort((a, b) => (GENTE.get(a).sexo === 'F') - (GENTE.get(b).sexo === 'F')); if (n.pais.length) soma(casal(...n.pais).filhos, n.id); }
    for (const [x, y, info] of ligas) {
      const a = GENTE.get(C(x)), b = GENTE.get(C(y)); if (!a || !b || a === b) continue;
      const u = casal(a.id, b.id), viva = (a.vivo || b.vivo) && !FAM.com_vivos; if (info.ordem) u.ordem[a.id] = info.ordem;
      if (eNivel(info.nivel)) u.nivel = info.nivel; u.casados ||= !!info.casados;
      if (!viva) for (const k of ['ano', 'texto', 'data', 'lugar']) u[k] ??= info[k];
    }
    for (const u of casais.values()) {
      const a = GENTE.get(u.a), b = u.b && GENTE.get(u.b); u.filhos = emOrdem(u.filhos);
      const c = b && (casamentoDe(a, b) || casamentoDe(b, a)); if (c) { for (const k of ['ano', 'texto', 'data', 'lugar']) u[k] ??= c[k]; u.casados = true; }
      u.nivel ??= [a, b].filter(Boolean).map(n => n.nivel).sort((x, y) => FORCA[x] - FORCA[y])[0];
      u.quando = u.ano || Math.min(...u.filhos.map(f => nasceu(GENTE.get(f)) || 9999)) - .5;
      for (const [eu, par] of [[a, b], [b, a]]) if (eu) eu.unioes.push({ u, par: par ? par.id : null });
    }
    for (const n of GENTE.values()) { // do primeiro casamento ao último. Filhos sem o outro pai ou mãe ficam no fim.
      const l = n.unioes.filter(x => x.par).sort((x, y) => x.u.quando - y.u.quando), dita = l.filter(x => x.u.ordem[n.id]).sort((x, y) => x.u.ordem[n.id] - y.u.ordem[n.id]), livre = l.filter(x => !x.u.ordem[n.id]);
      for (const x of dita) livre.splice(x.u.ordem[n.id] - 1, 0, x);
      n.unioes = [...livre, ...n.unioes.filter(x => !x.par)].map(({ u, par }, i) => {
        const r = { par, ordem: par ? i + 1 : null, nivel: u.nivel, casados: !!u.casados, filhos: u.filhos };
        for (const k of ['ano', 'texto', 'data', 'lugar']) Object.defineProperty(r, k, { enumerable: true, get: () => omite(n) || omite(GENTE.get(par)) ? null : u[k] ?? null }); return r;
      });
    }
  }

  function geracoes() { // 0 é a pessoa 1, 1 os pais, -1 os filhos. A cor vem de quem a pessoa se liga.
    const fila = [...GENTE.values()].filter(n => n.pos).map(n => { geracao.set(n.id, ger(n.pos) - 1); return n; });
    for (const n of fila) {
      const viz = [...n.pais.map(q => [q, 1]), ...n.soltos.map(q => [q, 0]), ...n.unioes.flatMap(u => [[u.par, 0], ...u.filhos.map(f => [f, -1])])];
      for (const [q, d] of viz) {
        const m = GENTE.get(q); if (!m) continue;
        m.ramo ??= n.pos && d < 0 ? ramo(n.pos >> 1 || 1) : n.ramo;
        if (!geracao.has(q)) { geracao.set(q, geracao.get(n.id) + d); fila.push(m); }
      }
    }
    for (const n of GENTE.values()) n.ramo ??= 0;
  }

  /* ---------- quem foi anotado aqui na página ---------- */
  const MORREU = /\bmorr|\bfalec|óbito|enterrad|sepultad|†|\d{4}\s*(?:a|até|-)\s*\d{4}/i, SEM = /não (?:se sabe|sabemos|há notícia)|sem notícia|se (?:já )?morreu|não (?:morreu|faleceu)/i;
  const morreuEm = n => n.morte?.ano || +(/\d{4}\s*(?:a|até|-)\s*(\d{4})/.exec(n.anos || '') || [])[1] || null;
  const ateQuando = (n, v = new Set()) => { if (v.has(n)) return Infinity; v.add(n); return nasceu(n) || Math.min(...n.unioes.map(u => (u.ano || Infinity) - 14), ...n.unioes.flatMap(u => u.filhos).map(f => ateQuando(GENTE.get(f), v) - 12)); }; // o último ano em que pode ter nascido
  function pareceVivo(x, g, n) { // a mesma regra do monta.py: 'sim' se foi dito, 'talvez' se não há notícia da morte e podia estar viva
    const t = [x.anos, x.nota].filter(Boolean).join('; '), m = typeof x.morte === 'object' && x.morte ? x.morte : { texto: String(x.morte ?? '') }, mt = String(m.texto || '');
    if (x.vivo) return 'sim'; if (m.ano || (mt && !SEM.test(mt)) || (MORREU.test(t) && !SEM.test(t))) return '';
    const nasc = x.nasc?.ano || +(/\d{4}/.exec(x.nasc?.texto ?? x.nasc ?? '') || [])[0] || nasceu({ anos: x.anos }) || nasceu({ anos: x.nota }); if (nasc) return nasc > LIMITE ? 'talvez' : '';
    const pais = n.pais.map(q => GENTE.get(q)).map(q => (morreuEm(q) || Infinity) + (q.sexo !== 'F')); if (Math.min(ateQuando(n), ...pais) <= LIMITE) return ''; // teve filho, casou ou perdeu o pai há tempo demais
    const a = +(/\d{4}/.exec(t) || [])[0]; return a ? a > LIMITE ? 'talvez' : '' : g <= 2 ? 'talvez' : '';
  }
  const quando = v => { const t = String(v?.texto ?? v?.ano ?? (typeof v === 'object' ? '' : v) ?? ''); return t ? { texto: t, ano: v.ano || +(/(?<!\d)\d{4}(?!\d)/.exec(t) || [])[0] || null, lugar: v.lugar || null } : null; };
  function anota(l) {
    const novos = l.filter(x => x?.nome).map(x => ({ x, s: apelido(x.slug || x.nome) })).filter(({ s }, i, t) => s && !GENTE.has('s:' + s) && !GENTE.has('n:' + s) && t.findIndex(y => y.s === s) === i); // o que já foi para o arquivo não entra de novo
    for (const { x, s } of novos) { poe('n:' + s, { ...x, novo: true, mesmo_que: null, nasc: quando(x.nasc), morte: quando(x.morte) }, null); desce('n:' + s, x, null); }
    for (let volta = 0; volta < 3; volta++) { // um anotado pode apontar para outro que ainda não foi ligado
      let falta = 0;
      for (const n of novos) {
        if (n.ok) continue; const id = 'n:' + n.s, r = v => { const q = v == null || v === '?' ? null : achaRef(v); if (v != null && v !== '?' && !q) falta++; return q; }, f0 = falta;
        const pais = [n.x.filho_de ?? []].flat().map(r), irmao = r(n.x.irmao_de), pares = [n.x.casou_com ?? []].flat().map(u => typeof u === 'object' ? u : { com: u }).map(u => [u, achaRef(u.com) || livre(id, u, n)]);
        if (falta > f0 && volta < 2) continue; n.ok = true;
        const de = irmao && GENTE.get(irmao).pais; uni.push([id, de?.length ? de : pais, de?.length ? null : irmao]);
        for (const [u, q] of pares) if (q) casa(id, q, { ano: u.ano || +(/\d{4}/.exec(u.texto || '') || [])[0] || null, texto: u.texto, lugar: u.lugar, ordem: u.ordem, nivel: u.nivel, casados: true });
      }
      liga(); if (!falta) break;
    }
    geracoes();
    for (const { x, s } of novos) {
      for (const n of [GENTE.get('n:' + s), ...[...GENTE.values()].filter(y => y.id.startsWith(`n:${s}/`))]) {
        if (!geracao.has(n.id)) { GENTE.delete(n.id); continue; } // não se liga a ninguém
        const viva = pareceVivo(n.id === 'n:' + s ? x : n, geracao.get(n.id), n);
        if (viva) Object.assign(n, { vivo: true, semNoticia: viva === 'talvez' });
        if (!n.anos && !omite(n)) { const a = n.nasc?.ano, b = n.morte?.ano; n.anos = a && b ? `${a} a ${b}` : a ? `nasceu em ${a}` : b ? `morreu em ${b}` : null; }
      }
    }
    geracao.clear();
  }
  const livre = (id, u, n) => { // "com": um nome que não é endereço. A pessoa entra junto, como par.
    const s = String(u.com ?? '').trim(); if (!s || s === s.toLowerCase() || /[>:]|^p?\d+$/i.test(s)) return null;
    const l = n.livres ||= [], k = `${id}/p${fichas(n.x.pares).length + (l.includes(s) ? l.indexOf(s) : l.push(s) - 1)}`;
    if (!GENTE.has(k)) poe(k, { ...u, nome: s, novo: true, nasc: quando(u.nasc), morte: quando(u.morte) }, null); return k;
  };

  /* ---------- perguntas ---------- */
  const noDe = id => GENTE.get(C(typeof id === 'number' ? 'p' + id : id));
  const fichaDe = id => { const n = noDe(id); return n && !omite(n) && crus.get(n.id) || {}; };
  const nomeDe = id => { const n = noDe(id); return !n ? '' : n.vivo && estado.esconder ? ESCONDIDO : n.pos ? nome(n.pos) : aspas(n.nome); };
  const anosDe = id => { const n = noDe(id); return !n ? '' : n.anos || (n.semNoticia ? SEM_NOTICIA : n.vivo ? (n.sexo === 'F' ? 'viva' : 'vivo') : ''); };
  const paisDe = id => noDe(id)?.pais || [], unioesDe = id => noDe(id)?.unioes || [], filhosDe = id => [...new Set(unioesDe(id).flatMap(u => u.filhos))], gerDe = id => geracao.get(C(typeof id === 'number' ? 'p' + id : id)) ?? null;
  const soltosDe = id => { const eu = noDe(id), r = []; const anda = n => n.soltos.forEach(q => { if (q !== eu.id && !r.includes(q)) { r.push(q); anda(GENTE.get(q)); } }); if (eu) anda(eu); return r; };
  function irmaosDo(id) { // meio: o lado que os dois têm em comum, quando é um só
    const n = noDe(id), r = []; if (!n) return r;
    for (const f of emOrdem([...new Set(n.pais.flatMap(filhosDe))])) if (f !== n.id) {
      const comum = GENTE.get(f).pais.filter(q => n.pais.includes(q)), so = comum.length === 1 && (n.pais.length > 1 || GENTE.get(f).pais.length > 1);
      r.push({ id: f, meio: so ? (GENTE.get(comum[0]).sexo === 'F' ? 'mae' : 'pai') : null });
    }
    for (const q of soltosDe(n.id)) if (!r.some(x => x.id === q)) r.push({ id: q, meio: null });
    return r;
  }

  /* Todos os antepassados, com a distância e por onde se passa. Quem não tem pais conhecidos usa o irmão. */
  function subida(id) {
    const m = new Map([[id, { d: 0, de: null }]]);
    for (const [q, { d }] of m) for (const p of GENTE.get(q)?.pais || []) if (!m.has(p)) m.set(p, { d: d + 1, de: q });
    return m;
  }
  const trilha = (m, id) => { const r = []; for (let q = id; q; q = m.get(q).de) r.unshift(q); return r; };
  function sangue(a, b) { // { u: degraus para cima, d: para baixo, cima: [a ... comum], baixo: [comum ... b] }
    const A = subida(a), B = subida(b); let r = null; const tenta = (u, d, cima, baixo) => { if (!r || u + d < r.u + r.d) r = { u, d, cima, baixo }; };
    for (const [q, x] of A) {
      if (B.has(q)) tenta(x.d, B.get(q).d, trilha(A, q), trilha(B, q).reverse());
      if (!GENTE.get(q).pais.length) for (const s of soltosDe(q)) if (B.has(s)) tenta(x.d + 1, B.get(s).d + 1, [...trilha(A, q), null], [null, ...trilha(B, s).reverse()]);
    }
    return r;
  }
  const DESC = [['', ''], ['filho', 'filha'], ['neto', 'neta'], ['bisneto', 'bisneta'], ['trineto', 'trineta'], ['tataraneto', 'tataraneta']];
  const g2 = (id, m, f) => { const s = GENTE.get(id)?.sexo; return s === 'F' ? f : s === 'M' ? m : `${m} ou ${f}`; };
  const par2 = (id, l, i, resto) => { const x = l[i] || resto; return g2(id, x[0], x[1]); }, dO = (id, t) => `d${GENTE.get(id)?.sexo === 'F' ? 'a' : 'o'} ${t}`;
  function graus({ u, d, cima, baixo }) { // o parentesco de sangue, visto de quem está em baixo de cima[]
    const x = baixo[baixo.length - 1], up = i => par2(cima[i], GRAU, i, ['antepassado', 'antepassada']), desc = n => par2(x, DESC, n, ['descendente', 'descendente']);
    if (!u && !d) return ''; if (!d) return up(u); if (!u) return desc(d);
    if (u === 1 && d === 1) { const m = irmaosDo(cima[0]).find(y => y.id === x)?.meio; return m ? g2(x, 'meio-irmão', 'meia-irmã') : g2(x, 'irmão', 'irmã'); }
    const junto = (m, f, l) => g2(x, ...[m, f].map((s, i) => l ? `${s}-${l[i]}` : s)); // "tio-avô ou tia-avó" quando não se sabe
    if (u === 1) return junto('sobrinho', 'sobrinha', d > 2 && (DESC[d - 1] || ['descendente', 'descendente']));
    if (d === 1) return junto('tio', 'tia', u > 2 && (GRAU[u - 1] || ['antepassado', 'antepassada']));
    const k = Math.min(u, d), quem = d > u ? baixo[k] : x, primo = g2(quem, 'primo', 'prima') + (k > 2 ? ` de ${['segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo'][k - 3] || k - 1 + 'º'} grau` : '');
    return d > u ? `${desc(d - u)} ${dO(quem, primo)}` : u > d ? `${primo} ${dO(cima[u - d], up(u - d))}` : primo;
  }
  const conjuge = (id, u) => u.casados ? g2(id, 'marido', 'mulher') : g2(id, 'companheiro', 'companheira');
  /* "tia-avó", "prima", "marido da tia". Vazio para a pessoa 1. */
  function relacaoCom(id) {
    const n = noDe(id); if (!n || n.pos === 1) return '';
    if (!memoRel.has(n.id)) memoRel.set(n.id, acha(n)); return memoRel.get(n.id);
  }
  function acha(n) {
    const s = sangue('p1', n.id); if (s) return graus(s);
    let r = null; const tenta = (peso, t) => { if (!r || peso < r.peso) r = { peso, t }; };
    for (const u of n.unioes) if (u.par) { const q = u.par === 'p1' ? { u: 0, d: 0 } : sangue('p1', u.par); if (q) tenta(q.u + q.d, conjuge(n.id, u) + (q.u + q.d ? ' ' + dO(u.par, graus(q)) : '')); }
    if (r) return r.t;
    for (const b of GENTE.values()) if (!b.mesmo) for (const u of b.unioes) if (u.par && sangue(u.par, n.id)) { // a família de quem casou com alguém da família
      const q = b.pos === 1 ? { u: 0, d: 0 } : sangue('p1', b.id); if (!q || sangue('p1', u.par)) continue;
      const c = sangue(u.par, n.id), eu = b.pos === 1;
      tenta(q.u + q.d + c.u + c.d, eu && c.u === 1 && !c.d ? g2(n.id, 'sogro', 'sogra') : eu && c.u === 1 && c.d === 1 ? g2(n.id, 'cunhado', 'cunhada') : `${graus(c)} ${dO(u.par, conjuge(u.par, u))}${eu ? '' : ' ' + dO(b.id, graus(q))}`);
    }
    return r ? r.t : 'parente por casamento';
  }
  function caminhoAte(id) { // de quem está na posição 1 até a pessoa, passando por pais, filhos e casamentos
    const fim = noDe(id)?.id, de = new Map([['p1', null]]); if (!fim) return [];
    for (const q of de.keys()) { if (q === fim) break; const n = GENTE.get(q); for (const v of [...n.pais, ...n.unioes.flatMap(u => u.filhos), ...n.soltos, ...n.unioes.map(u => u.par)]) if (v && !de.has(v)) de.set(v, q); }
    if (!de.has(fim)) return []; const r = []; for (let q = fim; q; q = de.get(q)) r.unshift(q); return r;
  }

  /* ---------- endereços escritos em arquivo ---------- */
  const perto = id => [...new Set([...irmaosDo(id).map(x => x.id), ...unioesDe(id).map(u => u.par), ...filhosDe(id)])].filter(Boolean);
  function achaRef(ref) { // "p4", 4, "p4>Zulmira Jequitibá", "marcos-andiroba" ou o próprio id
    const [a, ...resto] = String(ref ?? '').split('>').map(s => s.trim()), m = /^p?\s*(\d+)$/i.exec(a), s = apelido(a);
    let id = m ? 'p' + +m[1] : GENTE.has(a) || igual.has(a) ? a : s && ['s:' + s, 'n:' + s].find(k => GENTE.has(k) || igual.has(k)); if (!id || !noDe(id)) return null; id = C(id);
    for (const t of resto) { const l = perto(id), certos = l.filter(q => som(GENTE.get(q).nome) === som(t)), r = certos.length ? certos : l.filter(q => som(GENTE.get(q).nome).startsWith(som(t) + ' ')); if (r.length !== 1) return null; id = r[0]; }
    return id;
  }
  function refDe(id) { // o nome é melhor que o número: continua certo se alguém mudar a ordem da lista
    const n = noDe(id); if (!n) return null; if (n.pos) return n.id; if (/^[sn]:[^/]+$/.test(n.id)) return FAM.sem_vivos ? n.id : n.id.slice(2);
    const dono = n.id.includes('/') ? n.id.slice(0, n.id.lastIndexOf('/')) : 'p' + n.id.split(':')[0], r = `${refDe(dono)}>${n.nome}`;
    return n.nome !== ESCONDIDO && achaRef(r) === n.id ? r : n.id;
  }

  /* ---------- a ficha de quem não é antepassado ---------- */
  const antepassadoDe = id => [...caminhoAte(id)].reverse().map(q => GENTE.get(q).pos).find(Boolean) || 1; // o mais perto da pessoa, que fica aceso na árvore
  function abreGente(id, op = {}) {
    const n = noDe(id); if (!n) return; if (visor.open) visor.close();
    if (n.pos) { abrePessoa(n.pos, op); return; }
    if (/^\d+:p?\d+$/.test(n.id) && doIrm(n.id)) { abreIrmao(n.id, op); return; }
    const pos = antepassadoDe(n.id); estado.sel = pos; estado.irm = null; estado.gente = n.id; abrePainel(htmlFicha(n), pos, op); if (estado.aba === 'arvore') { acende(atual(), 0); traz(atual(), pos, false); }
  }
  $('#painel').addEventListener('click', e => { const b = e.target.closest('[data-gente]'); if (b) { e.preventDefault(); abreGente(b.dataset.gente); } });

  /* Os nomes de quem está vivo entre os parentes de lado também saem dos textos, em qualquer profundidade */
  function escondeTambem() {
    const L = '\\p{L}', rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), lim = x => new RegExp(`(?<!${L})${x}(?!${L})`, 'gu'), lig = /^(d[aeo]s?|e)$/, formas = s => { const t = s.replace(/["“][^"”]*["”]/g, ' '), m = /(\S+)\s*\(\s*ou\s+([^)]+)\)/i.exec(t); return [s, ...(m ? [t.replace(m[0], m[1]), t.replace(m[0], m[2])] : [t])].map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean); };
    const vivos = new Map(), ditos = new Set(), mortos = new Set(), poe = x => formas(x.nome).forEach(n => { if (!x.vivo) { mortos.add(n); return; } vivos.set(n, x.sexo); if (!x.sem_noticia && !x.semNoticia) ditos.add(n); });
    const outros = x => { if (x.outros_nomes && x.vivo) for (const nome of x.outros_nomes) poe({ ...x, nome }); else if (x.outros_nomes) x.outros_nomes.flatMap(n => [n, ...formas(n.replace(/\((?!\s*ou\s)[^)]*\)/gi, ' '))]).forEach(n => mortos.add(n)); // "(como o cartório escrevia)" não é nome
      for (const k of ['irmaos', 'pares', 'filhos', 'irmaos_e_filhos', 'outro_lado']) (x[k] || []).forEach(y => { poe(y); outros(y); }); };
    for (const x of [...INTEIRA.pessoas, ...(INTEIRA.parentes || [])]) { if (x.nome && !x.mesmo_que) poe(x); outros(x); } // sempre a família inteira: num lado só, os textos ainda podem citar quem ficou de fora
    D.pessoas.forEach(outros); (D.parentes || []).forEach(outros); for (const n of GENTE.values()) poe(n); vivos.delete(ESCONDIDO);
    const lugares = D.lugares.flatMap(l => [l.nome, l.regiao]).filter(Boolean), primeiros = new Set([...[...mortos].map(n => n.split(' ')[0]), ...lugares.filter(n => !n.includes(' '))]);
    const fortes = n => n.split(' ').slice(1).filter(w => !lig.test(w)), resto = n => fortes(n).map(rx), todos = [...new Set([...vivos.keys()].flatMap(resto))].join('|'), art = '(?:([OAoa]|[Uu]ma?|[dn][oa]|pel[oa]|ao|à) )?', r = [];
    for (const n of [...vivos.keys()].sort((a, b) => b.length - a.length)) {
      const [w] = n.split(' '), sexo = vivos.get(n), so = !primeiros.has(w), l = so ? todos : resto(n).join('|');
      r.push([lim(art + `(${rx(n)})`), sexo, n.includes(' '), n.includes(' ') && ditos.has(n)]); if (so || l) r.push([lim(art + `(?<!(?:São|Santa|Santo|S\\.|Senhora) )(${rx(w)}${l ? `(?: (?:(?:d[aeo]s?|e) )?(?:${l}))${so ? '*' : '+'}` : ''})`), sexo]);
    }
    const fixos = [...new Set([...[...mortos].flatMap(n => [n, n.split(' ').slice(0, 2).join(' ')]), ...lugares.filter(n => n.includes(' '))])].filter(Boolean).sort((a, b) => b.length - a.length).map(rx);
    /* É o nome de outra pessoa quando soa igual ao de quem já morreu, ou quando vem com um sobrenome que nenhum vivo tem */
    const soa = n => n.split(/\s+/).filter(w => !lig.test(w)).map(comoSoa).filter(Boolean).join(' '), nomes = l => new Set([...l].map(soa).filter(s => s.includes(' '))), dosMortos = nomes(mortos), dosVivos = nomes(vivos.keys());
    const naoServe = new Set([...[...vivos.keys()].flatMap(fortes), ...lugares.flatMap(n => n.split(' '))].map(comoSoa)), sobrenomes = new Set([...mortos, ...D.documentos.flatMap(d => (d.papeis || []).map(x => x.nome).filter(Boolean))].flatMap(fortes).map(comoSoa)), MAIS = /^\s+(d[aeo]s?\s+)?(\p{Lu}[\p{L}\d'’-]+)/u;
    TROCAS.outro = (s, de, ate) => {
      let fim = ate, m; while ((m = MAIS.exec(s.slice(fim)))) fim += m[0].length; const k = soa(s.slice(de, fim)); if (!dosVivos.has(k) && [...dosMortos].some(x => k === x || k.startsWith(x + ' '))) return true;
      m = MAIS.exec(s.slice(ate)); if (!m) return false; const w = comoSoa(m[2]); return !naoServe.has(w) && (!!m[1] || sobrenomes.has(w));
    };
    let velhos = null; const ano = v => +(/\d{4}/.exec(v ?? '') || [])[0] || 0, antigo = a => a > 0 && a <= LIMITE; // só na primeira vez que os nomes se escondem: são todos os papéis
    TROCAS.velhos = () => velhos ||= [...new Set([...D.documentos.filter(d => antigo(ano(d.ano))).flatMap(d => [d.titulo, d.transcricao, ...(d.papeis || []).flatMap(x => [x.nome, x.papel])]), ...D.pessoas.flatMap(p => (p.fatos || []).filter(f => antigo(ano(f.ano))).map(f => f.texto)),
      ...(D.historias || []).flatMap(h => { let parte = 0; return h.blocos.flatMap(b => { if (b.t === 'cap') parte = ano(b.data) || parte; return b.t === 'cita' && antigo(b.doc ? ano(DOCS.get(b.doc)?.ano) : parte) ? b.x : b.t === 'linha' ? b.l.filter(x => antigo(ano(x.data))).map(x => x.x) : []; }); })])]
      .filter(Boolean).map(s => aspas(String(s))).filter(s => trocaVivos(s) !== s).map(s => s.toLowerCase()).sort((a, b) => b.length - a.length);
    TROCAS.r = r; TROCAS.fixos = fixos.length ? lim(`(?:${fixos.join('|')})`) : null;
  }

  /* Refaz tudo quando alguém é anotado. Devolve quantas pessoas a família tem, e quem não achou lugar. */
  function religa(lista = ANOTADOS) {
    ANOTADOS = Array.isArray(lista) ? lista : lista?.parentes || []; monta(ANOTADOS); escondeTambem();
    const perdidos = ANOTADOS.filter(x => !GENTE.has('n:' + apelido(x?.slug || x?.nome)) && !GENTE.has('s:' + apelido(x?.slug || x?.nome)));
    document.dispatchEvent(new Event('gente')); return { gente: [...GENTE.values()].filter(n => !n.mesmo).length, perdidos };
  }
  religa();
  return { noDe, nomeDe, anosDe, paisDe, unioesDe, filhosDe, irmaosDo, relacaoCom, caminhoAte, antepassadoDe, gerDe, abreGente, religa, refDe, achaRef, fichaDe };
})();
