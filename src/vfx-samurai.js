// Um efeito local por participante visível. A abertura usa o relógio comum,
// a sustentação usa apenas o tempo da GPU. Coordenadas em raios da superfície.
import { biblioteca } from './vfx.js';
import { POSTURAS } from './samurai.js';

const estilos={
  'Kettō':['1.,.19,.12',`
    // Dois gumes com guarda e punho. Selo acima do retrato depois do choque.
    float2 q=(p+float2(0.,.79*repouso))/(1.-.73*repouso);
    float2 b=float2(abs(q.x),q.y);
    float x=(b.x+b.y)*.7071, y=(b.x-b.y)*.7071;
    float tinta=0.;
    for(int i=0;i<2;i++){
      float a=(i==0?x:-y), l=(i==0?y:-x);
      float fioX=a+.045*l*l;
      tinta+=fio(fioX,.055)*smoothstep(-.66,-.6,l)*(1.-smoothstep(.46,.72,l))
        +fio(l+.31,.05)*(1.-smoothstep(.12,.19,abs(a)));
    }
    v=tinta+.38*onda(q,.69+.03*sin(t*3.),.022);
    core=.74*tinta;`],
  [POSTURAS[0]]:['1.,.61,.22',`
    // Oito placas facetadas que se assentam em torno do token.
    float a=mod(ang+.3927,.7854)-.3927;
    float2 q=r*float2(cos(a),sin(a));
    float d=max(abs(q.x-.741-.012*sin(2.*t))-.046,abs(q.y)+.62*abs(q.x-.74)-.245);
    v=.47*(1.-smoothstep(-.01,.01,d))+brilho(d,.012);
    core=.62*fio(d,.012)*smoothstep(.73,.79,q.x);`],
  [POSTURAS[1]]:['1.,.21,.035',`
    // Línguas montantes nas laterais.
    float x=abs(p.x)+.028*sin(14.*p.y+7.*t);
    float h=sino(fase(p.y,-.65,.49));
    float f=h*(.072+.046*sin(31.*x+5.*p.y+8.*t));
    v=h*(1.-smoothstep(f,f+.035,abs(x-.76+.31*p.y*p.y)));
    core=h*brilho(x-.72+.31*p.y*p.y,.025);
    v+=.53*brilho(fract(11.*x)-.5,.05)*sino(fase(x,.62,.9))*fio(p.y+.72*fract(t*.62+x*5.),.052);`],
  [POSTURAS[2]]:['.36,1.,.76',`
    // Três correntes com pontas afiladas e órbitas desencontradas.
    float h=fract((ang+2.2*t)*.477465);
    v=sino(h)*brilho(r-.68-.17*h,.025);
    core=.88*h*sino(h)*brilho(r-.73-.11*h,.012)+.44*brilho(r-.74+.074*sin(ang*2.-t*3.),.008);`],
  [POSTURAS[3]]:['.57,.31,1.',`
    // Descargas laterais quebradas e bifurcadas, com pausa entre pulsos.
    float2 q=float2(p.y+.5,abs(p.x)-.75+.31*p.y*p.y);
    float pulso=pow(.5+.5*cos(5.*t),4.);
    v=raio(q,2.*t+pulso*3.)*(.72+pulso);
    core=v*.84;
    v+=.55*brilho(q.y,.053)*sino(q.x);`],
  [POSTURAS[4]]:['.09,.54,1.',`
    // Ondas em contrafase com espuma nas cristas.
    float a=ang*4.+2.6*t;
    float h=.745+.052*sin(a)+.021*sin(2.*a);
    v=.76*brilho(r-h,.053)+.56*brilho(r-.74+.048*sin(3.*ang-2.*t),.025);
    core=brilho(r-h-.021,.014)*(.59+.4*cos(a));
    v+=brilho(r-h-.075,.021)*pow(.5+.5*cos(ang*12.+2.6*t),12.);`]
};

function programa([cor,forma],ativo){
  return biblioteca+(ativo?'uniform float time; uniform float2 size;':
    'uniform float prog; uniform float lado; uniform float budget;')+`
  half4 main(float2 coord){
    float2 p=(coord/${ativo?'size':'lado'}-.5)*2.;
    ${ativo?'float repouso=1., t=time, op=.92;':`
    float repouso=0.,t=prog*1.25,op=sino(prog);
    float abrir=sai(fase(prog,.18,.59));
    p/=.66-.16*sino(fase(prog,0.,.18))+.42*abrir;
    `}
    float r=length(p);
    if(r>1.26)return half4(0.);
    float ang=atan(p.y,p.x+.00001);
    float v=0.,core=0.;
    ${forma}
    ${ativo?'':`
    float choque=fase(prog,.28,1.);
    v+=onda(p,.38+.54*sai(choque),.024)*sino(choque);
    core+=particulas(p,choque,budget);`}
    float3 rgb=clamp(float3(${cor})*v+float3(.88,.93,1.)*core,0.,1.)*op;
    return half4(half3(rgb),half(max(rgb.r,max(rgb.g,rgb.b))));
  }`;
}
export const ehSamurai=n=>Object.hasOwn(estilos,n);
const programas=ativo=>Object.fromEntries(Object.entries(estilos).map(([n,e])=>[n,programa(e,ativo)]));
export const continuosSamurai=programas(true);
const inicio=programas(false);

export function janelasSamurai(e,{de,destinos}){
  const pontos=e.n==='Kettō'?[de,...destinos.filter(p=>p.id&&p.id!==de.id).slice(0,1)]:[de];
  return pontos.map(p=>{
    const lado=3.22*p.r;
    return {tok:p.id,lado,position:{x:p.x-lado/2,y:p.y-lado/2},uni:{lado},shader:inicio[e.n],ms:860};
  });
}
export function persistirSamurai(out,id,e,mira){
  for(const j of janelasSamurai(e,mira))
    out.push({id:id+':'+j.tok,tok:j.tok,tipo:'aura',sksl:e.n,uni:[],...j.position,w:j.lado,z:1,camada:'ATTACHMENT'});
}
