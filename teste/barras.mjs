// Traços compactos para o mapa. Compara os extremos e a curvatura dos dois lados.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {resolve} from 'node:path';
const r=await build({entryPoints:['src/geometria.js'],bundle:true,format:'esm',write:false,
  alias:{'@owlbear-rodeo/sdk':resolve('teste/obr-falso.js')}});
globalThis.window={top:{}};
const {arcoBarra,anel,trecho}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));
let antigo=0,novo=0;
for(const lado of ['esq','dir'])for(const arco of [40,90,130,170])for(const fr of [.01,.25,.50,.75,1]){
  const args=[91,110,...trecho(lado,arco,fr)];
  const a=anel(...args),b=arcoBarra(...args);
  antigo+=JSON.stringify(a).length;
  novo+=JSON.stringify(b).length;
  assert.deepEqual(a[0],b[0]);
  assert.equal(b.at(-1)[0],5);
  assert.ok(b.length<=7);
  let [_,x,y]=b[0],raio=110;
  for(const [k,u,v,s,t,c,d] of b.slice(1,-1)){
    if(k===1){raio=91;x=u;y=v;continue;}
    assert.equal(k,4);
    for(let j=1;j<=20;j++){
      const q=j/20,w=1-q;
      const pt=(a,b,c,d)=>a*w**3+3*b*q*w*w+3*c*q*q*w+d*q**3;
      assert.ok(Math.abs(Math.hypot(pt(x,u,s,c),pt(y,v,t,d))-raio)<.031);
    }
    x=c;y=d;
  }
  assert.ok(Math.hypot(x-a.at(-2)[1],y-a.at(-2)[2])<1e-7);
}
console.log('OK · 40 arcos de barra · caracteres dos comandos em JSON',antigo,'→',novo);

// 0.32. O caminho do SVG acima é referência independente para comparar os
// limites do recorte. A GPU usa o mesmo centro e sentido de preenchimento.
import {desenhoBarra,desenhoEscudo,nivel} from '../src/barras.js';
let casos=0;
for(const lado of ['esq','dir'])for(const arco of [40,90,130,170])
for(const fr of [0,.01,.25,.5,.75,1])for(const ra of [14,100,250]){
  const rb=ra*1.09,bw=Math.max(1,.014*ra);
  const p={x:-9,y:137,ra,rb,lado,arco,fr,bw,opac:.95,ritmo:.5,
    cor:'#c8283a',trilho:'#160a10',borda:'#d8b25a'};
  const j=desenhoBarra(p);
  const {forma,estilo,nivel:n,paleta}=Object.fromEntries(j.uni.map(u=>[u.name,u.value]));
  assert.equal(paleta.x,0xc8283a);
  assert.equal(estilo.z,p.ritmo);
  assert.equal(forma.x<0,lado==='esq');
  assert.deepEqual(n,{x:fr,y:fr,z:0});
  assert(Math.abs(forma.z-arco*Math.PI/360)<1e-10);
  for(const [op,x,y] of anel(ra,rb,...trecho(lado,arco,fr))){
    if(op===5)continue;
    assert(p.x+x>=j.x&&p.x+x<=j.x+j.w&&p.y+y>=j.y&&p.y+y<=j.y+j.h);
    // Ponto preenchido do lado correto do corte até a fração final.
    const a=forma.z*(1-2*fr);
    assert(y*Math.cos(a)-Math.abs(x)*Math.sin(a)>-1e-7);
  }
  casos++;
}
assert.deepEqual(nivel(.3,.65,.8).value,{x:.3,y:.65,z:.8});
const esc=desenhoEscudo({x:230,y:417,s:17,rm:112,borda:'#d8b25a'});
assert.equal(esc.x+esc.w/2,230);
assert.equal(esc.y+esc.h/2,529);
console.log('OK ·',casos,'recortes, níveis, cores, centros e escudo');

// 0.35.1. Sem pulsação, o programa não pede o relógio: o mapa pode ficar em repouso.
import {BARRA_SKSL,BARRA_PARADA_SKSL,ESCUDO_SKSL,skslBarra} from '../src/barras.js';
assert.match(BARRA_SKSL,/uniform float time;/);
assert.doesNotMatch(BARRA_PARADA_SKSL,/\btime\b|\britmo\b/);
assert.doesNotMatch(ESCUDO_SKSL,/\btime\b/);
assert.equal(skslBarra({ritmo:0}),BARRA_PARADA_SKSL);
assert.equal(skslBarra({ritmo:.01}),BARRA_SKSL);
console.log('OK · barra parada sem relógio');
