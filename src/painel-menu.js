/* Menu do token (compacto) e, com ?av=<token>, a janela de configurações avançadas. */
import OBR from '@owlbear-rodeo/sdk';
import { criaPainel } from './painel.js';

OBR.onReady(async () => {
  const av = new URLSearchParams(location.search).get('av');
  if (av) document.body.classList.add('av');
  const p = criaPainel(document.getElementById('painel'), { modo: av ? 'av' : 'menu' });
  await p.inicia(av ? async () => av : undefined);
  const sec = new URLSearchParams(location.search).get('sec');
  if (sec) { const d = document.querySelector(`[data-sec="${sec}"]`); if (d) d.scrollIntoView({ block: 'start' }); }
});
