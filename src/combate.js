/* Etapa 2 — combate, desenhado por fundo.js como itens locais:
   - condições: ícones num anel por fora das barras, começando no alto e abrindo para os lados;
     rodadas restantes e valor em selinhos; aro colorido opcional (Morrendo pulsa);
   - vínculos (agarrão, concentração): correntes ou fio mágico entre os dois, seguem o movimento. */
import { Command } from '@owlbear-rodeo/sdk';
import { anel, ponto, geoToken } from './geometria.js';
import { condDe } from './condicoes.js';
import { acaoDe } from './acoes.js';

const P = (x, y, i) => [i ? Command.LINE : Command.MOVE, x, y];
const fecha = c => c.concat([[Command.CLOSE]]);
export const circ = (rc, x, y, n = 28) => fecha(Array.from({ length: n }, (_, i) => { const [a, b] = ponto(rc, i * 360 / n); return P(x + a, y + b, i); }));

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

/* linha entre a borda dos dois tokens; correntes para agarrão, fio ondulado para concentração */
function liga(out, id, tipo, cor, go, gt) {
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
  }
}

// Cenas anteriores à 0.9.5 ainda podem ter vínculos ativos.
export function planejaVinculos(out, { vinc, tokens, dpi, papel }) {
  const porId = new Map(tokens.map(t => [t.id, t])), vis = t => t && (t.visible || papel === 'GM');
  for (const v of vinc || []) {
    const origem = porId.get(v.de), acao = acaoDe(v.tipo);
    if (!vis(origem) || acao.id !== v.tipo) continue;
    const go = geoToken(origem, dpi);
    for (const id of v.para || []) {
      const destino = porId.get(id);
      if (id !== v.de && vis(destino)) liga(out, `V${v.id}>${id}`, v.tipo, acao.cor, go, geoToken(destino, dpi));
    }
  }
}
