// Comunicação somente entre as janelas deste navegador. Só o resultado visual é transmitido à mesa.
import OBR from '@owlbear-rodeo/sdk';
import { ID } from './comum.js';
export const MIRA=ID+'/conjurar';
export const canalMira=()=>new BroadcastChannel(MIRA+'/'+OBR.room.id+'/'+OBR.player.id);
export async function pedir(n,origem='',hab='',modal='',lamina='',prancha='',criado=null) {
  const canal=canalMira();
  canal.postMessage({acao:'iniciar',n,origem,hab,lamina,prancha,criado});
  canal.close();
  if(modal)await OBR.modal.close(modal);
  else await OBR.action.close();
}
