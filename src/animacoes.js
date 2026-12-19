// Quadros vetoriais no cliente. Nenhuma trajetória é gravada como item da cena.
import {armas,janelaArma,VELOZ,persistirVeloz} from './vfx-armas.js';
import {fogo,LAMINA,janelasFogo,persistirFogo} from './vfx-fogo.js';
import { AJUDANTE } from './terra.js';
import { acabouAjudante } from './ajudante.js';
import {terra,janelasTerra,persistirTerra} from './vfx-terra.js';
import {agua,janelaAgua,persistirAgua,uniformes} from './vfx-agua.js';
import {ar,janelaAr,LUFADA,persistirVento} from './vfx-ar.js';
import {reproduzir,reproduzirLote} from './vfx.js';
import OBR,{buildPath,buildEffect,Command} from '@owlbear-rodeo/sdk';
import {novoId,fichaDe,nomeAtual} from './comum.js';
import {geoToken} from './geometria.js';
import {areaFissura} from './terreno.js';
import {seletiva} from './limites.js';
import {blocoToken,tokenNaArea,celulas,contornoCmd,magiaDe} from './areas.js';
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
const palma=[[-.27,.44],[-.52,.07],[-.75,-.21],[-.67,-.28],[-.4,-.09],[-.44,-.64],[-.31,-.69],[-.22,-.23],[-.21,-.87],[-.06,-.9],[0,-.28],[.04,-.97],[.18,-.95],[.22,-.28],[.32,-.78],[.46,-.74],[.45,-.13],[.4,.16],[.23,.48],[.23,.7],[-.24,.7]];
const lanca=[[.58,0],[.23,-.106],[.26,-.032],[-.59,-.017],[-.74,0],[-.59,.017],[.26,.032],[.23,.106]];
const flecha=[[.48,0],[.25,-.09],[.28,-.022],[-.31,-.022],[-.45,-.1],[-.56,-.08],[-.46,0],[-.56,.08],[-.45,.10],[-.31,.022],[.28,.022],[.25,.09]];
const estilhaço=[[.3,0],[-.12,-.11],[-.21,.04],[-.08,.12]];
const chama=[[.39,0],[.07,-.06],[.17,-.14],[-.1,-.12],[-.24,0],[-.1,.12],[.14,.14],[.08,.06]];
function marca(x,y,r){
  const cmd=[];
  for(let i=0;i<4;i++){
    const a=(i+.5)*tau/4;
    cmd.push(...arco(x,y,r,a-.52,a+.52),...mover([[-.11,0],[.14,-.08],[.14,.08]],x+r*Math.cos(a),y+r*Math.sin(a),a,r));
  }
  return cmd;
}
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
  for(const e of f.efx)if(melhoraArma(e))armaVisivel.set(portadorDe(e,origem),e.id);
  for(const e of f.efx){
    if(melhoraArma(e)&&armaVisivel.get(portadorDe(e,origem))!==e.id)continue;
    const {de,cel,destinos,area}=dados(origem,e,visiveis,d);
    const [cor,luz]=coresEfx(e.el,f.mana);
    const id=origem.id+':conj:'+e.id;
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
    if(e.n==='Prancha Telúrica')continue;   // a placa é um item da cena que dá para arrastar (prancha.js)
    // O contorno continua no chão. Só os beneficiários na área recebem a aura.
    let ativos=destinos;
    if(seletiva(e.n)&&e.alvos?.length){
      const casas=new Set(cel.map(c=>c.join(',')));
      ativos=e.alvos.map(id=>visiveis.get(id)).filter(t=>t&&tokenNaArea(casas,blocoToken(t,d))).map(t=>pos(t,d));
    }
    const unicos=new Map(ativos.map(p=>[p.id||p.x+','+p.y,p]));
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
      if(e.n==='Presa Jurada')out.push({id:id+':presa',tok:p.id,x:p.x,y:p.y,tipo:'forma',
        cmd:marca(0,0,r*1.15),cor:'#ff942b',opac:.32,borda:'#ffcd60',bw:r*.047,z:4});
    }
  }
}

function quadro(n,k,de,p,d,t,cel,cores,area){
  const [base,luz]=cores,angulo=Math.atan2(p.y-de.y,p.x-de.x);
  const partes=[], add=(cmd,cor,preenchimento,borda,esp=.019,op=1)=>partes.push({cmd,cor,preenchimento,borda,esp:esp*d,op});
  const fim=1-limite((t-.74)/.26), impacto=limite((t-.54)/.38);
  if(cel.length)add(contornoCmd(cel,d),base,.22,luz,.015,fim);
  if(/^Palma de Thenebris I{1,2}$/.test(n)){
    // I: círculo de 1,5 m. II: círculo de 3 m, portal duplo dourado-violeta, runas em órbita e duas ondas no impacto.
    const sup=n.endsWith(' II'),R=sup?2:1,cy=p.y-1.65*d*R;
    const q=limite((t-.14)/.5), y=p.y-d*1.65*R*(1-q*q);
    if(sup)add(arco(p.x,cy,1.08*d*R,0,tau,.27*d*R),'#0b0414',.5,'#ffd98a',.03,fim);
    add(arco(p.x,cy,.88*d*R,0,tau,.21*d*R),'#160825',.9,'#bb76ff',.046,fim);
    if(sup)for(let i=0;i<6;i++){
      const a=t*2.4+i*tau/6;
      add(mover([[0,-.5],[.22,0],[0,.5],[-.22,0]],p.x+1.08*d*R*Math.cos(a),cy+.27*d*R*Math.sin(a),a,d*.2),'#3a1260',.95,'#ffe3a3',.012,fim);
    }
    add(mover(palma,p.x,y,Math.sin(t*7)*.09,d*R*(.3+.72*q)),'#260d46',.93,sup?'#f2c6ff':'#d58cff',.034,fim);
    if(sup)add(mover(palma,p.x,y,Math.sin(t*7)*.09,d*R*(.3+.72*q)*1.08),'#000000',0,'#ffd98a',.012,fim*.8);
    for(let i=0,raios=sup?9:5;i<raios;i++){
      const a=i*tau/raios,r=d*R*limite((t-.64)*3.6);
      add(pol([[p.x,p.y],[p.x+.45*r*Math.cos(a+.22),p.y+.45*r*Math.sin(a+.22)],[p.x+r*Math.cos(a),p.y+r*Math.sin(a)]],false),base,0,sup&&i%3===0?'#ffd98a':'#d299ff',.028,q===1?fim:0);
    }
    if(sup)for(const atraso of [.56,.7])add(arco(p.x,p.y,d*R*(.15+.95*limite((t-atraso)/.3))),'#7d2cff',0,'#e9b8ff',.04,fim*limite((t-atraso)*6));
  }else if(/^Redirecionar Ataque I{1,2}$/.test(n)){
    // I: o portal de três arcos. II: o mesmo portal com arcos em contrarrotação, núcleo dourado e setas de desvio.
    const sup=n.endsWith(' II');
    for(let j=0;j<3;j++)add(arco(p.x,p.y,d*(.2+t*.47),j*tau/3+t*7,j*tau/3+t*7+1.85,d*.49),base,0,j===0?luz:base,.05,fim);
    if(sup){
      for(let j=0;j<3;j++)add(arco(p.x,p.y,d*(.14+t*.36),j*tau/3-t*9,j*tau/3-t*9+1.5,d*.38),base,0,'#ffd98a',.034,fim);
      add(arco(p.x,p.y,d*(.08+.1*Math.sin(t*Math.PI)),0,tau,d*(.08+.1*Math.sin(t*Math.PI))),'#1a0830',.85,'#ffe7b0',.02,fim);
      for(let j=0;j<4;j++){
        const a=j*tau/4+t*1.6,r=d*(.3+.55*limite((t-.35)*2));
        add(mover([[.2,0],[-.08,-.13],[-.02,0],[-.08,.13]],p.x+r*Math.cos(a),p.y+r*Math.sin(a),a,d*.55),'#3a1260',.9,'#ffd98a',.014,fim*limite((t-.35)*4));
      }
    }
  }else if(/Absorção Sanguínea|Sede Carmesim|Deteriorar Ferimento/.test(n)){
    const drena=n!=='Deteriorar Ferimento';
    for(let j=0;j<8;j++){
      const q=drena?limite((t-j*.036)*1.65):0,a=tau*j/8+q*4;
      const r=d*(.36*(1-q)+.19*Math.sin(q*Math.PI));
      const x=p.x+(de.x-p.x)*q+r*Math.cos(a),y=p.y+(de.y-p.y)*q+r*Math.sin(a);
      add(mover([[.21,0],[0,.075],[-.065,.045],[-.1,0],[-.065,-.05],[0,-.075]],x,y,drena?angulo:a,d*.8),'#970c28',.94,'#ff7182',.015,fim);
    }
    if(drena)add(arco(de.x,de.y,d*(.18+.48*impacto)),'#ff5161',.13,'#ffb7aa',.033,impacto*fim);
  }else if(n==='Espírito da Sorte'||n==='Guardião do Refúgio'){
    const q=limite(t*1.75),x=de.x+(p.x-de.x+.38*d)*q,y=de.y+(p.y-de.y-.42*d)*q-d*Math.sin(q*Math.PI)*.35;
    add(arco(x,y,.095*d),luz,.95,base,.034,fim);
    for(const s of [-1,1])add(mover([[0,0],[s*.33,-.16],[s*.25,.04],[s*.12,.08]],x,y,s*.5*Math.cos(t*38),d),base,.69,luz,.016,fim);
  }else if(n==='Confundir Mente'||n==='Estudar Alvo'||n==='Reconhecimento'){
    const x=p.x,y=p.y-.38*d;
    add(pol([[-.42,0],[-.24,-.125],[0,-.18],[.24,-.125],[.42,0],[.24,.125],[0,.18],[-.24,.125]].map(([a,b])=>[x+d*a,y+d*b])),base,.9,luz,.022,fim);
    add(arco(x+d*.15*Math.sin(t*13),y,.116*d),'#13091f',.93,luz,.019,fim);
    if(n==='Confundir Mente')add(pol(Array.from({length:80},(_,i)=>[x+i*.006*d*Math.cos(i*.22+t*9),y+i*.0035*d*Math.sin(i*.22+t*9)]),false),base,0,luz,.016,fim);
  }else if(/Passos|Recuar|Rastrear/.test(n)){
    for(let i=0;i<6;i++){
      const x=p.x+d*(i%2?.12:-.12),y=p.y+d*(.54-.18*i);
      add(mover([[-.06,.14],[.05,.14],[.06,-.08],[.03,-.14],[-.04,-.14],[-.075,-.04]],x,y,i%2?.2:-.2,d),base,.8,luz,.015,fim*limite(t*6-i*.72));
    }
  }else if(n==='Segredo Espinhoso'){
    const q=limite(t*1.65);
    const ramo=Array.from({length:28},(_,i)=>{
      const u=q*i/27,b=Math.sin(u*15)*d*.13;
      return [de.x+u*(p.x-de.x)-b*Math.sin(angulo),de.y+u*(p.y-de.y)+b*Math.cos(angulo)];
    });
    add(pol(ramo,false),base,0,'#78c875',.05,fim);
    for(let j=3;j<28;j+=3)add(mover([[0,0],[.06,-.16],[.1,0]],...ramo[j],angulo+j*Math.PI,d),'#518537',.95,'#def898',.014,fim);
  }else if(/Aprimorar|Dobra /.test(n)){
    const indice=['Força','Destreza','Constituição','Inteligência','Sabedoria','Carisma','Acelerada','Estendida','Certeira','Eficiente','Mirada'].indexOf(n.split(' ')[1]);
    const lados=3+indice%6,r=d*(.15+.34*limite(2*t));
    for(const s of [-1,1])add(pol(Array.from({length:lados},(_,i)=>{
      const a=tau*i/lados+s*t*2.2;return [p.x+r*Math.cos(a),p.y+r*Math.sin(a)];
    })),base,.075,s===1?luz:base,.025,fim);
    add(mover([[0,-.32],[.08,-.06],[.24,0],[.08,.06],[0,.32],[-.08,.06],[-.24,0],[-.08,-.06]],p.x,p.y,t*3,d),base,.88,luz,.02,fim);
  }else if(/Flecha|Disparo|Tensionar|Cacos de Gelo/.test(n)){
    const gelo=/Gelo|Gélida/.test(n),sangue=/Sangue/.test(n);
    const forma=/Cacos/.test(n)?estilhaço:flecha;
    const total=n==='Cacos de Gelo'?7:1;
    for(let j=0;j<total;j++){
      const q=limite((t-.09-j*.043)/.48),off=(j-(total-1)/2)*d*.14*(1-q);
      const x=de.x+(p.x-de.x)*q-off*Math.sin(angulo),y=de.y+(p.y-de.y)*q+off*Math.cos(angulo)-Math.sin(q*Math.PI)*d*.34;
      add(mover(forma,x,y,angulo,d),sangue?'#b41034':base,.97,gelo?'#dbffff':luz,.024,q===1?fim*.45:1);
    }
  }else if(/Taqat|Elétric|Eletricidade/.test(n)){
    const q=limite(t*1.85),fimLinha=cel.length?2:1;
    const pontos=Array.from({length:19},(_,i)=>{
      const u=i/18*q*fimLinha,b=d*.12*Math.sin(i*9.3+Math.floor(t*14))*Math.sin(i*Math.PI/18);
      return [de.x+(p.x-de.x)*u-b*Math.sin(angulo),de.y+(p.y-de.y)*u+b*Math.cos(angulo)];
    });
    add(pol(pontos,false),base,0,base,.115,fim);
    add(pol(pontos,false),base,0,luz,.036,fim);
  }else if(n==='Prancha Telúrica'){
    // a placa sobe do chão ao lado do conjurador, com lascas girando em volta
    const q=limite(t/.55),r=de.r||d/2,x0=de.x+r*1.08,sub=(1-q*q)*d*.9;
    add(pol([[x0,de.y-d+sub],[x0+d*.92,de.y-d*.96+sub],[x0+d*.94,de.y+d],[x0+d*.04,de.y+d*.97]]),'#6a5236',.88,'#e0c48e',.03,fim);
    for(let j=0;j<6;j++){
      const a=j*tau/6+t*3.2,rr=d*(.35+.85*q);
      add(mover(estilhaço,x0+d*.47+rr*Math.cos(a),de.y+rr*.55*Math.sin(a),a,d*.6),'#7a5b3a',.92,'#c9a46a',.012,fim*(1-.6*q));
    }
  }else if(n===LUFADA&&cel.length>=2){
    // A largura par desloca o centro em meia casa. Partir do primeiro
    // par da mira, mesmo que o conjurador tenha se movido após confirmar.
    const ang=area.ang*Math.PI/180,ux=Math.cos(ang),uy=Math.sin(ang);
    const passo=d/Math.max(Math.abs(ux),Math.abs(uy));
    const x=(cel[0][0]+cel[1][0]+1)*d/2-ux*passo/2;
    const y=(cel[0][1]+cel[1][1]+1)*d/2-uy*passo/2;
    const comp=cel.length/2*passo;
    for(let j=0;j<9;j++){
      const faixa=((j%3)-1)*.62+Math.sin(j*2.1)*.12,q=(t*1.35+j*.137)%1,cab=q*comp,cauda=Math.max(0,cab-d*(1.1+.5*(j%2)));
      const pts=Array.from({length:12},(_,k)=>{
        const u=cauda+(cab-cauda)*k/11,o=d*(faixa+Math.sin(u/d*2.6+j)*.09*(1-k/11));
        // Na diagonal, inclinar as faixas acompanhando o degrau da grade.
        if(Math.abs(ux*uy)>.49){
          return [x+ux*u,y+uy*u+o*.52];
        }
        return [x+ux*u-uy*o,y+uy*u+ux*o];
      });
      add(pol(pts,false),base,0,j%3===1?luz:'#e8fbff',.04+.02*(j%2),fim*Math.sin(Math.PI*Math.min(1,q*1.15)));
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
      else if(n==='Equinócio'||n==='Fado')cmd.push(...mover([[0,-.46],[.08,-.08],[.34,0],[.08,.08],[0,.46],[-.08,.08],[-.34,0],[-.08,-.08]],x,y,t*4,z));
      else if(n==='Thenebris Hudur')cmd.push(...mover(palma,x,y-z*.3,i*.1,z*.56));
      else if(n==='Explosão Distorcida')cmd.push(...mover(estilhaço,x,y,Math.atan2(y-p.y,x-p.x)+t*3,z*1.8));
      else cmd.push(...arco(x,y,z*.32,0,tau,z*.19));
    }
    add(cmd,base,.6,luz,.022,fim);
  }else if(n==='Presa Jurada'){
    add(marca(p.x,p.y,(p.r||d/2)*(1.1+(1-t)**3)),base,0,'#ffda7a',.045,fim);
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
        add(mover(k==='arma'||/Ataque|KIAI|Golpe/.test(n)?lanca:k==='fraco'?estilhaço:chama,
          x+r*Math.cos(a),y+r*Math.sin(a),a+(k==='fraco'?Math.PI:Math.PI/2),d*.64),tom,.78,luz,.016,fim);
      }
    }
  }
  if(n!=='Prancha Telúrica')add(arco(p.x,p.y,d*(.1+.77*impacto)),base,0,luz,.045,fim*impacto);
  return partes;
}

/* Prancha Telúrica: voo (pontos [início, fim]) e estilhaço (pontos [onde quebra]) */
const pontoPrancha=e=>Array.isArray(e.pontos)&&e.pontos.length>=(e.fase==='voo'?2:1)&&e.pontos.every(ponto);
const placa=[[-.46,-1],[.46,-.96],[.48,1],[-.42,.97]];
const giro=(pts,x,y,a,r)=>pts.map(([u,v])=>[x+r*(u*Math.cos(a)-v*Math.sin(a)),y+r*(u*Math.sin(a)+v*Math.cos(a))]);
function quadroPrancha(e,d,t){
  const partes=[],add=(cmd,cor,preenchimento,borda,esp=.019,op=1)=>partes.push({cmd,cor,preenchimento,borda,esp:esp*d,op});
  const pedra='#6a5236',veio='#e0c48e',lasca='#7a5b3a';
  const quebra=(p,u)=>{
    // a placa se parte em lascas que voam para fora e caem, com um anel de poeira
    const q=limite(u),fim=1-limite((u-.6)/.4);
    add(arco(p.x,p.y,d*(.3+1.3*q),0,tau,d*(.18+.8*q)),'#8a6a44',.18*fim,'#c9a46a',.03,fim);
    for(let j=0;j<11;j++){
      const a=j*tau/11+j*.37,r=d*(.15+1.25*q*(.6+.4*Math.sin(j*2.7)**2)),cai=d*.5*q*q;
      add(mover(estilhaço,p.x+r*Math.cos(a),p.y+r*Math.sin(a)*.8+cai,a+q*6*(j%2?1:-1),d*(.9-.35*q)),lasca,.95,'#c9a46a',.012,fim);
    }
  };
  if(e.fase==='voo'){
    const [a,b]=e.pontos,q=limite(t/.72),x=a.x+(b.x-a.x)*q,y=a.y+(b.y-a.y)*q,ang=Math.atan2(b.y-a.y,b.x-a.x);
    const fim=1-limite((t-.86)/.14);
    for(let j=1;j<=5;j++){
      const k=Math.max(0,q-j*.06),px=a.x+(b.x-a.x)*k,py=a.y+(b.y-a.y)*k;
      add(arco(px,py,d*(.18+.05*j),0,tau,d*(.12+.04*j)),'#8a6a44',.22*(1-j/6),'#c9a46a',.01,fim*(1-j/6)*(q<1?1:1-limite((t-.72)/.14)));
    }
    add(pol(giro(placa,x,y,ang+Math.PI/2+Math.sin(q*Math.PI)*.35,d)),pedra,.9,veio,.03,fim);
  }else quebra(e.pontos[0],t/.8);
  return partes;
}

// Uma operação local por quadro, aguardando o SDK. Só o evento inicial passa pela rede.
export async function animar(t,e,tokens,d,C,sinal){
  if(typeof e.n!=='string'||!e.n||C.efxv===false)return;
  if(nomeAtual(e.n)!==e.n)e={...e,n:nomeAtual(e.n)};
  const {de,destinos,cel,area}=dados(t,e,tokens,d);
  if(!destinos.length)return;
  const deFogo=Object.hasOwn(fogo,e.n);
  const deArma=Object.hasOwn(armas,e.n);
  if(deFogo||deArma||Object.hasOwn(terra,e.n)){
    const mana=deArma?fichaDe(t)?.mana:null;
    const itens=deArma?[janelaArma(e,de,destinos[0],d,mana,coresEfx(e.el,mana))]:
      deFogo?janelasFogo(e,destinos[0],d,cel,area):janelasTerra(e,de,destinos,d,cel,area);
    if(!itens.length)return;
    const partes=itens.map(j=>{
      const b=buildEffect().id(novoId()).name(e.n).effectType('STANDALONE').blendMode('SRC_OVER')
        .width(j.lado).height(j.lado).position(j.position).layer(area?'DRAWING':'ATTACHMENT')
        .locked(true).disableHit(true).sksl(j.shader).uniforms(uniformes({prog:0,budget:10,...j.uni}));
      if(j.tok)b.attachedTo(j.tok).disableAttachmentBehavior(['SCALE','ROTATION','COPY','LOCKED']);
      return {item:b.build(),mover:j.mover,fase:j.fase};
    });
    return reproduzirLote(OBR.scene.local,partes,itens[0].ms,C.qual==='desempenho',sinal);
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
    return reproduzir(OBR.scene.local,item,ms,C.qual==='desempenho',mover);
  }
  const cores=coresEfx(e.el,fichaDe(t)?.mana);
  const fase=e.n==='Prancha Telúrica'&&(e.fase==='voo'||e.fase==='estilhaca')&&pontoPrancha(e);
  const quadros=fase?u=>quadroPrancha(e,d,u):u=>destinos.flatMap(p=>quadro(e.n,e.k,de,p,d,u,cel,cores,area));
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
