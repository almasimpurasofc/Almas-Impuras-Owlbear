import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {resolve} from 'node:path';
const pacote=await build({
  stdin:{contents:`export * from './src/espirito.js';
    export {NATUREZA,janelasNatureza,persistirNatureza} from './src/vfx-natureza.js';
    export {totais} from './src/modificadores.js';
    export {META} from './src/comum.js';`,resolveDir:process.cwd()},
  alias:{'@owlbear-rodeo/sdk':resolve('teste/obr-falso.js')},
  bundle:true,platform:'node',format:'esm',write:false
});
globalThis.window={top:{}};
globalThis.location={href:'https://exemplo.invalid/fundo.html'};
const {INV,PRE,META,NATUREZA,cmGaia,estatisticas,fichaBesta,impedimento,vincular,ocupada,
  gravarInvocacao,observarEspiritos,totais,janelasNatureza,persistirNatureza}=
  await import('data:text/javascript;base64,'+Buffer.from(pacote.outputFiles[0].text).toString('base64'));

const origem={app:{cls:'Discípulo de Gaia 5 / Elementar 3',tot:{sv:{fo:6,re:5,vo:9}}},jog:['eu']};
assert.equal(cmGaia(origem),3);
assert.equal(cmGaia({}),1);
assert.equal(cmGaia({app:{cls:'Discípulo de Gaia 10'}}),5);
assert.throws(()=>estatisticas({besta:'Céus',mana:'Terra',cm:1}));
assert.throws(()=>estatisticas({besta:'Céus',mana:'Ar',cm:6}));
for(const [besta,mana,pv,extra,ca,n] of [
  ['Céus','Ar',6,10,15,'Vórtex'],['Céus','Eletricidade',6,10,15,'Investida Eletrizante'],
  ['Planícies','Fogo',8,12,14,'Combustão Ígnea'],['Planícies','Terra',8,12,14,'Proteção Térrea'],
  ['Mares','Água',12,15,13,'Forma Aquosa']
])for(let cm=1;cm<=5;cm++){
  const e={n:NATUREZA,besta,mana,cm,id:'efeito',espirito:'alvo'};
  const f=fichaBesta(e,origem);
  assert.equal(f.pv,pv+(cm-1)*extra);
  assert.equal(f.pvm,f.pv);
  assert.equal(f.ca,ca+cm);
  assert.deepEqual(totais(f).sv,origem.app.tot.sv);
  assert.equal(f.rec[0].n,n);
  assert.equal(f.rec[0].v,besta==='Céus'?cm:Math.ceil(cm/2));
  assert.equal(f.rec[0].m,f.rec[0].v);
  assert.equal(f.app,undefined);
  const mira={pontos:[{x:50,y:50}],destinos:[{id:'alvo',x:-150,y:350,r:75}]};
  for(const miniatura of [true,false]){
    const op={...e,miniatura};
    const [j]=janelasNatureza(op,mira,100),out=[];
    persistirNatureza(out,'conj',op,mira,100);
    assert.equal(out[0].tok,'alvo');
    assert.equal(j.tok,'alvo');
    assert.equal(j.position.x+j.lado/2,-150);
    assert.equal(out[0].y+j.lado/2,350);
    assert.equal(out[0].sksl.startsWith('aura'),miniatura);
    assert.equal(janelasNatureza(op,{...mira,destinos:[]},100).length,0);
  }
}
const token=(id,f)=>({id,layer:'CHARACTER',visible:true,position:{x:50,y:50},metadata:f?{[META]:f}:{}});
const de=token('de',origem);
const original={app:{fid:'ficha',uid:'dono'},pv:22,ca:11,hist:[{txt:'antes'}],jog:['dono']};
assert.ok(impedimento(token('alvo',original),de,'PLAYER','eu'));
assert.ok(impedimento(de,de,'GM','eu'));
assert.ok(!impedimento(token('alvo',original),de,'PLAYER','dono'));
assert.ok(ocupada([de],{x:51,y:49},100));
assert.ok(!ocupada([de],{x:149,y:49},100));
const dados={id:'a',n:NATUREZA,cm:2,besta:'Mares',mana:'Água',pontos:[{x:150,y:50}]};
for(const modo of ['nova','original','vazia','zero','apagada','sem origem','falha']){
  const criacao=modo==='nova'||modo==='falha';
  const itens=[structuredClone(de)];
  const [caster]=itens;
  if(!criacao)itens.push(token('alvo',modo==='vazia'?null:structuredClone(original)));
  const aura='br.almasimpuras/aura';
  if(!criacao)itens[1].metadata[aura]={e:'escudo',n:2};
  const api={
    async getItems(ids){return itens.filter(t=>!ids||ids.includes(t.id));},
    async updateItems(ids,fn){fn(await api.getItems(ids));},
    async addItems(l){itens.push(...l);},
    async deleteItems(ids){for(const id of ids){const i=itens.findIndex(t=>t.id===id);if(i>=0)itens.splice(i,1);}}
  };
  const obr={scene:{items:api},player:{id:'eu'}};
  const vigiar=observarEspiritos(obr,()=>'GM');
  const e={...dados,espirito:criacao?undefined:'alvo',miniatura:!criacao};
  const erro=await gravarInvocacao(obr,caster,e,100,l=>{
    if(modo==='falha')return false;
    const alvo=l.find(t=>t.id===e.espirito);
    vincular(alvo,caster,e,origem);
    caster.metadata[META].efx=[e];
    return true;
  });
  if(modo==='falha'){assert.ok(erro);assert.equal(itens.length,1);continue;}
  const alvo=itens[1];
  assert.ok(!alvo.metadata[PRE]&&alvo.metadata[INV]);
  assert.ok(impedimento(alvo,caster,'GM','eu'));
  assert.equal(alvo.metadata[META].pv,27);
  if(!criacao){
    assert.equal(alvo.metadata[aura].e,'escudo');
    alvo.metadata[aura]={e:'gelo',n:5};
  }
  // Uma fotografia parcial da cena não deve desencadear uma exclusão.
  vigiar([caster]);vigiar([alvo]);
  await new Promise(ok=>setImmediate(ok));
  assert.equal(caster.metadata[META].efx.length,1);
  assert.equal(itens.length,2);
  if(modo==='apagada')itens.pop();
  else if(modo==='sem origem')itens.shift();
  else if(modo==='zero')alvo.metadata[META].pv=0;
  else caster.metadata[META].efx=[];
  vigiar(itens);vigiar(itens);
  await new Promise(ok=>setImmediate(ok));
  if(modo!=='sem origem')assert.equal(caster.metadata[META].efx.length,0);
  if(criacao||modo==='apagada')assert.equal(itens.length,1);
  else assert.deepEqual(alvo.metadata,{[aura]:{e:'gelo',n:5},...(modo==='vazia'?{}:{[META]:original})});
}
console.log('OK · 25 fichas de besta, vínculo, permissões, falha de preparação, remoção e restauração');
