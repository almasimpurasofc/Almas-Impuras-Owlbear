/* Efeito criado é de cada personagem (0.41.0), em tela de celular. Antes: npm run teste. Uso: node teste/criados-dono.cjs */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = process.env.RAIZ || path.join(__dirname, '..', 'teste-dist'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const espera = ms => new Promise(r => setTimeout(r, ms)), F = 'br.almasimpuras/ficha'; let ruim = 0, n = 0;
const confere = (nome, ok, x = '') => { n++; if (!ok) ruim++; console.log((ok ? '✓ ' : '✗ ') + nome + (ok ? '' : ' — ' + JSON.stringify(x))); };
srv.listen(0, async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH }), erros = [];
  try {
    const p = await b.newPage({ viewport: { width: 1300, height: 800 }, hasTouch: true, isMobile: true }); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'warning' && !/GPU stall due to ReadPixels/.test(m.text()) && erros.push(m.text()));
    await p.goto(`http://localhost:${srv.address().port}/teste/mesa.html`); await espera(1500);
    p.setDefaultTimeout(5000);
    await p.evaluate(() => localStorage.setItem('ai-obr:efxpre', JSON.stringify([{ id: 'velho', n: 'Bênção antiga', k: 'cura' }])));
    await p.evaluate(F => { window.__obr.itens[0].metadata[F].app = { ...(window.__obr.itens[0].metadata[F].app || {}), fid: 'F1' }; }, F);
    const abre = async (t, sec) => { await p.evaluate(([t, s]) => { const f = document.getElementById('modal'); f.hidden = false; f.src = '../painel.html?av=' + t + '&sec=' + s + '&x=' + Math.random(); f.style.cssText = 'display:block;width:360px;height:700px'; }, [t, sec]); await espera(900); return p.frameLocator('#modal'); };
    const nomes = (j, s) => j.locator('[data-sec=' + s + '] .efc [data-efp] b').allInnerTexts().then(l => l.map(x => x.toLowerCase()));
    let j = await abre('t1', 'mods');
    await j.locator('[data-a=efpnovo]').click(); await j.locator('[data-efpn]').fill('Golpe da Lua'); await j.locator('[data-ce-tipo]').selectOption('impacto'); await j.locator('[data-a=efpsalva]').click(); await espera(400);
    const g = await p.evaluate(() => JSON.parse(localStorage.getItem('ai-obr:efxpre')));
    confere('guarda de quem é, pela ficha do app', g[1].de.f === 'F1' && g[1].de.t === 't1', g);
    confere('dono vê o dele e o antigo em Efeitos e modificadores', (await nomes(j, 'mods')).sort().join() === 'bênção antiga,golpe da lua', await nomes(j, 'mods'));
    const l = await j.locator('.efl.bib .efc:has([data-efpx])').evaluateAll(cs => cs.map(c => { c.scrollIntoView({ block: 'center' }); const r = q => c.querySelector(q).getBoundingClientRect(), a = r('.fav'), b = r('.efx-apaga'), t = r('small'), em = (x, q) => !!document.elementFromPoint(x.x + x.width / 2, x.y + x.height / 2)?.closest(q); return em(a, '.fav') && em(b, '.efx-apaga') && a.right <= b.left + 1 && t.right <= a.left + 1; }));
    confere('★ e ✕ livres, sem texto por baixo', l.length === 2 && l.every(Boolean), l);
    if (process.env.FOTO) await j.locator('[data-sec=mods]').screenshot({ path: process.env.FOTO });
    j = await abre('t1', 'efx'); confere('aparece em Magias e Habilidades', (await nomes(j, 'efx')).join() === 'golpe da lua', await nomes(j, 'efx'));
    j = await abre('t2', 'efx'); confere('outro personagem não vê', !(await nomes(j, 'efx')).length, await nomes(j, 'efx'));
    await j.locator('[data-ir=mods]').click(); await espera(300); await j.locator('[data-bab=todos]').click();
    confere('outro personagem só vê o antigo', (await nomes(j, 'mods')).join() === 'bênção antiga', await nomes(j, 'mods'));
    await j.locator('.efl.bib [data-efpde=velho]').click(); await espera(300);
    j = await abre('t2', 'efx'); confere('fixar leva para este personagem', (await nomes(j, 'efx')).join() === 'bênção antiga', await nomes(j, 'efx'));
    j = await abre('t1', 'mods'); confere('e sai dos outros', (await nomes(j, 'mods')).join() === 'golpe da lua', await nomes(j, 'mods'));
    j = await abre('t1', 'efx'); await j.locator('[data-sec=efx] [data-efpx]').click(); await j.locator('[data-sec=efx] [data-efpx]').click(); await espera(300);
    confere('✕ em Magias e Habilidades apaga', !(await nomes(j, 'efx')).length && (await p.evaluate(() => JSON.parse(localStorage.getItem('ai-obr:efxpre')).length)) === 1);
    confere('nenhum erro nas páginas', !erros.length, erros);
  } catch (e) { ruim++; console.log('✗ ' + e.message); }
  await b.close(); srv.close(); console.log(ruim ? ruim + ' falha(s)' : 'Tudo certo (' + n + ').'); process.exit(ruim ? 1 : 0);
});
