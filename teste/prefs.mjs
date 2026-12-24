/* node teste/prefs.mjs — favoritos e efeitos criados vão para o campo owlbear da conta (0.21.0), sem tocar em ficha/dados */
import assert from 'node:assert/strict';
const mem = new Map();
globalThis.localStorage = { getItem: k => mem.has(k) ? mem.get(k) : null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const { lePrefs, gravaPrefs, leEncontros, gravaEncontros } = await import('../src/app-ficha.js');
mem.set('ai-obr:conta', JSON.stringify({ uid: 'u1', rt: 'r', it: 'tok', ate: Date.now() + 3600e3 }));
const pedidos = []; let campo = null;
globalThis.fetch = async (url, o = {}) => {
  pedidos.push([o.method || 'GET', url]);
  if (o.method === 'PATCH') { campo = JSON.parse(o.body).fields.owlbear.stringValue; return { ok: true, status: 200, json: async () => ({}) }; }
  return { ok: true, status: 200, json: async () => ({ fields: campo ? { owlbear: { stringValue: campo } } : {} }) };
};
assert.deepEqual(await lePrefs(), { uid: 'u1', p: null });
await gravaPrefs({ fav: ['n:Palma de Thenebris II'], pre: [{ id: 'a', n: 'Escudo de Ossos', k: 'escudo' }], at: 5 });
const [m, url] = pedidos.at(-1);
assert.equal(m, 'PATCH');
assert.ok(url.endsWith('/users/u1?updateMask.fieldPaths=owlbear'), url);   // só o campo da extensão
assert.deepEqual((await lePrefs()).p, { fav: ['n:Palma de Thenebris II'], pre: [{ id: 'a', n: 'Escudo de Ossos', k: 'escudo' }], at: 5 });
assert.ok(pedidos.every(([, u]) => /users\/u1/.test(u) && !/fieldPaths=(ficha|dados)/.test(u)));
/* encontros prontos (0.37.0): documento próprio em fichaWall, sem tocar no principal */
let enc = null;
globalThis.fetch = async (url, o = {}) => {
  assert.ok(url.endsWith('/users/u1/fichaWall/encontros'), url);
  if (o.method === 'PATCH') { enc = JSON.parse(o.body).fields; return { ok: true, status: 200, json: async () => ({}) }; }
  return enc ? { ok: true, status: 200, json: async () => ({ fields: enc }) } : { ok: false, status: 404, json: async () => ({}) };
};
assert.deepEqual(await leEncontros(), {});
await gravaEncontros({ l: [{ id: 'a', n: 'Ponte', at: 3, g: [] }], x: {} });
assert.deepEqual(await leEncontros(), { l: [{ id: 'a', n: 'Ponte', at: 3, g: [] }], x: {} });
console.log('OK · favoritos e efeitos criados no campo owlbear da conta');
