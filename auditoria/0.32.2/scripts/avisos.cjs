// Conta acessos à lista no SDK de teste e atualizações locais após fechar a cena.
const fs=require('fs');
const e=fs.readFileSync('teste/e2e.cjs','utf8');
const servidor=e.slice(0,e.indexOf('  try {\n    /* 1.')).replace("path.join(__dirname, '..',","path.join(process.cwd(),");
const corpo=`
try{
 const p=await b.newPage({viewport:{width:390,height:820},hasTouch:true});
 p.on('pageerror',e=>erros.push(e.message));
 await p.addInitScript(()=>{let n=322;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)});
 await p.goto(B+'/teste/mesa.html?sel=t1&toque=1');await espera(1600);
 const dados=await p.evaluate(async()=>{
  const E=window.__obr, lista=E.itens, ini=E.locais.length;
  const enviar=async (tipo,data)=>Promise.all(E.ouv['msg:br.almasimpuras/'+tipo].map(fn=>fn({data,connectionId:'x'})));
  let acessos=0;
  Object.defineProperty(E,'itens',{configurable:true,get(){acessos++;return lista}});
  try{
    for(let i=0;i<100;i++)await enviar('efx',{tok:'t1',n:'Ajudante de Terra',mira:true,r:2,alvos:['t2']});
  }finally{Object.defineProperty(E,'itens',{configurable:true,writable:true,value:lista})}
  const novos=E.locais.length-ini;
  await enviar('aviso',{tok:'t1',txt:'Teste'});
  await new Promise(ok=>setTimeout(ok,80));
  const emCurso=E.locais.length>ini;
  await Promise.all(E.ouv.pronta.map(fn=>fn(false)));
  E.locais=[];
  await new Promise(ok=>setTimeout(ok,100));
  const atual=E.atual;
  await new Promise(ok=>setTimeout(ok,1550));
  const tardias=E.atual-atual;
  await Promise.all(E.ouv.pronta.map(fn=>fn(true)));
  await new Promise(ok=>setTimeout(ok,1000));
  return {avisos:100,acessos,novos,emCurso,tardias,retornou:E.locais.length===ini};
 });
 console.log(JSON.stringify({...dados,erros}));
 if(erros.length||dados.novos||!dados.emCurso||!dados.retornou)throw Error('Conferir simulação');
}finally{await b.close();servidor.close();}
});`;
new Function('require','__dirname',servidor+corpo)(require,__dirname);
