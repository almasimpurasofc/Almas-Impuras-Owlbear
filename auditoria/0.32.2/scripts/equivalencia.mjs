// O argumento é o diretório extraído da tag de backup.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as atual from '../../../src/app-ficha.js';
import {FICHA_PADRAO} from '../../../src/comum.js';
const anterior=await import(pathToFileURL(resolve(process.argv[2],'src/app-ficha.js')));
const f={...FICHA_PADRAO(),pv:16,pvm:18,pm:8,pmm:10,pvt:3,ca:14,
  cond:[{id:'exaustao',r:2,v:1}],rec:[{hab:'surto',v:3,m:4},{hab:'asas-demoniacas',v:2,m:3}],cont:[{n:'Cargas',v:4}]};
const conta={id:'simulada',atualizado:123,f:{nome:'Teste',pv:'15',pvm:'18',pm:'1',pmm:'10',ca:'17',pvt:'2'},ss:{
  cond:[{n:'Exaustão',d:'teste',r:2,v:1},{n:'Personalizada',r:4}],cont:[{n:'Surto',hab:'surto',max:4,v:2},{n:'Cargas',v:1},{n:'Outro',v:9}]}};
const original=structuredClone(conta);
Date.now=()=>1000000;
for(let i=0;i<4096;i++){
 const g=structuredClone(f);
 if(i&1)g.pv=0;
 if(i&2)g.pm=0;
 if(i&4)g.ca=15;
 if(i&8)g.pvt=0;
 if(i&16)g.cond[0].v=2;
 if(i&32)g.rec[0].v=0;
 if(i&64)g.cont[0].v=3;
 if(i&128)g.ajustes={ca:2,pv:2,pvm:2,pmm:1,pvt:1};
 if(i&256)g.rec.push({hab:'ketto',n:'Kettō',v:1,m:1});
 if(i&512)g.cond=[];
 const x=i&1024?{...conta,ss:undefined}:conta;
 const base=i&2048?undefined:anterior.assinatura(f);
 assert.equal(atual.assinatura(g),anterior.assinatura(g));
 assert.deepEqual(atual.doToken(x,g,base),anterior.doToken(x,g,base),'caso '+i);
}
assert.deepEqual(conta,original);
console.log('4096 combinações idênticas ao backup. Conta original intacta.');
