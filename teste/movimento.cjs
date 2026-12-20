// Executar com "npm run teste" seguido de "node teste/movimento.cjs".
// Mede o trabalho local da extensão. O Chromium não desenha o mapa real.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

async function arrastar() {
  const E = window.__obr, chave = 'br.almasimpuras/ficha';
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  const emitir = () => E.ouv.itens.forEach(f => f(structuredClone(E.itens)));
  // O SVG de teste não faz parte do fundo da extensão.
  E.ouv.itens = E.ouv.itens.filter(f => f !== window.desenha);
  E.ouv.locais = [];
  const base = E.itens[0];
  E.itens = Array.from({length:7}, (_,i) => {
    const t = structuredClone(base);
    t.id = 't' + (i+1);
    t.position = { x:200+290*(i%4), y:200+350*Math.floor(i/4) };
    t.metadata[chave].pvt = 0;
    return t;
  });
  const [forte, alvo, origem] = E.itens;
  forte.metadata[chave].temporarios = [{id:'forte', valores:{for:2}, anim:'forca', elemento:'Fogo'}];
  origem.metadata[chave].efx = [{id:'esc', n:'Barreira', k:'escudo', el:'Água', r:4, alvos:[alvo.id]}];
  emitir();
  await pausa(2600); // Inclui o fim dos números flutuantes da troca de cena.
  const ids = ['t1:mod:forte:Fogo', 't1:mod:sobe', 't3:conj:esc:0'];
  const anexos = () => ids.map(id => E.locais.find(x => x.id === id));
  const foto = () => structuredClone(E.locais.map(({id,attachedTo,position,uniforms,sksl,width,height,text}) =>
    ({id,attachedTo,position,uniforms,sksl,width,height,text})).sort((a,b) => a.id.localeCompare(b.id)));
  const quadros = [foto()], eventos = [], mensagens = E.msgs.length;
  const inicio = E.atual;
  await pausa(220);
  const parado = E.atual - inicio;
  let desvio = 0;
  for (const t of [origem, forte, alvo]) {
    const antes = E.atual;
    const inicial = { ...t.position };
    const locais = foto();
    for (let i=1; i<=90; i++) {
      const pos = {x:inicial.x + 2.140377*i, y:inicial.y + 1.137793*i};
      E.moverToken(t, pos);
      emitir();
      await pausa(22);
      for (const a of anexos()) {
        const b = locais.find(l => l.id === a.id);
        for (const k of ['x','y']) {
          const esperado = b.position[k] + (b.attachedTo === t.id ? pos[k] - inicial[k] : 0);
          desvio = Math.max(desvio, Math.abs(a.position[k] - esperado));
        }
      }
      if (i%30 === 0) quadros.push(foto());
    }
    await pausa(170);
    eventos.push(E.atual - antes);
  }
  const largura = anexos()[2].width;
  alvo.scale = {x:1.75,y:1.75};
  emitir(); await pausa(240);
  const redimensionou = Math.abs(anexos()[2].width - largura*1.25) < 1e-8;
  quadros.push(foto());
  const x = anexos()[2].position.x;
  alvo.grid.offset.x += 12;
  emitir(); await pausa(240);
  const realinhou = Math.abs(anexos()[2].position.x - x + 12*E.dpi/alvo.grid.dpi*1.75) < 1e-8;
  quadros.push(foto());
  forte.metadata[chave].temporarios = [];
  origem.metadata[chave].efx = [];
  emitir(); await pausa(340);
  const encerrou = anexos().every(a => !a);
  return {eventos, parado, desvio, redimensionou, realinhou, encerrou, quadros, mensagens:E.msgs.length-mensagens};
}

async function testar() {
  const raiz = path.resolve(__dirname, '../teste-dist');
  const b = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const p = await b.newPage({viewport:{width:1200,height:800}, hasTouch:true});
    const erros = [];
    p.on('pageerror', e => erros.push(e.message));
    await p.route('**/*', route => {
      const u = new URL(route.request().url());
      const f = path.resolve(raiz, '.' + u.pathname);
      if (u.hostname !== 'mesa.test' || !f.startsWith(raiz+path.sep) || !fs.existsSync(f)) return route.abort();
      return route.fulfill({path:f});
    });
    await p.goto('http://mesa.test/teste/mesa.html?toque=1');
    await p.waitForFunction(() => window.__obr?.locais.some(x => x.id === 't1:pv:f'));
    const {quadros,...r} = await p.evaluate(arrastar);
    console.log(r);
    assert.deepEqual(erros, []);
    assert.equal(r.parado, 0);
    assert.equal(r.mensagens, 0);
    assert.ok(r.desvio < 1e-8 && r.redimensionou && r.realinhou && r.encerrou);
    assert.deepEqual(quadros[0].filter(a => a.id.includes(':mod:')||a.id.includes(':conj:')).map(a => a.attachedTo), ['t1','t1','t2']);
    assert.deepEqual(r.eventos,[0,0,0]);
  } finally { await b.close(); }
}
if (require.main === module) testar().catch(e => { console.error(e); process.exitCode = 1; });
module.exports = arrastar;
