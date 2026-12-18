import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {resolve} from 'node:path';
const r=await build({
  stdin:{contents:"export * from './src/terreno.js';export {medir} from './src/regua.js';export {META} from './src/comum.js';export {AREA} from './src/areas.js';",resolveDir:process.cwd()},
  alias:{'@owlbear-rodeo/sdk':resolve('teste/obr-falso.js')},
  bundle:true,platform:'node',format:'esm',write:false
});
globalThis.window={top:{}};
const {terreno,medir,comPoeira,META,AREA}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));
const a={id:'a',x:0,y:0,n:1,z:0}, b={...a,id:'b',x:2};
const area=tipo=>({metadata:{[AREA]:{f:'quadrado',box:[1,0,2,3],terreno:tipo}},position:{x:0,y:0}});
const tipo=t=>terreno([area(t),area(t)],100);
const nat=tipo('natural'),mag=tipo('dificil');
assert.equal(medir(a,b,mag).custo,4);
assert.equal(medir(a,{...b,y:2},mag).custo,6);
assert.equal(medir({...a,z:1},{...b,z:1},mag).custo,2);
// Livro de 18/12: o Guardião do Refúgio (2º) não ignora mais terreno difícil; o Exímio Explorador (4º) ignora o natural no terreno predileto
const ca=(nv,predileto)=>({...a,token:{metadata:{[META]:{app:{cls:'Caçador '+nv},predileto}}}});
assert.equal(medir(ca(2,true),b,nat).custo,4);
assert.equal(medir(ca(4,false),b,nat).custo,4);
assert.equal(medir(ca(4,true),b,nat).custo,2);
assert.equal(medir(ca(4,true),b,mag).custo,4);
const vento={metadata:{[META]:{efx:[{n:'Passos do Vento',alvos:['a']}]}}};
assert.equal(medir(a,b,terreno([area('dificil'),vento],100)).custo,2);
const f={cond:[{id:'cego',r:3}]};
assert.deepEqual(comPoeira(f,true,true).cond,f.cond);
assert.equal(comPoeira({cond:[]},true,false).cond[0].auto,true);
assert.deepEqual(comPoeira(f,false,true),f);
console.log('OK · terreno, diagonal, voo, exceções e condição manual');
