// Invocar Espírito da Natureza I · capítulo 7 e Ligação Primordial.
// O participante que confirma cria a peça. As demais telas só desenham o vínculo.
import {buildImage} from '@owlbear-rodeo/sdk';
import {ID, META, FICHA_PADRAO, podeEditar, ELEMENTOS} from './comum.js';
import {habDe,nivelDe} from './habilidades.js';
import {totais} from './modificadores.js';
import {blocoToken} from './areas.js';
import {NATUREZA,validaOpcao} from './opcoes-magia.js';

export const INV=ID+'/espirito';
export const PRE=ID+'/preparar-espirito';
const perfis={
  'Céus':{pv:6,extra:10,ca:15,atr:[10,16,13,8,14,11],desl:6},
  'Planícies':{pv:8,extra:12,ca:14,atr:[16,14,15,9,14,10],desl:12},
  Mares:{pv:12,extra:15,ca:13,atr:[14,12,16,9,14,10],desl:6}
};
const poderes={Ar:'Vórtex',Eletricidade:'Investida Eletrizante',Fogo:'Combustão Ígnea',Terra:'Proteção Térrea','Água':'Forma Aquosa'};
export const cmGaia=f=>Math.min(5,Math.max(1,Math.ceil(nivelDe(f,habDe('gaia-invoca'))/2)));
export const cmValida=n=>Number.isInteger(n)&&n>=1&&n<=5;
export function estatisticas(e){
  if(!validaOpcao(NATUREZA,e)||!cmValida(e.cm))throw Error('Besta, mana ou categoria inválida.');
  const p=perfis[e.besta],cm=e.cm;
  return {pv:p.pv+p.extra*(cm-1),ca:p.ca+cm,usos:e.besta==='Céus'?cm:Math.ceil(cm/2),poder:poderes[e.mana]};
}
export function fichaBesta(e,origem,anterior){
  const {pv:pv0,ca:ca0,usos,poder}=estatisticas(e);
  // Convocação Ampliada: +2 em For, Des e Con, +1 na CA e PV a mais iguais à CM
  const mais=(origem.app?.tal||[]).includes('Convocação Ampliada')?2:0,pv=pv0+(mais?e.cm:0),ca=ca0+mais/2;
  const {atr:[for0,des0,con0,int,sab,car],desl}=perfis[e.besta],[forca,des,con]=[for0+mais,des0+mais,con0+mais];
  const cor=ELEMENTOS.find(([el])=>el===e.mana)[1];
  const sv=totais(origem).sv;
  return {...FICHA_PADRAO(),pv,pvm:pv,ca,pm:0,pmm:0,mana:[e.mana],
    jog:[...(anterior?.jog??origem.jog??[])],vis:anterior?.vis??origem.vis??'',
    baseManual:{for:forca,des,con,int,sab,car,desl},
    besta:{id:e.id,cm:e.cm,n:e.besta,sv},
    rec:[{id:'besta',n:poder,v:usos,m:usos,cor}]};
}
export function impedimento(t,de,papel,eu){
  if(!t||t.id===de.id||!['MOUNT','CHARACTER','PROP'].includes(t.layer))return 'Escolha outra miniatura ou uma casa livre.';
  const f=t.metadata?.[META];
  if(!podeEditar(t,f,papel,eu))return 'Escolha uma miniatura que você possa editar.';
  if(t.metadata?.[INV]||t.metadata?.[PRE]||f?.efx?.some(e=>e.espirito))return 'Esta miniatura já participa de uma invocação.';
  return '';
}
export function ocupada(itens,p,d){
  const x=Math.floor(p.x/d),y=Math.floor(p.y/d);
  return itens.some(t=>{
    if(!['CHARACTER','MOUNT'].includes(t.layer)&&!(t.layer==='PROP'&&t.metadata?.[META]))return false;
    const b=blocoToken(t,d);
    return b.x<=x&&x<b.x+b.n&&b.y<=y&&y<b.y+b.n;
  });
}
export function peca(e,de){
  const nome='Besta '+(e.besta==='Planícies'?'das ':'dos ')+e.besta+' · '+e.mana;
  const img={width:256,height:256,url:new URL('espirito.png',location.href).href,mime:'image/png'};
  return buildImage(img,{dpi:256,offset:{x:128,y:128}}).name(nome).layer('CHARACTER')
    .position(e.pontos[0]).visible(de.visible).metadata({[PRE]:e.id}).build();
}

// O mesmo update grava a ficha temporária, a concentração e o débito.
// A ficha anterior fica fora de META, isolada da sincronização com o app.
export function vincular(t,de,e,f){
  const anterior=t.metadata[META]??null;
  t.metadata[INV]={origem:de.id,token:t.id,id:e.id,criado:!e.miniatura,
    anterior:anterior?JSON.parse(JSON.stringify(anterior)):null};
  t.metadata[META]=fichaBesta(e,f,anterior);
  delete t.metadata[PRE];
}
const associado=(t,id)=>!!t&&t.metadata?.[INV]?.token===t.id&&t.metadata[INV].id===id;
const corresponde=(e,v)=>e.n===NATUREZA&&e.id===v.id&&e.espirito===v.token;

// Revalidar com leitura completa antes de encerrar. O cliente pode ter
// recebido apenas algumas camadas, ou um evento de uma conjuração anterior.
export function observarEspiritos(obr,papel){
  const pendentes=new Set();
  const edita=t=>t&&podeEditar(t,t.metadata[META],papel(),obr.player.id);
  async function revisar(v,limpar=false){
    const [origem,token]=[v.origem,v.token];
    const itens=await obr.scene.items.getItems([origem,token]);
    const de=itens.find(i=>i.id===origem),t=itens.find(i=>i.id===token);
    const ativo=de?.metadata?.[META]?.efx?.some(e=>corresponde(e,v));
    const ligado=associado(t,v.id)&&t.metadata[INV].origem===origem;
    if(ativo){
      if(limpar||!edita(de)||(ligado&&t.metadata[META]?.pv>0))return;
      await obr.scene.items.updateItems([origem],l=>{
        const f=l[0]?.metadata[META];
        if(edita(l[0])&&f?.efx)f.efx=f.efx.filter(e=>!corresponde(e,v));
      });
      if(ligado)await revisar(v,true);
      return;
    }
    if(!ligado||!edita(t))return;
    if(t.metadata[INV].criado){
      await obr.scene.items.deleteItems([token]);
    }else{
      await obr.scene.items.updateItems([token],l=>{
        const alvo=l[0];
        if(!associado(alvo,v.id)||!edita(alvo))return;
        const m=alvo.metadata;
        if(m[INV].anterior)m[META]=JSON.parse(JSON.stringify(m[INV].anterior));
        else delete m[META];
        delete m[INV];
      });
    }
  }
  return function vigiar(itens){
    let mapa;
    const buscar=id=>(mapa??=new Map(itens.map(i=>[i.id,i]))).get(id);
    function marcar(v){
      if(pendentes.has(v.token))return;
      pendentes.add(v.token);
      revisar(v).catch(console.warn).finally(()=>pendentes.delete(v.token));
    }
    for(const t of itens){
      const v=t.metadata?.[INV];
      if(v?.token===t.id&&edita(t)&&!buscar(v.origem)?.metadata?.[META]?.efx?.some(e=>corresponde(e,v)))marcar(v);
      for(const e of t.metadata?.[META]?.efx||[]){
        if(!e.espirito||e.n!==NATUREZA||!edita(t))continue;
        const alvo=buscar(e.espirito);
        if(!associado(alvo,e.id)||!(alvo.metadata[META]?.pv>0))marcar({origem:t.id,token:e.espirito,id:e.id});
      }
    }
  };
}

// O SDK não cria imagens e atualiza fichas numa só operação. Reservar a
// imagem antes de pagar e excluir somente a reserva se a validação falhar.
export async function gravarInvocacao(obr,de,e,d,atualizar){
  const api=obr.scene.items;
  const nova=!e.miniatura;
  let preparada;
  if(nova){
    if(ocupada(await api.getItems(),e.pontos[0],d))return 'A casa está ocupada. Escolha outra ou toque na miniatura.';
    preparada=peca(e,de);
    await api.addItems([preparada]);
    e.espirito=preparada.id;
    e.alvos=[preparada.id];
  }
  let confirmado=false,aplicado=false;
  try{
    await api.updateItems([de.id,e.espirito],itens=>{
      const alvo=itens.find(t=>t.id===e.espirito);
      if(!alvo||(nova&&alvo.metadata?.[PRE]!==e.id))return;
      aplicado=atualizar(itens);
    });
    confirmado=aplicado;
    if(!aplicado)return 'A miniatura ficou indisponível. Confira a seleção e as permissões.';
  }finally{
    if(nova&&!confirmado){
      const [resto]=await api.getItems([preparada.id]);
      if(resto?.metadata?.[PRE]===e.id)await api.deleteItems([preparada.id]);
    }
  }
}
