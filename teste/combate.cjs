/* 0.37.0 na mesa de teste: painel do turno, encontros prontos, barra rápida e ponto no mapa. Antes: npm run teste. Uso: node teste/combate.cjs
   RAIZ = outra montagem; FOTOS = pasta para as imagens (opcional) */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = process.env.RAIZ || path.join(__dirname, '..', 'teste-dist'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const espera = ms => new Promise(r => setTimeout(r, ms)), F = 'br.almasimpuras/ficha', INI = 'br.almasimpuras/ini'; let ruim = 0, n = 0;
const confere = (nome, ok, x = '') => { n++; if (!ok) ruim++; console.log((ok ? '✓ ' : '✗ ') + nome + (ok ? '' : ' — ' + JSON.stringify(x))); };
const foto = async (l, nome) => { if (process.env.FOTOS) await l.screenshot({ path: path.join(process.env.FOTOS, nome + '.png') }); };
srv.listen(0, async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH }), erros = [];
  const mesa = async (q = '') => { const c = await b.newContext({ viewport: { width: 1300, height: 900 }, deviceScaleFactor: process.env.FOTOS ? 2 : 1 }), p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'warning' && !/GPU stall due to ReadPixels/.test(m.text()) && erros.push(m.text()));
    await p.goto(`http://localhost:${srv.address().port}/teste/mesa.html${q}`); await espera(1300); return p; };
  const emite = (p, k) => p.evaluate(k => { const E = window.__obr; (E.ouv[k] || []).forEach(f => f(structuredClone(k === 'cena' ? E.cena : E.itens))); }, k);
  const quadro = (p, id, url, w, h) => p.evaluate(([id, url, w, h]) => { let f = document.getElementById(id); if (!f) { f = document.createElement('iframe'); f.id = id; document.body.append(f); f.style.cssText = 'position:fixed;left:10px;top:20px;border:0;background:none;z-index:9'; } f.width = w; f.height = h; f.src = url; return new Promise(r => { f.onload = () => setTimeout(r, 500); }); }, [id, url, w, h]);
  const app = { n: 'Ana', cls: 'Elementar 6', raca: 'Humana', mag: ['Mãos Flamejantes', 'Cura Acelerada', 'Aprimorar Força'], tal: [], efc: [] };
  const partes = [
    async () => {   /* barra rápida */
      const p = await mesa();
      await p.evaluate(([F, app]) => { Object.assign(window.__obr.itens[0].metadata[F], { app, mana: ['Fogo'] }); }, [F, app]); await emite(p, 'itens'); await espera(400);
      const menu = p.frameLocator('#menu'), mo = p.frameLocator('#modal');
      confere('menu convida a escolher a barra rápida', await menu.locator('.rap-conv').count() === 1);
      await menu.locator('.rap-conv').click(); await espera(700);
      confere('a janela abre na seção da barra rápida', await mo.locator('[data-sec=rap][open]').count() === 1);
      const tem = await mo.locator('[data-rapadd]').evaluateAll(l => l.map(x => x.dataset.rapadd));
      confere('oferece o que o personagem conhece', ['n:Mãos Flamejantes', 'n:Cura Acelerada', 'n:Aprimorar Força'].every(k => tem.includes(k)) && !tem.includes('n:Fissura I'), tem);
      await mo.locator('[data-rapb]').fill('maos'); await espera(100);
      confere('a busca filtra', await mo.locator('[data-rapadd]:visible').count() === 1);
      for (const k of ['n:Mãos Flamejantes', 'n:Cura Acelerada', 'n:Aprimorar Força']) { await mo.locator(`[data-rapadd="${k}"]`).evaluate(x => x.click()); await espera(350); }
      await mo.locator('[data-rapmv="n:Cura Acelerada"]').click(); await espera(350);
      const rap = () => p.evaluate(F => window.__obr.itens[0].metadata[F].rap, F);
      confere('guarda no token, na ordem escolhida', String(await rap()) === 'n:Cura Acelerada,n:Mãos Flamejantes,n:Aprimorar Força', await rap());
      confere('menu mostra a barra na ordem', (await menu.locator('.rapb button b').allInnerTexts()).join().toLowerCase() === 'cura acelerada,mãos flamejantes,aprimorar força');
      await foto(p.locator('#modal'), 'rapida-janela'); await p.evaluate(() => { const m = document.querySelector('#menu'); m.style.width = '240px'; }); await espera(150);
      const alto = await p.evaluate(() => Number([...window.__obr.menus].find(m => m.embed).embed.height)); await p.evaluate(h => { document.querySelector('#menu').style.height = h + 'px'; }, alto); await espera(200);
      const real = await p.frames().find(f => /painel\.html/.test(f.url()) && !/av=/.test(f.url())).evaluate(() => document.querySelector('.painel').getBoundingClientRect().height);
      confere('a altura do menu acompanha a barra rápida', alto >= real && alto - real < 40, [alto, real]);
      await foto(p.locator('#menu'), 'rapida-menu');
      const pv = await p.evaluate(F => JSON.stringify(window.__obr.itens[0].metadata[F].hist), F);
      await menu.locator('.rapb [data-efn="Mãos Flamejantes"]').click(); await espera(700);
      confere('um toque abre a mira da magia', await p.locator('#miraTeste').count() === 1 && /Mãos Flamejantes/i.test(await p.frameLocator('#miraTeste').locator('body').innerText()));
      confere('nada é gasto antes de confirmar', pv === await p.evaluate(F => JSON.stringify(window.__obr.itens[0].metadata[F].hist), F));
      await mo.locator('[data-raptira="n:Cura Acelerada"]').click(); await espera(350); confere('tirar da barra', (await rap()).length === 2);
      await p.close();
      const j = await mesa('?papel=PLAYER&sel=t2'); await j.evaluate(F => { window.__obr.itens[1].metadata[F].rap = ['n:Cura Acelerada']; }, F); await emite(j, 'itens'); await espera(300);
      confere('quem não controla o token não recebe a barra', await j.frameLocator('#menu').locator('.rapb').count() === 0); await j.close();
    },
    async () => {   /* encontros */
      const p = await mesa(), pop = p.frameLocator('#pop'), itens = () => p.evaluate(() => window.__obr.itens.map(i => ({ id: i.id, n: i.name, v: i.visible, x: i.position.x, y: i.position.y, f: i.metadata['br.almasimpuras/ficha'] })));
      await p.evaluate(() => { const E = window.__obr, x = structuredClone(E.itens[1]); x.id = 't2b'; x.name = 'Bandido 2'; x.position.x += 150; E.itens[1].metadata['br.almasimpuras/ficha'].cond = [{ id: 'caido', r: 0 }]; E.itens.push(x); E.sel = ['t2', 't2b', 't3']; }); await emite(p, 'itens');
      await pop.locator('[data-aba=mestre]').click(); await espera(400);
      confere('botão conta os tokens selecionados', /3 tokens/.test(await pop.locator('[data-ea=salva]').innerText()));
      await pop.locator('[data-en]').fill('Emboscada na ponte'); await pop.locator('[data-ea=salva]').click(); await espera(400);
      confere('iguais viram uma linha com quantidade', (await pop.locator('.enc li').allInnerTexts()).map(x => x.replace(/\s+/g, ' ')).join('|') === 'Bandido − 2 ＋|Lobo Sombrio − 1 ＋', await pop.locator('.enc li').allInnerTexts());
      await pop.locator('.enc li').first().locator('button').last().click(); await espera(250); await foto(p.locator('#pop'), 'encontros');
      const antes = (await itens()).length; await pop.locator('[data-ea=poe]').click(); await espera(600);
      const novos = (await itens()).slice(antes);
      confere('põe todos no mapa com a numeração seguinte', novos.map(x => x.n).join() === 'Bandido 3,Bandido 4,Bandido 5,Lobo Sombrio 2', novos.map(x => x.n));
      confere('chegam escondidos, com vida cheia e sem condições', novos.every(x => !x.v) && novos[0].f.pv === 14 && !novos[0].f.cond.length && !novos[3].f);
      confere('cada um na sua casa', new Set(novos.map(x => x.x + ',' + x.y)).size === 4);
      const ini = await p.evaluate(k => window.__obr.cena[k], INI);
      confere('entram na iniciativa sem valor', ini.lista.length === 4 && ini.lista.every(x => x.v === null) && ini.lista.every(x => novos.some(y => y.id === x.tok)));
      confere('ficam selecionados para arrastar juntos', (await p.evaluate(() => window.__obr.sel)).length === 4);
      await pop.locator('[data-eo="escondido:0"]').click(); await pop.locator('[data-eo="ini:0"]').click(); await pop.locator('[data-ea=poe]').click(); await espera(600);
      confere('à vista e fora da iniciativa quando se escolhe', (await itens()).slice(antes + 4).every(x => x.v) && (await p.evaluate(k => window.__obr.cena[k], INI)).lista.length === 4);
      await p.reload(); await espera(1300); await pop.locator('[data-aba=mestre]').click(); await espera(400);
      confere('fica guardado no aparelho', await pop.locator('.enc').count() === 1 && await pop.locator('[data-enome]').inputValue() === 'Emboscada na ponte');
      await pop.locator('[data-ea=apaga]').click(); await espera(150); confere('apagar pede um segundo toque', await pop.locator('.enc').count() === 1);
      await pop.locator('[data-ea=apaga]').click(); await espera(150); confere('apaga', await pop.locator('.enc').count() === 0); await p.close();
    },
    async () => {   /* painel do turno */
      const p = await mesa(); await quadro(p, 'inifundo', '../iniciativa-fundo.html', 0, 0);
      await p.evaluate(([F, app]) => { const E = window.__obr; E.itens[0].name = 'Amalia de Crimson'; Object.assign(E.itens[0].metadata[F], { app, pv: 9, cond: [{ id: 'cego', r: 2 }, { id: 'sangramento', r: 0, v: 2 }], efx: [{ id: 'e1', n: 'Barreira', k: 'escudo', el: 'Luz', r: 4 }], cont: [{ id: 'c', n: 'Inspiração', v: 2 }], conc: { cd: 14 } });
        E.cena['br.almasimpuras/ini'] = { lista: [{ id: 'a', tok: 't1', n: 'Amalia', v: 21 }, { id: 'b', tok: 't2', n: 'Bandido', v: null }, { id: 'c', tok: 't4', n: 'Espião', v: 4 }], rod: 1, vez: 0 }; }, [F, app]); await emite(p, 'itens'); await emite(p, 'cena'); await espera(300);
      const aberto = () => p.evaluate(() => window.__obr.turno?.url || null);
      confere('não abre enquanto falta valor na iniciativa', !(await aberto()));
      await p.evaluate(k => { window.__obr.cena[k].lista[1].v = 12; }, INI); await emite(p, 'cena'); await espera(300);
      confere('abre quando o combate começa', /turno\.html/.test(await aberto() || ''));
      await quadro(p, 'turno', '../turno.html', 300, 48); const t = p.frameLocator('#turno'); const txt = async () => (await t.locator('body').innerText()).replace(/\s+/g, ' ');
      const ajusta = async nome => { await p.evaluate(() => { document.getElementById('turno').height = window.__obr.turnoAlto; }); await espera(150); await foto(p.locator('#turno'), nome); }; await ajusta('turno-mestre');
      confere('mestre vê quem joga, o que dura e o teste pendente', /Vez de · Rodada 1/.test(await txt()) && /CD 14/.test(await txt()) && /Cego 2 rod\./.test(await txt()) && /Barreira 4 rod\./.test(await txt()) && /Depois: Bandido/.test(await txt()), await txt());
      confere('a janela tem a altura do conteúdo', await t.locator('.tn').evaluate(e => Math.abs(e.getBoundingClientRect().height - innerHeight) < 2));
      await t.locator('.main[data-ta=prox]').click(); await t.locator('[data-ta=prox]').first().click({ force: true }).catch(() => { }); await espera(700);
      const vez = () => p.evaluate(k => window.__obr.cena[k].vez, INI); confere('Passar a vez anda uma pessoa, mesmo com toque duplo', await vez() === 1 && /Bandido/.test(await txt()), [await vez(), await txt()]);
      await t.locator('[data-ta=volta]').click(); await espera(700); confere('mestre volta a vez', await vez() === 0);
      for (let i = 0; i < 3; i++) { await t.locator('.main[data-ta=prox]').click(); await espera(700); }
      confere('no começo do turno a duração desce no painel', /Rodada 2/.test(await txt()) && /Cego acaba na próxima vez/.test(await txt()), await txt());
      await t.locator('[data-ta=mini]').click(); await espera(250); await ajusta('turno-recolhido'); confere('recolhe numa linha e ainda passa a vez', await t.locator('.tn.mini [data-ta=prox]').count() === 1 && await p.evaluate(() => window.__obr.turnoAlto) < 60);
      await t.locator('[data-ta=mini]').click(); await espera(250); await ajusta('turno-alca');
      /* mover: a mesa de teste tem 720 × 560 */
      const lugar = () => p.evaluate(() => { const o = window.__obr.turno; return o && [o.anchorPosition.left, o.anchorPosition.top, o.transformOrigin.horizontal, o.transformOrigin.vertical, o.height]; }), h0 = await p.evaluate(() => window.__obr.turnoAlto), cx = await t.locator('.tn header strong').boundingBox();
      confere('começa no alto à esquerda', JSON.stringify((await lugar()).slice(0, 4)) === '[10,64,"LEFT","TOP"]', await lugar());
      await p.mouse.move(cx.x + 10, cx.y + 8); await p.mouse.down(); await p.mouse.move(cx.x + 13, cx.y + 9); confere('tremer o dedo não arrasta', !(await p.evaluate(() => window.__obr.modal)));
      await p.mouse.move(cx.x + 210, cx.y + 38, { steps: 8 }); await espera(500); const g = await p.evaluate(() => window.__obr.modal); confere('ao arrastar aparece a guia transparente e sem toque', g && /guia=1/.test(g.url) && g.fullScreen && g.disablePointerEvents && g.hideBackdrop, g);
      await p.mouse.move(cx.x + 370, cx.y + 24, { steps: 4 }); await espera(120); const gt = await p.frameLocator('#modal').locator('.tn-guia').evaluate(e => e.style.transform); confere('a guia acompanha o dedo', gt === 'translate(370px, 80px)', gt);
      await p.mouse.up(); await espera(300); confere('solta: reabre no lugar novo, preso à borda mais perto', JSON.stringify(await lugar()) === JSON.stringify([670, 80, 'RIGHT', 'TOP', h0]) && !(await p.evaluate(() => window.__obr.modal)), await lugar());
      confere('arrastar não passa a vez nem recolhe', await vez() === 0 && await t.locator('.tn.mini').count() === 0);
      await t.locator('[data-ta=canto]').click(); await espera(250); confere('tocar na alça vai para o canto seguinte, preso pela base', JSON.stringify(await lugar()) === JSON.stringify([662, 484, 'RIGHT', 'BOTTOM', h0]), await lugar());
      await t.locator('[data-ta=canto]').click(); await espera(250); await t.locator('[data-ta=canto]').click(); await espera(250); confere('a volta termina no alto à esquerda', JSON.stringify((await lugar()).slice(0, 4)) === '[10,64,"LEFT","TOP"]', await lugar());
      await t.locator('[data-ta=fecha]').click(); await espera(300); confere('✕ desliga neste aparelho', !(await aberto()));
      await emite(p, 'cena'); await espera(200); confere('continua desligado na vez seguinte', !(await aberto()));
      await quadro(p, 'ini', '../iniciativa.html?acao=1', 300, 480); const I = p.frameLocator('#ini'); await I.locator('[data-ia=turno]').click(); await espera(400); confere('volta pela janela da Iniciativa', /turno/.test(await aberto() || '') && /sim/.test(await I.locator('[data-ia=turno]').innerText())); await foto(p.locator('#ini'), 'turno-iniciativa');
      await I.locator('[data-ia=fim]').click(); await espera(400); confere('fecha quando o mestre encerra', !(await aberto())); await p.close();
      const j = await mesa('?papel=PLAYER'); await j.evaluate(() => { const E = window.__obr; E.itens.forEach(i => { i.createdUserId = 'gm'; }); E.cena['br.almasimpuras/ini'] = { lista: [{ id: 'a', tok: 't1', n: 'Amalia', v: 21 }, { id: 'c', tok: 't4', n: 'Espião', v: 14 }, { id: 'b', tok: 't2', n: 'Bandido', v: 2 }], rod: 1, vez: 0, on: true }; });
      await quadro(j, 'turno', '../turno.html', 300, 48); const tj = j.frameLocator('#turno'), tx = async () => (await tj.locator('body').innerText()).replace(/\s+/g, ' ');
      confere('jogador: na própria vez, o cartão inteiro', /Sua vez/.test(await tx()) && await tj.locator('.main[data-ta=prox]').count() === 1 && await tj.locator('[data-ta=volta]').count() === 0);
      await j.evaluate(() => { document.getElementById('turno').height = window.__obr.turnoAlto; }); await espera(150); await foto(j.locator('#turno'), 'turno-jogador');
      await tj.locator('.main[data-ta=prox]').click(); await espera(700); confere('jogador: a vez de um escondido não diz quem é', !/Espião/.test(await tx()) && await tj.locator('[data-ta=prox]').count() === 0, await tx());
      await j.evaluate(() => { window.__obr.cena['br.almasimpuras/ini'].vez = 2; }); await emite(j, 'cena'); await espera(250); confere('jogador: na vez dos outros, só a linha e "Depois: você"', /Vez de · Depois: você Bandido/.test(await tx()) && await tj.locator('.tn-c').count() === 0, await tx());
      await j.evaluate(() => { document.getElementById('turno').height = window.__obr.turnoAlto; }); await foto(j.locator('#turno'), 'turno-espera'); await j.close();
    },
    async () => {   /* ponto */
      const p = await mesa('?papel=PLAYER'); const F2 = 'br.almasimpuras/marcar';
      await p.evaluate(F => { window.__obr.itens[0].metadata[F].mana = ['Água']; }, F); await emite(p, 'itens'); await espera(200);
      const toca = (x, y) => p.evaluate(([m, x, y]) => window.__obr.modos[m + '/toque'].onToolClick({}, { pointerPosition: { x, y } }), [F2, x, y]), locais = () => p.evaluate(() => window.__obr.locais.filter(i => i.id.startsWith('br.almasimpuras/ponto')).map(i => ({ t: i.type, x: i.position.x + (i.width || 0) / 2, y: i.position.y, txt: i.text?.plainText, u: i.uniforms })));
      confere('ferramenta na barra do Owlbear, para todos', await p.evaluate(m => !!window.__obr.ferramentas[m] && !window.__obr.ferramentas[m].disabled, F2));
      confere('o toque não seleciona nem arrasta nada', await toca(300, 250) === false); await espera(350);
      let l = await locais(); confere('sinal no lugar do toque, com o nome', l.length === 2 && l.some(i => i.t === 'EFFECT' && Math.abs(i.x - 300) < 1) && l.some(i => i.txt === 'Ana'), l);
      const m = await p.evaluate(() => window.__obr.msgs.filter(x => x[0].endsWith('/ponto')).map(x => x[1])); confere('vai na cor do elemento do personagem', m.length === 1 && m[0].el === 'Água', m);
      const a = l.find(i => i.t === 'EFFECT').u.find(u => u.name === 'prog').value; await espera(500); confere('o sinal se mexe', (await locais()).find(i => i.t === 'EFFECT')?.u.find(u => u.name === 'prog').value > a);
      await toca(450, 300); await espera(300); l = await locais(); confere('um novo ponto troca o anterior da mesma pessoa', l.filter(i => i.t === 'EFFECT').length === 1 && Math.abs(l.find(i => i.t === 'EFFECT').x - 450) < 1, l);
      await espera(4000); confere('some sozinho', (await locais()).length === 0, await locais());
      const cena = await p.evaluate(() => JSON.stringify(window.__obr.itens).length + JSON.stringify(window.__obr.cena).length); await toca(200, 200); await espera(200); confere('nada fica salvo na cena', cena === await p.evaluate(() => JSON.stringify(window.__obr.itens).length + JSON.stringify(window.__obr.cena).length));
      await p.evaluate(() => { const f = document.getElementById('fundo').contentWindow, C = JSON.parse(f.localStorage.getItem('ai-obr:cfg') || '{}'); localStorage.setItem('ai-obr:cfg', JSON.stringify({ ...C, qual: 'desempenho' })); f.dispatchEvent(new StorageEvent('storage', { key: 'ai-obr:cfg' })); }); await espera(400);
      await toca(500, 300); await espera(300); l = await locais(); confere('na qualidade Desempenho, um sinal parado', l.some(i => i.t === 'PATH') && !l.some(i => i.t === 'EFFECT'), l); await p.close();
    }
  ];
  await Promise.all(partes.filter((f, i) => !process.env.SO || process.env.SO.includes(i + 1)).map(async (f, i) => { try { await f(); } catch (e) { confere('parte ' + (i + 1), false, String(e.message).split('\n').slice(0, 6)); } }));
  confere('sem erros nas páginas', !erros.length, [...new Set(erros)]);
  console.log(ruim ? `${ruim} de ${n} com problema.` : `Tudo certo (${n}).`); await b.close(); srv.close(); process.exit(ruim ? 1 : 0);
});
