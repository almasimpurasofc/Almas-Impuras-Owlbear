/* Sincronização token ↔ ficha do app (roda na página de fundo de quem entrou na conta do app).
   Só cuida dos tokens vinculados à conta deste aparelho (f.app.uid = uid da conta).
   app → mesa: a cada 20 s lê a conta; personagem com `atualizado` mais novo que f.app.at entra no token.
   mesa → app: quando PV, PM, PV temp., condições ou contadores do token mudam (assinatura), grava 2,5 s depois. */
import OBR from '@owlbear-rodeo/sdk';
import { META, fichaDe, FICHA_PADRAO } from './comum.js';
import { conta, leConta, gravaConta, paraToken, doToken, assinatura } from './app-ficha.js';

const vista = new Map(), espera = new Map();
let ultimo = 0, lendo = false;
const meus = tokens => { const c = conta(); return c ? tokens.filter(t => { const f = fichaDe(t); return f && f.app && f.app.fid && f.app.uid === c.uid; }) : []; };

async function grava(t) {
  const f = fichaDe(t);
  try {
    const y = await gravaConta(f.app.fid, x => doToken(x, f));
    vista.set(t.id, assinatura(f));
    await OBR.scene.items.updateItems([t.id], d => d.forEach(x => { const g = { ...FICHA_PADRAO(), ...x.metadata[META] }; g.app = { ...g.app, at: y.atualizado, sinc: Date.now() }; x.metadata[META] = g; }));
  } catch (e) { console.warn('ficha do app:', e.message); }
}

/* chamado pelo fundo sempre que os tokens mudam */
export function olha(tokens) {
  for (const t of meus(tokens)) {
    const s = assinatura(fichaDe(t));
    if (!vista.has(t.id)) { vista.set(t.id, s); continue; }
    if (vista.get(t.id) === s) continue;
    clearTimeout(espera.get(t.id));
    espera.set(t.id, setTimeout(async () => { espera.delete(t.id); const [x] = await OBR.scene.items.getItems([t.id]); if (x) grava(x); }, 2500));
  }
}

export async function puxa(forca) {
  if (lendo || (!forca && Date.now() - ultimo < 19000)) return;
  if (!(await OBR.scene.isReady())) return;
  const l = meus(await OBR.scene.items.getItems(i => !!(i.metadata && i.metadata[META])));
  if (!l.length) return;
  lendo = true; ultimo = Date.now();
  try {
    const { B } = await leConta();
    for (const t of l) {
      const f = fichaDe(t), x = B.fichas && B.fichas[f.app.fid];
      if (!x || espera.has(t.id) || !((x.atualizado || 0) > (f.app.at || 0))) continue;
      await OBR.scene.items.updateItems([t.id], d => d.forEach(it => {
        const g = { ...FICHA_PADRAO(), ...it.metadata[META] }, r = paraToken(x, g);
        Object.assign(g, r); g.app = { ...r.app, uid: f.app.uid, at: x.atualizado, sinc: Date.now() };
        vista.set(t.id, assinatura(g)); it.metadata[META] = g;
      }));
    }
  } catch (e) { console.warn('ficha do app:', e.message); }
  lendo = false;
}

export function liga() {
  setInterval(() => puxa(false), 20000);
  addEventListener('storage', e => { if (e.key === 'ai-obr:conta' || e.key === 'ai-obr:puxa') puxa(true); });
  setTimeout(() => puxa(true), 3000);
}
