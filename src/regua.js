import OBR, { Command, buildPath, buildText } from '@owlbear-rodeo/sdk';
import { ID } from './comum.js';
import { extraTerreno } from './terreno.js';
import { dist35 } from './areas.js';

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

function desenho({distancia,custo},D,{x:X,y:Y},{x:U,y:V}) {
  const valor = metrosVoo(distancia) + (custo>distancia ? '  ·  Custo ' + metrosVoo(custo) : '');
  const M=Command.MOVE,L=Command.LINE;
  const traço=[[M,X,Y],[L,U,V]], r=D*.075;
  for(const [a,b] of [[X,Y],[U,V]]) traço.push([M,a-r,b],[L,a,b-r],[L,a+r,b],[L,a,b+r],[Command.CLOSE]);
  const base=(b,k)=>b.id(modo+k).name('Régua · Almas Impuras').layer('TEXT').locked(true).disableHit(true).disableAutoZIndex(true);
  const linha=(k,w,cor,z)=>base(buildPath(),k).commands(traço).strokeWidth(w*D).strokeColor(cor).fillColor(cor).zIndex(z).build();
  const fs=D*.26,w=fs*(valor.length*.60+1),h=fs*1.55;
  const cx=(X+U)/2,cy=(Y+V)/2-D*.38;
  const fundo=base(buildPath(),'/placa').position({x:cx,y:cy}).commands([[M,-w/2,0],[L,-w/2+r,-h/2],[L,w/2-r,-h/2],[L,w/2,0],[L,w/2-r,h/2],[L,-w/2+r,h/2],[Command.CLOSE]])
    .fillColor('#300c17').strokeColor('#e6bf72').strokeWidth(.018*D).zIndex(102).build();
  const texto=base(buildText(),'/valor').position({x:cx-w/2,y:cy-h/2}).plainText(valor).textType('PLAIN').fontWeight(700).fontSize(fs)
    .textAlign('CENTER').textAlignVertical('MIDDLE').padding(0).width(w).height(h).fillColor('#fff2c4').zIndex(103).build();
  return [linha('/borda',.085,'#300c17',100),linha('/fio',.038,'#ffd883',101),fundo,texto];
}

export async function regua(ctx) {
  let origem,inicio,ultima,fila,ocupado=false,ids=[];
  // Agrupa movimentos rápidos sem acumular chamadas ao SDK.
  async function mostra(itens) {
    fila=itens;
    if(ocupado)return;
    ocupado=true;
    try {
      while(fila!==undefined){
        const prox=fila; fila=undefined;
        if(!prox){
          if(ids.length)await OBR.scene.local.deleteItems(ids);
          ids=[];
        }else if(!ids.length){
          await OBR.scene.local.addItems(prox);
          ids=prox.map(i=>i.id);
        }else await OBR.scene.local.updateItems(ids,d=>d.forEach(i=>{
          const n=prox.find(j=>j.id===i.id);
          i.position=n.position;
          if(n.commands)i.commands=n.commands;
          else i.text=n.text;
        }),true);
      }
    }catch{ids=[];ultima='';}
    finally{ocupado=false;}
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
      return mostra(desenho(medir(origem,{x:origem.x+a.x,y:origem.y+a.y,n:1,z:origem.z},ctx.terreno(),a.tamanho),D,inicio,ultima));
    }
    // A linha segue o ponteiro livremente. Só a distância usa as casas da grade.
    mostra(desenho(medir(origem,ponto(e),ctx.terreno()),ctx.dpi(),inicio,ultima));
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
  OBR.scene.onReadyChange(cancelar);
}
