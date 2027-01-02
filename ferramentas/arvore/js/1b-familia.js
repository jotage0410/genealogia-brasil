/* A família inteira num lugar só: quem é filho de quem, quem casou com quem, e os parentes de lado.
   GENTE: Map(id -> no). Uma pessoa, um nó, mesmo que ela apareça em três fichas.
   no = { id, pos, nome, sexo, vivo, semNoticia, anos, nivel, nasc, morte, nota, por_que, docs, ramo, novo, pais:[id], soltos:[id], outros:[id], deQuem, mesmo,
          unioes:[{ par:id|null, ordem, ano, texto, data, lugar, nivel, casados, filhos:[id] }] }
   Os endereços (id) são os mesmos do monta.py:
     p8 posição 8 | 8:3 irmão dela | 8:p0 outro par | 8:f0 outro filho | 8:3/0 filho do irmão | 8:3/p0 par dele | 8:e2 veio de irmaos_e_filhos
     s:slug veio de parentes.json | n:slug foi anotado na página
   soltos: irmãos de quem ainda não se sabe os pais. outros: quem foi escrito em irmaos com um rel que não é de irmão ("primo", "parente a confirmar"), e deQuem é o caminho de volta: { id, rel, tipo }. rel já vem sem o nome de quem está escondido; tipo é só a palavra ("primo"). mesmo: esta posição é a mesma pessoa de outra (implexo). Ao contar gente, pule quem tem mesmo.
   semNoticia: ninguém disse que vive, só não se achou a morte. Vem com vivo: true, para ficar protegido, mas a página não diz que está vivo.
   casados: há notícia do casamento. Sem ela, só se sabe que tiveram filhos.
   fichaDe(id): a ficha como está no arquivo, com tudo que ela tem. De quem está vivo vem vazia.
   Montada com --com-vivos, a página também tem as datas, a nota e os papéis de quem está vivo. Com "Esconder vivos" ligado, eles voltam a vir vazios (omite, em js/1-base.js).

   Anotar na página: religa(lista) recebe a lista inteira de quem foi anotado, no formato de dados/parentes.json, e refaz tudo.
   Quem desenha ouve document.addEventListener('gente', ...). refDe(id) dá o endereço que se escreve no arquivo, e achaRef(texto) faz o contrário. */
const GENTE = new Map();
let ANOTADOS = [];
const { noDe, nomeDe, anosDe, paisDe, unioesDe, filhosDe, irmaosDo, relacaoCom, entre, eramParentes, caminhoAte, antepassadoDe, gerDe, abreGente, religa, refDe, achaRef, fichaDe, outrosDe, avulsosDe, htmlCivis, jaMorreu, nascimentoDe } = (() => {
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
  let ligas, uni, outr;
  function poe(id, x, r) {
    if (x.mesmo_que && !ePos(id)) { igual.set(id, typeof x.mesmo_que === 'number' ? 'p' + x.mesmo_que : x.mesmo_que); return; }
    crus.set(id, x); const viva = !!x.vivo;
    const no = { id, pos: ePos(id) ? +id.slice(1) : null, nome: x.nome, sexo: x.sexo || null, vivo: viva, semNoticia: viva && !!x.sem_noticia, nivel: eNivel(x.nivel) ? x.nivel : 'certo', ramo: r, novo: !!x.novo, pais: [], soltos: [], outros: [], deQuem: null, mesmo: null, unioes: [] };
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
    if (!pos) { fichas(x.irmaos).forEach((y, i) => { const k = `${id}/i${i}`; poe(k, y, r); if (outroParente(y)) outr.push([k, id, y]); else uni.push([k, [], id]); desce(k, y, r); }); return; }
    const eu = +C(id).slice(1), pais = [2 * eu, 2 * eu + 1].filter(q => PES.has(q) && !FORA.has(q));
    fichas(x.irmaos).forEach((y, i) => {
      const k = `${pos}:${i}`; if (outroParente(y)) { poe(k, y, r); outr.push([k, id, y]); desce(k, y, r); return; }
      const meus = pais.filter(q => !y.lado || (y.lado === 'mae') === !!(q % 2)).map(q => 'p' + q);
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
    GENTE.clear(); igual.clear(); geracao.clear(); memoRel.clear(); crus.clear(); ligas = []; uni = []; outr = [];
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
      const c = C(id), v = c !== id && GENTE.get(c); if (v) Object.assign(no, { mesmo: c, pais: v.pais, unioes: v.unioes, soltos: v.soltos, outros: v.outros, deQuem: v.deQuem });
    }
  }

  /* Dos pares e filhos escritos para pais e casamentos de cada um */
  function liga() {
    const casais = new Map(), chave = (a, b) => b ? [a, b].sort().join('+') : a + '+?';
    const casal = (a, b) => { const k = chave(a, b); if (!casais.has(k)) casais.set(k, { a, b, filhos: [], ordem: {} }); return casais.get(k); };
    for (const n of GENTE.values()) { n.pais = []; n.unioes = []; n.soltos = []; n.outros = []; n.deQuem = null; }
    for (const [f, pais, solto] of uni) {
      const n = GENTE.get(C(f)); if (!n) continue;
      for (const q of pais) { const c = q && C(q); if (c && c !== n.id && GENTE.has(c) && n.pais.length < 2) soma(n.pais, c); }
      const s = solto && GENTE.get(C(solto)); if (s && s !== n) { soma(n.soltos, s.id); soma(s.soltos, n.id); }
    }
    for (const [f, dono, y] of outr) { // rel é o que a família escreveu, e pode citar gente viva. De quem está escondido vai só a palavra do parentesco: "primo, nascido em 1980" vira "primo"
      const n = GENTE.get(C(f)), h = GENTE.get(C(dono)); if (n && h && n !== h && !n.deQuem) { soma(h.outros, n.id); const tipo = outroParente(y); n.deQuem = { id: h.id, tipo, get rel() { return omite(n) ? tipo : troca(y.rel).trim(); } }; }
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
      const viz = [...n.pais.map(q => [q, 1]), ...[...n.soltos, ...n.outros, n.deQuem?.id].map(q => [q, 0]), ...n.unioes.flatMap(u => [[u.par, 0], ...u.filhos.map(f => [f, -1])])];
      for (const [q, d] of viz) {
        const m = GENTE.get(q); if (!m) continue;
        m.ramo ??= n.pos && d < 0 ? ramo(n.pos >>> 1 || 1) : n.ramo;
        if (!geracao.has(q)) { geracao.set(q, geracao.get(n.id) + d); fila.push(m); }
      }
    }
    for (const n of GENTE.values()) n.ramo ??= 0;
  }

  /* ---------- quem foi anotado aqui na página ---------- */
  // As datas e a notícia da morte, lidas como no monta.py. Só o verbo: Morretes, Morrinhos e Morro do Chapéu são cidades
  const MORTE = /\bmorr(?:e|eu|em|er|era|eram|endo|ia|iam|id[oa]s?)(?!\p{L})|\bfalec|óbito|\bfoi (?:enterrad|sepultad)|†/iu, SEM = /não (?:se sabe|sabemos|há notícia)|sem notícia|se (?:já )?morreu|não (?:morreu|faleceu)/i;
  // A morte de um parente, escrita na nota de outra pessoa: "citada no óbito do pai", "a mãe faleceu em 2001". A mesma lista do monta.py
  const PAR = '(?:pais?|mãe|padrasto|madrasta|marido|mulher|espos[oa]|av[ôóo]s?|filh[oa]s?|irm(?:ão|ãos|ã|ãs)|net[oa]s?|ti[oa]s?|sogr[oa]s?)', INI = '(?<![\\p{L}\\d])', FIM = '(?![\\p{L}\\d])';
  const DE_PARENTE = new RegExp([`${INI}(?:óbitos?|falecimento) d(?:[oa]s?|e)(?: (?:seus?|suas?))? ${PAR}${FIM}`, `${INI}(?:[oa]s?|seus?|suas?) ${PAR} (?:já )?(?:morr(?:e|eu|em|era|eram)|falec(?:e|eu|em|era|eram)|foi (?:enterrad|sepultad)[oa])${FIM}`,
    `${INI}(?:morr(?:e|eu|eram)|falec(?:e|eu|eram)) (?:[oa]s?|seus?|suas?) ${PAR}${FIM}`, `${INI}${PAR} d[oa]s? falecid[oa]s?${FIM}`].join('|'), 'giu');
  const CITADO = /(?<![\p{L}\d])(?:citad[oa]|nomead[oa]|declar(?:ou|ante)|testemunha)(?![\p{L}\d])[^.;]*?(?<![\p{L}\d])óbito d(?:[oa]s?|e) ([\p{L}\d]+)/giu;
  const soADela = (x, t) => { const nome = String(x.nome || '').toLowerCase().match(/[\p{L}\d]+/gu) || []; return t.replace(CITADO, (m, q) => nome.includes(q.toLowerCase()) ? m : ' ').replace(DE_PARENTE, ' '); };
  const VIDA_NA_NOTA = /^(?:cerca de )?(?:\d{1,2}\/\d{1,2}\/\d{4} (?:a|até) \d{1,2}\/\d{1,2}\/\d{4}(?!\d)|\d{4} (?:a|até) \d{4}[^\p{L}\d]*$)/u; // "14/08/1936 a 09/11/1996, no Rio"
  const ABERTA = /^[^\p{L}\d]*(?:(?:nasceu|nascid[oa]|batizad[oa]|registrad[oa])\s+)?(?:depois de|após|a partir de)\s/iu, ENTRE = /^[^\p{L}\d]*(?:(?:nasceu|nascid[oa]|batizad[oa]|registrad[oa])\s+)?entre\s.*?(?<!\d)(\d{4})(?!\d).*?(?<!\d)(\d{4})(?!\d)/iu;
  const OU = /^[^\p{L}\d]*(?:(?:nasceu|nascid[oa]|batizad[oa]|registrad[oa])\s+)?(?:em )?(?:(?:cerca|por volta) de )?(?:\d{1,2}\/){0,2}(\d{4})\s+ou\s+(?:\d{1,2}\/){0,2}(\d{4})(?!\d)/iu, DECADA = /^[^\p{L}\d]*(?:(?:nasceu|nascid[oa]|batizad[oa]|registrad[oa])\s+)?(?:na )?d[ée]cada de (\d{3})0(?!\d)/iu;
  const escrita = v => String(v?.texto ?? v?.ano ?? (typeof v === 'object' ? '' : v) ?? '');
  /* Em "entre 1900 e 1950" e em "1900 ou 1950" vale 1950. Em "década de 1910" vale 1919. "Depois de 1900" não tem limite: não prova que a pessoa já morreu */
  const limites = (...l) => { const a = /(?<!\d)\d{4}(?!\d)/, t = l.find(t => a.test(t || '')) || '', m = ENTRE.exec(t) || OU.exec(t), d = DECADA.exec(t); return ABERTA.test(t) ? { apos: +a.exec(t)[0] } : { ate: m ? Math.max(+m[1], +m[2]) : d && +(d[1] + '9') }; };
  /* ano: o último em que pode ter nascido. apos: nasceu depois dele, e não se sabe até quando */
  const nascimentoDe = x => { const { ate, apos } = limites(escrita(x.nasc), x.anos, x.nota); return apos ? { ano: null, apos } : { ano: ate || x.nasc?.ano || +(/\d{4}/.exec(escrita(x.nasc)) || [])[0] || nasceu({ anos: x.anos }) || nasceu({ anos: x.nota }), apos: null }; };
  /* Uma faixa de anos só vale como nascimento e morte em "anos", ou quando a nota começa por ela. "Morou lá de 1975 a 1990" não diz que alguém morreu */
  const jaMorreu = x => {
    const t = [x.anos, x.nota].filter(Boolean).join('; '), m = escrita(x.morte); if (x.morte?.ano || m && !SEM.test(m)) return true;
    return !SEM.test(t) && (MORTE.test(soADela(x, t)) || MORTE.test(x.anos || '') || /\d{4}\s*(?:a|até|-|\u2013)\s*\d{4}/.test(String(x.anos || '').replace(/\b(?:citad[oa]s?|entre)\b[^,;.]*/gi, '')) || VIDA_NA_NOTA.test(x.nota || ''));
  };
  const morreuAte = n => { // o último ano em que pode ter morrido
    const t = escrita(n.morte), ano = n.morte?.ano || !SEM.test(t) && +(/(?<!\d)\d{4}(?!\d)/.exec(t) || [])[0]; if (!ano) return +(/\d{4}\s*(?:a|até|-)\s*(\d{4})/.exec(n.anos || '') || [])[1] || null;
    const { ate, apos } = limites(t.replace(/^(?:morreu|faleceu|(?:foi )?(?:falecid|sepultad|enterrad)[oa])\s+/i, '')); return apos ? null : ate || ano; // de um antepassado, a data pode vir só no texto
  };
  const ateQuando = (n, v = new Set()) => { if (v.has(n)) return Infinity; v.add(n); return nascimentoDe({ nasc: n.nasc, anos: n.anos }).ano || Math.min(...n.unioes.map(u => (u.ano || Infinity) - 14), ...n.unioes.flatMap(u => u.filhos).map(f => ateQuando(GENTE.get(f), v) - 12)); }; // o último ano em que pode ter nascido
  function pareceVivo(x, g, n) { // a mesma regra do monta.py: 'sim' se foi dito, 'talvez' se não há notícia da morte e podia estar viva
    if (x.vivo) return 'sim'; if (jaMorreu(x)) return '';
    const { ano, apos } = nascimentoDe(x); if (ano || apos > LIMITE) return (ano || apos) > LIMITE ? 'talvez' : '';
    const pais = n.pais.map(q => GENTE.get(q)).map(q => (morreuAte(q) || Infinity) + (q.sexo !== 'F')); if (Math.min(ateQuando(n), ...pais) <= LIMITE) return ''; // teve filho, casou ou perdeu o pai há tempo demais
    const a = !apos && +(/\d{4}/.exec([x.anos, x.nota].filter(Boolean).join('; ')) || [])[0]; return a ? a > LIMITE ? 'talvez' : '' : g <= 2 ? 'talvez' : '';
  }
  const quando = v => { const t = escrita(v); return t ? { texto: t, ano: v.ano || +(/(?<!\d)\d{4}(?!\d)/.exec(t) || [])[0] || null, lugar: v.lugar || null } : null; };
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
  /* Os outros nomes que a página pode mostrar. O que termina em "(de casada, desde 1890)" é o nome de antes ou de depois do casamento: vale também para quem está vivo */
  const CIVIL = /^(.*\S)\s*\(((?:de )?(?:casad|solteir)[oa]\b[^)]*)\)\s*$/i;
  const outrosDe = id => { const n = noDe(id), l = n && crus.get(n.id)?.outros_nomes; return !Array.isArray(l) || n.vivo && estado.esconder ? [] : l.map(String).filter(s => !omite(n) || CIVIL.test(s)); };
  const avulsosDe = id => outrosDe(id).filter(s => !CIVIL.test(s));
  const htmlCivis = id => outrosDe(id).map(s => CIVIL.exec(s)).filter(Boolean).map(([, nm, q]) => `<p class="civil">${T(maiuscula(/^de /i.test(q) ? q : 'de ' + q))}: <b>${T(nm)}</b></p>`).join('');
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
    const k = n.id + (estado.esconder ? ' escondido' : ''); if (!memoRel.has(k)) memoRel.set(k, acha(n)); return memoRel.get(k); // o rel que a família escreveu muda quando os nomes se escondem
  }
  /* O parentesco que a família escreveu, sem inventar grau: "primo do bisavô", "filha do primo do bisavô" */
  const escrito = o => { const { rel } = GENTE.get(o).deQuem; return rel[0].toLowerCase() + rel.slice(1).replace(/[.\s]+$/, ''); };
  function doOutro(n, o) {
    const { id } = GENTE.get(o).deQuem, base = escrito(o) + (id === 'p1' ? '' : ' ' + dO(id, relacaoCom(id))), s = sangue(o, n.id);
    if (s) return s.u || s.d ? `${graus(s)} ${dO(o, base)}` : base;
    for (const u of n.unioes) { const q = u.par && sangue(o, u.par); if (q) return `${conjuge(n.id, u)} ${q.u || q.d ? `${dO(u.par, graus(q))} ` : ''}${dO(o, base)}`; }
    return '';
  }
  function acha(n) {
    const s = sangue('p1', n.id); if (s) return graus(s);
    let r = null; const tenta = (peso, t) => { if (!r || peso < r.peso) r = { peso, t }; };
    for (const u of n.unioes) if (u.par) { const q = u.par === 'p1' ? { u: 0, d: 0 } : sangue('p1', u.par); if (q) tenta(q.u + q.d, conjuge(n.id, u) + (q.u + q.d ? ' ' + dO(u.par, graus(q)) : '')); }
    if (r) return r.t;
    const o = caminhoAte(n.id).findLast(q => GENTE.get(q).deQuem && !sangue('p1', q)), deO = o && doOutro(n, o); if (deO) return deO;
    for (const b of GENTE.values()) if (!b.mesmo) for (const u of b.unioes) if (u.par && sangue(u.par, n.id)) { // a família de quem casou com alguém da família
      const q = b.pos === 1 ? { u: 0, d: 0 } : sangue('p1', b.id); if (!q || sangue('p1', u.par)) continue;
      const c = sangue(u.par, n.id), eu = b.pos === 1;
      tenta(q.u + q.d + c.u + c.d, eu && c.u === 1 && !c.d ? g2(n.id, 'sogro', 'sogra') : eu && c.u === 1 && c.d === 1 ? g2(n.id, 'cunhado', 'cunhada') : `${graus(c)} ${dO(u.par, conjuge(u.par, u))}${eu ? '' : ' ' + dO(b.id, graus(q))}`);
    }
    return r ? r.t : 'parente por casamento';
  }
  /* O que b é de a, sejam quem forem: { t: "tia-avó", via: [a ... b], comum: [os antepassados que os dois têm] }. null quando nem um casamento, nem o "primo" que a família escreveu, liga os dois direto. */
  const entre = (a, b) => porLaco(a, b) || peloEscrito(a, b);
  function porLaco(a, b) {
    const x = noDe(a), y = noDe(b); if (!x || !y || x === y) return null;
    const via = s => [...s.cima, ...s.baixo.slice(1)].filter(Boolean), s = sangue(x.id, y.id);
    if (s) { // o casal de cima: os pais que o último de cada lado têm em comum
      const p = s.cima.at(-2), q = s.baixo[1], casal = p && q ? GENTE.get(p).pais.filter(k => GENTE.get(q).pais.includes(k)) : [];
      return { t: graus(s), via: via(s), comum: casal.length ? casal : s.u && s.d ? s.cima.slice(-1).filter(Boolean) : [] };
    }
    let r = null; const tenta = (peso, t, l) => { if (!r || peso < r.peso) r = { peso, t, via: l, comum: [] }; };
    for (const u of y.unioes) if (u.par === x.id) return { t: conjuge(y.id, u), via: [x.id, y.id], comum: [] };
      else { const q = u.par && sangue(x.id, u.par); if (q) tenta(q.u + q.d, `${conjuge(y.id, u)} ${dO(u.par, graus(q))}`, [...via(q), y.id]); }
    for (const u of x.unioes) { const q = u.par && sangue(u.par, y.id); if (q) tenta(q.u + q.d, q.u === 1 && !q.d ? g2(y.id, 'sogro', 'sogra') : q.u === 1 && q.d === 1 ? g2(y.id, 'cunhado', 'cunhada') : !q.u && q.d === 1 ? g2(y.id, 'enteado', 'enteada') : `${graus(q)} ${dO(u.par, conjuge(u.par, u))}`, [x.id, ...via(q)]); }
    return r;
  }
  /* O casal que já era da mesma família, da linha direta aos primos distantes. curto: "primos", "tio e sobrinha" ou "parentes". diz: a frase inteira. firme: cada passo tem registro ou é certeza. null se a árvore não mostra sangue em comum */
  function eramParentes(a, b) {
    let x = noDe(a), y = noDe(b); if (!x || !y || x === y || !sangue(x.id, y.id)) return null; if (x.sexo === 'F' && y.sexo === 'M') [x, y] = [y, x];
    const r = porLaco(x.id, y.id), t = [porLaco(y.id, x.id).t, r.t], X = nomeDe(x.id), Y = nomeDe(y.id), vivos = x.vivo && y.vivo, firme = r.via.every(q => { const n = GENTE.get(q); return n.vivo || n.pos === 1 || FORCA[n.nivel] === 4; });
    const par = [[/^meio-irmão$|^meia-irmã$/, 'meio-irmãos'], [/^irm(ão|ã)$/, 'irmãos'], [/^prim[oa]( de .* grau)?$/, 'primos']].find(([rx]) => t.every(z => rx.test(z))), grauP = par && /^prim/.test(t[0]) ? t[0].replace(/^prim[oa]/, '') : '';
    const curto = par ? par[1] + grauP : t.some(z => / d[oa] | ou /.test(z)) ? 'parentes' : (/^(sobrinh|filh|net|bisnet|trinet|tataranet|descend)/.test(t[0]) ? [...t].reverse() : t).join(' e '); // o mais velho primeiro
    return { curto, diz: curto === 'parentes' ? `${X} ${vivos ? 'é' : 'era'} ${t[0]} de ${Y}.` : `${vivos ? 'São' : 'Eram'} ${curto}.`, comum: r.comum, firme };
  }
  /* Um dos dois, ou alguém ligado a ele, foi escrito como "primo" ou "parente a confirmar" de uma ficha. Passa por ali com as palavras da família: "primo do bisavô" e, na volta, "bisneta do primo" */
  const VOLTA = { pri: ['primo', 'prima'], tio: ['sobrinho', 'sobrinha'], tia: ['sobrinho', 'sobrinha'], sob: ['tio', 'tia'], cun: ['cunhado', 'cunhada'], con: ['concunhado', 'concunhada'], par: ['parente', 'parente'] };
  function peloEscrito(a, b) {
    const x = noDe(a), y = noDe(b); let r = null; if (!x || !y || x === y) return r;
    const passo = (de, palavra, ate) => { // de: do lado de x. ate: do lado de y
      const p = de === x ? { via: [x.id] } : porLaco(x.id, de.id), q = ate === y ? { via: [y.id] } : porLaco(ate.id, y.id); if (!p || !q) return; const via = [...p.via, ...q.via]; if (r && via.length >= r.via.length) return;
      const t = q.t ? `${q.t} ${dO(ate.id, palavra)}` : palavra; r = { t: p.t ? `${t} ${dO(de.id, p.t)}` : t, via, comum: [] };
    };
    for (const o of GENTE.values()) if (o.deQuem && !o.mesmo) {
      const h = GENTE.get(o.deQuem.id); passo(h, escrito(o.id), o); passo(o, g2(h.id, ...VOLTA[o.deQuem.tipo.slice(0, 3)]), h);
    }
    return r;
  }
  function caminhoAte(id) { // de quem está na posição 1 até a pessoa, passando por pais, filhos e casamentos
    const fim = noDe(id)?.id, de = new Map([['p1', null]]); if (!fim) return [];
    for (const q of de.keys()) { if (q === fim) break; const n = GENTE.get(q); for (const v of [...n.pais, ...n.unioes.flatMap(u => u.filhos), ...n.soltos, ...n.unioes.map(u => u.par), ...n.outros, n.deQuem?.id]) if (v && !de.has(v)) de.set(v, q); }
    if (!de.has(fim)) return []; const r = []; for (let q = fim; q; q = de.get(q)) r.unshift(q); return r;
  }

  /* ---------- endereços escritos em arquivo ---------- */
  const perto = id => [...new Set([...irmaosDo(id).map(x => x.id), ...unioesDe(id).map(u => u.par), ...filhosDe(id), ...noDe(id).outros])].filter(Boolean);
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
    const outros = x => { if (x.outros_nomes && x.vivo) for (const nome of x.outros_nomes.flatMap(n => [n, n.replace(/\((?!\s*ou\s)[^)]*\)/gi, ' ').trim()])) poe({ ...x, nome }); else if (x.outros_nomes) x.outros_nomes.flatMap(n => [n, ...formas(n.replace(/\((?!\s*ou\s)[^)]*\)/gi, ' '))]).forEach(n => mortos.add(n)); // "(como o cartório escrevia)" não é nome
      for (const k of ['irmaos', 'pares', 'filhos', 'irmaos_e_filhos', 'outro_lado']) (x[k] || []).forEach(y => { poe(y); outros(y); }); };
    for (const x of [...INTEIRA.pessoas, ...(INTEIRA.parentes || [])]) { if (x.nome && !x.mesmo_que) poe(x); outros(x); } // sempre a família inteira: num lado só, os textos ainda podem citar quem ficou de fora
    D.pessoas.forEach(outros); (D.parentes || []).forEach(outros); for (const n of GENTE.values()) poe(n); vivos.delete(ESCONDIDO);
    const lugares = D.lugares.flatMap(l => [l.nome, l.regiao]).filter(Boolean), primeiros = new Set([...[...mortos].map(n => n.split(' ')[0]), ...lugares.filter(n => !n.includes(' '))]);
    const fortes = n => n.split(' ').slice(1).filter(w => !lig.test(w)), resto = n => fortes(n).map(rx), todos = [...new Set([...vivos.keys()].flatMap(resto))].join('|'), art = '(?:([OAoa]|[Uu]ma?|[dn][oa]|pel[oa]|ao|à) )?', r = [];
    for (const n of [...vivos.keys()].sort((a, b) => b.length - a.length)) {
      const [w] = n.split(' '), sexo = vivos.get(n), so = !primeiros.has(w), l = so ? todos : resto(n).join('|');
      r.push([lim(art + `(${rx(n)})`), sexo, n.includes(' '), n.includes(' ') && ditos.has(n)]); if (so || l) r.push([lim(art + `(?<!(?:São|Santa|Santo|S\\.|Senhora) )(${rx(w)}${l ? `(?: (?:(?:d[aeo]s?|e) )?(?:${l}))${so ? '*' : '+'}` : ''})`), sexo]);
    }
    const fixos = [...new Set([...[...mortos].flatMap(n => [n, n.split(' ').slice(0, 2).join(' ')]), ...lugares.filter(n => n.includes(' ')), ...(FAM.outras_pessoas || [])])].filter(Boolean).sort((a, b) => b.length - a.length).map(rx);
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
  return { noDe, nomeDe, anosDe, paisDe, unioesDe, filhosDe, irmaosDo, relacaoCom, entre, eramParentes, caminhoAte, antepassadoDe, gerDe, abreGente, religa, refDe, achaRef, fichaDe, outrosDe, avulsosDe, htmlCivis, jaMorreu, nascimentoDe };
})();
