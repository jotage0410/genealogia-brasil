/* Parentes de lado: irmãos, outros casamentos, filhos e netos de quem não é antepassado. Tudo sai do GENTE.
   Na árvore, os filhos de cada casal formam um grupo, com um botão em cima ("6 irmãos") que abre e fecha.
   A família de um irmão abre como a árvore de cima: o par ao lado, numa cápsula, e os filhos uma geração abaixo. Ninguém sai da faixa da sua geração.
   Endereço do que abre e fecha, guardado em estado.irmX quando foge da regra: "8|casal" (grupo de quem está na posição 8) e "f|8>8:1" (família de um parente). */
const L_LARG = 142, L_PAR = 128, L_TRILHO = 9, L_ENTRE = 7; // largura do cartão de lado, a de quem casou com ele, onde passa o trilho e o vão entre cartões

const irmaosDe = pos => (PES.get(pos)?.irmaos || []).map((x, i) => ({ ...x, i, pos })).filter(x => x.nivel !== 'pista' || estado.pistas);
/* Pares: outras pessoas com quem o antepassado teve filhos. A chave é "12:p0". O irmão com `par` igual ao nome desce dessa pessoa. */
const paresDe = pos => oculto(pos) ? [] : (PES.get(pos)?.pares || []).map((x, i) => ({ ...x, i: 'p' + i, pos, epar: true })).filter(x => x.nivel !== 'pista' || estado.pistas);
const doIrm = k => { const [p, i = ''] = String(k).split(':'); return (i[0] === 'p' ? paresDe(+p) : irmaosDe(+p)).find(x => String(x.i) === i); };

/* ---------- Quem é de quem ---------- */
const idDe = pos => PES.has(pos) && !FORA.has(pos) ? noDe('p' + pos)?.id || null : null;
/* Primos que casaram entre si: o irmão de um antepassado pode ser antepassado também. A família dele já está no lugar dele: abrir de novo ao lado repetiria a árvore inteira */
const temLugar = id => { const p = noDe(id)?.pos; return !!p && arvore.C.get(p)?.tipo === 'pessoa'; };
const seVe = id => { const n = noDe(id); return !!n && (estado.pistas || n.nivel !== 'pista'); };
/* Os casamentos de alguém, só com quem pode aparecer */
const familiaDe = id => unioesDe(id).map(u => ({ ...u, par: u.par && seVe(u.par) ? u.par : null, filhos: u.filhos.filter(seVe) })).filter(u => u.par || u.filhos.length);
/* Os outros casamentos de um antepassado, sem o que está na árvore ao lado dele */
const outrosPares = pos => { const eu = idDe(pos), ao = pos > 1 ? idDe(pos ^ 1) : null; return eu && !ePonteiro(pos) ? familiaDe(eu).filter(u => u.par && u.par !== ao) : []; };

/* "2º casamento, 1908". Sem notícia do casamento é "união": só se sabe que tiveram filhos. Quem teve um par só não precisa de número. */
const vezes = id => unioesDe(id).filter(u => u.par && seVe(u.par)).length;
const numeroUniao = u => u.casados ? `${u.ordem}º casamento` : `${u.ordem}ª união`;
const rotUniao = (id, u) => [vezes(id) > 1 && u.ordem ? numeroUniao(u) : '', u.ano || ''].filter(Boolean).join(', ');

/* De que lado do casal a pessoa fica: -1 esquerda, 1 direita. O homem e os antepassados dele ficam sempre à esquerda, como no leque. */
const ladoDe = pos => pos === 1 || pos % 2 ? 1 : -1;

const contaDe = (l, um, uma, uns, umas) => { const f = l.every(id => noDe(id).sexo === 'F'); return l.length > 1 ? `${l.length} ${f ? umas : uns}` : `1 ${f ? uma : um}`; };
/* Os irmãos de quem está na posição c, em grupos, um por casal: primeiro os do mesmo pai e da mesma mãe, depois os de um só.
   { c, chave, tipo: 'casal' | 'par' | 'so' | 'solto', dono, par, itens: [id], rot, sub }. solto: não se sabe quem são os pais. */
function gruposDe(c) {
  const eu = idDe(c); if (!eu || ePonteiro(c) || arvore.C.get(c)?.tipo !== 'pessoa') return [];
  const r = [], usado = new Set([eu]), tem = q => arvore.C.get(q)?.tipo === 'pessoa', pos = [2 * c, 2 * c + 1].sort((a, b) => ladoDe(c) * (ladoDe(a) - ladoDe(b))), [pai, mae] = [2 * c, 2 * c + 1].map(idDe);
  const poe = (tipo, dono, u, x) => { const l = u.filhos.filter(id => !usado.has(id) && seVe(id) && !temLugar(id)); l.forEach(id => usado.add(id)); if (l.length) r.push({ c, tipo, dono, par: u.par, itens: l, ...x }); };
  const dele = pai || mae, junto = dele && unioesDe(dele).find(u => u.filhos.includes(eu)), dono = [2 * c, 2 * c + 1].find(tem);
  const irmaos = l => contaDe(l, 'irmão', 'irmã', 'irmãos', 'irmãs'), meios = l => contaDe(l, 'meio-irmão', 'meia-irmã', 'meios-irmãos', 'meias-irmãs');
  if (dono && ePonteiro(dono)) return []; // os irmãos de um casal que se repete ficam só no primeiro lugar
  if (junto) poe(dono ? 'casal' : 'solto', dono, junto, { chave: c + '|casal', sub: [pai, mae].some(q => q && vezes(q) > 1) && junto.par && junto.ordem ? deUniao(unioesDe([pai, mae].find(q => q && vezes(q) > 1)).find(u => u.filhos.includes(eu))) : '' });
  for (const q of pos) if (tem(q) && !ePonteiro(q)) for (const u of unioesDe(idDe(q))) if (u !== junto && !u.filhos.includes(eu)) {
    const par = u.par && seVe(u.par); poe(par ? 'par' : 'so', q, u, { chave: `${c}|${q}-${u.par || ''}`, meio: true, sub: par ? deUniao(u) : `só por parte de ${eMulher(q) ? 'mãe' : 'pai'}` });
  }
  const l = irmaosDo(eu).map(x => x.id).filter(id => !usado.has(id) && seVe(id) && !temLugar(id)); if (l.length) r.push({ c, tipo: 'solto', itens: l, chave: c + '|solto', sub: '' });
  return r.map(g => ({ ...g, rot: g.meio ? meios(g.itens) : irmaos(g.itens) }));
}
const deUniao = u => !u.ordem ? '' : u.casados ? `do ${u.ordem}º casamento` : `da ${u.ordem}ª união`;
/* Os filhos de quem está na posição 1, um grupo por casamento */
const gruposFilhos = () => { const eu = idDe(1), n = vezes(eu); return familiaDe(eu).filter(u => u.filhos.length).map(u => ({ c: 1, tipo: 'filhos', par: u.par, itens: u.filhos, chave: `1|f${u.par || ''}`, rot: contaDe(u.filhos, 'filho', 'filha', 'filhos', 'filhas'), sub: n > 1 && u.par ? deUniao(u) : '' })); };

/* O que já nasce aberto: grupo pequeno, em árvore pequena ou perto da pessoa 1. O resto fica a um toque. */
const abreSozinho = g => estado.abre ?? (estado.irmaos && (g.tipo === 'filhos' || g.itens.length <= (ger(g.c) < 4 || GENTE.size < 90 ? 3 : 1)));
const grupoAberto = g => !!abreSozinho(g) !== estado.irmX.has(g.chave);
const famAberta = ch => (estado.abre === true) !== estado.irmX.has('f|' + ch);

/* Onde um parente de lado mora na árvore: { c, g, fam: [cartões que precisam estar abertos], ch } */
function procuraLado(id) {
  const alvo = noDe(id)?.id; if (!alvo) return null;
  const desce = (c, q, fam, visto) => {
    const ch = `${c}>${q}`; if (q === alvo) return { fam, ch }; if (visto.includes(q) || temLugar(q)) return null;
    for (const u of familiaDe(q)) { if (u.par === alvo) return { fam: [...fam, ch], ch: `${ch}+${alvo}` }; for (const f of u.filhos) { const r = desce(c, f, [...fam, ch], [...visto, q]); if (r) return r; } }
    return null;
  };
  const l = [...arvore.C.values()].filter(c => c.tipo === 'pessoa').map(c => c.pos).sort((a, b) => a - b);
  for (const c of l) {
    if (outrosPares(c).some(u => u.par === alvo)) return { c, dono: true, fam: [], ch: `o${c}>${alvo}` };
    for (const g of [...gruposDe(c), ...(c === 1 ? gruposFilhos() : [])]) for (const q of g.itens) { const r = desce(c, q, [], []); if (r) return { c, g, ...r }; }
  }
  return null;
}

/* ---------- Medidas e lugar de cada cartão ---------- */
const memoCard = new Map();
/* Os anos numa linha ou, se não cabem, em duas, cortadas de preferência antes do "a" ou depois da vírgula */
function medeAnos(s, cabe, f) {
  if (!s) return { l: [], f }; const w = l => Math.max(...l.map(x => largura(x, false, 'ui'))), p = s.split(' '), cortes = p.slice(1).map((_, i) => [p.slice(0, i + 1).join(' '), p.slice(i + 1).join(' ')]).sort((a, b) => w(a) - w(b));
  const bom = cortes.find(([a, b]) => /^a /.test(b) || /,$/.test(a)); let u;
  for (; f >= 9; f -= .5) { u = [[s], bom, cortes[0]].find(l => l && w(l) * f <= cabe); if (u) return { l: u, f }; } return { l: cortes[0] || [s], f: Math.max(7, cabe / w(cortes[0] || [s])) };
}
function medeNome(nm, cabe, f, min, linhas) { let q; for (; f >= min; f -= .5) for (let n = 1; n <= linhas; n++) { q = quebra(nm, n); if (q && q.w * f <= cabe) return { l: q.l, f }; } q = quebra(nm, linhas) || quebra(nm, 1); return { l: q.l, f: Math.min(min, cabe / q.w) }; }
function medeLado(id, w) {
  const k = id + '|' + w; if (memoCard.has(k)) return memoCard.get(k);
  const n = noDe(id), x = omite(n) ? 12 : 23, cabe = w - x - 8, q = medeNome(nomeDe(id), cabe, 13, 10, 3), a = medeAnos(anosDe(id), cabe, 12), an = a.l, m = { ...q, an, fa: a.f, x, h: Math.round(9 + q.l.length * q.f * 1.18 + an.length * 14 + 8) };
  memoCard.set(k, m); return m;
}
const rotFamilia = l => { const f = [...new Set(l.flatMap(u => u.filhos))]; return f.length ? contaDe(f, 'filho', 'filha', 'filhos', 'filhas') : l.length > 1 ? `${l.length} casamentos` : l[0].casados ? 'Casamento' : 'União'; };

/* As fileiras da árvore, de cima para baixo. A geração g tem a fileira 2g, dos casais e dos irmãos, e, acima dela, a 2g + 1, de quem desce dos irmãos de um antepassado:
   os primos ficam na mesma faixa, sem disputar lugar com os casais. Abaixo da pessoa 1 há uma fileira só por geração: 0, -2, -4. */
const L_ABAIXO = k => k > 2 && k % 2 === 0 ? k - 1 : k === 3 ? 0 : k - 2;
/* O lugar que um pedaço ocupa em cada fileira: fileira -> [esquerda, direita] */
const junta2 = (E, F, x = 0) => { for (const [k, [a, b]] of F) { const e = E.get(k); E.set(k, e ? [Math.min(e[0], a + x), Math.max(e[1], b + x)] : [a + x, b + x]); } return E; };
/* Quanto F anda para ficar logo à direita (lado 1) ou logo à esquerda (-1) de E, sem encostar em fileira nenhuma */
const aoLado = (E, F, lado, folga) => { let x = null; for (const [k, [a, b]] of F) { const e = E.get(k); if (!e) continue; const v = lado > 0 ? e[1] + folga - a : e[0] - folga - b; x = x === null ? v : lado > 0 ? Math.max(x, v) : Math.min(x, v); } return x ?? 0; };

/* Um parente na fileira k. Com a família aberta, vira uma cápsula: ele e, ao lado, com quem casou. Os filhos vão para a fileira de baixo.
   un: os casamentos com filhos, { ch, x: de onde sai a linha, usa: as peças de que ela depende, set: os filhos, longe: se eles ficam depois da fileira dos casais } */
function unidade(c, id, k, de, visto) {
  let ch = `${c}>${id}`; while (arvore.postos.has(ch)) ch += "'"; arvore.postos.add(ch);
  const fam = visto.includes(id) || temLugar(id) ? [] : familiaDe(id), m = medeLado(id, L_LARG), aberta = fam.length > 0 && famAberta(ch), pares = aberta ? fam.filter(u => u.par) : [], pad = pares.length ? A_PAD : 0;
  const mp = pares.map(u => medeLado(u.par, L_PAR)), h = Math.max(m.h + (fam.length ? 21 : 0), ...mp.map(q => q.h)), y = pad + h / 2, no = { c, tipo: 'lado', y, h };
  const r = { ch, pad, h: h + 2 * pad, w: 2 * pad + L_LARG + pares.length * (L_PAR + A_JUNTO), nos: [{ ...no, ch, id, de, x: pad + L_LARG / 2, w: L_LARG, m, fam: fam.length ? { aberta, rot: rotFamilia(fam) } : null }], un: [], cap: null };
  pares.forEach((u, i) => r.nos.push({ ...no, ch: `${ch}+${u.par}`, id: u.par, de: ch, par: true, x: pad + L_LARG + A_JUNTO + i * (L_PAR + A_JUNTO) + L_PAR / 2, w: L_PAR, m: mp[i] }));
  const saida = u => { const i = pares.indexOf(u); return i < 0 ? { x: r.nos[0].x, usa: [ch] } : i ? { x: r.nos[i + 1].x, usa: [r.nos[i + 1].ch] } : { x: pad + L_LARG + A_JUNTO / 2, usa: [ch, r.nos[1].ch] }; };
  if (pares.length) r.cap = { ch, itens: r.nos.map(q => q.ch), h: r.h, anos: pares.map(u => ({ ...saida(u), tx: rotUniao(id, u), fala: `${nomeDe(id)} e ${nomeDe(u.par)}` })).filter(a => a.tx) };
  r.E = new Map([[k, [0, r.w]]]); if (!aberta) return r;
  const longe = k > 2 && k % 2 === 1, kk = L_ABAIXO(k), F = new Map(); let sobra = 0;
  fam.forEach((u, i) => { if (u.filhos.length) r.un.push({ ch: `${ch}/${i}`, ...saida(u), k, kk, pad, longe, ramo: noDe(id).ramo, ids: u.filhos, set: conjunto(c, u.filhos, kk, u.par && pares.includes(u) ? `${ch}+${u.par}` : ch, [...visto, id]) }); });
  if (longe) return r;
  for (const u of r.un) { const ideal = u.x - u.set.meio; u.dx = F.size ? Math.max(ideal, aoLado(F, u.set.E, 1, 18)) : ideal; sobra += u.dx - ideal; junta2(F, u.set.E, u.dx); }
  sobra /= r.un.length || 1; for (const u of r.un) u.dx -= sobra; junta2(r.E, F, -sobra); return r;
}
/* Vários irmãos na fileira k, em colunas: quem não cabe na altura abre mais uma para o lado. Quem tem filhos à mostra fecha a coluna, porque a linha deles sai por baixo.
   cabeca: a altura do botão que fica em cima, quando há um. meio: onde a linha de cima chega. */
function conjunto(c, ids, k, de, visto, cabeca = 0) {
  const n = ids.length, por = (n < 5 ? 2 : n < 10 ? 3 : 4) + (celular() && n > 2 ? 1 : 0), cols = [], E = new Map(); let col = null;
  for (const id of ids) { const u = unidade(c, id, k, de, visto); if (!col || col.l.length >= por || col.fim) cols.push(col = { l: [], y: cabeca, w: 0 }); u.y = col.y; col.l.push(u); col.y += u.h + L_ENTRE; col.w = Math.max(col.w, u.w); col.fim = u.un.length > 0; }
  for (const q of cols) {
    q.so = !cabeca && q.l.length === 1; const t = q.so ? 0 : L_TRILHO + 5, F = new Map([[k, [0, t + q.w]]]); for (const u of q.l) junta2(F, u.E, t);
    q.x = E.size ? aoLado(E, F, 1, 14) : 0; junta2(E, F, q.x); for (const u of q.l) u.x = q.x + t; q.entra = q.so ? u0(q).x + u0(q).nos[0].x : q.x + 5;
  }
  const e = E.get(k); return { k, ids, cols, E, meio: cols.length > 1 ? (e[0] + e[1]) / 2 : cols[0].entra };
}
const u0 = q => q.l[0];
/* Põe um conjunto no desenho, com o canto em x: as peças, as cápsulas, as linhas e, em `longe`, os filhos que ainda esperam lugar depois da fileira de baixo */
function espalha(s, x, r) {
  for (const q of s.cols) for (const u of q.l) {
    for (const p of u.nos) r.nos.push({ ...p, x: x + u.x + p.x, y: u.y + p.y, k: s.k }); if (u.cap) r.caps.push(u.cap);
    for (const f of u.un) { const g = { ...f, x: x + u.x + f.x }; if (f.longe) { r.longe.push(g); continue; } const x1 = x + u.x + f.dx; r.fam.push({ ...g, tipo: 'filhos2', o: g.x, t: f.set.cols.map(z => x1 + z.entra) }); espalha(f.set, x1, r); }
  }
  return r;
}
/* Por onde o trilho de uma coluna passa e em que cartões entra: a distância conta do cartão, para andar junto com ele */
const colunaDe = q => ({ so: q.so, itens: q.l.map(u => ({ ch: u.ch, pad: u.pad })) });

/* Um grupo inteiro na fileira k: o botão e, se aberto, as colunas. lado: para que lado do casal ele cresce (0 é para os dois). `entra` é a peça em que a linha dos pais chega. */
function pecaGrupo(g, lado, k) {
  const aberto = grupoAberto(g), de = g.tipo === 'filhos' ? 'p1' : 'p' + g.c, r = { g, nos: [], caps: [], fam: [], longe: [], tr: [], E: new Map() };
  if (g.itens.length === 1 && !g.sub && aberto) { const s = conjunto(g.c, g.itens, k, de, []); espalha(s, 0, r); r.E = s.E; r.entra = r.nos[0].ch; r.x = r.nos[0].x; return r; }
  const ch = r.entra = 'g' + g.chave, pw = Math.ceil(largura(g.rot, true) * 12) + 38, sw = g.sub ? Math.ceil(largura(g.sub, false, 'ui') * 12) + 6 : 0, hw = Math.max(pw, sw), hh = 26 + (g.sub ? 18 : 0); let e = [0, hw];
  if (aberto) { const s = conjunto(g.c, g.itens, k, ch, [], hh + 9); espalha(s, 0, r); r.E = s.E; e = s.E.get(k); e = [e[0], Math.max(e[1], hw)]; s.cols.forEach((q, i) => r.tr.push({ ch: `t${ch}/${i}`, de: ch, ...colunaDe(q), ramo: noDe(g.itens[0]).ramo })); }
  const t = aberto && g.sub && lado > 0 ? L_TRILHO + 5 : 0; if (t) e = [e[0], Math.max(e[1], hw + t)]; // o trilho passa ao lado da letra de baixo, não por cima
  r.x = lado > 0 ? e[0] + t + hw / 2 : lado < 0 ? e[1] - hw / 2 : (e[0] + e[1]) / 2; r.E.set(k, e); // o botão fica sempre junto do casal: abrir o grupo não o tira do lugar
  r.nos.unshift({ ch, tipo: 'grupo', g, aberto, de, x: r.x, y: 13, k, w: pw, h: 26 }); return r;
}

/* ---------- Desenho ---------- */
const linhasTexto = (l, x, y, f, passo, at) => l.map((t, i) => S('text', { x, y: n2(y + i * passo), 'font-size': n2(f), ...at }, t));
/* O nome de um parente visto de longe: sem o título ("Major") e sem o que vem depois da vírgula. "Um filho, nome apagado" vira "Um filho" */
const curtoDe = id => {
  const n = noDe(id); if (n.vivo && estado.esconder) return 'pessoa viva';
  const s = nomeDe(id).split(/[,(]/)[0].trim().replace(/^(?:(?:Cônego|Padre|Frei|Major|Capitão|Tenente|Coronel|Alferes|Sargento|Barão|Dona|Dom|Doutora?|Dra?\.|D\.) )+(?=\p{Lu})/u, ''); return /^(?:Uma?|Outr[ao]s?) /.test(s) ? s : curto(s);
};
/* Cartão de parente de lado: folha clara, letra leve e o selo na frente do nome, como item de lista */
function cartaoLado(q) {
  const n = noDe(q.id), { m, w, h } = q, x = -w / 2, y = -h / 2, g = S('g', { class: `deLado t${n.ramo} i-${n.nivel}${omite(n) ? ' vivo' : ''}`, 'data-irm': n.id, 'data-ch': q.ch, role: 'button', tabindex: -1, 'aria-label': [nomeDe(q.id), relacaoCom(q.id), anosDe(q.id), omite(n) ? '' : NIVEIS[n.nivel].rot].filter(Boolean).join(', ') });
  const mi = S('g', { class: 'mi' }, S('rect', { class: 'folhaL', x: x + .5, y: y + .5, width: w - 1, height: h - 1, rx: 10 })), t = S('g', { class: 'txt' }), y0 = y + 9 + m.f * .88, passo = m.f * 1.18;
  t.append(...linhasTexto(m.l, x + m.x, y0, m.f, passo, { class: 'nm' }), ...linhasTexto(m.an, x + m.x, y + 9 + m.l.length * passo + 11, m.fa, 14, { class: 'an' }));
  if (!omite(n)) t.append(seloSVG(n.nivel, x + 13, y + 9 + m.f * .56, 4.4));
  mi.append(t, longeDe(curtoDe(q.id), w, h, 24)); const b = marcaOrigem(q.id, x, y, w, { r: 6.5, fora: 3 }); if (b) mi.append(cantoDaBandeira(b, w, h)); g.append(mi);
  const e = S('g', {}, g);
  if (q.fam) e.append(botaoAbre('f|' + q.ch, q.fam.rot, q.fam.aberta, x + m.x - 6, y + m.h - 3, w - m.x - 2, `${q.fam.aberta ? 'Fechar' : 'Abrir'} a família de ${nomeDe(q.id)}: ${q.fam.rot}`, n.ramo));
  return e;
}
/* "3 filhos" com a setinha, dentro do cartão */
function botaoAbre(k, rot, aberto, x, y, w, fala, r) {
  const L = largura(rot, true) * 12 + 24; return S('g', { class: `pilula fam t${r}${aberto ? ' aberta' : ''}`, 'data-pilula': k, 'data-ch': 'b' + k, role: 'button', tabindex: -1, 'aria-expanded': aberto, 'aria-label': fala },
    S('rect', { class: 'alvo', x: n2(x), y, width: n2(w), height: 24 }), S('rect', { class: 'fundo', x: n2(x), y: y + 1, width: n2(L), height: 19, rx: 9.5 }), S('text', { x: n2(x + 7), y: y + 14.7, 'font-size': 12 }, rot), setinha(x + L - 10, y + 10.8, aberto));
}
/* Aberta, aponta para cima. Na tela quem gira é o estilo; o atributo é para a imagem salva, que não leva o estilo junto. */
const setinha = (x, y, aberta) => { const e = S('path', { class: 'v', d: `M${n2(x - 3.2)} ${n2(y - 1.7)}l3.2 3.2 3.2-3.2`, style: `transform-origin:${n2(x)}px ${n2(y)}px`, 'data-gira': `rotate(180 ${n2(x)} ${n2(y)})` }); viraSetinha(e, aberta); return e; };
const viraSetinha = (e, aberta) => e.setAttribute('transform', aberta ? e.dataset.gira : 'rotate(0)');
function cartaoGrupo(q) {
  const { g, w, aberto } = q, n = g.tipo === 'filhos' ? 1 : g.c, e = S('g', { class: `pilula grupo t${noDe(g.itens[0]).ramo}${aberto ? ' aberta' : ''}`, 'data-pilula': g.chave, 'data-ch': q.ch, role: 'button', tabindex: -1, 'aria-expanded': aberto, 'aria-label': [`${aberto ? 'Fechar' : 'Abrir'}: ${g.rot} de ${nome(n)}`, g.sub].filter(Boolean).join(', ') });
  e.append(S('rect', { class: 'alvo', x: -w / 2 - 6, y: -24, width: w + 12, height: 48 }), S('g', { class: 'mi' }, S('rect', { class: 'fundo', x: -w / 2 + .5, y: -12.5, width: w - 1, height: 25, rx: 12.5 }), S('text', { x: -w / 2 + 13, y: 4.2, 'font-size': 12 }, g.rot), S('g', { class: 'longeT' }, S('text', { x: 0, y: 8, 'font-size': 23, 'text-anchor': 'middle' }, g.itens.length)), setinha(w / 2 - 14, 0, aberto)));
  if (g.sub) e.append(S('text', { class: 'subG', x: 0, y: 27, 'font-size': 12, 'text-anchor': 'middle' }, g.sub)); return e;
}

function abreLados(k) { if (!estado.irmX.delete(k)) estado.irmX.add(k); } // liga e desliga

/* ---------- Dica e ficha ---------- */
const htmlDicaLado = id => { const n = noDe(id), r = relacaoCom(id); return `<b>${esc(nomeDe(id))}</b><span>${[r && maiuscula(r) + daRaiz(), anosDe(id)].filter(Boolean).map(T).join(', ')}</span>${omite(n) ? '' : `<span class="dn">${selo(n.nivel, n.ramo)}${esc(NIVEIS[n.nivel].rot)}</span>`}`; };
/* A ficha de um parente guardado junto de um antepassado, pelo endereço "8:3" ou "8:p0". O texto dela vem de js/5-painel.js. */
function abreIrmao(k, op) {
  const x = doIrm(k); if (!x) return;
  estado.sel = x.pos; estado.irm = k; estado.gente = null; abrePainel(htmlIrmao(x), x.pos, op);
  if (estado.aba === 'arvore') { acende(atual(), 0); traz(atual(), x.pos, false); }
}
