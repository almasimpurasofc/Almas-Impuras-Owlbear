/* Testes de ponta a ponta na mesa de teste (imitação do Owlbear): npm run e2e
   Monta teste-dist (npm run teste), serve numa porta livre e confere os comportamentos principais.
   Precisa do Playwright com o Chromium (npm i -D playwright && npx playwright install chromium). */
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Instale o Playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2); }

const RAIZ = path.join(__dirname, '..', 'teste-dist');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const servidor = http.createServer((q, r) => {
  const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});

const resultados = [];
const confere = (nome, ok, extra = '') => { resultados.push(ok); console.log(`${ok ? '✓' : '✗'} ${nome}${extra ? ' — ' + extra : ''}`); };
const espera = ms => new Promise(r => setTimeout(r, ms));
const emite = (p, k) => p.evaluate(k => { const E = window.__obr; (E.ouv[k] || []).forEach(f => f(JSON.parse(JSON.stringify(k === 'cena' ? E.cena : E.itens)))); }, k);
const ficha = (p, id) => p.evaluate(id => window.__obr.itens.find(x => x.id === id).metadata['br.almasimpuras/ficha'], id);

servidor.listen(0, async () => {
  const B = `http://localhost:${servidor.address().port}`, b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH }), erros = [];
  const pagina = async (url, vp = { width: 1300, height: 800 }) => { const p = await b.newPage({ viewport: vp, hasTouch: url.startsWith('/iniciativa.html') || url.includes('toque=1') }); p.on('pageerror', e => erros.push(e.message)); await p.goto(B + url); await espera(1300); return p; };
  try {
    /* 1. barras no token */
    let p;
    // Mesmos metadados em dois clientes. O observador não controla t2.
    {
      const mestre=await pagina('/teste/mesa.html?sel=t2');
      const jogador=await pagina('/teste/mesa.html?papel=PLAYER&sel=t2');
      const sinais=p=>p.evaluate(()=>window.__obr.locais.filter(i=>i.id.startsWith('t2:mod:')).map(i=>i.id).sort());
      const replicar=async()=>{
        await jogador.evaluate(f=>window.__obr.itens[1].metadata['br.almasimpuras/ficha']=f,await ficha(mestre,'t2'));
        await emite(jogador,'itens');await espera(380);
      };
      await mestre.frameLocator('#menu').locator('[data-a=mods]').click({timeout:3300});
      const md=mestre.frameLocator('#modal').locator('.modificadores');
      await md.locator('[data-md-anim]').selectOption('forca');
      await md.locator('[data-md-elemento]').selectOption('Luz');
      await md.locator('[data-atalho=ca]').click();await espera(420);
      await md.locator('[data-atalho="-ca"]').click();await espera(420);
      await replicar();
      const a=await sinais(mestre),b=await sinais(jogador);
      confere('aura e setas iguais para mestre e jogador sem controle',a.length===3&&a.join()===b.join()&&!await jogador.frameLocator('#menu').locator('[data-a=mods]').count());
      await mestre.frameLocator('#modal').locator('[data-a=fechar]').click();
      const pop=mestre.frameLocator('#pop');
      await pop.locator('[data-aba=mestre]').click();await espera(250);
      await pop.locator('[data-a=rodada]').click();await espera(420);
      await replicar();
      confere('rodada encerra os desenhos nos dois clientes',!(await sinais(mestre)).length&&!(await sinais(jogador)).length);
      // Registrar cada estado observado, incluindo o intervalo entre excluir
      // uma conjuração local e montar o desenho que permanece na ficha.
      const observarPassagem=p=>p.evaluate(()=>{
        const E=window.__obr;
        const casos=[['Aprimorar Força','forca:trevas',1],['Portal','portas:trevas',2],
          ['Espírito da Sorte','sorte:luz',1],['Lâmina de Fogo','fogo:fogo',1],
          ['Invocar Espírito da Natureza I','inv:natureza',1]];
        E.passagem=casos.map(()=>({iniciou:false,vazios:0,ativos:0}));
        E.observa=locais=>casos.forEach(([nome,id,total],i)=>{
          const a=E.passagem[i], abertos=locais.filter(x=>x.name===nome).length;
          a.ativos=locais.filter(x=>x.id.startsWith('t2:conj:'+id)).length;
          if(abertos===total)a.iniciou=true;
          if(a.iniciou&&a.ativos+abertos<total)a.vazios++;
        });
        E.ouv.locais.push(E.observa);
      });
      await observarPassagem(mestre);await observarPassagem(jogador);
      await mestre.evaluate(()=>window.__obr.itens[1].metadata['br.almasimpuras/ficha'].efx=[
        {n:'Aprimorar Força',id:'forca',alvos:['t1'],r:600},
        {n:'Portal',id:'portas',pontos:[{x:75,y:75},{x:675,y:375}],r:1},
        {n:'Espírito da Sorte',id:'sorte',alvos:['t1'],r:10},
        {n:'Lâmina de Fogo',id:'fogo',alvos:['t2'],r:5},
        {n:'Invocar Espírito da Natureza I',id:'inv',besta:'Mares',mana:'Água',pontos:[{x:225,y:225}],r:600}
      ]);
      await emite(mestre,'itens');await replicar();await espera(2080);
      for(const p of [mestre,jogador]){
        const sinais=await p.evaluate(()=>{
          const E=window.__obr;
          E.ouv.locais=E.ouv.locais.filter(f=>f!==E.observa);
          return E.passagem;
        });
        confere('abertura contínua em Trevas, Luz, Fogo e Natureza para '+(p===mestre?'GM':'jogador'),
          sinais.every((s,i)=>s.iniciou&&!s.vazios&&s.ativos===[1,2,1,1,1][i]),JSON.stringify(sinais));
      }
      await mestre.evaluate(()=>window.__obr.itens[1].metadata['br.almasimpuras/ficha'].efx=[]);
      await emite(mestre,'itens');await replicar();await espera(950);
      for(const p of [mestre,jogador]){
        confere('dispensa do espírito em '+(p===mestre?'GM':'jogador'),await p.evaluate(()=>!window.__obr.locais.some(i=>
          i.id.startsWith('t2:conj:inv:')||i.name==='Invocar Espírito da Natureza I')));
      }
      const terraAtiva=p=>p.evaluate(()=>window.__obr.locais.filter(i=>i.id.startsWith('t2:conj:')&&i.id.endsWith(':terra')).map(i=>[i.id,i.attachedTo,i.uniforms[0].value].join('/')).sort().join());
      await mestre.evaluate(()=>window.__obr.itens[1].metadata['br.almasimpuras/ficha'].efx=[
        {n:'Dança das Lâminas',k:'arma',id:'dan',r:1,laminas:3},
        {n:'Escudo Pétreo',k:'escudo',id:'pet',r:1}
      ]);
      await emite(mestre,'itens');await replicar();await espera(1200);
      const camadas=await terraAtiva(mestre);
      confere('órbita e escudo em dois clientes sem duplicar botão',camadas===await terraAtiva(jogador)&&camadas.includes('dan:terra/t2/3')&&camadas.includes('pet:terra/t2/0')&&!await jogador.frameLocator('#menu').locator('[data-lamina]').count());
      await mestre.evaluate(()=>window.__obr.itens[1].metadata['br.almasimpuras/ficha'].efx[0].laminas=2);
      await emite(mestre,'itens');await replicar();
      confere('saldo compartilhado atualiza a órbita', (await terraAtiva(jogador)).includes('dan:terra/t2/2')&&await terraAtiva(mestre)===await terraAtiva(jogador));
      await pop.locator('[data-a=rodada]').click();await espera(420);await replicar();
      confere('uma rodada encerra escudo e dança nos dois clientes',!await terraAtiva(mestre)&&!await terraAtiva(jogador)&&!await mestre.frameLocator('#menu').locator('[data-lamina]').count());
      const laminaAtiva=p=>p.evaluate(()=>window.__obr.locais.filter(i=>i.id==='t2:conj:lf:fogo'&&i.attachedTo==='t1').length);
      await mestre.evaluate(()=>window.__obr.itens[1].metadata['br.almasimpuras/ficha'].efx=[
        {n:'Lâmina de Fogo',id:'lf',k:'arma',el:'Fogo',r:1,alvos:['t1']}
      ]);
      await emite(mestre,'itens');await replicar();await espera(1190);
      confere('Lâmina de Fogo acompanha o portador uma vez em cada cliente',await laminaAtiva(mestre)===1&&await laminaAtiva(jogador)===1);
      await pop.locator('[data-a=rodada]').click();await espera(420);await replicar();
      confere('o fim da rodada apaga a lâmina em ambos os clientes',!await laminaAtiva(mestre)&&!await laminaAtiva(jogador));
      await espera(750);
      confere('a dissipação da lâmina não deixa resíduos',await jogador.evaluate(()=>!window.__obr.locais.some(i=>i.name==='Lâmina de Fogo')));
      const novos=p=>p.evaluate(()=>{
        const itens=window.__obr.locais;
        return [itens.filter(i=>i.id==='t2:conj:gv:veloz'&&i.attachedTo==='t2').length,
          itens.filter(i=>i.id.startsWith('t2:conj:lv:vento:')&&i.layer==='DRAWING').length].join('/');
      });
      await mestre.evaluate(()=>window.__obr.itens[1].metadata['br.almasimpuras/ficha'].efx=[
        {n:'Golpe Veloz',id:'gv',k:'arma',el:'Eletricidade',r:1,alvos:[]},
        {n:'Lufada de Vento',id:'lv',k:'impacto',el:'Ar',r:1,area:{f:'reta',o:[1,.5],ang:0,R:4,W:2}}
      ]);
      await emite(mestre,'itens');await replicar();await espera(1050);
      confere('um Golpe Veloz e oito casas da Lufada em ambos os clientes',await novos(mestre)==='1/8'&&await novos(jogador)==='1/8');
      await pop.locator('[data-a=rodada]').click();await espera(420);await replicar();await espera(550);
      confere('o fim de Golpe Veloz e Lufada retira os efeitos nos dois clientes',await novos(mestre)==='0/0'&&await novos(jogador)==='0/0');
      const marcaAj=p=>p.evaluate(()=>window.__obr.locais.filter(i=>i.id==='t2:conj:aj:terra'&&i.attachedTo==='t1').length);
      await mestre.evaluate(()=>window.__obr.itens[1].metadata['br.almasimpuras/ficha'].efx=[
        {n:'Ajudante de Terra',id:'aj',k:'invoca',r:100,alvos:['t1']}
      ]);
      await emite(mestre,'itens');await replicar();await espera(1910);
      confere('o mesmo token do ajudante recebe um único anel em cada cliente',await marcaAj(mestre)===1&&await marcaAj(jogador)===1);
      await jogador.evaluate(()=>window.__obr.itens[0].visible=false);
      await emite(jogador,'itens');await espera(360);
      confere('jogador não vê o anel do token oculto',!await marcaAj(jogador)&&(await ficha(jogador,'t2')).efx.length===1);
      await jogador.evaluate(()=>window.__obr.itens[0].visible=true);
      await emite(jogador,'itens');await espera(320);
      confere('revelar restaura o anel',await marcaAj(jogador)===1);
      await mestre.evaluate(()=>window.__obr.itens[0].metadata['br.almasimpuras/ficha'].pv=0);
      await emite(mestre,'itens');await espera(450);await replicar();
      confere('o fim pelo PV chega ao observador',!await marcaAj(mestre)&&!await marcaAj(jogador)&&!(await ficha(jogador,'t2')).efx.length);
      await mestre.close();await jogador.close();
    }
    {
    p=await pagina('/teste/mesa.html?toque=1');
    p.setDefaultTimeout(4200);
    const menu=p.frameLocator('#menu'), av=p.frameLocator('#modal');
    const definir=async patch=>{
      await p.evaluate(patch=>Object.assign(window.__obr.itens[0].metadata['br.almasimpuras/ficha'],patch),patch);
      await emite(p,'itens');await espera(700);
    };
    await definir({app:{cls:'Berserker 2 / Elementar 5',tot:{md:{for:3,con:1,int:2}},dados:{atr:{for:17,con:12,int:14,des:14,car:10,sab:11}}}});
    await menu.locator('[data-hu=furia]').tap();await espera(400);
    const ativo=await ficha(p,'t1');
    confere('Fúria no botão do token',ativo.pv===31&&ativo.pvm===31&&ativo.ca===16,JSON.stringify([ativo.pv,ativo.pvm,ativo.ca]));
    await menu.locator('[data-a=mods]').tap();
    const md=av.locator('.modificadores');
    await md.waitFor();
    await p.locator('#modal').evaluate(x=>{x.style.width='355px';x.style.height='680px';});
    await md.locator('[data-fim-mod]').tap();await espera(380);
    const fim=await ficha(p,'t1');
    confere('Fim de Fúria pelo painel',fim.pv===17&&fim.pvm===17&&fim.ca===18&&fim.cond.some(c=>c.id==='exaustao'));
    await md.locator('[data-md-un]').selectOption('descanso');
    await md.locator('[data-md-campo]').selectOption('for');
    await md.locator('[data-aplica-mod]').tap();await espera(350);
    confere('Força até o descanso',(await md.innerText()).includes('19 (+4)'));
    await md.locator('[data-desc]').tap();await espera(400);
    confere('Descanso retira aumento',(await md.innerText()).includes('17 (+3)'));
    await md.locator('[data-md-val]').fill('-2');
    await md.locator('[data-aplica-mod]').tap();await espera(350);
    confere('−2 Força recalcula o modificador',(await md.innerText()).includes('15 (+2)'));
    await md.locator('[data-fim-mod]').tap();await espera(350);
    await md.locator('[data-atalho=pmm]').tap();await espera(350);
    await av.locator('[data-a=fechar]').tap();await espera(200);
    confere('PM máximos', (await ficha(p,'t1')).pmm===18);
    await p.frameLocator("#pop").locator("[data-aba=mestre]").click();await espera(280);
    await p.frameLocator('#pop').locator('[data-a=rodada]').evaluate(b=>b.click());await espera(400);
    confere('Fim ao avançar a rodada',(await ficha(p,'t1')).pmm===13);
    await definir({efx:[{id:'ex',n:'Cura Acelerada',r:3,dirigido:true,k:'dv-aqua',hab:'pal-divina',alvos:['t2']}]});
    const t2=await ficha(p,'t2');
    confere('Cura em outro token',t2.pv===4&&t2.temporarios?.length===1,JSON.stringify([t2.pv,t2.temporarios]));
    await definir({efx:[]});
    confere('Retirada a partir da origem',(await ficha(p,'t2')).temporarios?.length===0);
    await p.close();
    }
    p=await pagina('/teste/mesa.html?toque=1');
    const menuMod=p.frameLocator('#menu'), painelMod=p.frameLocator('#modal');
    await menuMod.locator('[data-a=mods]').tap({timeout:3000});
    const painelTemp=painelMod.locator('.modificadores');
    await painelTemp.waitFor({timeout:4000});
    confere('painel de modificadores cabe na largura',await painelTemp.evaluate(x=>x.scrollWidth<=x.clientWidth+1));
    await painelTemp.locator('[data-md-un]').selectOption('min');
    await painelTemp.locator('[data-md-anim]').selectOption('invoca');
    await painelTemp.locator('[data-atalho=ca]').tap();await espera(520);
    const verMod=()=>p.evaluate(()=>window.__obr.locais.some(i=>i.id.includes('t1:conj:mod-')));
    const primeira=await ficha(p,'t1');
    confere('atalho de CA, minuto e animação',primeira.ca===19&&primeira.temporarios[0]?.r===10&&await verMod());
    const locaisMod=()=>p.evaluate(()=>window.__obr.locais.filter(i=>i.id.startsWith('t1:mod:')).map(i=>i.id));
    confere('oito elementos e Nenhum',await painelTemp.locator('[data-md-elemento] option').count()===9);
    await painelTemp.locator('[data-md-elemento-ativo]').selectOption('Água');
    await painelTemp.locator('[data-md-elemento-ativo]').blur();await espera(450);
    confere('troca para runas de Água sem duplicar aura',!(await verMod())&&(await locaisMod()).some(x=>x.endsWith(':Água')));
    await painelTemp.locator('[data-md-animar]').selectOption('off');
    await painelTemp.locator('[data-md-animar]').blur();await espera(460);
    confere('desligar só o visual',!(await verMod())&&(await ficha(p,'t1')).ca===19);
    confere('seta independente da animação', (await locaisMod()).join()==='t1:mod:sobe');
    await painelTemp.locator('[data-md-anim]').selectOption('fraco');
    await painelTemp.locator('[data-md-elemento]').selectOption('Fogo');
    await painelTemp.locator('[data-atalho="-ca"]').tap();await espera(400);
    const sinais=await locaisMod();
    confere('duas setas com bônus e penalidade de CA',(await ficha(p,'t1')).ca===18&&sinais.includes('t1:mod:sobe')&&sinais.includes('t1:mod:desce')&&sinais.some(x=>x.endsWith(':Fogo')));
    await painelTemp.locator('[data-fim-mod]').last().tap();await espera(400);
    confere('fim da penalidade remove a seta correspondente',(await locaisMod()).join()==='t1:mod:sobe');
    await painelTemp.locator('[data-md-nome]').fill('Magia de teste');
    await painelTemp.locator('[data-md-campo]').selectOption('ca');
    await painelTemp.locator('[data-aplica-mod]').tap();await espera(350);
    confere('fontes independentes', (await ficha(p,'t1')).ca===21);
    await painelTemp.locator('[data-fim-mod]').last().tap();await espera(350);
    confere('encerrar uma fonte mantém a outra', (await ficha(p,'t1')).ca===19);
    await painelTemp.locator('[data-fim-mod]').tap();await espera(350);
    confere('CA original ao encerrar', (await ficha(p,'t1')).ca===18);
    const superficie=()=>p.evaluate(()=>window.__obr.locais.filter(i=>i.id==='t1:mod:superficie'&&i.attachedTo==='t1')
      .map(i=>i.uniforms.filter(u=>['cura','barreira'].includes(u.name)).map(u=>u.value).join('')).join(','));
    await painelTemp.locator('[data-md-anim]').selectOption('cura');
    await painelTemp.locator('[data-md-elemento]').selectOption('');
    await painelTemp.locator('[data-atalho=ca]').tap();await espera(450);
    confere('Cura no próprio token sem elemento',await superficie()==='10');
    await painelTemp.locator('[data-md-anim]').selectOption('escudo');
    await painelTemp.locator('[data-md-elemento]').selectOption('Luz');
    await painelTemp.locator('[data-atalho=pmm]').tap();await espera(450);
    confere('Barreira e Cura usam uma única superfície',await superficie()==='11');
    await painelTemp.locator('[data-fim-mod]').first().tap();await espera(400);
    confere('encerrar a Cura mantém a Barreira',await superficie()==='01');
    await painelTemp.locator('[data-fim-mod]').tap();await espera(400);
    confere('encerrar a Barreira libera a superfície',await superficie()==='');
    await p.close();

    p = await pagina('/teste/mesa.html?toque=1');
    const painelToque = p.frameLocator('#menu');
    const edicao = async (campo, texto, tecla='Enter') => {
      const t=painelToque.locator(campo);
      await t.tap({timeout:2300});
      if (texto) await p.keyboard.type(texto);
      await p.keyboard.press(tecla);
      await espera(120);
    };
    const hp='[data-k=pv]', mana='[data-k=pm]';
    await edicao(hp,''); await edicao(mana,'-'); await edicao(hp,'-7','Escape');
    confere('vazio, sinal isolado e Escape não alteram o token',!(await ficha(p,'t1')).hist.length);
    await edicao(hp,'-5');
    { const f=await ficha(p,'t1'); confere('edição direta de PV aplica -5 sem apagar, no PV temp. primeiro', f.pvt===5&&f.pv===17,JSON.stringify([f.pvt,f.pv])); }
    await edicao(hp,'12'); await edicao('[data-k=pvt]','8'); await edicao(hp,'-5');
    { const f=await ficha(p,'t1'); confere('tirar do PV gasta primeiro o PV temp.',f.pvt===3&&f.pv===12,JSON.stringify([f.pvt,f.pv])); }
    await edicao(hp,'-4');
    { const f=await ficha(p,'t1'); confere('o que passa do PV temp. sai do PV',f.pvt===0&&f.pv===11,JSON.stringify([f.pvt,f.pv])); }
    await edicao(hp,'12');
    confere('escrever o valor não mexe no PV temp.',(await ficha(p,'t1')).pv===12);
    await edicao(hp,'+8','Tab');
    confere('sair confirma uma vez e limita ao máximo',(await ficha(p,'t1')).pv===17);
    await painelToque.locator(mana).tap();
    confere('campos de ajuste usam o teclado padrão sem botões flutuantes',
      await painelToque.locator('.ajustavel').evaluateAll(campos => campos.length > 0 &&
        campos.every(t => t.type === 'text' && !t.inputMode && t.enterKeyHint === 'done')) &&
      await painelToque.locator('.sinais,[data-sinal]').count() === 0);
    await p.keyboard.type('-4');
    await p.keyboard.press('Enter');
    await espera(150);
    confere('teclado de toque, sinal e confirmação',(await ficha(p,'t1')).pm===9);
    for (const [campo,delta,evento] of [[hp,'-3','insertLineBreak'],[mana,'+2','insertParagraph']]) {
      const t=painelToque.locator(campo);
      await t.tap(); await p.keyboard.type(delta);
      await t.evaluate((el,inputType)=>{
        el.dispatchEvent(new InputEvent('beforeinput',{bubbles:true,cancelable:true,inputType}));
        el.dispatchEvent(new KeyboardEvent('keyup',{bubbles:true,key:'Enter'}));
      },evento);
      await espera(160);
      const f=await ficha(p,'t1');
      confere('IME '+evento+' confirma uma vez e sai do campo',f.pv===14 && f.pm===(campo===hp?9:11) && await t.evaluate(el=>!el.matches(':focus')));
    }
    await edicao(hp,'+3','NumpadEnter');
    confere('Enter numérico confirma PV',(await ficha(p,'t1')).pv===17);
    await edicao(mana,'0');
    confere('zero explícito substitui PM',(await ficha(p,'t1')).pm===0);
    const extraToque=await painelToque.locator('[data-r=r1] [data-rk=v]').elementHandle();
    await edicao('[data-r=r1] [data-rk=v]','-1');
    confere('barra extra mantém o campo e sua largura',await extraToque.evaluate(i=>i.isConnected&&i.value==='1'&&i.closest('.bl').querySelector('.mi i').style.width.startsWith('33')));
    confere('barra extra aceita ajuste',(await ficha(p,'t1')).rec[0].v===1);
    await painelToque.locator(hp).tap();
    await p.keyboard.type('-2');
    await p.evaluate(()=>window.__obr.itens[0].metadata['br.almasimpuras/ficha'].pv=14);
    await emite(p,'itens'); await p.keyboard.press('Enter'); await espera(180);
    confere('ajuste usa o saldo atualizado enquanto se digitava',(await ficha(p,'t1')).pv===12);
    await edicao('[data-k=pvt]','0');
    await espera(1700);
    await p.evaluate(()=>{
      const E=window.__obr;
      E.leiturasLocais=E.lotesDiretos=0;
      const menu=document.querySelector('#menu').contentDocument,pop=document.querySelector('#pop').contentDocument;
      window.campos=[menu.querySelector('[data-k=pv]'),pop.querySelector('[data-k=pv]'),pop.querySelector('[data-tok=t1]')];
      window.framesPV=new Set();
      E.ouv.locais.push(itens=>{
        const barra=itens.find(i=>i.id==='t1:pv:f');
        if(barra)window.framesPV.add(barra.uniforms.find(u=>u.name==='nivel').value.x);
      });
    });
    const alteraPV=async acao=>{await painelToque.locator(hp).tap({timeout:3000});await p.keyboard.type(acao==='dano'?'-1':'+1');await p.keyboard.press('Enter');};
    await alteraPV('dano');
    await espera(220);
    confere('dano mantém trecho perdido e número flutuante no toque',await p.evaluate(()=>{
      const l=window.__obr.locais;
      return l.find(i=>i.id==='t1:pv:f')?.uniforms.find(u=>u.name==='nivel').value.z>0&&l.some(i=>i.text?.plainText==='−1 PV');
    }));
    await espera(550);
    confere('barra de vida tem quadros intermediários',await p.evaluate(()=>window.framesPV.size>=3));
    confere('escudo e rastro no próprio desenho, sem trilho separado',await p.evaluate(()=>{
      const l=window.__obr.locais;
      return !l.some(i=>i.id==='t1:pv:t')&&l.some(i=>i.id==='t1:ca:e'&&i.type==='EFFECT')&&
        l.find(i=>i.id==='t1:pv:f').uniforms.find(u=>u.name==='nivel').value.z===0;
    }));
    const contagem=await p.evaluate(()=>window.framesPV.size);
    confere('arcos compactos e mais quadros no toque',contagem>=8&&await p.evaluate(()=>window.__obr.locais.filter(i=>/^t1:.*:f$/.test(i.id)).every(i=>i.type==='EFFECT'&&i.uniforms.length===4)),contagem+' quadros distintos');
    confere('sem quantidade, Dano, Cura e PM soltos (0.39.0)',await painelToque.locator('[data-a=dano],[data-a=cura],[data-a=gasta],[data-a=recupera],[data-q],#qtd').count()===0);
    await edicao('[data-k=pm]','+4');await espera(200);
    confere('mana sobe pelo próprio número',(await ficha(p,'t1')).pm===4&&(await ficha(p,'t1')).hist[0].txt==='PM +4');
    await edicao('[data-k=pm]','-9');await espera(200);
    confere('gasto não passa de zero',(await ficha(p,'t1')).pm===0);
    for(const a of ['cura','dano','dano','cura','cura'])await alteraPV(a);
    await espera(2100);
    confere('dano e cura rápidos preservam os campos e o saldo nos dois painéis',await p.evaluate(()=>{
      const [a,b,t]=window.campos;
      return a.isConnected && b.isConnected && t.isConnected && a.value==='12' && b.value==='12' &&
        window.__obr.locais.some(i=>i.id==='t1:pv:n' && i.text.plainText==='12/17');
    }));
    confere('sem leituras globais nem resíduos, com desenhos locais reutilizados',await p.evaluate(()=>{
      const E=window.__obr;
      return E.leiturasLocais===0 && E.lotesDiretos>0 && !E.locais.some(i=>i.id.startsWith('t1:pv:f:g:')||i.text?.plainText==='−1 PV');
    }));
    await edicao(hp,'0');await espera(700);
    confere('chegar a zero mostra morte no menu e mapa',await painelToque.locator('.morte').count()===1 &&
      await p.evaluate(()=>window.__obr.locais.some(i=>i.id==='t1:ferida')));
    await alteraPV('cura');await espera(750);
    confere('curar retira a morte do menu e mapa',!(await painelToque.locator('.morte').count()) &&
      !await p.evaluate(()=>window.__obr.locais.some(i=>i.id==='t1:ferida')));
    await p.close();
    p = await pagina('/teste/mesa.html?toque=1');
    let nuvem = {fichas:{xyz:{id:'xyz',atualizado:5,foco:['Fado'],f:{nome:'Ana',pv:'31',pvm:'45',pm:'8',pmm:'10'}}}};
    await p.route('https://firestore.googleapis.com/**', async r => {
      if(r.request().method()==='PATCH') {
        nuvem=JSON.parse(r.request().postDataJSON().fields.ficha.stringValue);
        await espera(280);
      }
      await r.fulfill({json:{fields:{ficha:{stringValue:JSON.stringify(nuvem)}}},headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,PATCH,OPTIONS'}});
    });
    await p.evaluate(() => {
      const E = window.__obr;
      E.itens.find(i=>i.id==='t1').metadata['br.almasimpuras/ficha'].app = {uid:'fake',por:'eu',fid:'xyz',at:5};
      const m = document.querySelector('#modal'); m.hidden=false;m.src='../app.html?tok=t1';
    });
    await espera(550);
    const fr = p.frameLocator('#modal'), sync = fr.locator('[data-a=puxa]');
    confere('GM sem conta vê sincronização', await sync.count()===1);
    const papelTeste = async (id,role) => p.evaluate(([id,role])=>{
      const E=window.__obr; E.papel=role;E.eu=id;E.ouv.player.forEach(fn=>fn({id,role,selection:[]}));
      document.querySelector('#modal').contentWindow.location.reload();
    },[id,role]);
    await papelTeste('outro','PLAYER');await espera(550);
    confere('outro jogador não pode sincronizar nem desvincular',await fr.locator('h1').count()===1 && await fr.locator('[data-a=puxa],[data-a=desv]').count()===0);
    await papelTeste('eu','PLAYER');await espera(550);
    confere('autor do vínculo vê sincronização',await sync.count()===1);
    await p.evaluate(()=>localStorage.setItem('ai-obr:conta',JSON.stringify({uid:'fake',it:'teste',ate:Date.now()+300000})));
    await espera(500);
    const antigo=await ficha(p,'t1');
    confere('vínculo antigo recebe o Foco sem repor PV ou PM',antigo.app.foco?.[0]==='Fado' && antigo.pv===17 && antigo.pm===13);
    await sync.click({timeout:2000});await espera(900);
    confere('pedido manual recebe ficha e preserva autoria',(await ficha(p,'t1')).pv===31 && (await ficha(p,'t1')).app.por==='eu');
    await p.evaluate(()=>window.__obr.itens.find(i=>i.id==='t1').metadata['br.almasimpuras/ficha'].pv=25);
    await emite(p,'itens');await espera(1200);
    confere('mesa atualiza ficha',nuvem.fichas.xyz.f.pv==='25');
    const toque = p.frameLocator('#menu');
    await toque.locator('[data-ca="1"]').tap();
    await espera(520);
    for (let i=0;i<4;i++) { await toque.locator('[data-k=pm]').tap(); await p.keyboard.type('-4'); await p.keyboard.press('Enter'); }
    await espera(1800);
    const final = await ficha(p,'t1');
    confere('CA e quatro gastos até zero durante resposta lenta',final.pm===0 && final.ca===19 &&
      nuvem.fichas.xyz.f.pm==='0' && nuvem.fichas.xyz.f.ca==='19',JSON.stringify([final.pm,final.ca,nuvem.fichas.xyz.f]));
    await p.close();
    p = await pagina('/teste/mesa.html');
    const barras = await p.evaluate(() => window.__obr.locais.filter(i => /^t1:(pv|pm):f$/.test(i.id)).length);
    confere('barras de PV e PM no token', barras === 2);
    confere('sem ferramenta Alvos e com Áreas de magia', await p.evaluate(() => {
      const E = window.__obr;
      return !!E.ferramentas['br.almasimpuras/areas'] && !Object.keys(E.modos).some(id => id.startsWith('br.almasimpuras/alvo/'));
    }));
    /* 2. dano pelo menu do token */
    const medir = async (a,b) => p.evaluate(([a,b])=>{
      const E=window.__obr,modo=E.modos['br.almasimpuras/regua/metros'];
      const ev=([x,y])=>({pointerPosition:{x:(x+.5)*E.dpi,y:(y+.5)*E.dpi}});
      const alvo=a[0]===1&&a[1]===1?E.itens[0]:null;
      modo.onToolDown({},{...ev(a),target:alvo}); modo.onToolDragMove({},{...ev(b),target:alvo});
    },[a,b]);
    const valor=()=>p.evaluate(()=>window.__obr.locais.find(i=>i.id.endsWith('regua/metros/valor'))?.text.plainText);
    const soltar=async evento=>p.evaluate(evento=>window.__obr.modos['br.almasimpuras/regua/metros'][evento]({},{}),evento);
    for(const [n,v] of [[1,'1,5 m'],[2,'4,5 m'],[3,'6 m'],[4,'9 m']]){
      await medir([-5,-5],[-5+n,-5+n]);await espera(100);
      confere(n+' diagonais = '+v,await valor()===v);
      const evento=['onToolUp','onToolDragEnd','onToolDragCancel','onDeactivate'][n-1];
      await soltar(evento);
      confere(evento+' apaga a régua sem espera',await p.evaluate(()=>!window.__obr.locais.some(i=>i.id.includes('/regua/'))));
    }
    await p.evaluate(()=>{
      const modo=window.__obr.modos['br.almasimpuras/regua/metros'];
      modo.onToolDown({},{pointerPosition:{x:17,y:29}});
      for(let x=42;x<=99;x++)modo.onToolMove({},{pointerPosition:{x,y:62}});
    });
    await espera(60);
    confere('linha acompanha até movimentos dentro de uma casa',await valor()==='0 m' && await p.evaluate(()=>{
      const [a,b]=window.__obr.locais.find(i=>i.id.endsWith('regua/metros/fio')).commands;
      return a[1]===17 && a[2]===29 && b[1]===99 && b[2]===62;
    }));
    await soltar('onToolUp');
    const canal='br.almasimpuras/regua/linha';
    const olho=()=>p.evaluate(()=>window.__obr.acoesF['br.almasimpuras/regua/olho'].onClick());
    const mensagens=()=>p.evaluate(c=>window.__obr.msgs.filter(([k])=>k===c).map(([,m])=>m),canal);
    // 0.25.2: a régua começa visível para toda a mesa (pedido do autor)
    confere('régua começa visível para a mesa e some ao soltar',(await mensagens()).length>0&&(await mensagens()).at(-1).linha===null);
    await medir([-5,-5],[-3,-3]); await espera(120);
    const pacote=(await mensagens()).at(-1);
    confere('olho aberto transmite só a medição',pacote.linha.distancia===3 &&
      Object.keys(pacote.linha).sort().join()==='custo,distancia,u,v,x,y');
    const remoto=(id,data)=>p.evaluate(([c,connectionId,data])=>window.__obrEmite('msg:'+c,{connectionId,data}),[canal,id,data]);
    const linhas=()=>p.evaluate(c=>window.__obr.locais.filter(i=>i.id.startsWith(c+'/')&&i.id.endsWith('/valor')).map(i=>i.text.plainText),canal);
    await remoto('a',pacote);await remoto('b',pacote);await espera(80);
    {
      // 0.25.2: a régua remota desliza até o sinal novo (sem pular) e termina exatamente nele
      const novo={linha:{...pacote.linha,u:pacote.linha.u+600},seq:pacote.seq+1};
      const ponta=()=>p.evaluate(c=>window.__obr.locais.find(i=>i.id===c+'/c/regua/metros/fio'||i.id===c+'/c/fio')?.commands[1][1],canal);
      await remoto('c',pacote);await espera(60);
      const x0=await ponta();await remoto('c',novo);await espera(30);const x1=await ponta();await espera(400);const x2=await ponta();
      confere('régua dos outros desliza entre os sinais e termina no ponto certo',x0===pacote.linha.u&&x2===novo.linha.u&&x1>x0&&x1<=x2,JSON.stringify([x0,x1,x2]));
      await remoto('c',{linha:null,seq:novo.seq+1});await espera(60);
    }
    confere('duas réguas remotas independentes e uma local',(await linhas()).join()==='4,5 m,4,5 m'&&await valor()==='4,5 m');
    await olho();
    const fim=(await mensagens()).at(-1);
    await remoto('a',fim);await remoto('a',pacote);await espera(80);
    confere('olho fechado retira a linha pública e ignora pacote atrasado',fim.linha===null&&(await linhas()).length===1&&!!await valor());
    await remoto('b',fim);await soltar('onToolUp');
    await olho();
    const passo=evento=>p.evaluate(evento=>{
      const E=window.__obr,t=E.itens[0],modo=E.modos['br.almasimpuras/regua/mover'];
      const ev=(d=0)=>({target:t,pointerPosition:{x:t.position.x+10+d,y:t.position.y+d}});
      if(typeof evento==='number'){
        modo.onToolDown({},ev()); modo.onToolDragMove({},ev(evento));
      }else return modo[evento]({},{});
    },evento);
    await passo(290);await espera(80);
    confere('prévia segue o dedo e conta duas diagonais',await valor()==='4,5 m' && await p.evaluate(()=>window.__obr.previa[0].position.x===460));
    confere('Mover e medir também compartilha',(await mensagens()).at(-1).linha.distancia===3);
    await passo('onToolDragCancel');
    confere('cancelar apaga a medição pública',(await mensagens()).at(-1).linha===null);
    await olho();
    confere('cancelar preserva origem',await p.evaluate(()=>!window.__obr.previa && window.__obr.itens[0].position.x===170));
    await passo(290);await passo('onToolDragEnd');await espera(180);
    confere('soltar move na grade e apaga a medida',!await valor() && await p.evaluate(()=>window.__obr.itens[0].position.x===470));
    await passo(-300);await passo('onToolUp');await espera(180);
    confere('volta com toque',await p.evaluate(()=>window.__obr.itens[0].position.x===170));
    const tocar=async i=>{
      await p.evaluate(i=>{
        const E=window.__obr,t=E.itens[i];
        if(E.ferrAtiva!=='br.almasimpuras/conjurar/mapa'||E.modoAtivo!=='br.almasimpuras/conjurar')throw Error('Mira não ativada');
        E.modos[E.modoAtivo].onToolClick({}, {target:i===0?undefined:t,pointerPosition:t.position});
      },i); await espera(80);
    };
    const iniciar=async (n,hab)=>{
      await p.evaluate(([n,hab])=>{
        const c=new BroadcastChannel('br.almasimpuras/conjurar/sala/eu');
        c.postMessage({acao:'iniciar',n,hab});c.close();
      },[n,hab]);
      await p.waitForSelector('#miraTeste',{state:'attached',timeout:3500});
      const opcao=async texto=>{
        const b=p.frameLocator('#miraTeste').getByRole('button',{name:texto,exact:true});
        await b.evaluate(b=>b.click(),null,{timeout:3500});
        await espera(200);
      };
      if(n==='Cacos de Gelo')await opcao('Só disparo');
      if(n==='Flecha Gélida')await opcao('Acertou');
      if(n==='Retorno')await opcao('Sim · retorno');
      if(n==='Equinócio')await opcao('Noite');
      if(n==='Fissura II')await opcao('Cone de 4,5 m');
      if(n==='Invocar Espírito da Natureza I'){await opcao('Céus');await opcao('Ar');}
      await espera(250);await tocar(0);await tocar(1);
    };
    const custoUI=p.frameLocator('#miraTeste');
    const clicarOk=()=>custoUI.locator('#ok').evaluate(b=>b.click());
    const abrirGasto=async()=>{
      await clicarOk();
      await custoUI.locator('#preco').waitFor({state:'visible',timeout:2000});
    };
    const fimMira=async botao=>{
      if(botao==='ok' && (await custoUI.locator('#ok').innerText())==='Gasto de PM'){await abrirGasto();botao='pagar';}
      if(botao==='sair' && await custoUI.locator('#preco').isVisible())botao='desistir';

      await p.frameLocator('#miraTeste').locator('#'+botao).evaluate(b=>b.click());
      await p.waitForSelector('#miraTeste',{state:'detached',timeout:2500});await espera(190);
    };
    const disparos=()=>p.evaluate(()=>window.__obr.msgs.map(x=>x[1]).filter(x=>x.mira));
    const abaMagias=p.frameLocator('#pop');
    await abaMagias.locator('[data-aba=magias]').click();
    await abaMagias.locator('[data-mg="Lanças de Terra"]').first().click({timeout:4000});
    await p.waitForSelector('#miraTeste',{state:'attached',timeout:3500});
    confere('61 magias e painel fechado para seleção',await p.evaluate(()=>window.__obr.fechou) &&
      new Set(await abaMagias.locator('[data-mg]').evaluateAll(bs=>bs.map(b=>b.dataset.mg))).size===61);
    await tocar(0);await tocar(1);await fimMira('sair');
    await abaMagias.locator('[data-aba=pers]').click();
    confere('cancelamento sem disparo',!(await disparos()).length);
    const dadosPM=async x=>p.evaluate(x=>Object.assign(window.__obr.itens[0].metadata['br.almasimpuras/ficha'],x),x);
    const saldo=async()=>(await ficha(p,'t1')).pm;
    const originalPM=await ficha(p,'t1');
    await dadosPM({pm:14,pmm:14,app:{foco:['Estouro Flamejante']},mana:['Terra']});
    await iniciar('Estouro Flamejante');await abrirGasto();
    await espera(150);
    confere('gasto de PM com oito opções cabe na tela',await custoUI.locator('main').evaluate(m=>
      m.querySelectorAll('#opcoes button').length===8 && m.scrollWidth<=286 && m.scrollHeight<=m.ownerDocument.defaultView.innerHeight));
    const finalPM=custoUI.locator('#total'), pagar=custoUI.locator('#pagar');
    for(const v of ['','-1','1.5','2,3','1e1','+2','abc','15']){
      await finalPM.fill(v);
      confere('recusa custo inválido ou acima do saldo · '+v,await pagar.isDisabled()&&!!(await custoUI.locator('#aviso').innerText()));
    }
    await finalPM.fill('5');
    confere('5 PM equivale a −28,57% da base 7, mesmo no Foco',(await custoUI.locator('#ajuste').innerText()).includes('−28,57%')&&await pagar.isEnabled());
    await dadosPM({pm:3});await emite(p,'itens');await espera(230);
    confere('saldo caiu enquanto digitava',await pagar.isDisabled()&&await finalPM.inputValue()==='5');
    await dadosPM({pm:14});await emite(p,'itens');await espera(240);
    confere('saldo recuperado preserva edição',await pagar.isEnabled()&&await finalPM.inputValue()==='5');
    const maisPM=custoUI.locator('#opcoes button[value="25"]');
    await maisPM.evaluate(b=>b.click());
    confere('7 PM com foco vira 11, depois +25% vira 14 sem débito prévio',await saldo()===14 &&
      await finalPM.inputValue()==='14' && (await custoUI.locator('#resumo').innerText()).includes('11 PM'));
    await fimMira('sair');
    confere('cancelar no custo preserva PM e animações',await saldo()===14 && !(await disparos()).length);
    await iniciar('Estouro Flamejante');await abrirGasto();
    await maisPM.evaluate(b=>b.click());await dadosPM({pm:13});await custoUI.locator('#pagar').evaluate(b=>b.click());await espera(280);
    confere('revalida o saldo ao pagar, sem efeito',await saldo()===13 && !(await disparos()).length &&
      (await custoUI.locator('#aviso').innerText()).includes('insuficientes'));
    await dadosPM({pm:13,mana:['Fogo']});await emite(p,'itens');await espera(250);
    confere('mudar a mana exige nova confirmação sem gasto',await saldo()===13 &&
      await finalPM.inputValue()==='7' && !(await disparos()).length);
    await dadosPM({pm:0});await custoUI.locator('#opcoes button[value="-100"]').evaluate(b=>b.click());
    await fimMira('pagar');
    confere('−100% permite conjurar com PM zero',await saldo()===0 && (await disparos()).length===1);
    await p.evaluate(f=>{window.__obr.msgs=[];window.__obr.itens[0].metadata['br.almasimpuras/ficha']=f;},originalPM);
    await dadosPM({pm:14,pmm:14,app:{foco:['Estouro Flamejante']},mana:['Terra']});
    await iniciar('Estouro Flamejante');await abrirGasto();
    await finalPM.fill('5');await fimMira('pagar');
    confere('débito manual exato no Foco',await saldo()===9&&(await disparos()).length===1);
    await iniciar('Estouro Flamejante');await abrirGasto();
    await finalPM.fill('0');await fimMira('pagar');
    confere('zero digitado não debita PM',await saldo()===9&&(await disparos()).length===2);
    await p.evaluate(f=>{window.__obr.msgs=[];window.__obr.itens[0].metadata['br.almasimpuras/ficha']=f;},originalPM);
    {
      const original=await ficha(p,'t1');
      await dadosPM({pm:30,pmm:30,mana:['Terra']});
      const menuTerra=p.frameLocator('#menu'),botao=menuTerra.locator('[data-lamina]');
      const acao=async()=>{await botao.click({timeout:3200});await custoUI.locator('#ok').waitFor({timeout:3200});await espera(160);};
      const danca=async()=>(await ficha(p,'t1')).efx?.find(e=>e.n==='Dança das Lâminas');
      const moverTerra=async pos=>{await p.evaluate(pos=>window.__obr.itens[1].position=pos,pos);await emite(p,'itens');await espera(260);};
      const alvoTerra=await p.evaluate(()=>window.__obr.itens[1].position);
      await iniciar('Dança das Lâminas');await fimMira('ok');await espera(350);
      const orbita=()=>p.evaluate(()=>window.__obr.locais.find(x=>x.id.startsWith('t1:conj:')&&x.id.endsWith(':terra'))?.uniforms.find(u=>u.name==='saldo')?.value);
      confere('formação aparece uma vez',await p.evaluate(()=>window.__obr.locais.filter(x=>x.name==='Dança das Lâminas').length===1));
      await espera(1000);
      confere('três gumes em órbita',await orbita()===3);
      confere('Dança cria três lâminas e debita uma vez',await saldo()===23&&(await danca()).laminas===3&&await botao.count()===1);
      await acao();await tocar(1);await fimMira('sair');
      confere('cancelar mantém lâminas e PM',(await danca()).laminas===3&&await saldo()===23);
      await acao();await tocar(1);await moverTerra({x:2410,y:170});
      confere('lâmina fora de alcance perde a confirmação',await custoUI.locator('#ok').isDisabled());
      await moverTerra(alvoTerra);await tocar(1);await fimMira('ok');
      confere('arremesso confirmado sem novo gasto',await orbita()===2&&(await danca()).laminas===2&&await saldo()===23&&(await disparos()).at(-1).corte===false);
      await moverTerra({x:320,y:170});await acao();await tocar(1);await fimMira('ok');
      confere('lâmina a 1,5 m usa o corte',(await danca()).laminas===1&&(await disparos()).at(-1).corte===true);
      await acao();await tocar(1);await fimMira('ok');await espera(300);
      confere('última lâmina encerra e retira o botão',!await orbita()&&!await danca()&&!await botao.count()&&await saldo()===23);
      await moverTerra(alvoTerra);
      await iniciar('Dança das Lâminas');await fimMira('ok');await espera(350);
      await acao();await tocar(1);const total=(await disparos()).length;
      await dadosPM({efx:[]});await emite(p,'itens');await espera(220);await fimMira('ok');
      confere('encerrar durante a mira impede o lançamento',(await disparos()).length===total&&!await botao.count()&&await saldo()===16);
      const ajuda=async()=>(await ficha(p,'t1')).efx?.find(e=>e.n==='Ajudante de Terra');
      const anel=()=>p.evaluate(()=>window.__obr.locais.find(i=>i.id.startsWith('t1:conj:')&&i.id.endsWith(':terra')&&i.attachedTo==='t2'));
      const antesAj=await p.evaluate(()=>window.__obr.itens[1]);
      const pvAj=async pv=>{
        await p.evaluate(pv=>window.__obr.itens[1].metadata['br.almasimpuras/ficha'].pv=pv,pv);
        await emite(p,'itens');await espera(380);
      };
      await pvAj(0);
      await iniciar('Ajudante de Terra');await tocar(0);await tocar(2);
      confere('Ajudante recusa conjurador, zero PV e token sem barra',await custoUI.locator('#ok').isDisabled()&&!(await custoUI.locator('option[value=t2]').count()));
      await pvAj(3);
      await custoUI.getByLabel('Escolher criatura').selectOption('t2');await espera(160);
      await abrirGasto();await pvAj(0);
      confere('zero PV na tela de gasto volta à mira sem débito',await custoUI.locator('#ok').isVisible()&&await custoUI.locator('#ok').isDisabled()&&await saldo()===16);
      await pvAj(3);await tocar(1);await fimMira('ok');
      confere('formação do Ajudante presa ao token',await p.evaluate(()=>window.__obr.locais.some(i=>i.name==='Ajudante de Terra'&&i.attachedTo==='t2'))&&await saldo()===11&&(await ajuda()).alvos.join()==='t2');
      await espera(2040);
      const xAj=(await anel())?.position.x;
      await moverTerra({x:alvoTerra.x+1200,y:alvoTerra.y});
      confere('Ajudante acompanha o token mesmo após sair do alcance',Math.abs((await anel())?.position.x-xAj-1200)<.01);
      await p.evaluate(()=>window.__obr.itens[1].visible=false);
      await emite(p,'itens');await espera(250);
      confere('ocultar o ajudante não encerra a magia',!!await ajuda());
      await p.evaluate(()=>window.__obr.itens[1].visible=true);
      await pvAj(1);
      confere('Ajudante continua com 1 PV',!!await ajuda()&&!!await anel());
      await pvAj(0);
      confere('zero PV encerra Ajudante sem apagar token ou devolver mana',!await ajuda()&&!await anel()&&await saldo()===11&&(await ficha(p,'t2')).pv===0);
      await pvAj(3);await moverTerra(alvoTerra);
      confere('curar não reativa Ajudante',!await ajuda());
      await iniciar('Ajudante de Terra');await fimMira('ok');
      await p.evaluate(()=>window.__obr.itens.splice(1,1));
      await emite(p,'itens');await espera(450);
      confere('apagar durante a formação encerra e limpa o efeito',!await ajuda()&&!await anel()&&await saldo()===6&&!await p.evaluate(()=>window.__obr.locais.some(i=>i.name==='Ajudante de Terra')));
      await p.evaluate(t=>window.__obr.itens.splice(1,0,t),antesAj);
      await p.evaluate(f=>{window.__obr.msgs=[];window.__obr.itens[0].metadata['br.almasimpuras/ficha']=f;},original);
      await emite(p,'itens');await espera(400);
    }
    await dadosPM({pm:24,pmm:24});
    await iniciar('Lanças de Terra');await tocar(1);await tocar(1);await fimMira('ok');
    confere('três lanças descontam uma vez',await saldo()===18);
    confere('lanças no alvo confirmado',(await disparos())[0]?.alvos.join()==='t2,t2,t2' && await p.evaluate(()=>window.__obr.locais.some(x=>x.name==='Lanças de Terra')));
    await iniciar('Palma de Thenebris I');
    confere('área com tipo, metros e contagem',await p.evaluate(()=>['Círculo',' m','na área','atingida'].every(v=>window.__obr.locais.some(i=>i.id.includes(':info')&&i.text.plainText.includes(v)))));
    const conta=()=>p.evaluate(()=>window.__obr.locais.find(i=>i.id.endsWith(':info1'))?.text.plainText);
    const onde=await p.evaluate(()=>window.__obr.itens[1].position),antesArea=await conta();
    await p.evaluate(()=>window.__obr.itens[1].position={x:2000,y:2000});await emite(p,'itens');await espera(380);
    confere('prévia acompanha saída da área',!!antesArea&&!!await conta()&&antesArea!==await conta());
    await p.evaluate(v=>window.__obr.itens[1].position=v,onde);await emite(p,'itens');await espera(380);
    await fimMira('ok');
    confere('palma sobre o círculo confirmado',(await disparos())[1]?.area?.f==='circulo' && (await disparos())[1]?.area?.R===1 && await p.evaluate(()=>window.__obr.locais.some(x=>x.name==='Palma de Thenebris I')));
    await iniciar('Espelho Negro');
    await p.evaluate(()=>{
      const E=window.__obr;
      E.modos[E.modoAtivo].onToolClick({},{pointerPosition:{x:375,y:370}});
    });
    await espera(100);await fimMira('ok');
    const espelho=(await disparos()).at(-1);
    confere('Espelho Negro abre na casa livre confirmada',espelho.n==='Espelho Negro'&&!espelho.alvos.length&&espelho.pontos.length===1&&
      await p.evaluate(p=>window.__obr.locais.some(i=>i.name==='Espelho Negro'&&i.position.x+i.width/2===p.x&&i.position.y+i.height/2===p.y),espelho.pontos[0]));
    // 0.23.3: Envolver Elemento com a mana primordial (Terra) sem perguntar; Fissura II em cone; Lufada de Vento para os dois lados
    const efxAntes=await p.evaluate(()=>JSON.stringify(window.__obr.itens.map(i=>i.metadata['br.almasimpuras/ficha']?.efx||null)));
    await dadosPM({pm:40,pmm:40});
    await iniciar('Envolver Elemento I');
    confere('Envolver Elemento não pergunta o elemento de quem tem mana primordial',!await p.frameLocator('#miraTeste').locator('#antes').isVisible());
    await fimMira('ok');
    confere('Envolver Elemento conjura e desconta 5 PM',await saldo()===35);
    await iniciar('Fissura II');await fimMira('ok');
    confere('Fissura II em cone de 4,5 m com 9 PM',(await disparos()).at(-1)?.area?.f==='cone'&&(await disparos()).at(-1)?.area?.R===3&&await saldo()===26);
    await iniciar('Lufada de Vento');await fimMira('ok');
    const direita=(await disparos()).at(-1)?.area;
    await p.evaluate(()=>{const c=new BroadcastChannel('br.almasimpuras/conjurar/sala/eu');c.postMessage({acao:'iniciar',n:'Lufada de Vento'});c.close();});
    await p.waitForSelector('#miraTeste',{state:'attached',timeout:3500});await espera(250);await tocar(0);
    await p.evaluate(()=>{const E=window.__obr;E.modos[E.modoAtivo].onToolClick({}, {pointerPosition:{x:-260,y:150}});});await espera(120);
    await fimMira('ok');
    const esquerda=(await disparos()).at(-1)?.area;
    confere('Lufada de Vento para a direita e para a esquerda, com 3 m de largura',direita?.W===2&&esquerda?.W===2&&Math.abs(direita.ang)<90&&Math.abs(esquerda.ang)>90&&await saldo()===10,JSON.stringify([direita,esquerda]));
    // 0.24.3: Prancha Telúrica — placa na cena presa ao conjurador; ✕ abre o arremesso; não atingiu = fica no campo; atingiu ou cancelar = estilhaça
    {
      const pmAntes=await p.evaluate(()=>{const f=window.__obr.itens[0].metadata['br.almasimpuras/ficha'];return {pm:f.pm,pmm:f.pmm};});
      await dadosPM({pm:40,pmm:40});
      await iniciar('Prancha Telúrica');await fimMira('ok');await espera(1500);
      const pr=()=>p.evaluate(()=>{const E=window.__obr,f=E.itens[0].metadata['br.almasimpuras/ficha'],e=(f.efx||[]).find(x=>x.n==='Prancha Telúrica');
        const placa=e&&E.itens.find(i=>i.metadata?.['br.almasimpuras/prancha']?.efx===e.id&&!i.id.endsWith(':veios'));
        return {e,placa,tok:E.itens[0].id,pm:f.pm};});
      let x=await pr();
      confere('Prancha Telúrica: 12 PM e placa na cena presa ao conjurador, abaixo dos tokens',x.pm===28&&x.placa?.attachedTo===x.tok&&x.placa.layer==='PROP'&&!x.placa.locked,JSON.stringify(x.placa&&{a:x.placa.attachedTo,l:x.placa.layer}));
      const arremesso=async eid=>{
        await p.evaluate(([tok,eid])=>{const c=new BroadcastChannel('br.almasimpuras/conjurar/sala/eu');c.postMessage({acao:'iniciar',n:'Prancha Telúrica',origem:tok,prancha:eid});c.close();},[x.tok,eid]);
        await p.waitForSelector('#miraTeste',{state:'attached',timeout:3500});await espera(250);
      };
      await arremesso(x.e.id);
      const rot=await custoUI.locator('#ok').innerText();
      await p.evaluate(pl=>{const E=window.__obr;E.modos[E.modoAtivo].onToolClick({}, {pointerPosition:{x:pl.position.x+600,y:pl.position.y}});},x.placa);await espera(150);
      await clicarOk();await espera(250);
      const pergunta=await custoUI.locator('#antes').isVisible();
      await custoUI.getByRole('button',{name:'Não · fica no campo',exact:true}).evaluate(b=>b.click());
      await p.waitForSelector('#miraTeste',{state:'detached',timeout:2500});await espera(400);
      x=await pr();
      confere('arremesso em linha de 6 m pergunta se atingiu; não = placa fica no campo, solta do token',rot==='Arremessar'&&pergunta&&x.e?.solta&&!x.e.voando&&!x.placa.attachedTo&&x.placa.visible&&
        Math.abs(x.placa.position.x-x.e.solta.x)<1&&(await disparos()).some(d=>d.fase==='voo'),JSON.stringify(x.e));
      const lin=await p.evaluate(()=>{const E=window.__obr,t=E.itens[0];return {t:t.position,dpi:E.dpi};});
      confere('a linha de 6 m sai da posição do conjurador (livro novo): fim a 4 casas dele',Math.abs(x.e.solta.y-lin.t.y)<lin.dpi&&x.e.solta.x>lin.t.x+3*lin.dpi&&x.e.solta.x<lin.t.x+5*lin.dpi,JSON.stringify([x.e.solta,lin]));
      await arremesso(x.e.id);
      await p.evaluate(pl=>{const E=window.__obr;E.modos[E.modoAtivo].onToolClick({}, {pointerPosition:{x:pl.position.x,y:pl.position.y+600}});},x.placa);await espera(150);
      await clicarOk();await espera(250);
      await custoUI.getByRole('button',{name:'Sim · estilhaça',exact:true}).evaluate(b=>b.click());
      await p.waitForSelector('#miraTeste',{state:'detached',timeout:2500});await espera(400);
      x=await pr();
      confere('atingiu: a prancha se estilhaça no fim da linha e o efeito acaba',!x.e&&!x.placa&&(await disparos()).at(-1)?.fase==='estilhaca'&&
        await p.evaluate(()=>!window.__obr.itens.some(i=>i.metadata?.['br.almasimpuras/prancha'])));
      await dadosPM({pm:40,pmm:40});
      await iniciar('Prancha Telúrica');await fimMira('ok');await espera(1500);
      x=await pr();await arremesso(x.e.id);await fimMira('sair');await espera(400);
      const y=await pr();
      confere('cancelar o arremesso estilhaça a prancha onde ela está',!y.e&&!y.placa&&(await disparos()).at(-1)?.fase==='estilhaca'&&
        Math.abs((await disparos()).at(-1).pontos[0].x-x.placa.position.x)<1);

      await dadosPM(pmAntes);
    }
    // 0.25.1: Portal — deslizar escolhe o lado da entrada e da saída, setas na prévia e no efeito, token solto na entrada sai do outro lado
    {
      const pmAntes=await p.evaluate(()=>{const f=window.__obr.itens[0].metadata['br.almasimpuras/ficha'];return {pm:f.pm,pmm:f.pmm};});
      await dadosPM({pm:40,pmm:40});
      const g=await p.evaluate(()=>{const E=window.__obr,t=E.itens[0],d=E.dpi;return {cx:Math.floor(t.position.x/d),cy:Math.floor(t.position.y/d),d,pos1:t&&E.itens[1].position,s1:E.itens[1].scale};});
      const cel=(i,j)=>({x:(i+.5)*g.d,y:(j+.5)*g.d});
      await p.evaluate(()=>{const c=new BroadcastChannel('br.almasimpuras/conjurar/sala/eu');c.postMessage({acao:'iniciar',n:'Portal'});c.close();});
      await p.waitForSelector('#miraTeste',{state:'attached',timeout:3500});await espera(250);await tocar(0);
      const deslize=(a,dx,dy)=>p.evaluate(([a,dx,dy])=>{const E=window.__obr,m=E.modos[E.modoAtivo];
        m.onToolDragStart({}, {pointerPosition:a});m.onToolDragMove({}, {pointerPosition:{x:a.x+dx/2,y:a.y+dy/2}});m.onToolDragMove({}, {pointerPosition:{x:a.x+dx,y:a.y+dy}});m.onToolDragEnd({}, {pointerPosition:{x:a.x+dx,y:a.y+dy}});},[a,dx,dy]);
      await deslize(cel(g.cx+1,g.cy),-70,4);await espera(250);
      await deslize(cel(g.cx+4,g.cy),80,-6);await espera(300);
      const previa=await p.evaluate(()=>{const it=window.__obr.locais.find(i=>i.name==='Prévia · Portal');return it?it.commands.filter(c=>c[0]===5).length:0;});
      await fimMira('ok');await espera(1500);
      const ult=(await disparos()).at(-1);
      const setas=await p.evaluate(()=>window.__obr.locais.filter(i=>/:seta[01]$/.test(i.id)).length);
      confere('Portal: deslizar escolhe o lado da entrada e o da saída, com setas na prévia e no efeito',ult?.n==='Portal'&&JSON.stringify(ult.lados)==='[[-1,0],[1,0]]'&&previa>=4&&setas===2,JSON.stringify({lados:ult?.lados,previa,setas}));
      // token solto na entrada, vindo do lado da seta, sai na casa à direita da saída
      const mover=async(i,j)=>{await p.evaluate(([x,y])=>{const t=window.__obr.itens[1];t.position={x,y};},[(i+.5)*g.d,(j+.5)*g.d]);await emite(p,'itens');await espera(350);};
      await mover(g.cx,g.cy+1);await mover(g.cx+1,g.cy);
      const fim=await p.evaluate(()=>window.__obr.itens[1].position);
      confere('token solto no portal de entrada sai no quadrado vizinho à saída',Math.abs(fim.x-cel(g.cx+5,g.cy).x)<1&&Math.abs(fim.y-cel(g.cx+5,g.cy).y)<1,JSON.stringify([fim,cel(g.cx+5,g.cy),g.s1]));
      await p.evaluate(v=>{window.__obr.itens[1].position=v;},g.pos1);await emite(p,'itens');await espera(300);
      await dadosPM(pmAntes);
    }
    // os efeitos contínuos destas três ficam fora dos testes seguintes (poeira da Fissura, contagem de efeitos)
    await p.evaluate(a=>{JSON.parse(a).forEach((e,i)=>{const f=window.__obr.itens[i].metadata['br.almasimpuras/ficha'];if(f)f.efx=e||[];});},efxAntes);
    await emite(p,'itens');await espera(300);
    const pos=()=>p.evaluate(()=>window.__obr.itens.slice(0,2).map(i=>i.position));
    const antes=await pos();
    await iniciar('Passo Nebuloso');await abrirGasto();
    await custoUI.locator('#pagar').evaluate(b=>b.click());await espera(250);
    confere('Passo não entra em casa ocupada',await saldo()===10&&JSON.stringify(antes)===JSON.stringify(await pos())&&await p.locator('#miraTeste').count());
    await p.evaluate(()=>{const E=window.__obr;E.modos[E.modoAtivo].onToolClick({}, {pointerPosition:{x:675,y:75}});});
    await espera(180);await fimMira('ok');
    confere('Passo move após confirmar',(await pos())[0].x===675);
    await iniciar('Troca de Portais');await tocar(0);await fimMira('ok');
    confere('Troca simultânea',(await pos())[1].x===675&&(await pos())[0].x===antes[1].x);
    await p.evaluate(a=>a.forEach((v,i)=>window.__obr.itens[i].position=v),antes);await emite(p,'itens');
    confere('dois teletransportes e área esgotam o saldo exato',await saldo()===0);
    await dadosPM({pm:150,pmm:150});
    /* Teste da poeira */
    const cego=()=>p.evaluate(()=>window.__obr.locais.some(i=>i.id==='t2:kcego:i'));
    const moverAlvo=async v=>{
      await p.evaluate(v=>window.__obr.itens[1].position=v,v);
      await emite(p,'itens');await espera(300);
    };
    const antesF=await ficha(p,'t1');
    await iniciar('Fissura I');await fimMira('ok');await espera(300);
    const poeiraAberta=()=>p.evaluate(()=>window.__obr.locais.filter(i=>i.id.includes(':poeira:')&&i.uniforms.some(u=>u.name==='aberta'&&u.value===1)).length);
    const abertas=await poeiraAberta();
    confere('poeira começa pelas primeiras casas',abertas>0&&abertas<4);
    confere('Fissura cega na linha',await cego());
    await medir([1,1],[3,1]);await espera(130);
    confere('custo de duas casas difíceis',await valor()==='3 m  ·  Custo 6 m',await valor());
    await soltar('onToolUp');
    await moverAlvo({x:470,y:480});
    confere('sair da poeira retira Cego',!await cego());
    await moverAlvo(antes[1]);
    confere('voltar à poeira reaplica Cego',await cego());
    await espera(550);
    confere('poeira alcança as quatro casas',await poeiraAberta()===4);
    await p.evaluate(f=>window.__obr.itens[0].metadata['br.almasimpuras/ficha']=f,antesF);
    await emite(p,'itens');await espera(400);
    confere('encerrar Fissura retira Cego',!await cego());
    const painelMira=p.frameLocator('#miraTeste');
    const ajuste=async(r,m)=>{
      await painelMira.locator('#gear').evaluate(b=>b.click());
      await painelMira.locator('#dur').fill(r);
      await painelMira.locator('#alc').fill(m);
      confere('ajustes cabem no painel',await cabe());
      await painelMira.locator('form').evaluate(f=>f.requestSubmit());
      await espera(220);
    };
    await iniciar('Fissura no Ar');
    const cabe=()=>painelMira.locator('main').evaluate(el=>el.scrollWidth<=286&&el.offsetHeight<=182);
    confere('mira compacta com engrenagem cabe em 286 × 182',await cabe());
    await ajuste('2','1,5');
    confere('diminuir alcance invalida o alvo',await painelMira.locator('#ok').isDisabled());
    await ajuste('2','6');
    await tocar(1);await fimMira('ok');
    const corte=(await disparos()).at(-1);
    confere('alcance e rodadas no evento e duração no token',corte.n==='Fissura no Ar'&&corte.r===2&&corte.alcance===6&&(await ficha(p,'t1')).efx.some(e=>e.id===corte.id));
    await iniciar('Fissura no Ar');await fimMira('ok');
    confere('próxima conjuração volta ao padrão',(await disparos()).at(-1).r===0);
    await iniciar('Cacos de Gelo');await fimMira('ok');
    confere('cacos sem acerto presumido',(await disparos()).at(-1).acerto===false);
    await iniciar('Flecha Gélida');await fimMira('ok');
    confere('flecha com acerto manual',(await disparos()).at(-1).acerto===true);
    await iniciar('Flecha de Sangue');
    confere('a primeira vítima não basta',await painelMira.locator('#ok').isDisabled());
    await tocar(0);
    confere('segunda vítima distante não vale',await painelMira.locator('#ok').isDisabled());
    await tocar(1);await fimMira('ok');
    const sangue=(await disparos()).at(-1);
    confere('Flecha permite repetir a vítima',sangue.ferido==='t2'&&sangue.alvos.join()==='t2');
    await iniciar('Flecha de Sangue');
    await ajuste('','3');await tocar(0);await fimMira('ok');
    const outro=(await disparos()).at(-1);
    confere('segunda criatura e alcance ajustado',outro.ferido==='t2'&&outro.alvos.join()==='t1');
    await iniciar('Chão Escorregadio');await fimMira('ok');
    const chao=(await disparos()).at(-1);
    confere('gelo dura no quadrado confirmado',await p.evaluate(id=>window.__obr.locais.some(i=>i.id.includes(id+':agua')&&i.width===450),chao.id));
    await iniciar('Deteriorar Ferimento');await fimMira('ok');
    const marca=(await disparos()).at(-1);
    const gotas=()=>p.evaluate(id=>window.__obr.locais.filter(i=>i.id.includes(id+':agua')&&i.attachedTo==='t2').length,marca.id);
    confere('uma gota no alvo',await gotas()===1);
    const temporario=async v=>{
      await p.evaluate(v=>window.__obr.itens[1].metadata['br.almasimpuras/ficha'].pvt=v,v);
      await emite(p,'itens');await espera(290);
    };
    await temporario(2);
    confere('ganhar PV temporários conserva a gota',await gotas()===1);
    await temporario(1);await temporario(0);
    confere('espinhos uma vez e demais efeitos intactos',await gotas()===0&&
      (await disparos()).filter(i=>i.espinhos&&i.id===marca.id).length===1&&
      (await ficha(p,'t1')).efx.some(e=>e.id===chao.id));
    await iniciar('Deteriorar Ferimento');await fimMira('ok');
    await iniciar('Deteriorar Ferimento');await fimMira('ok');
    const hpAntes=(await ficha(p,'t2')).pv;
    await p.evaluate(()=>window.__obr.itens[1].metadata['br.almasimpuras/ficha'].pv--);
    await emite(p,'itens');await espera(450);
    confere('gotas independentes sem dano automático',!(await ficha(p,'t1')).efx.some(e=>e.n==='Deteriorar Ferimento')&&
      (await ficha(p,'t2')).pv===hpAntes-1&&(await disparos()).filter(e=>e.espinhos).length===3);
    await p.evaluate(v=>window.__obr.itens[1].metadata['br.almasimpuras/ficha'].pv=v,hpAntes);
    await emite(p,'itens');
    await iniciar('Retorno');await fimMira('ok');
    confere('trajeto de retorno confirmado',(await disparos()).at(-1).mesmaOrigem===true);
    const anteriorBesta=await ficha(p,'t2');
    await iniciar('Invocar Espírito da Natureza I');
    await custoUI.locator('#cm').selectOption('3');await espera(190);await fimMira('ok');
    const bCeus=await ficha(p,'t2');
    confere('miniatura com ficha dos Céus na categoria Sagrada',bCeus.pv===26&&bCeus.ca===18&&bCeus.rec[0].n==='Vórtex'&&bCeus.rec[0].v===3);
    confere('besta e mana no evento',(await disparos()).at(-1).besta==='Céus'&&(await disparos()).at(-1).el==='Ar');
    await p.evaluate(f=>window.__obr.itens[0].metadata['br.almasimpuras/ficha']=f,antesF);
    await emite(p,'itens');await espera(1050);
    confere('miniatura recebe a ficha original',JSON.stringify(await ficha(p,'t2'))===JSON.stringify(anteriorBesta));
    await iniciar('Invocar Espírito da Natureza I');
    await p.evaluate(()=>{
      const E=window.__obr;
      E.modos[E.modoAtivo].onToolClick({}, {pointerPosition:{x:75,y:525}});
    });
    await espera(220);await fimMira('ok');await espera(1930);
    const conj=(await disparos()).at(-1);
    const criatura=await ficha(p,conj.espirito);
    confere('casa livre cria um token com barras, CA e animação vinculada',conj.espirito!=='t2'&&criatura.pv===6&&criatura.ca===16&&
      await p.evaluate(id=>[':pv:n',':rbesta:n',':ca:n'].every(fim=>window.__obr.locais.some(i=>i.id===id+fim))&&
        window.__obr.locais.some(i=>i.id.endsWith(':natureza')&&i.attachedTo===id),conj.espirito));
    await p.evaluate(id=>window.__obr.itens.find(t=>t.id===id).metadata['br.almasimpuras/ficha'].pv=0,conj.espirito);
    await emite(p,'itens');await espera(1100);
    confere('zero PV encerra a invocação e apaga apenas o token gerado',!(await ficha(p,'t1')).efx.some(e=>e.id===conj.id)&&
      await p.evaluate(id=>!window.__obr.itens.some(t=>t.id===id),conj.espirito));
    await p.evaluate(f=>window.__obr.itens[0].metadata['br.almasimpuras/ficha']=f,antesF);
    await emite(p,'itens');await espera(350);
    await dadosPM({pm:originalPM.pm,pmm:originalPM.pmm});
    const orig=await ficha(p,'t1');
    const sab=async v=>{
      await p.evaluate(v=>window.__obr.itens[0].metadata['br.almasimpuras/ficha'].mdM={sab:v},v);
      await emite(p,'itens');await espera(240);
    };
    const extra=await p.evaluate(()=>{
      const a=window.__obr.itens,i=a.length;
      for(let k=0;k<3;k++)a.push({...structuredClone(a[1]),id:'extra'+k,name:'Extra '+k,metadata:{}});
      return i;
    });
    const mir=p.frameLocator('#miraTeste');
    await p.evaluate(i=>window.__obr.itens[i].position={x:2100,y:180},extra);
    for(const n of ['Grito de Guerra','Estrategista','Resposta Tática','Lanças de Terra']){
      await iniciar(n);await tocar(extra);
      confere(n+' rejeita alvo distante',(await mir.locator('#mira p').innerText()).includes('a até '));
      await fimMira('sair');
    }
    await p.evaluate(i=>window.__obr.itens[i].position={...window.__obr.itens[1].position},extra);
    await sab(1);await iniciar('Guardião do Refúgio');
    await tocar(extra);
    confere('SAB +1 bloqueia excedente', (await mir.locator('#mira p').innerText()).includes('Limite de 1'));
    await tocar(1);await tocar(0);
    confere('Guardião exclui o próprio caçador',await mir.locator('#ok').isDisabled());
    await sab(2);
    await mir.getByLabel('Escolher criatura').selectOption('extra0',{timeout:3000});await espera(170);
    await tocar(1);
    confere('lista e mapa compartilham SAB +2',(await mir.locator('#mira p').innerText()).includes('2/2'));
    await sab(0);
    confere('SAB zero retira seleção',await mir.locator('#ok').isDisabled());
    await sab(1);await tocar(1);await fimMira('ok');
    confere('apenas outra criatura recebe Guardião',(await disparos()).at(-1).alvos.join()==='t2');
    for(const n of ['Equinócio','Fado']){
      await iniciar(n);
      if(n==='Equinócio'){
        confere('Noite antes da área',(await mir.locator('strong').innerText()).includes('Noite'));
        await tocar(1);
      }
      await tocar(extra);await tocar(extra+1);await tocar(extra+2);
      confere(n+' bloqueia o quarto alvo',(await mir.locator('#mira p').innerText()).includes('Limite de 3'));
      await fimMira('sair');
    }
    await p.evaluate(([i,f])=>{window.__obr.itens.splice(i,3);window.__obr.itens[0].metadata['br.almasimpuras/ficha']=f;},[extra,orig]);
    {
      const samurai=(await import('../src/app-ficha.js')).paraToken({
        id:'samurai',cls:[{n:'Samurai',l:4}],f:{sab:12,pv:16,pvm:16,ca:15,pvt:0},posturasSamurai:['Postura da Pedra','Postura do Fogo','Postura do Vento']
      });
      await p.evaluate(r=>window.__obr.itens[0].metadata["br.almasimpuras/ficha"]={...r,jog:["j1"],hist:[],efx:[],temporarios:[]},samurai);
      await emite(p,'itens');await espera(400);
      const acoesSamurai=p.frameLocator('#menu'), painelSamurai=p.frameLocator('#modal');
      await acoesSamurai.locator('[data-hu=kamae]').click({timeout:3500});
      const pedra=painelSamurai.locator('[data-kamae="Postura da Pedra"]');
      await pedra.waitFor({state:'visible',timeout:3500});
      confere('Samurai 4 oferece duas posturas na seção da classe',await painelSamurai.locator('[data-kamae]').count()===2);
      const estilo=await p.locator('#modal').evaluate(x=>{const antes=x.style.cssText;x.style.width='345px';x.style.height='580px';return antes;});
      await espera(350);
      confere('Cartão de postura cabe em 345 px',await painelSamurai.locator('[data-hab=kamae]').evaluate(x=>x.scrollWidth<=x.clientWidth+2));
      await pedra.click({timeout:3500});await espera(450);
      const emPedra=await ficha(p,'t1');
      confere('Pedra gasta o último uso e concede PV temporários',emPedra.rec.find(r=>r.hab==='kamae').v===0&&emPedra.pvt===1);
      await painelSamurai.locator('[data-a=fechar]').click({timeout:3500});await espera(300);
      await acoesSamurai.locator('[data-hu=kamae]').click({timeout:3500});
      await painelSamurai.locator('[data-kamae="Postura do Fogo"]').click({timeout:3500});await espera(450);
      const emFogo=await ficha(p,'t1');
      confere('Troca sem saldo mantém duração, retira Pedra e aplica CA',emFogo.ca===13&&emFogo.pvt===0&&emFogo.efx.some(e=>e.n==='Postura do Fogo'&&e.r===10));
      await painelSamurai.locator('[data-a=fechar]').click({timeout:3500});await espera(300);
      const abrirDuelo=()=>acoesSamurai.locator('[data-hu=ketto]').click({timeout:3500});
      await abrirDuelo();
      await p.waitForSelector('#miraTeste',{state:'attached',timeout:3500});await espera(250);
      await tocar(1);await fimMira('sair');
      confere('Cancelar o desafio mantém o uso', (await ficha(p,'t1')).rec.find(r=>r.hab==='ketto').v===1);
      await abrirDuelo();
      await p.waitForSelector('#miraTeste',{state:'attached',timeout:3500});await espera(250);
      await tocar(1);await fimMira('ok');
      const emDuelo=await ficha(p,'t1');
      confere('Kettō confirmado atinge somente o adversário e coexiste com a postura',emDuelo.rec.find(r=>r.hab==='ketto').v===0&&
        emDuelo.efx.some(e=>e.hab==='ketto'&&e.alvos.length===1&&e.alvos[0]==='t2')&&emDuelo.efx.some(e=>e.hab==='kamae'));
      const jogador=await pagina('/teste/mesa.html?papel=PLAYER&sel=t1');
      const espelhar=async ()=>{
        await jogador.evaluate(itens=>window.__obr.itens=itens,await p.evaluate(()=>window.__obr.itens));await emite(jogador,'itens');await espera(450);
      };
      await espelhar();
      const ativos=pg=>pg.evaluate(()=>window.__obr.locais.filter(i=>i.id.startsWith('t1:conj:')).map(i=>i.attachedTo).sort().join());
      confere('Postura e dois selos em ambos os clientes',(await ativos(p))==='t1,t1,t2'&&(await ativos(jogador))==='t1,t1,t2');
      await jogador.evaluate(()=>window.__obr.itens[1].visible=false);await emite(jogador,'itens');await espera(480);
      confere('Ocultar o desafiado esconde o selo dele',await ativos(jogador)==='t1,t1');
      await espelhar();
      const combate=await pagina('/iniciativa.html?acao=1',{width:320,height:540});
      await combate.evaluate(its=>window.__obr.itens=its,await p.evaluate(()=>window.__obr.itens));
      await emite(combate,'itens');await espera(360);
      await combate.locator('[data-ia=todos]').click({timeout:3500});await espera(380);
      await combate.locator('[data-ia=fim]').click({timeout:3500});await espera(380);
      const fimCombate=await ficha(combate,'t1');
      confere('Encerrar a iniciativa remove apenas o duelo',!fimCombate.efx.some(e=>e.hab==='ketto')&&fimCombate.efx.some(e=>e.hab==='kamae'));
      await combate.close();
      const antesDuelo=await ficha(p,'t2');
      await p.evaluate(()=>{window.__obr.itens[1].metadata['br.almasimpuras/ficha'].pv=0;});
      await emite(p,'itens');await espera(450);
      confere('Queda do adversário encerra Kettō',!(await ficha(p,'t1')).efx.some(e=>e.hab==='ketto'));
      await p.evaluate(([f,g])=>{
        window.__obr.itens[0].metadata['br.almasimpuras/ficha']=f;
        window.__obr.itens[1].metadata['br.almasimpuras/ficha']=g;
      },[orig,antesDuelo]);
      await espelhar();
      confere('Sem resíduos de VFX depois de encerrar',!(await ativos(jogador)));
      await jogador.close();
      await p.locator('#modal').evaluate((x,v)=>x.style.cssText=v,estilo);
    }
    const fichaAprendida=(await import('../src/app-ficha.js')).paraToken({
      cls:[{n:'Caçador',l:4},{n:'Elementar',l:4}],focosCaca:['Tensionar','Preparo','Disparo Preciso'],dobras:['Mirada','Certeira']
    });
    await p.evaluate(r=>Object.assign(window.__obr.itens[0].metadata['br.almasimpuras/ficha'],r),fichaAprendida);
    await emite(p,'itens');await espera(400);
    const escModal=p.frameLocator('#modal'), recurso=async h=>(await ficha(p,'t1')).rec.find(r=>r.hab===h).v;
    const escolher=async(h,n)=>{
      await p.frameLocator('#menu').locator('[data-hu="'+h+'"]').click({timeout:3500});
      const linha=escModal.locator('[data-hab="'+h+'"]');
      await linha.waitFor({state:'visible',timeout:3500});
      confere('somente opções aprendidas de '+h,await linha.locator('[data-efn]').count()===(h==='dobras'?2:3)
        && !(await escModal.locator('[data-efn="Dobra Acelerada"],[data-efn="Recuar"]').count()));
      if(h==='foco-caca')await linha.screenshot({path:'/tmp/foco-owl.png'});
      await linha.locator('[data-efn="'+n+'"]').click({timeout:3000});
      await p.waitForSelector('#miraTeste',{state:'attached',timeout:3000});await espera(220);
    };
    await escolher('foco-caca','Preparo');
    confere('abrir escolhas preserva foco',await recurso('foco-caca')===3);
    await fimMira('ok');
    confere('Preparo consome dois pontos',await recurso('foco-caca')===1);
    await escolher('dobras','Dobra Mirada');await tocar(1);await fimMira('sair');
    confere('cancelar Dobra Mirada preserva dados',await recurso('dobras')===2);
    await escolher('dobras','Dobra Mirada');await tocar(1);await fimMira('ok');
    confere('Dobra Mirada consome um dado no alvo',await recurso('dobras')===1 && (await disparos()).at(-1).alvos[0]==='t2');
    await iniciar('Tensionar','foco-caca');
    await p.evaluate(()=>window.__obr.itens[0].metadata['br.almasimpuras/ficha'].app.focosCaca=[]);
    await p.frameLocator('#miraTeste').locator('#ok').evaluate(b=>b.click());await espera(180);
    confere('escolha retirada antes de confirmar não gasta foco',await recurso('foco-caca')===1);
    await fimMira('sair');
    await p.evaluate(f=>window.__obr.itens[0].metadata['br.almasimpuras/ficha']=f,orig);
    await emite(p,'itens');await espera(400);
    await p.evaluate(()=>{
      const E=window.__obr, f=E.itens[0].metadata['br.almasimpuras/ficha'];
      f.app={cls:'Caçador 3'};f.rec.push({id:'p',hab:'presa',v:1,m:1,n:'Presa'});
    });
    await iniciar('Presa Jurada','presa');await fimMira('sair');
    confere('cancelamento preserva o uso',(await ficha(p,'t1')).rec.find(r=>r.hab==='presa').v===1);
    await emite(p,'itens');await espera(450);
    await p.evaluate(()=>window.__obr.falhaMira=true);
    await p.frameLocator('#menu').locator('[data-hu=presa]').click({timeout:3500});
    const seletor=p.frameLocator('#miraTeste').getByLabel('Escolher criatura');
    await seletor.selectOption('t2',{timeout:3500});
    await espera(200);await fimMira('ok');
    confere('Presa Jurada pelo botão e lista mesmo sem ferramenta',(await disparos()).at(-1).alvos[0]==='t2');
    await p.evaluate(()=>window.__obr.falhaMira=false);
    await dadosPM({pm:21,pmm:21});
    for(const n of ['Confundir Mente','Armadura de Terra','Lâmina de Fogo']){
      await iniciar(n);await fimMira('ok');
    }
    await espera(1130); // A Armadura e a Lâmina dão lugar aos efeitos sustentados.
    const ac=await ficha(p,'t1');
    confere('magias contínuas descontam PM com o efeito no histórico',ac.pm===0 && ['efx','pm'].every(k=>ac.hist[0].m.some(m=>m[0]===k)));
    await dadosPM({pm:orig.pm,pmm:orig.pmm});
    confere('quatro efeitos no alvo, saldos e durações independentes', ac.rec.find(r=>r.hab==='presa').v===0 && ac.efx.map(e=>e.r).join()==='0,3,600,5' &&
      await p.evaluate(()=>window.__obr.locais.filter(i=>i.id.includes(':conj:')&&i.attachedTo==='t2').length===4));
    confere('rótulos cabem na própria casa',await p.evaluate(()=>{
      const E=window.__obr;
      return ['t2:pv:n','t2:pm:n'].every(id=>{
        const it=E.locais.find(i=>i.id===id),x=it.position.x-E.itens[1].position.x;
        return x>=-75&&x+it.text.width<=75;
      });
    }));
    await p.evaluate(f=>window.__obr.itens[0].metadata['br.almasimpuras/ficha']=f,orig);
    await emite(p,'itens');await espera(500);
    const m = p.frameLocator('#menu');
    await m.locator('input[data-k=pvt]').click(); await p.keyboard.type('-1'); await p.keyboard.press('Enter'); await espera(400);
    confere('PV temporário muda pelo próprio número', (await ficha(p, 't1')).pvt === 9);
    /* 3. digitar com a cena mudando (bug 0.7.0) */
    await p.evaluate(() => { window.__mexe = setInterval(() => { const E = window.__obr, i = E.itens.find(x => x.id === 't2'); i.position.x += 1; (E.ouv.itens || []).forEach(f => f(JSON.parse(JSON.stringify(E.itens)))); }, 150); });
    await m.locator('input[data-k=pv]').click(); await p.keyboard.press('Control+A'); await p.keyboard.type('12', { delay: 250 }); await p.keyboard.press('Enter'); await espera(400);
    await p.evaluate(() => clearInterval(window.__mexe));
    confere('campo não perde o que se digita', (await ficha(p, 't1')).pv === 12);
    /* 4. condição e rodada */
    await p.evaluate(() => { const i = window.__obr.itens.find(x => x.id === 't1'); i.metadata['br.almasimpuras/ficha'].cond = [{ id: 'caido', r: 1 }]; });
    await emite(p, 'itens'); await espera(400);
    const pop = p.frameLocator('#pop');
    await pop.locator('[data-aba=mestre]').click(); await espera(300); await pop.locator('[data-a=rodada]').click(); await espera(600);
    confere('Próxima rodada acaba a condição de 1 rodada', !(await ficha(p, 't1')).cond.length);
    const asas=m.locator('[data-hu=asas-demoniacas]');
    confere('sem raça não recebe Asas Demoníacas',!(await asas.count()));
    await p.evaluate(()=>window.__obr.itens[0].metadata['br.almasimpuras/ficha'].app={raca:'Demônio',cls:''});
    await emite(p,'itens');await espera(650);
    await asas.click({timeout:3000});await espera(350);
    const negras=()=>p.evaluate(()=>window.__obr.locais.some(i=>i.id==='t1:voo:asas'&&i.uniforms[0].value===0));
    confere('Asas Demoníacas automáticas, sem decolagem forçada',await negras() && (await ficha(p,'t1')).asasR===10 && !(await ficha(p,'t1')).alturaQ && await asas.isEnabled() && (await asas.innerText()).includes('Desativar asas'));
    await p.evaluate(()=>window.__obr.itens[0].metadata['br.almasimpuras/ficha'].alturaQ=2);
    await emite(p,'itens');await espera(300);
    await m.locator('[data-a=avancado]').click();
    const vooD=p.frameLocator('#modal');
    await vooD.locator('[data-sec=voo] summary').click({timeout:3000});
    await vooD.locator('[data-voo="0"]').click({timeout:3000});await espera(320);
    confere('pousar preserva o minuto obrigatório',await negras() && (await ficha(p,'t1')).asasR===10 && !(await ficha(p,'t1')).alturaQ && !(await vooD.locator('[data-a=desativarvoo]').count()));
    // 0.21.2: dá para desativar as asas antes do fim do minuto, sem devolver o uso
    await vooD.locator('[data-a=desativarasas]').click({timeout:3000});await espera(400);
    confere('desativar as Asas Demoníacas',!await negras() && !(await ficha(p,'t1')).asasR && await asas.isDisabled());
    await p.evaluate(()=>window.__obr.itens[0].metadata['br.almasimpuras/ficha'].asasR=10);
    await emite(p,'itens');await espera(400);
    // 0.21.3: o botão das asas no menu do token também desativa
    await asas.click({timeout:3000});await espera(400);
    confere('botão do menu desativa as asas',!await negras() && !(await ficha(p,'t1')).asasR && await asas.isDisabled());
    await p.evaluate(()=>window.__obr.itens[0].metadata['br.almasimpuras/ficha'].asasR=10);
    await emite(p,'itens');await espera(400);
    await vooD.locator('[data-a=fechar]').click();
    for(let i=0;i<9;i++){await pop.locator('[data-a=rodada]').click();await espera(120);}
    confere('asas ainda presentes na décima rodada',await negras() && (await ficha(p,'t1')).asasR===1);
    await pop.locator('[data-a=rodada]').click();await espera(500);
    confere('expiração tira asas e altura, sem devolver o uso',!await negras() && !(await ficha(p,'t1')).alturaQ && await asas.isDisabled());
    await m.locator('[data-a=avancado]').click();
    const janela=p.frameLocator('#modal');
    const secoes=janela.locator('details[data-sec]');
    await secoes.first().waitFor({timeout:3000});
    const ordem=await secoes.evaluateAll(ds=>ds.map(d=>d.dataset.sec));
    confere('ordem do painel avançado do token',ordem.join() === 'rec,efx,hab,cond,voo,mana,bib,rap,mods,app,perm,hist',ordem.join(' '));
    // 0.21.1: no PC a barra de atalhos anda com a roda do mouse, as setas e o arraste
    const nav=janela.locator('.atalhos');
    await nav.hover(); await p.mouse.wheel(0,240); await espera(250);
    const rolou=await nav.evaluate(n=>n.scrollLeft);
    confere('roda do mouse move os atalhos',rolou>0 && await janela.locator('.atseta:not(.dir)').isVisible());
    await janela.locator('.atseta:not(.dir)').click(); await espera(600);
    confere('seta volta os atalhos',await nav.evaluate(n=>n.scrollLeft)<rolou);
    const caixa=await nav.boundingBox();
    await p.mouse.move(caixa.x+caixa.width-70,caixa.y+caixa.height/2); await p.mouse.down();
    await p.mouse.move(caixa.x+40,caixa.y+caixa.height/2,{steps:6}); await p.mouse.up(); await espera(200);
    confere('arrastar com o mouse move os atalhos sem abrir seção',await nav.evaluate(n=>n.scrollLeft)>0 && !await janela.locator('details[data-sec][open]').count());
    // Efeitos e Magias: favoritos, filtros e efeito criado (0.20.0)
    await janela.locator('[data-ir=bib]').click();await espera(300);
    await janela.locator('[data-bab=todos]').click();
    await janela.locator('[data-fav="n:Palma de Thenebris II"]').click();
    await janela.locator('[data-bab=fav]').click();await espera(150);
    const buscaBib=janela.locator('.efl.bib').locator('xpath=..').locator('[data-efb]');
    const visiveis=()=>janela.locator('.efl.bib .efc:not([hidden])').evaluateAll(l=>l.map(x=>x.dataset.k));
    confere('aba Favoritos mostra só a estrela marcada',(await visiveis()).join()==='n:Palma de Thenebris II');
    await janela.locator('[data-bab=todos]').click();await buscaBib.pressSequentially('Fissura',{delay:20});await espera(150);
    confere('busca filtra a lista de Efeitos e Magias',(await visiveis()).join()==='n:Fissura I,n:Fissura II,n:Fissura no Ar');
    await buscaBib.fill('');await janela.locator('[data-bab=fav]').click();await espera(100);
    await janela.locator('[data-bab=todos]').click();await janela.locator('[data-bf=mana]').selectOption('Trevas');await espera(150);
    const trevas=await visiveis();
    confere('filtro de mana',trevas.length>5&&trevas.includes('n:Redirecionar Ataque II')&&!trevas.includes('n:Fissura I')&&trevas.includes('n:Envolver Elemento I')&&trevas.includes('n:Invocar Espírito da Natureza I'));
    await janela.locator('[data-bf=mana]').selectOption('');
    await janela.locator('[data-a=efpnovo]').click();await espera(200);
    const ce=k=>janela.locator('[data-ce-'+k+']');
    await janela.locator('[data-efpn]').fill('Escudo de Ossos');await ce('tipo').selectOption('escudo');
    await ce('un').selectOption('r');await ce('dur').fill('3');
    await ce('el').selectOption('Fogo');await ce('anim').selectOption('efx:impacto');
    await ce('dur').focus();
    await p.evaluate(()=>{
      const E=window.__obr;
      E.itens[0].metadata['br.almasimpuras/ficha'].ca=16;
      E.ouv.itens.forEach(fn=>fn(structuredClone(E.itens)));
    });
    await ce('dur').blur();await espera(120);
    await p.evaluate(()=>window.__obr.ouv.party.forEach(fn=>fn([])));
    const lerCriacao=()=>janela.locator('.efp').evaluate(el=>['[data-efpn]','[data-ce-tipo]','[data-ce-el]','[data-ce-un]','[data-ce-dur]','[data-ce-anim]'].map(q=>el.querySelector(q).value));
    confere('atualizações da ficha e da mesa preservam os campos do efeito',
      JSON.stringify(await lerCriacao())===JSON.stringify(['Escudo de Ossos','escudo','Fogo','r','3','efx:impacto']));
    await janela.locator('[data-a=efpsalva]').click();await espera(400);
    const criados=await visiveis();
    confere('efeito criado aparece no filtro Criados por mim',criados.length===1&&criados[0].startsWith('p:'));
    // 0.41.0: ★ e ✕ separados e à mostra; o efeito é deste personagem e aparece em Magias e Habilidades
    const lugar=await janela.locator('.efl.bib .efc:not([hidden])').evaluate(c=>{const r=s=>c.querySelector(s).getBoundingClientRect(),a=r('.fav'),b=r('.efx-apaga'),o=c.getBoundingClientRect(),no=(x,s)=>document.elementFromPoint(x.x+x.width/2,x.y+x.height/2)?.closest(s);
      c.scrollIntoView({block:'center'});const a2=r('.fav'),b2=r('.efx-apaga');return {sep:a.right<=b.left+1,dentro:b.bottom<=o.bottom+1&&b.right<=o.right+1,toca:!!no(a2,'.fav')&&!!no(b2,'.efx-apaga'),tam:Math.min(a.height,b.height)};});
    confere('★ e ✕ do efeito criado não se cobrem '+JSON.stringify(lugar),lugar.sep&&lugar.dentro&&lugar.toca&&lugar.tam>=40);
    await janela.locator('[data-ir=efx]').click();await espera(300);
    confere('efeito criado aparece em Magias e Habilidades',await janela.locator('[data-sec=efx] [data-efp]').filter({hasText:'Escudo de Ossos'}).isVisible());
    if(process.env.FOTO_EF)await janela.locator('[data-sec=efx]').screenshot({path:process.env.FOTO_EF});
    await janela.locator('[data-ir=bib]').click();await espera(300);
    if(process.env.FOTO_EF)await janela.locator('[data-sec=bib]').screenshot({path:process.env.FOTO_EF.replace('.png','-bib.png')});
    await janela.locator('.efl.bib [data-efp]').click();await espera(400);
    confere('efeito criado contínuo vai para o token',(await ficha(p,'t1')).efx.some(e=>e.n==='Escudo de Ossos'&&e.r===3&&e.k==='impacto'&&e.el==='Fogo'));
    await janela.locator('[data-a=efpnovo]').click();
    const vazio=await lerCriacao();
    confere('novo efeito começa limpo após salvar',!vazio[0]&&vazio[3]==='inst'&&vazio[5]==='off');
    await janela.locator('[data-efpn]').fill('Descartar');
    await janela.locator('[data-a=efpcancela]').click();
    await janela.locator('[data-a=efpnovo]').click();
    confere('cancelar descarta o rascunho',JSON.stringify(await lerCriacao())===JSON.stringify(vazio));
    await janela.locator('[data-efpn]').fill('Guarda baixa');
    await ce('tipo').selectOption('fraco');
    await ce('un').selectOption('min');
    await ce('mais').click();
    await ce('k').selectOption('ca');
    await ce('v').fill('0');
    await janela.locator('[data-a=efpsalva]').click();
    confere('modificador de valor zero não fecha o editor',await ce('v').isVisible());
    await ce('v').fill('-2');
    await ce('dur').fill('3');
    await ce('anim').selectOption('fraco');
    await ce('el').selectOption('Terra');
    await ce('aura').selectOption('trevas');
    await p.evaluate(()=>window.__obr.ouv.party.forEach(fn=>fn([])));
    const guarda=async()=> (await ficha(p,'t1')).temporarios?.filter(e=>e.n==='Guarda baixa')||[];
    await janela.locator('[data-a=efpsalva]').click();
    const cartao=janela.locator('.efl.bib [data-efp]').filter({hasText:'Guarda baixa'});
    confere('salvar o modelo não aplica a penalidade',await cartao.isVisible()&&!(await guarda()).length);
    await cartao.click();await espera(400);
    const [efeitoGuarda]=await guarda();
    confere('efeito aplica ajuste, duração, animação e aura',efeitoGuarda?.valores.ca===-2&&efeitoGuarda.r===30&&efeitoGuarda.anim==='fraco'&&efeitoGuarda.elemento==='Terra'&&efeitoGuarda.aura?.e==='trevas');
    confere('aura do efeito desenhada no token',await p.evaluate(()=>window.__obr.locais.some(i=>i.id==='br.almasimpuras/efxaura:t1')));
    await cartao.click();await espera(400);
    const renovados=await guarda();
    confere('reaplicar mantém uma única fonte',renovados.length===1&&renovados[0].id===efeitoGuarda.id);
    await janela.locator('[data-ir=mods]').click();await espera(400);
    await janela.locator('[data-sec=mods] [data-fim-mod="'+efeitoGuarda.id+'"]').click();await espera(400);
    confere('encerrar remove o modificador e preserva o modelo',!(await guarda()).length&&await cartao.count()===1);
    await espera(300);
    confere('aura sai junto com o efeito',await p.evaluate(()=>!window.__obr.locais.some(i=>i.id==='br.almasimpuras/efxaura:t1')));
    await janela.locator('[data-ir=bib]').click();await espera(400);
    await janela.locator('[data-bf=tipo]').selectOption('');
    await janela.locator('[data-ir=bib]').click();
    await janela.locator('[data-sec=hab] summary').click({timeout:3000});
    await janela.locator('[data-desc]').click();await espera(350);
    confere('Descanso recupera Asas Demoníacas',await asas.isEnabled());
    await p.close(); p = await pagina('/teste/mesa.html?papel=PLAYER&sel=t1');
    const jogador = p.frameLocator('#menu');
    /* Habilidades de uma ficha vinculada e barra manual de mesmo nome. */
    await p.evaluate(() => {
      const f = window.__obr.itens.find(x => x.id === 't1').metadata['br.almasimpuras/ficha'];
      f.app = { cls: 'Paladino 2' };
      f.rec = [{ id: 'auto', hab: 'pal-divina', n: 'Divina', m: 1, v: 1, ap: 1, mAuto: false },
        { id: 'manual', n: 'Divina', v: 2, m: 3 }];
    });
    await emite(p, 'itens'); await espera(700);
    const divina = jogador.locator('[data-hu="pal-divina"]');
    confere('botão de usos sem bloco duplicado', (await divina.innerText()).includes('0/1 usados') && await jogador.locator('.bl[data-r]').count() === 1);
    confere('só a barra manual no mapa', await p.evaluate(() => {
      const ids = window.__obr.locais.map(i => i.id);
      return ids.includes('t1:rmanual:f') && !ids.includes('t1:rauto:f');
    }));
    await divina.click(); await espera(400);
    confere('gastou o último uso', await divina.isDisabled() && (await divina.innerText()).includes('1/1 usados'));
    await jogador.locator('[data-a=avancado]').click();
    await p.locator('#modal').evaluate(el => el.width = '320');
    const av = p.frameLocator('#modal');
    await av.locator('[data-sec=voo] summary').click();
    await av.locator('[data-voo="1"]').click();await espera(350);
    const vooItens=()=>p.evaluate(()=>window.__obr.locais.filter(i=>i.id.startsWith('t1:voo:')));
    confere('subir ativa ar sem gastar Surto',(await vooItens()).some(i=>i.id.endsWith(':mana')&&i.uniforms.find(u=>u.name==='ativ').value===1)&&!(await ficha(p,'t1')).surto);
    await av.locator('[data-voo-estilo]').selectOption({label:'Asas negras'});
    await av.locator('[data-voo-estilo]').blur();await espera(350);
    await av.locator('[data-altura]').fill('3');await av.locator('[data-altura]').blur();await espera(350);
    confere('altitude digitada e asas presas ao token',(await vooItens()).some(i=>i.attachedTo==='t1'&&i.id.endsWith(':asas'))&&(await vooItens()).some(i=>i.text?.plainText==='3 m'));
    await medir([3,1],[1,1]);await espera(300);
    confere('voo ascendente mostra distância e custo',await valor()==='4,5 m  ·  Custo 7,5 m',await valor());
    await soltar('onToolUp');
    await medir([1,1],[3,1]);await espera(300);
    confere('descer sem adicional',await valor()==='4,5 m');
    await soltar('onToolDragEnd');
    await av.locator('[data-voo-estilo]').selectOption({label:'Asas de luz'});await av.locator('[data-voo-estilo]').blur();await espera(300);
    confere('troca de plumagem',(await vooItens()).some(i=>i.id.endsWith(':asas')&&i.uniforms[0].value===1));
    await av.locator('[data-voo="0"]').click();await espera(300);
    confere('pousar mantém o efeito sem altitude',(await vooItens()).map(i=>i.id).join()==='t1:voo:asas');
    await av.locator('[data-a=desativarvoo]').click({timeout:3000});await espera(300);
    confere('desativar remove as asas',!(await vooItens()).length);
    await av.locator('[data-sec=voo] summary').click();
    // 0.21.0: as habilidades do Paladino ficam em Servir Divindade
    await av.locator('[data-ir=cl-divindade]').click(); await espera(300);
    confere('seção própria do Paladino', await av.locator('details[data-sec=cl-divindade] [data-hab=pal-divina]').count() === 1 && !await av.locator('details[data-sec=hab] [data-hab=pal-divina]').count());
    confere('usos visíveis no celular', await av.locator('.usos[data-r=auto]').evaluate(el =>
      [...el.querySelectorAll('input')].every(i => i.getBoundingClientRect().right <= innerWidth)) &&
      await divina.locator('b').evaluate(el => el.scrollWidth <= el.clientWidth));
    const edita = async (k, v) => {
      const campo = av.locator('.usos[data-r=auto] [data-rk=' + k + ']');
      await campo.fill(v); await campo.blur(); await espera(400);
    };
    await edita('m', '5'); await edita('v', '3');
    confere('total e saldo manuais', (await divina.innerText()).includes('2/5 usados'));
    await edita('m', '2');
    confere('limita saldo ao reduzir total', (await divina.innerText()).includes('0/2 usados'));
    await edita('v', '0');
    await av.locator('[data-ir=hab]').click(); await espera(300);
    await av.locator('[data-desc]').click(); await espera(400);
    confere('descanso recupera total manual', (await divina.innerText()).includes('0/2 usados'));
    await av.locator('[data-ir=cl-divindade]').click(); await espera(300);
    await av.locator('[data-mauto="pal-divina"]').click(); await espera(400);
    confere('restaura total automático', (await divina.innerText()).includes('0/1 usados'));
    await p.evaluate(() => {
      const f = window.__obr.itens.find(t => t.id === 't1').metadata['br.almasimpuras/ficha'];
      f.app = { cls: 'Elementar 4 / Paladino 2', tot: { md: { int: 4, car: 2 } } };
      f.pm = 1;
    });
    await emite(p, 'itens'); await espera(600);
    await av.locator('[data-sec=surto] summary').click();
    const rodadas = av.locator('[data-sr]');
    const entrar = av.locator('[data-sec=surto] [data-a=surto]');
    confere('Surto e Divina calculados pela ficha', await rodadas.inputValue() === '7' && await av.locator('[data-dur=pal-divina]').inputValue() === '5');
    await entrar.click(); await espera(500);
    const ativo = await ficha(p, 't1');
    confere('Entrar em Surto usa duração, desconta uso e recupera PM', ativo.surto?.r === 7 && ativo.pm === 7 && ativo.rec.find(r => r.hab === 'surto').v === 0);
    await entrar.click(); await espera(350);
    await entrar.click(); await espera(350);
    confere('sem usos não reativa nem ganha PM', !(await ficha(p,'t1')).surto && (await ficha(p,'t1')).pm === 7);
    await rodadas.fill('9'); await rodadas.blur(); await espera(400);
    // Uma seção aberta por vez (0.20.0): o atalho reabre Habilidades e fecha Surto.
    await av.locator('[data-ir=hab]').click(); await espera(400);
    confere('atalho abre uma seção e fecha a outra', await av.locator('details[data-sec=hab]').evaluate(d => d.open) && !await av.locator('details[data-sec=surto]').evaluate(d => d.open));
    await av.locator('[data-desc]').click(); await espera(400);
    await jogador.locator('[data-hu=surto]').click(); await espera(500);
    confere('atalho usa duração manual', (await ficha(p,'t1')).surto?.r === 9);
    await av.locator('[data-ir=surto]').click(); await espera(400);
    await av.locator('[data-sec=surto] [data-dauto=surto]').click(); await espera(400);
    confere('voltar ao automático preserva duração em andamento', await rodadas.inputValue() === '7' && (await ficha(p,'t1')).surto.r === 9);
    await p.close(); p=await pagina('/teste/mesa.html');
    const gm=p.frameLocator('#pop');
    await gm.locator('[data-aba=mestre]').click();
    await gm.locator('[data-s="pmNpc:gm"]').click({timeout:3000});
    await espera(300);
    confere('Mestre configura mana e continua vendo PM',await p.evaluate(()=>window.__obr.sala['br.almasimpuras/sala'].pmNpc==='gm'&&window.__obr.locais.some(i=>i.id==='t2:pm:f')));
    const vidaMana=async (pv,pm)=>{
      await p.evaluate(([pv,pm])=>Object.assign(window.__obr.itens[1].metadata['br.almasimpuras/ficha'],{pv,pm}),[pv,pm]);
      await emite(p,'itens');await espera(700);
    };
    await vidaMana(2,1);
    const ritmo=()=>p.evaluate(()=>['pv','pm'].map(k=>window.__obr.locais.find(i=>i.id==='t2:'+k+':f').uniforms.find(u=>u.name==='estilo').value.z));
    const op=await ritmo();await espera(360);
    const depois=await ritmo();
    confere('pulsa nas duas barras sem cobrir o token',op.every((o,i)=>o>0&&o===depois[i])&&await p.evaluate(()=>!window.__obr.locais.some(i=>/^t2:(ferida|ferp|poucamana|mana)$/.test(i.id))));
    const relogio=()=>p.evaluate(()=>['pv','pm'].map(k=>{const l=window.__obr.locais.filter(i=>i.id==='t2:'+k+':f');return l.length===1&&/uniform float time;/.test(l[0].sksl);}));
    confere('barra que pulsa pede o relógio, uma só por recurso',(await relogio()).every(Boolean));
    await vidaMana(0,0);
    confere('só Morrendo muda o retrato',await p.evaluate(()=>window.__obr.locais.some(i=>i.id==='t2:ferida')));
    await vidaMana(14,8);
    const cheio=await ritmo();await espera(320);
    confere('barra parada não pede o relógio (mapa em repouso)',(await relogio()).every(x=>x===false)&&await p.evaluate(()=>['pv','pm'].every(k=>{const i=window.__obr.locais.find(i=>i.id==='t2:'+k+':f'),f=window.__obr.itens[1].metadata['br.almasimpuras/ficha'];return Math.abs(i.uniforms.find(u=>u.name==='nivel').value.x-f[k]/f[k+'m'])<1e-6;})));
    confere('pulso para ao recuperar PV e PM',cheio.every(x=>x===0)&&cheio.join()===(await ritmo()).join());
    /* 5. visibilidade "Só a barra" (jogador) */
    await p.close(); p = await pagina('/teste/mesa.html?papel=PLAYER&sel=t2');
    await p.evaluate(() => { window.__obr.itens.find(x => x.id === 't2').metadata['br.almasimpuras/ficha'].vis = 'barra'; }); await emite(p, 'itens'); await espera(800);
    const txt = await p.evaluate(() => window.__obr.locais.filter(i => i.id.startsWith('t2:') && i.type === 'TEXT').length);
    confere('Só a barra: jogador não vê números', txt === 0);
    const regraPM=async (pmJog,pmNpc)=>{
      await p.evaluate(([pmJog,pmNpc])=>{
        const E=window.__obr;
        E.sala['br.almasimpuras/sala']={pmJog,pmNpc};
        E.ouv.sala.forEach(fn=>fn(E.sala));
      },[pmJog,pmNpc]);await espera(400);
    };
    const temPM=id=>p.evaluate(id=>window.__obr.locais.some(i=>i.id.startsWith(id+':pm:')),id);
    await regraPM('esconde','gm');
    confere('editores veem a própria mana, sem PM do NPC na cena e nos painéis',await temPM('t1')&&!await temPM('t2')&&
      !await p.frameLocator('#menu').locator('.bl.pm').count()&&!await p.frameLocator('#pop').locator('[data-tok=t2] .pm').count());
    await regraPM('gm','mostra');
    confere('Só GM oculta inclusive do editor, independente dos NPCs',!await temPM('t1')&&await temPM('t2'));
    await p.evaluate(()=>Object.assign(window.__obr.itens[1].metadata['br.almasimpuras/ficha'],{vis:'tudo',pv:0,morte:{s:3,f:0}}));await emite(p,'itens');await espera(500);
    confere('Estável por inteiro',await p.evaluate(()=>window.__obr.locais.some(i=>i.id==='t2:mt:n'&&i.text.plainText==='ESTÁVEL'&&i.text.width>5*i.text.style.fontSize)));
    await p.evaluate(()=>{const E=window.__obr;E.sala['br.almasimpuras/sala'].morteNpc='esconde';E.ouv.sala.forEach(fn=>fn(E.sala));});await espera(500);
    confere('Só GM oculta resultados contra a morte',!await p.evaluate(()=>window.__obr.locais.some(i=>i.id.startsWith('t2:mt:')))&&!await p.frameLocator('#menu').locator('.morte').count());
    /* 6. áreas: nome e enfeite do elemento */
    await p.close(); p = await pagina('/teste/mesa.html');
    await p.evaluate(() => { const E = window.__obr; E.itens.push({ id: 'A1', type: 'PATH', name: 'Área', visible: true, locked: false, createdUserId: 'eu', zIndex: 5, position: { x: 300, y: 300 }, rotation: 0, scale: { x: 1, y: 1 }, layer: 'DRAWING', commands: [[0, 0, 0], [5]], style: { fillColor: '#f00', fillOpacity: .2, strokeColor: '#f00', strokeOpacity: 1, strokeWidth: 2, strokeDash: [] }, fillRule: 'evenodd', metadata: { 'br.almasimpuras/area': { f: 'circulo', R: 2, t: 3, o: [0, 0], el: 'Fogo', n: 'Teste', mc: 1.5 } } }); });
    await emite(p, 'itens'); await espera(900);
    const ar = await p.evaluate(() => window.__obr.locais.filter(i => i.id.startsWith('Z:A1:')).map(i => i.id.split(':').pop()));
    confere('área com nome, quem está nela e enfeite', ['n', 'q', 'e0'].every(k => ar.includes(k)), ar.join(','));
    /* 7. importar ficha do app pelo link */
    const f = { nome: 'Kael', pv: '12', pvm: '20', pm: '7', pmm: '15', ca: '16', des: '14', mana: 'Trevas' };
    const cod = 'AIF1.' + zlib.gzipSync(JSON.stringify({ t: 'ficha-almas-impuras', v: 1, ficha: { f, known: ['Fado'], cls: [{ n: 'Assassino', l: 3 }], ss: { cond: [{ n: 'Envenenado', r: 2 }] } }, magias: [] })).toString('base64url');
    await p.evaluate(() => { const fr = document.getElementById('modal'); fr.hidden = false; fr.src = '../app.html?tok=t2'; }); await espera(1000);
    const mo = p.frameLocator('#modal'); await mo.locator('#cod').fill('https://almasimpurasofc.github.io/Almas-Impuras-APP/#ficha=' + cod); await mo.locator('[data-a=cola]').click(); await espera(800);
    const fi = await ficha(p, 't2');
    confere('importar pelo link do app', fi.pv === 12 && fi.pvm === 20 && fi.ca === 16 && fi.inib === 2 && fi.mana[0] === 'Trevas' && fi.cond[0].id === 'envenenado' && fi.app.cls === 'Assassino 3');
    const mon = { id: 'm1', npc: true, mestre: { modelo: 'dragao' }, f: { nome: 'Draco', pv: '42', pvm: '42' } };
    const misto = JSON.stringify({ fichas: { m1: mon, heroi: { f }, guia:{npc:true,f:{nome:'Guia'}} } });
    await mo.locator('#cod').fill(misto);
    await mo.locator('[data-a=cola]').click();
    confere('Personagens filtra monstros', await mo.locator('[data-esc] b').innerText() === 'Kael' && await mo.locator('[data-esc]').count() === 1);
    await mo.locator('[data-tipo="2"]').click();
    await mo.locator('#cod').fill(misto);
    await mo.locator('[data-a=cola]').click();
    confere('NPCs sem personagens ou monstros',await mo.locator('[data-esc] b').innerText()==='Guia');
    await mo.locator('[data-tipo="1"]').click();
    await mo.locator('#arq').setInputFiles({ name: 'grupo.json', mimeType: 'application/json', buffer: Buffer.from(misto) });
    await mo.locator('[data-esc]').first().waitFor();
    confere('Monstros filtra personagens', await mo.locator('[data-esc]').count() === 1 && (await mo.locator('[data-esc] b').innerText()) === 'Draco');
    await mo.locator('[data-esc]').click(); await espera(300);
    confere('vínculo de monstro marcado no token', (await ficha(p,'t2')).app.monstro === true);
    await p.close();
    /* 8. iniciativa (extensão própria) */
    p = await pagina('/iniciativa.html?acao=1', { width: 300, height: 480 });
    await p.evaluate(() => { const E = window.__obr, tok = (id, n) => ({ id, type: 'IMAGE', name: n, visible: true, layer: 'CHARACTER', createdUserId: 'outro', position: { x: 0, y: 0 }, scale: { x: 1, y: 1 }, image: { url: '/acao/iniciativa.svg', mime: 'image/svg+xml', width: 1, height: 1 }, grid: { dpi: 1, offset: { x: 0, y: 0 } }, metadata: { 'br.almasimpuras/ficha': { pv: 1, pvm: 1, pm: 0, pmm: 0, inib: 2, jog: [], cond: [{ id: 'cego', r: 1 }] } } }); E.itens.push(tok('a', 'Asmodeus Mefistófeles Montclair'), tok('b', 'Bruno')); });
    await emite(p, 'itens'); await espera(300);
    await p.locator('[data-ia=todos]').click(); await espera(400);
    const n = await p.locator('.ini-l li').count();
    const ordemIni = () => p.locator('.ini-l li').evaluateAll(l => l.map(x => x.dataset.ie + (x.classList.contains('vez') ? '*' : '')).join()), digitaIni = async (id, v) => { const i = p.locator('.ini-l [data-ie="' + id + '"] input'); await i.fill(v); await i.press('Tab'); await espera(250); };
    confere('iniciativa: entra sem valor, com o bônus anotado', (await p.locator('.ini-l li input').evaluateAll(l => l.map(i => i.value).join('|'))) === '|' && /bônus \+2/.test(await p.locator('.ini-l li .nm small').first().innerText()) && await p.locator('[data-ia=rola], [data-ia=rolanpc]').count() === 0);
    await digitaIni('a', '9'); await digitaIni('b', '17'); confere('iniciativa: o valor digitado ordena e o maior começa', await ordemIni() === 'b*,a', await ordemIni());
    for (let i = 0; i < n; i++) { await p.locator('[data-ia=prox]').click(); await espera(300); }
    confere('iniciativa: todos entram e a rodada sobe', n === 2 && /2/.test(await p.locator('.ini-rod span').innerText()));
    confere('iniciativa: a rodada conta as condições', !(await ficha(p, 'a')).cond.length);
    confere('iniciativa: só o retrato remove, sem dado, e fechar no cabeçalho',
      await p.locator('.ini-l [data-ia=tira]:not(.av)').count() === 0 &&
      await p.locator('.ini-l [data-ia=rola]').count() === 0 &&
      await p.locator('.ini-topo [data-ia=fecha]').count() === 1);
    for (const width of [300, 260, 480]) {
      await p.setViewportSize({ width, height: 480 });
      confere('iniciativa: número e ações visíveis a ' + width + ' px', await p.evaluate(() =>
        document.documentElement.scrollWidth <= innerWidth &&
        [...document.querySelectorAll('.ini-l input, .ini-l button')].every(el => el.getBoundingClientRect().right <= innerWidth)));
    }
    await p.setViewportSize({ width: 300, height: 480 });
    const vez = await p.locator('.ini-l li.vez').getAttribute('data-ie');
    await p.locator('.ini-l li.vez button.av').tap();
    await espera(200);
    confere('retrato remove só da iniciativa e a vez passa ao próximo',
      await p.locator('.ini-l li').count() === 1 && await p.locator('.ini-l li.vez').count() === 1 &&
      await p.locator('.ini-l li.vez').getAttribute('data-ie') !== vez && !!(await ficha(p, vez)));
    await p.evaluate(() => window.__obr.ouv.player.forEach(f => f({ role: 'PLAYER', id: 'outro' })));
    await espera(200);
    confere('jogador sem controle não recebe botão no retrato', await p.locator('.ini-l .av[data-ia]').count() === 0);
    await p.close();
    /* 0.28.0: extensão Auras — painel no canto superior esquerdo (popover), aplica, atualiza e remove nos selecionados */
    for(const grade of ['5ft','1.5m']) {
      const pa = await pagina('/auras.html?toque=1&grade='+grade, { width: 340, height: 600 });
      const alcances = await pa.locator('#alcances button').allTextContents();
      confere('Auras: uma casa vale 1,5 m na grade '+grade,
        alcances.join('|')==='1,5 m|3 m|4,5 m|6 m' && await pa.locator('#casas').inputValue()==='3' &&
        await pa.locator('#unid').textContent()==='m · 2 casas');
      const aura = id => pa.evaluate(id => (window.__obr.itens.find(i => i.id === id).metadata || {})['br.almasimpuras/aura'] || null, id);
      await pa.evaluate(() => {
        const E = window.__obr, tok = (id, name) => ({ id, name, type: 'IMAGE', layer: 'CHARACTER', visible: true, locked: false, position: { x: 225, y: 225 }, scale: { x: 1, y: 1 },
          image: { width: 150, height: 150, url: '' }, grid: { dpi: 150, offset: { x: 75, y: 75 } }, metadata: {} });
        E.itens = [tok('ta', 'Arin'), tok('tb', 'Bea'), { ...tok('m', 'Mapa'), layer: 'MAP' }];
        E.sel = ['ta', 'tb', 'm']; E.ouv.player.forEach(f => f({ role: 'GM', id: 'eu', selection: E.sel }));
      });
      await espera(300);
      const alvo = await pa.locator('#alvo').innerText();
      await pa.locator('[data-grupo=outro]').click(); await pa.locator('[data-e=escudo]').click();
      await pa.locator('[data-f=quadrado]').click(); await pa.locator('[data-n="3"]').click();
      await pa.locator('#aplicar').click(); await espera(300);
      const a1 = await aura('ta'), b1 = await aura('tb'), m1 = await pa.evaluate(() => !!window.__obr.itens.find(i => i.id === 'm').metadata['br.almasimpuras/aura']);
      confere('Auras: aplica nos tokens selecionados (o mapa fica de fora)', /2 tokens/.test(alvo) && a1?.e === 'escudo' && a1.f === 'quadrado' && a1.n === 3 && b1?.e === 'escudo' && !m1, JSON.stringify([alvo, a1, m1]));
      // um token com aura: o painel mostra a dele; alcance personalizado em metros vira casas
      await pa.evaluate(() => { const E = window.__obr; E.sel = ['ta']; E.ouv.player.forEach(f => f({ role: 'GM', id: 'eu', selection: E.sel })); });
      await espera(300);
      confere('Auras: ao reabrir três casas exibem 4,5 m ('+grade+')',
        await pa.locator('#casas').inputValue()==='4,5' && await pa.locator('#unid').textContent()==='m · 3 casas');
      const mostra = await pa.locator('[data-e=escudo]').getAttribute('aria-pressed') === 'true' && await pa.locator('#aplicar').innerText() === 'Atualizar aura';
      await pa.locator('[data-grupo=el]').click(); await pa.locator('[data-e=gelo]').click();
      await pa.locator('#casas').fill('7,5'); await pa.locator('#casas').press('Enter'); await pa.locator('#casas').blur();
      await pa.locator('#aplicar').click(); await espera(300);
      const a2 = await aura('ta');
      confere('Auras: atualiza a aura do token (Gelo, 7,5 m = 5 casas) e mostra a atual ao selecionar', mostra && a2?.e === 'gelo' && a2.n === 5 && (await aura('tb'))?.e === 'escudo', JSON.stringify(a2));
      await pa.locator('#remover').click(); await espera(300);
      confere('Auras: remove só a do token selecionado', !(await aura('ta')) && (await aura('tb'))?.e === 'escudo');
      confere('Auras: prévia WebGL compila o mesmo shader do mapa', await pa.evaluate(() => !window.__previaErro));
      await pa.close();
    }
  } catch (e) { confere('o teste rodou até o fim', false, e.message); }
  confere('nenhum erro nas páginas', !erros.length, erros.slice(0, 3).join(' | '));
  await b.close(); servidor.close();
  const falhas = resultados.filter(x => !x).length;
  console.log(falhas ? `\n${falhas} falha(s).` : `\nTudo certo (${resultados.length}).`);
  process.exit(falhas ? 1 : 0);
});
