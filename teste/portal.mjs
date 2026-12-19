/* node teste/portal.mjs — Portal (0.25.1): lados por deslize, setas e travessia do token solto na entrada. */
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { resolve } from 'node:path';
const r=await build({
  stdin:{contents:`export {ladoDe,ladoPadrao,setaPortal,ladosValidos,vigiarPortais} from './src/portal.js';export {continuos} from './src/animacoes.js';`,resolveDir:process.cwd()},
  alias:{'@owlbear-rodeo/sdk':resolve('teste/obr-falso.js')},
  bundle:true,platform:'node',format:'esm',write:false,logLevel:'error'
});
globalThis.window={top:{}};
globalThis.localStorage={getItem:()=>null,setItem(){}};
const M=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));
const E=window.top.__obr, META='br.almasimpuras/ficha', d=150;
const lento=async()=>{for(let i=0;i<8;i++)await new Promise(r=>setImmediate(r));};

// deslize preso aos quatro lados; sem deslize, entra pelo lado do conjurador e sai mantendo a direção
assert.deepEqual([M.ladoDe(30,-5),M.ladoDe(-2,-40),M.ladoDe(0,0)],[[1,0],[0,-1],null]);
assert.deepEqual(M.ladoPadrao(0,{x:375,y:75},{x:75,y:75},[]),[-1,0]);
assert.deepEqual(M.ladoPadrao(1,{x:975,y:75},{x:75,y:75},[[-1,0]]),[1,0]);
assert.ok(M.ladosValidos([[1,0],[0,-1]])&&!M.ladosValidos([[1,1],[0,1]])&&!M.ladosValidos([[1,0]]));
// seta da entrada aponta para dentro; a da saída, para fora
const ponta=c=>c[3].slice(1);
assert.deepEqual(ponta(M.setaPortal({x:375,y:75},[-1,0],false,d)),[375-45,75]);
assert.deepEqual(ponta(M.setaPortal({x:975,y:75},[1,0],true,d)),[975+153,75]);

// setas desenhadas durante o efeito
const conj={id:'c',type:'IMAGE',layer:'CHARACTER',visible:true,position:{x:75,y:75},scale:{x:1,y:1},image:{width:150,height:150},grid:{dpi:150,offset:{x:75,y:75}},metadata:{}};
const efx={id:'p',n:'Portal',k:'tele',el:'Trevas',r:1,pontos:[{x:375,y:75},{x:975,y:75}],lados:[[-1,0],[1,0]],alvos:[]};
const plano=[];M.continuos(plano,conj,{efx:[efx]},new Map(),d,{},new Map());
assert.equal(plano.filter(i=>/:seta[01]$/.test(i.id)&&i.tipo==='forma').length,2,'duas setas');

// travessia
E.papel='PLAYER';E.eu='j1';
const tok=(id,x,y,quem='j1')=>({...conj,id,name:id,position:{x,y},lastModifiedUserId:quem,createdUserId:quem,metadata:{}});
E.itens=[{...conj,metadata:{[META]:{jog:['j1'],efx:[efx]}}},tok('t',75,375)];
const v=M.vigiarPortais(),rodar=async()=>{v(E.itens,E.papel,d);await lento();};
const t=()=>E.itens.find(i=>i.id==='t').position;
await rodar();
// vindo da esquerda (lado da entrada) e solto na casa da entrada → sai à direita da saída
E.itens[1].position={x:225,y:75};await rodar();
E.itens[1].position={x:375,y:75};v(E.itens,E.papel,d);v(E.itens,E.papel,d);await rodar();   // dois avisos antes da mudança chegar
assert.deepEqual(t(),{x:1125,y:75},'atravessou uma vez só: '+JSON.stringify(t()));
await rodar();assert.deepEqual(t(),{x:1125,y:75},'não salta de novo');
// pelo lado errado: não atravessa e avisa
E.avisos=[];E.itens[1].position={x:375,y:225};await rodar();
E.itens[1].position={x:375,y:75};await rodar();
assert.deepEqual(t(),{x:375,y:75});assert.ok(E.avisos.some(a=>/lado da seta/.test(a[0])));
// saída ocupada: falha
E.itens.push(tok('o',1125,75));E.itens[1].position={x:225,y:75};await rodar();
E.avisos=[];E.itens[1].position={x:375,y:75};await rodar();
assert.deepEqual(t(),{x:225,y:75},'expulsa para a casa antes do portal');assert.ok(E.avisos.some(a=>/ocupada/.test(a[0])));
// a casa antes do portal também ocupada: volta para onde estava
E.itens.push(tok('o2',225,75));E.itens[1].position={x:225,y:225};await rodar();
E.itens[1].position={x:375,y:75};await rodar();
assert.deepEqual(t(),{x:225,y:225},'volta para onde estava');
E.itens.pop();E.itens.pop();E.itens[1].position={x:375,y:75};await rodar();
// outro jogador soltou o token: quem soltou faz a mudança, não este cliente
E.itens[1].position={x:225,y:75};await rodar();
E.itens[1].position={x:375,y:75};E.itens[1].lastModifiedUserId='j2';await rodar();
assert.deepEqual(t(),{x:375,y:75});
console.log('OK · Portal: lados por deslize, setas e travessia (lado certo, saída ocupada, quem soltou)');
