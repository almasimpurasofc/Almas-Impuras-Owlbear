/* node teste/encontros.mjs — 0.37.0: encontros prontos, painel do turno, barra rápida e ponto no mapa (partes sem tela) */
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
registerHooks({ resolve(e, c, prox) { return e === '@owlbear-rodeo/sdk' ? { shortCircuit: true, url: 'data:text/javascript,' + encodeURIComponent('export default {};export const buildEffect=()=>{},buildPath=buildEffect,buildText=buildEffect,buildImage=buildEffect,Command={};') } : prox(e, c); } });
const mem = new Map();
globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
globalThis.location = { href: 'http://x/', search: '' };
const { agrupa, vaga, monta, mescla, descansada, total } = await import('../src/encontros.js');
const { dadosTurno, htmlTurno } = await import('../src/turno.js');
const { rapidaDe, convidaRapida, linhasRapida } = await import('../src/rapida.js');
const { lePonto, elementoDe } = await import('../src/ponto.js');
const { emCombate } = await import('../src/iniciativa.js');
const { alturaMenu, FICHA_PADRAO, META, salaDe } = await import('../src/comum.js');

const F = o => ({ ...FICHA_PADRAO(), ...o });
const tok = (id, n, x, y, f, o = {}) => ({ id, type: 'IMAGE', name: n, layer: 'CHARACTER', visible: true, createdUserId: 'gm', position: { x, y }, scale: { x: 1, y: 1 }, rotation: 0, zIndex: 1, lastModified: 'a', lastModifiedUserId: 'b',
  image: { url: 'https://img/' + n.replace(/\s\d+$/, ''), width: 300, height: 300, mime: 'image/webp' }, grid: { dpi: 300, offset: { x: 150, y: 150 } }, metadata: f ? { [META]: f, 'outra.extensao/x': 1 } : {}, ...o });

/* encontros */
const b1 = F({ pv: 2, pvm: 14, pm: 0, pmm: 8, cond: [{ id: 'caido', r: 2 }], efx: [{ id: 'e', n: 'Barreira', r: 2 }], rec: [{ id: 'r', n: 'Fúria', v: 0, m: 3 }], hist: [{ t: 1, txt: 'x' }], app: { n: 'B', fid: 'f1', uid: 'conta', por: 'gm' }, asasR: 3 });
const cena = [tok('a', 'Bandido 1', 75, 75, b1), tok('b', 'Bandido 2', 225, 75, F({ pv: 14, pvm: 14, pm: 8, pmm: 8, app: { n: 'B', fid: 'f1' } })), tok('c', 'Lobo', 75, 375, null), tok('m', 'Mapa', 0, 0, null, { layer: 'MAP' }), tok('p', 'Preso', 0, 0, null, { attachedTo: 'a' })];
const g = agrupa(cena, 150);
assert.deepEqual(g.map(x => [x.n, x.p.length]), [['Bandido', 2], ['Lobo', 1]]);   // mapa e item preso ficam de fora
const fi = g[0].item.metadata[META];
assert.deepEqual([fi.pv, fi.pm, fi.cond, fi.efx, fi.rec[0].v, fi.hist, fi.app.uid, fi.app.por, fi.app.fid, fi.asasR], [14, 8, [], [], 3, [], undefined, undefined, 'f1', undefined]);
assert.deepEqual(Object.keys(g[0].item.metadata), [META]); assert.equal(g[0].item.lastModified, undefined);
assert.equal(b1.pv, 2);   // o token do mapa não muda
/* modificadores temporários não viram valor permanente */
assert.equal(descansada(F({ pv: 10, pvm: 15, ca: 18, ajustes: { ca: 4, pvm: 5 }, temporarios: [{ id: 't', n: 'X', valores: { ca: 4, pvm: 5 } }] })).ca, 14);
const e = { id: 'e1', n: 'Ponte', at: 5, g };
const its = monta(e, { centro: { x: 1010, y: 990 }, dpi: 150, escondido: true, eu: 'gm', nomes: ['Bandido 4', 'Ana'] });
assert.deepEqual(its.map(i => i.name), ['Bandido 5', 'Bandido 6', 'Lobo']);
assert.ok(its.every(i => !i.visible && !i.locked && i.createdUserId === 'gm') && new Set(its.map(i => i.id)).size === 3);
assert.deepEqual([its[1].position.x - its[0].position.x, its[2].position.y - its[0].position.y], [150, 300]);
assert.ok(its.every(i => (i.position.x - 75) % 150 === 0 && (i.position.y - 75) % 150 === 0), 'fica no meio da casa');
/* mapa com outra grade: a distância em casas é a mesma */
const it2 = monta(e, { centro: { x: 0, y: 0 }, dpi: 100, escondido: false, eu: 'gm' });
assert.equal(it2[1].position.x - it2[0].position.x, 100); assert.ok(it2[0].visible); assert.deepEqual(it2.map(i => i.name), ['Bandido 1', 'Bandido 2', 'Lobo']);
for (let i = 0; i < 12; i++) g[0].p.push(vaga(e, g[0]));
const todos = e.g.flatMap(x => x.p); assert.equal(total(e), 15); assert.equal(new Set(todos.map(String)).size, 15);
/* conta e aparelho */
const A = { l: [{ id: '1', n: 'A', at: 5, g: [] }, { id: '2', n: 'B', at: 5, g: [] }], x: {} }, C = { l: [{ id: '1', n: 'A novo', at: 9, g: [] }], x: { 2: 7 } };
assert.deepEqual(mescla(A, C).l.map(x => x.n), ['A novo']); assert.deepEqual(mescla(C, A), mescla(A, C)); assert.deepEqual(mescla({}, undefined), { l: [], x: {} });

/* painel do turno */
const heroi = tok('h', 'Ana', 0, 0, F({ pv: 9, pvm: 20, pm: 3, pmm: 10, ca: 17, jog: ['j1'], cond: [{ id: 'cego', r: 1 }, { id: 'caido', r: 0 }], conc: { cd: 14 }, cont: [{ id: 'c', n: 'Cargas', v: 2 }], rec: [{ id: 'r', n: 'Fúria', v: 0, m: 3 }] }));
const oc = tok('o', 'Assassino', 0, 0, F({ pv: 5, pvm: 9 }), { visible: false }), mau = tok('b', 'Bandido', 0, 0, F({ pv: 3, pvm: 14 }));
const st = v => ({ lista: [{ id: '1', tok: 'h', n: 'Ana', v: 20 }, { id: '2', tok: 'o', n: 'Assassino', v: 15 }, { id: '3', tok: 'b', n: 'Bandido', v: 9 }], rod: 2, vez: v, on: true }), sala = salaDe({}), T = [heroi, oc, mau];
let d = dadosTurno(st(0), T, 'PLAYER', 'j1', sala);
assert.ok(d.meu && d.pode && d.f.cd === 14 && d.f.dura[0].fim && d.f.dura[0].d === 'acaba na próxima vez'); assert.equal(d.dep.n, 'Bandido');   // o escondido não é anunciado
assert.deepEqual(d.f.usos.map(u => u.n + ' ' + u.v), ['Fúria 0', 'Cargas 2']);
assert.match(htmlTurno(d, false), /Sua vez[\s\S]*Passar a vez/);
d = dadosTurno(st(1), T, 'PLAYER', 'j1', sala); assert.ok(!d.visto && !d.pode && !d.f && !/Assassino/.test(JSON.stringify(d) + htmlTurno(d, false)));
d = dadosTurno(st(2), T, 'PLAYER', 'j1', sala); assert.ok(!d.pode && !d.f && d.dep.meu); assert.doesNotMatch(htmlTurno(d, false), /data-ta="prox"|14/);
d = dadosTurno(st(1), T, 'GM', 'gm', sala); assert.ok(d.pode && !d.meu && d.f.pv === 5 && d.dep.n === 'Bandido');
assert.equal(dadosTurno({ lista: [], rod: 1, vez: 0 }, T, 'GM', 'gm', sala), null);
assert.ok(!emCombate({ lista: [{ v: 3 }, { v: null }], rod: 1 }) && emCombate({ lista: [{ v: 3 }, { v: 0 }], rod: 1 }) && !emCombate({ lista: [], rod: 1, on: true }));

/* barra rápida */
const app = { n: 'A', mag: ['Cura'], cls: 'Elementar 3' }, fr = F({ mana: ['Fogo'], app });
assert.ok(convidaRapida(fr) && linhasRapida(fr) === -1 && !convidaRapida(F({})) && !convidaRapida(F({ app: { ...app, monstro: true } })));
fr.rap = ['n:Mãos Flamejantes', 't:cura', 'p:sumiu', 'n:Magia que não existe', 'n:Cura Acelerada'];
assert.deepEqual(rapidaDe(fr).map(x => [x.n, x.attr]), [['Mãos Flamejantes', 'data-efn'], [rapidaDe(fr)[1].n, 'data-eft'], ['Cura Acelerada', 'data-efn']]);
assert.equal(linhasRapida(fr), 2); assert.equal(alturaMenu(fr, true, false, 0, 2) - alturaMenu(fr, true, false, 0, 0), 98); assert.equal(alturaMenu(fr, false, false, 0, 2), alturaMenu(fr, false, false, 0, 0));

/* ponto */
assert.deepEqual(lePonto({ x: 1, y: 2, el: 'Fogo', n: '  Ana   Maria ' }), { x: 1, y: 2, el: 'Fogo', n: 'Ana Maria' });
assert.equal(lePonto({ x: 'a', y: 2 }), null); assert.equal(lePonto({ x: 1, y: Infinity }), null); assert.equal(lePonto({ x: 1, y: 1, el: 'nada' }).el, '');
const fogo = tok('f', 'F', 0, 0, F({ mana: ['Fogo'], jog: ['j1'] })), luz = tok('l', 'L', 0, 0, F({ mana: ['Luz'], jog: ['j1'] }));
assert.equal(elementoDe([fogo, luz], ['l'], 'PLAYER', 'j1'), 'Luz'); assert.equal(elementoDe([fogo, luz], [], 'PLAYER', 'j1'), 'Fogo'); assert.equal(elementoDe([fogo], [], 'GM', 'gm'), '');
console.log('OK · encontros, painel do turno, barra rápida e ponto no mapa');
process.exit(0);
