// Fogo 24–27. As áreas em vfx-vetores.js usam a
// mesma grade e a mesma saída do conjurador que a mira em areas.js.
export const LAMINA='Lâmina de Fogo';
// Um único desenho estreito na lateral. A fase sustentada lê o tempo
// do próprio Owlbear, sem quadros enviados pela extensão.
const metal=`
float ondula(float x){
  float v=4.*abs(fract(x)-.5)-1.;
  return v*(1.5-.5*v*v);
}
half4 espada(float2 p,float t,float nivel){
  float y=dot(p,float2(.38,-.925))+.53;
  float x=dot(p,float2(.925,.38));
  float limite=nivel*2.-.38;
  if(abs(x)>.39||y<-.37||y>limite||y>1.48)return half4(0.);
  float vivo=1.-smoothstep(limite-.2,limite,y);
  float a=max(max(abs(x)-.066,abs(x)+.34*(y-1.09)),-y);
  float cabo=max(abs(x)-.043,abs(y+.19)-.16);
  float guarda=max(abs(x)-.221,abs(y-.84*x*x)-.035);
  float metal=min(a,min(cabo,guarda));
  if(metal<.005){
    float luz=step(0.,x)*step(a,min(cabo,guarda));
    float op=vivo*(1.-smoothstep(-.009,.005,metal)*step(y,0.));
    return half4(half3(1.,.61+.39*luz,.14+.74*luz)*half(op),half(op));
  }
  float d=abs(x-.052*ondula(1.59*y-.955*t)-.04*ondula(3.34*y-1.43*t));
  float w=.215+.07*ondula(2.07*y-1.11*t+x);
  float h=(1.-smoothstep(.86,1.47,y))*smoothstep(-.37,.12,y);
  float fogo=(1.-smoothstep(.04,w+.10,d))*h;
  float u=fract(.64*t);
  float brasa=abs(x-.24+.069*ondula(1.11*u))*33.+abs(y-.27-u)*12.;
  fogo=max(fogo,(1.-smoothstep(.44,1.2,brasa))*4.*u*(1.-u));
  float op=vivo*smoothstep(0.,.55,fogo);
  return half4(half3(1.,.035+.72*fogo*fogo,.014+.13*fogo)*half(op),half(op));
}`;
export const continuosFogo={[LAMINA]:metal+`
uniform float time;
uniform float2 size;
half4 main(float2 coord){return espada((coord/size-.5)*float2(1.54,2.16),time,1.);}
`};
const acender=metal+`
uniform float prog;
uniform float budget;
uniform float fim;
uniform float lado;
half4 main(float2 coord){
  float s=fim>.5?1.-prog:prog;
  return espada((coord/lado-float2(.77/2.16,.5))*2.16,prog, smoothstep(0.,1.,s));
}`;
export const fogo={
  'Estouro Flamejante':[1350,null],
  'Explosão Ígnea':[1120,null],
  [LAMINA]:[880,acender],
  'Mãos Flamejantes':[1620,null]
};

function arma(p,d){
  const r=p.r||d/2,lado=2.16*r;
  const largura=1.54*r;
  return {lado,largura,tok:p.id,position:{x:p.x+1.04*r-largura/2,y:p.y-.06*r-lado/2}};
}
export function persistirFogo(out,id,p,d){
  if(!p?.id)return;
  const {lado,largura,tok,position}=arma(p,d);
  out.push({id:id+':fogo',tok,tipo:'aura',sksl:LAMINA,uni:[],w:largura,altura:lado,...position,z:1});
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
  return [{lado,position:{x:x*d,y:y*d},longo:e.n==='Mãos Flamejantes',ms,
    uni:{passo:d,alcance:area.R,corpo,origem:{x:ox-x,y:oy-y},eixo:{x:Math.cos(ang),y:Math.sin(ang)}}}];
}
