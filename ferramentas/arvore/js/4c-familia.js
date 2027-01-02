/* Família: a casa de UMA pessoa, qualquer uma. Os pais em cima, os irmãos dos lados, um bloco por casamento embaixo.
   Tocar em alguém põe essa pessoa no meio. A página é HTML e rola; os fios são um SVG por baixo, medido dos cartões a cada quadro.
   Cada cartão é um .cx com data-chave (o endereço da pessoa): anda() leva o cartão do lugar velho ao novo, e aqui só se cuida do tamanho dele.
   Um .cx nunca fica dentro de outro: os dois andariam, e o de dentro andaria em dobro. */
const familia = (() => {
  const palco = $('#palcoFamilia'), LARGO = 1000, lim = x => Math.max(0, Math.min(1, x)), visivel = () => !palco.hidden && palco.clientWidth > 0;
  let raiz, camada, foco = 'p1', trilha = ['p1'], abertos = new Set(), html = '', largo = true, usados = new Set(), vez = 0, quadros = 0, alto = 0, novos = new Set();
  const crescem = new Map(); // quem está mudando de tamanho agora

  /* ---------- quem aparece ---------- */
  const ve = id => { const n = noDe(id); return !!n && (estado.pistas || n.nivel !== 'pista'); };
  const nasceu = n => n.nasc?.ano || +(/^(?:cerca de |por volta de )?(\d{4})/i.exec(n.anos || '') || /(?:nasc\w+|batizad[oa])\D{0,24}(\d{4})/i.exec(n.anos || '') || [])[1] || null;
  const curto = id => { const n = noDe(id); if (n.pos) return primeiro(n.pos); const p = nomeDe(id).split(' '); return /^(Maria|José|João|Anna|Ana|Ant[oôó]ni[oa]|Joanna|Manoel|Manuel|Francisc[oa])$/.test(p[0]) && p[1] && !/^d[aeo]s?$/.test(p[1]) ? p[0] + ' ' + p[1] : p[0] === 'Pessoa' ? 'pessoa viva' : p[0]; };
  const relacao = id => { const n = noDe(id); if (n.pos === 1) return 'A árvore começa aqui'; const r = relacaoCom(id); return r ? maiuscula(r) + daRaiz() + (n.pos && lado(n.pos) ? ', ' + lado(n.pos) : '') : ''; };
  const fala = id => { const n = noDe(id), r = relacaoCom(id); return [nomeDe(id), r && r + daRaiz(), anosDe(id), n.pos === 1 || omite(n) ? '' : NIVEIS[n.nivel].rot, esperaDe(id).length ? 'à espera de resposta' : ''].filter(Boolean).join(', '); };

  /* A cor do ramo é de quem é do sangue da família. Quem entrou por casamento fica em folha branca, como na Árvore. */
  const sangue = new Map();
  function daFamilia(id) { // sobe pelos pais até achar um antepassado, ou o irmão de um
    if (!sangue.has(id)) { const l = new Set([id]); let s = false; for (const q of l) { const n = noDe(q); if (n.pos || irmaosDo(q).some(x => noDe(x.id).pos)) { s = true; break; } n.pais.forEach(p => l.add(p)); } sangue.set(id, s); }
    return sangue.get(id);
  }

  /* Uma frase da história: a primeira que diz alguma coisa. Sem história, a nota ou o primeiro fato. */
  const semMarcas = s => String(s ?? '').replace(/\[\[[\w-]+\|([^\]]+)\]\]/g, '$1').replace(/\s+/g, ' ').trim();
  function frase(id) {
    const n = noDe(id); if (omite(n)) return ''; const p = n.pos && PES.get(n.pos), f = p && [...(p.fatos || [])].filter(x => x.texto).sort((a, b) => (a.ano || 9999) - (b.ano || 9999))[0];
    let t = semMarcas([p?.historia].flat().filter(Boolean).join(' ')) || (n.nota ? maiuscula(semMarcas(n.nota)) : '') || (f ? semMarcas(f.texto) : ''); if (!t) return '';
    if (!/[.!?…”"]$/.test(t)) t += '.';
    const l = []; let de = 0; for (const m of t.matchAll(/[.!?…]["”]?(?=\s+["“]?\p{Lu}|\s*$)/gu)) { if (/(?:^|\s)(?:\p{Lu}|Dr|Dra|Sr|Sra|Cel|Cap|Ten|Maj|Pe|Sto|Sta|No|n)\.$/u.test(t.slice(0, m.index + 1))) continue; l.push(t.slice(de, m.index + m[0].length).trim()); de = m.index + m[0].length; if (l.length > 2) break; }
    const [a = t, b = ''] = l; if (b && b.length < 170 && /^[^.]{0,60}\bnasceu em (?:\d|[a-zç]+ de \d)[^,.]*\.$/.test(a)) return b; // só a data já está em cima
    return b && a.length < 45 && a.length + b.length < 110 ? `${a} ${b}` : a.length < 190 ? a : a.slice(0, 170).replace(/[\s,;:]+\S*$/, '') + '…';
  }

  /* ---------- as peças ---------- */
  const chave = id => { let k = id; for (let i = 2; usados.has(k); i++) k = `${id}*${i}`; usados.add(k); return k; };
  const classe = n => `t${n.ramo} n-${n.pos === 1 ? 'raiz' : n.nivel}${omite(n) ? ' vivo' : ''}${daFamilia(n.id) ? '' : ' fora'}${esperaDe(n.id).length ? ' esp' : ''}`;
  const inteiro = t => esc(t).replace(/(?<!\S)(?=\S{3,14}(?!\S))\S+-\S+/g, '<span class="nq">$&</span>'); // "Bem-te-vi" não quebra no hífen
  const seloDe = n => n.pos === 1 || omite(n) ? '' : selo(n.nivel, n.ramo);
  function cartao(id, { cl = '', nm = nomeDe(id), linhas = [anosDe(id)], depois = '' } = {}) {
    const n = noDe(id), pos = n.pos ? ` data-pos="${n.pos}"` : '';
    return `<div class="cx ${classe(n)} ${cl}" data-chave="${esc(chave(n.id))}" data-de="${esc(n.id)}"><i class="fd"></i><button type="button" class="cp cel" data-quem="${esc(n.id)}"${pos} aria-label="${esc(fala(n.id))}"><span class="cc">${seloDe(n)}<span class="tx"><b>${inteiro(nm)}</b>${linhas.filter(Boolean).map(l => l.startsWith('<') ? l : `<small>${T(l)}</small>`).join('')}</span></span></button>${depois}</div>`;
  }
  const plural = n => plu(n, 'filho', 'filhos');

  /* Lugar vazio convida, com todas as letras. Onde já há gente, o convite é só um "+" no fim da fila. O convite só existe quando a janela de anotar existe, e nunca na versão sem os vivos nem no papel. */
  const podeAnotar = () => !!adicionar; // na versão sem os vivos não se anota
  const convite = (texto, pedido, cl = '') => podeAnotar() ? `<button type="button" class="convite ${cl}" data-anota="${esc(JSON.stringify(pedido))}">${icone('mais')}<span>${esc(texto)}</span></button>` : '';
  const maisUm = (texto, pedido) => podeAnotar() ? `<button type="button" class="convite redondo" data-anota="${esc(JSON.stringify(pedido))}" aria-label="${esc(texto)}" title="${esc(texto)}">${icone('mais')}</button>` : '';

  function casasDe(n) { // o pai à esquerda e a mãe à direita
    const casas = [null, null]; for (const q of n.pais.filter(ve)) { const i = noDe(q).sexo === 'F' ? 1 : 0; if (casas[i] === null) casas[i] = q; else casas[1 - i] ??= q; } return casas;
  }
  function htmlPais(n) {
    const l = n.pais.filter(ve), casas = casasDe(n);
    const vazio = i => {
      const quem = i ? 'mãe' : 'pai', p = n.pos && 2 * n.pos + i; if (p && FORA.has(p)) return '';
      const c = convite(`Pôr ${i ? 'a mãe' : 'o pai'}`, { relacao: i ? 'mae' : 'pai', de: n.id, outro: casas[1 - i] }); if (c || !p) return c;
      return `<button type="button" class="convite falta" data-falta="${p}">${selo('falta')}<span>Falta ${i ? 'a' : 'o'} ${quem}</span></button>`;
    };
    if (!l.length && n.pos && !FORA.has(2 * n.pos) && !FORA.has(2 * n.pos + 1) && !podeAnotar()) return `<button type="button" class="convite falta" data-falta="${2 * n.pos}" data-dois>${selo('falta')}<span>Falta descobrir os pais</span></button>`;
    return casas.map((q, i) => q ? cartao(q, { cl: 'pai', linhas: [`<small class="pp">${i ? 'Mãe' : 'Pai'}${anosDe(q) ? `, ${T(anosDe(q))}` : ''}</small>`] }) : vazio(i)).join('');
  }

  /* Os avós, menores, em cima do pai e da mãe; no celular, só o primeiro nome. Ficam quando a família inteira cabe na tela com eles: quem decide é o poe(). */
  function htmlAvos(n) {
    const l = casasDe(n).filter(q => q || podeAnotar()).map(q => q ? casasDe(noDe(q)).filter(Boolean) : []); if (!l.some(x => x.length)) return '';
    return `<section class="avos" aria-label="Avós">${l.map(x => `<div class="av">${x.map(q => { const nm = largo ? nomeDe(q) : maiuscula(curto(q)); return cartao(q, { cl: 'avo' + (!largo && nm.split(' ').some(p => p.length > 8) ? ' longo' : ''), nm, linhas: [noDe(q).sexo === 'F' ? 'Avó' : 'Avô'] }); }).join('')}</div>`).join('')}</section>`;
  }

  /* Irmãos: os inteiros em volta da pessoa, na ordem em que nasceram; os meios, do lado do pai ou da mãe que têm em comum */
  function grupos(n) { // quem é parente, mas não irmão, fica num grupo à parte, antes dos irmãos
    const r = irmaosDe(n), q = n.outros.filter(ve); if (q.length) (r.faixa || r.esq)[r.faixa ? 'push' : 'unshift']({ q, tit: q.length > 1 ? 'Outros parentes' : esc(maiuscula(noDe(q[0]).deQuem.rel)), tipo: 'outro' }); return r;
  }
  function irmaosDe(n) {
    const l = irmaosDo(n.id).filter(x => ve(x.id)), so = m => l.filter(x => x.meio === m).map(x => x.id), inteiros = so(null), pai = so('pai'), mae = so('mae');
    const u = n.pais.length ? unioesDe(n.pais[0]).find(x => x.filhos.includes(n.id)) : null, eu = u ? u.filhos.indexOf(n.id) : -1, onde = q => { const i = u ? u.filhos.indexOf(q) : -1; return i < 0 ? 1e3 : i; };
    const palavra = (q, resto = '') => { const f = q.every(x => noDe(x).sexo === 'F'); return (q.length > 1 ? `${q.length} ${f ? 'irmãs' : 'irmãos'}` : f ? 'Irmã' : 'Irmão') + resto; }, parte = (q, de) => q.length > 1 ? `${q.length} só por parte de ${de}` : 'Só por parte de ' + de;
    const meu = nasceu(n), idade = q => { if (!meu || !q.length || !q.every(x => nasceu(noDe(x)))) return ''; const t = q.every(x => nasceu(noDe(x)) < meu) ? 'velh' : q.every(x => nasceu(noDe(x)) > meu) ? 'nov' : ''; return t && ` mais ${t}${q.every(x => noDe(x).sexo === 'F') ? 'a' : 'o'}${q.length > 1 ? 's' : ''}`; };
    const g = (q, tit, tipo) => q.length ? [{ q, tit, tipo }] : [], meios = [...g(pai, parte(pai, 'pai'), 'pai'), ...g(mae, parte(mae, 'mãe'), 'mae')];
    if (!largo) return { faixa: [...g(inteiros, palavra(inteiros), 'inteiro'), ...meios] };
    if (!meios.length) { const antes = inteiros.filter(q => eu >= 0 && onde(q) < eu), depois = inteiros.filter(q => !antes.includes(q)); if (eu < 0 && depois.length > 5) antes.push(...depois.splice(0, depois.length >>> 1)); return { esq: g(antes, palavra(antes, idade(antes)), 'inteiro'), dir: g(depois, palavra(depois, idade(depois)), 'inteiro') }; }
    const t = g(inteiros, palavra(inteiros), 'inteiro');
    return pai.length && mae.length ? pai.length <= mae.length ? { esq: [meios[0], ...t], dir: [meios[1]] } : { esq: [meios[0]], dir: [...t, meios[1]] }
      : pai.length ? { esq: meios, dir: t } : { esq: t, dir: meios };
  }
  const esconde = (q, k, cabe) => q.length > cabe && !abertos.has(k) && !q.slice(cabe - 1).some(x => noDe(x).novo); // quem acabou de ser anotado não some no "Ver mais"
  function htmlLado(l, colunas, mais) { // na tela larga: até duas colunas de cada lado
    return l.map(({ q, tit, tipo }, i) => {
      const k = 'irm:' + tipo, c = l.length === 1 && q.length > 4 ? colunas : 1, cabe = c * 4, corta = esconde(q, k, cabe), m = corta ? q.slice(0, cabe - 1) : q;
      return `<div class="gi" data-tipo="${tipo}" style="--col:${Math.min(c, m.length)}"><h3>${tit}</h3><div class="gl">${m.map(x => cartao(x, { cl: 'irm' })).join('')}${corta ? `<button type="button" class="maisI" data-abrir="${k}">Ver mais ${q.length - m.length}</button>` : ''}</div>${i === l.length - 1 ? mais : ''}</div>`;
    }).join('');
  }
  /* No celular, dentro da folha da pessoa, em duas colunas: quatro à vista, dois dos meios-irmãos, e um botão que abre os outros ali mesmo. Um só de fora não vale um botão. */
  const htmlFaixa = (l, mais) => l.length ? `<div class="faixaI" role="group" aria-label="Irmãos">${l.map(({ q, tit, tipo }, i) => {
    const k = 'irm:' + tipo, max = i ? 2 : 4, corta = esconde(q, k, max + 1), f = q.every(x => noDe(x).sexo === 'F'), nomes = tipo === 'outro' ? 'parentes' : f ? 'irmãs' : 'irmãos';
    return `<div class="gi" data-tipo="${tipo}"><h3>${tit}</h3>${i ? '' : mais}<div class="gl">${(corta ? q.slice(0, max) : q).map(x => cartao(x, { cl: 'irm' })).join('')}</div>${corta ? `<button type="button" class="maisI" data-abrir="${k}">Ver ${nomes === 'irmãs' ? 'as' : 'os'} ${q.length} ${nomes}</button>` : ''}</div>`;
  }).join('')}</div>` : '';

  /* A ficha desta pessoa está aberta ao lado: ela já diz o resto, e o cartão do meio fica menor */
  const fichaDoMeio = id => comFicha() && !estado.falta && noDe(estado.gente || estado.irm || estado.sel || '')?.id === id;
  function htmlFoco(n) {
    const o = origemDe(n.id), nm = nomeDe(n.id), an = anosDe(n.id), dito = fichaDoMeio(n.id), f = dito ? '' : frase(n.id), tam = nm.length > 30 ? 'p' : nm.length > 21 ? 'm' : 'g', lugar = o ? o.nome + (o.provavel ? ', provável' : '') : '';
    const flag = o && estado.origem !== 'nao' ? `<span class="band" data-bandeira="${esc(n.id)}">${bandeira(o.codigo, { provavel: o.provavel, tam: 18 })}</span>` : '';
    return `<div class="cx foco ${classe(n)}${dito ? ' dito' : ''}" data-chave="${esc(chave(n.id))}" data-de="${esc(n.id)}"><i class="fd"></i><div class="cc"><p class="rel">${relacao(n.id).split(/(?<=,) /).map(x => `<span>${esc(x)}</span>`).join(' ')}</p><h2 class="${tam}"><button type="button" class="cp cel" data-quem="${esc(n.id)}"${n.pos ? ` data-pos="${n.pos}"` : ''} aria-label="${esc(fala(n.id))}. Abrir a ficha">${inteiro(nm)}</button></h2>${dito ? '' : htmlCivis(n.id)}
      ${an && n.pos !== 1 || lugar && !dito ? `<p class="meta">${an && n.pos !== 1 ? `<span>${T(maiuscula(an))}</span>` : ''}${lugar && !dito ? `<span class="lg-o">${flag}${esc(lugar)}</span>` : ''}</p>` : ''}${f ? `<p class="frase">${T(f)}</p>` : ''}
      ${dito ? '' : `<p class="pe">${n.pos === 1 || omite(n) ? '' : `<span class="fz">${selo(n.nivel, n.ramo)}${NIVEIS[n.nivel].rot}</span>`}<span class="verF" aria-hidden="true">Ver a ficha</span></p>`}</div></div>`;
  }

  /* Um filho: o cartão, quantos filhos teve, e os netos ali embaixo quando se abre */
  function htmlFilho(id, volta, mais) {
    const n = noDe(id), netos = filhosDe(id).filter(ve), aberto = abertos.has(n.id), direto = id === volta && n.pos !== 1 && relacaoCom(id);
    const bt = netos.length ? `<button type="button" class="nf" data-abrir="${esc(n.id)}" aria-expanded="${aberto}" aria-label="${esc(`${aberto ? 'Fechar' : 'Ver'} ${plural(netos.length)} de ${nomeDe(id)}`)}">${plural(netos.length)}${icone('seta')}</button>` : '';
    return `<div class="fl-c">${cartao(id, { cl: `filho${bt ? ' tem' : ''}${id === volta ? ' volta' : ''}`, linhas: [direto ? `<small class="dir">${esc(maiuscula(direto) + daRaiz())}</small>` : '', anosDe(id)], depois: bt })}${aberto && netos.length ? `<div class="netos">${netos.map(q => cartao(q, { cl: 'neto' })).join('')}</div>` : ''}${mais}</div>`;
  }
  /* Cada casamento com o seu rótulo, preso na linha e com as palavras da Árvore: "2º casamento, 1908". Havendo mais de um, ele também conta os filhos. */
  function htmlUniao(n, u, volta, varios) {
    const l = u.filhos.filter(ve), par = u.par && ve(u.par) ? u.par : null; if (!par && !l.length) return '';
    const quem = n.sexo === 'F' ? 'o pai' : n.sexo === 'M' ? 'a mãe' : 'o outro lado';
    const rot = !par ? `Não se sabe quem é ${quem}` : u.ordem && vezes(n.id) > 1 ? numeroUniao(u) + (u.ano ? `, ${u.ano}` : '') : u.ano ? `Casou em ${u.ano}` : u.casados ? 'Casou com' : 'Teve filhos com';
    const cab = par ? cartao(par, { cl: 'par' + (par === volta ? ' volta' : '') }) : convite(`Pôr ${quem}`, { relacao: 'par', de: n.id, filhos: l }, 'cab'), filho = { relacao: 'filho', de: n.id, outro: par }, mais = l.length ? maisUm(par ? 'Pôr um filho deste casal' : 'Pôr um filho aqui', filho) : '';
    return `<section class="un${l.length ? '' : ' so'}" aria-label="${esc(par ? `${rot}${/com$/.test(rot) ? '' : ', com'} ${nomeDe(par)}` : rot)}"><p class="rotU">${esc(rot)}${varios && l.length ? `<small>${contaDe(l, 'filho', 'filha', 'filhos', 'filhas')}</small>` : ''}</p>${cab}<div class="filhos">${l.map((q, i) => htmlFilho(q, volta, largo && i === l.length - 1 ? mais : '')).join('')}${l.length ? largo || !mais ? '' : `<div class="peF">${mais}</div>` : convite('Pôr um filho', filho)}</div></section>`;
  }
  function htmlTrilha() {
    const ini = foco !== 'p1' && trilha[0] === 'p1' ? 1 : 0, ant = trilha.slice(ini, -1).slice(-4); // quem está na posição 1 já tem o botão
    if (foco === 'p1' && !ant.length) return '<p class="ajuda">Toque em uma pessoa para ver a família dela</p>';
    return `${foco === 'p1' ? '' : `<button type="button" class="bt volta" data-volta>${icone('volta')}<span>Voltar para ${T(ateRaiz())}</span></button>`}<ol>${ant.map((q, i) => `<li><button type="button" data-passo="${trilha.length - 1 - ant.length + i}">${T(maiuscula(curto(q)))}</button>${icone('seta')}</li>`).join('')}<li aria-current="true">${T(maiuscula(curto(foco)))}</li></ol>`;
  }

  function monta() {
    usados = new Set(); const n = noDe(foco), cam = caminhoAte(n.id), volta = cam[cam.length - 2] || null, g = grupos(n), w = largura0(), lados = largo && (g.esq.length || g.dir.length), dois = (w - 40) / escala() - 464 - 64 >= 2 * 418 ? 2 : 1;
    const vistas = n.unioes.filter(u => u.par && ve(u.par) || u.filhos.some(ve)), us = vistas.map(u => [u, htmlUniao(n, u, volta, vistas.length > 1)]);
    const fim = us.length ? `<div class="unioes">${us.map(x => x[1]).join('')}</div>` : `<div class="unioes nada"><p class="semPar">${n.vivo || n.pos === 1 ? 'Nenhum filho anotado aqui' : 'Sem casamento nem filhos anotados aqui'}</p></div>`;
    const novoPar = us.some(([u]) => u.par) ? '' : convite('Pôr marido ou mulher', { relacao: 'par', de: n.id }), novoFilho = us.length ? '' : convite('Pôr um filho', { relacao: 'filho', de: n.id });
    const irm = { relacao: 'irmao', de: n.id }, temIrm = largo ? lados : g.faixa.length, novoIrm = temIrm ? '' : convite('Pôr um irmão', irm), maisIrm = temIrm ? maisUm('Pôr um irmão', irm) : '', aDir = largo && g.dir.some(x => x.tipo === 'inteiro') || largo && !g.esq.length;
    const pais = htmlPais(n), meio = `<div class="meio${lados ? '' : ' so'}${!largo && g.faixa.length ? ' com-faixa' : ''}">${largo ? `<section class="lado esq" aria-label="Irmãos">${htmlLado(g.esq, dois, aDir ? '' : maisIrm)}</section>` : ''}${htmlFoco(n)}${largo ? `<section class="lado dir" aria-label="Irmãos">${htmlLado(g.dir, dois, aDir ? maisIrm : '')}</section>` : htmlFaixa(g.faixa, maisIrm)}</div>`;
    return `<svg class="fiosF" aria-hidden="true"><path class="novo"/><path class="certo"/><path class="talvez"/><path class="volta"/></svg><nav class="trilhaF" aria-label="Por onde você passou">${htmlTrilha()}</nav>
      <div class="corpoF${largo ? ' largo' : ''}">${htmlAvos(n)}<section class="pais" aria-label="Pais">${pais}</section>
      ${meio}
      ${fim}${novoPar || novoFilho || novoIrm ? `<div class="convitesF">${novoPar}${novoFilho}${novoIrm}</div>` : ''}</div>`;
  }

  /* ---------- desenhar ---------- */
  const escala = () => familia.vista.k, comFicha = () => !celular() && !painel.hidden, largura0 = () => palco.clientWidth - (comFicha() ? innerWidth - painel.offsetLeft : 0);
  function poe(novo) { // troca o conteúdo e marca as bandeiras, que precisam da largura do cartão
    raiz.innerHTML = html = novo; raiz.classList.toggle('comF', comFicha()); raiz.classList.toggle('fone', celular()); camada.classList.toggle('fone', celular()); raiz.style.setProperty('--dir', comFicha() ? innerWidth - painel.offsetLeft + 'px' : '0px'); raiz.style.setProperty('--k', escala()); const t = $('.trilhaF ol', raiz); if (t) t.scrollLeft = 1e5;
    alto = palco.clientHeight; medeFaixa(); const av = $('.avos', raiz); if (av && raiz.offsetHeight - ($('.convitesF', raiz)?.offsetHeight || 0) > alto + 1) { for (const e of $$('.cx', av)) usados.delete(e.dataset.chave); av.remove(); }
    if (estado.origem === 'nao') return;
    const l = $$('.cx', raiz).filter(e => !e.matches('.foco')).map(e => [e, e.offsetWidth]);
    for (const [e, w] of l) { const g = marcaOrigem(e.dataset.de, 0, 0, w); if (g) e.append(S('svg', { class: 'orgF', width: w, height: 24, 'aria-hidden': 'true' }, g)); }
  }
  /* No celular os irmãos ficam por cima do pé do cartão do meio, que cresce para caber todos: um .cx não pode ter outro dentro */
  const medeFaixa = () => { const f = $('.faixaI', raiz); if (f) f.parentNode.style.setProperty('--tira', f.offsetHeight + 'px'); };
  const igual = h => h === html && (alto === palco.clientHeight || !h.includes('class="avos"')) && raiz.classList.contains('comF') === comFicha() && raiz.classList.contains('fone') === celular();
  const calcula = () => { largo = largura0() / escala() >= LARGO; return monta(); };

  /* Redesenha levando cada um do lugar velho ao novo. Pode ser chamado no meio de outro movimento: parte de onde cada cartão está. */
  function troca(rolar) {
    if (!visivel()) { html = ''; return; }
    const seco = calmo(), antes = new Map(), outro = $('.cx.foco', raiz)?.dataset.de !== foco; // antes: o que se vê agora. outro: mudou quem está no meio
    if (!seco) for (const e of $$('.cx', raiz)) {
      const f = e.firstElementChild, r = f.getBoundingClientRect(), c = crescem.get(e.dataset.chave);
      antes.set(e.dataset.chave, { e, x: r.left, y: r.top, w: r.width, h: r.height, w0: e.offsetWidth, h0: e.offsetHeight, foco: e.matches('.foco'), raio: c ? c.raio : parseFloat(getComputedStyle(f).borderTopLeftRadius) || 0, v: c ? c.dw * c.m.velocidade : 0 });
    }
    for (const c of crescem.values()) c.m.para(); crescem.clear();
    const mexe = () => { poe(calcula()); if (rolar) palco.scrollTop = rolar(); };
    if (seco) { mexe(); novos.clear(); fios(); raiz.animate([{ opacity: .001 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' }); return; }
    const v = ++vez; familia.vista.raf = 1; raiz.classList.add('andando'); const fim = anda(raiz, mexe);
    raiz.classList.add('andando'); novos = new Set();
    for (const e of $$('.cx', raiz)) { const a = antes.get(e.dataset.chave); if (!a) { chega(e); continue; } antes.delete(e.dataset.chave); cresce(e, a); }
    for (const [k, a] of antes) if (!usados.has(k)) despede(a);
    quadros = performance.now() + 380; if (outro) for (const h of $$('.gi>h3,.rotU,.convite,.semPar,.maisI', raiz)) h.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 230, easing: 'ease-out', fill: 'backwards' }); // rótulos e convites não andam: só acendem com os cartões quase no lugar
     relogio.desliga(passo); relogio.liga(passo); fios();
    fim.then(() => { if (v !== vez) return; const espera = () => { if (v !== vez) return; if (crescem.size) { setTimeout(espera, 30); return; } raiz.classList.remove('andando'); familia.vista.raf = 0; novos.clear(); fios(); }; espera(); });
  }
  const passo = () => { fios(); return !!familia.vista.raf; };
  /* Quem chega espera um pouco: o caminho é de quem já estava */
  function chega(e) { const i = Math.min(novos.size, 10); novos.add(e.dataset.chave); for (const x of e.getAnimations()) x.effect?.updateTiming({ delay: 110 + i * 16, fill: 'backwards' }); }

  /* O cartão muda de tamanho: a folha estica do canto, o texto velho some e o novo aparece, os dois acompanhando a folha.
     Quem não muda de papel guarda o texto, que encolhe com a folha e é cortado no pé dela: nada vaza para fora. */
  function cresce(e, a) {
    const w1 = e.offsetWidth, h1 = e.offsetHeight, dw = w1 - a.w, dh = h1 - a.h; if (Math.abs(dw) < 1.5 && Math.abs(dh) < 1.5) return;
    let cheio = w1; if (e.matches('.foco') === a.foco && dw > 0) { const r = document.createRange(), x0 = e.getBoundingClientRect().left; cheio = 0; for (const t of $$('.tx b,.tx small', e)) { r.selectNodeContents(t); cheio = Math.max(cheio, r.getBoundingClientRect().right - x0 + 10); } } // até onde o texto vai de verdade
    const f = e.firstElementChild, cc = $('.cc', e), vira = e.matches('.foco') !== a.foco, r1 = parseFloat(getComputedStyle(f).borderTopLeftRadius) || 0, ex = $$(':scope>.nf,:scope>.orgF', e), org = $(':scope>.orgF', e), c = { dw, raio: a.raio }; let f0, c0;
    if (vira) { f0 = a.e.firstElementChild; c0 = $('.cc', a.e); f0.className = 'fd fantasma ' + a.e.className.replace(/\bcx\b/, 'cz'); c0.className += ' fantasma'; Object.assign(f0.style, { width: a.w0 + 'px', height: a.h0 + 'px', transform: '' }); Object.assign(c0.style, { width: a.w0 + 'px', height: a.h0 + 'px', opacity: '', transform: '' }); const g = document.createElement('div'); g.className = `fant ${a.e.className.replace(/\bcx\b/, 'cz')}`; g.setAttribute('aria-hidden', 'true'); g.inert = true; g.append(f0, c0); $$('[data-quem]', g).forEach(b => { delete b.dataset.quem; }); f.after(g); }
    const pinta = p => {
      const w = a.w + dw * p, h = a.h + dh * p, sx = w / w1, sy = h / h1, r = c.raio = a.raio + (r1 - a.raio) * lim(p); f.style.transform = `scale(${sx},${sy})`; f.style.borderRadius = `${r / sx}px/${r / sy}px`; if (org) org.style.translate = `${w - w1}px`;
      if (!vira) { const s = Math.min(1, w / cheio), q = (h1 * s - h) / s; cc.style.transform = s < 1 ? `scale(${s})` : ''; cc.style.clipPath = q > .5 ? `inset(0 0 ${q}px)` : ''; for (const b of ex) if (b !== org) b.style.opacity = q > .5 ? lim((p - .7) / .3) : ''; return; }
      const x = w / a.w0, y = h / a.h0;
      f0.style.transform = `scale(${x},${y})`; f0.style.borderRadius = `${r / x}px/${r / y}px`; f0.style.opacity = lim(1 - p / .6); c0.style.transform = `scale(${x})`; c0.style.opacity = lim(1 - p / .2);
      cc.style.transform = `scale(${sx})`; cc.style.opacity = lim((p - .17) / .5); for (const q of ex) q.style.opacity = lim((p - .5) / .5);
    };
    c.m = new Mola({ valor: 0, aoMudar: pinta, aoParar: () => { if (crescem.get(e.dataset.chave) === c) crescem.delete(e.dataset.chave); f.style.transform = f.style.borderRadius = cc.style.transform = cc.style.opacity = cc.style.clipPath = ''; if (org) org.style.translate = ''; for (const q of ex) q.style.opacity = ''; if (vira) f0.parentNode.remove(); } });
    pinta(0); crescem.set(e.dataset.chave, c); c.m.vai(1, { velocidade: Math.abs(dw) > 8 ? a.v / dw : 0 });
  }
  function despede({ e, x, y, w0, h0 }) { // quem saiu some onde estava
    if (y > innerHeight || y + h0 < 0 || x > innerWidth || x + w0 < 0) return;
    e.removeAttribute('data-chave'); e.inert = true; Object.assign(e.style, { position: 'fixed', left: x + 'px', top: y + 'px', width: w0 + 'px', height: h0 + 'px', margin: 0, translate: 'none' }); camada.append(e);
    const f = () => e.remove(); e.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .95 }], { duration: 170, easing: 'ease-out', fill: 'forwards' }).finished.then(f, f);
  }

  /* ---------- os fios ---------- */
  const R = 11, M = (x, y) => `M${n1(x)} ${n1(y)}`;
  function cotovelo(x0, y0, x1, y1, ym) { // desce, vai de lado na altura ym e desce de novo, com os cantos redondos
    const dx = x1 - x0; if (Math.abs(dx) < 1.2) return M(x0, y0) + `V${n1(y1)}`;
    const s = Math.sign(dx), a = Math.sign(ym - y0) || 1, b = Math.sign(y1 - ym) || 1, r = Math.min(R, Math.abs(dx) / 2), ra = Math.min(r, Math.abs(ym - y0)), rb = Math.min(r, Math.abs(y1 - ym));
    return `${M(x0, y0)}V${n1(ym - a * ra)}Q${n1(x0)} ${n1(ym)} ${n1(x0 + s * ra)} ${n1(ym)}H${n1(x1 - s * rb)}Q${n1(x1)} ${n1(ym)} ${n1(x1)} ${n1(ym + b * rb)}V${n1(y1)}`;
  }
  const entraLado = (x0, y0, x1, y1) => { const r = Math.min(9, Math.abs(x1 - x0), Math.abs(y1 - y0)), s = Math.sign(x1 - x0) || 1; return `${M(x0, y0)}V${n1(y1 - r)}Q${n1(x0)} ${n1(y1)} ${n1(x0 + s * r)} ${n1(y1)}H${n1(x1)}`; };
  function fios() {
    if (!visivel()) return; const svg = $('.fiosF', raiz); if (!svg) return;
    const o = raiz.getBoundingClientRect(), z = o.width / raiz.offsetWidth || 1, cx = e => { const r = e.matches('.cx') ? e.firstElementChild.getBoundingClientRect() : e.getBoundingClientRect(); return { e, x: (r.left - o.left) / z, y: (r.top - o.top) / z, w: r.width / z, h: r.height / z, get cx() { return this.x + this.w / 2; }, get cy() { return this.y + this.h / 2; }, get b() { return this.y + this.h; }, get d() { return this.x + this.w; } }; };
    const d = { novo: '', certo: '', talvez: '', volta: '' }, novo = e => novos.has(e.dataset?.chave), liga = (t, e, volta) => { d[volta ? 'volta' : e.matches?.('.n-pista') ? 'talvez' : novo(e) ? 'novo' : 'certo'] += t; };
    for (const g of $$('.gi', raiz)) { const q = $$('.cx', g).find(e => !novo(e)); $('h3', g).style.translate = q ? q.style.translate : ''; } // o título anda com o primeiro irmão
    const eu = $('.cx.foco', raiz), F = cx(eu), pais = $$('.pais>*', raiz).map(cx), volta = e => e.matches?.('.volta');
    if (pais.length) {
      const juntos = pais.length > 1, meioX = juntos ? (pais[0].d + pais[1].x) / 2 : pais[0].cx, y0 = juntos ? (pais[0].cy + pais[1].cy) / 2 : pais[0].b, falta = p => p.e.matches('.convite');
      if (juntos && !pais.some(falta)) for (const p of pais) liga(M(p === pais[0] ? p.d : p.x, p.cy) + `H${n1(meioX)}V${n1(y0)}`, p.e);
      const real = pais.filter(p => !falta(p)), baixo = Math.max(...pais.map(p => p.b)), y1 = F.y, ym = baixo + (y1 - baixo) * .5;
      if (real.length) {
        const de = juntos && real.length > 1 ? { x: meioX, y: y0 } : { x: real[0].cx, y: real[0].b };
        liga(cotovelo(de.x, de.y, F.cx, y1, ym), eu);
        for (const g of $$('.lado .gi', raiz)) {
          const t = g.dataset.tipo, r = cx($('h3', g)), y = r.y - 7, p = t === 'pai' ? pais[0] : t === 'mae' ? pais[pais.length - 1] : null, a = $('.cx', g); if (!a) continue;
          if (!p || falta(p)) { liga(cotovelo(de.x, de.y, r.cx, y, ym), a); continue; }
          const x = t === 'pai' ? p.x : p.d, s = Math.sign(r.cx - x) || 1, q = Math.min(R, Math.abs(r.cx - x)); liga(`${M(x, p.cy)}H${n1(r.cx - s * q)}Q${n1(r.cx)} ${n1(p.cy)} ${n1(r.cx)} ${n1(p.cy + q)}V${n1(y)}`, a);
        }
      }
    }
    $$('.av', raiz).forEach((a, i) => { // dos avós até o pai ou a mãe
      const q = $$('.cx', a).map(cx), p = pais[i]; if (!q.length || !p) return; const lado = q.length > 1 && q[1].x > q[0].d - 2, x = lado ? (q[0].d + q[1].x) / 2 : q[0].cx, y = lado ? (q[0].cy + q[1].cy) / 2 : q[0].b;
      if (lado) liga(M(q[0].d, y) + `H${n1(q[1].x)}`, q[1].e); liga(cotovelo(x, y, p.cx, p.y, Math.max(...q.map(r => r.b)) + 8), q[0].e);
    });
    const us = $$('.un', raiz).map(u => ({ u, r: cx(u.firstElementChild), c: cx($(':scope>:is(.cx,.convite)', u) || u.firstElementChild), f: $$(':scope>.filhos>.fl-c', u) })), topo = us.length && us[0].u.offsetTop, F0 = F.b, corpoX = $('.corpoF', raiz).offsetLeft;
    for (const { u, r, c, f } of us) {
      const pv = volta(c.e), fv = f.some(x => volta(x.firstElementChild));
      if (u.offsetTop - topo < 8) { const t = cotovelo(F.cx, F0, c.cx, c.y, F0 + (r.y - F0) * .5); liga(t, c.e); if (pv || fv) liga(t, c.e, true); }
      else { const x = Math.min(F.x, c.x) - 9, y = F.b - 34, q = 9, t = `${M(F.x, y)}Q${n1(x)} ${n1(y)} ${n1(x)} ${n1(y + q)}V${n1(c.cy - q)}Q${n1(x)} ${n1(c.cy)} ${n1(x + q)} ${n1(c.cy)}H${n1(c.x)}`; liga(t, c.e); if (pv || fv) liga(t, c.e, true); }
      if (!f.length) continue;
      const fs = f.map(x => ({ q: cx(x.firstElementChild), t: x.offsetTop, x: x.offsetLeft, w: x.offsetWidth })), linhas = []; for (const x of fs) { const l = linhas.find(m => Math.abs(m.t - x.t) < 6); if (l) l.f.push(x); else linhas.push({ t: x.t, f: [x] }); }
      const alto = linhas[0].f, so1 = alto.length === 1 && linhas.length > 1, alvo = u.offsetLeft + u.offsetWidth / 2, vaos = alto.slice(1).map((x, i) => (alto[i].x + alto[i].w + x.x) / 2), vx = vaos.length ? vaos.reduce((m, x) => Math.abs(x - alvo) < Math.abs(m - alvo) ? x : m) : 0;
      const abaixo = ($(':scope>.filhos', u).getBoundingClientRect().top - o.top) / z, bus = c.b + (abaixo - c.b) * .5;
      linhas.forEach((l, i) => l.f.forEach(({ q }) => {
        let t; if (so1) { const x = q.x - 13, y = q.y + Math.min(24, q.h / 2); t = cotovelo(c.cx, c.b, x, bus + R, bus).replace(/V[-\d.]+$/, '') + entraLado(x, bus + R, q.x, y).replace(/^M[-\d. ]+/, ''); } // uma coluna só: o fio desce pelo lado
        else if (!i) t = cotovelo(c.cx, c.b, q.cx, q.y, bus);
        else { const g = vx + corpoX, y = q.y - (abaixo - c.b) * .5; t = Math.abs(g - c.cx) < 1.2 ? cotovelo(c.cx, c.b, q.cx, q.y, y) : cotovelo(c.cx, c.b, g, y, bus).replace(/V[-\d.]+$/, '') + cotovelo(g, bus + R, q.cx, q.y, y).replace(/^M[-\d. ]+/, ''); }
        liga(t, q.e); if (volta(q.e)) liga(t, q.e, true);
      }));
      for (const x of f) { const p = cx(x.firstElementChild); for (const e of $$('.netos>.cx', x)) { const q = cx(e); liga(entraLado(p.x + 14, p.b, q.x, q.cy), e); } }
    }
    for (const k in d) { const p = $('.' + k, svg); if (p.getAttribute('d') !== d[k]) p.setAttribute('d', d[k]); }
    svg.setAttribute('class', 'fiosF ' + (eu.className.match(/\bt\d\b/) || ['t0'])[0]);
    const luz = familia.vista.raf && !calmo() ? lim(1 - (quadros - performance.now()) / 260) : 1, vt = $('.cx.filho.volta', raiz) || $('.cx.par.volta', raiz);
    $('.novo', svg).style.opacity = luz; $('.volta', svg).style.opacity = vt && novo(vt) ? luz : 1;
  }

  /* ---------- ir e voltar ---------- */
  /* No meio da rolagem, o foco volta para o alto. Com a ficha aberta no celular, ele fica no pedaço que sobra em cima dela. */
  const alturaDoFoco = () => { if (!celular() || painel.hidden) return 0; const f = $('.cx.foco', raiz); return f ? Math.max(0, f.getBoundingClientRect().top - raiz.getBoundingClientRect().top - casca.t - 52) : 0; };
  function vai(id, { ms = 380, volta = false } = {}) {
    const n = noDe(id); if (!n || n.id === foco) return false;
    if (!volta) { const i = trilha.length - 2; if (trilha[i] === n.id) trilha.pop(); else trilha.push(n.id); if (trilha.length > 40) trilha.shift(); }
    foco = n.id; abertos.clear(); guarda.poe('foco', foco); if (n.nivel === 'pista' && !estado.pistas) { estado.pistas = true; botoes(); }
    if (ms) troca(alturaDoFoco); else { desenha(); palco.scrollTop = alturaDoFoco(); }
    return true;
  }
  /* Um toque em alguém: vai para o meio. Se a ficha está aberta, ela acompanha. */
  function escolhe(id) {
    const n = noDe(id); if (!n) return; if (n.id === foco) { abreGente(n.id); return; }
    const tinha = palco.contains(document.activeElement); vai(n.id); if (!painel.hidden) { abreGente(n.id); return; }
    if (tinha) focaMeio(); else avisa(`Agora no meio: ${nomeDe(n.id)}`);
  }
  const focaMeio = () => $('.cx.foco .cp', raiz)?.focus({ preventScroll: true });
  function volta() { if (trilha.length < 2) return; passoDa(trilha.length - 2); }
  function passoDa(i) { const id = trilha[i]; if (!id) return; const tinha = palco.contains(document.activeElement), ficha = !painel.hidden; trilha.length = i + 1; vai(id, { volta: true }); if (ficha) abreGente(id); else if (tinha) focaMeio(); }

  function desenha(como) {
    if (!raiz || !visivel()) return; if (!noDe(foco) || !ve(foco)) { const t = trilha.filter(q => noDe(q) && ve(q)), p = caminhoAte(foco).filter(q => noDe(q) && ve(q)); foco = t.at(-1) || p.at(-1) || 'p1'; trilha = t.length ? t : [foco]; }
    trilha = trilha.filter(q => noDe(q));
    if (como === 'sobe') { sobe(); return; }
    const h = calcula(); if (igual(h)) { fios(); return; } // nada mudou, ou o movimento já está levando para lá
    vez++; familia.vista.raf = 0; for (const c of crescem.values()) c.m.para(); crescem.clear(); novos.clear(); raiz.classList.remove('andando'); poe(h); fios(); papel();
  }
  function papel() { // no papel ninguém rola: os irmãos quebram linha, o cartão do meio cresce com eles e a página sai inteira
    if (!raiz.classList.contains('papel')) return; medeFaixa(); fios(); palco.parentNode.style.setProperty('--alt', raiz.offsetHeight + 'px');
  }
  function sobe() { // a abertura: de cima para baixo, uma geração de cada vez
    if (calmo()) return; const f = $('.fiosF', raiz), v = ++vez; familia.vista.raf = 1; relogio.desliga(passo); relogio.liga(passo); setTimeout(() => { if (v === vez) { familia.vista.raf = 0; fios(); } }, 900); f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 260, easing: 'ease-out', fill: 'backwards' });
    [$$('.avos .cx', raiz), $$('.pais>*', raiz), $$('.foco', raiz), $$('.lado .gi,.faixaI', raiz), $$('.un>:not(.filhos)', raiz), $$('.fl-c', raiz)].forEach((l, i) => l.forEach((e, j) => e.animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 460, delay: i * 45 + Math.min(j, 8) * 22, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' })));
  }

  /* ---------- teclado ---------- */
  function move(tecla) { // o vizinho mais perto naquela direção
    const meio = $('.cx.foco .cp', raiz), l = $$('.corpoF button', raiz).filter(b => b.offsetWidth), ativo = document.activeElement, eu = raiz.contains(ativo) && l.includes(ativo) ? ativo : meio;
    if (eu !== ativo && ativo !== document.body && !raiz.contains(ativo)) return false; const c = b => (b.closest('.cx') && b.matches('.cp') ? b.closest('.cx') : b).getBoundingClientRect(), r = c(eu);
    let q = null; if (eu === meio) q = { ArrowUp: '.pais button', ArrowDown: '.filhos .cp,.un .cp', ArrowLeft: '.lado.esq .cp', ArrowRight: '.lado.dir .cp,.faixaI .cp' }[tecla];
    let alvo = q && (tecla === 'ArrowLeft' ? $$(q, raiz).map(b => [c(b), b]).sort((a, b) => b[0].right - a[0].right || a[0].top - b[0].top)[0]?.[1] : $(q.split(',')[0], raiz) || (q.includes(',') && $(q.split(',')[1], raiz)));
    if (!alvo) {
      const v = tecla === 'ArrowUp' || tecla === 'ArrowDown', s = tecla === 'ArrowUp' || tecla === 'ArrowLeft' ? -1 : 1, x = a => a.left + a.width / 2, y = a => a.top + a.height / 2; let m = 1e9;
      for (const b of l) { if (b === eu) continue; const a = c(b), d = v ? s > 0 ? a.top - r.bottom : r.top - a.bottom : s > 0 ? a.left - r.right : r.left - a.right, de = v ? Math.max(0, a.left - x(r), x(r) - a.right) : Math.max(0, a.top - y(r), y(r) - a.bottom); if (d < -6 || !v && de > 40) continue; const p = Math.max(0, d) + de * 1.6 + (v ? Math.abs(x(a) - x(r)) * .02 : 0); if (p < m) { m = p; alvo = b; } }
    }
    if (!alvo) return eu !== ativo; alvo.focus({ preventScroll: true }); alvo.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: calmo() ? 'auto' : 'smooth' }); return true;
  }
  const livre = e => estado.aba === 'arvore' && estado.modo === 'familia' && !busca.open && !visor.open && !menu.aberto && !e.target.closest?.('input,select,textarea,[contenteditable]') && !document.querySelector('dialog[open]');

  function liga() {
    palco.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.quem) escolhe(d.quem); else if (d.volta !== undefined) { const f = !painel.hidden; vai('p1'); if (f) abreGente('p1'); else focaMeio(); } else if (d.passo) passoDa(+d.passo);
      else if (d.abrir) { const k = d.abrir, y = palco.scrollTop; if (!abertos.delete(k)) abertos.add(k); troca(() => y); ($(`[data-abrir="${CSS.escape(k)}"]`, raiz) || $('.lado .cp', raiz))?.focus({ preventScroll: true }); }
      else if (d.falta) { abreFalta(+d.falta, d.dois !== undefined); } else if (d.anota) adicionar.abre(JSON.parse(d.anota), b);
    });
    document.addEventListener('keydown', e => {
      if (!livre(e)) return;
      if (e.key === 'ArrowLeft' && e.altKey && !e.metaKey && !e.ctrlKey || e.key === 'Backspace' && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); if (trilha.length > 1) volta(); return; }
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || !/^Arrow/.test(e.key) || painel.contains(document.activeElement)) return;
      if (move(e.key)) e.preventDefault();
    });
    document.addEventListener('gente', () => { sangue.clear(); if (visivel() && estado.aba === 'arvore' && noDe(foco) && ve(foco)) { const y = palco.scrollTop; troca(() => y); } });
    addEventListener('beforeprint', () => { if (!visivel()) return; raiz.classList.add('papel'); papel(); });
    addEventListener('afterprint', () => { raiz.classList.remove('papel'); medeFaixa(); fios(); });
    new ResizeObserver(() => requestAnimationFrame(() => { medeFaixa(); if (!familia.vista.raf) fios(); })).observe(raiz);
  }

  return {
    palco, svg: palco, C: new Map(), entrou: false,
    /* A página rola sozinha. O zoom só muda o tamanho das letras e dos cartões. */
    vista: {
      x: 0, y: 0, k: 1, min: 0, max: 1.6, raf: 0, tocado: false, tamanho: () => ({ w: palco.clientWidth, h: palco.clientHeight }), poe() {}, zoom() {}, para() {},
      vai(x, y, k) { k = Math.max(.8, Math.min(1.6, k)); if (k === this.k) return; const p = palco.scrollTop / this.k * k; this.k = k; troca(() => p); },
      leva(id, ms = 380) { vai(id, { ms }); } // quem entra na vista sem andar troca o ms por 0
    },
    /* O que a imagem salva recorta: do primeiro ao último cartão à vista, sem a trilha */
    get g() { return { getBoundingClientRect() { const l = $$('.cx,.gi>h3,.semPar,.rotU', raiz).map(e => e.getBoundingClientRect()), t = palco.getBoundingClientRect().top + casca.t + 44, r = { left: Math.min(...l.map(a => a.left)), top: Math.min(...l.map(a => a.top)), right: Math.max(...l.map(a => a.right)), bottom: Math.max(...l.map(a => a.bottom)) }; r.top = Math.max(r.top, t + 22);
      const falta = Math.min(720, palco.clientWidth) - (r.right - r.left); if (falta > 0) { r.left -= falta / 2; r.right += falta / 2; } return r; } }; }, // família pequena sai com folga dos lados
    monta() {
      palco.innerHTML = '<div class="famV"></div><div class="saiF" aria-hidden="true"></div>'; [raiz, camada] = palco.children;
      const g = guarda.le('foco'); if (g && noDe(g)) { foco = noDe(g).id; trilha = [foco]; } liga();
    },
    desenha, inicio() { palco.scrollTop = 0; },
    cabe() { this.vista.tocado = false; const ficou = raiz.classList.contains('comF') === comFicha(); if (this.vista.k !== 1) this.vista.vai(0, 0, 1); else if (!ficou && visivel()) troca(() => 0); else if (visivel() && palco.scrollTop) palco.scrollTo({ top: 0, behavior: calmo() ? 'auto' : 'smooth' }); },
    redimensiona() { desenha(); }, refaz() { html = ''; }, sai() {}, marcaCaminho() {}, onde: () => null, vizinho: () => 0, mostra: () => false,
    acende() { fios(); },
    traz() { // a ficha aberta diz quem fica no meio
      const id = noDe(estado.gente || estado.irm || estado.sel || 1)?.id; if (!id || !visivel()) return;
      if (id !== foco) this.vista.leva(id); else if (celular() || !igual(calcula())) troca(alturaDoFoco);
    },
    pontos() {
      const m = new Map(), l = areaLivre(palco.clientWidth, palco.clientHeight);
      if (visivel()) for (const e of $$('.cx', raiz)) { const r = e.firstElementChild.getBoundingClientRect(); if (r.bottom > l.t && r.top < l.b && r.right > l.l && r.left < l.r && !m.has(e.dataset.de)) m.set(e.dataset.de, { x: r.left, y: r.top, w: r.width, h: r.height, r: 14, cor: 't' + noDe(e.dataset.de).ramo }); }
      return m;
    },
    get foco() { return foco; }, vai, volta
  };
})();
