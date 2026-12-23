import {ehClasse,janelasClasse,persistirClasse} from './vfx-classes.js';
import { ehSamurai, persistirSamurai, janelasSamurai } from './vfx-samurai.js';
// Quadros vetoriais no cliente. Nenhuma trajetória é gravada como item da cena.
import {NATUREZA,janelasNatureza,persistirNatureza} from './vfx-natureza.js';
import {armas,janelaArma,VELOZ,persistirVeloz} from './vfx-armas.js';
import {luz as magiasLuz,janelasLuz,persistirLuz} from './vfx-luz.js';
import {trevas,janelasTrevas,persistirTrevas} from './vfx-trevas.js';
import {janelaPrancha} from './vfx-prancha.js';
import {PRANCHA_N} from './prancha.js';
import {fogo,LAMINA,janelasFogo,persistirFogo} from './vfx-fogo.js';
import { AJUDANTE } from './terra.js';
import { acabouAjudante } from './ajudante.js';
import {terra,janelasTerra,persistirTerra} from './vfx-terra.js';
import {agua,janelaAgua,persistirAgua,uniformes} from './vfx-agua.js';
import {ar,janelaAr,LUFADA,persistirVento} from './vfx-ar.js';
import {reproduzir,reproduzirLote} from './vfx.js';
import OBR,{buildPath,buildEffect,Command} from '@owlbear-rodeo/sdk';
import {novoId,fichaDe,nomeAtual} from './comum.js';
import {setaPortal,ladosValidos} from './portal.js';
import {geoToken} from './geometria.js';
import {areaFissura} from './terreno.js';
import {celulas,contornoCmd,magiaDe} from './areas.js';
import {areaConfigurada} from './conjurar.js';
import {coresEfx,planejaEfx} from './efeitos.js';

const tau=Math.PI*2, limite=v=>Math.min(1,Math.max(0,v));
const ponto=t=>Number.isFinite(t?.x)&&Number.isFinite(t?.y);
const pos=(t,d)=>{const g=geoToken(t,d);return {x:g.cx,y:g.cy,r:g.r,id:t.id};};
const pol=(pts,fecha=true)=>pts.map(([x,y],i)=>[i?Command.LINE:Command.MOVE,x,y]).concat(fecha?[[Command.CLOSE]]:[]);
const arco=(x,y,r,a=0,b=tau,h=r)=>pol(Array.from({length:33},(_,i)=>{
  const t=a+(b-a)*i/32;return [x+r*Math.cos(t),y+h*Math.sin(t)];
}),false);
const mover=(pts,x,y,a,r)=>pol(pts.map(([u,v])=>[x+r*(u*Math.cos(a)-v*Math.sin(a)),y+r*(u*Math.sin(a)+v*Math.cos(a))]));
const lanca=[[.58,0],[.23,-.106],[.26,-.032],[-.59,-.017],[-.74,0],[-.59,.017],[.26,.032],[.23,.106]];
const flecha=[[.48,0],[.25,-.09],[.28,-.022],[-.31,-.022],[-.45,-.1],[-.56,-.08],[-.46,0],[-.56,.08],[-.45,.10],[-.31,.022],[.28,.022],[.25,.09]];
const estilhaço=[[.3,0],[-.12,-.11],[-.21,.04],[-.08,.12]];
const chama=[[.39,0],[.07,-.06],[.17,-.14],[-.1,-.12],[-.24,0],[-.1,.12],[.14,.14],[.08,.06]];
function dados(t,e,visiveis,d){
  const de=pos(t,d), pontos=Array.isArray(e.pontos)?e.pontos.slice(0,2).filter(ponto):[];
  const alvos=Array.isArray(e.alvos)?e.alvos.map(id=>visiveis.get(id)).filter(Boolean).map(t=>pos(t,d)):[];
  const a=magiaDe(e.n);
  const cone=(e.n==='Névoa Congelante'||(a?.f==='cone'&&Object.hasOwn(fogo,e.n)))&&e.area?.f==='cone'&&e.area.o?.length===2&&
    Array.isArray(e.area.o)&&e.area.o.every(Number.isFinite)&&Number.isFinite(e.area.ang)&&
    {f:'cone',o:e.area.o,ang:e.area.ang,R:Math.max(1,Math.round((e.tamanho>0&&e.tamanho<=60?e.tamanho:a.t)/1.5))};
  const area=areaFissura(e) || cone || a && (a.f==='reta' && e.area && e.area.f===a.f && Number.isFinite(e.area.ang) && Array.isArray(e.area.o) && e.area.o.length===2 && e.area.o.every(Number.isFinite)
    ? {f:a.f,R:Math.max(1,Math.round((e.tamanho>0&&e.tamanho<=60?e.tamanho:a.t)/1.5)),ang:e.area.ang,o:e.area.o,W:e.area.W,lado:e.area.lado} : areaConfigurada(e.n,t,pontos[0],d,e.tamanho,e));
  let cel=[],centro;
  if(area){
    if(area.f==='reta'&&a?.l)area.W=Math.max(1,Math.round(a.l/1.5));
    cel=celulas(area);
    // O cone é enumerado por coluna na grade. Abrir a fratura a partir
    // da origem, na mesma sequência usada para liberar a poeira.
    if(e.n==='Fissura II'&&area.f==='cone'){
      const [x,y]=area.o;
      const dist=([i,j])=>(i+.5-x)**2+(j+.5-y)**2;
      cel.sort((a,b)=>dist(a)-dist(b));
    }
    if(cel.length)centro={x:d*(.5+cel.reduce((s,v)=>s+v[0],0)/cel.length),y:d*(.5+cel.reduce((s,v)=>s+v[1],0)/cel.length)};
  }
  const destinos=centro?[centro]:e.alvos?.length?alvos:pontosOuOrigem(pontos,de);
  return {de,cel,destinos,area,pontos};
}
function pontosOuOrigem(pontos,de){return pontos.length?pontos:[de];}

// Uma janela de exatamente uma célula por trecho, sem halo fora da reta.
export const POEIRA=`
uniform float time;
uniform vec2 size;
uniform float fase;
uniform float2 direcao;
uniform float aberta;
uniform float ramos;
half4 main(float2 coord){
  if(aberta<.5)return half4(0.);
  vec2 p=coord/size;
  float t=time*1.3+fase;
  float onda=sin(p.x*9.0+t)+cos(p.y*11.0+t+sin(p.x*8.0))+sin(p.x*15.0+p.y*17.0-t);
  float grao=pow(max(0.0,sin(45.0*p.x+t)*cos(39.0*p.y+2.0*t)),8.0);
  float a=0.32+0.065*onda+grao*0.38;
  vec3 cor=mix(vec3(0.38,0.22,0.10),vec3(1.0,0.82,0.52),0.5+onda*0.15);
  vec2 q=2.*p-1.;
  float x=dot(q,direcao);
  float y=dot(q,vec2(-direcao.y,direcao.x))+.107*sin(9.*x)+.055*sin(17.*x);
  float veio=1.-smoothstep(.035,.15,abs(y));
  float degrau=1.-smoothstep(.0,.24,abs(y-.15));
  if(ramos>.5){
    float ramo=abs(abs(y)-max(0.,.49+.53*x+.084*sin(12.*x)));
    veio=max(veio,1.-smoothstep(.012,.11,ramo));
    degrau=max(degrau,.78*(1.-smoothstep(0.,.12,abs(ramo-.13))));
  }
  cor=mix(cor,vec3(.19,.087,.043),.91*veio)+vec3(.38,.27,.14)*degrau;
  a=min(.94,a+.56*veio+.26*degrau);
  return half4(half3(min(cor,vec3(1.))*a),half(a));
}`;
/* melhorias de arma (0.24.2): uma arma animada por portador, a mais recente; as outras continuam valendo, só não se empilham no desenho */
const melhoraArma=e=>!Object.hasOwn(terra,e.n)&&(e.k==='arma'||e.k==='dv-ignis'||e.k==='dv-tonitrus'||e.n===VELOZ||e.n===LAMINA);
const portadorDe=(e,origem)=>(Array.isArray(e.alvos)&&e.alvos[0])||origem.id;
export function continuos(out,origem,f,visiveis,d,C,indices,formando){
  if(!f.efx?.length||C.efxv===false)return;
  const armaVisivel=new Map();
  for(const e of f.efx)if(!e.criado&&melhoraArma(e))armaVisivel.set(portadorDe(e,origem),e.id);
  for(const e of f.efx){
    if(!e.criado&&melhoraArma(e)&&armaVisivel.get(portadorDe(e,origem))!==e.id)continue;
    const mira=dados(origem,e,visiveis,d);
    const {de,cel,destinos,area}=mira;
    const [cor,luz]=coresEfx(e.el,f.mana);
    const id=origem.id+':conj:'+e.id;
    if(e.criado){   // o nome é livre: não pode cair no desenho de uma magia do livro
      const i=indices.get(origem.id)||0;indices.set(origem.id,i+1);
      planejaEfx(out,{id:origem.id},{mana:f.mana,efx:[e]},{cx:de.x,cy:de.y,r:de.r},C,i,id+':0');
      continue;
    }
    if(ehClasse(e.n)){persistirClasse(out,id,e,mira,d,cor);continue;}
    if(ehSamurai(e.n)){persistirSamurai(out,id,e,mira);continue;}
    if(e.n===NATUREZA){
      if(!formando?.has(id))persistirNatureza(out,id,e,mira,d);
      continue;
    }
    if(Object.hasOwn(magiasLuz,e.n)){
      if(cel.length)out.push({id:id+':chao',x:0,y:0,tipo:'forma',cmd:contornoCmd(cel,d),cor,borda:luz,bw:.016*d,opac:.16,z:.2,camada:'DRAWING'});
      persistirLuz(out,id,e,mira,d,visiveis,formando?.has(id));
      continue;
    }
    if(Object.hasOwn(trevas,e.n)){
      if(cel.length)out.push({id:id+':chao',x:0,y:0,tipo:'forma',cmd:contornoCmd(cel,d),cor,borda:luz,bw:.016*d,opac:.16,z:.2,camada:'DRAWING'});
      if(!formando?.has(id))persistirTrevas(out,id,e,mira,d);
      // Portal (0.25.1): setas do lado de entrada e do lado de saída escolhidos na mira
      if(e.n==='Portal'&&ladosValidos(e.lados)&&e.pontos?.length===2)e.lados.forEach((l,i)=>out.push({id:id+':seta'+i,x:0,y:0,tipo:'forma',
        cmd:setaPortal(e.pontos[i],l,i===1,d),cor:i?'#e9b8ff':'#ffd98a',opac:.8,borda:'#1a0830',bw:d*.018,z:1.3}));
      continue;
    }
    if(Object.hasOwn(agua,e.n)){
      persistirAgua(out,id,e,destinos[0],d,cel,area);
      continue;
    }
    if(/^Fissura( I{1,2})?$/.test(e.n)){
      const ang=(area?.ang||0)*Math.PI/180;
      for(const [k,[i,j]] of cel.entries())out.push({fissura:id,atraso:terra.Fissura[0]*(k+.52)/cel.length,id:id+':poeira:'+i+','+j,x:i*d,y:j*d,w:d,tipo:'aura',sksl:'poeira',
        uni:[{name:'aberta',value:1},{name:'ramos',value:Number(e.n==='Fissura II')},{name:'fase',value:i*1.7+j*2.3},{name:'direcao',value:{x:Math.cos(ang),y:Math.sin(ang)}}],z:.2,camada:'DRAWING'});
      continue;
    }
    if(e.n===VELOZ){
      if(!formando?.has(id))persistirVeloz(out,id,de,d);
      continue;
    }
    if(e.n===LAMINA){
      if(!formando?.has(id))persistirFogo(out,id,destinos[0],d);
      continue;
    }
    if(Object.hasOwn(terra,e.n)){
      if(e.n===AJUDANTE&&(!e.alvos?.[0]||acabouAjudante(visiveis.get(e.alvos[0]))))continue;
      if(!formando?.has(id))persistirTerra(out,id,e,destinos[0],d);
      continue;
    }
    if(cel.length)out.push({id:id+':chao',x:0,y:0,tipo:'forma',cmd:contornoCmd(cel,d),cor,borda:luz,bw:.016*d,opac:.16,z:.2,camada:'DRAWING'});
    if(e.n===LUFADA){
      if(cel.length)persistirVento(out,id,cel,d,area);
      continue;
    }
    if(e.n===PRANCHA_N)continue;   // a placa é um item da cena que dá para arrastar (prancha.js)
    const unicos=new Map(destinos.map(p=>[p.id||p.x+','+p.y,p]));
    let j=0;
    for(const p of unicos.values()){
      const chave=p.id||p.x+','+p.y;
      const indice=indices.get(chave)||0;indices.set(chave,indice+1);
      const r=p.r||(area?Math.max(.5,area.R*(area.f==='quadrado'?.45:.68)):.45)*d;
      const g={cx:p.x,cy:p.y,r};
      if(e.n==='Passos Leves'){
        out.push({id:id+':pes',tok:p.id,tipo:'aura',sksl:'tornozelos',uni:[],x:p.x-1.5*r,y:p.y-1.5*r,w:r*3,z:1});
        continue;
      }
      planejaEfx(out,{id:p.id},{mana:f.mana,efx:[e]},g,C,indice,id+':'+j++);
    }
  }
}

function quadro(n,k,de,p,d,t,cel,cores,area){
  const [base,luz]=cores,angulo=Math.atan2(p.y-de.y,p.x-de.x);
  const partes=[], add=(cmd,cor,preenchimento,borda,esp=.019,op=1)=>partes.push({cmd,cor,preenchimento,borda,esp:esp*d,op});
  const fim=1-limite((t-.74)/.26), impacto=limite((t-.54)/.38);
  if(cel.length)add(contornoCmd(cel,d),base,.22,luz,.015,fim);
  if(/Absorção Sanguínea|Sede Carmesim|Deteriorar Ferimento/.test(n)){
    const drena=n!=='Deteriorar Ferimento';
    for(let j=0;j<8;j++){
      const q=drena?limite((t-j*.036)*1.65):0,a=tau*j/8+q*4;
      const r=d*(.36*(1-q)+.19*Math.sin(q*Math.PI));
      const x=p.x+(de.x-p.x)*q+r*Math.cos(a),y=p.y+(de.y-p.y)*q+r*Math.sin(a);
      add(mover([[.21,0],[0,.075],[-.065,.045],[-.1,0],[-.065,-.05],[0,-.075]],x,y,drena?angulo:a,d*.8),'#970c28',.94,'#ff7182',.015,fim);
    }
    if(drena)add(arco(de.x,de.y,d*(.18+.48*impacto)),'#ff5161',.13,'#ffb7aa',.033,impacto*fim);
  }else if(/Passos|Recuar|Rastrear/.test(n)){
    for(let i=0;i<6;i++){
      const x=p.x+d*(i%2?.12:-.12),y=p.y+d*(.54-.18*i);
      add(mover([[-.06,.14],[.05,.14],[.06,-.08],[.03,-.14],[-.04,-.14],[-.075,-.04]],x,y,i%2?.2:-.2,d),base,.8,luz,.015,fim*limite(t*6-i*.72));
    }
  }else if(/Flecha|Disparo|Tensionar|Cacos de Gelo/.test(n)){
    const gelo=/Gelo|Gélida/.test(n),sangue=/Sangue/.test(n);
    const forma=/Cacos/.test(n)?estilhaço:flecha;
    const total=n==='Cacos de Gelo'?7:1;
    for(let j=0;j<total;j++){
      const q=limite((t-.09-j*.043)/.48),off=(j-(total-1)/2)*d*.14*(1-q);
      const x=de.x+(p.x-de.x)*q-off*Math.sin(angulo),y=de.y+(p.y-de.y)*q+off*Math.cos(angulo)-Math.sin(q*Math.PI)*d*.34;
      add(mover(forma,x,y,angulo,d),sangue?'#b41034':base,.97,gelo?'#dbffff':luz,.024,q===1?fim*.45:1);
    }
  }else if(/Elétric|Eletricidade/.test(n)){
    const q=limite(t*1.85),fimLinha=cel.length?2:1;
    const pontos=Array.from({length:19},(_,i)=>{
      const u=i/18*q*fimLinha,b=d*.12*Math.sin(i*9.3+Math.floor(t*14))*Math.sin(i*Math.PI/18);
      return [de.x+(p.x-de.x)*u-b*Math.sin(angulo),de.y+(p.y-de.y)*u+b*Math.cos(angulo)];
    });
    add(pol(pontos,false),base,0,base,.115,fim);
    add(pol(pontos,false),base,0,luz,.036,fim);
  }else if(n===LUFADA&&cel.length>=2){
    // A largura par desloca o centro em meia casa. Partir do primeiro
    // par da mira, mesmo que o conjurador tenha se movido após confirmar.
    const ang=area.ang*Math.PI/180,ux=Math.cos(ang),uy=Math.sin(ang);
    const passo=d/Math.max(Math.abs(ux),Math.abs(uy));
    const x=(cel[0][0]+cel[1][0]+1)*d/2-ux*passo/2;
    const y=(cel[0][1]+cel[1][1]+1)*d/2-uy*passo/2;
    const comp=cel.length/2*passo;
    // Três dobras de ar. Cada véu e seus dois filetes compartilham
    // a curva para formar uma rajada única, com reflexos que a atravessam.
    // Interpolar os pontos da dobra para não quebrar as curvas com zoom.
    const curva=pts=>{
      const cmd=[[Command.MOVE,...pts[0]]];
      for(let i=1;i<pts.length;i++){
        const a=pts[i-2]||pts[0],b=pts[i-1],c=pts[i],f=pts[i+1]||c;
        cmd.push([Command.CUBIC,b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,
          c[0]-(f[0]-b[0])/6,c[1]-(f[1]-b[1])/6,...c]);
      }
      return cmd;
    };
    const diagonal=Math.abs(ux*uy)>.49;
    const ponto=(u,o)=>diagonal?[x+ux*u,y+uy*u+o*.52]:[x+ux*u-uy*o,y+uy*u+ux*o];
    for(let j=0;j<3;j++){
      const frente=limite((t-.072*j)*1.78), inicio=limite((t-.46-.035*j)*1.92);
      const cima=[],baixo=[],luzAr=[];
      for(let i=0;i<=10;i++){
        const q=i/10,u=comp*(inicio+(frente-inicio)*q);
        const fase=u/d-3.65*t+.71*j;
        const centro=(j-1)*.59+.14*Math.sin(fase*2.3)+.054*Math.sin(4*fase+j);
        const dobra=Math.sin(q*Math.PI)*(.113+.055*Math.cos(fase*3.1));
        cima.push(ponto(u,d*(centro-dobra)));
        baixo.push(ponto(u,d*(centro+dobra)));
        luzAr.push(ponto(u,d*(centro-.066-1.13*dobra)));
      }
      const op=fim*limite(frente*3)*(1-inicio);
      add([...curva(cima),...curva(baixo.slice().reverse()).slice(1),[Command.CLOSE]],base,.76,'#a8efff',.009,.36*op);
      add(curva(baixo),base,0,'#f0ffff',.025,.88*op);
      add(curva(luzAr),base,0,'#c3faff',.014,.72*op);
    }
  }else if(cel.length){
    // Frentes de onda passam pelas casas na ordem da distância ao centro ou ao lançador.
    const centro=/cone|reta/.test(magiaDe(n)?.f)?de:p;
    const max=Math.max(...cel.map(([i,j])=>Math.hypot((i+.5)*d-centro.x,(j+.5)*d-centro.y)),d);
    const cmd=[];
    for(const [i,j] of cel){
      const x=(i+.5)*d,y=(j+.5)*d;
      const q=limite((t-.42*Math.hypot(x-centro.x,y-centro.y)/max)*2);
      const z=d*Math.sin(q*Math.PI);
      if(z<1)continue;
      if(/Flamejante|Ígnea/.test(n))cmd.push(...mover(chama,x,y,-Math.PI/2+.35*Math.sin(t*20+i),z*1.4));
      else if(/Gélido|Congelante|Escorregadio/.test(n))cmd.push(...mover(estilhaço,x,y-t*d*.18,t*5+i,z*1.4));
      else cmd.push(...arco(x,y,z*.32,0,tau,z*.19));
    }
    add(cmd,base,.6,luz,.022,fim);
  }else{
    const q=limite(t/.56),cura=k==='cura'||k==='dv-aqua';
    const x=de.x+(p.x-de.x)*q,y=de.y+(p.y-de.y)*q;
    const sangue=/Sang|Carmesim|Ferimento/.test(n);
    const tom=sangue?'#cf2147':base;
    if(k==='tele'||k==='invoca'){
      for(let j=0;j<3;j++)add(arco(p.x,p.y,d*(.2+t*.47),j*tau/3+t*7,j*tau/3+t*7+1.85,d*.49),base,0,j===0?luz:base,.05,fim);
    }else if(k==='escudo'||k==='dv-tharion'){
      add(mover([[-.39,-.29],[0,-.47],[.39,-.29],[.32,.19],[0,.53],[-.32,.19]],x,y,0,d),tom,.45,luz,.035,fim);
    }else if(cura){
      for(let j=0;j<5;j++){
        const u=(t+j*.2)%1;
        add(mover([[-1,-.3],[-.3,-.3],[-.3,-1],[.3,-1],[.3,-.3],[1,-.3],[1,.3],[.3,.3],[.3,1],[-.3,1],[-.3,.3],[-1,.3]],x+d*.38*Math.sin(j*5),y+d*(.5-u),0,d*.11),tom,.9,luz,.01,fim*Math.sin(u*Math.PI));
      }
    }else{
      const numero=/Dobra|Magia|Aprimorar/.test(n)?6:k==='arma'?2:k==='transf'?5:4;
      for(let j=0;j<numero;j++){
        const a=tau*(j/numero+t*.74),r=d*(.13+.46*q);
        add(mover(k==='arma'||/Ataque|Kiai|Golpe/.test(n)?lanca:k==='fraco'?estilhaço:chama,
          x+r*Math.cos(a),y+r*Math.sin(a),a+(k==='fraco'?Math.PI:Math.PI/2),d*.64),tom,.78,luz,.016,fim);
      }
    }
  }
  add(arco(p.x,p.y,d*(.1+.77*impacto)),base,0,luz,.045,fim*impacto);
  return partes;
}


// Uma operação local por quadro, aguardando o SDK. Só o evento inicial passa pela rede.
export async function animar(t,e,tokens,d,C,sinal,sustentar){
  if(typeof e.n!=='string'||!e.n||C.efxv===false)return;
  if(nomeAtual(e.n)!==e.n)e={...e,n:nomeAtual(e.n)};
  const mira=dados(t,e,tokens,d);
  const {de,destinos,cel,area}=mira;
  if(!destinos.length)return;
  const deFogo=Object.hasOwn(fogo,e.n);
  const deArma=Object.hasOwn(armas,e.n);
  const deTrevas=Object.hasOwn(trevas,e.n);
  const deLuz=Object.hasOwn(magiasLuz,e.n);
  if(ehClasse(e.n)||ehSamurai(e.n)||e.n===NATUREZA||deLuz||deTrevas||e.n===PRANCHA_N||deFogo||deArma||Object.hasOwn(terra,e.n)){
    const mana=deArma?fichaDe(t)?.mana:null;
    const itens=ehClasse(e.n)?janelasClasse(e,mira,d,coresEfx(e.el,fichaDe(t)?.surto?.el||fichaDe(t)?.mana)[0],C.qual==='desempenho'):
      ehSamurai(e.n)?janelasSamurai(e,mira):e.n===NATUREZA?janelasNatureza(e,mira,d):
      deLuz?janelasLuz(e,mira,d):
      deTrevas?janelasTrevas(e,mira,d):
      e.n===PRANCHA_N?janelaPrancha(e,t,d,mira.pontos):
      deArma?[janelaArma(e,de,destinos[0],d,mana,coresEfx(e.el,mana))]:
      deFogo?janelasFogo(e,destinos[0],d,cel,area):janelasTerra(e,de,destinos,d,cel,area);
    if(!itens.length)return;
    const partes=itens.map(j=>{
      const b=buildEffect().id(novoId()).name(e.n).effectType('STANDALONE').blendMode('SRC_OVER')
        .width(j.largura??j.lado).height(j.altura??j.lado).position(j.position).layer(j.camada||(area?'DRAWING':'ATTACHMENT'))
        .locked(true).disableHit(true).sksl(j.shader).uniforms(uniformes({prog:0,budget:10,...j.uni}));
      if(j.tok)b.attachedTo(j.tok).disableAttachmentBehavior(['SCALE','ROTATION','COPY','LOCKED']);
      return {item:b.build(),mover:j.mover,fase:j.fase,reserva:j.reserva};
    });
    if(partes.length<=12||!ehClasse(e.n))
      return reproduzirLote(OBR.scene.local,partes,itens[0].ms,C.qual==='desempenho',sinal,sustentar);
    // Grupos grandes também respeitam o teto do relógio local.
    for(let i=0;i<partes.length&&!sinal?.aborted;i+=12)
      await reproduzirLote(OBR.scene.local,partes.slice(i,i+12),itens[0].ms,C.qual==='desempenho',sinal,sustentar);
    return;
  }
  if(Object.hasOwn(agua,e.n)){
    // Durante a espera há uma só gota, desenhada por continuos().
    if(e.n==='Deteriorar Ferimento'&&!e.espinhos&&e.r>0)return;
    const [ms,shader]=agua[e.n];
    const ferido=e.ferido&&tokens.get(e.ferido);
    const j=janelaAgua(e,de,destinos[0],d,cel,area,ferido&&pos(ferido,d));
    if(!j)return;
    const item=buildEffect().id(novoId()).name(e.n).effectType('STANDALONE').blendMode('SRC_OVER')
      .width(j.lado).height(j.lado).position(j.position).layer(area?'DRAWING':'ATTACHMENT')
      .locked(true).disableHit(true).sksl(shader)
      .uniforms(uniformes({prog:0,budget:10,...j.uni})).build();
    return reproduzir(OBR.scene.local,item,e.encerrarAgua?640:ms,C.qual==='desempenho',j.mover);
  }
  if(Object.hasOwn(ar,e.n)){
    const [ms,shader]=ar[e.n],p=destinos[0];
    // Sem confirmação do ponto anterior não projetamos um caminho fictício.
    const origem=e.n==='Passos Leves'||(e.n==='Retorno'&&!e.mesmaOrigem)?p:de;
    const {position,uni,lado,mover}=janelaAr(e.n,origem,p,d);
    const item=buildEffect().id(novoId()).name(e.n).effectType('STANDALONE').blendMode('PLUS')
      .width(lado).height(lado).position(position).layer('ATTACHMENT').locked(true).disableHit(true).sksl(shader)
      .uniforms(Object.entries(uni).map(([name,value])=>({name,value}))).build();
    return reproduzir(OBR.scene.local,item,ms,C.qual==='desempenho',mover,sinal,e.n==='Fissura no Ar');
  }
  const cores=coresEfx(e.el,fichaDe(t)?.mana);
  const quadros=u=>destinos.flatMap(p=>quadro(e.n,e.k,de,p,d,u,cel,cores,area));
  const id=novoId(),cmd=part=>part.cmd.length?part.cmd:[[Command.MOVE,0,0],[Command.LINE,0,0]];
  const lista=quadros(.01).map((v,i)=>buildPath().id(id+':'+i).name(e.n).locked(true).disableHit(true).layer('ATTACHMENT')
    .commands(cmd(v)).strokeColor(v.borda).strokeWidth(v.esp).strokeOpacity(v.op).fillColor(v.cor).fillOpacity(v.preenchimento*v.op).build());
  const ids=lista.map(x=>x.id);
  try{
    await OBR.scene.local.addItems(lista);
    const inicio=performance.now();
    while(performance.now()-inicio<1600){
      const partes=quadros((performance.now()-inicio)/1600);
      await OBR.scene.local.updateItems(ids,items=>{for(const x of items){
        const v=partes[Number(x.id.split(':').pop())];
        x.commands=cmd(v);x.style.strokeOpacity=v.op;x.style.fillOpacity=v.preenchimento*v.op;
      }},true);
      await new Promise(r=>setTimeout(r,C.qual==='desempenho'?115:40));
    }
  }finally{await OBR.scene.local.deleteItems(ids);}
}
