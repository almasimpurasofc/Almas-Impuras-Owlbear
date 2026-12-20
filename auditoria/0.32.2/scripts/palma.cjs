// Executar na raiz da extensão com npm run teste nas duas cópias.
// node auditoria/0.32.2/scripts/palma.cjs /caminho/backup /caminho/candidata
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const pastas=process.argv.slice(2,4).map(d=>path.resolve(d,'teste-dist'));
assert.equal(pastas.length,2);
const tipos={'.js':'text/javascript','.html':'text/html','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp'};
const trace=process.env.PALMA_TRACE==='1';
const pausa=ms=>new Promise(ok=>setTimeout(ok,ms));
async function medir(versao,grupo,cpu){
 const raiz=pastas[versao];
 const srv=http.createServer((q,r)=>{
   const f=path.resolve(raiz,'.'+new URL(q.url,'http://localhost').pathname);
   if(!f.startsWith(raiz+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){r.writeHead(404);return r.end()}
   r.setHeader('Content-Type',tipos[path.extname(f)]||'application/octet-stream');
   fs.createReadStream(f).pipe(r);
 });
 await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await b.newPage({viewport:{width:390,height:820},hasTouch:true});
  const erros=[];
  page.on('pageerror',e=>erros.push(e.message));
  await page.addInitScript(()=>{let n=322;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)});
  await page.goto('http://127.0.0.1:'+srv.address().port+'/teste/mesa.html?sel=t1&toque=1');
  await pausa(1600);
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('HeapProfiler.collectGarbage');
  if(cpu>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
  for(const grau of trace?[2,2,2,2]:(cpu===1?[2,2,1,2,2,2]:[2,1,2,2])){
   const fim=trace?await require('./palma-trace.cjs').iniciar(cdp):null;
   const linha=await page.evaluate(async({grau,trace})=>{
    const E=window.__obr,n='Palma de Thenebris '+(grau===2?'II':'I');
    const locais=E.locais.length,antes=E.atual;
    const t=[],u=[],raf=[],pulso=[];
    let pedido,largura;
    const t0=performance.now(),agora=()=>performance.now()-t0;
    function quadro(){raf.push(agora());pedido=requestAnimationFrame(quadro)}
    quadro();
    const timer=setInterval(()=>pulso.push(agora()),5);
    // Mesma mesa e evento de disparos.cjs, sem redesenho SVG da cena.
    E.ouv.locais=[itens=>{
     if(itens.length<=locais)return;
     const it=itens.find(x=>x.name===n);
     if(!it)return;
     if(trace)performance.mark('quadro-palma');
     t.push(agora());u.push(it.uniforms.find(x=>x.name==='prog').value);largura=it.width;
    }];
    await Promise.all(E.ouv['msg:br.almasimpuras/efx'].map(fn=>fn({data:{n,el:'Trevas',id:'teste',tok:'t1',r:0,mira:true,alvos:['t2'],pontos:[{x:470,y:180}]}})));
    const ms=agora();
    clearInterval(timer);cancelAnimationFrame(pedido);
    const espacos=xs=>xs.slice(1).map((x,i)=>x-xs[i]);
    function simultaneo(xs,a,b){
     let maior=0;
     for(let i=1;i<xs.length;i++)maior=Math.max(maior,Math.min(xs[i],b)-Math.max(xs[i-1],a));
     return maior;
    }
    const intervalos=espacos(t),ordenados=[...intervalos].sort((a,b)=>a-b);
    const picos=[];
    for(let i=0;i<intervalos.length;i++){
      if(intervalos[i]<25&&intervalos[i]!==ordenados.at(-1))continue;
      const a=t[i],b=t[i+1];
      picos.push({quadro:i+1,inicio:a,fim:b,de:u[i],ate:u[i+1],ms:b-a,
        semPulso:simultaneo(pulso,a,b),semRaf:simultaneo(raf,a,b)});
    }
    return {grau,ms,largura,envios:E.atual-antes,residuos:E.locais.length-locais,
      max:ordenados.at(-1),p95:ordenados[Math.floor(.95*ordenados.length)],picos,
      regressao:u.some((x,i)=>i&&x<u[i-1])};
   },{grau,trace});
   if(fim){
    linha.trace=await fim();
    assert.equal(linha.trace.marcas,linha.envios+1);
   }
   assert.ok(linha.envios>0&&linha.max>0&&!linha.residuos&&!linha.regressao);
   console.log(JSON.stringify({grupo,versao,cpu,...linha},(_,v)=>typeof v==='number'?+v.toFixed(4):v));
  }
  assert.deepEqual(erros,[]);
 }finally{await b.close();srv.close()}
}
(async()=>{
 if(trace){await medir(0,1,4);await medir(1,2,4);return}
 for(const [i,v] of [0,1,1,0,1,0,0,1].entries())await medir(v,i+1,i<4?1:4);
})().catch(e=>{console.error(e);process.exitCode=1});
