// A ordem das histórias pelo texto livre de `anos`. Só precisa do Node:
//   node --test ferramentas/arvore/testes/testa_ordem_historias.mjs
// Para conferir também um historias.json de verdade: HISTORIAS=/caminho/historias.json
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const fonte = fs.readFileSync(new URL('../js/6c-historias.js', import.meta.url), 'utf8'), comeco = fonte.slice(0, fonte.indexOf('let histSel'));
const monta = historias => new Function('D', comeco + '; return { HIST, HORD, anoDaHist };')({ historias });
const { anoDaHist: ano } = monta([]), ordem = l => monta(l.map((anos, i) => ({ anos, i }))).HORD;

for (const [texto, quer] of [
  ['1946', 1946], ['1876 a 1890', 1876], ['1700 até hoje', 1700], ['1800 em diante', 1800], ['12/05/1923', 1923], ['maio de 1923', 1923],
  ['década de 1950', 1950], ['cerca de 1950 em diante', 1950], ['por volta de 1870', 1870], ['entre 1810 e 1820', 1810],
  ['antes de 1437', 1436.5], ['Antes do ano de 1437', 1436.5], ['até 1700', 1699.5], ['antes de cerca de 1700', 1699.5], ['depois de 1437', 1437.5], ['após 1437', 1437.5],
  ['século XVII em diante', 1601], ['século 16', 1501], ['séculos XVI a XVIII', 1501], ['SÉCULO xix', 1801], ['seculo XIV', 1301], ['séc. IX', 801], ['sécs. XVI e XVII', 1501], ['séculos 17 e 18', 1601],
  ['antes do século XVIII', 1700.5], ['depois do século XVIII', 1701.5], ['fim do século XIX, 1898', 1801], ['1898, fim do século XIX', 1898], ['se\u0301culo XVII', 1601],
  ['?', 9999], ['', 9999], [undefined, 9999], [null, 9999], ['sem data', 9999], ['século passado', 9999], ['século vários', 9999], [1908, 1908]
]) test(`ano de ${JSON.stringify(texto)}`, () => assert.equal(ano(texto), quer));

test('sem data vai para o fim e o empate fica na ordem do arquivo', () =>
  assert.deepEqual(ordem(['?', '1900', 'década de 1900', 'sem data', 'século XX', 'antes de 1900', '1900 a 1910']).map(h => h.i), [5, 1, 2, 6, 4, 0, 3]));

if (process.env.HISTORIAS) test('o arquivo de verdade: ninguém some, a cronologia não quebra e a próxima segue a lista', () => {
  const d = JSON.parse(fs.readFileSync(process.env.HISTORIAS, 'utf8')), l = d.historias || d, { HIST, HORD } = monta(l), n = HORD.length;
  assert.equal(n, l.length); assert.equal(new Set(HORD.map(h => h.slug)).size, l.length); assert.deepEqual(HIST, l);
  for (let i = 1; i < n; i++) { const a = ano(HORD[i - 1].anos), b = ano(HORD[i].anos); assert.ok(a < b || a === b && HIST.indexOf(HORD[i - 1]) < HIST.indexOf(HORD[i]), `${HORD[i - 1].anos} antes de ${HORD[i].anos}`); }
  assert.ok(HORD.every(h => ano(h.anos) !== 9999), 'há história sem data entendida');
  let h = HORD[0]; const vistas = []; do { vistas.push(h); h = HORD[(HORD.indexOf(h) + 1) % n]; } while (h !== HORD[0] && vistas.length <= n); assert.deepEqual(vistas, HORD);
});
