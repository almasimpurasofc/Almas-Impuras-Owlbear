// A origem é a dona do relógio de Grito e das bênçãos. Só quem pode editar
// o destino escreve nele, sem transmitir a ficha nem aceitar valores arbitrários.
import { dirigidos, inconsciente } from './automaticos.js';
import { modsSeguros } from './criados.js';
import { nomeAtualDe } from './escolhas.js';
import { noAlvo, tecnica } from './tecnicas.js';
import { META, fichaDe, podeEditar, aplica } from './comum.js';

export function fontes(tokens){
  const mapa=new Map();
  for(const t of tokens){
    const f=t.metadata[META];
    for(const e of f.efx||[]){
      if(!e.dirigido||!e.alvos?.length)continue;
      if(e.criado){   // efeito criado em outras criaturas (0.34.0)
        const valores=modsSeguros(e.valores);
        if(!Object.keys(valores).length&&!e.aura)continue;
        for(const id of new Set(e.alvos)){
          if(!mapa.has(id))mapa.set(id,[]);
          mapa.get(id).push({id:t.id+':'+e.id,n:e.n,fonte:t.id+':criado:'+e.n,origem:t.id,r:e.r,criado:true,anim:'off',valores,...(e.aura?{aura:e.aura}:{})});
        }
        continue;
      }
      if(tecnica(e.n)?.dir){   // Artimanhas e talentos que ficam no alvo (0.49.0)
        const id=e.alvos[0];
        if(!mapa.has(id))mapa.set(id,[]);
        mapa.get(id).push({id:t.id+':'+e.id,n:e.n,fonte:t.id+':'+e.n+':'+(e.atr||''),origem:t.id,r:e.r,visual:{k:e.k,el:e.el},valores:noAlvo(e),...(e.sangra?{sangra:e.sangra}:{})});
        continue;
      }
      if(!Object.hasOwn(dirigidos,e.n)&&nomeAtualDe(e.n)!=='Segredo Viscoso')continue;
      if(e.hab==='pal-divina'&&inconsciente(f))continue;
      for(const id of new Set(e.alvos)){
        if(!mapa.has(id))mapa.set(id,[]);
        const fonte=t.id+':'+e.n, m=mapa.get(id);
        m.push({id:t.id+':'+e.id,n:e.n,fonte,origem:t.id,r:e.r,
          ...(e.k?{visual:{k:e.k,el:e.el}}:{}),
          valores:dirigidos[e.n]||{pvt:Math.max(1,Math.min(4,+e.dado||1))}});
      }
    }
  }
  return mapa;
}
export function receber(f,lista=[]){
  const ant=f.temporarios||[];
  if(!lista.length&&!ant.some(e=>e.origem))return null;
  const vistos=new Set(f.dispensados||[]);
  const prox=ant.filter(e=>!e.origem);
  let pv=f.pv;
  for(const e of lista){
    if(vistos.has(e.id))continue;
    const antes=ant.find(x=>x.id===e.id);
    if(!e.criado&&(nomeAtualDe(e.n)==='Segredo Viscoso'||e.n==='Olhar do Campeão')){
      vistos.add(e.id);
      const {origem,...m}=e;
      const i=prox.findIndex(x=>x.fonte===e.fonte);
      if(i>=0)prox.splice(i,1);
      prox.push(nomeAtualDe(e.n)==='Segredo Viscoso'?{...m,r:0}:{...m,r:1,fimTurno:true});
    }else{
      if(!antes&&!e.criado&&e.n==='Cura Acelerada')pv=Math.min(f.pvm,pv+1);
      prox.push(e);
    }
  }
  const r={};
  if(JSON.stringify(prox)!==JSON.stringify(ant))r.temporarios=prox;
  if(vistos.size!==(f.dispensados||[]).length)r.dispensados=[...vistos].slice(-80);
  if(pv!==f.pv){r.pv=pv;r.morte=null;}
  return Object.keys(r).length?r:null;
}

export function sincronizarDestinos(obr,tokens,papel){
  const mapa=fontes(tokens),eu=obr.player.id;
  if(!mapa.size&&!tokens.some(t=>t.metadata[META].temporarios?.some(e=>e.origem)))return;
  const editar=t=>podeEditar(t,t.metadata[META],papel,eu);
  const ids=tokens.filter(t=>editar(t)&&receber(t.metadata[META],mapa.get(t.id))).map(t=>t.id);
  if(!ids.length)return;
  return obr.scene.items.updateItems(ids,itens=>{
    for(const t of itens){
      const f=fichaDe(t);
      if(!f||!editar(t))continue;
      const r=receber(f,mapa.get(t.id));
      if(r){
        aplica(f,r,'Efeito recebido','');
        t.metadata[META]=f;
      }
    }
  });
}
