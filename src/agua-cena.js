// O evento de dano pode chegar antes do próximo desenho do mapa. Observar
// cada alteração da cena e preservar somente o estado das magias em curso.
import {META} from './comum.js';
import {fimArea} from './vfx-agua.js';
export function observarAgua(){
  let ativas=new Map();
  return function ler(itens){
    const agora=new Map(), disparos=[], fins=[];
    let porId;
    for(const t of itens){
      for(const e of t.metadata?.[META]?.efx||[]){
        if(!e.id||(!fimArea(e.n)&&e.n!=='Deteriorar Ferimento'))continue;
        const chave=t.id+':'+e.id;
        const a=ativas.get(chave),estado={e,id:t.id};
        agora.set(chave,estado);
        if(fimArea(e.n))continue;
        porId??=new Map(itens.map(i=>[i.id,i]));
        const alvo=porId.get(e.alvos?.[0]),f=alvo?.metadata?.[META];
        if(!f)continue;
        const pv=Number(f.pv),pvt=Number(f.pvt||0),pvm=Number(f.pvm);
        Object.assign(estado,{alvo:alvo.id,pv,pvt,pvm});
        if(!a||a.alvo!==alvo.id)continue;
        // Baixar o máximo pode limitar o saldo. Isso não é um golpe.
        const corte=pvm<a.pvm&&pv===pvm&&a.pv>pvm;
        estado.usada=a.usada;
        if(!a.usada&&((pv<a.pv&&!corte)||pvt<a.pvt)){
          estado.usada=true;
          disparos.push({t,e,alvo});
        }
      }
    }
    for(const [k,a] of ativas)if(fimArea(a.e.n)&&!agora.has(k)){
      const t=itens.find(i=>i.id===a.id);
      if(t?.metadata?.[META])fins.push({t,e:a.e});
    }
    ativas=agora;
    return {disparos,fins};
  };
}
