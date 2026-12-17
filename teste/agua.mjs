import assert from 'node:assert/strict';
import {agua,continuosAgua,janelaAgua,persistirAgua} from '../src/vfx-agua.js';
import {observarAgua} from '../src/agua-cena.js';
import {validaOpcao} from '../src/opcoes-magia.js';
import {META} from '../src/comum.js';
const entradas=Object.values(agua);
assert.equal(entradas.length,11);
assert.equal(new Set(entradas.map(([,s])=>s)).size,11);
assert.equal(Object.keys(continuosAgua).length,7);
for(const n of ['Cacos de Gelo','Flecha Gélida']){
  assert.deepEqual(validaOpcao(n,{acerto:false}),{acerto:false});
  assert.deepEqual(validaOpcao(n,{acerto:true}),{acerto:true});
  assert.equal(validaOpcao(n,{acerto:'sim'}),undefined);
}
const de={x:0,y:90,r:50,id:'a'},p={x:240,y:530,r:50,id:'b'},q={x:140,y:530,r:50,id:'c'};
for(const [n,a,b] of [['Absorção Sanguínea',p,de],['Sede Carmesim',p,de],['Flecha de Sangue',q,p],['Flecha Gélida',de,p],['Cacos de Gelo',de,p]]){
  const j=janelaAgua({n,acerto:true},de,p,100,[],null,q);
  const it={};
  for(const [t,ref] of [[0,a],[1,b]]){
    j.mover(it,t);
    assert.equal(it.position.x+j.lado/2,ref.x);
    assert.equal(it.position.y+j.lado/2,ref.y);
  }
}
assert.equal(janelaAgua({n:'Flecha de Sangue',ferido:'oculto'},de,p,100),undefined);
const ler=observarAgua(),f={pv:18,pvm:20,pvt:4};
const gota={n:'Deteriorar Ferimento',id:'g',alvos:['b']};
const origem={id:'a',metadata:{[META]:{efx:[gota]}}},alvo={id:'b',metadata:{[META]:f}};
const mudar=valores=>{
  Object.assign(f,valores);
  return ler([origem,alvo]).disparos.length;
};
assert.equal(mudar({}),0);
assert.equal(mudar({pv:12,pvm:12}),0);
assert.equal(mudar({pm:0,pvt:8}),0);
assert.equal(mudar({pvt:7}),1);
assert.equal(mudar({pv:10}),0);
origem.metadata[META].efx=[];
assert.equal(mudar({pv:9}),0);
origem.metadata[META].efx=[{...gota,id:'outra'}];
assert.equal(mudar({}),0);
assert.equal(mudar({pv:7}),1);
assert.equal(mudar({pvt:4}),0);
for(const n of ['Chão Escorregadio','Estouro Gélido','Nuvem de Neblina','Névoa Congelante']){
  const e={n,id:'teste'},out=[];
  persistirAgua(out,'teste',e,p,100,[[1,2],[3,4]],{R:3,o:[1,3.5],ang:0});
  assert.equal(out.length,1);
  assert.equal(out[0].w,300);
  assert.ok(continuosAgua[out[0].sksl]);
  origem.metadata[META].efx=[e];
  assert.equal(ler([origem]).fins.length,0);
  origem.metadata[META].efx=[];
  assert.equal(ler([origem]).fins.length,1);
  assert.equal(ler([origem]).fins.length,0);
}
console.log('OK · 11 magias de Água, direção, acerto manual, gota, PV e encerramento de áreas');
