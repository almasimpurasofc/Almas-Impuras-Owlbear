// Cap. 7, verbetes 05 a 15. Cada disparo usa uma janela pequena e o
// relógio compartilhado de Ar. Somente a animação depende do acerto.
import {biblioteca} from './vfx.js';
const base=biblioteca+`
half4 tinta(float3 pigmento,float dens,float luz){
  float a=sat(dens+luz);
  float3 c=pigmento*dens+mix(pigmento,float3(1.),.81)*luz;
  return half4(half3(clamp(c,0.,a)),half(a));
}
float gota(float2 q,float tam){
  q/=tam;
  q.x*=1.35;
  return 1.-smoothstep(.81,1.,length(q)+max(-q.y,0.)*abs(q.x)*1.6);
}
float cristal(float2 p,float l,float w){
  float a=abs(p.x)/l+abs(p.y)/w;
  return (1.-smoothstep(.88,1.,a))*(.42+.33*step(0.,p.y)+.25*step(0.,p.x));
}
`;
const inicio=base+`
uniform float prog;
uniform float budget;
uniform float lado;
uniform float escala;
uniform float2 eixo;
uniform float acerto;
half4 main(float2 coord){
  float t=prog;
  float2 p=(coord-.5*lado)/escala;
  float2 z=float2(dot(p,eixo),dot(p,float2(-eixo.y,eixo.x)));
  float h=0.,c=0.;
`;
const rubi='float3(.91,.019,.106)',azul='float3(.10,.71,.97)';
const efeito=(ms,cor,corpo)=>[ms,inicio+corpo+'return tinta('+cor+',h,c);}'];
const feiticos={
 'Absorção Sanguínea':efeito(1480,rubi,`
  float f=sino(fase(t,0.,.76)),costura=fase(t,.66,1.);
  if(t<.76){
    for(int i=0;i<3;i++){
      float j=float(i)-1.;
      float y=z.y-j*.28*f-.16*sin(z.x*4.+j+t*15.)*f;
      float r=rastro(z.x,.19,.5+1.53*f);
      h+=f*(brilho(y,.098)*r+gota(float2(z.x-.1,y),.13));
      c+=f*brilho(y,.023)*r;
    }
  }
  if(costura>0.){
    float2 q=float2(p.x+.29,p.y+.25*p.x);
    float a=1.-costura;
    float linha=brilho(abs(q.x)-.18*a,.058)*fio(q.y,.96);
    float pontos=fio(sin(q.y*18.),.4)*fio(q.x,.34)*fio(q.y,.85);
    h+=sino(costura)*(linha+pontos);c+=sino(costura)*pontos;
  }
 `),
 'Bênção de Aqua':efeito(1640,azul,`
  float v=fase(t,.37,.92);
  for(int i=0;i<6;i++){
    float j=float(i),u=fase(t,.027*j,.56+.032*j);
    float a=j*2.4+u*.87;
    float2 q=p-float2(cos(a),sin(a))*(1.64-1.38*sai(u));
    h+=gota(q,.142)*sino(u);
    c+=gota(q+.034,.068)*sino(u);
  }
  float y=p.y+1.1-2.2*v+.16*sin(p.x*4.+t*10.);
  h+=brilho(y,.23)*fio(p.x,1.05)*sino(v);
  c+=brilho(y,.045)*fio(p.x,.97)*sino(v);
  c+=onda(p,.85*(1.-fase(t,.64,1.)),.051)*sino(fase(t,.64,1.));
 `),
 'Cacos de Gelo':efeito(1390,azul,`
  float u=fase(t,.22,.64),f=smoothstep(.0,.23,t)*(1.-smoothstep(.61,.73,t));
  for(int i=0;i<5;i++){
    float j=float(i)-2.;
    float2 q=z-float2(-.135*abs(j),j*.41*(1.-u)*(.55+.75*sino(u)));
    q.y+=j*.17*q.x;
    float g=cristal(q,.47,.118);
    h+=f*(g+.37*brilho(q.y,.068)*rastro(q.x,0.,1.22)*sino(u));
    c+=f*(g*g+.4*fio(q.y,.018)*fio(q.x,.42));
  }
  if(acerto>.5&&t>.62){
    float v=fase(t,.62,1.);
    float2 r=p;
    for(int i=0;i<6;i++){
      float2 q=r-float2(.67*sai(v),0.);
      h+=sino(v)*(gota(q,.29)*(1.-v)+cristal(q,.32,.14)*v);
      c+=sino(v)*smoothstep(.28,.55,v)*cristal(q,.39,.09);
      r=float2(.5*r.x-.866*r.y,.866*r.x+.5*r.y);
    }
  }
 `),
 'Deteriorar Ferimento':efeito(1300,rubi,`
  if(acerto<.5)return tinta(float3(.91,.019,.106),gota(p-float2(.448,-.746),.19)*sino(t),0.);
  float u=fase(t,0.,.61),v=fase(t,.52,1.);
  float a=-1.03+6.283*u*u;
  float2 q=p-float2(cos(a),sin(a))*.87;
  h+=gota(q,.185)*(1.-v);
  c+=gota(q+.045,.062)*(1.-v);
  if(v>0.){
    float2 r=p;
    for(int i=0;i<8;i++){
      float x=(.94-r.x)/(.1+.82*sai(v));
      float esp=smoothstep(0.,.1,x)*(1.-smoothstep(.9,1.,x))*fio(r.y,.017+.198*(1.-sat(x)));
      h+=esp*sino(v);c+=esp*fio(r.y,.051)*sino(v);
      r=.707107*float2(r.x-r.y,r.x+r.y);
    }
    h+=onda(p,.92,.046)*sino(v);
  }
 `),
 'Flecha de Sangue':efeito(1210,rubi,`
  float f=smoothstep(0.,.29,t)*(1.-smoothstep(.63,.73,t));
  float u=fase(t,.61,1.);
  for(int i=0;i<5;i++){
    float a=float(i)*2.4;
    float2 q=z-float2(cos(a),sin(a))*(.86*(1.-sai(fase(t,0.,.33)))+sai(u));
    h+=gota(q,.144)*(sino(fase(t,0.,.33))+sino(u));
  }
  float y=abs(z.y);
  float ponta=fio(z.x+y*1.42-.62,.19)*fio(y,.45);
  float penas=fio(z.x+.68+y*.84,.092)*fio(y,.23);
  h+=f*penas;
  h+=f*(ponta+brilho(y,.082)*rastro(z.x,.28,1.4));
  c+=f*(.53*ponta+brilho(y,.023)*rastro(z.x,.41,1.07));
 `),
 'Flecha Gélida':efeito(1440,azul,`
  float f=smoothstep(0.,.22,t)*(1.-smoothstep(.58,.67,t));
  float x=z.x+.64*(1.-fase(t,0.,.24));
  h+=f*(brilho(z.y,.085)*rastro(x,.31,2.)+cristal(float2(x-.24,z.y),.39,.153));
  c+=f*(fio(z.y,.031)*rastro(x,.49,1.74)+cristal(float2(x-.34,z.y),.28,.064));
  if(acerto>.5&&t>.59){
    float u=fase(t,.59,1.);
    float r=max(abs(p.x),abs(p.y));
    h+=particulas(p,u,budget)+.43*sino(u)*fio(r,3.);
    float frente=2.76*sai(u);
    float2 floco=p-2.*clamp(floor(.5*p+.5),-1.,1.);
    float2 g=abs(floco);
    float pontas=min(g.x,abs(.5*g.x-.866*g.y));
    float janela=sino(fase(u,.18,1.))*fio(length(g),.67);
    c+=janela*fio(pontas,.068)+.31*sino(u)*brilho(r-frente,.058);
    h+=janela*.67*brilho(pontas,.13)+.68*sino(u)*brilho(r-frente,.18);
  }
 `),
 'Sede Carmesim':efeito(1290,rubi,`
  float u=t<.51?fase(t,0.,.51):fase(t,.51,1.);
  float r=t<.51?.73:.82*(1.-u*u);
  float2 q=p*float2(1.,1.25);
  float m=sino(u);
  float lua=(1.-smoothstep(r,r+.07,length(q)))*
    smoothstep(.91*r,r+.04,length(q-float2(.36*m,.08*m)));
  h+=m*(1.75*lua+onda(q,r,.085)*(.48-.43*p.x));
  c+=m*(.39*lua+brilho(length(p),.26)*sino(fase(u,.28,.84)));
 `)
};

// O mesmo campo cobre as casas confirmadas na mira na abertura, enquanto
// a magia está ativa e ao encerrar. A fase contínua usa o relógio do Owlbear.
const campos={
 'Chão Escorregadio':`
  float r=max(abs(p.x),abs(p.y));
  float x=p.x+.47*p.y;
  float veio=abs(abs(p.x+.055*sin(p.y*11.))-.64*abs(p.y));
  float faixa=fract(.5*x-.24*tempo)*2.-1.;
  h+=mascara*(.19+.14*fio(veio,.026)+.17*fio(faixa,.26));
  c+=mascara*(.27*fio(faixa,.052)+.4*brilho(1.-r,.021));
  c+=frente*brilho(r-progresso,.042);
 `,
 'Estouro Gélido':`
  float r=max(abs(p.x),abs(p.y));
  float j=floor(5.*p.x);
  float2 q=float2(fract(5.*p.x)-.5,p.y);
  float a=.22+.54*fract(abs(j*3.531));
  float y=q.y+.69*a+.26*sin(j*18.)-.67*(1.-progresso);
  float faceta=1.-smoothstep(.79,1.,abs(q.x)*2.6+abs(y-.55)/a);
  float reflexo=.5+.5*cos(tempo*2.+j*7.);
  float cubo=brilho(r-.97,.022)+.59*brilho(max(abs(p.x),abs(p.y+.18))-.74,.022);
  h+=mascara*(.14+.37*cubo+faceta*.41);
  c+=mascara*(.35*cubo+faceta*reflexo*.48*step(.0,q.x));
  c+=frente*brilho(length(p),.31);
 `,
 'Nuvem de Neblina':`
  float r=length(p);
  float2 q=p+float2(.08*sin(tempo+p.y*6.),.09*cos(.84*tempo+p.x*5.));
  float vol=.58+.13*sin(5.*q.x+tempo)+.16*cos(6.*q.y-tempo*.62);
  float celulas=sin(q.x*9.+tempo*.49)*cos(q.y*8.-tempo*.78);
  float nevoa=(1.-smoothstep(.57+.09*celulas,1.,r))*(.25+vol*.45+.084*celulas);
  float faixa=length(q-float2(.19*cos(tempo),.24*sin(.72*tempo)));
  c+=mascara*brilho(faixa-.51,.13)*.18;
  h+=mascara*nevoa*.52;
  c+=mascara*nevoa*.75;
  c+=frente*.45*brilho(length(q)-progresso*.8,.11);
 `,
 'Névoa Congelante':`
  float2 v=(coord-origem)/unidade;
  float2 casa=floor(v+fract(origem/unidade))+.5-fract(origem/unidade);
  float2 passos=floor(abs(casa)+.75);
  if(dot(casa,eixo)<length(casa)*.707105||max(passos.x,passos.y)+floor(min(passos.x,passos.y)*.5)>alc)return half4(0.);
  float x=dot(v,eixo)/alc;
  float y=dot(v,float2(-eixo.y,eixo.x))/alc;
  if(x<=0.||abs(y)>x+.02)return half4(0.);
  float fiapos=.14*sin(29.*y-2.*tempo+6.*x)+.11*sin(x*13.+tempo*2.+y*9.);
  float faixa=x+.067*sin(11.*y+2.*tempo)+.23*fiapos;
  float borda=1.-smoothstep(.71,1.06,abs(y)/(x+.02));
  float onda1=brilho(faixa-progresso,.12);
  float onda2=brilho(faixa-.71*progresso,.08);
  h+=borda*(.32*mascara+.56*onda1+.37*onda2)*(1.+fiapos);
  c+=borda*(.22+.17*sin(faixa*18.-tempo*3.))*mascara;
 `
};
export const fimArea=n=>Object.hasOwn(campos,n);
const comumArea=`
uniform float lado;
uniform float unidade;
uniform float alc;
uniform float2 origem;
uniform float2 eixo;
`;
function campo(n,ativo){
  const cone=n==='Névoa Congelante';
  const dist=cone?'length(coord-origem)/(alc*unidade)':n==='Nuvem de Neblina'?'length(p)':'max(abs(p.x),abs(p.y))';
  return base+comumArea+(ativo?'uniform float time;':'uniform float prog;uniform float budget;uniform float saindo;')+`
half4 main(float2 coord){
  float2 p=2.*coord/lado-1.;
  float h=0.,c=0.;
  float dist=${dist};
  ${ativo?'float tempo=time; float progresso=1.; float frente=0.; float op=1.;':`
    float tempo=prog*2.9;
    float progresso=saindo>.5?1.-prog:sai(fase(prog,0.,.87));
    float frente=sino(prog);
    float op=saindo>.5?1.-prog:smoothstep(0.,.14,prog)*(1.-smoothstep(.66,1.,prog));`}
  float mascara=1.-smoothstep(progresso-.12,progresso+.03,dist);
  ${campos[n]}
  return tinta(float3(.17,.68,.96),h*op,c*op);
}`;
}
export const agua={...feiticos};
export const continuosAgua={};
for(const n in campos){
  agua[n]=[n==='Estouro Gélido'?1160:1450,campo(n,false)];
  continuosAgua[n]=campo(n,true);
}
continuosAgua['Deteriorar Ferimento']=base+`
uniform float2 size;
uniform float time;
half4 main(float2 coord){
  float2 q=(coord/size-.5)*2.;
  float pulso=.93+.07*sin(time*4.);
  return tinta(${rubi},gota(q,.91*pulso),gota(q+.19,.27));
}`;
// Quando a mesa prolonga uma instantânea, o vestígio acompanha o alvo.
const vestigio=cor=>base+`
uniform float time;
uniform float2 size;
half4 main(float2 coord){
  float2 p=coord/size-.5;
  float a=time*1.3;
  float2 q=p-float2(cos(a),sin(a))*.39;
  return tinta(${cor},gota(q,.067),gota(q+.01,.031));
}`;
continuosAgua.sangue=vestigio(rubi);
continuosAgua.geada=vestigio(azul);

function janelaCampo(e,cel,area,d){
  const xs=cel.map(c=>c[0]),ys=cel.map(c=>c[1]);
  const x=Math.min(...xs),y=Math.min(...ys);
  const lado=Math.max(Math.max(...xs)+1-x,Math.max(...ys)+1-y)*d;
  const ang=(area.ang||0)*Math.PI/180;
  const [ox,oy]=area.o||[x,y];
  return {position:{x:x*d,y:y*d},lado,uni:{lado,unidade:d,alc:area.R,
    origem:{x:(ox-x)*d,y:(oy-y)*d},eixo:{x:Math.cos(ang),y:Math.sin(ang)}}};
}
const fase=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
export function janelaAgua(e,de,p,d,cel,area,ferido){
  if(fimArea(e.n)){
    if(!cel.length)return;
    const j=janelaCampo(e,cel,area,d);
    j.uni.saindo=e.encerrarAgua?1:0;
    return j;
  }
  let a=de,b=p,viagem;
  const raioAlvo=Math.max(d*.22,p.r||.5*d);
  const raio=e.n==='Flecha Gélida'&&e.acerto?(Math.max(1,Math.round(2*raioAlvo/d))+2)*d/6:raioAlvo;
  let meio=raio*1.86;
  switch(e.n){
    case 'Absorção Sanguínea':
      a=p;b=de;viagem=t=>sai(fase(t,.12,.66));meio=Math.max(meio,raio*2.18);break;
    case 'Cacos de Gelo':viagem=t=>fase(t,.22,.64)**1.65;break;
    case 'Flecha de Sangue':
      if(e.ferido&&!ferido)return;
      a=ferido||p;
      if(a.id===p.id)a={x:p.x,y:p.y-raio*.15};
      viagem=t=>fase(t,.32,.63)**2;break;
    case 'Flecha Gélida':
      viagem=t=>fase(t,.23,.61)**2;meio=raio*(e.acerto?3:2.16);break;
    case 'Sede Carmesim':a=p;b=de;viagem=t=>t<.51?0:1;break;
    default:a=p;
  }
  const dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy);
  const eixo=dist?{x:dx/dist,y:dy/dist}:{x:1,y:0};
  const pos=u=>({x:a.x+dx*u-meio,y:a.y+dy*u-meio});
  const lado=meio*2;
  return {position:pos(0),lado,uni:{lado,escala:raio,eixo,acerto:e.acerto||e.espinhos?1:0},
    mover:viagem&&dist?(item,t)=>{item.position=pos(viagem(t));}:undefined};
}
function sai(x){return 1-(1-x)**3;}
export const uniformes=uni=>Object.entries(uni).map(([name,value])=>({name,value}));
export function persistirAgua(out,id,e,p,d,cel,area){
  if(fimArea(e.n)){
    if(!cel.length)return;
    const {position,lado,uni}=janelaCampo(e,cel,area,d);
    out.push({...position,id:id+':agua',tipo:'aura',sksl:e.n,uni:uniformes(uni),w:lado,z:.2,camada:'DRAWING'});
    return;
  }
  if(!p)return;
  const r=p.r||d/2,gota=e.n==='Deteriorar Ferimento';
  const w=gota?.46*r:2.55*r;
  out.push({id:id+':agua',tok:p.id,tipo:'aura',w,z:4,uni:[],
    sksl:gota?e.n:/Sang|Carmesim/.test(e.n)?'sangue':'geada',
    x:p.x-w/2+(gota?.448*r:0),y:p.y-w/2-(gota?.746*r:0)});
}
