import OBR from '@owlbear-rodeo/sdk';
import { META, fichaDe, podeEditar } from './comum.js';
import { foraDoDuelo } from './samurai.js';

// Não copiar o duelo para o alvo. Também funciona com um NPC sem ficha.
// Revalidar o id do efeito na escrita para não apagar um desafio mais novo.
export async function reverDuelos(itens,papel,fim=false){
  const remover=new Map();
  let cena;
  for(const t of itens){
    const e=t.metadata?.[META]?.efx?.find(x=>x.hab==='ketto');
    if(!e||!podeEditar(t,fichaDe(t),papel,OBR.player.id))continue;
    cena??=new Map(itens.map(x=>[x.id,x]));
    const alvo=cena.get(e.alvos?.[0]);
    if(fim||(!alvo&&papel==='GM')||foraDoDuelo(fichaDe(alvo))||foraDoDuelo(fichaDe(t)))remover.set(t.id,e.id);
  }
  if(remover.size)await OBR.scene.items.updateItems([...remover.keys()],lote=>{
    for(const t of lote){
      const f=t.metadata[META];
      if(f?.efx?.some(e=>e.id===remover.get(t.id)))f.efx=f.efx.filter(e=>e.id!==remover.get(t.id));
    }
  });
}
