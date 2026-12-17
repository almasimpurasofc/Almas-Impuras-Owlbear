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
