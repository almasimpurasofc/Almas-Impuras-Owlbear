/* Janela Ficha: textos diagramados e a pena para escrever (0.41.1), em tela de celular, com a conta imitada. Antes: npm run teste. Uso: node teste/textos.cjs */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = process.env.RAIZ || path.join(__dirname, '..', 'teste-dist'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const espera = ms => new Promise(r => setTimeout(r, ms)), F = 'br.almasimpuras/ficha'; let ruim = 0, n = 0;
const confere = (nome, ok, x = '') => { n++; if (!ok) ruim++; console.log((ok ? '✓ ' : '✗ ') + nome + (ok ? '' : ' — ' + JSON.stringify(x))); };
const EXCL = '**PASSO DA NÉVOA**\n\nVocê anda sem ser visto. Custa [mana] 2 PM de [água].\n\n@Alcance: 9 m\n- **Teor 1:** some por 1 rodada\n- Teor 2: some por 2\n\n> Cuidado com a luz\n\nNível | Uso\n1 | 2\n<img src=x onerror=alert(1)>';
srv.listen(0, async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), erros = [];
  try {
    const p = await b.newPage({ viewport: { width: 400, height: 780 }, hasTouch: true, isMobile: true }); p.on('pageerror', e => erros.push(e.message)); p.setDefaultTimeout(6000);
    let nuvem = { fichas: { F1: { id: 'F1', atualizado: 5, f: { nome: 'Naim', excl: EXCL, hist: 'Era uma vez.' }, l: { tal: [{ n: 'Firme', c: 'Geral', d: '**Benefício:** nada o derruba.' }] } }, F2: { id: 'F2', atualizado: 7, f: { nome: 'Outro' } } } }, falha = false, idas = 0;
    await p.route('https://firestore.googleapis.com/**', async r => { if (r.request().method() === 'PATCH') { if (falha) return r.fulfill({ status: 403, json: { error: { message: 'NEGADO' } }, headers: { 'Access-Control-Allow-Origin': '*' } }); idas++; nuvem = JSON.parse(r.request().postDataJSON().fields.ficha.stringValue); }
      await r.fulfill({ json: { updateTime: 't' + idas, fields: { ficha: { stringValue: JSON.stringify(nuvem) } } }, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,PATCH,OPTIONS' } }); });
    await p.goto(`http://localhost:${srv.address().port}/teste/mesa.html`); await espera(1200);
    const abre = () => p.evaluate(([F]) => { const f = window.__obr.itens[0].metadata[F]; Object.assign(f, { pv: 20, pvm: 40, app: { ...(f.app || {}), uid: 'u1', fid: 'F1', n: 'Naim' } }); const m = document.getElementById('modal'); m.hidden = false; m.src = '../ficha.html?x=' + Math.random(); m.style.cssText = 'display:block;width:340px;height:640px'; }, [F]);
    await p.evaluate(() => localStorage.setItem('ai-obr:conta', JSON.stringify({ uid: 'u1', it: 'x', rt: 'y', ate: Date.now() + 9e6 })));
    await abre(); const j = p.frameLocator('#modal'); await j.locator('[data-fv-aba=txt]').tap(); const t = j.locator('[data-fmt="f:excl"]'); await t.waitFor();
    const m = await t.evaluate(e => ({ t: e.innerText, h: e.querySelector('h3')?.textContent, li: e.querySelectorAll('li').length, cx: !!e.querySelector('.lv-caixa'), tab: e.querySelectorAll('th').length, runa: e.querySelectorAll('.runa-tx').length, hab: e.querySelector('.lv-hab b')?.textContent, img: e.querySelectorAll('img').length }));
    confere('sem tocar na pena, o texto aparece diagramado', !m.t.includes('**') && m.h === 'PASSO DA NÉVOA' && m.li === 2 && m.cx && m.tab === 2 && m.runa === 2 && m.hab === 'Alcance', m); confere('nada do que se escreve vira HTML', m.img === 0 && m.t.includes('<img'), m);
    confere('nenhum campo aberto', await j.locator('textarea').count() === 0); if (process.env.FOTO) { await t.evaluate(e => e.scrollIntoView()); await p.screenshot({ path: process.env.FOTO + '-lendo.png' }); }
    const r = await j.locator('[data-fv-pena=excl]').boundingBox(); confere('a pena cabe no dedo', r.width >= 44 && r.height >= 44, r);
    await j.locator('[data-fv-pena=excl]').tap(); const c = j.locator('[data-fv-ed]'); confere('a pena mostra o texto como foi escrito', await c.inputValue() === EXCL); if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO + '-escrevendo.png' });
    await c.fill('# Passo\nNovo texto'); await p.evaluate(F => { const o = window.__obr; o.itens = o.itens.map((i, k) => k ? i : { ...i, metadata: { ...i.metadata, [F]: { ...i.metadata[F], pv: 9 } } }); o.ouv.itens.forEach(f => f(JSON.parse(JSON.stringify(o.itens)))); }, F); await espera(150);
    confere('a mesa muda sem apagar o que está sendo escrito', await c.inputValue() === '# Passo\nNovo texto' && /^9/.test((await j.locator('.fv-o.pv').innerText()).trim()) && await c.evaluate(e => e === document.activeElement));
    falha = true; await j.locator('[data-fv-ok]').tap(); await j.locator('.fv-er:not(:empty)').waitFor(); confere('se a conta recusar, avisa e guarda o texto no campo', await c.inputValue() === '# Passo\nNovo texto' && await j.locator('[data-fv-ok]').isEnabled()); falha = false;
    nuvem.fichas.F1.f.excl = 'mudou no app'; await j.locator('[data-fv-ok]').tap(); await espera(500); confere('se mudou no aplicativo, avisa antes de trocar', nuvem.fichas.F1.f.excl === 'mudou no app' && /mudou no aplicativo/.test(await j.locator('.fv-er').innerText()));
    await j.locator('[data-fv-ok]').tap(); await t.waitFor(); const f1 = nuvem.fichas.F1; confere('salvar grava só aquele texto, na ficha da conta', f1.f.excl === '# Passo\nNovo texto' && f1.f.hist === 'Era uma vez.' && f1.atualizado > 5 && nuvem.fichas.F2.atualizado === 7, f1); confere('e volta diagramado', await t.locator('h3').innerText() === 'Passo');
    await j.locator('[data-fv-pena=hist]').tap(); await c.fill('x'); await j.locator('[data-fv-nao]').tap(); confere('cancelar não muda nada', nuvem.fichas.F1.f.hist === 'Era uma vez.' && await j.locator('[data-fmt="f:hist"]').innerText() === 'Era uma vez.');
    await j.locator('[data-fv-pena=nt]').tap(); await c.fill('Nota nova'); await j.locator('[data-fv-ok]').tap(); await j.locator('[data-fmt="f:nt"]').waitFor(); confere('texto vazio também se escreve pela pena', nuvem.fichas.F1.f.nt === 'Nota nova');
    await j.locator('[data-fv-aba=res]').tap(); const d = j.locator('[data-fmt="tal:0"]'); confere('talentos também diagramados', await d.locator('b').innerText() === 'Benefício:' && !(await d.innerText()).includes('**'));
    await p.evaluate(() => localStorage.setItem('ai-obr:conta', JSON.stringify({ uid: 'u2', it: 'x', rt: 'y', ate: Date.now() + 9e6 }))); await abre(); await espera(700); await j.locator('[data-fv-aba=txt]').tap(); confere('quem não é o dono da conta não vê a pena', await j.locator('.fv-pena').count() === 0);
    confere('nenhum erro nas páginas', !erros.length, erros);
  } catch (e) { ruim++; console.log('✗ ' + e.message); }
  await b.close(); srv.close(); console.log(ruim ? ruim + ' falha(s)' : 'Tudo certo (' + n + ').'); process.exit(ruim ? 1 : 0);
});
