/* node teste/prancha.mjs — Prancha Telúrica (0.24.3): a placa é um item da cena preso ao conjurador,
   solta ao ser arremessada, volta no início do turno e some quando o efeito acaba. */
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { resolve } from 'node:path';
const r=await build({
  stdin:{contents:`export {menuGirarPrancha,vigiarPranchas,idPrancha,idVeios,aoLado,PRANCHA} from './src/prancha.js';export {comecaTurno} from './src/iniciativa.js';`,resolveDir:process.cwd()},
  alias:{'@owlbear-rodeo/sdk':resolve('teste/obr-falso.js')},
  bundle:true,platform:'node',format:'esm',write:false,logLevel:'error'
});
globalThis.window={top:{}};
globalThis.localStorage={getItem:()=>null,setItem(){}};
const M=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));
const E=window.top.__obr, META='br.almasimpuras/ficha';
let agora=1e6;Date.now=()=>agora;
const espera=()=>new Promise(r=>setImmediate(r));
const lento=async()=>{for(let i=0;i<8;i++)await espera();};
E.papel='PLAYER';E.eu='j1';
const tok={id:'a',type:'IMAGE',layer:'CHARACTER',name:'Mago',visible:true,createdUserId:'j1',position:{x:150,y:150},scale:{x:1,y:1},
  image:{width:150,height:150},grid:{dpi:150,offset:{x:75,y:75}},metadata:{[META]:{jog:['j1'],pv:10,pvm:10,efx:[{id:'p1',n:'Prancha Telúrica',k:'invoca',el:'Terra',r:600,por:'j1'}]}}};
E.itens=[JSON.parse(JSON.stringify(tok))];
const vigiar=M.vigiarPranchas(), rodar=async()=>{vigiar(E.itens,E.papel,150);await lento();};
const placa=()=>E.itens.find(i=>i.id===M.idPrancha('a','p1')), veios=()=>E.itens.find(i=>i.id===M.idVeios('a','p1'));
const ficha=()=>E.itens.find(i=>i.id==='a').metadata[META];
const muda=fn=>{const f=ficha();fn(f);};

// espera a animação de entrada; depois nasce ao lado, presa ao conjurador, na camada PROP (abaixo dos tokens)
await rodar();
assert.ok(!placa(),'ainda na animação');
agora+=1200;await rodar();
assert.ok(placa()&&veios(),'nasceu');
assert.equal(placa().attachedTo,'a');assert.equal(placa().layer,'PROP');assert.equal(placa().locked,false);
assert.equal(veios().attachedTo,placa().id);assert.equal(veios().disableHit,true);
assert.deepEqual(placa().position,M.aoLado(E.itens[0],150));
assert.equal(placa().metadata[M.PRANCHA].efx,'p1');

// O contexto do menu pode estar desatualizado. Usar o ângulo atual da cena.
const menu=M.menuGirarPrancha('girar-prancha.svg');
const girar=(...items)=>menu.onClick({items});
assert.deepEqual(menu.icons[0].filter.permissions,['UPDATE']);
const inicial=structuredClone(placa()),antes=structuredClone(ficha());
await girar(inicial);await girar(inicial);await rodar();
assert.deepEqual(placa(),{...inicial,rotation:90,lastModified:placa().lastModified});
assert.deepEqual(ficha(),antes);
assert.ok(!veios().disableAttachmentBehavior?.includes('ROTATION'));
await girar(veios());await girar(placa(),tok);
assert.equal(veios().rotation,0);
placa().locked=true;await girar(inicial);placa().locked=false;
assert.equal(placa().rotation,90);

// arrastada para baixo do conjurador: continua presa e não volta sozinha
placa().position={x:150,y:150};await rodar();
assert.deepEqual(placa().position,{x:150,y:150});assert.equal(placa().attachedTo,'a');

assert.equal(placa().rotation,90);

// arremesso: no ar (escondida), depois fica no campo, solta do token
muda(f=>f.efx[0]={...f.efx[0],solta:{x:825,y:225},voando:true});await rodar();
assert.equal(placa().visible,false);assert.equal(placa().attachedTo,undefined);assert.deepEqual(placa().position,{x:825,y:225});
muda(f=>delete f.efx[0].voando);await rodar();
assert.equal(placa().visible,true);assert.equal(veios().visible,true);
assert.equal(placa().rotation,90);
for(let i=0;i<6;i++)await girar(placa());
assert.equal(placa().rotation,0);
placa().rotation=17;await girar(placa());
assert.equal(placa().rotation,62);
placa().position={x:900,y:300};await rodar();
assert.equal(placa().rotation,62);
assert.deepEqual(placa().position,{x:900,y:300},'no campo dá para arrastar');

// 0.24.5: não atingiu ninguém → a placa fica parada onde caiu, mesmo no próximo turno do conjurador
await M.comecaTurno('a');
assert.ok(ficha().efx[0].solta&&ficha().efx[0].r===599);
await rodar();
assert.equal(placa().attachedTo,undefined);assert.deepEqual(placa().position,{x:900,y:300});
// (sem solta, por exemplo numa ficha antiga, ela volta a seguir o conjurador)
muda(f=>delete f.efx[0].solta);await rodar();
assert.equal(placa().attachedTo,'a');assert.deepEqual(placa().position,M.aoLado(E.itens[0],150));

// outro jogador não mexe na placa de quem lançou
E.eu='j2';muda(f=>f.efx[0].solta={x:0,y:0});await rodar();
assert.equal(placa().attachedTo,'a');
E.eu='j1';muda(f=>delete f.efx[0].solta);

// efeito encerrado (estilhaçou ou acabou a duração): placa e veios saem da cena
muda(f=>f.efx=[]);await rodar();
assert.ok(!placa()&&!veios(),'saiu da cena');
console.log('OK · Prancha Telúrica: nasce presa, arrasta, arremessa, fica parada onde caiu e some');
