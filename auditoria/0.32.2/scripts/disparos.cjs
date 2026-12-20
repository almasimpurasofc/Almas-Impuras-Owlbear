// Cronometra as mensagens locais no simulador, que não renderiza os pixels SkSL.
const fs=require('fs');
const e=fs.readFileSync('teste/e2e.cjs','utf8');
const servidor=e.slice(0,e.indexOf('  try {\n    /* 1.')).replace("path.join(__dirname, '..',","path.join(process.cwd(),");
const corpo=`
try{
 const p=await b.newPage({viewport:{width:390,height:820},hasTouch:true});
 p.on('pageerror',e=>erros.push(e.message));
 await p.addInitScript(()=>{let n=322;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)});
 await p.goto(B+'/teste/mesa.html?sel=t1&toque=1');await espera(1600);
 const insp=await p.context().newCDPSession(p);
 const heap=async()=>{await insp.send('HeapProfiler.collectGarbage');return (await insp.send('Runtime.getHeapUsage')).usedSize};
 const lista=[['Mãos Flamejantes','Fogo'],['Lanças de Terra','Terra'],['Palma de Thenebris I','Trevas'],['Palma de Thenebris II','Trevas'],['Redirecionar Ataque I','Trevas'],['Redirecionar Ataque II','Trevas']];
 const antes=await heap();
 for(let vez=1;vez<=2;vez++)for(const [n,el] of lista){
 const r=await p.evaluate(async([n,el])=>{
  const E=window.__obr, f=E.ouv['msg:br.almasimpuras/efx'];
  const t=[],locais=E.locais.length,envios=E.atual;
  E.ouv.locais=[itens=>{if(itens.length>locais)t.push(performance.now())}];
  const tempo=performance.now();
  await Promise.all(f.map(fn=>fn({data:{n,el,id:'teste',tok:'t1',r:0,mira:true,alvos:['t2'],pontos:[{x:470,y:180}]}})));
  const dt=performance.now()-tempo;
  const intervalos=t.slice(1).map((x,i)=>x-t[i]).sort((a,b)=>a-b);
  return {n,dt,envios:E.atual-envios,residuos:E.locais.length-locais,amostras:t.length,hz:1000*intervalos.length/(t.at(-1)-t[0]),p95:intervalos[Math.floor(.95*intervalos.length)],max:intervalos.at(-1)};
 },[n,el]);
 console.log(JSON.stringify({vez,...r}));
 if(!r.amostras||r.residuos)throw Error('Rever '+n);
 }
 await espera(600);console.log(JSON.stringify({antes,depois:await heap(),erros}));
 if(erros.length)throw Error(erros[0]);
}finally{await b.close();servidor.close();}
});`;
new Function('require','__dirname',servidor+corpo)(require,__dirname);
