import assert from 'node:assert/strict';
import {getEventListeners} from 'node:events';
import {limparVfx,reproduzir} from '../src/vfx.js';

let criados=0,encerrados=0,atual;
globalThis.Worker=class {
  constructor(){criados++;atual=this}
  postMessage(){}
  terminate(){encerrados++}
};
const aguardar=()=>new Promise(ok=>setImmediate(ok));
const itens=new Map();
let falha=false,consultas=0,exclusoes=0,trocar=false,substituir=false;
const local={
  async addItems(lista){for(const x of lista)itens.set(x.id,x)},
  async getItems(ids){
    consultas++;
    if(trocar)limparVfx();
    if(substituir)itens.set(ids[0],{...itens.get(ids[0]),sksl:'outro'});
    return ids.map(id=>itens.get(id)).filter(Boolean);
  },
  async deleteItems(ids){
    exclusoes++;
    if(falha){falha=false;throw Error('falha transitória')}
    for(const id of ids)itens.delete(id);
  },
  async updateItems(base,fn){fn(structuredClone(base))}
};
const item=id=>({id,type:'EFFECT',name:'Teste',sksl:'inicial',uniforms:[]});
for(let i=0;i<100;i++){
  const controle=new AbortController();
  const p=reproduzir(local,item(i),2000,false,null,controle.signal,true);
  await aguardar();
  if(i%5===0)atual.onerror();
  if(i%2)controle.abort();else limparVfx();
  await p;
  assert.equal(getEventListeners(controle.signal,'abort').length,0);
  assert.equal(itens.size,0);
  assert.equal(criados,encerrados);
}
assert.equal(consultas,0);
for(const caso of ['falha','outraCena','substituto']){
  trocar=caso==='outraCena';substituir=caso==='substituto';
  const controle=new AbortController();
  const p=reproduzir(local,item(caso),2000,false,null,controle.signal);
  await aguardar();
  falha=true;
  const n=exclusoes;controle.abort();await p;
  assert.equal(exclusoes-n,caso==='falha'?2:1);
  assert.equal(itens.has(caso),caso!=='falha');
}
assert.equal(consultas,3);
console.log('100 ciclos encerrados, falha transitória recuperada e substituições preservadas');
