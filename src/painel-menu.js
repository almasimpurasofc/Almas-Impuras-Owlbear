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
  if (sec==='hab' && ['dobras','foco-caca','kamae'].includes(grupo)) {
    const card=document.querySelector(`[data-hab="${grupo}"]`);
    // o cartão pode estar na seção da classe (Foco de Caça, Dobras no Surto Elemental)
    const sec2=card?.closest('details[data-sec]')?.dataset.sec;
    if(sec2&&sec2!=='hab')p.abre(sec2);
    const novo=document.querySelector(`[data-hab="${grupo}"]`);
    if(novo){novo.scrollIntoView({block:'center'});return;}
  }
  if (sec) { const d = document.querySelector(`[data-sec="${sec}"]`); if (d) d.scrollIntoView({ block: 'start' }); }
});
