import {biblioteca} from './vfx.js';
const prefixo=biblioteca+`
uniform float prog;
uniform float budget;
uniform float unidade;
uniform float2 inicio;
uniform float2 destino;
uniform float raioToken;
half4 main(float2 coord){
  float t=prog;
  float2 ab=destino-inicio;
  float dist=length(ab);
  float2 eixo=dist<.001?float2(1.,0.):ab/max(.001,dist);
  float2 orto=float2(-eixo.y,eixo.x);
  float2 v=coord/unidade-inicio;
  float2 p=float2(dot(v,eixo),dot(v,orto));
  float2 q=p-float2(dist,0.);
  float h=0.,c=0.;
`;
const fim='return luz(h,c);}';
export const ar={
 'Fissura no Ar': [1180,prefixo+`
  // A compressão vira um único corte côncavo. A fenda fecha das pontas ao centro.
  float a=fase(t,0.,.26),b=fase(t,.24,.55),u=fase(t,.52,1.);
  float frente=dist*b*b;
  float alto=.14+.38*a+.28*sino(b);
  float2 z=p-float2(frente,0.);
  float f=a*(1.-smoothstep(.54,.67,t));
  float d=z.x+.28*z.y*z.y/(alto*alto);
  h+=f*(1.1*corte(z,alto,.28,.092)+.62*rastro(d,0.,1.35)*sino(b)*(1.-smoothstep(.1,alto,abs(z.y))));
  c+=f*corte(z,alto,.28,.02);
  for(int i=0;i<3;i++){
    float k=float(i)+1.;
    float2 eco=z+float2(.17*k*(.1+sino(b)),0.);
    h+=.47*f*corte(eco,alto*(1.-.11*k),.19,.016);
  }
  float2 r=float2(q.x*.91+q.y*.41,q.y*.91-q.x*.41);
  float rasgo=(1.-smoothstep(.58,1.,u))*smoothstep(.51,.57,t);
  float altura=.94*(1.-u*u);
  c+=1.55*rasgo*corte(r,altura,.045,.033*(1.-u));
  h+=rasgo*corte(r,altura,.045,.12)+particulas(q,u,budget);
  h+=.42*brilho(length(q),.39)*sino(fase(t,.5,.66));
 `+fim],
 'Passos Leves':[1560,prefixo+`
  float cair=smoothstep(.02,.55,t),laco=fase(t,.42,1.);
  float2 pe=v/raioToken;
  float sopro=smoothstep(0.,.2,t)*(1.-smoothstep(.69,1.,t));
  for(int i=0;i<2;i++){
    float lado=float(i)*2.-1.;
    float2 z=pe-float2(lado*.32,.80);
    float y=.93*(1.-cair);
    float x=lado*(.17+.19*sin(5.*z.y+t*8.));
    float fluxo=sino(fase(z.y+y,-.94,.06))*(1.-cair);
    c+=sopro*brilho(z.x-x,.032)*fluxo;
    h+=sopro*brilho(z.x-x,.14)*fluxo;
    float2 r=float2(z.x,(z.y+y)*3.1);
    float faseLaco=.5+.5*sin(atan(r.y,r.x+.00001)+lado*t*13.);
    float la=sopro*cair*faseLaco;
    h+=la*onda(r,.36+.12*laco,.117);
    c+=la*onda(r,.36+.12*laco,.041);
  }
  float2 solo=float2(pe.x,4.*(pe.y-.91));
  h+=.54*onda(solo,.12+sai(laco),.09)*sino(laco);
 `+fim],
 'Retorno':[1340,prefixo+`
  float recuo=smoothstep(.16,.79,t);
  float x=dist*(1.-recuo);
  float pulso=sino(fase(t,0.,.32));
  float2 z=q*float2(1.,2.);
  h+=pulso*onda(z,.46-.29*sai(fase(t,0.,.27)),.066);
  float giro=(1.-smoothstep(dist,dist+.14,p.x))*rastro(-p.x,-x,min(1.85,dist+.01))*smoothstep(0.,.13,t)*(1.-smoothstep(.78,.99,t));
  for(int i=0;i<2;i++){
    float a=(p.x-x)*7.-t*16.+float(i)*3.141593;
    float y=p.y-.13*sin(a)*(.4+.6*sino(recuo));
    h+=giro*brilho(y,.063);
    c+=giro*brilho(y,.016)*(.65+.35*cos(a));
  }
  c+=estilhaco(p-float2(x,0.),.18)*sino(fase(t,.05,.91));
  float chegada=fase(t,.69,1.);
  h+=onda(p,.38*(1.-chegada),.065)*sino(chegada);
 `+fim],
 'Volí Tyfónas':[1510,prefixo+`
  float avance=fase(t,.23,.61);
  float ponto=avance*dist;
  float u=fase(t,.58,1.);
  float2 z=p-float2(ponto,0.);
  float forca=smoothstep(.01,.22,t)*(1.-smoothstep(.58,.73,t));
  for(int i=0;i<7;i++){
    float j=float(i)/6.;
    float rot=t*29.+j*5.;
    float2 r=float2((z.x+j*(.2+.79*sino(avance)))*2.9,z.y);
    float l=.065+j*.37*(1.-.39*avance);
    float borda=.52+.48*sin(atan(r.y,r.x+.00001)+rot);
    h+=forca*borda*onda(r,l,.075);
    c+=forca*borda*onda(r,l,.022);
  }
  float rr=sai(u);
  h+=sino(u)*(1.2*onda(q,rr,.105)+.55*onda(q,.76*rr,.042));
  c+=sino(u)*onda(q,rr,.021);
  c+=.8*particulas(q,u,budget);
 `+fim]
};
// Correntes discretas junto aos pés durante o efeito.
export const tornozelos=biblioteca+`
uniform float time;
uniform float2 size;
half4 main(float2 coord){
  float2 v=(coord/size-.5)*3.;
  float h=0.;
  for(int i=0;i<2;i++){
    float lado=float(i)*2.-1.;
    float2 q=float2(v.x-.32*lado,(v.y-.82)*3.1);
    float a=time*3.+atan(q.y,q.x+.00001)*lado;
    h+=onda(q,.4+.03*sin(time*4.),.06)*(.53+.45*sin(a));
  }
  return luz(h,h*.32);
}`;
