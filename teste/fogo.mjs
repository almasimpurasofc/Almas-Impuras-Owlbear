import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {resolve} from 'node:path';
import {LAMINA,fogo,continuosFogo,persistirFogo,janelasFogo} from '../src/vfx-fogo.js';
const r=await build({
  stdin:{contents:"export {celulas,saida,magiaDe} from './src/areas.js';export {animar,continuos} from './src/animacoes.js';",resolveDir:process.cwd()},
  alias:{'@owlbear-rodeo/sdk':resolve('teste/obr-falso.js')},
  bundle:true,platform:'node',format:'esm',write:false
});
globalThis.window={top:{}};
const {celulas,saida,magiaDe,animar,continuos}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));
const d=128,blk={x:-3,y:4,n:2};
assert.equal(Object.keys(fogo).length,4);
assert.deepEqual(Object.keys(continuosFogo),[LAMINA]);
for(const n of ['Estouro Flamejante','Explosão Ígnea','Mãos Flamejantes']){
  const m=magiaDe(n);
  for(const R of [m.t/1.5,2,5])for(let ang=-135;ang<=180;ang+=45){
    const area=m.f==='cone'?{f:m.f,ang,R,o:saida(blk,ang)}:{f:m.f,blk,R};
    const cel=celulas(area);
    const js=janelasFogo({n},null,d,cel,area);
    assert.equal(js.length,1);
    const [{position:p,lado,uni:u}]=js;
    assert.equal(u.alcance,R);
    assert.deepEqual([p.x/d+u.origem.x,p.y/d+u.origem.y],area.o||[-2,5]);
    assert.ok(cel.every(([x,y])=>x*d>=p.x&&y*d>=p.y&&(x+1)*d<=p.x+lado&&(y+1)*d<=p.y+lado));
    if(area.o)assert.ok(Math.abs(u.eixo.y-Math.sin(ang*Math.PI/180))<1e-6);
  }
  assert.deepEqual(janelasFogo({n},null,d,[],null),[]);
}
const alvo={id:'b',x:172,y:97,r:58},out=[];
persistirFogo(out,'abc',alvo,d);
const [ativa]=out;
const [inicio,fim]=[false,true].map(encerrarFogo=>janelasFogo({n:LAMINA,encerrarFogo},alvo,d)[0]);
for(const j of [inicio,fim]){
  assert.equal(j.tok,alvo.id);
  assert.deepEqual([j.position.x,j.position.y,j.largura,j.lado],[ativa.x,ativa.y,ativa.w,ativa.altura]);
}
assert.deepEqual([inicio.uni.fim,fim.uni.fim],[0,1]);
assert.ok(!ativa.uni.length&&continuosFogo[LAMINA].includes('uniform float time'));
const t={id:'a',position:{x:64,y:64},visible:true,metadata:{}};
const mapa=new Map([['b',{...t,id:'b',position:{x:192,y:64}}]]);
const f={efx:[{id:'l',n:LAMINA,alvos:['b'],r:5}]};
for(const [tokens,op,criando,total] of [[mapa,{},true,0],[mapa,{},false,1],[new Map(),{},false,0],[mapa,{efxv:false},false,0]]){
  const plano=[];
  continuos(plano,t,f,tokens,d,op,new Map(),new Set(criando?['a:conj:l']:[]));
  assert.equal(plano.length,total);
  if(total)assert.equal(plano[0].tok,'b');
}
// Mira confirmada tem prioridade se o personagem já mudou de posição.
let hora=0,fx,maximo=0;
globalThis.performance={now:()=>hora};
globalThis.setTimeout=(fn,m)=>{hora+=m;fn();};
const E=window.top.__obr;
E.ouv.locais=[itens=>{if(!itens.length)return;
  fx=itens[0];
  for(const i of itens)for(const cmd of i.commands)for(let k=2;k<cmd.length;k+=2){
    assert.ok(cmd[k]<=.01);
    maximo=Math.max(maximo,-cmd[k]);
  }}];
const ev={n:'Mãos Flamejantes',area:{f:'cone',o:[6.5,7],ang:-90},tamanho:6,pontos:[{x:500,y:64}]};
await animar(t,ev,mapa,d,{efxv:false});assert.equal(fx,undefined);
await animar(t,ev,mapa,d,{});
assert.equal(fx.type,'PATH');
assert.ok(maximo>3*d&&maximo<=4*d);
assert.deepEqual([fx.position.x/d,fx.position.y/d],ev.area.o);
assert.equal(E.locais.length,0);
console.log('OK · Fogo, oito direções, mira confirmada, escala, portador, ocultação e dissipação');
