/* Menu do token (compacto) e, com ?av=<token>, a janela de configurações avançadas. */
import OBR from '@owlbear-rodeo/sdk';
import { criaPainel } from './painel.js';

OBR.onReady(async () => {
  const av = new URLSearchParams(location.search).get('av');
  if (av) document.body.classList.add('av');
  const sec = new URLSearchParams(location.search).get('sec');
  const p = criaPainel(document.getElementById('painel'), { modo: av ? 'av' : 'menu', sec });
  await p.inicia(av ? async () => av : undefined);
  const grupo=new URLSearchParams(location.search).get('grupo');
  if (sec==='hab' && ['dobras','foco-caca'].includes(grupo)) {
    const card=document.querySelector(`[data-hab="${grupo}"]`);
    if(card){card.scrollIntoView({block:'center'});return;}
  }
  if (sec) { const d = document.querySelector(`[data-sec="${sec}"]`); if (d) d.scrollIntoView({ block: 'start' }); }
});
