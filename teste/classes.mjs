import assert from 'node:assert/strict';
import { paraToken } from '../src/app-ficha.js';
import { BIBLIOTECA, efeitoDe } from '../src/efeitos.js';
import { HABS, KATAS } from '../src/habilidades.js';
import { TECNICAS, tecnica } from '../src/tecnicas.js';
import { ehSamurai } from '../src/vfx-samurai.js';
import { nomesClasse, ehClasse, janelasClasse, programaClasse, persistirClasse } from '../src/vfx-classes.js';

const antigo='Kiai'.toUpperCase();
assert.equal(efeitoDe(antigo).n,'Kiai');
const samurai=paraToken({cls:[{n:'Samurai',l:3}],f:{sab:16},ss:{cont:[{hab:'kiai',n:antigo,v:1,max:3}]}});
const r=samurai.rec.find(r=>r.hab==='kiai');
assert.deepEqual([r.n,r.v,r.m],['Kiai',1,3]);

for(const {n,c} of BIBLIOTECA){
  if(c==='Magia')assert(!ehClasse(n),n);
  else assert(ehClasse(n)||ehSamurai(n),n);
}
// Voo racial, talentos e opções que abrem uma segunda escolha têm fluxos próprios.
const delegados=['asas-demoniacas','gaia-invoca','pal-divina','pal-magia','kamae'];
for(const {id,n} of HABS)if(!id.startsWith('t-')&&!delegados.includes(id))assert(ehClasse(n)||ehSamurai(n),n);
for(const n of Object.keys(TECNICAS)){
  const e=efeitoDe(n);
  assert(e&&ehClasse(n)&&ehClasse(e.n)&&e.n===n,n);
  assert(tecnica(n).d({nv:7,ass:5,int:3}).length>15,n);
}
for(const [nome] of KATAS)assert(ehClasse('Kata '+nome));
const de={x:150,y:150,r:50,id:'a'},alvo={...de,x:450,id:'b'},mira={de,destinos:[alvo,alvo]};
const entradas=new Set();
for(const n of nomesClasse){
  const e={n}, ativo=[];
  const partes=janelasClasse(e,mira,100,'#774422',true);
  assert(partes.length>0&&partes.length<=2,n);
  const j=partes.find(p=>p.tok===alvo.id);
  assert(j&&j.ms>0&&j.uni.budget===3,n);
  assert.equal(j.shader,programaClasse(n));
  entradas.add(j.shader);
  assert.notEqual(j.shader,programaClasse(n,true));
  persistirClasse(ativo,'id',e,mira,100,'#774422');
  assert.equal(ativo.length,1);
  assert.equal(ativo[0].tok,alvo.id);
  assert.equal(ativo[0].x+ativo[0].w/2,alvo.x);
}
assert.equal(entradas.size,nomesClasse.length);
const [,tiro]=janelasClasse({n:'Disparo Preciso'},mira,100);
const item={};tiro.mover(item,.5);
assert.equal(item.position.x+tiro.lado/2,alvo.x);
const [,corda]=janelasClasse({n:'Disparo Arrastado'},mira,100);
assert.equal(corda.uni.fim.x-corda.uni.inicio.x,alvo.x-de.x);
assert.equal(janelasClasse({n:'Segredo Espinhoso'},{de,destinos:[{...alvo,x:3000}]},100).length,1);
console.log(nomesClasse.length,'animações de classe, alvos e compatibilidade de Kiai OK');
