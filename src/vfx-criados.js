/* Desenhos dos efeitos criados (0.34.0): cada visual tem o seu próprio shader, para nenhum "Ao usar" repetir outro.
   Três programas por visual, montados das mesmas peças (PECAS, que o APP copia para a prévia com ferramentas/vfx_efeitos.mjs):
   - token ('cr-<id>'): em volta de uma criatura, p em raios do token;
   - área ('cra-<id>'): nas casas da área, com a mesma conta de casas de areas.js (celulas) feita no shader;
   - caminho ('crv'): do conjurador até o alvo (projétil, feixe, relâmpago e o fio de energia dos outros).
   prog 0..1 = ao usar; prog < 0 = enquanto dura. */
import { coresEfx } from './efeitos.js';

const PRE = `
uniform float time;
uniform float2 size;
uniform float k;
uniform float3 ca;
uniform float3 cb;
uniform float prog;
uniform float rin;
uniform float opac;
float lin(float x,float w){return 1.-smoothstep(w*.35,w,abs(x));}
float len(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
float hx(float x){return fract(sin(x*74.7+5.5)*415.03);}
float h2(float2 p){p=fract(p*float2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rui(float2 p){
  float2 i=floor(p);float2 f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+float2(1.,0.)),f.x),mix(h2(i+float2(0.,1.)),h2(i+float2(1.,1.)),f.x),f.y);
}
float2 gir(float2 p,float g){return float2(p.x*cos(g)-p.y*sin(g),p.y*cos(g)+p.x*sin(g));}
float setor(float g,float n){return mod(g+3.14159265/n,6.2831853/n)-3.14159265/n;}
float divisas(float2 q){
  float v=q.y-.65*abs(q.x);
  float f=min(abs(v+.62),min(abs(v+.17),abs(v-.28)));
  return 1.-smoothstep(.0,.07,max(abs(q.x)-.68,f-.1));
}
`;
/* cada corpo recebe p (raios do token, y para baixo), r, a, t (segundos), pr (0..1) e cont; devolve (força, luz, sinal −1..1) */
const CORPOS = {
  cura: `
  for(int i=0;i<6;i++){
    float n=float(i);float f=fract((cont?t*.45:pr*1.5)+n*.37);
    float2 q=abs(p-float2(1.05*sin(n*2.4+.5),1.25-2.5*f));
    float s=.17+.12*hx(n+3.);
    float c=min(max(q.x-s*.34,q.y-s),max(q.x-s,q.y-s*.34));
    float x=(1.-smoothstep(-.02,.04,c))*sin(3.1416*f);
    A=max(A,x);m=max(m,x*(1.-smoothstep(-.09,-.02,c)));
  }
  A=max(A,.42*len(r-1.05-.12*sin(t*4.),.38));`,
  escudo: `
  float esc=cont?1.:1.+.7*pow(max(0.,1.-pr*3.2),2.);
  float2 q=p/(1.32*esc);
  float w=q.y<.05?.84:.84*sqrt(max(0.,1.-pow((q.y-.05)/.98,2.)));
  float d=max(max(abs(q.x)-w,q.y-1.02),-.82-q.y);
  float bri=len(q.x+q.y*.5-(cont?3.*fract(t*.35)-1.5:3.4*pr-1.7),.26);
  float dentro=1.-smoothstep(-.03,.0,d);
  A=max(lin(d+.03,.09),dentro*(.2+.55*bri));
  A=max(A,.75*dentro*(lin(q.x,.05)+lin(q.y+.2,.05)));
  m=max(lin(d+.03,.05),dentro*bri);`,
  forca: `
  float sob=cont?.12*sin(t*4.6):0.;
  float2 q=(p-float2(0.,cont?sob:1.1-2.1*pr))/1.05;
  float x=divisas(q);
  float2 z=float2(p.x*4.,p.y*1.4+t*3.);
  float traco=step(.62,h2(float2(floor(z.x),floor(z.y))))*lin(fract(z.x)-.5,.13)*len(r,1.9);
  A=max(x,max(.65*traco,.35*len(p.x,.95)*len(r,1.8)));m=.75*traco;s=x;`,
  fraco: `
  float desce=cont?.12*sin(t*4.6):0.;
  float2 q=(p-float2(0.,cont?desce:-1.1+2.1*pr))/1.05;q.y=-q.y;
  float x=divisas(q);
  float n=rui(float2(p.x*2.2,p.y*1.6-t*1.7));
  A=max(x,.75*smoothstep(.42,.85,n)*len(r,1.95));m=.15*n;s=-x;`,
  tele: `
  float ab=cont?1.:smoothstep(0.,.25,pr)*(1.-smoothstep(.78,1.,pr));
  float2 q=p/float2(.25+.75*ab,1.55);
  float e=length(q);float g=atan(q.y,q.x);
  float sw=.5+.5*sin(3.*g+9.*e-7.*t);
  A=max(lin(e-.96,.13),(1.-smoothstep(.85,.97,e))*(.4+.6*smoothstep(.45,1.,sw)));
  m=max(lin(e-.96,.06),smoothstep(.75,1.,sw)*(1.-e));
  A=max(A,.4*len(e-1.05,.35));`,
  invoca: `
  float cr=cont?1.:smoothstep(0.,.35,pr);
  float2 q=gir(p,t*.5);
  float ang=(atan(q.y,q.x)+3.1416)/6.2832;
  float desenha=step(ang,cr*1.02);
  float h=max(abs(q.x)*.866+q.y*.5,-q.y);float h3=max(abs(q.x)*.866-q.y*.5,q.y);
  float estrela=max(lin(h-.72,.055),lin(h3-.72,.055));
  float f=fract(ang*16.);
  float runa=lin(r-1.62,.13)*step(.25,f)*step(f,.75)*step(.3,hx(floor(ang*16.)+floor(fract(r*4.)*3.)));
  A=desenha*max(max(lin(r-1.44,.05),lin(r-1.8,.05)),max(runa,estrela*step(r,1.44)));
  A=max(A,.22*len(r,1.8)*cr);m=max(runa,.5*estrela);`,
  transf: `
  for(int i=0;i<3;i++){
    float n=float(i);float f=fract((cont?t*.5:pr*1.2)+n/3.);
    float rr=(.55+1.15*f)*(1.+.16*sin(3.*a+t*5.+n*2.)+.12*sin(5.*a-t*4.+n));
    float x=lin(r-rr,.16*(1.-f)+.03)*sin(3.1416*f);
    A=max(A,x);m=max(m,x*(1.-f));
  }
  float veu=rui(float2(a*3.+t*2.,r*3.-t*3.));
  A=max(A,.55*smoothstep(.45,.9,veu)*len(r-.9,.8));`,
  impacto: `
  float f=cont?fract(t*.8):pr;float e=1.-pow(1.-min(1.,f*1.5),3.);
  float n=12.;float id=floor((a+3.1416)/6.2831853*n);
  float g=setor(a+3.1416-3.1416/n,n);
  float L=e*(1.+.95*hx(id+2.));
  float ponta=1.-smoothstep(.45,1.,abs(g)*r/max(.01,.23*(1.-r/max(.01,L))));
  float x=ponta*step(r,L)*(1.-smoothstep(.45,.95,f));
  float o=lin(r-1.9*e,.13)*(1.-f);
  float cl=len(r,.9*(1.-f)+.01)*(1.-smoothstep(.1,.5,f));
  A=max(x,max(o,cl));m=max(cl,x*(1.-r*.45));`,
  arma: `
  float g=cont?t*2.4:-2.1+3.6*smoothstep(.12,.55,pr);
  float2 q=gir(p,-g);
  q.y+=.15;
  float lam=max(abs(q.x)+max(0.,-1.1-q.y)*.4-.13,max(-1.5-q.y,q.y-.5));
  float gua=max(abs(q.x)-.42,abs(q.y-.55)-.065);
  float cabo=max(abs(q.x)-.065,abs(q.y-.85)-.27);
  float esp=1.-smoothstep(-.01,.035,min(lam,min(gua,cabo)));
  float at=mod(atan(p.x,-p.y)-g+12.5663706,6.2831853);
  float cauda=smoothstep(4.2,6.2831,at)*smoothstep(.5,.9,r)*(1.-smoothstep(1.35,1.6,r));
  A=max(esp,.7*cauda);m=max(esp*(1.-smoothstep(.0,.1,abs(q.x)))*step(q.y,.5),.4*cauda);`,
  projetil: `
  float f=cont?fract(t*.7):pr;float e=smoothstep(0.,.5,f);
  float2 c=mix(float2(-1.6,-1.6),float2(0.),e*e);
  float2 q=gir(p-c,-.7854);
  float vivo=1.-step(.5,f);
  float bola=vivo*(1.-smoothstep(.16,.27,length(q)));
  float cau=vivo*len(q.y,.24*(1.+q.x*.45))*step(q.x,0.)*smoothstep(-1.5,0.,q.x);
  float g=max(0.,(f-.5)*2.);
  float o=lin(r-1.6*sqrt(g),.2*(1.-g)+.01)*step(.5,f)*(1.-g);
  float fag=len(setor(a,9.)*r,.09)*lin(r-1.8*sqrt(g),.3)*step(.5,f)*(1.-g);
  A=max(max(bola,.8*cau),max(o,fag));m=max(bola,fag);`,
  raio: `
  float g=setor(a+t*1.1,6.);
  float alc=cont?1.9:2.1*smoothstep(0.,.3,pr);
  float x=step(.75,r)*(1.-smoothstep(alc-.35,alc,r));
  float nuc=len(abs(g)*r,.075);float halo=len(abs(g)*r,.24);
  float pul=.65+.35*sin(r*9.-t*16.);
  A=x*max(nuc,.6*halo*pul);m=nuc*x;
  A=max(A,.6*lin(r-.95,.12));`,
  relampago: `
  float q=floor(t*11.);
  float y=p.y;
  float z=.42*(rui(float2(y*2.3+q*3.1,q))-.5)*2.+.16*(rui(float2(y*7.,q+4.))-.5)*2.;
  z*=1.-smoothstep(-.5,.35,y);
  float topo=step(y,.25);
  float d=abs(p.x-z);
  float ram=abs(p.x-z-.7*(y+1.1))+step(y,-1.1)*9.+step(-.35,y)*9.;
  float pis=.55+.45*step(.35,hx(q));
  float x=topo*max(lin(d,.09),.5*len(d,.34));
  x=max(x,max(lin(ram,.055),.35*len(ram,.2)));
  float arc=lin(r-1.05-.3*(rui(float2(a*4.,q))-.5),.07)*step(.45,rui(float2(a*2.5,q+9.)));
  A=pis*max(x,arc);m=pis*max(topo*lin(d,.05),.6*arc);`,
  explosao: `
  float f=cont?.55+.12*sin(t*3.):pr;float e=1.-pow(1.-min(1.,f*1.35),3.);
  float R=.15+1.75*e;
  float n=rui(p*2.3+float2(t*.7,-t))*.65+rui(p*5.1-t)*.35;
  float bor=r+(n-.5)*.8*e;
  float oco=smoothstep(.45,1.,f)*1.8;
  A=(1.-smoothstep(R*.82,R,bor))*smoothstep(oco-.5,oco+.05,bor+.05+(1.-smoothstep(.4,.5,f)));
  m=clamp(1.25-bor/R-.35*f+.4*(n-.5),0.,1.);
  A=max(A,.6*lin(r-1.9*e,.09)*(1.-f));`,
  chamas: `
  float v=(1.35-p.y)/2.9;
  float n=rui(float2(p.x*2.4,p.y*1.7+t*3.4))*.62+rui(float2(p.x*5.3,p.y*3.4+t*5.5))*.38;
  float nas=cont?1.:smoothstep(0.,.3,pr);
  float c=(1.25-abs(p.x))*.8*nas-v*.95+(n-.42)*.95;
  A=smoothstep(.0,.2,c)*smoothstep(-.02,.22,v);
  m=smoothstep(.22,.75,c);`,
  cristal: `
  float g=cont?1.:smoothstep(0.,.45,pr);
  float b=setor(a+.26,6.);float2 q=float2(r*cos(b),abs(r*sin(b)));
  float R=1.75*g;
  float x=lin(q.y,.07)*step(r,R);
  for(int i=0;i<3;i++){float x0=.55+.36*float(i);
    x=max(x,lin((q.x-x0)-q.y*.75,.06)*step(q.y,.36-.07*float(i))*step(x0,R));}
  float2 z=q-float2(1.55,0.);
  float los=1.-smoothstep(.0,.05,abs(z.x)*.6+z.y-.16);
  x=max(x,los*step(1.5,R));
  float hexa=r*cos(setor(a,6.));
  float br=.75+.25*sin(t*4.+r*6.);
  A=max(x*br,max(.7*lin(hexa-1.08*g,.07),.2*(1.-smoothstep(1.6*g,1.75*g+.01,r))));m=x*br;`,
  nevoa: `
  float2 q=LIVRE>.5?p:gir(p,.5*t*(1.2-.4*r));
  float n=rui(q*1.5+float2(t*.35,0.))*.6+rui(q*3.3-float2(0.,t*.5))*.4;
  float g=cont?1.:smoothstep(0.,.35,pr);
  A=.85*smoothstep(.28,.72,n)*(LIVRE>.5?g:1.-smoothstep(1.1*g+.1,1.9*g+.15,r));m=.8*smoothstep(.55,.9,n);`,
  chuva: `
  float2 q=float2(p.x*4.6+p.y*.7,p.y*.8-t*2.6);
  float co=floor(q.x);q.y+=hx(co)*9.;
  float y=fract(q.y);
  float x=lin(fract(q.x)-.5,.2)*smoothstep(.35,.95,y)*(1.-smoothstep(.95,1.,y));
  x*=1.-smoothstep(1.,1.5,p.y);
  for(int i=0;i<3;i++){float n=float(i);float f=fract(t*1.1+n*.33);
    float2 z=(p-float2(1.1*sin(n*2.3+1.),1.05+.3*cos(n*4.)))*float2(1.,2.3);
    x=max(x,lin(length(z)-.6*f,.08)*(1.-f));}
  A=max(x,.16*len(r,1.9));m=.7*x;`,
  coluna: `
  float ab=cont?.85+.08*sin(t*3.):smoothstep(0.,.2,pr)*(1.-smoothstep(.75,1.,pr));
  float de=cont?9.:-2.4+9.*pr;
  float w=.92*ab+.01;
  float x=(1.-smoothstep(w*.75,w,abs(p.x)))*step(p.y,min(1.,de));
  float fi=.6+.4*sin(p.x*13.+2.*sin(t*2.))*sin(p.x*7.-t);
  float2 z=(p-float2(0.,1.))*float2(1.,2.6);
  float po=step(.9,h2(floor(float2(p.x*6.,p.y*5.+t*5.))))*(1.-smoothstep(.12,.34,length(fract(float2(p.x*6.,p.y*5.+t*5.))-.5)));
  A=max(x*(.42+.3*fi),max(.9*lin(length(z)-1.15*ab,.13),x*po));
  m=max(x*(1.-smoothstep(0.,w*.6,abs(p.x))),po*x);`,
  espinhos: `
  float n=13.;float id=floor((a+3.1416)/6.2831853*n);
  float g=setor(a+3.1416-3.1416/n,n);
  float cr=cont?.9+.1*sin(t*2.5+id*1.7):smoothstep(.02*id/n,.25+.2*hx(id),pr);
  float L=(.55+.42*hx(id+1.))*cr+.001;
  float v=(r-.82)/L;
  float x=step(0.,v)*step(v,1.)*(1.-smoothstep(.75,1.,abs(g)*r/(.24*(1.-v)+.004)));
  A=x;m=x*step(0.,g)*.75;
  A=max(A,.6*lin(r-.84,.09));`,
  correntes: `
  float ap=cont?1.:smoothstep(0.,.35,pr);
  for(int i=0;i<2;i++){
    float sn=i==0?1.:-1.;
    float2 q=gir(p,sn*.72);q.y+=.12*sin(t*2.+sn);
    float x=q.x*1.9+sn*(1.-ap)*4.;
    float f1=fract(x)-.5;float f2=fract(x+.5)-.5;
    float elo=lin(length(float2(f1,q.y*2.1))-.36,.13);
    float per=1.-smoothstep(.03,.09,max(abs(f2)-.3,abs(q.y)-.045));
    float vis=1.-smoothstep(1.72*ap,1.82*ap+.01,abs(q.x));
    float y=max(elo,per)*vis;
    A=max(A,y);m=max(m,y*step(0.,-q.y)*.8);
  }`,
  garras: `
  float f=cont?fract(t*.7):pr;
  float2 q=gir(p,.62);
  for(int i=0;i<3;i++){
    float n=float(i)-1.;
    float y=q.y+.16*abs(n);
    float d=abs(q.x-n*.52-.16*y*y);
    float w=.135*max(0.,1.-y*y/1.9);
    float cab=-1.6+4.4*smoothstep(.06*float(i),.36+.06*float(i),f);
    float x=(1.-smoothstep(w*.7,w+.02,d))*step(y,cab)*step(.001,w);
    A=max(A,x);m=max(m,x*(1.-smoothstep(0.,w*.6+.001,d)));
    A=max(A,.3*len(d,.3)*step(y,cab)*max(0.,1.-y*y/2.));
  }`,
  laminas: `
  float ab=cont?1.:smoothstep(0.,.25,pr);
  float g=setor(a-t*2.6,6.);
  float2 q=float2(r*cos(g)-1.4*ab,r*sin(g));
  float los=abs(q.x)*4.6+abs(q.y+.05)*1.25-.52;
  float gu=max(abs(q.x)-.17,abs(q.y+.27)-.035);
  float x=1.-smoothstep(-.02,.05,min(los,gu));
  float ras=lin(r-1.4*ab,.05)*.45;
  A=max(x,ras);m=x*step(q.x,0.)*.95;`,
  orbes: `
  for(int i=0;i<5;i++){
    float n=float(i);
    for(int j=0;j<4;j++){
      float z=float(j);
      float g=t*2.3+n*1.2566-z*.15;
      float2 c=(cont?1.4:1.4*smoothstep(0.,.3,pr))*float2(cos(g),sin(g));
      float d=length(p-c);float w=.2-.04*z;
      float x=(1.-smoothstep(w*.55,w,d))*(1.-.24*z);
      A=max(A,max(x,.35*len(d,w*2.)*(1.-.24*z)));
      if(j==0)m=max(m,1.-smoothstep(0.,w*.7,length(p-c+float2(.05,.06))));
    }
  }`,
  mente: `
  float f=cont?1.:smoothstep(0.,.3,pr);
  float on=.5+.5*sin(8.*r-6.*t+a);
  float x=smoothstep(.6,.95,on)*smoothstep(.75,1.,r)*(1.-smoothstep(1.2*f,1.95*f+.01,r));
  float2 q=p/.85;
  float pal=.55*f*(1.-pow(min(1.,abs(q.x)),2.));
  float ol=lin(abs(q.y)-pal,.1)*step(abs(q.x),1.);
  float iris=length(q);
  float den=step(abs(q.y),pal)*step(abs(q.x),1.);
  ol=max(ol,den*max(lin(iris-.32,.11),1.-smoothstep(.1,.15,iris)));
  A=max(max(x*.8,ol),.3*den);m=max(ol,.2*x);`,
  petalas: `
  for(int i=0;i<9;i++){
    float n=float(i);float f=fract((cont?t*.32:pr*.95)+hx(n)*.9);
    float g=n*2.4+f*5.;
    float2 q=gir(p-(.25+1.6*f)*float2(cos(g),sin(g)),-(g*1.7+n));
    float d=abs(q.y)*(1.+.5*q.x)-.13*(1.-pow(min(1.,abs(q.x)/.29),2.));
    float x=(1.-smoothstep(-.01,.03,d))*step(abs(q.x),.29)*sin(3.1416*f);
    A=max(A,x);m=max(m,x*(lin(q.y,.035)+.45*step(0.,q.y)));
  }`
};
/* visuais que passam por cima do rosto do token enquanto duram */
const COBRE = ['correntes', 'chuva', 'nevoa', 'relampago'];
/* na área, estes se repetem em cada casa; os outros ocupam a área inteira a partir do foco */
const POR_CASA = ['cura', 'forca', 'fraco', 'arma', 'relampago', 'chamas', 'chuva', 'espinhos', 'correntes', 'garras', 'laminas', 'orbes', 'petalas', 'cristal'];
const FIM = `
  A=clamp(A,0.,1.);
  float3 cor=mix(ca,cb,clamp(m,0.,1.));
  float3 sinal=s>0.?float3(.18,.95,.42):float3(1.,.2,.17);
  cor=mix(cor,mix(sinal,float3(1.,1.,.85),.25),clamp(abs(s),0.,1.));`;
const cabeca = livre => `
  const float LIVRE=${livre ? '1.' : '0.'};
  bool cont=prog<0.;
  float A=0.;float m=0.;float s=0.;`;
const TOKEN = c => `half4 main(float2 coord){
  float2 p=(coord/size*2.-1.)/max(.01,rin);
  float r=length(p);float borda=1./max(.01,rin);
  if(r>borda)return half4(0.);
  float a=atan(p.y,p.x);${cabeca(false)}
  float pr=cont?fract(time*.6):prog;float t=cont?time:prog*1.7;
  {${c.corpo}}
  float env=cont?${c.cobre ? '.92' : 'mix(.3,1.,smoothstep(.72,1.02,r))'}:smoothstep(0.,.08,prog)*(1.-smoothstep(.76,1.,prog));
  ${FIM}
  float alfa=A*env*opac*(1.-smoothstep(borda*.93,borda,r));
  return half4(half3(cor*alfa),half(alfa));
}`;
const CASAS = `
uniform float casas;
uniform float forma;
uniform float2 orig;
uniform float2 foco;
uniform float2 dir;
uniform float raio;
uniform float bloco;
uniform float larg;
uniform float ladoR;
float kk(float d){return floor(abs(d)+.75);}
float d35(float x,float y){return max(x,y)+floor(min(x,y)/2.+.001);}
float dentro(float2 c){
  float2 v=c+.5-orig;
  if(forma<.5)return step(d35(kk(v.x),kk(v.y)),raio+.01);
  if(forma<1.5){
    float2 e=max(max(orig-c,c-(orig+bloco-1.)),float2(0.));
    return step(d35(e.x,e.y),raio+.01);
  }
  if(forma<2.5)return step(0.,min(v.x,v.y))*step(max(v.x,v.y),raio);
  if(forma<3.5){
    float L=length(v);
    return step(.01,L)*step(.7061,dot(v,dir)/max(.01,L))*step(d35(kk(v.x),kk(v.y)),raio+.01);
  }
  bool mx=abs(dir.x)>=abs(dir.y)-.001;
  float2 z=mx?v:v.yx;float2 u=mx?dir:dir.yx;float2 o=mx?orig:orig.yx;float cb1=mx?c.y:c.x;
  float an=z.x*(u.x<0.?-1.:1.);
  float jb=floor(o.y+an*u.y/abs(u.x)+.001);
  float w0=ladoR<0.?-ceil((larg-1.)/2.):-floor((larg-1.)/2.);
  float w=cb1-jb;
  return step(.01,an)*step(d35(kk(an),kk(jb+.5-o.y)),raio+.01)*step(w0-.01,w)*step(w,w0+larg-.99);
}
`;
const AREA_SK = c => `half4 main(float2 coord){
  float2 x=coord/size*casas;
  float2 cs=floor(x);
  if(dentro(cs)<.5)return half4(0.);
  float lim=1.;
  for(int i=0;i<4;i++){
    float2 d=i==0?float2(1.,0.):i==1?float2(-1.,0.):i==2?float2(0.,1.):float2(0.,-1.);
    if(dentro(cs+d)<.5){float2 b=x-cs-.5;lim=min(lim,.5-dot(b,d));}
  }
  ${cabeca(true)}
  float dist=length(cs+.5-foco)/max(1.,rin);
  float pr=cont?fract(time*.6+.37*dist):prog;float t=cont?time:prog*1.7;
  ${c.casa ? `float sem=h2(cs+3.);
  pr=cont?pr:clamp((prog-.3*min(1.,dist))/.68,0.,1.);
  t=cont?time+sem*7.:pr*1.7;
  float2 p=(fract(x)-.5)*3.5;` : `float2 p=(x-foco)/max(.5,rin)*${c.id === 'nevoa' ? 'max(1.,rin)*.8' : '1.85'};`}
  float r=length(p);float a=atan(p.y,p.x);
  {${c.corpo}}
  float env=cont?.62:smoothstep(0.,.08,pr)*(1.-smoothstep(.76,1.,pr));
  float chao=cont?1.:smoothstep(0.,.12,prog)*(1.-smoothstep(.8,1.,prog));
  ${FIM}
  float alfa=A*env;
  float base=chao*max(.17,.8*(1.-smoothstep(.03,.07,lim)));
  cor=mix(mix(ca,cb,.35*(1.-smoothstep(.0,.05,lim))),cor,alfa);
  alfa=(alfa+base*(1.-alfa))*opac;
  return half4(half3(cor*alfa),half(alfa));
}`;
/* do conjurador ao alvo; tipo 0 fio de energia, 1 projétil, 2 feixe, 3 relâmpago. rin = raio do token do alvo, em casas */
const VIAGEM = `
uniform float casas;
uniform float2 inicio;
uniform float2 destino;
half4 main(float2 coord){
  float2 x=coord/size*casas;
  float2 ab=destino-inicio;float dist=max(.01,length(ab));
  float2 e=ab/dist;float2 v=x-inicio;
  float2 p=float2(dot(v,e),dot(v,float2(-e.y,e.x)));
  float2 q=p-float2(dist,0.);float r=length(q);float a=atan(q.y,q.x);
  float A=0.;float m=0.;float t=prog;
  if(k<.5){
    float h=dist*t;
    for(int i=0;i<4;i++){float n=float(i);
      float2 c=float2(h-n*.24,.16*sin(9.*(h-n*.24)+n));
      float z=(1.-smoothstep(.03,.13-.02*n,length(p-c)))*step(0.,c.x);
      A=max(A,z*(1.-.2*n));m=max(m,z*(1.-.3*n));}
  }else if(k<1.5){
    float u=min(1.,t/.52);float h=dist*u*u*(1.4-.4*u);
    float2 z=p-float2(h,0.);float voa=1.-step(.52,t);
    float n=rui(float2(z.x*4.+t*26.,z.y*9.));
    float bola=voa*(1.-smoothstep(.12,.24,length(z)));
    float cau=voa*step(z.x,0.)*step(0.,p.x)*smoothstep(-1.5,0.,z.x)*len(z.y+.12*(n-.5),.23*(1.+z.x*.5)+.01);
    float g=clamp((t-.5)/.5,0.,1.);float R=rin*(.4+1.3*sqrt(g));
    float o=step(.5,t)*(1.-g)*lin(r-R,.17);
    float cl=step(.5,t)*(1.-smoothstep(.0,.35,g))*len(r,rin*1.3);
    float fag=step(.5,t)*(1.-g)*len(setor(a,11.)*r,.05)*lin(r-R*1.15,.28);
    A=max(max(bola,cau*(.55+.6*n)),max(o,max(cl,fag)));m=max(bola,max(cl,fag));
  }else if(k<2.5){
    float h=dist*smoothstep(0.,.22,t);
    float w=.17*smoothstep(0.,.12,t)*(1.-smoothstep(.62,.95,t))*(1.+.18*sin(p.x*9.-t*60.));
    float no=step(0.,p.x)*step(p.x,h);
    float nuc=no*(1.-smoothstep(w*.35,w*.6+.004,abs(p.y)));
    float hal=no*len(p.y,w*2.1+.004);
    float heli=no*lin(abs(p.y)-w*1.5*abs(sin(p.x*5.-t*30.)),.035)*step(.01,w);
    float liga=smoothstep(.2,.26,t)*(1.-smoothstep(.65,.95,t));
    float im=liga*max(len(r,rin*.8),len(setor(a+t*9.,8.)*r,.06)*(1.-smoothstep(rin,rin*1.6,r)));
    A=max(nuc,max(.65*hal,max(.8*heli,im)));m=max(nuc,.75*im);
  }else{
    float z=floor(t*17.);
    float ata=smoothstep(0.,.2,p.x/dist)*(1.-smoothstep(.85,1.,p.x/dist));
    float y=ata*(.95*(rui(float2(p.x*2.1+z*3.7,z))-.5)+.4*(rui(float2(p.x*6.3,z+7.))-.5));
    float y2=ata*(1.35*(rui(float2(p.x*1.7+z*5.1,z+20.))-.5)+.4*(rui(float2(p.x*7.,z+30.))-.5));
    float no=step(0.,p.x)*step(p.x,dist*smoothstep(0.,.12,t));
    float ap=(1.-smoothstep(.7,1.,t))*(.5+.5*step(.3,hx(z)));
    float d=abs(p.y-y);
    float arc=smoothstep(.1,.14,t)*lin(r-rin*(1.05+.35*(rui(float2(a*4.,z))-.5)),.05)*step(.4,rui(float2(a*2.5,z+9.)));
    A=ap*max(no*max(lin(d,.075),.5*len(d,.26)),max(.7*no*lin(p.y-y2,.04),arc));
    m=ap*max(no*lin(d,.045),.7*arc);
  }
  float alfa=clamp(A*opac,0.,1.);
  float3 cor=mix(ca,cb,clamp(m,0.,1.));
  return half4(half3(cor*alfa),half(alfa));
}`;
const peca = id => ({ id, corpo: CORPOS[id], cobre: COBRE.includes(id), casa: POR_CASA.includes(id) });
export const VISUAIS_CR = Object.keys(CORPOS);
export const temVisual = k => Object.hasOwn(CORPOS, k);
const cache = new Map();
/* 'cr-<id>' token, 'cra-<id>' área, 'crv' caminho */
export function programaCriado(sk) {
  if (!cache.has(sk)) {
    const [q, id] = sk.split('-');
    const c = peca(Object.hasOwn(CORPOS, id) ? id : 'impacto');
    cache.set(sk, PRE + (q === 'crv' ? VIAGEM : q === 'cra' ? CASAS + AREA_SK(c) : TOKEN(c)));
  }
  return cache.get(sk);
}
export const ehCriado = sk => /^cr[av]?(-|$)/.test(sk || '');

/* ---------- roteiro ---------- */
/* uniformes da área, em casas. Janela quadrada alinhada à grade. Sem dependências: o APP copia esta função. */
export function janelaArea(a) {
  const n = a.f === 'emanacao' ? a.blk.n : 1, R = a.R;
  const o = a.f === 'emanacao' ? [a.blk.x, a.blk.y] : a.f === 'quadrado' ? [a.box[0], a.box[1]] : a.o;
  const foco = a.f === 'emanacao' ? [o[0] + n / 2, o[1] + n / 2] : a.f === 'quadrado' ? [o[0] + R / 2, o[1] + R / 2] : o;
  const W = a.W || 1, m = a.f === 'quadrado' ? 0 : R + (a.f === 'reta' ? W : 1), x = Math.floor(o[0]) - m, y = Math.floor(o[1]) - m;
  const l = a.f === 'quadrado' ? R : 2 * m + (a.f === 'emanacao' ? n : 1), g = (a.ang || 0) * Math.PI / 180;
  return { x, y, l, uni: { casas: l, forma: { circulo: 0, emanacao: 1, quadrado: 2, cone: 3, reta: 4 }[a.f], orig: [o[0] - x, o[1] - y], foco: [foco[0] - x, foco[1] - y],
    dir: [Math.cos(g), Math.sin(g)], raio: R, bloco: n, larg: W, ladoR: a.lado < 0 ? -1 : 1, rin: a.f === 'quadrado' ? R / 2 : a.f === 'emanacao' ? R + n / 2 : R } };
}
/* ao usar: fases em ordem, cada uma [ms, [{sk, x, y, l, uni, tok?}]], tudo em casas. de/alvos = {x, y, r, id}. O APP copia. */
export function roteiro(k, de, alvos, area, janela) {
  const viaja = { projetil: 1, raio: 2, relampago: 3 }, vai = (p, tipo) => {
    const s = Math.max(Math.abs(p.x - de.x), Math.abs(p.y - de.y)) + 3.4, x = (p.x + de.x - s) / 2, y = (p.y + de.y - s) / 2;
    return { sk: 'crv', x, y, l: s, uni: { k: tipo, casas: s, inicio: [de.x - x, de.y - y], destino: [p.x - x, p.y - y], rin: p.r || .5 } };
  };
  const em = p => { const L = 2.2 * p.r; return { sk: 'cr-' + k, x: p.x - L, y: p.y - L, l: 2 * L, uni: { k: 0, rin: 1 / 2.2 }, tok: p.id }; };
  if (area) {
    const j = janela(area), c = { x: j.x + j.uni.foco[0], y: j.y + j.uni.foco[1], r: .5 };
    const longe = (area.f === 'circulo' || area.f === 'quadrado') && Math.hypot(c.x - de.x, c.y - de.y) > 1;
    const pinta = [1900, [{ sk: 'cra-' + (k === 'projetil' ? 'explosao' : k), x: j.x, y: j.y, l: j.l, uni: { k: 0, ...j.uni } }]];
    return longe ? [[k === 'projetil' ? 520 : 420, [{ ...vai(c, 0) }]], pinta] : [pinta];
  }
  const outros = alvos.filter(p => p.id !== de.id), eu = alvos.some(p => p.id === de.id) || !alvos.length, f = [];
  if (viaja[k]) { f.push([k === 'projetil' ? 1250 : 1100, [...outros.map(p => vai(p, viaja[k])), ...(eu ? [em(de)] : [])]]); return f; }
  if (outros.length) f.push([420, outros.map(p => vai(p, 0))]);
  f.push([1700, [...outros, ...(eu ? [de] : [])].map(em)]);
  return f;
}
/* as peças que a prévia do APP usa: moldes com @C no lugar do corpo de cada visual */
const molde = o => ({ corpo: '@C', ...o });
export const PECAS = { pre: PRE, casas: CASAS, viagem: VIAGEM, corpos: CORPOS, molde: { t0: TOKEN(molde({})), t1: TOKEN(molde({ cobre: true })), a0: AREA_SK(molde({})), a1: AREA_SK(molde({ casa: true })), a2: AREA_SK(molde({ id: 'nevoa' })) },
  tipo: Object.fromEntries(VISUAIS_CR.map(id => { const p = peca(id); return [id, [p.cobre ? 't1' : 't0', id === 'nevoa' ? 'a2' : p.casa ? 'a1' : 'a0']]; })) };

export const coresCr = (el, mana) => { const e = el || (mana && mana[0]) || 'Neutro'; return e === 'Trevas' ? ['#7a2fd0', '#e6b8ff'] : coresEfx(e); };
/* área que veio pela rede ou pela ficha: só passa se for desenhável */
export function areaSegura(a) {
  const n = v => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e5, l = (v, q) => Array.isArray(v) && v.length === q && v.every(n);
  if (!a || !Number.isInteger(a.R) || a.R < 1 || a.R > 40) return null;
  if (a.f === 'emanacao') return a.blk && n(a.blk.x) && n(a.blk.y) && Number.isInteger(a.blk.n) && a.blk.n > 0 && a.blk.n < 20 ? { f: a.f, R: a.R, blk: { x: a.blk.x, y: a.blk.y, n: a.blk.n } } : null;
  if (a.f === 'quadrado') return l(a.box, 4) ? { f: a.f, R: a.R, box: [a.box[0], a.box[1], a.R, a.R] } : null;
  if (a.f === 'circulo') return l(a.o, 2) ? { f: a.f, R: a.R, o: a.o } : null;
  if (a.f !== 'cone' && a.f !== 'reta' || !l(a.o, 2) || !n(a.ang)) return null;
  return { f: a.f, R: a.R, o: a.o, ang: a.ang, ...(a.f === 'reta' ? { W: Number.isInteger(a.W) && a.W > 0 && a.W < 20 ? a.W : 1, lado: a.lado < 0 ? -1 : 1 } : {}) };
}
