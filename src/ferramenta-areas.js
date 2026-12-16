/* Ferramenta "Áreas de magia" na barra do Owlbear: um modo por forma (areas.js).
   - Magia escolhida na aba Magias (localStorage ESCOLHA) com a mesma forma do modo: tamanho fixo do livro.
     Sem magia: área livre, o tamanho sai do arraste (de 1,5 em 1,5 m).
   - Reta e cone: arrastar a partir do conjurador (começa na borda dele) para a direção.
   - Emanação: tocar no conjurador (área livre: arrastar dele para fora).
   - Círculo e quadrado: tocar no centro; com a magia, a área acompanha o ponteiro e mostra o alcance.
   - Duplo toque numa área sua (o mestre: qualquer uma) apaga; Esc cancela o arraste.
   As áreas ficam na metadata AREAS da cena (todos veem) até alguém apagar ou o mestre encerrar o combate. */
import OBR from '@owlbear-rodeo/sdk';
import { ID, AREAS, fichaDe, podeEditar, novoId } from './comum.js';
import { FORMAS, magiaDe, metrosCelula, arredonda, rotuloForma, areaEm, opcoes, TEMPO } from './areas.js';
import { geoToken } from './geometria.js';

export const FERR_AREA = ID + '/areas';
export const modoArea = f => ID + '/area/' + f;
export const ESCOLHA = 'ai-obr:area';
export const escolha = () => { try { return JSON.parse(localStorage.getItem(ESCOLHA) || 'null'); } catch (e) { return null; } };
const url = p => new URL(p, location.href).href;
const tokenOk = it => it && (it.layer === 'CHARACTER' || it.layer === 'MOUNT' || it.layer === 'PROP');

export async function apagaArea(id) {
  const m = await OBR.scene.getMetadata();
  await OBR.scene.setMetadata({ [AREAS]: (m[AREAS] || []).filter(a => a.id !== id) });
}

/* ctx: papel(), dpi(), escala(), previa(área | null) */
export async function ferramentaAreas(ctx) {
  const u = () => ctx.dpi() / metrosCelula(ctx.escala());          // unidades da cena por metro
  const ultimo = { reta: 4.5, cone: 4.5, emanacao: 1.5, circulo: 3, quadrado: 3, retangulo: 6, explosao: 3 };
  const podeOrigem = it => ctx.papel() === 'GM' || podeEditar(it, fichaDe(it), ctx.papel(), OBR.player.id);
  const alvoDe = async ev => { const t = ev.target; if (!t) return null; const it = t.attachedTo ? (await OBR.scene.items.getItems([t.attachedTo]))[0] : t; return tokenOk(it) ? it : null; };
  const conjurador = async () => { const id = ((await OBR.player.getSelection()) || [])[0], it = id && (await OBR.scene.items.getItems([id]))[0]; return tokenOk(it) && podeOrigem(it) ? it : null; };
  const magia = f => { const e = escolha(), m = e && magiaDe(e.n); return m && m.f === f ? m : null; };
  let livre = null;   // área personalizada sendo marcada: {pts, de}
  const fechaLivre = async () => {
    const st = livre; livre = null; ctx.previa(null);
    if (!st || st.pts.length < 3) { if (st) OBR.notification.show('Personalizada: marque pelo menos 3 cantos.', 'WARNING'); return; }
    await grava({ f: 'livre', t: 0, x: st.pts[0][0], y: st.pts[0][1], pts: st.pts, de: st.de, n: '', el: '', el2: '' });
  };
  const encaixa = async (p, f, t) => {
    const cel = Math.round(t / metrosCelula(ctx.escala())), par = cel % 2 === 0;
    try { return await OBR.scene.grid.snapPosition(p, 1, f === 'circulo' || par, f === 'quadrado' && !par); } catch (e) { return p; }
  };
  const grava = async a0 => {
    const op = opcoes(), a = { ...a0 };
    if (op.dur === 'temp') a.ate = Date.now() + TEMPO;
    if (op.pres === 'presa' && a.de && a.f !== 'emanacao') {   // guarda a posição a partir do centro do conjurador
      const t = (await OBR.scene.items.getItems([a.de]))[0];
      if (t) { const g = geoToken(t, ctx.dpi()); a.pres = 'presa'; a.dx = a.x - g.cx; a.dy = a.y - g.cy; if (a.pts) a.pts = a.pts.map(([x, y]) => [x - g.cx, y - g.cy]); }
    }
    const m = await OBR.scene.getMetadata(), l = [...(m[AREAS] || []), { ...a, id: novoId(), por: OBR.player.id, t0: Date.now() }].slice(-30);
    await OBR.scene.setMetadata({ [AREAS]: l });
    OBR.notification.show(`${a.n || 'Área'}: ${rotuloForma(a.f, a.t, a)}${a.ate ? ' (temporária: some em 2 min)' : ''}${a.pres === 'presa' ? ' · presa ao conjurador' : ''}. Duplo toque nela (com esta ferramenta) apaga.`);
  };

  await OBR.tool.create({ id: FERR_AREA, icons: [{ icon: url('acao/area.svg'), label: 'Áreas de magia (Almas Impuras)' }], defaultMode: modoArea('cone') });
  let arr = null, mov = 0, ignoraClique = 0;   // arraste em curso
  for (const F of FORMAS) {
    const f = F.id;
    /* a área a partir do arraste: ini (onde começou), p (onde está) */
    const monta = async (st, p) => {
      const mg = magia(f), U = u(), op = opcoes(), man = op.man;
      const base = { f, n: mg ? mg.n : '', el: mg ? mg.el : '', el2: mg && mg.el2 || '', de: st.de || '' };
      if (man && op.ab && f === 'cone') base.ab = op.ab;
      if (f === 'retangulo' || (man && f === 'reta')) base.l = op.l || (f === 'reta' ? 1.5 : 3);
      const fixo = man ? op.t : mg ? mg.t : 0;       // medidas à mão valem mais que as do livro
      if (f === 'reta' || f === 'cone' || f === 'retangulo') {
        const dx = p.x - st.o.x, dy = p.y - st.o.y, L = Math.hypot(dx, dy); if (L < 1) return null;
        const ux = dx / L, uy = dy / L, t = fixo || arredonda((L - st.r0) / U);
        return { ...base, t, x: st.o.x + ux * st.r0, y: st.o.y + uy * st.r0, ang: Math.atan2(dy, dx) * 180 / Math.PI };
      }
      if (f === 'emanacao') return { ...base, t: fixo || arredonda((Math.hypot(p.x - st.o.x, p.y - st.o.y) - st.r0) / U), x: 0, y: 0 };
      const al = man && op.al ? op.al : mg && mg.al;
      if (fixo || !st.livre) { const t = fixo || ultimo[f], c = await encaixa(p, f === 'explosao' ? 'circulo' : f, t); return { ...base, t, x: c.x, y: c.y, al }; }
      const t = f === 'circulo' || f === 'explosao' ? arredonda(Math.hypot(p.x - st.o.x, p.y - st.o.y) / U) : arredonda(2 * Math.max(Math.abs(p.x - st.o.x), Math.abs(p.y - st.o.y)) / U);
      return { ...base, t, x: st.o.x, y: st.o.y };
    };
    /* alcance: do conjurador ao centro (círculo e quadrado postos longe) */
    const comAlcance = async (a, cj) => {
      if (!a || !cj || !['circulo', 'quadrado', 'explosao'].includes(f)) return a;
      const g = geoToken(cj, ctx.dpi());
      let d = null; try { d = (await OBR.scene.grid.getDistance({ x: g.cx, y: g.cy }, { x: a.x, y: a.y })) * metrosCelula(ctx.escala()); } catch (e) { }
      return { ...a, desde: [g.cx, g.cy], dist: d };
    };
    /* arraste: apertar / mover / soltar (eventos do ponteiro) e, por garantia, os eventos de arrastar
       do Owlbear, ligados à mesma lógica (o primeiro que chegar vale; o outro é ignorado).
       Na 0.3.0 só havia os de arrastar, com preventDrag: {}, e eles não chegavam. Mexer pouco = toque. */
    const aperta = async ev => {
      if (arr || f === 'livre') return;
      const p = ev.pointerPosition; arr = { ini: p, o: p, r0: 0, de: '', cj: null, livre: !magia(f), movido: false, pronto: false };
      const st = arr, it = await alvoDe(ev), cj = it && podeOrigem(it) ? it : await conjurador();
      const g = (f === 'reta' || f === 'cone' || f === 'retangulo' || f === 'emanacao') && cj && (it === cj || f === 'emanacao') ? geoToken(cj, ctx.dpi()) : null;
      Object.assign(st, { o: g ? { x: g.cx, y: g.cy } : p, r0: g ? g.r : 0, de: cj ? cj.id : '', cj, pronto: true });
    };
    const move = async ev => {
      if (!arr || !arr.pronto) return;
      const p = ev.pointerPosition;
      if (!arr.movido && Math.hypot(p.x - arr.ini.x, p.y - arr.ini.y) < ctx.dpi() * 0.2) return;
      arr.movido = true;
      const n = ++mov, st = arr, a = await comAlcance(await monta(st, p), st.cj);
      if (n === mov && arr === st) ctx.previa(a);
    };
    const solta = async ev => {
      if (!arr) return; const st = arr; arr = null; ++mov;
      if (!st.movido || !st.pronto) return;       // foi um toque: onToolClick cuida
      ignoraClique = Date.now();
      if (f === 'emanacao' && !st.cj) { ctx.previa(null); OBR.notification.show('Emanação: comece no seu personagem.', 'WARNING'); return; }
      const a = await monta(st, ev.pointerPosition); ctx.previa(null);
      if (!a || !(a.t > 0)) return;
      if (!magia(f)) ultimo[f] = a.t;
      delete a.desde; delete a.dist; await grava(a);
    };
    await OBR.tool.createMode({
      id: modoArea(f),
      icons: [{ icon: url(`acao/${f}.svg`), label: F.n, filter: { activeTools: [FERR_AREA] } }],
      cursors: [{ cursor: 'crosshair' }],
      onToolDown: (c, ev) => { aperta(ev); },
      onToolUp: (c, ev) => { solta(ev); },
      onToolDragStart: (c, ev) => { aperta(ev); },
      onToolDragMove: (c, ev) => { move(ev); },
      onToolDragEnd: (c, ev) => { solta(ev); },
      onToolDragCancel() { arr = null; ++mov; ctx.previa(null); },
      async onToolMove(c, ev) {
        if (arr) return move(ev);
        if (f === 'livre') { if (livre) ctx.previa({ f: 'livre', pts: [...livre.pts, [ev.pointerPosition.x, ev.pointerPosition.y]], aberto: true, de: livre.de }); return; }
        if (!['circulo', 'quadrado', 'explosao'].includes(f)) return;
        const n = ++mov, cj = await conjurador(), a = await comAlcance(await monta({ o: ev.pointerPosition, r0: 0, de: cj ? cj.id : '', livre: false }, ev.pointerPosition), cj);
        if (n === mov && !arr) ctx.previa(a);
      },
      async onToolClick(c, ev) {
        if (Date.now() - ignoraClique < 400) return false;
        const it = await alvoDe(ev), mg = magia(f);
        if (f === 'livre') {
          if (!livre) { const cj = await conjurador(); livre = { pts: [], de: cj ? cj.id : '' }; }
          const p = await encaixa(ev.pointerPosition, 'circulo', 3), ul = livre.pts[livre.pts.length - 1];
          if (ul && Math.hypot(ul[0] - p.x, ul[1] - p.y) < 2) return false;   // o duplo toque não repete o canto
          livre.pts.push([p.x, p.y]); ctx.previa({ f: 'livre', pts: livre.pts, aberto: true, de: livre.de });
          if (livre.pts.length === 1) OBR.notification.show('Personalizada: toque nos outros cantos; duplo toque ou Enter fecha.');
          return false;
        }
        if (f === 'reta' || f === 'cone' || f === 'retangulo') { OBR.notification.show(`${F.n}: arraste a partir do conjurador na direção da magia.`); return false; }
        if (f === 'emanacao') {
          const cj = it && podeOrigem(it) ? it : await conjurador();
          if (!cj) { OBR.notification.show('Emanação: toque no seu personagem.', 'WARNING'); return false; }
          const op = opcoes();
          await grava({ f, t: (op.man && op.t) || (mg ? mg.t : ultimo[f]), x: 0, y: 0, de: cj.id, n: mg ? mg.n : '', el: mg ? mg.el : '', el2: mg && mg.el2 || '' });
          return false;
        }
        const cj = await conjurador(), a = await monta({ o: ev.pointerPosition, r0: 0, de: cj ? cj.id : '', livre: false }, ev.pointerPosition);
        ctx.previa(null); await grava(a);
        return false;
      },
      async onToolDoubleClick(c, ev) {
        if (f === 'livre' && livre) { await fechaLivre(); return false; }
        const m = await OBR.scene.getMetadata(), p = ev.pointerPosition;
        const tokens = await OBR.scene.items.getItems(i => tokenOk(i)), porId = new Map(tokens.map(t => [t.id, t]));
        const a = [...(m[AREAS] || [])].reverse().find(x => (x.por === OBR.player.id || ctx.papel() === 'GM') && areaEm(x, p.x, p.y, u(), porId, ctx.dpi()));
        if (a) { await apagaArea(a.id); OBR.notification.show(`${a.n || 'Área'} apagada.`); }
        return false;
      },
      onKeyDown(c, ev) {
        if (ev.key === 'Escape') { arr = null; livre = null; ++mov; ctx.previa(null); }
        if (ev.key === 'Enter' && f === 'livre' && livre) fechaLivre();
      },
      onDeactivate() { arr = null; livre = null; ++mov; ctx.previa(null); }
    });
  }
  await OBR.tool.createAction({
    id: ID + '/area/limpar', icons: [{ icon: url('acao/limpar.svg'), label: 'Apagar as minhas áreas', filter: { activeTools: [FERR_AREA] } }],
    async onClick() {
      const m = await OBR.scene.getMetadata(), l = m[AREAS] || [], fica = l.filter(a => a.por !== OBR.player.id);
      await OBR.scene.setMetadata({ [AREAS]: fica });
      OBR.notification.show(l.length - fica.length ? `${l.length - fica.length} área(s) apagada(s).` : 'Você não tem áreas na cena.');
    }
  });
}
