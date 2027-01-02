/* Datas: a vida de cada pessoa é uma barra deitada sobre uma régua de anos, e um relógio que faz os anos andarem.
   Regra de ouro: só é "vivo com certeza" o trecho entre duas provas de vida. Citação não prova vida, e depois da morte
   não conta. O que falta fica com cara de falta: a barra clareia até sumir. */

/* Solta com a velocidade do dedo: acha onde aquilo pararia sozinho e escolhe a mola que chega lá sem emenda. `certo` acerta o ponto final. */
function arremessa(m, v, lo, hi, certo = x => x, freio = .997) {
  if (calmo()) v = 0;
  const fim = Math.max(lo, Math.min(hi, certo(m.valor + projeta(v, freio)))), d = fim - m.valor, w = d * v > 0 ? Math.max(1000 * (1 - freio) / freio, Math.min(18, v / d)) : 15;
  m.vai(fim, { velocidade: v, resposta: 2 * Math.PI / w });
}

/* O relógio dos anos, um só para as Datas e o Mapa. `anos` já é a função que escreve os anos de uma pessoa: o relógio mora nela.
     anos.ano                o ano de agora, inteiro (anos.t: com a fração, para desenhar liso)
     anos.toca(ritmo)        começa a andar. Na primeira vez, e no fim, volta ao começo da família. ritmo: o que anos.compasso() devolve
     anos.compasso(de, ate, peso)   reparte uns 40 segundos entre os anos: peso(ano) maior, mais tempo na tela
     anos.pausa()            para. Tocar em qualquer lugar da tela também para, menos no que tiver data-anos
     anos.poe(1888)          vai para o ano na hora (anos.vai(1888): vai deslizando)
     anos.aoMudar(f)         f(ano, anos) a cada ano novo, e quando começa ou para. Devolve a função que desliga.
                             Com { fino: true }, chama a cada quadro. anos.tocando, anos.velocidade (1, 2, 4 ou .5), anos.min e anos.max */
{
  const HOJE = new Date().getFullYear(), TOQUES = ['pointerdown', 'wheel', 'keydown'];
  /* A data mais antiga que se conhece: nos fatos, nos papéis e no texto dos anos de qualquer pessoa ("1870 a 1950") */
  const acha = () => Math.min(HOJE - 60, ...[...D.pessoas.flatMap(p => [p.nasc?.ano, p.morte?.ano, ...(p.fatos || []).map(f => f.ano)]), ...D.documentos.map(d => d.ano), ...[...GENTE.values()].flatMap(n => n.vivo ? [] : [n.nasc?.ano, n.morte?.ano, ...(String(n.anos || '').match(/(?<!\d)\d{4}(?!\d)/g) || []).map(Number)])].filter(a => a > 1000));
  // a régua começa um pouco antes da data mais antiga; o primeiro ano marcado é o da Abolição, se a família já aparece antes dela
  const comecaEm = v => Math.floor((v - 25) / 10) * 10; let VELHO = acha(), MIN = comecaEm(VELHO);
  document.addEventListener('gente', () => { VELHO = acha(); MIN = comecaEm(VELHO); }); // alguém mais antigo foi anotado na página
  const FIM = HOJE + .5, ouve = new Set(), prende = t => Math.max(MIN + .5, Math.min(FIM, t));
  let tocando = false, mexido = false, dito = '', velocidade = 1, cru = 0, base = 0, ini = 0, ritmo = null;
  const m = new Mola({ valor: (VELHO < 1880 ? 1888 : Math.min(HOJE, VELHO + 40)) + .5, aoMudar: () => avisa() }), ano = () => Math.floor(prende(m.valor));
  function avisa() { const d = ano() + '|' + tocando, novo = d !== dito; dito = d; for (const o of [...ouve]) if (novo || o.fino) o.f(ano(), anos); }
  const passa = agora => {
    if (!tocando) return false;
    if (m.andando) { base = ini = agora; cru = m.alvo; return true; } // ainda voltando ao começo
    cru += Math.min(.1, Math.max(0, agora - (base || agora)) / 1000) / (ritmo?.seg(cru) || .22) * velocidade * Math.min(1, .15 + (agora - (ini ||= agora)) / 900); base = agora;
    const t = prende(calmo() ? Math.floor(cru) + .5 : cru); if (t !== m.valor) m.poe(t);
    if (cru >= FIM) { anos.pausa(); return false; } return true;
  };
  const toque = e => { if (e.target.closest?.('[data-anos]') && (e.type !== 'keydown' || /^(Enter| )$/.test(e.key)) || e.type === 'keydown' && /^(Tab|Shift|Control|Meta|Alt)$/.test(e.key)) return; anos.pausa(); };
  Object.defineProperties(anos, Object.getOwnPropertyDescriptors({
    max: HOJE, get min() { return MIN; }, get comeco() { return VELHO; },
    get ano() { return ano(); }, get t() { return prende(m.valor); }, get tocando() { return tocando; }, get andando() { return tocando || m.andando; }, get alvo() { return m.andando ? m.alvo : m.valor; },
    get velocidade() { return velocidade; }, set velocidade(v) { velocidade = v; },
    compasso(de, ate, peso) {
      const n = Math.max(1, ate - de + 1), cru = Array.from({ length: n }, (_, i) => peso(de + i)), em = i => cru[Math.max(0, Math.min(n - 1, i))]; // o vizinho pesa junto: o tempo aperta e afrouxa sem tranco
      const w = cru.map((_, i) => (em(i - 2) + 2 * em(i - 1) + 3 * em(i) + 2 * em(i + 1) + em(i + 2)) / 9), k = Math.max(18, Math.min(38, n * .22)) / w.reduce((a, b) => a + b, 0);
      return { de, seg: t => { const x = t - de - .5, i = Math.floor(x), v = j => w[Math.max(0, Math.min(n - 1, j))] * k; return v(i) + (v(i + 1) - v(i)) * (x - i); } };
    },
    toca(r = null) {
      if (tocando) return; ritmo = r; const doZero = !mexido || m.valor >= FIM - 1; tocando = mexido = true; base = ini = 0; cru = m.valor;
      for (const q of TOQUES) addEventListener(q, toque, { capture: true, passive: true });
      if (doZero) { cru = prende((r?.de ?? VELHO - 2) + .5); m.vai(cru, { velocidade: 0, resposta: .9 }); } relogio.liga(passa); avisa();
    },
    pausa() { m.para(); if (!tocando) return; tocando = false; relogio.desliga(passa); for (const q of TOQUES) removeEventListener(q, toque, { capture: true }); avisa(); },
    poe(a) { mexido = true; m.poe(prende(a + .5)); cru = m.valor; }, vai(a) { mexido = true; m.vai(prende(a + .5), { resposta: .32 }); },
    /* Para quem arrasta: o ponto exato, com fração, e a soltura com a velocidade do dedo, em anos por segundo */
    leva(t) { mexido = true; m.poe(prende(t)); }, larga(v, freio) { arremessa(m, v, MIN + .5, FIM, t => Math.floor(t) + .5, freio); },
    aoMudar(f, { fino = false } = {}) { const o = { f, fino }; ouve.add(o); return () => ouve.delete(o); }
  }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) anos.pausa(); });
}

const datas = (() => {
  const HOJE = anos.max, A1 = HOJE + 1, FOLGA = 25, ADULTO = 12; let A0 = anos.min;
  const NS_MES = new Map(MESES.map((m, i) => [m, i + 1]));

  /* ---------- 1. Ler as datas ---------- */
  /* "12/08/1931", "maio de 1980" e "1831" viram ano com fração. Sem dia e mês, fica no meio do ano. */
  const fracao = (a, m, d) => m ? a + (m - 1) / 12 + ((d || 15) - 1) / 366 : a + .5;
  const datasNo = s => [...String(s || '').matchAll(/(?:(\d{1,2})\/)?(\d{1,2})\/(\d{4})|(?:(\p{L}+) de )?(\d{4})/gu)].map(m => m[3] ? fracao(+m[3], +m[2], +m[1]) : fracao(+m[5], NS_MES.get((m[4] || '').toLowerCase())));
  const quando = (data, ano) => datasNo(data).find(t => Math.floor(t) === ano) ?? ano + .5;
  const piso = Math.floor;

  /* ---------- 2. O que cada fato e cada papel prova ----------
     vida: a pessoa estava viva naquele dia. morte: morreu naquele dia. cita: só fala dela. post: fala dela depois da morte.
     duvida: pode ser outra pessoa. cduvida: citação que pode ser de outra pessoa. outro: não é sobre ela. Texto que a regra não conhece vira "cita", que não prova nada. */
  const RX = {
    outro: /^Uma? (\p{Lu}\p{L}+)/u,
    post: /já (?:era|eram|tinha|tinham) (?:falecid|morrido)|já falecid|pela morte del[ea]/i,
    paisDele: /os pais del[ea] já tinham morrido/i,
    duvida: /é provável que seja|falta confirmar|\bdeve ser (?:o|a|el[ea]|filh[oa])\b|(?<!que )\bpode ser\b|, se for el[ea]|mas o registro não cita/i,
    morte: /^morre\b(?! (?:o|a) (?:filh|mãe|pai|sogr|mulher|marido))/i,
    cita: /\bé citad|como av[ôó]\b|^o papel\b|^[oa] filh[oa] |^casa [oa] filh|^morre [oa] |^já é chamad|^tem um inventário/i,
    vida: /^(?:nasce|é (?:batizad|padrinho|madrinha|testemunha|nomead|pres[oa]|reformad|suspens|juiz)|casa\b|batizam?\b|fica viúv|está |já (?:serve|mora)|vai |volta |escreve|mora |tem |faz |pede |viúva, pede|recebe |doa |perde |o pai doa|ele e |representa |passa |dirige |aposenta|deixa |agradece|abre |sai o edital|aparece (?:no inventário|como (?:mãe|pai) no registro|na lista)|no registro d|uma filha del[ea] é registrad|um registro .*foi el[ea] quem|uma? \S+, casad[oa] com \S+, batiza)/i
  };
  function classeFato(s, p) {
    const o = RX.outro.exec(s), meus = [p.nome, ...(p.outros_nomes || [])].map(n => chato(n).split(' ')[0]);
    if (o && !meus.includes(chato(o[1]))) return 'outro';
    if (RX.post.test(s) && !RX.paisDele.test(s)) return 'post';
    if (RX.duvida.test(s)) return RX.morte.test(s) ? 'mduvida' : 'duvida';
    if (RX.morte.test(s)) return 'morte';
    if (RX.cita.test(s)) return 'cita';
    return RX.vida.test(s) ? 'vida' : 'cita';
  }
  function classePapel(x, d) {
    const s = x.papel || '';
    if (/não aparece|não é el[ea]\b|não se sabe/i.test(s)) return 'outro';
    if (/já falecid/i.test(s)) return 'post';
    const morto = d.tipo === 'óbito' && /^(?:(?:[oa] )?(?:falecid|finad)|quem (?:já )?(?:morreu|faleceu))/i.test(s);
    if (/pode ser|provável|se for|deve ser|sem prova/i.test(s)) return morto ? 'mduvida' : /\bav[ôó](?!\p{L})|(?:pai|mãe) d[oa] noiv|\bfilh[oa]|irmã/iu.test(s) ? 'cduvida' : /batizad|registrad/i.test(s) && !/d[oa] (?:batizad|registrad)/i.test(s) ? 'nduvida' : 'duvida';
    if (morto) return 'morte';
    if (/^(?:[oa] )?(?:batizad|registrad|noiv|padrinho|madrinha|testemunha|candidat|profess|quem |nomead|juiz|don[oa]\b|oficial|mestre|funcion|aposentad|trabalhador|um dos|parte )/i.test(s)) return 'vida';
    // pai e mãe provam vida no registro de um bebê, não no de um adulto
    if (['batismo', 'nascimento', 'certidão'].includes(d.tipo) && /^(?:[oa] )?(?:pai|mãe)(?: d[oa]s? (?:batizad|registrad|criança|dois).*)?$/i.test(s)) {
      const f = (d.papeis || []).find(y => y.pos && /^(?:(?:[oa] |quem foi )?(?:batizad|registrad)|quem nasceu)/i.test(y.papel || '')), n = f && PES.get(f.pos)?.nasc?.ano;
      return n && d.ano - n > 2 ? 'cita' : 'vida';
    }
    return 'cita';
  }

  /* ---------- 3. A vida de uma pessoa ----------
     de, ate: trecho provado. t0, t1: até onde pode ter vivido. abre0, abre1: a ponta não tem data nem limite. */
  const memoV = new Map();
  const soVivo = n => ({ vivo: true, talvez: !!n?.semNoticia, it: [] });
  function vidaDe(pos) { if (oculto(pos)) return soVivo(noDe('p' + pos)); if (!memoV.has(pos)) memoV.set(pos, monta1(PES.get(pos))); return memoV.get(pos); }
  /* Muita gente só tem o texto dos anos: "1870 a 1950", "1912, já falecida". Ele vale quando o nascimento ou a morte não têm ano */
  function leAnos(p) {
    const s = p.anos || ''; let m, nasc = p.nasc?.ano || limiteDoNasc(p.nasc?.texto) ? { ...p.nasc, texto: p.nasc.texto || String(p.nasc.ano) } : null, morte = p.morte?.ano || p.morte?.texto ? { ...p.morte, texto: p.morte.texto || String(p.morte.ano) } : null; const sem = !morte?.ano && !datasNo(morte?.texto).length;
    const n = (ano, texto) => { nasc ||= { ano: +ano, texto }; }, f = (ano, texto) => { if (sem) morte = { ...(ano && { ano: +ano }), texto }; };
    if ((m = /^((?:cerca|por volta) de )?(\d{4}) a ((?:cerca de )?(\d{4}))$/i.exec(s))) { n(m[2], (m[1] || '') + m[2]); f(m[4], m[3]); } // a dúvida da data vai junto
    else if ((m = /^(\d{4}), morreu bebê$/i.exec(s))) { n(m[1], m[1]); f(0, `antes de ${+m[1] + 2}`); }
    else { if ((m = /^(?:nasceu |nascid[oa] )?(?:em )?((?:cerca|por volta) de )?(\d{4})(?=$|,)/i.exec(s))) n(m[2], (m[1] || '') + m[2]); else if ((m = /^batizad[oa] (por volta de (\d{4}))(?=$|,)/i.exec(s))) n(m[2], m[1]); if ((m = /\bmorreu (?:em |(por volta de ))(\d{4})$/i.exec(s))) f(m[2], (m[1] || '') + m[2]); }
    return { nasc, morte };
  }
  /* O que o texto dos anos conta além de nascimento e morte. Não repete o que um fato do mesmo ano já diz */
  function doTexto(s, it) {
    const poe = (m, cl) => { if (m && !it.some(x => x.ano === +m[1] && (cl === 'cita' || /vida$/.test(x.cl)))) it.push({ t: +m[1] + .5, ano: +m[1], texto: maiuscula(m[0]) + '.', docs: [], cl }); };
    if (/^(?:(?:cerca|por volta) de )?\d{4}(?: a |, morreu bebê$)/i.test(s)) return;
    poe(/\bbatizad[oa] em (\d{4})/i.exec(s), 'vida'); poe(/\bcitad[oa] em (\d{4})$/i.exec(s), 'cita'); poe(/(?<!tinha )(?:maior de idade|filh[oa]s? adult[oa]s?) em (\d{4})/i.exec(s), 'vida'); poe(/tinha filh[oa]s? adult[oa]s? em (\d{4})/i.exec(s), 'cita'); // o ano é do filho: não prova que ela ainda vivia
  }
  /* "Antes de 1870", "após 1870", "entre 1880 e 1885", "1880 ou 1885" e "década de 1880" são limites, e não a data. { baixo, alto }, ou null */
  function limiteDito(s) {
    const decada = /^(?:na )?d[ée]cada de (\d{3})0(?!\d)/i.exec(s); if (decada) return { baixo: +`${decada[1]}0` + .5, alto: +`${decada[1]}9` + .5 };
    const [a, b] = datasNo(s), dois = /^(?:entre\b|(?:em )?(?:(?:cerca|por volta) de )?(?:\d{1,2}\/){0,2}\d{4}\s+ou\s+(?:\d{1,2}\/){0,2}\d{4}(?!\d))/i.test(s); if (a == null) return null;
    if (dois) return b == null ? null : { baixo: Math.min(a, b), alto: Math.max(a, b) };
    return /^antes\b/i.test(s) ? { baixo: null, alto: a } : /^(?:depois|após|a partir)\b/i.test(s) ? { baixo: a, alto: null } : null;
  }
  /* O limite do nascimento, com a frase dele: { baixo, alto, dito }, ou null */
  function limiteDoNasc(texto) {
    const s = String(texto || '').replace(/^(?:nasceu|nascid[oa]|(?:foi )?(?:batizad|registrad)[oa])\s+/i, ''), l = /sem fonte/i.test(s) ? null : limiteDito(s);
    if (!l) return null; const dito = s.split(/[,;(]/)[0].trim(), liga = /^\d/.test(dito) ? 'em ' : /^d[ée]cada/i.test(dito) ? 'na ' : '';
    return { ...l, dito: liga + dito[0].toLowerCase() + dito.slice(1) };
  }
  const nascFirme = p => { const z = p && !omite(p) ? leAnos(p).nasc : null; return z && !/^(?:por volta|cerca)|sem fonte/i.test(z.texto) && !limiteDoNasc(z.texto) ? quando(z.texto, z.ano) : null; };
  function monta1(p0) {
    const p = { ...p0, ...leAnos(p0) }, it = [], usados = new Set(), fatos = (p.fatos || []).filter(f => f.ano);
    for (const f of fatos) {
      const docs = (f.docs || []).filter(k => DOCS.has(k)); docs.forEach(k => usados.add(k));
      it.push({ t: quando(f.data, f.ano), ano: f.ano, data: f.data, texto: f.texto, docs, cl: classeFato(f.texto, p) });
    }
    for (const d of DOCS.values()) {
      const x = d.ano && !usados.has(d.slug) && (d.papeis || []).find(y => y.pos === p.pos);
      if (x) it.push({ t: quando(d.data, d.ano), ano: d.ano, data: d.data, texto: d.titulo, papel: x.papel, docs: [d.slug], cl: classePapel(x, d) });
    }
    doTexto(p.anos || '', it); return fecha(p, it, fatos.length > 0);
  }
  function fecha(p, it, temFato) {
    const nt = p.nasc?.texto || '', mt = p.morte?.texto || '', an = p.anos || '', v = { it: [] };
    // nascimento
    const semFonte = /sem fonte/i.test(nt), cerca = /^(?:batizad[oa] )?(?:por volta|cerca)/i.test(nt), ln = limiteDoNasc(nt), nasc = p.nasc?.ano && !ln ? quando(nt, p.nasc.ano) : null;
    if (ln) { v.nascTipo = 'limite'; v.nascBaixo = ln.baixo; v.nascAlto = ln.alto; v.nascDito = ln.dito; it = it.filter(x => !/^Batizad[oa] em \d{4}\.$/.test(x.texto)); } // "batizada em 1870", no resumo dos anos, perdeu a dúvida
    if (nasc != null) { v.nasc = nasc; v.nascTipo = semFonte ? 'fraco' : cerca ? 'cerca' : 'firme'; v.margem = cerca ? (/de \p{L}+ de \d{4}/iu.test(nt) ? 1 : 5) : 0; }
    // morte: com data, ou só um limite
    const lim = mt.replace(/^(?:morreu|(?:foi )?(?:sepultad|enterrad)[oa])\s+/i, ''); // "foi sepultada antes de 1921": o ano é o limite, e não o da morte
    const lm = limiteDito(lim); if (p.morte?.ano && !lm && !/^(?:entre|antes|depois)\b/i.test(lim)) v.morte = quando(mt, p.morte.ano);
    else {
      if (lm?.baixo != null) v.baixo = lm.baixo; if (lm?.alto != null) v.alto = lm.alto;
      const m = /já falecid[oa] em (\d{4})|morreu antes de (\d{4})/i.exec(an); if (v.alto == null && m) v.alto = +(m[1] || m[2]);
    }
    // depois da morte, tudo é citação. Papel que só tem o ano é comparado só pelo ano
    const depois = (x, t) => /\/| de /.test(x.data || '') ? x.t > t : x.ano > piso(t);
    for (const x of it) if (!['outro', 'morte'].includes(x.cl) && ((v.morte != null && depois(x, v.morte + .003)) || (v.alto != null && depois(x, v.alto - .003)))) x.cl = 'post';
    it = it.filter(x => x.cl !== 'outro');
    const add = (t, texto, cl, extra) => it.push({ t, ano: piso(t), texto, docs: [], cl, ...extra });
    const temNo = (a, r) => it.some(x => x.ano === a && r.test(x.texto + ' ' + (x.papel || '')) && x.cl !== 'cita');
    if (nasc != null && !cerca && !temNo(piso(nasc), /nasc|batizad|registrad/i)) add(nasc, `Nasceu: ${nt}.`, semFonte ? 'nduvida' : 'vida');
    if (v.morte != null && !temNo(piso(v.morte), /^morre|falecid/i)) add(v.morte, `Morreu: ${mt}.`, 'morte');
    // o resumo da pesquisa ("vivia em 1803") também vale, menos onde o fato do mesmo ano é duvidoso
    for (const m of an.matchAll(/(?:vivia|casou|casad[oa]|viúv[oa]) em (\d{4})/gi)) {
      const a = +m[1], l = it.filter(x => x.ano === a);
      if (l.some(x => x.cl === 'duvida' || x.cl === 'vida')) continue;
      if (l.length) l.forEach(x => { if (x.cl === 'cita') x.cl = 'vida'; }); else add(a + .5, `${maiuscula(m[0])}.`, 'vida');
    }
    for (const m of an.matchAll(/perto de (\d{4})/gi)) add(+m[1] + .5, `${maiuscula(an)}. O ano não é exato.`, 'duvida');
    for (const m of an.matchAll(/citad[oa] de (\d{4}) a (\d{4})/gi)) for (const a of [+m[1], +m[2]]) if (!it.some(x => x.ano === a)) add(a + .5, `${maiuscula((p.fem ?? eMulher(p.pos)) ? 'citada' : 'citado')} em ${a}.`, 'cita');

    // provas de vida
    const L = it.filter(x => x.cl === 'vida' || x.cl === 'morte').map(x => x.t);
    if (v.nascTipo === 'firme') L.push(nasc); if (v.morte != null) L.push(v.morte); if (v.baixo != null) L.push(v.baixo);
    v.hoje = !!p.vivo && !p.sem_noticia; if (v.hoje) L.push(HOJE + .5); // só chega aqui na página montada com --com-vivos
    // a mãe estava viva quando o filho nasceu; o pai, nove meses antes. Vale qualquer filho que não seja só provável, se a data dele couber na vida dela
    const id = typeof p.pos === 'number' ? 'p' + p.pos : p.pos, mu = p.fem ?? eMulher(p.pos), filhos = (p.nivel === 'pista' ? [] : filhosDe(id)).map(noDe).filter(n => n && (n.pos ? n.pos === p.pos >>> 1 : !['pista', 'provavel'].includes(n.nivel))).map(n => ({ n, t: nascFirme(n) })).filter(x => x.t != null && (nasc == null || x.t > nasc + 10) && x.t < (v.morte ?? v.alto ?? Infinity) + 1).sort((a, b) => a.t - b.t);
    for (const { t } of filhos) L.push(Math.min(mu ? t : (t % 1 === .5 ? piso(t) : t) - .75, v.morte ?? Infinity));
    const [f1] = filhos; if (f1 && !it.some(x => x.cl === 'vida' || x.cl === 'morte')) add(f1.t, `Nasce ${f1.n.sexo === 'F' ? 'a filha' : 'o filho'}, ${f1.n.nome}.`, 'vida', { filho: f1.n.id });
    // quem casa, batiza um filho ou é padrinho já não era criança: vivia desde uns anos antes
    const ATOS = [[/^casa\b|^casou|^casad[oa] em|^noiv/i, 'casou'], [/^(?:é )?(?:o |a )?(?:padrinho|madrinha)/i, mu ? 'foi madrinha' : 'foi padrinho'], [/^(?:é )?testemunha/i, 'foi testemunha'], [/^batizam?\b|^nasce [oa] filh|^(?:aparece como )?(?:o |a )?(?:pai|mãe)\b|^no registro d[oa] filh/i, 'teve filho'], [/viúv/i, 'era ' + (mu ? 'viúva' : 'viúvo')]];
    for (const x of [...it.filter(x => x.cl === 'vida').map(x => ({ t: x.t, por: ATOS.find(([r]) => r.test(x.papel || x.texto))?.[1] })), ...filhos.map(x => ({ t: x.t, por: 'teve filho' }))]) if (x.por && !(v.ja <= x.t - ADULTO)) { v.ja = x.t - ADULTO; v.por = `${x.por} em ${piso(x.t)}`; }
    if (L.length) {
      v.de = Math.min(...L); v.ate = Math.max(...L); if (v.ja != null && nasc != null) v.ja = Math.max(v.ja, nasc + v.margem); if (!(v.ja < v.de)) delete v.ja;
      // citado antes de uma prova de vida: já era nascido, então vivia
      for (const x of it) if (x.cl === 'cita' && x.t < v.de) v.de = x.t;
      if (v.nascTipo === 'cerca' && v.ate > nasc + v.margem) v.de = Math.min(v.de, nasc + v.margem);
      if (v.nascAlto != null && v.ate > v.nascAlto) v.de = Math.min(v.de, v.nascAlto); // nasceu antes disso e viveu até depois
    }
    const du = it.filter(x => /^[mn]?duvida$/.test(x.cl)).map(x => x.t); if (nasc != null) du.push(nasc); if (ln) du.push(v.nascAlto ?? v.nascBaixo);
    const a = Math.min(v.de ?? Infinity, ...du), b = Math.max(v.ate ?? -Infinity, ...du);
    const nd = it.find(x => x.cl === 'nduvida'), md = it.find(x => x.cl === 'mduvida');
    if (a < Infinity) {
      if (v.nascTipo === 'firme') v.t0 = nasc; else if (nasc != null) v.t0 = Math.min(nasc - v.margem, a); else if (v.nascBaixo != null) v.t0 = Math.min(v.nascBaixo, a); else if (nd) v.t0 = a; else { v.t0 = a - FOLGA; v.abre0 = a; }
      if (v.morte != null) v.t1 = v.morte; else if (v.alto != null) v.t1 = v.alto; else if (md) v.t1 = b; else { v.t1 = Math.min(HOJE + .99, b + FOLGA); v.abre1 = b; }
    } else if (v.alto != null) { v.t0 = v.alto - FOLGA; v.t1 = v.alto; v.abre0 = v.alto - .01; }
    // sem data própria: nem fato, nem resumo, nem filho com data
    v.semData = v.de == null && !temFato && !an && !ln; if (v.hoje && nasc == null && !it.length) v.vivo = true; // vive, e não há data nenhuma
    v.soCita = !v.semData && v.t0 == null;
    v.it = it.sort((x, y) => x.t - y.t); return v;
  }
  /* Irmãos e outros parentes, do GENTE. Muitos só têm o texto dos anos */
  const memoG = new Map();
  function vidaDaGente(n) {
    if (omite(n)) return soVivo(n); if (memoG.has(n.id)) return memoG.get(n.id);
    const c = fichaDe(n.id), it = [], p = { pos: n.id, fem: n.sexo === 'F', nivel: n.nivel, anos: n.anos || '', vivo: n.vivo, sem_noticia: n.semNoticia, ...leAnos(n) };
    const fatos = (c.fatos || []).filter(f => f.ano); for (const f of fatos) it.push({ t: quando(f.data, f.ano), ano: f.ano, data: f.data, texto: f.texto, docs: (f.docs || []).filter(k => DOCS.has(k)), cl: classeFato(f.texto, { nome: n.nome, outros_nomes: c.outros_nomes }) });
    doTexto(p.anos, it); const v = fecha(p, it, it.length > 0); memoG.set(n.id, v); return v;
  }

  /* 'certo', 'talvez' ou '' naquele ano */
  const desde = v => Math.min(v.de, v.ja ?? Infinity); // a primeira prova, ou os anos em que quem casou ou teve filho já tinha de estar vivo
  const noAno = (v, a) => v.vivo ? (a < HOJE ? '' : v.talvez ? 'talvez' : 'certo') : v.de != null && a >= piso(desde(v)) && a <= piso(v.ate) ? 'certo' : v.t0 != null && a >= piso(v.t0) && a <= piso(v.t1 - .001) ? 'talvez' : '';
  function frase(v, m) {
    if (v.vivo) return '';
    if (v.hoje) return v.nascTipo === 'firme' ? '' : v.nascTipo === 'cerca' ? `Nasceu por volta de ${piso(v.nasc)}.` : v.nascDito ? `Nasceu ${v.nascDito}.` : v.nascTipo ? 'O ano de nascimento não tem fonte.' : `A primeira notícia é de ${piso(v.de)}.`;
    if (v.semData) return 'Não temos nenhuma data.';
    const o = m ? 'a' : 'o';
    if (v.soCita) return `Só é citad${o} em ${[...new Set(v.it.map(x => x.ano))].join(', ')}. Nenhum papel mostra que ainda vivia.`;
    if (v.de == null) return (v.nascDito ? `Nasceu ${v.nascDito}. ` : '') + 'Não há prova certa de vida.' + (v.alto != null ? ` Em ${piso(v.alto)} já tinha morrido.` : '');
    const F = piso(desde(v)), U = piso(v.ate), nf = v.nascTipo === 'firme'; if (nf && v.morte != null) return ''; const por = F < piso(v.de) ? ` ${maiuscula(v.por)}, então já tinha pelo menos ${ADULTO} anos.` : '';
    if (v.nascTipo === 'cerca' || v.nascDito) return `Nasceu ${v.nascDito || `por volta de ${piso(v.nasc)}`}.` + (v.morte != null ? '' : ` Certeza até ${U}. Depois disso, não há data.`);
    if (v.nascTipo === 'fraco') return `O ano de nascimento não tem fonte. Certeza de ${F} a ${U}.` + por;
    return (F === U ? `Só há certeza em ${F}.` : nf ? `Certeza até ${U}.` : v.morte != null ? `Certeza a partir de ${F}.` : `Certeza de ${F} a ${U}.`)
      + (v.alto != null ? ` Em ${piso(v.alto)} já tinha morrido.` : nf ? ' Depois disso, não há data.' : v.morte != null ? ' Antes disso, não há data.' : ' Antes e depois, não há data.') + por;
  }


  /* ---------- 4. As linhas, em ordem ----------
     Cada casal fica junto, e logo abaixo vêm os pais dele e depois os pais dela: quem desce a página volta no tempo. */
  const op = { ramo: 0, parentes: false };
  const usa = q => PES.has(q) && !FORA.has(q) && !(estado.juntar && ePonteiro(q)) && !acimaDePonteiro(q) && (estado.pistas || !ePista(q));
  function casais(r) {
    if (!r) return [[1], [2, 3].filter(usa)].filter(c => c.length);
    const l = [[r].filter(usa)], desce = a => { const c = [2 * a, 2 * a + 1].filter(usa); if (c.length) { l.push(c); c.forEach(desce); } };
    desce(r); return l;
  }
  /* Quem fica embaixo de qual antepassado: os irmãos dele, os outros pares, e os pares e filhos de cada um */
  function parentesPorDono() {
    const visto = new Set(), m = new Map(), dono = [...PES.keys()].filter(usa).sort((a, b) => a - b);
    const poe = (q, id) => { const n = noDe(id); if (!n || n.pos || visto.has(n.id) || n.nivel === 'pista' && !estado.pistas) return; visto.add(n.id); m.has(q) ? m.get(q).push(n) : m.set(q, [n]); for (const u of n.unioes) { poe(q, u.par); u.filhos.forEach(f => poe(q, f)); } };
    for (const q of dono) irmaosDo('p' + q).forEach(x => poe(q, x.id));
    for (const q of dono) for (const u of unioesDe('p' + q)) { poe(q, u.par); u.filhos.forEach(f => poe(q, f)); }
    for (const n of GENTE.values()) if (!n.pos && !visto.has(n.id)) { const q = [...caminhoAte(n.id)].reverse().map(i => GENTE.get(i).pos).find(x => x && usa(x)); if (q) poe(q, n.id); }
    return m;
  }

  const IMPERIO = 1822 + 8 / 12, REPUBLICA = 1889 + 10.5 / 12, ABOLICAO = 1888 + 4.4 / 12;
  const EPOCAS = [[1500, IMPERIO, 'Brasil colônia'], [IMPERIO, REPUBLICA, 'Império'], [REPUBLICA, A1, 'República']];
  const BRASIL = [['07/09/1822', 'O Brasil fica independente de Portugal'], ['13/05/1888', 'A Lei Áurea acaba com a escravidão no Brasil'], ['15/11/1889', 'Começa a República no Brasil']].map(([data, titulo]) => ({ ano: +data.slice(6), data, titulo, gente: [], brasil: true }));
  const tempo = a => a < 1822 ? 'Tempo do Brasil colônia' : a < 1889 ? 'Tempo do Império' : 'Tempo da República';

  /* ---------- 5. O palco ----------
     Duas arrumações das mesmas linhas. Paradas: todas as vidas, uma embaixo da outra, e a régua inteira à vista. Juntas: só quem vivia no ano
     de agora, com o ano parado na tela e o tempo correndo por baixo dele. J vai de 0 a 1 entre uma e outra, e tudo que está no meio é mistura das duas. */
  const palco = $('#palcoDatas'), lim = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, p) => a + (b - a) * p, liso = p => p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p);
  const LEI = 304, SOME = 7; // largura do cartão; anos que a barra de quem morreu leva para se apagar
  let ceu, capa, beiraD, area, svg, gGrade, gFios, gFilas, linha, eco, trilho, regua, reguaG, epocas, pega, html, lei, anel, linhas = [], grupos = [], numeros = [], marcos = [], H = 0, feitaPara = '', kRegua = 0, evs = null, aceso = 0, sobre = null, juntos = false, leiAntes = false, kU = 8, yU = 0, S0 = null, abre = 1, meiaPega = 0, noAlto = false; // noAlto: o cartão está preso pelo topo, para o botão de tocar não sair do lugar
  const G = { W: 0, H: 0, T: 0, B: 0, R: 0, l: 0, fim: 0, rt: 0, rh: 0, rl: 0, rr: 0, hx: 0, kmin: 1, kJ: 8 }, E = { x: 0, k: 1 };
  const X = t => (t - A0) * E.k, tela = t => E.x + X(t), anoEm = x => (x - E.x) / E.k + A0;
  const J = new Mola({ aoMudar: () => pinta() }), nasce = new Mola({ valor: 1, aoMudar: v => { abre = v; pinta(); } });

  const V = {
    x: 0, y: 0, k: 1, min: 1, max: 46, tocado: false, arrastou: false, meta: null,
    get raf() { return mx.andando || my.andando || mz.andando || J.andando || nasce.andando || anos.andando || alto.andando ? 1 : 0; },
    tamanho() { return { w: palco.clientWidth, h: palco.clientHeight }; },
    para() { mx.para(); my.para(); mz.para(); V.meta = null; },
    limites(k) { const alt = juntos ? V.total || 0 : H; return { x: [Math.min(G.l, G.fim - (A1 - A0) * k), G.l], y: [Math.min(0, G.B - G.T - alt), 0] }; },
    prende(o) { o.k = lim(o.k, V.min, V.max); const l = V.limites(o.k); if (!juntos) o.x = lim(o.x, ...l.x); o.y = lim(o.y, ...l.y); return o; },
    poe() { V.prende(V); pinta(); },
    zoom(f, cx, cy) { const x = cx == null ? ancora() : cx, k = lim(V.k * f, V.min, V.max); V.para(); V.x = x - (x - V.x) * k / V.k; V.k = k; V.poe(); },
    /* os botões + e - mandam x, y e k prontos; aqui só o k interessa, porque o zoom é só no tempo e fica preso no ano marcado */
    vai(x, y, k, ms) { if (Math.abs(k - V.k) < 1e-9) return; const a = ancora(); V.leva({ k, x: a - (a - V.x) * k / V.k }, ms); },
    leva(p, ms = 420) {
      const a = { x: V.x, y: V.y, k: V.k }, b = V.prende({ ...a, ...p }), vx = mx.velocidade, vy = my.velocidade, resposta = ms / 1000; V.para();
      if (calmo() || !ms) { Object.assign(V, b); pinta(); return; }
      if (Math.abs(b.k / a.k - 1) > 1e-4) { // zoom em volta do ponto que não se mexe
        const c = (b.x * a.k - a.x * b.k) / (a.k - b.k);
        V.rumo = e => { if (e === 1) Object.assign(V, b); else { V.k = a.k * Math.pow(b.k / a.k, e); V.x = c - (c - a.x) * V.k / a.k; V.y = mix(a.y, b.y, e); } pinta(); };
        V.meta = { k: b.k }; mz.valor = 0; mz.vai(1, { velocidade: 0, resposta }); return;
      }
      mx.valor = a.x; my.valor = a.y; mx.vai(b.x, { velocidade: vx, resposta }); my.vai(b.y, { velocidade: vy, resposta });
    }
  };
  const mx = new Mola({ aoMudar: v => { V.x = v; pinta(); } }), my = new Mola({ aoMudar: v => { V.y = v; pinta(); } }), mz = new Mola({ aoMudar: e => V.rumo?.(e), aoParar: () => { V.meta = null; } });
  const alto = new Mola({ resposta: .4, aoMudar: v => { lei.style.height = n1(v) + 'px'; } }), beira = new Mola({ resposta: .42, aoMudar: () => pinta() });
  const ancora = () => { const x = V.x + (anos.t - A0) * V.k; return x > G.l && x < G.fim ? x : (G.l + G.fim) / 2; };

  function mede() {
    const w = palco.clientWidth, h = palco.clientHeight; if (!w) return false;
    const c = celular(), L = areaLivre(w, h), aberto = juntos ? leiAntes : lei.classList.contains('aberta'), ficha = !painel.hidden && !c, hF = $('.dt-cima', lei).offsetHeight;
    Object.assign(G, { aberto, W: w, H: h, R: L.r, rt: L.t, rh: c ? 48 : 52, hF, B: c ? Math.min(L.b, h - casca.b - hF) : L.b, l: c ? 16 : aberto ? 12 + LEI + 30 : 30, fim: L.r - (c ? 20 : 44) });
    G.T = G.rt + G.rh + (c ? 6 : 12); G.rl = c ? 8 : aberto ? 12 + LEI + 10 : 12; G.rr = c ? w - 8 : ficha ? L.r : L.r - 12;
    G.kmin = (G.fim - G.l) / (A1 - A0); G.rot = c ? 212 : Math.min(400, L.r * .37); G.hx = L.r - G.rot; G.kJ = Math.max(1.6, c ? (G.hx - 8) / 64 : (G.hx - 12 - LEI - 24) / 84);
    ceu.style.height = G.rt + G.rh + 14 + 'px'; beiraD.style.cssText = `left:${G.fim + (c ? 6 : 10)}px;width:${w - G.fim}px`;
    if (noAlto && !c) { lei.style.top = G.rt + 'px'; lei.style.bottom = 'auto'; } else { lei.style.top = 'auto'; lei.style.bottom = (c ? casca.b : h - L.b) + 'px'; } G.leiMax = c ? Math.round(h * .62) : L.b - G.rt; return true;
  }
  /* Onde a régua está agora: a parada, a que corre por baixo do ano, ou o caminho entre as duas */
  function olha() {
    const p = J.valor, s = juntos ? S0 : V; if (juntos) { kU = V.k; yU = V.y; }
    if (!p) { E.x = s.x; E.k = s.k; return; }
    E.k = s.k * Math.pow(kU / s.k, p); E.x = mix(s.x + (anos.t - A0) * s.k, G.hx, p) - (anos.t - A0) * E.k;
  }

  const larg = (() => { const m = new Map(); return (s, px, peso, letra) => { const k = `${px}|${peso}|${letra}|${s}`; if (!m.has(k)) { medidor.font = `${peso} ${px}px ${LETRA[letra]}`; m.set(k, medidor.measureText(s).width); } return m.get(k); }; })();

  /* Monta as linhas do zero: muda o ramo, os parentes, as pistas ou a largura */
  function arruma() {
    if (!mede()) return; const c = celular(); feitaPara = `${G.R}|${G.l}`; V.min = juntos ? G.kJ : G.kmin; kRegua = 0;
    const quais = op.ramo ? [op.ramo] : [0, ...RAMOS_SIM], CAB = c ? 40 : 44, donos = op.parentes ? parentesPorDono() : null; let y = c ? 4 : 8;
    const cs = quais.flatMap(casais), n = cs.flat().filter(q => !vidaDe(q).semData).length, sobra = donos ? 0 : (G.B - G.T - 60 - CAB * quais.length - 12 * cs.length) / n, LIN = lim(piso(sobra), 45, 54);
    linhas = []; grupos = []; gFilas.replaceChildren(); html.replaceChildren(); datas.C.clear();
    for (const r of quais) {
      const g = { r, y, h: CAB }, sem = [], semP = []; y += CAB;
      const cab = document.createElement('div'); cab.className = `dt-cab t${r}`; cab.style.left = G.l - 12 + 'px';
      cab.innerHTML = r ? `<h3>${esc(RAMOS[r].nome)}</h3><span>${maiuscula(RAMOS[r].de)}</span>` : `<h3>${semRaiz() ? 'O começo da árvore' : `${esc(primeiro(1))} e os pais`}</h3>`; g.el = cab;
      for (const par of casais(r)) {
        const aqui = par.filter(q => { datas.C.set(q, { pos: q, tipo: 'pessoa' }); if (!vidaDe(q).semData) return true; sem.push(q); return false; });
        for (const q of aqui) { const h = oculto(q) ? 31 : LIN; linhas.push(fila({ id: 'p' + q, pos: q, r, v: vidaDe(q), y, h, ly: oculto(q) ? 15.5 : 33 })); y += h; }
        if (donos) for (const q of par) for (const x of donos.get(q) || []) {
          const v = vidaDaGente(x); if (v.semData) { semP.push(x); continue; }
          const h = v.vivo ? 28 : 38; linhas.push(fila({ id: x.id, no: x, r, v, y, h, ly: v.vivo ? 14 : 28 })); y += h;
        }
        if (aqui.length && r) y += 12;
      }
      if (sem.length || semP.length) {
        const s = document.createElement('div'); s.className = `dt-sem t${r}`; s.style.cssText = `left:${G.l}px;top:${y + 2}px;width:${G.fim - G.l}px`;
        const filho = q => `${q % 2 ? 'mãe' : 'pai'} de ${T(nome(q >>> 1))}`;
        s.innerHTML = `${sem.length ? `<p class="tt">Sem data certa</p><ul>${sem.map(q => `<li><button type="button" class="cel" data-pos="${q}" data-abre="${q}" tabindex="-1">${selo(nivel(q), r)}<span><b>${T(nome(q))}</b><small>${filho(q)}${ePista(q) ? ', só pista' : ''}</small></span></button></li>`).join('')}</ul>` : ''}${semP.length ? `<p class="tt">Outros parentes, sem data</p><ul class="mi">${semP.map(x => `<li><button type="button" data-gente="${esc(x.id)}">${T(nomeDe(x.id))}</button></li>`).join('')}</ul>` : ''}`;
        html.append(s); y += s.offsetHeight + 16;
      }
      g.fim = y; y += c ? 12 : 20; grupos.push(g);
    }
    for (const g of grupos) html.append(g.el);
    H = y + (c ? 10 : G.aberto ? 20 : G.hF + 24); $('.cel', gFilas)?.setAttribute('tabindex', 0);
    // a largura de verdade só o navegador sabe: lê todas de uma vez, antes de mexer em qualquer uma
    const ws = linhas.map(r => r.dx + r.tx.getComputedTextLength() + (r.an ? 8 : 0)); linhas.forEach((r, i) => { r.w = r.lw = ws[i] + (r.sl ? 20 : 0); r.gr.setAttribute('width', n1(r.w + 16)); r.vz.setAttribute('width', n1(r.w + 10)); r.sl?.setAttribute('transform', `translate(${n1(r.w - 6)} 0)`); });
    // a trilha na beira: um pedaço por ramo, na cor dele, e onde a tela está
    G.tr = G.B - G.T - 20; trilho.style.cssText = `left:${G.R - (c ? 7 : 19)}px;top:${G.T + 8}px;height:${G.tr}px`; trilho.hidden = H <= G.B - G.T;
    trilho.innerHTML = grupos.map(g => `<i class="t${g.r}" style="top:${n1(g.y / H * G.tr)}px;height:${n1((g.fim - g.y) / H * G.tr)}px"></i>`).join('') + '<b></b>';
    marcaAno(true); acendeJa();
  }

  /* Uma linha: a barra da vida, os fatos em pontos e o nome */
  function fila(r) {
    const { pos, no, v } = r, pista = pos ? ePista(pos) : no.nivel === 'pista', leve = !pos; r.pista = pista; const m = pos ? eMulher(pos) : no.sexo === 'F', nv = pos ? nivel(pos) : no.nivel;
    r.a = v.vivo ? HOJE : v.t0 ?? Infinity; r.b = v.vivo ? Infinity : v.t1 ?? -Infinity; r.alt = leve ? 5 : 8; r.peso = leve ? .74 : 1;
    // os pedaços: 'firme' é o trecho provado; os outros somem para um lado, para os dois ou clareiam até um limite conhecido
    r.seg = []; if (pista && !v.vivo && v.t0 != null) r.seg.push(['F', v.t0, v.t1, true, true]); else if (!v.vivo && v.t0 != null) {
      if (v.de == null) r.seg.push(['T', v.t0, v.t1]);
      else { const a = v.t0 < v.de - .05, b = v.t1 > v.ate + .05; if (a) r.seg.push(['A', v.t0, v.de]); r.seg.push(['F', v.de, v.ate, !a, !b]); if (b) r.seg.push([v.alto != null ? 'L' : 'D', v.ate, v.t1]); }
    }
    const nm = r.nm = pos ? nome(pos) : nomeDe(no.id), fn = r.fn = leve ? 13.5 : 15.5; r.pf = leve || pista ? 500 : 600;
    let an = pos ? anos(PES.get(pos)) || semAnos(pos, v) : [maiuscula(relacaoCom(no.id)), anosDe(no.id)].filter(Boolean).join(', '); if (pista) an = [an, 'só pista'].filter(Boolean).join(', ');
    r.wn = larg(nm, fn, r.pf, 'nome'); r.marca = marcaOrigem(r.id, 0, 0, 18, { r: 7, fora: 0 }); r.dx = r.marca ? 24 : 0;
    const dizNivel = !v.vivo && ['provavel', 'familia', 'pista'].includes(nv), sw = dizNivel ? 17 : 0; let wa = an ? larg(an, 13, 400, 'ui') + 9 : 0; // o selo só aparece onde há dúvida no parentesco
    const cabe = G.fim - G.l + 8 - r.dx - sw; r.nc = nm; // o nome que não cabe na régua perde os do meio e fica com os anos ao lado; inteiro, ele está na ficha e na fala
    if (r.wn > cabe) { for (const w of [cabe - wa, cabe]) { r.nc = encurta(nm, w / fn, r.pf, pos && PES.get(pos).titulo); r.wn = larg(r.nc, fn, r.pf, 'nome'); if (r.wn <= w) break; } }
    if (r.wn + wa > cabe && an) { an = ''; wa = 0; }
    r.w = r.dx + r.wn + wa + sw; r.an = troca(an);
    r.g = S('g', { class: `fl t${r.r}${pos ? ' cel' : ''}${leve ? ' leve' : ''}${pista ? ' pista' : ''}${v.vivo ? ' viva' : ''}`, ...(pos ? { 'data-pos': pos } : { 'data-parente': no.id }), tabindex: -1, role: 'button', 'aria-label': pos ? troca(`${rotuloFala(pos)}. ${frase(v, m)}`) : troca(`${nm}, ${relacaoCom(no.id)}, ${anosDe(no.id) || 'sem data'}`) });
    r.bar = S('g', { class: 'bar' }); r.P = {};
    for (const [t] of r.seg) r.bar.append(r.P[t] = S('path', t === 'F' || pista ? { class: 'firme' } : { fill: `url(#dt${t}${r.r})` }));
    for (const c of ['m-cita', 'm-duv', 'm-fato', 'm-papel']) if (v.it.some(x => TIPO(x, v) === c)) r.bar.append(r.P[c] = S('path', { class: c }));
    if (v.vivo) r.bar.append(r.viva = S('circle', { class: 'viva', r: leve ? 4 : 5.5 }));
    r.no_ = S('circle', { class: 'no', r: leve ? 2.6 : 3.6 }); r.bar.append(r.no_);
    r.tn = S('tspan', { 'font-size': fn, 'font-weight': r.pf, class: 'nm' }, r.nc); r.ta = S('tspan', { dx: 8, class: 'dt' }, r.an); r.tx = S('text', { x: r.dx }, r.tn, r.ta);
    r.seta = S('path', { class: 'setaD' }); r.gr = S('rect', { class: 'grifo', x: -8, y: -fn - 3, height: fn + 12, rx: 9 }); r.vz = S('rect', { class: 'vazio', x: -5, y: n1(-fn * .88), height: n1(fn * 1.2), rx: 5 }); r.rot = S('g', { class: 'rot' }, r.vz, r.gr, r.seta, r.tx);
    if (r.marca) r.rot.append(S('g', { transform: `translate(-2 ${-fn * .34 - 7})` }, r.marca));
    if (dizNivel) r.rot.append(r.sl = S('g', {}, seloSVG(nv, 0, -fn * .33, 6)));
    r.g.append(r.bar, r.rot); gFilas.append(r.g); return r;
  }
  function semAnos(pos, v) {
    const m = eMulher(pos), f = pos >>> 1, x = v.it.find(y => y.filho); if (x) return x.filho === 'p' + f ? `${m ? 'mãe' : 'pai'} de ${primeiro(f)}, que nasceu em ${x.ano}` : `teve filho em ${x.ano}`;
    const c = v.it.find(y => y.cl === 'cita') || v.it.find(y => y.cl === 'post'); return c ? `citad${m ? 'a' : 'o'} em ${c.ano}` : v.it.length ? `talvez em ${v.it[0].ano}` : '';
  }

  /* Formas. A barra é uma cápsula; onde ela continua clareando, a ponta é reta. Muito curta, vira um ponto. */
  function barra(a, b, h, re, rd) {
    const r = h / 2; if (b - a < h && (re || rd)) { if (re && rd) { const m = (a + b) / 2; a = m - r; b = m + r; } else if (re) a = b - h; else b = a + h; }
    return `M${n1(a + (re ? r : 0))} ${-r}H${n1(b - (rd ? r : 0))}${rd ? `a${r} ${r} 0 0 1 0 ${h}` : `v${h}`}H${n1(a + (re ? r : 0))}${re ? `a${r} ${r} 0 0 1 0 ${-h}` : 'z'}`;
  }
  const bola = (x, r) => `M${n1(x - r)} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  /* Ponto grande: há papel. Ponto pequeno: ainda sem papel, ou só citado. Anel: pode ser outra pessoa. Anel pequeno, fora da barra: só citado. */
  const TIPO = (x, v) => ['cita', 'post', 'cduvida'].includes(x.cl) ? (v.de != null && x.t >= v.de && x.t <= v.ate ? 'm-fato' : 'm-cita') : /duvida$/.test(x.cl) ? 'm-duv' : x.docs.length ? 'm-papel' : 'm-fato';
  const RAIO = { 'm-papel': 2.5, 'm-fato': 1.4, 'm-duv': 3.2, 'm-cita': 2 };

  function pintaFila(r, corte) {
    const { v } = r, ate = Math.min(corte, r.zt ??= Math.max(r.b === Infinity ? A1 : r.b, v.it.at(-1)?.t ?? -Infinity)); if (r.k === E.k && r.ate === ate) return; r.k = E.k; r.ate = ate;
    if (v.vivo) { r.viva.setAttribute('cx', n1(X(ate))); return; }
    const h = r.alt; let xa = 0, xb = 0;
    for (const [t, a, b, re, rd] of r.seg) {
      const p = r.P[t]; if (a >= ate) { p.setAttribute('d', ''); continue; }
      const corta = b > ate, x0 = X(a), x1 = X(corta ? ate : b); if (t === 'F') { xa = x0; xb = Math.max(x1, x0 + 1); }
      p.setAttribute('d', barra(x0 - (t === 'D' || t === 'L' ? .5 : 0), Math.max(x1, x0 + .6) + (t === 'A' && !corta ? .5 : 0), h, t === 'F' ? re : t === 'T', t === 'F' ? rd || corta : t === 'T' || t === 'L' || corta));
    }
    // pontos que se encostam viram um só; de perto eles se separam. Quem tem papel ganha o lugar
    const s = h / 8, postos = [];
    for (const c of ['m-papel', 'm-fato', 'm-duv', 'm-cita']) {
      const p = r.P[c]; if (!p) continue; let d = ''; const q = RAIO[c] * (h === 8 ? 1 : c === 'm-papel' ? .72 : .85);
      for (const x of v.it) {
        if (TIPO(x, v) !== c || x.t > ate) continue; let px = X(x.t); if (xb > xa && x.t >= v.de - .01 && x.t <= v.ate + .01) px = xb - xa < h ? (xa + xb) / 2 : lim(px, xa + h / 2, xb - h / 2);
        if (postos.some(([y, e]) => Math.abs(y - px) < q + e + 1.6 * s)) continue; postos.push([px, q]); d += bola(px, q);
      }
      p.setAttribute('d', d);
    }
  }
  /* O começo do desenho da pessoa: é ali que o nome quer ficar */
  const comeco = r => r.v.vivo ? A1 : Math.min(r.v.t0 ?? Infinity, r.v.it[0]?.t ?? Infinity);
  /* Quanto da linha existe naquele instante: nasce, vive e se apaga */
  const presenca = (r, t) => r.v.vivo ? lim((t - HOJE) / .45, 0, 1) : t <= r.a ? 0 : t <= r.b ? lim((t - r.a) / 1.1 + .02, 0, 1) : lim(1 - (t - r.b) / (r.v.morte != null ? SOME : 2), 0, 1);
  function brilho(r, t) { // quem só talvez vivia aparece mais claro
    const v = r.v, firme = v.vivo ? 1 : v.de == null ? 0 : lim((t - desde(v)) / 1.5 + 1, 0, 1) * lim((v.ate - t) / 1.5 + 1, 0, 1); return t > r.b ? .55 : mix(.55, 1, firme);
  }

  const pinta = () => relogio.liga(passo), passo = () => { pintaJa(); return false; };
  function pintaJa() {
    if (!linhas.length || !palco.clientWidth) return; olha();
    const p = J.valor, q = 1 - p, t = anos.t, s = juntos ? S0 : V, topo = G.T + s.y, c = celular();
    if (kRegua !== E.k) { pintaRegua(); kRegua = E.k; }
    const corte = Math.min(p ? t + q * q * (A1 - A0) : Infinity, abre < 1 ? A0 + (A1 - A0) * abre : Infinity), xt = tela(t);
    let hJ = 0, yJ = 0;
    if (p) {
      let soma = 0, ult = -1; for (const r of linhas) { const e = presenca(r, t), w = liso(e / .5); r.op = liso((e - .35) / .65) * brilho(r, t); r.pz = w * r.peso; if (r.r !== ult && r.pz) { r.vao = .5 * w; ult = r.r; } else r.vao = 0; soma += r.pz + r.vao; } // a linha abre antes de o nome chegar, e só fecha depois que ele saiu
      const cabe = G.B - G.T - 8; hJ = lim(cabe / Math.max(1, soma), c ? 15 : 17, c ? 32 : 40); G.eJ = Math.min(c ? .92 : 1, hJ / 20); V.total = soma * hJ; yJ = V.total < cabe ? G.T + (cabe - V.total) / 2 : G.T + yU;
    }
    const gx = `translate(${n2(E.x)} 0)`; gGrade.setAttribute('transform', gx); gGrade.setAttribute('opacity', n2(mix(1, .5, p)));
    const foco = document.activeElement;
    for (const r of linhas) {
      const sy = topo + r.y + r.ly; let y = sy, op = 1, e = 1, pr = 0;
      if (p) { yJ += (r.vao + r.pz / 2) * hJ; if (r.pz) { pr = p; y = mix(sy, yJ, p); op = mix(1, r.op, p); e = mix(1, G.eJ, p); } else op = 1 - 3.5 * p; yJ += r.pz / 2 * hJ; } // quem não vivia no ano some onde está
      if (corte < Infinity && !p) op *= lim((corte - comeco(r)) / 9, 0, 1);
      const ve = op > .015 && y > G.rt - 20 && y < G.H + 30 || r.g === foco && !p; if (ve !== r.vis) { r.vis = ve; r.g.style.display = ve ? '' : 'none'; } if (!ve) continue;
      r.Y = y; r.y0 = p < .5 ? y - r.ly : y - r.pz * hJ / 2; r.y1 = p < .5 ? y - r.ly + r.h : y + r.pz * hJ / 2; r.on = op > .2;
      if (r.op_ !== op) { r.op_ = op; r.g.setAttribute('opacity', n2(op)); } r.g.setAttribute('transform', `translate(0 ${n2(y)})`); r.bar.setAttribute('transform', gx); pintaFila(r, corte);
      // o nó de quem vivia no ano marcado, em cima da linha do ano
      const no = q * (r.e && !r.v.vivo ? 1 : 0); if (no) { r.no_.setAttribute('cx', n1(X(t))); r.no_.setAttribute('opacity', n2(no)); } if (r.noV !== !!no) { r.noV = !!no; r.no_.style.display = no ? '' : 'none'; }
      nomeNoLugar(r, pr, e);
    }
    linha.setAttribute('x', n1(xt - .75)); linha.setAttribute('y', G.rt + G.rh); linha.setAttribute('height', G.H);
    gFios.setAttribute('opacity', q); gFios.setAttribute('transform', `translate(${n2(E.x)} ${n2(topo)})`);
    html.style.transform = `translateY(${n2(topo)}px)`; html.style.opacity = n2(lim(1 - p * 3, 0, 1)); html.style.visibility = p > .4 ? 'hidden' : '';
    for (const g of grupos) { g.el.style.transform = `translateY(${n1(lim(-s.y, g.y, Math.max(g.y, g.fim - g.h)))}px)`; const preso = -s.y > g.y + 1; if (g.preso !== preso) g.el.classList.toggle('presa', g.preso = preso); }
    if (!trilho.hidden) { const b = trilho.lastChild, h = Math.max(18, (G.B - G.T) / H * G.tr); b.style.height = n1(h) + 'px'; b.style.transform = `translateY(${n1(lim(-s.y / Math.max(1, H - G.B + G.T), 0, 1) * (G.tr - h))}px)`; } trilho.style.opacity = beiraD.style.opacity = capa.style.opacity = n2(q);
    pintaEco(t, p); reguaNoLugar(xt); if (aceso && !p) pintaFios();
  }
  function nomeNoLugar(r, p, e) {
    const q = 1 - p, v = r.v, fn = r.fn; let sx, sy = -r.ly + 19;
    if (v.vivo) { sx = tela(A1) - 16 - r.w; sy = 5; } else {
      const c = tela(comeco(r)); sx = lim(c, G.l - 2, Math.max(G.l - 2, G.fim - r.w - 2)); if (r.g.classList.contains('leve')) sy = -11;
      const s = p ? 0 : tela(r.zt) < G.l - 8 ? -1 : c > G.fim ? 1 : 0; if (s) sx -= s * 12; if (s !== r.s) { r.s = s; r.seta.setAttribute('d', !s ? '' : s < 0 ? `M-6 ${-fn * .33 - 4}l-4 4 4 4` : `M${n1(r.w + 6)} ${-fn * .33 - 4}l4 4-4 4`); } // a vida toda ficou para um lado da tela
    }
    r.lx = mix(sx, G.hx + 14 + (estado.origem === 'nao' || v.vivo ? 0 : (24 - r.dx) * e), p); const ly = mix(sy, fn * .34 * e, p); r.rot.setAttribute('transform', `translate(${n1(r.lx)} ${n1(ly)})${e < 1 ? ` scale(${n2(e)})` : ''}`);
    const junto = p > .5; if (junto !== r.junto) { // no aperto, o nome perde os do meio, mas nunca o primeiro nem o último
      r.junto = junto; const c = celular(), w = (G.rot - 24) / (c ? .92 : 1) - 24 - (c ? 52 : 76), n = junto ? encurta(r.nm, w / fn, r.pf, r.pos && PES.get(r.pos).titulo) : r.nc; if (r.tn.textContent !== n) r.tn.textContent = n; r.wj = r.dx + larg(n, fn, r.pf, 'nome'); r.ta.textContent = junto ? aoFim(r) : r.an; r.lw = junto ? r.wj + 50 : r.w;
    }
    if (r.pv !== p) { r.pv = p; r.ta.setAttribute('fill-opacity', n2(lim(Math.abs(1 - 2 * p) * 1.3 - .3, 0, 1))); r.sl?.setAttribute('opacity', n2(lim(1 - 2 * p, 0, 1))); r.vz.setAttribute('opacity', n2(lim(1 - 4 * p, 0, 1))); }
  }
  /* A idade, ou as datas de quem se apaga, só entram se couberem inteiras depois do nome */
  const aoFim = r => { const s = r.dito || ''; return s && r.wj + 8 + larg(s, 13, 400, 'ui') > (G.rot - 18) / (G.eJ || .92) ? '' : s; };
  function encurta(s, max, peso, titulo) {
    const cabe = t => larg(t, 16, peso, 'nome') / 16 <= max; if (cabe(s)) return s; if (titulo && s.startsWith(titulo + ' ')) s = s.slice(titulo.length + 1); if (cabe(s)) return s; const l = pedacos(s);
    while (l.length > 2) { l.splice(l.length - 2, 1); if (cabe(l.join(' '))) break; } return l.join(' ');
  }

  /* ---------- 6. A régua ---------- */
  function pintaRegua() {
    const k = E.k, c = celular(), passo = [1, 2, 5, 10, 20, 50, 100].find(s => s * k >= (c ? 44 : 54)) || 100, fino = [1, 5, 10, 20].find(s => s * k >= 5) || 20, base = G.rh - 13, largo = passo >= 10 ? 50 : passo >= 2 ? 10 : 5; let tk = '', gr = ''; const tx = [];
    for (let a = A0 - 200; a <= HOJE; a += fino) if (a % passo) tk += `M${n1(X(a + .5))} ${G.rh - 5}v5`;
    for (let a = Math.ceil(A0 / largo) * largo; a < HOJE - largo / 4; a += largo) gr += `M${n1(X(a + .5))} ${G.rt + G.rh}V${G.H}`;
    for (let a = Math.ceil((A0 - 200) / passo) * passo; a <= HOJE; a += passo) { if (X(A1) - X(a) > 58 || a === HOJE) tx.push(S('text', { x: n1(X(a + .5)), y: base, class: 'num' }, a)); }
    if (passo > 1) tx.push(S('text', { x: n1(X(A1) - 2), y: base, class: 'num hoje' }, 'hoje'));
    numeros = tx.map(el => ({ el, x: +el.getAttribute('x') - (el.classList.contains('hoje') ? 13 : 0), w: 17 }));
    reguaG.replaceChildren(S('path', { class: 'tk', d: tk }), S('path', { class: 'dv', d: EPOCAS.map(([a]) => a > A0 ? `M${n1(X(a))} 7v11` : '').join('') }), ...tx);
    gGrade.replaceChildren(S('path', { class: 'gr', d: gr }), S('path', { class: 'fimH', d: `M${n1(X(A1))} ${G.rt + G.rh}V${G.H}` }));
  }
  /* A régua, o ano marcado e os nomes das épocas, que ficam na linha de cima e acompanham a borda, longe da pílula do ano */
  function reguaNoLugar(xt) {
    const l = beira.valor, r = G.rr; if (regua.l_ !== l || regua.r_ !== r) { regua.l_ = l; regua.r_ = r; regua.style.left = n1(l) + 'px'; regua.style.width = n1(r - l) + 'px'; regua.style.top = G.rt + 'px'; regua.style.height = G.rh + 'px'; capa.style.width = (G.aberto && !celular() ? n1(Math.max(0, l - 10)) : 0) + 'px'; } // de perto, as barras param na beira do cartão
    reguaG.setAttribute('transform', `translate(${n2(E.x - l)} 0)`);
    const m = (meiaPega ||= pega.offsetWidth / 2), px = lim(xt - l, m + 5, r - l - m - 5); pega.style.transform = `translateX(${n1(px - m)}px)`; const fora = Math.abs(px - xt + l) > m; if (pega.fora !== fora) pega.classList.toggle('fora', pega.fora = fora);
    for (const t of numeros) { const x = t.x + E.x - l, ve = Math.abs(x - px) > m + t.w + 5 && x > 24 && x < r - l - 24; if (t.ve !== ve) { t.ve = ve; t.el.style.display = ve ? '' : 'none'; } }
    const xb = tela(ABOLICAO) - l, wa = larg('Abolição', 12, 500, 'ui'); let livreAb = true;
    EPOCAS.forEach(([a, b, n], i) => {
      const e = epocas.children[i], w = larg(n, 12, 500, 'ui'), x0 = tela(a) - l, x1 = Math.min(tela(b), r) - l, x = Math.max(x0 + 7, 14), cabe = x + w + 8 < x1; e.setAttribute('x', n1(x)); e.style.display = cabe ? '' : 'none'; if (n === 'Império' && cabe && x + w + 14 > xb - 8 - wa) livreAb = false; if (n === 'Império' && !cabe && x0 + 10 > xb - 8 - wa) livreAb = false;
    });
    const [ab, pt] = [...epocas.children].slice(-2), tem = ABOLICAO > A0 && xb > 14 && xb < r - l - 14; pt.style.display = ab.style.display = tem && livreAb && xb - 8 - wa > 10 ? '' : 'none'; pt.setAttribute('cx', n1(xb - 2)); ab.setAttribute('x', n1(xb - 8));
  }

  /* ---------- 7. O ano marcado: quem vivia e o que aconteceu ---------- */
  function conta(a) { // pista não entra na conta
    const c = [], t = [], s = []; for (const r of linhas) { const e = noAno(r.v, a); if (e) ((r.pos ? ePista(r.pos) : r.no.nivel === 'pista') ? s : e === 'certo' ? c : t).push(r); } return { c, t, s };
  }
  const contagem = n => `${n.c.length ? `${n.c.length} ${n.c.length > 1 ? 'vivos' : 'vivo'} com certeza` : 'Ninguém vivo com certeza'}${n.t.length ? `, ${n.t.length} talvez` : ''}`;
  function idade(r, a) {
    const v = r.v; if (v.vivo || v.nasc == null || v.nascTipo === 'fraco') return '';
    const n = a - piso(v.nasc), m = v.morte != null && piso(v.morte) === a; if (n <= 0) return m ? '' : 'nasce neste ano';
    return m ? 'morre neste ano' : `${v.margem > 0 ? (n < 2 ? 'perto de ' : 'uns ') : ''}${n} ${n === 1 ? 'ano' : 'anos'}`;
  }
  const curta = s => celular() ? s.replace('perto de 1 ano', 'bebê').replace(/^(uns \d+) anos/, '$1') : s;
  const aoLado = (r, a) => r.v.vivo ? (r.v.talvez ? 'talvez' : r.no?.sexo === 'F' || r.pos && eMulher(r.pos) ? 'viva' : 'vivo') : a > r.b ? (celular() || r.v.morte == null ? '' : r.an) : r.pista ? 'só pista' : r.e === 'talvez' ? 'talvez' : curta(idade(r, a).replace(' neste ano', ''));

  /* O fato do ano: o que mais pesa no último ano com notícia. Casamento, nascimento e morte de quem está mais perto vêm antes de papel avulso */
  const peso = e => e.brasil ? 9 : (/^casa|casamento/i.test(e.titulo) ? 4 : /^(?:nasce|morre)/i.test(e.titulo) ? 3.4 : /batismo|óbito/i.test(e.titulo) ? 2.6 : e.fato ? 3 : 2) - Math.min(9, ...e.gente.map(ger)) * .08;
  let filtrados = null;
  const eventosD = () => { evs ||= [...eventos(), ...BRASIL.filter(e => e.ano >= anos.comeco)].filter(e => e.ano <= HOJE).sort((a, b) => a.ano - b.ano || dataNum(a.data) - dataNum(b.data)); const k = `${op.ramo}|${estado.pistas}`; if (filtrados?.k !== k) filtrados = { k, l: evs.filter(e => e.brasil || (!op.ramo || e.gente.some(q => ramo(q) === op.ramo)) && (estado.pistas || !e.gente.length || e.gente.some(q => !ePista(q)))) }; return filtrados.l; };
  function fatoAte(a, depois = -1) { let m = null; for (const e of eventosD()) { if (e.ano > a) break; if (e.ano > depois && (!m || (depois < 0 && e.ano > m.ano) || peso(e) > peso(m))) m = e; } return m; }
  const dest = { e: null, ano: 0, quando: 0 };
  function mostraFato(a, forca) {
    const agora = performance.now(), correndo = anos.tocando && !forca; let e;
    if (correndo && a >= dest.ano) { // andando, cada fato fica na tela o bastante para ser lido
      if (agora - dest.quando < 1900 && a - dest.ano < 9 * anos.velocidade) return; e = fatoAte(a, Math.max(dest.ano, a - 9)); if (!e) { if (dest.e && a - dest.e.ano > 9) e = null; else return; }
    } else { e = fatoAte(a); if (e && a - e.ano > 12) e = null; }
    dest.ano = a; if (e === dest.e && !forca) return; dest.e = e; dest.quando = agora; const c = $('.dt-1', lei), dia = e && diaMes(e.data);
    c.innerHTML = !e ? `<p class="nada">${tempo(a)}${anos.tocando ? '' : '<br>Nada anotado perto deste ano.'}</p>` : `<${e.brasil ? 'p' : 'button type="button"'} class="dt-fato t${ramo(e.gente[0] || 0)}"${e.brasil ? '' : e.doc ? ` data-doc="${esc(e.doc.slug)}"` : ` data-abre="${e.gente[0]}"`}><small><i></i>${dia ? `${esc(dia)} de ${e.ano}` : `Em ${e.ano}`}</small><span>${T(e.titulo)}</span></${e.brasil ? 'p' : 'button'}>`;
    if (!forca && (anos.tocando || !anos.andando)) c.firstElementChild.animate([{ opacity: 0, translate: calmo() ? '0' : '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' });
  }
  /* O fato em destaque acende um anel na barra da pessoa, que abre e some */
  function pintaEco(t, p) {
    const e = dest.e, r = p > .8 && e?.gente.length && linhas.find(x => x.pos && e.gente.includes(x.pos) && x.vis && x.on), z = r && quando(e.data, e.ano), d = r ? (t - z) / 5 : -1; if (d < 0 || d > 1) { eco.style.display = 'none'; return; }
    eco.style.display = ''; eco.setAttribute('class', `eco t${r.r}`); eco.setAttribute('cx', n1(tela(z))); eco.setAttribute('cy', n1(r.Y)); eco.setAttribute('r', n1(5 + 13 * (1 - (1 - d) ** 3))); eco.setAttribute('opacity', n2((1 - d) * .9));
  }

  let feito = null, tLista = 0;
  function marcaAno(forca) {
    const a = anos.ano, chave = `${a}|${op.ramo}|${op.parentes}|${estado.pistas}|${estado.esconder}`; if (!forca && feito === chave) return; feito = chave;
    const n = conta(a), ct = contagem(n);
    for (const r of linhas) { const e = noAno(r.v, a); r.e = r.v.vivo ? '' : e; if (juntos || J.valor || forca) { const s = aoLado(r, a); r.dito = s; if (r.junto) { const f = aoFim(r); if (r.ta.textContent !== f) r.ta.textContent = f; } } if (r.sim !== e) { r.sim = e; r.no_.classList.toggle('talvez', e === 'talvez'); } }
    $('b', pega).textContent = a; pega.setAttribute('aria-valuenow', a); pega.setAttribute('aria-valuetext', `Em ${a}: ${ct}`);
    $('.dt-num', lei).textContent = a; $('.dt-ct', lei).innerHTML = `<span>${n.c.length ? `<b>${n.c.length}</b> ${n.c.length > 1 ? 'vivos' : 'vivo'} ${a >= HOJE ? 'hoje' : 'com certeza'}` : 'Ninguém com certeza'}</span>${n.t.length ? ` <span><b>${n.t.length}</b> talvez</span>` : ''}`;
    mostraFato(a, forca); clearTimeout(tLista); if (forca || !anos.andando) listas(n, a); else tLista = setTimeout(() => listas(conta(anos.ano), anos.ano), 140); // andando depressa, a lista espera
  }
  function listas(n, a) {
    const rolo = $('.dt-rolo', lei), ev = eventosD(), aqui = ev.filter(e => e.ano === a), ante = ev.filter(e => e.ano < a).pop(), dep = ev.find(e => e.ano > a);
    const le = (e, longe) => `<li class="t${ramo(e.gente[0] || 0)}">${e.brasil ? '<p>' : `<button type="button" ${e.doc ? `data-doc="${esc(e.doc.slug)}"` : `data-abre="${e.gente[0]}"`}>`}<small><i></i>${longe ? `Em ${e.ano}` : esc(diaMes(e.data)) || 'Neste ano'}</small><span>${T(e.titulo)}</span>${e.brasil ? '</p>' : '</button>'}</li>`;
    const lp = (l, cls) => `<ul class="${cls}">${l.map(r => { const i = cls === 'ct' ? idade(r, a) : ''; return `<li><button type="button" class="t${r.r}" ${r.pos ? `data-abre="${r.pos}"` : `data-gente="${esc(r.id)}"`}><i></i><span>${T(r.nm)}</span>${i ? `<small>${i}</small>` : ''}</button></li>`; }).join('')}</ul>`;
    rolo.scrollTop = 0; rolo.innerHTML = `<section><h4>${aqui.length ? tempo(a) : 'Nada anotado neste ano. O mais perto:'}</h4><ul class="ev">${aqui.length ? aqui.slice(0, 30).map(e => le(e)).join('') : [ante, dep].filter(Boolean).map(e => le(e, true)).join('')}</ul></section>
      ${n.c.length ? `<section><h4>Vivos com certeza</h4>${lp(n.c, 'ct')}</section>` : ''}
      ${n.t.length ? `<section><h4>Talvez vivos</h4>${lp(n.t, 'tv')}<p class="nota">${a >= HOJE ? 'Não achamos notícia da morte, mas ninguém disse que a pessoa vive.' : `Temos notícia da pessoa em outro ano, mas nada prova que vivia neste. Sem o nascimento ou a morte, contamos até ${FOLGA} anos antes da primeira notícia ou depois da última.`}</p></section>` : ''}
      ${n.s.length ? `<section><h4>Só pista</h4>${lp(n.s, 'tv')}<p class="nota">Pista não entra na conta.</p></section>` : ''}
      ${a >= HOJE || !omite({ vivo: true }) ? '' : '<p class="nota">Quem está vivo hoje não entra na conta: a página não mostra as datas deles.</p>'}<button type="button" class="lk dt-tudo">Ver tudo, ano a ano</button>`;
  }

  /* ---------- 8. O cartão do ano e o botão de tocar ---------- */
  function abreLei(sim, ms = 400, v = 0) {
    const c = celular(); lei.classList.toggle('aberta', sim); document.body.classList.toggle('dt-aberta', c && sim); $('.dt-rolo', lei).inert = !sim;
    const b = $('.dt-abre', lei); b.setAttribute('aria-expanded', sim); b.setAttribute('aria-label', sim ? 'Recolher o cartão do ano' : 'Ver quem vivia neste ano'); if (!mede()) return;
    G.leiAlta = sim ? c ? Math.min(G.leiMax, G.hF + $('.dt-rolo', lei).scrollHeight) : G.leiMax : G.hF;
    if (!ms || calmo()) { alto.poe(G.leiAlta); beira.poe(G.rl); } else { alto.vai(G.leiAlta, { velocidade: v, resposta: ms / 1000 }); beira.vai(G.rl, { resposta: ms / 1000 }); }
    if (!juntos && linhas.length && feitaPara !== `${G.R}|${G.l}`) { datas.fixa(arruma); if (V.tocado) V.poe(); else { V.min = Math.min(V.min, V.k); const k = G.kmin; V.leva({ k, x: G.l }, ms); V.min = k; } }
    pinta();
  }
  function junta(sim, ms = 600) {
    if (sim === juntos) return; escondeDica(); poeAnel(null); V.para();
    if (sim) { S0 = { x: V.x, y: V.y, k: V.k, tocado: V.tocado }; leiAntes = lei.classList.contains('aberta'); noAlto = leiAntes; }
    juntos = sim; palco.classList.toggle('juntos', sim); lei.classList.toggle('junto', sim); lei.classList.toggle('alto', noAlto); if (!sim) lei.classList.toggle('aberta', leiAntes); mede();
    if (sim) { V.min = V.k = kU = G.kJ; V.y = yU = 0; V.tocado = false; } else { Object.assign(V, S0); V.min = G.kmin; if (!V.tocado) { V.k = G.kmin; V.x = G.l; } S0 = null; V.prende(V); }
    if (ms && !calmo()) J.vai(sim ? 1 : 0, { resposta: ms / 1000 }); else J.poe(sim ? 1 : 0);
    abreLei(sim ? false : leiAntes, ms ? 420 : 0); marcaAno(true); poeBotao();
  }
  function poeBotao() {
    const t = anos.tocando, b = $('.dt-toca', lei); lei.classList.toggle('tocando', t); b.setAttribute('aria-label', t ? 'Pausar' : juntos ? 'Continuar' : 'Tocar os anos'); $('span', b).textContent = t ? 'Pausar' : juntos && anos.ano < HOJE ? 'Continuar' : 'Tocar os anos';
    $('.dt-vel', lei).textContent = { .5: '½×' }[anos.velocidade] || anos.velocidade + '×';
  }
  /* O passo dos anos: começa um ano antes da primeira pessoa com data firme, corre onde não há ninguém nem papel e demora onde há */
  function toca() {
    const firmes = linhas.filter(r => !r.pista && !r.v.vivo && r.v.de != null), de = firmes.length ? Math.min(...firmes.map(r => piso(r.v.de))) - 1 : anos.comeco - 2, n = new Map(); for (const e of eventosD()) n.set(e.ano, (n.get(e.ano) || 0) + (e.doc || e.brasil ? 1 : .6));
    anos.toca(anos.compasso(de, HOJE, a => (firmes.some(r => a >= piso(r.v.de) && a <= piso(r.v.ate)) ? .55 : .15) + .7 * Math.sqrt(Math.min(4, n.get(a) || 0))));
  }
  const naTela = () => estado.modo === 'datas' && estado.aba === 'arvore';
  anos.aoMudar(() => { if (!naTela() || !linhas.length) { feito = null; return; } if (anos.tocando && !juntos) junta(true); if (lei.classList.contains('tocando') !== anos.tocando || lei.fim !== anos.ano >= HOJE) { lei.fim = anos.ano >= HOJE; poeBotao(); if (!anos.tocando) marcaAno(true); } marcaAno(); segueAno(); pinta(); }, { fino: true });
  /* De perto, a régua anda junto quando o ano chega na beira */
  function segueAno() { if (juntos || !V.tocado || mz.andando) return; const x = V.x + (anos.t - A0) * V.k, f = 34, a = G.l + f, b = G.fim - f; if (x < a) V.x += a - x; else if (x > b) V.x += b - x; else return; V.prende(V); }

  /* ---------- 9. Acender a pessoa, os pais, os filhos e o caminho ---------- */
  function acendeJa() {
    const pos = aceso; palco.classList.toggle('foco', !!pos); palco.classList.toggle('sopro', !!pos && pos !== estado.sel); const s = pos ? new Set([...caminho(pos), 1, 2 * pos, 2 * pos + 1]) : new Set();
    for (const r of linhas) { r.g.classList.toggle('aceso', s.has(r.pos)); r.g.classList.toggle('alvo', !!pos && (estado.gente || estado.irm ? r.id === (estado.gente || estado.irm) : r.pos === pos)); if (r.no && r.g.classList.contains('alvo')) r.g.classList.add('aceso'); }
    $$('.cel', html).forEach(e => e.classList.toggle('aceso', s.has(+e.dataset.pos))); if (pos) pintaFios(); else gFios.replaceChildren();
  }
  /* Fio fino: do nascimento do filho até a barra do pai e da mãe. Só onde o nascimento tem data. */
  function pintaFios() {
    const pos = aceso, k = `${pos}|${E.k}|${feitaPara}|${linhas.length}`; if (gFios.feito === k) return; gFios.feito = k;
    const L = new Map(linhas.filter(r => r.pos).map(r => [r.pos, r])), f = [], y = q => L.get(q).y + L.get(q).ly;
    const liga = c => {
      const v = L.has(c) && vidaDe(c); if (!v || v.nasc == null) return; const x = n1(X(v.nasc));
      for (const q of [2 * c, 2 * c + 1]) if (L.has(q) && (c === pos || q === pos || caminho(pos).includes(q))) f.push(S('path', { class: `fioD t${ramo(q)}${ePista(q) || v.nascTipo !== 'firme' ? ' fraco' : ''}`, d: `M${x} ${y(c) + 7}V${y(q) - 6}` }), S('circle', { class: `noD t${ramo(q)}`, cx: x, cy: y(q), r: 3.2 }));
    };
    liga(pos); caminho(pos).slice(1).forEach(liga); gFios.replaceChildren(...f);
  }

  /* ---------- 10. Mouse, dedo e teclado ---------- */
  function alvo(e) {
    const b = area.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (y < G.rt + G.rh) return null;
    const r = linhas.find(q => q.vis && q.on && y >= q.y0 && y < q.y1); if (!r) return null; const perto = Math.abs(y - r.Y) <= (celular() ? 14 : 10), ate = J.valor > .5 ? anos.t : Infinity;
    if (perto && r.v.it.length) {
      let m = null, dm = celular() ? 14 : 8; for (const it of r.v.it) { const d = Math.abs(tela(it.t) - x) - (it.docs.length ? .5 : 0); if (it.t <= ate && d < dm) { dm = d; m = it; } }
      if (m) return { r, it: m, junto: r.v.it.filter(q => Math.abs(q.t - m.t) * E.k < 1.2) };
    }
    if (x >= r.lx - 8 && x <= r.lx + r.lw + 8) return { r };
    if (perto && (r.v.vivo ? Math.abs(tela(A1) - x) < 14 : x >= tela(r.a) - 4 && x <= tela(Math.min(r.b, ate)) + 4)) return { r };
    return null;
  }
  const PROVA = { cita: 'Só é citado aqui. Não prova que vivia.', post: 'É uma citação depois da morte.', cduvida: 'Só é citado aqui, e pode ser outra pessoa.', duvida: 'Pode ser outra pessoa.', nduvida: 'Não é certo.', mduvida: 'Pode ser outra pessoa.' };
  function dicaMarca(m) {
    const mu = m.r.pos ? eMulher(m.r.pos) : m.r.no.sexo === 'F', l = m.junto.slice(0, 4);
    return `<b>${T(m.r.nm)}</b>${l.map(x => `<span class="dt-l"><em>${esc(dataBonita(x.data) || x.ano)}</em>${T(x.texto)}${x.papel ? ` ${T(maiuscula(x.papel))}.` : ''}</span>${PROVA[x.cl] ? `<span class="dt-p">${mu ? PROVA[x.cl].replace('é citado', 'é citada') : PROVA[x.cl]}</span>` : ''}`).join('')}${m.junto.length > 4 ? `<span class="dt-p">E mais ${m.junto.length - 4}.</span>` : ''}${m.it.docs.length ? '<span class="dt-a">Clique para ver o papel</span>' : ''}`;
  }
  function dicaPessoa(r) {
    if (r.no) return `<b>${T(r.nm)}</b><span>${T([maiuscula(relacaoCom(r.id)) + daRaiz(), anosDe(r.id)].filter(Boolean).join(', '))}</span>`;
    const f = frase(r.v, eMulher(r.pos)); return htmlDica({ pos: r.pos, tipo: 'pessoa' }) + (f ? `<span class="dt-p">${esc(f)}</span>` : '');
  }
  function passa(e) {
    if (e.pointerType === 'touch' || V.arrastou || pegando || anos.tocando) return;
    const c = e.target.closest?.(':is(.dt-rolo,.dt-sem) [data-abre]'); if (c) { poeSobre(+c.dataset.abre); return; }
    const m = e.target.closest('.dt-area') && !e.target.closest('button,.dt-regua,.dt-trilho') ? alvo(e) : null; area.classList.toggle('mira', !!m); poeAnel(m);
    if (!m) { datas.apaga(); return; }
    poeSobre(m.r.pos || 0); sobre = { pos: m.r.pos || 0 }; mostraDica(m.it ? dicaMarca(m) : dicaPessoa(m.r), e.clientX, m.r.y0 + (J.valor > .5 ? 0 : 4), m.r.y1);
  }
  function poeSobre(pos) { if (sobre?.pos === pos) return; sobre = { pos }; if (J.valor < .5) datas.acende(pos || estado.sel || 0); }
  function poeAnel(m) { if (!m?.it) { anel.style.display = 'none'; return; } anel.style.display = ''; anel.setAttribute('class', `anelD t${m.r.r}`); anel.setAttribute('cx', n1(tela(m.it.t))); anel.setAttribute('cy', n1(m.r.Y)); }

  let pegando = false, painelAntes = true;
  function foca(id) { // a linha pode estar fora da tela, e o que não aparece não recebe foco
    const r = linhas.find(x => x.id === id), e = r ? r.g : $(`.dt-sem [data-pos="${String(id).slice(1)}"]`, html); if (!e) return;
    if (r) { r.vis = true; r.g.style.display = ''; } $$('.fl[tabindex="0"],.cel[tabindex="0"]', palco).forEach(x => x.setAttribute('tabindex', -1)); e.setAttribute('tabindex', 0); e.focus({ preventScroll: true }); if (!juntos) datas.traz(r ? r.id : +String(id).slice(1));
  }
  const estica = (v, [a, b], t) => calmo() ? lim(v, a, b) : v < a ? a - elastico(a - v, t) : v > b ? b + elastico(v - b, t) : v;
  const agarra = (el, id) => { try { el.setPointerCapture(id); } catch { /* o ponteiro já saiu */ } };
  function ligaMouse() {
    const dedos = new Map(), rastro = new Rastro(), xDe = e => e.clientX - area.getBoundingClientRect().left; let ini = null, g = null, tR = 0;
    palco.addEventListener('wheel', e => {
      if (e.target.closest('.dt-rolo') && lei.classList.contains('aberta')) return; e.preventDefault(); if (dedos.size) return; V.para(); poeAnel(null); datas.apaga(); const p = e.deltaMode === 1 ? 18 : 1, dx = e.deltaX * p, dy = e.deltaY * p;
      // na régua, ou com Ctrl e com a pinça do touchpad, a roda aproxima; em cima das pessoas, ela anda por elas. Com as vidas juntas, ela anda nos anos
      if (e.ctrlKey || e.metaKey || !juntos && e.target.closest('.dt-regua')) { V.tocado = true; V.zoom(Math.exp(-lim(dy, -60, 60) * (e.ctrlKey ? .012 : .0036)), xDe(e)); return; }
      if (juntos) { anos.leva(anos.t + (Math.abs(dx) > Math.abs(dy) ? dx : dy) / V.k); return; }
      if (e.shiftKey && !dx) { V.x -= dy; V.tocado = true; } else { V.y -= dy; if (Math.abs(dx) > Math.abs(dy) * .6 && V.k > V.min * 1.01) { V.x -= dx; V.tocado = true; } } V.poe();
    }, { passive: false });
    let gesto = null; // a pinça do trackpad no Safari vem por outro caminho
    palco.addEventListener('gesturestart', e => { e.preventDefault(); if (!dedos.size) { V.para(); gesto = { k: V.k }; } }); palco.addEventListener('gesturechange', e => { e.preventDefault(); if (gesto && e.scale > 0) { V.tocado = true; V.zoom(gesto.k * e.scale / V.k, xDe(e)); } }); palco.addEventListener('gestureend', e => { e.preventDefault(); gesto = null; });

    /* A régua. Parada, a pílula do ano vai com o dedo; com as vidas juntas, é a fita dos anos que corre por baixo dela. */
    let r0 = null;
    regua.addEventListener('pointerdown', e => {
      if (e.button > 0 || dedos.size) return; e.stopPropagation(); V.para(); anos.pausa(); escondeDica(); pegando = true; pega.classList.add('pegando'); agarra(regua, e.pointerId); const x = xDe(e), naPega = e.target.closest('.dt-pega');
      r0 = juntos ? { x, t: anos.t } : { d: naPega ? x - lim(tela(anos.t), beira.valor, G.rr) : 0 }; rastro.limpa().poe(x, 0, e.timeStamp); if (!juntos && !naPega) anos.vai(piso(anoEm(x)));
    });
    regua.addEventListener('pointermove', e => { if (!pegando) return; const x = xDe(e); rastro.poe(x, 0, e.timeStamp); if (juntos) anos.leva(r0.t - (x - r0.x) / E.k); else { if (Math.abs(rastro.p[0].x - x) < .5) return; anos.leva(anoEm(x - r0.d)); } });
    const larga = e => { if (!pegando) return; pegando = false; pega.classList.remove('pegando'); const v = rastro.velocidade(e.timeStamp).x / E.k; if (juntos) anos.larga(-v); else if (rastro.p.length > 1) anos.larga(v, .992); };
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) regua.addEventListener(t, larga);

    let rolando = false; const rola = e => { const b = trilho.getBoundingClientRect(); V.leva({ y: -lim((e.clientY - b.top) / b.height, 0, 1) * H + (G.B - G.T) / 2 }, 160); };
    trilho.addEventListener('pointerdown', e => { e.stopPropagation(); rolando = true; agarra(trilho, e.pointerId); rola(e); });
    trilho.addEventListener('pointermove', e => { if (rolando) rola(e); }); for (const t of ['pointerup', 'pointercancel']) trilho.addEventListener(t, () => { rolando = false; });

    const comeca = () => { const l = [...dedos.values()], c = area.getBoundingClientRect().left; g = { x: V.x, y: V.y, k: V.k, t: anos.t, px: l.reduce((s, p) => s + p.x, 0) / l.length - c, py: l.reduce((s, p) => s + p.y, 0) / l.length, q: l.length > 1 ? Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y) || 1 : 0 }; rastro.limpa(); };
    area.addEventListener('pointerdown', e => {
      if (e.button > 0 || e.target.closest('.dt-regua')) return; V.pegou = mx.andando && Math.abs(mx.velocidade) > 90 || my.andando && Math.abs(my.velocidade) > 90 || juntos && anos.andando; V.para(); anos.pausa(); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (dedos.size === 1) { ini = { x: e.clientX, y: e.clientY }; V.arrastou = false; } comeca();
    });
    area.addEventListener('pointermove', e => {
      const d = dedos.get(e.pointerId); if (!d) return; d.x = e.clientX; d.y = e.clientY;
      if (dedos.size === 1 && !V.arrastou) { if (Math.hypot(d.x - ini.x, d.y - ini.y) < (e.pointerType === 'touch' ? 8 : 5)) return; V.arrastou = true; agarra(area, e.pointerId); area.classList.add('arrastando'); escondeDica(); poeAnel(null); comeca(); return; }
      const l = [...dedos.values()], cx = l.reduce((s, p) => s + p.x, 0) / l.length - area.getBoundingClientRect().left, cy = l.reduce((s, p) => s + p.y, 0) / l.length;
      if (l.length > 1) { V.arrastou = V.tocado = true; const k = lim(g.k * Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y) / g.q, V.min, V.max); V.x = cx - (g.px - g.x) * k / g.k; V.k = k; V.y = g.y + cy - g.py; V.poe(); return; }
      rastro.poe(cx, cy, e.timeStamp); const m = V.limites(V.k); V.y = estica(g.y + cy - g.py, m.y, G.B - G.T);
      if (juntos) anos.leva(g.t - (cx - g.px) / V.k); else { V.x = estica(g.x + cx - g.px, m.x, G.fim - G.l); if (V.k > V.min * 1.01) V.tocado = true; } pinta();
    });
    const solta = e => {
      if (!dedos.delete(e.pointerId)) return; if (dedos.size) { comeca(); return; } area.classList.remove('arrastando'); setTimeout(() => { V.arrastou = V.pegou = false; }, 0); if (!V.arrastou) return;
      const v = e.type === 'pointercancel' ? { x: 0, y: 0 } : rastro.velocidade(e.timeStamp), m = V.limites(V.k); my.valor = V.y; arremessa(my, lim(v.y, -5200, 5200), ...m.y);
      if (juntos) anos.larga(-v.x / V.k); else { mx.valor = V.x; arremessa(mx, V.k > V.min * 1.01 ? lim(v.x, -5200, 5200) : 0, ...m.x); }
    };
    for (const t of ['pointerup', 'pointercancel']) area.addEventListener(t, solta); addEventListener('pointerup', solta);

    /* A folha do ano, no celular, sobe e desce com o dedo */
    let f = null; const topoLei = $('.dt-cima', lei);
    topoLei.addEventListener('pointerdown', e => { if (!celular() || juntos || e.button > 0) return; f = { id: e.pointerId, y: e.clientY, h: alto.valor, foi: false }; rastro.limpa().poe(0, e.clientY, e.timeStamp); });
    topoLei.addEventListener('pointermove', e => {
      if (f?.id !== e.pointerId) return; const dy = f.y - e.clientY; if (!f.foi) { if (Math.abs(dy) < 8) return; f.foi = true; f.y = e.clientY; f.h = alto.valor; agarra(topoLei, e.pointerId); return; }
      rastro.poe(0, e.clientY, e.timeStamp); alto.poe(estica(f.h + dy, [G.hF, Math.min(G.leiMax, G.hF + $('.dt-rolo', lei).scrollHeight)], 200));
    });
    const fimLei = e => { if (f?.id !== e.pointerId) return; const { foi } = f; f = null; if (!foi) return; topoLei.mudo = performance.now() + 60; const v = -rastro.velocidade(e.timeStamp).y; abreLei(Math.abs(v) > 260 ? v > 0 : alto.valor > (G.hF + Math.min(G.leiMax, G.hF + $('.dt-rolo', lei).scrollHeight)) / 2, 340, v); };
    topoLei.addEventListener('pointerup', fimLei); topoLei.addEventListener('pointercancel', fimLei);

    palco.addEventListener('click', e => { if (V.arrastou || V.pegou && !e.target.closest('.dt-lei') || performance.now() < (topoLei.mudo || 0)) { e.stopPropagation(); e.preventDefault(); } }, true);
    palco.addEventListener('click', e => {
      const b = e.target.closest('button'), d = b?.dataset;
      if (b) {
        if (d.passo) anos.vai(anos.ano + +d.passo); else if (d.gente) abreGente(d.gente); else if (b.classList.contains('dt-toca')) { if (anos.tocando) anos.pausa(); else toca(); } else if (b.classList.contains('dt-vel')) { const l = [1, 2, 4, .5]; anos.velocidade = l[(l.indexOf(anos.velocidade) + 1) % 4]; poeBotao(); avisa(`Velocidade ${anos.velocidade === .5 ? 'meia' : anos.velocidade}.`); }
        else if (b.classList.contains('dt-abre')) { const sim = !lei.classList.contains('aberta'); noAlto = false; abreLei(sim, e.detail ? 400 : 0); if (!celular()) guarda.poe('cartao-ano', sim ? 'sim' : 'nao'); } else if (b.classList.contains('dt-volta')) { anos.pausa(); junta(false, e.detail ? 600 : 0); $('.dt-toca', lei).focus({ preventScroll: true }); }
        else if (b.classList.contains('dt-tudo')) { let k = piso(anos.ano / 10) * 10; aba('tempo'); while (k > A0 && !$('#dec-' + k)) k -= 10; $('#dec-' + k)?.scrollIntoView({ block: 'start' }); }
        if (celular() && (d.abre || d.gente) && lei.contains(b)) abreLei(false, 0); return;
      }
      if (!e.target.closest('.dt-area') || e.target.closest('.dt-regua,.dt-trilho')) return; const m = alvo(e); escondeDica(); poeAnel(null);
      if (m?.it?.docs.length) vaiDoc(m.it.docs[0], [...new Set(m.r.v.it.flatMap(x => x.docs))]); else if (m) m.r.pos ? abrePessoa(m.r.pos) : abreGente(m.r.id);
      else if (!juntos && !celular()) anos.vai(piso(anoEm(xDe(e))));
    });
    palco.addEventListener('pointermove', passa); palco.addEventListener('pointerleave', () => { poeAnel(null); datas.apaga(); });
    pega.addEventListener('keydown', e => {
      const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key]; const vai = a => { const de = piso(anos.alvo); anos.pausa(); anos.vai(a ?? de + d); }; if (d) vai(); else if (e.key === 'Home') vai(A0); else if (e.key === 'End') vai(HOJE); else if (e.key === ' ' && !e.repeat) $('.dt-toca', lei).click(); else return; e.preventDefault();
    });
    palco.addEventListener('keydown', e => {
      const c = e.target.closest('.fl,.cel'); if (!c) return; const id = c.dataset.parente || 'p' + c.dataset.pos, pos = +c.dataset.pos || 0; let q = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') q = vizinhoDe(id, e.key === 'ArrowDown' ? 1 : -1); else if (e.key === 'ArrowLeft') q = [2 * pos, 2 * pos + 1].filter(x => pos && datas.C.has(x)).map(x => 'p' + x)[0]; else if (e.key === 'ArrowRight') q = pos > 1 && datas.C.has(pos >>> 1) ? 'p' + (pos >>> 1) : null;
      else if (e.key === 'Enter' || e.key === ' ') { if (c.matches('button')) return; e.preventDefault(); pos ? abrePessoa(pos) : abreGente(id); return; } else return;
      e.preventDefault(); if (q) foca(q);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && juntos && !e.defaultPrevented && naTela() && painel.hidden && (e.target === document.body || palco.contains(e.target))) { e.preventDefault(); anos.pausa(); junta(false); } });
    palco.addEventListener('focusin', e => { const c = e.target.closest('.fl,.dt-sem .cel'); if (c && c.matches(':focus-visible')) { datas.acende(+c.dataset.pos || 0); if (!juntos) datas.traz(c.dataset.parente || +c.dataset.pos); } });
    palco.addEventListener('focusout', () => { if (!sobre) datas.acende(estado.sel || 0); });
  }
  const vizinhoDe = (id, d) => { const l = juntos ? linhas.filter(r => r.vis && r.on) : linhas, i = l.findIndex(r => r.id === id); if (i >= 0) return l[i + d]?.id || null; const c = [...datas.C.keys()], j = c.indexOf(+String(id).slice(1)); return j < 0 || !c[j + d] ? null : 'p' + c[j + d]; };
  const chaveDe = x => typeof x === 'number' ? 'p' + x : x;

  /* As pontas incertas: a mesma cor da barra, clareando. No desenho vivo a cor vem da folha de estilo; o atributo é para a imagem salva */
  const TONS = { A: [[0, 0], [.5, .36], [1, 1]], D: [[0, 1], [.5, .36], [1, 0]], L: [[0, 1], [1, .3]], T: [[0, 0], [.3, .55], [.7, .55], [1, 0]] };
  function tons() { return [0, 4, 5, 6, 7].flatMap(r => Object.entries(TONS).map(([t, l]) => S('linearGradient', { id: `dt${t}${r}`, class: `tomD t${r}` }, ...l.map(([o, a]) => S('stop', { offset: o, 'stop-opacity': a }))))); }
  const pintaTons = () => $$('.tomD', svg).forEach(g => { const c = getComputedStyle(g).getPropertyValue('--t').trim(); for (const s of g.children) s.setAttribute('stop-color', c); });

  const seta = d => `<svg class="ic" aria-hidden="true"><use href="#i-${d}"/></svg>`;
  return {
    palco, svg: palco, C: new Map(), vista: V, entrou: false,
    monta() {
      palco.innerHTML = `<div class="dt-area"></div><div class="dt-lei" role="group" aria-label="O ano marcado"><div class="dt-cima"><b class="dt-num"></b><p class="dt-ct"></p><button type="button" class="dt-mais dt-abre" aria-expanded="false">${seta('seta')}</button><div class="dt-anoG"><button type="button" class="bt forte dt-toca" data-anos><svg viewBox="0 0 24 24" aria-hidden="true"><path class="vai" d="M8.500 6.300c0-.9 1-1.450 1.750-.95l8.200 5.700c.65.450.65 1.450 0 1.900l-8.200 5.700c-.750.500-1.750 0-1.750-.950z"/><path class="para" d="M8.750 6v12M15.250 6v12"/></svg><span></span></button><button type="button" class="pa" data-passo="-1" aria-label="Um ano antes">${seta('volta')}</button><button type="button" class="pa" data-passo="1" aria-label="Um ano depois">${seta('seta')}</button><button type="button" class="dt-vel" data-anos aria-label="Velocidade">1×</button></div><div class="dt-1"></div><button type="button" class="dt-mais dt-volta">Ver todas<span> as vidas</span></button></div><div class="dt-rolo"></div></div>`;
      lei = $('.dt-lei', palco); area = $('.dt-area', palco); svg = S('svg', { class: 'dt-svg', 'aria-label': 'Linhas da vida', role: 'group' });
      gGrade = S('g', { class: 'grade' }); gFios = S('g'); gFilas = S('g'); linha = S('rect', { class: 'linhaD', width: 1.5 }); eco = S('circle', { class: 'eco' }); anel = S('circle', { class: 'anelD', r: 7.5 }); eco.style.display = anel.style.display = 'none';
      svg.append(S('defs', {}, ...tons()), gGrade, linha, gFios, gFilas, eco, anel); html = document.createElement('div'); html.className = 'dt-html';
      regua = document.createElement('div'); regua.className = 'dt-regua vd'; reguaG = S('g'); epocas = S('g', { class: 'epocas' }, ...EPOCAS.map(e => S('text', { y: 17, class: 'ep' }, e[2])), S('text', { y: 17, class: 'ep', 'text-anchor': 'end' }, 'Abolição'), S('circle', { cy: 12.5, r: 2 })); regua.append(S('svg', { 'aria-hidden': 'true' }, reguaG, epocas));
      pega = document.createElement('div'); pega.className = 'dt-pega'; pega.innerHTML = '<b></b>'; for (const [k, x] of Object.entries({ role: 'slider', tabindex: 0, 'data-anos': '', 'aria-label': 'Ano marcado. Use as setas para mudar e espaço para tocar os anos.', 'aria-valuemin': A0, 'aria-valuemax': HOJE })) pega.setAttribute(k, x);
      regua.append(pega); trilho = document.createElement('div'); trilho.className = 'dt-trilho'; trilho.setAttribute('aria-hidden', 'true'); ceu = document.createElement('div'); ceu.className = 'dt-ceu'; beiraD = document.createElement('div'); beiraD.className = 'dt-beira'; capa = document.createElement('div'); capa.className = 'dt-capa'; const chao = document.createElement('div'); chao.className = 'dt-chao';
      area.append(svg, html, capa, beiraD, trilho, ceu, chao, regua); ligaMouse(); pintaTons(); document.addEventListener('tema', pintaTons); poeBotao();
      $('#ctlDatas').innerHTML = `<label class="dt-ramo"><span>Ramo</span><select id="dRamo"><option value="0">Todos os ramos</option>${RAMOS_SIM.map(r => `<option value="${r}">${esc(RAMOS[r].nome)}</option>`).join('')}</select></label><button type="button" class="chave" id="dIrmaos" role="switch" aria-checked="false"><i aria-hidden="true"></i><span>Parentes</span></button>`;
      $('#dRamo').addEventListener('change', e => { op.ramo = +e.target.value; if (juntos) S0.y = 0; else V.y = 0; this.desenha('muda'); });
      $('#dIrmaos').addEventListener('click', e => { op.parentes = !op.parentes; e.currentTarget.setAttribute('aria-checked', op.parentes); this.fixa(() => this.desenha('muda')); avisa(op.parentes ? 'Os outros parentes estão à mostra.' : 'Os outros parentes foram escondidos.'); });
    },
    /* refaz as linhas sem tirar da tela a pessoa que estava em cima */
    fixa(f) { if (juntos) { f(); return; } const r = linhas.find(q => q.pos && q.y + V.y >= -4), p = r?.pos, y = r && r.y + V.y; f(); const n = p && linhas.find(q => q.pos === p); if (n) V.y = y - n.y; V.prende(V); pinta(); },
    desenha(jeito) {
      if (jeito === 'sobe') { if (!calmo()) { nasce.poe(0); nasce.vai(1, { velocidade: 0, resposta: 1.5 }); } return; }
      aceso = estado.sel || 0; if (!linhas.length) abreLei(!celular() && innerWidth >= 1000 && guarda.le('cartao-ano') !== 'nao', 0); arruma(); if (!juntos && !V.tocado) { V.k = V.min; V.x = G.l; } V.poe(); abreLei(lei.classList.contains('aberta'), 0);
    },
    inicio() { mede(); V.y = 0; this.cabe(0); },
    /* a ficha abriu ou fechou: a folha mudou de largura */
    ajusta() { if (!mede()) return false; if (feitaPara !== `${G.R}|${G.l}`) { beira.vai(G.rl); this.fixa(arruma); for (const r of linhas) r.junto = null; } return true; },
    cabe(ms = 420) { if (!this.ajusta()) return; V.tocado = false; if (juntos) { S0.tocado = false; S0.k = G.kmin; S0.x = G.l; V.leva({ k: G.kJ }, ms); return; } const m = V.min; V.min = Math.min(m, V.k, G.kmin); V.leva({ k: G.kmin, x: G.l }, ms); V.min = m; },
    mostra(pos) { if (op.ramo && ramo(pos) !== op.ramo) { op.ramo = 0; $('#dRamo').value = 0; return true; } return false; },
    traz(pos) {
      const id = estado.gente && typeof pos === 'number' && linhas.some(r => r.id === estado.gente) ? estado.gente : chaveDe(pos); if (!this.ajusta()) return; const r = linhas.find(q => q.id === id);
      if (juntos) { if (!V.tocado) this.cabe(300); if (r?.vis && r.on) return; anos.pausa(); junta(false); } // quem não vivia naquele ano só aparece com todas as vidas
      const s = r ? null : $(`.dt-sem [data-pos="${pos}"]`, html), y = r ? r.y : s ? s.closest('.dt-sem').offsetTop + s.offsetTop : null; if (y == null) { if (!V.tocado) this.cabe(); return; }
      const alt = G.B - G.T, h = r ? r.h : 48, o = {}, ty = y + V.y; if (ty < 48 || ty + h > alt - 16) o.y = lim(-(y - alt * .42), Math.min(0, alt - H), 0);
      if (!V.tocado) { o.k = V.min = G.kmin; o.x = G.l; } else if (r) { const c = r.v.vivo ? A1 : (r.v.de ?? r.v.t0 ?? r.v.it[0].t), x = V.x + (c - A0) * V.k; if (x < G.l || x > G.fim - 40) o.x = V.x + (G.l + (G.fim - G.l) * .3) - x; }
      V.leva(o, 380);
    },
    acende(pos) { if (pos && !this.C.has(pos)) pos = 0; if (painelAntes !== painel.hidden) { painelAntes = painel.hidden; if (painelAntes && V.tocado) { this.ajusta(); V.poe(); } } const k = `${pos}|${estado.gente}|${estado.irm}`; if (k === this.kA) return; this.kA = k; aceso = pos; acendeJa(); pinta(); },
    marcaCaminho() {}, onde() { return null; },
    apaga() { area.classList.remove('mira'); if (!sobre) return; sobre = null; escondeDica(); this.acende(estado.sel || 0); },
    vizinho(pos, d) { const q = vizinhoDe('p' + pos, d); return q ? +q.slice(1) || 0 : 0; },
    /* Para o voo: um pedaço da barra de cada pessoa à vista, junto do nome. A conta é feita na hora */
    pontos() {
      pintaJa(); const m = new Map(), c = palco.getBoundingClientRect(); if (!c.width) return m;
      for (const r of linhas) if (r.vis && r.on && r.Y > G.T - 12 && r.Y < G.B + 30) { const v = r.v, a = v.vivo ? tela(A1) - 5.5 : Math.max(0, tela(comeco(r))), b = v.vivo ? a + 11 : Math.min(G.R, tela(Math.min(r.zt, J.valor ? anos.t : Infinity))), h = v.vivo ? 11 : r.alt; m.set(r.id, { x: c.left + a, y: c.top + r.Y - h / 2, w: lim(b - a, h, 90), h, r: h / 2, cor: 't' + r.r }); }
      if (J.valor < .4) for (const e of $$('.dt-sem .cel .selo-f', html)) { const z = e.getBoundingClientRect(), q = +e.closest('.cel').dataset.pos; if (z.bottom > G.T && z.top < G.B) m.set('p' + q, { x: z.left + 3, y: z.top + 3, w: 10, h: 10, r: 5, cor: 't' + ramo(q) }); }
      return m;
    },
    sai() { anos.pausa(); if (juntos) junta(false, 0); if (celular()) abreLei(false, 0); V.para(); nasce.poe(1); escondeDica(); },
    refaz() { feito = null; evs = filtrados = null; memoG.clear(); memoV.clear(); if (A0 !== anos.min) { const d = (anos.min - A0); A0 = anos.min; if (V.tocado) V.x += d * V.k; pega?.setAttribute('aria-valuemin', A0); } dest.e = null; gFios.feito = ''; this.kA = null; },
    redimensiona() { if (!mede()) return; if (celular() !== this.eraCel) { this.eraCel = celular(); lei.classList.remove('aberta', 'alto'); noAlto = false; } if (juntos) { arruma(); S0.k = G.kmin; S0.x = G.l; V.k = V.min; pinta(); } else { this.fixa(arruma); if (!V.tocado) this.cabe(0); else V.poe(); } meiaPega = 0; abreLei(lei.classList.contains('aberta'), 0); },
    legenda() {
      const a = d => `<svg class="amL t4" viewBox="0 0 46 18" aria-hidden="true"><g transform="translate(0 9)">${d}</g></svg>`, b = (x, y, re = 1, rd = 1) => `<path class="firme" d="${barra(x, y, 8, re, rd)}"/>`, f = (t, x, y, re, rd) => `<path fill="url(#dt${t}4)" d="${barra(x, y, 8, re, rd)}"/>`, p = (c, x) => `<path class="${c}" d="${bola(x, RAIO[c])}"/>`;
      return `<ul class="dt-leg">${[[b(2, 44), 'Anos com data certa'], [b(2, 20, 1, 0) + f('D', 20, 46), 'Depois daqui, não há data'], [b(2, 20, 1, 0) + f('L', 20, 44, 0, 1), 'Já tinha morrido quando a cor acaba'], [b(2, 44) + p('m-papel', 14) + p('m-fato', 30), 'Ponto grande tem papel, pequeno ainda não'], [p('m-duv', 23), 'Pode ser outra pessoa'], [p('m-cita', 23), 'Citado num papel, mas não se sabe se ainda vivia'], [`<g class="pista"><path class="firme" d="${barra(2, 44, 8, 1, 1)}"/></g>`, 'Pista']].map(([d, t]) => `<li>${a(d)}${t}</li>`).join('')}</ul>`;
    },
    leAnos, // { nasc, morte } de uma pessoa, também de quem só tem o texto dos anos
    confere: () => ({ vidaDe, conta: a => { const n = conta(a), l = x => x.map(r => r.pos || r.id); return { c: l(n.c), t: l(n.t), s: l(n.s) }; }, noAno, vidaDaGente, junta, frase })
  };
})();
