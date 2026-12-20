// Usa a cena de teste original (24 tokens). Nenhuma leitura da conta real.
const fs=require('fs'),assert=require('node:assert/strict');
let s=fs.readFileSync('teste/carga.cjs','utf8');
function inserir(a,b){assert.ok(s.includes(a),a);s=s.replace(a,b)}
inserir("path.join(__dirname, '..',","path.join(process.cwd(),");
inserir('const dados=await p.evaluate',`
    const insp=await p.context().newCDPSession(p);
    const heap=async()=>{await insp.send('HeapProfiler.collectGarbage');return (await insp.send('Runtime.getHeapUsage')).usedSize};
    const dados=await p.evaluate`);
inserir('const total=E.locais.length',`
      const inicioJ=performance.now(), tempos=[];
      let ativo=true;
      function marca(t){if(ativo){tempos.push(t);requestAnimationFrame(marca)}}
      requestAnimationFrame(marca);
      const total=E.locais.length`);
inserir('const fim=E.locais.filter',`
      ativo=false;
      const intervalos=tempos.slice(1).map((x,i)=>x-tempos[i]).sort((a,b)=>a-b);
      const hz=1000*intervalos.length/(tempos.at(-1)-tempos[0]);
      const janela=performance.now()-inicioJ;
      const fim=E.locais.filter`);
inserir('return {total,parado,itens,volume,envios:E.atual-ini};',
 'return {total,parado,itens,volume,envios:E.atual-ini,janela,hz,p95:intervalos[Math.floor(.95*intervalos.length)],max:intervalos.at(-1)};');
inserir('console.log(JSON.stringify({cpu,...dados}));',`
    dados.heapAntes=await heap();
    const stress=await p.evaluate(async()=>{
      const E=window.__obr,k='br.almasimpuras/ficha';
      E.ouv.locais=[];let eventos=0;
      E.ouv.itens.push(()=>eventos++);
      const envios=E.atual,mensagens=E.msgs.length;
      const menu=document.querySelector('#menu').contentDocument;
      const delay=ms=>new Promise(r=>setTimeout(r,ms));
      const f=()=>E.itens[0].metadata[k];
      const inicial=f().pm;let ok=true;
      for(let i=0;i<10;i++){
        menu.querySelector('[data-a=gasta]').click();await delay(120);
        ok=ok&&f().pm===inicial-1;
        menu.querySelector('[data-a=recupera]').click();await delay(120);
        ok=ok&&f().pm===inicial;
      }
      await delay(1100);
      return {ok,eventos,mensagens:E.msgs.length-mensagens,envios:E.atual-envios,pm:f().pm};
    });
    dados.heapDepois=await heap();
    console.log(JSON.stringify({cpu,...dados,stress}));
    if(!stress.ok)throw Error('Saldo incorreto');
`);
new Function('require','__dirname','process',s)(require,__dirname,process);
