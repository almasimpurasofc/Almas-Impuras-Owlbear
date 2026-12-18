import { coresEfx } from './efeitos.js';
import { hexRGB } from './aura.js';

// Os efeitos contínuos usam o relógio do renderizador. Só mudanças de estado
// alteram os itens locais. Cada material compila sem os outros sete ramos.
const tipos={escudo:0,forca:1,fraco:2,invoca:3,transf:4,cura:5};
const materiais={
  Ar:['0.16,0.72,0.73','0.87,1.0,0.99',`
    float giro=a-1.9*t+1.3*u;
    float vento=sin(giro*3.0);
    float fio=linha(u-.46-.20*vento,.032)+.55*linha(u-.59-.20*vento,.018);
    materia=fio*smoothstep(-.65,.55,cos(3.0*giro))+.18*onda(giro*6.0);
    grao=linha(q.y-.6*q.x*q.x,.045)*lente(q.x,.43);
  `],
  'Água':['0.025,0.29,0.91','0.48,0.97,1.0',`
    float mar=.43+.13*sin(5.*a-2.6*t)+.08*sin(9.*a+1.8*t);
    materia=linha(u-mar,.065)+.38*linha(u-mar+.12,.034)+.22*lente(u-mar+.1,.24);
    float bolha=length(q*float2(1.,.86));
    grao=linha(bolha-.135,.035)+.8*lente(length(q+float2(.065,.07)),.05);
  `],
  Terra:['0.52,0.25,0.08','1.0,0.79,0.32',`
    float setor=floor(s*14.);
    float x=fract(s*14.)-.5;
    float placa=.31+.18*hash(setor)+.16*max(0.,sin(t*2.+setor));
    float veio=abs(x+.06*sin(19.*u+setor)+.07*sin(6.*u));
    materia=(.38*lente(u-placa,.2)+linha(u-placa-.10,.04))*lente(x,.47)
      +.8*linha(veio,.027)*lente(u-placa,.27);
    float2 pedra=abs(rodar(q,1.1*t+semente*6.));
    grao=(1.-smoothstep(.13,.16,max(pedra.x+.32*pedra.y, .9*pedra.y+.1*pedra.x)))*(.55+2.*pedra.x);
  `],
  Fogo:['0.97,0.12,0.008','1.0,0.87,0.23',`
    float chama=.4+.17*sin(11.*a+4.*t+3.*u)+.10*sin(19.*a-5.*t+u*4.)+.065*cos(29.*a+7.*t);
    materia=.85*lente(u-.18,chama+.13)+.58*linha(u-chama,.10);
    float2 brasa=q+float2(.04*sin(9.*t+4.*q.y),0.);
    grao=lente(length(brasa*float2(1.6,.49)),.14);
  `],
  Eletricidade:['0.38,0.15,1.0','0.78,0.93,1.0',`
    float disparo=floor(t*8.);
    float ruido=hash(floor(24.*s)+disparo*41.);
    float arco=.46+.17*tri(s*13.+disparo*.21)+.085*tri(s*39.-disparo*.3)+.11*(ruido-.5);
    materia=linha(u-arco,.048)+.6*linha(u-arco+.15*tri(9.*s),.025)+.28*lente(u-arco,.19);
    grao=linha(q.x-.12*tri(q.y*3.+disparo),.047)*lente(q.y,.30);
  `],
  Trevas:['0.27,0.023,0.47','0.78,0.32,1.0',`
    float v=a+1.3*t+3.6*u*u;
    float sombra=.5+.5*sin(4.*v+sin(7.*a-2.*t));
    materia=.84*sombra*sombra*lente(u-.43,.48)+.45*linha(u-.24-.1*sin(v*5.),.034);
    float eclipse=length(q);
    grao=lente(eclipse,.23)*smoothstep(.105,.15,length(q-float2(.075,-.06)));
  `],
  Luz:['1.0,0.58,0.05','1.0,1.0,0.89',`
    float raios=pow(onda(12.*a-.86*t),9.);
    materia=.8*linha(u-.31,.032)+raios*lente(u-.46,.53)+.28*lente(u-.23,.23);
    grao=estrela(q,.35);
  `],
  'Criação':['0.93,0.15,0.46','1.,.84,.98',`
    float florescer=.5+.5*sin(1.8*t);
    float petala=pow(onda(7.*a+.74*t),.65);
    float borda=.22+petala*(.27+.3*florescer);
    materia=linha(u-borda,.05)+.4*lente(u-.68*borda,.22)+.58*linha(u-.68+.12*cos(7.*a-.74*t),.03);
    float2 folha=rodar(q,a+.7*t);
    grao=lente(abs(folha.y)+2.6*folha.x*folha.x,.21)*(.5+.5*linha(folha.x,.025));
  `]
};

function compor([cor,luz,material],elemento){
  // O tipo dá forma e direção ao campo. As partículas seguem uma órbita,
  // uma frente que avança ou recua, ou dois fluxos que se encontram na cura.
  const giro={Ar:-1.55,'Água':-.47,Terra:.08,Fogo:.24,Eletricidade:1.16,Trevas:1.45,Luz:-.22,'Criação':-.36}[elemento];
  return `
uniform float time;
uniform float2 size;
uniform float tipo;
uniform float fase;
uniform float densidade;
float lente(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
float linha(float x,float w){return 1.-smoothstep(w*.42,w,abs(x));}
float onda(float x){return .5+.5*cos(x);}
float tri(float x){return 1.-4.*abs(fract(x)-.5);}
float hash(float x){return fract(sin(x*74.7+5.5)*415.03);}
float2 rodar(float2 p,float a){return float2(p.x*cos(a)-p.y*sin(a),p.y*cos(a)+p.x*sin(a));}
float estrela(float2 q,float w){
  return lente(q.x,w)*linha(q.y,.048)+lente(q.y,w)*linha(q.x,.048)+.5*lente(length(q),.19);
}
half4 main(float2 coord){
  float2 p=coord/size*2.-1.;
  float r=length(p);
  if(r<.56||r>.995)return half4(0.);
  float t=time+fase;
  float a=atan(p.y,p.x);
  float s=a/6.2831853+.5;
  float u=(r-.62)/.33;
  float pulso=fract(.63*t);
  float trilha=.50;
  float forma=0.;
  float giroBase=${giro.toFixed(2)}*t;
  if(tipo<.5){
    float d=(fract(10.*s+.1*t)-.5);
    float painel=max(abs(d)*.87,abs(u-.43)+.40*abs(d));
    forma=linha(painel-.36,.045)*(.44+.56*onda(3.*a-2.*t));
    trilha=.42+.13*cos(10.*a+.63*t);
  }else if(tipo<2.5){
    float dir=tipo<1.5?1.:-1.;
    float h=fract(2.*pulso-2.*s);
    float v=dir*(u-.5)+.5;
    float crista=abs(fract(8.*s)-.5);
    float ponta=v-(.58+.24*h)+.82*crista;
    forma=(linha(ponta,.082)+.62*linha(ponta+.20,.059))*linha(crista,.40)*(.5+.5*sin(3.14159*h));
    trilha=dir*(pulso-.5)*.75+.5;
    giroBase+=dir*.47*t;
  }else if(tipo<3.5){
    float d=abs(fract(12.*s-.11*t)-.5);
    forma=.75*(linha(u-.17,.027)+linha(u-.75,.026))+
       linha(d+abs(u-.46)-.22,.045)+linha(d,.032)*linha(u-.46,.15);
    trilha=.46;giroBase-=.6*t;
  }else if(tipo<4.5){
    float corte=fract(5.*s+.37*t-.25*u);
    forma=linha(u-.13-.75*corte,.085)*smoothstep(.0,.26,corte);
    trilha=.50+.33*sin(5.*a+2.32*t);giroBase+=1.23*t;
  }else{
    float ondaCura=abs(.5-pulso)*.78;
    forma=linha(abs(u-.43)-ondaCura,.055)*(.35+.65*onda(2.*a+2.*t));
    trilha=.44+.26*cos(3.*a-t);giroBase+=.4*sin(1.6*t);
  }
  float setores=densidade;
  float cel=fract(s+giroBase/6.2831853)*setores;
  float semente=hash(floor(cel));
  float vida=fract(t*(.47+.29*semente)+semente*9.);
  float via=trilha+.32*(vida-.5);
  float2 q=float2(fract(cel)-.5,u-via);
  float materia=0.,grao=0.;
  ${material}
  if(tipo>4.5)grao+=.75*estrela(q,.25);
  float brilho=.68*materia+.88*forma+grao*sin(3.14159*vida);
  float alpha=clamp(brilho,0.,.98)*smoothstep(.56,.645,r)*(1.-smoothstep(.925,.995,r));
  float3 rgb=mix(float3(${cor}),float3(${luz}),smoothstep(.24,1.22,brilho));
  return half4(half3(rgb*alpha),half(alpha));
}`;
}

const seta=`
uniform float time;
uniform float2 size;
uniform float sentido;
half4 main(float2 coord){
  float2 p=coord/size*2.-1.;
  // Três divisas abertas, sem haste, com a ponta no sentido do efeito.
  p.y=p.y*sentido+.09*sin(4.6*time);
  float v=p.y-.65*abs(p.x);
  float faixa=min(abs(v+.68),min(abs(v+.23),abs(v-.22)));
  float d=max(abs(p.x)-.68,faixa-.115);
  float3 cor=sentido>0.?float3(.18,.98,.43):float3(1.,.17,.15);
  float3 tinta=mix(cor,float3(1.,.99,.76),.50*smoothstep(-.1,.7,-p.y));
  float op=1.-smoothstep(.048,.112,d);
  float3 rgb=mix(tinta,float3(.075,.016,.035),smoothstep(-.044,.037,d));
  return half4(half3(rgb*op),half(op));
}`;
// Uma única camada translúcida para a superfície do token, mesmo se
// houver mais de uma fonte com cura ou barreira.
const interior=`
uniform float time;
uniform float2 size;
uniform float cura;
uniform float barreira;
uniform float3 reflexo;
float faixa(float d,float w){return 1.-smoothstep(0.,w,abs(d));}
float cruz(float2 p){
  p=abs(p);
  return max(max(p.x,p.y)-.143,min(p.x,p.y)-.042);
}
half4 main(float2 coord){
  float2 p=coord/size*2.-1.;
  float r=length(p);
  if(r>1.)return half4(0.);
  float a=0.;
  float3 cor=float3(0.);
  if(barreira>.5){
    float t=fract(time*.43);
    float onda=faixa(p.x+.44*p.y+1.55-3.1*t,.29);
    float brilho=.5+.5*cos(time*3.3);
    float2 escala=float2(1.73205,1.);
    float2 q=p*(2.25+.63*r*r);
    float2 h=(fract(q/escala)-.5)*escala;
    float2 j=(fract(q/escala+.5)-.5)*escala;
    float2 cel=abs(dot(h,h)<dot(j,j)?h:j);
    float borda=max(cel.y,dot(cel,float2(.866025,.5)));
    float vidro=faixa(borda-.50,.048)*(.11+.27*r+.35*onda);
    float aro=faixa(r-.925,.062);
    float luz=.24*onda+.32*vidro+.65*aro;
    a=min(.93,vidro+.17*onda+.085*r*r+aro*(.43+.37*brilho));
    cor=mix(reflexo,float3(1.),min(1.,luz))*a;
  }
  if(cura>.5){
    for(int i=0;i<4;i++){
      float n=float(i);
      float f=fract(time*.54+n*.25);
      float lado=(i==0||i==2)?-1.:1.;
      float2 centro=float2(lado*(.48+.13*sin(5.*f+n*2.)),.85-1.56*f);
      float d=cruz((p-centro)/(.83+.24*sin(3.14159*f)));
      float tinta=1.-smoothstep(-.008,.012,d);
      float alfa=(1.-smoothstep(.014,.04,d))*smoothstep(0.,.14,f)*(1.-smoothstep(.73,1.,f));
      float3 verde=mix(float3(.014,.14,.07),float3(.2,1.,.38),tinta);
      cor=mix(cor,verde,alfa);
      a=mix(a,1.,alfa);
    }
  }
  return half4(half3(cor),half(a)) * half(1.-smoothstep(.965,1.,r));
}`;
export const shadersMod={seta,interior,...Object.fromEntries(Object.entries(materiais).map(([el,m])=>[el,compor(m,el)]))};
export function planejaMod(out,t,f,g,C){
  const item=(id,x,y,w,sksl,uni,z)=>out.push({tipo:'aura',tok:t.id,id:t.id+':mod:'+id,
    x:g.cx+x-w/2,y:g.cy+y-w/2,w,sksl,uni,z});
  const r=g.r;
  if(C.efxv!==false)f.elementais.forEach(({id,el,k},i)=>{
    item(id+':'+el,0,0,r*(3.12+.17*(i%3)),el,[
      {name:'tipo',value:tipos[k]},{name:'fase',value:i*1.31},
      {name:'densidade',value:C.qual==='desempenho'?8:14}
    ],.58);
  });
  if(C.efxv!==false&&(f.curaVisual||f.barreiraVisual)){
    const [x,y,z]=hexRGB(coresEfx(f.barreiraVisual||'Neutro')[1]);
    item('superficie',0,0,2*r,'interior',[
      {name:'cura',value:Number(f.curaVisual)},{name:'barreira',value:Number(!!f.barreiraVisual)},
      {name:'reflexo',value:{x,y,z}}
    ],.85);
  }
  // Duas posições fixas dentro do aro, longe dos selos centrais.
  if(f.positivo)item('sobe',-.55*r,-.46*r,.45*r,'seta',[{name:'sentido',value:1}],8);
  if(f.negativo)item('desce',.55*r,-.46*r,.45*r,'seta',[{name:'sentido',value:-1}],8);
}
