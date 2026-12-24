/* Orbes de vidro da janela Ficha (0.41.1): líquido com o sensor, agito ao mudar o valor, parado não gasta. Antes: npm run teste. Uso: node teste/orbes.cjs */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = process.env.RAIZ || path.join(__dirname, '..', 'teste-dist'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const espera = ms => new Promise(r => setTimeout(r, ms)), F = 'br.almasimpuras/ficha'; let ruim = 0, n = 0;
const confere = (nome, ok, x = '') => { n++; if (!ok) ruim++; console.log((ok ? '✓ ' : '✗ ') + nome + (ok ? '' : ' — ' + JSON.stringify(x))); };
/* altura da superfície do líquido nas laterais do orbe (0 = alto, 1 = embaixo): vidro escuro em cima, cor viva embaixo */
const NIVEL = k => { const c = document.querySelector('.fv-o.' + k + ' canvas'), w = c.width, d = c.getContext('2d').getImageData(0, 0, w, w).data, q = k === 'pv' ? 0 : 2; return [.3, .7].map(fx => { const x = Math.round(w * fx); let y = Math.round(w * .3); for (; y < w * .95; y++) { const i = (y * w + x) * 4; if (d[i + q] > 70 && d[i + q] > d[i + 2 - q] * 1.6) break; } return +(y / w).toFixed(3); }); };
srv.listen(0, async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), erros = [];
  try {
    const abre = async op => {
      const p = await b.newPage({ viewport: { width: 400, height: 760 }, hasTouch: true, isMobile: true, ...op }); p.on('pageerror', e => erros.push(e.message)); p.setDefaultTimeout(6000);
      await p.goto(`http://localhost:${srv.address().port}/teste/mesa.html`); await espera(1200);
      await p.evaluate(F => { const f = window.__obr.itens[0].metadata[F]; Object.assign(f, { pv: 20, pvm: 40, pm: 20, pmm: 40 }); const m = document.getElementById('modal'); m.hidden = false; m.src = '../ficha.html?x=1'; m.style.cssText = 'display:block;width:340px;height:640px'; }, F);
      const j = p.frameLocator('#modal'); await j.locator('.fv-o.pv').waitFor(); await espera(900); return [p, j, p.frames().find(f => /ficha\.html/.test(f.url()))];
    };
    const [p, j, q] = await abre({});
    const inclina = (x, y, z, k) => q.evaluate(async ([x, y, z, k]) => { for (let i = 0; i < k; i++) { dispatchEvent(new DeviceMotionEvent('devicemotion', { accelerationIncludingGravity: { x, y, z } })); await new Promise(r => setTimeout(r, 25)); } }, [x, y, z, k]);
    confere('os dois orbes são de vidro', await j.locator('.fv-o.vidro canvas').count() === 2);
    confere('os números continuam por cima', /20\s*de 40 PV/.test(await j.locator('.fv-o.pv').innerText()), await j.locator('.fv-o.pv').innerText());
    let a = await q.evaluate(NIVEL, 'pv'); confere('em pé, o líquido fica nivelado', Math.abs(a[0] - a[1]) < .06 && a[0] < .8, a);
    await inclina(-5, 7, 4, 60); a = await q.evaluate(NIVEL, 'pv'); const c = await q.evaluate(NIVEL, 'pm'); confere('inclinado para um lado, escorre nos dois', Math.abs(a[0] - a[1]) > .12 && Math.sign(a[0] - a[1]) === Math.sign(c[0] - c[1]), [a, c]);
    if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO });
    await inclina(5, 7, 4, 60); const d = await q.evaluate(NIVEL, 'pv'); confere('para o outro, escorre de volta', Math.sign(d[0] - d[1]) === -Math.sign(a[0] - a[1]), [a, d]);
    await inclina(0, 7, 7, 40); await espera(3500); const quadros = () => q.evaluate(async () => { let k = 0; const o = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (...a) { k++; return o.apply(this, a); }; await new Promise(r => setTimeout(r, 600)); CanvasRenderingContext2D.prototype.drawImage = o; return k; });
    for (let k = 0; k < 8 && await quadros(); k++); confere('parado, nada é redesenhado', await quadros() === 0);
    const antes = await q.evaluate(NIVEL, 'pv');
    await p.evaluate(F => { const o = window.__obr; o.itens = o.itens.map((i, k) => k ? i : { ...i, metadata: { ...i.metadata, [F]: { ...i.metadata[F], pv: 8 } } }); (o.ouv.itens || []).forEach(f => f(JSON.parse(JSON.stringify(o.itens)))); }, F);
    await espera(120); confere('o número muda junto', /^8/.test((await j.locator('.fv-o.pv').innerText()).trim()), await j.locator('.fv-o.pv').innerText());
    confere('ao perder vida, o líquido se agita', await quadros() > 4); await espera(2500); const dep = await q.evaluate(NIVEL, 'pv'); confere('e o nível desce', dep[0] > antes[0] + .1, [antes, dep]);
    await j.locator('[data-fv-aba=mag]').tap(); await espera(200); confere('trocar de aba mantém o vidro', await j.locator('.fv-o.vidro canvas').count() === 2);
    const [, , r] = await abre({ reducedMotion: 'reduce' }); confere('com menos movimento, o vidro fica parado', await r.evaluate(async () => { const c = document.querySelector('.fv-o.vidro canvas'), x = c.toDataURL(); for (let i = 0; i < 30; i++) { dispatchEvent(new DeviceMotionEvent('devicemotion', { accelerationIncludingGravity: { x: -5, y: 7, z: 4 } })); await new Promise(r => setTimeout(r, 20)); } return x === c.toDataURL(); }));
    confere('nenhum erro nas páginas', !erros.length, erros);
  } catch (e) { ruim++; console.log('✗ ' + e.message); }
  await b.close(); srv.close(); console.log(ruim ? ruim + ' falha(s)' : 'Tudo certo (' + n + ').'); process.exit(ruim ? 1 : 0);
});
