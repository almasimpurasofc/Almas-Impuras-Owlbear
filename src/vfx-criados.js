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
float sat(float x){return clamp(x,0.,1.);}
float fase(float t,float a,float b){return sat((t-a)/(b-a));}
float sai(float v){return 1.-(1.-v)*(1.-v)*(1.-v);}
float sino(float x){return sin(3.14159265*sat(x));}
float brl(float d,float w){float q=d/w;return 1./(1.+q*q);}
float claro(float d,float w){float q=d/w;q=1./(1.+q*q);return q*q*q;}
float lin(float x,float w){return 1.-smoothstep(w*.35,w,abs(x));}
float len(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
float hx(float x){return fract(sin(x*74.7+5.5)*415.03);}
float h2(float2 p){p=fract(p*float2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rui(float2 p){
  float2 i=floor(p);float2 f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+float2(1.,0.)),f.x),mix(h2(i+float2(0.,1.)),h2(i+float2(1.,1.)),f.x),f.y);
}
float2 gir(float2 p,float g){float c=cos(g);float s=sin(g);return float2(p.x*c-p.y*s,p.y*c+p.x*s);}
float fbm(float2 p){return .62*rui(p)+.38*rui(float2(p.x*1.66-p.y*1.17,p.x*1.17+p.y*1.66)+7.1);}
float r1(float x){float i=floor(x);float f=x-i;return mix(hx(i),hx(i+1.),f*f*(3.-2.*f));}
float setor(float g,float n){return mod(g+3.14159265/n,6.2831853/n)-3.14159265/n;}
float seg(float2 p,float2 a,float2 b){float2 d=b-a;return length(p-a-d*sat(dot(p-a,d)/dot(d,d)));}
float fbmA(float a,float f,float y){return fbm(float2(cos(a),sin(a))*f+float2(y,20.-y));}
// raio em ziguezague ao longo de y, de y0 a y1: distância real até os trechos vizinhos
float vert(float v,float z,float y0,float y1){return (1.5*(r1(v*1.3+z*3.7)-.5)+.42*(hx(floor(v*9.+.5)+z*1.7)-.5))*smoothstep(0.,.45,v-y0)*smoothstep(0.,.5,y1-v);}
float fioR(float2 p,float h,float z,float amp,float y0,float y1){
  float i0=floor(p.y/h);float d=9.;
  float v=clamp((i0-1.)*h,y0,y1);float2 o=float2(amp*vert(v,z,y0,y1),v);
  for(int i=0;i<3;i++){
    v=clamp((i0+float(i))*h,y0,y1);float2 q=float2(amp*vert(v,z,y0,y1),v);
    if(q.y>o.y+.0001)d=min(d,seg(p,o,q));
    o=q;
  }
  return d;
}
float anelR(float a,float z){float2 c=float2(cos(a),sin(a));return .95*(rui(c*2.6+z*3.1+20.)-.5)+.42*(rui(c*9.+z*1.7+40.)-.5);}
float2 solido(float d,float tom){return float2(1.-smoothstep(.02,.055,d),sat(tom)*(1.-smoothstep(-.02,.03,d)));}
float brasas(float2 p,float u,float alc,float sem){
  if(u<=0.||u>=1.)return 0.;
  float g=atan(p.y,p.x)+sem;float id=floor(g*1.75070);
  float d=g-(id+.5+.5*(hx(id+sem)-.5))*.571199;float r=length(p);
  float2 q=float2(r*cos(d)-sai(u)*alc*(.5+.5*hx(mod(id,11.)+sem+3.)),r*sin(d));
  float w=.17*(1.-u)+.03;
  return (1.-smoothstep(.35,1.,(abs(q.x)*.55+abs(q.y)*3.4)/w))*sino(.25+.75*u);
}
float2 espada(float2 q){
  float lam=max(abs(q.x)+max(0.,-1.08-q.y)*.4-.165,max(-1.5-q.y,q.y-.5));
  float gua=max(abs(q.x)-.44,abs(q.y-.56+.3*q.x*q.x)-.07);
  float cab=max(abs(q.x)-.062,abs(q.y-.84)-.25);
  float pom=length(q-float2(0.,1.13))-.105;
  float d=min(min(lam,gua),min(cab,pom));
  float tom=q.x<0.?.88:.5;
  tom+=.3*lin(abs(q.x)-.135,.04)-.42*lin(q.x,.045)*step(-1.05,q.y)+.12*sin(q.y*9.);
  if(lam>.0)tom=gua<cab&&gua<pom?.62+.3*lin(q.y-.52+.3*q.x*q.x,.04):cab<pom?.22+.22*step(.5,fract(q.y*13.+q.x*4.)):.55+.4*len(length(q-float2(-.03,1.1)),.08);
  return solido(d,tom);
}
float2 prisma(float2 q,float L,float w){
  float y=q.y/w;
  float d=max(abs(q.y)-w*(.72+.28*sat(q.x/L*2.)),max(-q.x,q.x-L+w*1.7*abs(y+.22)));
  float tom=y<-.28?.9:y<.36?.56:.3;
  tom+=.22*(q.x/L-.45)+.3*lin(y+.28,.13)+.22*lin(y-.36,.1)-.12*step(.5,fract(q.x*2.3+y*.4));
  return solido(d,tom);
}
float divisas(float2 q){
  float v=q.y-.65*abs(q.x);
  return max(abs(q.x)-.68,min(abs(v+.62),min(abs(v+.17),abs(v-.28)))-.105);
}
float3 tinta(float x){
  x=sat(x);
  float3 c=mix(ca*.13,ca,smoothstep(0.,.42,x));
  c=mix(c,cb,smoothstep(.38,.78,x));
  return mix(c,float3(1.),.85*smoothstep(.74,1.,x));
}
float3 chama(float H,float N){
  H=max(0.,H-.05);N=max(0.,N-.035);
  float3 c=ca*H+cb*(.75*max(0.,H-.62)+max(0.,N))+float3(1.)*(.55*max(0.,N-.35)+.3*max(0.,H-1.5));
  return 1.-exp(-1.55*c);
}
`;
/* cada corpo recebe p (raios do token, y para baixo), r, a, t (segundos), pr (0..1) e cont.
   Matéria: A força e m tom (0 sombra, .4 cor, .78 clara, 1 branco). Luz: H halo e N núcleo incandescente. s: −1..1 pinta de vermelho ou verde. */
const CORPOS = {
  cura: `
  float ab=cont?1.:sai(fase(pr,0.,.3));
  for(int i=0;i<2;i++){
    float o=float(i)*3.1416;float g=p.y*2.5+t*3.6+o;
    float jan=(1.-smoothstep(1.05,1.6,abs(p.y)))*smoothstep(1.5-3.2*ab,1.9-3.2*ab,p.y+.4*step(1.,ab));
    float fr=.5+.5*cos(g);
    float d=p.x-1.12*sin(g);
    H+=jan*(.2+.8*fr)*(.85*brl(d,.075)+.35*brl(d,.2));N+=jan*fr*.9*brl(d,.028);
  }
  float2 z=(p-float2(0.,1.12))*float2(1.,2.9);float ch=length(z);
  float on=cont?fract(t*.55):fract(pr*1.9);
  H+=.8*brl(ch-1.45*on,.11)*(1.-on)+.55*brl(ch-1.2*ab,.05);N+=.5*brl(ch-1.2*ab,.022);
  for(int i=0;i<6;i++){
    float n=float(i);float f=fract((cont?t*.42:pr*1.35)+n*.381);
    float2 q=p-float2(1.02*sin(n*2.4+.5)+.1*sin(f*7.+n),1.3-2.6*f);
    float w=(.17+.11*hx(n+3.))*(.65+.35*sino(f*1.6));
    float2 u=abs(q);float d=min(max(u.x-w*.34,u.y-w),max(u.x-w,u.y-w*.34));
    float vis=smoothstep(0.,.13,f)*(1.-smoothstep(.72,1.,f));
    float2 x=solido(d,.62-1.1*q.y-.5*q.x+.35*lin(d+.03,.035))*float2(vis,1.);
    m=mix(m,x.y,x.x);A=max(A,x.x);H+=.5*vis*brl(max(d,0.),.07);
    float2 e=abs(q-float2(w*1.2,-w*1.1));N+=vis*.9*max(0.,1.-(e.x+e.y+16.*e.x*e.y)/.13);
  }`,
  escudo: `
  float ab=cont?1.:sai(fase(pr,0.,.24));float esc=cont?1.:1.75-.75*ab;
  float2 q=p/(1.34*esc);
  float w=.8*sqrt(sat(1.-pow(max(0.,q.y+.12)/1.18,2.)))+.05*smoothstep(-.35,-.8,q.y);
  float topo=-.8-.1*cos(q.x*3.9);
  float d=max(max((abs(q.x)-w)*.86,topo-q.y),q.y-1.03);
  float2 h=q*4.3;float2 e2=float2(1.73205,1.);
  float2 h1=(fract(h/e2)-.5)*e2;float2 h3=(fract(h/e2+.5)-.5)*e2;
  float2 ce=abs(dot(h1,h1)<dot(h3,h3)?h1:h3);float fav=max(ce.y,dot(ce,float2(.866,.5)));
  float bri=len(q.x+q.y*.5-(cont?3.4*fract(t*.32)-1.7:3.7*fase(pr,.2,.75)-1.8),.3);
  float dentro=1.-smoothstep(-.14,-.11,d);
  float lado=q.x<0.?.1:-.06;
  float2 x=solido(d,.5+lado*2.2+.5*lin(d+.1,.03)+.32*lin(d+.03,.03)-.25*q.y);
  float ros=length(q-float2(0.,-.02));float gema=abs(q.x)*1.5+abs(q.y+.02);
  float tomF=.24+lado+.2*len(ros,.8)+.34*lin(fav-.49,.06)*(.35+bri)+.5*bri;
  float cruz=min(abs(q.x)-.045,abs(q.y+.02)-.045);
  tomF=mix(tomF,.66+lado*2.,1.-smoothstep(0.,.02,cruz));
  tomF=mix(tomF,.6+.4*step(q.x*1.2,-q.y)+.2*bri,1.-smoothstep(.2,.225,gema));
  m=mix(x.y,tomF,dentro);A=x.x*mix(1.,.78,dentro*(1.-smoothstep(.0,.03,-min(cruz,gema-.21))));
  A*=cont?1.:ab;
  H+=.75*brl(max(d,0.)*1.34,.1)+.3*dentro*bri;N+=.55*brl(d+.015,.022)+.5*dentro*bri*lin(fav-.49,.06)+1.1*brl(gema-.2,.03)*(.4+bri);
  float o=cont?0.:fase(pr,.16,.66);
  H+=1.1*sino(o)*brl(r-.9-1.05*sai(o),.05);N+=.8*brasas(p,o,2.,.4);`,
  forca: `
  float sen=-1.;float ap=cont?1.:sai(fase(pr,0.,.2));
  float2 q=(p-float2(0.,sen*(cont?.1*sin(t*4.6):-1.05+2.*sai(fase(pr,.02,.85)))))/1.06;q.y*=-sen;
  float d=divisas(q);
  float2 x=solido(d,.62-.42*q.y+.35*lin(d+.03,.04));
  s=-sen*x.x*ap;
  m=x.y;A=x.x*ap;
  float fr=r-1.05;
  for(int i=0;i<3;i++){
    float n=float(i);float2 z=float2(p.x*(3.1+n),p.y*.62+t*(2.1+.7*n)+n*3.);float c=floor(z.x);z.y+=hx(c+n*9.)*7.;
    float v=fract(z.y);float jan=len(p.x,1.75)*(1.-smoothstep(1.,1.75,abs(p.y)))*step(.35,hx(c*1.7+n));
    float ri=(1.-v)*smoothstep(0.,.12,v)*jan;
    H+=1.05*ri*brl(fract(z.x)-.5,.1);N+=.8*ri*(1.-v)*brl(fract(z.x)-.5,.045);
  }
  float2 z=(p-float2(0.,1.1))*float2(1.,2.8);float on=cont?fract(t*.7):fase(pr,.02,.5);
  H+=(1.-on)*1.2*brl(length(z)-.5-1.25*on,.09)+.35*brl(length(z)-1.15,.07)+.3*brl(max(0.,d),.12);
  N+=(1.-on)*.6*brl(length(z)-.5-1.25*on,.03);`,
  fraco: `
  float sen=1.;float ap=cont?1.:sai(fase(pr,0.,.2));
  float2 q=(p-float2(0.,sen*(cont?.1*sin(t*4.6):-1.05+2.*sai(fase(pr,.02,.85)))))/1.06;q.y*=-sen;
  float d=divisas(q);
  float2 x=solido(d,.62-.42*q.y+.35*lin(d+.03,.04));
  s=-sen*x.x*ap;
  m=x.y;A=x.x*ap;
  float2 w=float2(p.x*1.5,p.y*.95-t*.85);
  float n=fbm(w+.8*fbm(w*1.7+t*.3));
  float fu=smoothstep(.43,.78,n)*(1.-smoothstep(1.15,1.95,r))*ap;
  A=max(A,.72*fu);if(x.x<.02)m=.05+.5*smoothstep(.55,.85,n);
  H+=.5*fu*smoothstep(.6,.8,n);
  for(int i=0;i<5;i++){
    float j=float(i);float f=fract((cont?t*.5:pr*1.3)+hx(j+1.));
    float2 e=p-float2(1.25*sin(j*2.1+.9),-.7+2.1*f*f);
    float go=length(e*float2(1.,e.y<0.?.36:1.))-.055;
    H+=.9*sino(f)*brl(max(0.,go),.05);N+=.8*sino(f)*(1.-smoothstep(-.03,.02,go));
  }
  H+=.3*brl(max(0.,d),.1);`,
  tele: `
  float ab=cont?1.:sai(fase(pr,0.,.26))*(1.-pow(fase(pr,.76,1.),2.));
  float2 q=p/float2(.09+.95*ab,.5+1.05*ab);
  float e=length(q);float g=atan(q.y,q.x);
  float tor=g+3.1/(e+.32)-t*2.6;
  float n=fbm(float2(3.*sin(tor),3.*cos(tor))+float2(0.,e*2.4+t*.8));
  float br=pow(.5+.5*sin(3.*tor+4.*n),2.);
  float den=1.-smoothstep(.93,.99,e);
  A=den*.96;m=den*(.04+.62*br*n*smoothstep(.02,.75,e)+.18*(1.-smoothstep(0.,.3,e)));
  float tre=e-.99-.05*(fbmA(g,2.6,t*2.)-.5);
  H+=ab*(1.15*brl(tre,.06)+.4*brl(tre,.2));N+=ab*1.35*brl(tre,.022)*(.65+.35*sin(g*2.-t*5.));
  H+=.7*den*br*n*smoothstep(.3,1.,e);N+=.9*ab*brl(e,.08);
  for(int i=0;i<7;i++){
    float j=float(i);float f=fract(t*.8+j*.37);float gg=j*2.4+f*2.6;
    float2 c=float2(cos(gg),sin(gg)*1.35)*(1.75-1.15*f);
    float2 v=gir(p-c,-gg-2.2);
    N+=1.2*ab*sino(f)*(1.-smoothstep(.4,1.,(abs(v.x)*.5+abs(v.y)*3.)/.12));
    H+=.35*ab*sino(f)*brl(length(v),.07);
  }`,
  invoca: `
  float cr=cont?1.:fase(pr,0.,.4);
  float2 q=gir(p,t*.45);float g=atan(q.y,q.x);
  float ang=(g+3.1416)/6.2832;
  float des=(1.-smoothstep(cr*1.04-.03,cr*1.04,ang))*mix(smoothstep(0.,.05,ang),1.,step(1.,cr));
  float ponta=cont?0.:brl((ang-cr)*7.,.35)*(1.-step(1.,cr));
  float h=max(abs(q.x)*.866+q.y*.5,-q.y);float hb=max(abs(q.x)*.866-q.y*.5,q.y);
  float2 q2=gir(p,-t*.8);float qd=max(abs(q2.x),abs(q2.y));float qe=(abs(q2.x)+abs(q2.y))*.7071;
  float l1=min(abs(r-1.42),abs(r-1.8));
  float es=r<1.43?min(abs(h-.71),abs(hb-.71)):9.;
  float qu=r<.75?min(abs(qd-.42),abs(qe-.42)):9.;
  float luz=.8+.2*sin(t*5.+g*3.);
  H+=des*luz*(.95*brl(l1,.045)+.75*brl(es,.04)+.5*brl(qu,.03)+.3*brl(l1,.16));
  N+=des*luz*(.95*brl(l1,.014)+.75*brl(es,.014)+.6*brl(qu,.011));
  float f=fract(ang*14.);float id=floor(ang*14.);
  float2 u=float2((f-.5)*2.1,(r-1.61)*7.5);
  float ru=min(abs(u.x+.35*(hx(id)-.5))+step(1.,abs(u.y))*9.,min(seg(u,float2(-.5,-.9+1.2*hx(id+3.)),float2(.5,.1)),seg(u,float2(-.45,.9*hx(id+5.)),float2(.5,.85-1.4*hx(id+8.)))));
  float vez=.45+.55*pow(.5+.5*sin(id*1.9-t*4.),3.);
  H+=des*vez*.9*brl(ru,.16);N+=des*vez*brl(ru,.06);
  H+=ponta*brl(r-1.6,.25)*1.4;N+=ponta*brl(r-1.6,.1)*1.5;
  float sub=cont?.5:sai(fase(pr,.34,.6))*(1.-fase(pr,.78,1.));
  H+=sub*(.26+.3*fbmA(g,2.4,r*2.-t*2.))*(1.-smoothstep(.3,1.45,r));
  for(int i=0;i<6;i++){
    float j=float(i);float v=fract(t*.55+hx(j+2.));float gg=j*2.4;
    float2 c=float2(1.25*cos(gg),1.1*sin(gg)*.8+.5-1.35*v);
    float2 e=abs(p-c);N+=sub*2.*sino(v)*max(0.,1.-(e.x+e.y+20.*e.x*e.y)/.12);
  }`,
  transf: `
  float vi=cont?1.:sino(pow(sat(pr),.7));
  float gi=a+t*1.6;
  float n=fbm(float2(cos(a),sin(a))*1.7+float2(t*1.1,r*1.8-t*1.4));
  float corpo=1.02+.34*(n-.5)+.13*sin(5.*a+t*4.)*vi+.09*sin(3.*a-t*6.);
  float d=r-corpo;
  float fu=(1.-smoothstep(-.05,.6,d))*smoothstep(-.6,.02,d);
  A=.8*vi*fu*smoothstep(.36,.62,n);m=.08+.62*smoothstep(.5,.86,n);
  H+=vi*(1.*brl(d,.07)+.45*fu*n);N+=vi*.95*brl(d,.022);
  for(int i=0;i<4;i++){
    float j=float(i);
    float es=fract((gi+j*1.5708)/6.2831853-.42*log(r+.05)-.08*n);
    float x=sino(sat(es/.32))*smoothstep(.62,.95,r)*(1.-smoothstep(1.45,1.95,r))*step(es,.32);
    H+=vi*.55*x*x;N+=vi*.55*brl(es-.29,.012)*x*3.;
  }
  float o=cont?fract(t*.6):fase(pr,.42,.86);
  H+=1.1*sino(o)*brl(r-.5-1.4*sai(o),.06);N+=(cont?.6:1.)*brasas(p,o,1.95,1.3);`,
  impacto: `
  float f=cont?fract(t*.75):pr;float e=sai(fase(f,.05,.5));float fim=1.-smoothstep(.42,.92,f);
  float car=1.-smoothstep(0.,.12,f);
  H+=car*1.4*brl(r-1.1*(1.-f*8.),.07);
  float n=14.;float id=floor((a+3.1416)/6.2831853*n);
  float g=setor(a+3.1416-3.1416/n,n);
  float L=e*(1.05+.9*hx(id+2.));
  float v=r/max(.02,L);
  float lam=sat(1.-abs(g)*r/max(.012,.17*(1.-v)*(.35+v)))*step(v,1.);
  H+=fim*1.6*lam;N+=fim*1.5*lam*lam*(1.-.5*v);
  float cl=1.-fase(f,.05,.42);
  H+=step(.05,f)*cl*2.4*claro(r,.95);N+=step(.05,f)*cl*2.6*claro(r,.45);
  float n1=fbmA(a,2.4,f*4.);
  float o=r-1.85*sai(fase(f,.08,.72));
  float oa=1.-fase(f,.3,.85);
  H+=step(.08,f)*oa*(1.1*brl(o,.06)+.7*smoothstep(-.5,0.,o)*(1.-smoothstep(0.,.05,o))*n1);N+=step(.08,f)*oa*.9*brl(o,.02);
  H+=.8*(1.-fase(f,.4,.95))*step(.16,f)*brl(r-1.45*sai(fase(f,.16,.9)),.035);
  {
    float j=floor((a+3.1416)/.8976);float d0=a+3.1416-(j+.5+.35*(hx(j)-.5))*.8976;
    float2 q=float2(r*cos(d0)-.3-1.4*sai(fase(f,.08,.8)),r*sin(d0));q=gir(q,f*7.*(hx(j+4.)-.5));
    float w=(.15+.09*hx(j+7.))*(1.-.6*f);float d=max(abs(q.x)*.7+abs(q.y)*1.25,abs(q.x+q.y*.4))-w;
    float2 x=solido(d,q.y<q.x*.3?.75:.3);x.x*=step(.08,f)*(1.-fase(f,.6,.95));
    m=mix(m,x.y,x.x);A=max(A,x.x);H+=.35*x.x+.3*(1.-f)*step(.08,f)*brl(max(0.,d),.05);
  }
  N+=1.1*brasas(p,fase(f,.08,.9),2.1,.9);`,
  arma: `
  float gp=cont?t*2.2:-2.3+4.1*smoothstep(.1,.46,pr)+.1*sin(pr*40.)*(1.-smoothstep(.46,.62,pr))*step(.46,pr);
  float2 q=gir(p,-gp);q.y+=.16;
  float2 x=espada(q);float ap=cont?1.:fase(pr,0.,.1);
  A=x.x*ap;m=x.y;
  float br=len(q.y+1.5-(cont?3.*fract(t*.6):3.4*fase(pr,.44,.7)),.2)*step(abs(q.x),.17);
  N+=x.x*br*1.2;
  H+=.55*brl(max(0.,max(abs(q.x)-.15,max(-1.45-q.y,q.y-.5))),.075);
  float at=mod(atan(p.x,-p.y)-gp+12.5663706,6.2831853);
  float vel=cont?.75:sino(fase(pr,.1,.6));
  float cau=smoothstep(3.1,6.2831,at)*vel;
  float fi=fbm(float2(r*9.,at*.7+t));
  H+=cau*cau*smoothstep(.35,1.25,r)*(1.-smoothstep(1.42,1.62,r))*(.65+1.1*smoothstep(.45,.75,fi));
  N+=cau*cau*(1.3*brl(r-1.5,.025)+.6*brl(r-1.27,.014)+.45*brl(r-1.02,.01));
  if(!cont){float o=fase(pr,.42,.85);float2 c=p-1.3*float2(sin(1.8),-cos(1.8));N+=1.2*brasas(c,o,1.1,.2);H+=1.4*sino(o)*brl(length(c),.13);}`,
  projetil: `
  float f=cont?fract(t*.7):pr;float e=fase(f,0.,.46);
  float2 c=mix(float2(-1.65,-1.65),float2(0.),e*e);
  float2 q=gir(p-c,-.7854);float vivo=1.-step(.46,f);
  float n=fbm(float2(q.x*2.6+t*9.,q.y*5.));
  float w=.27*(1.+q.x*.42);
  float cau=vivo*step(q.x,.05)*smoothstep(-1.75,.05,q.x);
  float ch=cau*sat(1.-abs(q.y+.22*(n-.5))/max(.02,w));
  H+=1.9*ch*(.45+n);N+=1.3*ch*ch*n;
  float ql=length(q);H+=vivo*(1.7*brl(ql,.17));N+=vivo*2.2*brl(ql,.09);
  float g=fase(f,.46,1.);float ja=step(.46,f);
  float cl=1.-fase(g,0.,.4);
  H+=ja*cl*2.4*claro(r,1.05);N+=ja*cl*2.4*claro(r,.5);
  float R=1.85*sai(g);float nb=fbm(p*2.6+float2(0.,-t*2.));
  float bo=smoothstep(-.75,-.05,r-R)*(1.-smoothstep(-.05,.06,r-R+(nb-.5)*.35));
  H+=ja*(1.-g)*(1.7*bo*nb+1.*brl(r-R,.05));N+=ja*(1.-g)*(.8*brl(r-R,.018)+.8*bo*smoothstep(.5,.8,nb));
  N+=1.3*brasas(p,g,2.05,.5);`,
  raio: `
  float ab=cont?1.:sai(fase(pr,.1,.36))*(1.-fase(pr,.78,1.));
  float ca1=cont?0.:1.-fase(pr,0.,.16);
  H+=ca1*1.4*brl(r-.95-.9*ca1,.06);
  for(int j=0;j<2;j++){
    float o=float(j);float nn=j==0?6.:9.;
    float gg=a+t*(j==0?.9:-.6)+o*.35;float g=setor(gg,nn);
    float id=floor((gg+3.14159/nn)/(6.2831853/nn));
    float alc=(j==0?1.98:1.6)*ab*(.85+.15*sin(t*7.+id*2.));
    float y=abs(g)*r;float x=smoothstep(.72,.95,r)*(1.-smoothstep(alc-.45,alc,r));
    float w=(j==0?.062:.026)*sat(1.15-(r-.8)/max(.1,alc-.8));
    float ond=.7+.6*pow(.5+.5*sin(r*7.-t*16.+id*2.),3.);w=max(w,.006);
    H+=x*(j==0?1.:.6)*(1.35*brl(y,w)*ond+.28*brl(y,w*2.6));N+=x*(j==0?1.7:.8)*ond*brl(y,w*.42);
    if(j==0){float l=setor(gg,nn);float2 z=float2(r*cos(l)-alc+.12,r*sin(l));float2 u=abs(z);N+=1.8*ab*max(0.,1.-(u.x*.6+u.y+18.*u.x*u.y)/.17);H+=.5*ab*brl(length(z),.07);}
  }
  float pu=.8+.2*sin(t*13.);
  float nu=fbmA(a,2.6,t*2.);
  H+=ab*pu*(1.1*brl(r-.95-.08*(nu-.5),.06)+.35*brl(r-.95,.2));N+=ab*pu*brl(r-.95-.08*(nu-.5),.02);
  for(int i=0;i<6;i++){float n=float(i);float f=fract(t*1.3+hx(n));float gg=n*1.0472-t*.9;float2 q=gir(p,-gg);q.x-=.9+1.1*f;q.y-=.14*sin(n*5.);
    N+=1.4*ab*sino(f)*(1.-smoothstep(.4,1.,(abs(q.x)*.4+abs(q.y)*3.)/.09));}`,
  relampago: `
  float z=floor(t*12.);float pis=.45+.55*step(.32,hx(z*1.3));
  float cai=cont?1.:fase(pr,.04,.12);float vivo=cont?1.:1.-fase(pr,.62,.95);
  float tr=vivo*pis*step(.01,cai);float fim=-1.9+2.15*cai;
  float d=fioR(p,.21,z,.95,-2.4,fim);
  H+=tr*(1.35*brl(d,.06)+.5*claro(d,.4));N+=tr*1.8*brl(d,.026);
  for(int i=0;i<2;i++){
    float n=float(i);float y0=-1.4+.62*n;float l=n==1.?-1.:1.;
    float2 q=gir(p-float2(.95*vert(y0,z,-2.4,fim),y0),l*(.75+.3*hx(z+n)));
    float e=fioR(q,.15,z+n*5.+2.,.42,0.,.75+.4*hx(z*2.+n));
    float b=tr*step(y0,fim)*(1.-smoothstep(.3,1.15,q.y));H+=.8*b*brl(e,.035);N+=.9*b*brl(e,.014);
  }
  float cl=(cont?.35*step(.75,hx(z+.5)):1.-fase(pr,.1,.32))*step(.1,cont?1.:pr);
  float2 im=(p-float2(0.,.3))*float2(1.,1.5);
  H+=cl*1.8*claro(length(im),.95);N+=cl*2.*claro(length(im),.42);
  for(int i=0;i<2;i++){
    float n=float(i);float w=1.05+.33*n+.42*anelR(a,z+n*8.);
    float v=smoothstep(.38,.56,rui(float2(cos(a),sin(a))*1.5+z*.7+n*4.+30.))*pis*vivo*smoothstep(0.,.05,cai-.9);
    H+=v*(.95*brl(r-w,.045)+.25*brl(r-w,.16));N+=v*1.15*brl(r-w,.015);
  }
  N+=1.1*brasas(im,cont?fract(t*.9):fase(pr,.1,.75),1.9,z*.0+2.);`,
  explosao: `
  float f=cont?.42+.05*sin(t*3.):pr;
  float e=sai(fase(f,.04,.55));
  float car=1.-smoothstep(0.,.08,f);H+=car*1.5*brl(r-.9*(1.-f*12.),.08);
  float2 w=p*1.5/(.45+.75*e);
  float n=fbm(w+float2(t*.4,-t*.7)+1.1*fbm(w*1.9-t*.3));
  float R=.12+1.72*e;
  float d=r+(n-.5)*.95*e-R;
  float mas=1.-smoothstep(-.16,.0,d);
  float quen=1.25-1.25*r/R*(.55+.45*f)-1.15*fase(f,.28,.92)+1.35*(n-.42);
  float buraco=smoothstep(fase(f,.5,1.)*2.3-.7,fase(f,.5,1.)*2.3,r+n*.7+.25-1.2*step(f,.5));
  A=mas*(.93-.62*fase(f,.42,.95))*buraco;
  m=.05+.12*n+.75*smoothstep(-.12,1.05,quen);
  H+=mas*buraco*1.35*smoothstep(.05,.9,quen);N+=mas*1.5*smoothstep(.62,1.35,quen);
  float cl=1.-fase(f,.05,.28);H+=step(.04,f)*cl*2.4*claro(r,1.3);N+=step(.04,f)*cl*2.7*claro(r,.7);
  float o=r-2.05*sai(fase(f,.06,.6));H+=(cont?.0:1.)*(1.-fase(f,.28,.68))*1.1*brl(o,.05);N+=(cont?0.:1.)*(1.-fase(f,.28,.6))*.8*brl(o,.017);
  float u=cont?fract(t*.6):fase(f,.08,.98);
  H+=.8*brasas(p,u,2.15,.3);N+=1.3*brasas(p,u,2.15,.3);`,
  chamas: `
  float nas=cont?1.:sai(fase(pr,0.,.3))*(1.-.75*fase(pr,.7,1.));
  float qu=0.;
  if(LIVRE>.5){
    float2 w=float2(p.x*1.25,p.y*.95+t*1.7);
    float n=fbm(w+.75*fbm(w*1.8+float2(t*.4,t)));
    float li=fbm(float2(p.x*3.1,p.y*1.5+t*3.4));
    qu=(n*.95+li*.5-.42)*1.35*nas-.15*(1.-nas);
  }else{
    float2 q=p;q.x+=.13*sin(p.y*3.4+t*5.)*(.9-p.y);
    float2 w=float2(q.x*1.9,q.y*1.15+t*2.6);
    float n=fbm(w+.6*fbm(w*1.6+t));
    float v=(1.32-p.y)/2.95;
    float cone=1.-abs(q.x)/(1.52*sqrt(sat(1.04-v))+.05)-1.4*smoothstep(.72,1.,v);
    float an=r-1.02-.35*(n-.5);
    qu=(cone*1.05-v*.62+1.5*(n-.5)+.1)*nas*smoothstep(0.,.2,v+.22*(n-.5));
    qu=max(qu,.8*nas*brl(an,.17)*(.5+n)*(1.-smoothstep(1.1,1.4,p.y)));
  }
  float mas=smoothstep(.05,.3,qu);
  A=.86*mas;m=.12+.72*smoothstep(.1,1.,qu);
  H+=1.35*smoothstep(.02,.6,qu);N+=1.25*smoothstep(.5,1.05,qu);
  for(int i=0;i<6;i++){
    float j=float(i);float f=fract(t*(.55+.3*hx(j))+hx(j+5.));
    float2 c=LIVRE>.5?float2(3.*(hx(j)-.5),1.5-3.*f):float2(1.35*(hx(j+2.)*2.-1.)*(1.-.35*f)+.15*sin(f*9.+j),1.1-3.*f);
    float2 z=LIVRE>.5?mod(p-c+1.6,3.2)-1.6:p-c;
    float d=length(z*float2(1.6,.8));H+=.7*nas*sino(f)*brl(d,.05);N+=1.4*nas*sino(f)*brl(d,.021);
  }`,
  cristal: `
  float g=cont?1.:sai(fase(pr,.02,.34));float que=cont?0.:fase(pr,.74,1.);
  for(int k0=0;k0<2;k0++){
    float o=float(k0);float n=k0==0?11.:8.;float gg=a+o*.31;
    float id=floor((gg+3.14159/n)/(6.2831853/n));id=mod(id+n*4.,n);
    float b=setor(gg,n)+(hx(id+o*7.)-.5)*.16;
    float L=(LIVRE>.5?1.4:1.)*(k0==0?1.12:.72)*(.62+.5*hx(id+1.+o*3.));
    float at=cont?1.:sai(fase(g,.25*hx(id+4.),1.));
    float2 q=float2(r*cos(b)-(LIVRE>.5?.04:k0==0?.78:.7)-que*.35,r*sin(b));
    float2 x=prisma(q,max(.05,L*at),(k0==0?.17:.14)*(.4+.6*at));
    x.x*=.93*(1.-que);
    float gl=sat(1.-abs(q.x/L-fract(t*.45+hx(id))*2.+.4)*5.);
    m=mix(m,x.y+.3*gl,x.x);A=max(A,x.x);
    H+=.28*x.x+.4*at*(1.-que)*brl(max(0.,max(abs(q.y)-.13,max(-q.x,q.x-L*at))),.07);N+=.5*x.x*gl;
  }
  float ge=fbm(p*3.4);float cong=(1.-smoothstep(.9*g,1.5*g+.02,r+.5*(ge-.5)));
  H+=.4*cong*smoothstep(.35,.8,ge)*(1.-que);
  float fl=setor(a+t*.2,6.);float2 z=float2(r*cos(fl),abs(r*sin(fl)));
  float ne=z.y;for(int i=0;i<3;i++){float x0=.22+.2*float(i);ne=min(ne,abs((z.x-x0)-z.y*.8)*.78+step(.2-.04*float(i),z.y)*9.+step(z.x,x0-.01)*9.);}
  float vi=step(r,.78)*sat(g*1.4)*(1.-que)*(1.-LIVRE);H+=.7*vi*brl(ne,.028);N+=.75*vi*brl(ne,.011);
  for(int i=0;i<6;i++){float j=float(i);float f=fract(t*.5+hx(j+3.));float2 e=abs(p-float2(1.5*sin(j*2.4),1.4*cos(j*3.1)+.35*f));
    N+=2.*g*sino(f)*max(0.,1.-(e.x+e.y+26.*e.x*e.y)/.17);}
  if(!cont)N+=1.2*brasas(p,fase(pr,.7,1.),2.1,1.1);`,
  nevoa: `
  float g=cont?1.:sai(fase(pr,0.,.42))*(1.-.6*fase(pr,.75,1.));
  float2 q=LIVRE>.5?p:gir(p,.45*t*(1.2-.35*r));
  float2 w=q*1.05+float2(t*.22,-t*.1);
  float2 v=float2(fbm(w+t*.12),fbm(w+4.7-t*.1));
  float n=fbm(w*1.15+1.15*v);
  float n2=fbm(w*1.15+1.15*v+float2(-.17,-.22));
  float jan=LIVRE>.5?g:1.-smoothstep(1.25*g,1.98*g+.02,r+.5*(v.x-.5));
  float den=smoothstep(.26,.66,n)*jan;
  float luz=sat((n2-n)*-3.6+.5);
  A=.9*den;m=.08+.42*luz+.3*smoothstep(.52,.8,n);
  H+=den*(.18+.5*smoothstep(.55,.78,v.y));N+=.3*den*smoothstep(.66,.82,n);
  for(int i=0;i<5;i++){float j=float(i);float f=fract(t*.23+hx(j+1.));float gg=j*2.4+t*.4;
    float2 c=(LIVRE>.5?1.9:1.35)*float2(cos(gg),sin(gg))*(.45+.55*hx(j));float d=length(LIVRE>.5?mod(p-c+2.,4.)-2.:p-c);
    H+=.8*g*sino(f)*brl(d,.05);N+=1.*g*sino(f)*brl(d,.02);}`,
  chuva: `
  float vi=cont?1.:sai(fase(pr,0.,.2))*(1.-fase(pr,.8,1.));
  float cai=0.;
  for(int i=0;i<3;i++){
    float n=float(i);float esc=3.6+1.7*n;
    float2 q=float2(p.x*esc+p.y*.62*esc*.32,p.y*(.55+.1*n)-t*(2.9-.45*n));
    float co=floor(q.x);q.y+=hx(co+n*13.)*9.;
    float y=fract(q.y);float x=fract(q.x)-.5+.25*(hx(co*3.1+n)-.5);
    float lig=step(.3,hx(co*1.9+floor(q.y)*.37+n));
    float ri=lig*smoothstep(.25,.93,y)*(1.-smoothstep(.93,.985,y))*(1.-.27*n);
    H+=vi*1.25*ri*brl(x,.12);N+=vi*1.35*ri*ri*brl(x,.05);
  }
  float jan=LIVRE>.5?1.:1.-smoothstep(1.35,1.95,r);H*=jan;N*=jan;
  for(int i=0;i<6;i++){
    float n=float(i);float f=fract(t*1.05+n*.177);float c0=floor(t*1.05+n*.177);
    float2 c=LIVRE>.5?float2(3.6*hx(c0+n*3.),3.6*hx(c0*1.7+n)):float2(1.4*sin(n*2.3+c0),.95+.42*cos(n*4.+c0*2.));
    float2 z=(LIVRE>.5?mod(p-c+1.8,3.6)-1.8:p-c)*float2(1.,2.1);float d=length(z);
    float w=vi*(1.-f);H+=1.*w*(brl(d-.55*f,.035)+.55*brl(d-.32*f,.025));N+=.75*w*brl(d-.55*f,.012);
    float co=length(z*float2(1.,.45)+float2(0.,.22*sino(f*1.6)))-.04*(1.-f);N+=.9*w*brl(max(0.,co),.02);
  }
  if(LIVRE<.5){
    float2 w=float2(p.x*1.5+t*.25,p.y*2.1);float n=fbm(w+.8*fbm(w*1.8-t*.2));
    float nu=smoothstep(.0,.35,1.-length((p-float2(0.,-1.42))*float2(.62,1.75))+.75*(n-.5));
    A=.94*nu*vi;m=.12+.55*n+.38*smoothstep(-1.2,-1.75,p.y);H+=.35*nu*vi*smoothstep(.55,.8,n);
  }else H+=.22*vi*smoothstep(.45,.8,fbm(p*1.1+t*.15));`,
  coluna: `
  float ab=cont?.92+.05*sin(t*3.):sai(fase(pr,.05,.26))*(1.-pow(fase(pr,.74,1.),2.));
  float de=cont?9.:-2.6+5.*fase(pr,0.,.13);float fo=cont?.5:1.;
  float base=1.12;float w=(.86+.05*p.y)*ab+.012;
  float x=abs(p.x)/w;float corpo=(1.-smoothstep(.72,1.,x))*(1.-smoothstep(base-.12,base+.12*(1.-x*x),p.y))*step(p.y,de);
  float n=fbm(float2(p.x*3.8,p.y*.55+t*1.9));float n2=fbm(float2(p.x*8.,p.y*.32+t*3.1));
  H+=fo*corpo*(.42+.95*smoothstep(.35,.75,n)*(1.-.4*x)+.5*brl(x-.93,.05));
  N+=fo*corpo*(.95*brl(p.x,.17*ab+.01)+.6*smoothstep(.55,.8,n2)*(1.-x));
  float fora=step(p.y,min(base,de));H+=.5*ab*fora*brl(max(0.,abs(p.x)-w),.16);
  float2 z=(p-float2(0.,base-.08))*float2(1.,2.7);float ch=length(z);float g=atan(z.y,z.x);
  float ti=.75+.25*step(.3,fract(g*3.8197+t*.4));
  H+=ab*(1.*brl(ch-1.28*ab,.06)*ti+.6*brl(ch-1.55*ab,.035)+1.1*brl(ch,.5));N+=ab*(.95*brl(ch-1.28*ab,.022)*ti+.5*brl(ch-1.55*ab,.012)+1.2*brl(ch,.22));
  float o=cont?fract(t*.6):fase(pr,.12,.6);H+=1.1*(1.-o)*step(.001,o)*brl(ch-1.*o-.9*o,.08);
  for(int i=0;i<6;i++){float j=float(i);float f=fract(t*.62+hx(j+6.));float2 e=abs(p-float2(1.1*(hx(j)*2.-1.)+.08*sin(f*9.+j),1.1-2.9*f));
    N+=2.2*ab*sino(f)*max(0.,1.-(e.x+e.y*.6+22.*e.x*e.y)/.13);}`,
  espinhos: `
  float cai=cont?0.:fase(pr,.78,1.);
  float cr=0.;
  float ra=fbmA(a,2.6,r*2.6);
  float ch=1.-smoothstep(1.,1.5,r);float raz=abs(setor(a+.5*(ra-.5),13.))*r;
  float ab0=cont?1.:fase(pr,0.,.16);
  H+=ab0*(1.-cai)*.95*brl(raz,.03)*smoothstep(.55,.75,r)*(1.-smoothstep(1.35*ab0,1.8*ab0+.01,r));
  for(int k0=0;k0<2;k0++){
    float o=float(k0);float n=k0==0?9.:12.;float gg=a+o*.22;
    float id=mod(floor((gg+3.14159/n)/(6.2831853/n))+n*4.,n);
    float b=setor(gg,n)+(hx(id+o*5.)-.5)*.2;
    float at=cont?.95+.05*sin(t*2.2+id*1.7):(sai(fase(pr,.08+.1*hx(id+o),.3+.1*hx(id+o)))+.12*sino(fase(pr,.3,.42)))*(1.-cai);
    float L=(LIVRE>.5?1.35:1.)*(k0==0?1.12:.66)*(.68+.42*hx(id+1.+o))*at+.001;
    float2 q=float2(r*cos(b)-(LIVRE>.5?.02:k0==0?.76:.8),r*sin(b));float cu=.16*(hx(id+9.)-.5)*q.x*q.x*4.;q.y-=cu;
    float v=q.x/L;float w=(LIVRE>.5?1.7:1.)*(k0==0?.2:.15)*(1.-pow(sat(v),.8));
    float d=max(abs(q.y)-w,max(-q.x-.05,q.x-L));
    float gr=rui(float2(q.x*11.,q.y*17.)+id*7.);
    float tom=(q.y<w*.15?.72:.27)+.2*(gr-.5)+.35*sat(v)*step(q.y,w*.15)+.25*lin(q.y-w*.15,.02)-.16*lin(fract(v*3.6+q.y*2.)-.5,.12);
    float2 x=solido(d,tom);x.x*=step(.02,at);
    m=mix(m,x.y,x.x);A=max(A,x.x);H+=.22*at*brl(max(0.,d),.06);
    N+=.8*at*brl(length(q-float2(L,0.)),.035)*(.5+.5*sin(t*4.+id*2.));
  }
  float po=fbm(p*2.6+float2(t*.4,-t*.3));float pv=(cont?.35:sino(fase(pr,.05,.6)))*smoothstep(.4,.75,po)*len(r-.95,.65);
  float q0=pv*.55*(1.-A);m=mix(m,.32+.3*po,q0>0.?1.-A:0.);A=max(A,q0);
  if(!cont)H+=.9*brasas(p,fase(pr,.1,.7),1.9,.6);`,
  correntes: `
  float ap=cont?1.:sai(fase(pr,.02,.34));float ten=cont?.02*sin(t*3.):.09*sin(pr*60.)*(1.-fase(pr,.34,.52))*step(.34,pr);
  float que=cont?0.:fase(pr,.82,1.);
  for(int i=0;i<2;i++){
    float sn=i==0?1.:-1.;
    float2 q=gir(p,sn*.72);q.y+=.1*cos(q.x*1.2)*sin(t*2.+sn)*.6+ten*cos(q.x*1.6);
    float u=q.x*1.75+sn*(1.-ap)*4.2;
    float vis=(1.-smoothstep(1.86*ap,1.9*ap+.01,abs(q.x)))*(1.-que);
    float f1=fract(u)-.5;float f2=fract(u+.5)-.5;
    float2 e=float2(max(0.,abs(f1)-.2)/1.75,q.y);
    float elo=abs(length(e)-.145)-.052;
    float per=max(abs(f2)/1.75-.17,abs(q.y)-.055);
    float2 x=solido(elo,.5-2.6*q.y*sign(length(e)-.145)-.9*(length(e)-.145)*8.*sign(q.y)*.35+.35*lin(length(e)-.128,.02)*step(q.y,0.));
    float2 y=solido(per,.42-5.*q.y+.4*lin(q.y+.02,.018));
    x.x*=vis;y.x*=vis;
    H+=.38*vis*brl(max(0.,min(elo,per)),.085);
    m=mix(m,y.y,y.x);A=max(A,y.x);m=mix(m,x.y,x.x);A=max(A,x.x);
    float pul=len(abs(q.x)-(cont?2.*fract(t*.55):2.1*fase(pr,.36,.7)),.22)*vis;
    N+=.95*pul*max(x.x,y.x);H+=.6*pul*brl(q.y,.12);
    float2 po=float2(abs(q.x)-1.82*ap,q.y);float es=max(abs(po.x)*.5+abs(po.y)-.15,-.2);
    float2 z=solido(es,.6-2.4*q.y);z.x*=(1.-que);m=mix(m,z.y,z.x);A=max(A,z.x);H+=.35*brl(max(0.,es),.07)*(1.-que);
  }
  float tr=cont?1.:sai(fase(pr,.3,.44))*(1.-que);
  float2 q=p/max(.05,tr);
  float arc=max(abs(length(q-float2(0.,-.2))-.2)-.05,q.y+.17);
  float2 cx=abs(q-float2(0.,.1))-float2(.3,.23);float cai=length(max(cx,float2(0.)))+min(0.,max(cx.x,cx.y))-.05;
  float2 x=solido(arc,.7-1.6*q.x);m=mix(m,x.y,x.x*step(.05,tr));A=max(A,x.x*step(.05,tr));
  float fe=min(length(q-float2(0.,.04))-.075,max(abs(q.x)-.03-.05*(q.y-.05),abs(q.y-.16)-.11));
  x=solido(cai,.55-.85*(q.y-.1)-.35*q.x+.3*lin(cai+.03,.03));
  m=mix(m,x.y*smoothstep(0.,.03,fe),x.x*step(.05,tr));A=max(A,x.x*step(.05,tr));
  N+=tr*(1.-smoothstep(-.02,.03,fe))*(.5+.5*sin(t*5.));H+=.5*tr*brl(max(0.,min(cai,arc)),.09);
  if(!cont){float o=fase(pr,.33,.72);H+=1.2*sino(o)*brl(r-1.75*sai(o),.05);N+=1.1*brasas(p,o,1.9,.7)+1.2*brasas(p,que,2.,1.9);}`,
  garras: `
  float f=cont?fract(t*.65):pr;
  float2 q=gir(p,.62);float n=fbm(float2(q.y*7.,q.x*3.));
  for(int i=0;i<4;i++){
    float j=float(i)-1.5;
    float y=q.y+.13*j*j-.12;float alc=1.42-.13*abs(j);
    float x0=j*.44-.2*y*y+.03*(n-.5);
    float d=q.x-x0;
    float t0=.05+.045*float(i);
    float cab=-alc+2.*alc*sai(fase(f,t0,t0+.2));
    float jan=step(y,cab)*step(abs(y),alc);float po2=1.-smoothstep(alc*.55,alc,abs(y));
    float w=.15*pow(sat(1.-y*y/(alc*alc)),.75)*(1.-.75*fase(f,.45,.98))+.004;
    float ra=1.-smoothstep(w*.55,w,abs(d)+.07*(n-.5));
    float dep=smoothstep(cab-1.3,cab,y);
    A=max(A,jan*ra*.96);if(jan*ra>.01)m=mix(.03,.4,sat(-d/w*.7+.3)*.6);
    float bo=abs(abs(d)-w*.85);
    H+=jan*(1.1*brl(bo,.03)+.5*brl(d,.16)*(1.-fase(f,.4,.9)))*po2*(1.-.6*fase(f,.5,.95));
    N+=jan*(1.05*brl(bo,.011)+1.9*po2*dep*brl(d,.05)*(1.-fase(f,.32,.6)));
    float po=length(float2(d,y-cab));float vo=sino(fase(f,t0,t0+.24));H+=1.6*vo*brl(po,.1);N+=1.9*vo*brl(po,.045);
  }
  N+=1.15*brasas(gir(p,-.9),fase(f,.14,.85),2.,.45);`,
  laminas: `
  float ab=cont?1.:sai(fase(pr,0.,.3));float dis=cont?0.:fase(pr,.74,1.);
  float gg=a-t*2.7;float g=setor(gg,6.);
  float R=1.36*ab+.75*dis*dis;
  float2 q=float2(r*cos(g)-R,r*sin(g));
  float2 z=gir(q,-2.2)/.52;z.y-=.15;
  float2 x=espada(z);
  float atr=mod(gg+6.2831853*4.+.1,1.0471976)/1.0471976;
  float tr=pow(atr,2.2)*(1.-smoothstep(.86,1.,atr));
  float n=fbm(float2(r*11.,gg*1.3));
  float fx=(1.-smoothstep(.0,.17,abs(r-R)))*(1.-dis);
  H+=ab*.8*(1.-dis)*(1.-smoothstep(.05,.5,abs(r-R)))*tr*smoothstep(.35,.7,n);N+=ab*(1.-dis)*(.75*tr*brl(r-R-.05,.014)+.5*tr*brl(r-R+.07,.009));
  A=x.x*ab*(1.-dis);m=x.y;
  float gl=pow(.5+.5*sin(t*6.+floor((gg+.5236)/1.0472)*2.1),8.);
  N+=x.x*.75*gl;H+=.5*ab*(1.-dis)*brl(max(0.,max(abs(z.x)-.17,abs(z.y+.5)-1.))*.52,.06);
  H+=.45*ab*(1.-dis)*brl(r-.93,.035)*(.5+.5*sin(3.*a+t*5.));N+=.3*ab*(1.-dis)*brl(r-.93,.012);
  if(!cont){float o=fase(pr,.22,.62);H+=1.*sino(o)*brl(r-1.95*sai(o),.045);}`,
  orbes: `
  float ab=cont?1.:sai(fase(pr,0.,.3));float fu=cont?0.:pow(fase(pr,.7,.92),2.);float es=cont?0.:fase(pr,.86,1.);
  float R=1.42*ab*(1.-fu);
  H+=ab*(1.-fu)*.4*brl(length(p*float2(1.,1.18))-R,.03);
  {
    float2 pe=p*float2(1.,1.18);float ra=length(pe);float gi=t*2.1+fu*3.;float ae=atan(pe.y,pe.x)-gi;
    float n=floor(ae/1.2566+.5);float g0=gi+n*1.2566;n=mod(n+10.,5.);
    float2 c=R*float2(cos(g0),sin(g0)/1.18);float fr=.5+.5*sin(g0);
    float w=(.2+.05*fr)*(1.-.5*fu);float2 q=p-c;float d=length(q);
    float2 e=q/w;float z=sqrt(sat(1.-dot(e,e)));
    float lu=sat(dot(float3(e,z),float3(-.48,-.62,.62)));
    float nu=fbm(e*1.7+float2(t*1.5+n*3.,n));
    float2 x=solido(d-w,.1+.44*lu+.42*pow(lu,9.)+.34*(nu-.5)+.25*(1.-z)*(1.-z));
    x.x*=ab*(1.-es);m=x.y;A=x.x;
    H+=ab*(1.-es)*(.95*brl(max(0.,d-w),.075)+.35*claro(d,.55));N+=x.x*(.9*pow(lu,14.)+.35*smoothstep(.55,.8,nu));
    float g=mod(-ae,1.2566);float ca2=smoothstep(.02,.14,g)*(1.-smoothstep(.14,1.2,g));
    H+=ab*(1.-fu)*ca2*.95*brl(ra-R-.03*sin(g*13.-t*9.),.09*(1.2-g)*.7+.015);N+=ab*(1.-fu)*ca2*.8*brl(ra-R,.02);
  }
  H+=2.*es*(1.-es)*4.*brl(r,.3)*.6+1.4*sino(es)*brl(r-1.7*sai(es),.06)+fu*brl(r,.2);N+=2.*sino(es)*brl(r,.17);
  N+=1.1*brasas(p,es,2.,.2);`,
  mente: `
  float f=cont?1.:sai(fase(pr,0.,.32))*(1.-pow(fase(pr,.8,1.),2.));
  float n=fbmA(a,1.3,r*1.6-t*.7);
  float on=5.*log(r+.12)*1.15-t*2.6;
  for(int i=0;i<2;i++){
    float o=float(i);float fa=(i==0?2.:-3.)*a+on*(i==0?1.6:1.)+1.6*(n-.5)+o;
    float x=pow(.5+.5*sin(fa),i==0?5.:12.)*smoothstep(.72,1.02,r)*(1.-smoothstep(1.35*f,1.98*f+.01,r));
    H+=(i==0?.95:.5)*x;N+=(i==0?.4:.3)*x*x;
  }
  float pis=cont?1.-.93*smoothstep(.94,.985,fract(t*.31)):1.;
  float2 q=p/.95;float ax=abs(q.x);
  float pal=.56*f*pis*(1.-ax*ax);
  float d=max((abs(q.y)-pal)*.8,ax-1.);
  float2 pu=float2(.1*sin(t*1.3),.05*cos(t*1.7));
  float2 ir=q-pu;float ri=length(ir);float gi=atan(ir.y,ir.x);
  float est=fbmA(gi,3.4,ri*3.+t*.2);
  float tom=.1+.1*len(q.y+.1,.5);
  tom=mix(tom,.38+.55*est*smoothstep(.1,.36,ri)+.25*lin(ri-.36,.04),1.-smoothstep(.37,.39,ri));
  float pup=length(ir*float2(2.4,.8))-.17;tom=mix(tom,0.,1.-smoothstep(0.,.03,pup));
  tom=mix(tom,1.,1.-smoothstep(.05,.075,length(ir-float2(-.12,-.13))));
  float2 x=solido(d,tom);x.x*=step(.05,f)*.97;m=mix(m,x.y,x.x);A=max(A,x.x);
  H+=f*(1.1*brl(d,.045)+.4*brl(max(0.,d),.18))+.6*x.x*brl(ri-.37,.05);N+=f*1.05*brl(d,.015)+.6*x.x*brl(ri-.37,.016)+.7*x.x*brl(pup,.02);
  float ci=abs(setor(a+1.5708,14.))*r;float cj=step(p.y,0.)*smoothstep(.03,.06,d)*(1.-smoothstep(.12,.27,d));
  H+=f*pis*cj*brl(ci,.02);
  for(int i=0;i<6;i++){float j=float(i);float v=fract(t*.4+hx(j+1.));float gg=j*1.0472+t*.5;float2 e=abs(gir(p-1.55*f*float2(cos(gg),sin(gg)),gg));
    N+=1.9*f*sino(v)*max(0.,1.-(e.x*.7+e.y+24.*e.x*e.y)/.14);}`,
  petalas: `
  float vi=cont?1.:sai(fase(pr,0.,.15));
  for(int i=0;i<3;i++){
    float n=float(i);
    float es=fract((a+t*(1.9+.3*n)+n*2.1)/6.2831853);float rr=.82+.36*n+.13*sin(a*2.+n*2.+t);
    float x=smoothstep(.35,1.,es)*vi*(1.-smoothstep(.98,1.,es));
    H+=.7*x*x*brl(r-rr,.045);N+=.5*x*x*brl(r-rr,.014);
  }
  for(int i=0;i<9;i++){
    float n=float(i);float f=fract((cont?t*.3:pr*1.05)+hx(n)*(cont?1.:.45));
    float g=n*2.4+f*4.6;float R=.35+1.45*sai(f*.95);
    float2 q=gir(p-R*float2(cos(g),sin(g)*.94),-(g*1.4+n+.5*sin(t*3.+n)));
    if(dot(q,q)>.36)continue;
    float w=.3+.1*hx(n+4.);q/=w;q.x/=(.62+.38*cos(f*11.+n*2.))>0.3?1.:1.;
    float gi=.45+.55*abs(cos(f*8.+n*1.7));q.y/=gi;
    float lar=.46*sqrt(sat((q.x+1.)*.62)*sat(1.-q.x));
    float d=max(abs(q.y)-lar,abs(q.x)-1.)*w*gi;
    float ner=abs(q.y);float ve=lin(fract(q.x*3.4-abs(q.y)*2.2)-.5,.09);
    float tom=(q.y<0.?.6:.32)+.2*q.x+.28*lin(ner,.07)*step(q.x,.75)-.12*ve+.25*(1.-gi);
    float2 x=solido(d,tom);x.x*=vi*smoothstep(0.,.1,f)*(1.-smoothstep(.8,1.,f));
    m=mix(m,x.y,x.x);A=max(A,x.x);H+=.3*vi*sino(f)*brl(max(0.,d),.06);
  }
  if(!cont){float o=fase(pr,.02,.5);H+=1.*sino(o)*brl(r-1.7*sai(o),.06);}
  for(int i=0;i<5;i++){float j=float(i);float f=fract(t*.6+hx(j+7.));float gg=j*2.4-t;float2 e=abs(p-1.5*hx(j+2.)*float2(cos(gg),sin(gg))-float2(0.,.3-.6*f));
    N+=1.8*vi*sino(f)*max(0.,1.-(e.x+e.y+24.*e.x*e.y)/.13);}`
};
/* visuais que passam por cima do rosto do token enquanto duram */
const COBRE = ['coluna', 'correntes', 'chuva', 'nevoa', 'relampago'];
/* na área, estes se repetem em cada casa (os de GIRA, cada um num ângulo); os de CAMPO cobrem tudo sem emendas; os outros ocupam a área inteira a partir do foco */
const POR_CASA = ['cura', 'forca', 'fraco', 'arma', 'relampago', 'espinhos', 'correntes', 'garras', 'laminas', 'orbes', 'petalas', 'cristal'];
const GIRA = ['espinhos', 'garras', 'laminas', 'orbes', 'petalas', 'cristal'];
const CAMPO = ['nevoa', 'chamas', 'chuva'];
/* matéria por cima da luz; o alfa nunca fica abaixo da cor (saída pré-multiplicada). Deixa em `cor` e `alfa`. */
const FIM = `
  A=sat(A)*env;
  float3 mat=tinta(m);
  float3 sinal=s>0.?float3(.16,.97,.4):float3(1.,.17,.14);
  sinal=mix(mix(float3(.075,.016,.035),sinal,smoothstep(.04,.42,m)),float3(1.,1.,.82),.6*smoothstep(.62,1.,m));
  mat=mix(mat,sinal,step(.02,abs(s)));
  float3 luz=chama(H,N)*env*jan;
  float3 cor=min(float3(1.),mat*A+luz*(1.-.55*A));
  float alfa=sat(max(A+(1.-A)*max(luz.x,max(luz.y,luz.z)),max(cor.x,max(cor.y,cor.z))));`;
const cabeca = livre => `
  const float LIVRE=${livre ? '1.' : '0.'};
  bool cont=prog<0.;
  float A=0.;float m=0.;float H=0.;float N=0.;float s=0.;`;
const TOKEN = c => `half4 main(float2 coord){
  float2 p=(coord/size*2.-1.)/max(.01,rin);
  float r=length(p);float borda=1./max(.01,rin);
  if(r>borda)return half4(0.);
  float a=atan(p.y,p.x);${cabeca(false)}
  float pr=cont?fract(time*.6):prog;float t=cont?time:prog*1.7;
  {${c.corpo}}
  float env=cont?${c.cobre ? '.92' : 'mix(.3,1.,smoothstep(.72,1.02,r))'}:smoothstep(0.,.04,prog)*(1.-smoothstep(.82,1.,prog));
  float jan=1.-smoothstep(borda*.8,borda*.99,r);
  ${FIM}
  float bo=opac*(1.-smoothstep(borda*.93,borda,r));
  return half4(half3(cor*bo),half(alfa*bo));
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
  // só os três vizinhos do lado em que o ponto está podem ficar a menos de meia casa
  float2 bb=x-cs-.5;float2 lado=float2(bb.x<0.?-1.:1.,bb.y<0.?-1.:1.);float2 fal=.5-abs(bb);
  if(dentro(cs+float2(lado.x,0.))<.5)lim=min(lim,fal.x);
  if(dentro(cs+float2(0.,lado.y))<.5)lim=min(lim,fal.y);
  if(dentro(cs+lado)<.5)lim=min(lim,length(fal));
  ${cabeca(true)}
  float dist=length(cs+.5-foco)/max(1.,rin);
  float pr=cont?fract(time*.6+.37*dist):prog;float t=cont?time:prog*1.7;
  ${c.casa || c.campo ? `float sem=h2(cs+3.);
  float vez=.3*min(1.,${c.campo ? 'length(x-foco)/max(1.,rin)' : 'dist'});
  pr=cont?pr:sat((prog-vez)/.68);
  t=cont?time${c.casa ? '+sem*7.' : ''}:${c.campo ? 'prog' : 'pr'}*1.7;` : ''}
  ${c.casa ? `float2 p=(fract(x)-.5-.07*float2(sem-.5,fract(sem*7.3)-.5))*(3.55+.7*fract(sem*13.7));
  if(${c.gira ? 'true' : 'k>9.'})p=gir(p,sem*6.2831853);` : `float2 p=(x-foco)${c.campo ? '*1.15' : '/max(.5,rin)*1.85'};`}
  float r=length(p);float a=atan(p.y,p.x);
  {${c.corpo}}
  float env=cont?.8:smoothstep(0.,.05,pr)*(1.-smoothstep(.8,1.,pr));
  float2 mc=abs(fract(x)-.5);
  float jan=${c.casa ? '1.-smoothstep(.34,.5,max(mc.x,mc.y))' : '1.'};
  float chao=cont?1.:smoothstep(0.,.08,prog)*(1.-smoothstep(.84,1.,prog));
  ${FIM}
  // chão tingido, com veios que correm, a frente que varre a área ao usar e a borda acesa
  float dl=length(x-foco)/max(1.,rin);float tt=cont?time:prog*1.7;
  float n0=rui(x*.9+float2(tt*.16,-tt*.12));float ve=abs(fbm(x*1.35+2.3*n0+tt*.07)-.5);
  float fr=dl-1.5*sai(sat(prog/.55));
  float ond=cont?.16*brl(fract(dl*.5-time*.13)-.5,.05):(1.-smoothstep(.4,.6,prog))*(brl(fr,.05)+.6*smoothstep(-.4,0.,fr)*step(fr,0.));
  float bor=.95*brl(lim,.035)+.5*max(0.,brl(lim,.13)-.064);
  float cor0=.55+.45*sin(atan(x.y-foco.y,x.x-foco.x)*3.-tt*3.);
  float3 so=chama(chao*(.05+.13*n0+.34*brl(ve,.016)+.8*ond+bor*(.75+.35*cor0)),chao*(.5*ond*step(0.,-fr+.05)*step(0.,prog)+.6*brl(lim,.012)*cor0));
  float as=max(max(so.x,max(so.y,so.z)),.15*chao);
  cor+=so*(1.-alfa);alfa+=as*(1.-alfa);
  return half4(half3(min(cor,float3(1.))*opac),half(sat(max(alfa,max(cor.x,max(cor.y,cor.z))))*opac));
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
  float H=0.;float N=0.;float t=prog;float ro=length(p);
  if(abs(p.y)>(k<2.5?.85:1.6)&&r>rin*3.4+.2&&ro>1.)return half4(0.);
  if(k<.5){
    // fita de energia: cometa com duas fitas trançadas e poeira que fica para trás
    float h=dist*(t*t*(1.6-.6*t));
    float cau=step(p.x,h)*step(0.,p.x)*smoothstep(h-1.9,h,p.x);
    for(int i=0;i<2;i++){float y=.15*sin(7.*p.x-t*9.+float(i)*3.1416)*smoothstep(h,h-.5,p.x);H+=1.1*cau*brl(p.y-y,.045);N+=.9*cau*cau*brl(p.y-y,.016);}
    float d=length(p-float2(h,0.));H+=1.7*brl(d,.12);N+=2.*brl(d,.055);
    float2 z=float2(p.x*5.,p.y*7.);float2 c=floor(z);float so=h2(c+3.);
    N+=1.2*cau*step(.72,so)*len(length(fract(z)-.5),.24)*len(p.y,.38);
    H+=(1.-smoothstep(0.,.35,t))*brl(ro-.55*(1.-t*2.),.05);
  }else if(k<1.5){
    float u=fase(t,.06,.5);float h=dist*u*u*(1.4-.4*u);
    float car=1.-fase(t,.0,.1);H+=1.6*sino(t/.12)*brl(ro,.16)+car*brl(ro-.6*car,.05);N+=1.6*sino(t/.12)*brl(ro,.07);
    float2 z=p-float2(h,0.);float voa=step(.03,t)*(1.-step(.5,t));
    float n=fbm(float2(z.x*2.2+t*24.,z.y*6.));
    float cau=voa*step(z.x,.06)*step(-.1,p.x)*smoothstep(-2.1,.06,z.x);
    float w=.3*(1.+z.x*.4)+.02;float ch=cau*sat(1.-abs(z.y+.2*(n-.5)*sat(-z.x*2.))/w);
    H+=2.1*ch*(.35+n);N+=1.5*ch*ch*smoothstep(.35,.8,n);
    float lz=length(z*float2(.85,1.));float ca3=.9+.1*sin(t*90.);
    H+=voa*2.*brl(lz,.15*ca3);N+=voa*2.6*brl(lz,.085*ca3);
    float2 e=float2(p.x*4.6,p.y*6.5+2.*sin(p.x*3.));float so=h2(floor(e)+5.);
    N+=1.6*step(.7,so)*len(length(fract(e)-.5),.27)*step(p.x,h)*step(0.,p.x)*smoothstep(h-2.6,h-.2,p.x)*len(p.y,.42)*(1.-fase(t,.5,.72));
    float g=fase(t,.5,1.);float ja=step(.5,t);float R=rin*(.35+2.5*sai(g));
    float cl=1.-fase(g,0.,.38);H+=ja*cl*2.4*claro(r,rin*1.7);N+=ja*cl*2.5*claro(r,rin*.85);
    float nb=fbm(q*3.4/max(.3,rin*2.)+float2(0.,-t*3.));float d=r-R;
    float bo=smoothstep(-rin*1.2,-.04,d)*(1.-smoothstep(-.05,.05,d+(nb-.5)*.3));
    H+=ja*(1.-g)*(1.9*bo*nb+1.1*brl(d,.045));N+=ja*(1.-g)*(1.*bo*smoothstep(.5,.78,nb)+.9*brl(d,.016));
    float be=brasas(q/max(.2,rin),g,3.,.5)+.7*brasas(q/max(.2,rin),sat(g*1.2),2.2,1.9);N+=1.3*be;H+=.5*be;
  }else if(k<2.5){
    float car=fase(t,0.,.14);float li=smoothstep(.12,.17,t)*(1.-smoothstep(.68,.92,t));
    float h=dist*fase(t,.12,.22);
    H+=(1.-smoothstep(.1,.2,t))*(1.4*brl(ro-.7*(1.-car),.05)+1.6*car*brl(ro,.13))+li*1.5*brl(ro,.2);N+=car*(1.-fase(t,.8,.95))*1.9*brl(ro,.08);
    float no=smoothstep(-.08,.16,p.x)*(1.-smoothstep(h-.03,h,p.x));
    float n=fbm(float2(p.x*2.6-t*38.,p.y*5.));float n2=fbm(float2(p.x*6.-t*70.,p.y*13.));
    float w=.115*li*(.82+.36*n);
    float d=abs(p.y+.035*(n2-.5));
    H+=no*li*(2.1*(1.-smoothstep(w*.5,w*1.9,d))*(.45+n2)+.75*brl(d,.17));
    N+=no*li*(2.4*(1.-smoothstep(w*.25,w*.95,d))+.0);
    for(int i=0;i<2;i++){float o=float(i)*3.1416;float fx=p.x*4.2-t*34.+o;float y=.22*sin(fx);float fr=.45+.55*cos(fx);H+=no*li*fr*1.1*brl(p.y-y,.026);N+=no*li*fr*.7*brl(p.y-y,.01);}
    float an=fract(p.x*.9-t*7.);H+=no*li*.8*brl(an-.5,.035)*len(p.y,.27);
    float im=smoothstep(.2,.24,t)*(1.-smoothstep(.7,.95,t));
    H+=im*(2.2*claro(r,rin*1.2)+1.1*brl(r-rin*(1.+.12*(fbmA(a,2.6,t*20.)-.5)),.045));N+=im*(2.4*claro(r,rin*.6)+.8*brl(r-rin,.016));
    float fa=pow(sat(cos(a*9.+floor(t*30.)*2.3)),14.)*(1.-smoothstep(rin*.8,rin*(1.5+.6*hx(floor(t*30.))),r));H+=im*1.4*fa;N+=im*1.*fa;
    N+=1.2*brasas(q/max(.2,rin),fract(fase(t,.2,.95)*2.),2.7,.4)*im;
    float g=fase(t,.68,1.);H+=1.2*sino(g)*brl(r-rin*(1.+1.5*g),.04);
  }else{
    float z=floor(t*19.);
    float fim=dist*fase(t,.0,.1)+.01;float2 u=float2(p.y,p.x);
    float ap=(1.-fase(t,.66,.96))*(.42+.58*step(.3,hx(z)));
    float d=fioR(u,.24,z,1.,0.,fim);
    H+=ap*(1.6*brl(d,.045)+.55*claro(d,.4));N+=ap*2.1*brl(d,.02);
    float y2=fioR(u,.2,z+20.,1.3,0.,fim);H+=ap*.8*brl(y2,.026);N+=ap*.7*brl(y2,.01);
    for(int i=0;i<3;i++){
      float n=float(i);float xi=dist*(.16+.26*n+.1*hx(z+n));float l=hx(z*1.7+n)>.5?1.:-1.;
      float2 q=gir(u-float2(vert(xi,z,0.,fim),xi),l*(.6+.4*hx(z+n*2.)));
      float e=fioR(q,.13,z+n*3.,.4,0.,.6+.6*hx(n+z*2.));
      float b=ap*step(xi,fim)*(1.-smoothstep(.25,1.1,q.y));H+=.85*b*brl(e,.026);N+=.85*b*brl(e,.01);
    }
    float cl=step(.09,t)*(1.-fase(t,.1,.34))+.3*ap*step(.6,hx(z+.3));
    H+=cl*2.2*claro(r,rin*1.7)+ap*1.2*brl(ro,.13);N+=cl*2.3*claro(r,rin*.8)+ap*1.3*brl(ro,.05);
    for(int i=0;i<2;i++){float n=float(i);float w=rin*(1.05+.3*n)+.22*anelR(a,z+n*8.);
      float v=step(.09,t)*ap*smoothstep(.36,.55,rui(float2(cos(a),sin(a))*1.5+z*.7+n*4.+30.));H+=v*(1.1*brl(r-w,.028)+.25*brl(r-w,.1));N+=v*1.2*brl(r-w,.01);}
    N+=1.2*brasas(q/max(.2,rin),fase(t,.09,.75),2.8,2.);
  }
  float2 bq=min(x,casas-x);
  float3 cor=chama(H,N)*(1.-smoothstep(.92,1.,t))*smoothstep(0.,.5,min(bq.x,bq.y))*opac;
  return half4(half3(cor),half(max(cor.x,max(cor.y,cor.z))));
}`;
const peca = id => ({ id, corpo: CORPOS[id], cobre: COBRE.includes(id), casa: POR_CASA.includes(id), gira: GIRA.includes(id), campo: CAMPO.includes(id) });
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
export const PECAS = { pre: PRE, casas: CASAS, viagem: VIAGEM, corpos: CORPOS, molde: { t0: TOKEN(molde({})), t1: TOKEN(molde({ cobre: true })), a0: AREA_SK(molde({})), a1: AREA_SK(molde({ casa: true })), a2: AREA_SK(molde({ campo: true })), a3: AREA_SK(molde({ casa: true, gira: true })) },
  tipo: Object.fromEntries(VISUAIS_CR.map(id => { const p = peca(id); return [id, [p.cobre ? 't1' : 't0', p.campo ? 'a2' : p.casa ? p.gira ? 'a3' : 'a1' : 'a0']]; })) };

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
