// Luz 51–53. Núcleo, fios e marcas têm superfícies pequenas independentes.
// O limite usa o próprio contorno da mira, inclusive na emanação de Fado.
import {biblioteca} from './vfx.js';
import {geoToken} from './geometria.js';
import {blocoToken,tokenNaArea} from './areas.js';

const sorte='Espírito da Sorte',fado='Fado',sol='Equinócio',lua='Equinócio lunar';
const base=biblioteca+`
float2 roda(float2 p,float a){
  float c=cos(a),s=sin(a);
  return float2(c*p.x-s*p.y,s*p.x+c*p.y);
}
float estrela(float2 p,float raio){
  float2 q=abs(p)/raio;
  return 1.-smoothstep(.84,1.,q.x+q.y+12.*q.x*q.y);
}
half4 aurora(float halo,float centro,float op,float noite){
  float3 cor=mix(float3(1.,.54,.08),float3(.35,.44,1.),noite);
  float3 ouro=mix(float3(1.,.94,.63),float3(.71,1.,1.),noite);
  float3 c=clamp(halo*cor+centro*ouro,0.,1.)*sat(op);
  return half4(half3(c),half(max(c.x,max(c.y,c.z))));
}
`;
const formas={
  [sorte]:`
    // Da semente ao espírito alado. A figura pousa na altura do ombro.
    p.y+=.36*sino(abrir)+.043*sin(h*3.8);
    float2 q=float2(abs(p.x),p.y);
    float asas=abrir*(.81+.17*cos(13.*h));
    float2 v=roda(q-float2(.035,.035),.48+.31*sin(13.*h));
    float pena=length((v-float2(1.,-.05)*.28*asas)*float2(1.,2.8))-.27*asas;
    float cauda=length((q-float2(.18*asas,.1))*float2(1.,2.25))-.176*asas;
    float cabeca=length(p+float2(0.,.163))-.104*abrir;
    float tunica=abs(p.x)-.057-.26*p.y;
    float corpo=fio(tunica,.08)*fio(p.y-.068,.29);
    float arco=length((p+float2(0.,.343))*float2(1.,3.22))-.151;
    halo=abrir*(.57*brilho(pena,.033)+.51*brilho(cauda,.028)+.34*corpo);
    halo+=.62*brilho(length(p),.24);
    nucleo=1.52*brilho(length(p),.08)*(1.-abrir)+abrir*(.81*brilho(arco,.029)
      +.75*(1.-smoothstep(-.044,.03,cabeca))+.76*corpo+.38*fio(pena,.2));
    nucleo+=estrela(p-float2(.42*sin(2.*h),.31*cos(2.*h)),.087)*abrir;
  `,
  [fado]:`
    // Um trevo de quatro folhas, recortado por nervuras de luz.
    float2 q=abs(roda(p,.098*sin(h*1.9)));
    float2 v=float2(max(q.x,q.y),min(q.x,q.y));
    float2 b=roda(v-float2(.45*abrir,.113*abrir),-.38);
    float petala=length(b*float2(.83,1.22))-.208*abrir;
    float veia=abs(v.y-.29*(v.x-.17*abrir));
    halo=brilho(petala,.067)+.17*fio(petala,.27)+.27*brilho(r,.26);
    nucleo=brilho(petala,.017)+.84*brilho(veia,.017)*fio(r-.43*abrir,.236*abrir+.01);
    nucleo+=estrela(p,.28)+.72*brilho(r-.79*abrir,.012)*fio(v.y,.12);
  `,
  [sol]:`
    float a=atan(p.y,p.x+.00001)+.16*h;
    float ponta=abs(fract(1.9098593*a)-.5);
    float coroa=r-.41*abrir;
    float raios=fio(ponta,.19)*fio(coroa-.112,.29);
    halo=.92*brilho(coroa,.075)+.62*raios+.39*brilho(r,.37);
    nucleo=1.28*brilho(coroa,.024)+.84*brilho(coroa+.079,.012);
    nucleo+=fio(ponta,.03)*fio(coroa-.214,.28)+.9*estrela(roda(p,h*.42),.32);
    nucleo+=.83*brilho(r-.72*abrir,.016)*fio(ponta-.5,.12);
  `,
  [lua]:`
    noite=1.;
    float2 q=roda(p,.39+1.9*(1.-abrir)+.11*sin(h*2.1));
    float d=r-.493*abrir;
    float sombra=length(q-float2(.245,-.11)*abrir)-.465*abrir;
    float lua=max(d,-sombra);
    halo=.68*brilho(lua,.067)+.33*brilho(r-.59*abrir,.016);
    nucleo=.85*brilho(lua,.019)+.62*(1.-smoothstep(-.09,.006,lua));
    nucleo+=estrela(q-float2(.22,-.206)*abrir,.153)*pulso;
    float2 satelite=roda(q,h*.64);
    nucleo+=estrela(abs(satelite)-float2(.52,.39)*abrir,.092);
  `,
  fioSorte:`
    // Uma fita horizontal e uma vertical, sem pintar o interior da área.
    float2 q=abs(p);
    float longo=max(q.x,q.y),lateral=min(q.x,q.y);
    float frente=smoothstep(longo,longo+.09,1.09*abrir);
    float linha=lateral-.009-.022*sin(9.*longo-3.*h);
    halo=.37*brilho(linha,.023)*frente;
    nucleo=(.42*brilho(linha,.004)+.83*estrela(float2(fract(3.*longo-.44*h)-.5,lateral),.061))*frente;
  `,
  sorteAlvo:`
    float2 q=roda(p,.21*sin(2.*h));
    halo=brilho(r,.29)+.34*brilho(r-.43,.04);
    nucleo=1.21*estrela(q,.79)*pulso+.51*estrela(roda(q,.7854),.46);
  `,
  luaAlvo:`
    noite=1.;
    float d=max(r-.49,.476-length(p-float2(.264,-.12)));
    halo=brilho(d,.106);
    nucleo=.92*fio(d,.134)+estrela(p-float2(.29,-.17),.24)*pulso;
  `
};
export const continuosLuz={},luz={};
const inicio={};
for(const [nome,forma] of Object.entries(formas)){
  function programa(ativo){
    return base+(ativo?`uniform float time;
uniform float2 size;`:`uniform float prog;
uniform float budget;
uniform float fim;
uniform float2 dimensao;`)+`
half4 main(float2 coord){
  float2 p=(coord/${ativo?'size':'dimensao'}-.5)*2.;
  ${nome==='fioSorte'?`float2 tam=${ativo?'size':'dimensao'};p*=tam/max(tam.x,tam.y);`:''}
  float r=length(p);
  ${ativo?'float abrir=1.,op=.87,h=time;':`
    float faseLuz=fim>.5?1.-prog:prog;
    float abrir=smoothstep(0.,.89,faseLuz),op=smoothstep(0.,.32,faseLuz);
    float h=fim>.5?prog:prog-1.;`}
  float halo=0.,nucleo=0.,noite=0.,pulso=.84+.16*cos(3.1*h);
  ${forma}
  ${nome==='fioSorte'?'op*=1.-smoothstep(.035,.053,min(abs(p.x),abs(p.y)));':'op*=1.-smoothstep(.81,1.,r);'}
  return aurora(halo,nucleo,op*pulso,noite);
}`;
  }
  continuosLuz[nome]=programa(true);
  inicio[nome]=programa(false);
}
for(const n of [fado,sol,sorte])luz[n]=n===fado?1480:n===sol?1540:1190;

function geometria(e,{de,destinos,area},d){
  const p=destinos[0];
  if(!p)return [];
  function parte(nome,c,lado,altura=lado){
    return {nome,tok:c.id,lado,altura,position:{x:c.x-lado/2,y:c.y-altura/2}};
  }
  if(e.n===sorte){
    const r=p.r||d/2;
    return [parte(sorte,{...p,x:p.x+.78*r,y:p.y-.85*r},1.64*r)];
  }
  if(!area)return [];
  if(e.n===sol)return [parte(e.fase==='Noite'?lua:sol,p,Math.min(2.92,2*area.R)*d)];
  const tam=(area.blk.n+2*area.R)*d;
  return [parte(fado,de,2.49*d),parte('fioSorte',de,tam,.106*tam),parte('fioSorte',de,.106*tam,tam)];
}

export function janelasLuz(e,mira,d){
  const fim=!!e.encerrarLuz;
  return geometria(e,mira,d).map(j=>({...j,ms:fim?730:luz[e.n],shader:inicio[j.nome],
    uni:{fim:Number(fim),dimensao:{x:j.lado,y:j.altura}}}));
}

export function persistirLuz(out,id,e,mira,d,visiveis,formando){
  function ativo(chave,j){
    out.push({id:id+':luz:'+chave,tok:j.tok,tipo:'aura',sksl:j.nome,w:j.lado,h:j.altura,
      ...j.position,uni:[],z:1,camada:j.camada||(mira.area?'DRAWING':'ATTACHMENT')});
  }
  if(!formando)geometria(e,mira,d).forEach((j,i)=>ativo(i,j));
  if(!mira.area||!e.alvos?.length)return;
  const casas=new Set(mira.cel.map(c=>c.join(',')));
  for(const alvo of new Set(e.alvos.slice(0,3))){
    const token=visiveis.get(alvo);
    if(!token||!tokenNaArea(casas,blocoToken(token,d)))continue;
    const {cx,cy,r}=geoToken(token,d),w=d*.52;
    ativo(alvo,{nome:e.fase==='Noite'?'luaAlvo':'sorteAlvo',tok:alvo,lado:w,altura:w,camada:'ATTACHMENT',
      position:{x:cx+.68*r-w/2,y:cy-.72*r-w/2}});
  }
}
