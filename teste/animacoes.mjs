import {ehClasse} from '../src/vfx-classes.js';
import {NATUREZA,continuosNatureza} from '../src/vfx-natureza.js';
/* node teste/animacoes.mjs — simula o relógio de 25 fps e inspeciona as geometrias geradas. */
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { resolve } from 'node:path';
const r=await build({
  stdin:{contents:`export {animar,continuos} from './src/animacoes.js';
    export {BIBLIOTECA} from './src/efeitos.js';
    export {limite,perto} from './src/limites.js'; export {magiaDe,celulas} from './src/areas.js';export {areaConfigurada} from './src/conjurar.js';`,resolveDir:process.cwd()},
  alias:{'@owlbear-rodeo/sdk':resolve('teste/obr-falso.js')},
  bundle:true,platform:'node',format:'esm',write:false
});
globalThis.window={top:{}};
const {animar,continuos,BIBLIOTECA,magiaDe,limite,perto,areaConfigurada,celulas}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));
const E=window.top.__obr;
let hora=0,quadros=0;
globalThis.performance={now:()=>hora};
globalThis.setTimeout=(f,m)=>{hora+=m;f();};
const t={id:'a',position:{x:150,y:350},visible:true,metadata:{}};
const mapa=new Map([['b',{...t,id:'b',position:{x:650,y:350}}]]);
assert.equal(BIBLIOTECA.filter(e=>e.c==='Magia').length,63);
assert.equal(new Set(BIBLIOTECA.map(e=>e.n)).size,BIBLIOTECA.length);
for(const e of BIBLIOTECA){
  quadros=0;
  const ev={...e,id:'teste',alvos:magiaDe(e.n)?[]:['b'],pontos:[{x:600,y:300}]};
  if(e.n===NATUREZA)Object.assign(ev,{besta:'Céus',mana:'Ar',alvos:[]});
  E.ouv.locais=[itens=>{
    if(!itens.length)return;
    quadros++;
    if(ehClasse(e.n)){
      assert.ok(itens.every(i=>i.sksl?.includes('half4 main')&&i.width>0&&i.height>0&&
        Number.isFinite(i.position.x+i.position.y)&&i.uniforms.some(u=>u.name==='prog'&&u.value>=0&&u.value<=1)),e.n);
      return;
    }
    if(e.n==='Kettō'){
      assert.deepEqual(itens.map(i=>i.attachedTo).sort(),['a','b']);
      assert.ok(itens.every(i=>i.sksl.includes('half4 main')&&i.uniforms.some(u=>u.name==='prog'&&u.value>=0&&u.value<=1)));
      return;
    }
    const propria=e.n===NATUREZA||['Ar','Água','Terra','Fogo','Eletricidade','Trevas','Luz'].includes(e.el)||e.n.startsWith('Envolver Elemento');
    if(propria&&e.n!=='Lufada de Vento'&&e.c==='Magia'){
      if(e.n==='Lanças de Terra')assert.ok(itens.length<=3);
      else if(e.n==='Fado')assert.equal(itens.length,3);
      else if(e.n==='Sombra Guia')assert.ok(itens.length<=2);
      else assert.equal(itens.length,1);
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
    if(e.n==='Kettō')assert.deepEqual(plano.map(i=>i.tok),['a','b']);
    if(e.n==='Ajudante de Terra'){
      assert.equal(plano.length,1);
      assert.equal(plano[0].tok,'b');
      continue;
    }
    if(e.n==='Prancha Telúrica'){assert.equal(plano.length,0);continue;}   // 0.24.3: a placa é um item da cena (prancha.js)
    if(/^Fissura I/.test(e.n))assert.ok(plano.length>0&&plano.every(i=>i.sksl==='poeira'&&i.w===100&&i.x%100===0&&i.y%100===0));
    assert.ok(plano.some(i=>i.tipo==='aura' && Number.isFinite(i.x) && Number.isFinite(i.y)),e.n);
  }
}
console.log(BIBLIOTECA.length+' efeitos verificados.');
// Versões I e II: nomes novos, áreas em círculo, versão II com coreografia própria, nome antigo ainda anima.
assert.deepEqual([magiaDe('Palma de Thenebris I'),magiaDe('Palma de Thenebris II')].map(m=>[m.f,m.t,m.al]),[['circulo',1.5,12],['circulo',3,12]]);
assert.equal(magiaDe('Palma de Thenebris').n,'Palma de Thenebris I');
assert.deepEqual(['Palma de Thenebris I','Palma de Thenebris II','Redirecionar Ataque I','Redirecionar Ataque II'].map(n=>BIBLIOTECA.find(e=>e.n===n).pm),[8,12,8,12]);
assert.ok(!BIBLIOTECA.some(e=>e.n==='Palma de Thenebris'||e.n==='Redirecionar Ataque'));
const partes={};
for(const nome of ['Palma de Thenebris','Redirecionar Ataque','Taqat Thenebris']){
  for(const sufixo of [' I',' II',...(nome==='Taqat Thenebris'?[]:[''])]){
    const n=nome+sufixo;
    const lista=[];
    E.ouv.locais=[itens=>{if(itens.length)lista.push(itens[0]);}];
    await animar(t,{n,k:'impacto',el:'Trevas',id:'v',alvos:magiaDe(n)?[]:['b'],pontos:[{x:600,y:300}]},mapa,100,{qual:'desempenho'});
    const {name,sksl,width}=lista[0];
    assert.ok(sksl&&lista.length>20);
    partes[n]={name,sksl,width,quadros:lista.length};
  }
  const um=partes[nome+' I'],dois=partes[nome+' II'];
  assert.notEqual(um.sksl,dois.sksl);
  assert.ok(um.quadros<dois.quadros);
  assert.equal(dois.width,um.width*(nome.startsWith('Palma')?2:1));
  if(partes[nome])assert.deepEqual(partes[nome],um);
}
const escuras=BIBLIOTECA.filter(e=>e.el==='Trevas'&&e.c==='Magia');
assert.equal(escuras.length,25);
assert.equal(limite('Sombra Guia'),3);
for(const e of escuras.filter(e=>e.cont)){
  const pontos=[{x:50,y:150},{x:150,y:550}];
  const ev={...e,id:'ex',alvos:e.n==='Portal'?[]:['b'],pontos};
  const plano=(formando,visiveis=mapa)=>{
    const out=[];
    continuos(out,t,{efx:[ev]},visiveis,100,{},new Map(),formando);
    return out.filter(i=>i.tipo==='aura');
  };
  assert.equal(plano(new Set(['a:conj:ex'])).length,0);
  const itens=plano();
  assert.equal(itens.length,e.n==='Portal'?2:1);
  assert.ok(itens.every(i=>i.sksl===e.n));
  if(e.n==='Portal')assert.deepEqual(itens.map(i=>({x:i.x+i.w/2,y:i.y+i.w/2})),pontos);
  if(e.n==='Ataque Guiado')assert.equal(itens[0].x+itens[0].w/2,pontos[0].x);
  if(e.n.startsWith('Aprimorar'))assert.equal(plano(undefined,new Map()).length,0);
  let fim;
  E.ouv.locais=[it=>{if(it.length)fim=it[0];}];
  await animar(t,{...ev,encerrarTrevas:true},mapa,100,{});
  assert.equal(fim.uniforms.find(u=>u.name==='fim').value,1);
  assert.equal(E.locais.length,0);
}
for(const n of ['Fado','Equinócio']){
  const ev={...BIBLIOTECA.find(e=>e.n===n),id:'seletiva',alvos:['b'],pontos:[{x:600,y:300}]};
  for(const x of [650,1900,650]){
    const plano=[];
    mapa.set('b',{...t,id:'b',position:{x,y:350}});
    mapa.set('c',{...t,id:'c',position:{x:620,y:350}});
    continuos(plano,t,{efx:[ev]},mapa,100,{},new Map());
    const auras=plano.filter(i=>i.tipo==='aura');
    assert.deepEqual(auras.filter(i=>i.sksl==='sorteAlvo').map(i=>i.tok),x===650?['b']:[],n);
    assert.equal(auras.filter(i=>i.sksl===n).length,1);
    assert.equal(auras.filter(i=>i.sksl==='fioSorte').length,n==='Fado'?2:0);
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
// Livro de 18/12: Fissura I/II, Lufada de Vento, Envolver Elemento, Munições Rúnicas, armadilhas e Julgamento
assert.deepEqual(['Fissura I','Fissura II','Lufada de Vento'].map(n=>[magiaDe(n).f,magiaDe(n).t]),[['reta',6],['reta',9],['reta',6]]);
assert.deepEqual(magiaDe('Fissura II').alt,{f:'cone',t:4.5});
assert.equal(magiaDe('Lufada de Vento').l,3);
assert.equal(magiaDe('Fissura').n,'Fissura I');
for(const n of ['Envolver Elemento I','Envolver Elemento II','Munições Rúnicas','Armadilha de Caça','Isca Elemental','Armadilha de Graxa Alquímica','Armadilha de Explosão de Vento','Indulgência e Julgamento'])assert.ok(BIBLIOTECA.some(e=>e.n===n),n);
assert.ok(!BIBLIOTECA.some(e=>e.n==='Fissura'||e.n==='Flechas Rúnicas'));
{
  let max=0;E.ouv.locais=[it=>{if(it.length)max=Math.max(max,it.length);}];
  await animar(t,{n:'Lufada de Vento',k:'impacto',el:'Ar',id:'lf',alvos:[],pontos:[{x:600,y:300}]},mapa,100,{});
  assert.ok(max>=10,'lufada '+max);
}
// 0.24.2: Envolver Elemento dura 1 hora; Prancha Telúrica fica ao lado do conjurador; uma arma animada por portador
assert.deepEqual(['Envolver Elemento I','Envolver Elemento II','Prancha Telúrica'].map(n=>{const e=BIBLIOTECA.find(x=>x.n===n);return [e.cont,e.r,e.pm];}),[[true,600,5],[true,600,8],[true,600,12]]);
{
  const plano=[];
  continuos(plano,t,{efx:[{id:'pr',n:'Prancha Telúrica',k:'invoca',el:'Terra',r:600}]},mapa,100,{},new Map());
  assert.equal(plano.length,0,'prancha sem desenho local');
  // 0.24.3: voo até o fim da linha e estilhaço
  for(const [fase,pontos] of [['voo',[{x:300,y:350},{x:900,y:350}]],['estilhaca',[{x:900,y:350}]]]){
    const quadros=[];E.ouv.locais=[it=>{if(it.length)quadros.push(it);}];
    await animar(t,{n:'Prancha Telúrica',k:'invoca',el:'Terra',fase,pontos,alvos:[]},mapa,100,{});
    assert.ok(quadros.length>30&&quadros.every(q=>q.length===1&&q[0].type==='EFFECT'&&q[0].layer==='PROP'));
    const x=q=>q[0].position.x+q[0].width/2;
    assert.equal(x(quadros[0]),pontos[0].x);
    assert.ok(Math.abs(x(quadros.at(-1))-900)<1);
  }
  const armas=[];
  continuos(armas,t,{efx:[{id:'a1',n:'Lâmina de Fogo',k:'arma',el:'Fogo',r:5,alvos:['a']},{id:'a2',n:'Envolver Elemento I',k:'arma',el:'Terra',r:600,alvos:['a']}]},new Map([['a',t]]),100,{},new Map());
  assert.ok(!armas.some(i=>i.id.includes(':conj:a1'))&&armas.some(i=>i.id.includes(':conj:a2')),'uma arma por portador: '+armas.map(i=>i.id).join());
}
const ant=paraToken({known:['Palma de Thenebris','Redirecionar Ataque','Palma de Thenebris I'],foco:['Palma de Thenebris'],dv:{m:['Redirecionar Ataque']}});
assert.deepEqual([ant.app.mag,ant.app.foco,ant.app.dv.m],[['Palma de Thenebris I','Redirecionar Ataque I'],['Palma de Thenebris I'],['Redirecionar Ataque I']]);
console.log('OK · 30 valores de Sabedoria, diagonal alternada e blocos grandes');

// A tela de toque não pode forçar qualidade econômica, reduzir partículas
// ou trocar a animação escolhida. Comparar inclusive o tempo de cada quadro.
for(const n of ['Lanças de Terra','Estouro Flamejante','Explosão Ígnea','Lâmina de Fogo','Mãos Flamejantes']){
  const ev={n,id:'visual',alvos:magiaDe(n)?[]:['b'],pontos:[{x:650,y:350}]};
  for(const qual of ['alta','equilibrado','desempenho']){
    const gravar=async toque=>{
      hora=0;
      globalThis.matchMedia=()=>({matches:toque});
      const quadros=[];
      E.ouv.locais=[itens=>{
        quadros.push([hora,itens.map(({type,sksl,width,height,position,uniforms})=>
          [type,sksl,width,height,position,uniforms])]);
      }];
      await animar(t,ev,mapa,150,{qual});
      assert.equal(E.locais.length,0);
      assert.ok(quadros.length>2);
      return quadros;
    };
    assert.deepEqual(await gravar(true),await gravar(false),n+' · '+qual);
  }
}
delete globalThis.matchMedia;
console.log('OK · toque mantém a animação e a qualidade configurada em Terra e Fogo');

// A mesma direção e largura para a prévia, as rajadas e a concentração.
for(let ang=0;ang<360;ang+=45){
  const u=ang*Math.PI/180,n='Lufada de Vento';
  const area=areaConfigurada(n,t,{x:150+500*Math.cos(u),y:350+500*Math.sin(u)},100);
  assert.equal(area.W,2);
  const casas=celulas(area),plano=[];
  const ev={n,id:'ar',area,el:'Ar',r:10};
  continuos(plano,t,{efx:[ev]},mapa,100,{},new Map());
  const correntes=plano.filter(x=>x.sksl===n);
  assert.deepEqual(correntes.map(x=>[x.x/100,x.y/100]),casas);
  assert.equal(new Set(correntes.map(x=>x.id)).size,casas.length);
  const fora=[];
  E.ouv.locais=[itens=>{
    if(itens.length)assert.equal(itens.slice(1,10).filter(i=>i.commands.at(-1)[0]===5).length,3);
    for(const i of itens.slice(1,10))for(const cmd of i.commands)for(let j=1;j<cmd.length;j+=2){
      const x=cmd[j],y=cmd[j+1]; // inclui os controles das curvas
      if(!casas.some(([a,b])=>x/100>=a-1e-6&&x/100<=a+1.000001&&y/100>=b-1e-6&&y/100<=b+1.000001))fora.push([x,y]);
    }
  }];
  await animar(t,ev,mapa,100,{});
  assert.equal(fora.length,0,'rajada fora da mira em '+ang+'°');
  const cone={f:'cone',ang,o:area.o,R:3},poeira=[];
  continuos(poeira,t,{efx:[{id:'ft',n:'Fissura II',area:cone}]},mapa,100,{},new Map());
  assert.equal(poeira.length,celulas(cone).length);
  assert.ok(poeira.every(i=>i.uni.find(v=>v.name==='ramos').value===1));
  const dist=poeira.map(i=>Math.hypot(i.x/100+.5-cone.o[0],i.y/100+.5-cone.o[1]));
  assert.deepEqual(dist,[...dist].sort((a,b)=>a-b));
}
const {armas,janelaArma,VELOZ}=await import('../src/vfx-armas.js');
assert.equal(new Set(Object.values(armas).map(v=>v[1])).size,4);
const de={id:'a',x:150,y:350,r:50},alvo={...de,id:'b',x:250};
const janela=(n,encerrarVeloz=false)=>janelaArma({n,encerrarVeloz},de,alvo,100,['Água'],['#2f9bff','#bff0ff']);
for(const n of ['Envolver Elemento I','Envolver Elemento II']){
  assert.equal(janela(n).uni.elemento,1);
  assert.equal(janela(n).tok,alvo.id);
}
assert.deepEqual(janela('Golpe Elétrico').uni.eixo,{x:1,y:0});
assert.equal(janela('Golpe Elétrico').tok,de.id);
const f={efx:[{n:VELOZ,id:'v',r:3,alvos:[]}]};
for(const [formando,visivel,quantidade] of [[true,true,0],[false,true,1],[false,false,0]]){
  const out=[];
  continuos(out,t,f,mapa,100,{efxv:visivel},new Map(),new Set(formando?['a:conj:v']:[]));
  assert.equal(out.length,quantidade);
  if(quantidade)assert.equal(out[0].tok,t.id);
}
assert.equal(janela(VELOZ,true).uni.fim,1);
assert.equal(janela(VELOZ).uni.fim,0);
console.log('OK · Lufada e Fissura II em oito direções, encantamentos, eletricidade e limpeza');

// A fase lunar vem da escolha enviada pela mesa. Não depende da hora local.
for(const fase of ['Dia','Noite']){
  const ev={n:'Equinócio',fase,id:'l',r:10,pontos:[{x:600,y:300}],alvos:['b']};
  const alvo={...t,id:'b',position:{x:650,y:350}},plano=[];
  continuos(plano,t,{efx:[ev]},new Map([['b',alvo]]),100,{},new Map());
  assert.deepEqual(plano.filter(x=>x.tipo==='aura').map(x=>x.sksl),
    fase==='Noite'?['Equinócio lunar','luaAlvo']:['Equinócio','sorteAlvo']);
  const oculto=[];
  continuos(oculto,t,{efx:[ev]},new Map(),100,{},new Map());
  assert.ok(!oculto.some(x=>x.tok==='b'));
}
for(const grau of ['I','II'])for(const ang of [0,45,90,135,180,225,270,315]){
  const rad=ang*Math.PI/180,n='Redirecionar Ataque '+grau;
  const alvo={...t,id:'b',position:{x:150+400*Math.cos(rad),y:350+400*Math.sin(rad)}};
  let fx;
  E.ouv.locais=[itens=>{if(itens.length)fx=itens[0];}];
  await animar(t,{n,alvos:['b']},new Map([['b',alvo]]),100,{});
  const meio={x:fx.width/2+fx.position.x,y:fx.height/2+fx.position.y};
  for(const k of ['x','y'])assert.ok(Math.abs(meio[k]-(alvo.position[k]+t.position[k])/2)<1e-6);
  if(ang%90===0)assert.ok(fx.width*fx.height<600*600*.65);
}
console.log('OK · Luz solar e lunar, marca oculta e recorte do redirecionamento em oito direções');

// A casa é da invocação e permanece fixa mesmo se o conjurador andar.
const espiritos=new Set(),aberturas=new Set();
for(const [besta,mana] of [['Céus','Ar'],['Céus','Eletricidade'],['Planícies','Fogo'],['Planícies','Terra'],['Mares','Água']]){
  const ev={id:'inv',n:NATUREZA,besta,mana,pontos:[{x:-225,y:75}],r:600};
  function plano(e,origem=t,formando=false,C={}){
    const out=[];
    continuos(out,origem,{efx:[e]},mapa,100,C,new Map(),formando?new Set(['a:conj:inv']):undefined);
    return out;
  }
  const lista=plano(ev);
  assert.equal(lista.length,1);
  const [fixo]=lista;
  assert.equal(fixo.x+fixo.w/2,-225);
  assert.equal(fixo.y+fixo.w/2,75);
  assert.equal(fixo.tok,undefined);
  assert.deepEqual(plano(ev,{...t,position:{x:0,y:-900}}),lista);
  assert.deepEqual(plano({...ev,el:mana,mana:undefined}),lista);
  assert.deepEqual(plano(ev,t,true),[]);
  assert.deepEqual(plano(ev,t,false,{efxv:false}),[]);
  assert.deepEqual(plano({...ev,pontos:[]}),[]);
  assert.deepEqual(plano({...ev,mana:'Trevas'}),[]);
  assert.match(continuosNatureza[fixo.sksl],/uniform float time/);
  espiritos.add(continuosNatureza[fixo.sksl]);
  for(const fim of [false,true]){
    const frames=[];
    E.ouv.locais=[itens=>{
      if(!itens.length)return;
      assert.equal(itens.length,1);
      frames.push(itens[0]);
    }];
    await animar(t,{...ev,encerrarNatureza:fim},mapa,100,{qual:'desempenho'});
    assert.ok(frames.length>19);
    assert.deepEqual(frames[0].position,{x:fixo.x,y:fixo.y});
    assert.equal(frames[0].width,fixo.w);
    assert.equal(frames[0].uniforms.find(v=>v.name==='fim').value,Number(fim));
    aberturas.add(frames[0].sksl);
    assert.equal(E.locais.length,0);
  }
}
assert.equal(espiritos.size,5);
assert.equal(aberturas.size,5);
console.log('OK · cinco espíritos distintos, casa fixa, formação, concentração e dispensa');
