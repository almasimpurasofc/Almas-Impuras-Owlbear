/* node teste/animacoes.mjs — simula o relógio de 25 fps e inspeciona as geometrias geradas. */
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { resolve } from 'node:path';
const r=await build({
  stdin:{contents:`export {animar,continuos} from './src/animacoes.js';
    export {BIBLIOTECA} from './src/efeitos.js';
    export {magiaDe} from './src/areas.js';`,resolveDir:process.cwd()},
  alias:{'@owlbear-rodeo/sdk':resolve('teste/obr-falso.js')},
  bundle:true,platform:'node',format:'esm',write:false
});
globalThis.window={top:{}};
const {animar,continuos,BIBLIOTECA,magiaDe}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));
const E=window.top.__obr;
let hora=0,quadros=0;
globalThis.performance={now:()=>hora};
globalThis.setTimeout=(f,m)=>{hora+=m;f();};
const t={id:'a',position:{x:150,y:350},visible:true,metadata:{}};
const mapa=new Map([['b',{...t,id:'b',position:{x:650,y:350}}]]);
assert.equal(BIBLIOTECA.filter(e=>e.c==='Magia').length,54);
assert.equal(new Set(BIBLIOTECA.map(e=>e.n)).size,BIBLIOTECA.length);
for(const e of BIBLIOTECA){
  quadros=0;
  const ev={...e,id:'teste',alvos:magiaDe(e.n)?[]:['b'],pontos:[{x:600,y:300}]};
  E.ouv.locais=[itens=>{
    if(!itens.length)return;
    quadros++;
    assert.ok(itens.every(i=>i.commands.length && i.commands.every(c=>c.every(Number.isFinite))),e.n);
    assert.ok(itens.every(i=>i.style.fillOpacity>=0 && i.style.fillOpacity<=1 && i.style.strokeOpacity>=0 && i.style.strokeOpacity<=1),e.n);
  }];
  await animar(t,ev,mapa,100,{});
  assert.ok(quadros>=40,e.n);
  assert.equal(E.locais.length,0);
  if(e.cont){
    const plano=[];
    continuos(plano,t,{efx:[ev]},mapa,100,{},new Map());
    if(e.n==='Fissura')assert.ok(plano.length>0&&plano.every(i=>i.sksl==='poeira'&&i.w===100&&i.x%100===0&&i.y%100===0));
    assert.ok(plano.some(i=>i.tipo==='aura' && Number.isFinite(i.x) && Number.isFinite(i.y)),e.n);
  }
}
console.log(BIBLIOTECA.length+' efeitos verificados.');
