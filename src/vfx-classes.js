// Cap. 3. Abertura e sustentação das habilidades de classe. Na abertura p é local ao impacto.
// Em sustentação os emblemas encolhem e o tempo passa a vir do Owlbear.
import { biblioteca } from './vfx.js';
import { estilosTecnicas, tingidasTecnicas, trajetosTecnicas } from './vfx-tecnicas.js';

const desenho=biblioteca+`
float2 gira(float2 p,float a){
  float x=cos(a),y=sin(a);
  return float2(p.x*x-p.y*y,p.x*y+p.y*x);
}
float linha(float2 p,float2 a,float2 b,float w){
  float2 d=b-a;
  return brilho(length(p-a-d*sat(dot(p-a,d)/max(.00001,dot(d,d)))),w);
}
float los(float2 p,float2 tam){
  return 1.-smoothstep(.86,1.,dot(abs(p),1./tam));
}
float folha(float2 p,float l){
  float2 q=p/l;
  float f=1.-smoothstep(.84,1.,q.x*q.x+abs(q.y)*2.15);
  return f*(.45+.36*step(.0,q.y)+.6*fio(q.y,.06));
}
float mira(float2 p,float raioM,float lados){
  float r=length(p),a=atan(p.y,p.x+.0001);
  return brilho(r-raioM,.021)*smoothstep(.05,.43,abs(sin(a*lados*.5)))
    +fio(sin(a*lados*.5),.07)*sino(fase(r,raioM-.22,raioM+.13));
}
float olho(float2 p,float abrir){
  return brilho(abs(p.y)-abrir*(.3-.65*p.x*p.x),.022)*fio(p.x,.86)
    +brilho(length(p)-.16,.026)*abrir;
}
float escudo(float2 p){
  p.x=abs(p.x);
  return linha(p,float2(0.,-.57),float2(.48,-.38),.026)
    +linha(p,float2(.48,-.38),float2(.38,.28),.026)
    +linha(p,float2(.38,.28),float2(0.,.6),.026);
}
float lamina(float2 p){
  return fio(p.x,.045)*smoothstep(-.85,-.55,p.y)*(1.-smoothstep(.21,.25,p.y))
    +linha(p,float2(-.21,.22),float2(.21,.22),.03)
    +linha(p,float2(0.,.22),float2(0.,.51),.027);
}
float cruz(float2 p,float d){
  return fio(min(abs(p.x),abs(p.y)),d*.29)*fio(max(abs(p.x),abs(p.y)),d);
}
float2 setor(float ang,float r,float n){
  float a=mod(ang+3.141593/n,6.283186/n)-3.141593/n;
  return float2(cos(a),sin(a))*r;
}
float garra(float2 p,float l){
  float d=p.x+.34*p.y*p.y;
  return corte(p,l,.34*l*l,.034)+corte(p+float2(.15,.09),l*.83,.24*l*l,.025)
    +fio(d-.15,.03)*sino(fase(p.y,-l*.65,l*.72));
}
`;

const ferro='1.,.72,.37',ouro='1.,.68,.13',luz='1.,.87,.4',jade='.24,.95,.58',
  gelo='.36,.85,1.',rubro='1.,.12,.06',roxo='.67,.34,1.',ar='.46,1.,.88';

// Duração em ms, pigmento, silhueta e, quando necessário, posição do selo.
// t = segundos, u = progresso, k = expansão, h = pulso, a = ângulo, r = raio.
const estilos={
  'Ataque Furtivo':[780,'.91,.09,.29',`
    float2 q=gira(p,.89);
    q.x+=.63-1.26*sai(fase(u,.18,.54));
    v=corte(q,.94,.18,.075)+.33*corte(q-float2(.14,.12),.71,.16,.045);
    c=corte(q,.92,.18,.019)+.7*particulas(p,fase(u,.41,.88),budget);`],
  'Estudar Alvo':[1240,'.97,.28,.5',`
    v=olho(p,.65+.35*h)+.63*mira(p,.72,6.);
    c=los(p-float2(.14*sin(t*3.),0.),float2(.058,.18))+.6*fio(p.y-.5*sin(t*4.),.018)*fio(p.x,.58);`,'selo'],
  'Fúria Incontrolável':[1110,rubro,`
    float2 q=float2(abs(p.x),p.y);
    float d=q.x-.66+.23*q.y*q.y+.036*sin(13.*q.y+9.*t);
    float fogo=sino(fase(q.y,-.86,.65));
    v=brilho(d,.075)*fogo+garra(gira(q-float2(.55,0.),-.42),.65)*.64;
    c=brilho(d,.016)*fogo*(.5+h)+.45*onda(q,.58+.09*h,.018);`],
  'Mente Paciente':[1610,'.62,.85,1.',`
    float2 q=float2(p.x,p.y*1.65-.46);
    float2 b=float2(abs(p.x),p.y);
    v=onda(q,.34+.43*k,.019)+.56*onda(q,.21+.3*k,.017);
    c=folha(gira(p+float2(0.,.17),1.57),.36)+folha(gira(b-float2(.22,-.04),.76),.35)
      +folha(gira(b-float2(.33,.13),.18),.28);`],
  'Resiliência':[950,ferro,`
    float2 q=setor(a,r,6.);
    v=brilho(max(abs(q.x-.59+.07*h)-.09,abs(q.y)-.28),.035);
    c=escudo(p)*(.6+h)+cruz(p,.23)+.6*onda(p,.89-.59*k,.025);`],
  'Ataque com Escudo':[850,ferro,`
    float2 q=p*(1.85-.89*k);
    v=escudo(q)+.5*escudo(q*1.24)+onda(p,.28+.63*k,.045);
    c=los(q,float2(.16,.28))+particulas(p,fase(u,.39,1.),budget);`],
  'Postura Defensiva':[1170,'.31,.74,1.',`
    float2 q=float2(abs(p.x),p.y);
    float2 b=q-float2(.67+.025*h,0.);
    v=escudo(float2(b.x*3.,b.y*1.21))+.46*brilho(r-.68,.035);
    c=linha(b,float2(0.,-.44),float2(0.,.43),.019)+los(b,float2(.086,.19));`],
  'Estrategista':[1280,gelo,`
    float2 q=setor(a-.785,r,4.);
    v=los(q-float2(.46+.12*k,0.),float2(.32,.105))+.5*mira(p,.43,4.);
    c=linha(q,float2(.18,0.),float2(.6,0.),.014)+onda(p,.35,.018);`],
  'Guarda Fechada':[1070,'.28,.62,1.',`
    float2 q=float2(abs(p.x),abs(p.y));
    float d=max(q.x*.94+q.y*.41,q.y)-.71;
    v=brilho(d,.039)+.55*brilho(d-.077,.017);
    c=los(setor(a,r,8.)-float2(.735,0.),float2(.12,.061))*(.63+.35*sin(4.*a+3.*t));`],
  'Grito de Guerra':[1210,ouro,`
    float2 b=float2(abs(p.x),p.y);
    v=linha(b,float2(0.,-.53),float2(.55,-.18),.057)
      +linha(b,float2(0.,-.23),float2(.41,.04),.036)+onda(p,.55+.18*h,.017);
    c=los(p-float2(0.,.24),float2(.108,.32));`,'selo'],
  'Resposta Tática':[870,'.24,.72,1.',`
    float2 q=gira(p,-.52);
    q.x=abs(q.x);
    v=linha(q,float2(0.,-.5),float2(.44,-.03),.066)+linha(q,float2(0.,-.13),float2(.36,.24),.042);
    c=brilho(r-.63,.028)*sino(fract(a/6.283-t*1.4));`],
  'Especialização Marcial':[940,ouro,`
    float2 q=gira(p,.66),b=gira(p,-.5);
    v=corte(q,.92,.2,.05)*sino(fase(u,.04,.52))+corte(b,.96,.2,.064)*sino(fase(u,.4,.98));
    c=corte(q,.88,.2,.014)*sino(fase(u,.04,.46))+corte(b,.92,.2,.018)*sino(fase(u,.4,.92))+brilho(r,.12)*sino(fase(u,.5,.86))+particulas(p,fase(u,.52,1.),budget);`],
  'Impulso Decisivo':[920,ouro,`
    float2 q=float2(abs(p.x),p.y+.22*k);
    v=linha(q,float2(0.,-.5),float2(.49,.08),.05)+linha(q,float2(0.,-.14),float2(.49,.44),.035);
    c=brilho(q.x-.13,.022)*fio(q.y-.46,.56)+particulas(p,fase(u,.25,.98),budget);`],
  'Presa Jurada':[1280,'1.,.4,.047',`
    float2 q=float2(abs(p.x),p.y);
    v=mira(p,.73+.025*h,4.)+linha(q,float2(.37,-.45),float2(.12,-.72),.038)
      +linha(q,float2(.12,-.72),float2(.21,-.9),.025);
    c=los(p+float2(0.,.715),float2(.093,.16))+los(p-float2(0.,.72),float2(.056,.09));`],
  'Guardião do Refúgio':[1460,jade,`
    float2 q=float2(abs(p.x),p.y);
    v=linha(q,float2(0.,-.61),float2(.66,.08),.037)+linha(q,float2(.49,-.09),float2(.49,.42),.029);
    c=folha(gira(q-float2(.24,.32),.33),.27)+los(p,float2(.13,.23));`],
  'Munições Rúnicas':[1140,ar,`
    float2 q=setor(a+.5*t,r,3.);
    v=los(q-float2(.49,0.),float2(.31,.115))+mira(p,.74,9.);
    c=linha(q,float2(.05,0.),float2(.74,0.),.019)+onda(p,.32,.016);`],
  'Foco de Caça':[1150,jade,`
    v=mira(p,.8-.3*k,4.)+.5*onda(p,.51,.018);
    c=los(p,float2(.08,.19))+cruz(p,.16);`],
  'Tensionar':[880,ouro,`
    float2 q=gira(p,-.26);
    v=corte(q-float2(.53,0.),.77,.53,.042)+linha(float2(q.x,abs(q.y)),float2(-.55*h,0.),float2(0.,.74),.014);
    c=linha(q,float2(-.58,0.),float2(.72,0.),.021)+los(q-float2(.66,0.),float2(.2,.085));`],
  'Disparo Preciso':[890,luz,`
    v=mira(p,.89-.55*k,4.)+.58*onda(p,.74-.5*k,.022);
    c=cruz(p,.19)+brilho(r,.05);`],
  'Disparo Desarmante':[970,ferro,`
    float2 q=gira(p,1.2*k);
    v=lamina(q)+.65*corte(gira(p,1.1),.66,.08,.047);
    c=particulas(p,fase(u,.36,.96),budget)+.4*escudo(p);`],
  'Disparo Rasteiro':[1010,'1.,.56,.17',`
    float2 q=float2(p.x,(p.y-.33)*3.);
    v=onda(q,.24+.55*k,.06)+.75*onda(q,.52,.029);
    c=corte(gira(q,1.57),.73,.17,.052);`],
  'Disparo Arrastado':[1240,ferro,`
    float2 q=gira(p,t*3.);
    v=onda(float2(q.x,q.y*1.5),.79-.28*k,.042);
    c=brilho(r-.61+.033*sin(30.*a-8.*t),.022)+los(q-float2(.52,0.),float2(.15,.075));`],
  'Reconhecimento':[1330,jade,`
    v=olho(p,k)+.37*onda(p,.79,.015);
    c=cruz(p,.15)+fio(p.x-.51*sin(t*4.7),.017)*fio(p.y,.45);`],
  'Vigília':[1550,ar,`
    float2 q=gira(p,-2.4*t);
    v=onda(p,.31,.025)+.65*onda(p,.59,.021)+.4*onda(p,.78,.014);
    c=linha(q,float2(0.),float2(.77,0.),.025)+.33*sino(fract(a/6.283-t*.38))*fio(r,.84);`],
  'Preparo':[1200,ferro,`
    float2 q=abs(p);
    v=brilho(max(q.x-.43,q.y-.34),.035)+linha(q,float2(.15,.35),float2(.15,.55),.027);
    c=los(p+float2(0.,.03),float2(.14,.19))+fio(p.y+.03,.019)*fio(p.x,.47);`],
  'Rastrear':[1490,'1.,.65,.29',`
    for(int i=0;i<3;i++){
      float j=float(i);
      float2 q=p-float2(.14*cos(j*3.14159),.47-.47*j);
      float2 g=setor(atan(q.y,q.x+.0001),length(q),4.);
      v+=sino(fase(u,.14*j,.68+.14*j))*(brilho(length(q),.105)+los(g-float2(.154,0.),float2(.065,.056)));
    }`],
  'Recuar':[925,ar,`
    float2 q=float2(p.x-.33+.66*k,abs(p.y));
    v=linha(q,float2(-.4,0.),float2(0.,.43),.064)+linha(q,float2(0.),float2(.4,.43),.04);
    c=linha(q,float2(.12,.16),float2(.81,.16),.016);`],
  'Armadilheiro':[1370,ferro,`
    float2 q=setor(a-.65*k,r,8.);
    v=onda(p,.59,.033)+linha(q,float2(.44,0.),float2(.7,0.),.05);
    c=los(abs(p)-float2(.145),float2(.14))+onda(p,.28,.018);`],
  'Armadilha de Caça':[1020,ferro,`
    float2 q=float2(p.x,abs(p.y)-.39*(1.-k));
    v=onda(q,.47,.045);
    c=los(float2(fract(q.x*5.)-.5,q.y-.16-.5*q.x*q.x),float2(.44,.175))*fio(q.x,.56);`],
  'Isca Elemental':[1480,ouro,`
    float2 q=setor(a-t*.7,r,3.);
    v=linha(q,float2(.41,0.),float2(.13,.46),.022)+onda(p,.55,.022);
    c=los(p,float2(.12,.24))+.8*particulas(p,fase(u,.5,.96),budget);`],
  'Armadilha de Graxa Alquímica':[1300,'.63,.78,.14',`
    float2 q=float2(p.x,p.y*1.25);
    float d=length(q)-(.16+.5*k)*(.89+.11*cos(5.*a)+.08*sin(9.*a+t*4.));
    v=brilho(d,.046)+.34*(1.-smoothstep(-.04,.0,d));
    c=brilho(d+.11,.012)*sino(fract(3.*a/6.283+.2*t));`],
  'Armadilha de Explosão de Vento':[910,ar,`
    float2 q=setor(a-.36*k,r,6.);
    v=brilho(q.y-.11*sin(q.x*7.),.023)*sino(fase(q.x,.39*k,.25+.7*k));
    c=onda(p,.14+.74*k,.026)+los(q-float2(.82*k,0.),float2(.15,.045));`],

  'Segredo Espinhoso':[1170,'.46,.84,.12',`
    float2 q=setor(a-.3*k,r,8.);
    v=brilho(r-.48-.041*sin(8.*a),.04);
    c=los(gira(q-float2(.58,.06),-.7),float2(.19,.056))*k;`],
  'Segredo Perfumado':[1700,'1.,.33,.68',`
    float2 q=setor(a-.75*t,r,5.);
    v=folha(q-float2(.31,0.),.27)+.43*brilho(r-.66-.078*cos(5.*a-4.*t),.024);
    c=brilho(r,.105)+los(q-float2(.73,.0),float2(.053,.04));`],
  'Segredo Frutífero':[1660,'1.,.47,.07',`
    float2 q=setor(a-.52,r,3.)-float2(.36,0.);
    v=brilho(length(q)-.16,.035)+.43*fio(length(q),.23);
    c=folha(gira(q-float2(.19,.05),-.56),.124)+brilho(length(q+float2(.07)),.032);`],
  'Segredo Viscoso':[1360,jade,`
    float2 q=setor(a+.35*sin(t*2.),r,7.);
    v=folha(gira(q-float2(.61,0.),-.89),.24);
    c=brilho(r-.54,.02)+.38*brilho(r-.71,.014);`],
  'Segredo Frondoso':[1290,jade,`
    float2 q=float2(abs(p.x),p.y);
    v=linha(q,float2(0.,-.34),float2(.12,.31),.055)+linha(q,float2(.12,.31),float2(.64,.55),.029)
      +linha(q,float2(.19,.34),float2(.33,.68),.025);
    c=folha(gira(q-float2(.3,-.23),.61),.39);`],
  'Surto Elemental':[1330,roxo,`
    float2 q=setor(a+.9*t,r,8.);
    float s=fract(.12+u*.88);
    v=los(q-float2(.86-.65*s,0.),float2(.18,.045))+brilho(r-.69+.06*h,.018);
    c=onda(q,.86-.71*s,.032)+.36*brilho(r,.22)*h;`],
  'Dobrador de Essência':[1420,roxo,`
    float2 q=setor(a-t,r,4.);
    v=linha(q,float2(.6,0.),float2(.33,.33),.027)+onda(p,.68,.024);
    c=los(q-float2(.29,0.),float2(.21,.067));`],
  'Dobra Acelerada':[860,'.37,.9,1.',`
    float2 q=gira(p,5.6*k);
    v=linha(q,float2(0.),float2(.0,-.56),.034)+linha(q,float2(0.),float2(.38,.0),.026);
    c=mira(p,.62,12.)+brilho(r-.75,.025)*sino(fract(a/6.283+t*1.8));`],
  'Dobra Estendida':[1390,roxo,`
    float2 q=abs(gira(p,.33));
    v=onda(float2(p.x,p.y*1.52),.29+.48*k,.031)+linha(q,float2(.17,0.),float2(.69*k,0.),.025);
    c=los(q-float2(.7*k,0.),float2(.2,.085));`],
  'Dobra Certeira':[1020,'.89,.36,1.',`
    float2 q=setor(a-.78*k,r,4.);
    v=linha(q,float2(.14,0.),float2(.4,.16),.026)+linha(q,float2(.4,.16),float2(.8,0.),.021);
    c=onda(p,.76-.58*k,.023)+cruz(p,.16);`],
  'Dobra Eficiente':[1210,'.38,.6,1.',`
    float2 q=setor(a+.62*t,r,6.);
    v=los(gira(q-float2(.68-.32*k,0.),.41),float2(.25,.07));
    c=onda(p,.22+.025*h,.023)+brilho(r,.12);`],
  'Dobra Mirada':[1410,'.47,.91,1.',`
    float2 q=setor(a+.35*t,r,6.);
    v=brilho(q.x-.59,.028)+escudo(p*1.5);
    c=los(q-float2(.61,0.),float2(.124,.054));`],

  'Arma Abençoada':[1500,luz,`
    float2 q=gira(p,-.68);
    v=lamina(q)+.7*onda(q,.46,.016);
    c=cruz(q+float2(0.,.35+.21*sin(3.*t)),.21)+.5*brilho(q.x,.09)*fio(q.y,.72);`,'arma'],
  'Indulgência e Julgamento':[1660,ouro,`
    float2 q=float2(abs(p.x),p.y);
    v=linha(q,float2(0.,-.65),float2(0.,.5),.02)+linha(q,float2(0.,-.28),float2(.54,-.22),.034)
      +linha(q,float2(.41,-.24),float2(.53,.18),.018)+linha(q,float2(.41,-.24),float2(.27,.18),.018);
    c=fio(length(q-float2(.4,.1))-.18,.036)*smoothstep(.13,.18,q.y)+los(p+float2(0.,.53),float2(.1,.21));`],
  'Cura Acelerada':[1620,'.08,.9,.87',`
    float2 q=setor(a+.46*t,r,3.);
    v=brilho(r-.65-.07*sin(3.*a+t*1.38),.035)+.46*onda(p,.71,.018);
    c=cruz(q-float2(.65,0.),.122)*(.72+.27*h);`],
  'Arma Flamejante':[1260,rubro,`
    float2 q=gira(p,-.64);
    v=lamina(q)+brilho(abs(q.x)-.103-.045*sin(18.*q.y+10.*t),.065)*sino(fase(q.y,-.92,.22));
    c=fio(q.x,.02)*fio(q.y+.27,.67)+.7*brilho(length(q-float2(.11,-.46-.17*h)),.04);`,'arma'],
  'Escudo Rochoso':[1430,'.84,.51,.23',`
    float2 q=abs(p);
    v=escudo(p)+.55*escudo(p*1.23);
    c=linha(q,float2(0.),float2(.34,.19),.025)+linha(q,float2(0.),float2(0.,.41),.026)+los(p,float2(.14,.24));`,'selo'],
  'Inferioridade':[1540,'.57,.14,.87',`
    float2 q=float2(p.x,p.y+.42);
    v=brilho(q.y-.49*q.x*q.x+.18,.084)*fio(q.x,.83);
    c=olho(q*1.4,.4+.44*h)+.48*brilho(length(q),.17);`],
  'Precisão Elétrica':[1040,'.45,.34,1.',`
    float2 q=gira(p,-.67);
    v=lamina(q)+raio(float2(-q.y+.22,q.x),3.*t);
    c=cruz(q-float2(.0,.24),.17)+.6*raio(float2(-q.y+.3,-q.x),5.*t);`,'arma'],
  'Passos do Vento':[1250,ar,`
    float2 q=float2(p.x,p.y*2.6-.94);
    v=onda(q,.69+.046*h,.035)*(.54+.45*sin(a*2.+t*4.));
    c=brilho(length(q+float2(.0,.23))-.61,.018)*sino(fract(a/6.283-t*.45));`],

  'Kiai':[900,'1.,.29,.16',`
    float2 q=setor(a,r,8.);
    v=onda(p,.21+.62*k,.044)+.51*onda(p,.1+.49*k,.02);
    c=los(q-float2(.48+.2*k,0.),float2(.26,.055))*h;`],
  'Sentō no Kata':[1240,ferro,`
    v=lamina(gira(p,.65))+lamina(gira(p,-.65));
    c=onda(p,.71,.024);`,'selo'],
  'Kata Tartaruga':[1450,jade,`
    float2 q=setor(a,r,6.);
    v=brilho(q.x-.64,.031)+.61*brilho(q.x-.52,.014);
    c=linha(q,float2(.52,0.),float2(.65,0.),.022);`],
  'Kata Falcão':[1190,ouro,`
    float2 q=float2(abs(p.x),p.y+.11*h);
    v=folha(gira(q-float2(.44,-.11),.59),.5)+folha(gira(q-float2(.46,.045),.27),.36);
    c=los(p,float2(.102,.33));`,'selo'],
  'Kata Tigre':[1080,'1.,.43,.07',`
    float2 q=float2(abs(p.x)-.61,p.y);
    v=garra(gira(q,-.28),.52);
    c=.39*garra(gira(q,-.28),.46)*h;`],
  ...estilosTecnicas
};

export const nomesClasse=Object.keys(estilos);
export const ehClasse=n=>Object.hasOwn(estilos,n);
const cache=new Map();
const tingidos=new Set(['Surto Elemental','Munições Rúnicas','Isca Elemental','Indulgência e Julgamento','Arma Abençoada',...tingidasTecnicas]);
function tinta(n,hex){
  if(!tingidos.has(n)||!/^#[0-9a-f]{6}$/i.test(hex))return estilos[n][1];
  return hex.slice(1).match(/../g).map(x=>(parseInt(x,16)/255).toFixed(3)).join(',');
}

// A camada persistente é um único item por token. Aberturas têm relógio
// compartilhado, com intervalo para a antecipação e cauda de dissipação.
export function programaClasse(n,ativo=false){
  const chave=(ativo?'ativo:':'entrada:')+n;
  if(cache.has(chave))return cache.get(chave);
  const [,,,selo]=estilos[n];
  const lugar=selo==='selo'?'p=(p+float2(0.,.72))/.37;':
    selo==='arma'?'p=(p-float2(.65,-.22))/.48;':'';
  const shader=desenho+`
  uniform float3 pigmento;
  ${ativo?'uniform float time;uniform float2 size;':'uniform float prog;uniform float budget;uniform float lado;'}
  half4 main(float2 coord){
    float2 p=(coord/${ativo?'size':'lado'}-.5)*2.;
    ${ativo?`
    float t=time,h=.5+.5*sin(3.*t),u=.56,k=1.,op=.82,budget=0.;
    ${lugar}
    `:`
    float u=prog,t=prog*${(estilos[n][0]/1000).toFixed(3)};
    float h=sino(fase(u,.18,.77)), k=sai(fase(u,.19,.67));
    float op=smoothstep(.0,.21,u)*(1.-smoothstep(.59,1.,u));
    p/=.59-.14*sino(fase(u,.0,.19))+.44*k;
    `}
    float r=length(p);
    if(r>1.1)return half4(0.);
    float a=atan(p.y,p.x+.00001),v=0.,c=0.;
    ${estilos[n][2]}
    ${ativo?'':`
    float fim=fase(u,.39,1.);
    v+=.33*brilho(r-.36-.57*sai(fim),.017)*sino(fim);
    `}
    float3 rgb=saturate(pigmento*max(0.,v)+mix(pigmento,float3(1.),.78)*max(0.,c))*op*(1.-smoothstep(.92,1.,r));
    return half4(half3(rgb),half(max(rgb.r,max(rgb.g,rgb.b))));
  }`;
  cache.set(chave,shader);
  return shader;
}

const rgb=s=>{const [x,y,z]=s.split(',').map(Number);return {x,y,z};};
const alvosUnicos=mira=>[...new Map(mira.destinos.map(p=>[p.id||p.x+','+p.y,p])).values()];
function quadro(p,d){
  const lado=(p.r||.5*d)*3.38;
  return {tok:p.id,lado,position:{x:p.x-lado/2,y:p.y-lado/2}};
}

export function persistirClasse(out,id,e,mira,d,cor){
  const pigmento=rgb(tinta(e.n,cor));
  for(const [i,p] of alvosUnicos(mira).entries()){
    const j=quadro(p,d);
    out.push({id:id+':classe:'+i,tok:p.id,tipo:'aura',sksl:e.n,uni:[{name:'pigmento',value:pigmento}],
      ...j.position,w:j.lado,z:1,camada:'ATTACHMENT'});
  }
}

// O disparo usa uma janela pequena que viaja. O chicote e a corda
// permanecem ligados à origem. O alvo não se move por conta do desenho.
const trajetos={
  'Segredo Espinhoso':1,'Disparo Arrastado':2,'Disparo Rasteiro':3,'Disparo Preciso':3,
  'Disparo Desarmante':3,'Tensionar':3,'Munições Rúnicas':4,...trajetosTecnicas
};
const voo=desenho+`
uniform float prog,budget,lado,tipo;
uniform float2 eixo;
uniform float3 pigmento;
half4 main(float2 coord){
  float2 p=(coord/lado-.5)*2.;
  float x=dot(p,eixo),y=dot(p,float2(-eixo.y,eixo.x));
  float v=brilho(y,.022)*sino(fase(x,-.94,.52));
  float c=los(float2(x-.48,y),float2(.29,.09));
  if(tipo>3.5)v+=mira(float2(x+.06,y),.26,6.);
  float3 rgb=(pigmento*v+float3(1.)*c)*sino(fase(prog,.02,.56));
  return half4(half3(rgb),half(max(rgb.r,max(rgb.g,rgb.b))));
}`;
const cordao=desenho+`
uniform float prog,budget,tipo,largura;
uniform float2 inicio,fim;
uniform float3 pigmento;
half4 main(float2 coord){
  float2 delta=fim-inicio, q=coord-inicio;
  float len=max(.01,length(delta));
  float x=dot(q,delta)/(len*len);
  float y=dot(q,float2(-delta.y,delta.x))/(len*largura);
  float k=sai(fase(prog,.08,.51));
  if(x<0.||x>k)return half4(0.);
  float curva=tipo<1.5?.64*sin(14.*x-8.*prog)*(1.-.7*k):.12*(1.-k);
  y-=curva*sino(x);
  float v=brilho(y,.109);
  float c=tipo<1.5?los(float2(fract(x*9.)-.5,abs(y)-.2),float2(.36,.29)):.48*brilho(y+.06*sin(x*80.),.05);
  float3 rgb=saturate(pigmento*v+float3(.83,1.,.62)*c)*sino(fase(prog,.04,.88));
  return half4(half3(rgb),half(max(rgb.r,max(rgb.g,rgb.b))));
}`;

function trajeto(de,p,d,tipo,pigmento){
  const dx=p.x-de.x,dy=p.y-de.y,len=Math.hypot(dx,dy);
  if(len<.2*d)return;
  const eixo={x:dx/len,y:dy/len},lado=d*1.55;
  if(tipo<=2){
    // Em distâncias extremas, conserve só o impacto e evite uma textura gigante.
    if(len>=16*d)return;
    const m=.24*d,position={x:Math.min(de.x,p.x)-m,y:Math.min(de.y,p.y)-m};
    const local=z=>({x:z.x-position.x,y:z.y-position.y});
    return {shader:cordao,position,largura:Math.abs(dx)+2*m,altura:Math.abs(dy)+2*m,
      uni:{tipo,pigmento,largura:m,inicio:local(de),fim:local(p)}};
  }
  const pos=u=>{
    const k=Math.max(0,Math.min(1,(u-.09)/.4));
    return {x:de.x+dx*k-lado/2,y:de.y+dy*k-lado/2};
  };
  return {shader:voo,position:pos(0),lado,uni:{tipo,pigmento,eixo,lado},mover:(it,u)=>{it.position=pos(u);}};
}

export function janelasClasse(e,mira,d,cor,leve=false){
  const n=e.n, ms=estilos[n][0], pigmento=rgb(tinta(n,cor)), alvos=alvosUnicos(mira);
  const tipo=trajetos[n], trilha=tipo&&alvos.length===1&&trajeto(mira.de,alvos[0],d,tipo,pigmento);
  const partes=alvos.map(p=>{
    const j=quadro(p,d);
    return {...j,shader:programaClasse(n),ms,uni:{lado:j.lado,pigmento,budget:leve?3:8},
      fase:trilha?u=>Math.max(0,(u-.33)/.67):undefined};
  });
  if(trilha)partes.push({...trilha,ms});
  if(['Kiai','Grito de Guerra'].includes(n)&&!alvos.some(p=>p.id===mira.de.id)){
    const j=quadro(mira.de,d);
    partes.unshift({...j,shader:programaClasse('Kiai'),ms,uni:{lado:j.lado,pigmento}});
  }
  return partes;
}
