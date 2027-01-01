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

import { habDe, durDe, rodadasEfeito, limiteAuto, sincHab, disponiveis } from '../src/habilidades.js';
const multi = {
  cls: ['Elementar','Escudeiro','Berserker','Paladino','Samurai','Discípulo de Gaia','Monge','Caçador','Guerreiro'].map(n => ({ n, l: 7 })),
  f: { int: '12', int_t: '18', sab: '16', con: '14', con_t: '18', car: '12' },
  ss: { cont: [{ hab: 'surto', n: 'Surto', v: 0 }, { hab: 'kiai', n: 'Kiai' }] }
};
const combinado = { habOn: ['gaia-espinho','gaia-perfume','gaia-fruto'], habCfg: { perf: 2 } };
Object.assign(combinado, paraToken(multi, combinado));
const limites = { presa:3,'flechas-runicas':6,dobras:3,'foco-caca':4,'gaia-invoca':1,'gaia-espinho':6,'gaia-perfume':3,'gaia-fruto':1,surto:1,resil:16,mente:4,'pal-divina':1,'pal-magia':1,kiai:3,sento:2,ketto:2,kamae:3,furia:2,estrategista:1,grito:2,'espec-marcial':3,armadilhas:4,julgamento:1 };
for (const [id, m] of Object.entries(limites)) {
  const r = combinado.rec.find(x => x.hab === id);
  assert.equal(r.m, m, id);
  assert.equal(r.v, id === 'surto' ? 0 : m, id);
}
for (const [id, rodadas] of Object.entries({ surto:7, postura:4, furia:5, 'pal-divina':4, sento:6, kamae:10 })) {
  const h = habDe(id);
  assert.equal(durDe(combinado, h), rodadas, id);
  const manual = { ...combinado, habDur: { [id]: 9 }, surtoR: 9 };
  assert.equal(durDe(manual, h), 9, id);
  assert.equal(rodadasEfeito(manual, { n:h.n }), 9);
  assert.equal(rodadasEfeito({ ...manual, efxR: 2 }, { n:h.n }), 2);
}
assert.equal(rodadasEfeito(combinado, { k:'dv-ignis' }), 4);
assert.equal(rodadasEfeito(combinado, { n:'Arma Abençoada' }), 0);
const fixada = paraToken({ ...multi, ss: { cont:[{hab:'kiai', n:'Kiai', max:9, v:1, mf:1}] } });
const kiai = fixada.rec.find(r=>r.hab === 'kiai');
assert.equal(kiai.m, 9);
const reset = limiteAuto(fixada, kiai);
assert.equal(reset.m, 3);
assert.equal(reset.v, 1);
assert.equal(doToken({ ss:{cont:[{hab:'kiai',n:'Kiai',mf:1}]} }, {rec:[reset]}).ss.cont[0].mf,0);
assert.equal(sincHab(combinado), null);
assert.equal(disponiveis(combinado).filter(h=>!h.tog).length, Object.keys(limites).length);
console.log('OK: seis durações, usos por classe, ficha parcial e ajustes manuais');
const mesclada = doToken({f:{pv:'18',pm:'11'}}, {pv:13,pm:5}, assinatura({pv:18,pm:5}));
assert.equal(mesclada.f.pm,'11');
assert.equal(mesclada.f.pv,'13');
const dem = {id:'d',f:{raca:'Demônio'},ss:{cont:[]}};
const alado = paraToken(dem);
assert.equal(alado.rec.find(r=>r.hab==='asas-demoniacas').v,1);
alado.rec[0].v=0;
assert.equal(paraToken(dem,alado).rec[0].v,0);
assert.equal(doToken(dem,alado).ss.cont.length,0);
assert.equal(paraToken({...dem,f:{raca:'Humano'}},alado).rec.length,0);
const cacador={id:'origem',cls:[{n:'Caçador',l:4}],ss:{}};
const marcado={...paraToken(cacador),efx:[{n:'Presa Jurada'},{n:'Armadura de Terra'}]};
assert.equal(paraToken(cacador,marcado).efx,undefined);
cacador.ss.fimPresa=100;
assert.deepEqual(paraToken(cacador,marcado).efx,[{n:'Armadura de Terra'}]);
marcado.app.fimPresa=100;
assert.equal(paraToken(cacador,marcado).efx,undefined);
console.log('OK: apenas a nova ordem de retirada limpa a presa.');

const escolhasTeste={
 cls:[{n:'Caçador',l:1},{n:'Elementar',l:6},{n:'Guerreiro',l:1},{n:'Discípulo de Gaia',l:4}],
 focosCaca:['Preparo','Preparo','Tensionar','Recuar'],dobras:['Mirada','Dobra Eficiente','Dobra Certeira'],
 marciais:['Ataque Poderoso','Égide'],segredosGaia:['Segredo Perfumado','Segredo Perfumado'],
 l:{tal:[{n:'Outro'}]},foco:['Fissura'],ss:{cont:[{hab:'foco-caca',n:'Foco',max:12,v:5,mf:1}]}
};
const inicial=paraToken(escolhasTeste);
assert.deepEqual(inicial.app.focosCaca,['Preparo','Tensionar']);
assert.deepEqual(inicial.app.dobras,['Dobra Mirada','Dobra Eficiente']);
assert.deepEqual(inicial.app.mag,['Fissura I']);
assert.deepEqual(inicial.app.tal,['Outro','Ataque Poderoso']);
assert.equal(inicial.rec.find(r=>r.hab==='gaia-perfume').m,3);
assert.equal(inicial.rec.find(r=>r.hab==='dobras').m,3);
assert.equal(inicial.rec.find(r=>r.hab==='foco-caca').v,5);
const salvo=doToken(escolhasTeste,inicial);
for(const k of ['focosCaca','dobras','marciais','segredosGaia'])assert.deepEqual(salvo[k],escolhasTeste[k]);
salvo.cls[0].l=4;salvo.cls[1].l=7;salvo.segredosGaia=['Segredo Viçoso','Segredo Frondoso'];
const acima=paraToken(salvo,inicial);
assert.equal(acima.app.focosCaca.length,3);
assert.equal(acima.app.dobras.length,3);
assert.ok(acima.app.segredosGaia[0]==='Segredo Viscoso');   // o nome antigo guardado vira o certo
assert.ok(!acima.rec.some(r=>r.hab==='gaia-perfume'));
salvo.cls[1].l=3;
assert.deepEqual(paraToken(salvo,acima).app.dobras,[]);
console.log('OK: escolhas por nível, talentos, recursos manuais e ida e volta da ficha.');

const fichaSim = {id:'f',f:{ca:'12',pm:'25',pmm:'25',pv:'19',pvm:'19',pvt:''},ss:{cont:[{n:'A',max:8,v:5},{n:'B',max:5,v:4}]}};
const tSim = paraToken(fichaSim);
const inicioSim = assinatura(tSim);
tSim.ca = 0;
assert.notEqual(assinatura(tSim),inicioSim);
tSim.rec[0].v = 2;
fichaSim.ss.cont[1].v = 0;
fichaSim.f.pm = '0';
const salvoSim = doToken(fichaSim,tSim,inicioSim);
assert.equal(salvoSim.f.ca,'0');
assert.equal(salvoSim.f.pm,'0');
assert.deepEqual(salvoSim.ss.cont.map(c=>c.v),[2,0]);
assert.equal(paraToken(salvoSim,tSim).pm,0);
assert.equal(paraToken(salvoSim,tSim).ca,0);
console.log('OK: CA, mana zerada e duas barras alteradas simultaneamente');
