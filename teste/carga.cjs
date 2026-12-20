// CHROMIUM_PATH=/usr/bin/chromium npm run carga
// Conta itens e alterações da simulação. O volume de JSON indica apenas os campos observados.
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
    // Só instrumenta a mesa simulada. Nenhum dado de jogador é lido.
    const p=await pagina('/teste/mesa.html?sel=t1&toque=1',{width:390,height:820});
    const cpu=Number(process.env.CPU_RATE||1);
    if(cpu>1){
      const cdp=await p.context().newCDPSession(p);
      await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
    }
    const dados=await p.evaluate(async()=>{
      const E=window.__obr, chave='br.almasimpuras/ficha';
      const espera=ms=>new Promise(r=>setTimeout(r,ms));
      const enviar=()=>E.ouv.itens.forEach(f=>f(structuredClone(E.itens)));
      // Desligar a reprodução SVG do simulador. Ela não existe na mesa real.
      E.ouv.locais=[];
      const base=E.itens[0];
      E.itens=Array.from({length:24},(_,i)=>{
        const t=structuredClone(base);t.id='t'+(i+1);
        t.position={x:100+250*(i%6),y:100+250*Math.floor(i/6)};
        Object.assign(t.metadata[chave],{pv:7,pm:4,pvt:0});
        return t;
      });
      enviar();await espera(2300);
      const repouso=E.atual;
      await espera(1650);
      const parado=E.atual-repouso;
      const total=E.locais.length, ini=E.atual;
      let itens=0,volume=0;
      const ultimos=new Map();
      function contar(lista){
        for(const i of lista){
          if(!/:(pv|pm|rr1):f/.test(i.id))continue;
          const novo=JSON.stringify([i.commands,i.uniforms,i.style?.fillOpacity]);
          if(ultimos.get(i.id)!==novo){itens++;volume+=novo.length;ultimos.set(i.id,novo);}
        }
      }
      contar(E.locais);itens=volume=0;
      E.ouv.locais.push(contar);
      for(const t of E.itens.slice(0,6)){
        const f=t.metadata[chave]; f.pv=3;f.pm=2;f.rec[0].v=1;
      }
      enviar();await espera(1750);
      const fim=E.locais.filter(i=>/^t[1-6]:(pv|pm|rr1):f$/.test(i.id));
      if(fim.length!==18||!fim.every(i=>{
        const f=i.uniforms.find(u=>u.name==='nivel').value;
        return !f.z && f.x===({pv:3/17,pm:2/13,rr1:1/3})[i.id.split(':')[1]];
      }))throw Error('Transição incompleta');
      return {total,parado,itens,volume,envios:E.atual-ini};
    });
    console.log(JSON.stringify({cpu,...dados}));
    if(dados.total!==168||dados.parado||!dados.itens)throw Error('Quantidade de itens ou repouso inesperado.');
    if(erros.length)throw Error(erros[0]);
  }finally{await b.close();servidor.close();}
});
