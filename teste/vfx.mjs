import assert from 'node:assert/strict';
import {reproduzir,limparVfx} from '../src/vfx.js';
import {ar} from '../src/vfx-ar.js';
import {validaOpcao} from '../src/opcoes-magia.js';

assert.equal(Object.keys(ar).length,4);
assert.equal(validaOpcao('Invocar Espírito da Natureza I',{besta:'Céus',mana:'Terra'}),undefined);
assert.deepEqual(validaOpcao('Equinócio',{fase:'Noite'}),{fase:'Noite'});
assert.deepEqual(validaOpcao('Retorno',{mesmaOrigem:false}),{mesmaOrigem:false});

const item=id=>({id,uniforms:[{name:'prog',value:0},{name:'budget',value:10}]});
const itens=new Map(),pendentes=new Set();
const local={
  async addItems([i]){itens.set(i.id,i);},
  async updateItems([id],fn){fn([itens.get(id)]);},
  async deleteItems([id]){itens.delete(id);}
};
globalThis.requestAnimationFrame=fn=>{pendentes.add(fn);return fn;};
globalThis.cancelAnimationFrame=fn=>pendentes.delete(fn);
const proxima=()=>new Promise(r=>setImmediate(r));
const todas=Array.from({length:17},(_,i)=>reproduzir(local,item(i),1500,false));
await proxima();
assert.equal(pendentes.size,12);
assert.equal(itens.size,12);
assert.ok(itens.has(16)&&!itens.has(0));
assert.equal(itens.get(16).uniforms[1].value,3);
limparVfx();
await Promise.all(todas);
assert.equal(pendentes.size,0);
assert.equal(itens.size,0);
const erro=reproduzir({...local,updateItems:async()=>{throw Error('interrompido');}},item(1),1000,false);
await proxima();
for(const fn of pendentes)fn();
await assert.rejects(erro,/interrompido/);
assert.equal(itens.size,0);
console.log('OK · limite por cena, cancelamento, falha do SDK e validação de escolhas');
