import { AJUDANTE } from './terra.js';
import { META, podeEditar } from './comum.js';

// Os 10 PV da ficha padrão não comprovam que o token já possui uma barra.
export function vidaAjudante(t){
  const f=t?.metadata?.[META];
  if(!f||f.semPv||f.pv==null||f.pv===''||!Number.isFinite(+f.pv))return null;
  return +f.pv;
}
export const acabouAjudante=t=>!t||(vidaAjudante(t)??1)<=0;

// A ficha do conjurador guarda a ligação. Nunca escrever na ficha do ajudante.
// Conferir o ID da conjuração também dentro da atualização evita retirar o
// novo ajudante se houve outra conjuração enquanto se processava a anterior.
export function observarAjudante(obr,papel){
  const pendentes=new Set();
  return async function encerrar(t,e,ausente){
    const id=t.id+':'+e.id,alvo=e.alvos[0],eu=obr.player.id;
    if(pendentes.has(id)||!podeEditar(t,t.metadata[META],papel(),eu))return;
    pendentes.add(id);
    try{
      // Uma leitura inicial pode conter apenas as camadas de personagens.
      // Ocultar ou mudar de camada não equivale a excluir o token.
      if(ausente){
        const [atual]=await obr.scene.items.getItems([alvo]);
        if(!acabouAjudante(atual))return;
      }
      await obr.scene.items.updateItems([t.id],itens=>{
        const origem=itens[0],f=origem?.metadata?.[META];
        if(!f?.efx||!podeEditar(origem,f,papel(),eu))return;
        const i=f.efx.findIndex(x=>x.id===e.id&&x.n===AJUDANTE&&x.alvos?.[0]===alvo);
        if(i>=0)f.efx.splice(i,1);
      });
    }finally{pendentes.delete(id);}
  };
}
