/* 0.43.0 (magias, habilidades e efeitos criados) e 0.42.0 na mesa de teste: ícone de cada magia na barra rápida, em Magias e Habilidades, em Efeitos e modificadores, nas áreas e na janela Ficha. Antes: npm run teste. Uso: node teste/icones-magias.cjs
   RAIZ = outra montagem; FOTOS = pasta para as imagens (opcional) */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = process.env.RAIZ || path.join(__dirname, '..', 'teste-dist'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const espera = ms => new Promise(r => setTimeout(r, ms)), F = 'br.almasimpuras/ficha'; let ruim = 0, n = 0;
const confere = (nome, ok, x = '') => { n++; if (!ok) ruim++; console.log((ok ? '✓ ' : '✗ ') + nome + (ok ? '' : ' — ' + JSON.stringify(x))); };
const foto = async (l, nome) => { if (process.env.FOTOS) await l.screenshot({ path: path.join(process.env.FOTOS, nome + '.png') }); };
srv.listen(0, async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH }), erros = [];
  const mesa = async (q = '') => { const c = await b.newContext({ viewport: { width: 1300, height: 900 }, deviceScaleFactor: process.env.FOTOS ? 2 : 1 }), p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'warning' && !/GPU stall due to ReadPixels/.test(m.text()) && erros.push(m.text()));
    await p.goto(`http://localhost:${srv.address().port}/teste/mesa.html${q}`); await espera(1300); return p; };
  const emite = (p, k) => p.evaluate(k => { const E = window.__obr; (E.ouv[k] || []).forEach(f => f(structuredClone(k === 'cena' ? E.cena : E.itens))); }, k);
  const quadro = (p, id, url, w, h) => p.evaluate(([id, url, w, h]) => { let f = document.getElementById(id); if (!f) { f = document.createElement('iframe'); f.id = id; document.body.append(f); f.style.cssText = 'position:fixed;left:10px;top:20px;border:0;background:none;z-index:9'; } f.width = w; f.height = h; f.src = url; return new Promise(r => { f.onload = () => setTimeout(r, 500); }); }, [id, url, w, h]);
  const app = { n: 'Ana', cls: 'Elementar 6', raca: 'Humana', mag: ['Mãos Flamejantes', 'Flecha Gélida', 'Equinócio', 'Aprimorar Força', 'Envolver Elemento I', 'Portal'], foco: ['Portal'], tal: [], efc: [{ id: 'x1', n: 'Portal', el: 'Trevas', vis: 'cura', k: 'tele' }, { id: 'x2', n: 'Minha', k: 'nevoa', el: 'Fogo', u: 'inst', ic: 'h:kiai' }, { id: 'x3', n: 'Torta', k: 'nevoa', el: 'Fogo', u: 'inst', ic: 'h:../../x' }] };
  const cheias = l => l.evaluateAll(async L => { L.forEach(i => i.loading = 'eager'); await Promise.all(L.map(i => i.decode().catch(() => { }))); return L.length && L.every(i => i.naturalWidth === (/efeitos\//.test(i.src) ? 128 : 160)); });
  try {
    const p = await mesa(); await p.evaluate(([F, app]) => { Object.assign(window.__obr.itens[0].metadata[F], { app, mana: ['Fogo'], rap: ['n:Mãos Flamejantes', 'n:Equinócio', 'n:Aprimorar Força', 'n:Portal', 'a:x1'] }); }, [F, app]); await emite(p, 'itens'); await espera(500);
    const menu = p.frameLocator('#menu'); confere('barra rápida: ícone nas quatro magias e no efeito criado', await cheias(menu.locator('.rapb i.mgi img')) && await menu.locator('.rapb i.mgi').count() === 5, await menu.locator('.rapb i.mgi').count());
    confere('efeito criado com nome de magia não ganha o ícone dela', /efeitos\/tele-trevas\.webp$/.test(await menu.locator('.rapb [data-efa] i.mgi img').getAttribute('src')) && await menu.locator('.rapb [data-efa]').count() === 1);
    await p.evaluate(() => { document.querySelector('#menu').style.cssText += ';width:240px;height:520px'; }); await espera(250); await foto(p.locator('#menu'), 'icones-menu');
    const id = await p.evaluate(() => window.__obr.itens[0].id); await quadro(p, 'jan', `../painel.html?av=${encodeURIComponent(id)}`, 440, 820); const j = p.frameLocator('#jan');
    await j.locator('details').first().waitFor(); await j.locator('details').evaluateAll(l => l.forEach(d => { d.open = true; })); await espera(500);
    confere('Magias e Habilidades: ícone em tudo do personagem', await j.locator('[data-sec=efx] .efc i.mgi').count() === await j.locator('[data-sec=efx] .efc').count() && await j.locator('[data-sec=efx] .efc i.mgi').count() >= app.mag.length + app.efc.length, await j.locator('[data-sec=efx] .efc i.mgi').count());
    confere('todas as imagens abrem', await cheias(j.locator('.efc i.mgi img')));
    const sem = await j.locator('[data-sec=mods] .efc').evaluateAll(l => l.filter(x => !x.querySelector('i.mgi')).map(x => x.dataset.k)); confere('Efeitos: magia, habilidade, talento, genérico e criado, todos com ícone', !sem.length, sem);
    const srcs = await j.locator('[data-k="a:x2"] img, [data-k="a:x3"] img, [data-k="n:Kettō"] img').evaluateAll(l => [...new Set(l.map(i => i.getAttribute('src')))].sort()); confere('ícone escolhido no app, ícone inválido cai no do visual', srcs.includes('./habilidades/kiai.webp') && srcs.includes('./efeitos/nevoa-fogo.webp') && !srcs.some(x => /\.\.\/\.\./.test(x)), srcs);
    confere('nenhum nome fica por baixo do ícone nem passa da largura', await j.locator('.efc').evaluateAll(l => l.filter(x => x.offsetWidth).every(x => { const i = x.querySelector('i').getBoundingClientRect(), b = x.querySelector('b').getBoundingClientRect(), q = x.getBoundingClientRect(); return b.left >= i.right && b.right <= q.right + 1; })));
    await j.locator('[data-sec=efx]').evaluate(e => e.scrollIntoView()); await foto(p.locator('#jan'), 'icones-magias-habilidades'); await j.locator('[data-sec=mods]').evaluate(e => e.scrollIntoView()); await foto(p.locator('#jan'), 'icones-biblioteca');
    await quadro(p, 'jan', '../ficha.html?x=1', 440, 820); await j.locator('[data-fv-aba=mag]').click(); await espera(300); confere('janela Ficha: ícone em cada magia', await cheias(j.locator('.fv-l li.cm i.mgi img')) && await j.locator('.fv-l li.cm').count() === app.mag.length); await foto(p.locator('#jan'), 'icones-ficha');
    await quadro(p, 'jan', '../index.html', 440, 820); await espera(500); const abas = j.locator('button', { hasText: /^Magias$/ }); if (await abas.count()) await abas.first().click(); await espera(400);
    confere('áreas de magia com ícone', await j.locator('[data-mg] i.mgi').count() === await j.locator('[data-mg]').count() && await j.locator('[data-mg]').count() > 20, [await j.locator('[data-mg] i.mgi').count(), await j.locator('[data-mg]').count()]); await foto(p.locator('#jan'), 'icones-areas');
    confere('nenhum erro nas páginas', !erros.length, erros);
  } catch (e) { ruim++; console.log('✗ ' + e.message); }
  await b.close(); srv.close(); console.log(ruim ? ruim + ' falha(s)' : 'Tudo certo (' + n + ').'); process.exit(ruim ? 1 : 0);
});
