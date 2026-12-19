/* Ferramenta "Áreas de magia" na barra do Owlbear: um modo por forma (areas.js).
   - Magia escolhida na aba Magias (localStorage ESCOLHA) com a mesma forma do modo: tamanho fixo do livro.
     Sem magia: área livre, o tamanho sai do arraste (de quadrado em quadrado).
   - Reta, cone e retângulo: arrastar a partir do conjurador (sai da borda dele) para a direção.
   - Emanação: tocar no conjurador (área livre: arrastar dele para fora).
   - Círculo, explosão e quadrado: tocar no centro; com a magia, a área acompanha o ponteiro e mostra o alcance.
   A área posta é um item da cena (camada de desenhos): selecionar, arrastar, girar e apagar como qualquer
   desenho do Owlbear. A prévia é local e só muda quando os quadrados mudam (rápida no celular).
   Sem balões de aviso: só o rótulo da prévia (nome, tamanho, quantos na área, alcance). */
import OBR, { buildPath, buildText, Command } from '@owlbear-rodeo/sdk';
import { ID, fichaDe, podeEditar } from './comum.js';
import { FORMAS, AREA, magiaDe, metrosCelula, metros, opcoes, TEMPO, celulas, celulasDe, contornoCmd, relativa, constroiArea, nomeArea,
  saida, caixaRet, blocoToken, dist35, tokenNaArea, conjuradorFora, coresArea } from './areas.js';
import { geoToken } from './geometria.js';

export const FERR_AREA = ID + '/areas';
export const modoArea = f => ID + '/area/' + f;
export const ESCOLHA = 'ai-obr:area';
export const escolha = () => { try { return JSON.parse(localStorage.getItem(ESCOLHA) || 'null'); } catch (e) { return null; } };
const url = p => new URL(p, location.href).href;
const tokenOk = it => it && (it.layer === 'CHARACTER' || it.layer === 'MOUNT' || it.layer === 'PROP');
const PV = ID + '/pv';

export const itensArea = () => OBR.scene.items.getItems(i => !!(i.metadata && i.metadata[AREA]));
export async function apagaArea(id) { await OBR.scene.items.deleteItems([id]); }
const corMana = t => { const f = fichaDe(t), el = f && f.mana && f.mana[0]; return el ? coresArea({ el })[0] : '#b48cff'; };

/* ---------- prévia (itens locais): fila que só aplica a última ---------- */
let pvTem = false, pvChave = '', pvFila, pvOcupado = false, pvSig = {};
function previa(p) { if (!p) limpaEsp(); pvFila = p; if (!pvOcupado) rodaPrevia(); }
let limpaEsp = () => { };
async function rodaPrevia() {
  pvOcupado = true;
  try {
    while (pvFila !== undefined) {
      const p = pvFila; pvFila = undefined;
      if (!p) { if (pvTem) { pvTem = false; pvChave = ''; await OBR.scene.local.deleteItems([PV + ':a', PV + ':t', PV + ':l']).catch(() => { }); } continue; }
      if (p.chave === pvChave) continue;
      pvChave = p.chave;
      const { dpi: D, P, cmd, c1, c2, txt, tx, ty, linha, fora } = p, fs = Math.max(11, D * 0.26), w = Math.max(2, D * 0.035);
      const a = buildPath().id(PV + ':a').commands(cmd.length ? cmd : [[Command.MOVE, 0, 0]]).fillRule('evenodd').position({ x: P[0] * D, y: P[1] * D })
        .fillColor(c1).fillOpacity(0.38).strokeColor(c2).strokeOpacity(0.95).strokeWidth(w).layer('DRAWING').disableHit(true).build();
      const tw = fs * 22, t = buildText().id(PV + ':t').plainText(txt).textType('PLAIN').width(tw).height(fs * 1.5).fontSize(fs).fontWeight(700)
        .textAlign('CENTER').textAlignVertical('MIDDLE').fillColor(fora ? '#ff8a8a' : '#fff8ec').strokeColor('#000000').strokeOpacity(0.85).strokeWidth(Math.max(1, fs * 0.12)).padding(0)
        .position({ x: tx - tw / 2, y: ty - fs * 0.75 }).layer('TEXT').disableHit(true).build();
      const l = buildPath().id(PV + ':l').commands(linha ? [[Command.MOVE, linha[0], linha[1]], [Command.LINE, linha[2], linha[3]]] : [[Command.MOVE, 0, 0]])
        .fillOpacity(0).strokeColor(fora ? '#ff5a6a' : '#fff1d6').strokeOpacity(linha ? 0.9 : 0).strokeWidth(w * 0.8).strokeDash([w * 3, w * 2]).layer('DRAWING').disableHit(true).build();
      const sig = { [a.id]: JSON.stringify([a.position, a.commands, a.style]), [t.id]: JSON.stringify([t.position, txt, fora]), [l.id]: JSON.stringify([l.commands, l.style]) };
      if (!pvTem) { pvTem = true; pvSig = sig; await OBR.scene.local.addItems([a, l, t]).catch(() => { pvTem = false; }); continue; }
      // 0.25.2: só vai ao SDK o que mudou (o texto e a linha costumam ficar iguais entre dois quadrados)
      const ids = Object.keys(sig).filter(k => pvSig[k] !== sig[k]);
      pvSig = sig;
      if (!ids.length) continue;
      const nv = { [a.id]: a, [t.id]: t, [l.id]: l };
      await OBR.scene.local.updateItems(ids, d => d.forEach(x => {
        const n = nv[x.id]; x.position = n.position;
        if (n.type === 'PATH') { x.commands = n.commands; x.style = n.style; } else { x.text.plainText = n.text.plainText; x.text.style.fillColor = n.text.style.fillColor; }
      }), true).catch(() => { pvTem = false; pvChave = ''; pvSig = {}; });
    }
  } finally { pvOcupado = false; }
}

/* ctx: papel(), dpi(), escala() */
export async function ferramentaAreas(ctx) {
  const D = () => ctx.dpi(), mc = () => metrosCelula(ctx.escala());
  const ultimo = { reta: 4.5, cone: 4.5, emanacao: 1.5, circulo: 3, quadrado: 3, retangulo: 6, explosao: 3 };
  const podeOrigem = it => ctx.papel() === 'GM' || podeEditar(it, fichaDe(it), ctx.papel(), OBR.player.id);
  const alvoDe = async ev => { const t = ev.target; if (!t) return null; const it = t.attachedTo ? (await OBR.scene.items.getItems([t.attachedTo]))[0] : t; return tokenOk(it) ? it : null; };
  // uma magia pode ter outra forma à escolha (Fissura II: linha de 9 m ou cone de 4,5 m)
  const magia = f => { const e = escolha(), m = e && magiaDe(e.n); return !m ? null : m.f === f ? m : m.alt && m.alt.f === f ? { ...m, ...m.alt } : null; };
  /* conjurador (token selecionado) e tokens da cena: guardados, para o mover do ponteiro não esperar o Owlbear */
  let cjCache = null, tokCache = [], lidoEm = 0;
  const atualiza = async () => {
    lidoEm = Date.now();
    try {
      tokCache = await OBR.scene.items.getItems(i => tokenOk(i) && (i.visible || ctx.papel() === 'GM'));
      const id = ((await OBR.player.getSelection()) || [])[0], it = id && tokCache.find(t => t.id === id);
      cjCache = it && podeOrigem(it) ? it : null;
    } catch (e) { }
  };
  /* 0.25.2: tokens e seleção chegam pelos avisos do Owlbear (sem ler a cena inteira a cada movimento do ponteiro) */
  let vivo = false, selId = null;
  const filtraTok = its => its.filter(i => tokenOk(i) && (i.visible || ctx.papel() === 'GM'));
  const conj = () => { const it = selId && tokCache.find(t => t.id === selId); cjCache = it && podeOrigem(it) ? it : null; };
  OBR.scene.items.onChange(its => { tokCache = filtraTok(its); lidoEm = Date.now(); vivo = true; conj(); });
  OBR.player.onChange(pl => { selId = (pl.selection || [])[0] || null; conj(); });
  const recente = () => { if (!vivo && Date.now() - lidoEm > 600) atualiza(); };
  const cruz = p => [Math.round(p.x / D()), Math.round(p.y / D())];        // cruzamento mais perto (em quadrados)
  const emQ = p => [p.x / D(), p.y / D()];

  /* a área (espec em quadrados da cena) a partir do arraste: st = {ini, blk, cj, livre}, p = ponteiro */
  const monta = (f, st, p) => {
    const mg = magia(f), op = opcoes(), man = op.man, M = mc();
    const fixo = man ? op.t : mg ? mg.t : 0;       // medidas à mão valem mais que as do livro
    const e = { f, mc: M, n: mg ? mg.n : '', el: mg ? mg.el : '', el2: mg && mg.el2 || '', de: st.cj ? st.cj.id : '', al: man && op.al ? op.al : mg && mg.al || 0 };
    const [px, py] = emQ(p);
    if (f === 'cone') {
      /* cone sempre simétrico: de 45 em 45°, saindo do meio do lado do conjurador (na diagonal, do canto).
         Sem conjurador, sai do quadrado onde o arraste começou. */
      const b = st.blk || { x: Math.floor(st.ini.x / D()), y: Math.floor(st.ini.y / D()), n: 1 };
      const ang = ((Math.round(Math.atan2(py - (b.y + b.n / 2), px - (b.x + b.n / 2)) * 4 / Math.PI) * 45) + 360) % 360, o = saida(b, ang);
      const R = fixo ? celulasDe(fixo, M) : Math.max(1, dist35(Math.round(Math.abs(px - o[0])), Math.round(Math.abs(py - o[1]))));
      Object.assign(e, { o, ang, R, t: R * M, blk: b });
      if (man && op.ab) e.ab = op.ab;
      return e;
    }
    if (f === 'reta') {
      let o, ang;
      if (st.blk) { const b = st.blk; ang = Math.atan2(py - (b.y + b.n / 2), px - (b.x + b.n / 2)) * 180 / Math.PI; o = saida(b, ang); }
      else { o = cruz(st.ini); ang = Math.atan2(py - o[1], px - o[0]) * 180 / Math.PI; }
      const R = fixo ? celulasDe(fixo, M) : Math.max(1, dist35(Math.round(Math.abs(px - o[0])), Math.round(Math.abs(py - o[1]))));
      Object.assign(e, { o, ang, R, t: R * M });
      if (st.blk) e.blk = st.blk;
      if (man && op.l) e.W = celulasDe(op.l, M);
      else if (mg && mg.l) e.W = celulasDe(mg.l, M);   // largura do livro (Lufada de Vento: 3 m)
      return e;
    }
    if (f === 'retangulo') {
      if (st.blk) {
        const b = st.blk, ang = Math.round(Math.atan2(py - (b.y + b.n / 2), px - (b.x + b.n / 2)) * 2 / Math.PI) * 90, o = saida(b, ang);
        const L = fixo ? celulasDe(fixo, M) : Math.max(1, Math.round(Math.abs(ang % 180 ? py - o[1] : px - o[0]))), W = celulasDe(op.l || 3, M);
        return Object.assign(e, { o, ang, R: L, L, W, t: L * M, blk: b, box: caixaRet(o, ang, L, W) });
      }
      const [x0, y0] = cruz(st.ini), [x1, y1] = cruz(p), w = Math.max(1, Math.abs(x1 - x0)), h = Math.max(1, Math.abs(y1 - y0));
      return Object.assign(e, { box: [x1 < x0 ? x0 - w : x0, y1 < y0 ? y0 - h : y0, w, h], R: Math.max(w, h), t: Math.max(w, h) * M });
    }
    if (f === 'emanacao') {
      if (!st.blk) return null;
      const b = st.blk, gx = Math.max(0, b.x - px, px - (b.x + b.n)), gy = Math.max(0, b.y - py, py - (b.y + b.n));
      const R = fixo ? celulasDe(fixo, M) : Math.max(1, dist35(Math.round(gx), Math.round(gy)));
      return Object.assign(e, { blk: b, R, t: R * M });
    }
    if (f === 'quadrado') {
      if (fixo || !st.livre) { const n = celulasDe(fixo || ultimo[f], M), x = Math.round(px - n / 2), y = Math.round(py - n / 2); return Object.assign(e, { box: [x, y, n, n], R: n, t: n * M }); }
      const [x0, y0] = cruz(st.ini), [x1, y1] = cruz(p), n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      return Object.assign(e, { box: [x1 < x0 ? x0 - n : x0, y1 < y0 ? y0 - n : y0, n, n], R: n, t: n * M });
    }
    /* círculo e explosão: raio a partir de um cruzamento */
    if (fixo || !st.livre) { const R = celulasDe(fixo || ultimo[f], M); return Object.assign(e, { o: cruz(p), R, t: R * M }); }
    const o = cruz(st.ini), R = Math.max(1, dist35(Math.round(Math.abs(px - o[0])), Math.round(Math.abs(py - o[1]))));
    return Object.assign(e, { o, R, t: R * M });
  };

  /* prévia da espec: área, rótulo (nome · tamanho · quantos na área · alcance) e linha até o conjurador */
  let ultEsp = '';
  limpaEsp = () => { ultEsp = ''; };
  const mostra = e => {
    if (!e) { ultEsp = ''; return previa(null); }
    // a mesma espec (mesmos quadrados, mesmo conjurador e tokens) não refaz quadrados, contagem nem contorno
    const esp = JSON.stringify(e) + '|' + lidoEm;
    if (esp === ultEsp) return;
    ultEsp = esp;
    const { m, P } = relativa(e), cel = celulas(m), d = D(), M = mc();
    if (!cel.length) return previa(null);
    const S = new Set(cel.map(([i, j]) => (i + P[0]) + ',' + (j + P[1])));
    let n = 0; for (const t of tokCache) { if (m.de && t.id === m.de && conjuradorFora(m)) continue; if (tokenNaArea(S, blocoToken(t, d))) n++; }
    const xs = cel.map(c => c[0] + P[0]), ys = cel.map(c => c[1] + P[1]);
    const [ax0, ax1, ay0, ay1] = [Math.min(...xs), Math.max(...xs) + 1, Math.min(...ys), Math.max(...ys) + 1];
    let linha = null, fora = false, alc = '';
    const cj = e.de && tokCache.find(t => t.id === e.de);
    if (cj && ['circulo', 'quadrado', 'explosao'].includes(e.f)) {
      const b = blocoToken(cj, d), g = geoToken(cj, d);
      const gap = (a0, a1, b0, b1) => a1 <= b0 ? b0 - a1 + 1 : b1 <= a0 ? a0 - b1 + 1 : 0;
      const dm = e.o ? dist35(Math.max(0, b.x - e.o[0], e.o[0] - (b.x + b.n)), Math.max(0, b.y - e.o[1], e.o[1] - (b.y + b.n))) * M
        : dist35(gap(ax0, ax1, b.x, b.x + b.n), gap(ay0, ay1, b.y, b.y + b.n)) * M;
      fora = !!(e.al && dm > e.al + 0.01);
      alc = ` · ${e.al ? `${metros(dm)} de ${metros(e.al)}${fora ? ' (fora do alcance)' : ''}` : metros(dm)}`;
      linha = [g.cx, g.cy, (ax0 + ax1) / 2 * d, (ay0 + ay1) / 2 * d];
    }
    const [c1, c2] = coresArea(m, cj ? corMana(cj) : null);
    const txt = `${nomeArea(m)} · ${n ? n + ' na área' : 'ninguém na área'}${alc}`;
    previa({ chave: [P, cel.map(c => c.join(',')).join(';'), txt].join('|'), dpi: d, P, cmd: contornoCmd(cel, d), c1, c2, txt, tx: (ax0 + ax1) / 2 * d, ty: ay0 * d - d * 0.45, linha, fora });
  };

  const grava = async e => {
    const op = opcoes();
    if(!e.n)e.terreno=op.terreno;
    if (op.dur === 'temp') e.ate = Date.now() + TEMPO;
    if (op.pres === 'presa' && e.de && e.f !== 'emanacao') e.pres = 'presa';
    e.por = OBR.player.id; e.t0 = Date.now();
    const { m, P } = relativa(e), cj = e.de && tokCache.find(t => t.id === e.de);
    if (!celulas(m).length) return;
    try { await OBR.scene.items.addItems([constroiArea(m, P, D(), cj ? corMana(cj) : null)]); }
    catch (er) { OBR.notification.show('Não deu para pôr a área na cena.', 'ERROR'); }
  };

  let livre = null;   // personalizada sendo marcada: {pts (cruzamentos), de}
  const mostraLivre = extra => {
    if (!livre) return previa(null);
    const pts = extra ? [...livre.pts, extra] : livre.pts, d = D();
    if (pts.length < 1) return previa(null);
    const cel = pts.length > 2 ? celulas({ f: 'livre', pts }) : [];
    const cmd = cel.length ? contornoCmd(cel, d) : [];
    pts.forEach(([x, y], i) => cmd.push([i ? Command.LINE : Command.MOVE, x * d, y * d]));
    const txt = `Personalizada · ${pts.length} canto${pts.length > 1 ? 's' : ''}${cel.length ? ` · ${cel.length} quadrados` : ''} · duplo toque fecha`;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    previa({ chave: JSON.stringify(pts), dpi: d, P: [0, 0], cmd, c1: '#b48cff', c2: '#e6d4ff', txt, tx: (Math.min(...xs) + Math.max(...xs)) / 2 * d, ty: Math.min(...ys) * d - d * 0.45, linha: null });
  };
  const fechaLivre = async () => {
    const st = livre; livre = null; previa(null);
    if (!st || st.pts.length < 3) return;
    await grava({ f: 'livre', mc: mc(), t: 0, R: 0, pts: st.pts, de: st.de, n: '', el: '', el2: '' });
  };

  await OBR.tool.create({ id: FERR_AREA, icons: [{ icon: url('acao/area.svg'), label: 'Áreas de magia (Almas Impuras)' }], defaultMode: modoArea('cone') });
  let arr = null, ignoraClique = 0;   // arraste em curso
  for (const F of FORMAS) {
    const f = F.id, longe = ['circulo', 'quadrado', 'explosao'].includes(f);
    /* arraste: apertar / mover / soltar (eventos do ponteiro) e, por garantia, os eventos de arrastar
       do Owlbear, ligados à mesma lógica (o primeiro que chegar vale). Mexer pouco = toque. */
    const aperta = async ev => {
      if (arr || f === 'livre') return;
      const p = ev.pointerPosition, st = arr = { ini: p, blk: null, cj: null, livre: !magia(f) && !opcoes().man, movido: false, pronto: false };
      if (!vivo) await atualiza();
      const it = await alvoDe(ev), cj = it && podeOrigem(it) ? it : cjCache;
      const sai = (f === 'reta' || f === 'cone' || f === 'retangulo' || f === 'emanacao') && cj && (it === cj || f === 'emanacao');
      Object.assign(st, { blk: sai ? blocoToken(cj, D()) : null, cj, pronto: true });
    };
    const move = ev => {
      if (!arr || !arr.pronto) return;
      const p = ev.pointerPosition;
      if (!arr.movido && Math.hypot(p.x - arr.ini.x, p.y - arr.ini.y) < D() * 0.2) return;
      arr.movido = true; mostra(monta(f, arr, p));
    };
    const solta = async ev => {
      if (!arr) return; const st = arr; arr = null;
      if (!st.movido || !st.pronto) return;       // foi um toque: onToolClick cuida
      ignoraClique = Date.now();
      const e = monta(f, st, ev.pointerPosition); previa(null);
      if (!e || !(e.R > 0)) return;
      if (!magia(f)) ultimo[f] = e.t;
      await grava(e);
    };
    await OBR.tool.createMode({
      id: modoArea(f),
      icons: [{ icon: url(`acao/${f}.svg`), label: F.n, filter: { activeTools: [FERR_AREA] } }],
      cursors: [{ cursor: 'crosshair' }],
      onActivate() { atualiza(); },
      onToolDown: (c, ev) => { aperta(ev); },
      onToolUp: (c, ev) => { solta(ev); },
      onToolDragStart: (c, ev) => { aperta(ev); },
      onToolDragMove: (c, ev) => { move(ev); },
      onToolDragEnd: (c, ev) => { solta(ev); },
      onToolDragCancel() { arr = null; previa(null); },
      onToolMove(c, ev) {
        if (arr) return move(ev);
        if (f === 'livre') { if (livre) mostraLivre(cruz(ev.pointerPosition)); return; }
        if (!longe) return;
        recente();
        mostra(monta(f, { ini: ev.pointerPosition, cj: cjCache, livre: false }, ev.pointerPosition));
      },
      async onToolClick(c, ev) {
        if (Date.now() - ignoraClique < 400) return false;
        if (f === 'livre') {
          if (!livre) { if (!vivo) await atualiza(); livre = { pts: [], de: cjCache ? cjCache.id : '' }; }
          const p = cruz(ev.pointerPosition), ul = livre.pts[livre.pts.length - 1];
          if (ul && ul[0] === p[0] && ul[1] === p[1]) return false;   // o duplo toque não repete o canto
          livre.pts.push(p); mostraLivre();
          return false;
        }
        if (f === 'reta' || f === 'cone' || f === 'retangulo') return false;   // precisa arrastar
        if (!vivo) await atualiza();
        if (f === 'emanacao') {
          const it = await alvoDe(ev), cj = it && podeOrigem(it) ? it : cjCache;
          if (!cj) { OBR.notification.show('Emanação: toque no seu personagem (ou selecione-o antes).', 'WARNING'); return false; }
          const e = monta(f, { ini: ev.pointerPosition, blk: blocoToken(cj, D()), cj, livre: false }, ev.pointerPosition);
          if (!opcoes().man && !magia(f)) { e.R = celulasDe(ultimo[f], mc()); e.t = e.R * mc(); }
          await grava(e); return false;
        }
        const e = monta(f, { ini: ev.pointerPosition, cj: cjCache, livre: false }, ev.pointerPosition);
        previa(null); await grava(e);
        return false;
      },
      async onToolDoubleClick(c, ev) {
        if (f === 'livre' && livre) { await fechaLivre(); return false; }
        const t = ev.target, m = t && t.metadata && t.metadata[AREA];
        if (m && (m.por === OBR.player.id || ctx.papel() === 'GM')) await apagaArea(t.id);
        return false;
      },
      onKeyDown(c, ev) {
        if (ev.key === 'Escape') { arr = null; livre = null; previa(null); }
        if (ev.key === 'Enter' && f === 'livre' && livre) fechaLivre();
      },
      onDeactivate() { arr = null; livre = null; previa(null); }
    });
  }
  await OBR.tool.createAction({
    id: ID + '/area/limpar', icons: [{ icon: url('acao/limpar.svg'), label: 'Apagar as minhas áreas', filter: { activeTools: [FERR_AREA] } }],
    async onClick() {
      const l = (await itensArea()).filter(i => i.metadata[AREA].por === OBR.player.id);
      if (l.length) await OBR.scene.items.deleteItems(l.map(i => i.id));
    }
  });
}
