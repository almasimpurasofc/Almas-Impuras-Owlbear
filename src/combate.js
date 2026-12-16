/* Etapa 2 — combate, desenhado por fundo.js como itens locais:
   - condições: ícones num anel por fora das barras, começando no alto e abrindo para os lados;
     rodadas restantes e valor em selinhos; aro colorido opcional (Morrendo pulsa);
   - alvos: marca por tipo de ação no alvo, linha da origem ao alvo e distância no meio;
   - vínculos (agarrão, concentração): correntes ou fio mágico entre os dois, seguem o movimento. */
import { Command } from '@owlbear-rodeo/sdk';
import { ELEMENTOS } from './comum.js';
import { anel, ponto, geoToken } from './geometria.js';
import { condDe } from './condicoes.js';
import { acaoDe } from './acoes.js';

const P = (x, y, i) => [i ? Command.LINE : Command.MOVE, x, y];
const fecha = c => c.concat([[Command.CLOSE]]);
export const circ = (rc, x, y, n = 28) => fecha(Array.from({ length: n }, (_, i) => { const [a, b] = ponto(rc, i * 360 / n); return P(x + a, y + b, i); }));
const poli = (pts, x = 0, y = 0) => fecha(pts.map(([a, b], i) => P(x + a, y + b, i)));
const desloca = (cmd, x, y) => cmd.map(c => c.length > 1 ? [c[0], c[1] + x, c[2] + y] : c);

/* ---------- condições ---------- */
export function planejaCond(out, t, f, g, fora, C, mostraSecretas) {
  const conds = (f.cond || []).filter(c => mostraSecretas || !c.s);
  if (!conds.length) return;
  const r = g.r, base = { tok: t.id, x: g.cx, y: g.cy };
  if (C.efx) {
    const prio = ['morrendo', 'inconsciente', 'envenenado', 'sangramento', 'amedrontado', 'confuso', 'contido', 'agarrado'];
    const c = prio.find(id => conds.some(x => x.id === id));
    if (c) out.push({ ...base, id: `${t.id}:efx`, tipo: 'forma', cmd: anel(r * 0.97, r * 1.05, 0, 360, 72), cor: condDe(c).cor, borda: condDe(c).cor, bw: 0, opac: 0.5, z: 0, pulsa: c === 'morrendo' });
  }
  if (!C.conds) return;
  const ri = r * 0.15 * C.texto, R0 = fora + ri * 1.25, passo = (2.25 * ri / R0) * 180 / Math.PI;
  /* ordem: alto, depois alternando direita e esquerda; anel seguinte quando passa dos lados */
  const porAnel = Math.max(1, Math.floor(200 / passo));
  conds.forEach((c, k) => {
    const a = Math.floor(k / porAnel), j = k % porAnel, R = R0 + a * ri * 2.3;
    const lado = j === 0 ? 0 : (j % 2 ? 1 : -1) * Math.ceil(j / 2), ang = 270 + lado * passo * (R0 / R);
    const [px, py] = ponto(R, ang), d = condDe(c.id);
    out.push({ ...base, id: `${t.id}:k${c.id}:i`, tipo: 'img', url: `cond/${c.id}.png`, px, py, tam: ri * 2, z: 7, opac: c.s ? 0.6 : 1 });
    const sel = (sufixo, txt, dx, dy, cor) => {
      out.push({ ...base, id: `${t.id}:k${c.id}:${sufixo}e`, tipo: 'forma', cmd: circ(ri * 0.46, px + dx, py + dy, 16), cor, borda: '#1a0a05', bw: Math.max(1, r * 0.012), opac: 1, z: 8 });
      out.push({ ...base, id: `${t.id}:k${c.id}:${sufixo}n`, tipo: 'texto', txt, fs: ri * 0.62, lado: 'c', px: px + dx, py: py + dy, cor: '#ffffff', z: 9 });
    };
    if (c.r > 0) sel('r', String(c.r), ri * 0.72, ri * 0.72, '#1f2a44');
    if (d.v && c.v > 0) sel('v', String(c.v), -ri * 0.72, ri * 0.72, d.cor);
  });
}

/* ---------- alvos e vínculos ---------- */
const corMana = f => { const m = f && f.mana && f.mana[0]; return (ELEMENTOS.find(e => e[0] === m) || [, '#b48cff'])[1]; };

function marca(out, id, tipo, cor, gt, r0) {
  const { cx: x, cy: y, r } = gt, w = Math.max(1.5, r0 * 0.04), b = { tok: null, x: 0, y: 0 };
  const forma = (sufixo, cmd, o = {}) => out.push({ ...b, id: id + sufixo, tipo: 'forma', cmd, cor, borda: cor, bw: 0, opac: 0.9, z: 10, ...o });
  if (tipo === 'ataque') {
    forma(':m1', desloca(anel(r * 1.06, r * 1.06 + w * 1.4, 0, 360, 72), x, y));
    for (let i = 0; i < 4; i++) { const g = i * 90, [ax, ay] = ponto(r * 0.82, g), [bx, by] = ponto(r * 1.22, g), [nx, ny] = ponto(w * 0.9, g + 90);
      forma(':t' + i, poli([[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]], x, y)); }
    forma(':m2', circ(r * 0.07, x, y, 16), { opac: 0.8 });
  } else if (tipo === 'magia') {
    forma(':m1', desloca(anel(r * 1.04, r * 1.04 + w, 0, 360, 72), x, y));
    forma(':m2', desloca(anel(r * 1.24, r * 1.24 + w, 0, 360, 72), x, y));
    for (let i = 0; i < 8; i++) { const [px, py] = ponto(r * 1.14 + w / 2, i * 45 + 22.5), s = r * 0.06;
      forma(':r' + i, poli([[0, -s], [s * 0.6, 0], [0, s], [-s * 0.6, 0]], x + px, y + py)); }
    forma(':m3', desloca(anel(0, r * 1.04, 0, 360, 48), x, y), { opac: 0.14 });
  } else if (tipo === 'cura') {
    forma(':m1', desloca(anel(0, r * 1.18, 0, 360, 48), x, y), { opac: 0.2 });
    forma(':m2', desloca(anel(r * 1.1, r * 1.1 + w, 0, 360, 72), x, y), { opac: 0.85 });
    const s = r * 0.13, cy = y - r * 1.32;
    forma(':m3', poli([[-s * 0.35, -s], [s * 0.35, -s], [s * 0.35, -s * 0.35], [s, -s * 0.35], [s, s * 0.35], [s * 0.35, s * 0.35], [s * 0.35, s], [-s * 0.35, s], [-s * 0.35, s * 0.35], [-s, s * 0.35], [-s, -s * 0.35], [-s * 0.35, -s * 0.35]], x, cy), { borda: '#0b3a1c', bw: w * 0.5 });
  } else if (tipo === 'protecao') {
    const s = r * 0.92;
    forma(':m1', poli([[-1, -0.85], [0, -1.08], [1, -0.85], [1, 0.05], [0.86, 0.45], [0.52, 0.8], [0, 1.08], [-0.52, 0.8], [-0.86, 0.45], [-1, 0.05]].map(([a, c]) => [a * s, c * s]), x, y), { opac: 0.22, borda: '#cfe6ff', bw: w });
  } else if (tipo === 'fortalecimento' || tipo === 'enfraquecimento') {
    const s = r * 0.2, up = tipo === 'fortalecimento' ? -1 : 1, cy = y - r * 1.36;
    for (let i = 0; i < 2; i++) { const o = (i - 0.5) * s * 0.9 * -up;
      forma(':c' + i, poli([[-s, -up * s * 0.35 + o], [0, up * s * 0.55 + o - up * s * 0.9], [s, -up * s * 0.35 + o], [s, -up * s * 0.35 + o + up * s * 0.32], [0, up * s * 0.55 + o - up * s * 0.9 + up * s * 0.32], [-s, -up * s * 0.35 + o + up * s * 0.32]], x, cy), { borda: '#1a0a05', bw: w * 0.5 }); }
    forma(':m1', desloca(anel(r * 1.06, r * 1.06 + w, 0, 360, 72), x, y), { opac: 0.7 });
  }
}

/* linha entre a borda dos dois tokens; correntes para agarrão, fio ondulado para concentração */
function liga(out, id, tipo, cor, go, gt, rotulo) {
  const dx = gt.cx - go.cx, dy = gt.cy - go.cy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const ax = go.cx + ux * go.r * 1.02, ay = go.cy + uy * go.r * 1.02, bx = gt.cx - ux * gt.r * 1.02, by = gt.cy - uy * gt.r * 1.02;
  const len = Math.hypot(bx - ax, by - ay), w = Math.max(1.5, go.r * 0.035), b = { tok: null, x: 0, y: 0 };
  if (len <= w * 2) return;
  if (tipo === 'agarrao') {
    const elo = go.r * 0.2, n = Math.max(2, Math.round(len / elo)), cmd = [];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t, ang = Math.atan2(uy, ux) * 180 / Math.PI;
      const ex = len / n * 0.62, ey = i % 2 ? w * 1.1 : w * 2.4;
      for (let k = 0; k <= 16; k++) { const g = k * 22.5 * Math.PI / 180, lx = Math.cos(g) * ex, ly = Math.sin(g) * ey, rad = ang * Math.PI / 180;
        cmd.push([k ? Command.LINE : Command.MOVE, cx + lx * Math.cos(rad) - ly * Math.sin(rad), cy + lx * Math.sin(rad) + ly * Math.cos(rad)]); }
    }
    out.push({ ...b, id: id + ':l', tipo: 'linha', cmd, cor, w: w * 0.8, dash: [], z: 10 });
  } else if (tipo === 'concentracao') {
    const n = Math.max(8, Math.round(len / (go.r * 0.08))), amp = go.r * 0.08, onda = go.r * 0.5, cmd = [];
    for (let i = 0; i <= n; i++) { const t = i / n, s = Math.sin(t * len / onda * Math.PI * 2) * amp;
      cmd.push([i ? Command.LINE : Command.MOVE, ax + (bx - ax) * t - uy * s, ay + (by - ay) * t + ux * s]); }
    out.push({ ...b, id: id + ':l', tipo: 'linha', cmd, cor, w, dash: [], z: 10 });
    out.push({ ...b, id: id + ':a', tipo: 'forma', cmd: circ(w * 2.2, ax, ay, 12), cor, borda: cor, bw: 0, opac: 0.95, z: 10 });
    out.push({ ...b, id: id + ':b', tipo: 'forma', cmd: circ(w * 2.2, bx, by, 12), cor, borda: cor, bw: 0, opac: 0.95, z: 10 });
  } else {
    out.push({ ...b, id: id + ':l', tipo: 'linha', cmd: [[Command.MOVE, ax, ay], [Command.LINE, bx, by]], cor, w, dash: [w * 3, w * 2], z: 10 });
  }
  if (rotulo) {
    const mx = ax + (bx - ax) * 0.62, my = ay + (by - ay) * 0.62, fs = go.r * 0.2;
    out.push({ ...b, id: id + ':d', tipo: 'texto', txt: rotulo, fs, lado: 'c', px: mx - uy * fs * 0.9, py: my + ux * fs * 0.9, cor: '#fff8ec', z: 11 });
  }
}

/* alvos = {jogador: {tipo, de, para:[]}}, vinc = [{id, tipo, de, para}]; tokens = todos da cena;
   dist(a, b) devolve o texto da distância (já calculado); fichas = id → ficha (para a cor da magia) */
export function planejaAlvos(out, { alvos, vinc, tokens, dpi, papel, dist, fichas }) {
  const porId = new Map(tokens.map(t => [t.id, t])), vis = t => t && (t.visible || papel === 'GM');
  const desenha = (chave, tipo, de, para, continuo) => {
    const o = porId.get(de); if (!vis(o)) return;
    const a = acaoDe(tipo), cor = a.id === 'magia' ? corMana(fichas.get(de)) : a.cor, go = geoToken(o, dpi);
    const w = Math.max(1.5, go.r * 0.03);
    if (!continuo) out.push({ tok: null, x: 0, y: 0, id: chave + ':o', tipo: 'forma', cmd: desloca(anel(go.r * 1.03, go.r * 1.03 + w, 0, 360, 72), go.cx, go.cy), cor, borda: cor, bw: 0, opac: 0.75, z: 10 });
    for (const p of para) {
      const t = porId.get(p); if (!vis(t) || p === de) continue;
      const gt = geoToken(t, dpi), id = `${chave}>${p}`;
      if (!continuo) marca(out, id, a.id, cor, gt, go.r);
      liga(out, id, a.id, cor, go, gt, continuo ? '' : dist(o, t));
    }
  };
  for (const [j, s] of Object.entries(alvos || {})) if (s && s.de && (s.para || []).length) desenha('A' + j, s.tipo, s.de, s.para, false);
  for (const v of vinc || []) desenha('V' + v.id, v.tipo, v.de, v.para || [], true);
}
