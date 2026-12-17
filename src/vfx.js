// Biblioteca SkSL. Distâncias em casas, tempo normalizado por efeito.
// Smoothstep recebe bordas crescentes, inclusive em Android.
export const biblioteca=`
float sat(float x){return clamp(x,0.,1.);}
float fase(float t,float a,float b){return sat((t-a)/(b-a));}
float sai(float v){return 1.-(1.-v)*(1.-v)*(1.-v);}
float sino(float x){return sin(3.14159265*sat(x));}
float brilho(float d,float w){float q=d/max(.001,w);return 1./(1.+q*q);}
float fio(float d,float w){return 1.-smoothstep(w*.25,w,abs(d));}
float rastro(float x,float ponta,float comprimento){
  return smoothstep(ponta-comprimento,ponta,x)*(1.-smoothstep(ponta,ponta+.015,x));
}
float corte(float2 p,float h,float curva,float w){
  float y=p.y/max(.001,h);
  return brilho(p.x+curva*y*y,w*(1.-sat(y*y))+.002)*(1.-smoothstep(.65,1.,abs(y)));
}
float onda(float2 p,float r,float w){return brilho(length(p)-r,w);}
float raio(float2 p,float s){
  float tronco=.055*sin(23.*p.x+s)+.028*sin(52.*p.x+3.*s);
  float ramo=tronco+.52*max(0.,p.x-.38);
  return (brilho(p.y-tronco,.012)+.55*brilho(p.y-ramo,.008)*sino(fase(p.x,.38,.81)))*sino(p.x);
}
float estilhaco(float2 p,float w){return 1.-smoothstep(.7,1.,(abs(p.x)+4.*abs(p.y))/w);}
float particulas(float2 p,float u,float limite){
  if(u<=0.||u>=1.||dot(p,p)>1.4)return 0.;
  float v=0.;
  for(int i=0;i<10;i++){
    float j=float(i);
    if(j<limite){
      float a=j*2.4+.67;
      float2 dir=float2(cos(a),sin(a));
      float2 q=float2(dot(p,dir),dot(p,float2(-dir.y,dir.x)));
      q.x-=sai(u)*(.38+.057*j);
      v+=estilhaco(q,.09*(1.-u)+.015);
    }
  }
  return v*sino(u);
}
half4 luz(float halo,float nucleo){
  float3 c=float3(.09,.65,.84)*max(0.,halo)+float3(.88,1.,1.)*max(0.,nucleo);
  c=clamp(c,0.,1.);
  return half4(half3(c),half(max(c.r,max(c.g,c.b))));
}
`;

// Um único item local por lançamento, com orçamento compartilhado por cliente.
const vivos=new Set();
export function limparVfx(){
  for(const v of vivos)v.cancelar();
  vivos.clear();
}
export async function reproduzir(local,item,ms,leve){
  if(vivos.size>=12)vivos.values().next().value.cancelar();
  let fim=false,acordar;
  const tarefa={cancelar(){fim=true;vivos.delete(tarefa);acordar?.();}};
  vivos.add(tarefa);
  const ids=[item.id];
  const proximo=()=>new Promise(resolve=>{
    let raf,timer;
    acordar=()=>{clearTimeout(timer);if(raf!=null)cancelAnimationFrame(raf);acordar=null;resolve();};
    if(!leve&&typeof requestAnimationFrame==='function'){
      raf=requestAnimationFrame(acordar);
      timer=setTimeout(acordar,100);
    }else timer=setTimeout(acordar,leve?66:1000/60);
  });
  try{
    if(vivos.size>6||leve)item.uniforms.find(u=>u.name==='budget').value=3;
    await local.addItems([item]);
    const inicio=performance.now();
    while(!fim){
      await proximo();
      const u=(performance.now()-inicio)/ms;
      if(fim||u>=1)break;
      await local.updateItems(ids,l=>{
        if(!l.length){fim=true;return;}
        l[0].uniforms.find(v=>v.name==='prog').value=u;
      },true);
    }
  }finally{
    vivos.delete(tarefa);
    await local.deleteItems(ids).catch(()=>{});
  }
}
