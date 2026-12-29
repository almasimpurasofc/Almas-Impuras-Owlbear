/* node teste/criados.mjs — efeitos criados (0.33.0): formatos antigos, uso, custo, aura e o que vem do app */
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null, setItem: () => { }, removeItem: () => { } };
const { normaliza, usar, auraAtiva, resumo } = await import('../src/criados.js');
const { paraToken } = await import('../src/app-ficha.js');
// efeito antigo contínuo: mesmo desenho de antes (f.efx)
const velho = normaliza({ id: 'a', n: 'Escudo de Ossos', k: 'escudo', el: 'Fogo', cont: true, r: 3 });
assert.equal(velho.anim, 'efx:escudo'); assert.equal(velho.u, 'r'); assert.equal(velho.dur, 3);
let r = usar(velho).mudar({ efx: [], temporarios: [] });
assert.equal(r.efx.length, 1); assert.equal(r.efx[0].k, 'escudo'); assert.equal(r.efx[0].r, 3); assert.equal(r.temporarios, undefined);
// modificador temporário da 0.32.6
const mod = normaliza({ id: 'b', n: 'Guarda baixa', mod: { k: 'ca', v: -2, u: 'min', d: 3, anim: 'fraco', elemento: 'Terra' }, el: 'Terra' });
r = usar(mod).mudar({ temporarios: [] });
assert.deepEqual(r.temporarios[0].valores, { ca: -2 }); assert.equal(r.temporarios[0].r, 30); assert.equal(r.temporarios[0].anim, 'fraco');
// efeito novo: PM, contador, dois modificadores no mesmo campo, aura
const novo = normaliza({ id: 'c', n: 'Escudo Arcano', k: 'escudo', u: 'r', dur: 4, anim: 'escudo', mods: [{ k: 'ca', v: '+2' }, { k: 'ca', v: 1 }, { k: 'fo', v: '−1' }, { k: 'xx', v: 3 }],
  aura: { e: 'escudo', f: 'quadrado', n: 1.3 }, pm: 3, gasta: 'cargas' });
assert.deepEqual(novo.mods, [{ k: 'ca', v: 2 }, { k: 'ca', v: 1 }, { k: 'fo', v: -1 }]);
assert.deepEqual(novo.aura, { e: 'escudo', f: 'quadrado', n: 1.5 });
const g = { pm: 5, rec: [], cont: [{ id: 'k', n: 'Cargas', v: 2 }], temporarios: [] };
const u = usar(novo); assert.deepEqual(u.efx, { k: 'escudo', el: '', n: 'Escudo Arcano', criado: true });
r = u.mudar(g);
assert.equal(r.pm, 2); assert.equal(r.cont[0].v, 1); assert.deepEqual(r.temporarios[0].valores, { ca: 3, fo: -1 }); assert.equal(r.temporarios[0].r, 4);
assert.deepEqual(auraAtiva({ temporarios: r.temporarios }), { e: 'escudo', f: 'quadrado', n: 1.5 });
assert.equal(auraAtiva({ temporarios: [] }), null);
assert.throws(() => usar(novo).mudar({ ...g, pm: 1 }), /PM insuficientes/);
assert.throws(() => usar(novo).mudar({ ...g, cont: [] }), /Não há barra ou contador/);
// instantâneo: só o visual
const disparo = normaliza({ n: 'Disparo', k: 'impacto', el: 'Fogo', u: 'inst', mods: [{ k: 'ca', v: 2 }], aura: { e: 'fogo', n: 1 } });
assert.equal(disparo.mods.length, 0); assert.equal(disparo.aura, null);
assert.deepEqual(usar(disparo).mudar({}), {});
assert.match(resumo(novo), /\+2 CA, \+1 CA, −1 Fortitude|\+2 CA, \+1 CA, -1 Fortitude/);
assert.equal(normaliza({ n: '' }), null);
// do app para o token (S.efc → f.app.efc), com id estável
const x = { id: 'f1', f: { nome: 'Ana', pvm: 10 }, efc: [{ id: 'e1', n: 'Aura de Fogo', k: 'forca', el: 'Fogo', u: 'min', dur: 1, aura: { e: 'fogo', f: 'circulo', n: 1 }, mods: [], d: 'x'.repeat(300) }, { n: 'Sem id', k: 'cura' }, { n: '' }] };
const t = paraToken(x, {});
assert.equal(t.app.efc.length, 2); assert.equal(t.app.efc[0].d.length, 120); assert.equal(t.app.efc[1].id, paraToken(x, {}).app.efc[1].id);
console.log('criados: ok');
// quantidade consumida (0.33.2)
const tres = normaliza({ n: 'Golpe', k: 'impacto', gasta: 'Cargas', gq: '3' });
assert.equal(tres.gq, 3); assert.match(resumo(tres), /3 de Cargas/);
assert.equal(usar(tres).mudar({ cont: [{ n: 'cargas', v: 5 }] }).cont[0].v, 2);
assert.throws(() => usar(tres).mudar({ cont: [{ n: 'Cargas', v: 2 }] }), /precisa de 3, tem 2/);
assert.equal(normaliza({ n: 'x', k: 'cura' }).gq, 1);
console.log('quantidade: ok');
// "Mana do personagem" também na animação enquanto dura (0.33.3)
const semEl = normaliza({ n: 'Guarda', u: 'min', anim: 'escudo', mods: [{ k: 'ca', v: 1 }] });
assert.equal(usar(semEl).mudar({ mana: ['Ar'] }).temporarios[0].elemento, 'Ar');
assert.equal(usar(semEl).mudar({}).temporarios[0].elemento, '');
assert.equal(usar({ ...semEl, el: 'Fogo' }).mudar({ mana: ['Ar'] }).temporarios[0].elemento, 'Fogo');
console.log('mana: ok');
// desenho contínuo do efeito criado fica fora da moldura; o das magias não muda (0.33.3)
const { planejaEfx } = await import('../src/efeitos.js');
const plano = criado => { const o = []; planejaEfx(o, { id: 't' }, { efx: [{ id: 'x', n: 'X', k: 'arma', el: 'Ar', criado }] }, { cx: 0, cy: 0, r: 50 }, {}); return [Math.round(o[0].w), +o[0].uni.find(u => u.name === 'rin').value.toFixed(3)]; };
assert.deepEqual(plano(false), [146, 0.685]); assert.deepEqual(plano(true), [195, 0.626]);
console.log('fora da moldura: ok');
// criaturas, áreas, dados e salvaguarda (0.34.0)
const { anotacao, modsSeguros, CONTINUAS } = await import('../src/criados.js');
const { VISUAIS_CR, programaCriado, areaSegura } = await import('../src/vfx-criados.js');
const { TIPOS } = await import('../src/efeitos.js');
const { FICHA_PADRAO } = await import('../src/comum.js');
const { visuais } = await import('../src/modificadores.js');
const bola = normaliza({ n: 'Bola', k: 'projetil', u: 'inst', alvo: 'area', al: '18', ar: { f: 'circulo', t: '4,5' }, rol: '4D6 + 1', sv: 're' });
assert.deepEqual([bola.al, bola.ar, bola.rol, bola.sv], [18, { f: 'circulo', t: 4.5 }, '4d6+1', 're']);
assert.equal(normaliza({ n: 'x', k: 'cura' }).alvo, 'eu');
assert.equal(normaliza({ n: 'x', k: 'cura', rol: 'alert(1)', alvo: 'mundo', qt: 99 }).rol, '');
assert.deepEqual(normaliza(JSON.parse(JSON.stringify(bola))), bola);
assert.match(anotacao(bola, FICHA_PADRAO()), /^Bola: 4d6\+1 de dano · Reflexo CD \d+$/);
assert.equal(anotacao(normaliza({ n: 'x', k: 'cura' }), FICHA_PADRAO()), '');
// o que faz (0.47.0): dano, cura, PV temporários, PM, modificadores e texto numa lista só
const varios = normaliza({ n: 'Vários', u: 'min', mods: [{ k: 'ca', v: 2 }], faz: [{ t: 'pvt', q: '1d8' }, { t: 'fere', q: '2D6 + 3' }, { t: 'ataque', q: '1d4' }, { t: 'txt', q: ' Fica Caído ' }, { t: 'pmr', q: '1d4' }, { t: 'mau', q: '1' }, { t: 'cura', q: 'abc' }, { t: 'cura', q: '0' }] });
assert.deepEqual(varios.faz, [{ t: 'pvt', q: '1d8' }, { t: 'fere', q: '2d6+3' }, { t: 'ataque', q: '1d4' }, { t: 'txt', q: 'Fica Caído' }, { t: 'pmr', q: '1d4' }]);
assert.deepEqual([varios.rol, varios.rt, varios.mods.length], ['2d6+3', 'dano', 1]);
assert.equal(anotacao(varios, FICHA_PADRAO()), 'Vários: 1d8 PV temporários · 2d6+3 de dano · +1d4 Ataques · Fica Caído · recupera 1d4 PM');
assert.deepEqual(normaliza(JSON.parse(JSON.stringify(varios))), varios);
assert.deepEqual(normaliza({ n: 'Antigo', k: 'cura', rol: '1d8', rt: 'cura' }).faz, [{ t: 'cura', q: '1d8' }]);
assert.equal(normaliza({ n: 'Só cura', faz: [] , rol: '1d8' }).rol, '');
assert.deepEqual(modsSeguros({ ca: 2, x: 1, for: 'a', bc: 1e9 }), { ca: 2 });
assert.equal(areaSegura({ f: 'circulo', R: 999, o: [0, 0] }), null);
assert.equal(areaSegura({ f: 'livre', R: 2, o: [0, 0] }), null);
assert.equal(new Set(VISUAIS_CR.map(k => programaCriado('cr-' + k))).size, VISUAIS_CR.length);   // nenhum "ao usar" repete outro
assert.ok(TIPOS.every(t => VISUAIS_CR.includes(t.id)) && Object.keys(CONTINUAS).every(k => VISUAIS_CR.includes(k.replace('efx:', ''))));
const lado = (anim, valores) => { const v = visuais({ ...FICHA_PADRAO(), temporarios: [{ id: 'a', n: 'A', anim, valores }] }); return [v.positivo, v.negativo]; };
assert.deepEqual([lado('forca', {}), lado('fraco', {}), lado('fraco', { ca: 1 }), lado('escudo', {})], [[true, false], [false, true], [true, false], [false, false]]);
console.log('criaturas e áreas: ok');
// cada efeito é de um personagem (0.41.0)
const { ehDele, donoDe } = await import('../src/criados.js');
const comFicha = { app: { fid: 'F1' } }, sem = {};
assert.ok(ehDele({ de: donoDe(comFicha, 't1', 'Zero') }, comFicha, 't9', 'Outro'));          // a ficha manda, em qualquer token
assert.ok(!ehDele({ de: donoDe(comFicha, 't1', 'Zero') }, { app: { fid: 'F2' } }, 't1', 'Zero'));
assert.ok(ehDele({ de: donoDe(sem, 't1', 'Goblin') }, sem, 't2', 'Goblin'));                  // sem ficha: o token ou o nome
assert.ok(!ehDele({ de: donoDe(sem, 't1', 'Goblin') }, sem, 't2', 'Orc'));
assert.ok(!ehDele({ de: donoDe(sem, 't1', 'Zero') }, comFicha, 't2', 'Zero'));
assert.ok(!ehDele({ n: 'antigo' }, sem, 't1', 'Goblin'));
console.log('dono do efeito: ok');
