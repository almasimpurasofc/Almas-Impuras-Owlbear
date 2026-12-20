// Confere o HTML do catálogo e buscas por perfil no simulador.
const fs=require('fs');
const e=fs.readFileSync('teste/e2e.cjs','utf8');
const servidor=e.slice(0,e.indexOf('  try {\n    /* 1.')).replace("path.join(__dirname, '..',","path.join(process.cwd(),");
const corpo=`
try{
 for(const papel of ['GM','PLAYER']){
  const p=await b.newPage({viewport:{width:390,height:820},hasTouch:true});
  p.setDefaultTimeout(4000);
  p.on('pageerror',e=>erros.push(e.message));
  await p.goto(B+'/teste/mesa.html?sel=t1&toque=1&papel='+papel);await espera(1300);
  const pop=p.frameLocator('#pop'),menu=p.frameLocator('#menu'),j=p.frameLocator('#modal');
  const hash=async loc=>require('node:crypto').createHash('sha256').update(await loc.innerHTML()).digest('hex');
  await pop.locator('[data-aba=magias]').click();
  await pop.locator('[data-mg="Lanças de Terra"]').first().waitFor();
  const magias=await hash(pop.locator('#magias'));
  await menu.locator('[data-a=avancado]').click();
  await j.locator('[data-ir=bib]').click();
  await j.locator('[data-bab=todos]').click();
  const bib=await hash(j.locator('.efl.bib'));
  const busca=j.locator('.efl.bib').locator('xpath=..').locator('[data-efb]');
  const respostas=[];
  for(const palavra of ['maos','Mãos','Palma de Thenebris']){
    await busca.fill(palavra);
    respostas.push(await j.locator('.efl.bib .efc:not([hidden])').evaluateAll(l=>l.map(x=>x.dataset.k)));
    if(!await busca.evaluate(el=>el===el.ownerDocument.activeElement))throw Error('Foco perdido');
  }
  if(!respostas[0].length||respostas[0].join()!==respostas[1].join()||respostas[2].length!==2)throw Error(JSON.stringify(respostas));
  console.log(JSON.stringify({papel,magias,bib,respostas}));
  await p.close();
 }
 if(erros.length)throw Error(erros[0]);
}finally{await b.close();servidor.close();}
});`;
new Function('require','__dirname',servidor+corpo)(require,__dirname);
