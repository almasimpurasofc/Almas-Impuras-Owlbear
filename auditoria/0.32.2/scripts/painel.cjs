// Reutiliza o servidor e a mira dos próprios testes. Executar depois de npm run teste.
const fs=require('fs');
const e=fs.readFileSync('teste/e2e.cjs','utf8');
const trecho=(a,b)=>e.slice(e.indexOf(a),e.indexOf(b,e.indexOf(a)));
const servidor=e.slice(0,e.indexOf('  try {\n    /* 1.')).replace("path.join(__dirname, '..',","path.join(process.cwd(),");
if(!servidor.endsWith('\n')||servidor.length>5000)throw Error('Confira o início de teste/e2e.cjs');
const corpo=`
try{
 const p=await b.newPage({viewport:{width:390,height:820},hasTouch:true,deviceScaleFactor:1});
 p.on('pageerror',e=>erros.push(e.message));
 p.setDefaultTimeout(6500);
 await p.addInitScript(()=>{let n=322;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)});
 await p.goto(B+'/teste/mesa.html?sel=t1&toque=1');await espera(1400);
 const m=p.frameLocator('#menu'),modal=p.frameLocator('#modal');
 const foto=async(k,n)=>{await espera(420);await k.screenshot({path:process.argv[2]+'/painel/'+n+'.png',animations:'disabled'})};
 await foto(p.locator('#menu'),'menu');
 await m.locator('[data-a=avancado]').click();
 await modal.locator('[data-a=fechar]').waitFor();
 await foto(p.locator('#modal'),'secoes');
 console.log(await modal.locator('details[data-sec]').evaluateAll(l=>l.map(x=>x.dataset.sec)));
 await modal.locator('[data-a=fechar]').click();
 await m.locator('[data-a=mods]').click();
 await modal.locator('.modificadores').waitFor();
 await foto(p.locator('#modal'),'modificadores');
 await modal.locator('[data-a=fechar]').click();
 ${trecho('    const tocar=async i=>','    const fimMira=')}
 await p.evaluate(()=>Object.assign(window.__obr.itens[0].metadata['br.almasimpuras/ficha'],{pm:14,pmm:14,app:{foco:['Estouro Flamejante']},mana:['Terra']}));
 await iniciar('Estouro Flamejante');await abrirGasto();
 await foto(p.locator('#miraTeste'),'mana');
 await custoUI.locator('#total').fill('15');await foto(p.locator('#miraTeste'),'bloqueio');
 if(erros.length)throw Error(erros.join(', '));
}finally{await b.close();servidor.close();}
});`;
new Function('require','__dirname',servidor+corpo)(require,__dirname);
