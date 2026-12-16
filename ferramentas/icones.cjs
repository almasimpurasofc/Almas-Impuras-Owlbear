/* Gera public/cond/<id>.png (128 px, fundo transparente) a partir de public/cond/<id>.svg.
   O Owlbear usa o PNG nos itens da cena. Uso: node ferramentas/icones.cjs [id ...] (sem id = todos). Precisa do Playwright. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const DIR = path.join(__dirname, '..', 'public', 'cond');
(async () => {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(DIR).filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 128, height: 128 }, deviceScaleFactor: 1 });
  for (const id of ids) {
    const svg = fs.readFileSync(path.join(DIR, id + '.svg'), 'utf8');
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace(/width="\d+" height="\d+"/, 'width="128" height="128"')}</body></html>`);
    await p.locator('svg').screenshot({ path: path.join(DIR, id + '.png'), omitBackground: true });
    console.log(id + '.png');
  }
  await b.close();
})();
