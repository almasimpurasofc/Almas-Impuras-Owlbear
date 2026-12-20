// Mede apenas a preparação dos campos locais. Não abre conexões.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as atual from '../../../src/app-ficha.js';
import {FICHA_PADRAO} from '../../../src/comum.js';
import {CONDICOES} from '../../../src/condicoes.js';
const anterior=await import(pathToFileURL(resolve(process.argv[2],'src/app-ficha.js')));
const cond=CONDICOES.slice(0,4), cont=Array.from({length:6},(_,v)=>({n:'Contador '+v,v}));
const x={id:'teste',f:{pm:'13',pmm:'20',pv:'22',pvm:'28'},ss:{cond:cond.map(({n})=>({n,r:2})),cont}};
const f={...FICHA_PADRAO(),pv:22,pvm:28,pm:13,pmm:20,cont,cond:cond.map(({id})=>({id,r:2}))};
const base=anterior.assinatura(f);
Date.now=()=>123456;
f.pm=12;
assert.deepEqual(atual.doToken(x,f,base),anterior.doToken(x,f,base));
const series={anterior:[],atual:[]};
const n=3000;
for(let i=0;i<12;i++){
 const ordem=[['anterior',anterior],['atual',atual]];
 for(const [k,api] of i%2?ordem.reverse():ordem){
  let soma=0;
  const inicio=performance.now();
  for(let j=0;j<n;j++)soma+=Number(api.doToken(x,f,base).f.pm);
  const ms=performance.now()-inicio;
  assert.equal(soma,n*12);
  if(i>=5)series[k].push(ms);
 }
}
console.log(JSON.stringify({n,series}));
