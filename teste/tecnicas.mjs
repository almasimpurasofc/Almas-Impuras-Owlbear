// Artimanhas, talentos, ações de combate e as magias de sombra (livro de 30/12, 0.49.0)
import assert from 'node:assert/strict';
import { paraToken } from '../src/app-ficha.js';
import { aplica, FICHA_PADRAO, META } from '../src/comum.js';
import { ataqueTotal, totais, rodar } from '../src/modificadores.js';
import { fontes, receber } from '../src/beneficiarios.js';
import { contextoDe, disponiveis, rodadasEfeito } from '../src/habilidades.js';
import { ARTIMANHAS, comTecnica, furtivo, lembrete, passoPoderoso, TECNICAS } from '../src/tecnicas.js';
import { gastarDuplicata, gastarGuia, duplicatas } from '../src/sombras.js';
import { exigeOpcao, validaOpcao } from '../src/opcoes-magia.js';

const criar=x=>({...FICHA_PADRAO(),...paraToken({f:{pv:30,pvm:30,ca:15,int:16},...x})});
const a=criar({cls:[{n:'Assassino',l:6}],artimanhas:['Ataque Sangrento','Pontos de Pressão','Reações Lentas','Finta Ardilosa'],l:{tal:[{n:'Ataque Poderoso'},{n:'Disparo Preciso'}]}});
assert.deepEqual(a.app.artimanhas,['Ataque Sangrento','Pontos de Pressão','Reações Lentas']);   // 6º nível: três escolhas
assert.deepEqual([0,1,3,5,7,9].map(furtivo),[0,2,3,4,5,6]);
assert.deepEqual([0,3,4,8,10].map(passoPoderoso),[1,1,2,3,3]);
const x=contextoDe(a);
assert.deepEqual([x.ass,x.nv,x.int],[6,6,3]);
assert.match(lembrete('Pontos de Pressão',x),/CD 16/);
assert.equal(ARTIMANHAS.length,10);
assert.equal(rodadasEfeito(a,{n:'Ataque Sangrento',cont:true}),3);

// o sangramento fica no alvo, uma linha por alvo, e reinicia
let efx=comTecnica([],{id:'1',n:'Ataque Sangrento',alvos:['b'],r:1,sangra:4,dirigido:true});
efx=comTecnica(efx,{id:'2',n:'Ataque Sangrento',alvos:['c'],r:3,sangra:4,dirigido:true});
efx=comTecnica(efx,{id:'3',n:'Ataque Sangrento',alvos:['b'],r:3,sangra:4,dirigido:true});
assert.deepEqual(efx.map(e=>e.id),['2','3']);
const mapa=()=>fontes([{id:'ass',metadata:{[META]:{...a,efx}}}]);
const b=criar({cls:[{n:'Guerreiro',l:3}],f:{pv:20,pvm:30,ca:12,for:16}});
aplica(b,receber(b,mapa().get('b')),'x');
assert.equal(b.temporarios.length,1);assert.equal(b.temporarios[0].sangra,4);
aplica(b,{pv:21},'cura');
assert.equal(b.temporarios.length,0);
assert.equal(receber(b,mapa().get('b')),null,'estancado não volta');

// Pontos de Pressão: −2 por acerto, até −4 em cada atributo
efx=[];
for(let i=0;i<3;i++)efx=comTecnica(efx,{id:'p'+i,n:'Pontos de Pressão',atr:'for',alvos:['b'],r:3,dirigido:true});
efx=comTecnica(efx,{id:'d',n:'Pontos de Pressão',atr:'des',alvos:['b'],r:3,dirigido:true});
assert.deepEqual(efx.map(e=>[e.atr,e.vezes||1]),[['for',2],['des',1]]);
const antes=totais(b).md?.for;
aplica(b,receber(b,mapa().get('b')),'x');
assert.equal(totais(b).md.for,antes-2);
assert.ok(exigeOpcao('Pontos de Pressão')&&validaOpcao('Pontos de Pressão',{atr:'des'})&&!validaOpcao('Pontos de Pressão',{atr:'int'}));

// Ataque Poderoso, Lutar na Defensiva
const g=criar({cls:[{n:'Guerreiro',l:4}],l:{tal:[{n:'Ataque Poderoso'}]}}),t0=totais(g);
assert.ok(disponiveis(g).some(h=>h.id==='t-ataque-pod'));
aplica(g,{efx:[{id:'x',n:'Ataque Poderoso',hab:'t-ataque-pod',r:1}]},'x');
assert.equal(totais(g).ataque.bc,t0.ataque.bc-2);assert.equal(totais(g).ataque.bd,t0.ataque.bd,'só corpo a corpo');
// livro revisto em 30/12: −1 e +2 a cada 4 de BBA; 1,5 × com duas mãos, metade na mão inábil, nada à distância
const h=criar({cls:[{n:'Guerreiro',l:4}],l:{tal:[{n:'Ataque Poderoso'}],arm:[{n:'Montante',d:'2d6',p:'Duas Mãos'},{n:'Adaga',d:'1d4',p:'Acuidade, Leve'},{n:'Arco',d:'1d8',p:'Alcance 18 m, Munição, Duas Mãos'}]}}),h0=totais(h);
h.app.tot={arm:h0.armas.map(w=>({a:w.a})),at:[{i:0,n:'Montante',a:h0.armas[0].a,d:'2d6'},{i:1,n:'Adaga',a:h0.armas[1].a,d:'1d4',m:1},{i:2,n:'Arco',a:h0.armas[2].a,d:'1d8'}]};
aplica(h,{efx:[{id:'x',n:'Ataque Poderoso',hab:'t-ataque-pod',r:1}]},'x');
assert.deepEqual(totais(h).armas.map((w,i)=>[w.a-h0.armas[i].a,w.extra]),[[-2,6],[-2,4],[0,0]]);
assert.deepEqual(ataqueTotal(h).map((w,i)=>[w.a-h0.armas[i].a,w.extra]),[[-2,6],[-2,2],[0,0]]);
assert.ok(!('Ataque Lacerante' in TECNICAS));
aplica(g,{efx:[{id:'y',n:'Lutar na Defensiva',r:1}]},'x');
assert.equal(g.ca,17);assert.equal(totais(g).ataque.bc,t0.ataque.bc-4);
aplica(g,{efx:[]},'x');assert.equal(g.ca,15);

// Duplicatas de Sombra e Sombra Guia: marcadas à mão
const m=criar({});
aplica(m,{efx:[{id:'q',n:'Duplicatas de Sombra',r:10,duplicatas:2},{id:'g',n:'Sombra Guia',r:5,alvos:['b','c']}]},'x');
assert.equal(duplicatas(m).duplicatas,2);
aplica(m,gastarDuplicata(m,'q'),'x');assert.equal(duplicatas(m).duplicatas,1);
aplica(m,gastarDuplicata(m,'q'),'x');assert.equal(duplicatas(m),null);
aplica(m,gastarGuia(m,'g','b'),'x');assert.deepEqual(m.efx[0].alvos,['c']);
aplica(m,gastarGuia(m,'g','c'),'x');assert.equal(m.efx.length,0);
console.log('OK · Artimanhas, talentos, Lutar na Defensiva, Duplicatas de Sombra e Sombra Guia');
{ // Ataque Total: a lista do app mais o que mudou no token

  const w=criar({cls:[{n:'Guerreiro',l:6}],l:{arm:[{n:'Espada Longa',d:'1d8+3',b:'9'}]},tot:{md:{for:3},sv:{},arm:[{n:'Espada Longa',a:9,d:'1d8+3'}],at:[{i:0,n:'Espada Longa',a:9,d:'1d8+3'},{i:0,n:'Espada Longa',a:5,d:'1d8+3',nota:'2º do BBA'}]}});
  assert.deepEqual(ataqueTotal(w).map(x=>x.a),[9,5]);
  aplica(w,{efx:[{id:'y',n:'Lutar na Defensiva',r:1}]},'x');
  assert.deepEqual(ataqueTotal(w).map(x=>x.a),[5,1]);
}
{ // livro 0.2 (0.50.0): concentração, ações de combate com valores próprios, progressões e talentos renomeados
  const { bonusConc, cdConc, conjurador } = await import('../src/rolar.js');
  const { CONDICOES } = await import('../src/condicoes.js');
  assert.deepEqual([cdConc(0),cdConc(7),cdConc(23)],[10,17,33]);
  const e=criar({cls:[{n:'Elementar',l:4},{n:'Guerreiro',l:2}],f:{pv:20,pvm:20,ca:12,int:18,cc_o:'1'},tot:{sv:{fo:3,re:1,vo:5},md:{int:4},conc:3}});
  assert.equal(conjurador(e),4);assert.equal(bonusConc(e),4+4+1+3);
  const v=criar({cls:[{n:'Guerreiro',l:4}],l:{tal:[{n:'Mobilidade'},{n:'Especialização em Combate'}]}}),b=totais(v).ataque.bc,ca=v.ca;
  assert.ok(v.app.tal.includes('Esquiva')&&!v.app.tal.includes('Mobilidade'));
  for(const [n,dca,dbc] of [['Defesa Total',4,0],['Investida',-2,0],['Trespassar',-2,0],['Estocada',-2,0],['Especialização em Combate',2,-2]]){
    aplica(v,{efx:[{id:'z',n,r:1}]},'x');assert.deepEqual([v.ca-ca,totais(v).ataque.bc-b],[dca,dbc],n);aplica(v,{efx:[]},'x');assert.equal(v.ca,ca,n);
  }
  assert.match(TECNICAS['Golpe Vital'].d({bba:5}),/2 vezes/);assert.match(TECNICAS['Golpe Vital'].d({bba:10}),/4 vezes/);
  assert.ok(CONDICOES.some(c=>c.n==='Surpreso'));
  assert.equal(CONDICOES.length,14);for(const c of CONDICOES){assert.match(c.id,/^[a-z]+$/);assert.ok(c.n&&c.cor&&c.tom&&c.d.length>20,c.id);}
  console.log('OK · livro 0.2: concentração, ações de combate e talentos');
}
{ // ícone de item pelo nome, os do livro 0.2 também
  const { icoItem } = await import('../src/itens-ico.js');
  assert.equal(icoItem('arv',{n:'Camisão de Malha'}),'cota-de-malha-parcial');assert.notEqual(icoItem('arm',{n:'Espada Longa'}),'bau');
}
