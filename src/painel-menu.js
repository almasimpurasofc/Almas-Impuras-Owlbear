/* Painel no menu de contexto do token (compacto). */
import OBR from '@owlbear-rodeo/sdk';
import { criaPainel } from './painel.js';

OBR.onReady(async () => {
  const p = criaPainel(document.getElementById('painel'), { compacto: true });
  await p.inicia();
});
