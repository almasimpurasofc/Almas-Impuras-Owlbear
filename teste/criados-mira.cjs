/* Efeitos criados que afetam criaturas ou áreas (0.34.0), na mesa de teste. Antes: npm run teste. Uso: node teste/criados-mira.cjs */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = process.env.RAIZ || path.join(__dirname, '..', 'teste-dist'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const espera = ms => new Promise(r => setTimeout(r, ms)), F = 'br.almasimpuras/ficha'; let ruim = 0, n = 0;
const confere = (nome, ok, x = '') => { n++; if (!ok) ruim++; console.log((ok ? '✓ ' : '✗ ') + nome + (ok ? '' : ' — ' + JSON.stringify(x))); };
srv.listen(0, async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH }), erros = [];
  try {
    const p = await b.newPage({ viewport: { width: 1300, height: 800 } }); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'warning' && !/GPU stall due to ReadPixels/.test(m.text()) && erros.push(m.text()));
    await p.goto(`http://localhost:${srv.address().port}/teste/mesa.html`); await espera(1500);
    const ficha = i => p.evaluate(([i, F]) => window.__obr.itens[i].metadata[F], [i, F]);
    const emite = () => p.evaluate(() => { const E = window.__obr; E.ouv.itens.forEach(f => f(structuredClone(E.itens))); });
    const efc = [
      { id: 'a', n: 'Portal', k: 'projetil', el: 'Fogo', u: 'r', dur: 3, anim: 'fraco', mods: [{ k: 'ca', v: -2 }], alvo: 'criatura', al: 9, pm: 2, rol: '2d6+3', sv: 're' },
      { id: 'b', n: 'Nuvem', k: 'nevoa', el: 'Água', u: 'r', dur: 2, anim: 'efx:nevoa', mods: [{ k: 'ataque', v: 1 }], alvo: 'area', al: 18, ar: { f: 'circulo', t: 6 } },
      { id: 'c', n: 'Sopro', k: 'chamas', u: 'inst', alvo: 'area', ar: { f: 'cone', t: 4.5 }, quem: 'aliados' },
      { id: 'd', n: 'Perto', k: 'garras', u: 'inst', alvo: 'criatura', al: 1.5, pm: 1 },
      { id: 'e', n: 'Dupla', k: 'correntes', u: 'sem', anim: 'efx:correntes', alvo: 'criatura', qt: 2, al: 0 }];
    await p.evaluate(([efc, F]) => { const f = window.__obr.itens[0].metadata[F]; f.app = { ...(f.app || {}), efc }; }, [efc, F]); await emite(); await espera(400);
    const usa = async id => {   // o pedido que o painel manda para a página de fundo
      await p.evaluate(e => { const c = new BroadcastChannel('br.almasimpuras/conjurar/sala/eu'); c.postMessage({ acao: 'iniciar', n: e.n, origem: 't1', hab: '', criado: e }); c.close(); }, efc.find(e => e.id === id));
      await p.waitForSelector('#miraTeste', { state: 'attached', timeout: 3500 }); await espera(250);
    };
    const mira = p.frameLocator('#miraTeste'), bt = async k => { await mira.locator('#' + k).evaluate(x => x.click()); await espera(350); };
    const toca = async (alvo) => { await p.evaluate(a => { const E = window.__obr, t = typeof a === 'number' ? E.itens[a] : null; E.modos[E.modoAtivo].onToolClick({}, { target: t || undefined, pointerPosition: t ? t.position : a }); }, alvo); await espera(200); };
    const locais = q => p.evaluate(q => window.__obr.locais.filter(i => i.id.includes(q)).map(i => i.id), q);
    const msgs = () => p.evaluate(() => window.__obr.msgs.map(m => m[1]));

    await usa('a'); confere('mira mostra o nome sem virar a magia Portal', (await mira.locator('strong').innerText()).includes('✦ Portal'), await mira.locator('strong').innerText());
    confere('sem alvo não confirma', await mira.locator('#ok').isDisabled());
    const pm = (await ficha(0)).pm; await toca(1); await bt('ok'); await espera(500);
    let f = await ficha(0), g = await ficha(1), e = f.efx.find(x => x.n === 'Portal');
    confere('custo pago uma vez', f.pm === pm - 2, f.pm);
    confere('duração fica em quem usou', e && e.criado && e.dirigido && e.r === 3 && e.alvos.join() === 't2' && e.k === 'fraco', e);
    confere('modificador chega ao alvo', g.temporarios.some(x => x.n === 'Portal' && x.valores.ca === -2) && g.ca === 11, [g.ca, g.temporarios]);
    confere('seta vermelha e animação no alvo', (await locais('t2:mod:desce')).length === 1 && (await locais('t2:mod:' + e.id)).length === 1, await locais('t2:mod'));
    let m = await msgs();
    confere('visual vai para a mesa com o alvo', m.some(x => x.criado && x.k === 'projetil' && x.alvos.join() === 't2' && !x.mira), m);
    confere('nada rolado nem anunciado sobre o alvo', !m.some(x => /Dano \d|Ref CD/.test(x.txt || '')), m.map(x => x.txt));
    confere('dados anotados no histórico, sem resultado', /^Portal: 2d6\+3 de dano · Reflexo CD \d+$/.test(f.hist[0].txt), f.hist[0]);

    await usa('b'); await toca({ x: 450, y: 300 }); confere('mira conta quem está na área', /atingid/.test(await mira.locator('p').first().innerText()), await mira.locator('p').first().innerText());
    await bt('ok'); await espera(500); f = await ficha(0); e = f.efx.find(x => x.n === 'Nuvem');
    confere('área guardada com os atingidos', e && e.area.f === 'circulo' && e.area.R === 4 && e.alvos.includes('t2') && e.alvos.includes('t3'), e);
    confere('área desenhada enquanto dura', (await locais('t1:cr:' + e.id + ':area')).length === 1);
    confere('seta verde em quem tem e em quem não tem ficha', (await locais('t2:mod:sobe')).length === 1 && (await locais('t3:mod:sobe')).length === 1);
    await usa('c'); await toca({ x: 600, y: 170 }); await bt('ok');
    m = (await msgs()).filter(x => x.criado).at(-1); confere('"Só aliados" deixa o outro lado de fora', m.k === 'chamas' && m.area.f === 'cone' && !m.alvos.includes('t1'), m);
    await usa('d'); await toca(1); confere('alcance recusa quem está longe', await mira.locator('#ok').isDisabled()); await bt('sair');
    await usa('e'); await toca(1); await toca(2); await bt('ok'); await espera(400); e = (await ficha(0)).efx.find(x => x.n === 'Dupla');
    confere('duas criaturas, uma sem ficha', e.alvos.join() === 't2,t3' && (await locais(e.id + ':t2')).length === 1 && (await locais(e.id + ':t3')).length === 1, [e, await locais(e.id)]);
    await p.evaluate(F => { const f = window.__obr.itens[0].metadata[F]; f.efx = []; }, F); await emite(); await espera(700);
    g = await ficha(1); confere('tirar o efeito limpa os alvos', !g.temporarios.some(x => x.origem) && g.ca === 13 && !(await locais(':cr:')).length && !(await locais('t2:mod')).length, [g.ca, g.temporarios]);
    // Segredo Viscoso: só lembrete, sem sorteio nem PV temporários (0.34.1)
    await p.evaluate(F => { const f = window.__obr.itens[0].metadata[F]; f.app = { ...f.app, segredosGaia: ['Segredo Viscoso'] }; }, F); await emite(); await espera(300);
    await p.evaluate(() => { const c = new BroadcastChannel('br.almasimpuras/conjurar/sala/eu'); c.postMessage({ acao: 'iniciar', n: 'Segredo Viscoso', origem: 't1' }); c.close(); });
    await p.waitForSelector('#miraTeste', { state: 'attached', timeout: 3500 }); await espera(250); const pvt = (await ficha(1)).pvt;
    await toca(1); await toca(2); await bt('ok'); await espera(500); f = await ficha(0); g = await ficha(1); m = (await msgs()).at(-1);
    confere('Segredo Viscoso anima sem dar PV temporários', m.n === 'Segredo Viscoso' && m.dado === undefined && m.alvos.length === 2 && g.pvt === pvt && !(f.efx || []).length && !g.temporarios.some(x => x.n === 'Segredo Viscoso'), [m, g.pvt, pvt, f.efx]);
    // pelo painel: criar uma magia de área e usar a da ficha
    await p.evaluate(() => { const f = document.getElementById('modal'); f.hidden = false; f.src = '../painel.html?av=t1&sec=efx'; f.style.cssText = 'display:block;width:420px;height:700px'; }); await espera(900);
    p.setDefaultTimeout(5000);
    const j = p.frameLocator('#modal'), ce = k => j.locator('[data-ce-' + k + ']');
    await j.locator('[data-ir=mods]').click(); await espera(300); await j.locator('[data-a=efpnovo]').click(); await j.locator('[data-efpn]').fill('Muralha');
    confere('editor começa em mim', await ce('arf').isHidden() && await ce('al').isHidden());
    await ce('alvo').selectOption('area'); confere('campos de área aparecem', await ce('arf').isVisible() && await ce('al').isVisible() && await ce('aura').count() === 1);
    await ce('arf').selectOption('reta'); confere('linha pede largura e dispensa alcance', await ce('arl').isVisible() && await ce('al').isHidden());
    await ce('art').fill('9'); await ce('arl').fill('3'); await ce('tipo').selectOption('chamas'); await ce('mais=fere').click(); await ce('v').fill('2d6'); confere('aura some na área, o resto fica à vista', await ce('aura').isHidden() && await ce('anim').isVisible() && await ce('un').inputValue() === 'inst');
    await ce('anim').selectOption('efx:chamas'); confere('escolher a animação já põe 1 minuto', await ce('un').inputValue() === 'min' && await ce('dur').isEnabled()); await ce('un').selectOption('r');
    await j.locator('.efp').screenshot({ path: process.env.FOTO || '/tmp/editor-criado.png' });
    await j.locator('[data-a=efpsalva]').click(); await espera(400);
    confere('resumo na lista', /linha 9 m.*2d6 de dano.*Labaredas/.test(await j.locator('.efl.bib .efc:has([data-efp])').first().innerText()), await j.locator('.efl.bib .efc:not([hidden])').allInnerTexts());
    await j.locator('.efl.bib [data-efp]').first().click(); await p.waitForSelector('#miraTeste', { state: 'attached', timeout: 3500 }).catch(() => { }); await espera(300);
    confere('usar pelo painel abre a mira', await p.locator('#miraTeste').count() === 1);
    await toca({ x: 600, y: 170 }); await bt('ok'); e = (await ficha(0)).efx.find(x => x.n === 'Muralha'); confere('linha com 3 m de largura', e && e.area.W === 2 && e.area.R === 6 && e.k === 'chamas', e);
    confere('sem erros na página', !erros.length, erros);
  } catch (e) { console.error(e); ruim++; }
  await b.close(); srv.close(); console.log(ruim ? 'FALHAS: ' + ruim : 'Tudo certo (' + n + ')'); process.exit(ruim ? 1 : 0);
});
