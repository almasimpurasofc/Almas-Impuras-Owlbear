// Magias 16–23. Medidas em raios do token, salvo a célula de Fissura.
import { biblioteca } from './vfx.js';
import { AJUDANTE, DANCA, laminas } from './terra.js';

const pedra=biblioteca+`
const float TAU=6.2831853;
float2 gira(float2 q,float a){
  float c=cos(a),s=sin(a);
  return float2(q.x*c-q.y*s,q.x*s+q.y*c);
}
float grao(float n){return fract(73.17*fract(n*.193+1.19)*fract(n*.317+.73));}
float2 polar(float a){return float2(cos(a),sin(a));}
float faceta(float2 q){
  return max(max(abs(q.y+.155*q.x),abs(q.x-.15*q.y)),max(abs(.74*q.x+.68*q.y),abs(.69*q.x-.82*q.y))*1.06);
}
float4 mineral(float2 q,float d,float tom){
  float luz=.32-.24*q.y-.13*q.x+.17*step(q.x*.67,q.y)+.12*step(q.y,-.5*q.x);
  float veio=1.-smoothstep(.015,.043,abs(q.y+.38*q.x+.24+.07*sin(6.*q.x)));
  float3 terra=mix(float3(.17,.078,.048),float3(.86,.55,.30),sat(luz+tom));
  terra+=float3(.62,.42,.23)*(.45*veio+.79*brilho(d-.88,.049)*sat(.63-q.y));
  terra*=1.-.68*smoothstep(.92,.98,d);
  return float4(min(terra,float3(1.)),1.)*(1.-smoothstep(.97,1.02,d));
}
float4 rocha(float2 q){return mineral(q,faceta(q),0.);}
float4 cobre(float4 fundo,float4 topo){return topo+(1.-topo.a)*fundo;}
float4 ouro(float k){return float4(1.,.69,.28,1.)*sat(k);}
float4 poeira(float k){return float4(.8,.53,.31,1.)*sat(k);}
float4 lascas(float2 p,float u,float tam,float limite){
  float4 c=float4(0.);
  if(u<=0.||u>=1.)return c;
  for(int i=0;i<10;i++){
    float j=float(i);
    if(j<limite){
      float h=grao(j+8.);
      float2 q=p-tam*float2((h-.5)*3.3*u,-(.65+grao(j+5.)*2.7)*u+3.28*u*u);
      q=gira(q,h*6.+u*(3.+j))/(.145*tam*(1.-u*.84)*(.48+h));
      c=cobre(c,rocha(q)*smoothstep(0.,.065,u));
    }
  }
  return c*(1.-smoothstep(.68,1.,u));
}
float4 gume(float2 p){
  float x=p.x+.08;
  float w=max(.001,min(.126+.026*x,(.96-x)*.48));
  float d=max(abs(p.y)/w,abs(x-.24)/.72);
  float4 c=mineral(float2(x,p.y/w),d,.13);
  c=cobre(c,ouro(fio(p.y+.89*w,.026)*fio(x-.24,.70)));
  c=cobre(c,rocha((p+float2(.52,0.))/float2(.087,.246)));
  return cobre(c,rocha((p+float2(.73,0.))/float2(.15,.061)));
}
`;
const cena=pedra+`
uniform float prog;
uniform float budget;
uniform float lado;
uniform float escala;
uniform float2 eixo;
uniform float fim;
uniform float ordem;
half4 main(float2 coord){
  float2 p=(coord-.5*lado)/escala;
  float2 z=float2(dot(eixo,p),dot(float2(-eixo.y,eixo.x),p));
  float t=prog;
  float4 cor=float4(0.);
`;
const flash=corpo=>cena+corpo+'return half4(cor);}';
// Durante a dissolução do corpo o próprio shader já mostra os fragmentos
// do anel. A troca para o shader contínuo não deixa a silhueta vazia.
const anelAjudante=`
half4 anelAjudante(float2 p,float tempo){
  float r=length(p);
  if(r<.745||r>.985)return half4(0.);
  float a=atan(p.y,p.x)*.7957747+tempo*.118;
  float j=floor(a+.5);
  float ciclo=tempo*1.58+j*2.513274;
  float x=fract(a+.5)-.5;
  float y=r-.863-.031*sin(ciclo);
  float d=max(abs(y)*13.8,abs(x)*8.4+abs(y)*5.8);
  float alpha=(1.-smoothstep(.78,1.,d))*(.68+.16*sin(ciclo));
  float3 tom=mix(float3(.49,.24,.09),float3(.99,.79,.43),smoothstep(-.057,.052,-y-.34*x));
  return half4(half3(tom*alpha),half(alpha));
}`;
const ajudante=anelAjudante+flash(`
  float f=fase(t,.07,.71);
  float abaixa=.09*sino(fase(t,.66,.82));
  float4 corpo=float4(0.);
  float2 b=p-float2(0.,abaixa);
  float2 q=float2(abs(b.x),b.y);
  // Duas botas, tronco, punhos e cabeça surgem em estratos.
  corpo=rocha((q-float2(.24,.61))/float2(.185,.26));
  corpo=cobre(corpo,rocha((b-float2(0.,.09))/float2(.415,.38)));
  corpo=cobre(corpo,rocha((q-float2(.57,.15))/float2(.153,.31)));
  corpo=cobre(corpo,rocha((q-float2(.49,-.14))/float2(.222,.20)));
  corpo=cobre(corpo,rocha((b+float2(0.,.486))/float2(.339,.315)));
  corpo=cobre(corpo,ouro(fio(q.x-.145,.072)*fio(q.y+.48,.044)*smoothstep(.63,.73,t)));
  float frente=.96-1.91*f;
  float arco=length(p*float2(.78,1.6)-float2(0.,1.25));
  cor=poeira(brilho(arco-.61,.11)*sino(t));
  if(fim<.5){
    cor=cobre(cor,corpo*smoothstep(frente-.08,frente+.06,b.y)*(1.-smoothstep(.8,1.,t)));
    for(int i=0;i<9;i++){
      float j=float(i);
      float u=fract(2.7*t+j*.29);
      float2 centro=float2((grao(j)-.5)*(1.94-u),mix(.86,frente,u)-sino(u)*.47);
      cor=cobre(cor,rocha(gira(p-centro,u*5.)/.091)*sino(u)*(1.-f));
    }
  }
  if(fim<.5&&t>.77){
    cor=cobre(cor,float4(anelAjudante(p/1.29,t-1.))*smoothstep(.77,.94,t));
  }
  float queda=fim>.5?t:fase(t,.65,1.);
  cor=cobre(cor,lascas(p-float2(0.,fim>.5?0.:.48),queda,.84,budget));
`);

// Mesmo contorno no instante do encaixe e durante a sustentação.
const placas=`
  float r=length(p);
  float setor=(atan(p.y,p.x+.00001)/TAU+.5)*10.;
  float j=floor(setor);
  float u=fase(forma,.057*abs(j-7.),.62+.057*abs(j-7.));
  float2 q=float2((fract(setor)-.5)*2.13,(r-1.05-.48*(1.-sai(u)))/.194);
  q.y+=.25*abs(q.x);
  float d=max(max(abs(q.x),abs(q.y)),.635*(abs(q.x)+abs(q.y)));
  cor=mineral(q,d,.084)*smoothstep(0.,.2,u);
  cor=cobre(cor,ouro(.78*brilho(q.y+.83,.086)*fio(q.x,.8)*u*(.6+.38*cos(relogio*2.+j))));
`;
const crosta=`
  float a=atan(p.y,p.x+.00001);
  float r=length(p)+.034*cos(7.*a)+.048*sin(11.*a);
  float faixa=(r-.83)/.33;
  float x=(a/TAU+.5)*15.+.17*sin(faixa*5.+a*4.);
  float2 q=float2(2.*fract(x)-1.,2.*faixa-1.+.28*sin(floor(x)*5.));
  float d=faceta(q);
  float mascara=smoothstep(.55,.98,forma);
  float nervo=brilho(d-.96,.064);
  cor=poeira(.6*nervo*forma);
  cor=cobre(cor,mineral(q,d,grao(floor(x))*.38-.29)*mascara);
  cor=cobre(cor,ouro(.2*nervo*(.65+.35*sin(relogio*1.9+a*3.))*forma));
`;
const guarda=`
  float2 q=abs(p);
  float2 v=float2(min(q.x,q.y),max(q.x,q.y));
  float x=v.x/(.79*forma+.001);
  float h=v.y-1.27+.15*abs(x)-.044*sin(relogio*3.1-abs(x)*3.);
  float junta=fract(x*4.+.5);
  float d=max(abs(x),max(abs(h)/.092,abs(junta-.5)*2.12));
  cor=mineral(float2(x,h*8.),d,.05);
  cor=cobre(cor,ouro((.35+.59*brilho(x-fract(relogio*.8),.17))*brilho(h-.076,.03)*fio(x,1.)));
  cor*=smoothstep(0.,.14,forma);
`;
const danca=`
  for(int i=0;i<3;i++){
    float j=float(i);
    if(j<saldo){
      float u=fase(forma,j*.19,.61+j*.19);
      float ang=relogio*1.48+j*TAU/3.-1.57;
      float2 q=p-polar(ang)*(1.34+.05*sin(3.*relogio+j));
      q.y-=.74*(1.-sai(u));
      cor=cobre(cor,gume(gira(q,-ang-1.16)/.71)*smoothstep(0.,.27,u));
    }
  }
`;
const sustentados={'Armadura de Terra':placas,'Casca Rochosa':crosta,[DANCA]:danca,'Escudo Pétreo':guarda};
// Cinco fragmentos no anel externo. Sem partículas no retrato, nem
// atualizações por quadro do SDK enquanto o token mantém o vínculo.
export const continuosTerra={
  [AJUDANTE]:anelAjudante+`
    uniform float time;
    uniform float2 size;
    half4 main(float2 coord){
      float2 p=coord/size*2.-1.;
      return anelAjudante(p,time);
    }`
};
export const terra={
  [AJUDANTE]:[1850,ajudante],
  'Arremessar Rocha':[1580,flash(`
    float u=fase(t,.16,.72),v=fase(t,.71,1.);
    float peso=smoothstep(0.,.17,t)*(1.-smoothstep(.715,.78,t));
    float2 q=gira(p,-u*2.56)/(.73+.14*sino(u));
    cor=poeira(.45*sino(u)*brilho(z.y,.23)*rastro(z.x,-.31,1.64));
    cor=cobre(cor,rocha(q)*peso);
    cor=cobre(cor,ouro(.77*onda(p,sai(v)*1.34,.095)*sino(v)));
    cor=cobre(cor,lascas(p,v,1.13,budget));
  `)],
  'Lanças de Terra':[1740,flash(`
    float atraso=.144*ordem;
    float u=fase(t,.21+atraso,.48+atraso),v=fase(t,.47+atraso,.71+atraso);
    if(t<.02||t>=.71+atraso)return half4(0.);
    // Só sombrear as faces da haste e da ponta dentro da faixa de voo.
    if(t<.54+atraso&&abs(z.y)<.4){
      float forma=smoothstep(.02,.21,t)*(1.-smoothstep(.48+atraso,.54+atraso,t));
      float2 q=z/float2(.88,.09);
      cor=poeira(.6*brilho(z.y,.12)*rastro(z.x,0.,1.65)*sino(u));
      if(abs(z.y)<.093&&abs(z.x)<.9)cor=cobre(cor,mineral(q,max(abs(q.x),abs(q.y)),.04)*forma);
      float2 ponta=(z-float2(.58,0.))/float2(.63,.236);
      float d=max(-ponta.x,abs(ponta.y)+.61*ponta.x+.4);
      if(d<1.02)cor=cobre(cor,mineral(ponta,d,.26)*forma);
      cor=cobre(cor,ouro(.84*fio(z.y,.028)*fio(z.x-.32,.86)*forma));
    }
    if(v>0.&&v<1.){
      // Descartar toda a região fora do leque. Calcular giro e facetas
      // somente quando o pixel está dentro do raio da lasca.
      float2 b=p/.8-float2(0.,3.28*v*v);
      // Raio máximo da lasca: sqrt(1.55) * .145 * 1.48 < .27.
      float margem=.27*(1.-v*.84);
      if(abs(b.x)<1.65*v+margem&&b.y<margem-.65*v&&b.y>-margem-3.35*v){
        float queda=smoothstep(0.,.065,v)*(1.-smoothstep(.68,1.,v));
        for(int i=0;i<10;i++){
          float j=float(i);
          float centroY=(-.65-grao(j+5.)*2.7)*v;
          if(j<budget&&abs(b.y-centroY)<margem){
            float h=grao(j+8.);
            float2 q=b-float2((h-.5)*3.3*v,centroY);
            float r=.145*(1.-v*.84)*(.48+h);
            if(dot(q,q)<1.55*r*r)cor=cobre(cor,rocha(gira(q,h*6.+v*(3.+j))/r)*queda);
          }
        }
      }
    }
  `)],
  'Fissura':[1280,flash(`
    // Apenas a célula em que a frente se encontra.
    float u=fract(t*ordem);
    float y=z.y+.107*sin(9.*z.x)+.055*sin(17.*z.x);
    float ponta=2.8*u-1.4;
    float op=smoothstep(0.,.14,u)*(1.-smoothstep(.84,1.,u));
    float h=brilho(y,.13)*smoothstep(-.22,0.,ponta-z.x);
    cor=poeira(.48*onda(z-float2(ponta,0.),.38,.25));
    cor=cobre(cor,float4(.13,.046,.02,1.)*h);
    cor=cobre(cor,ouro(brilho(y-.124,.043)*h*2.));
    cor=cobre(cor,lascas(p-float2(0.,.05),u,.61,budget)*.84)*op;
  `)]
};
// O nome antigo continua válido para efeitos já na cena.
terra['Fissura I']=terra.Fissura;
terra['Fissura II']=[terra.Fissura[0],flash(`
    // O veio principal rompe duas placas. As fendas laterais se abrem
    // atrás da frente, antes da cortina de poeira de cada casa.
    float u=fract(t*ordem),frente=2.8*u-1.4;
    float y=z.y+.107*sin(9.*z.x)+.055*sin(17.*z.x);
    float avanco=smoothstep(-.24,.05,frente-z.x);
    float ramo=abs(abs(y)-max(0.,.49+.53*z.x+.084*sin(12.*z.x)));
    float fenda=min(abs(y),ramo+.032);
    float crista=brilho(fenda-.15,.055)*avanco;
    cor=poeira(.62*onda(z-float2(frente,0.),.48,.21));
    cor=cobre(cor,float4(.11,.041,.018,1.)*avanco*(1.-smoothstep(.045,.17,fenda)));
    cor=cobre(cor,ouro(crista*(.51+.48*brilho(frente-z.x,.46))));
    cor=cobre(cor,lascas(p,u,.84,budget));
    cor*=smoothstep(0.,.12,u)*(1.-smoothstep(.79,1.,u));
  `)];
export const disparo=flash(`
  float v=fase(t,.52,1.);
  float u=fase(t,0.,.59);
  float2 q=ordem>.5?gira(z,1.35-u*2.84):z;
  float b=1.-smoothstep(.53,.68,t);
  cor=poeira(.61*brilho(q.y,.069)*rastro(q.x,.36,1.54)*sino(u));
  cor=cobre(cor,gume(q)*b);
  if(ordem>.5)cor=cobre(cor,ouro(.91*onda(q,.94,.045)*smoothstep(-.02,.54,q.x)*sino(u)));
  cor=cobre(cor,lascas(p,v,.91,budget));
`);
for(const [n,corpo] of Object.entries(sustentados)){
  const ms=n===DANCA?1240:n==='Escudo Pétreo'?770:1350;
  continuosTerra[n]=pedra+`
    uniform float time;
    uniform float2 size;
    uniform float saldo;
    half4 main(float2 coord){
      float2 p=(coord/size-.5)*${n===DANCA?'4.3':'3.32'};
      float4 cor=float4(0.);
      float forma=1.,relogio=time;
      ${corpo}
      return half4(cor);
    }`;
  terra[n]=[ms,flash(`
    float saldo=3.,relogio=t-1.;
    float forma=fim>.5?1.-t:t;
    if(fim>.5)p.y-=1.65*t*t;
    ${corpo}
    float angulo=atan(p.y,p.x+.00001);
    float frente=length(p)-(.61+.72*forma);
    cor=cobre(cor,ouro(brilho(frente,.055)*sino(t)*(.58+.38*sin(angulo*12.))));
    cor=cobre(cor,lascas(p-float2(0.,.48),fim>.5?t:fase(t,.33,1.),1.06,budget));
    if(fim>.5)cor*=1.-smoothstep(.62,1.,t);
  `)];
}

const fase=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const unidades=(x,y)=>{
  const d=Math.hypot(x,y);
  return d?{x:x/d,y:y/d}:{x:1,y:0};
};
export function janelasTerra(e,de,destinos,d,cel=[],area){
  const n=e.n;
  if(!destinos.length||!Object.hasOwn(terra,n))return [];
  const [duracao,shader]=terra[n],fim=!!e.encerrarTerra;
  const criar=(pos,escala,lado,eixo,ordem=0,move=false,tok)=>{
    const position=t=>{
      const {x,y}=pos(t);
      return {x:x-lado/2,y:y-lado/2};
    };
    return {position:position(0),lado,tok,ms:fim?780:duracao,shader,
      uni:{lado,escala,eixo,ordem,fim:Number(fim)},
      mover:move?(item,t)=>{item.position=position(t);}:undefined};
  };
  const p=destinos[0],vertical={x:1,y:0};
  if(/^Fissura( I{1,2})?$/.test(n)){
    if(!cel.length)return [];
    const pos=t=>{
      const [x,y]=cel[Math.min(cel.length-1,Math.floor(t*cel.length))];
      return {x:(x+.5)*d,y:(y+.5)*d};
    };
    const a=area.ang*Math.PI/180;
    return [criar(pos,d/2,d,{x:Math.cos(a),y:Math.sin(a)},cel.length,true)];
  }
  if(n===AJUDANTE){
    const r=p.r||d*.47;
    return [criar(()=>p,r,3.52*r,vertical,0,false,p.id)];
  }
  const r=de.r||d*.5;
  if(n==='Arremessar Rocha'){
    const dx=p.x-de.x,dy=p.y-de.y,eixo=unidades(dx,dy);
    const pos=t=>{
      const u=fase(t,.16,.72),recuo=.56*r*fase(t,0,.16)*(1-u);
      const h=Math.min(d*1.65,.24*Math.hypot(dx,dy));
      return {x:de.x+dx*u-eixo.x*recuo,y:de.y+dy*u-eixo.y*recuo-4*h*u*(1-u)};
    };
    return [criar(pos,r,4.2*r,eixo,0,true)];
  }
  if(n==='Lanças de Terra'){
    return Array.from({length:3},(_,i)=>{
      const alvo=destinos[i%destinos.length];
      const eixo=unidades(alvo.x-de.x,alvo.y-de.y);
      const pos=t=>{
        const u=fase(t,.21+.144*i,.48+.144*i)**2;
        const offset=r*1.13*(i-1)*(1-u);
        return {x:de.x+(alvo.x-de.x)*u-eixo.y*offset,y:de.y+(alvo.y-de.y)*u+eixo.x*offset};
      };
      const j=criar(pos,.78*r,2.72*r,eixo,i,true);
      // As três se formam juntas. Durante a espera e depois do impacto
      // não há mudança de posição nem de desenho.
      const atraso=.144*i;
      const mover=j.mover;
      j.mover=(item,t)=>{
        mover(item,t);
        if(t===1)item.visible=false;
      };
      j.fase=t=>t<.21?t:t<.21+atraso?.21:t<.71+atraso?t:1;
      return j;
    });
  }
  if(n===DANCA&&e.lamina){
    const eixo=unidades(p.x-de.x,p.y-de.y);
    const pos=t=>{
      const u=fase(t,0,e.corte?.35:.56)**(e.corte?.7:1.7),dist=1.24*r*(1-u);
      return {x:de.x+(p.x-de.x)*u+eixo.x*dist,y:de.y+(p.y-de.y)*u+eixo.y*dist};
    };
    const j=criar(pos,.89*r,3.44*r,eixo,Number(!!e.corte),true);
    return [{...j,shader:disparo,ms:e.corte?890:1090}];
  }
  const raio=p.r||d/2;
  return [criar(()=>p,raio,(n===DANCA?4.3:3.32)*raio,vertical,0,false,p.id)];
}

export function persistirTerra(out,id,e,p,d){
  if(!p||!Object.hasOwn(continuosTerra,e.n))return;
  if(e.n===AJUDANTE&&!p.id)return;
  const w=(p.r||d/2)*(e.n===AJUDANTE?2.58:e.n===DANCA?4.3:3.32);
  out.push({id:id+':terra',tok:p.id,x:p.x-w/2,y:p.y-w/2,w,tipo:'aura',sksl:e.n,
    z:.7,uni:e.n===AJUDANTE?[]:[{name:'saldo',value:laminas(e)}]});
}
