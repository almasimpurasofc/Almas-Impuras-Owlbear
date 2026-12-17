import OBR from '@owlbear-rodeo/sdk';
import { canalMira } from './mira.js';
import { bestas, geloComAtaque } from './opcoes-magia.js';
OBR.onReady(()=>{
  const canal=canalMira(),id=new URLSearchParams(location.search).get('id');
  const enviar=(acao,extras={})=>canal.postMessage({acao,id,...extras});
  const $=sel=>document.querySelector(sel);
  const lista=$('select'),form=$('form'),alc=$('#alc'),dur=$('#dur');
  let config,antes;
  function tela(sel){
    for(const k of ['#mira','form','#antes'])$(k).hidden=k!==sel;
  }
  function passo(pergunta,itens){
    tela('#antes');
    $('#antes p').textContent=pergunta;
    $('#antes div').replaceChildren(...itens.map(([nome,fn])=>{
      const b=document.createElement('button');
      b.textContent=nome;b.onclick=fn;return b;
    }));
  }
  function preparar(n){
    const usar=op=>enviar('opcao',{op});
    if(geloComAtaque(n))passo('A mesa confirmou o acerto do ataque?',[['Só disparo',()=>usar({acerto:false})],['Acertou',()=>usar({acerto:true})]]);
    if(n==='Equinócio')passo('Qual aspecto rege a magia?',['Dia','Noite'].map(fase=>[fase,()=>usar({fase})]));
    if(n==='Retorno')passo('Ainda está no ponto do arremesso?',[
      ['Sim · retorno',()=>usar({mesmaOrigem:true})],['Não · só na arma',()=>usar({mesmaOrigem:false})]]);
    if(n==='Invocar Espírito da Natureza I')passo('Escolha a besta elemental.',Object.keys(bestas).map(besta=>[besta,()=>
      passo('Besta · '+besta+' — escolha a mana.',[...bestas[besta].map(mana=>[mana,()=>usar({besta,mana})]),['Voltar',()=>preparar(n)]])]));
  }
  lista.onchange=()=>{
    if(lista.value)enviar('escolher',{token:lista.value});
    lista.selectedIndex=0;
  };
  canal.onmessage=({data:d})=>{
    if(d.id!==id||d.acao!=='estado')return;
    config=d.config;
    $('#gear').hidden=!config;
    lista.hidden=!d.lista.length;
    lista.replaceChildren(new Option(d.etapa+' · selecionar na lista',''),...d.lista.map(([uid,nome])=>new Option(nome,uid)));
    $('strong').textContent=d.n+(d.extra?' · '+d.extra:'');
    $('#mira p').textContent=d.msg;
    $('#mira p').scrollTop=0;
    $('#ok').disabled=!d.pronto;
    if(d.antes&&!antes)preparar(d.n);
    if(!d.antes&&antes)tela('#mira');
    antes=d.antes;
  };
  for(const k of ['sair','voltar','ok'])$('#'+k).onclick=()=>{if(k==='ok')$('#ok').disabled=true;enviar(k);};
  $('#cancelar').onclick=()=>enviar('sair');
  $('#gear').onclick=()=>{
    if(!config)return;
    dur.value=config.r??'';dur.placeholder=config.baseR||'Instantânea';
    alc.value=config.m??'';alc.placeholder=config.baseM;
    alc.previousElementSibling.textContent=config.tamanho?'Área (m)':'Alcance (m)';
    $('small').textContent='Só nesta conjuração. Em branco usa o padrão. Zero rodadas torna instantânea.';
    tela('form');enviar('editar');
  };
  $('#fechar').onclick=()=>{tela('#mira');enviar('fechar');};
  $('#padrao').onclick=()=>{dur.value=alc.value='';form.requestSubmit();};
  form.onsubmit=ev=>{
    ev.preventDefault();
    const m=alc.value===''?null:Number(alc.value.replace(',','.'));
    if(m!==null&&(!(m>0)||m>(config.tamanho?60:9999))){
      $('small').textContent='Informe metros acima de zero e até '+(config.tamanho?60:9999)+'.';return;
    }
    tela('#mira');enviar('ajustar',{m,r:dur.value===''?null:Number(dur.value)});
  };
  enviar('ler');
});
