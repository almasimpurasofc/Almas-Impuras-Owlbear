// Trevas 30–50. Silhueta de obsidiana, aresta violeta e incrustações de ouro.
// Cada janela percorre a sua própria geometria, sem escrever quadros na cena.
import {biblioteca} from './vfx.js';
import {DUPLICATAS,GUIA,quantas} from './sombras.js';

const sombra=biblioteca+`
float2 gira(float2 p,float a){
  float c=cos(a),s=sin(a);
  return float2(p.x*c-p.y*s,p.x*s+p.y*c);
}
float haste(float2 p,float2 a,float2 b){
  float2 v=b-a;
  return length(p-a-v*sat(dot(p-a,v)/max(dot(v,v),.00001)));
}
float glifos(float2 p,float r,float a,float n){
  float y=length(p)-r;
  // Tanto o losango como o filete já têm cobertura zero fora da faixa.
  if(abs(y)>.079)return 0.;
  float x=fract(atan(p.y,p.x+.00001)*.15915494*n+a)-.5;
  return fio(abs(x)*.23+abs(y)-.05,.015)+fio(x,.04)*fio(y,.078);
}
half4 obsidiana(float tinta,float luzV,float ouro,float op){
  float l=max(luzV,0.),g=max(ouro,0.);
  float a=sat(max(tinta,max(l,g)));
  float3 c=float3(.052,.019,.103)*a+float3(.54,.19,.94)*l+
    float3(.46,.63,.32)*smoothstep(.7,1.6,l)+float3(1.,.67,.23)*g+
    float3(.13,.32,.56)*max(0.,g-.8);
  return half4(half3(min(c,float3(a))*sat(op)),half(a*sat(op)));
}
`;
const comum=`
uniform float2 eixo;
uniform float par;
uniform float escala;
`;
const quadro=(corpo,preparo='')=>sombra+comum+preparo+`
uniform float lado;
uniform float prog;
uniform float budget;
uniform float fim;
half4 main(float2 coord){
  float2 p=(coord/lado-.5)*escala;
  float t=prog,r=length(p),a=atan(p.y,p.x+.00001);
  float tinta=0.,luzV=0.,ouro=0.,op=smoothstep(0.,.07,t)*(1.-smoothstep(.84,1.,t));
  ${corpo}
  return obsidiana(tinta,luzV,ouro,op);
}`;

// Abertura, manutenção e fechamento compartilham o desenho. O relógio
// nativo do Owlbear assume o movimento enquanto o efeito estiver na ficha.
const mantidos={
  'Aprimorar Carisma':`
    float2 q=float2(abs(p.x),p.y+.24*f);
    float dobra=q.x-.36*f-.24*q.y-.052*sin(7.*q.y-2.*h);
    float voz=fract(.55*h);
    tinta=.84*fio(dobra,.21)*fio(q.y-.24,.52);
    luzV=(brilho(dobra,.021)+.64*brilho(dobra-.11,.017))*fio(q.y-.24,.51);
    ouro=onda(q,.29+.49*voz,.021)*sino(voz)*smoothstep(.22,.45,-q.y);
  `,
  'Aprimorar Constituição':`
    float pulso=pow(.5+.5*cos(5.*h),4.);
    float veia=abs(fract(a*1.27324+.09*sin(15.*r-h))-.5);
    float d=min(veia,abs(veia-.68*max(0.,r-.42)));
    float raiz=.34+.39*f+.05*pulso;
    tinta=.7*fio(d,.19)*fio(r-.5,.28);
    luzV=(.6+pulso)*fio(d,.057)*smoothstep(.26,.44,r)*(1.-smoothstep(raiz-.11,raiz,r));
    ouro=brilho(r-.49-.046*pulso,.018)*(.38+pulso);
  `,
  'Aprimorar Destreza':`
    float2 q=gira(p,.46);
    float atraso=(.16+.064*sin(4.*h))*f;
    float b=length(q+float2(atraso,0.))-.492;
    float c=length(q+float2(2.*atraso,0.))-.475;
    tinta=.55*fio(b,.082)+.35*fio(c,.08);
    luzV=(brilho(b,.024)+.6*brilho(c,.019))*smoothstep(.05,.55,-q.x);
    ouro=fio(abs(q.y)-.46,.018)*fio(q.x+.38-.21*sin(h*4.),.45);
  `,
  'Aprimorar Força':`
    float2 q=float2(abs(p.x),p.y);
    float b=q.x-.39-f*(.15-.53*q.y*q.y+.035*cos(3.*h));
    float torcao=.079*sin(15.*q.y-3.*h);
    tinta=fio(b,.17)*fio(q.y,.55);
    luzV=(brilho(b-torcao,.027)+brilho(b+torcao,.022))*fio(q.y,.55);
    ouro=brilho(b,.018)*fio(q.y-.27*sin(h*3.),.21);
  `,
  'Aprimorar Inteligência':`
    float2 q=float2(abs(p.x),p.y);
    float2 b=float2(.23,-.72),c=float2(.46,-.39),e=float2(0.,-.44);
    float malha=min(min(haste(q,e,b),haste(q,b,c)),min(haste(q,e,c),haste(q,b,float2(0.,-.61))));
    float nos=min(length(q-b),min(length(q-c),length(q-e)));
    tinta=fio(malha,.065);
    luzV=(brilho(malha,.015)+brilho(nos,.05))*(.82+.39*sin(h*4.-q.x*12.));
    ouro=1.7*fio(nos,.039);
    op*=1.-smoothstep(.56*f,.56*f+.08,q.x);
  `,
  'Aprimorar Sabedoria':`
    float2 q=p+float2(0.,.55);
    float olho=abs(q.y)-f*max(0.,.178-.98*q.x*q.x);
    float iris=length(q-float2(.19*sin(h*1.61),0.));
    tinta=(1.-smoothstep(-.01,.01,olho))*fio(q.x,.49);
    luzV=brilho(olho,.028)*fio(q.x,.45)+.54*brilho(olho-.086,.019)*fio(q.x,.39);
    ouro=(brilho(iris-.09,.023)+.56*fio(iris,.054))*tinta;
  `,
  'Confundir Mente':`
    float2 desvio=f*float2(.18+.091*sin(2.9*h),.102*cos(h*4.));
    float u=length(p-desvio)-.48,v=length(p+desvio)-.48;
    tinta=.34*(fio(u,.13)+fio(v,.13));
    luzV=brilho(u,.037)+.79*brilho(v,.029);
    ouro=.85*fio(v,.014)*fio(p.y-.35*sin(h*3.),.18);
  `,
  'Ataque Guiado':`
    float2 q=float2(dot(p,eixo),dot(p,float2(-eixo.y,eixo.x)));
    float d=length(q*float2(2.8,1.))-.42*f;
    tinta=.94*(1.-smoothstep(-.04,.03,d));
    luzV=1.44*brilho(d,.037)+.7*brilho(d-.09,.02);
    ouro=brilho(abs(q.y)+.61*abs(q.x-.36)-.126,.024)*fio(q.x-.42,.16)+brilho(d,.03)*fio(q.y-.38*sin(h*4.),.13);
  `,
  'Explosão Distorcida':`
    float dobra=.051*sin(5.*h+floor(8.*p.y))+.12*surto;
    float2 q=float2(p.x+dobra,p.y);
    float d=length(q)-(.46+.35*f+.14*surto);
    tinta=.53*fio(d,.16);
    luzV=brilho(d,.027)+.55*brilho(d+.13,.016)+.58*fio(fract(8.*p.y)-.5,.054)*fio(d,.19);
    ouro=brilho(d,.014)*smoothstep(.26,.88,sin(7.*a+3.*h));
  `,
  'Portal':`
    float2 q=p*float2(1.57,1.);
    float d=length(q)-.64*f;
    float ang=atan(q.y,q.x+.00001)*(1.-2.*par);
    tinta=.94*(1.-smoothstep(-.05,.04,d));
    luzV=1.48*brilho(d,.033)+.72*brilho(d+.08,.022)+tinta*.29*(1.+sin(3.*ang+19.*d-4.*h));
    ouro=glifos(q,.74*f,(1.-2.*par)*h*.55,12.)+brilho(d,.023)*(.6+.54*cos(3.*h));
  `,
  // Duas silhuetas do próprio token, só para fora dele. par = quantas restam.
  [DUPLICATAS]:`
    for(int i=0;i<2;i++){
      float s=i==0?1.:-1.;
      float vivo=step(float(i)+.5,par);
      float2 q=p-float2(s*f*(.31+.035*sin(2.1*h+2.*float(i))),.03*sin(1.7*h+s));
      float d=length(q)-.465,ang=atan(q.y,q.x+.00001);
      float fora=smoothstep(.465,.5,r)*vivo;
      float2 g=q-float2(s*.24,0.);
      float vulto=min(length(g+float2(0.,.12))-.085,length((g-float2(0.,.17))*float2(1.,.8))-.15);
      tinta+=fora*.8*(1.-smoothstep(-.02,.015,d));
      luzV+=fora*(1.25*brilho(d,.02)+.34*brilho(d+.09+.026*sin(7.*ang+3.*h),.016)+.55*brilho(vulto,.016)*step(d,0.));
      ouro+=fora*brilho(d+.043,.01)*smoothstep(.25,.95,sin(3.*ang-2.*h*s));
    }
  `,
  // Poça de sombra sob a criatura e o d4 dela, em ouro, por cima.
  [GUIA]:`
    float2 q=float2(p.x,(p.y-.4)*2.2);
    float fora=smoothstep(.465,.5,r);
    float poca=length(q)-(.62+.045*sin(5.*atan(q.y,q.x+.00001)+2.*h))*f;
    float fita=r-.56-.045*sin(3.*a-3.*h);
    tinta=.84*(1.-smoothstep(-.05,.03,poca))*fora+.4*fio(fita,.07)*smoothstep(-.35,.5,p.y);
    luzV=(brilho(poca,.03)+.75*brilho(fita,.018)*smoothstep(-.35,.5,p.y))*fora;
    float2 g=p-float2(0.,-.7-.022*sin(2.4*h));
    float tri=max(g.y,abs(g.x)*.866-g.y*.5)-.105*f;
    tinta+=.92*(1.-smoothstep(-.008,.012,tri));
    ouro=1.3*brilho(tri,.011)+step(tri,0.)*(brilho(haste(g,float2(0.,-.2),float2(0.,.03)),.008)+brilho(haste(float2(abs(g.x),g.y),float2(0.,.03),float2(.17,.1)),.008));
    luzV+=.4*brilho(length(g)-.17,.03)*(.6+.4*sin(3.*h));
  `
};
for(const grau of ['I','II']){
  mantidos['Transmutação Bestial '+grau]=`
    float2 q=float2(abs(p.x),p.y);
    float garra=fract(10.*q.x)-.5;
    float d=q.y-.43-.22*f+.21*abs(garra)+.32*q.x;
    float unha=fio(q.x-.398,.159)*fio(q.y-.4,.26);
    float presa=abs(q.x-.23)+.31*(q.y+.47)-.072*f;
    float boca=fio(q.y+.4,.24);
    tinta=fio(r-.49,.105)+unha*step(d,0.)+boca*step(presa,0.);
    luzV=.88*brilho(r-.54,.026)+unha*brilho(d,.03);
    ouro=boca*brilho(presa,.021)+unha*brilho(d,.021);
    ${grau==='II'?`
      float maxilar=q.y+.65-.41*q.x+.078*f*cos(h*3.);
      tinta+=fio(maxilar,.1)*fio(q.x,.54);
      luzV+=brilho(maxilar,.027)*fio(q.x,.54)+brilho(length(p-float2(.14*sin(h*4.),.17))-.55,.02);
      ouro+=brilho(abs(q.y-.65)-.042,.015)*fio(q.x,.56);
    `:''}
  `;
}

export const trevas={},continuosTrevas={};
for(const [n,desenho] of Object.entries(mantidos)){
  trevas[n]=[1020,quadro(`
    float f=smoothstep(0.,.8,fim>.5?1.-t:t);
    float h=fim>.5?t:t-1.;
    float surto=sino(fase(t,.31,.82))*(1.-fim);
    op=f;
    ${desenho}
  `)];
  continuosTrevas[n]=sombra+comum+`
    uniform float time;
    uniform float2 size;
    half4 main(float2 coord){
      float2 p=(coord/size-.5)*escala;
      float r=length(p),a=atan(p.y,p.x+.00001);
      float f=1.,surto=0.,h=time,tinta=0.,luzV=0.,ouro=0.,op=.84;
      ${desenho}
      return obsidiana(tinta,luzV,ouro,op);
    }`;
}

// A mão é uma união de falanges afiladas. No grau II o leque abre
// antes da queda e os dois pulsos saem do mesmo impacto.
for(const grau of ['I','II']){
  const maior=grau==='II';
  trevas['Palma de Thenebris '+grau]=[maior?2090:1460,quadro(`
    float abre=sai(fase(t,0.,.24))*(1.-smoothstep(.75,.98,t));
    float queda=fase(t,${maior?'.37':'.19'},.57);
    float bate=queda*queda;
    float recolhe=smoothstep(.69,.94,t);
    float mostra=smoothstep(.1,.32,t)*(1.-recolhe);
    float leque=${maior?'smoothstep(.19,.42,t)':'0.'};
    float2 q=(p+float2(0.,.395*(1.-bate)+.31*recolhe))/(.53+.42*bate-.26*recolhe);
    q=gira(q,${maior?'recolhe*3.3':'0.'});
    float palma=length((q-float2(0.,.11))*float2(1.,1.18))-.38;
    palma=min(palma,haste(q,float2(0.,.16),float2(0.,.54))-.205);
    palma=min(palma,haste(q,float2(-.25,.17),float2(-.6-.12*leque,-.22))-.094);
    // A largura é comum aos quatro dedos. Projetar nas falanges em
    // paralelo e tirar uma única raiz para a menor distância.
    float4 j=float4(-1.5,-.5,.5,1.5);
    float4 vx=j*(.014+.109*leque),vy=-.84+.078*j*j+.04*j;
    float4 dx=q.x-.17*j,dy=float4(q.y+.05);
    float4 u=clamp((dx*vx+dy*vy)/(vx*vx+vy*vy),0.,1.);
    dx-=u*vx;
    dy-=u*vy;
    float4 d2=dx*dx+dy*dy;
    float ded=sqrt(min(min(d2.x,d2.y),min(d2.z,d2.w)))-(.096+.026*q.y);
    palma=min(palma,ded);
    float2 disco=float2(p.x,(p.y+.46)*2.58);
    float anel=length(disco)-.69*abre;
    float mao=mostra*(1.-smoothstep(-.012,.015,palma));

    tinta=max(mao,.91*abre*(1.-smoothstep(-.08,0.,anel)))+.69*batidas.x*fio(r,.94);
    luzV=abre*(1.-mao)*(1.6*brilho(anel,.032)+.41*brilho(anel,.13));
    luzV+=mostra*(1.47*brilho(palma,.02)+.32*brilho(palma,.074));
    luzV+=batidas.x*1.4*brilho(r-.94*batidas.y,.028);
    ${maior?`
      float pulso=fase(t,.67,.99);
      if(t>.57&&t<.91){
        float fissura=abs(fract(1.43*a+.047*sin(22.*r)+.013*sin(51.*r))-.5);
        luzV+=batidas.x*fio(fissura,.059)*fio(r-.58,.46)*(1.-mao);
      }
      luzV+=batidas.z*1.54*brilho(r-.9*sai(pulso),.026);
      if(recolhe>0.)luzV+=recolhe*abre*fio(sin(3.*a+11.*r+22.*t),.28)*fio(r,.96);
      ouro=abre*(1.-mao)*(glifos(disco,.86*abre,t*3.,15.)+glifos(disco,.53*abre,-t*4.,10.));
      ouro+=mostra*(brilho(palma+.038,.012)+glifos(q-float2(0.,.09),.157,-2.*t,6.));
    `:''}
  `,'uniform float3 batidas;')];

  // A reta é recortada nas casas da mira, inclusive nas diagonais.
  trevas['Taqat Thenebris '+grau]=[maior?1830:1220,quadro(`
    float2 casa=abs(eixo.x*eixo.y)<.01?floor(p+.5):floor(p+escala*.5)+.5-escala*.5;
    float2 normal=float2(-eixo.y,eixo.x);
    if(abs(dot(casa,normal))>.49)return half4(0.);
    float x=dot(p,eixo)*max(abs(eixo.x),abs(eixo.y))/escala+.5;
    float y=dot(p,normal);
    if(x<0.||x>1.||abs(y)>.5)return half4(0.);
    ${maior?`
      float junta=smoothstep(.26,.51,t);
      float volta=smoothstep(.72,.98,t);
      float ondaX=1.-volta;
      float feixe=smoothstep(.38,.54,t)*(1.-smoothstep(ondaX-.08,ondaX,x));
      float d=abs(y)-.14-.017*sin(29.*x-32.*t);
      float espiral=.345*(1.-junta)*sin(20.*x-23.*t);
      float corrente=abs(abs(y)-abs(espiral));
      float grao=fract(17.*x+3.*t)-.5;
      tinta=(1.-smoothstep(.0,.052,d))*feixe+fio(corrente,.064)*(1.-junta);
      luzV=(1.-junta)*(brilho(corrente,.029)+.42*brilho(corrente,.09));
      luzV+=feixe*(1.62*brilho(d,.028)+.59*brilho(d,.088));
      ouro=(1.-junta)*fio(abs(grao)*.41+abs(corrente-.061),.06);
      ouro+=feixe*brilho(d-.07,.016)+sino(volta)*brilho(x-ondaX,.024)*fio(y,.39);
    `:`
      float ponta=fase(t,.19,.44)*1.1;
      float sulco=smoothstep(x,x+.075,ponta)*(1.-smoothstep(x,x+.27,fase(t,.46,.94)*1.3));
      float curva=abs(y)-.38*(1.-sai(fase(t,.04,.36)))*abs(sin(10.*x+3.*t));
      tinta=sulco*fio(y,.12);
      luzV=sulco*brilho(abs(y)-.057,.02)+1.63*brilho(ponta-x,.038)*fio(y,.19);
      luzV+=sino(fase(t,0.,.37))*brilho(curva,.018);
    `}
  `)];

  trevas['Redirecionar Ataque '+grau]=[maior?1680:1170,quadro(`
    p+=recuo;
    float x=dot(p,eixo)+par*.5,y=dot(p,float2(-eixo.y,eixo.x));
    float voo=fase(t,${maior?'.48':'.27'},.86);
    float u=x/par;
    float dobra=${maior?'.34*min(1.,par)*max(0.,1.-abs(u-.37)*3.)':'0.'};
    float d=y+dobra;
    float abre=batidas.x;
    float entrada=min(.51,par*.17);
    float2 q=float2((x-entrada)*2.17,y);
    float b=length(q)-.48*abre;
    float fioGolpe=smoothstep(entrada-.08,entrada,x)*rastro(u,entrada/par+voo*(.93-entrada/par),${maior?'.54':'.34'})*smoothstep(0.,.13,voo);
    tinta=fioGolpe*fio(d,.124)+abre*(1.-smoothstep(-.045,.012,b));
    luzV=1.65*abre*brilho(b,.041)+fioGolpe*brilho(d,.047)*1.55;
    luzV+=brilho(x-entrada,.19)*fio(y,.16)*batidas.y;
    ${maior?`
      float segunda=batidas.z;
      float2 saida=gira(float2(x-par*.37,y+.34*min(1.,par)),-.49)*float2(2.15,1.);
      float c=length(saida)-.39*segunda;
      tinta+=segunda*(1.-smoothstep(-.045,.012,c));
      luzV+=segunda*1.63*brilho(c,.043);
      ouro=abre*(glifos(q,.62*abre,3.*t,10.)+glifos(q,.37*abre,-4.*t,8.));
      ouro+=segunda*glifos(saida,.48*segunda,-3.*t,9.);
      ouro+=1.6*fioGolpe*brilho(d,.021)+sino(fase(t,.21,.52))*fio(length(q),.18);
    `:''}
  `,'uniform float3 batidas;uniform float2 recuo;')];
}

trevas['Thenebris Hudur']=[1550,quadro(`
  if(r>=1.)return half4(0.);
  float dobra=batidas.x;
  float d=r-dobra-.034*sin(12.*a+9.*t);
  tinta=.88*fio(r,.97)*smoothstep(.0,.45,t);
  luzV=brilho(d,.021)+.62*brilho(d-.086,.035);
  luzV+=batidas.y*fio(fract(2.55*a+1.26*r-1.57*t)-.5,.065)*fio(r-.52,.43);
  ouro=brilho(d,.04)*batidas.z;
  op*=1.-smoothstep(.91,1.,r);
`,'uniform float3 batidas;')];
trevas['Espelho Negro']=[1330,quadro(`
  float2 q=gira(p,.24)*float2(1.46,1.);
  float d=length(q)-.49*sai(fase(t,0.,.34))*(1.-smoothstep(.72,.95,t));
  tinta=1.-smoothstep(-.03,.03,d);
  luzV=1.47*brilho(d,.024)+tinta*.36*brilho(q.y-q.x*.46+.056*sin(8.*q.x+5.*t)-1.54*t+.79,.051);
  ouro=brilho(d-.039,.012)+.71*fio(q.x,.018)*fio(abs(q.y)-.55,.093);
`)];
trevas['Passo Nebuloso']=[1270,quadro(`
  float u=par>.5?fase(t,.32,.97):1.-fase(t,.05,.61);
  float d=r-.59*u;
  float espiral=sin(3.*a+14.*r+(par-.5)*22.*t);
  op*=sino(u)*fio(r,.9);
  tinta=.54*fio(d,.32);
  luzV=brilho(d+.087*espiral,.055)+.64*fio(d,.31)*(.6+.49*espiral);
  return half4(half3(float3(.77,.83,1.)*op*sat(luzV)),half(op*sat(luzV+tinta)));
`)];
trevas['Troca de Portais']=[1240,quadro(`
  float2 q=float2(p.x,(p.y-.32)*2.54);
  float d=length(q)-.66*sino(t);
  tinta=.88*(1.-smoothstep(-.06,0.,d));
  luzV=1.61*brilho(d,.04)+tinta*brilho(d+.22+.081*sin(5.*a+13.*t),.044);
  ouro=glifos(q,.77*sino(t),(par-.5)*5.*t,10.)+sino(fase(t,.41,.61))*fio(q.y,.06)*fio(q.x,.89);
`)];
trevas['Portal do Destino']=[1380,quadro(`
  float2 q=gira(p,3.14*sai(fase(t,.18,.83)));
  float d=r-.59*sino(t);
  tinta=.81*fio(d,.13);
  luzV=1.34*brilho(d,.032)+brilho(d-.088,.016);
  ouro=glifos(q,.69*sino(t),0.,12.)+brilho(abs(q.x)-.61*abs(q.y),.02)*fio(q.y,.4)*sino(t);
`)];

// A sombra do conjurador corre pelo chão até cada criatura.
const rastroGuia=quadro(`
  float x=dot(p,eixo)+par*.5,y=dot(p,float2(-eixo.y,eixo.x));
  float u=x/par;
  if(u<0.||u>1.)return half4(0.);
  y+=.13*sin(4.2*x-7.*t)*sino(u);
  float corre=rastro(u,1.12*fase(t,.02,.66),.62)*(1.-fase(t,.66,.94));
  float larg=.2-.09*u;
  tinta=.9*corre*fio(y,larg);
  luzV=corre*brilho(abs(y)-larg*.72,.028);
  ouro=.8*corre*brilho(y,.012)*smoothstep(.3,.9,sin(9.*x-16.*t));
`);
function geometria(e,{de,destinos,cel,area,pontos},d){
  const n=e.n,p=destinos[0];
  if(!p)return [];
  function janela(c,lado,escala=2,par=0,eixo={x:1,y:0}){
    return {lado,position:{x:c.x-lado/2,y:c.y-lado/2},tok:c.id,uni:{escala,par,eixo}};
  }
  function direcao(a,b){
    const dx=b.x-a.x,dy=b.y-a.y,r=Math.hypot(dx,dy);
    return r?{x:dx/r,y:dy/r}:{x:1,y:0};
  }
  if(n===GUIA)return destinos.map(p=>janela(p,4*(p.r||d/2)));
  if(n===DUPLICATAS)return [janela(p,4*(p.r||d/2),2,quantas(e))];
  if(n.startsWith('Taqat ')){
    if(!cel.length)return [];
    const a=area.ang*Math.PI/180;
    return [janela(p,d*cel.length,cel.length,0,{x:Math.cos(a),y:Math.sin(a)})];
  }
  if(n.startsWith('Palma '))return area?[janela(p,2*d*area.R)]:[];
  if(n.startsWith('Redirecionar ')){
    const dist=Math.hypot(de.x-p.x,de.y-p.y)/d;
    // A faixa acompanha a projeção do trajeto em cada eixo. Reservar
    // as duas fendas, a dobra e a penumbra nas duas extremidades.
    const j=janela({x:(de.x+p.x)/2,y:(de.y+p.y)/2},(dist+2)*d,dist+2,Math.max(.01,dist),direcao(de,p));
    const margem=(n.endsWith(' II')?1.86:1.54)*d;
    j.largura=Math.min(j.lado,Math.abs(de.x-p.x)+2*margem);
    j.altura=Math.min(j.lado,Math.abs(de.y-p.y)+2*margem);
    const dx=(j.lado-j.largura)/2,dy=(j.lado-j.altura)/2;
    j.position.x+=dx;j.position.y+=dy;
    j.uni.recuo={x:dx/d,y:dy/d};
    return [j];
  }
  if(area?.f==='emanacao')return [janela(de,d*(area.blk.n+2*area.R))];
  if(n==='Ataque Guiado')return pontos.length?[janela(pontos[0],1.65*d,1.65,0,direcao(pontos[0],p))]:[];
  if(n==='Portal'||n==='Passo Nebuloso')return pontos.map((c,i)=>janela(c,1.86*d,2,i));
  if(n==='Troca de Portais')return destinos.slice(0,2).map((c,i)=>janela(c,4*(c.r||d/2),2,i));
  if(n==='Espelho Negro')return [janela(pontos[0]||p,d*1.5,1.5)];
  return [janela(p,4*(p.r||d/2))];
}

// Só dependem do instante, não da posição. Um vetor por quadro substitui
// as mesmas curvas e senos calculados em cada fragmento no celular.
const fase=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const sino=(t,a,b)=>Math.sin(Math.PI*fase(t,a,b));
const sai=(t,a,b)=>1-(1-fase(t,a,b))**3;
const palma=t=>({x:sino(t,.57,.91),y:sai(t,.57,.91),z:sino(t,.67,.99)});
const desvio=t=>({x:sino(t,0,.73),y:sino(t,.14,.48),z:sino(t,.27,.98)});
const hudur=t=>({x:.94-.69*sai(t,.13,.54)+.76*sai(t,.71,.91),y:sino(t,.06,.67),z:sino(t,.71,.95)});
export function janelasTrevas(e,dados,d){
  const [ms,shader]=trevas[e.n];
  const curva=e.n.startsWith('Palma ')?palma:e.n.startsWith('Redirecionar ')?desvio:e.n==='Thenebris Hudur'?hudur:null;
  const rastros=[];
  if(e.n===GUIA&&!e.encerrarTrevas)for(const p of dados.destinos){
    const dx=p.x-dados.de.x,dy=p.y-dados.de.y,dist=Math.hypot(dx,dy)/d;
    if(dist<1||dist>24)continue;
    const lado=(dist+1)*d;
    rastros.push({lado,position:{x:dados.de.x+dx/2-lado/2,y:dados.de.y+dy/2-lado/2},shader:rastroGuia,ms:900,
      uni:{escala:dist+1,par:dist,eixo:{x:dx/dist/d,y:dy/dist/d},lado,fim:0},reserva:false});
  }
  return rastros.concat(geometria(e,dados,d).map(j=>{
    const uni={...j.uni,lado:j.lado,fim:Number(!!e.encerrarTrevas)};
    if(curva)uni.batidas=curva(0);
    const mover=curva?(x,t)=>{x.uniforms.find(u=>u.name==='batidas').value=curva(t);}:undefined;
    return {...j,shader,ms:e.encerrarTrevas?650:ms,uni,mover,reserva:!!curva};
  }));
}
export function persistirTrevas(out,id,e,dados,d){
  if(!Object.hasOwn(continuosTrevas,e.n))return;
  for(const [i,j] of geometria(e,dados,d).entries()){
    out.push({id:id+':trevas:'+i,tok:j.tok,tipo:'aura',sksl:e.n,w:j.lado,...j.position,z:1,
      camada:dados.area?'DRAWING':'ATTACHMENT',uni:Object.entries(j.uni).map(([name,value])=>({name,value}))});
  }
}
