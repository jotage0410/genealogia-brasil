/* A ficha da pessoa e o documento aberto.
   Uma ficha só, para antepassado e para parente de lado: htmlFicha(no). Quem abre é abrePessoa(pos), abreIrmao(k) ou abreGente(id); todos passam por abrePainel(html, pos).
   Na mesa, a ficha é uma folha solta à direita. No celular, sobe de baixo e para em três alturas (Gaveta). */
const painel = $('#painel'), visor = $('#visor');
painel.classList.add('fichaP');
let voltaFoco = null;

/* Onde foi o último toque, só enquanto o clique corre. Pelo teclado e pela busca fica vazio, e aí nada anima. */
let toque = null;
document.addEventListener('click', e => {
  toque = e.detail && !e.target.closest('#busca') ? { x: e.clientX, y: e.clientY, el: e.target.closest('[data-doc],[data-abre],[data-gente],[data-irm]') || e.target } : null;
  if (toque) setTimeout(() => { toque = null; }, 0);
}, true);

/* Peças que as outras partes da página também usam */
const semFoto = d => temFoto(d) ? 'foto\u00a0escondida' : 'sem\u00a0foto';
const miniDoc = d => `<button type="button" class="mini" data-doc="${esc(d.slug)}">${foto(d) ? `<img src="${foto(d)}" alt="" decoding="async">` : '<i class="semfoto" aria-hidden="true"><i class="folhinha"></i></i>'}<span>${T(d.titulo)}<small>${T([dataBonita(d.data), foto(d) ? '' : semFoto(d)].filter(Boolean).join(', '))}</small></span></button>`;
const bloco = (tit, corpo, cls = '') => corpo ? `<section class="bl ${cls}"><h3>${tit}</h3>${corpo}</section>` : '';
const paras = l => (l || []).filter(Boolean).map(x => `<p>${T(x)}</p>`).join('');
const TIPOS = { batismo: 'Batismo', jornal: 'Jornal', casamento: 'Casamento', 'óbito': 'Óbito', nascimento: 'Nascimento', 'inventário': 'Inventário', 'relatório': 'Relatório do governo', carta: 'Carta', foto: 'Fotografia', passaporte: 'Passaporte', 'imigração': 'Lista de chegada', testamento: 'Testamento', 'catálogo': 'Catálogo de arquivo', livro: 'Livro de terras', escritura: 'Escritura', 'certidão': 'Certidão', processo: 'Processo', ata: 'Ata' };
const tipoNome = t => TIPOS[t] || maiuscula(String(t || 'papel'));

/* ==================== O texto da ficha ==================== */
const { htmlFicha, htmlFalta, linhaGente, lugaresDe, acoes, achaEntre, htmlEntre } = (() => {
/* ---------- Peças ---------- */
const DES = { // desenhos que só a ficha usa, na mesma malha de 24 dos outros
  familia: '<circle cx="7.500" cy="7" r="2.750"/><circle cx="16.500" cy="7" r="2.750"/><circle cx="12" cy="17.500" r="2.750"/><path d="M7.500 9.750v1.250a1.500 1.500 0 0 0 1.500 1.500h6a1.500 1.500 0 0 0 1.500-1.500V9.750M12 12.500v2.250"/>',
  leque: '<path d="M3.750 17.500a8.250 8.250 0 0 1 16.500 0zM8.250 17.500a3.750 3.750 0 0 1 7.500 0M12 9.250v4.500M6.200 11.700l3.150 3.100M17.800 11.700l-3.150 3.100"/>'
};
const desenho = n => DES[n] ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${DES[n]}</svg>` : icone(n);
const porSexo = (n, m, f) => n.sexo === 'F' ? f : n.sexo === 'M' ? m : `${m} ou ${f}`;
const frase = s => { const t = maiuscula(String(s).trim()); return /[.!?]$/.test(t) ? t : t + '.'; };
const ve = id => { const n = noDe(id); return !!n && (estado.pistas || n.nivel !== 'pista'); };
const fraca = n => !omite(n) && n.pos !== 1 && FORCA[n.nivel] < 4;

/* O retrato, se há um que possa aparecer, ou as duas letras do nome. De quem está escondido, nem isso. */
function letras(id) {
  const n = noDe(id); if (n.vivo && estado.esconder || n.nome === ESCONDIDO) return icone('pessoa'); const r = retratoDe(id); if (r) return retratoNo(r);
  const l = n.nome.replace(/["“(].*?["”)]/g, ' ').split(/\s+/).filter(w => /^\p{Lu}/u.test(w)); return esc((l[0]?.[0] || '') + (l.length > 1 ? l[l.length - 1][0] : ''));
}
const semPartir = h => h.replace(/[^\s<>]+-[^\s<>]+/g, '<span class="semQ">$&</span>'); // nome com hífen não muda de linha no meio
const endereco = n => n.pos ? `data-abre="${n.pos}"` : `data-gente="${esc(n.id)}"`;
/* Uma pessoa numa lista: letras do nome na cor do ramo, nome e uma linha embaixo. so: a linha é só o que veio em `sub` */
function linhaGente(id, sub = '', { so = false, cls = '' } = {}) {
  const n = noDe(id); if (!n) return '';
  const t = (so ? [sub] : [sub, anosDe(n.id), fraca(n) ? NIVEIS[n.nivel].rot.toLowerCase() : '']).filter(Boolean).join(', ');
  return `<button type="button" class="ge t${n.ramo ?? 0}${fraca(n) ? ' g-' + n.nivel : ''} ${cls}" ${endereco(n)}><i class="rosto" aria-hidden="true">${letras(n.id)}</i><span><b>${semPartir(T(nomeDe(n.id)))}</b>${t ? `<small>${T(maiuscula(t))}</small>` : ''}</span></button>`;
}
/* Lista comprida mostra o começo. O resto fica na página, para imprimir e para a busca do navegador, e abre no lugar. */
const itens = (l, max, item) => l.map((x, i) => item(x, l.length > max + 1 && i >= max ? 'resto' : '')).join('');
const verMais = (l, max, rot) => l.length > max + 1 ? `<button type="button" class="maisP" data-mais>${rot}</button>` : '';
const comeco = (l, max, item, rot) => itens(l, max, item) + verMais(l, max, rot);

/* ---------- A vida numa linha: nasceu, casou, morreu ---------- */
const DIA = /\d{1,2}\/\d{1,2}\/\d{4}/g, INCERTO = /segundo|prov[áa]vel|sem fonte|digitad|por volta|cerca|antes|depois|entre|sem data|sepultad|\?/i;
function marco(q, d) { // { texto, ano, lugar }: data certa vira ano e dia; o que é conta ou dedução fica escrito como está, com o ponto vazado
  let verbo = q, t = String(d.texto || '').trim(); const bat = /^batizad[oa]\s*(?:em\s+)?/i.exec(t); if (bat) { verbo = maiuscula(t.slice(0, 8)); t = t.slice(bat[0].length); }
  const m = /^(\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}\/\d{4}|\d{4})(?:,\s*(?:em\s+)?(.*))?$/.exec(t), certo = (m || !/\d/.test(t)) && !INCERTO.test(t);
  if (certo && m) return { ano: d.ano || +/\d{4}$/.exec(m[1])[0], verbo, diz: [diaMes(m[1]), m[2]] };
  const aprox = d.ano && new RegExp(`^(?:por volta de|cerca de) ${d.ano}(?:, |\\. ?|$)`, 'i').exec(t); // o ano já está no alto: não se repete
  return { ano: d.ano || null, verbo, diz: aprox ? ['Ano aproximado', maiuscula(t.slice(aprox[0].length).replace(DIA, dataBonita))] : [maiuscula(t.replace(DIA, dataBonita))], oco: !certo };
}
function vidaDe(n, c) { // "Nasce a filha Rita" e "Morre o pai" são de outra pessoa: não viram o nascimento nem a morte do dono da ficha
  const a = datas.leAnos(n); n = { ...n, nasc: n.nasc?.texto ? n.nasc : a.nasc, morte: n.morte?.texto ? n.morte : a.morte }; // muita gente só tem o texto dos anos: "1870 a 1950"
  const l = [], fatos = c.fatos || [], doFato = (rx, verbo) => { const f = fatos.find(f => rx.test(f.texto) && f.ano); return f && { ano: f.ano, verbo, diz: [diaMes(f.data), lugarNome(f.lugar)] }; };
  const nasceu = n.nasc?.texto ? marco('Nasceu', n.nasc) : doFato(/^Nasce\b(?! [oa]s? )/, 'Nasceu') || doFato(/^É batizad/, porSexo(n, 'Batizado', 'Batizada')); if (nasceu) l.push(nasceu);
  const casou = unioesDe(n.id).filter(u => u.par && u.casados && u.ano && ve(u.par)).map(u => ({ ano: u.ano, verbo: `Casou com ${nomeDe(u.par).split(' ')[0]}`, diz: [diaMes(u.data), lugarNome(u.lugar)], oco: u.nivel === 'pista' || u.nivel === 'provavel' })); l.push(...casou.slice(0, 3));
  const morreu = n.morte?.texto ? marco('Morreu', n.morte) : doFato(/^(Morre|Falece)\b(?! [oa]s? )/, 'Morreu') || doFato(/^É (enterrad|sepultad)/, porSexo(n, 'Enterrado', 'Enterrada')); if (morreu) l.push({ ...morreu, fim: true });
  return l;
}
const htmlVida = l => l.length ? `<ol class="vidaP" style="--n:${l.length}">${l.map(x => `<li class="${x.oco ? 'oco' : ''}${x.fim ? ' fim' : ''}"><b>${x.ano || '?'}</b><span>${T(x.verbo)}</span>${x.diz.filter(Boolean).map(q => `<small>${T(q)}</small>`).join('')}</li>`).join('')}</ol>` : '';

/* ---------- A família, um casamento de cada vez ---------- */
const notaSangue = (a, b) => { const r = eramParentes(a, b); return r ? `<p class="notaP sangueP">${T(r.diz)}${r.firme ? '' : ' Falta provar um dos passos.'}</p>` : ''; };
function htmlFamilia(n, c) {
  const pais = n.pais.filter(ve), falta = [], pos = n.pos;
  if (pos && n.nivel !== 'pista') for (const q of [2 * pos, 2 * pos + 1]) if (!FORA.has(q) && !(PES.has(q) && (estado.pistas || !ePista(q)))) falta.push(q);
  const vazio = (q, dois) => `<button type="button" class="ge vaga" data-falta="${q}"${dois ? ' data-dois="1"' : ''}><i class="rosto" aria-hidden="true">?</i><span><b>${dois ? 'Os pais' : q % 2 ? 'A mãe' : 'O pai'}</b><small>Falta descobrir</small></span></button>`;
  let h = pais.length || falta.length ? `<div class="paisP"><h4>Pais</h4><div class="duplaP">${pais.map(q => linhaGente(q)).join('')}${falta.length === 2 ? vazio(falta[0], true) : falta.map(q => vazio(q)).join('')}</div></div>` : '';
  const us = unioesDe(n.id).filter(u => (!u.par || ve(u.par)) && (u.par || u.filhos.some(ve))), casou = us.filter(u => u.par).length;
  h += us.map(u => {
    const fs = u.filhos.filter(ve), quando = [u.ano ? 'em ' + u.ano : '', lugarNome(u.lugar) ? 'em ' + lugarNome(u.lugar) : ''].filter(Boolean).join(', '), num = casou > 1 && u.ordem && numeroUniao(u);
    const tit = !u.par ? (us.length > 1 ? 'Outros filhos' : 'Filhos') : num ? `${num}${quando && ', ' + quando}` : !u.casados ? 'Teve filhos com' : quando ? `Casou ${quando}, com` : 'Casou com';
    return `<div class="uniaoP${u.par ? '' : ' soP'}"><h4>${T(tit)}</h4>${u.par ? linhaGente(u.par) + notaSangue(n.id, u.par) : `<p class="notaP">Não se sabe quem é ${porSexo(n, 'a mãe', 'o pai')}.</p>`}${fs.length ? `<div class="filhosP" role="group" aria-label="${fs.length > 1 ? 'Filhos' : 'Filho ou filha'}">${u.par ? `<p>${plu(fs.length, porSexo(noDe(fs[0]), 'filho', 'filha'), 'filhos')}</p>` : ''}${comeco(fs, 6, (q, cls) => linhaGente(q, '', { cls }), `Ver os ${fs.length} filhos`)}</div>` : ''}</div>`;
  }).join('');
  const ir = irmaosDo(n.id).filter(x => ve(x.id)), dito = x => { const r = fichaDe(x.id).rel; return [r || '', x.meio ? `só por parte de ${x.meio === 'pai' ? 'pai' : 'mãe'}` : ''].filter(Boolean).join(', '); };
  if (ir.length) h += `<div class="irmaosP"><h4>${ir.length > 1 ? 'Irmãos' : porSexo(noDe(ir[0].id), 'Irmão', 'Irmã')}</h4>${comeco(ir, 4, (x, cls) => linhaGente(x.id, dito(x), { cls }), `Ver os ${ir.length} irmãos`)}</div>`;
  const ou = n.outros.filter(ve); if (ou.length) h += `<div class="irmaosP"><h4>${ou.length > 1 ? 'Outros parentes' : 'Outro parente'}</h4>${comeco(ou, 4, (q, cls) => linhaGente(q, noDe(q).deQuem.rel, { cls }), `Ver os ${ou.length} parentes`)}</div>`;
  const semNome = omite(n) ? [] : (c.irmaos_e_filhos || []).filter(x => /^outr[oa]s?\b/i.test(x.nome || '')); // filhos que o papel cita sem dar o nome
  return bloco('Família', h + semNome.map(x => `<p class="notaP">${T(frase(x.nome + (x.nota ? ': ' + x.nota : '')))}</p>`).join(''), 'famP');
}

/* ---------- Os fatos, em linha do tempo ---------- */
function htmlFatos(c) {
  const l = [...(c.fatos || [])].sort((a, b) => (a.ano || 9999) - (b.ano || 9999));
  return bloco('Ano a ano', l.length ? `<ol class="fatosP">${itens(l, 7, (f, cls) => {
    const ds = (f.docs || []).map(k => DOCS.get(k)).filter(Boolean), d = ds.find(foto) || ds[0], outros = ds.filter(x => x !== d);
    return `<li class="${cls}"><b>${f.ano ?? '?'}${diaMes(f.data) ? `<small>${esc(diaMes(f.data))}</small>` : ''}</b><div>${comLugar(f)}${outros.map(x => `<button type="button" class="lk" data-doc="${esc(x.slug)}">${T(x.titulo)}</button>`).join('')}</div>${d ? papelzinho(d) : ''}</li>`;
  })}</ol>${verMais(l, 7, `Ver os ${l.length} fatos`)}` : '');
}
function comLugar(f) { // se o texto já diz o lugar, é o próprio nome que leva ao mapa
  const t = T(f.texto), l = f.lugar && LUG.has(f.lugar) ? T(lugarNome(f.lugar)) : ''; if (!l) return `<p>${t}</p>`;
  const b = c => `<button type="button" class="lk${c}" data-lugar="${esc(f.lugar)}" aria-label="Ver ${l} no mapa">${l}</button>`, i = t.search(new RegExp(`(?<!\\p{L})${l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u'));
  return i < 0 ? `<p>${t}</p>${b(' lugP')}` : `<p>${t.slice(0, i)}${b(' noTexto')}${t.slice(i + l.length)}</p>`;
}
const papelzinho = d => `<button type="button" class="selo" data-doc="${esc(d.slug)}" aria-label="Abrir o papel: ${T(d.titulo)}">${foto(d) ? `<img src="${foto(d)}" alt="" decoding="async">` : '<i class="folhinha" aria-hidden="true"></i>'}</button>`;
const htmlDocs = l => bloco('Documentos', l.length ? `<div class="papeisP">${comeco(l, 6, (d, cls) => `<button type="button" class="papP ${cls}" data-doc="${esc(d.slug)}"><span class="fotoP">${foto(d) ? `<img src="${foto(d)}" alt="" decoding="async">` : '<i class="folhinha" aria-hidden="true"></i>'}</span><b>${T(d.titulo)}</b><small>${T([dataBonita(d.data) || d.ano, foto(d) ? '' : semFoto(d)].filter(Boolean).join(', '))}</small></button>`, `Ver os ${l.length} documentos`)}</div>` : '');

/* ---------- Como sabemos ---------- */
const DE_LADO = { provado: 'Um registro de época, que nós lemos, diz o parentesco.', certo: 'A família conhece, ou um papel guardado em casa diz.', provavel: 'Encaixa e nada desmente, mas falta um registro que diga com todas as letras.', familia: 'A família conta. Falta achar um papel.', pista: NIVEIS.pista.diz };
/* O caminho até a pessoa 1, um degrau por linha. O traço entre dois degraus mostra a firmeza daquele passo. */
function htmlCaminho(n, pos) {
  const l = pos ? [...caminho(pos), 1].map(q => ({ id: 'p' + q, nome: nome(q), diz: grau(q), n: nivel(q), vivo: oculto(q), raiz: q === 1, sub: q > 1 && passoFala(q) })) : [...caminhoAte(n.id)].reverse().map(id => { const m = noDe(id); return { id, nome: nomeDe(id), diz: relacaoCom(id), n: m.nivel, vivo: omite(m), raiz: m.pos === 1, sub: m.pos > 1 ? passoFala(m.pos) : nomeDe(id) }; });
  if (l.length < 2) return '';
  const fr = l.filter(x => !x.vivo && !x.raiz && FORCA[x.n] < 4), pior = [...fr].sort((a, b) => FORCA[a.n] - FORCA[b.n])[0], alvo = T(ateRaiz()), passos = l.length - 1;
  const diz = !pior ? `Até ${alvo}, cada passo tem registro lido ou é certeza da família.` : passos === 1 ? '' : `${fr.length === 1 ? `De ${passos} passos até ${alvo}, um ainda não está provado` : `De ${passos} passos até ${alvo}, ${fr.length} ainda não estão provados. O mais fraco`}: ${T(pior.sub)} (${NIVEIS[pior.n].rot.toLowerCase()}).`;
  return `<div class="cartaoP"><h4>O caminho até ${alvo}</h4>${diz ? `<p>${diz}</p>` : ''}<ol class="caminhoP">${l.map((x, i) => { const m = noDe(x.id), a = !i; return `<li class="t${m.ramo ?? 0} k-${x.raiz ? 'fim' : x.vivo ? 'vivo' : x.n}"><button type="button" ${x.id[0] === 'p' ? `data-abre="${x.id.slice(1)}"` : endereco(m)}${a ? ' aria-current="true"' : ''}>${x.vivo || x.raiz ? '<i class="ponto"></i>' : selo(x.n, m.ramo ?? 0)}<span>${T(x.nome)}<small>${T(maiuscula([x.diz, x.vivo || x.raiz || FORCA[x.n] === 4 ? '' : NIVEIS[x.n].rot.toLowerCase()].filter(Boolean).join(', ')))}</small></span></button></li>`; }).join('')}</ol></div>`;
}
const passoFala = pos => `${nome(pos)}, ${pos % 2 ? 'mãe' : 'pai'} de ${nome(pos >>> 1)}`;
function htmlSabemos(n, c, pos) {
  const raiz = pos === 1, k = pos ? nivel(pos) : n.nivel, ps = pos ? passoDe(pos) : c, par = !pos && /^\d+:p\d+$/.test(n.id) && +n.id.split(':')[0];
  const prova = (ps.docs || []).map(s => DOCS.get(s)).filter(Boolean), parte = (t, x) => x ? `<h5>${t}</h5><p>${T(x)}</p>` : '';
  const nivelH = raiz ? '' : `<div class="cartaoP nivelP t${n.ramo ?? 0}"><h4>${selo(k, n.ramo ?? 0)}${NIVEIS[k].rot}</h4><p>${T(ps.por_que || (pos ? NIVEIS : null)?.[k].diz || DE_LADO[k])}</p>${prova.length ? `<div class="provaP">${prova.slice(0, 3).map(miniDoc).join('')}</div>` : ''}
    ${parte('O que pesa contra', ps.contra)}${par ? parte(`Por que não está como ${porSexo(n, 'pai', 'mãe')} de ${T(nome(par >>> 1))}`, c.por_que_nao) : ''}${parte(k === 'certo' ? 'Papel para guardar' : 'O que falta', ps.falta)}
    ${pos ? `<p class="passoP">Isto vale para o passo entre ${T(primeiro(pos))} e ${eMulher(pos >>> 1) ? 'a filha' : 'o filho'}, ${T(nome(pos >>> 1))}.</p>` : ''}</div>`;
  const esp = (c.espera || []).map(x => `<h5>${T(x.quem)}</h5>${x.o_que ? `<p>${T(x.o_que)}</p>` : ''}${x.desde || x.cobrar ? `<p class="passoP">${T([x.desde && `Pedido em ${x.desde}.`, x.cobrar && `Cobrar a partir de ${x.cobrar}.`].filter(Boolean).join(' '))}</p>` : ''}`).join('');
  const duv = [c.alerta, ...(c.duvidas || [])].filter(Boolean);
  return bloco('Como sabemos', nivelH + (esp ? `<div class="cartaoP"><h4><i class="espP"></i>À espera de resposta</h4>${esp}</div>` : '') + (duv.length ? `<div class="cartaoP"><h4>${icone('duvidas')}O que ainda está em aberto</h4><ul>${duv.map(x => `<li>${T(x)}</li>`).join('')}</ul></div>` : '') + htmlCaminho(n, pos), 'sabP');
}

/* ---------- O que esta pessoa é de outra ---------- */
const campoEntre = n => `<section class="bl entreP"><h3>Parentesco com outra pessoa</h3><div class="buscaA">${icone('busca')}<input type="text" data-entre="${esc(n.id)}" placeholder="Nome de alguém da árvore" aria-label="O que esta pessoa é de quem?" autocapitalize="words" autocomplete="off" spellcheck="false"></div><div data-entre-lista></div></section>`;
/* Quem combina com o que se escreveu. Quem está escondido não aparece: a lista entregaria o nome. */
function achaEntre(de, texto) {
  const pal = chato(texto).split(/\s+/).filter(Boolean), eu = noDe(de); if (!pal.length) return '';
  const l = [...GENTE.values()].filter(n => !n.mesmo && n !== eu && ve(n.id) && n.nome !== ESCONDIDO && !(n.vivo && estado.esconder) && pal.every(p => chato(n.nome).split(/[\s-]+/).some(w => w.startsWith(p)))).slice(0, 6);
  return l.length ? l.map(n => linhaGente(n.id).replace(/ data-(?:abre|gente)="[^"]*"/, ` data-entre-com="${esc(n.id)}"`)).join('') : '<p class="notaP">Ninguém com esse nome na árvore.</p>';
}
function htmlEntre(de, com) {
  const a = noDe(de), b = noDe(com), r = entre(b.id, a.id), volta = entre(a.id, b.id), A = T(nomeDe(a.id)), B = T(nomeDe(b.id));
  if (!r) return `<p class="notaP">A árvore não liga ${A} e ${B} por sangue nem por um casamento só.</p>`;
  const c = r.comum, casal = c.length > 1 ? 'O casal que os dois têm em comum' : `${porSexo(noDe(c[0]) || {}, 'O antepassado', 'A antepassada')} que os dois têm em comum`;
  return `<p class="ditoP" tabindex="-1"><b>${A}</b> é ${T(r.t)} de <b>${B}</b>.</p>${volta && volta.t !== r.t ? `<p class="notaP">E ${B} é ${T(volta.t)} de ${A}.</p>` : ''}${c.length ? `<h4>${casal}</h4>${c.map(q => linhaGente(q)).join('')}` : ''}${r.via.length > 2 ? `<h4>O caminho entre os dois</h4>${[...r.via].reverse().map(q => linhaGente(q)).join('')}` : ''}`;
}

/* ---------- A ficha inteira ---------- */
/* Quem tem mais de uma linha de pais (criação, sangue, um pai em dúvida) abre a página de cada uma daqui */
function htmlPerspectivas(p) {
  const l = p?.perspectivas || []; if (l.length < 2 || RECORTE) return '';
  return `<section class="bl persP"><h3>Linhas de pais</h3><p>Cada linha tem uma página. Nesta: ${T(FAM.perspectiva)}.</p>${l.filter(o => o.nome !== FAM.perspectiva).map(o => `<a class="leva" href="${esc(encodeURIComponent(o.arquivo))}">${icone('arvore')}<span><small>Abrir a outra árvore</small>${T(o.nome)}</span>${icone('seta')}</a>`).join('')}</section>`;
}
function htmlImplexo(pos) {
  const p = PES.get(pos), outros = pos ? outrosLugares(pos) : []; if (!outros.length) return '';
  const l = p.mesmo_que && PES.has(p.mesmo_que) ? [p.mesmo_que, ...outros.filter(q => q !== p.mesmo_que)] : outros;
  return `<div class="cartaoP cruzP"><h4>A mesma pessoa, em outro ramo</h4><p>Os ramos se cruzam aqui: ${eMulher(pos) ? 'ela' : 'ele'} aparece mais de uma vez na árvore.</p>${l.map(q => `<button type="button" class="ge t${ramo(q)}" data-abre="${q}"><i class="rosto" aria-hidden="true">${letras('p' + q)}</i><span><b>${T(nome(q))}</b><small>${T(maiuscula([grau(q), lado(q)].filter(Boolean).join(', ')))}</small></span></button>`).join('')}</div>`;
}
const lugaresDe = (n, c, docs) => [...new Set([n.nasc?.lugar, ...(c.fatos || []).map(f => f.lugar), n.morte?.lugar, ...docs.map(d => d.lugar)])].filter(s => s && LUG.has(s));
/* Só os outros jeitos de ver: o botão da vista em que se está não faria nada. No máximo três. */
const VER = { familia: ['familia', 'Ver a família', q => 'Ver a família de ' + q], arvore: ['arvore', 'Ver na árvore', q => `Ver ${q} na árvore`], leque: ['leque', 'Ver no leque', q => `Ver ${q} no leque`], mapa: ['lugar', 'Ver no mapa', q => `Ver ${q} no mapa`] };
function acoes(n, temLugar) {
  const id = esc(n.id), aqui = estado.aba === 'arvore' ? estado.modo : '', ver = Object.keys(VER).filter(m => m !== aqui && (m !== 'leque' || n.pos && (aqui || !temLugar)) && (m !== 'mapa' || temLugar)).slice(0, 3), // no máximo três, e nunca a vista que já está aberta
     q = n.vivo && estado.esconder ? 'esta pessoa' : T(n.pos ? primeiro(n.pos) : nomeDe(n.id).split(' ')[0]), b = (at, ic, t, fala) => `<button type="button" ${at} data-de="${id}" aria-label="${fala}">${desenho(ic)}<span>${t}</span></button>`;
  return `<div class="acoesF" role="group" aria-label="O que fazer" data-acoes="${id}"${temLugar ? ' data-lug' : ''}>${ver.map(m => b(`data-ver="${m}"`, VER[m][0], VER[m][1], VER[m][2](q))).join('')}${adicionar ? b('data-poe', 'mais', 'Pôr parente', 'Pôr um parente de ' + q) : ''}${b('data-manda', 'enviar', 'Compartilhar', 'Compartilhar a ficha de ' + q)}</div>`;
}
/* n: a pessoa em GENTE. pos: a posição, quando é antepassado. A mesma pessoa pode estar em duas posições, com o parentesco de cada uma. */
function htmlFicha(n, pos = n.pos || 0) {
  const c = fichaDe(n.id), vivo = omite(n), k = pos ? nivel(pos) : n.nivel, p = pos ? PES.get(pos) : null, tit = !vivo && (p || c).titulo, docs = vivo ? [] : pos ? docsDe(n.pos || pos) : [...new Set([...n.docs, ...(c.fatos || []).flatMap(f => f.docs || [])])].map(s => DOCS.get(s)).filter(Boolean);
  const duvida = !vivo && pos !== 1 && FORCA[k] < 4, aberto = !vivo && !!(c.alerta || p?.alerta), nm = pos ? (vivo && estado.esconder ? ESCONDIDO : p.nome) : nomeDe(n.id);
  const seloB = vivo || pos === 1 ? '' : `<button type="button" class="seloB${duvida || aberto ? ' dito' : ''}" data-sabe aria-label="${NIVEIS[k].rot}${aberto ? ', com uma dúvida' : ''}. Ver como sabemos" title="Ver como sabemos">${selo(k, n.ramo ?? 0)}${duvida ? NIVEIS[k].rot : aberto ? 'Com uma dúvida' : ''}</button>`;
  const outro = !pos && n.deQuem, irmao = !pos && !outro && irmaosDo(n.id).map(x => ({ ...x, n: noDe(x.id) })).find(x => x.n.pos > 1), rel = pos ? parentesco(pos) : maiuscula(relacaoCom(n.id)) + daRaiz();
  const vida = vivo ? [] : vidaDe(n, c), anosT = n.semNoticia ? maiuscula(SEM_NOTICIA) : n.vivo ? porSexo(n, 'Vivo', 'Viva') + (vida.length || !n.anos ? '' : ', ' + n.anos) : vida.length < 2 && n.anos ? maiuscula(n.anos) : '';
  const cab = `<header class="pcab t${n.ramo ?? 0}">${retratoFicha(n)}<div class="nomeP"><h2 tabindex="-1">${tit ? `<span class="titulo">${T(tit)} </span>` : ''}${semPartir(T(nm))}</h2>${seloB ? ' ' + seloB : ''}</div>${htmlCivis(n.id)}
    <p class="par">${outro ? `${T(maiuscula(outro.rel))} de ${T(nomeDe(outro.id))}.` : T(frase(rel))}${irmao ? ` ${T(maiuscula(c.rel || porSexo(n, 'irmão', 'irmã')))} de ${T(nome(irmao.n.pos))}${irmao.meio ? `, só por parte de ${irmao.meio === 'pai' ? 'pai' : 'mãe'}` : ''}.` : ''}</p>${anosT ? `<p class="anosP">${T(anosT)}</p>` : ''}</header>`;
  const outros = avulsosDe(n.id).map(troca), hs = vivo ? [] : pos ? histDe(n.pos || pos) : HIST.filter(h => (c.hist || []).includes(h.slug));
  const hist = c.historia?.length ? paras(c.historia) : n.nota ? `<p>${T(frase(n.nota))}</p>` : '';
  return cab + `<div class="corpo t${n.ramo ?? 0}">${htmlVida(vida)}${n.vivo || !c.causa ? '' : `<p class="causaP"><span>Causa da morte</span> ${T(c.causa)}</p>`}${n.vivo ? '' : fichaOrigem(n.id)}${acoes(n, !vivo && lugaresDe(n, c, docs).length > 0)}
    ${vivo ? `<p class="notaP">${n.semNoticia ? 'Sem saber se a pessoa morreu' : 'De quem está vivo'}, a página só mostra o nome e a família.</p>` : ''}
    ${hist || hs.length ? `<section class="bl histP"><h3>${c.historia?.length ? 'História' : 'O que se sabe'}</h3>${hist}${outros.length ? `<p class="notaP">Nos papéis, também aparece como ${esc(outros.length > 1 ? outros.slice(0, -1).join('; ') + ' ou ' + outros.at(-1) : outros[0])}.</p>` : ''}${hs.map(h => `<button type="button" class="leva" data-hist="${esc(h.slug)}">${icone('historias')}<span><small>Ler a história inteira</small>${T(h.titulo)}</span>${icone('seta')}</button>`).join('')}</section>` : outros.length ? `<p class="notaP">Nos papéis, também aparece como ${esc(outros.join('; '))}.</p>` : ''}
    ${htmlPerspectivas(p)}${pos ? htmlImplexo(pos) : ''}${htmlFamilia(n, c)}${GENTE.size > 2 ? campoEntre(n) : ''}${vivo ? '' : htmlFatos(c) + htmlDocs(docs) + htmlSabemos(n, c, pos)}
    <div class="peP">${c.id ? `<a class="leva" href="https://www.familysearch.org/pt/tree/person/details/${encodeURIComponent(c.id)}" target="_blank" rel="noopener noreferrer">${icone('pessoa')}<span>Abrir a ficha no FamilySearch</span>${icone('seta')}</a>` : ''}<button type="button" class="leva impr" data-imprimir>${icone('imprimir')}<span>Imprimir esta ficha</span></button></div></div>`;
}
/* Quem falta descobrir também tem ficha: diz o que se anotou e de onde partir */
function htmlFalta(pos, dois) {
  const f = pos >>> 1, p = PES.get(f), t = dois ? `Os pais de ${nome(f)}` : `${pos % 2 ? 'A mãe' : 'O pai'} de ${nome(f)}`, pista = [2 * f, 2 * f + 1].some(q => PES.has(q) && ePista(q)) && !estado.pistas;
  return `<header class="pcab t${ramo(f)}"><div class="nomeP"><h2 tabindex="-1">${T(t)}</h2></div><p class="par">Falta descobrir.</p></header><div class="corpo">
    <div class="cartaoP"><h4>${selo('falta')}Ninguém sabe ainda</h4><p>Nenhum papel que lemos até agora resolve isso.${pista ? ' Mas há uma pista: ligue “Pistas” em Como mostrar para ver.' : ''}</p></div>
    ${adicionar ? `<div class="acoesF"><button type="button" data-poe data-de="p${f}"${dois ? '' : ` data-como="${pos % 2 ? 'mae' : 'pai'}"`}>${icone('mais')}<span>${dois ? 'Pôr parente' : pos % 2 ? 'Pôr a mãe' : 'Pôr o pai'}</span></button></div>` : ''}
    ${bloco('O que se anotou', (p.duvidas || []).length ? `<ul>${p.duvidas.map(x => `<li>${T(x)}</li>`).join('')}</ul>` : '')}${bloco('De onde partir', linhaGente('p' + f))}</div>`;
}
return { htmlFicha, htmlFalta, linhaGente, lugaresDe, acoes, achaEntre, htmlEntre };
})();
const htmlPessoa = pos => htmlFicha(noDe('p' + pos), pos);
function htmlIrmao(x) { return htmlFicha(noDe(`${x.pos}:${x.i}`)); }

/* ==================== A folha do celular ====================
   Três alturas: inteira, metade e espiada. O dedo puxa a folha; solta, ela vai para onde o embalo levaria.
   Aberta inteira, quem manda é a rolagem do texto: a folha só desce se o texto já está no começo. Quando ela chega em cima, o resto do puxão rola o texto.
   Um toque num botão vale mesmo com a folha andando: ela para debaixo do dedo, para o botão não fugir, e só vira puxão se o dedo andar.
   Parada, a posição é o `top` de verdade (as vistas leem offsetTop para saber o que está livre). Andando, é `transform`. */
class Gaveta {
  constructor(el, { rolo, espia, puxador, fecha, muda, parou, veu }) {
    Object.assign(this, { el, rolo, espia, puxador, fecha, muda, parou, veu, ativa: false, i: 1, base: 0, topo: 10, d: null, mudo: 0 });
    this.rastro = new Rastro(); this.mola = new Mola({ resposta: .4, aoMudar: y => this.pinta(y), aoParar: () => this.assenta() });
    el.addEventListener('pointerdown', e => this.pega(e)); el.addEventListener('pointermove', e => this.anda(e));
    for (const q of ['pointerup', 'pointercancel']) el.addEventListener(q, e => this.solta(e));
    el.addEventListener('touchmove', e => { const t = e.touches?.[0]; if (this.d && t && e.touches.length === 1) this.decide(t.clientX, t.clientY); if (this.d?.modo === 'puxa' && e.cancelable) e.preventDefault(); }, { passive: false }); // sem isto o navegador começa a rolar e toma o dedo
    el.addEventListener('click', e => { if (performance.now() < this.mudo) { e.stopPropagation(); e.preventDefault(); } }, true);
    el.addEventListener('wheel', () => { this.embalo = null; }, { passive: true });
    el.addEventListener('dragstart', e => { if (this.d) e.preventDefault(); }); // com o mouse, quem anda é a folha, e não a letra marcada
  }
  paradas() {
    const H = innerHeight; this.topo = (parseFloat(getComputedStyle(this.el).getPropertyValue('--sat')) || 0) + 10;
    const e = Math.max(H * .55, H - this.espia()); return [this.topo, Math.min(Math.round(H * .44), e - 60), e];
  }
  /* Abre do pé da tela, ou direto no lugar quando veio do teclado */
  abre(i, anima) { this.ativa = true; this.d = null; this.mola.para(); this.mola.valor = innerHeight + 10; this.vai(i, { naHora: !anima }); }
  vai(i, { v = 0, naHora = false } = {}) {
    if (!this.ativa) return; const p = this.p = this.paradas(), y = this.mola.valor; this.i = i; this.base = p[i];
    if (i === 2) this.rolo()?.scrollTo({ top: 0, behavior: naHora || calmo() ? 'auto' : 'smooth' }); // espiada só mostra o começo: quem é
    this.el.dataset.altura = ['inteira', 'metade', 'espiada'][i]; this.el.style.top = this.base + 'px'; this.el.style.height = innerHeight - this.topo + 90 + 'px'; this.solto(true); this.pinta(y);
    this.muda?.(i, naHora); const joga = Math.abs(v) > 500 && Math.sign(v) === Math.sign(p[i] - y);
    if (naHora) this.mola.poe(p[i]), this.assenta(); else this.mola.vai(p[i], { velocidade: v || this.mola.velocidade, resposta: joga ? .36 : .4, amortece: joga ? .86 : 1 });
  }
  pinta(y) { this.el.style.transform = Math.abs(y - this.base) > .05 ? `translateY(${n1(y - this.base)}px)` : ''; if (this.veu && this.p) this.veu.style.opacity = n2(Math.max(0, Math.min(1, (this.p[1] - y) / (this.p[1] - this.p[0])))); }
  solto(s) { const r = this.rolo(); if (r) r.style.height = `calc(100% - ${Math.round(90 + (s ? 0 : this.base - this.topo))}px)`; } // parada, a rolagem de dentro vai só até onde a folha aparece
  assenta() { if (!this.ativa || this.d?.modo === 'puxa') return; this.solto(false); this.veu?.classList.toggle('vale', this.i === 0); this.parou?.(this.i); }
  desliga() { this.ativa = false; this.d = null; this.mola.para(); for (const k of ['top', 'height', 'transform']) this.el.style[k] = ''; const r = this.rolo(); if (r) r.style.height = ''; delete this.el.dataset.altura; if (this.veu) { this.veu.style.opacity = 0; this.veu.classList.remove('vale'); } }

  pega(e) {
    this.embalo = null; if (!this.ativa || this.d || e.button > 0 || e.target.closest('select,input,textarea')) return;
    const fora = !this.rolo()?.contains(e.target) || !!e.target.closest('.pcab'); if (e.pointerType === 'mouse' && !fora) return; // com o mouse, puxa pelo alto e deixa o texto para selecionar
    const andava = this.mola.andando, botao = andava && !!e.target.closest('button,a'); if (andava) this.mola.para();
    this.d = { id: e.pointerId, x0: e.clientX, y0: e.clientY, y: this.mola.valor, s: this.rolo()?.scrollTop || 0, fora: !this.rolo()?.contains(e.target), andava, modo: andava && !botao ? 'puxa' : '' };
    if (andava) this.solto(true); this.rastro.limpa().poe(0, e.clientY, e.timeStamp);
  }
  decide(x, y) {
    const d = this.d; if (!d || d.modo) return; const dx = x - d.x0, dy = y - d.y0; if (Math.hypot(dx, dy) < 6) return;
    if (!d.andava && Math.abs(dx) > Math.abs(dy) * 1.2) { d.modo = 'lado'; return; }
    d.modo = !d.andava && this.i === 0 && !d.fora && (dy < 0 || d.s > 0) ? 'rola' : 'puxa';
    if (d.modo === 'puxa') { d.y0 = y; this.solto(true); try { this.el.setPointerCapture(d.id); } catch { /* o dedo já saiu */ } }
  }
  anda(e) {
    const d = this.d; if (!d || e.pointerId !== d.id) return; this.rastro.poe(0, e.clientY, e.timeStamp); this.decide(e.clientX, e.clientY); if (d.modo !== 'puxa') return;
    const m = e.clientY - d.y0, r = this.rolo(), T0 = this.p[0]; if (Math.abs(m) > 3) d.foi = true;
    let y = d.y + m, s = d.s; // a folha e o texto são uma coisa só: um acaba, o outro continua
    if (!d.fora) { if (m > 0) { s = Math.max(0, d.s - m); y = d.y + Math.max(0, m - d.s); } else if (y < T0 && r.scrollHeight > r.clientHeight + 2) { s = d.s + T0 - y; y = T0; } }
    if (r && s !== r.scrollTop) r.scrollTop = s; d.rolou = y === T0 && s > d.s;
    if (y < T0) y = T0 - elastico(T0 - y, innerHeight); if (!this.fecha && y > this.p[2]) y = this.p[2] + elastico(y - this.p[2], innerHeight - this.p[2]);
    this.mola.valor = this.mola.alvo = y; this.pinta(y);
  }
  solta(e) {
    const d = this.d; if (!d || e.pointerId !== d.id) return; this.d = null;
    if (d.modo !== 'puxa') { if (d.andava) setTimeout(() => { if (this.ativa && !this.d && !this.mola.andando) this.vai(this.i); }, 90); return; } // o clique chega logo depois; se ele não mandar a folha para outro lugar, ela segue
    if (d.foi) { this.mudo = performance.now() + 60; getSelection()?.removeAllRanges(); } // puxar com o mouse marcava o texto por onde ele passou
    const v = e.type === 'pointercancel' ? 0 : this.rastro.velocidade(e.timeStamp).y, y = this.mola.valor, p = this.p;
    if (d.rolou) { this.i = 0; this.vai(0, { naHora: true }); if (v < -80 && !calmo()) this.rola(-v); return; }
    if (!d.foi) { this.vai(this.i); return; }
    const vaiPara = y + projeta(v, .9965), l = this.fecha ? [...p, innerHeight + (innerHeight - p[2]) * .2] : p; let i = 0; l.forEach((q, j) => { if (Math.abs(q - vaiPara) < Math.abs(l[i] - vaiPara)) i = j; });
    if (i === 3) this.fecha(v); else this.vai(i, { v });
  }
  rola(v) { // o embalo que sobrou continua no texto
    const r = this.rolo(), s0 = r.scrollTop; let t0 = null; const f = t => { if (this.embalo !== f) return false; t0 ??= t - 8; const s = (t - t0) / 1000; r.scrollTop = s0 + v * .325 * (1 - Math.exp(-s / .325)); return s < 1.8; }; this.embalo = f; relogio.liga(f);
  }
}

/* ==================== Abrir, trocar e fechar a ficha ==================== */
const { abrePainel, abrePessoa, abreFalta, fechaPainel, refazFicha } = (() => {
const veuP = document.createElement('div'); veuP.className = 'veuP'; veuP.setAttribute('aria-hidden', 'true'); painel.before(veuP);
const gavP = new Gaveta(painel, {
  rolo: () => $('.rolo', painel), veu: veuP, fecha: v => fechaPainel({ v, anda: true }),
  espia: () => { const c = $('.pcab', painel), r = $('.rolo', painel); if (!c) return 150; return Math.min(212, c.getBoundingClientRect().bottom - painel.getBoundingClientRect().top + r.scrollTop + 16 + (parseFloat(getComputedStyle(painel).getPropertyValue('--sab')) || 0)); },
  parou: i => { const b = $('.alca', painel); b?.setAttribute('aria-label', i ? 'Aumentar a ficha' : 'Diminuir a ficha'); if (gavP.puxou && i && estado.sel && estado.aba === 'arvore') traz(atual(), estado.irm && estado.modo === 'arvore' ? estado.irm : estado.sel, false); gavP.puxou = true; }
});
veuP.addEventListener('click', () => gavP.vai(1));

let passagem = null, refP = null, pilhaP = [], voltando = false; // de onde se veio, para o botão Voltar
const mesmaRef = (a, b) => JSON.stringify(a) === JSON.stringify(b), idDaRef = r => !r || r.lugar || r.falta ? null : r.gente || r.irm || 'p' + r.sel;
const abreRef = r => r.lugar ? vaiLugar(r.lugar.join(',')) : r.falta ? abreFalta(...r.falta) : r.irm ? abreIrmao(r.irm) : r.gente ? abreGente(r.gente) : abrePessoa(r.sel);
function rumo(a, b) { // os pais chegam de cima e os filhos de baixo, como na árvore; irmão e par, do lado
  const [x, y] = [idDaRef(a), idDaRef(b)], d = x && y ? (gerDe(y) ?? 0) - (gerDe(x) ?? 0) : 0; return d ? [0, d > 0 ? -1 : 1] : [voltando ? -1 : 1, 0];
}
/* espia: no celular, abre só a pontinha da folha, para a pessoa aparecer no desenho */
function abrePainel(html, pos, { falta = null, espia = false } = {}) {
  const abria = painel.hidden, t = toque, antes = abria ? null : refP, velho = abria ? null : $('.rolo', painel), foi = document.activeElement;
  estado.falta = falta ? falta[0] : 0; refP = falta ? { falta } : estado.sel ? { sel: estado.sel, irm: estado.irm, gente: estado.gente } : html.includes('fLug') && mapa._?.est.lugar.length ? { lugar: [...mapa._.est.lugar] } : null;
  if (abria) { voltaFoco = foi; pilhaP = []; } else if (!voltando && antes && !mesmaRef(antes, refP)) pilhaP.push({ r: antes, y: velho.scrollTop });
  painel.setAttribute('aria-label', pos ? 'Pessoa' : 'Lugar');
  const rolo = document.createElement('div'); rolo.className = 'rolo'; rolo.innerHTML = html;
  const topo = document.createElement('div'); topo.className = 'ptopo';
  topo.innerHTML = `<button type="button" class="alca" data-alca aria-label="Aumentar a ficha"></button>${pilhaP.length ? `<button type="button" class="voltaP" data-volta>${icone('volta')}Voltar</button>` : ''}<button type="button" class="pnome" data-alto tabindex="-1" title="Voltar ao começo da ficha"></button><button type="button" class="fechaP" data-fecha aria-label="Fechar" title="Fechar">${icone('fecha')}</button>`;
  painel.classList.toggle('comVolta', !!pilhaP.length); passagem?.chega();
  if (velho && t) { $('.ptopo', painel).remove(); velho.className = 'roloV'; painel.prepend(topo, rolo); } else painel.replaceChildren(topo, rolo);
  painel.hidden = false; document.body.classList.add('com-painel'); porcento.anda();
  const olha = () => { // rolou para baixo do nome: ele passa para o alto da folha
    const h = $('h2', rolo); if (!h) return; const l1 = [...h.getClientRects()].find(r => r.width) || h.getBoundingClientRect(), some = l1.bottom < rolo.getBoundingClientRect().top + 46; // basta a primeira linha do nome sumir
    painel.classList.toggle('rolou', rolo.scrollTop > 8); $('.pnome', topo).textContent = some ? h.textContent : '';
  };
  rolo.addEventListener('scroll', olha, { passive: true }); new MutationObserver(olha).observe(rolo, { childList: true }); painel.classList.remove('rolou');
  const cel = celular();
  if (cel) { if (abria || !gavP.ativa) { gavP.puxou = false; gavP.abre(espia ? 2 : 1, abria && t); } else { gavP.puxou = false; gavP.vai(gavP.i, { naHora: !t }); } } else { if (gavP.ativa) gavP.desliga(); if (abria && t) abreDe(painel, { x: t.x, y: t.y }, { resposta: .4 }); }
  if (!abria && t) passa(velho, rolo, rumo(antes, refP), t.el);
  requestAnimationFrame(() => $('h2', painel)?.focus({ preventScroll: true }));
}
/* O texto da ficha aberta de novo, no mesmo ponto da rolagem: mudou o que se pode mostrar ou alguém foi anotado */
function refazFicha() {
  const r = $('.rolo', painel); if (painel.hidden || !estado.sel) return;
  if (estado.falta && PES.has(estado.falta)) { abrePessoa(estado.falta); return; } // quem faltava acabou de ser posto: a pergunta vira a ficha dele
  const y = r.scrollTop, x = estado.irm && doIrm(estado.irm), g = estado.gente && noDe(estado.gente);
  r.innerHTML = estado.falta ? htmlFalta(...refP.falta) : x ? htmlIrmao(x) : g ? htmlFicha(g) : htmlPessoa(estado.sel); r.scrollTop = y;
}
/* O conteúdo passa de uma pessoa para a outra sem a folha fechar. O nome que foi tocado sobe e vira o título. */
function passa(velho, novo, [rx, ry], botao) {
  velho.inert = true; velho.setAttribute('aria-hidden', 'true');
  const h = $('.nomeP', novo), b = velho.contains(botao) && h && $('b,span', botao); let voa = null;
  if (b && !calmo()) { const de = b.getBoundingClientRect(), para = h.getBoundingClientRect(), k = parseFloat(getComputedStyle(b).fontSize) / parseFloat(getComputedStyle($('h2', h)).fontSize); if (de.width && b.textContent.trim() === $('h2', h).textContent.trim()) { voa = { x: de.left - para.left, y: de.top - para.top, k }; b.style.visibility = 'hidden'; } }
  const c = calmo(), resto = voa ? [...novo.children].flatMap(e => e.contains(h) ? [...e.children].filter(q => q !== h) : [e]) : [novo], s = $('.seloB', h || novo);
  passagem = new Mola({ valor: 0, resposta: voa ? .46 : .38, sempre: true, aoMudar: p => {
    velho.style.opacity = Math.max(0, 1 - p * 2.6); if (!c) velho.style.transform = `translate(${n1(-rx * 26 * p)}px,${n1(-ry * 26 * p)}px)`;
    const o = Math.max(0, Math.min(1, (p - .22) / .6)), u = c ? 0 : 1 - p; for (const e of resto) { e.style.opacity = o; e.style.transform = u ? `translate(${n1(rx * 26 * u)}px,${n1(ry * 26 * u)}px)` : ''; }
    if (voa) { h.style.transform = `translate(${n1(voa.x * u)}px,${n1(voa.y * u)}px) scale(${voa.k + (1 - voa.k) * p})`; if (s) s.style.opacity = o; }
  }, aoParar: () => { velho.remove(); for (const e of [...resto, h, s]) if (e) e.style.opacity = e.style.transform = ''; passagem = null; } });
  passagem.vai(1);
}

function abrePessoa(pos, { traga = true, perto = false, espia = false } = {}) {
  if (estado.juntar && !(estado.aba === 'arvore' && estado.modo === 'leque' && !leque.C?.has(canonDe(pos)))) pos = canonDe(pos);
  if (!PES.has(pos) || FORA.has(pos)) return;
  estado.sel = pos; estado.irm = estado.gente = null; abrePainel(htmlPessoa(pos), pos, { espia });
  if (estado.aba === 'arvore') {
    const v = atual(); let muda = false;
    if (ePista(pos) && !estado.pistas) { estado.pistas = true; botoes(); muda = true; }
    if (v.mostra(pos)) muda = true;
    if (muda) { v.desenha('muda'); botoes(); v.cabe(0); setTimeout(() => traz(v, pos, perto), 30); }
    else { acende(v, 0); if (traga) traz(v, pos, perto); }
  }
}
function abreFalta(pos, dois) {
  const f = pos >>> 1; estado.sel = f; estado.irm = estado.gente = null; abrePainel(htmlFalta(pos, dois), f, { falta: [pos, !!dois] }); acende(atual(), 0); traz(atual(), f, false);
}
function fechaPainel({ v = 0, anda = !!toque } = {}) {
  if (painel.hidden) return;
  const dentro = painel.contains(document.activeElement), s = estado.sel, de = noDe(estado.irm || estado.gente || '')?.id; if (anda) despede(v, s);
  painel.hidden = true; gavP.desliga(); document.body.classList.remove('com-painel'); painel.replaceChildren(); refP = null; pilhaP = [];
  estado.sel = null; estado.irm = estado.gente = null; estado.falta = 0;
  porcento.anda();
  if (estado.aba === 'arvore') { const v = atual(); acende(v, 0); if (!v.vista.tocado) v.cabe(); if (s && (dentro || document.activeElement === document.body)) (de ? casaDe(de, palcoDe(v)) || voltaFoco?.isConnected && voltaFoco : $(`.cel[data-pos="${s}"]`, v.svg))?.focus?.({ preventScroll: true }); }
  else voltaFoco?.isConnected && voltaFoco.focus({ preventScroll: true });
}
const casaDe = (id, onde) => { const q = CSS.escape(id); return $$(`[data-irm="${q}"],[data-gente="${q}"],[data-parente="${q}"],.cx[data-de="${q}"] .cp`, onde).find(e => { const r = e.getBoundingClientRect(); return !e.closest('[inert]') && r.width && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; }); }; // o parente de lado, se está à vista
/* A ficha já saiu da conta da página, mas a folha ainda vai embora: volta para a casa da pessoa ou, no celular, desce */
function despede(v, s) {
  const g = painel.cloneNode(false), r = $('.rolo', painel), y = r.scrollTop; g.removeAttribute('id'); g.removeAttribute('aria-label'); g.setAttribute('aria-hidden', 'true'); g.inert = true; g.append(...painel.childNodes); painel.after(g); r.scrollTop = y;
  if (celular() && gavP.ativa) {
    const base = gavP.base, de = gavP.mola.valor, fim = innerHeight + 24, w = veuP.cloneNode(false); w.classList.remove('vale'); veuP.after(w); const o = +w.style.opacity || 0;
    new Mola({ valor: calmo() ? fim : de, resposta: .34, aoMudar: q => { g.style.transform = `translateY(${n1(q - base)}px)`; w.style.opacity = o * Math.max(0, 1 - (q - de) / (fim - de || 1)); }, aoParar: () => { g.remove(); w.remove(); } }).vai(fim, { velocidade: v }); return;
  }
  const c = s && estado.aba === 'arvore' && $(`.cel[data-pos="${s}"]`, palcoDe(atual()))?.getBoundingClientRect(), x = c && c.left + c.width / 2, z = c && c.top + c.height / 2;
  fechaPara(g, c && c.width && x > 0 && z > 0 && x < innerWidth && z < innerHeight ? { x, y: z } : { x: innerWidth, y: innerHeight / 2 }).then(() => g.remove());
}

/* Mostra a pessoa da ficha em outro jeito de olhar. No celular, a folha abaixa para o desenho aparecer. */
function verEm(m, id) {
  const n = noDe(id), ja = estado.modo === m; if (celular()) gavP.vai(2);
  if (m === 'mapa' && !n.pos) { vaiLugar(lugaresDe(n, fichaDe(id), n.docs.map(s => DOCS.get(s)).filter(Boolean)).slice(0, 1)); return; }
  modo(m); if (m === 'familia') familia.vai(n.id); else if (ja) traz(atual(), estado.sel, true);
}
painel.addEventListener('click', e => {
  const b = e.target.closest('[data-alto],[data-alca],[data-volta],[data-sabe],[data-mais],[data-falta],[data-ver],[data-poe],[data-manda]'); if (!b) return; const d = b.dataset, rolo = $('.rolo', painel), anda = calmo() || !toque ? 'auto' : 'smooth';
  if (d.alto !== undefined) rolo.scrollTo({ top: 0, behavior: anda });
  else if (d.alca !== undefined) gavP.vai(gavP.i === 1 ? 0 : 1);
  else if (d.volta !== undefined) { const u = pilhaP.pop(); voltando = true; try { abreRef(u.r); } finally { voltando = false; } $('.rolo', painel).scrollTop = u.y; }
  else if (d.sabe !== undefined) { const s = $('.sabP', rolo); if (celular() && gavP.i) gavP.vai(0); if (s) { rolo.scrollTo({ top: s.offsetTop - 82, behavior: anda }); $('h3', s).tabIndex = -1; $('h3', s).focus({ preventScroll: true }); } }
  else if (d.mais !== undefined) { const p = b.previousElementSibling?.matches('ol') ? b.previousElementSibling : b.parentElement, l = $$(':scope>.resto', p); l.forEach(x => x.classList.remove('resto')); if (anda === 'smooth') l.forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: Math.min(i, 8) * 24, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' })); b.remove(); (l[0]?.matches('button') ? l[0] : $('button', l[0]))?.focus({ preventScroll: true }); }
  else if (d.falta) abreFalta(+d.falta, !!d.dois);
  else if (d.ver) verEm(d.ver, d.de);
  else if (d.poe !== undefined) adicionar.abre({ de: d.de, como: d.como }, b);
  else if (d.manda !== undefined) imagem.abre(d.de, b);
});
painel.addEventListener('input', e => { const c = e.target.closest('[data-entre]'); if (c) $('[data-entre-lista]', c.closest('section')).innerHTML = achaEntre(c.dataset.entre, c.value); });
painel.addEventListener('click', e => {
  const b = e.target.closest('[data-entre-com]'); if (!b) return; const s = b.closest('section'), c = $('[data-entre]', s); e.stopPropagation();
  c.value = nomeDe(b.dataset.entreCom); const l = $('[data-entre-lista]', s); l.innerHTML = htmlEntre(c.dataset.entre, b.dataset.entreCom); $('p', l).focus({ preventScroll: true });
});
new MutationObserver(() => { // mudou a vista com a ficha aberta: os botões passam a oferecer as outras
  const a = $('.acoesF[data-acoes]', painel), i = a ? [...a.children].indexOf(document.activeElement) : -1; if (!a) return;
  a.outerHTML = acoes(noDe(a.dataset.acoes), a.dataset.lug !== undefined); if (i >= 0) $('.acoesF', painel).children[i]?.focus({ preventScroll: true });
}).observe(document.body, { attributeFilter: ['data-modo', 'data-aba'] });
addEventListener('resize', () => { if (painel.hidden) return; if (celular()) { gavP.puxou = false; gavP.ativa ? gavP.vai(gavP.i, { naHora: true }) : gavP.abre(1, false); } else if (gavP.ativa) gavP.desliga(); });
return { abrePainel, abrePessoa, abreFalta, fechaPainel, refazFicha };
})();

/* ==================== Documento aberto ====================
   Tela escura inteira. O papel fica no meio e nasce da miniatura tocada; ao lado, em cartões, o que está escrito, o que quer dizer e quem é quem.
   Sem foto, a transcrição é o papel. No celular, os cartões ficam numa folha que se puxa. O papel aberto agora é papelV; a foto dele tem os ids que a página já usava. */
let vfoto = null, filaDocs = [];
const vaiDoc = (() => {
let papelV = null, docV = null;
const LIDO = { foto: 'Lemos a foto do original.', resumo: 'Só lemos o resumo do site. A foto está bloqueada ou não foi aberta.', transcricao: 'Só lemos a transcrição do site.', jornal: 'Recorte de jornal da época.' };
const linhasDe = s => T(s).split(/\n+/).map(x => `<p>${x.replace(/\[[^\]]{1,60}\]/g, m => `<span class="marcaV">${m}</span>`)}</p>`).join(''); // [rasgado] é nota de quem leu, não está no papel
const mistura = (a, b, p) => a + (b - a) * p;

visor.classList.add('visorV');
visor.innerHTML = `<div class="vfundo" aria-hidden="true"></div><div class="vjanela"><div class="vpapeis"></div></div>
  <div class="vtopo"><button type="button" class="vb" data-vfecha aria-label="Fechar" title="Fechar">${icone('fecha')}</button><output class="vconta" aria-live="polite"></output><span><button type="button" class="vb" data-venvia aria-label="Compartilhar" title="Compartilhar" aria-haspopup="dialog">${icone('enviar')}</button><button type="button" class="vb impr" data-imprimir aria-label="Imprimir" title="Imprimir">${icone('imprimir')}</button></span></div>
  <button type="button" class="vb vseta ant" data-vai="-1" aria-label="Documento anterior" title="Anterior">${icone('volta')}</button><button type="button" class="vb vseta pro" data-vai="1" aria-label="Próximo documento" title="Próximo">${icone('seta')}</button>
  <div class="vzoom" role="group" aria-label="Zoom da foto"><button type="button" data-z="-1" aria-label="Diminuir">${icone('menos')}</button><button type="button" data-z="0" aria-label="Ver o papel inteiro" title="Ver o papel inteiro">100%</button><button type="button" data-z="1" aria-label="Aumentar">${icone('mais')}</button></div>
  <aside class="vlado" aria-label="Sobre este documento"><div class="alcaV" aria-hidden="true"></div><div class="vrolo"></div></aside>`;
const V$ = Object.fromEntries(['vfundo', 'vjanela', 'vpapeis', 'vtopo', 'vconta', 'vzoom', 'vlado', 'vrolo'].map(k => [k, $('.' + k, visor)])), comandosV = $$('.vtopo,.vseta,.vzoom', visor);

/* A foto cabe inteira e não foge da tela: menor que a janela fica no meio, maior vai só até a beira */
class VistaPapel extends Vista {
  limites(k) {
    const { w, h } = this.tamanho(), c = this.caixa, m = this.margem; if (!c || !w) return null;
    const eixo = (t, a, b) => t * k <= b - a + .5 ? [(a + b - t * k) / 2, (a + b - t * k) / 2] : [b - t * k, a];
    return { x: eixo(c.x1, m.l, w - m.r), y: eixo(c.y1, m.t, h - m.b) };
  }
}
const margemV = () => {
  if (!celular()) return innerHeight < 520 ? { t: 14, r: 72, b: 14, l: 72 } : { t: 76, r: 84, b: 76, l: 84 };
  const p = gavV.ativa && gavV.p, i = Math.max(1, gavV.i); return { t: gavV.topo + 54, r: 10, b: p ? innerHeight - p[i] + 14 : 180, l: 10 };
};

function montaPapel(slug) { // o papel, ainda fora da tela
  const d = DOCS.get(slug), src = foto(d), esconde = !src && temFoto(d), e = document.createElement('div'); e.className = 'vp' + (src ? '' : ' vt'); e.slug = slug; e.vista = null;
  if (src) { e.innerHTML = `<img src="${src}" alt="Foto do papel: ${T(d.titulo)}" draggable="false">`; const i = $('img', e), pronto = () => armaPapel(e); e.pronto = i.complete && i.naturalWidth ? Promise.resolve() : new Promise(f => { i.addEventListener('load', f, { once: true }); i.addEventListener('error', f, { once: true }); }); e.pronto.then(pronto); return e; }
  const ano = d.ano || /\d{4}/.exec(d.data || '')?.[0] || '';
  e.innerHTML = `<article class="folhaV"><header><span>${T(tipoNome(d.tipo))}</span><span>${esc(ano)}</span></header>${d.transcricao ? `<div class="letraV${/^\p{L}/u.test(d.transcricao) ? ' capV' : ''}">${linhasDe(d.transcricao)}</div>` : `<p class="nadaV">${esconde ? 'A foto deste papel está escondida.' : 'Ainda não temos a foto nem o texto deste papel.'}</p>`}<footer>${esconde ? 'A foto pode mostrar o nome de uma pessoa viva. Para ver, mostre os vivos de novo. <button type="button" class="mostraV" data-vivos>Mostrar os vivos</button>' : d.transcricao ? 'Não temos a foto aqui. Este é o texto do papel, do jeito que foi escrito.' : 'O que já sabemos dele acompanha esta folha.'}</footer></article>`;
  e.pronto = Promise.resolve(); return e;
}
function armaPapel(e) { // a foto carregou: agora dá para saber o tamanho e ligar o zoom
  const i = $('img', e); if (!i?.naturalWidth || e.vista || !e.isConnected || !e.clientWidth) return;
  const v = e.vista = new VistaPapel(e, (x, y, k) => { i.style.transform = `translate(${x}px,${y}px) scale(${k})`; }, { min: .02, max: 8, aoMudar: () => { if (e === papelV) mostraZoom(); } });
  v.caixa = { x0: 0, y0: 0, x1: i.naturalWidth, y1: i.naturalHeight }; v.kCabe = 2.2; encaixa(e, 0); if (e === papelV) { vfoto = v; mostraZoom(); }
}
function encaixa(e, ms) { // o papel inteiro na parte livre; o muito comprido abre na largura, no começo do texto
  const v = e?.vista; if (!v) return; const m = v.margem = margemV(), a = v.alvo(v.caixa, m, v.kCabe), { w } = v.tamanho(), kl = Math.min(2.2, (w - m.l - m.r) / v.caixa.x1); v.min = a.k; v.max = Math.max(4, a.k * 8);
  if (a.k < kl * .4 && !celular()) { v.vai((w - v.caixa.x1 * kl) / 2, m.t, kl, ms); v.tocado = true; } else v.cabe(ms);
}
const mostraZoom = () => { const v = vfoto, b = $('[data-z="0"]', visor); if (!v || !b) return; const k = v.meta?.k ?? v.k; b.textContent = Math.round(k / v.min * 100) + '%'; $('[data-z="-1"]', visor).disabled = k <= v.min * 1.01; $('[data-z="1"]', visor).disabled = k >= v.max * .99; };
function assume(e) { // este passa a ser o papel aberto
  $$('#imgFoto,#palcoFoto', visor).forEach(x => x.removeAttribute('id'));
  papelV = e; e.id = 'palcoFoto'; const i = $('img', e); if (i) i.id = 'imgFoto'; vfoto = e.vista; V$.vzoom.hidden = !i; mostraZoom();
}
function textosV(d, i) {
  const papeis = (d.papeis || []).filter(x => x.nome || (PES.has(x.pos) && !FORA.has(x.pos))), src = foto(d), cartao = (t, h, cls = '') => h ? `<section class="cartaoV ${cls}"><h3>${t}</h3>${h}</section>` : '';
  const longa = (d.transcricao || '').length > 420;
  V$.vrolo.innerHTML = `<header class="vcabe"><h2 tabindex="-1">${T(d.titulo)}</h2><p>${T([tipoNome(d.tipo), dataBonita(d.data), lugarNome(d.lugar)].filter(Boolean).join(', '))}</p></header>
    ${src && d.transcricao ? cartao('O que está escrito', `<div class="letraV${longa ? ' curta' : ''}">${linhasDe(d.transcricao)}</div>${longa ? '<button type="button" class="maisV" data-inteira>Mostrar o texto inteiro</button>' : ''}`, 'transV') : ''}
    ${cartao('O que quer dizer', d.explicacao ? T(d.explicacao).split(/\n+/).map(x => `<p>${x}</p>`).join('') : '<p>Sem explicação ainda.</p>')}
    ${cartao('Quem é quem', papeis.map(x => x.pos ? linhaGente('p' + x.pos, x.papel, { so: true }) : `<div class="ge solta"><i class="rosto" aria-hidden="true">${icone('pessoa')}</i><span><b>${T(x.nome)}</b><small>${T(maiuscula(x.papel || ''))}</small></span></div>`).join(''), 'quemV')}
    <p class="fonteV">${esc(LIDO[d.lido] || '')}${temFoto(d) ? '' : ' Não temos a imagem aqui.'}${d.link && !citaVivo(d) ? ` <a href="${esc(d.link)}" target="_blank" rel="noopener noreferrer">Abrir o original na internet</a>` : ''}</p>`;
  V$.vrolo.scrollTop = 0; V$.vconta.textContent = filaDocs.length > 1 ? `${i + 1} de ${filaDocs.length}` : '';
  for (const q of [-1, 1]) { const b = $(`[data-vai="${q}"]`, visor); b.disabled = !filaDocs[i + q]; b.hidden = filaDocs.length < 2; }
}

const gavV = new Gaveta(V$.vlado, {
  rolo: () => V$.vrolo, muda: (i, ja) => { if (papelV?.vista && !papelV.vista.tocado) encaixa(papelV, ja ? 0 : 420); V$.vpapeis.style.setProperty('--pe', innerHeight - gavV.p[Math.max(1, i)] + 'px'); },
  espia: () => { const c = $('.vcabe', V$.vlado); return c ? Math.min(220, c.offsetTop + c.offsetHeight + 34 + (parseFloat(getComputedStyle(V$.vlado).getPropertyValue('--sab')) || 0)) : 140; }
});

/* A luz do visor: o fundo escurece primeiro, os comandos e os cartões chegam depois */
const luzV = new Mola({ valor: 1, resposta: .4, sempre: true, aoMudar: p => {
  V$.vfundo.style.opacity = Math.max(0, Math.min(1, p)); const u = Math.max(0, Math.min(1, (p - .35) / .65)); for (const e of comandosV) e.style.opacity = u === 1 ? '' : u;
  if (!gavV.ativa) { V$.vlado.style.opacity = u === 1 ? '' : u; V$.vlado.style.transform = u === 1 || calmo() ? '' : `translateX(${n1((1 - u) * 28)}px)`; }
} });

/* O papel vai da miniatura ao meio da tela, e volta. É a mesma imagem o tempo todo: muda o lugar, o tamanho e o quanto dela está cortado. */
function voa(e, mini, abre, puxao) {
  const i = $('img', e), v = e.vista, W = v.caixa.x1, H = v.caixa.y1, q = e.getBoundingClientRect(), m = mini.getBoundingClientRect(), s = getComputedStyle(mini), kt = (s.objectFit === 'cover' ? Math.max : Math.min)(m.width / W, m.height / H);
  const lugar = (t, sobra) => /%/.test(t) ? sobra * parseFloat(t) / 100 : parseFloat(t) || 0, [px, py] = s.objectPosition.split(' '), ox = m.left + lugar(px, m.width - W * kt), oy = m.top + lugar(py, m.height - H * kt);
  const c = { l: Math.max(0, (m.left - ox) / kt), t: Math.max(0, (m.top - oy) / kt), r: Math.max(0, (ox + W * kt - m.right) / kt), b: Math.max(0, (oy + H * kt - m.bottom) / kt) }, raio = Math.max(parseFloat(s.borderTopLeftRadius) || 0, parseFloat(getComputedStyle(mini.parentElement).borderTopLeftRadius) || 0);
  const F = puxao || { x: q.left + v.x, y: q.top + v.y, k: v.k }, cT = [ox + (c.l + W - c.r) / 2 * kt, oy + (c.t + H - c.b) / 2 * kt], cF = [F.x + W * F.k / 2, F.y + H * F.k / 2]; if (puxao) e.style.transform = '';
  const pinta = p => {
    const u = 1 - p, k = kt * (F.k / kt) ** p, cx = mistura(cT[0], cF[0], p), cy = mistura(cT[1], cF[1], p), rx = (c.l * u + W - c.r * u) / 2, ry = (c.t * u + H - c.b * u) / 2;
    i.style.transform = `translate(${cx - rx * k - q.left}px,${cy - ry * k - q.top}px) scale(${k})`; i.style.clipPath = `inset(${c.t * u}px ${c.r * u}px ${c.b * u}px ${c.l * u}px round ${raio * u / k}px)`;
  };
  mini.style.visibility = 'hidden'; e.classList.add('voando'); V$.vjanela.classList.add('frente');
  return new Promise(f => { const mola = voo1 = new Mola({ valor: abre ? 0 : 1, resposta: abre ? .44 : .36, aoMudar: pinta, aoParar: () => { voo1 = null; i.style.clipPath = ''; e.classList.remove('voando'); V$.vjanela.classList.remove('frente'); if (abre) { mini.style.visibility = ''; v.pinta(); } f(mini); } }); pinta(mola.valor); mola.vai(abre ? 1 : 0); });
}
let voo1 = null, camadaV = null, berco = null; // berco: a parte da página de onde o documento foi aberto. camadaV: por onde o visor vai embora
function miniaturaDe(slug) { // a miniatura deste papel, se estiver à vista. Papel sem foto: o cartão dele
  for (const c of [berco, painel, $('#aba-' + estado.aba)]) for (const b of c?.isConnected ? $$(`[data-doc="${CSS.escape(slug)}"]`, c) : []) { const i = $('img', b) || b, r = i.getBoundingClientRect(), z = b.closest('.rolo,.pagina')?.getBoundingClientRect(); if (r.width && r.bottom > Math.max(0, z?.top || 0) + 8 && r.top < Math.min(innerHeight, z?.bottom || innerHeight) - 8) return i; }
  return null;
}

function vaiDoc(slug, fila, { lado = 0, pronto = null } = {}) {
  const d = DOCS.get(slug); if (!d) return; const abria = !visor.open, t = toque; if (camadaV) arrumaV();
  if (fila) filaDocs = fila; else if (abria || !filaDocs.includes(slug)) filaDocs = ordemDocs().map(x => x.slug);
  if (!filaDocs.includes(slug)) filaDocs = [slug, ...filaDocs]; const i = filaDocs.indexOf(slug), antes = filaDocs.indexOf(docV); docV = visor.dataset.slug = slug; textosV(d, i);
  const e = pronto || montaPapel(slug);
  if (abria) {
    trilho.poe(0); V$.vpapeis.replaceChildren(e); visor.showModal(); berco = t?.el.closest('.fichaP,.pagina,#quadro') || null;
    if (celular()) { gavV.abre(alturaV(d), !!t); } else gavV.desliga(); assume(e); armaPapel(e); nasce(e, t);
  } else {
    lado ||= Math.sign(i - antes); if (celular()) gavV.vai(Math.min(gavV.i, alturaV(d)), { naHora: !t && !pronto });
    if (t || pronto) { passaV(e, lado); if (!calmo()) V$.vrolo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); } else { V$.vpapeis.replaceChildren(e); assume(e); limpaTrilho(); armaPapel(e); }
  }
  $('h2', visor).focus({ preventScroll: true });
}
const alturaV = d => foto(d) || !d.transcricao ? 1 : 2; // a folha só fica espiada quando o texto é o papel
async function nasce(e, t) {
  if (!t) { luzV.poe(1); return; }
  luzV.poe(0); luzV.vai(1); const mini = t.el.matches('img') ? t.el : $('img', t.el), f = $('.folhaV', e);
  if (calmo()) { e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); return; }
  if (f) { abreDe(f, t.el.getBoundingClientRect(), { inteiro: true, resposta: .44 }); return; }
  e.style.opacity = 0; await e.pronto; armaPapel(e); e.style.opacity = ''; if (e !== papelV || !e.vista) return;
  if (mini?.getBoundingClientRect().width && mini.naturalWidth) voa(e, mini, true); else abreDe($('img', e).parentElement, { x: t.x, y: t.y }, { resposta: .44 });
}
/* Fecha para a miniatura do papel que está aberto agora; se ela não está à vista, só apaga.
   O dialog fecha logo, e a página já responde. Quem vai embora é o miolo dele, numa camada que não recebe toque. */
async function fechaDoc(puxao) {
  if (!visor.open) return; voo1?.chega(); const e = papelV, mini = calmo() ? null : miniaturaDe(docV), y = V$.vrolo.scrollTop, g = camadaV = document.createElement('div');
  g.className = 'visorV saindo'; g.inert = true; g.setAttribute('aria-hidden', 'true'); g.append(...visor.childNodes); document.body.append(g); V$.vrolo.scrollTop = y; visor.close();
  const luz = new Promise(f => { luzV.aoParar = f; }); luzV.vai(0, { resposta: .34 }); if (gavV.ativa) gavV.mola.vai(innerHeight + 20, { resposta: .34 });
  if (mini && e.vista) await voa(e, mini, false, puxao); else await Promise.all([luz, mini && !e.vista && $('.folhaV', e) ? fechaPara($('.folhaV', e), mini.getBoundingClientRect(), { inteiro: true, resposta: .34 }) : e.animate([{ opacity: 1 }, { opacity: 0, scale: calmo() ? 1 : .94 }], { duration: 200, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {})]);
  if (camadaV === g) arrumaV();
}
visor.addEventListener('close', () => { if (!visor.open && !camadaV) arrumaV(); });
function arrumaV() { // o visor vazio, com as peças no lugar, pronto para o próximo papel
  voo1?.chega(); luzV.aoParar = null; if (camadaV) { visor.append(...camadaV.childNodes); camadaV.remove(); camadaV = null; } $$('[data-doc] img').forEach(i => { if (i.style.visibility) i.style.visibility = ''; }); gavV.desliga(); luzV.poe(1);
  trilho.poe(0); V$.vpapeis.replaceChildren(); V$.vrolo.replaceChildren(); vfoto = papelV = docV = berco = null; delete visor.dataset.slug;
}
function refazDoc() { // o mesmo papel, com o que se pode mostrar agora
  const d = DOCS.get(docV), e = montaPapel(docV); textosV(d, filaDocs.indexOf(docV)); V$.vpapeis.replaceChildren(e); assume(e); limpaTrilho(); armaPapel(e); e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }); if (gavV.ativa) gavV.vai(alturaV(d)); $('h2', visor).focus({ preventScroll: true });
}

/* De um papel para o outro: os dois andam juntos, no mesmo trilho, e o dedo pode puxar */
const VAO = 48, largoV = () => V$.vpapeis.clientWidth + VAO;
const trilho = new Mola({ resposta: .42, aoMudar: x => { V$.vpapeis.style.transform = x ? `translateX(${n1(x)}px)` : ''; } });
/* Quem chegou vira o zero do trilho, sem nada se mexer na tela: dá para passar de novo antes de a passagem acabar */
function rebasa() { const l = parseFloat(papelV.style.left) || 0; if (l) for (const q of V$.vpapeis.children) q.style.left = (parseFloat(q.style.left) || 0) - l + 'px'; trilho.andando = false; relogio.desliga(trilho.passo); trilho.aoParar = null; trilho.valor = trilho.alvo = trilho.valor + l; if (l) trilho.aoMudar(trilho.valor); return trilho.valor; }
function limpaTrilho() { trilho.aoParar = null; for (const q of [...V$.vpapeis.children]) if (q !== papelV) q.remove(); if (papelV) papelV.style.left = ''; trilho.poe(0); }
function passaV(e, lado) {
  if (calmo()) { V$.vpapeis.replaceChildren(e); assume(e); limpaTrilho(); armaPapel(e); e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); return; }
  const W = largoV(), v = trilho.solta ?? trilho.velocidade; trilho.solta = null; rebasa(); if (!e.isConnected) V$.vpapeis.append(e); e.style.left = lado * W + 'px'; assume(e); armaPapel(e);
  trilho.aoParar = limpaTrilho; trilho.vai(-lado * W, { velocidade: v });
}

/* O dedo no papel: de lado vai para o próximo, para baixo fecha, para cima levanta os cartões. Com zoom, o dedo é da Vista. */
let gesto = null; const dedosV = new Set(), rastroV = new Rastro();
const cabeV = e => { const v = e.vista; if (!v) return { l: true, a: false }; const { w, h } = v.tamanho(), m = v.margem; return { l: v.caixa.x1 * v.k <= w - m.l - m.r + 3, a: v.caixa.y1 * v.k <= h - m.t - m.b + 3 }; };
const vizinho = lado => { const s = filaDocs[filaDocs.indexOf(docV) + lado]; if (!s) return null; let e = [...V$.vpapeis.children].find(q => q.slug === s && q !== papelV); if (!e) { e = montaPapel(s); e.style.left = lado * largoV() + 'px'; V$.vpapeis.append(e); armaPapel(e); } return e; };
V$.vpapeis.addEventListener('pointerdown', e => {
  dedosV.add(e.pointerId); if (e.button > 0 || !visor.open) return; voo1?.chega();
  if (dedosV.size > 1) { if (gesto?.modo && gesto.modo !== 'livre') desfaz(); gesto = null; return; }
  if (!papelV.vista && e.pointerType === 'mouse') return; // folha de texto, com o mouse: deixa selecionar
  gesto = { id: e.pointerId, x: e.clientX, y: e.clientY, modo: '', base: rebasa() }; rastroV.limpa().poe(e.clientX, e.clientY, e.timeStamp);
}, true);
V$.vpapeis.addEventListener('pointermove', e => {
  const g = gesto; if (!g || e.pointerId !== g.id || g.modo === 'livre') return; const dx = e.clientX - g.x, dy = e.clientY - g.y, n = Math.hypot(dx, dy); rastroV.poe(e.clientX, e.clientY, e.timeStamp);
  if (!g.modo) {
    if (n < 7) { e.stopPropagation(); return; } const c = cabeV(papelV), deitado = Math.abs(dx) > Math.abs(dy);
    g.modo = deitado ? (c.l && filaDocs.length > 1 ? 'lado' : 'livre') : papelV.vista && c.a && c.l ? (dy > 0 ? 'desce' : gavV.ativa ? 'sobe' : 'desce') : 'livre'; if (g.modo !== 'lado' && g.base) volta0(0); if (g.modo === 'livre') return;
    g.x += deitado ? Math.sign(dx) * 7 : 0; g.y += deitado ? 0 : Math.sign(dy) * 7; try { V$.vpapeis.setPointerCapture(g.id); } catch { /* o dedo já saiu */ }
  }
  e.stopPropagation(); const d = papelV.vista?.dedos.get(g.id); if (d) { d.x = e.clientX; d.y = e.clientY; } // se entrar outro dedo, a Vista sabe onde este está
  const x = e.clientX - g.x, y = e.clientY - g.y;
  if (g.modo === 'lado') { const l = g.base + x; g.viz = vizinho(l < 0 ? 1 : -1); trilho.valor = trilho.alvo = g.viz ? l : elastico(l, largoV()); trilho.aoMudar(trilho.valor); }
  else if (g.modo === 'desce') { V$.vjanela.classList.add('frente'); const yy = y < 0 ? elastico(y, innerHeight) : y, p = Math.max(0, Math.min(1, yy / (innerHeight * .7))), k = 1 - p * .32, r = V$.vpapeis.getBoundingClientRect(); Object.assign(g, { px: x, py: yy, k }); papelV.style.transformOrigin = `${g.x - r.left}px ${g.y - r.top}px`; papelV.style.transform = `translate(${n1(x)}px,${n1(yy)}px) scale(${k})`; luzV.valor = luzV.alvo = 1 - Math.min(1, p * 1.5); luzV.aoMudar(luzV.valor); }
  else g.sobe = y;
}, true);
const volta0 = v => { trilho.aoParar = limpaTrilho; trilho.vai(0, { velocidade: v }); };
function desfaz() { // desistiu: volta para o lugar
  const g = gesto; if (g?.modo === 'lado') volta0(rastroV.velocidade().x); else if (g && !g.modo && g.base) volta0(0);
  if (g?.modo === 'desce') { const e = papelV, { px, py, k } = g; new Mola({ valor: 1, resposta: .36, aoMudar: p => { e.style.transform = p ? `translate(${n1(px * p)}px,${n1(py * p)}px) scale(${1 + (k - 1) * p})` : ''; }, aoParar: () => { e.style.transform = e.style.transformOrigin = ''; V$.vjanela.classList.remove('frente'); } }).vai(0); luzV.vai(1); }
}
for (const q of ['pointerup', 'pointercancel']) V$.vpapeis.addEventListener(q, e => {
  dedosV.delete(e.pointerId); const g = gesto; if (!g || g.id !== e.pointerId) return; const v = q === 'pointercancel' ? { x: 0, y: 0 } : rastroV.velocidade(e.timeStamp);
  if (g.modo === 'lado' && q === 'pointerup') { // vale o quanto o dedo andou, mesmo que a passagem de antes ainda não tenha acabado
    const x = e.clientX - g.x, vai = x + projeta(v.x, .996), lado = vai < 0 ? 1 : -1, viz = Math.abs(vai) > largoV() * .42 && vai * x > 0 && vizinho(lado);
    if (viz) { trilho.solta = v.x; gesto = null; vaiDoc(viz.slug, null, { lado, pronto: viz }); return; }
  }
  if (g.modo === 'desce' && q === 'pointerup' && g.py + projeta(v.y, .996) > innerHeight * .24) { const i = $('img', papelV).getBoundingClientRect(); gesto = null; fechaDoc({ x: i.left, y: i.top, k: i.width / papelV.vista.caixa.x1 }); return; }
  if (g.modo === 'sobe' && (g.sobe < -36 || v.y < -250)) gavV.vai(Math.max(0, gavV.i - 1)); else desfaz(); gesto = null;
}, true);

visor.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.vfecha !== undefined) { if (toque) fechaDoc(); else visor.close(); }
  else if (d.vai) { const s = filaDocs[filaDocs.indexOf(docV) + +d.vai]; if (s) vaiDoc(s, null, { lado: +d.vai }); }
  else if (d.z !== undefined && vfoto) { if (+d.z) { vfoto.tocado = true; vfoto.zoom(+d.z > 0 ? 1.6 : 1 / 1.6); } else { vfoto.margem = margemV(); vfoto.cabe(); } mostraZoom(); }
  else if (d.venvia !== undefined) imagem.abre({ documento: docV, botao: b });
  else if (d.vivos !== undefined) { $('#bVivos').click(); refazDoc(); }
  else if (d.inteira !== undefined) { $('.letraV', V$.vrolo).classList.remove('curta'); b.remove(); }
});
visor.addEventListener('keydown', e => {
  if (e.target.closest('input')) return;
  const d = e.key === 'ArrowRight' ? '1' : e.key === 'ArrowLeft' ? '-1' : ''; if (d) { e.preventDefault(); $(`[data-vai="${d}"]:not(:disabled)`, visor)?.click(); return; }
  if (vfoto && !e.metaKey && !e.ctrlKey && /^[-+=0]$/.test(e.key)) $(`[data-z="${e.key === '-' ? -1 : e.key === '0' ? 0 : 1}"]:not(:disabled)`, visor)?.click();
});
addEventListener('resize', () => { if (!visor.open) return; if (celular()) gavV.ativa ? gavV.vai(gavV.i, { naHora: true }) : gavV.abre(1, false); else if (gavV.ativa) gavV.desliga(); if (papelV) { papelV.style.left = ''; if (vfoto && !vfoto.tocado) encaixa(papelV, 0); else if (vfoto) { vfoto.margem = margemV(); vfoto.poe(); } } });
return vaiDoc;
})();
