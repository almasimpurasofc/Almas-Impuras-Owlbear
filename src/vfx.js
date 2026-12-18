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

// Um relógio por cliente. O SDK aceita os próprios itens locais como base
// para os patches, evitando buscar o shader inteiro a cada quadro.
const vivos=new Set(), filas=new Map();
const passo=1000/60;
function agendar(fila){
  if(fila.ocupada||fila.timer!=null||!fila.itens.size)return;
  const espera=Math.min(...Array.from(fila.itens,v=>v.proximo))-performance.now();
  const raf=typeof requestAnimationFrame==='function'&&espera<=passo+1;
  const tocar=()=>quadro(fila);
  if(raf)fila.raf=requestAnimationFrame(tocar);
  // O iframe de fundo do Owlbear pode nunca receber requestAnimationFrame.
  fila.timer=setTimeout(tocar,raf?Math.max(espera+2,4):Math.max(espera,1));
}
function desarmar(fila){
  if(fila.raf!=null)cancelAnimationFrame(fila.raf);
  clearTimeout(fila.timer);
  fila.timer=fila.raf=null;
}
async function quadro(fila){
  desarmar(fila);
  fila.ocupada=true;
  const agora=performance.now(), lote=new Map();
  for(const v of fila.itens){
    v.u=(agora-v.inicio)/v.ms;
    if(v.u>=1){v.encerrar();continue;}
    if(agora+1<v.proximo)continue;
    // Preserva a cadência em telas de 60/90/120 Hz sem repor quadros perdidos.
    v.proximo+=v.passo;
    if(v.proximo<=agora)v.proximo=agora+v.passo;
    lote.set(v.item.id,v);
  }
  try{
    if(lote.size){
      const base=Array.from(lote.values(),v=>v.item);
      await fila.local.updateItems(base,itens=>{
        for(const x of itens){
          const v=lote.get(x.id);
          if(!v||!vivos.has(v))continue;
          for(const u of x.uniforms){
            if(u.name==='prog')u.value=v.u;
            if(u.name==='budget')u.value=v.leve||vivos.size>6?3:10;
          }
          v.mover?.(x,v.u);
        }
      },true);
    }
  }catch(erro){
    for(const v of lote.values())v.encerrar(erro);
  }finally{
    fila.ocupada=false;
    agendar(fila);
  }
}
export function limparVfx(){
  for(const v of vivos)v.encerrar();
}
export async function reproduzir(local,item,ms,leve,mover,sinal){
  if(vivos.size>=12)vivos.values().next().value.encerrar();
  let concluir;
  const fim=new Promise(resolve=>{concluir=resolve;});
  const v={item,ms,leve,mover,passo:leve?1000/30:passo,encerrar(erro){
    if(!vivos.delete(v))return;
    const fila=filas.get(local);
    if(fila?.itens.delete(v)&&!fila.itens.size){
      desarmar(fila);
      filas.delete(local);
    }
    concluir(erro);
  }};
  vivos.add(v);
  const cancelar=()=>v.encerrar();
  sinal?.addEventListener('abort',cancelar,{once:true});
  try{
    await local.addItems([item]);
    if(!vivos.has(v))return;
    let fila=filas.get(local);
    if(!fila){
      fila={local,itens:new Set()};
      filas.set(local,fila);
    }
    v.inicio=performance.now();
    v.proximo=v.inicio+v.passo;
    fila.itens.add(v);
    // Uma magia rápida pode chegar durante a espera do modo econômico.
    if(fila.raf==null&&fila.timer!=null&&!leve)desarmar(fila);
    agendar(fila);
    const erro=await fim;
    if(erro)throw erro;
  }finally{
    sinal?.removeEventListener('abort',cancelar);
    v.encerrar();
    await local.deleteItems([item.id]).catch(()=>{});
  }
}
