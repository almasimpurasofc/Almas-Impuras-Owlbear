// Iniciativa compartilhada com o app da Ficha: módulos reais, SDK e conta em memória.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({
 resolve(e,c,prox){
  if(e==='@owlbear-rodeo/sdk')return {url:'data:text/javascript,'+encodeURIComponent('export default globalThis.mesa;export const buildEffect=()=>{},buildPath=buildEffect,buildText=buildEffect,buildImage=buildEffect,Command={};'),shortCircuit:true};
  if(e.endsWith('app-ficha.js')&&c.parentURL?.endsWith('iniciativa-app.js'))return {url:'data:text/javascript,'+encodeURIComponent('export const {conta,publicaCombate,ouvePedidos,tomaPedidos}=globalThis.servico;'),shortCircuit:true};
  return prox(e,c);
 }});
globalThis.addEventListener=()=>{};globalThis.setInterval=()=>0;globalThis.location={href:'https://x/'};
const rng=Math.random;let sorteios=0;
const ouv={},on=k=>f=>{ouv[k]=f;return()=>{}},c=o=>structuredClone(o);
let papel='GM',cena={},sala={},itens=[],avisos=[],pub=[],fila=[],tem;
globalThis.mesa={player:{id:'eu',getId:async()=>'eu',getRole:async()=>papel,onChange:on('player')},room:{id:'S1',getMetadata:async()=>sala,onMetadataChange:on('sala')},
 notification:{show:async m=>avisos.push(m)},broadcast:{sendMessage:async()=>{}},
 scene:{isReady:async()=>true,onReadyChange:on('pronta'),getMetadata:async()=>c(cena),onMetadataChange:on('cena'),
  setMetadata:async u=>{for(const k in u)if(u[k]===undefined)delete cena[k];else cena[k]=c(u[k]);ouv.cena?.(c(cena));},
  items:{getItems:async f=>c(!f?itens:Array.isArray(f)?itens.filter(i=>f.includes(i.id)):itens.filter(f)),
   updateItems:async(ids,fn)=>{fn(itens.filter(i=>ids.includes(i.id)));},deleteItems:async()=>{}}}};
globalThis.servico={conta:()=>({uid:'u',live:true}),publicaCombate:async(uid,d)=>{pub.push(d)},ouvePedidos:async(uid,f)=>{tem=f;return()=>{}},tomaPedidos:async(uid,rid)=>{const r=fila.filter(x=>!x.rid||x.rid===rid);fila=fila.filter(x=>!r.includes(x));return r}};
const {FICHA_PADRAO,META}=await import('../src/comum.js'),{INI,operaIni}=await import('../src/iniciativa.js'),{liga,olha,resumo}=await import('../src/iniciativa-app.js');
const tk=(id,n,f,x={})=>({id,name:n,type:'IMAGE',layer:'CHARACTER',visible:true,createdUserId:'outro',image:{url:'https://img/'+id+'.webp',mime:'image/webp'},metadata:{[META]:{...FICHA_PADRAO(),...f}},...x});
itens=[tk('a','Naim',{jog:['j'],pv:10,pvm:20,app:{fid:'fa'}}),tk('b','Goblin',{pv:5,pvm:5}),tk('o','Espreita',{pv:9,pvm:9,vis:'nada'},{visible:false})];
const espera=ms=>new Promise(r=>setTimeout(r,ms)),ultimo=()=>pub.at(-1);
const pede=async x=>{fila.push({cid:'c'+Math.trunc(performance.now()*1e3),at:Date.now(),rid:'S1',...x});tem();await espera(220);return ultimo()};
Math.random=()=>{sorteios++;return rng()};
await liga();await espera(620);
assert.equal(ultimo().papel,'GM');assert.equal(ultimo().rid,'S1');assert.deepEqual(ultimo().lista,[]);

// entrar pela ficha vinculada usa o token; sem token, o mestre põe pelo nome
let e=await pede({op:'entra',fid:'fa',n:'Naim',v:''});
assert.equal(e.lista.length,1);assert.equal(e.lista[0].v,null,'entra sem valor: nada é sorteado');assert.equal(e.lista[0].fid,'fa');assert.equal(e.lista[0].pv,10);assert.equal(e.resp.ok,1);
e=await pede({op:'entra',fid:'fn',n:'Ogro',v:12,b:2});await pede({op:'entra',fid:'fn',n:'Ogro',v:''});
assert.equal(ultimo().lista.length,2,'a mesma ficha não entra duas vezes');assert.equal(ultimo().lista[0].n,'Ogro');
// valor digitado no app reordena no mapa
await pede({op:'valor',id:'a',v:18});assert.deepEqual(cena[INI].lista.map(x=>[x.n,x.v]),[['Naim',18],['Ogro',12]]);assert.equal(cena[INI].vez,0);
// o que muda no mapa chega ao app
await operaIni('entra',{tok:'o',v:25,papel:'GM',eu:'eu'});await espera(160);
assert.equal(ultimo().lista[0].n,'Espreita');assert.equal(ultimo().lista[0].oc,1);assert.ok(!ultimo().lista[0].pub,'escondido não vai aos jogadores');assert.equal(ultimo().lista[1].pub,1);
// próximo, volta e rodada
await pede({op:'prox'});assert.equal(ultimo().vez,1);await pede({op:'prox'});await pede({op:'prox'});assert.equal(ultimo().rod,2);assert.equal(ultimo().vez,0);
await pede({op:'volta'});assert.equal(ultimo().rod,1);assert.equal(ultimo().vez,2);
// pedido de outra sala não é atendido aqui
fila.push({cid:'z',op:'fim',rid:'S2',at:Date.now()});tem();await espera(200);assert.equal(cena[INI].lista.length,3);assert.equal(fila.length,1);fila=[];
// PV mudou no mapa: a barra acompanha
itens[0].metadata[META].pv=4;olha(c(itens));await espera(560);assert.equal(ultimo().lista.find(x=>x.id==='a').pv,4);

// jogador: não vê o escondido, não mexe no dos outros nem encerra
const st=c(cena[INI]),j=resumo({...st,vez:0},itens,'PLAYER','j',{npc:'pct',jogador:'tudo'});
assert.deepEqual(j.lista.map(x=>x.n),['Naim','Ogro']);assert.equal(j.vez,-1,'a vez do escondido não é revelada');assert.equal(j.lista[0].meu,1);assert.ok(!j.lista[1].fid);
await operaIni('entra',{tok:'b',v:7,papel:'GM',eu:'eu'});
const g=resumo({...cena[INI],vez:1},itens,'PLAYER','j',{npc:'pct',jogador:'tudo'}).lista.find(x=>x.id==='b');assert.equal(g.fr,1);assert.ok(g.pv===undefined,'só a porcentagem, como na regra da sala');
assert.equal(await operaIni('valor',{id:'b',v:99,papel:'PLAYER',eu:'j'}),false);
assert.equal(await operaIni('fim',{papel:'PLAYER',eu:'j'}),false);
assert.equal(await operaIni('entra',{n:'Invasor',papel:'PLAYER',eu:'j'}),false);
assert.equal(await operaIni('valor',{id:'a',v:19,papel:'PLAYER',eu:'j'}),true);
cena[INI].vez=cena[INI].lista.findIndex(x=>x.n==='Ogro');assert.equal(await operaIni('prox',{papel:'PLAYER',eu:'j'}),false,'só passa a própria vez');
cena[INI].vez=cena[INI].lista.findIndex(x=>x.id==='a');assert.equal(await operaIni('prox',{papel:'PLAYER',eu:'j'}),true);
papel='PLAYER';ouv.player({role:'PLAYER'});e=await pede({op:'fim'});assert.equal(e.resp.ok,0);assert.match(e.resp.m,/mestre/);
papel='GM';ouv.player({role:'GM'});await pede({op:'fim'});assert.equal(cena[INI],undefined);assert.deepEqual(ultimo().lista,[]);
// cena fechada: o app volta à lista do aparelho
ouv.pronta(false);await espera(20);assert.equal(ultimo().saiu,1);
console.log('Iniciativa no app: tudo certo.');process.exit(0);
