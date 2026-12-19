// Mesmo programa por perímetro no Surto, em Auras e na prévia WebGL.
// volta percorre uma volta completa. y mede a distância para dentro da área.
// Sem partículas de cena, laços por pixel ou amostragem de texturas.
export const bordas=`
float faixa(float x,float w){return 1.0-smoothstep(w*.23,w,abs(x));}
float centelha(float x,float y,float largura,float altura){
  return 1.0-smoothstep(.7,1.,abs(x)/largura+abs(y)/altura);
}
float arcoVivo(float x,float escala){
  return sin(3.141593*clamp(x/escala,0.,1.));
}
vec2 desenhoBorda(float estiloId,float volta,float y,float per,float t){
  float n=max(6.,floor(per+.5));
  float z=volta*n;
  float x=fract(z)-.5;
  float a=6.2831853*volta;
  float b=6.2831853*x;
  float onda=sin(3.*a-2.6*t);
  float v=0.,c=0.;
  if(estiloId<.5){
    // Línguas afiladas e brasas que se soltam em fases diferentes.
    float alto=.42+.12*sin(5.*a+4.*t)+.09*cos(7.*a-6.*t);
    float u=clamp(y/alto,0.,1.);
    float d=abs(x+.08*sin(8.*y+5.*t)*u)-.38*(1.-u);
    v=(1.-smoothstep(-.03,.04,d))*arcoVivo(u,1.);
    c=faixa(d,.047)*arcoVivo(u,1.)+.64*centelha(x+.23,y-.19-.61*fract(t*.74+floor(z)*.71),.046,.092);
  }else if(estiloId<1.5){
    // Duas frentes de maré, espuma e gotículas.
    float h=.28+.13*onda+.041*cos(6.*a-5.2*t);
    v=.66*faixa(y-h,.14)+.6*faixa(y-.22+.11*sin(5.*a+1.8*t),.046);
    c=faixa(y-h-.05,.029)+.76*faixa(length(vec2(x,y-h-.19))-.04,.02)*max(onda,0.);
  }else if(estiloId<2.5){
    // Lajes facetadas com uma onda de elevação pelo perímetro.
    float eixo=y-.19-.09*max(0.,onda);
    float d=max(abs(x)+.68*abs(eixo)-.45,abs(eixo)-.124);
    v=.58*(1.-smoothstep(-.03,.0,d))+.38*faixa(d,.05);
    c=faixa(d,.026)*(.38+.62*step(0.,eixo))+.36*faixa(eixo-.065,.032)*faixa(x,.29);
  }else if(estiloId<3.5){
    // Três rajadas com uma ponta fina e uma cauda longa.
    float u=fract(3.*volta-t*.61);
    float d=y-.09-.31*u;
    v=arcoVivo(u,1.)*faixa(d,.08)+.57*faixa(y-.24-.089*onda,.032);
    c=faixa(d,.022)*arcoVivo(u,1.)+.72*faixa(d-.11,.021)*arcoVivo(u,.84);
  }else if(estiloId<4.5){
    float k=.5+.5*cos(5.5*t+2.*a);
    float d=y-.23-.081*sin(2.*b+t*6.)-.05*sin(5.*b-4.*t)-.03*cos(9.*b+2.*t);
    v=faixa(d,.13)*(.3+.46*k);
    c=(faixa(d,.029)+faixa(d-.67*max(0.,x),.018)*faixa(x-.15,.16))*(.51+.49*k);
  }else if(estiloId<5.5){
    // Crescentes escuros em rotação contrária ao filamento exterior.
    vec2 q=vec2(fract(z+t*.38)-.5,y-.28-.065*onda);
    float r=length(q);
    v=(1.-smoothstep(.175,.235,r))*smoothstep(.12,.2,length(q-vec2(.086,.048)));
    c=faixa(r-.218,.023)*smoothstep(.03,.2,-q.x)+.37*faixa(y-.1+.06*onda,.021);
  }else if(estiloId<6.5){
    float h=.23+.092*sin(a*4.+t*2.);
    v=centelha(x,y-h,.17,.37)+.48*faixa(y-.17,.025);
    c=centelha(x,y-h,.056,.32)+centelha(x,y-h,.26,.048)+.47*faixa(y-.36,.015);
  }else if(estiloId<7.5){
    // Cristais inclinados que crescem em sequência.
    float h=.18+.11*max(0.,onda);
    vec2 q=vec2(x+.22*(y-h),y-h);
    float d=abs(q.x)*1.55+abs(q.y)-h;
    v=.69*(1.-smoothstep(-.016,.012,d))+.5*centelha(abs(x)-.29,y-.11,.107,.19);
    c=faixa(d,.024)+faixa(q.x,.018)*faixa(q.y,h);
  }else if(estiloId<8.5){
    // Cura. A cruz nasce e se ergue entre ondas.
    float u=fract(t*.5+floor(z)*.47);
    vec2 q=abs(vec2(x,y-.12-.52*u));
    v=faixa(y-.16+.06*onda,.05);
    c=faixa(min(q.x,q.y),.05)*faixa(max(q.x,q.y),.18)*arcoVivo(u,1.);
  }else if(estiloId<9.5){
    float u=fract(t*.47+floor(z)*.71);
    vec2 q=vec2(x+.075*sin(u*6.),y-.18-.38*u);
    float d=length(q)-(.045+.13*u);
    v=(.48*(1.-smoothstep(-.02,.02,d))+faixa(d,.025))*arcoVivo(u,1.);
    c=faixa(d,.018)*arcoVivo(u,1.)*smoothstep(-.06,.04,q.y)+.63*faixa(y-.115-.06*sin(b+t*4.),.031);
  }else if(estiloId<10.5){
    vec2 q=vec2(x,y-.29);
    float d=max(abs(q.x)*.73+abs(q.y)*.55,abs(q.y))-.214;
    float passa=faixa(fract(2.*volta-.31*t)-.5,.15);
    v=.57*faixa(d,.041)+.41*passa*(1.-smoothstep(-.04,.0,d));
    c=faixa(d,.024)*passa+centelha(q.x,q.y,.054,.145);
  }else if(estiloId<11.5){
    // Fúria. Marcas de garra com dois pulsos.
    float batida=faixa(fract(t*.86)-.21,.19)+.54*faixa(fract(t*.86)-.53,.12);
    float d=x-.32*y+.13*y*y+.06;
    float risco=faixa(d,.055)+faixa(d-.16,.04)+faixa(d+.16,.04);
    v=risco*arcoVivo(y,.63)*(.52+.55*batida);
    c=faixa(y-.12-.24*batida,.024)+risco*arcoVivo(y,.45)*batida*.46;
  }else if(estiloId<12.5){
    // Silêncio. O som se contrai ao redor do selo riscado.
    vec2 q=vec2(x,y-.265);
    v=faixa(length(q)-.158,.026)+faixa(q.x+q.y,.033)*faixa(length(q),.215);
    c=faixa(y-.265,.024)*smoothstep(.21,.33,abs(x))*(.45+.18*onda);
  }else{
    // Criação, para o Surto Elemental.
    float d=length(vec2(abs(x)-.117,y-.26))-.139-.036*onda;
    v=faixa(d,.04)+.52*faixa(y-.145,.024);
    c=centelha(x,y-.28,.072,.27)+.44*faixa(d,.014);
  }
  return vec2(v,c)*(1.-smoothstep(.63,.85,y));
}
`;
