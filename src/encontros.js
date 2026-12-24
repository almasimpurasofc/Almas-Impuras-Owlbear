/* Encontros prontos (0.37.0), aba Mestre: o mestre guarda os tokens selecionados como um grupo e depois põe tudo no mapa,
   com ficha descansada, escondido e na iniciativa (sem valor: nada é rolado).
   Guardado no aparelho (localStorage GUARDA) e, com a conta do app conectada, em users/{uid}/fichaWall/encontros (app-ficha.js).
   Encontro = {id, n, at, g: [{n, t (casas), item, p: [[dx, dy] em casas]}]}; x = {id: at} dos apagados. */
import OBR from '@owlbear-rodeo/sdk';
import { META, esc, fichaDe, novoId } from './comum.js';
import { AURA } from './auras.js';
import { geoToken } from './geometria.js';
import { baseDoToken } from './modificadores.js';
import { alternaTokens, tokenOk } from './iniciativa.js';
import { conta, leEncontros, gravaEncontros } from './app-ficha.js';

const GUARDA = 'ai-obr:encontros', OPS = 'ai-obr:encop', MAX = 60, TETO = 60;
const camadas = ['CHARACTER', 'MOUNT', 'PROP'];
const serve = i => camadas.includes(i.layer) && (i.type === 'IMAGE' || i.type === 'SHAPE') && !i.attachedTo;
const semNumero = n => String(n || 'Criatura').replace(/\s+\d+$/, '').trim() || 'Criatura';

/* ficha como nova: vida, mana e usos cheios, sem condições, efeitos nem histórico; sem o vínculo da conta (uma ficha não sincroniza com vários tokens) */
export function descansada(f0) {
  const f = JSON.parse(JSON.stringify(baseDoToken(f0)));
  Object.assign(f, { pv: f.pvm, pm: f.pmm, pvt: 0, cond: [], efx: [], temporarios: [], hist: [], surto: null, conc: null, morte: null, rec: (f.rec || []).map(r => ({ ...r, v: r.m })) });
  for (const k of ['ajustes', 'asasR', 'alturaQ', 'vooAtivo', 'dispensados', 'visualMod', 'elementoMod']) delete f[k];
  if (f.app) { delete f.app.uid; delete f.app.por; }
  return f;
}
/* tokens iguais (mesmo nome sem o número, imagem e valores) viram uma linha com quantidade */
export function agrupa(itens, dpi) {
  const l = itens.filter(serve); if (!l.length) return [];
  const ref = ['x', 'y'].map(k => Math.round(l.reduce((s, i) => s + i.position[k], 0) / l.length / dpi)), g = new Map();
  for (const i of l) {
    const f = fichaDe(i), n = semNumero(i.name), chave = JSON.stringify([n, i.image?.url, i.scale, f && [f.pvm, f.pmm, f.ca, f.app?.fid]]);
    const p = [i.position.x / dpi - ref[0], i.position.y / dpi - ref[1]].map(v => Math.round(v * 1000) / 1000);
    if (g.has(chave)) { g.get(chave).p.push(p); continue; }
    const { lastModified, lastModifiedUserId, ...item } = JSON.parse(JSON.stringify(i));
    item.metadata = { ...(f ? { [META]: descansada(f) } : {}), ...(i.metadata?.[AURA] ? { [AURA]: i.metadata[AURA] } : {}) };
    g.set(chave, { n, t: Math.max(1, Math.round(geoToken(i, dpi).r * 2 / dpi)), item, p: [p] });
  }
  return [...g.values()];
}
/* casa livre mais perto do primeiro do grupo */
export function vaga(enc, g) {
  const [x0, y0] = g.p[0] || [0, 0], ocupa = enc.g.flatMap(o => o.p.map(p => [p, (o.t + g.t) / 2 - .01]));
  for (let r = 1; r < 40; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
    const x = x0 + i, y = y0 + j;
    if (ocupa.every(([p, d]) => Math.abs(p[0] - x) >= d || Math.abs(p[1] - y) >= d)) return [x, y];
  }
  return [x0 + 40, y0];
}
export const total = e => e.g.reduce((s, g) => s + g.p.length, 0);
/* itens novos para a cena; a numeração continua de onde o mapa parou (Bandido 3, Bandido 4…) */
export function monta(enc, { centro, dpi, escondido, eu, nomes = [] }) {
  const base = { x: Math.round(centro.x / dpi) * dpi, y: Math.round(centro.y / dpi) * dpi }, usados = new Map(), quando = new Date().toISOString();
  for (const n of nomes) { const b = semNumero(n), k = +(String(n).match(/\s(\d+)$/)?.[1] || 1); usados.set(b, Math.max(usados.get(b) || 0, k)); }
  const juntos = new Map(); for (const g of enc.g) juntos.set(g.n, (juntos.get(g.n) || 0) + g.p.length);
  let z = Date.now();
  return enc.g.flatMap(g => g.p.map(([dx, dy]) => {
    const n = (usados.get(g.n) || 0) + 1; usados.set(g.n, n);
    const it = JSON.parse(JSON.stringify(g.item));
    return { ...it, id: crypto.randomUUID(), name: n > 1 || juntos.get(g.n) > 1 ? `${g.n} ${n}` : g.n, position: { x: base.x + dx * dpi, y: base.y + dy * dpi },
      visible: !escondido, locked: false, createdUserId: eu, lastModifiedUserId: eu, lastModified: quando, zIndex: z++ };
  }));
}
/* junta aparelho e conta: por encontro vence o mais novo; apagado não volta */
export function mescla(a, b) {
  const x = { ...(a?.x || {}) }, l = new Map();
  for (const [id, at] of Object.entries(b?.x || {})) x[id] = Math.max(x[id] || 0, at);
  for (const e of [...(a?.l || []), ...(b?.l || [])]) if (e?.id && Array.isArray(e.g) && !(x[e.id] >= (e.at || 0)) && !((l.get(e.id)?.at || 0) >= e.at)) l.set(e.id, e);
  return { l: [...l.values()].sort((p, q) => String(p.n).localeCompare(String(q.n), 'pt')), x: Object.fromEntries(Object.entries(x).sort((p, q) => q[1] - p[1]).slice(0, 200)) };
}

const ler = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
export function criaEncontros(el, { papel, eu }) {
  let B = mescla(ler(GUARDA, {}), {}), op = { escondido: true, ini: true, ...ler(OPS, {}) }, sel = 0, nome = '', apagar = '', onde = '', puxou = '', envio = 0, ocupado = false;
  const grava = () => { try { localStorage.setItem(GUARDA, JSON.stringify(B)); return true; } catch (e) { OBR.notification.show('Sem espaço neste aparelho para guardar mais encontros. Apague algum.', 'ERROR'); return false; } };
  function muda() { if (grava()) { clearTimeout(envio); envio = setTimeout(sobe, 800); } desenha(); }
  async function sobe() {
    if (!conta()) return;
    try { const c = await leEncontros(); B = mescla(B, c); grava(); await gravaEncontros(B); onde = 'conta'; } catch (e) { onde = 'falha'; }
    desenha();
  }
  async function puxa() {
    const c = conta(); if (!c || puxou === c.uid) return;
    puxou = c.uid;
    try { const n = await leEncontros(), antes = JSON.stringify(mescla(n, {})); B = mescla(B, n); grava(); if (JSON.stringify(B) !== antes) await gravaEncontros(B); onde = 'conta'; } catch (e) { onde = 'falha'; }
    desenha();
  }
  const sn = (k, t, d) => `<div class="lin"><span>${t}<small>${d}</small></span><div class="seg sn"><button data-eo="${k}:1" class="${op[k] ? 'on' : ''}">Sim</button><button data-eo="${k}:0" class="${op[k] ? '' : 'on'}">Não</button></div></div>`;
  function desenha() {
    if (document.activeElement && el.contains(document.activeElement) && document.activeElement.matches('input')) return selo();
    el.innerHTML = `<h3>Encontros prontos</h3>
      <p class="nt">Monte os tokens uma vez, selecione todos no mapa e salve. Depois, em qualquer cena, um toque põe o grupo inteiro com vida cheia.</p>
      <div class="enc-novo"><input data-en placeholder="Nome (Emboscada na ponte)" maxlength="60" value="${esc(nome)}" aria-label="Nome do encontro"><button class="btn main" data-ea="salva"></button></div>
      ${B.l.length ? sn('escondido', 'Chegam escondidos', 'Só o mestre vê, até você mostrar.') + sn('ini', 'Entram na iniciativa', 'Sem valor: cada total é digitado.') : ''}
      ${B.l.map(e => `<article class="enc" data-e="${esc(e.id)}"><header><input data-enome value="${esc(e.n)}" maxlength="60" aria-label="Nome do encontro"><small>${total(e)}</small></header>
        <ul>${e.g.map((g, i) => `<li>${g.item.type === 'IMAGE' && !/\.(webm|mp4)(\?|$)/i.test(g.item.image.url) && !/^video/.test(g.item.image.mime || '') ? `<img src="${esc(g.item.image.url)}" alt="" loading="lazy">` : '<i></i>'}<span>${esc(g.n)}</span><button data-eq="${i}:-1" aria-label="Menos um ${esc(g.n)}">−</button><b>${g.p.length}</b><button data-eq="${i}:1" aria-label="Mais um ${esc(g.n)}">＋</button></li>`).join('')}</ul>
        <footer><button class="btn o" data-ea="apaga">${apagar === e.id ? 'Apagar mesmo?' : 'Apagar'}</button><button class="btn main" data-ea="poe">Pôr no mapa</button></footer></article>`).join('')}
      <p class="nt">${!conta() ? 'Guardados neste aparelho. Com a conta do app conectada (Ficha do app, no token), vão junto para os outros.' : onde === 'falha' ? 'Guardados neste aparelho. A conta não respondeu agora; tento de novo na próxima mudança.' : 'Guardados na sua conta do app.'}</p>`;
    selo();
  }
  function selo() { const b = el.querySelector('[data-ea=salva]'); if (b) { b.disabled = !sel; b.textContent = sel ? `Salvar ${sel} token${sel > 1 ? 's' : ''}` : 'Selecione tokens'; } }
  async function conta1(ids) {
    const l = ids?.length && await OBR.scene.isReady() ? await OBR.scene.items.getItems(ids) : [];
    sel = l.filter(serve).length; selo();
  }
  async function poe(e) {
    const dpi = await OBR.scene.grid.getDpi(), n = total(e);
    let centro = { x: 0, y: 0 };
    try { const [w, h] = await Promise.all([OBR.viewport.getWidth(), OBR.viewport.getHeight()]); centro = await OBR.viewport.inverseTransformPoint({ x: w / 2, y: h / 2 }); } catch (x) { }
    const nomes = (await OBR.scene.items.getItems(serve)).map(i => i.name), itens = monta(e, { centro, dpi, escondido: op.escondido, eu: eu(), nomes });
    for (let i = 0; i < itens.length; i += 8) await OBR.scene.items.addItems(itens.slice(i, i + 8));
    if (op.ini) await alternaTokens(itens.filter(tokenOk));
    await OBR.player.select(itens.map(i => i.id)).catch(() => { });
    OBR.notification.show(`${e.n}: ${n} no mapa${op.escondido ? ', escondido' + (n > 1 ? 's' : '') : ''}.`, 'SUCCESS');
  }
  el.addEventListener('click', async ev => {
    const b = ev.target.closest('button'); if (!b || papel() !== 'GM' || ocupado) return;
    if (b.dataset.eo) { const [k, v] = b.dataset.eo.split(':'); op[k] = v === '1'; try { localStorage.setItem(OPS, JSON.stringify(op)); } catch (e) { } return desenha(); }
    const e = B.l.find(x => x.id === b.closest('[data-e]')?.dataset.e), a = b.dataset.ea;
    if (a !== 'apaga') apagar = '';
    if (b.dataset.eq && e) {
      const [i, d] = b.dataset.eq.split(':').map(Number), g = e.g[i];
      if (d > 0) { if (total(e) >= TETO) return OBR.notification.show(`Até ${TETO} tokens por encontro.`, 'WARNING'); g.p.push(vaga(e, g)); }
      else if (g.p.length > 1) g.p.pop(); else if (e.g.length > 1) e.g.splice(i, 1); else return OBR.notification.show('É a última criatura. Para tirar, apague o encontro.');
      e.at = Date.now(); return muda();
    }
    if (a === 'apaga' && e) { if (apagar !== e.id) { apagar = e.id; return desenha(); } apagar = ''; B.x[e.id] = Date.now(); B.l = B.l.filter(x => x !== e); return muda(); }
    if (a !== 'salva' && a !== 'poe') return;
    ocupado = true; b.disabled = true;
    try {
      if (a === 'poe' && e) await poe(e);
      else if (a === 'salva') {
        const ids = await OBR.player.getSelection() || [], g = agrupa(await OBR.scene.items.getItems(ids), await OBR.scene.grid.getDpi());
        if (!g.length) OBR.notification.show('Selecione no mapa os tokens do encontro.', 'WARNING');
        else if (B.l.length >= MAX) OBR.notification.show(`Até ${MAX} encontros. Apague algum para salvar outro.`, 'WARNING');
        else if (total({ g }) > TETO) OBR.notification.show(`Até ${TETO} tokens por encontro.`, 'WARNING');
        else { const n = nome.trim() || g.map(x => (x.p.length > 1 ? x.p.length + ' ' : '') + x.n).join(', ').slice(0, 60); B = mescla({ ...B, l: [...B.l, { id: novoId() + novoId(), n, at: Date.now(), g }] }, {}); nome = ''; muda(); OBR.notification.show('Encontro salvo: ' + n, 'SUCCESS'); }
      }
    } catch (x) { console.warn('[Encontros]', x); OBR.notification.show('O Owlbear não aceitou agora. Tente de novo.', 'ERROR'); }
    ocupado = false; desenha();
  });
  el.addEventListener('input', e => { if (e.target.hasAttribute('data-en')) nome = e.target.value; });
  el.addEventListener('change', e => {
    if (!e.target.hasAttribute('data-enome')) return;
    const x = B.l.find(y => y.id === e.target.closest('[data-e]').dataset.e), n = e.target.value.trim(); if (!x || !n || n === x.n) return;
    x.n = n; x.at = Date.now(); if (grava()) { clearTimeout(envio); envio = setTimeout(sobe, 800); }
  });
  return { async abre() { desenha(); await conta1(await OBR.player.getSelection()); puxa(); }, selecao: conta1 };
}
