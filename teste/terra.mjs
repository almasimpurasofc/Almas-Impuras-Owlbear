import assert from 'node:assert/strict';
import {DANCA, AJUDANTE, laminas, gastarLamina} from '../src/terra.js';
import {terra,continuosTerra,janelasTerra,persistirTerra,disparo} from '../src/vfx-terra.js';
import {build} from 'esbuild';
import {resolve} from 'node:path';
const r=await build({
  stdin:{contents:"export {celulas} from './src/areas.js';",resolveDir:process.cwd()},
  alias:{'@owlbear-rodeo/sdk':resolve('teste/obr-falso.js')},
  bundle:true,platform:'node',format:'esm',write:false
});
globalThis.window={top:{}};
const {celulas}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));

const de={x:75,y:75,r:75,id:'m'},a={x:825,y:75,r:75,id:'a'},b={...a,y:375,id:'b'};
const lanca={n:'Lanças de Terra'};
function centro(j,t){
  const item={position:j.position};
  j.mover?.(item,t);
  return [item.position.x+j.lado/2,item.position.y+j.lado/2];
}
assert.equal(new Set(Object.values(terra).map(v=>v[1])).size,9);
assert.equal(terra.Fissura,terra['Fissura I']);
assert.notEqual(terra['Fissura II'][1],terra.Fissura[1]);
assert.equal(Object.keys(continuosTerra).length,5);
for(const alvos of [[a],[a,b],[a,b,a],[b,b,a]]){
  const j=janelasTerra(lanca,de,alvos,150);
  assert.equal(j.length,3);
  assert.equal(new Set(j.map(x=>centro(x,0).join())).size,3);
  j.forEach((x,i)=>{
    const alvo=alvos[i%alvos.length];
    assert.deepEqual(centro(x,1),[alvo.x,alvo.y]);
    assert.equal(x.uni.ordem,i);
  });
}
const [rocha]=janelasTerra({n:'Arremessar Rocha'},de,[a],150);
assert.ok(centro(rocha,.16)[0]<de.x);
assert.ok(centro(rocha,.44)[1]<de.y);
assert.deepEqual(centro(rocha,.73),[a.x,a.y]);
for(let ang=0;ang<360;ang+=45){
  const area={f:'reta',R:4,o:[-1,0],ang},cel=celulas(area);
  const [j]=janelasTerra({n:'Fissura'},de,[a],150,cel,area);
  assert.equal(j.lado,150);
  assert.equal(j.uni.ordem,cel.length);
  cel.forEach(([x,y],k)=>assert.deepEqual(centro(j,(k+.5)/cel.length),[(x+.5)*150,(y+.5)*150]));
}
for(const n of Object.keys(continuosTerra)){
  const out=[],e={n,laminas:2};
  persistirTerra(out,'m',e,b,150);
  const [ini]=janelasTerra(e,de,[b],150);
  assert.equal(out.length,1);
  assert.equal(out[0].tok,b.id);
  assert.equal(ini.tok,b.id);
  if(n===AJUDANTE){assert.ok(out[0].w<ini.lado);continue;}
  assert.equal(ini.lado,out[0].w);
  assert.equal(out[0].uni[0].value,n===DANCA?2:0);
}
const [ajudante]=janelasTerra({n:AJUDANTE},de,[a],150);
assert.deepEqual(centro(ajudante,.5),[a.x,a.y]);
assert.equal(ajudante.tok,a.id);
assert.equal(janelasTerra({n:AJUDANTE,encerrarTerra:true},de,[a],150)[0].uni.fim,1);
const f={efx:[{id:'outro',n:'Escudo Pétreo'},{id:'atual',n:DANCA,r:7}]};
assert.equal(laminas(f.efx[1]),3);
assert.equal(gastarLamina(f,'anterior',3),undefined);
for(const saldo of [3,2,1]){
  const antes=f.efx;
  f.efx=gastarLamina(f,'atual',saldo);
  assert.equal(laminas(f.efx[1]),saldo-1);
  assert.equal(laminas(antes[1]),saldo);
  assert.equal(f.efx[0],antes[0]);
  assert.equal(gastarLamina(f,'atual',saldo),undefined);
  if(saldo>1)assert.equal(f.efx[1].r,7);
}
assert.equal(f.efx.length,1);
for(const corte of [true,false]){
  const [j]=janelasTerra({n:DANCA,lamina:true,corte},de,[b],150);
  assert.equal(j.shader,disparo);
  assert.equal(j.uni.ordem,Number(corte));
  assert.deepEqual(centro(j,.68),[b.x,b.y]);
}
console.log('OK · oito magias de Terra, saldos, órbitas, lançamentos, células e dissipação');

// Nem uma leitura incompleta da cena nem o fim da conjuração anterior
// podem remover um vínculo novo.
import {observarAjudante,vidaAjudante,acabouAjudante} from '../src/ajudante.js';
import {META} from '../src/comum.js';
const alvo={id:'aj',visible:false,metadata:{[META]:{pv:3}}};
assert.equal(vidaAjudante({metadata:{[META]:{}}}),null);
assert.equal(vidaAjudante({metadata:{[META]:{semPv:true,pv:5}}}),null);
assert.ok(acabouAjudante(undefined));
assert.ok(acabouAjudante({metadata:{[META]:{pv:0,pvt:4}}}));
assert.ok(!acabouAjudante(alvo));
const antigo={id:'anterior',n:AJUDANTE,alvos:['aj']};
const outro={id:'outro',n:'Armadura de Terra',alvos:['aj']};
const novo={id:'novo',n:AJUDANTE,alvos:['aj2']};
const ficha={efx:[outro,antigo],pm:4,jog:['j1']};
const origem={id:'dono',metadata:{[META]:ficha}};
let existe=true,gravacoes=0;
const obr={player:{id:'j1'},scene:{items:{
  getItems:async()=>existe?[alvo]:[],
  updateItems:async(ids,fn)=>{assert.deepEqual(ids,['dono']);gravacoes++;fn([origem]);}
}}};
const encerrar=observarAjudante(obr,()=>'PLAYER');
await encerrar(origem,antigo,true);
assert.equal(gravacoes,0);
existe=false;
const atraso=encerrar(origem,antigo,true);
ficha.efx=[outro,novo];await atraso;
assert.deepEqual(ficha.efx,[outro,novo]);
obr.player.id='visitante';
await encerrar(origem,novo,true);
assert.deepEqual(ficha.efx,[outro,novo]);
obr.player.id='j1';
await Promise.all([encerrar(origem,novo,true),encerrar(origem,novo,true)]);
assert.equal(gravacoes,2);
assert.deepEqual(ficha.efx,[outro]);
assert.equal(ficha.pm,4);
console.log('OK · ajudante, leitura parcial, permissão, reconjuração e fim único');
