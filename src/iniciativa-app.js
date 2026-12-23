/* Iniciativa do mapa no app da Ficha (0.35.0): a mesma nos dois lugares.
   Quem está conectado à conta publica a iniciativa da cena em users/{uid}/fichaWall/combate (documento pequeno, só dele) e atende os pedidos
   que o app deixa em fichaWall/combateCmd (valor digitado, entrar, tirar, próximo, voltar, encerrar), com as permissões de quem está aqui
   (operaIni). Cada pedido é retirado da fila antes de ser feito, então dois aparelhos ligados na mesma conta não fazem em dobro.
   Jogador: só recebe o que já vê no mapa (nada escondido, vida pela regra da sala). Nada é rolado.
   Do outro lado: src/combate.js e Conta.combate, no repositório do app. */
import OBR from '@owlbear-rodeo/sdk';
import { fichaDe, podeEditar, visao, salaDe } from './comum.js';
import { iniDe, operaIni, tokenOk } from './iniciativa.js';
import { conta, publicaCombate, ouvePedidos, tomaPedidos } from './app-ficha.js';

const BATIDA = 120000;
let papel = 'PLAYER', eu = '', sala = salaDe(null), ini = null, itens = null, pronta = false;
let ligado = '', cancelar = null, ger = 0, ultimo = '', timer = 0, resp = null, fila = Promise.resolve();

export function resumo(st, toks, papel, eu, sala) {
  const gm = papel === 'GM', porId = new Map(toks.map(t => [t.id, t])), atual = st.lista[st.vez];
  const lista = st.lista.filter(e => !e.tok || porId.has(e.tok)).filter(e => gm || !e.tok || porId.get(e.tok).visible).map(e => {
    const t = porId.get(e.tok), f = t && fichaDe(t), meu = !!(t && f && podeEditar(t, f, papel, eu)), quem = meu && !gm;
    const r = { id: e.id, n: String((t && t.name) || e.n).slice(0, 60), v: e.v ?? null };
    if ((gm || quem) && e.txt) r.txt = e.txt;
    if (quem || (gm && f && f.jog?.includes(eu))) r.meu = 1;
    if (gm || quem) { const fid = f?.app?.fid || e.fid; if (fid) r.fid = fid; }
    if (t && !t.visible) r.oc = 1;
    if (t && t.type === 'IMAGE' && t.image?.url) { r.img = t.image.url; if (/^video\//.test(t.image.mime || '') || /\.(webm|mp4)(\?|$)/i.test(t.image.url)) r.vid = 1; }
    const pvm = Number(f?.pvm) || 0, ve = !f ? 'nada' : quem ? 'tudo' : visao(t, f, papel, sala);
    if (pvm > 0 && ve !== 'nada') { r.fr = Math.max(0, Math.min(1, Math.round((Number(f.pv) || 0) / pvm * 100) / 100)); if (ve === 'tudo') { r.pv = Number(f.pv) || 0; r.pvm = pvm; } }
    if (gm && f && visao(t, f, 'PLAYER', sala) !== 'nada') r.pub = 1;   // o mestre pode repassar a barra aos jogadores da mesa
    return r;
  });
  return { papel: gm ? 'GM' : 'PLAYER', rod: st.rod, vez: atual ? lista.findIndex(e => e.id === atual.id) : 0, on: !!st.on, lista };
}

async function publica(forca) {
  timer = 0;
  const uid = ligado; if (!uid || !pronta || !ini) return;
  const g = ger, toks = itens || (await OBR.scene.items.getItems(tokenOk));
  if (g !== ger) return;
  const s = JSON.stringify({ ...resumo(ini, toks.filter(tokenOk), papel, eu, sala), rid: OBR.room.id, ...(resp ? { resp } : {}) });
  if (s === ultimo && !forca) return;
  ultimo = s;
  try { await publicaCombate(uid, { ...JSON.parse(s), at: Date.now() }); } catch (e) { if (ultimo === s) ultimo = ''; agenda(8000); }
}
let quando = 0;
const agenda = (ms = 500) => { const q = Date.now() + ms; if (timer && quando <= q) return; clearTimeout(timer); quando = q; timer = setTimeout(publica, ms); };

/* pedidos do app, um de cada vez */
async function atende() {
  const uid = ligado; if (!uid || !pronta) return;
  for (const c of await tomaPedidos(uid, OBR.room.id)) {
    let ok = false;
    try {
      let tok = null;
      if (c.op === 'entra' && c.fid) {
        const meus = (await OBR.scene.items.getItems(tokenOk)).filter(t => fichaDe(t)?.app?.fid === c.fid);
        tok = (meus.find(t => podeEditar(t, fichaDe(t), papel, eu)) || meus[0])?.id || null;
      }
      ok = await operaIni(c.op, { id: c.id, v: c.v, tok, n: c.n, b: c.b, fid: tok ? '' : c.fid, papel, eu });
    } catch (e) { console.warn('[Iniciativa no app]', e); }
    resp = { cid: c.cid, ok: ok ? 1 : 0, ...(ok ? {} : { m: c.op === 'entra' ? 'Nenhum token seu nesta cena está vinculado a esta ficha.' : 'O mapa não deixou: só o mestre ou quem controla o token pode.' }) };
    agenda(50);
  }
}

/* conta entrou, saiu ou mudou */
function escuta() {
  const c = conta(), uid = pronta && c?.live ? c.uid : '';
  if (uid === ligado) return;
  const g = ++ger; ligado = uid; ultimo = ''; cancelar?.(); cancelar = null;
  if (!uid) return;
  ouvePedidos(uid, () => { fila = fila.then(() => g === ger && atende()).catch(e => console.warn('[Iniciativa no app]', e)); }, () => { if (g === ger) setTimeout(() => { if (g === ger) { ligado = ''; escuta(); } }, 30000); })
    .then(off => { if (g === ger) cancelar = off; else off(); }).catch(() => { });
  agenda(50);
}

/* tokens da cena, já lidos pela página de fundo */
export function olha(l) { itens = l; if (ligado && ini?.lista.length) agenda(); }

export async function liga() {
  papel = await OBR.player.getRole(); eu = await OBR.player.getId(); sala = salaDe(await OBR.room.getMetadata());
  const cena = async ok => { pronta = ok; itens = null; if (ok) { ini = iniDe(await OBR.scene.getMetadata()); escuta(); agenda(); } else { if (ligado) publicaCombate(ligado, { at: Date.now(), rid: OBR.room.id, saiu: 1, lista: [] }).catch(() => { }); escuta(); } };
  OBR.scene.onReadyChange(cena);
  OBR.scene.onMetadataChange(m => { const n = iniDe(m); if (JSON.stringify(n) !== JSON.stringify(ini)) { ini = n; if (ligado) agenda(120); } });
  OBR.room.onMetadataChange(m => { sala = salaDe(m); if (ligado) agenda(); });
  OBR.player.onChange(p => { if (p.role !== papel) { papel = p.role; if (ligado) agenda(); } });
  addEventListener('storage', e => { if (e.key === 'ai-obr:conta') escuta(); });
  addEventListener('online', () => ligado && publica(true));
  addEventListener('pagehide', () => { if (ligado && pronta) publicaCombate(ligado, { at: Date.now(), rid: OBR.room.id, saiu: 1, lista: [] }).catch(() => { }); });
  setInterval(() => { escuta(); if (ligado) publica(true); }, BATIDA);
  if (await OBR.scene.isReady()) cena(true);
}
