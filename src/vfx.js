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
let cenaVfx=0;
const passo=1000/60;
function menorPrazo(itens){
  let prazo=Infinity;
  for(const v of itens)prazo=Math.min(prazo,v.proximo);
  return prazo;
}
function temReserva(itens){
  for(const v of itens)if(v.reserva)return true;
  return false;
}
// Alguns celulares suspendem tanto o rAF como os timers encadeados do
// iframe. Um pulso independente pode acordar a MESMA fila se ela atrasar.
function proteger(fila){
  if(fila.pulso || typeof Worker==='undefined')return;
  try{
    const pulso=new Worker(new URL('./pulso-vfx.js',import.meta.url));
    fila.pulso=pulso;
    function armar(){
      if(fila.pulso!==pulso)return;
      const prazo=menorPrazo(fila.itens);
      pulso.postMessage(Math.max(passo,prazo-performance.now()+2));
    }
    pulso.onmessage=()=>{
      if(fila.pulso!==pulso)return;
      if(!fila.ocupada)for(const v of fila.itens){
        if(v.proximo<=performance.now()){quadro(fila);break;}
      }
      armar();
    };
    pulso.onerror=()=>{
      if(fila.pulso===pulso)fila.pulso=null;
      pulso.terminate();
    };
    armar();
  }catch{
    fila.pulso?.terminate();
    fila.pulso=null; // Permanecem o rAF e o timer normais.
  }
}
function agendar(fila){
  if(fila.ocupada||fila.timer!=null||!fila.itens.size)return;
  const espera=menorPrazo(fila.itens)-performance.now();
  // Se o SDK devolveu o lote depois do prazo, já podemos enviar a fase
  // atual. Esperar outro rAF aqui ampliaria a pausa no quadro mais caro.
  if(espera<=0)return void quadro(fila);
  const raf=typeof requestAnimationFrame==='function'&&espera<=passo+1;
  const tocar=()=>{if(!fila.ocupada&&fila.itens.size)quadro(fila);};
  if(raf)fila.raf=requestAnimationFrame(tocar);
  // O iframe de fundo do Owlbear pode nunca receber requestAnimationFrame.
  fila.timer=setTimeout(tocar,raf?Math.max(espera+2,4):Math.max(espera,1));
}
function desarmar(fila){
  if(fila.raf!=null)cancelAnimationFrame(fila.raf);
  clearTimeout(fila.timer);
  fila.timer=fila.raf=null;
}
// Uma resposta atrasada do SDK também bloqueia o pulso de reserva.
// Amortecer o salto ao retomar, sem enfileirar quadros. Só o tempo
// perdido em pausas acima de três quadros recebe compensação, limitada
// a 180 ms por disparo. Uma aba suspensa por muito tempo expira normalmente.
function progresso(v,agora){
  const real=agora-v.inicio;
  if(!v.reserva)return real/v.ms;
  const delta=agora-v.ultimo;
  v.ultimo=agora;
  const limite=Math.max(50,v.passo*2);
  if(delta>limite)v.atraso=Math.min(180,v.atraso+delta-limite);
  else v.atraso=Math.max(0,v.atraso-delta*.2);
  return (real-v.atraso)/v.ms;
}
async function quadro(fila){
  desarmar(fila);
  fila.ocupada=true;
  // Uso exclusivo até o SDK concluir o quadro. Os itens enviados continuam independentes.
  const agora=performance.now(), lote=fila.lote;
  for(const v of fila.itens){
    const tempo=progresso(v,agora);
    if(tempo>=1){v.encerrar(undefined,true);continue;}
    if(agora+1<v.proximo)continue;
    // Preserva a cadência em telas de 60/90/120 Hz sem repor quadros perdidos.
    v.proximo+=v.passo;
    if(v.proximo<=agora)v.proximo=agora+v.passo;
    const u=v.fase?v.fase(tempo):tempo;
    if(u===v.u)continue;
    v.u=u;
    lote.set(v.item.id,v);
  }
  try{
    if(lote.size){
      const base=Array.from(lote.values(),v=>v.item);
      await fila.local.updateItems(base,itens=>{
        for(const x of itens){
          const v=lote.get(x.id);
          if(!v||!vivos.has(v))continue;
          // O SDK compara cada propriedade editada. Entregar os parâmetros
          // de uma vez evita percorrer objetos intermediários do Immer.
          const budget=v.leve||vivos.size>6?3:10;
          // Trajetórias podem editar origem, destino e envelopes. Copiar os parâmetros nesses casos.
          x.uniforms=v.item.uniforms.map(u=>u.name==='prog'?{name:u.name,value:v.u}:
            u.name==='budget'?{name:u.name,value:budget}:v.mover?{...u}:u);
          v.mover?.(x,v.u);
        }
      },true);
    }
  }catch(erro){
    for(const v of lote.values())v.encerrar(erro);
  }finally{
    lote.clear();
    fila.ocupada=false;
    agendar(fila);
  }
}
export function limparVfx(){
  cenaVfx++;
  for(const v of vivos)v.encerrar();
}
export function reproduzir(local,item,ms,leve,mover,sinal,reserva=false){
  return reproduzirLote(local,[{item,mover,reserva}],ms,leve,sinal);
}

// Um disparo com vários projéteis entra e sai em lote. Todos partem do
// mesmo instante, inclusive quando o SDK demora para criar os desenhos.
export async function reproduzirLote(local,partes,ms,leve,sinal,sustentar){
  if(!partes.length||sinal?.aborted)return;
  if(partes.length>12)throw Error('Limite de 12 desenhos simultâneos.');
  while(vivos.size+partes.length>12)vivos.values().next().value.encerrar();
  const cena=cenaVfx;
  let concluir,encerrou=false;
  const fim=new Promise(resolve=>{concluir=resolve;});
  const grupo=partes.map(({item,mover,fase,reserva})=>({item,mover,fase,reserva,ms,leve,passo:leve?1000/30:passo,encerrar}));
  function encerrar(erro,completo=false){
    if(encerrou)return;
    encerrou=true;
    const fila=filas.get(local);
    for(const v of grupo){
      vivos.delete(v);
      fila?.itens.delete(v);
    }
    if(fila?.pulso&&!temReserva(fila.itens)){
      fila.pulso.terminate();
      fila.pulso=null;
    }
    if(fila&&!fila.itens.size){
      desarmar(fila);
      filas.delete(local);
    }
    concluir({erro,completo});
  }
  for(const v of grupo)vivos.add(v);
  const cancelar=()=>encerrar();
  sinal?.addEventListener('abort',cancelar,{once:true});
  try{
    await local.addItems(grupo.map(v=>v.item));
    if(encerrou)return;
    let fila=filas.get(local);
    if(!fila){
      fila={local,itens:new Set(),lote:new Map()};
      filas.set(local,fila);
    }
    const inicio=performance.now();
    for(const v of grupo){
      v.inicio=v.ultimo=inicio;
      v.atraso=0;
      v.proximo=inicio+v.passo;
      fila.itens.add(v);
    }
    if(grupo.some(v=>v.reserva))proteger(fila);
    // Uma magia rápida pode chegar durante a espera do modo econômico.
    if(fila.raf==null&&fila.timer!=null&&!leve)desarmar(fila);
    agendar(fila);
    const {erro,completo}=await fim;
    if(erro)throw erro;
    // Não apagar o último quadro enquanto a fase contínua ainda está
    // esperando seu addItems. Cancelar/limpar nunca reinicia uma magia.
    if(completo&&sustentar&&!sinal?.aborted)await sustentar();
  }finally{
    sinal?.removeEventListener('abort',cancelar);
    encerrar();
    const ids=grupo.map(v=>v.item.id);
    try{await local.deleteItems(ids);}
    catch{
      // Somente desenhos efêmeros locais. Nunca repetir disparo, débito ou escrita da cena.
      if(cena===cenaVfx&&local.getItems)try{
        const presentes=await local.getItems(ids);
        if(cena===cenaVfx){
          const restos=presentes.filter(x=>x.type==='EFFECT'&&grupo.some(({item})=>
            item.id===x.id&&item.type===x.type&&item.name===x.name&&item.sksl===x.sksl));
          if(restos.length)await local.deleteItems(restos.map(x=>x.id));
        }
      }catch(erro){console.warn(erro);}
    }
  }
}
