/* node teste/auras.mjs — extensão Auras: dados, geometria (círculo e quadrado na grade) e o desenho local preso ao token. */
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { resolve } from 'node:path';
const r = await build({
  stdin: { contents: `export * from './src/auras.js'; export {criaDesenhista} from './src/auras-fundo.js';`, resolveDir: process.cwd() },
  alias: { '@owlbear-rodeo/sdk': resolve('teste/obr-falso.js') },
  bundle: true, platform: 'node', format: 'esm', write: false, logLevel: 'error'
});
globalThis.window = { top: {}, __semIniciar: true };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const M = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
const E = window.top.__obr, d = 150;
const lento = async () => { for (let i = 0; i < 8; i++) await new Promise(r => setImmediate(r)); };

// 13 efeitos: 8 elementos e 5 outros, estilos distintos de 0 a 12
const ef = Object.values(M.EFEITOS);
assert.equal(ef.filter(e => e[1] === 'el').length, 8); assert.equal(ef.filter(e => e[1] === 'outro').length, 5);
assert.deepEqual(ef.map(e => e[2]).sort((a, b) => a - b), [...Array(13).keys()]);
// a aura que vem da cena é conferida
assert.equal(M.auraDe({ metadata: { [M.AURA]: { e: 'nada', f: 'circulo', n: 2 } } }), null);
assert.equal(M.auraDe({ metadata: { [M.AURA]: { e: 'fogo', f: 'circulo', n: -1 } } }), null);
assert.deepEqual(M.auraDe({ metadata: { [M.AURA]: { e: 'gelo', f: 'x', n: 99 } } }), { e: 'gelo', f: 'circulo', n: M.MAX_CASAS });
assert.deepEqual(M.novaAura('cura', 'quadrado', 2.26, 'eu').n, 2.5);

// círculo: raio do token + n casas; quadrado: o bloco do token + n casas, alinhado à grade
const g = { cx: 225, cy: 225, r: 75 }, blk = { x: 1, y: 1, n: 1 };
const c = M.planoAura('t', g, blk, { e: 'fogo', f: 'circulo', n: 2 }, d), u = Object.fromEntries(c.uni.map(x => [x.name, x.value]));
const R = 75 + 2 * d, Mg = R + 0.35 * d;
assert.equal(c.w, 2 * Mg); assert.equal(c.x, 225 - Mg); assert.ok(Math.abs(u.borda - R / Mg) < 1e-9); assert.equal(u.forma, 0); assert.equal(u.estilo, 0);
const q = M.planoAura('t', g, blk, { e: 'escudo', f: 'quadrado', n: 2 }, d), uq = Object.fromEntries(q.uni.map(x => [x.name, x.value]));
const lado = (1 + 2 * 2) * d;          // 5 casas
assert.ok(Math.abs(uq.borda * q.w / 2 - lado / 2) < 1e-9);
assert.equal(q.x + 0.35 * d, (blk.x - 2) * d, 'borda do quadrado na linha da grade');
assert.equal(uq.forma, 1); assert.equal(uq.estilo, 10);
// o shader tem o principal do Owlbear e o corpo comum da prévia
assert.ok(M.AURA_SKSL.includes('half4 main(float2 coord)') && M.CORPO.includes('vec4 aura(vec2 coord)'));

// desenho local: preso ao token, camada DRAWING, sem clique; só refaz o que mudou
const tok = (id, aura, extra = {}) => ({ id, type: 'IMAGE', layer: 'CHARACTER', visible: true, position: { x: 225, y: 225 }, scale: { x: 1, y: 1 },
  image: { width: 150, height: 150 }, grid: { dpi: 150, offset: { x: 75, y: 75 } }, metadata: aura ? { [M.AURA]: aura } : {}, ...extra });
E.locais = [];
const D = M.criaDesenhista(); D.dpi = d; D.papel = 'PLAYER';
let itens = [tok('a', { e: 'fogo', f: 'circulo', n: 2 }), tok('b', null), tok('c', { e: 'gelo', f: 'quadrado', n: 1 }, { visible: false })];
await D.aplica(itens); await lento();
assert.equal(E.locais.length, 1, 'só o token visível com aura');
const it = E.locais[0];
assert.equal(it.attachedTo, 'a'); assert.equal(it.layer, 'DRAWING'); assert.equal(it.disableHit, true); assert.equal(it.locked, true);
assert.equal(it.type, 'EFFECT'); assert.ok(it.disableAttachmentBehavior.includes('SCALE'));
// mover o token não refaz o efeito (ele vai junto pelo attachedTo)
const antes = it.id + '|' + E.locais.length, adds = E.locais[0];
itens[0] = { ...itens[0], position: { x: 525, y: 225 } };
await D.aplica(itens); await lento();
assert.equal(E.locais[0], adds, 'mesmo item depois de mover');
// mestre vê o token escondido; trocar a aura refaz; remover apaga
D.papel = 'GM'; await D.aplica(itens); await lento();
assert.equal(E.locais.length, 2);
itens[0] = tok('a', { e: 'agua', f: 'circulo', n: 3 });
await D.aplica(itens); await lento();
assert.equal(E.locais.find(i => i.attachedTo === 'a').uniforms.find(x => x.name === 'estilo').value, 1);
itens[0] = tok('a', null);
await D.aplica(itens); await lento();
assert.deepEqual(E.locais.map(i => i.attachedTo), ['c']);
// 0.28.1: o Owlbear recusa manifesto com descrição acima de 128 caracteres
import('node:fs').then(fs=>{for(const f of ['manifest.json','manifest-iniciativa.json','manifest-auras.json','manifest-ficha.json']){const m=JSON.parse(fs.readFileSync('public/'+f,'utf8'));assert.ok(m.description.length<=128,f+' descrição com '+m.description.length);}});
console.log('OK · Auras: 13 efeitos, círculo e quadrado na grade, desenho preso ao token e só o que mudou');
void antes;
