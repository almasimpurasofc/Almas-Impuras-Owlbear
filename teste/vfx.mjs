import assert from 'node:assert/strict';
import {reproduzir,reproduzirLote,limparVfx} from '../src/vfx.js';
import {ar,janelaAr} from '../src/vfx-ar.js';
import {validaOpcao} from '../src/opcoes-magia.js';

assert.equal(Object.keys(ar).length,4);
assert.equal(validaOpcao('Invocar Espírito da Natureza I',{besta:'Céus',mana:'Terra'}),undefined);
assert.deepEqual(validaOpcao('Equinócio',{fase:'Noite'}),{fase:'Noite'});
assert.deepEqual(validaOpcao('Retorno',{mesmaOrigem:false}),{mesmaOrigem:false});

const item=id=>({id,uniforms:[{name:'prog',value:0},{name:'budget',value:10}]});
const itens=new Map(),pendentes=new Set(),timers=new Map();
let hora=0,lotes=0;
const local={
  async addItems([i]){itens.set(i.id,i);},
  async updateItems(base,fn,rapido){
    assert.equal(rapido,true);
    assert.ok(base.every(i=>itens.has(i.id)),'SDK recebe os itens, sem leitura por ID');
    lotes++;
    const rascunho=structuredClone(base);
    fn(rascunho);
    for(const i of rascunho)itens.set(i.id,i);
  },
  async deleteItems([id]){itens.delete(id);}
};
globalThis.performance={now:()=>hora};
globalThis.requestAnimationFrame=fn=>{pendentes.add(fn);return fn;};
globalThis.cancelAnimationFrame=fn=>pendentes.delete(fn);
globalThis.setTimeout=(f,ms)=>{timers.set(f,ms);return f;};
globalThis.clearTimeout=f=>timers.delete(f);
const proxima=()=>new Promise(r=>setImmediate(r));
const avancar=async(ms=17)=>{
  hora+=ms;
  for(const f of [...pendentes])f();
  await proxima();
};
const todas=Array.from({length:17},(_,i)=>reproduzir(local,item(i),1500,false));
await proxima();
assert.equal(pendentes.size,1);
assert.equal(itens.size,12);
assert.ok(itens.has(16)&&!itens.has(0));
await avancar();
assert.equal(lotes,1);
assert.ok([...itens.values()].every(i=>i.uniforms[0].value>0));
assert.equal(itens.get(16).uniforms[1].value,3);
limparVfx();
await Promise.all(todas);
assert.equal(pendentes.size+timers.size,0);
assert.equal(itens.size,0);

// Iframe oculto pelo Owlbear. O relógio continua mesmo sem callbacks de tela.
const oculto=reproduzir(local,item(42),1180,false);
await proxima();
const antes=lotes;
while(timers.size){
  const [[fn,ms]]=timers;
  assert.ok(ms>0&&ms<=20);
  hora+=ms;
  fn();
  await proxima();
}
await oculto;
assert.ok(lotes-antes>=68&&lotes-antes<=71);
assert.equal(itens.size,0);

// Se os dois agendadores do iframe pararem, o pulso de reserva acorda
// a fila. Não pode duplicar o envio nem sobreviver à animação.
let pulso;
globalThis.Worker=class{
  constructor(){pulso=this;}
  postMessage(ms){this.ms=ms;}
  terminate(){this.desligado=true;}
};
const protegido=reproduzirLote(local,[{item:item(43),reserva:true}],1620,false);
await proxima();
const progresso=[];
while(!pulso.desligado&&progresso.length<110){
  hora+=pulso.ms;
  pulso.onmessage();
  await proxima();
  if(itens.has(43))progresso.push(itens.get(43).uniforms[0].value);
}
assert.ok(pulso.desligado);
await protegido;
assert.ok(progresso.length>=80&&progresso.every((v,i)=>v>(progresso[i-1]||0)));
assert.equal(pendentes.size+timers.size+itens.size,0);
delete globalThis.Worker;

// Um SDK lento não acumula envios. Avança pelo tempo real.
let liberar;
const lento=reproduzir({...local,updateItems:()=>new Promise(r=>{liberar=r;})},item(15),1100,false);
await proxima();
await avancar();
assert.equal(pendentes.size+timers.size,0);
// Se o prazo venceu durante o envio, o próximo quadro sai ao liberar
// o lote. Um único envio, mesmo com dois intervalos perdidos.
hora+=38;
const primeiro=liberar;
liberar();
await proxima();
assert.notEqual(liberar,primeiro);
assert.equal(pendentes.size+timers.size,0);
hora+=1300;
liberar();
await proxima();
await avancar();
await lento;
assert.equal(itens.size,0);
const erro=reproduzir({...local,updateItems:async()=>{throw Error('interrompido');}},item(1),1000,false);
const rejeicao=assert.rejects(erro,/interrompido/);
await proxima();
await avancar();
await rejeicao;
assert.equal(itens.size+pendentes.size+timers.size,0);

for(const nome in ar){
  const a={x:500,y:300,r:50};
  for(const b of [a,{x:100,y:700},{x:900,y:300}]){
    if(nome==='Passos Leves'&&b!==a)continue;
    const {lado,position,uni,mover}=janelaAr(nome,a,b,100);
    assert.ok(lado<=340,'janela compacta');
    for(let j=0;j<=100;j++){
      const fx={position,uniforms:Object.entries(uni).map(([name,value])=>({name,value}))};
      mover?.(fx,j/100);
      for(const [nome,p] of [['inicio',a],['destino',b]]){
        const u=fx.uniforms.find(i=>i.name===nome).value;
        for(const eixo of ['x','y'])assert.ok(Math.abs(fx.position[eixo]+100*u[eixo]-p[eixo])<1e-6);
      }
    }
  }
}
console.log('OK · relógio compartilhado, iframe oculto, limite, SDK lento, limpeza e coordenadas');

// Passa pelo Immer do próprio SDK. Só a ponte para a janela da sala é simulada.
import SceneLocalApi from '@owlbear-rodeo/sdk/lib/api/scene/SceneLocalApi.js';
const mensagens=[];
const sdk=new SceneLocalApi({async sendAsync(tipo,dados){mensagens.push({tipo,dados});}});
function lancar(id){
  const nome='Fissura no Ar';
  const {position,uni,lado,mover}=janelaAr(nome,{x:80,y:90},{x:480,y:490},100);
  const fx={id,type:'EFFECT',position,width:lado,height:lado,sksl:ar[nome][1],
    uniforms:Object.entries(uni).map(([name,value])=>({name,value}))};
  return reproduzir(sdk,fx,ar[nome][0],false,mover);
}
const duo=[lancar('a'),lancar('b')];
await proxima();
await avancar(425);
await avancar(110);
limparVfx();
await Promise.all(duo);
assert.ok(!mensagens.some(m=>m.tipo.includes('GET')));
const envios=mensagens.filter(m=>m.tipo.endsWith('UPDATE_ITEMS'));
assert.equal(envios.length,2);
for(const {dados} of envios){
  assert.equal(dados.updates.length,2);
  for(const u of dados.updates){
    assert.deepEqual(Object.keys(u).sort(),['id','position','type','uniforms']);
    const inicio=u.uniforms.find(i=>i.name==='inicio').value;
    assert.ok(Math.abs(u.position.x+inicio.x*100-80)<1e-6);
  }
}
assert.equal(mensagens.filter(m=>m.tipo.endsWith('DELETE_ITEMS')).length,2);
console.log('OK · SDK envia somente posição e parâmetros em lote, sem reler o shader');

import {janelasTerra} from '../src/vfx-terra.js';
const js=janelasTerra({n:'Lanças de Terra'},{x:80,y:90,r:50},[{x:500,y:250}],100);
const partes=js.map((j,k)=>({
  item:{...item('l'+k),type:'EFFECT',position:j.position},fase:j.fase,mover:j.mover
}));
mensagens.length=0;
const trio=reproduzirLote(sdk,partes,1740,false);
await proxima();
for(let k=0;k<104;k++)await avancar(17);
await trio;
const inclusoes=mensagens.filter(m=>m.tipo.endsWith('ADD_ITEMS'));
const remocoes=mensagens.filter(m=>m.tipo.endsWith('DELETE_ITEMS'));
const enviosTrio=mensagens.filter(m=>m.tipo.endsWith('UPDATE_ITEMS'));
assert.equal(inclusoes.length,1);
assert.equal(inclusoes[0].dados.items.length,3);
assert.equal(remocoes.length,1);
assert.deepEqual(remocoes[0].dados.ids,['l0','l1','l2']);
assert.ok(enviosTrio.length>=100);
const ocultas=enviosTrio.flatMap(m=>m.dados.updates).filter(u=>u.visible===false);
assert.deepEqual(ocultas.map(u=>u.id),['l0','l1']);
assert.ok(ocultas.every(u=>u.uniforms[0].value===1));
assert.ok(enviosTrio.reduce((s,m)=>s+m.dados.updates.length,0)<enviosTrio.length*2.4);
assert.ok(!mensagens.some(m=>m.tipo.includes('GET')));
assert.equal(new Set(enviosTrio[0].dados.updates.map(u=>u.uniforms[0].value)).size,1);
assert.equal(timers.size+pendentes.size,0);
console.log('OK · três lanças em lote, um relógio e pausas sem atualizações redundantes');

// Resposta tardia durante o fogo: não consumir a cauda toda no salto.
// O desenho permanece vivo até a confirmação da camada persistente.
let confirmar,passagens=0;
const aguardar=()=>new Promise(ok=>{passagens++;confirmar=ok;});
const transicao=reproduzirLote(local,[{item:item(99),reserva:true}],1000,false,undefined,aguardar);
await proxima();
for(let i=0;i<40;i++)await avancar();
const base=itens.get(99).uniforms[0].value;
await avancar(200);
assert.ok(Math.abs(itens.get(99).uniforms[0].value-base-.05)<1e-6);
for(let i=0;i<22;i++)await avancar();
assert.equal(passagens,1);
assert.ok(itens.has(99));
confirmar();
await transicao;
assert.equal(itens.size,0);
const controle=new AbortController();
const cancelado=reproduzirLote(local,[{item:item(100)}],1000,false,controle.signal,aguardar);
await proxima();
controle.abort();
await cancelado;
assert.equal(passagens,1);
assert.equal(itens.size+timers.size+pendentes.size,0);
console.log('OK · recuperação de atrasos, passagem sem quadro vazio e cancelamento');
