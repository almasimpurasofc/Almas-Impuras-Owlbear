/* node teste/animacoes.mjs — simula o relógio de 25 fps e inspeciona as geometrias geradas. */
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { resolve } from 'node:path';
const r=await build({
  stdin:{contents:`export {animar,continuos} from './src/animacoes.js';
    export {BIBLIOTECA} from './src/efeitos.js';
    export {limite,perto} from './src/limites.js'; export {magiaDe} from './src/areas.js';`,resolveDir:process.cwd()},
  alias:{'@owlbear-rodeo/sdk':resolve('teste/obr-falso.js')},
  bundle:true,platform:'node',format:'esm',write:false
});
globalThis.window={top:{}};
const {animar,continuos,BIBLIOTECA,magiaDe,limite,perto}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));
const E=window.top.__obr;
let hora=0,quadros=0;
globalThis.performance={now:()=>hora};
globalThis.setTimeout=(f,m)=>{hora+=m;f();};
const t={id:'a',position:{x:150,y:350},visible:true,metadata:{}};
const mapa=new Map([['b',{...t,id:'b',position:{x:650,y:350}}]]);
assert.equal(BIBLIOTECA.filter(e=>e.c==='Magia').length,56);
assert.equal(new Set(BIBLIOTECA.map(e=>e.n)).size,BIBLIOTECA.length);
for(const e of BIBLIOTECA){
  quadros=0;
  const ev={...e,id:'teste',alvos:magiaDe(e.n)?[]:['b'],pontos:[{x:600,y:300}]};
  E.ouv.locais=[itens=>{
    if(!itens.length)return;
    quadros++;
    if(['Lanças de Terra','Estouro Flamejante','Explosão Ígnea','Mãos Flamejantes'].includes(e.n)){
      assert.equal(itens.length,3);
      assert.ok(itens.every(i=>i.type==='PATH'&&i.disableHit&&i.commands.every(c=>c.every(Number.isFinite))));
      assert.equal(itens[0].layer,e.el==='Fogo'?'DRAWING':'ATTACHMENT');
      return;
    }
    if(['Ar','Água','Terra','Fogo'].includes(e.el)&&e.c==='Magia'){
      assert.equal(itens.length,1);
      const [fx]=itens;
      assert.equal(fx.blendMode,e.el==='Ar'?'PLUS':'SRC_OVER');
      assert.ok(Number.isFinite(fx.position.x+fx.position.y+fx.width)&&fx.width>0);
      assert.ok(fx.uniforms.some(v=>v.name==='prog'&&v.value>=0&&v.value<=1));
      assert.ok(fx.sksl.includes('half4 main'));
      return;
    }
    assert.ok(itens.every(i=>i.commands.length && i.commands.every(c=>c.every(Number.isFinite))),e.n);
    assert.ok(itens.every(i=>i.style.fillOpacity>=0 && i.style.fillOpacity<=1 && i.style.strokeOpacity>=0 && i.style.strokeOpacity<=1),e.n);
  }];
  if(e.n==='Deteriorar Ferimento'){
    await animar(t,ev,mapa,100,{});
    assert.equal(quadros,0,'a gota aguarda o dano');
    await animar(t,{...ev,espinhos:true},mapa,100,{});
  }else await animar(t,ev,mapa,100,{});
  assert.ok(quadros>=40,e.n);
  assert.equal(E.locais.length,0);
  if(e.cont){
    const plano=[];
    continuos(plano,t,{efx:[ev]},mapa,100,{},new Map());
    if(e.n==='Ajudante de Terra'){
      assert.equal(plano.length,1);
      assert.equal(plano[0].tok,'b');
      continue;
    }
    if(e.n==='Fissura')assert.ok(plano.length>0&&plano.every(i=>i.sksl==='poeira'&&i.w===100&&i.x%100===0&&i.y%100===0));
    assert.ok(plano.some(i=>i.tipo==='aura' && Number.isFinite(i.x) && Number.isFinite(i.y)),e.n);
  }
}
console.log(BIBLIOTECA.length+' efeitos verificados.');
// Versões I e II: nomes novos, áreas em círculo, versão II com mais traços, nome antigo ainda anima.
assert.deepEqual([magiaDe('Palma de Thenebris I'),magiaDe('Palma de Thenebris II')].map(m=>[m.f,m.t,m.al]),[['circulo',1.5,12],['circulo',3,12]]);
assert.equal(magiaDe('Palma de Thenebris').n,'Palma de Thenebris I');
assert.deepEqual(['Palma de Thenebris I','Palma de Thenebris II','Redirecionar Ataque I','Redirecionar Ataque II'].map(n=>BIBLIOTECA.find(e=>e.n===n).pm),[8,12,8,12]);
assert.ok(!BIBLIOTECA.some(e=>e.n==='Palma de Thenebris'||e.n==='Redirecionar Ataque'));
const partes={};
for(const n of ['Palma de Thenebris I','Palma de Thenebris II','Redirecionar Ataque I','Redirecionar Ataque II','Palma de Thenebris','Redirecionar Ataque']){
  let max=0,nome='';
  E.ouv.locais=[itens=>{if(itens.length){max=Math.max(max,itens.length);nome=itens[0].name;}}];
  await animar(t,{n,k:'impacto',el:'Trevas',id:'v',alvos:magiaDe(n)?[]:['b'],pontos:[{x:600,y:300}]},mapa,100,{});
  partes[n]=[max,nome];
}
assert.ok(partes['Palma de Thenebris II'][0]>partes['Palma de Thenebris I'][0]&&partes['Redirecionar Ataque II'][0]>partes['Redirecionar Ataque I'][0],JSON.stringify(partes));
assert.deepEqual([partes['Palma de Thenebris'],partes['Redirecionar Ataque']],[partes['Palma de Thenebris I'],partes['Redirecionar Ataque I']]);
for(const n of ['Fado','Equinócio']){
  const ev={...BIBLIOTECA.find(e=>e.n===n),id:'seletiva',alvos:['b'],pontos:[{x:600,y:300}]};
  for(const x of [650,1900,650]){
    const plano=[];
    mapa.set('b',{...t,id:'b',position:{x,y:350}});
    mapa.set('c',{...t,id:'c',position:{x:620,y:350}});
    continuos(plano,t,{efx:[ev]},mapa,100,{},new Map());
    assert.deepEqual(plano.filter(i=>i.tipo==='aura').map(i=>i.tok),x===650?['b']:[],n);
  }
}
import {paraToken} from '../src/app-ficha.js';
for(let sab=1;sab<=30;sab++){
  const f=paraToken({cls:[{n:'Caçador',l:2}],f:{sab}});
  assert.equal(limite('Guardião do Refúgio',f),Math.max(0,Math.floor((sab-10)/2)));
}
const a={x:0,y:0,n:1};
assert.ok(perto(a,{x:4,y:4,n:1}));
assert.ok(!perto(a,{x:5,y:5,n:1}));
assert.ok(perto({...a,n:2},{x:7,y:0,n:1}));
assert.ok(!perto({...a,n:2},{x:8,y:0,n:1}));
const ant=paraToken({known:['Palma de Thenebris','Redirecionar Ataque','Palma de Thenebris I'],foco:['Palma de Thenebris'],dv:{m:['Redirecionar Ataque']}});
assert.deepEqual([ant.app.mag,ant.app.foco,ant.app.dv.m],[['Palma de Thenebris I','Redirecionar Ataque I'],['Palma de Thenebris I'],['Redirecionar Ataque I']]);
console.log('OK · 30 valores de Sabedoria, diagonal alternada e blocos grandes');

// No toque, limitar as chamadas locais sem encurtar a animação nem
// recalcular a trajetória com base no número de quadros enviados.
for(const [n,ms] of [['Lanças de Terra',1740],['Estouro Flamejante',1350],['Explosão Ígnea',1120],['Lâmina de Fogo',880],['Mãos Flamejantes',1620]]){
  const ev={n,id:'mobile',alvos:magiaDe(n)?[]:['b'],pontos:[{x:650,y:350}]};
  const tempos=[];
  for(const celular of [true,false]){
    globalThis.matchMedia=()=>({matches:celular});
    const inicio=hora,antes=E.lotesDiretos;
    let desenhou=false;
    E.ouv.locais=[itens=>{
      if(!itens.length)return;
      assert.ok(itens.length<=3);
      if(n==='Lâmina de Fogo'){
        assert.ok(itens[0].width<itens[0].height&&itens[0].attachedTo==='b');
        desenhou=true;
      }else{
        assert.ok(itens.every(x=>x.type==='PATH'&&!x.sksl));
        if(itens.some(x=>x.commands.length>3))desenhou=true;
      }
    }];
    await animar(t,ev,mapa,150,{qual:'alta'});
    assert.ok(desenhou,n);
    assert.equal(E.locais.length,0);
    assert.ok(hora-inicio>=ms&&hora-inicio<=ms+35,n);
    tempos.push(E.lotesDiretos-antes);
  }
  assert.ok(tempos[0]<=Math.ceil(ms*.03)&&tempos[1]>tempos[0]*1.8,n);
}
delete globalThis.matchMedia;
console.log('OK · Lanças e Fogo com menos envios por toque, mesma duração e limpeza local');
