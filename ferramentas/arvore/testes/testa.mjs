// Abre a página num navegador de verdade e confere se tudo funciona, na tela grande e no celular.
//
//   node testes/testa.mjs                 monta o exemplo (comum, --sem-vivos e --com-vivos) e testa os três
//   node testes/testa.mjs pagina.html     testa uma página já montada
//   node testes/testa.mjs --telas PASTA   também guarda fotos das telas
//
// Precisa do Playwright (npm install playwright). Se ele estiver em outra pasta, diga onde:
//   PLAYWRIGHT_DIR=/caminho/node_modules   CHROME_PATH=/caminho/do/chrome (opcional)
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), FERRA = path.dirname(AQUI), EXEMPLO = path.join(FERRA, '..', '..', 'exemplo', 'arvore', 'dados'), EXEMPLO_FOTOS = path.join(FERRA, '..', '..', 'exemplo', 'arvore', 'fotos');
const pw = process.env.PLAYWRIGHT_DIR ? createRequire(path.join(path.resolve(process.env.PLAYWRIGHT_DIR), 'x.js'))('playwright') : await import('playwright');
const { chromium } = pw.chromium ? pw : pw.default;

const args = process.argv.slice(2), it = args.indexOf('--telas'), telas = it < 0 ? null : path.resolve(args.splice(it, 2)[1]);
if (telas) fs.mkdirSync(telas, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'arvore-')), vivosDe = {};
let paginas = args.map(a => path.resolve(a));
if (!paginas.length) {
  const cru = JSON.parse(fs.readFileSync(path.join(EXEMPLO, 'pessoas.json'), 'utf8')).pessoas, nomes = [];
  // um meio-irmão inventado, com o outro lado dele: é o que abre a opção "Família de..." na caixa do alto
  const meio = { nome: 'Davi Sabiá Cedro', sexo: 'M', vivo: true, lado: 'mae', par: 'Hugo Cedro', outro_lado: [{ pos: 2, nome: 'Hugo Cedro', sexo: 'M', vivo: true }, { pos: 4, nome: 'Abel Cedro', sexo: 'M', anos: '1925 a 1990', nota: 'Era ferreiro.' }, { pos: 5, nome: 'Rute Peroba', sexo: 'F', anos: '1930 a 2001' }] };
  const um = cru.find(p => p.pos === 1); um.irmaos = [...(um.irmaos || []), meio]; um.outros_nomes = ['Beija-flor Inventada'];
  const junta = x => { if (x.vivo) nomes.push(x.nome, ...(x.outros_nomes || [])); for (const k of ['irmaos', 'pares', 'filhos', 'irmaos_e_filhos', 'outro_lado']) (x[k] || []).forEach(junta); }; cru.forEach(junta);
  const fotosDir = fs.existsSync(EXEMPLO_FOTOS) ? EXEMPLO_FOTOS : path.join(tmp, 'fotos');
  // o exemplo, mais o botão para uma segunda árvore, que é o caso com mais botões no alto
  const dados = path.join(tmp, 'dados'), fam = path.join(dados, 'familia.json'); fs.cpSync(EXEMPLO, dados, { recursive: true });
  fs.writeFileSync(fam, JSON.stringify({ ...JSON.parse(fs.readFileSync(fam, 'utf8')), outra_arvore: { arquivo: 'outra.html', nome: 'Família de sangue' } }));
  { const f = path.join(dados, 'pessoas.json'), j = JSON.parse(fs.readFileSync(f, 'utf8')); j.pessoas = cru; fs.writeFileSync(f, JSON.stringify(j)); }
  for (const f of ['outra.html', 'outra-sem-vivos.html']) fs.writeFileSync(path.join(tmp, f), '<title>outra</title>');
  for (const [n, op] of [['exemplo', []], ['sem-vivos', ['--sem-vivos']], ['com-vivos', ['--com-vivos']]]) {
    const f = path.join(tmp, n + '.html'); execFileSync(process.env.PYTHON || 'python3', ['-B', path.join(FERRA, 'monta.py'), dados, fotosDir, f, ...op], { stdio: ['ignore', 'ignore', 'inherit'] });
    paginas.push(f); vivosDe[f] = nomes;
  }
}

const TELAS = [['mesa', 1440, 860], ['celular', 390, 844]], MODOS = ['leque', 'arvore', 'datas', 'mapa'];
let feitas = 0; const falhas = [];

async function testa(b, arq, [tela, width, height]) {
  const onde = `${path.basename(arq, '.html')}, ${tela}`, cel = tela === 'celular';
  const c = await b.newContext({ viewport: { width, height }, isMobile: cel, hasTouch: cel, reducedMotion: 'reduce', offline: true }), p = await c.newPage(), erros = [];
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && erros.push(m.text()));
  const ok = (cond, oque) => { feitas++; if (!cond) falhas.push(`${onde}: ${oque}`); };
  const esp = ms => p.waitForTimeout(ms), foto = async n => { if (telas) await p.screenshot({ path: path.join(telas, `${path.basename(arq, '.html')}-${tela}-${n}.png`) }); };
  const cabe = async q => ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${q}: a página passa da largura da tela`);
  const paginaAberta = a => p.evaluate(a => { const s = $('#aba-' + a); return !s.hidden && s.innerText.trim().length > 40; }, a);
  await p.goto(pathToFileURL(arq).href); await esp(900);

  const n = await p.evaluate(() => ({ pessoas: [...PES.keys()].filter(q => !FORA.has(q)), lugares: D.lugares.map(l => l.slug), docs: D.documentos.length, abas: $$('#abas [data-aba]').filter(b => b.offsetWidth).map(b => b.dataset.aba), sem: FAM.sem_vivos }));

  // título e botões do alto sem encostar um no outro, e abas dentro da tela
  const alto = await p.evaluate(() => {
    const r = ['#bInicio', '#controles', '.topo-acoes'].map(s => $(s)?.getBoundingClientRect()).filter(x => x && x.width), bate = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    return r.some((a, i) => r.some((b, j) => j > i && bate(a, b)));
  });
  ok(!alto, 'o título encosta nos botões');
  ok(await p.evaluate(() => $$('#abas [data-aba]').filter(b => b.offsetWidth).every(b => { const r = b.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1; })), 'uma aba ficou fora da tela');

  // o botão da segunda árvore, só quando a família tem uma
  const outra = await p.evaluate(() => { const a = $('#aOutra'); return { tem: !!FAM.outra_arvore, aparece: !!a.offsetWidth, leva: a.getAttribute('href'), rotulo: a.getAttribute('aria-label') || '' }; });
  ok(outra.tem === outra.aparece, 'o botão da outra árvore devia aparecer só quando há outra');
  if (outra.tem) {
    ok(outra.leva.endsWith('-sem-vivos.html') === n.sem && outra.rotulo.includes('Família'), 'o botão da outra árvore leva para o lugar errado');
    await p.click('#aOutra'); await esp(200); ok(/outra(-sem-vivos)?\.html$/.test(p.url()), 'o botão não abriu a outra árvore'); await p.goBack(); await esp(900);
  }

  // as quatro vistas: toda pessoa abre, com o nome certo
  for (const m of MODOS) {
    await p.click(`[data-modo=${m}]`); await esp(500); await foto(m); await cabe(m);
    ok(await p.evaluate(m => estado.modo === m && $(m === 'leque' ? '#svgLeque' : m === 'arvore' ? '#svgArvore' : m === 'datas' ? '#palcoDatas' : '#palcoMapa').getBoundingClientRect().height > 200, m), `${m}: a vista não apareceu`);
    const ruins = await p.evaluate(async l => { const r = []; for (const q of l) { abrePessoa(q); const h = $('h2', painel); if (painel.hidden || !h || !h.textContent.includes(nome(q)) || estado.sel !== q) r.push(q); await new Promise(f => setTimeout(f, 5)); } return r; }, n.pessoas);
    ok(!ruins.length, `${m}: pessoas que não abriram: ${ruins}`);
    ok(await p.evaluate(() => $$('*', painel).every(e => e.scrollWidth <= innerWidth)), `${m}: o painel passa da tela`);
  }
  // a pessoa escolhida continua aberta quando se troca de vista
  for (const m of MODOS) { await p.evaluate(m => $(`[data-modo=${m}]`).click(), m); ok(await p.evaluate(q => estado.sel === q && !painel.hidden, n.pessoas.at(-1)), `${m}: a pessoa escolhida se perdeu`); }
  await p.keyboard.press('Escape'); ok(await p.evaluate(() => painel.hidden), 'Esc não fechou o painel');

  // todo lugar abre no mapa
  const semLugar = await p.evaluate(async l => { const r = []; for (const s of l) { vaiLugar(s); await new Promise(f => setTimeout(f, 30)); if (estado.modo !== 'mapa' || painel.hidden || !painel.innerText.includes(D.lugares.find(x => x.slug === s).nome)) r.push(s); } fechaPainel(); return r; }, n.lugares);
  ok(!semLugar.length, `lugares que não abriram: ${semLugar}`);

  // a imagem para salvar: abre, é grande e tem desenho, nos quatro jeitos
  for (const m of MODOS) {
    const r = await p.evaluate(async m => { modo(m); await new Promise(f => setTimeout(f, 300)); try { const x = await imagem.faz(), b = await createImageBitmap(x.arquivo), c = document.createElement('canvas'); c.width = 200; c.height = 150; const g = c.getContext('2d'); g.drawImage(b, 0, 0, 200, 150); const d = g.getImageData(0, 20, 200, 130).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 700) n++; return { tipo: x.arquivo.type, nome: x.nome, w: b.width, n }; } catch (e) { return { erro: e.message }; } }, m);
    ok(!r.erro && r.tipo === 'image/png' && r.nome.includes(`-${m}-`) && r.w >= width * 1.5 && r.n > 60, `${m}: a imagem para salvar saiu errada: ${JSON.stringify(r)}`);
  }

  // as chaves de pistas e irmãos
  await p.evaluate(() => $('[data-modo=arvore]').click()); await esp(300);
  const chaves = await p.evaluate(() => { const c = () => $('#svgArvore').querySelectorAll('.cel').length, a = estado.pistas, i = estado.irmaos, n0 = c(); $('#bPistas').click(); const x = estado.pistas !== a; const n1 = c(); $('#bPistas').click(); $('#bIrmaos').click(); const y = estado.irmaos !== i; $('#bIrmaos').click(); return [x, y, n0, n1, c()]; });
  ok(chaves[0] && chaves[1], 'as chaves de pistas e irmãos não mudaram');
  const temPista = await p.evaluate(() => [...PES.keys()].some(q => ePista(q))); await esp(300);
  if (temPista) ok(chaves[3] < chaves[2] || chaves[4] >= chaves[2], 'esconder as pistas não tirou ninguém da árvore');

  // a caixa do sobrinho leva a chave do irmão, mas a dica do mouse tem de dizer o nome do sobrinho
  const dicas = await p.evaluate(async () => {
    const abertos = estado.irmaos, vivos = estado.esconder, r = []; if (!abertos) $('#bIrmaos').click(); await new Promise(f => setTimeout(f, 400));
    const le = e => { e.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: 200, clientY: 200 })); return dica.textContent; };
    for (const some of [false, true]) {
      estado.esconder = some;
      for (const e of $$('#svgArvore .irm:not(.par)')) {
        const x = doIrm(e.dataset.irm); if (x.desc) continue;
        const f = e.classList.contains('filho') ? x.filhos[e.dataset.filho] : null, t = le(e);
        if (!t.startsWith(nomeIrm(f || x)) || e.classList.contains('filho') && !(f && t.includes(` de ${nomeIrm(x)}`))) r.push(t);
      }
    }
    const n = $$('#svgArvore .irm.filho[data-filho]').length; estado.esconder = vivos; escondeDica(); if (!abertos) $('#bIrmaos').click(); return { n, r };
  });
  ok(!dicas.r.length, `arvore: a dica do mouse não é de quem está na caixa: ${dicas.r.slice(0, 3).join(' | ')}`);
  if (!args.length) ok(dicas.n, 'arvore: o exemplo ficou sem sobrinho para conferir a dica');

  // o irmão só tem o resumo, e a dúvida da data está nele: nascimento, se é "cerca de", morte e limite da morte
  const duvida = (await p.evaluate(() => ['cerca de 1859 a 1921', 'cerca de 1859, morreu antes de 1921', 'nasceu em 1859, morreu por volta de 1921', 'batizada por volta de 1859, morreu antes de 1921', 'batizada em 1859, morreu em 1921'].map((anos, i) => {
    const v = datas.confere().vidaIrm({ pos: 2, i: `teste${i}`, anos }), a = t => t == null ? '-' : Math.floor(t); return [a(v.nasc), v.nascTipo === 'cerca', a(v.morte), a(v.alto)].join(' ');
  }))).join(', ');
  ok(duvida === '1859 true 1921 -, 1859 true - 1921, 1859 false 1921 -, 1859 true - 1921, - false 1921 -', `datas: o resumo do irmão foi lido errado: ${duvida}`);

  // na linha direta, morte com "antes de", "entre" ou "depois de" e ano preenchido fica como limite, não morte certa
  const limMorte = (await p.evaluate(() => {
    const casos = [
      { pos: 999901, nome: 'Simão Teste', nasc: { ano: 1859, texto: '1859' }, morte: { ano: 1921, texto: 'antes de 1921' } },
      { pos: 999902, nome: 'Clara Teste', nasc: { ano: 1859, texto: '1859' }, morte: { ano: 1921, texto: 'foi sepultada antes de 1921' } },
      { pos: 999903, nome: 'Bento Teste', nasc: { ano: 1859, texto: '1859' }, morte: { ano: 1921, texto: 'entre 1910 e 1921' } },
      { pos: 999904, nome: 'Rita Teste', nasc: { ano: 1859, texto: '1859' }, morte: { ano: 1915, texto: 'depois de 1915' } },
      { pos: 999905, nome: 'Gaspar Teste', nasc: { ano: 1859, texto: '1859' }, morte: { ano: 1921, texto: '1921' } },
    ];
    const vd = datas.confere().vidaDe, a = t => t == null ? '-' : Math.floor(t);
    return casos.map(c => {
      PES.set(c.pos, c);
      try { const v = vd(c.pos); return [a(v.morte), a(v.baixo), a(v.alto)].join(' '); }
      finally { PES.delete(c.pos); }
    });
  })).join(', ');
  ok(limMorte === '- - 1921, - - 1921, - 1910 1921, - 1915 -, 1921 - -', `datas: morte com limite foi lida errado: ${limMorte}`);

  // irmão da raiz não é "tio", e gerações além de nonavô não geram "tio-" com hífen solto
  const tios = await p.evaluate(() => {
    const r = [tioDe({ pos: 1, sexo: 'M' }), tioDe({ pos: 2, sexo: 'M' }), tioDe({ pos: 3, sexo: 'F' }), tioDe({ pos: 4, sexo: 'M' }), tioDe({ pos: 1024, sexo: 'F' }), tioDe({ pos: 2048, sexo: 'M' })];
    const par = h => /<p class="par">([^<]*)<\/p>/.exec(h)?.[1] || '';
    const p1 = par(htmlIrmao({ pos: 1, i: 't0', nome: 'Irmão Teste', sexo: 'M', nivel: 'certo' }));
    const p12 = par(htmlIrmao({ pos: 2048, i: 't1', nome: 'Irmã Teste', sexo: 'F', nivel: 'certo' }));
    return { r, ruim1: !p1 || /\bTio\b/.test(p1) || /\.\./.test(p1), ruim12: !p12 || /\bTia-/.test(p12) };
  });
  ok(tios.r.join(',') === ',tio,tia,tio-avô,tia-nonavó,' && !tios.ruim1 && !tios.ruim12, `tioDe errado: ${JSON.stringify(tios)}`);

  // as abas e os botões dentro delas
  for (const a of n.abas) if (a !== 'arvore') {
    await p.click(`#abas [data-aba=${a}]`); await esp(150); await foto(a); await cabe(a); ok(await paginaAberta(a), `${a}: página vazia`);
    const total = await p.evaluate(a => $$(`#aba-${a} :is([data-abre],[data-doc],[data-lugar],[data-hist],[data-irm],[data-duvida],[data-ir])`).length, a), pula = Math.max(1, Math.floor(total / 25));
    for (let i = 0; i < total; i += pula) {
      const r = await p.evaluate(async ([a, i]) => {
        if (visor.open) visor.close(); if (estado.aba !== a) aba(a); const e = $$(`#aba-${a} :is([data-abre],[data-doc],[data-lugar],[data-hist],[data-irm],[data-duvida],[data-ir])`)[i]; if (!e) return true;
        e.click(); await new Promise(f => setTimeout(f, 20)); const d = e.dataset;
        return d.doc ? visor.open : d.hist ? estado.aba === 'historias' : d.duvida ? estado.aba === 'duvidas' : d.ir ? estado.aba === (d.ir === 'datas' ? 'arvore' : d.ir) : estado.aba === 'arvore' && !painel.hidden;
      }, [a, i]);
      ok(r, `${a}: o botão ${i} não levou a lugar nenhum`);
    }
    await p.evaluate(() => { if (visor.open) visor.close(); fechaPainel(); });
  }

  // o botão de copiar leva a história inteira, sem sobra de código, e tem saída quando o navegador não deixa copiar
  if (n.abas.includes('historias')) {
    const f = await p.evaluate(async () => {
      const r = [], espera = ms => new Promise(x => setTimeout(x, ms)), velho = document.execCommand; let foi = null;
      const area = v => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: v });
      area({ writeText: async t => { foi = t; } });
      for (const h of HIST) { vaiHist(h.slug); for (const b of $$('#hist [data-copiar]')) { foi = null; b.click(); await espera(20); if (!foi || !foi.includes(semLinks(h.titulo)) || /\[\[|undefined|\[object/.test(foi) || !b.textContent.startsWith('Copiado')) r.push(h.slug); } }
      const b = $('#hist [data-copiar]'); area(undefined);
      document.execCommand = () => { foi = document.activeElement.value; return true; }; foi = null; b.click(); await espera(20); if (!foi) r.push('jeito antigo');
      document.execCommand = () => false; b.click(); await espera(20); if (!b.textContent.startsWith('Não')) r.push('aviso de falha');
      document.execCommand = velho; delete navigator.clipboard; return r;
    });
    ok(!f.length, `copiar a história para o WhatsApp falhou: ${f}`);
  }

  // os filtros dos documentos batem com os dados
  if (n.docs) {
    const f = await p.evaluate(() => { aba('documentos'); const r = [], conta = () => new Set($$('#aba-documentos [data-doc]').map(x => x.dataset.doc)).size; if (conta() !== D.documentos.length) r.push('todos');
      for (const t of new Set(D.documentos.map(d => d.tipo))) { const s = $('#fTipo'); if (!s) break; s.value = t; s.dispatchEvent(new Event('change', { bubbles: true })); if (conta() !== D.documentos.filter(d => d.tipo === t).length) r.push(t); }
      const s = $('#fTipo'); if (s) { s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); } return r; });
    ok(!f.length, `filtro de documentos errado: ${f}`);
    ok(await p.evaluate(() => { const r = D.documentos.every(d => { vaiDoc(d.slug); return visor.open && visor.innerText.includes(d.titulo.split(' ')[0]); }); visor.close(); return r; }), 'um documento não abriu');
    // documentos com foto carregam imagem na galeria e ativam zoom no visor
    const comFoto = await p.evaluate(() => D.documentos.filter(d => foto(d)).map(d => d.slug));
    if (comFoto.length) {
      await p.evaluate(() => aba('documentos')); await esp(150);
      ok(await p.evaluate(() => { const imgs = $$('#aba-documentos .galeria img'); return imgs.length > 0 && imgs.every(i => i.complete && i.naturalWidth > 0); }), 'miniaturas de fotos não carregaram na galeria');
      await p.evaluate(s => vaiDoc(s), comFoto[0]); await esp(150);
      ok(await p.evaluate(() => visor.open && !!$('#imgFoto')?.naturalWidth && vfoto !== null && !!$('[data-imprimir]', visor)), 'visor de documento com foto não carregou imagem ou botão imprimir');
      await p.evaluate(() => visor.close());
    }
  }

  // letra pequena demais (o desenho da árvore cresce com o zoom e fica de fora)
  const mini = await p.evaluate(() => { const r = new Set(); for (const s of $$('main > section')) { const h = s.hidden; s.hidden = false; for (const e of $$('*', s)) if (!e.closest('svg') && [...e.childNodes].some(x => x.nodeType === 3 && x.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 11.5) r.add(e.tagName + '.' + e.className); s.hidden = h; } return [...r]; });
  ok(!mini.length, `letra pequena demais: ${mini.slice(0, 5)}`);
  ok(!/[\u2013\u2014]/.test(await p.evaluate(() => $$('main > section').map(s => s.textContent).join(' ') + painel.textContent)), 'há travessão no texto');

  // a busca, pelo teclado
  await p.evaluate(() => aba('arvore')); await p.keyboard.press('Control+k');
  const alvo = await p.evaluate(() => { const q = [...PES.keys()].find(q => !VIVOS.has(q)) || 1; return [q, PES.get(q).nome]; });
  await p.keyboard.type(alvo[1].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()); await esp(80); await foto('busca');
  ok(await p.evaluate(t => busca.open && bLis.innerText.includes(t), alvo[1]), 'a busca não achou a pessoa');
  await p.keyboard.press('Enter'); await esp(150); ok(await p.evaluate(q => !busca.open && estado.sel === q, alvo[0]), 'Enter na busca não abriu a pessoa');
  await p.keyboard.press('Control+k'); await p.keyboard.press('Escape'); await esp(50); ok(await p.evaluate(() => !busca.open), 'Esc não fechou a busca');

  // esconder os vivos: nenhum nome pode sobrar em nenhum canto da tela
  const vivos = vivosDe[arq] || await p.evaluate(() => { const r = [], v = x => { if (x.vivo) r.push(x.nome); for (const k of ['irmaos', 'pares', 'filhos', 'irmaos_e_filhos', 'outro_lado']) (x[k] || []).forEach(v); }; D.pessoas.forEach(v); return r; });
  if (n.sem) ok(await p.evaluate(() => !$('#bVivos').offsetWidth), 'o botão de esconder vivos devia sumir'); else { await p.click('#bVivos'); await esp(200); }
  const sobras = await p.evaluate(async ([vivos, modos, abas]) => {
    const mortos = D.pessoas.filter(x => !x.vivo).map(x => x.nome.split(' ')[0]), alvos = [...new Set(vivos.flatMap(v => [v, ...(mortos.includes(v.split(' ')[0]) ? [] : [v.split(' ')[0]])]))].filter(v => v !== 'Pessoa' && v !== 'Pessoa viva'), r = new Set();
    const rx = alvos.map(v => [v, new RegExp(`(?<!\\p{L})${v}(?!\\p{L})`, 'u')]);
    const olha = onde => {
      if (rx.some(([, x]) => x.test(document.title))) r.add(onde + ', título da janela');
      for (const e of $$('body *')) {
        if (/^(SCRIPT|STYLE)$/.test(e.tagName)) continue;
        const t = [...e.childNodes].filter(x => x.nodeType === 3).map(x => x.data).join(' ') + ' ' + ['aria-label', 'title', 'alt', 'placeholder'].map(k => e.getAttribute(k) || '').join(' ');
        for (const [v, x] of rx) if (x.test(t)) r.add(`${onde} (${e.closest('[id]')?.id || e.tagName}): ${v}`);
      }
    };
    const espera = ms => new Promise(f => setTimeout(f, ms));
    for (const a of abas) { aba(a); await espera(30); olha(a); }
    aba('arvore'); for (const m of modos) { modo(m); await espera(400); olha(m); for (const q of PES.keys()) { abrePessoa(q); olha(`${m}, pessoa ${q}`); } fechaPainel(); }
    for (const d of D.documentos) { vaiDoc(d.slug); olha('documento ' + d.slug); } if (visor.open) visor.close();
    for (const l of D.lugares) { vaiLugar(l.slug); olha('lugar ' + l.slug); } fechaPainel();
    abreBusca(); olha('busca'); for (const v of alvos) { bTxt.value = v; achaTudo(); if (rx.some(([, x]) => x.test(bLis.innerText))) r.add('busca por ' + v); } busca.close(); return [...r];
  }, [vivos, MODOS, n.abas]);
  ok(!sobras.length, `nome de gente viva à mostra: ${sobras.slice(0, 6).join('; ')}`); await p.evaluate(() => modo('leque')); await esp(300); await foto('escondidos');

  // com --com-vivos, a ficha de quem está vivo entra inteira, e a pessoa conta como viva hoje
  const inteira = await p.evaluate(() => {
    if (!FAM.com_vivos) return null;
    const { vidaDe, noAno, vidaIrm } = datas.confere(), hoje = new Date().getFullYear(), v = [...VIVOS], x = { pos: 1, i: 't9', nome: 'Irmã Teste', sexo: 'F', vivo: true, nivel: 'certo', anos: 'nasceu em 1990', nota: 'Mora perto.' };
    return { hoje: v.length > 0 && v.every(q => noAno(vidaDe(q), hoje) === 'certo'), nivel: v.every(q => q === 1 || nivel(q) === 'certo'), irm: anosIrm(x) === 'nasceu em 1990' && noAno(vidaIrm(x), hoje) === 'certo' && htmlIrmao(x).includes('Mora perto'), nomes: !v.some(q => outrosNomes(q).length) };
  });
  ok(!inteira || Object.values(inteira).every(Boolean), `com-vivos: ${JSON.stringify(inteira)}`);

  // busca e painel de outro parceiro não vazam nome de irmão vivo com "Esconder vivos" ativo
  const vazaPar = await p.evaluate(() => {
    const dono = [...PES.values()].find(x => !x.vivo);
    if (!dono) return false;
    const antes = dono.pares;
    const parTeste = { nome: 'Parceiro Testevivo', sexo: 'M', vivo: true, nivel: 'familia', irmaos: [{ nome: 'Zuleica Testevivo', sexo: 'F', vivo: true }] };
    dono.pares = [...(antes || []), parTeste];
    try {
      abreBusca();
      bTxt.value = 'Zuleica';
      achaTudo();
      const naBusca = bLis.innerText.includes('Zuleica') || bLis.innerText.includes('Parceiro Testevivo');
      busca.close();
      const noPainel = htmlPar({ ...parTeste, pos: dono.pos, i: 'p99', epar: true }).includes('Zuleica');
      return naBusca || noPainel;
    } finally {
      if (busca.open) busca.close();
      dono.pares = antes;
    }
  });
  ok(!vazaPar, 'busca ou painel de outro parceiro vazou nome de irmão vivo');

  // bandeira: só de quem nasceu fora do Brasil e já morreu
  const band = await p.evaluate(() => {
    const q = [...PES.keys()].find(q => q > 1 && !VIVOS.has(q)), x = PES.get(q), antes = x.nasc, t = n => { x.nasc = n; return paisDe(q); };
    const r = [t({ texto: '1844, em Trento, Itália' }), t({ texto: 'em Alemanha' }), t({ texto: '1830, em Pomerânia', pais: 'Polônia' }), t({ texto: '1899, em Juiz de Fora' }), t({ texto: '1901' }), t(null)];
    t({ texto: 'em Itália' }); modo('arvore'); arvore.desenha(); r.push($$(`#svgArvore .cel[data-pos="${q}"] .band`).length); x.nasc = antes; arvore.desenha();
    modo('leque'); const l = [...leque.geo.keys()].filter(q => q !== leque.raiz && PES.has(q) && !VIVOS.has(q)), a = l.map(q => PES.get(q).nasc); // no leque, todas as casas, até as estreitas
    l.forEach(q => { PES.get(q).nasc = { texto: 'em Itália' }; }); leque.desenha(); r.push(l.length > 0 && l.every(q => $$(`#svgLeque .rot[data-de="${q}"] .band`).length === 1));
    l.forEach((q, i) => { PES.get(q).nasc = a[i]; }); leque.desenha(); modo('arvore'); return r.join();
  });
  ok(band === 'Itália,Alemanha,Polônia,,,,1,true', `bandeira do país de nascimento: ${band}`);

  // a janela muda de tamanho sem quebrar
  for (const [w, h] of [[1100, 700], [768, 1024], [360, 640], [844, 390], [width, height]]) {
    await p.setViewportSize({ width: w, height: h }); await esp(120);
    for (const m of MODOS) { await p.evaluate(m => modo(m), m); await cabe(`${m} em ${w}x${h}`); }
  }
  // um lado só, ou a família de um meio-irmão: a caixa do alto troca a árvore, o título muda e nada passa da tela. Depois volta para a família inteira
  const inteiro = await p.evaluate(() => ({ lados: RECORTES, tit: $('#bInicio').textContent, n: PES.size }));
  ok(inteiro.lados.length === await p.evaluate(() => $$('#sRecorte option').length - 1), 'a caixa de escolha não tem todas as opções');
  for (const r of inteiro.lados) {
    await p.selectOption('#sRecorte', r); await esp(900);
    const v = await p.evaluate(() => ({ r: RECORTE, sel: $('#sRecorte').value, tit: $('#bInicio').textContent, n: PES.size, desce: (PES.get(1)?.filhos || []).length + (PES.get(1)?.irmaos || []).length, outro: [...PES.keys()].some(q => !INTEIRA.pessoas.some(x => x.nome === PES.get(q).nome)) }));
    ok(v.r === r && v.sel === r, `escolha ${r}: não ficou guardada`);
    ok(v.n > 1 && v.desce > 0 && (r[0] === 'i' ? v.outro : v.n < inteiro.n && !v.outro), `escolha ${r}: o recorte não trouxe as pessoas certas`);
    ok(v.tit && v.tit !== inteiro.tit, `escolha ${r}: o título não mudou`);
    for (const m of MODOS) { await p.evaluate(m => modo(m), m); await esp(300); await cabe(`escolha ${r}, ${m}`); ok(await p.evaluate(m => !palcoDe(JEITOS[m]).hidden && palcoDe(JEITOS[m]).childElementCount > 0, m), `escolha ${r}: a vista ${m} ficou vazia`); }
    for (const a of await p.evaluate(() => $$('#abas [data-aba]').filter(b => b.offsetWidth && b.dataset.aba !== 'arvore').map(b => b.dataset.aba))) { await p.evaluate(a => aba(a), a); await esp(150); ok(await paginaAberta(a), `escolha ${r}: a aba ${a} ficou vazia`); }
    await p.evaluate(() => { aba('arvore'); modo('arvore'); }); await esp(300);
    if (vivos.length) { await p.evaluate(() => $('#bVivos').click()); await esp(300); const t = await p.evaluate(() => $('.topo').innerText + ' ' + $$('#sRecorte option').map(o => o.textContent).join(' ') + ' ' + $('#svgArvore').textContent); ok(!vivos.some(n => t.includes(n)), `escolha ${r}: nome de gente viva à mostra com os vivos escondidos`); await p.evaluate(() => $('#bVivos').click()); await esp(200); }
    await foto('escolha-' + r);
  }
  if (inteiro.lados.length) { await p.selectOption('#sRecorte', ''); await esp(900); ok(await p.evaluate(n => !RECORTE && PES.size === n, inteiro.n), 'não voltou para a família inteira'); }
  ok(!erros.length, `erros no console: ${erros.slice(0, 4).join(' | ')}`); await c.close();
}

const b = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
try { await Promise.all(paginas.flatMap(a => TELAS.map(t => testa(b, a, t).catch(e => falhas.push(`${path.basename(a)}, ${t[0]}: parou: ${e.message.split('\n')[0]}`))))); }
finally { await b.close(); }
console.log(`${feitas} conferências em ${paginas.length} página(s) e ${TELAS.length} telas. Falhas: ${falhas.length}.`);
falhas.forEach(f => console.log(' falhou:', f));
process.exit(falhas.length ? 1 : 0);
