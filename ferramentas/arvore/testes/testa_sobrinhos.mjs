// Primos (filhos de tios) têm de ficar todos no mesmo andar, sem um cartão em cima do outro.
//   node --test testes/testa_sobrinhos.mjs      (não precisa de navegador)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const fonte = fs.readFileSync(new URL('../js/4b-irmaos.js', import.meta.url), 'utf8');
const trecho = fonte.slice(fonte.indexOf('const L_ABAIXO'), fonte.indexOf('/* Por onde o trilho de uma coluna passa'));
const L_LARG = 140, L_PAR = 112, ALTO = 44;

/* casas: { id: [[par, [filhos]], ...] }. abre: quem está com a família à mostra. repetido: quem já tem lugar na árvore. Devolve o lugar de cada cartão e a fileira dele */
function desenha(ids, casas, { abre = Object.keys(casas), k = 6, repetido = [] } = {}) {
  const arvore = { postos: new Set() }, familiaDe = id => (casas[id] || []).map(([par, filhos], i) => ({ par, filhos, ordem: i + 1 }));
  const nomes = { arvore, familiaDe, temLugar: id => repetido.includes(id), famAberta: ch => abre.includes(ch.split('>').pop().replace(/'+$/, '')), medeLado: () => ({ h: ALTO }), noDe: id => ({ id, ramo: 4 }), nomeDe: id => id, rotFamilia: () => '', rotUniao: () => '', celular: () => false,
    L_LARG, L_PAR, A_PAD: 6, A_JUNTO: 5, L_ENTRE: 10, L_TRILHO: 12 };
  const { conjunto, espalha } = new Function(...Object.keys(nomes), trecho + '; return { conjunto, espalha };')(...Object.values(nomes));
  const r = { nos: [], caps: [], fam: [], longe: [] }, s = conjunto(3, ids, k, 'p3', []); espalha(s, 0, r);
  const abaixo = []; for (const f of r.longe) { const q = { nos: [], caps: [], fam: [], longe: [] }; espalha(f.set, 0, q); abaixo.push(...q.nos); }
  return { nos: r.nos, abaixo, fileira: Object.fromEntries([...r.nos, ...abaixo].map(n => [n.id, n.k])) };
}
const encosta = nos => nos.flatMap((a, i) => nos.slice(i + 1).filter(b => a.k === b.k && Math.abs(a.x - b.x) < (a.w + b.w) / 2 - .5 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 - .5).map(b => `${a.id} em ${b.id}`));

test('os filhos de todos os tios ficam na mesma fileira, tenham eles um filho ou seis', () => {
  for (const filhos of [[1, 2], [2, 1], [3, 2, 4], [1, 6], [0, 1, 2]]) {
    const casas = Object.fromEntries(filhos.map((n, i) => [`t${i}`, n ? [[`par${i}`, Array.from({ length: n }, (_, j) => `primo${i}.${j}`)]] : []])), r = desenha(Object.keys(casas), casas);
    assert.deepEqual([...new Set(r.nos.filter(n => /^t\d/.test(n.id)).map(n => n.k))], [6]);
    assert.deepEqual([...new Set(r.nos.filter(n => /^primo/.test(n.id)).map(n => n.k))], [5], `${filhos}`);
    assert.equal(r.nos.filter(n => /^primo/.test(n.id)).length, filhos.reduce((a, b) => a + b, 0)); assert.deepEqual(encosta(r.nos), [], `${filhos}`);
  }
});

test('a fileira dos primos é só deles: os casais ficam na de baixo', () => {
  const r = desenha(['t0'], { t0: [['par', ['primo']]], primo: [['p2', ['filho do primo']]] });
  assert.equal(r.fileira.primo, 5); assert.ok(r.fileira['filho do primo'] < 5); assert.notEqual(r.fileira['filho do primo'], 4);
});

test('quem casou duas vezes tem os filhos dos dois casamentos na mesma fileira', () => {
  const r = desenha(['t0', 't1'], { t0: [['a', ['a1', 'a2']], ['b', ['b1']]], t1: [['c', ['c1']]] });
  assert.deepEqual(['a1', 'a2', 'b1', 'c1'].map(q => r.fileira[q]), [5, 5, 5, 5]); assert.deepEqual(encosta(r.nos), []);
});

test('fechado, só o tio aparece. E quem já tem lugar na árvore não traz a família de novo', () => {
  const casas = { t0: [['par', ['primo']]] };
  assert.deepEqual(desenha(['t0'], casas, { abre: [] }).nos.map(n => n.id), ['t0']);
  assert.deepEqual(desenha(['t0'], casas, { repetido: ['t0'] }).nos.map(n => n.id), ['t0']);
});
