/* Painel do turno (0.37.0): cartão pequeno no canto, aberto por iniciativa-fundo.js enquanto há combate.
   Na vez de quem você controla (e sempre, para o mestre): vida, mana, CA, o que está acabando, concentração, morte, usos e "Passar a vez".
   Na vez dos outros, só a linha de quem joga e de quem vem depois. Nada é rolado nem mudado aqui além da vez (operaIni). */
import OBR from '@owlbear-rodeo/sdk';
import { ID, VINC, esc, num, fichaDe, podeEditar, naMorte, veCa, vePm, corCont, pagina, salaDe } from './comum.js';
import { condDe } from './condicoes.js';
import { habDe, disponiveis } from './habilidades.js';
import { coresEfx } from './efeitos.js';
import { iniDe, operaIni, tokenOk, modoTurno, gravaTurno, JANELA_TURNO, TURNO } from './iniciativa.js';

const MODAL = ID + '/avancado', JANELA = JANELA_TURNO;
const video = t => /^video\//.test(t.image?.mime || '') || /\.(webm|mp4)(\?|$)/i.test(t.image?.url || '');
/* as durações contam no começo do turno: 1 = some quando a vez voltar */
const falta = r => r === 1 ? 'acaba na próxima vez' : r > 1 ? `${r} rod.` : '';

/* o que mostrar, sem tocar na tela (testado em teste/turno.mjs) */
export function dadosTurno(st, toks, papel, eu, sala, vinc = []) {
  const gm = papel === 'GM', por = new Map(toks.map(t => [t.id, t])), ve = e => gm || !e.tok || !!por.get(e.tok)?.visible;
  const L = st.lista.filter(e => !e.tok || por.has(e.tok)), atual = st.lista[st.vez] && L.includes(st.lista[st.vez]) ? st.lista[st.vez] : L[0];
  if (!atual) return null;
  const t = por.get(atual.tok), f = t && fichaDe(t), meu = !!(t && podeEditar(t, f, 'PLAYER', eu)), pode = gm || meu, i = L.indexOf(atual);
  let dep = null;
  for (let k = 1; k < L.length && !dep; k++) { const e = L[(i + k) % L.length]; if (ve(e)) dep = { n: por.get(e.tok)?.name || e.n, meu: !gm && !!por.get(e.tok) && podeEditar(por.get(e.tok), fichaDe(por.get(e.tok)), papel, eu) }; }
  const r = { id: atual.id, tok: t?.id || '', rod: st.rod, gm, pode, meu: meu && !gm, visto: ve(atual), n: ve(atual) ? t?.name || atual.n : '', dep, img: ve(atual) && t?.type === 'IMAGE' ? t.image.url : '', vid: !!t && video(t) };
  if (!pode || !f) return r;
  const marca = (n, rod, o = {}) => ({ n, r: rod || 0, fim: rod === 1 || !!o.fim, d: o.fim ? 'acaba ao passar a vez' : falta(rod), ...o });
  r.f = {
    pv: num(f.pv), pvm: num(f.pvm), pvt: num(f.pvt), semPv: !(num(f.pvm) > 0), ca: veCa(t, f, papel, sala, eu) ? f.ca : null, ...(vePm(t, f, papel, sala, eu) && num(f.pmm) > 0 ? { pm: num(f.pm), pmm: num(f.pmm) } : {}),
    morte: naMorte(f) ? { s: 0, f: 0, ...(f.morte || {}) } : null, cd: f.conc?.cd || 0,
    mantem: vinc.some(v => v.tipo === 'concentracao' && v.de === t.id),
    dura: [
      ...(f.cond || []).map(c => marca(condDe(c.id).n + (condDe(c.id).v && c.v ? ' ' + c.v : ''), num(c.r), { img: './cond/' + c.id + '.png', cor: condDe(c.id).cor })),
      ...(f.surto ? [marca('Surto Elemental', num(f.surto.r), { cor: coresEfx((f.surto.el || [])[0], f.mana)[0] })] : []),
      ...(num(f.asasR) > 0 ? [marca('Asas Demoníacas', num(f.asasR), { cor: '#c8283a' })] : []),
      ...(f.efx || []).map(e => marca(e.n, num(e.r), { cor: coresEfx(e.el, f.mana)[0] })),
      ...(f.temporarios || []).filter(e => !e.origem).map(e => marca(e.n, num(e.r), { cor: '#e9c27a', fim: !!e.terminando }))
    ].sort((a, b) => b.fim - a.fim || (a.r || 99) - (b.r || 99)),
    usos: [
      ...disponiveis(f).filter(h => !h.tog).map(h => { const b = (f.rec || []).find(x => x.hab === h.id); return b && num(b.m) > 0 && { n: h.cu || h.n, v: num(b.v), m: num(b.m), cor: b.cor || h.cor || '#d8b25a' }; }).filter(Boolean),
      ...(f.rec || []).filter(b => !b.hab || !habDe(b.hab)).map(b => ({ n: b.n, v: num(b.v), m: num(b.m), cor: b.cor || '#d8b25a' })),
      ...(f.cont || []).map((c, k) => ({ n: c.n, v: num(c.v), cor: corCont(c, k) }))
    ]
  };
  return r;
}

const pct = (v, m) => m > 0 ? Math.max(0, Math.min(100, v / m * 100)) : 0;
export function htmlTurno(d, mini) {
  const curto = mini || !d.f && !d.pode;
  const retrato = !d.img ? '<i class="tn-av"></i>' : d.vid ? `<video class="tn-av" src="${esc(d.img)}" muted autoplay loop playsinline disablepictureinpicture></video>` : `<img class="tn-av" src="${esc(d.img)}" alt="">`;
  const quem = !d.visto ? 'Vez do mestre' : d.meu ? 'Sua vez' : 'Vez de';
  const depois = d.dep ? (d.dep.meu ? '<b>Depois: você</b>' : `Depois: ${esc(d.dep.n)}`) : '';
  const seta = d.pode ? `<button data-ta="mini" class="tn-b" aria-expanded="${!mini}" aria-label="${mini ? 'Abrir o painel do turno' : 'Recolher'}">${mini ? '▾' : '▴'}</button>` : '';
  const passa = `<button data-ta="prox" class="tn-b tn-p" aria-label="Passar a vez">⏭</button>`;
  const topo = `<header>${retrato}<div><small>${curto && depois ? (mini && d.pode ? '' : quem + ' · ') + depois : `${quem} · Rodada ${d.rod}`}</small><strong>${d.visto ? esc(d.n) : 'Aguarde'}</strong></div>${mini && d.pode ? passa : ''}${seta}<button data-ta="fecha" class="tn-b" aria-label="Fechar o painel do turno">✕</button></header>`;
  if (curto) return `<div class="tn mini${d.meu ? ' meu' : ''}">${topo}</div>`;
  const f = d.f, barra = (k, v, m, rot, mais = '') => `<div class="tn-v ${k}"><i style="width:${pct(v, m)}%"></i><span><b>${v}</b> / ${m}${mais} <small>${rot}</small></span></div>`;
  const miolo = !f ? '' : `
    <div class="tn-n">${f.semPv ? '' : barra('pv', f.pv, f.pvm, 'PV', f.pvt ? ` <em>+${f.pvt}</em>` : '')}${f.pmm ? barra('pm', f.pm, f.pmm, 'PM') : ''}${f.ca != null ? `<div class="tn-ca"><small>CA</small><b>${esc(f.ca)}</b></div>` : ''}</div>
    ${f.morte ? `<p class="tn-al">Teste contra a morte <span>${f.morte.s} sucesso(s) · ${f.morte.f} falha(s)</span></p>` : ''}
    ${f.cd ? `<p class="tn-al">Teste de concentração <span>CD ${f.cd}</span></p>` : f.mantem ? '<p class="tn-al ok">Mantendo concentração</p>' : ''}
    ${f.dura.length ? `<ul class="tn-l">${f.dura.map(x => `<li class="${x.fim ? 'fim' : ''}" style="--c:${esc(x.cor || '#888')}">${x.img ? `<img src="${esc(x.img)}" alt="">` : '<i></i>'}<span>${esc(x.n)}</span>${x.d ? `<small>${x.d}</small>` : ''}</li>`).join('')}</ul>` : ''}
    ${f.usos.length ? `<div class="tn-u">${f.usos.map(u => `<span style="--c:${esc(u.cor)}" class="${u.m && !u.v ? 'zero' : ''}">${esc(u.n)} <b>${u.v}${u.m != null ? '/' + u.m : ''}</b></span>`).join('')}</div>` : ''}`;
  return `<div class="tn${d.meu ? ' meu' : ''}">${topo}<div class="tn-c">${miolo}</div>${depois ? `<p class="tn-d">${depois}</p>` : ''}
    <footer>${d.gm ? '<button data-ta="volta" class="btn o" aria-label="Voltar a vez">⏮</button>' : ''}${d.tok && f ? '<button data-ta="painel" class="btn o">Abrir ficha</button>' : ''}<button data-ta="prox" class="btn main">Passar a vez</button></footer></div>`;
}

export async function criaTurno(el) {
  let papel = await OBR.player.getRole(), sala, st, itens = [], vinc = [], ultimo = '', alto = 0, passando = false;
  const eu = await OBR.player.getId();
  sala = salaDe(await OBR.room.getMetadata());
  const cena = m => { st = iniDe(m); vinc = m?.[VINC] || []; };
  async function altura() {
    const c = el.firstElementChild; if (!c) return;
    let teto = 420; try { teto = Math.max(160, Math.round(await OBR.viewport.getHeight() * .6)); } catch (e) { }
    el.style.setProperty('--teto', teto + 'px');
    const h = Math.ceil(c.getBoundingClientRect().height);
    if (h !== alto) { alto = h; OBR.popover.setHeight(JANELA, h).catch(() => { }); }
  }
  function desenha() {
    const d = st && dadosTurno(st, itens, papel, eu, sala, vinc), html = d ? htmlTurno(d, modoTurno() === 'mini') : '';
    if (html === ultimo) return;
    ultimo = html; el.innerHTML = html; altura();
  }
  el.addEventListener('click', async e => {
    const a = e.target.closest('[data-ta]')?.dataset.ta; if (!a) return;
    if (a === 'mini') { gravaTurno(modoTurno() === 'mini' ? '' : 'mini'); return desenha(); }
    if (a === 'fecha') { gravaTurno('nao'); OBR.notification.show('Painel do turno desligado neste aparelho. Para voltar: Iniciativa › Painel do turno.'); return OBR.popover.close(JANELA); }
    const d = st && dadosTurno(st, itens, papel, eu, sala, vinc); if (!d) return;
    if (a === 'painel') return OBR.modal.open({ id: MODAL, url: pagina('painel.html?av=' + encodeURIComponent(d.tok)), width: 420, height: 620 });
    if ((a === 'prox' || a === 'volta') && !passando) {   // dois toques seguidos não pulam ninguém
      passando = true;
      try { await operaIni(a, { papel, eu }); } finally { setTimeout(() => { passando = false; }, 500); }
    }
  });
  OBR.scene.onMetadataChange(m => { cena(m); desenha(); });
  OBR.scene.items.onChange(l => { itens = l.filter(tokenOk); desenha(); });
  OBR.room.onMetadataChange(m => { sala = salaDe(m); desenha(); });
  OBR.player.onChange(p => { if (p.role !== papel) { papel = p.role; desenha(); } });
  addEventListener('storage', e => { if (e.key === TURNO) desenha(); });
  document.fonts?.ready.then(altura);
  const m = await OBR.scene.getMetadata(); itens = await OBR.scene.items.getItems(tokenOk); cena(m); desenha();
}
