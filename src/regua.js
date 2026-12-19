import OBR, { Command, buildPath, buildText } from '@owlbear-rodeo/sdk';
import { ID } from './comum.js';
import { extraTerreno } from './terreno.js';
import { dist35 } from './areas.js';
import { depois } from './relogio.js';

const ferramenta = ID + '/regua', modo = ferramenta + '/metros';
export const metrosVoo = q => String(q * 1.5).replace('.', ',') + ' m';
export const altura = f => Math.max(0, Math.round(Number(f?.alturaQ) || 0));

// Menor intervalo entre quadrados ocupados. Não medir a partir do centro de um gigante.
function eixo(a,b,k) {
  const i = Math.max(a[k], Math.min(b[k],a[k]+a.n-1));
  return [i, Math.max(b[k], Math.min(i,b[k]+b.n-1))];
}
export function medir(a,b,mapa,tamanho=1) {
  const [x,u] = eixo(a,b,'x'), [y,v] = eixo(a,b,'y');
  const dz = b.z - a.z;
  // Em três eixos, um passo com movimento simultâneo em dois ou três eixos é uma diagonal.
  const [maior,menor] = [Math.abs(u-x),Math.abs(v-y),Math.abs(dz)].sort((p,q)=>q-p);
  const distancia = dist35(maior,menor);
  const m={ x,y,u,v,distancia,custo:distancia+Math.max(0,dz) };
  m.custo+=extraTerreno(m,a,b,mapa,tamanho);
  return m;
}

function desenho({distancia,custo},D,{x:X,y:Y},{x:U,y:V},prefixo=modo) {
  const valor = metrosVoo(distancia) + (custo>distancia ? '  ·  Custo ' + metrosVoo(custo) : '');
  const M=Command.MOVE,L=Command.LINE;
  const traço=[[M,X,Y],[L,U,V]], r=D*.075;
  for(const [a,b] of [[X,Y],[U,V]]) traço.push([M,a-r,b],[L,a,b-r],[L,a+r,b],[L,a,b+r],[Command.CLOSE]);
  const base=(b,k)=>b.id(prefixo+k).name('Régua · Almas Impuras').layer('TEXT').locked(true).disableHit(true).disableAutoZIndex(true);
  const linha=(k,w,cor,z)=>base(buildPath(),k).commands(traço).strokeWidth(w*D).strokeColor(cor).fillColor(cor).zIndex(z).build();
  const fs=D*.26,w=fs*(valor.length*.60+1),h=fs*1.55;
  const cx=(X+U)/2,cy=(Y+V)/2-D*.38;
  const fundo=base(buildPath(),'/placa').position({x:cx,y:cy}).commands([[M,-w/2,0],[L,-w/2+r,-h/2],[L,w/2-r,-h/2],[L,w/2,0],[L,w/2-r,h/2],[L,-w/2+r,h/2],[Command.CLOSE]])
    .fillColor('#300c17').strokeColor('#e6bf72').strokeWidth(.018*D).zIndex(102).build();
  const texto=base(buildText(),'/valor').position({x:cx-w/2,y:cy-h/2}).plainText(valor).textType('PLAIN').fontWeight(700).fontSize(fs)
    .textAlign('CENTER').textAlignVertical('MIDDLE').padding(0).width(w).height(h).fillColor('#fff2c4').zIndex(103).build();
  return [linha('/borda',.085,'#300c17',100),linha('/fio',.038,'#ffd883',101),fundo,texto];
}

// Cada conexão tem seu próprio desenho temporário e sua própria fila.
const assina=i=>JSON.stringify([i.position,i.commands||i.text?.plainText,i.text?.width]);
function renderizador() {
  let fila,ocupado=false,ids=[],feitos=new Map();
  // Agrupa movimentos rápidos sem acumular chamadas ao SDK.
  return async function mostra(itens) {
    fila=itens;
    if(ocupado)return;
    ocupado=true;
    try {
      while(fila!==undefined){
        const prox=fila; fila=undefined;
        if(!prox){
          if(ids.length)await OBR.scene.local.deleteItems(ids);
          ids=[];feitos.clear();
        }else if(!ids.length){
          await OBR.scene.local.addItems(prox);
          ids=prox.map(i=>i.id);
          feitos=new Map(prox.map(i=>[i.id,assina(i)]));
        }else{
          // Só os itens que mudaram vão ao SDK; o texto e a placa só quando o valor muda.
          const mudou=prox.filter(i=>feitos.get(i.id)!==assina(i));
          if(!mudou.length)continue;
          const por=new Map(mudou.map(i=>[i.id,i]));
          mudou.forEach(i=>feitos.set(i.id,assina(i)));
          await OBR.scene.local.updateItems([...por.keys()],d=>d.forEach(i=>{
            const n=por.get(i.id);
            i.position=n.position;
            if(n.commands)i.commands=n.commands;
            else i.text=n.text;
          }),true);
        }
      }
    }catch{ids=[];feitos.clear();}
    finally{ocupado=false;}
  }
}

export async function regua(ctx) {
  let origem,inicio,ultima,medicao;
  const mostra=renderizador();
  const canal=ferramenta+'/linha', olho=ferramenta+'/olho';
  const remotas=new Map();
  // 0.25.2 (pedido do autor): a régua começa visível para toda a mesa; a escolha do olho fica guardada no aparelho.
  const PUB='ai-obr:regua-publica';
  let publica=(()=>{try{return localStorage.getItem(PUB)!=='0';}catch{return true;}})();
  let enviando=false, proximo=()=>{}, ultimaHora=0, sequencia=Date.now()*1000;
  const INTERVALO=50;
  // Nunca enviar itens, nomes, IDs de tokens ou dados da ficha.
  function transmitir(linha) {
    proximo();
    enviando=!!linha;
    ultimaHora=performance.now();
    OBR.broadcast.sendMessage(canal,{linha,seq:++sequencia},{destination:'REMOTE'}).catch(()=>{});
    if(linha)proximo=depois(1200,()=>transmitir(medicao));
  }
  function compartilhar() {
    if(!publica || !medicao) {
      if(enviando)transmitir(null);
      return;
    }
    proximo();
    const atraso=INTERVALO-(performance.now()-ultimaHora);
    if(!enviando || atraso<=0)transmitir(medicao);
    else proximo=depois(atraso,()=>transmitir(medicao));
  }
  function exibir(m,D) {
    medicao={x:inicio.x,y:inicio.y,u:ultima.x,v:ultima.y,distancia:m.distancia,custo:m.custo};
    compartilhar();
    return mostra(desenho(m,D,inicio,ultima));
  }
  function apagar(id,r) {
    r.prazo?.();r.anim?.();r.anim=null;
    r.atual=r.alvo=null;
    r.mostra(null);
    r.prazo=depois(5000,()=>remotas.delete(id));
  }
  /* A régua dos outros desliza entre os sinais (que chegam a cada 50 ms) em vez de pular. */
  function desenhaRemota(id,r){
    const a=r.atual;
    r.mostra(desenho(a,ctx.dpi(),a,{x:a.u,y:a.v},canal+'/'+id));
  }
  function anima(id,r){
    if(r.anim)return;
    const passo=()=>{
      r.anim=null;
      const a=r.atual,b=r.alvo;
      if(!a||!b)return;
      let fim=true;
      for(const k of ['x','y','u','v']){
        const d=b[k]-a[k];
        if(Math.abs(d)>.5){a[k]+=d*.55;fim=false;}else a[k]=b[k];
      }
      a.distancia=b.distancia;a.custo=b.custo;
      desenhaRemota(id,r);
      if(!fim)r.anim=depois(22,passo);
    };
    r.anim=depois(0,passo);
  }
  OBR.broadcast.onMessage(canal,({connectionId:id,data})=>{
    if(!id || !Number.isSafeInteger(data?.seq))return;
    const m=data.linha;
    if(m && (![m.x,m.y,m.u,m.v,m.distancia,m.custo].every(n=>Number.isFinite(n)&&Math.abs(n)<1e8)
      || m.distancia<0 || m.custo<m.distancia))return;
    const r=remotas.get(id)||{mostra:renderizador(),seq:0};
    if(data.seq<=r.seq)return;
    remotas.set(id,r);
    r.seq=data.seq;
    if(!m)return apagar(id,r);
    r.prazo?.();
    r.alvo={...m};
    // Origem nova (outra medição): começa no lugar, sem deslizar de uma régua antiga.
    if(!r.atual||r.atual.x!==m.x||r.atual.y!==m.y){r.atual={...m};desenhaRemota(id,r);}
    else anima(id,r);
    r.prazo=depois(3600,()=>apagar(id,r));
  });
  function botaoOlho() {
    const arq=publica?'olho':'olho-fechado';
    const label=publica?'Régua visível para todos · Ocultar':'Régua privada · Mostrar para todos';
    return OBR.tool.createAction({id:olho,
      icons:[{icon:new URL('acao/'+arq+'.svg',location.href).href,label,filter:{activeTools:[ferramenta]}}],
      onClick(){
        publica=!publica;
        try{localStorage.setItem(PUB,publica?'1':'0');}catch{}
        compartilhar();
        return botaoOlho();
      }
    });
  }
  function ponto(ev){
    const D=ctx.dpi(),x=Math.floor(ev.pointerPosition.x/D),y=Math.floor(ev.pointerPosition.y/D);
    const blocos=ctx.blocos();
    // O arraste pode manter o alvo inicial mesmo depois de sair da criatura.
    const cobre=b=>x>=b.x&&x<b.x+b.n&&y>=b.y&&y<b.y+b.n;
    const t=blocos.find(b=>b.id===ev.target?.id && (!origem || cobre(b))) || blocos.find(cobre);
    return t || {x,y,n:1,z:0};
  }
  let arraste;
  const livre=t=>t && !t.locked && !t.attachedTo && t.visible && ctx.podeMover(t);
  function iniciarPasso(c,e){
    if(origem || !e?.pointerPosition)return;
    const bloco=ponto(e),token=bloco.token;
    if(!livre(token) || e.target && (e.target.id!==token.id || e.target.locked))return;
    inicio={...e.pointerPosition};
    origem={...bloco,n:1};
    const a=arraste={token,tamanho:bloco.n,dx:0,dy:0};
    // A interação é temporária. Mesmo se o SDK responder após soltar, sempre encerrá-la.
    a.pronta=OBR.interaction.startItemInteraction([token]).then(([atualiza,para])=>{
      a.para=para;
      a.previa=()=>atualiza(([t])=>{t.position={x:token.position.x+a.dx,y:token.position.y+a.dy};});
      if(arraste===a)a.previa();
      return true;
    }).catch(()=>{if(arraste===a)cancelar();return false;});
    mover(c,e);
  }
  async function finalizar(confirmar){
    const a=arraste;
    arraste=null;
    origem=inicio=ultima=null;
    medicao=null; compartilhar();
    const limpa=mostra(null);
    if(!a || !await a.pronta)return limpa;
    try{
      if(confirmar && (a.x || a.y)){
        const p=a.token.position;
        await OBR.scene.items.updateItems([a.token.id],([t])=>{
          if(livre(t) && t.position.x===p.x && t.position.y===p.y)
            t.position={x:p.x+a.x*a.dpi,y:p.y+a.y*a.dpi};
        });
      }
    }catch{OBR.notification.show('Não foi possível mover a criatura.','WARNING');}
    finally{a.para?.();}
    return limpa;
  }
  function soltar(c,e){
    if(arraste && e?.pointerPosition)mover(c,e);
    return finalizar(true);
  }
  function cancelar(){
    return finalizar(false);
  }
  function mover(c,e){
    if(!origem || !e?.pointerPosition)return;
    const {x,y}=e.pointerPosition;
    if(ultima?.x===x && ultima.y===y)return;
    ultima={x,y};
    if(arraste){
      const a=arraste,D=a.dpi=ctx.dpi();
      a.dx=x-inicio.x; a.dy=y-inicio.y;
      const casas=d=>Math.sign(d)*Math.round(Math.abs(d)/D);
      a.x=casas(a.dx); a.y=casas(a.dy);
      a.previa?.();
      return exibir(medir(origem,{x:origem.x+a.x,y:origem.y+a.y,n:1,z:origem.z},ctx.terreno(),a.tamanho),D);
    }
    // A linha segue o ponteiro livremente. Só a distância usa as casas da grade.
    exibir(medir(origem,ponto(e),ctx.terreno()),ctx.dpi());
  }
  function iniciar(c,e){
    if(origem || !e?.pointerPosition)return;
    inicio={...e.pointerPosition};
    origem=ponto(e);
    mover(c,e);
  }
  const icon=new URL('acao/regua.svg',location.href).href;
  await OBR.tool.create({id:ferramenta,icons:[{icon,label:'Régua em metros (Almas Impuras)'}],defaultMode:modo});
  await OBR.tool.createMode({id:modo,icons:[{icon,label:'Arraste para medir · diagonais alternadas',filter:{activeTools:[ferramenta]}}],
    cursors:[{cursor:'crosshair'}],onToolDown:iniciar,onToolDragStart:iniciar,onToolMove:mover,onToolDragMove:mover,
    onToolDragEnd:cancelar,onToolUp:cancelar,onToolDragCancel:cancelar,onDeactivate:cancelar,
    onKeyDown(c,e){if(e.key==='Escape')cancelar();}});
  await OBR.tool.createMode({id:ferramenta+'/mover',
    icons:[{icon:new URL('acao/caminhar.svg',location.href).href,label:'Mover e medir',filter:{activeTools:[ferramenta]}}],
    cursors:[{cursor:'grab'}],onToolDown:iniciarPasso,onToolDragStart:iniciarPasso,onToolMove:mover,onToolDragMove:mover,
    onToolDragEnd:soltar,onToolUp:soltar,onToolDragCancel:cancelar,onDeactivate:cancelar,
    onKeyDown(c,e){if(e.key==='Escape')cancelar();}});
  await botaoOlho();
  OBR.scene.onReadyChange(()=>{
    cancelar();
    for(const [id,r] of remotas)apagar(id,r);
  });
}
