// Abre a página num navegador de verdade e confere se tudo funciona, na tela grande e no celular.
//
//   node testes/testa.mjs                 monta o exemplo (comum, --sem-vivos e --com-vivos) e testa os três
//   node testes/testa.mjs pagina.html     testa uma página já montada
//   node testes/testa.mjs --telas PASTA   também guarda fotos das telas
//   node testes/testa.mjs --so exemplo-mesa   só uma parte: exemplo, sem-vivos ou com-vivos, mesa ou celular, e vistas, paginas, vivos, tamanhos, lados ou tema (para rodar as partes ao mesmo tempo)
//   node testes/testa.mjs --http          abre por http://127.0.0.1 em vez do disco: um erro da página aparece com o nome e a linha, e não só como "Script error."
//
// Precisa do Playwright (npm install playwright). Se ele estiver em outra pasta, diga onde:
//   PLAYWRIGHT_DIR=/caminho/node_modules   CHROME_PATH=/caminho/do/chrome (opcional)
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), FERRA = path.dirname(AQUI), EXEMPLO = path.join(FERRA, '..', '..', 'exemplo', 'arvore', 'dados'), EXEMPLO_FOTOS = path.join(FERRA, '..', '..', 'exemplo', 'arvore', 'fotos');
const pw = process.env.PLAYWRIGHT_DIR ? createRequire(path.join(path.resolve(process.env.PLAYWRIGHT_DIR), 'x.js'))('playwright') : await import('playwright');
const { chromium } = pw.chromium ? pw : pw.default;

const args = process.argv.slice(2), it = args.indexOf('--telas'), telas = it < 0 ? null : path.resolve(args.splice(it, 2)[1]);
const is = args.indexOf('--so'), so = is < 0 ? '' : args.splice(is, 2)[1];
const ih = args.indexOf('--http'), porHttp = ih >= 0 && !!args.splice(ih, 1);
if (telas) fs.mkdirSync(telas, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'arvore-')), vivosDe = {}; process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true })); // só a pasta desta rodada
let paginas = args.map(a => path.resolve(a));
if (!paginas.length) {
  // os nomes de quem está vivo: os marcados nos arquivos e os que o monta.py tratou como vivos, em qualquer profundidade
  const nomes = new Set(), junta = x => { if (x.vivo) for (const s of [x.nome, ...(x.outros_nomes || [])]) nomes.add(s); for (const k of ['irmaos', 'pares', 'filhos', 'irmaos_e_filhos', 'outro_lado']) (x[k] || []).forEach(junta); };
  const fotosDir = fs.existsSync(EXEMPLO_FOTOS) ? EXEMPLO_FOTOS : path.join(tmp, 'fotos');
  // o exemplo, mais o botão para uma segunda árvore, que é o caso com mais botões no alto
  const dados = path.join(tmp, 'dados'), fam = path.join(dados, 'familia.json'); fs.cpSync(EXEMPLO, dados, { recursive: true });
  fs.writeFileSync(fam, JSON.stringify({ ...JSON.parse(fs.readFileSync(fam, 'utf8')), outra_arvore: { arquivo: 'outra.html', nome: 'Família de sangue' } }));
  // e um estado por onde alguém só passou: tem gente nos papéis e ninguém que nasceu lá, o que o exemplo não tem
  const muda = (a, f) => { const q = path.join(dados, a), d = JSON.parse(fs.readFileSync(q, 'utf8')); f(d); fs.writeFileSync(q, JSON.stringify(d)); };
  muda('lugares.json', d => d.lugares.push({ slug: 'salvador', nome: 'Salvador', regiao: 'Bahia', lat: -12.9714, lon: -38.5014, nota: null }));
  muda('pessoas.json', d => (d.pessoas.find(p => p.pos === 8).fatos ||= []).push({ ano: 1936, data: '02/05/1936', texto: 'Mora em Salvador.', lugar: 'salvador', docs: [] }));
  // um meio-irmão com o outro lado dele, que abre a escolha "Família de...", e, da posição 1, o que só pode aparecer com --com-vivos
  muda('pessoas.json', d => {
    const um = d.pessoas.find(p => p.pos === 1), mae = d.pessoas.find(p => p.pos === 3), outro_lado = [{ pos: 2, nome: 'Hugo Cedro', sexo: 'M', vivo: true }, { pos: 4, nome: 'Abel Cedro', sexo: 'M', anos: '1925 a 1990', nota: 'Era ferreiro.' }, { pos: 5, nome: 'Rute Peroba', sexo: 'F', anos: '1930 a 2001' }];
    (um.irmaos ||= []).push({ nome: 'Davi Sabiá Cedro', sexo: 'M', vivo: true, lado: 'mae', par: 'Hugo Cedro', outro_lado }); (mae.pares ||= []).push({ nome: 'Hugo Cedro', sexo: 'M', vivo: true });
    Object.assign(um, { nasc: '12/05/1984, em Curitiba', anos: 'nasceu em 1984', outros_nomes: ['Beija-flor Inventada'], historia: ['Marina guarda as fotos da família.'] });
  });
  for (const [a, k] of [['pessoas', 'pessoas'], ['parentes', 'parentes'], ['anotados', 'parentes']]) { const f = path.join(dados, a + '.json'); if (fs.existsSync(f)) JSON.parse(fs.readFileSync(f, 'utf8'))[k].forEach(junta); }
  for (const f of ['outra.html', 'outra-sem-vivos.html']) fs.writeFileSync(path.join(tmp, f), '<title>outra</title>');
  for (const [n, op] of [['exemplo', []], ['sem-vivos', ['--sem-vivos']], ['com-vivos', ['--com-vivos']]]) {
    const f = path.join(tmp, n + '.html'); execFileSync(process.env.PYTHON || 'python3', ['-B', path.join(FERRA, 'monta.py'), dados, fotosDir, f, ...op], { stdio: ['ignore', 'ignore', 'inherit'] });
    if (n === 'exemplo') { const d = JSON.parse(/<script type="application\/json" id="dados">([^]*?)<\/script>/.exec(fs.readFileSync(f, 'utf8'))[1]); [...d.pessoas, ...d.parentes].forEach(junta); }
    paginas.push(f); vivosDe[f] = nomes;
  }
}

if (/exemplo|sem-vivos|com-vivos/.test(so)) paginas = paginas.filter(p => so.includes(path.basename(p, '.html')));
const TELAS = [['mesa', 1440, 860], ['celular', 390, 844]].filter(t => !so || !/mesa|celular/.test(so) || so.includes(t[0])), MODOS = ['familia', 'leque', 'arvore', 'datas', 'mapa'];
const PALCO = { familia: '#palcoFamilia', leque: '#svgLeque', arvore: '#svgArvore', datas: '#palcoDatas', mapa: '#palcoMapa' };
let feitas = 0; const falhas = [];
// só esta máquina enxerga, e só as páginas em teste (e as vizinhas delas, para o botão da outra árvore)
const servidor = porHttp && await new Promise(f => { const s = http.createServer((q, r) => { const [, i, n] = decodeURIComponent(new URL(q.url, 'http://x').pathname).split('/'), arq = paginas[i] && path.join(path.dirname(paginas[i]), path.basename(n || '')); if (!arq || !arq.endsWith('.html') || !fs.existsSync(arq)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); fs.createReadStream(arq).pipe(r); }); s.listen(0, '127.0.0.1', () => f(s)); });
const enderecoDe = arq => servidor ? `http://127.0.0.1:${servidor.address().port}/${paginas.indexOf(arq)}/${encodeURIComponent(path.basename(arq))}` : pathToFileURL(arq).href;

// abre a página e só segue quando ela terminou de se montar: com o computador ocupado, um tempo fixo não basta
const pronta = async p => { for (let i = 0; i < 400; i++) { try { if (await p.evaluate(() => { try { return document.readyState === 'complete' && GENTE.size > 0 && !!estado.modo; } catch { return false; } })) return; } catch { /* ainda trocando de página */ } await p.waitForTimeout(50); } };
const abre = async (p, arq) => { await p.goto(enderecoDe(arq)); await pronta(p); };

const PARTES = ['vistas', 'paginas', 'vivos', 'tamanhos', 'lados', 'tema'], soParte = so.replace(/exemplo|sem-vivos|com-vivos/g, ''), faz = q => !PARTES.some(x => soParte.includes(x)) || soParte.includes(q); // --so exemplo-mesa-vistas. "sem-vivos" e "com-vivos" são nomes de página, não a parte "vivos"

async function testa(b, arq, [tela, width, height]) {
  if (!PARTES.slice(0, 5).some(faz)) return;
  const onde = `${path.basename(arq, '.html')}, ${tela}`, cel = tela === 'celular';
  const c = await b.newContext({ viewport: { width, height }, isMobile: cel, hasTouch: cel, reducedMotion: 'reduce', offline: !servidor }), p = await c.newPage(), erros = [];
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && erros.push(`${m.text()} (linha ${m.location().lineNumber + 1})`));
  const ok = (cond, oque) => { feitas++; if (!cond) falhas.push(`${onde}: ${oque}`); };
  const esp = ms => p.waitForTimeout(ms), foto = async n => { if (telas) await p.screenshot({ path: path.join(telas, `${path.basename(arq, '.html')}-${tela}-${n}.png`) }); };
  const quando = async (f, arg, ms = 4000) => { try { await p.waitForFunction(f, arg, { timeout: ms }); return true; } catch { return false; } }; // o computador pode estar ocupado: espera a coisa acontecer, e não um tempo fixo
  const cabe = async q => ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${q}: a página passa da largura da tela`);
  // os comandos do alto e os de baixo não encostam um no outro nem saem da tela
  const encosta = () => p.evaluate(() => {
    const bate = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, ve = s => $$(s).filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => [e.id || e.className, e.getBoundingClientRect()]);
    const l = [...ve('.titulo-p,#controles,.topo-acoes'), ...ve('#ctlVista,#abas,#zoom')], r = l.filter(([, a]) => a.left < -1 || a.right > innerWidth + 1).map(a => a[0] + ' sai da tela');
    l.forEach(([n, a], i) => l.slice(i + 1).forEach(([m, b]) => { if (bate(a, b)) r.push(n + ' em ' + m); })); return r;
  });
  const abreMostrar = async () => { await p.click('#bMostrar'); await esp(400); }, fechaMenu = async () => { await p.keyboard.press('Escape'); await esp(60); };
  const vaiAba = async a => { if (!cel || await p.evaluate(a => !!$(`#abas [data-aba=${a}]`).offsetWidth, a)) { await p.click(`#abas [data-aba=${a}]`); return; } await p.click('#bOutros'); await esp(450); await p.click(`#menuOutros [data-ir=${a}]`); await esp(400); }; // no celular, a barra tem quatro partes e as outras ficam em "Mais"
  const paginaAberta = a => p.evaluate(a => { const s = $('#aba-' + a); return !s.hidden && s.innerText.trim().length > 40; }, a);
  await abre(p, arq); await esp(900);

  const n = await p.evaluate(() => ({ pessoas: [...PES.keys()].filter(q => !FORA.has(q)), lugares: D.lugares.map(l => l.slug), docs: D.documentos.length, abas: $$('#abas [data-aba]').filter(b => !b.hidden).map(b => b.dataset.aba), aMao: $$('#abas [data-aba]').filter(b => b.offsetWidth).map(b => b.dataset.aba), sem: FAM.sem_vivos }));
  ok(n.abas.length === (await p.evaluate(() => HIST.length)) ? n.abas.length > 0 : n.abas.length >= 5, 'faltam partes na página');

  // título e botões do alto sem encostar um no outro, e abas dentro da tela
  const alto = await p.evaluate(() => {
    const r = ['#bInicio', '#controles', '.topo-acoes'].map(s => $(s)?.getBoundingClientRect()).filter(x => x && x.width), bate = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    return r.some((a, i) => r.some((b, j) => j > i && bate(a, b)));
  });
  ok(!alto, 'o título encosta nos botões'); const b0 = await encosta(); ok(!b0.length, `comandos encostados: ${b0}`);
  ok(await p.evaluate(() => $$('#abas [data-aba]').filter(b => b.offsetWidth).every(b => { const r = b.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1; })), 'uma aba ficou fora da tela');

  // o botão da segunda árvore, só quando a família tem uma
  const outra = await p.evaluate(() => { const a = $('#aOutra'); return { tem: !!FAM.outra_arvore, aparece: !!a.offsetWidth, leva: a.getAttribute('href'), rotulo: a.getAttribute('aria-label') || '' }; });
  ok(outra.tem === outra.aparece, 'o botão da outra árvore devia aparecer só quando há outra');
  if (outra.tem) {
    ok(outra.leva.endsWith('-sem-vivos.html') === n.sem && outra.rotulo.includes('Família'), 'o botão da outra árvore leva para o lugar errado');
    await p.click('#aOutra'); let foi = false; for (let i = 0; i < 200 && !foi; i++) { await esp(50); foi = await p.evaluate(() => document.readyState === 'complete' && /outra(-sem-vivos)?\.html$/.test(location.pathname)).catch(() => false); } ok(foi, 'o botão não abriu a outra árvore'); if (foi) await p.goBack(); await pronta(p); await esp(900);
  }

  const vivos = [...(vivosDe[arq] || await p.evaluate(() => [...GENTE.values()].filter(x => x.vivo).map(x => x.nome)))];
  // Diz que nome de gente viva há num texto. O primeiro nome sozinho só conta quando nenhum falecido se chamou assim, em nenhuma das formas em que os papéis o escrevem. Fica na página, para todas as conferências usarem a mesma regra
  const poeNomes = () => p.evaluate(vivos => {
    const mortos = new Set([...GENTE.values()].filter(x => !x.vivo).flatMap(x => [x.nome, ...(x.outros_nomes || []), ...(x.pos && PES.get(x.pos)?.outros_nomes || [])]).map(nm => nm.split(' ')[0])), l = [...new Set(vivos.flatMap(v => [v, ...(mortos.has(v.split(' ')[0]) ? [] : [v.split(' ')[0]])]))].filter(v => v !== 'Pessoa' && v !== 'Pessoa viva').map(v => [v, new RegExp(`(?<!\\p{L})${v}(?!\\p{L})`, 'u')]);
    window.testaVivos = t => l.filter(([, x]) => x.test(t)).map(x => x[0]);
  }, vivos);
  await poeNomes();
  if (faz('vistas')) {
  // as cinco vistas: toda pessoa abre, com o nome certo
  for (const m of MODOS) {
    await p.click(`[data-modo=${m}]`); await esp(500); await foto(m); await cabe(m);
    ok(await p.evaluate(([m, s]) => estado.modo === m && $(s).getBoundingClientRect().height > 200, [m, PALCO[m]]), `${m}: a vista não apareceu`);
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

  // a família inteira: ninguém é antepassado de si mesmo, pais e filhos batem dos dois lados, casamento também, e todo mundo abre uma ficha com o próprio nome
  const gente = await p.evaluate(async () => {
    const r = [], l = [...GENTE.values()].filter(x => !x.mesmo);
    for (const x of l) {
      const sobe = new Set(), fila = [...x.pais]; for (const q of fila) if (!sobe.has(q)) { sobe.add(q); fila.push(...paisDe(q)); }
      if (sobe.has(x.id)) r.push('laço em ' + x.id); if (x.pais.length > 2 || new Set(x.pais).size !== x.pais.length) r.push('pais de ' + x.id);
      for (const q of x.pais) if (!GENTE.has(q) || !filhosDe(q).includes(x.id)) r.push(`${q} não tem o filho ${x.id}`);
      for (const u of x.unioes) { if (u.par === x.id || u.par && !unioesDe(u.par).some(v => v.par === x.id)) r.push(`casamento de ${x.id}`); for (const f of u.filhos) if (!paisDe(f).includes(x.id)) r.push(`${f} não tem o pai ou a mãe ${x.id}`); }
      if (gerDe(x.id) === null || x.pos !== 1 && !relacaoCom(x.id) || achaRef(refDe(x.id)) !== x.id) r.push('sem lugar: ' + x.id);
      abreGente(x.id); if (painel.hidden || !$('h2', painel)?.textContent.includes(nomeDe(x.id))) r.push('ficha de ' + x.id); if (r.length > 8) break; await new Promise(f => setTimeout(f, 3));
    }
    fechaPainel(); return { r, n: l.length };
  });
  ok(gente.n >= n.pessoas.length && !gente.r.length, `parentes: ${gente.r.slice(0, 8)}`);

  // a bandeira: nunca em gente viva, nem gente viva citada como prova; a certa e a provável têm desenho diferente
  const flama = await p.evaluate(vivos => {
    const r = [], antes = estado.origem, mortos = new Set([...GENTE.values()].filter(x => !x.vivo).flatMap(x => [x.nome, ...(x.outros_nomes || []), ...(x.pos && PES.get(x.pos)?.outros_nomes || [])]).map(nm => nm.split(' ')[0])), rx = vivos.filter(v => v !== 'Pessoa viva').flatMap(v => [v, ...(mortos.has(v.split(' ')[0]) ? [] : [v.split(' ')[0]])]).map(v => new RegExp(`(?<!\\p{L})${v}(?!\\p{L})`, 'u')); let tem = 0;
    for (const j of ['bandeira', 'bolinha', 'nao']) { estado.origem = j; for (const x of GENTE.values()) {
      const o = origemDe(x.id), m = marcaOrigem(x.id, 0, 0, 100); if (x.vivo && (o || m || fichaOrigem(x.id))) r.push(`${x.id} está vivo e tem bandeira`);
      if (!!m !== (!!o && j !== 'nao')) r.push(`${x.id}: marca errada em ${j}`); if (o) { tem++; if (!o.nome || !o.porque || rx.some(q => q.test(o.porque))) r.push(`${x.id}: ${o.porque}`); }
    } }
    estado.origem = antes; for (const c of ['BA', 'PT', 'ZZZ']) if (bandeira(c) === bandeira(c, { provavel: true }) || bandeiraSVG(c, 0, 0, 8, true).outerHTML === bandeiraSVG(c, 0, 0, 8).outerHTML || bandeira(c, { redonda: true }) === bandeira(c, { redonda: false })) r.push('a certa igual à provável, ou a redonda igual à retangular: ' + c);
    const s = resumoOrigens(); if ([...s.estados, ...s.paises].some(x => x.ids.some(q => noDe(q).vivo))) r.push('gente viva na conta'); return { r, tem };
  }, vivos);
  ok(flama.tem && !flama.r.length, `bandeiras: ${flama.r.slice(0, 6)}`);
  // e nas cinco vistas a escolha do menu vale: bandeirinha, bolinha e desligada, e nunca em gente viva
  const comBandeira = await p.evaluate(() => [...GENTE.values()].find(x => origemDe(x.id) && x.pos)?.id);
  for (const m of MODOS) {
    const r = await p.evaluate(async ([m, id]) => {
      modo(m); if (m === 'familia') familia.vai(id, { ms: 0 }); await new Promise(f => setTimeout(f, 250)); const e = []; if (!$('#menuMostrar [data-origem]') || $('#linhaOrigem').hidden) e.push('a escolha da bandeira sumiu do menu');
      let feitio = ''; for (const j of ['bolinha', 'bandeira', 'nao', 'bandeira']) {
        $(`#menuMostrar [data-origem=${j}]`).click(); await new Promise(f => setTimeout(f, 450)); const l = $$('[data-bandeira]', palcoDe(atual())); if (!!l.length !== (j !== 'nao')) e.push(`${j}: ${l.length} bandeiras`); if (l.some(x => noDe(x.dataset.bandeira).vivo)) e.push(`${j}: bandeira em gente viva`);
        if ($(`#menuMostrar [data-origem=${j}]`).getAttribute('aria-pressed') !== 'true') e.push(`${j}: o menu não marca a escolha`); if (j === 'bolinha') feitio = l[0]?.outerHTML; else if (j === 'bandeira' && l.some(x => x.outerHTML === feitio)) e.push('a bandeirinha saiu igual à bolinha');
      } return e;
    }, [m, comBandeira]);
    ok(!r.length, `${m}: ${r}`);
  }

  // a imagem para salvar: abre, é grande e tem desenho, nos cinco jeitos
  for (const m of MODOS) {
    const r = await p.evaluate(async m => { modo(m); await new Promise(f => setTimeout(f, 300)); try { const x = await imagem.faz(), b = await createImageBitmap(x.arquivo), c = document.createElement('canvas'); c.width = 200; c.height = 150; const g = c.getContext('2d'); g.drawImage(b, 0, 0, 200, 150); const d = g.getImageData(0, 20, 200, 130).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 700) n++; return { tipo: x.arquivo.type, nome: x.nome, w: b.width, n }; } catch (e) { return { erro: e.message }; } }, m);
    ok(!r.erro && r.tipo === 'image/png' && r.nome.includes(`-${m}-`) && r.w >= width * 1.5 && r.n > 60, `${m}: a imagem para salvar saiu errada: ${JSON.stringify(r)}`);
  }

  // "Abrir tudo" está sempre à vista na Árvore, abre tudo num toque só e, de longe, ninguém vira caixa sem nome. "Fechar tudo" desfaz
  const tudo = await p.evaluate(async () => {
    const e = [], pausa = ms => new Promise(f => setTimeout(f, ms)), ve = s => { const r = $(s).getBoundingClientRect(); return r.width > 40 && r.left >= 0 && r.right <= innerWidth && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button') === $(s); };
    modo('arvore'); await pausa(500); arvore.tudo(false); await pausa(900); const antes = arvore.geo.size; if (!ve('#aAbrir')) e.push('o botão Abrir tudo não está à vista');
    $('#aAbrir').click(); await pausa(1100); if (arvore.temFechado()) e.push('sobrou ramo ou grupo fechado'); if (arvore.geo.size <= antes) e.push('não abriu nada'); if (!ve('#aFechar')) e.push('o botão Fechar tudo não está à vista');
    const V = arvore.vista, altos = $$('#svgArvore .nomeG').filter(x => x.style.visibility !== 'hidden').map(x => Math.round(x.getBoundingClientRect().top)); if (new Set(altos).size !== altos.length) e.push('os nomes das gerações estão um em cima do outro');
    V.vai(V.x, V.y, .2, 0); await pausa(150); const mudos = $$('#svgArvore :is(.cel:not(.vaga), .deLado)').filter(c => !$$('.longeT, .txt', c).some(q => q.textContent.trim() && getComputedStyle(q).display !== 'none')).length; if (mudos) e.push(`${mudos} cartões sem nome de longe`);
    $('#aFechar').click(); await pausa(1100); if (arvore.geo.size > antes) e.push('Fechar tudo não fechou'); return e;
  });
  ok(!tudo.length, `abrir tudo: ${tudo}`);

  // as chaves de pistas e irmãos
  await p.evaluate(() => $('[data-modo=arvore]').click()); await esp(300);
  const chaves = await p.evaluate(() => { const c = () => $('#svgArvore').querySelectorAll('.cel').length, a = estado.pistas, i = estado.irmaos, n0 = c(); $('#bPistas').click(); const x = estado.pistas !== a; const n1 = c(); $('#bPistas').click(); $('#bIrmaos').click(); const y = estado.irmaos !== i; $('#bIrmaos').click(); return [x, y, n0, n1, c()]; });
  ok(chaves[0] && chaves[1], 'as chaves de pistas e irmãos não mudaram');
  const temPista = await p.evaluate(() => [...PES.keys()].some(q => ePista(q))); await esp(300);
  if (temPista) ok(chaves[3] < chaves[2] || chaves[4] >= chaves[2], 'esconder as pistas não tirou ninguém da árvore');

  // cada vista diz onde está cada pessoa, e é daí que sai o voo de uma para a outra. No mapa, nunca alguém vivo
  for (const m of MODOS) if (m !== 'mapa' || n.lugares.length) {
    const r = await p.evaluate(async m => { modo(m); await new Promise(f => setTimeout(f, 400)); const l = [...atual().pontos()]; return { n: l.length, ruins: l.filter(([id, q]) => !noDe(id) || ![q.x, q.y, q.w, q.h].every(Number.isFinite) || q.w <= 0 || q.h <= 0 || q.x > innerWidth || q.y > innerHeight || q.x + q.w < 0 || q.y + q.h < 0 || m === 'mapa' && omite(noDe(id))).map(x => x[0]) }; }, m);
    ok(r.n && !r.ruins.length, `${m}: os lugares das pessoas para o voo: ${JSON.stringify(r)}`);
  }

  // a Família: um toque põe a pessoa no meio, outro abre a ficha dela, e o teclado volta
  await p.evaluate(() => { fechaPainel(); modo('familia'); familia.vai('p1', { ms: 0 }); }); await esp(250);
  const pai = await p.evaluate(() => $('#palcoFamilia .pais [data-quem]')?.dataset.quem);
  ok(await p.evaluate(sem => { const l = $$('#palcoFamilia [data-anota]').length; return sem ? !l && !adicionar : l > 0; }, n.sem), n.sem ? 'na versão sem os vivos não se anota ninguém' : 'a Família não convida a pôr quem falta');
  if (pai) {
    const vaiPai = async () => { await p.click(`#palcoFamilia .pais [data-quem="${pai}"]`); return quando(id => familia.foco === id && $('.cx.foco', familia.palco)?.dataset.de === id, pai); };
    ok(await vaiPai() && await p.evaluate(() => painel.hidden), 'familia: o toque não pôs a pessoa no meio');
    await p.click('#palcoFamilia .cx.foco .cp'); ok(await quando(id => !painel.hidden && $('h2', painel).textContent.includes(nomeDe(id)), pai), 'familia: o segundo toque não abriu a ficha');
    await p.keyboard.press('Escape'); await p.keyboard.press('Alt+ArrowLeft'); ok(await quando(() => familia.foco === 'p1' && painel.hidden), 'familia: Alt e seta não voltou');
    await vaiPai(); await p.keyboard.press('Backspace'); ok(await quando(() => familia.foco === 'p1'), 'familia: Backspace não voltou');
  }
  // qualquer pessoa pode ir para o meio, com os pais e os filhos dela em volta
  const meio = await p.evaluate(async () => {
    const r = []; for (const x of [...GENTE.values()].filter(x => !x.mesmo && (x.nivel !== 'pista' || estado.pistas))) {
      familia.vai(x.id, { ms: 0 }); const c = $('.cx.foco', familia.palco), t = new Set($$('[data-de]', familia.palco).map(e => e.dataset.de)); if (c?.dataset.de !== x.id || !c.textContent.includes(nomeDe(x.id))) r.push(x.id);
      else if ([...paisDe(x.id)].some(q => GENTE.get(q).nivel !== 'pista' && !t.has(q))) r.push('sem os pais: ' + x.id); if (r.length > 6) break; await new Promise(f => setTimeout(f, 3));
    } familia.vai('p1', { ms: 0 }); return r;
  });
  ok(!meio.length, `familia: ${meio}`);

  // o leque: as setas andam, Enter abre, a pergunta de quem falta fica de pé, e a porcentagem volta com o zoom
  await p.evaluate(() => { modo('leque'); }); await esp(350); await p.evaluate(() => { leque.vista.tocado = false; leque.cabe(0); });
  if (!cel) {
  await p.evaluate(() => $('#svgLeque .cel[data-pos="1"]').focus()); await p.keyboard.press('ArrowUp'); const subiu = await p.evaluate(() => +document.activeElement.dataset.pos); ok(subiu === 2 || subiu === 3, `leque: a seta para cima foi para ${subiu}`);
  await p.keyboard.press('Enter'); ok(await quando(q => !painel.hidden && (estado.sel === q || estado.falta === q), subiu), 'leque: Enter não abriu'); await p.keyboard.press('Escape');
  }
  const leq = await p.evaluate(async () => {
    const r = [], espera = ms => new Promise(f => setTimeout(f, ms)), f = [...leque.C.values()].find(c => c.tipo === 'falta');
    if (f) {
      const olha = q => { if (painel.hidden || !/^(Os pais|O pai|A mãe) de /.test($('h2', painel).textContent) || !painel.innerText.includes('Falta descobrir')) r.push('a pergunta de quem falta: ' + q); }; abreFalta(f.pos, !!f.dois); olha('não abriu'); refaz(); olha('sumiu quando a página se refez');
      if (!!$('[data-poe]', painel) === !!FAM.sem_vivos) r.push('o botão de pôr quem falta'); fechaPainel();
    }
    const q = [...PES.keys()].filter(q => !FORA.has(q)).at(-1); leque.cabe(0); await espera(120); abrePessoa(q); await espera(500); fechaPainel(); await espera(1000);
    const V = leque.vista, diz = Math.round(V.k / (V.cem || 1) * 100) + '%'; if ($('#zNum').textContent !== diz) r.push(`porcentagem ${$('#zNum').textContent}, e o zoom é ${diz}`); return r;
  });
  ok(!leq.length, `leque: ${leq}`);

  // a árvore: nenhum cartão em cima de outro, nenhuma linha por dentro de um cartão, fechada ou toda aberta
  const arv = await p.evaluate(async () => {
    const r = [], espera = ms => new Promise(f => setTimeout(f, ms)), A = arvore; modo('arvore'); await espera(400);
    const olha = t => {
      const l = [...A.geo.values()].filter(q => q.w && q.tipo !== 'rot'); if (!l.length) r.push(t + ': vazia');
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 1 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 - 1) r.push(`${t}: ${a.ch} em cima de ${b.ch}`); }
      for (const [ch, x] of A.riscos) { if (!(x.e instanceof SVGPathElement)) continue; const n = x.e.getTotalLength(); for (let s = 4; s < n - 4; s += 6) { const p = x.e.getPointAtLength(s), q = l.find(q => q.tipo !== 'grupo' && Math.abs(p.x - q.x) < q.w / 2 - 3 && Math.abs(p.y - q.y) < q.h / 2 - 3); if (q) { r.push(`${t}: a linha ${ch} passa em ${q.ch}`); break; } } }
      if (/NaN|undefined/.test(A.svg.innerHTML)) r.push(t + ': conta errada no desenho'); if ($$('[tabindex="0"]', A.svg).length !== 1) r.push(t + ': o Tab devia parar numa pessoa só');
    };
    olha('como abre'); A.tudo(true); await espera(500); olha('tudo aberto'); const tx = $$('text', A.svg).map(e => e.textContent); A.tudo(false); await espera(500); olha('tudo fechado'); return { r, tx };
  });
  ok(!arv.r.length, `arvore: ${arv.r.slice(0, 5).join('; ')}`);
  if (path.basename(arq) === 'exemplo.html') ok(arv.tx.includes('2º casamento, 1908') && arv.tx.includes('1ª união'), 'arvore: quem casou duas vezes não diz qual casamento é');

  // Tocar os anos: anda nas Datas e no Mapa, com o mesmo relógio, para com Escape e para quando se sai da vista
  for (const [m, b] of [['datas', '#palcoDatas .dt-toca'], ['mapa', '#palcoMapa .mPlay']]) if (m === 'datas' || n.lugares.length) {
    await p.evaluate(m => { fechaPainel(); modo(m); }, m); await esp(450); const a = await p.evaluate(() => anos.ano); await p.click(b); ok(await quando(a => anos.tocando && Math.round(anos.ano) !== Math.round(a), a), `${m}: tocar os anos não andou`);
    if (m === 'datas') { await p.keyboard.press('Escape'); ok(await quando(() => !anos.tocando), 'datas: Escape não parou os anos'); await p.click(b); await quando(() => anos.tocando); }
    if (m === 'mapa') { // ano por ano, até o fim
      const antes = erros.length, mudo = await p.evaluate(async () => {
        let mudo = 0; const a = [...PES.values()].flatMap(x => x.fatos || []).map(f => f.ano).filter(Boolean), z = Math.max(...a);
        while (anos.ano < z && anos.tocando) { anos.poe(Math.max(Math.min(...a), anos.ano + 2)); await new Promise(f => requestAnimationFrame(f)); if ($$('#palcoMapa .mRoda').some(e => /pessoa/.test(e.getAttribute('aria-label'))) && /Ninguém ainda/.test($('#palcoMapa').innerText)) mudo = mudo || Math.round(anos.ano); } return mudo;
      });
      ok(erros.length === antes, `mapa: passar os anos deu erro: ${erros[antes]}`); ok(!mudo, `mapa: em ${mudo} já há gente contada, e a frase diz "Ninguém ainda"`);
    }
    ok(await p.evaluate(async () => { modo('leque'); await new Promise(f => setTimeout(f, 60)); return !anos.tocando; }), `${m}: os anos continuaram andando fora da vista`);
  }

  // a ficha: o selo leva a "Como sabemos", e quem é irmão de quem começa a árvore não é tio de ninguém
  const fic = await p.evaluate(async () => {
    const r = [], q = [...PES.keys()].find(q => q > 1 && !VIVOS.has(q) && !FORA.has(q)); if (q) { abrePessoa(q); const b = $('[data-sabe]', painel); b?.click(); await new Promise(f => setTimeout(f, 120)); const h = $$('h3', painel).find(h => h.textContent === 'Como sabemos'), a = h?.getBoundingClientRect(), z = painel.getBoundingClientRect(); if (!b || !h || a.top < z.top - 2 || a.top > innerHeight) r.push('o selo não levou a "Como sabemos"'); }
    abrePessoa(1); for (const id of irmaosDo(1).map(x => x.id)) if (/\bti[oa]\b/i.test(relacaoCom(id))) r.push(`${id}: ${relacaoCom(id)}`); fechaPainel();
    const d = D.documentos.find(d => !foto(d) && d.transcricao); if (d) { vaiDoc(d.slug); if (!visor.innerText.replace(/\s+/g, ' ').toLowerCase().includes(d.transcricao.replace(/\s+/g, ' ').slice(0, 30).toLowerCase())) r.push('documento sem foto não mostra a transcrição'); visor.close(); } return r;
  });
  ok(!fic.length, `ficha: ${fic}`);
  // no celular a ficha tem três alturas, e o dedo a leva de uma para a outra
  if (cel) {
    await p.evaluate(() => { modo('leque'); abrePessoa(1); }); await esp(300); let marcado = ''; const alturas = [await p.evaluate(() => painel.dataset.altura)];
    const puxa = async dy => { const y = await p.evaluate(() => painel.getBoundingClientRect().top + 60); await p.mouse.move(195, y); await p.mouse.down(); const passos = Math.ceil(Math.abs(dy) / 5); for (let k = 1; k <= passos; k++) await p.mouse.move(195, y + dy * k / passos); await esp(120); await p.mouse.up(); await esp(500); alturas.push(await p.evaluate(() => painel.hidden ? 'fechada' : painel.dataset.altura)); marcado += await p.evaluate(() => getSelection().toString()); };
    await puxa(-300); await puxa(330); await puxa(260); /* sem passar do alto: dali em diante, o dedo rola o texto da ficha */ ok(alturas.join() === 'metade,inteira,metade,espiada', `ficha no celular: ${alturas}`); ok(!marcado, `ficha no celular: puxar marcou o texto "${marcado}"`); await p.evaluate(() => fechaPainel());
  }

  // a página volta como estava: a mesma vista, com a mesma pessoa no meio
  if (pai) { await p.evaluate(id => { modo('familia'); familia.vai(id, { ms: 0 }); }, pai); await abre(p, arq); await esp(700); ok(await quando(id => estado.modo === 'familia' && familia.foco === id, pai), 'familia: ao abrir de novo, a pessoa do meio se perdeu'); await poeNomes(); }

  // a Árvore, com tudo aberto: cada um na faixa da geração dele, o pai sempre à esquerda e o nome da geração sem cair em cima de ninguém. Também com segundo casamento, meio-irmão, tio e primo a mais
  const faixas = await p.evaluate(async () => {
    const r = [], espera = ms => new Promise(f => setTimeout(f, ms)), A = arvore, V = A.vista, ordem = () => ['p4', 'p5', 'p2', 'p3', 'p6', 'p7'].filter(q => A.geo.has(q)).sort((a, b) => A.geo.get(a).x - A.geo.get(b).x).join();
    const olha = t => { for (const q of A.geo.values()) { const id = q.id || q.pos && 'p' + q.pos, l = id && q.w && q.tipo !== 'falta' && A.linhasG.find(l => { const f = A.geo.get('b' + l.g); return q.y > f.x && q.y < f.y; }); if (id && q.w && q.tipo !== 'falta' && l?.g !== gerDe(id) + 1) r.push(`${t}: ${id} está na faixa errada`); } };
    fechaPainel(); modo('arvore'); A.tudo(true); await espera(700); olha('tudo aberto'); const antes = ordem();
    const toca = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, caixas = s => $$(s, A.svg).map(e => [e.textContent, e.getBoundingClientRect(), getComputedStyle(e)]).filter(([, q, c]) => q.width && c.visibility !== 'hidden' && +c.opacity > .05 && c.display !== 'none');
    for (const k of [.34, .8]) for (const id of ['p1', 'p4', 'p7']) { const g = A.geo.get(id), l = areaLivre(innerWidth, innerHeight); if (!g) continue; V.vai((l.l + l.r) / 2 - g.x * k, (l.t + l.b) / 2 - g.y * k, k, 0); await espera(280); const gs = caixas('.nomeG text,text.nomeG'), ts = caixas('.cel text,.deLado text,.pilula text,.anoC text').filter(x => !x[2].display.includes('none')); for (const a of gs) { const b = ts.find(b => toca(a[1], b[1])); if (b) r.push(`${a[0]} em cima de ${b[0]}, com ${k} de zoom`); } }
    if (GENTE.has('p2') && !FAM.sem_vivos) {
      const f = (nome, sexo, x) => ({ nome, sexo, slug: nome.toLowerCase().replace(/ /g, '-'), anos: '1930 a 1990', nivel: 'familia', ...x });
      religa([f('Vera Outra', 'F', { casou_com: [{ com: 'p2' }] }), f('Nina Meia', 'F', { filho_de: ['p2', 'vera-outra'] }), f('Raul Tio', 'M', { filho_de: ['p4', 'p5'] }), f('Lino Primo', 'M', { filho_de: ['raul-tio', '?'] })]); await espera(500); A.tudo(true); await espera(700);
      if (!GENTE.has('n:nina-meia')) r.push('a meia-irmã de teste não entrou'); olha('com meia-irmã'); if (ordem() !== antes) r.push(`a ordem mudou de ${antes} para ${ordem()}`); religa([]); await espera(300);
    }
    A.tudo(false); return r;
  });
  ok(!faixas.length, `arvore: ${faixas.slice(0, 5).join('; ')}`);
  // e a imagem leva esse nome inteiro, também quando a vista se refaz para sair sem os vivos
  const cortados = await p.evaluate(async () => { modo('arvore'); const V = arvore.vista, k = V.k * .8; await new Promise(f => setTimeout(f, 300)); V.vai(V.x + 170, V.y + innerHeight * .45, k, 0); refaz(); const g = arvore.g.getBoundingClientRect().left, l = $$('.nomeG', arvore.svg).filter(e => e.style.visibility !== 'hidden'); V.tocado = false; const r = [l.length, l.filter(e => e.getBoundingClientRect().left < g - 1).map(e => e.textContent)]; arvore.cabe(0); return r; }); // uma geração fora da tela é o caso difícil: o nome dela existe, escondido, sem lugar
  ok(cortados[0] && !cortados[1].length, `arvore: na imagem, o nome das gerações sai cortado: ${cortados}`);

  // a Família de quem casou mais de uma vez: qual foi o primeiro, quem entrou por casamento sem a cor do ramo, e os filhos no meio do casal
  const uniao = await p.evaluate(async () => {
    const n = [...GENTE.values()].find(x => !x.mesmo && x.unioes.filter(u => u.par && u.filhos.length).length > 1); if (!n) return []; modo('familia'); familia.vai(n.id, { ms: 0 }); await new Promise(f => setTimeout(f, 350)); const r = [], l = $$('#palcoFamilia .un'), rot = l.map(e => $('.rotU', e)?.textContent || 'sem nome'), meio = q => (Math.min(...q.map(e => e.getBoundingClientRect().left)) + Math.max(...q.map(e => e.getBoundingClientRect().right))) / 2;
    if (!/^1[ºª]/.test(rot[0]) || !/^2[ºª]/.test(rot[1])) r.push(`os casamentos não dizem a ordem: ${rot}`); if (!celular()) for (const e of l) { const c = $$('.filhos .filho', e), par = $('.cx.par', e); if (c.length && par && Math.abs(meio(c) - meio([par])) > 2) r.push(`os filhos fora do meio do casal, por ${Math.round(meio(c) - meio([par]))} pontos`); }
    familia.vai('p1', { ms: 0 }); return r;
  });
  ok(!uniao.length, `familia: ${uniao}`);

  // a ficha nunca oferece a vista que já está aberta, também para quem não é antepassado. Rolada, o nome sobe para o alto dela
  const ver = await p.evaluate(async modos => {
    const r = [], tio = [...GENTE.values()].find(x => !x.pos && !x.mesmo && !x.vivo)?.id, espera = ms => new Promise(f => setTimeout(f, ms)), onde = { mapa: 'lugar' };
    for (const id of ['p2', tio].filter(Boolean)) { modo('familia'); abreGente(id); for (const m of modos) { modo(m); await espera(60); const l = $$('.acoesF [data-ver]', painel).map(b => b.dataset.ver); if (l.includes(m)) r.push(`${m}: a ficha de ${id} oferece a vista em que já se está`); if (!l.length) r.push(`${m}: a ficha de ${id} não oferece outra vista`); } }
    const q = [...PES.keys()].find(q => q > 1 && !VIVOS.has(q) && !FORA.has(q)); if (q) { modo('leque'); abrePessoa(q); if (celular()) $('[data-alca]', painel).click(); await espera(60); const o = $('.rolo', painel); if (o.scrollHeight > o.clientHeight + 140) { o.scrollTop = 140; for (let i = 0; i < 25 && !$('.pnome', painel).textContent.includes(nome(q).split(' ')[0]); i++) await espera(60); if (!$('.pnome', painel).textContent.includes(nome(q).split(' ')[0])) r.push('rolada, a ficha ficou sem o nome'); } }
    fechaPainel(); return r;
  }, MODOS);
  ok(!ver.length, `ficha: ${ver.slice(0, 4)}`);
  // fechar a ficha de um irmão com Esc devolve o foco a ele, e não ao antepassado mais perto
  if (!cel) {
    const irmao = await p.evaluate(async () => { modo('arvore'); arvore.tudo(true); await new Promise(f => setTimeout(f, 700)); const e = $$('#svgArvore .deLado').find(e => { const r = e.getBoundingClientRect(); return r.left > 60 && r.right < innerWidth - 60 && r.top > 120 && r.bottom < innerHeight - 120; }); if (!e) return null; e.focus(); return e.dataset.irm; });
    ok(irmao, 'arvore: com tudo aberto, nenhum parente de lado à vista'); if (irmao) { await p.keyboard.press('Enter'); const abriu = await quando(() => !painel.hidden); await p.keyboard.press('Escape'); await esp(200); ok(abriu && await p.evaluate(id => painel.hidden && document.activeElement?.closest('[data-irm]')?.dataset.irm === id, irmao), 'arvore: o foco não voltou ao irmão cuja ficha se fechou'); }
    await p.evaluate(() => arvore.tudo(false));
  }

  // Datas: a conta de quem vivia, o texto "1870 a 1950" de quem não tem outra data, e o passeio dos anos sem o botão fugir da mão
  const dat = await p.evaluate(async () => {
    const r = [], espera = ms => new Promise(f => setTimeout(f, ms)), C = datas.confere(), HOJE = new Date().getFullYear(); modo('datas'); await espera(300);
    for (const n of GENTE.values()) for (const u of n.unioes) if (n.pos && !n.mesmo && !n.vivo && n.nivel !== 'pista' && u.casados && u.ano && !/\bse for\b|prov[áa]vel|talvez|pode ser/i.test(u.texto || '')) { const a = Math.max(u.ano - 10, (n.nasc?.ano || +(/\d{4}/.exec(n.anos || '') || [])[0] || 0)); if (a <= u.ano && !C.conta(a).c.includes(n.pos)) r.push(`${n.id} casou em ${u.ano} e não conta como vivo em ${a}`); }
    const so = datas.leAnos?.({ anos: '1870 a 1950' }) || {}; if (so.nasc?.ano !== 1870 || so.morte?.ano !== 1950) r.push('"1870 a 1950" não virou nascimento e morte');
    const pr = [...PES.values()].find(x => !VIVOS.has(x.pos) && !FORA.has(x.pos) && x.pos > 7 && !x.mesmo_que); if (pr) { const era = [pr.anos, pr.nasc, pr.morte, pr.fatos], g = noDe('p' + pr.pos), eraG = [g.anos, g.nasc, g.morte]; Object.assign(pr, { anos: '1870 a 1950', nasc: null, morte: null, fatos: [] }); Object.assign(g, { anos: '1870 a 1950', nasc: null, morte: null }); abrePessoa(pr.pos); const t = $('.vidaP', painel)?.textContent || ''; if (!/1870/.test(t) || !/1950/.test(t)) r.push('a linha da vida da ficha não mostra quem só tem "1870 a 1950"'); fechaPainel(); [pr.anos, pr.nasc, pr.morte, pr.fatos] = era; [g.anos, g.nasc, g.morte] = eraG; }
    for (const [m, s] of [['datas', '#palcoDatas .dt-toca'], ['mapa', '#palcoMapa .mPlay']]) if (m === 'datas' || D.lugares.length) {
      modo(m); await espera(400); const b = $(s), a = b.getBoundingClientRect(); let ritmo = null; const era = anos.toca; anos.toca = q => { ritmo = q; return era.call(anos, q); }; b.click(); await espera(700); const d = b.getBoundingClientRect(); anos.pausa(); anos.toca = era;
      if (Math.abs(a.x - d.x) > 2 || Math.abs(a.y - d.y) > 2) r.push(`${m}: ao tocar, o botão foi de ${Math.round(a.x)},${Math.round(a.y)} para ${Math.round(d.x)},${Math.round(d.y)}`);
      if (m === 'datas') { let s = 0; if (ritmo) for (let y = ritmo.de; y <= HOJE; y += .1) s += ritmo.seg(y + .5) * .1; if (s < 15 || s > 46) r.push(`o passeio inteiro leva ${Math.round(s)} segundos`); }
    }
    return r;
  });
  ok(!dat.length, `datas: ${dat.slice(0, 5).join('; ')}`);
  // quem só tem o resumo: a dúvida da data está nele. Nascimento, se é "cerca de", morte e limite da morte
  const duvida = (await p.evaluate(() => ['cerca de 1859 a 1921', 'cerca de 1859, morreu antes de 1921', 'nasceu em 1859, morreu por volta de 1921', 'batizada por volta de 1859, morreu antes de 1921', 'batizada em 1859, morreu em 1921'].map((anos, i) => {
    const v = datas.confere().vidaDaGente({ id: `teste${i}`, nome: 'Rita Teste', nivel: 'certo', anos }), a = t => t == null ? '-' : Math.floor(t); return [a(v.nasc), v.nascTipo === 'cerca', a(v.morte), a(v.alto)].join(' ');
  }))).join(', ');
  ok(duvida === '1859 true 1921 -, 1859 true - 1921, 1859 false 1921 -, 1859 true - 1921, - false 1921 -', `datas: o resumo do irmão foi lido errado: ${duvida}`);
  // morte com "antes de", "entre" ou "depois de" e o ano preenchido é um limite, e não a morte certa
  const limMorte = await p.evaluate(() => {
    const { vidaDe, frase } = datas.confere(), a = t => t == null ? '-' : Math.floor(t), l = [], ditos = [];
    for (const [i, [ano, texto]] of [[1921, 'antes de 1921'], [1921, 'foi sepultada antes de 1921'], [1921, 'entre 1910 e 1921'], [1915, 'depois de 1915'], [1921, '1921']].entries()) {
      const pos = 999901 + i; PES.set(pos, { pos, nome: 'Simão Teste', nasc: { ano: 1859, texto: '1859' }, morte: { ano, texto } }); try { const v = vidaDe(pos); l.push([a(v.morte), a(v.baixo), a(v.alto)].join(' ')); ditos.push(frase(v, false)); } finally { PES.delete(pos); }
    }
    return { l: l.join(', '), ditos };
  });
  ok(limMorte.l === '- - 1921, - - 1921, - 1910 1921, - 1915 -, 1921 - -', `datas: morte com limite foi lida errado: ${limMorte.l}`);
  ok(/1921 já tinha morrido/.test(limMorte.ditos[0]) && /1910/.test(limMorte.ditos[2]) && /1921/.test(limMorte.ditos[2]) && /1915/.test(limMorte.ditos[3]), `datas: a frase não diz o limite da morte: ${limMorte.ditos.join(' | ')}`);
  // com --com-vivos, quem está vivo tem a ficha inteira e conta como vivo hoje. Com "Esconder vivos", volta a ter só o nome trocado e a família
  if (await p.evaluate(() => !!FAM.com_vivos)) {
    const inteira = await p.evaluate(() => {
      const { vidaDe, noAno, vidaDaGente } = datas.confere(), hoje = new Date().getFullYear(), v = [...VIVOS], r = [], olha = () => { abrePessoa(1); const t = painel.innerText; fechaPainel(); return t; };
      if (!v.length || !v.every(q => noAno(vidaDe(q), hoje) === 'certo')) r.push('quem vive não conta como vivo hoje'); if (Math.floor(vidaDe(1).nasc) !== 1984 || noAno(vidaDe(1), 1983) || noAno(vidaDe(1), 1990) !== 'certo') r.push('a vida não começa no nascimento');
      if (!/1984/.test(olha()) || !/guarda as fotos/.test(olha()) || anosDe('p1') !== 'nasceu em 1984') r.push('a ficha não tem os dados'); if (![...GENTE.values()].filter(n => n.vivo && !n.semNoticia).every(n => noAno(vidaDaGente(n), hoje) === 'certo')) r.push('parente vivo não conta hoje');
      $('#bVivos').click(); if (/1984|guarda as fotos|Beija-flor/.test(olha()) || anosDe('p1') !== 'viva' || noDe('p1').nasc || !vidaDe(1).vivo || docsDe(1).length) r.push('com os vivos escondidos, os dados continuam na tela'); $('#bVivos').click(); return r;
    }); ok(!inteira.length, `com-vivos: ${inteira}`);
  }
  // o país escrito em "nasc" manda no lugar: a Pomerânia, hoje, é na Polônia
  const pais = await p.evaluate(() => { const x = [...GENTE.values()].find(x => x.pos > 3 && !x.vivo && !x.mesmo && x.nivel !== 'pista' && !x.origem && !(PES.get(x.pos).fatos || []).some(f => /^(?:Nasce|É batizad)/.test(f.texto))), era = x.nasc, d = n => { x.nasc = n; document.dispatchEvent(new Event('gente')); return origemDe(x.id)?.codigo; }, r = [d({ texto: '1844, em Trento, Itália' }), d({ texto: '1830, em Pomerânia', pais: 'Polônia' }), d({ texto: '1830, no Recife', pais: 'Portugal' })]; x.nasc = era; document.dispatchEvent(new Event('gente')); return r.join(); });
  ok(pais === 'IT,PL,PT', `país de nascimento: ${pais}`);

  // Mapa: a bandeira traz o mesmo número do Resumo, os estados e os países de fora aparecem ao abrir, e trocar a bandeira não tira o Brasil da tela
  if (n.lugares.length) {
    const map = await p.evaluate(async () => {
      const r = [], espera = ms => new Promise(f => setTimeout(f, ms)), s = resumoOrigens(), M = mapa.vista; modo('leque'); modo('mapa'); mapa.vista.tocado = false; mapa.cabe(0); await espera(500);
      for (const x of [...s.estados, ...s.paises]) { const b = $(`#palcoMapa .mLins [data-vai="${CSS.escape(x.nome)}"] em`); if (b && b.textContent !== String(x.total)) r.push(`${x.nome} tem ${b.textContent} no Mapa e ${x.total} no Resumo`); }
      const L = areaLivre(innerWidth, innerHeight), rodas = $$('#palcoMapa .mRoda').filter(e => s.estados.some(x => x.nome === e.dataset.r)).map(e => [e.dataset.r, e.getBoundingClientRect()]); if (s.estados.some(x => x.codigo !== 'BR') && !rodas.length) r.push('nenhum estado no mapa'); for (const [q, b] of rodas) if (b.width && (b.left < L.l - 2 || b.right > L.r + 2 || b.top < L.t - 2 || b.bottom > L.b + 2)) r.push(`${q} fica fora da tela ao abrir`);
      for (const x of s.paises) { const e = $(`#palcoMapa .mBe[data-r="${CSS.escape(x.nome)}"]`); if (e && (e.inert || !e.offsetWidth)) r.push(`${x.nome} não aparece na beira do mapa`); }
      const antes = [M.x, M.y], era = estado.origem; estado.origem = 'bolinha'; refaz(); await espera(250); if (Math.hypot(M.x - antes[0], M.y - antes[1]) > 40) r.push('trocar a bandeira tirou o mapa do lugar'); estado.origem = era; refaz();
      const v = [...PES.values()].find(x => x.vivo && !x.sem_noticia)?.pos; if (v && oculto(v)) { abrePessoa(v); await espera(200); if (/não tem lugar nos papéis/.test($('#palcoMapa').textContent)) r.push('de quem está vivo, o mapa diz que não tem lugar'); fechaPainel(); } return r;
    });
    ok(!map.length, `mapa: ${map.slice(0, 5).join('; ')}`);
  }

  // quem está no meio da Família continua sendo a pessoa da vez nas outras vistas, sem a ficha abrir
  const vez = await p.evaluate(async () => { const r = [], q = [...PES.keys()].filter(q => q > 3 && !FORA.has(q) && !ePista(q) && !ePonteiro(q))[1]; if (!q) return r; for (const m of ['leque', 'arvore']) { fechaPainel(); modo('familia'); familia.vai('p' + q, { ms: 0 }); modo(m); await new Promise(f => setTimeout(f, 500)); const e = $(`.cel[data-pos="${q}"]`, palcoDe(atual())), b = e?.getBoundingClientRect(); if (!b || b.right < 20 || b.left > innerWidth - 20 || b.bottom < 60 || b.top > innerHeight - 60) r.push(`${m}: a pessoa da vez não está à vista`); if (!painel.hidden) r.push(`${m}: a ficha abriu sozinha`); } familia.vai('p1', { ms: 0 }); return r; });
  ok(!vez.length, `familia: ${vez}`);
  // o "Árvore" de baixo leva à vista Árvore quando já se está nessa parte
  await p.evaluate(() => modo('leque')); await p.click('#abas [data-aba=arvore]'); ok(await p.evaluate(() => estado.modo === 'arvore'), 'o botão Árvore de baixo não levou à Árvore');

  // o Voltar do celular fecha uma coisa por vez, e só sai da página quando não há mais nada aberto
  await p.evaluate(async () => { modo('leque'); const l = [...GENTE.values()].filter(x => !x.mesmo).slice(0, 40); for (let i = 0; i < 130; i++) { abreGente(l[i % l.length].id); await new Promise(f => setTimeout(f, 0)); } }); const fundo = await p.evaluate(() => history.state?.camada || 0); ok(fundo > 5 && fundo < 50, `voltar: ${fundo} passos no histórico, e o navegador guarda 50`); await p.evaluate(() => fechaPainel()); await esp(11000); // o navegador só aceita uns cem passos em dez segundos, e só guarda os últimos. Passar disso não pode desligar o Voltar
  const volta = async (nome, abre, aberto) => { await p.evaluate(abre); await esp(250); const a = await p.evaluate(`(${aberto})()`), u = p.url(); await p.evaluate(() => history.back()); const f = await quando(new Function(`return !(${aberto})()`), null, 1500); ok(a && f && p.url() === u, `voltar: ${nome}${!a ? ' não abriu' : ' continuou na tela'}`); await esp(120); };
  await p.evaluate(() => { fechaPainel(); modo('leque'); }); await esp(300);
  await volta('a ficha', () => abrePessoa(2), '() => !painel.hidden'); await volta('a busca', () => abreBusca(), '() => busca.open'); await volta('compartilhar', () => imagem.abre({}), '() => $("#folhaI").open && !$("#folhaI").classList.contains("saindo")'); await volta('uma página', () => aba('resumo'), '() => estado.aba !== "arvore"');
  if (n.docs) { await p.evaluate(() => abrePessoa(2)); await esp(200); await volta('o documento', () => vaiDoc(D.documentos[0].slug), '() => visor.open'); ok(await p.evaluate(() => !painel.hidden), 'voltar do documento fechou também a ficha que estava atrás'); await p.evaluate(() => fechaPainel()); await esp(150); }

  }
  if (faz('paginas')) {
  // as abas e os botões dentro delas
  for (const a of n.abas) if (a !== 'arvore') {
    await vaiAba(a); await esp(150); await foto(a); await cabe(a); ok(await paginaAberta(a), `${a}: página vazia`);
    const total = await p.evaluate(a => $$(`#aba-${a} :is([data-abre],[data-doc],[data-lugar],[data-hist],[data-irm],[data-duvida],[data-ir])`).length, a), pula = Math.max(1, Math.floor(total / 25));
    for (let i = 0; i < total; i += pula) {
      const r = await p.evaluate(async ([a, i]) => {
        if (visor.open) visor.close(); if (estado.aba !== a) aba(a); const e = $$(`#aba-${a} :is([data-abre],[data-doc],[data-lugar],[data-hist],[data-irm],[data-duvida],[data-ir])`)[i]; if (!e) return true;
        e.click(); await new Promise(f => setTimeout(f, 20)); const d = e.dataset;
        return d.doc ? visor.open : d.hist ? estado.aba === 'historias' : d.duvida ? estado.aba === 'duvidas' : d.ir ? estado.aba === (d.ir === 'datas' ? 'arvore' : d.ir) : estado.aba === (d.lugar ? 'arvore' : a) && !painel.hidden; // a ficha abre por cima da página, e a leitura fica onde estava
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

  // o resumo também se copia, e os cartões dele abrem a pessoa
  const res = await p.evaluate(async () => {
    aba('resumo'); const r = [], espera = ms => new Promise(x => setTimeout(x, ms)); let foi = null; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => { foi = t; } } });
    const b = $('[data-copia-resumo]'); b?.click(); await espera(30); if (!foi || foi.length < 60 || /\[\[|undefined|NaN|\[object/.test(foi)) r.push('copiar'); delete navigator.clipboard;
    for (let i = 0; i < $$('.rsM button[data-g]').length; i++) { aba('resumo'); const c = $$('.rsM button[data-g]')[i], id = c.dataset.g; c.click(); await espera(30); if (painel.hidden || !$('h2', painel).textContent.includes(nomeDe(id))) r.push('o cartão de ' + id); } fechaPainel(); return r;
  });
  ok(!res.length, `resumo: ${res}`);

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

  // os números de uma página e de outra são os mesmos: as gerações do Resumo, a conta dos firmes, o que há em Documentos. E cada fato do Ano a ano diz de quem fala
  const numeros = await p.evaluate(async () => {
    const r = [], num = t => (t.match(/\d+/g) || []).map(Number), espera = ms => new Promise(f => setTimeout(f, ms)); aba('resumo'); const h = num($('.rsC h2').textContent), filas = $$('.copa li').length; if (filas > 1 && !h.includes(filas)) r.push(`o Resumo diz ${h} e desenha ${filas} gerações`);
    const f = $$('#aba-resumo .rs').find(s => $('h3', s)?.textContent === 'O que está firme'), v = num($('.rsL', f).textContent), k = $$('.rsK li', f).filter(l => $('h4', l).textContent !== NIVEIS.pista.rot).reduce((a, l) => a + +$('strong', l).textContent, 0); if (v.length > 3 && v[0] - v[1] !== k) r.push(`firmes: ${v[0]} menos ${v[1]} não dá ${k}`);
    aba('documentos'); const d = D.documentos, com = d.filter(foto).length, so = d.filter(x => !foto(x) && x.transcricao).length, t = $('#aba-documentos .pgC p').textContent, l = num(t); for (const q of [com, so, d.length - com - so]) if (q && q !== d.length && !l.includes(q)) r.push(`Documentos não conta os ${q}: ${t}`);
    aba('tempo'); await espera(60); for (const e of eventos()) if (/^(Nasce|Morre|Casa) (em|com)\b/.test(e.titulo)) r.push('Ano a ano: de quem é "' + e.titulo + '"?'); await espera(1500); if ($('#aba-tempo .longe')) r.push('Ano a ano: sobrou ano por arrumar'); return r;
  });
  ok(!numeros.length, `as contas: ${numeros.slice(0, 5)}`);

  // o papel tocado abre no começo, com a foto e o Fechar à vista, e a fila dele é a de onde se tocou
  if (n.docs) {
    const topo = () => p.evaluate(() => { const f = $('[data-vfecha]', visor).getBoundingClientRect(), i = $('.vp', visor).getBoundingClientRect(); return visor.open && !visor.scrollTop && f.top >= 0 && f.bottom < innerHeight && i.top < innerHeight / 2 && i.bottom > 60; });
    await p.evaluate(() => { fechaPainel(); aba('documentos'); }); await esp(300); await p.click('#aba-documentos [data-doc]'); await esp(700); ok(await topo(), 'documentos: tocado, o papel abriu fora do lugar'); await p.evaluate(() => visor.close());
    const q = await p.evaluate(() => { aba('arvore'); modo('leque'); const l = [...GENTE.values()].filter(x => !x.mesmo && !x.vivo), conta = x => { abreGente(x.id); return new Set($$('#painel [data-doc]').map(e => e.dataset.doc)).size; }, m = l.sort((a, b) => !!a.pos - !!b.pos || conta(b) - conta(a)).find(x => conta(x)); if (m) abreGente(m.id); if (celular()) $('[data-alca]', painel).click(); $('#painel [data-doc]')?.scrollIntoView({ block: 'center' }); return m && [...new Set($$('#painel [data-doc]').map(e => e.dataset.doc))].join(); });
    if (q) { await esp(700); await p.click('#painel [data-doc]'); await esp(700); ok(await topo(), 'ficha: tocado, o papel abriu fora do lugar'); ok(await p.evaluate(() => filaDocs.join()) === q, 'ficha: a fila de papéis não é a da ficha aberta');
      // e dali se compartilha o papel, e não o leque
      await p.evaluate(() => $('[data-venvia]', visor)?.click()); ok(await quando(() => $('#folhaI').open && $('#folhaI [data-modelo=documento]').getAttribute('aria-pressed') === 'true'), 'documento: Compartilhar não abriu no papel'); await p.keyboard.press('Escape'); await quando(() => !$('#folhaI').open); ok(await p.evaluate(() => visor.open), 'documento: fechar o Compartilhar fechou também o papel'); await p.evaluate(() => { visor.close(); fechaPainel(); }); }
  }
  // Compartilhar abre no que está na tela
  if (n.abas.includes('historias')) { await p.evaluate(() => vaiHist(HIST[0].slug)); await esp(200); await p.evaluate(() => imagem.abre({})); ok(await quando(() => $('#folhaI [data-modelo=historia]').getAttribute('aria-pressed') === 'true'), 'compartilhar: numa história, não abriu na história'); await p.keyboard.press('Escape'); await quando(() => !$('#folhaI').open); }
  const cartazDe = await p.evaluate(async () => { const q = [...PES.keys()].find(q => q > 1 && !VIVOS.has(q) && !FORA.has(q)); if (!q) return true; aba('arvore'); modo('leque'); abrePessoa(q); imagem.abre({}); await new Promise(f => setTimeout(f, 60)); const s = $('#folhaI .quemI select'), c = s.value === 'p' + q && $('#folhaI [data-modelo=pessoa]').getAttribute('aria-pressed') === 'true' || JSON.stringify({ q, tem: s.value, opcoes: s.options.length, aberta: $('#folhaI').open, classe: $('#folhaI').className, modelo: $$('#folhaI [data-modelo][aria-pressed=true]').map(b => b.dataset.modelo), ficha: !painel.hidden, sel: estado.sel, gente: estado.gente, aba: estado.aba, passo: history.state }); $('#folhaI').close(); fechaPainel(); return c; }); ok(cartazDe === true, `compartilhar: com a ficha aberta, o cartaz não é o da pessoa: ${cartazDe}`);

  // a busca perdoa letra trocada, entende parentesco e diz quando não achou
  const procura = await p.evaluate(async () => {
    const r = [], v = t => { bTxt.value = t; achaTudo(); return $$('.op', bLis); }, m = [...GENTE.values()].find(x => !x.mesmo && !x.vivo && x.nome.split(' ')[0].length > 5); abreBusca(); if (m) { const w = m.nome.split(' ')[0], torto = w.slice(0, 2) + w.slice(3); if (!v(torto).some(o => o.textContent.includes(w))) r.push(`"${torto}" não achou ${w}`); }
    const avo = [...PES.keys()].filter(q => q > 3 && q < 8 && !FORA.has(q)), ela = avo.filter(q => eMulher(q)); if (ela.length && ela.length < avo.length) { const l = v('avó').filter(o => o.dataset.pos && +o.dataset.pos < 8); if (l.length !== ela.length || l.some(o => !eMulher(+o.dataset.pos))) r.push('"avó" não trouxe só as avós'); }
    if (v('zzqq').length || $('#buscaVazio')?.hidden !== false || !$('#buscaVazio p').textContent.includes('zzqq')) r.push('a busca vazia ficou muda'); busca.close(); return r;
  });
  ok(!procura.length, `busca: ${procura}`);

  // letra pequena demais (o desenho da árvore cresce com o zoom e fica de fora)
  const mini = await p.evaluate(() => { const r = new Set(); for (const s of $$('main > section')) { const h = s.hidden; s.hidden = false; for (const e of $$('*', s)) if (!e.closest('svg') && [...e.childNodes].some(x => x.nodeType === 3 && x.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 11.5) r.add(e.tagName + '.' + e.className); s.hidden = h; } return [...r]; });
  ok(!mini.length, `letra pequena demais: ${mini.slice(0, 5)}`);
  ok(!/[\u2013\u2014]/.test(await p.evaluate(() => $$('main > section').map(s => s.textContent).join(' ') + painel.textContent)), 'há travessão no texto');

  // a busca, pelo teclado
  await p.evaluate(() => aba('arvore')); await p.keyboard.press('Control+k');
  const alvo = await p.evaluate(() => { const q = [...PES.keys()].find(q => !VIVOS.has(q)) || 1; return [q, PES.get(q).nome]; });
  await p.keyboard.type(alvo[1].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()); const achou = await quando(t => busca.open && bLis.innerText.includes(t), alvo[1]); await foto('busca');
  ok(achou, 'a busca não achou a pessoa');
  await p.keyboard.press('Enter'); ok(await quando(q => !busca.open && estado.sel === q, alvo[0]), 'Enter na busca não abriu a pessoa');
  await p.keyboard.press('Control+k'); await p.keyboard.press('Escape'); await esp(50); ok(await p.evaluate(() => !busca.open), 'Esc não fechou a busca');

  const abreMais = async b => { if (cel) { await p.click('#bOutros'); await esp(450); await p.click(`#menuOutros [data-aciona=${b}]`); } else await p.click('#' + b); };
  const escreve = (s, v) => p.evaluate(([s, v]) => { const e = $(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [s, v]);
  // anotar um parente na página: põe, desfaz, apaga, traz de volta, e nada de data para quem está vivo
  await p.evaluate(() => { aba('arvore'); fechaPainel(); modo('familia'); familia.vai('p1', { ms: 0 }); }); await esp(250);
  if (n.sem) ok(await p.evaluate(() => !adicionar && !$('#bMais')?.offsetWidth && $$('[data-aciona=bMais]').every(b => b.hidden)), 'na versão sem os vivos o botão de anotar devia sumir');
  else {
    const NOME = 'Ubirajara Testador', acha = () => p.evaluate(nm => { const x = [...GENTE.values()].find(x => x.nome === nm); return x && { id: x.id, vivo: x.vivo, nasc: x.nasc?.ano ?? null, anos: x.anos || null, ficha: JSON.stringify(x), guardado: Object.keys(localStorage).filter(k => k.includes('anotados')).map(k => localStorage.getItem(k)).join('') }; }, NOME);
    const de = await p.evaluate(() => { const l = [...GENTE.values()].filter(x => !x.mesmo && !x.vivo && x.nivel !== 'pista' && x.pos && paisDe(x.id).length === 2); return l.at(-1)?.id || 'p1'; }), quantos = await p.evaluate(() => GENTE.size);
    const comeca = async vida => { // o caminho de quem usa: o botão "+", de quem é parente, o que é dele, o nome e se está vivo
      await abreMais('bMais'); await quando(() => $('#anota')?.open && !!$('#anotaQ')); await escreve('#anotaQ', await p.evaluate(id => nomeDe(id), de)); await p.evaluate(id => ($(`#anotaL [data-id="${id}"]`) || $('#anotaL .op')).click(), de); await quando(() => $('#anota').dataset.tela === 'como');
      await p.evaluate(() => $('#anota [data-como=irmao]').click()); await quando(() => !!$('#anotaN')); await escreve('#anotaN', NOME); await p.evaluate(() => $('#anota [data-sexo=M]').click()); await p.evaluate(() => $('#anota .peA .forte').click()); await quando(() => ['vida', 'datas'].includes($('#anota').dataset.tela));
      if (vida === 'vivo') await p.evaluate(() => { if ($('#anota').dataset.tela === 'datas') $('#anota [data-faz=vida]').click(); }); else await p.evaluate(() => $('#anota [data-vida=morto]')?.click());
    };
    await comeca('vivo'); await quando(() => $('#anota').dataset.tela === 'vida'); await p.evaluate(() => $('#anota [data-vida=vivo]').click()); await quando(() => !$('#anota').open); let x = await acha();
    ok(x?.vivo && !x.nasc && !/\d{4}/.test(x.anos || '') && x.guardado.includes(NOME) && !/"(nasc|morte|anos|contou)"/.test(x.guardado), `anotar alguém vivo: ${JSON.stringify(x)}`);
    ok(await quando(() => !$('#avisoA').hidden && $('#avisoA [data-i]').textContent === 'Desfazer'), 'depois de anotar, não apareceu o "Desfazer"');
    await p.evaluate(() => $('#avisoA [data-i]').click()); ok(await quando(([nm, q]) => ![...GENTE.values()].some(x => x.nome === nm) && GENTE.size === q, [NOME, quantos]), 'desfazer não tirou quem foi anotado');
    // o aviso não pode tapar quem acabou de entrar, nem com a página já no fim. Quando ele sai, a página volta ao tamanho dela
    if (!cel) await p.setViewportSize({ width: 1280, height: 720 });
    const tapado = await p.evaluate(async () => {
      const espera = ms => new Promise(f => setTimeout(f, ms)), pal = $('#palcoFamilia'), q = [...GENTE.values()].find(x => !x.mesmo && !x.vivo && x.pos > 1)?.id || 'p1', r = [];
      fechaPainel(); modo('familia'); familia.vai(q, { ms: 0 }); await espera(120); pal.scrollTop = 1e6; const alto = pal.scrollHeight; adicionar.abre({ de: q, como: 'filho' });
      for (let i = 0; i < 6 && $('#anota').open; i++) { await espera(60); const e = $('#anotaN'); if (e && !e.value) { e.value = 'Zenaide Tapada'; e.dispatchEvent(new Event('input', { bubbles: true })); $('#anota [data-sexo=F]')?.click(); } ($('#anota [data-vida=morto]') || $('#anota .peA .forte') || $('#anota .miolo button'))?.click(); }
      await espera(1900); const x = $$('#palcoFamilia .cx').find(e => /Zenaide/.test(e.textContent))?.getBoundingClientRect(), a = $('#avisoA'), y = a.getBoundingClientRect(); if (!x || a.hidden) return [`não anotou, parou em ${$('#anota').dataset.tela}`];
      if (x.bottom > y.top && x.top < y.bottom) r.push(`o aviso tapa o cartão novo (${[x.top, x.bottom, y.top].map(Math.round)})`);
      $('[data-i]', a).click(); await espera(900); if (pal.matches('.folgaA') || Math.abs(pal.scrollHeight - alto) > 2) r.push(`o espaço do aviso ficou na página (${alto} e ${pal.scrollHeight})`); return r;
    }); ok(!tapado.length, `anotar: ${tapado.join('; ')}`);
    if (!cel) await p.setViewportSize({ width: 1440, height: 860 }); await p.evaluate(() => { modo('familia'); familia.vai('p1', { ms: 0 }); }); await esp(120);
    await comeca('morto'); await quando(() => !!$('#anota-nasc')); await escreve('#anota-nasc', '12/03/1832 em Campinas'); await escreve('#anota-morte', '1890'); await escreve('#anota-contou', 'Tia de teste'); await p.evaluate(() => $('#anota .peA .forte').click()); await quando(() => !$('#anota').open); x = await acha();
    ok(x && !x.vivo && x.nasc === 1832 && /1832 a 1890/.test(x.anos), `anotar alguém que já morreu: ${JSON.stringify(x)}`); if (x) ok((await p.evaluate(id => paisDe(id).join(), x.id)) === (await p.evaluate(id => paisDe(id).join(), de)), 'o irmão anotado não ficou com os mesmos pais');
    // apagar pela ficha, e trazer de volta
    await p.evaluate(id => abreGente(id), x?.id); await quando(() => !!$('[data-m=apaga]', painel)); await p.evaluate(() => $('[data-m=apaga]', painel).click()); ok(!await acha(), 'apagar não tirou quem foi anotado'); await quando(() => !$('#avisoA').hidden); await p.evaluate(() => $('#avisoA [data-i]').click()); ok(await acha(), 'desfazer não trouxe de volta quem foi apagado');
    // quem é posto no lugar do "?" ocupa a posição, e a pergunta que estava aberta vira a ficha dele
    const vaga = await p.evaluate(() => { modo('leque'); const c = [...leque.C.values()].find(c => c.tipo === 'falta' && !c.dois && !FORA.has(c.pos)); if (c) abreFalta(c.pos); return c?.pos || 0; });
    if (vaga) {
      await p.evaluate(() => $('[data-poe]', painel).click()); await quando(() => !!$('#anotaN')); await escreve('#anotaN', 'Moacir Testador'); await p.evaluate(() => $('#anota .peA .forte').click()); await quando(() => ['vida', 'datas'].includes($('#anota').dataset.tela)); await p.evaluate(() => $('#anota [data-vida=morto]')?.click()); await quando(() => !!$('#anota-nasc')); await p.evaluate(() => $('#anota .peA .forte').click());
      ok(await quando(q => PES.get(q)?.nome === 'Moacir Testador' && leque.C.get(q)?.tipo === 'pessoa' && (painel.hidden || $('h2', painel).textContent.includes('Moacir')), vaga), 'quem foi posto no lugar do "?" não ocupou a posição'); await quando(() => !$('#avisoA').hidden); await p.evaluate(() => $('#avisoA [data-i]').click()); ok(await quando(q => !PES.has(q) && leque.C.get(q)?.tipo === 'falta', vaga), 'desfazer não devolveu o "?"'); await p.evaluate(() => fechaPainel());
    }
    // a lista vai por mensagem e volta inteira. De quem vem marcado como vivo, a data não entra
    const msg = await p.evaluate(() => adicionar.texto()); ok(msg.includes(NOME) && msg.includes('1832') && !/undefined|\[object/.test(msg), 'a mensagem com a lista saiu errada');
    const traz = async t => { await p.evaluate(() => adicionar.lista()); await p.evaluate(() => $('#anota [data-faz=traz]').click()); await quando(() => !!$('#anotaC')); await escreve('#anotaC', t); await p.evaluate(() => $('#anota .peA .forte').click()); await esp(60); await p.keyboard.press('Escape'); await quando(() => !$('#anota').open); };
    await p.evaluate(nm => { const x = [...GENTE.values()].find(x => x.nome === nm); abreGente(x.id); }, NOME); await quando(() => !!$('[data-m=apaga]', painel)); await p.evaluate(() => $('[data-m=apaga]', painel).click()); ok(!await acha(), 'a pessoa devia ter saído antes de a lista voltar');
    await traz('Olha a lista:\n' + msg); x = await acha(); ok(x?.nasc === 1832, 'trazer a lista não pôs a pessoa de volta');
    await traz(JSON.stringify({ parentes: [{ slug: 'viva-de-teste', nome: 'Jurandira Testadora', sexo: 'F', vivo: true, nasc: { texto: '03/04/1991, em Lugarejo', ano: 1991 }, anos: 'nasceu em 1991', nota: 'Mora em Lugarejo.', filho_de: ['p1', '?'] }] }));
    ok(await p.evaluate(() => { const x = [...GENTE.values()].find(x => x.nome === 'Jurandira Testadora'); if (!x?.vivo) return false; abreGente(x.id); const t = painel.innerText + JSON.stringify(x) + JSON.stringify(localStorage) + adicionar.texto(); return !/1991|Lugarejo/.test(t); }), 'quem está vivo entrou com data, lugar ou nota');
    // fica no aparelho, e some quando se apaga
    await abre(p, arq); await esp(700); await poeNomes(); ok(await quando(nm => [...GENTE.values()].some(x => x.nome === nm), NOME), 'ao abrir de novo, quem foi anotado se perdeu');
    await p.evaluate(async () => { for (const nm of ['Ubirajara Testador', 'Jurandira Testadora']) { const x = [...GENTE.values()].find(x => x.nome === nm); abreGente(x.id); await new Promise(f => setTimeout(f, 60)); $('[data-m=apaga]', painel).click(); await new Promise(f => setTimeout(f, 60)); } });
    ok(await p.evaluate(q => GENTE.size === q && !Object.keys(localStorage).some(k => k.includes('anotados')), quantos), 'depois de apagar todos, sobrou anotação');
    // corrigir um nome: fechar no meio guarda, a lista leva a correção, e quem a recebe vê o que mudou
    const lista = (l, clica) => p.evaluate(async ([l, clica]) => { const espera = ms => new Promise(f => setTimeout(f, ms)); adicionar.lista(); $('#anota [data-faz=traz]').click(); const e = $('#anotaC'); e.value = JSON.stringify({ parentes: l }); e.dispatchEvent(new Event('input', { bubbles: true })); await espera(80); const t = $('#anota .miolo').innerText; if (clica) $('#anota .peA .forte').click(); await espera(80); $('#anota').close(); return t; }, [l, clica]);
    const ze = { slug: 'ze-de-teste-abc', nome: 'Jose Terseiro', sexo: 'M', anos: '1901 a 1970', nivel: 'familia', anotado: '2020-01-01', filho_de: ['p4', '?'] }; await lista([ze], true); await p.evaluate(() => { adicionar.lista(); $('#anota [data-slug=ze-de-teste-abc] [data-faz=edita]').click(); }); await quando(() => !!$('#anotaN')); await escreve('#anotaN', 'Jose Terceiro'); await p.keyboard.press('Escape'); await quando(() => !$('#anota').open);
    ok(await p.evaluate(() => { const x = adicionar.dados().parentes.find(x => x.slug === 'ze-de-teste-abc'); return x?.nome === 'Jose Terceiro' && !!x.mudado && noDe('n:ze-de-teste-abc')?.nome === 'Jose Terceiro'; }), 'corrigir: fechar a janela perdeu a correção');
    ok(/1 correção.*Jose Terceiro passa a ser Jose Terceiro Neto/s.test(await lista([{ ...ze, nome: 'Jose Terceiro Neto', mudado: '2099-01-01T00:00:00' }], true)) && await p.evaluate(() => noDe('n:ze-de-teste-abc')?.nome === 'Jose Terceiro Neto'), 'corrigir: a lista com a correção não a mostrou, ou não entrou');
    // duas pessoas de mesmo nome não se misturam, a mesma pessoa vinda de outro parente não entra em dobro, e lista torta não quebra a ficha
    await lista([{ nome: 'Gemeo Igual', sexo: 'M', filho_de: ['p4', 'p5'], morte: '1961' }, { nome: 'Gemeo Igual', sexo: 'M', filho_de: ['p4', 'p5'], morte: '1981' }], true); const gem = () => p.evaluate(() => [...GENTE.values()].filter(x => x.nome === 'Gemeo Igual').length); ok(await gem() === 2, 'trazer: dois irmãos de mesmo nome viraram um'); await lista([{ nome: 'Gemeo Igual', slug: 'gemeo-de-outro-parente', sexo: 'M', filho_de: ['p4', 'p5'], morte: '1981' }], true); ok(await gem() === 2, 'trazer: a mesma pessoa, vinda de outro parente, entrou em dobro');
    await lista([{ nome: 'Torta Um', slug: 'torta-um', nivel: 'constructor', nasc: '99999', morte: '1950', filho_de: ['torta-dois', '?'] }, { nome: 'Torta Dois', slug: 'torta-dois', morte: '1960', filho_de: ['torta-um', '?'] }, { nome: 'Torta Tres', slug: 'torta-tres', nivel: 'constructor', nasc: '99999', morte: '1950', filho_de: ['p4', '?'] }], true); ok(await p.evaluate(() => { const x = noDe('n:torta-tres'); if (!x) return false; abreGente(x.id); const t = painel.innerText; fechaPainel(); return x.nivel === 'familia' && !x.nasc?.ano && !/undefined|NaN/.test(t); }), 'trazer: uma lista torta quebrou a ficha');
    // de qual casamento se trata: a página pergunta, e "Não sei" tira o número de todo canto, sem deixar "null"
    const par = await p.evaluate(async () => { const n = [...GENTE.values()].find(x => !x.mesmo && x.pos && x.unioes.filter(u => u.par).length === 1), espera = ms => new Promise(f => setTimeout(f, ms)), r = []; if (!n) return r; for (const v of ['1', '?']) {
      adicionar.abre({ de: n.id, como: 'par' }); await espera(60); if ($('#anota').dataset.tela !== 'vez') { r.push('não perguntou se foi antes ou depois'); $('#anota').close(); break; } $(`#anota [data-vez="${v}"]`).click(); await espera(60); const nm = v === '1' ? 'Iraci Testadora' : 'Zenaide Conferida'; const e = $('#anotaN'); e.value = nm; e.dispatchEvent(new Event('input', { bubbles: true })); $('#anota [data-sexo=F]')?.click(); $('#anota .peA .forte').click(); await espera(60); $('#anota [data-vida=morto]')?.click(); await espera(60); $('#anota .peA .forte')?.click(); await espera(300);
      const l = noDe(n.id).unioes.filter(u => u.par), i = l.findIndex(u => nomeDe(u.par) === nm); if (i < 0) { r.push('o par não entrou'); break; } if (v === '1' && (i || l[0].ordem !== 1)) r.push('"Antes" não pôs o casamento em primeiro'); if (v === '?' && l.some(u => u.ordem)) r.push('"Não sei" deixou os casamentos numerados');
      modo('arvore'); arvore.tudo(true); await espera(400); const t = [arvore.svg.textContent]; arvore.tudo(false); modo('familia'); familia.vai(n.id, { ms: 0 }); await espera(200); t.push($('#palcoFamilia').textContent); abreGente(n.id); t.push(painel.innerText); fechaPainel(); if (/null|undefined|NaN/.test(t.join())) r.push('apareceu null na tela'); } return r; });
    ok(!par.length, `casamento novo: ${par}`);
    // quem foi posto como avô de um antepassado e podia estar vivo não mostra data
    const vagaAlta = await p.evaluate(() => [...PES.keys()].map(f => [f, 2 * f]).find(([f, q]) => ger(q) > 3 && !PES.has(q) && !PES.has(q + 1) && !FORA.has(q) && !FORA.has(q + 1) && !ePonteiro(f) && !acimaDePonteiro(f) && !(PES.get(f).anos || '').match(/18\d\d/))?.[0] || 0);
    if (vagaAlta) { await lista([{ nome: 'Alguem', mesmo_que: 'p' + vagaAlta, filho_de: ['avo-novo-de-teste'] }, { nome: 'Avo Novo', slug: 'avo-novo-de-teste', sexo: 'M', nasc: '12/05/1947' }], true); ok(await p.evaluate(q => { abrePessoa(q); const t = painel.innerText + adicionar.texto(); fechaPainel(); return PES.has(q) && !/1947/.test(t.replace(/\{[^]*$/, '')); }, 2 * vagaAlta), 'quem não tem notícia da morte mostrou a data de nascimento'); }
    // tudo que foi posto aqui sai de novo
    await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.includes('anotados')) localStorage.removeItem(k); }); await abre(p, arq); await esp(700); await poeNomes(); ok(await p.evaluate(q => GENTE.size === q, quantos), 'as anotações de teste não saíram');
  }

  // compartilhar: abre protegido, mostra os modelos, fecha com Esc e deixa a página como estava
  await p.evaluate(() => { fechaPainel(); modo('leque'); }); await esp(400);
  const antesI = await p.evaluate(() => JSON.stringify([estado.modo, estado.esconder, document.documentElement.className, leque.vista.x, leque.vista.y, leque.vista.k, $$('body > *').length])); await abreMais('bEnviar');
  ok(await p.evaluate(() => $('#folhaI').open && $$('#folhaI [data-modelo]').filter(b => !b.hidden).every(b => $('canvas', b).width > 8)), 'compartilhar: a janela abriu com miniatura vazia');
  ok(await quando(() => $('#folhaI').open && $('#folhaI [data-i=vivos]').getAttribute('aria-checked') === 'true' && $$('#folhaI [data-modelo]').filter(b => !b.hidden).every(b => $('canvas', $(`.cartaI[data-carta=${b.dataset.modelo}]`))?.width > 40), null, 15000), 'compartilhar: a folha não abriu com os modelos e a proteção ligada'); await foto('compartilhar');
  ok(await p.evaluate(() => $$('#folhaI .fI *').every(e => { const r = e.getBoundingClientRect(); return !r.width || e.closest('.palcoI') || r.left >= -1 && r.right <= innerWidth + 1; })), 'compartilhar: algo passa da tela');
  await p.evaluate(() => $('#folhaI [data-i=vivos]').click()); await p.keyboard.press('Escape'); ok(await quando(() => !$('#folhaI').open), 'compartilhar: Esc não fechou');
  ok(await p.evaluate(a => JSON.stringify([estado.modo, estado.esconder, document.documentElement.className, leque.vista.x, leque.vista.y, leque.vista.k, $$('body > *').length]) === a, antesI), 'compartilhar: a página não voltou como estava'); if (!cel) ok(await p.evaluate(() => document.activeElement?.id === 'bEnviar'), 'compartilhar: o foco não voltou para o botão');
  await abreMais('bEnviar'); ok(await quando(() => $('#folhaI').open && $('#folhaI [data-i=vivos]').getAttribute('aria-checked') === 'true'), 'compartilhar: a proteção devia voltar ligada toda vez'); await p.keyboard.press('Escape'); await quando(() => !$('#folhaI').open);

  }
  if (faz('vivos')) {
  // o cartaz de cada modelo, em cada formato: a medida certa e nenhum nome de gente viva, mesmo com os nomes à mostra na página. Tudo que vai para o papel passa por aqui: a letra escrita e o desenho copiado
  const cartazes = await p.evaluate(async () => {
    aba('resumo'); const numeros = $('#aba-resumo h2').textContent.match(/\d+/g) || []; aba('arvore'); const r = [], era = estado.esconder, MED = { status: [1080, 1920], quadrado: [1080, 1080], deitado: [1920, 1080] }, F = CanvasRenderingContext2D.prototype, vf = F.fillText, vs = F.strokeText, X = XMLSerializer.prototype, vx = X.serializeToString; let foi = [], n = 0;
    F.fillText = function (t, ...a) { foi.push(String(t)); return vf.call(this, t, ...a); }; F.strokeText = function (t, ...a) { foi.push(String(t)); return vs.call(this, t, ...a); }; X.serializeToString = function (e) { foi.push(e.textContent || ''); return vx.call(this, e); };
    const morto = [...GENTE.values()].find(x => !x.vivo && x.pos && x.anos)?.id, vivo = [...GENTE.values()].find(x => x.vivo)?.id, faz = async op => { foi = []; const x = await imagem.cartaz(op), b = await createImageBitmap(x.arquivo); n++; return { x, b, tx: foi.join(' \n ') + ' \n ' + foi.join(' ') + ' ' + x.nome.replace(/-/g, ' ') }; };
    try {
      for (const m of ['leque', 'origens', 'pessoa', 'vista']) for (const f of ['status', 'quadrado', 'deitado', ...(m === 'vista' ? ['inteira'] : [])]) for (const pessoa of m === 'pessoa' ? [morto, vivo] : [morto]) for (const v of m === 'vista' ? ['familia', 'leque', 'arvore', 'datas', 'mapa'] : ['']) {
        if (!pessoa || m === 'origens' && !D.lugares.length) continue; if (v) { modo(v); await new Promise(f => setTimeout(f, 350)); }
        const { x, b, tx } = await faz({ modelo: m, formato: f, escuro: n % 2 > 0, pessoa }), q = testaVivos(tx), onde = `${m} ${v} ${f}${pessoa === vivo ? ', de alguém vivo' : ''}`; if (MED[f] && (b.width !== MED[f][0] || b.height !== MED[f][1])) r.push(`${onde}: ${b.width}x${b.height}`); if (q.length) r.push(`${onde}: aparece ${q[0]}`); if (!foi.length || x.arquivo.size < 8000) r.push(`${onde}: vazio`); if (m === 'leque' && !numeros.every(k => foi.join(' ').includes(k))) r.push(`${onde}: os números não são os do Resumo (${numeros})`); if (estado.esconder !== era) r.push(`${onde}: a página ficou sem os nomes`);
      }
      // a prova de que esta conferência enxerga os nomes: com a proteção desligada, eles aparecem
      modo('familia'); familia.vai('p1', { ms: 0 }); await new Promise(f => setTimeout(f, 350)); if (!FAM.sem_vivos && VIVOS.has(1) && !testaVivos((await faz({ modelo: 'vista', formato: 'quadrado', sem: false })).tx).length) r.push('a conferência não enxergou os nomes');
    } finally { F.fillText = vf; F.strokeText = vs; X.serializeToString = vx; } return r;
  });
  ok(!cartazes.length, `cartazes: ${cartazes.slice(0, 6).join('; ')}`);
  // alguém vivo anotado aqui também tem que sumir, e quem contou também
  if (!n.sem) {
    vivos.push('Jurandira Testadora', 'Zulmira Contadora'); await p.evaluate(async () => {
      adicionar.lista(); $('#anota [data-faz=traz]').click(); const e = $('#anotaC'); e.value = JSON.stringify({ parentes: [{ slug: 'viva-de-teste', nome: 'Jurandira Testadora', sexo: 'F', vivo: true, filho_de: ['p1', '?'] }, { slug: 'morto-de-teste', nome: 'Ubirajara Testador', sexo: 'M', anos: '1832 a 1890', contou: 'Zulmira Contadora', por_que: 'Quem contou: Zulmira Contadora.', irmao_de: 'p1' }] }); e.dispatchEvent(new Event('input', { bubbles: true })); $('#anota .peA .forte').click(); await new Promise(f => setTimeout(f, 60)); $('#anota').close();
    }); ok(await p.evaluate(() => [...GENTE.values()].some(x => x.nome === 'Jurandira Testadora')), 'a lista de teste não entrou');
  }
  // "Eu", em "Quem contou?", não é nome de ninguém: Euclides e Eulália ficam inteiros
  if (!n.sem) ok(await p.evaluate(async () => { const espera = ms => new Promise(f => setTimeout(f, ms)); adicionar.lista(); $('#anota [data-faz=traz]').click(); const e = $('#anotaC'); e.value = JSON.stringify({ parentes: [{ slug: 'quem-contou-eu', nome: 'Outro Testador', sexo: 'M', anos: '1830 a 1890', contou: 'Eu', irmao_de: 'p1' }] }); e.dispatchEvent(new Event('input', { bubbles: true })); $('#anota .peA .forte').click(); await espera(60); $('#anota').close(); const era = estado.esconder; estado.esconder = true; const t = troca('Euclides e Eulália'); estado.esconder = era; return t === 'Euclides e Eulália'; }), 'quem contou "Eu" estragou outros nomes');
  // esconder os vivos: nenhum nome pode sobrar em nenhum canto da tela
  ok(n.sem || vivos.length > 3, 'o teste precisa de gente viva');
  await abreMostrar(); ok(await p.evaluate(() => !!$('#bPistas').offsetWidth && $$('#menuMostrar button').every(b => !b.offsetWidth || b.scrollWidth <= b.clientWidth + 1)), 'o menu "Como mostrar" não abriu direito');
  if (n.sem) ok(await p.evaluate(() => !$('#bVivos').offsetWidth), 'o botão de esconder vivos devia sumir'); else { await p.click('#bVivos'); await esp(200); ok(await p.evaluate(() => estado.esconder && $('#bVivos').getAttribute('aria-checked') === 'true'), 'esconder vivos não ligou'); }
  await fechaMenu(); ok(await p.evaluate(() => !menu.aberto), 'Esc não fechou o menu');
  const sobras = await p.evaluate(async ([vivos, modos, abas]) => {
    const mortos = [...GENTE.values()].filter(x => !x.vivo).flatMap(x => [x.nome, ...(x.outros_nomes || []), ...(x.pos && PES.get(x.pos)?.outros_nomes || [])]).map(nm => nm.split(' ')[0]), alvos = [...new Set(vivos.flatMap(v => [v, ...(mortos.includes(v.split(' ')[0]) ? [] : [v.split(' ')[0]])]))].filter(v => v !== 'Pessoa' && v !== 'Pessoa viva'), r = new Set();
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
    for (const q of GENTE.keys()) { abreGente(q); olha('parente ' + q); } fechaPainel();
    modo('familia'); for (const q of GENTE.keys()) if (!noDe(q).mesmo) { familia.vai(q, { ms: 0 }); olha('familia com ' + q + ' no meio'); }
    if (adicionar) { // anotar: as listas, os lugares de cada um, a pergunta do nome, e o que já foi anotado
      const dlg = $('#anota'); adicionar.abre({}); await espera(20); olha('anotar, de quem'); for (const v of alvos) { const e = $('#anotaQ'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); if (rx.some(([, x]) => x.test($('#anotaL').innerText))) r.add('anotar, busca por ' + v); } dlg.close();
      for (const de of [...GENTE.values()].filter(x => !x.mesmo).slice(0, 40).map(x => x.id)) { adicionar.abre({ de }); olha('anotar, na família de ' + de); dlg.close(); for (const como of ['irmao', 'filho', 'par']) { adicionar.abre({ de, como }); olha(`anotar, ${como} de ${de}`); dlg.close(); } }
      adicionar.lista(); olha('anotados aqui'); dlg.close();
    }
    for (const m of ['leque', 'familia']) { modo(m); await espera(300); imagem.abre(m === 'familia' ? { pessoa: [...GENTE.values()].find(x => x.vivo)?.id } : {}); await espera(1500); olha('compartilhar, em ' + m); for (const b of $$('#folhaI [data-modelo]')) if (!b.hidden) { b.click(); await espera(250); olha(`compartilhar, ${b.dataset.modelo}`); } if (!$('#folhaI [data-i=vivos]').disabled && !FAM.sem_vivos) r.add('compartilhar: dava para mostrar os nomes com os vivos escondidos'); $('#folhaI').close(); }
    let foi = ''; const area = Object.getOwnPropertyDescriptor(navigator, 'clipboard'); Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => { foi = t; } } });
    for (const h of HIST) { vaiHist(h.slug); foi = ''; $('#hist [data-copiar]').click(); await espera(30); if (!foi || rx.some(([, x]) => x.test(foi))) r.add('texto copiado de ' + h.slug); } aba('resumo'); foi = ''; $('[data-copia-resumo]')?.click(); await espera(30); if (rx.some(([, x]) => x.test(foi))) r.add('texto copiado do resumo'); aba('arvore'); if (area) Object.defineProperty(navigator, 'clipboard', area); else delete navigator.clipboard;
    for (const d of D.documentos) { vaiDoc(d.slug); olha('documento ' + d.slug); } if (visor.open) visor.close();
    for (const l of D.lugares) { vaiLugar(l.slug); olha('lugar ' + l.slug); } fechaPainel();
    abreBusca(); olha('busca'); for (const v of alvos) { bTxt.value = v; achaTudo(); if (rx.some(([, x]) => x.test(bLis.innerText))) r.add('busca por ' + v); } busca.close(); return [...r];
  }, [vivos, MODOS, n.abas]);
  ok(!sobras.length, `nome de gente viva à mostra: ${sobras.slice(0, 6).join('; ')}`); await p.evaluate(() => modo('leque')); await esp(300); await foto('escondidos');
  // com os vivos escondidos, a foto do papel que pode citar um deles também some, em todo canto, e volta quando os nomes voltam. A lista de anotados com nome de vivo não sai
  if (!n.sem && n.docs) {
    const fotos = await p.evaluate(async () => {
      const r = [], espera = ms => new Promise(f => setTimeout(f, ms)), d = D.documentos.find(d => D.fotos[d.foto]); if (!d) return r; const era = d.cita_vivo, liga = async () => { $('#bVivos').click(); await espera(120); }, src = D.fotos[d.foto], tem = e => $$('img', e).some(i => i.src === src); await liga(); if (estado.esconder) return ['não deu para mostrar os vivos']; if (!foto(d)) r.push('com os nomes à mostra, a foto não aparece'); d.cita_vivo = true; await liga();
      if (foto(d)) r.push('a foto continua valendo'); aba('documentos'); await espera(200); for (const e of $$('#aba-documentos .pagina, #aba-documentos')) e.scrollTop = 1e5; await espera(200); if (tem($('#aba-documentos'))) r.push('a galeria mostra a foto'); aba('historias'); await espera(150); if (tem($('#aba-historias'))) r.push('as Histórias mostram a foto'); aba('arvore'); abreBusca(); bTxt.value = d.titulo.split(' ')[0]; achaTudo(); if (tem(busca)) r.push('a busca mostra a foto'); busca.close();
      vaiDoc(d.slug); if (tem(visor) || $('a[href^=http]', visor)) r.push('o documento aberto mostra a foto ou o link'); const b = $('.mostraV', visor); if (!b) r.push('o documento não diz como ver a foto'); else { b.click(); await espera(200); if (!visor.open || !tem(visor)) r.push('mostrar os vivos não trouxe a foto de volta'); await liga(); } visor.close(); d.cita_vivo = era;
      adicionar.lista(); if ($('#anota [data-faz=manda],#anota [data-faz=baixa]')) r.push('a lista com nome de gente viva dá para mandar'); $('#anota').close(); return r;
    });
    ok(!fotos.length, `vivos escondidos: ${fotos}`);
    // a escolha fica guardada: aberta de novo, a página não volta a mostrar os nomes sozinha
    await abre(p, arq); await esp(700); ok(await p.evaluate(() => estado.esconder && $('#bVivos').getAttribute('aria-checked') === 'true'), 'ao abrir de novo, os nomes dos vivos voltaram sozinhos'); await poeNomes();
  }

  }
  if (faz('lados')) {
  // um lado só, ou a família de um meio-irmão: a árvore troca, o título muda, nada passa da tela, e depois volta a família inteira
  await p.evaluate(() => { localStorage.clear(); }); await abre(p, arq); await esp(500); await poeNomes();
  const inteiro = await p.evaluate(() => ({ lados: RECORTES, tit: $('#bInicio').textContent, n: PES.size, op: $$('#sRecorte option').length })), escolhe = async r => { await p.evaluate(() => { menu.aberto || $('#bMostrar').click(); }); await esp(350); await Promise.all([p.waitForNavigation({ timeout: 15000 }).catch(() => {}), p.selectOption('#sRecorte', r)]); await pronta(p); await esp(700); await poeNomes(); };
  ok(inteiro.op === (inteiro.lados.length ? inteiro.lados.length + 1 : 0), 'a escolha de quem aparece não tem todas as opções'); if (vivosDe[arq]) ok(inteiro.lados.join() === '2,3,i1', `as escolhas são ${inteiro.lados}`);
  for (const r of inteiro.lados) {
    await escolhe(r); const v = await p.evaluate(() => ({ r: RECORTE, sel: $('#sRecorte').value, tit: $('#bInicio').textContent, doc: document.title, volta: !!$('#bInteira').offsetWidth, n: PES.size, perto: filhosDe('p1').length + irmaosDo('p1').length, outro: [...PES.values()].some(x => !INTEIRA.pessoas.some(y => y.nome === x.nome)), anota: !!adicionar || $$('#bMais').some(b => b.offsetWidth) }));
    ok(v.r === r && v.sel === r && v.volta, `escolha ${r}: não ficou guardada, ou não há como voltar: ${JSON.stringify(v)}`); ok(v.n > 1 && v.perto > 0 && (r[0] === 'i' ? v.outro || n.sem : v.n < inteiro.n && !v.outro), `escolha ${r}: não trouxe as pessoas certas: ${JSON.stringify(v)}`);
    ok(v.tit && v.tit !== inteiro.tit && v.doc === v.tit, `escolha ${r}: o título não mudou`); ok(!v.anota, `escolha ${r}: dá para anotar alguém com o endereço errado`);
    const soltos = await p.evaluate(() => [...GENTE.values()].filter(x => !x.mesmo && caminhoAte(x.id).length === 0).map(x => x.id)); ok(!soltos.length, `escolha ${r}: gente sem ligação com ninguém: ${soltos.slice(0, 5)}`);
    for (const m of MODOS) { await p.evaluate(m => modo(m), m); await esp(350); await cabe(`escolha ${r}, ${m}`); const e = await encosta(); ok(!e.length, `escolha ${r}, ${m}: ${e}`); ok(await p.evaluate(m => atual().pontos().size > (m === 'mapa' ? -1 : 0), m), `escolha ${r}: a vista ${m} ficou vazia`); } await foto('escolha-' + r);
    const ruins = await p.evaluate(async () => { const r = []; for (const x of GENTE.values()) if (!x.mesmo) { abreGente(x.id); if (painel.hidden || !$('h2', painel)?.textContent.includes(nomeDe(x.id))) r.push(x.id); } fechaPainel(); return r; }); ok(!ruins.length, `escolha ${r}: fichas que não abriram: ${ruins.slice(0, 5)}`);
    for (const a of await p.evaluate(() => $$('#abas [data-aba]').filter(b => !b.hidden && b.dataset.aba !== 'arvore').map(b => b.dataset.aba))) { await p.evaluate(a => aba(a), a); await esp(150); ok(await paginaAberta(a), `escolha ${r}: a página ${a} ficou vazia`); } await p.evaluate(() => aba('arvore'));
    if (!n.sem) { const t = await p.evaluate(async () => { const e = ms => new Promise(f => setTimeout(f, ms)), l = new Set(); $('#bVivos').click(); await e(250); const ve = () => testaVivos([document.title, document.body.innerText, ...$$('#sRecorte option, svg text, svg title').map(o => o.textContent), ...$$('[aria-label],[title]').flatMap(o => [o.getAttribute('aria-label'), o.title])].join(' ')).forEach(x => l.add(x)); for (const m of MODOS) { modo(m); await e(250); ve(); } for (const a of ['documentos', 'tempo', 'duvidas', 'resumo']) { aba(a); await e(150); ve(); } aba('arvore'); $('#bVivos').click(); await e(150); return [...l]; }); ok(!t.length, `escolha ${r}: nome de gente viva à mostra com os vivos escondidos: ${t}`); }
  }
  if (inteiro.lados.length) { await Promise.all([p.waitForNavigation({ timeout: 15000 }).catch(() => {}), p.click('#bInteira')]); await pronta(p); await esp(500); ok(await p.evaluate(n => !RECORTE && PES.size === n && !$('#bInteira').offsetWidth, inteiro.n), 'não voltou para a família inteira'); await poeNomes(); }
  }
  if (faz('tamanhos')) {
  // a janela muda de tamanho sem quebrar
  for (const [w, h] of [[1100, 700], [768, 1024], [360, 640], [844, 390], [width, height]]) {
    await p.setViewportSize({ width: w, height: h }); await esp(120);
    for (const m of MODOS) { await p.evaluate(m => modo(m), m); await cabe(`${m} em ${w}x${h}`); const e = await encosta(); ok(!e.length, `${m} em ${w}x${h}: ${e}`); }
    await p.evaluate(() => modo('datas')); await esp(120); const fora = await p.evaluate(() => $$('#palcoDatas .fl').filter(e => e.offsetWidth !== 0 && getComputedStyle(e).display !== 'none').flatMap(e => $$('text', e)).filter(t => { const r = t.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; }).map(t => t.textContent).slice(0, 3)); ok(!fora.length, `datas em ${w}x${h}: o texto passa da borda: ${fora}`);
  }
  // em janela baixa ou estreita, nada fica atrás de nada: a Árvore abre com a pessoa 1 e os pais inteiros, e todo botão de Compartilhar e dos menus responde ao toque
  const responde = s => p.evaluate(s => $$(s).filter(b => b.offsetWidth && !b.disabled && getComputedStyle(b).visibility !== 'hidden').filter(b => { b.scrollIntoView({ block: 'center', inline: 'center' }); const q = b.getBoundingClientRect(), e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return !(e && (b === e || b.contains(e))); }).map(b => b.textContent.trim().slice(0, 20) || b.getAttribute('aria-label')), s);
  for (const [w, h] of cel ? [[390, 844], [360, 640], [667, 375]] : [[1280, 720], [1024, 700], [720, 450]]) {
    await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => { fechaPainel(); modo('familia'); arvore.vista.tocado = false; arvore.entrou = false; localStorage.clear(); }); await abre(p, arq); await esp(600); await p.evaluate(() => modo('arvore')); await esp(500);
    const a = await p.evaluate(() => { const L = areaLivre(innerWidth, innerHeight), r = []; for (const q of [1, 2, 3]) { const e = $(`#svgArvore .cel[data-pos="${q}"]`), b = e && (e.querySelector('.casa,rect') || e).getBoundingClientRect(); if (b && (b.top < L.t - 2 || b.bottom > L.b + 2 || b.left < -2 || b.right > innerWidth + 2)) r.push(`p${q} em ${Math.round(b.left)},${Math.round(b.top)}`); } return r; }); ok(!a.length, `arvore em ${w}x${h}: ao abrir, fora da tela ou atrás dos botões: ${a}`);
    await p.evaluate(() => { modo('leque'); imagem.abre({}); }); await esp(500); const t = await responde('#folhaI button'); ok(!t.length, `compartilhar em ${w}x${h}: botão tapado: ${t}`); await p.keyboard.press('Escape'); await quando(() => !$('#folhaI').open);
    for (const m of MODOS) { await p.evaluate(m => modo(m), m); await esp(60); await p.evaluate(() => $('#bMostrar').click()); await esp(120); const l = await p.evaluate(() => $$('#menuMostrar, #menuMostrar *').filter(e => e.offsetWidth && !e.matches('.so-fala') && getComputedStyle(e).overflowX !== 'visible' && !e.closest('select') && e.scrollWidth > e.clientWidth + 1).map(e => e.id || e.className)); ok(!l.length, `${m} em ${w}x${h}: o menu corta ${l}`); await p.keyboard.press('Escape'); await esp(40); }
  }
  // com o celular deitado e o teclado aberto, o campo onde se escreve o nome fica à vista
  if (!n.sem) { await p.setViewportSize({ width: 844, height: 390 }); await p.evaluate(() => adicionar.abre({ de: 'p2', como: 'irmao' })); await quando(() => !!$('#anotaN')); await p.evaluate(() => $('#anotaN').focus()); await p.setViewportSize({ width: 844, height: 190 }); await esp(500); ok(await p.evaluate(() => { const q = $('#anotaN').getBoundingClientRect(), e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return q.height >= 40 && q.top >= 0 && q.bottom <= innerHeight && e === $('#anotaN'); }), 'anotar: com o teclado aberto, o campo do nome não aparece'); await p.keyboard.press('Escape'); await p.evaluate(() => $('#anota').close()); }
  // o Leque mostra a bandeira de quase todo mundo também em janela pequena, onde as fatias são finas
  if (!cel) { await p.setViewportSize({ width: 780, height: 480 }); await p.evaluate(() => { modo('leque'); leque.vista.tocado = false; leque.cabe(0); }); await esp(700); const b = await p.evaluate(() => { const com = [...leque.C.values()].filter(c => c.tipo === 'pessoa' && c.pos > 1 && origemDe('p' + c.pos)).length; return [new Set($$('#svgLeque [data-bandeira]').map(e => e.dataset.bandeira)).size, com]; }); ok(b[0] >= b[1] * .9, `leque em 780x480: só ${b[0]} de ${b[1]} bandeiras`); }
  // sem histórias, o botão Histórias some de verdade; e sem JavaScript a página diz o que fazer
  await p.setViewportSize({ width, height }); ok(await p.evaluate(() => { const b = $('#abas [data-aba=historias]'), era = b.hidden; b.hidden = true; const some = !b.offsetWidth; b.hidden = era; return some; }), 'o botão Histórias aparece mesmo escondido');
  ok(await p.evaluate(() => { const h = document.documentElement, era = h.dataset.js; delete h.dataset.js; const l = [...document.body.children].filter(e => e.offsetWidth), sim = l.length === 1 && l[0].matches('.semjs') && l[0].innerText.includes('navegador'); h.dataset.js = era; return sim && !$('.semjs').offsetWidth; }), 'sem JavaScript, a página não diz como abrir');
  await abre(p, arq); await esp(500);
  // a página aberta numa aba escondida nasce com a janela sem tamanho. Quando a janela aparece, a vista de começo, as gerações e o tamanho do desenho são os de sempre
  const comeco = () => p.evaluate(() => { const V = atual().vista; return [estado.modo, estado.geracoes, estado.modo === 'leque' ? leque.G : 0, Math.round(V.k * 100), document.querySelector('#legenda').open]; });
  await p.evaluate(() => localStorage.clear()); await abre(p, arq); await esp(900); const certo = await comeco();
  await p.setViewportSize({ width: cel ? 1400 : 40, height: 40 }); await p.evaluate(() => localStorage.clear()); await abre(p, arq); await esp(700); await p.setViewportSize({ width, height }); await quando(c => atual().pontos().size > 1 && estado.modo === c, certo[0]); await esp(300); const veio = await comeco();
  ok(veio.join() === certo.join(), `aberta com a janela escondida, a página começou diferente: ${veio}, e o certo é ${certo}`);
  }
  ok(!erros.length, `erros no console: ${erros.slice(0, 4).join(' | ')}`); await c.close();
}

/* Claro, escuro e o voo entre as vistas, com o movimento ligado e o aparelho no escuro */
async function testaTema(b, arq, [tela, width, height]) {
  if (!faz('tema')) return;
  const onde = `${path.basename(arq, '.html')}, ${tela}, tema`, cel = tela === 'celular', erros = [], ok = (cond, oque) => { feitas++; if (!cond) falhas.push(`${onde}: ${oque}`); };
  const c = await b.newContext({ viewport: { width, height }, isMobile: cel, hasTouch: cel, colorScheme: 'dark', offline: !servidor }), p = await c.newPage(), esp = ms => p.waitForTimeout(ms);
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && erros.push(`${m.text()} (linha ${m.location().lineNumber + 1})`)); await abre(p, arq); await esp(1000);
  /* A cor de cada texto contra o que está atrás dele, e as duplas de cor que o desenho usa */
  const cores = () => p.evaluate(async partes => {
    const tela = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), memo = new Map(), rgba = c => { if (!memo.has(c)) { tela.clearRect(0, 0, 1, 1); tela.fillStyle = c; tela.fillRect(0, 0, 1, 1); memo.set(c, [...tela.getImageData(0, 0, 1, 1).data]); } return memo.get(c); };
    const luz = ([r, g, b]) => [r, g, b].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), sobre = (a, b) => a.map((v, i) => i < 3 ? v * a[3] / 255 + b[i] * (1 - a[3] / 255) : 255), razao = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
    const r = new Set(), e = document.createElement('i'), ve = (cl, v) => { e.className = cl; e.style.color = `var(${v})`; return rgba(getComputedStyle(e).color); }; document.body.append(e);
    for (const [cl, a, b] of [...['--fundo', '--folha', '--folha2'].flatMap(b => [['', '--tinta', b], ['', '--tinta2', b]]), ['', '--acao', '--fundo'], ['', '--acao', '--folha'], ['', '--naAcao', '--acao'], ...[0, 4, 5, 6, 7].flatMap(t => [['t' + t, '--f', '--c'], ['t' + t, '--f', '--c2'], ['t' + t, '--f', '--folha']])]) { const k = razao(ve(cl, a), ve(cl, b)); if (k < 4.5) r.add(`${cl} ${a} em ${b}: ${k.toFixed(2)}`); }
    e.remove(); const fundo = x => { const l = []; for (let y = x; y; y = y.parentElement) { const s = getComputedStyle(y); if (s.backgroundImage !== 'none' && y !== document.body) return null; const f = rgba(s.backgroundColor); l.push(f); if (f[3] === 255) break; } return l.reverse().reduce((a, f) => sobre(f, a), [255, 255, 255, 255]); };
    for (const a of partes) { aba(a); await new Promise(f => setTimeout(f, 260)); for (const x of $$(`#aba-${a} *, .topo *, .barra *`)) {
      if (x.closest('svg') || !x.offsetWidth || !x.checkVisibility?.({ opacityProperty: true }) || ![...x.childNodes].some(q => q.nodeType === 3 && q.data.trim()) || x.closest(':disabled')) continue;
      const f = fundo(x), s = getComputedStyle(x), px = parseFloat(s.fontSize), k = f && razao(sobre(rgba(s.color), f), f); if (f && k < (px >= 24 || px >= 18.6 && s.fontWeight >= 600 ? 3 : 4.5)) r.add(`${a}: ${x.tagName}.${x.className} "${x.textContent.trim().slice(0, 20)}" ${k.toFixed(2)}`);
    } }
    aba('arvore'); const f = rgba(getComputedStyle(document.body).backgroundColor); return { r: [...r], escura: luz(f) < .1, clara: luz(f) > .9, letra: razao(rgba(getComputedStyle(document.body).color), f) };
  }, ['historias', 'documentos', 'tempo', 'duvidas', 'resumo'].filter(a => a !== 'historias' || temHist));
  const temHist = await p.evaluate(() => !!HIST.length), escolhe = async t => { await p.click('#bMostrar'); await esp(450); await p.click(`[data-tema=${t}]`); await esp(500); await p.keyboard.press('Escape'); await esp(100); };
  for (const [t, escura] of [['auto', true], ['claro', false], ['escuro', true]]) {
    await escolhe(t); const x = await cores(); ok(x.escura === escura && x.clara === !escura && x.letra > 10, `${t}: a página não ficou ${escura ? 'escura' : 'clara'}`); ok(!x.r.length, `${t}: letra difícil de ler: ${x.r.slice(0, 6).join('; ')}`);
    ok(await p.evaluate(t => guarda.le('tema') === t && $(`[data-tema=${t}]`).getAttribute('aria-pressed') === 'true', t), `${t}: a escolha não ficou guardada`);
  }
  // no escuro, a imagem salva sai clara, e a página continua escura
  for (const m of MODOS) {
    const r = await p.evaluate(async m => { modo(m); await new Promise(f => setTimeout(f, 900)); const x = await imagem.faz(), i = await createImageBitmap(x.arquivo), c = document.createElement('canvas'); c.width = 60; c.height = 60; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 60, 60); const d = g.getImageData(0, 0, 60, 60).data; let n = 0; for (let k = 0; k < d.length; k += 4) if (d[k] + d[k + 1] + d[k + 2] > 540) n++; return { n: n / 3600, escuro: tema.escuro && !matchMedia('print').matches && getComputedStyle(document.body).backgroundColor, sobra: document.documentElement.className }; }, m);
    ok(r.n > .6 && r.escuro === 'rgb(0, 0, 0)' && !r.sobra, `${m}: a imagem salva no escuro: ${JSON.stringify(r)}`);
  }
  // com a ficha aberta, o nome do centro é escrito duas vezes, uma em cima da outra: as duas têm que ter a mesma largura, ou aparece um fantasma
  const fantasma = await p.evaluate(async () => { modo('leque'); await new Promise(f => setTimeout(f, 900)); const q = [...PES.keys()].filter(q => !FORA.has(q) && q > 7)[0] || 2; abrePessoa(q); await new Promise(f => setTimeout(f, 1800)); const w = e => $$('.miolo .mt', e).map(t => t.getBBox().width), a = w(leque.letras), b = w(leque.luz); fechaPainel(); return { a, b, bom: !b.length || a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1.2) }; });
  ok(fantasma.bom, `leque: o nome do centro saiu em dobro: ${JSON.stringify(fantasma)}`); await esp(900);
  // no computador, o fundo escuro da janela de anotar some aos poucos com ela, e não de uma vez no fim
  if (!cel && await p.evaluate(() => !!adicionar && !!$('#bMais')?.offsetWidth)) {
    await p.evaluate(() => { fechaPainel(); modo('leque'); }); await esp(600); await p.click('#bMais'); await esp(900);
    await p.evaluate(() => { const d = $('#anota'), v = $('.veuA', d); window.veus = []; const f = () => { if (!d.open) return; if (d.classList.contains('saindo')) veus.push(+getComputedStyle(v).opacity); requestAnimationFrame(f); }; f(); });
    await p.click('#anota [data-faz=fecha]'); await esp(900); const v = await p.evaluate(() => ({ v: veus, aberta: $('#anota').open })); ok(!v.aberta && v.v.length > 2 && Math.min(...v.v) < .3, `anotar: o fundo escuro não some aos poucos: ${v.v.slice(-3)}`);
  }
  // com o movimento ligado, a mão não espera: a ficha abre no próprio toque, o X responde enquanto ela ainda anda, o segundo toque muda o centro do Leque, e os nomes nunca somem ao mudar as gerações
  const doTema = await p.evaluate(() => { fechaPainel(); modo('leque'); return new Promise(f => setTimeout(() => { leque.vista.tocado = false; leque.cabe(0); const c = [...leque.C.values()].find(c => c.tipo === 'pessoa' && c.pos > 1 && c.pos < 8 && [...leque.C.values()].some(d => d.pos >> 1 === c.pos)); const e = c && $(`#svgLeque .cel[data-pos="${c.pos}"]`), b = e?.getBoundingClientRect(); for (let i = 21; b && i < 400; i++) { const x = b.x + b.width * (i % 20) / 20, y = b.y + b.height * Math.floor(i / 20) / 20; if (document.elementFromPoint(x, y)?.closest('.cel') === e) { f([c.pos, x, y]); return; } } f(null); }, 1200)); });
  if (doTema) {
    const [q, x, y] = doTema, escuta = () => p.evaluate(() => { window.abriuNoToque = null; addEventListener('click', () => setTimeout(() => { window.abriuNoToque = !painel.hidden; }, 0), { once: true, capture: true }); }); await escuta(); await p.mouse.click(x, y); await p.waitForFunction(() => window.abriuNoToque !== null, null, { timeout: 2000 }).catch(() => {}); const sel = await p.evaluate(() => estado.sel), no = await p.evaluate(() => window.abriuNoToque);
    ok(no && sel, 'leque: a ficha não abriu no próprio toque'); if (no && sel === q) { await p.mouse.click(x, y); await esp(900); ok(await p.evaluate(q => painel.hidden && leque.raiz === q, q), 'leque: o segundo toque não mudou o centro'); await p.evaluate(() => { fechaPainel(); $('#lequeVolta button')?.click(); }); await esp(900); }
  }
  const nus = await p.evaluate(async () => { modo('leque'); await new Promise(f => setTimeout(f, 900)); const soma = () => (leque.camadas || []).reduce((s, e) => s + $$('.rot', e).length * getComputedStyle(e).opacity, 0) || $$('#svgLeque .rot').length; let menor = 1e9; for (const s of ['#gMenos', '#gMais']) { if ($(s).disabled) continue; $(s).click(); const t = performance.now(); while (performance.now() - t < 700) { await new Promise(requestAnimationFrame); menor = Math.min(menor, soma()); } } return [menor, $$('#lequeLetras').length]; }); ok(nus[0] > 1 && nus[1] <= 1, `leque: ao mudar as gerações, os nomes somem: ${nus}`);
  if (cel) for (const ms of [60, 260]) { await p.evaluate(() => modo('arvore')); await esp(700); const c = await p.evaluate(() => { const b = $('#svgArvore .cel[data-pos="1"]').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }); await p.mouse.click(...c); await esp(ms); const x = await p.evaluate(() => { const b = $('[data-fecha]', painel)?.getBoundingClientRect(); if (!b || b.top > innerHeight - 30) return 'longe'; const x = b.x + b.width / 2, y = b.y + b.height / 2, e = document.elementFromPoint(x, y), o = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, button: 0, pointerId: 1, isPrimary: true, pointerType: 'touch' }; for (const n of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(n, { ...o, buttons: n === 'pointerdown' ? 1 : 0 })); e.dispatchEvent(new MouseEvent('click', { ...o, detail: 1 })); return e.closest('[data-fecha]') ? 'tocou' : 'tapado'; }); if (x !== 'longe') ok(x === 'tocou' && await p.waitForFunction(() => painel.hidden, null, { timeout: 3000 }).then(() => true, () => false), `celular: o X não respondeu ${ms} ms depois de a ficha abrir: ${x}`); await p.evaluate(() => fechaPainel()); await esp(400); }
  // fechar um papel e logo tocar em outro: o segundo abre, e nada fica para trás
  if (await p.evaluate(() => D.documentos.length > 2)) {
    await p.evaluate(() => aba('documentos')); await esp(900); const dois = await p.evaluate(() => $$('#aba-documentos [data-doc]').slice(0, 2).map(e => e.dataset.doc)); await p.click(`#aba-documentos [data-doc="${dois[0]}"]`); await esp(900); const topo = await p.evaluate(() => [visor.scrollTop, Math.round($('[data-vfecha]', visor).getBoundingClientRect().top)]); ok(!topo[0] && topo[1] >= 0, `documentos: tocado, o papel abriu rolado e sem o Fechar: ${topo}`); const onde = await p.evaluate(s => { const b = $(`#aba-documentos [data-doc="${s}"]`).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 3]; }, dois[1]); await p.click('[data-vfecha]'); await esp(60); await p.mouse.click(...onde); await esp(200);
    ok(await p.evaluate(s => visor.open && visor.dataset.slug === s, dois[1]), 'documentos: logo depois de fechar um papel, o outro não abriu'); await p.evaluate(() => visor.close()); await esp(900); ok(await p.evaluate(() => !$('.visorV.saindo') && !$$('#aba-documentos img').some(i => i.style.visibility === 'hidden')), 'documentos: sobrou pedaço do papel que se fechou'); await p.evaluate(() => aba('arvore')); await esp(500);
  }
  // abrir e fechar tudo às pressas acaba no estado do último toque, sem sobra
  const pressa = await p.evaluate(async () => { const espera = ms => new Promise(f => setTimeout(f, ms)), chaves = () => [...arvore.geo.keys()].sort().join(); modo('arvore'); await espera(900); arvore.tudo(true); await espera(1500); const certo = chaves(); arvore.tudo(false); await espera(1500); for (const ms of [30, 90, 160]) { arvore.tudo(true); await espera(ms); arvore.tudo(false); await espera(ms); } arvore.tudo(true); await espera(1600); const r = [chaves() === certo, !$('#svgArvore .levaA.sai'), !$('#svgArvore').classList.contains('voa')]; arvore.tudo(false); await espera(900); return r; }); ok(pressa.every(Boolean), `arvore: abrir e fechar às pressas: ${pressa}`);
  // quem chegou num ramo aberto não foge do dedo: apertado, o botão fica onde estava, e o clique abre o ramo
  const mira = () => p.evaluate(async () => {
    const espera = ms => new Promise(f => setTimeout(f, ms)), setas = () => $$('#svgArvore .seta').filter(e => !e.closest('.sai')).map(e => +e.dataset.seta); modo('arvore'); await espera(700); arvore.tudo(false); await espera(1200);
    for (let i = 0; i < 4; i++) { const q = setas().filter(q => estado.fechados.has(q)).sort((a, b) => b - a)[0]; if (!q) break; arvore.alterna(q); await espera(700); }
    const l = setas().filter(q => q > 1 && $(`#svgArvore [data-seta="${q}"]`).closest('.pes').parentNode !== arvore.cartoes).map(q => [q, arvore.geo.get('p' + q)]).sort((a, b) => Math.hypot(b[1].x, b[1].y) - Math.hypot(a[1].x, a[1].y)), ruins = []; if (!l.length) return null;
    const olha = rs => { for (const r of rs) { if (r.cssRules?.length) olha(r.cssRules); if (!r.selectorText?.includes(':active') || !(r.style.transform || r.style.scale)) continue; for (const e of $$(r.selectorText.replaceAll(':active', ''))) if (e.closest('#svgArvore') && $$('.cel,.deLado', e).length > 1) { ruins.push(r.selectorText); break; } } }; for (const s of document.styleSheets) olha(s.cssRules);
    const [q, g] = l[0], V = arvore.vista, t = V.tamanho(); V.vai(t.w / 2 - g.x, t.h / 2 - g.y, 1, 0); await espera(150); const b = $(`#svgArvore [data-seta="${q}"] .bola`).getBoundingClientRect(); return { q, ruins, x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }), ondeEsta = q => p.evaluate(q => { const b = $(`#svgArvore .cel[data-pos="${q}"] .alvo, #svgArvore .cel[data-pos="${q}"] .casa`).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, q);
  const m1 = await mira(); ok(m1, 'arvore: nenhum botão dentro de um ramo aberto para apertar');
  if (m1) {
    ok(!m1.ruins.length, `arvore: apertar um botão mexe em vários cartões de uma vez: ${m1.ruins}`);
    let a = await ondeEsta(m1.q); for (let i = 0; i < 40; i++) { await esp(100); const b = await ondeEsta(m1.q), parou = Math.hypot(b[0] - a[0], b[1] - a[1]) < .1; a = b; if (parou) break; } // o ramo aberto ainda pode estar chegando ao lugar
    Object.assign(m1, await p.evaluate(q => { const b = $(`#svgArvore [data-seta="${q}"] .bola`).getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }, m1.q)); await p.mouse.move(m1.x, m1.y); await p.mouse.down(); await esp(200); const z = await ondeEsta(m1.q), foge = Math.hypot(z[0] - a[0], z[1] - a[1]); ok(foge < 1.5, `arvore: apertado, o cartão fugiu ${Math.round(foge)} pontos`); await p.mouse.move(m1.x + 40, m1.y + 30); await p.mouse.move(m1.x + 60, m1.y + 40); await p.mouse.up(); await esp(500);
    const m2 = await mira(), era = await p.evaluate(q => estado.fechados.has(q), m2.q); await p.mouse.click(m2.x, m2.y); ok(await p.waitForFunction(([q, e]) => estado.fechados.has(q) !== e, [m2.q, era], { timeout: 2000 }).then(() => true, () => false), 'arvore: o clique no botão de um ramo aberto não pegou'); await esp(700);
  }
  // trocar de vista às pressas: só a última fica, inteira, e o voo não deixa nada para trás
  for (const [ordem, ms] of [[[...MODOS, ...MODOS].reverse(), 70], [['arvore', 'leque', 'arvore', 'datas', 'leque'], 230]]) {
    for (const m of ordem) { await p.evaluate(m => modo(m), m); await esp(ms); } await esp(1300);
    const r = await p.evaluate(([m, P]) => ({ modo: estado.modo === m, vistas: Object.keys(P).filter(k => { const s = getComputedStyle($(P[k])); return s.display !== 'none' && +s.opacity > .01; }), luz: +getComputedStyle($(P[m])).opacity, sobra: $$('#quadro > canvas').length }), [ordem.at(-1), PALCO]);
    ok(r.modo && r.vistas.length === 1 && r.vistas[0] === ordem.at(-1) && r.luz === 1 && !r.sobra, `trocar de vista às pressas: ${JSON.stringify(r)}`);
  }
  ok(!erros.length, `erros no console: ${erros.slice(0, 4).join(' | ')}`); await c.close();
}

/* Primos que casaram: o irmão de um antepassado também é antepassado. "Abrir tudo" não pode desenhar ninguém duas vezes, com "mesmo_que" escrito ou achado sozinho */
async function testaPrimos(b, marcado) {
  const pasta = path.join(tmp, 'primos' + marcado), arq = pasta + '.html', onde = `primos que casaram${marcado ? '' : ', sem mesmo_que'}`, ok = (cond, oque) => { feitas++; if (!cond) falhas.push(`${onde}: ${oque}`); }; fs.mkdirSync(pasta, { recursive: true });
  const x = (pos, nome, anos, o = {}) => ({ pos, nome, sexo: pos % 2 ? 'F' : 'M', anos, nivel: 'certo', ...o }), F = ['Tomé Buriti', '1850 a 1920'], M = ['Clara Angico', '1855 a 1930'], pessoas = [x(1, 'Rita Buriti', '1930 a 1999'), x(2, 'Bento Buriti', '1900 a 1970'), x(3, 'Joana Buriti', '1904 a 1980'), x(4, 'Raul Buriti', '1875 a 1940', { irmaos: [{ nome: 'Lia Buriti', sexo: 'F', anos: '1880 a 1950', filhos: [{ nome: 'Davi Buriti', sexo: 'M', anos: '1905 a 1960' }] }] }), x(5, 'Ana Imbuia', '1879 a 1950'), x(6, 'Hugo Buriti', '1878 a 1944'), x(7, 'Dora Cedro', '1880 a 1951'),
    x(8, ...F), x(9, ...M), x(12, ...F, marcado ? { mesmo_que: 8 } : {}), x(13, ...M, marcado ? { mesmo_que: 9 } : {}), x(16, 'Abel Buriti', '1820 a 1880'), ...(marcado ? [] : [x(24, 'Abel Buriti', '1820 a 1880')])];
  for (const [n, d] of [['pessoas', { pessoas }], ['familia', { titulo: 'Família Buriti' }], ['documentos', { documentos: [] }], ['lugares', { lugares: [] }]]) fs.writeFileSync(path.join(pasta, n + '.json'), JSON.stringify(d));
  execFileSync(process.env.PYTHON || 'python3', ['-B', path.join(FERRA, 'monta.py'), pasta, path.join(pasta, 'fotos'), arq], { stdio: ['ignore', 'ignore', 'inherit'] }); paginas.push(arq);
  const c = await b.newContext({ viewport: { width: 1440, height: 860 }, reducedMotion: 'reduce', offline: !servidor }), p = await c.newPage(); await abre(p, arq); await p.waitForTimeout(500);
  const r = await p.evaluate(async () => { modo('arvore'); await new Promise(f => setTimeout(f, 500)); $('#aAbrir').click(); await new Promise(f => setTimeout(f, 1200)); const l = [...$$('#svgArvore .cel:not(.vaga)').map(e => +e.dataset.pos).filter(q => !ePonteiro(q)).map(q => 'p' + q), ...$$('#svgArvore .deLado').map(e => noDe(e.dataset.irm).id)]; return { n: l.length, dois: l.filter((q, i) => l.indexOf(q) !== i), pont: [...PES.keys()].filter(ePonteiro), gente: [...GENTE.values()].filter(x => !x.mesmo).length }; });
  ok(!r.dois.length && r.n === r.gente, `"Abrir tudo" repetiu ou perdeu gente: ${JSON.stringify(r)}`); ok(r.pont.join() === (marcado ? '12,13' : '12,13,24'), `os atalhos são ${r.pont}`); await c.close();
}

const b = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
const quais = [...paginas]; // testaPrimos põe mais páginas na lista
const roda = (f, a, t) => () => f(b, a, t).catch(e => falhas.push(`${path.basename(a)}, ${t[0]}: parou: ${e.message.split('\n')[0]}`));
const fila = [testa, testaTema].flatMap(f => quais.flatMap(a => TELAS.map(t => roda(f, a, t)))); if (!args.length && !so) fila.push(() => testaPrimos(b, 1), () => testaPrimos(b, 0));
try { await Promise.all(Array.from({ length: 6 }, async () => { while (fila.length) await fila.shift()(); })); } // seis de cada vez: com mais, a máquina da checagem atrasa os movimentos, e o teste mede no meio deles

finally { await b.close(); if (servidor) servidor.close(); }
console.log(`${feitas} conferências em ${paginas.length} página(s) e ${TELAS.length} telas. Falhas: ${falhas.length}.`);
falhas.forEach(f => console.log(' falhou:', f));
process.exit(falhas.length ? 1 : 0);
