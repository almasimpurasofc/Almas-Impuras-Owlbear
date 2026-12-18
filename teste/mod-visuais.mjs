import assert from 'node:assert/strict';
import {ANIMACOES,ELEMENTOS_MOD,atualizar,visuais,incluir,rodar} from '../src/modificadores.js';
import {FICHA_PADRAO} from '../src/comum.js';
import {shadersMod,planejaMod} from '../src/vfx-modificadores.js';

const cena=f=>{
  const itens=[];
  planejaMod(itens,{id:'t1'},visuais(f),{cx:125,cy:50,r:65},{});
  return itens;
};
const base=FICHA_PADRAO();
const cria=(n,v,anim,elemento)=>({id:n,n,r:1,valores:{ca:v},anim,elemento});
const formatos=new Set();
for(const el of ELEMENTOS_MOD){
  for(const k of Object.keys(ANIMACOES)){
    const f={...base,temporarios:[cria('a',1,k,el)]};
    const itens=cena(f),a=itens[0],seta=itens.at(-1);
    const superficie=itens.find(i=>i.sksl==='interior');
    assert.equal(!!superficie,['cura','escudo'].includes(k));
    if(superficie){
      assert.equal(superficie.w,130);
      assert.equal(superficie.uni[0].value,Number(k==='cura'));
      assert.equal(superficie.uni[1].value,Number(k==='escudo'));
    }
    assert.equal(a.sksl,el);
    assert.ok(shadersMod[a.sksl]?.includes('half4 main'));
    assert.equal(seta.id,'t1:mod:sobe');
    formatos.add(shadersMod[a.sksl]+JSON.stringify(a.uni));
    assert.deepEqual(cena(JSON.parse(JSON.stringify(f))),itens);
  }
}
assert.equal(formatos.size,48);
const temp=[cria('a',1,'off','Ar'),cria('b',-1,'off','Fogo')];
const f={...base,temporarios:temp};
const [sobe,desce]=cena(f);
assert.equal(cena(f).length,2);
assert.ok(sobe.x+sobe.w<desce.x);
assert.equal(sobe.uni[0].value,1);
assert.equal(desce.uni[0].value,-1);
assert.equal(cena({...f,temporarios:incluir(temp,cria('a',2,'off',''))}).length,2);
const mudar={...f,visualMod:{a:'cura'},elementoMod:{a:'Terra'}};
assert.equal(cena(mudar)[0].sksl,'Terra');
const final={...mudar,...atualizar(mudar,{temporarios:rodar(mudar,[],'token')})};
assert.deepEqual(final.elementoMod,{});
assert.deepEqual(cena(final),[]);
assert.deepEqual(cena({...base,temporarios:[{valores:{pvt:2},gastos:2}]}),[]);
console.log('OK · 48 combinações, efeitos opostos, desligamento e fim da duração');
