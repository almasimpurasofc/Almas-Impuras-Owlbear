// Rodar na raiz da extensão. O código da extensão não recebe instrumentação.
import {build} from 'esbuild';
import {resolve} from 'node:path';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir=process.argv[2];
const r=await build({stdin:{contents:`export {animar} from './src/animacoes.js';export {BIBLIOTECA} from './src/efeitos.js';
export {magiaDe} from './src/areas.js';`,resolveDir:process.cwd()},
alias:{'@owlbear-rodeo/sdk':resolve('teste/obr-falso.js')},bundle:true,platform:'node',format:'esm',write:false});
globalThis.window={top:{}};
let seed=322,ms=0;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
globalThis.performance={now:()=>ms};
globalThis.setTimeout=(f,m)=>{ms+=m;f();};
const {animar,BIBLIOTECA,magiaDe}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));
const E=window.top.__obr,origem={id:'a',position:{x:150,y:350},visible:true,metadata:{}};
const mapa=new Map([['b',{...origem,id:'b',position:{x:650,y:350}}]]);
const amostras=[],resumo=[];
for(const e of BIBLIOTECA.filter(e=>e.c==='Magia')){
 seed=322;ms=0;
 const ev={...e,id:'teste',alvos:magiaDe(e.n)?[]:['b'],pontos:[{x:600,y:300}]};
 if(e.n==='Invocar Espírito da Natureza I')Object.assign(ev,{besta:'Céus',mana:'Ar',alvos:[]});
 if(e.n==='Deteriorar Ferimento')ev.espinhos=true;
 const frames=[],hash=createHash('sha256');
 E.ouv.locais=[itens=>{
   if(!itens.length)return;
   const estado=itens.map(({id,lastModified,...i})=>i);
   hash.update(JSON.stringify(estado));frames.push(estado);
 }];
 await animar(origem,ev,mapa,100,{});
 assert.equal(E.locais.length,0);assert.ok(frames.length);
 const seq=[.08,.23,.38,.53,.68,.83,.95].map(u=>frames[Math.round(u*(frames.length-1))]);
 amostras.push({nome:e.n,seq});
 resumo.push({nome:e.n,elemento:e.el,quadros:frames.length,ms:+ms.toFixed(2),pico:Math.max(...frames.map(l=>l.length)),sha256:hash.digest('hex')});
}
writeFileSync(dir+'/dados/sequencias.json',JSON.stringify(resumo,null,2));
writeFileSync(process.argv[3],JSON.stringify(amostras));
