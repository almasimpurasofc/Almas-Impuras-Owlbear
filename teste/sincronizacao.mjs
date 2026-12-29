// Exercita o módulo real com dois editores simulados, relógio controlado e conta em memória.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FICHA_PADRAO,META} from '../src/comum.js';
import {paraToken} from '../src/app-ficha.js';
const texto=readFileSync(new URL('../src/sinc.js',import.meta.url),'utf8')
 .replace("import OBR from '@owlbear-rodeo/sdk';","const OBR=globalThis.mesa;")
 .replace(/^import .*from '.\/app-ficha.js';$/m,`import {paraToken,doToken,assinatura,lidoDe,comCriadas,VF} from './app-ficha.js';
 const {conta,leConta,gravaConta,observarConta,fichasConta}=globalThis.servico;`)
 .replaceAll("from './","from '"+new URL('../src/',import.meta.url).href);
const espera=()=>new Promise(ok=>setImmediate(ok));
const tarefas=new Map();
globalThis.setTimeout=(fn,ms)=>{tarefas.set(fn,ms);return fn};
globalThis.clearTimeout=fn=>tarefas.delete(fn);
async function passar(ms){
 assert.deepEqual([...tarefas.values()],[ms]);
 const [fn]=tarefas.keys();tarefas.delete(fn);await fn();await espera();
}
let conta={id:'a',atualizado:100,f:{nome:'Teste',pv:'20',pvm:'25',pm:'10',pmm:'15',ca:'14'},ss:{cont:[{n:'Flechas',v:9}]}};
const f={...FICHA_PADRAO(),...paraToken(conta)};
Object.assign(f.app,{por:'eu',uid:'u',fid:'a'});
const t={id:'t',metadata:{[META]:f}};
const ficha=()=>t.metadata[META];
let observar,gravar=0,falhar=false,aguarda,escritas=0;
globalThis.mesa={player:{id:'eu'},scene:{isReady:async()=>true,items:{
 getItems:async()=>[structuredClone(t)],
 updateItems:async(ids,fn)=>{escritas++;fn([t])}
}}};
globalThis.servico={conta:()=>({uid:'u',live:true}),fichasConta:x=>[x],
 leConta:async()=>({B:conta,uid:'u'}),observarConta:async(uid,fn)=>{observar=fn;return ()=>{observar=null}},
 gravaConta:async(id,fn,uid)=>{
  gravar++;
  if(falhar)throw Error('offline');
  if(aguarda)await aguarda;
  return conta=fn(conta);
 }};
const {olha,liga}=await import('data:text/javascript;base64,'+Buffer.from(texto).toString('base64'));
const editar=r=>{Object.assign(ficha(),r);olha([t])};
olha([t]);await espera();
assert.equal(escritas,0);
editar({pm:7});editar({pm:0});
conta={...conta,atualizado:101,f:{...conta.f,ca:'17'},ss:{cont:[{n:'Flechas',v:6}]}};
observar(conta);await espera();
assert.equal(ficha().pm,0);
await passar(450);
assert.equal(gravar,1);assert.equal(conta.f.pm,'0');assert.equal(ficha().ca,17);
assert.equal(conta.ss.cont[0].v,6);
const eco=conta;
let liberar;
aguarda=new Promise(ok=>{liberar=ok});
editar({pv:12});const envio=passar(450);await espera();
editar({pv:15,ca:19});liberar();await envio;
assert.equal(ficha().pv,15);
await passar(450);
observar(eco);await espera();
assert.equal(conta.f.ca,'19');assert.equal(ficha().pv,15);assert.equal(conta.f.pv,'15');
falhar=true;editar({pm:5});await passar(450);
assert.equal(conta.f.pm,'0');assert.equal(ficha().pm,5);
falhar=false;await passar(5000);assert.equal(conta.f.pm,'5');
editar({pm:2});olha([]);await espera();
assert.equal(tarefas.size,0);assert.equal(observar,null);assert.equal(gravar,5);
// outra pessoa vinculou e está na mesa: só o aparelho dela grava. Saiu: vale qualquer aparelho com a mesma conta
let gente;mesa.party={getPlayers:async()=>[{id:'outro'}],onChange:fn=>{gente=fn}};
mesa.scene.onReadyChange=()=>{};mesa.broadcast={onMessage(){}};globalThis.addEventListener=()=>{};globalThis.setInterval=()=>{};mesa.scene.items.getItems=async()=>[structuredClone(t)];
liga();await espera();await espera();
ficha().app.por='outro';olha([t]);editar({pm:1});
assert.equal(tarefas.size,0);
gente([]);await espera();await espera();conta={...conta,atualizado:conta.atualizado+50,known:['Muralha Minha'],mc:[{n:'Muralha Minha',e:'Terra',c:'Sagrada',p:'8 PM',d:'Sobe.'}],l:{eq:[{n:'Corda',q:'2',s:'bolsa'}]}};
observar(conta);await espera();await espera();
const efm=ficha().app.efc.find(p=>p.mg);assert.deepEqual([ficha().app.mag,efm.n,efm.pm,efm.el,efm.mg,efm.k],[['Muralha Minha'],'Muralha Minha',8,'Terra','Sagrada','impacto']);
assert.deepEqual(ficha().app.inv,[{k:'eq',n:'Corda',q:2,i:'corda',s:'Mochila'}]);
// token de uma versão anterior: ganha os itens sem a ficha mudar e sem perder o que a mesa mudou
olha([]);delete ficha().app.inv;delete ficha().app.vf;ficha().pv=3;olha([t]);await espera();await espera();
assert.equal(ficha().pv,3);assert.equal(ficha().app.inv.length,1);
console.log('Outro aparelho, magia criada, itens, fila, PM zero, edição concorrente, eco, falha, saída e autoria OK');
