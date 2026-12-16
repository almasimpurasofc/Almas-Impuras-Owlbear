import assert from 'node:assert/strict';
import { assinatura, paraToken, doToken } from '../src/app-ficha.js';

const hab = 'pal-divina';
const x = { cls: [{ n: 'Paladino', l: 2 }], ss: { cont: [
  { n: 'Divina', v: 4, max: 6 },
  { hab, n: 'Divina', v: 1, max: 1 }
] } };
const f = paraToken(x);
const divina = ficha => ficha.rec.find(r => r.hab === hab);
assert.equal(f.rec.filter(r => !r.hab).length, 1);
const antes = assinatura(f);
Object.assign(divina(f), { m: 5, mf: 1 });
assert.notEqual(assinatura(f), antes);
divina(f).v = 3;
const y = doToken(x, f);
assert.deepEqual(y.ss.cont[0], x.ss.cont[0]);
assert.deepEqual(y.ss.cont[1], { hab, n: 'Divina', max: 5, v: 3, mf: 1 });
const volta = paraToken(y, f);
assert.equal(divina(volta).m, 5);
assert.equal(divina(volta).v, 3);
assert.equal(volta.rec.length, f.rec.length);
assert.equal(volta.rec.find(r => !r.hab).v, 4);
y.ss.cont[1].max = 0;
const zero = paraToken(y, volta);
assert.equal(divina(zero).v, 0);
assert.equal(zero.cont.length, 0);
assert.equal(zero.rec.length, f.rec.length);
console.log('OK: total, saldo, limite zero e barra manual homônima');
const manual = { n: 'Divina', v: 8 };
const comContador = paraToken({ ...x, ss: { cont: [manual, x.ss.cont[1]] } });
assert.equal(comContador.cont[0].v, 8);
const semContadores = { cls: x.cls };
const antiga = paraToken(semContadores);
divina(antiga).v = 0;
const salva = doToken(semContadores, antiga);
assert.equal(divina(paraToken(salva)).v, 0);
assert.equal(divina(paraToken(salva)).mf, 0);
console.log('OK: contador homônimo e ficha sem contadores anteriores');
