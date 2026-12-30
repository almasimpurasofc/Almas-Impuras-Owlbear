import { vidaAjudante } from './ajudante.js';
import { AJUDANTE, DANCA, gastarLamina, laminas } from './terra.js';
import { dirigidos, emFuria } from './automaticos.js';
import { cmGaia,cmValida,estatisticas,impedimento,vincular,gravarInvocacao } from './espirito.js';
import { NATUREZA,alcances, exigeOpcao, validaOpcao, envolve, ELEM_ENVOLVER } from './opcoes-magia.js';
import { limite, perto, seletiva, alcance, alcance9 } from './limites.js';
import OBR, { buildPath, buildText, Command } from '@owlbear-rodeo/sdk';
import { conhecida, grupoDe, custoEscolha, temSegredo } from './escolhas.js';
import { META, novoId, fichaDe, podeEditar, pagina, aplica } from './comum.js';
import { tokenNaArea, conjuradorFora, rotuloForma, dist35, celulas, contornoCmd, blocoToken, saida, magiaDe } from './areas.js';
import { geoToken } from './geometria.js';
import { efeitoDe, EFX } from './efeitos.js';
import { foraDoDuelo } from './samurai.js';
import { disponiveis, rodadasEfeito, durDe, visual, nomeEfx, contextoDe } from './habilidades.js';
import { MIRA, canalMira } from './mira.js';
import { normaliza, usar as usarCriado, anotacao } from './criados.js';
import { PRANCHA_N, idPrancha, pranchaDe, aoLado } from './prancha.js';
import { ladoDe, ladoPadrao, setaPortal } from './portal.js';
import { dadosCusto, calcular } from './custo.js';
import { tecnica, lembrete, comTecnica } from './tecnicas.js';
const FERR_MIRA=MIRA+'/mapa';

const opcionais={'Olhar do Campeão':{k:'fraco',el:'Neutro'},'Segredo Viscoso':{k:'cura',el:'Criação'}};
const podeUsar=(f,n)=>n==='Olhar do Campeão'?f.app?.orig==='Campeão':n!=='Segredo Viscoso'||temSegredo(f,n);
const locais=['Espelho Negro','Invocar Espírito da Natureza I','Passo Nebuloso','Portal'];
const proprio=['Duplicatas de Sombra','Prancha Telúrica','Casca Rochosa','Dança das Lâminas','Escudo Pétreo','Golpe Veloz','Passos Leves','Transmutação Bestial I','Transmutação Bestial II'];
const coletivos=['Sombra Guia','Lanças de Terra','Troca de Portais','Guardião do Refúgio','Estrategista','Grito de Guerra','Fado','Equinócio'];
const ataque=/Ataque Furtivo|Estudar Alvo|Presa Jurada|Munições Rúnicas|Flechas Rúnicas|Indulgência e Julgamento|Ataque com Escudo|Inferioridade|Cura Acelerada|Passos do Vento|Precisão Elétrica|Segredo |Disparo |Tensionar|Dobra Mirada|Resposta Tática|Investida|Golpe Pesado|Impacto Elemental|Canalização Divina|Égide|Kiai|Kettō/;
function destino(e){
  if(tecnica(e.n))return tecnica(e.n).alvo?'alvo':'eu';
  if(e.n==='Olhar do Campeão')return 'alvo';
  if(e.n==='Segredo Viscoso')return 'grupo';
  if(seletiva(e.n))return 'grupo';
  if(['Segredo Perfumado','Segredo Frutífero','Segredo Frondoso'].includes(e.n))return 'eu';
  if(magiaDe(e.n))return magiaDe(e.n).f==='emanacao'?'eu':'area';
  if(locais.includes(e.n))return 'ponto';
  if(e.n==='Ataque Guiado')return 'guia';
  if(coletivos.includes(e.n))return 'grupo';
  if(e.c==='Magia')return proprio.includes(e.n)?'eu':'alvo';
  return ataque.test(e.n)?'alvo':'eu';
}
export function areaDe(n,origem,p,D){
  return areaConfigurada(n,origem,p,D);
}
export function areaConfigurada(n,origem,p,D,tamanho,op){
  return areaDaForma(magiaDe(n),origem,p,D,tamanho,op);
}
/* m = {f, t metros, l largura da reta}: magia do livro ou efeito criado */
export function areaDaForma(m,origem,p,D,tamanho,op){
  if(!m)return;
  if(m.alt&&op?.forma===m.alt.f)m={...m,...m.alt};   // Fissura II em cone
  const blk=blocoToken(origem,D),R=Math.max(1,Math.round((tamanho>0&&tamanho<=60?tamanho:m.t)/1.5));
  const area={f:m.f,R};
  if(m.f==='reta'&&m.l)area.W=Math.max(1,Math.round(m.l/1.5));   // Lufada de Vento: 3 m de largura
  if(m.f==='emanacao')area.blk=blk;
  else if(!p)return;
  else if(m.f==='quadrado')area.box=[Math.round(p.x/D-R/2),Math.round(p.y/D-R/2),R,R];
  else if(m.f==='circulo')area.o=[Math.round(p.x/D),Math.round(p.y/D)];
  else{
    area.ang=45*Math.round(Math.atan2(p.y/D-blk.y-blk.n/2,p.x/D-blk.x-blk.n/2)*4/Math.PI);
    area.o=saida(blk,area.ang);
    if(area.W>1){   // lado da largura extra: o lado da linha em que o jogador tocou
      // mesmo eixo de celulas(): linha mais horizontal → lado em y; mais vertical → lado em x
      const r=area.ang*Math.PI/180,cx=blk.x+blk.n/2,cy=blk.y+blk.n/2,dx=p.x/D-cx,dy=p.y/D-cy,mx=Math.abs(Math.cos(r))>=Math.abs(Math.sin(r))-1e-9;
      const lat=mx?dy-dx*Math.tan(r):dx-dy/Math.tan(r);
      area.lado=lat<0?-1:1;
    }
  }
  return area;
}
export function instalarMira(ctx){
  const canal=canalMira(), D=ctx.dpi;
  let s=null,fila=Promise.resolve();
  const agendar=fn=>fila=fila.then(fn).catch(e=>{console.warn(e);if(s)estado('Não foi possível concluir. Confira as permissões.');OBR.notification.show('Não foi possível concluir a seleção. Confira a cena e as permissões.','WARNING');});
  const visivel=t=>t && (t.visible || ctx.papel()==='GM') && ['CHARACTER','MOUNT','PROP'].includes(t.layer);
  const autorizado=t=>visivel(t)&&fichaDe(t)&&podeEditar(t,fichaDe(t),ctx.papel(),OBR.player.id);
  const ler=async id=>(await OBR.scene.items.getItems([id]))[0];
  /* Envolver Elemento sai com o elemento primordial do conjurador; só pergunta se ele não tiver um */
  const faltaOpcao=()=>{
    if(envolve(s.n)){
      const m=s.de&&fichaDe(s.de)?.mana?.[0];
      if(s.opAuto&&s.op?.mana!==m){s.op=null;s.opAuto=false;}   // trocou de conjurador
      if(!s.op){
        if(!s.de)return false;
        if(ELEM_ENVOLVER.includes(m)){s.op={mana:m};s.opAuto=true;}
      }
    }
    return exigeOpcao(s.n)&&!s.op;
  };
  const tamanho=()=>{const a=magiaDe(s.n);return !!a&&!a.al;};
  const sangue=()=>s.n==='Flecha de Sangue';
  const metrosMira=()=>s.criado?(s.tipo==='area'&&!['circulo','quadrado'].includes(s.criado.ar.f)?0:s.tipo==='eu'?0:s.criado.al):s.lamina?9:!tamanho()&&s.m || alcance(s.n) ||
    (sangue()?1.5:s.n===AJUDANTE?7.5:['Arremessar Rocha','Cacos de Gelo'].includes(s.n)?15:['Absorção Sanguínea','Bênção de Aqua','Deteriorar Ferimento','Espelho Negro','Estouro Gélido','Chão Escorregadio','Nuvem de Neblina'].includes(s.n)?9:0) || (s.n==='Fissura no Ar'?15:
    s.n==='Invocar Espírito da Natureza I'?6:s.n==='Retorno'&&s.op?.mesmaOrigem?9:0);
  /* arremesso da Prancha Telúrica: linha reta de 6 m a partir da posição do conjurador (livro novo), para o lado tocado */
  function areaPrancha(p){
    if(!p||!s.de)return;
    const d=D(),blk=blocoToken(s.de,d);
    const ang=45*Math.round(Math.atan2(p.y/d-blk.y-blk.n/2,p.x/d-blk.x-blk.n/2)*4/Math.PI);
    return {f:'reta',R:4,ang,o:saida(blk,ang)};
  }
  const areaAtual=()=>s.criado?areaDaForma(s.criado.ar,s.de,s.pontos[0],D()):s.prancha?areaPrancha(s.pontos[0]):areaConfigurada(s.n,s.de,s.pontos[0],D(),tamanho()?s.m:null,s.op);
  function config(){
    if(s.lamina||s.prancha)return null;
    const e=efeitoDe(s.n);
    if(e?.c!=='Magia')return null;
    const baseR=s.de&&e.cont?rodadasEfeito(fichaDe(s.de),e)||e.r:e.r;
    const baseM=tamanho()?(s.op?.forma==='cone'&&magiaDe(s.n).alt?'Cone '+magiaDe(s.n).alt.t:magiaDe(s.n).t)+' m':sangue()?'1,5 m da vítima':['Flecha Gélida','Volí Tyfónas'].includes(s.n)?'Arma':s.n==='Passo Nebuloso'?'6 m':alcances[s.n];
    return {r:s.r,m:s.m,baseR,baseM,tamanho:tamanho()};
  }
  const pontoPendente=()=>s.n==='Equinócio'&&!s.pontos.length;
  function centroValido(p){
    const metros=metrosMira();
    if(s.prancha||!metros||tamanho())return true;
    if(s.n==='Chão Escorregadio'||s.n==='Estouro Gélido'){
      const [x,y,w]=areaConfigurada(s.n,s.de,p,D()).box;
      return perto(blocoToken(s.de,D()),{x:x+Math.floor(w/2),y:y+Math.floor(w/2),n:1},metros);
    }
    if(s.tipo==='ponto'||s.tipo==='guia'){
      const alvo={x:Math.floor(p.x/D()),y:Math.floor(p.y/D()),n:1};
      if(s.n==='Portal'){
        const a=s.pontos[0];
        if(!a||a===p||s.pontos.length===2&&s.pontos[1]!==p)return true;
        return perto({x:Math.floor(a.x/D()),y:Math.floor(a.y/D()),n:1},alvo,metros);
      }
      return perto(blocoToken(s.de,D()),alvo,metros);
    }
    const x=Math.round(p.x/D()),y=Math.round(p.y/D());
    return perto(blocoToken(s.de,D()),{x:x-1,y:y-1,n:2},metros);
  }
  const dinamica=()=>s.n==='Kettō'||seletiva(s.n)||alcance(s.n)||s.n==='Guardião do Refúgio'||metrosMira()>0;
  const maximo=()=>s.criado?s.criado.qt:limite(s.n,fichaDe(s.de));
  function invalido(t,origem=s.alvos[0]) {
    if(s.n===NATUREZA){
      const erro=impedimento(t,s.de,ctx.papel(),OBR.player.id);
      if(erro)return erro;
    }
    if(!visivel(t)||s.n!==NATUREZA&&t.layer==='PROP'&&!fichaDe(t))return 'Escolha uma criatura visível.';
    if(s.n===AJUDANTE){
      if(t.id===s.de.id)return 'Escolha o token do ajudante, diferente do conjurador.';
      const pv=vidaAjudante(t);
      if(pv===null)return 'Ative a barra de PV do ajudante antes de escolhê-lo.';
      if(pv<=0)return 'O ajudante precisa ter PV acima de zero.';
    }
    if(s.n==='Kettō'&&(t.id===s.de.id||foraDoDuelo(fichaDe(t))))return 'Escolha outra criatura consciente.';
    if(s.lamina&&t.id===s.de.id)return 'Escolha outra criatura.';
    if(t.id===s.de.id && ['Guardião do Refúgio','Resposta Tática','Grito de Guerra'].includes(s.n))return 'Escolha outra criatura.';
    const metros=metrosMira();
    if(sangue()&&!origem)return '';
    if(metros&&!perto(blocoToken(sangue()?origem:s.de,D()),blocoToken(t,D()),metros))return 'Escolha uma criatura a até '+metros+' m.';
    if(seletiva(s.n)&&!tokenNaArea(s.casas,blocoToken(t,D())))return 'Escolha dentro da área.';
    return '';
  }
  function instrucao(){
    if(s.criado&&s.tipo==='grupo')return s.alvos.length+'/'+maximo()+' criaturas'+(metrosMira()?' · até '+metrosMira().toLocaleString('pt-BR')+' m':'')+'. Toque para alternar.';
    if(s.criado&&s.tipo==='alvo'&&!s.alvos.length)return 'Escolha uma criatura'+(metrosMira()?' a até '+metrosMira().toLocaleString('pt-BR')+' m':'')+'.';
    if(s.n===NATUREZA){
      if(s.alvos.length)return 'Ficha temporária em '+s.alvos[0].name+'. A original volta ao fim.';
      if(s.pontos.length)return 'Criar uma miniatura na casa selecionada.';
      return 'Toque numa casa livre ou em uma miniatura sua a até '+metrosMira()+' m.';
    }
    if(s.lamina)return 'Lâmina · corte a 1,5 m ou arremesso até 9 m.';
    if(s.prancha)return s.pergunta?'A prancha atingiu uma criatura?':(s.resumo?s.resumo+' · ':'')+'Toque na direção do arremesso (linha de 6 m). Cancelar estilhaça a prancha.';
    if(s.n===AJUDANTE)return 'Escolha o token do ajudante com PV acima de zero a até '+metrosMira().toLocaleString('pt-BR')+' m.';
    if(s.n==='Kettō')return 'Escolha um adversário que você possa ver.';
    if(!s.criado&&tecnica(s.n)){
      if(s.tipo==='alvo'&&!s.alvos.length)return 'Escolha a criatura'+(metrosMira()?' a até '+metrosMira().toLocaleString('pt-BR')+' m':'')+'.';
      return lembrete(s.n,contextoDe(fichaDe(s.de)||{})).split(' · ').slice(1).join(' · ');
    }
    if(s.n==='Sombra Guia')return s.alvos.length+'/3 criaturas a até 9 m. Aliado soma 1d4 num teste de d20; de inimigo, você subtrai.';
    if(s.n==='Duplicatas de Sombra')return 'Duas duplicatas. Se acertarem você: 1d6, e 3 ou mais atinge uma delas (4 ou mais com uma só).';
    if(s.n==='Armadura de Terra')return 'Toque · escolha uma criatura sem armadura.';
    if(sangue())return !s.alvos.length?'1/2 · Escolha a vítima do ataque.':s.alvos.length===1?'2/2 · A mesma vítima ou alvo a até '+metrosMira()+' m dela.':'Ataque → magia';
    if(s.n==='Segredo Viscoso')return 'Escolha 2 ou mais aliados afetados pela magia.';
    if(s.n==='Sede Carmesim')return 'Selecione a criatura viva que você atingiu.';
    if(s.n==='Absorção Sanguínea')return 'Selecione a criatura ferida por você.';
    if(s.tipo==='area'&&s.resumo)return s.resumo;
    if(s.n==='Troca de Portais')return s.alvos.length+'/2 criaturas voluntárias a até '+metrosMira()+' m.';
    if(s.n==='Lanças de Terra')return s.alvos.length+'/3 lanças · até '+metrosMira()+' m. Pode repetir o alvo.';
    if(pontoPendente())return 'Escolha o centro a até '+metrosMira()+' m. Depois, até 3 criaturas.';
    if(s.n==='Guardião do Refúgio')return maximo() ? 'SAB · '+s.alvos.length+'/'+maximo()+' outras criaturas. Toque para alternar.' : 'Sem alvos. Confira o modificador de Sabedoria na ficha.';
    if(seletiva(s.n))return s.alvos.length+'/3 escolhidas · '+s.resumo;
    if(alcance9(s.n))return (s.n==='Resposta Tática'?'1 aliado':s.alvos.length+' selecionados')+' · até 9 m';
  }
  function pronto(){
    if(!s.de||faltaOpcao()||s.editando)return false;
    if(pontoPendente()||s.alvos.length>maximo())return false;
    if(s.n===NATUREZA)return s.alvos.length+s.pontos.length===1;
    if(s.n===AJUDANTE)return s.alvos.length===1;
    if(sangue())return s.alvos.length===2;
    if(s.n==='Segredo Viscoso')return s.alvos.length>=2;
    if(s.tipo==='eu')return true;
    if(s.tipo==='guia')return !!s.pontos.length&&!!s.alvos.length;
    if(['ponto','area'].includes(s.tipo))return s.pontos.length===(s.n==='Portal'?2:1);
    return s.alvos.length>=(s.n==='Troca de Portais'?2:1);
  }
  function estado(aviso){
    const texto=!s.de?'Toque no conjurador que você controla.':
      instrucao()||(
      s.n==='Passo Nebuloso'?'Escolha uma casa livre e visível a até '+(s.m??6)+' m.':
      s.tipo==='eu'?'Confirme o efeito no próprio conjurador.':
      s.tipo==='area'?'Toque na área ou direção e confirme.':
      s.tipo==='ponto'?s.n==='Portal'?(s.pontos.length%2===0?'Entrada: ponha o dedo na casa e deslize para o lado da entrada.':'Saída: ponha o dedo na casa e deslize para o lado da saída.'):'Toque na casa de destino.':
      s.tipo==='guia'&&!s.pontos.length?'Escolha uma casa e depois uma criatura.':
      s.tipo==='grupo'?'Toque nos alvos. Repita para desmarcar.':'Toque no alvo e confirme.');
    const nomes=s.alvos.map(t=>t.name||'Alvo').join(', ');
    const selecionados=new Set(s.alvos.map(t=>t.id));
    const disponivel=t=>{
      if(!s.de)return autorizado(t);
      if(s.tipo==='eu'||!visivel(t))return false;
      if(s.n===NATUREZA)return !invalido(t);
      if(!dinamica()||pontoPendente()||s.tipo==='area'||s.tipo==='ponto')return true;
      return !invalido(t)&&(s.tipo!=='grupo'||s.alvos.length<maximo()||selecionados.has(t.id));
    };
    const lista=s.tokens.filter(disponivel).map(t=>[t.id,(selecionados.has(t.id)?'✓ ':'')+(t.name||'Sem nome')]);
    const ponto=pontoPendente()||['area','ponto'].includes(s.tipo)||s.tipo==='guia'&&!s.pontos.length;
    const etapa=!s.de?'Conjurador':s.n===NATUREZA?'Miniatura':s.n===AJUDANTE?'Token do ajudante':sangue()?(s.alvos.length?'Alvo da magia':'Vítima do ataque'):ponto?'Área centrada ou orientada pelo token':'Alvo';
    const cm=s.n===NATUREZA&&s.op?(s.cm??(s.de?cmGaia(fichaDe(s.de)):1)):null;
    const msg=aviso||(s.n===NATUREZA?texto:'')||[s.de?.name,dinamica()?texto:s.resumo||texto,nomes].filter(Boolean).join(' · ');
    const extra=[s.op?.acerto===true?'Acertou':s.op?.acerto===false?'Só disparo':'',s.op?.fase,s.op?.besta,s.op?.mana].filter(Boolean).join(' · ');
    const ajuste=[s.r!=null?(s.r?s.r+' rod.':'Instantânea'):'',s.m!=null?s.m+' m':''].filter(Boolean).join(' · ');
    if (!pronto()) s.custo=null;
    canal.postMessage({acao:'estado',cm,besta:cm?estatisticas({...s.op,cm}):null,pergunta:!!s.pergunta,rotulo:s.prancha?'Arremessar':'',custo:s.custo,saldo:s.saldo,aviso,modal:s.modal,id:s.id,n:s.n,pronto:pronto(),lista,etapa,extra,antes:faltaOpcao(),config:config(),msg:[ajuste,msg].filter(Boolean).join(' · ')});
  }
  const limpar=async()=>{if(s?.previa){await OBR.scene.local.deleteItems(s.previa);s.previa=null;s.resumo=null;}};
  async function mostrar(aviso){
    await limpar();
    if(s.de){
      if(s.pontos.some(p=>!centroValido(p))){
        s.pontos=[];s.alvos=[];
        aviso='Fora do alcance. Escolha de novo a até '+metrosMira()+' m.';
      }
      const d=D(),a=areaAtual();
      const cel=a?celulas(a):[],cmd=contornoCmd(cel,d),extras=[];
      if(dinamica()){
        s.tokens=await OBR.scene.items.getItems(visivel);
        s.casas=new Set(cel.map(c=>c.join(',')));
        const atuais=s.alvos.map(a=>s.tokens.find(t=>t.id===a.id));
        const validos=sangue()?(atuais[0]&&!invalido(atuais[0],null)?
          atuais.filter(t=>!invalido(t,atuais[0])):[]):atuais.filter(t=>!invalido(t)).slice(0,maximo());
        if(validos.length!==s.alvos.length)aviso='Seleção mudou. Confira os alvos antes de confirmar.';
        s.alvos=validos;
      }
      const marcados=new Set([s.de,...s.alvos.filter(t=>t.id!==s.de.id)]);
      if(cel.length){
        if(!dinamica())s.tokens=await OBR.scene.items.getItems(visivel);
        const casas=new Set(cel.map(c=>c.join(',')));
        const dentro=s.tokens.filter(t=>(t.layer!=='PROP'||fichaDe(t))&&tokenNaArea(casas,blocoToken(t,d)));
        const lado=t=>{const f=fichaDe(t);return f?(f.jog?.length?'pj':'npc'):'npc';};   // sem ficha conta como NPC
        const pega=t=>!s.criado||s.criado.quem==='todos'||(lado(t)===lado(s.de))===(s.criado.quem==='aliados');
        const atingidos=seletiva(s.n)?s.alvos:dentro.filter(t=>(t.id!==s.de.id||!conjuradorFora(a))&&pega(t));
        s.ids=atingidos.map(t=>t.id);
        s.atingidos=atingidos.length;
        for(const t of atingidos)if(t.id!==s.de.id)marcados.add(t);
        const forma=rotuloForma(a.f,a.R*1.5);
        const qtd=dentro.length+' na área · '+atingidos.length+(atingidos.length===1?' atingida':' atingidas');
        s.resumo=forma+' · '+qtd;
        const xs=cel.map(c=>c[0]),cx=(Math.min(...xs)+Math.max(...xs)+1)*d/2,y=Math.min(...cel.map(c=>c[1]))*d;
        [s.n+' · '+forma,qtd].forEach((txt,i)=>{
          const fs=d*(i?.21:.26),w=fs*Math.max(18,txt.length);
          extras.push(buildText().id(s.id+':info'+i).plainText(txt).textType('PLAIN').width(w).height(fs*1.45)
            .fontSize(fs).fontWeight(700).textAlign('CENTER').textAlignVertical('MIDDLE').padding(0)
            .fillColor(i?'#ffdf87':'#fff8ec').strokeColor('#150a07').strokeWidth(fs*.1)
            .position({x:cx-w/2,y:y-d*(i?.31:.65)}).layer('TEXT').locked(true).disableHit(true).build());
        });
      }
      const marcar=(x,y,r)=>{
        for(let i=0;i<32;i++)cmd.push([i?Command.LINE:Command.MOVE,x+r*Math.cos(i*Math.PI/16),y+r*Math.sin(i*Math.PI/16)]);
        cmd.push([Command.CLOSE]);
      };
      for(const t of marcados){const g=geoToken(t,d);marcar(g.cx,g.cy,g.r*1.04);}
      if(!a)for(const p of s.pontos)marcar(p.x,p.y,d*.4);
      if(s.n==='Portal')s.pontos.forEach((p,i)=>{const l=(s.arrasto?.i===i&&s.arrasto.lado)||s.lados?.[i];if(l)cmd.push(...setaPortal(p,l,i===1,d));});
      if(s.arrasto?.lado&&s.arrasto.i===s.pontos.length)cmd.push(...setaPortal(s.arrasto.c,s.arrasto.lado,s.arrasto.i===1,d));
      await OBR.scene.local.addItems([...extras,buildPath().id(s.id).name('Prévia · '+s.n).layer('TEXT').locked(true).disableHit(true)
        .commands(cmd).strokeColor('#ffdf87').strokeWidth(d*.035).fillColor('#f7be4a').fillOpacity(.15).build()]);
      s.previa=[s.id,...extras.map(t=>t.id)];
    }
    estado(aviso);
  }
  async function fechar(restaurar=true){
    if(!s)return;
    if(s.prancha&&!s.lancada)await estilhacarPrancha(s).catch(console.warn);
    else if(s.prancha&&s.pergunta)return respostaPrancha(false);
    const {antes,modo,ferramenta,modal}=s;
    await limpar().catch(console.warn);
    s=null;
    await (modal?OBR.modal:OBR.popover).close(MIRA).catch(console.warn);
    if(ferramenta){
      if(restaurar&&antes&&antes!==FERR_MIRA){
        await OBR.tool.activateTool(antes).catch(console.warn);
        if(modo&&modo!==MIRA)await OBR.tool.activateMode(antes,modo).catch(console.warn);
      }
      await OBR.tool.remove(FERR_MIRA).catch(console.warn);
    }
  }
  async function iniciar(d){
    const criado=d.criado&&normaliza(d.criado);
    if(!criado&&!efeitoDe(d.n)&&!d.hab&&!Object.hasOwn(opcionais,d.n))return;
    if(s)await fechar();
    const hab=!criado&&d.n==='Kettō'?'ketto':d.hab||'';
    const t=d.origem?await ler(d.origem):null;
    if(d.origem&&!autorizado(t))return OBR.notification.show('Escolha uma ficha que você controla.','WARNING');
    // o ✦ impede que o nome livre de um efeito criado ative regras de uma magia do livro
    const e=criado?{n:'✦ '+criado.n,c:'Criado'}:efeitoDe(d.n)||{n:d.n,c:'Classe'};
    const tokens=await OBR.scene.items.getItems(visivel);
    s={id:novoId(),n:e.n,hab,tipo:destino(e),de:t,alvos:[],pontos:[],tokens};
    if(criado)Object.assign(s,{criado,tipo:criado.alvo==='area'?(criado.ar.f==='emanacao'?'eu':'area'):criado.qt>1?'grupo':'alvo'});
    if(d.lamina){
      const saldo=e.n===DANCA&&t&&laminas(fichaDe(t).efx?.find(x=>x.id===d.lamina));
      if(!saldo){s=null;return OBR.notification.show('Esta dança já terminou.','WARNING');}
      Object.assign(s,{lamina:d.lamina,saldoLaminas:saldo,tipo:'alvo'});
    }
    if(d.prancha){
      if(e.n!==PRANCHA_N||!t||!pranchaDe(fichaDe(t),d.prancha)){s=null;return OBR.notification.show('Esta prancha já se desfez.','WARNING');}
      const [placa]=await OBR.scene.items.getItems([idPrancha(t.id,d.prancha)]);
      Object.assign(s,{prancha:d.prancha,tipo:'area',placa:placa?{x:placa.position.x,y:placa.position.y}:aoLado(t,D())});
    }
    const painel={id:MIRA,url:pagina('conjurar.html?id='+s.id),width:286,height:182};
    // A lista funciona ainda que o cliente não consiga ativar a ferramenta.
    try {
      await OBR.popover.open({...painel,anchorReference:'POSITION',anchorPosition:{left:10,top:64},
        transformOrigin:{horizontal:'LEFT',vertical:'TOP'},disableClickAway:true,hidePaper:true});
    } catch {
      s.modal=true;
      await OBR.modal.open(e.c==='Magia'?{...painel,height:380}:painel);
    }
    if(!s.modal)try {
      s.antes=await OBR.tool.getActiveTool();
      s.modo=await OBR.tool.getActiveToolMode().catch(()=>null);
      await OBR.tool.create({id:FERR_MIRA,icons:[{icon:pagina('acao/area.svg'),label:'Escolher alvo'}],defaultMode:MIRA});
      s.ferramenta=true;
      await OBR.tool.activateTool(FERR_MIRA);
    }catch(err){
      console.warn(err);
      OBR.notification.show('Use a lista de criaturas para escolher o conjurador e os alvos.','WARNING');
    }
    await mostrar();
  }
  async function toque(ev){
    if(!s||s.custo||s.pergunta||faltaOpcao()||s.editando)return;
    const id=visivel(ev.target)?ev.target.id:ev.target?.attachedTo||ev.target?.id;
    let t=id?await ler(id):null;
    if(!visivel(t)&&ev.pointerPosition){
      // O toque em token bloqueado pode vir sem event.target.
      const p=ev.pointerPosition;
      const itens=await OBR.scene.items.getItems(visivel);
      t=itens.filter(i=>{
        const g=geoToken(i,D());
        return Math.hypot(p.x-g.cx,p.y-g.cy)<=g.r;
      }).sort((a,b)=>b.zIndex-a.zIndex)[0];
    }
    if(!s.de){
      if(!autorizado(t))return estado('Toque num token com ficha que você possa editar.');
      s.de=t;
    }else if(s.n===NATUREZA&&visivel(t)){
      const erro=invalido(t);
      if(erro){s.pontos=[];s.alvos=[];return mostrar(erro);}
      s.alvos=[t];s.pontos=[];
    }else if(pontoPendente()||['ponto','area'].includes(s.tipo)||s.tipo==='guia'&&!s.pontos.length){
      const p=ev.pointerPosition;
      if(!centroValido(p))return estado('Escolha um ponto a até '+metrosMira()+' m.');
      if(s.n===NATUREZA)s.alvos=[];
      if(s.n!=='Portal'||s.pontos.length===2){s.pontos=[];s.lados=[];}
      s.pontos.push(s.tipo==='area'||pontoPendente()?p:{x:(Math.floor(p.x/D())+.5)*D(),y:(Math.floor(p.y/D())+.5)*D()});
      if(s.n==='Portal'){   // lado escolhido deslizando o dedo; sem deslize, o padrão
        const i=s.pontos.length-1,c=s.pontos[i],g=geoToken(s.de,D());
        s.lados=(s.lados||[]).slice(0,i);
        s.lados[i]=ev.lado||ladoPadrao(i,c,{x:g.cx,y:g.cy},s.lados);
      }
    }else if(s.tipo!=='eu'){
      if(!visivel(t))return estado('Toque em uma criatura visível.');
      if(dinamica()&&invalido(t))return estado(invalido(t));
      if(t.id===s.de.id && (['Presa Jurada','Olhar do Campeão'].includes(s.n)||!s.criado&&tecnica(s.n)))return estado('Escolha outra criatura.');
      if(sangue()){
        if(!s.alvos.length)s.alvos.push(t);
        else s.alvos[1]=t;
      }else if(s.n==='Lanças de Terra'){
        if(s.alvos.length===maximo())return estado('As três lanças já têm alvo. Use Voltar para trocar.');
        s.alvos.push(t);
      }else if(s.tipo==='grupo'){
        if(s.alvos.some(x=>x.id===t.id))s.alvos=s.alvos.filter(x=>x.id!==t.id);
        else if(s.alvos.length<maximo())s.alvos.push(t);
        else return estado('Limite de '+maximo()+' atingido. Desmarque um alvo para trocar.');
      }else s.alvos=[t];
    }
    await mostrar();
  }
  async function usarLamina(de){
    const alvo=s.alvos[0],id=s.lamina;
    let evento;
    await OBR.scene.items.updateItems([de.id],itens=>{
      const atual=itens[0];
      if(!autorizado(atual))return;
      const f=fichaDe(atual),efx=gastarLamina(f,id,s.saldoLaminas);
      if(!efx)return;
      const corte=perto(blocoToken(atual,D()),blocoToken(alvo,D()),1.5);
      aplica(f,{efx},DANCA+' · '+(corte?'corte':'arremesso')+' · '+(s.saldoLaminas-1)+'/3',OBR.player.id);
      atual.metadata[META]=f;
      evento={n:DANCA,tok:de.id,mira:true,alvos:[alvo.id],lamina:true,corte};
    });
    try{
      if(!evento)return OBR.notification.show('O saldo de lâminas mudou. Abra o painel novamente.','WARNING');
      await OBR.broadcast.sendMessage(EFX,evento,{destination:'ALL'});
    }finally{await fechar();}
  }
  /* Prancha: arremesso confirmado → voa até o fim da linha e pergunta se atingiu alguém */
  async function lancarPrancha(de){
    const d=D(),a=areaPrancha(s.pontos[0]),cel=a?celulas(a):[];
    if(!cel.length)return estado('Toque na direção do arremesso.');
    const dist=([i,j])=>Math.hypot(i+.5-a.o[0],j+.5-a.o[1]);
    const ult=cel.reduce((m,c)=>dist(c)>dist(m)?c:m,cel[0]);
    const fim={x:(ult[0]+.5)*d,y:(ult[1]+.5)*d},id=s.prancha;
    let ok=false;
    await OBR.scene.items.updateItems([de.id],itens=>{
      const atual=itens[0],f=fichaDe(atual);
      if(!autorizado(atual)||!pranchaDe(f,id))return;
      aplica(f,{efx:f.efx.map(e=>e.id===id?{...e,solta:fim,voando:true}:e)},PRANCHA_N+' · arremesso',OBR.player.id);
      atual.metadata[META]=f;ok=true;
    });
    if(!ok){await fechar();return OBR.notification.show('Esta prancha já se desfez.','WARNING');}
    s.lancada=true;s.pergunta={fim};
    await limpar();
    OBR.broadcast.sendMessage(EFX,{n:PRANCHA_N,tok:de.id,mira:true,el:'Terra',fase:'voo',pontos:[s.placa,fim]},{destination:'ALL'}).catch(console.warn);
    estado();
  }
  /* atingiu: estilhaça no fim da linha e o efeito acaba; não: a placa fica parada onde caiu (0.24.5) */
  async function respostaPrancha(sim){
    const {fim}=s.pergunta,id=s.prancha,tok=s.de.id;
    await OBR.scene.items.updateItems([tok],itens=>{
      const atual=itens[0],f=fichaDe(atual);
      if(!f||!pranchaDe(f,id))return;
      const efx=sim?f.efx.filter(e=>e.id!==id):f.efx.map(e=>e.id===id?(({voando,...r})=>r)(e):e);
      aplica(f,{efx},PRANCHA_N+(sim?' · estilhaçou':' · no campo'),OBR.player.id);
      atual.metadata[META]=f;
    }).catch(console.warn);
    if(sim)OBR.broadcast.sendMessage(EFX,{n:PRANCHA_N,tok,mira:true,el:'Terra',fase:'estilhaca',pontos:[fim]},{destination:'ALL'}).catch(console.warn);
    s.prancha=null;
    await fechar();
  }
  /* cancelar antes do arremesso: a placa se estilhaça onde estiver */
  async function estilhacarPrancha(atual){
    const id=atual.prancha,tok=atual.de?.id;
    if(!id||!tok)return;
    const [placa]=await OBR.scene.items.getItems([idPrancha(tok,id)]).catch(()=>[]);
    const onde=placa?{x:placa.position.x,y:placa.position.y}:atual.placa;
    let ok=false;
    await OBR.scene.items.updateItems([tok],itens=>{
      const t=itens[0],f=fichaDe(t);
      if(!f||!pranchaDe(f,id))return;
      aplica(f,{efx:f.efx.filter(e=>e.id!==id)},PRANCHA_N+' · estilhaçou',OBR.player.id);
      t.metadata[META]=f;ok=true;
    }).catch(console.warn);
    if(ok&&onde)OBR.broadcast.sendMessage(EFX,{n:PRANCHA_N,tok,mira:true,el:'Terra',fase:'estilhaca',pontos:[onde]},{destination:'ALL'}).catch(console.warn);
  }
  /* efeito criado em criaturas ou numa área: custo e duração em quem usou; os alvos recebem por beneficiarios.js */
  async function confirmarCriado(de,alvos){
    const p=s.criado;
    s.de=de;
    await mostrar();   // conta de novo quem está na área
    const area=areaAtual()||null, ids=(area?s.ids||[]:alvos).slice(0,64), u=usarCriado(p,{alvos:ids,area});
    let erro='',ok=false,x='',mana=[];
    await OBR.scene.items.updateItems([de.id],itens=>{
      const atual=itens[0];
      if(!autorizado(atual))return;
      const f=fichaDe(atual);
      let r;
      try{r=u.mudar(f);}catch(e){erro=e.message;return;}
      x=anotacao(p,f);mana=f.mana;
      const txt=x||u.texto;
      if(Object.keys(r).length)aplica(f,r,txt,OBR.player.id);
      else f.hist=[{t:Date.now(),u:OBR.player.id,txt,m:[]},...(f.hist||[])].slice(0,15);
      atual.metadata[META]=f;ok=true;
    });
    if(!ok)return estado(erro||'Sem permissão para usar este efeito.');
    try{
      if(p.k)await OBR.broadcast.sendMessage(EFX,{criado:true,tok:de.id,k:p.k,el:p.el,n:p.n,mana,alvos:ids,area},{destination:'ALL'});
      if(x)OBR.notification.show(x);
    }catch(e){OBR.notification.show('Falha ao transmitir a animação. O custo já foi pago.','WARNING');}
    finally{await fechar();}
  }
  async function confirmar(pagamento){
    if (!!s.custo !== !!pagamento) return;
    if(!pronto())return estado();
    const de=await ler(s.de.id);
    if(!autorizado(de))return fechar();
    if(dinamica()){
      s.de=de;
      const antes=s.alvos.length;
      await mostrar();
      if(antes!==s.alvos.length||!pronto()){s.custo=null;return estado('Confira os alvos antes de confirmar.');}
    }
    const alvos=s.alvos.map(t=>t.id);
    if(alvos.length){
      const atuais=await OBR.scene.items.getItems([...new Set(alvos)]);
      if(s.n===AJUDANTE&&invalido(atuais[0])){
        s.alvos=[];s.custo=null;
        return mostrar('O ajudante ficou indisponível. Escolha outro token.');
      }
      if(alvos.some(id=>!atuais.some(t=>t.id===id&&visivel(t)))){
        s.custo=null;
        return estado('Alvo indisponível. Volte e selecione novamente.');
      }
    }
    if(s.lamina)return usarLamina(de);
    if(s.prancha)return lancarPrancha(de);
    if(s.criado)return confirmarCriado(de,alvos);
    const f=fichaDe(de), h=s.hab&&disponiveis(f).find(x=>x.id===s.hab);
    const grupo=grupoDe(s.n);
    if(!conhecida(f,s.n)||(grupo&&f.app&&!f.app.monstro&&h?.id!==grupo))return estado('Escolha essa habilidade no app da Ficha e sincronize o token.');
    if(s.hab&&!h)return estado('Esta habilidade não está mais disponível.');
    if(!podeUsar(f,s.n))return estado('Habilidade indisponível na ficha.');
    const e=efeitoDe(s.n)||{n:s.n,...(opcionais[s.n]||visual(f,h))};
    if(emFuria(f)&&/concentração/i.test(e.d||''))return estado('Fúria impede concentração.');
    s.de=de;
    const pontos=s.pontos, area=areaAtual();
    if(s.n==='Kettō'&&(h?.id!=='ketto'||foraDoDuelo(f)||alvos.length!==1||alvos[0]===de.id))
      return estado('Kettō exige um Samurai consciente de nível 3 ou superior e um adversário.');
    const r=s.n==='Kettō'||s.n==='Segredo Viscoso'?0:opcionais[s.n]?1:s.r??(e.n==='Presa Jurada'?0:(h&&durDe(f,h))||(e.cont?(rodadasEfeito(f,e)||e.r||0):0));
    const efeito={id:novoId(),n:e.n,k:e.k,el:e.el,r,alvos,pontos,area,hab:s.hab};
    if(e.n==='Portal'&&s.lados?.length===2)efeito.lados=s.lados.slice(0,2);
    if(opcionais[s.n]||(h&&Object.hasOwn(dirigidos,e.n))||tecnica(e.n)?.dir)efeito.dirigido=true;
    if(e.n==='Ataque Sangrento')efeito.sangra=tecnica(e.n).sangra(contextoDe(f));
    if(e.n==='Ataque Lacerante')efeito.sangra=s.op?.dados||1;
    if(e.n==='Duplicatas de Sombra')efeito.duplicatas=2;
    if(e.n===DANCA)efeito.laminas=3;
    if(sangue()){efeito.ferido=alvos[0];efeito.alvos=[alvos[1]];}
    if(e.n==='Deteriorar Ferimento'||e.n===PRANCHA_N)efeito.por=OBR.player.id;
    if(s.op){
      Object.assign(efeito,s.op);
      if(s.op.fase)efeito.el=s.op.fase==='Dia'?'Luz':'Trevas';
      if(s.op.mana)efeito.el=s.op.mana;
    }
    if(s.m!=null)efeito[tamanho()?'tamanho':'alcance']=s.m;
    const permanente=e.n==='Kettō'||(s.r!=null?r>0:e.cont||r>0);
    const invoca=e.n===NATUREZA&&permanente;
    if(invoca)Object.assign(efeito,{cm:s.cm??cmGaia(f),miniatura:!!alvos.length,espirito:alvos[0]});
    const passo=e.n==='Passo Nebuloso',troca=e.n==='Troca de Portais';
    const magia=e.c==='Magia';
    if(magia){
      s.saldo=Number(f.pm);
      const custo=dadosCusto(e,f,s.op);
      if(!pagamento || pagamento.referencia!==JSON.stringify(custo) || JSON.stringify(custo)!==JSON.stringify(s.custo)){
        s.custo=custo;
        return estado(pagamento?'O foco ou a mana mudou. Confira o custo.':'');
      }
    }
    if(magia||permanente||h||passo||troca){
      let ok=false,erro='',validandoDestino=false;
      const d=D(),ids=troca?[...new Set([de.id,...alvos])]:[de.id];
      const ocupantes=passo||troca?await OBR.scene.items.getItems(i=>['CHARACTER','MOUNT'].includes(i.layer)||!!fichaDe(i)):[];
      const atualizar=itens=>{
        const t=itens.find(i=>i.id===de.id);
        if(!autorizado(t))return;
        const atual=fichaDe(t),mudancas={};
        if(magia){
          const saldo=Number(atual.pm);
          s.saldo=saldo;
          const custo=dadosCusto(e,atual,s.op), referencia=JSON.stringify(custo);
          if(pagamento.referencia!==referencia||referencia!==JSON.stringify(s.custo)){
            s.custo=custo;erro='O foco ou a mana mudou. Confira o custo.';return;
          }
          const gasto=calcular(custo,pagamento.ajuste,pagamento.manual);
          if(!gasto){erro='Confira o elemento e o ajuste.';return;}
          if(!Number.isFinite(saldo)||saldo<gasto.final){erro='PM insuficientes para lançar a magia.';return;}
          mudancas.pm=saldo-gasto.final;
        }
        if(h){
          if(!conhecida(atual,e.n)||!disponiveis(atual).some(a=>a.id===h.id))return;
          const recurso=atual.rec?.find(b=>b.hab===h.id);
          const gasto=custoEscolha(e.n);
          if(!recurso||recurso.v<gasto)return;
          mudancas.rec=atual.rec.map(b=>b===recurso?{...b,v:b.v-gasto,ajuste:(b.ajuste||0)+1}:b);
        }
        if(invoca){
          const alvo=itens.find(i=>i.id===efeito.espirito);
          if(efeito.miniatura){
            erro=invalido(alvo);
            if(erro)return;
          }
          vincular(alvo,t,efeito,atual);
        }
        if(permanente){
          const lista=(atual.efx||[]).filter(x=>x.n!==e.n||(!efeito.dirigido&&!['Kettō','Presa Jurada',DANCA,AJUDANTE].includes(e.n)));
          mudancas.efx=tecnica(e.n)?.dir?comTecnica(atual.efx,efeito):[...lista,efeito];
        }
        if(passo||troca){
          validandoDestino=true;
          const mover=troca?alvos.map(id=>itens.find(i=>i.id===id)):[t];
          if(mover.some(i=>!visivel(i)||i.layer==='PROP'&&!fichaDe(i)||ctx.papel()!=='GM'&&(i.locked||!podeEditar(i,fichaDe(i),ctx.papel(),OBR.player.id)))){
            erro='Sem controle dos tokens. Peça ao mestre para realizar a ação.';return;
          }
          const origem=blocoToken(t,d),centros=mover.map(i=>geoToken(i,d));
          const destinos=troca?centros.slice().reverse():[{cx:pontos[0].x,cy:pontos[0].y}];
          const ocupados=ocupantes.filter(i=>!mover.some(m=>m.id===i.id)).map(i=>blocoToken(i,d));
          const posicoes=[];
          for(const [k,i] of mover.entries()){
            const g=centros[k],alvo=destinos[k];
            const position={x:i.position.x+alvo.cx-g.cx,y:i.position.y+alvo.cy-g.cy};
            const casa=blocoToken({...i,position},d);
            const b=troca?blocoToken(i,d):casa;
            const delta=e=>Math.max(0,b[e]-origem[e]-origem.n+1,origem[e]-b[e]-b.n+1);
            if(dist35(delta('x'),delta('y'))>(s.m??6)/1.5){erro='Fora do alcance de '+(s.m??6)+' m.';return;}
            if(ocupados.some(o=>o.x<casa.x+casa.n&&casa.x<o.x+o.n&&o.y<casa.y+casa.n&&casa.y<o.y+o.n)){
              erro='Destino ocupado. Escolha outra casa.';return;
            }
            ocupados.push(casa);posicoes.push(position);
          }
          if(passo)efeito.pontos=[{x:centros[0].cx,y:centros[0].cy},pontos[0]];
          mover.forEach((i,k)=>i.position=posicoes[k]);
        }
        if(magia||permanente||h){aplica(atual,mudancas,magia?e.n+' · −'+(atual.pm-mudancas.pm)+' PM':e.n,OBR.player.id);t.metadata[META]=atual;}
        ok=true;
        return true;
      };
      if(invoca){
        const gasto=calcular(s.custo,pagamento.ajuste,pagamento.manual);
        if(!gasto||!Number.isFinite(s.saldo)||s.saldo<gasto.final)return estado('Confira o gasto e o saldo de PM.');
        const falha=await gravarInvocacao(OBR,de,efeito,d,atualizar);
        if(falha&&!ok){
          s.custo=null;s.pontos=[];s.alvos=[];
          return mostrar(erro||falha);
        }
      }else await OBR.scene.items.updateItems(ids,itens=>{atualizar(itens);});
      if(!ok && validandoDestino)s.custo=null;
      if(!ok)return estado(erro||'Sem usos disponíveis ou sem permissão. Cancele a seleção.');
    }
    // Uma falha na entrega do visual nunca deve oferecer um segundo débito.
    try { await OBR.broadcast.sendMessage(EFX,{...efeito,tok:de.id,mira:true},{destination:'ALL'}); }
    catch { await OBR.notification.show('Falha ao transmitir a animação. Confira os usos antes de repetir.','WARNING'); }
    finally {
      // só anotação: o 1d4 é rolado pelo jogador e os PV temporários são lançados à mão (pedido do dono, 0.34.1)
      if(s?.n==='Segredo Viscoso')OBR.notification.show('Segredo Viscoso: 1d4 de PV temporários para cada aliado escolhido.');
      const nota=s&&!s.criado&&tecnica(s.n)&&lembrete(s.n,contextoDe(f));
      if(nota)OBR.notification.show(nota);
      const vicoso=magia&&temSegredo(f,'Segredo Viscoso')&&(alvos.length>=2||area&&s.atingidos>=2);
      await fechar();
      if(vicoso)await iniciar({n:'Segredo Viscoso',origem:de.id});
    }
  }
  canal.onmessage=({data:d})=>agendar(async()=>{
    if(d.acao==='iniciar')return iniciar(d);
    if(!s||s.id!==d.id)return;
    if(s.custo){
      if(d.acao==='pagar')return confirmar(d);
      if(d.acao==='voltar'){s.custo=null;return mostrar();}
      if(d.acao==='sair')return fechar();
      return estado();
    }
    if(s.pergunta){
      if(d.acao==='atingiu')return respostaPrancha(!!d.sim);
      if(d.acao==='sair')return respostaPrancha(false);
      return estado();
    }
    if(d.acao==='opcao'&&faltaOpcao()){
      s.op=validaOpcao(s.n,d.op);
      return mostrar();
    }
    if(d.acao==='cm'&&s.n===NATUREZA&&cmValida(d.cm)){s.cm=d.cm;return estado();}
    if(d.acao==='editar'&&config()){s.editando=true;return;}
    if(d.acao==='fechar'){s.editando=false;return estado();}
    if(d.acao==='ajustar'&&config()){
      s.editando=false;
      if(d.r!==null&&(!Number.isInteger(d.r)||d.r<0||d.r>99999))return estado('Duração inválida.');
      if(d.m!==null&&(!Number.isFinite(d.m)||d.m<=0||d.m>(tamanho()?60:9999)))return estado('Alcance inválido.');
      s.r=d.r;
      s.m=d.m&&tamanho()?Math.max(1,Math.round(d.m/1.5))*1.5:d.m;
      if(proprio.includes(s.n)){
        s.tipo=s.m?'alvo':'eu';
        if(!s.m)s.alvos=[];
      }
      return mostrar();
    }
    if(d.acao==='escolher'){
      const t=await ler(d.token);
      if(!visivel(t))return estado('Token indisponível. Escolha outro.');
      const g=geoToken(t,D());
      return toque({target:t,pointerPosition:{x:g.cx,y:g.cy}});
    }
    if(d.acao==='sair')return fechar();
    if(d.acao==='ok')return confirmar();
    if(d.acao==='voltar'){
      if(s.alvos.length)s.alvos.pop();
      else if(s.pontos.length){s.pontos.pop();s.lados=(s.lados||[]).slice(0,s.pontos.length);}
      else if(exigeOpcao(s.n)&&s.op)s.op=null;
      else if(!s.hab&&!s.lamina&&!s.prancha&&!s.criado)s.de=null;
      await mostrar();
    }else estado();
  });
  // Atualize a contagem se alguém mover uma criatura antes da confirmação.
  let pendente=false;
  OBR.scene.items.onChange(itens=>{
    if(s?.custo){
      const de=itens.find(i=>i.id===s.de.id);
      if(!autorizado(de))return agendar(()=>fechar());
      if(s.n===AJUDANTE){
        s.de=de;
        const alvo=itens.find(i=>i.id===s.alvos[0]?.id);
        if(invalido(alvo)){
          const atual=s;
          s.custo=null;s.alvos=[];
          return agendar(()=>s===atual&&mostrar('O ajudante ficou indisponível. Escolha outro token.'));
        }
      }
      const f=fichaDe(de),saldo=Number(f.pm),custo=dadosCusto(efeitoDe(s.n),f,s.op);
      const mudou=JSON.stringify(custo)!==JSON.stringify(s.custo);
      if(mudou||s.saldo!==saldo){
        s.saldo=saldo;s.custo=custo;
        estado(mudou?'O foco ou a mana mudou. Confira o custo.':'');
      }
      return;
    }
    if(!s?.de||(!s.resumo&&!dinamica())||pendente)return;
    pendente=true;
    const atual=s;
    agendar(async()=>{
      pendente=false;
      if(s!==atual||!s.de)return;
      const de=await ler(s.de.id);
      if(!autorizado(de))return fechar();
      s.de=de;
      await mostrar();
    });
  });
  OBR.scene.onReadyChange(()=>agendar(()=>fechar(false)));
  return OBR.tool.createMode({id:MIRA,icons:[{icon:pagina('acao/area.svg'),label:'Confirmar conjuração',filter:{activeTools:[FERR_MIRA]}}],cursors:[{cursor:'crosshair'}],
    onToolClick(c,e){agendar(()=>toque(e));return false;},
    /* Portal: o dedo na casa e o deslize para o lado da entrada (ou da saída); a seta acompanha o dedo */
    onToolDragStart(c,e){
      if(!s?.de||s.n!=='Portal'||s.custo||!e.pointerPosition)return;
      const p=e.pointerPosition,d=D();
      s.arrasto={p,c:{x:(Math.floor(p.x/d)+.5)*d,y:(Math.floor(p.y/d)+.5)*d},i:s.pontos.length===2?0:s.pontos.length,lado:null};
    },
    onToolDragMove(c,e){
      const a=s?.arrasto;if(!a||!e.pointerPosition)return;
      const dx=e.pointerPosition.x-a.p.x,dy=e.pointerPosition.y-a.p.y;
      const lado=Math.hypot(dx,dy)>D()*.25?ladoDe(dx,dy):null;
      if(String(lado)!==String(a.lado)){a.lado=lado;const atual=s;agendar(()=>s===atual&&s.arrasto===a&&mostrar());}
    },
    onToolDragEnd(c,e){
      const a=s?.arrasto;if(!a)return;
      s.arrasto=null;
      agendar(()=>toque({pointerPosition:a.p,lado:a.lado}));
    },
    onToolDragCancel(){if(s?.arrasto){s.arrasto=null;agendar(()=>s&&mostrar());}},
    onDeactivate(){const atual=s;agendar(()=>s===atual&&fechar(false));},
    onKeyDown(c,e){if(e.key==='Escape')agendar(()=>fechar());if(e.key==='Enter')agendar(()=>s&&confirmar());}
  });
}
