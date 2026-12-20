// Diagnóstico complementar no Chromium. A gravação do trace tem custo próprio.
// Cada marca corresponde à entrega de um desenho do simulador ao cliente local.
const assert=require('node:assert/strict');
exports.iniciar=async cdp=>{
 const eventos=[];
 cdp.on('Tracing.dataCollected',e=>eventos.push(...e.value));
 await cdp.send('Tracing.start',{categories:'devtools.timeline,blink.user_timing,v8,disabled-by-default-devtools.timeline',transferMode:'ReportEvents'});
 return async()=>{
  const fim=new Promise(ok=>cdp.once('Tracing.tracingComplete',ok));
  await cdp.send('Tracing.end');
  await fim;
  const marcas=eventos.filter(t=>t.name==='quadro-palma').sort((a,b)=>a.ts-b.ts);
  assert.ok(marcas.length>100);
  const {pid,tid}=marcas[0];
  const tarefas=eventos.filter(t=>t.pid===pid&&t.tid===tid&&t.dur>0&&t.ph==='X');
  const grandes=[];
  const ms=x=>+(x/1000).toFixed(2);
  for(let i=1;i<marcas.length;i++){
   const a=marcas[i-1].ts,b=marcas[i].ts;
   if(b-a<33000)continue;
   const entre=x=>Math.max(0,Math.min(b,x.ts+x.dur)-Math.max(a,x.ts));
   const lista=tarefas.filter(x=>entre(x)>0);
   const ocupacao=lista.filter(x=>x.name==='RunTask').reduce((s,x)=>s+entre(x),0);
   const maiores=lista.filter(x=>x.name!=='RunTask'&&entre(x)>1000)
     .sort((x,y)=>entre(y)-entre(x)).slice(0,5)
     .map(x=>[x.name,ms(entre(x))]);
   const funcoes=lista.filter(x=>x.name==='FunctionCall'&&entre(x)>=1000).map(x=>{
     const {url,functionName,lineNumber,columnNumber}=x.args?.data||{};
     return {arquivo:url?.split('/').pop(),functionName,lineNumber,columnNumber,
       duracao:ms(x.dur),cpu:x.tdur==null?null:ms(x.tdur)};
   });
   grandes.push({quadro:i,intervalo:ms(b-a),tarefas:ms(ocupacao),maiores,funcoes});
  }
  return {marcas:marcas.length,tarefas:tarefas.filter(e=>e.name==='RunTask').length,grandes};
 };
};
