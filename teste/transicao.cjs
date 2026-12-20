// npm run teste && node teste/transicao.cjs
// Simula perda de quadros, rejeição do SDK e edições simultâneas.
const http = require('http'), fs = require('fs'), path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Instale o Playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2); }

const RAIZ = path.join(__dirname, '..', 'teste-dist');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const servidor = http.createServer((q, r) => {
  const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(RAIZ+path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});

const espera = ms => new Promise(r => setTimeout(r, ms));
servidor.listen(0,'127.0.0.1', async () => {
  const B = `http://127.0.0.1:${servidor.address().port}`, b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH }), erros = [];
  const pagina = async (url, vp = { width: 1300, height: 800 }) => { const p = await b.newPage({ viewport: vp, hasTouch: url.startsWith('/iniciativa.html') || url.includes('toque=1') }); p.on('pageerror', e => erros.push(e.message)); await p.goto(B + url); await espera(1300); return p; };
  try {

    const assert = require('node:assert/strict');
    // Alterar apenas a Cabaça no painel do jogador, depois mudar cinco
    // barras ao mesmo tempo, incluindo PV temporários.
    {
      const p=await pagina('/teste/mesa.html?sel=t1&papel=PLAYER&toque=1',{width:390,height:820});
      await p.evaluate(()=>{
        const E=window.__obr,t=E.itens[0];
        t.name='Hoshi Kagemoto';
        Object.assign(t.metadata['br.almasimpuras/ficha'],{
          pv:35,pvm:35,pvt:0,pm:7,pmm:28,ca:16,
          rec:[{id:'cabaca',n:'Cabaça',v:4,m:4,cor:'#20d8c7',lado:'dir'}]
        });
        E.ouv.itens.forEach(fn=>fn(structuredClone(E.itens)));
      });
      await espera(1050);
      const caixa=p.frameLocator('#menu').locator('.bl[data-r=cabaca]');
      const editar=async(k,valor)=>{
        const campo=caixa.locator('[data-rk='+k+']');
        await campo.tap({timeout:3000});
        await p.keyboard.type(valor);
        await p.keyboard.press('Enter');
        await espera(1050);
      };
      const ler=()=>p.evaluate(()=>{
        const E=window.__obr,f=E.itens[0].metadata['br.almasimpuras/ficha'];
        const arcos=E.locais.filter(i=>i.id.startsWith('t1:')&&i.id.endsWith(':f'));
        return {saldo:[f.rec[0].v,f.rec[0].m],anexos:arcos.every(i=>i.attachedTo==='t1'),
          niveis:Object.fromEntries(arcos.map(i=>[i.id.split(':')[1],i.uniforms.find(u=>u.name==='nivel').value]))};
      });
      const final=x=>({x,y:x,z:0});
      const conferir=async(v,m)=>{
        const dados=await ler();
        console.log('Cabaça',JSON.stringify(dados));
        assert.deepEqual(dados,{saldo:[v,m],anexos:true,niveis:{pv:final(1),pm:final(.25),rcabaca:final(v/m)}});
        assert.equal(await caixa.locator('.mi i').evaluate(i=>parseFloat(i.style.width)),100*v/m);
      };
      await conferir(4,4);
      await p.evaluate(()=>{
        const E=window.__obr;
        E.filtrarQuadro=(lote,rapido)=>{
          const arco=lote.find(i=>i.id==='t1:rcabaca:f');
          if(!arco)return;
          if(!rapido&&arco.uniforms.find(u=>u.name==='nivel').value.x===.5)E.filtrarQuadro=null;
          return false; // descartar os rápidos e o primeiro envio normal sem lançar erro
        };
      });
      await editar('v','-2');await conferir(2,4);
      await editar('v','0');await conferir(0,4);
      await editar('v','+4');await conferir(4,4);
      await editar('m','8');await conferir(4,8);
      await p.evaluate(()=>{
        const E=window.__obr,f=E.itens[0].metadata['br.almasimpuras/ficha'];
        f.rec.push({id:'outro',n:'Reserva',v:4,m:4,lado:'esq'});
        f.pvt=14;
        E.ouv.itens.forEach(fn=>fn(structuredClone(E.itens)));
      });
      await espera(850);
      await p.evaluate(()=>{
        const E=window.__obr,f=E.itens[0].metadata['br.almasimpuras/ficha'];
        Object.assign(f,{pv:21,pm:14,pvt:7});
        f.rec[0].v=2;f.rec[1].v=3;
        E.ouv.itens.forEach(fn=>fn(structuredClone(E.itens)));
      });
      await espera(1050);
      const cinco=await ler();
      console.log('Cinco barras',JSON.stringify(cinco));
      assert.deepEqual(cinco,{saldo:[2,8],anexos:true,niveis:{
        pv:final(.6),pm:final(.5),pvt:final(.2),rcabaca:final(.25),routro:final(.75)
      }});
      await p.close();
    }
    for (const toque of [1,0]) {
      const p=await pagina('/teste/mesa.html?sel=t1&toque='+toque,{width:390,height:820});
      const dados=await p.evaluate(async()=>{
        const E=window.__obr, t=E.itens[0], f=t.metadata['br.almasimpuras/ficha'];
        const esperar=ms=>new Promise(ok=>setTimeout(ok,ms));
        const enviar=()=>E.ouv.itens.forEach(fn=>fn(structuredClone(E.itens)));
        const itens=id=>E.locais.find(i=>i.id==='t1:'+id);
        const nivel=i=>i.uniforms.find(u=>u.name==='nivel').value;
        const finais=()=>['pv','pm','rr1'].map(k=>nivel(itens(k+':f')));
        const valores=(pv,pm,v)=>{
          Object.assign(f,{pv,pm,pvm:24,pmm:52,pvt:0,ca:11});
          f.rec[0].v=v;
          enviar();
        };
        valores(24,52,3);await esperar(1100);
        const saida=[];
        for(const modo of ['normal','perder','falhar','falharFim','sequencia']){
          let falhas=0,rapidos=0,firmes=0;
          E.filtrarQuadro=(itens,rapido)=>{
            const pv=itens.find(i=>i.id==='t1:pv:f');
            if(!pv)return;
            if(rapido)rapidos++;else firmes++;
            if(modo==='perder'&&rapido)return false;
            const fim=nivel(pv).x===17/24;
            if(!falhas&&(modo==='falhar'||modo==='falharFim'&&fim)){
              falhas++;
              throw Error('Falha local simulada');
            }
          };
          valores(17,19,1);
          if(modo==='sequencia'){
            await esperar(80);valores(4,2,2);
            await esperar(75);valores(17,19,1);
          }
          await esperar(1150);
          const textos=['pv:n','pm:n','ca:n'].map(k=>itens(k)?.text.plainText);
          saida.push({modo,falhas,rapidos,firmes,textos,niveis:finais()});
          E.filtrarQuadro=null;
          valores(24,52,3);await esperar(830);
        }
        valores(0,0,0);await esperar(950);
        return {saida,zero:finais(),toque:matchMedia('(pointer: coarse)').matches};
      });
      console.log(JSON.stringify(dados));
      assert.equal(dados.toque,!!toque);
      for(const r of dados.saida){
        assert.deepEqual(r.textos,['17/24','19/52','11']);
        assert.deepEqual(r.niveis,[17/24,19/52,1/3].map(x=>({x,y:x,z:0})),r.modo);
        assert.ok(r.firmes>0&&r.rapidos>0,r.modo);
        assert.equal(r.falhas,r.modo.startsWith('falhar')?1:0);
      }
      assert.deepEqual(dados.zero,Array.from({length:3},()=>({x:0,y:0,z:0})));
      await p.close();
    }
    assert.deepEqual(erros,[]);
  } finally {await b.close();servidor.close();}
});
