import OBR from '@owlbear-rodeo/sdk';
import { ajustes, calcular } from "./custo.js";
import { canalMira, MIRA } from './mira.js';
import { bestas, geloComAtaque, envolve, ELEM_ENVOLVER } from './opcoes-magia.js';
OBR.onReady(()=>{
  const canal=canalMira(),id=new URLSearchParams(location.search).get('id');
  const enviar=(acao,extras={})=>canal.postMessage({acao,id,...extras});
  const $=sel=>document.querySelector(sel);
  const lista=$('select'),form=$('form'),alc=$('#alc'),dur=$('#dur');
  let config,antes,pergunta=false;
  function tela(sel){
    for(const k of ['#mira','form','#antes','#preco'])$(k).hidden=k!==sel;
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
    if(n==='Fissura II')passo('Qual forma a Fissura II toma?',[['Linha de 9 m',()=>usar({forma:'reta'})],['Cone de 4,5 m',()=>usar({forma:'cone'})]]);
    if(envolve(n))passo('Qual elemento envolve a arma?',ELEM_ENVOLVER.map(mana=>[mana,()=>usar({mana})]));
    if(n==='Pontos de Pressão')passo('Qual atributo perde 2 pontos?',[['Força',()=>usar({atr:'for'})],['Destreza',()=>usar({atr:'des'})]]);
    if(n==='Ataque Lacerante')passo('Quantos d6 do Ataque Furtivo você sacrifica?',[1,2,3,4,5,6].map(dados=>[dados+'d6',()=>usar({dados})]));
    if(n==='Equinócio')passo('Qual aspecto rege a magia?',['Dia','Noite'].map(fase=>[fase,()=>usar({fase})]));
    if(n==='Retorno')passo('Ainda está no ponto do arremesso?',[
      ['Sim · retorno',()=>usar({mesmaOrigem:true})],['Não · só na arma',()=>usar({mesmaOrigem:false})]]);
    if(n==='Invocar Espírito da Natureza I')passo('Escolha a besta elemental.',Object.keys(bestas).map(besta=>[besta,()=>
      passo('Besta · '+besta+' — escolha a mana.',[...bestas[besta].map(mana=>[mana,()=>usar({besta,mana})]),['Voltar',()=>preparar(n)]])]));
  }
  const ok=$('#pagar'),campo=$('#total');
  let custo, saldo, ajuste=0, manual=false;
  const percentual=n=>(n>0?'+':n<0?'−':'')+Math.abs(n).toLocaleString('pt-BR',{maximumFractionDigits:2})+'%';
  function valorDigitado(){
    if(!manual)return undefined;
    return /^[0-9]+$/.test(campo.value)?Number(campo.value):NaN;
  }
  function atualizar(aviso=''){
    const valor=calcular(custo,ajuste,valorDigitado());
    const base=calcular(custo,0);
    const foco=base?.acrescimo?'Foco +50% → '+base.subtotal+' PM':
      !custo.foco?'Fora do Foco':!custo.primordial?'Sem mana primordial definida':
      'Foco sem acréscimo';
    $('#resumo').textContent='Base '+custo.base+' PM · '+foco;
    for(const b of $('#opcoes').children)b.setAttribute('aria-pressed',String(!manual&&Number(b.value)===ajuste));
    if(!manual)campo.value=valor?.final??'';
    const relativo=valor&&custo.base?percentual((valor.final-custo.base)*100/custo.base):'—';
    $('#ajuste').textContent='Ajuste '+(manual?relativo+' sobre a base':percentual(ajuste)+' · toque de novo para zerar');
    const erro=!valor?'Informe um inteiro a partir de 0.':
      !Number.isFinite(saldo)||valor.final>saldo?'PM insuficientes. Saldo de '+saldo+' PM.':'';
    $('#aviso').textContent=erro||aviso;
    campo.setAttribute('aria-invalid',String(!!erro));
    ok.disabled=!!erro;
  }
  campo.onfocus=()=>campo.select();
  campo.oninput=()=>{manual=true;ajuste=0;atualizar();};
  for(const n of ajustes.filter(Boolean)){
    const b=document.createElement('button');
    b.value=n;b.textContent=percentual(n);
    b.onclick=()=>{manual=false;ajuste=ajuste===n?0:n;atualizar();};
    $('#opcoes').append(b);
  }
  $('#desistir').onclick=()=>enviar('sair');
  $('#rever').onclick=()=>enviar('voltar');
  ok.onclick=()=>{
    if(ok.disabled)return;
    ok.disabled=true;
    enviar('pagar',{ajuste,manual:valorDigitado(),referencia:JSON.stringify(custo)});
  };
  $('#cm').onchange=()=>enviar('cm',{cm:Number($('#cm').value)});
  lista.onchange=()=>{
    if(lista.value)enviar('escolher',{token:lista.value});
    lista.selectedIndex=0;
  };
  canal.onmessage=({data:d})=>{
    if(d.id!==id||d.acao!=='estado')return;
    const mudou=JSON.stringify(custo)!==JSON.stringify(d.custo);
    custo=d.custo;saldo=d.saldo;
    const trocouCategoria=$('#categoria').hidden===!!d.cm;
    $('#categoria').hidden=!d.cm;
    if(d.cm){
      $('#cm').value=d.cm;
      const {pv,ca,usos,poder}=d.besta;
      $('#stats').textContent=pv+' PV · CA '+ca+' · '+usos+(usos===1?' uso':' usos')+' · '+poder;
    }
    if(!d.modal&&(mudou||trocouCategoria)&&OBR.popover.setHeight)OBR.popover.setHeight(MIRA,custo?330:d.cm?234:182).catch(console.warn);
    if(mudou){
      ajuste=0;manual=false;
      tela(custo?'#preco':'#mira');
    }
    if(d.cm)$('strong').textContent=d.extra;
    if(custo){
      atualizar(d.aviso);
      return;
    }
    config=d.config;
    if(d.pergunta){
      if(!pergunta)passo('A prancha atingiu uma criatura?',[['Não · fica no campo',()=>enviar('atingiu',{sim:false})],['Sim · estilhaça',()=>enviar('atingiu',{sim:true})]]);
      pergunta=true;$('strong').textContent=d.n;return;
    }
    if(pergunta){pergunta=false;tela('#mira');}
    $('#ok').textContent=d.rotulo||(config?'Gasto de PM':'Confirmar');
    $('#gear').hidden=!config;
    lista.hidden=!d.lista.length;
    lista.replaceChildren(new Option(d.etapa+' · selecionar na lista',''),...d.lista.map(([uid,nome])=>new Option(nome,uid)));
    $('strong').textContent=d.cm?d.extra:d.n+(d.extra?' · '+d.extra:'');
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
