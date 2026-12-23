// Uma janela estreita por recurso. O Owlbear calcula a pulsação localmente.
// A faixa clara de perda e o preenchimento usam a mesma geometria e relógio.
// Quem declara `time` está pedindo desenho contínuo. A barra que não pulsa
// (0.35.1) usa o mesmo programa sem o relógio: pixels iguais, mapa em repouso.
const programa=pulsa=>`
uniform float2 size;
${pulsa?'uniform float time;':''}
uniform float3 forma;  // raio médio com sinal do lado, meia espessura, meia abertura
uniform float3 paleta; // RGB de 24 bits de cada tinta
uniform float3 estilo; // filete, opacidade, pulsação
uniform float3 nivel;  // fração atual, fração de partida, força do rastro

float3 cor24(float rgb){
  float3 n=floor(float3(rgb)/float3(65536.,256.,1.));
  return (n-256.*floor(n/256.))/255.;
}
float corte(float2 p,float f,float aa){
  float a=forma.z*(1.-2.*f);
  return smoothstep(-aa,aa,p.y*cos(a)-p.x*sin(a));
}
half4 main(float2 coord){
  float2 p=float2(size.y*.5-(forma.x<0.?coord.x:size.x-coord.x),coord.y-size.y*.5);
  float d=length(p)-abs(forma.x);
  float b=estilo.x, aa=min(.58,b*.55);
  if(abs(d)>forma.y+1.5*b+aa)return half4(0.);
  float fim=p.x*sin(forma.z)-abs(p.y)*cos(forma.z);
  float dist=max(abs(d)-forma.y-b,-fim);
  if(dist>.5*b+aa)return half4(0.);
  float a=1.-smoothstep(.5*b-aa,.5*b+aa,dist);
  float ouro=smoothstep(-.5*b-aa,-.5*b+aa,dist);
  float3 base=cor24(paleta.y);
  float3 tinta=cor24(paleta.x);
  float3 metal=cor24(paleta.z);
  // Filete polido, fundo escuro e luz na face externa do esmalte.
  float h=d/max(.001,forma.y);
  tinta=tinta*(.94+.09*h)+float3(.16)*smoothstep(.42,.94,h);
  float3 cor=mix(base,metal,ouro);
  float op=mix(estilo.y*.80,.90,ouro);
  float corpo=1.-smoothstep(-aa,aa,max(abs(d)-forma.y,-fim));
  float cheio=nivel.x<=0.?0.:nivel.x>=1.?1.:corte(p,nivel.x,aa);
  float luz=1.;
${pulsa?`  float ritmo=estilo.z;
  if(ritmo>0.)luz-=.12*ritmo*(1.+sin(time*6.2831853/(3.2-1.6*ritmo)));
`:''}  float alfa=cheio*corpo*estilo.y*luz;
  cor=mix(cor*op,min(tinta,float3(1.)),alfa);
  op+=alfa*(1.-op);
  if(nivel.z>0.){
    float perda=corpo*nivel.z*max(0.,corte(p,nivel.y,aa)-cheio);
    cor=mix(cor,float3(1.,.945,.878),perda);
    op+=perda*(1.-op);
  }
  return half4(half3(cor*a),half(op*a));
}`;
export const BARRA_SKSL=programa(true), BARRA_PARADA_SKSL=programa(false);
export const skslBarra=p=>p.ritmo>0?BARRA_SKSL:BARRA_PARADA_SKSL;

// O número continua como texto do SDK, acima do escudo, inclusive com zoom.
export const ESCUDO_SKSL=`
uniform float2 size;
uniform float3 ouro;
half4 main(float2 coord){
  float2 p=(coord/size-.5)*2.;
  float x=abs(p.x),y=p.y;
  float aa=clamp(.95/size.x,.01,.07);
  float base=max(0.,y+.04);
  float d=max(max(x-.88,-y-.91+.32*x),max(y+.53*x-.95,x+base*base*1.21-.88));
  float a=1.-smoothstep(-aa,aa,d);
  if(a<=0.)return half4(0.);
  float l=clamp(.53-.42*p.x-.51*y,.0,1.);
  float3 metal=mix(ouro*.46,mix(ouro,float3(1.,.99,.84),.56),l);
  float3 esmalte=mix(float3(.025,.039,.082),float3(.14,.235,.31),l);
  esmalte+=float3(.035,.035,.045)*(1.-smoothstep(.0,.07,abs(y+.61-.29*x)));
  float3 cor=mix(esmalte,metal,smoothstep(-.164-aa,-.164+aa,d));
  cor=mix(cor,float3(.07,.043,.056),smoothstep(-.05-aa,-.05+aa,d));
  float joia=min(x+abs(y-.65)*.78,x+abs(y+.706)*1.26);
  cor=mix(cor,ouro,1.-smoothstep(.083-aa,.083+aa,joia));
  return half4(half3(cor*a),half(a));
}`;

const v=(x,y,z)=>({x,y,z});
const hex=s=>parseInt(s.slice(1),16);
export const nivel=(fr,de=fr,rastro=0)=>({name:'nivel',value:v(fr,de,rastro)});
export function desenhoBarra(p,fr=p.fr){
  const R=p.rb+2*p.bw+.6, ang=p.arco*Math.PI/360;
  const w=R-Math.max(0,(p.ra-2*p.bw)*Math.cos(ang)-p.bw-1);
  const esq=p.lado==='esq';
  return {x:p.x+(esq?-R:R-w),y:p.y-R,w,h:2*R,uni:[
    {name:'forma',value:v((esq?-1:1)*(p.ra+p.rb)*.5,(p.rb-p.ra)*.5,ang)},
    {name:'paleta',value:v(hex(p.cor),hex(p.trilho),hex(p.borda))},
    {name:'estilo',value:v(p.bw,p.opac,p.ritmo)},nivel(fr)
  ]};
}
export function desenhoEscudo(p){
  const n=hex(p.borda),w=p.s*2.62;
  return {x:p.x-w/2,y:p.y+p.rm-w/2,w,h:w,uni:[
    {name:'ouro',value:v((n>>16)/255,((n>>8)&255)/255,(n&255)/255)}
  ]};
}
