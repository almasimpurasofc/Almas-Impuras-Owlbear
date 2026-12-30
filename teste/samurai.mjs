import assert from 'node:assert/strict';
import { paraToken, doToken } from '../src/app-ficha.js';
import { aplica, FICHA_PADRAO } from '../src/comum.js';
import { descansa } from '../src/habilidades.js';
import { rodar, totais } from '../src/modificadores.js';
import { adotar, postura, POSTURAS, passoKata, foraDoDuelo } from '../src/samurai.js';
import { janelasSamurai, persistirSamurai, continuosSamurai } from '../src/vfx-samurai.js';

const ficha=(l,sab=16)=>({id:'musashi',cls:[{n:'Samurai',l},{n:'Monge',l:3}],
  f:{sab,pv:20,pvm:20,ca:15,pvt:4,desl:9},posturasSamurai:['inválida',POSTURAS[0],...POSTURAS]});
const criar=(...args)=>({...FICHA_PADRAO(),...paraToken(ficha(...args))});
const recurso=(f,id='kamae')=>f.rec.find(r=>r.hab===id);
for(const [nv,qtd] of [[2,0],[3,0],[4,2],[6,2],[7,3],[9,3],[10,4]]){
  const f=criar(nv);
  assert.equal(recurso(f,'ketto')?.m,nv>=9?3:nv>=6?2:nv>=3?1:undefined);
  assert.equal(recurso(f)?.m,nv>=4?3:undefined);
  assert.deepEqual(f.app.posturasSamurai,POSTURAS.slice(0,qtd));
}
assert.deepEqual([3,5,6,9,10].map(passoKata),[1,1,2,2,3]);
// Kettō (livro de 30/12): PV temporários de nível + SAB ao iniciar; saem com o duelo, junto do Kata de graça.
{
  const d=criar(6),pvt=d.pvt;
  aplica(d,{efx:[{id:'k',n:'Kettō',hab:'ketto',r:0,alvos:['rival']}]});
  assert.equal(d.pvt,pvt+6+3);
  aplica(d,{efx:[...d.efx,{id:'x',n:'Kata Tigre',hab:'kata-duelo',r:5,contra:['rival']}]});
  assert.equal(totais(d).v.dano,undefined);
  aplica(d,{efx:d.efx.filter(e=>e.hab!=='ketto')});
  assert.equal(d.efx.length,0);
  assert.equal(d.pvt,pvt);
  for(const [nv,p] of [[2,1],[6,2],[10,3]]){
    const k=criar(nv);
    aplica(k,{efx:[{id:'t',n:'Kata Tartaruga',hab:'sento',r:3}]});
    assert.equal(totais(k).v.rd,p);assert.equal(totais(k).v.rdm,p);
    aplica(k,{efx:[{id:'t',n:'Kata Tigre',hab:'sento',r:3}]});
    assert.equal(totais(k).v.dano,2*p);
  }
}
assert.equal(recurso(criar(4,6)).m,1);
const f=criar(7);
f.efx=[{id:'duelo',n:'Kettō',hab:'ketto',r:0,alvos:['rival']}];
const usar=(i)=>aplica(f,adotar(f,POSTURAS[i],'p'+i,10));
assert.equal(adotar(f,POSTURAS[3],'ilegítima',10),null);
usar(0);
assert.equal(recurso(f).v,2);
assert.equal(f.pvt,7);
assert.equal(totais(f).mov,6);
assert.equal(adotar(f,POSTURAS[0],'repetida',10),null);
aplica(f,{pvt:5});
assert.equal(f.pvt,5);
assert.equal(doToken(ficha(7),f).f.pvt,'4');
const turno=()=>aplica(f,{temporarios:rodar(f,[],'Samurai',true),
  efx:f.efx.map(e=>e.r?{...e,r:e.r-1}:e)});
turno();turno();
assert.equal(f.pvt,7);
assert.equal(postura(f).r,8);
usar(1);
assert.equal(f.pvt,4);
assert.equal(f.ca,13);
assert.equal(doToken(ficha(7),f).f.ca,'15');
assert.equal(postura(f).r,8);
recurso(f).v=0;
usar(2);
assert.equal(totais(f).mov,12);
assert.equal(f.ca,15);
assert.equal(postura(f).r,8);
assert.equal(recurso(f).v,0);
assert.equal(f.efx.length,2);
Object.assign(f,paraToken({...ficha(4),ss:{cont:[{hab:'kamae',n:'Kamae',v:0,max:3}]}},f));
assert.equal(postura(f),undefined);
assert.equal(adotar(f,POSTURAS[1],'sem-uso',10),null);
aplica(f,{rec:descansa(f)});
for(const id of ['contido','caido','incapacitado']){
  usar(0);
  assert.equal(f.pvt,7);
  aplica(f,{cond:[{id}]});
  assert.equal(postura(f),undefined);
  assert.equal(f.pvt,4);
  assert.equal(adotar(f,POSTURAS[0],'bloqueada',10),null);
  aplica(f,{cond:[]});
}
assert.equal(f.efx.length,1);
aplica(f,{pv:0});
assert.ok(foraDoDuelo(f));
assert.equal(f.efx.length,0);
const de={x:101,y:120,r:52,id:'s'}, al={...de,id:'r',x:250};
assert.equal(new Set(Object.values(continuosSamurai)).size,6);
for(const n of ['Kettō',...POSTURAS]){
  const out=[], mira={de,destinos:[al]};
  persistirSamurai(out,'samurai',{n},mira);
  assert.deepEqual(out.map(o=>o.tok),n==='Kettō'?['s','r']:['s']);
  assert.equal(out[0].x+out[0].w/2,de.x);
  assert.ok(janelasSamurai({n},mira).every(j=>j.ms<1000));
}
console.log('OK · Samurai, níveis, usos, trocas, turnos, sincronização, condições, duelo e VFX.');
