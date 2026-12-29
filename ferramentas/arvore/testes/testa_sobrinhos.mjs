// Primos (filhos de tios) têm de ficar todos no mesmo andar.
//   node --test testes/testa_sobrinhos.mjs      (não precisa de navegador)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const fonte = fs.readFileSync(new URL('../js/4b-irmaos.js', import.meta.url), 'utf8');
const trecho = fonte.slice(fonte.indexOf('const largFilhos'), fonte.indexOf('/* A altura de cada linha'));
const IL = 86, IC = 8, largura = n => n * (IL + IC) - IC;
const ger = p => Math.floor(Math.log2(p)) + 1;

/* A mãe (posição 3) tem irmãos lado a lado, separados por IC, a partir de `inicio`. */
function apertados(filhosDeCada, inicio = 200) {
  let c = inicio;
  const r = filhosDeCada.map((n, i) => { const w = n ? Math.max(IL, largura(n)) : IL, q = { x: { i, filhos: Array(n).fill({}) }, cx: c + w / 2 }; c += w + IC; return q; });
  const geo = new Map([[1, { x: 0, w: 124, id: 102 }], [3, { x: 0, w: 100 }]]);
  const f = new Function('lugaresIrm', 'ger', 'IC', 'IL', trecho + '; return sobrinhosApertados;')(p => (p === 3 ? { r } : null), ger, IC, IL);
  return [...f(geo)].sort();
}

test('filhos de tios vizinhos cabem na linha de baixo', () => {
  assert.deepEqual(apertados([0, 1, 2]), []);
  assert.deepEqual(apertados([0, 2, 1]), []);
  assert.deepEqual(apertados([3, 2, 4]), []);
});

test('se um grupo de primos não cabe, todos ficam no mesmo andar', () => {
  // o primeiro tio fica em cima dos cartões da pessoa 1: os filhos dele não podem descer
  assert.deepEqual(apertados([1, 2], 100), ['3:0', '3:1']);
});

test('quem não tem filhos não entra na conta', () => {
  assert.deepEqual(apertados([0, 0]), []);
});

test('quem tem filhos ganha espaço ao redor, sem o cartão esticar', () => {
  const lugares = fonte.slice(fonte.indexOf('function lugaresIrm'), fonte.indexOf('/* Os pares ficam do lado de fora'));
  const filhos = [{ i: 0, filhos: [] }, { i: 1, filhos: [{}, {}, {}] }, { i: 2, filhos: [] }];
  const f = new Function('gruposIrm', 'ladoDe', 'lugaresPar', 'arvore', 'IL', 'IH', 'IC', 'IVAO', 'GVAO', 'CY',
    'const largFilhos = n => n * (IL + IC) - IC;' + lugares + '; return lugaresIrm;')(
    () => [{ filhos }], () => 1, () => null, { aperto: new Set() }, IL, 42, IC, 16, 18, 88);
  const { r } = f(3, 100);
  assert.deepEqual(r.map(q => q.w), [IL, IL, IL]);
  assert.equal(r[1].cx - r[0].cx, IL / 2 + IC + largura(3) / 2);
});
