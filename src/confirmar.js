import OBR from '@owlbear-rodeo/sdk';
import { canalMira } from './mira.js';
OBR.onReady(()=>{
  const canal=canalMira(), id=new URLSearchParams(location.search).get('id');
  const enviar=acao=>canal.postMessage({acao,id});
  const lista=document.querySelector('select');
  lista.onchange=()=>{
    if(lista.value)canal.postMessage({acao:'escolher',id,token:lista.value});
    lista.selectedIndex=0;
  };
  canal.onmessage=({data:d})=>{
    if(d.id!==id || d.acao!=='estado')return;
    lista.hidden=!d.lista.length;
    lista.replaceChildren(new Option(d.etapa+' · selecionar na lista',''),...d.lista.map(([uid,nome])=>new Option(nome,uid)));
    document.querySelector('strong').textContent=d.n;
    document.querySelector('p').textContent=d.msg;
    document.querySelector('#ok').disabled=!d.pronto;
  };
  for(const b of document.querySelectorAll('button'))b.onclick=()=>{if(b.id==='ok')b.disabled=true;enviar(b.id);};
  enviar('ler');
});
