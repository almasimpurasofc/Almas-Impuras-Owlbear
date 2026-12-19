// Fogo 24–27. Uma superfície local por lançamento. As áreas usam a
// mesma grade e a mesma saída do conjurador que a mira em areas.js.
import {biblioteca} from './vfx.js';
export const LAMINA='Lâmina de Fogo';
const calor=biblioteca+`
float semente(float x){return fract(31.73*fract(x*.351+.7)*fract(x*.612+.57));}
half4 forja(float h,float op){
  float a=smoothstep(.01,.39,h)*sat(op);
  float3 c=mix(float3(.74,.035,.009),float3(1.,.31,.015),smoothstep(.18,.7,h));
  c=mix(c,float3(1.,.84,.14),smoothstep(.6,1.,h));
  c=mix(c,float3(1.,.985,.83),smoothstep(1.,1.38,h));
  return half4(half3(c*a),half(a));
}
`;
const area=calor+`
uniform float prog;
uniform float budget;
uniform float passo;
uniform float alcance;
uniform float corpo;
uniform float2 origem;
uniform float2 eixo;
// Estilhaços de brasa em faixas. Custo constante mesmo nas áreas maiores.
float brasas(float a,float r,float u,float n){
  // O centro varia entre .51 e .906 e a borda mede 1.6/22.
  // Fora dessa faixa a contribuição já seria zero.
  if(u<=0.||r<.43||r>.99)return 0.;
  float k=floor(a*n),h=semente(k);
  float v=fase(u,.17*h,.76+.24*h);
  float x=fract(a*n)-.5+.25*sin(6.*v+7.*h);
  float y=r-(.51+.32*h+.19*v-.12*v*v);
  float d=abs(x)*5.8+abs(y)*22.;
  return sino(v)*(1.-smoothstep(.42,1.6,d));
}
half4 main(float2 coord){
  float t=prog;
  float2 p=coord/passo-origem;
  float2 casa=floor(coord/passo)+.5-origem;
  float2 k=floor(abs(casa)+.75);
`;
const estouro=area+`
  k=max(abs(casa)-corpo+.5,float2(0.));
  if(max(k.x,k.y)+floor(min(k.x,k.y)*.5)>alcance)return half4(0.);
  float r=length(p);
  float f=(r-corpo)/alcance;
  float op=smoothstep(.68,.97,r/corpo)*(1.-smoothstep(.9,1.,f));
  half4 resultado=half4(0.);
  if(op>0.){
    float a=atan(p.y,p.x+.00001);
    float u=sai(fase(t,.16,.64));
    float v=fase(t,.41,1.);
    float fogo=sin(12.*a+2.*sin(5.*a-9.*t)+f*4.-13.*t);
    float gume=u*(.79+.128*fogo+.063*cos(23.*a-12.*t));
    float anel=brilho((r-corpo)/corpo,.065)*sino(fase(t,0.,.32));
    float pulso=brilho(f-gume,.076)*sino(fase(t,.14,.75));
    float labareda=smoothstep(-.09,.12,f-v*.89)*(1.-smoothstep(gume-.15,gume+.02,f));
    float h=anel*1.47+pulso*.92+labareda*(.78+.17*fogo+.28*cos(f*11.-t*17.))*sino(fase(t,.14,.84));
    if(t>.41){
      float2 q=p+float2(0.,v*v*alcance*.28);
      float dist=(length(q)-corpo)/alcance;
      if(dist>=.43&&dist<=.99)
        h+=1.42*brasas(atan(q.y,q.x+.00001)/6.2831853+.5,dist,v,budget>4.?42.:20.);
    }
    resultado=forja(h,op);
  }
  return resultado;
}`;
const cone=area+`
  if(dot(casa,eixo)<.707106*length(casa)||max(k.x,k.y)+floor(min(k.x,k.y)*.5)>alcance)return half4(0.);
  float2 z=float2(dot(p,eixo),dot(p,float2(-eixo.y,eixo.x)))/alcance;
  // Nos eixos da grade, a primeira casa tem só meia casa de cada
  // lado da palma. Abrir o leque depois dela para evitar pontas cortadas.
  if(abs(eixo.x*eixo.y)<.01){
    float abertura=alcance<=3.?1.55:1.14;
    if(alcance>1.)abertura+=.79*(1.-smoothstep(.94,1.42,z.x*alcance));
    z.y*=abertura;
  }
  float r=length(z);
  // borda já vale zero a partir de r=1 ou |a|=1.
  if(z.x<0.||r>=1.||abs(z.y)>z.x+.001)return half4(0.);
  float a=atan(z.y,z.x+.00001)*1.27323954;
  float borda=(1.-smoothstep(.86,1.,abs(a)))*(1.-smoothstep(.88,1.,r));
`;
// Um estalo, dentes divergentes e uma coroa que se parte na borda.
const explosao=cone+`
  half4 resultado=half4(0.);
  if(borda>0.){
    float u=sai(fase(t,.14,.46));
    float v=fase(t,.32,1.);
    float carga=sino(fase(t,0.,.29));
    float h=carga*(brilho(r,.14)*1.9+.67*fio(z.y,.024)*fio(z.x,.48));
    float raioFogo=.84+.081*sin(17.*a+4.*r)+.046*cos(31.*a-9.*t);
    float d=r-u*raioFogo;
    float f=1.-smoothstep(-.13,.01,d);
    float leque=f*smoothstep(-.13,.03,r-v*1.54)*sino(fase(t,.14,.71));
    h+=leque*(1.02-.53*r+.28*sin(22.*a+3.*r-6.*t))+.94*brilho(d,.048)*sino(fase(t,.14,.62));
    h+=1.55*brasas(.5*a+.5,r,v,budget>4.?19.:10.);
    resultado=forja(h,borda);
  }
  return resultado;
}`;
// A chama longa tem duas frentes defasadas e línguas que se curvam
// quando o fluxo desacelera. O núcleo avança da palma para as pontas.
// Carga e envelopes temporais são idênticos para todos os pixels do cone.
function envelopes(t){
  const curva=(a,b)=>Math.sin(Math.PI*Math.max(0,Math.min(1,(t-a)/(b-a))));
  return {x:curva(0,.42),y:curva(.21,.91),z:curva(.21,.77)};
}
const maos='uniform float3 envelopes;'+cone+`
  half4 resultado=half4(0.);
  if(borda>0.){
    float u=sai(fase(t,.21,.84)),v=fase(t,.48,1.);
    float carga=envelopes.x;
    float h=brilho(r,.107)*2.*carga+brilho(r-.19*carga,.017)*carga;
    float curva=a+.106*sin(10.*r-14.*t+a*3.)+.088*sin(16.*r-16.*t-a*5.)*r;
    float pulso=cos(14.*curva+1.7*sin(5.*curva-8.*t));
    float ponta=u*(.81+.135*pulso+.066*cos(28.*curva+6.*t));
    float fluxo=smoothstep(-.22,.12,r-v*1.29)*envelopes.y;
    float faixa=(1.-smoothstep(ponta-.13,ponta+.015,r));
    float interno=sai(fase(t,.29,.79))*(.68+.18*sin(18.*curva+5.*r-13.*t));
    h+=fluxo*(faixa*(.76+.22*pulso-.36*r)+.71*(1.-smoothstep(interno-.19,interno,r)));
    h+=.71*brilho(ponta-r,.024)*envelopes.z;
    h+=1.36*brasas(.5*a+.5,r,v,budget>4.?29.:13.);
    resultado=forja(h,borda);
  }
  return resultado;
}`;

// Lâmina inclinada ao lado do portador. A animação sustentada só lê
// o relógio do renderizador e não precisa de atualizações do SDK.
const metal=calor+`
half4 espada(float2 p,float t,float nivel){
  float y=dot(p,float2(.38,-.925))+.53;
  float x=dot(p,float2(.925,.38));
  if(abs(x)>.49||y<-.4||y>1.52||nivel<=0.)return half4(0.);
  float vivo=1.-smoothstep(nivel*2.-.58,nivel*2.-.38,y);
  float fioMetal=max(abs(x)-.066,abs(x)+.34*(y-1.09));
  float a=1.-smoothstep(-.009,.012,max(fioMetal,-y));
  float cabo=max(abs(x)-.043,abs(y+.19)-.16);
  float guarda=max(abs(x)-.221,abs(y-.84*x*x)-.035);
  float ouro=1.-smoothstep(-.006,.014,min(guarda,cabo));
  float d=x-.053*sin(10.*y-6.*t)-.04*sin(21.*y-9.*t);
  float v=sin(13.*y-7.*t+6.*x);
  float base=smoothstep(-.04,.12,y)*(1.-smoothstep(.85,1.48,y));
  float ponta=1.-smoothstep(1.08,1.48,y);
  float fogo=base*(1.-smoothstep(.04,.238+.062*v,abs(d)));
  float h=.45*brilho(x,.21)*ponta+fogo*(.97+.16*v)+.72*brilho(abs(x)-.068,.021)*a;
  float u=fract(.64*t);
  float brasa=abs(x-.24+.069*sin(7.*u))*33.+abs(y-.27-u)*12.;
  h+=1.42*sino(u)*(1.-smoothstep(.44,1.2,brasa));
  half4 cor=forja(h,vivo*smoothstep(-.4,-.1,y)*(1.-smoothstep(.28,.49,abs(x))));
  float3 liga=mix(float3(1.,.51,.12),float3(1.,1.,.86),smoothstep(-.012,.012,x));
  liga=mix(liga,float3(1.,.68,.21),ouro);
  float op=max(a,ouro)*vivo;
  return mix(cor,half4(half3(liga),1.),half(op));
}`;
export const continuosFogo={[LAMINA]:metal+`
uniform float time;
uniform float2 size;
half4 main(float2 coord){return espada((coord/size-.5)*2.16,time,1.);}
`};
const acender=metal+`
uniform float prog;
uniform float budget;
uniform float fim;
uniform float lado;
half4 main(float2 coord){
  float s=fim>.5?1.-prog:prog;
  return espada((coord/lado-.5)*2.16,prog, smoothstep(0.,1.,s));
}`;
export const fogo={
  'Estouro Flamejante':[1350,estouro],
  'Explosão Ígnea':[1120,explosao],
  [LAMINA]:[880,acender],
  'Mãos Flamejantes':[1620,maos]
};

function arma(p,d){
  const r=p.r||d/2,lado=2.16*r;
  return {lado,tok:p.id,position:{x:p.x+1.04*r-lado/2,y:p.y-.06*r-lado/2}};
}
export function persistirFogo(out,id,p,d){
  if(!p?.id)return;
  const {lado,tok,position}=arma(p,d);
  out.push({id:id+':fogo',tok,tipo:'aura',sksl:LAMINA,uni:[],w:lado,...position,z:1});
}
export function janelasFogo(e,p,d,cel,area){
  const [ms,shader]=fogo[e.n];
  if(e.n===LAMINA){
    if(!p?.id)return [];
    const j=arma(p,d),fim=!!e.encerrarFogo;
    return [{...j,shader,ms:fim?610:ms,uni:{lado:j.lado,fim:Number(fim)}}];
  }
  if(!area||!cel.length||e.encerrarFogo)return [];
  const xs=cel.map(c=>c[0]),ys=cel.map(c=>c[1]);
  const x=Math.min(...xs),y=Math.min(...ys);
  const lado=d*Math.max(Math.max(...xs)-x+1,Math.max(...ys)-y+1);
  const corpo=area.blk?area.blk.n/2:0;
  const [ox,oy]=area.o||[area.blk.x+corpo,area.blk.y+corpo];
  const ang=(area.ang||0)*Math.PI/180;
  const uni={passo:d,alcance:area.R,corpo,origem:{x:ox-x,y:oy-y},eixo:{x:Math.cos(ang),y:Math.sin(ang)}};
  if(shader===maos)uni.envelopes=envelopes(0);
  const mover=shader===maos?(x,t)=>{x.uniforms.find(u=>u.name==='envelopes').value=envelopes(t);}:undefined;
  return [{lado,position:{x:x*d,y:y*d},shader,ms,reserva:shader===maos,uni,mover}];
}
