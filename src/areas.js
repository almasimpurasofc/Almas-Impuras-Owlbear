/* Etapa 3 — áreas de magia, desenhadas por fundo.js como itens locais (cada um vê no próprio aparelho).
   Formas do livro (cap. 7, Magias): reta, cone, emanação, esfera / área circular (círculo) e cubo / quadrado.
   O livro não diz a largura da reta nem a abertura do cone: aqui a reta tem 1,5 m (1 quadrado) e o cone
   termina tão largo quanto é comprido. A marca nos tokens só ajuda a mesa: quem decide é o mestre.
   Metadata da cena AREAS = [{id, f forma, t tamanho (m), x, y, ang (graus), de (token), n nome, el, el2, por, t0}]. */
import { Command } from '@owlbear-rodeo/sdk';
import { ELEMENTOS } from './comum.js';
import { anel, geoToken } from './geometria.js';

export const FORMAS = [
  { id: 'reta', n: 'Reta', d: 'Arraste do conjurador na direção da magia.' },
  { id: 'cone', n: 'Cone', d: 'Arraste do conjurador na direção da magia.' },
  { id: 'emanacao', n: 'Emanação', d: 'Toque no conjurador: a área sai da borda dele e o acompanha.' },
  { id: 'circulo', n: 'Círculo', d: 'Esfera ou área circular: toque no centro (área livre: arraste para escolher o raio).' },
  { id: 'quadrado', n: 'Quadrado', d: 'Cubo ou quadrado: toque no centro (área livre: arraste para escolher o lado).' }
];
export const formaDe = id => FORMAS.find(f => f.id === id) || FORMAS[0];

/* magias do livro com área (nome, forma, tamanho em metros, alcance em metros quando a área é posta longe) */
export const MAGIAS = [
  { n: 'Taqat Thenebris I', f: 'reta', t: 4.5, el: 'Trevas' },
  { n: 'Taqat Thenebris II', f: 'reta', t: 6, el: 'Trevas' },
  { n: 'Explosão Ígnea', f: 'cone', t: 1.5, el: 'Fogo' },
  { n: 'Mãos Flamejantes', f: 'cone', t: 4.5, el: 'Fogo' },
  { n: 'Névoa Congelante', f: 'cone', t: 4.5, el: 'Água' },
  { n: 'Estouro Flamejante', f: 'emanacao', t: 1.5, el: 'Fogo' },
  { n: 'Explosão Distorcida', f: 'emanacao', t: 1.5, el: 'Trevas' },
  { n: 'Thenebris Hudur', f: 'emanacao', t: 3, el: 'Trevas' },
  { n: 'Fado', f: 'emanacao', t: 9, el: 'Luz' },
  { n: 'Nuvem de Neblina', f: 'circulo', t: 3, al: 9, el: 'Água' },
  { n: 'Equinócio', f: 'circulo', t: 6, al: 9, el: 'Luz', el2: 'Trevas' },
  { n: 'Chão Escorregadio', f: 'quadrado', t: 3, al: 9, el: 'Água' },
  { n: 'Estouro Gélido', f: 'quadrado', t: 3, al: 9, el: 'Água' },
  { n: 'Palma de Thenebris', f: 'quadrado', t: 3, al: 12, el: 'Trevas' }
];
export const magiaDe = n => MAGIAS.find(m => m.n === n) || null;

/* tamanho de uma área em texto: "Cone 4,5 m", "Círculo r 3 m" */
export const metros = v => (Math.round(v * 10) / 10).toLocaleString('pt-BR') + ' m';
export const rotuloForma = (f, t) => `${formaDe(f).n} ${f === 'circulo' ? 'r ' : ''}${metros(t)}`;

/* metros por quadrado da grade (grade em pés: 5 ft = 1,5 m) */
export function metrosCelula(escala) {
  const m = escala && escala.m > 0 ? escala.m : 1.5, u = String((escala && escala.u) || 'm').toLowerCase();
  if (u === 'm') return m;
  if (u === 'ft' || u === 'pés' || u === "'") return m * 0.3;
  return 1.5;
}
export const arredonda = v => Math.max(1.5, Math.round(v / 1.5) * 1.5);

const cor = el => (ELEMENTOS.find(e => e[0] === el) || [])[1];
const corMana = f => { const m = f && f.mana && f.mana[0]; return cor(m) || '#b48cff'; };

/* contorno da área: {pts (polígono fechado), cx, cy, R (só círculos), dir:[ux,uy], L} — coordenadas da cena.
   u = unidades da cena por metro; porId = tokens; dpi da cena */
export function contorno(a, u, porId, dpi) {
  const rad = (a.ang || 0) * Math.PI / 180, ux = Math.cos(rad), uy = Math.sin(rad), px = -uy, py = ux;
  if (a.f === 'emanacao' || a.f === 'circulo') {
    let cx = a.x, cy = a.y, R = a.t * u;
    if (a.f === 'emanacao') { const t = porId.get(a.de); if (!t) return null; const g = geoToken(t, dpi); cx = g.cx; cy = g.cy; R += g.r; }
    const pts = Array.from({ length: 72 }, (_, i) => { const g = i * 5 * Math.PI / 180; return [cx + Math.cos(g) * R, cy + Math.sin(g) * R]; });
    return { pts, cx, cy, R };
  }
  if (a.f === 'quadrado') {
    const s = a.t * u / 2;
    return { pts: [[a.x - s, a.y - s], [a.x + s, a.y - s], [a.x + s, a.y + s], [a.x - s, a.y + s]], cx: a.x, cy: a.y, s };
  }
  const L = a.t * u, w = a.f === 'reta' ? 0.75 * u : 0;
  const fim = [a.x + ux * L, a.y + uy * L], lg = a.f === 'cone' ? L / 2 : w;
  const pts = a.f === 'cone'
    ? [[a.x, a.y], [fim[0] + px * lg, fim[1] + py * lg], [fim[0] - px * lg, fim[1] - py * lg]]
    : [[a.x + px * w, a.y + py * w], [fim[0] + px * w, fim[1] + py * w], [fim[0] - px * w, fim[1] - py * w], [a.x - px * w, a.y - py * w]];
  return { pts, cx: a.x + ux * L * (a.f === 'cone' ? 0.62 : 0.5), cy: a.y + uy * L * (a.f === 'cone' ? 0.62 : 0.5), dir: [ux, uy], L };
}

/* o token está na área? centro dentro, ou a área cobre boa parte da base (metade do raio) */
function dentro(k, x, y, tol) {
  if (k.R != null) return Math.hypot(x - k.cx, y - k.cy) < k.R + tol;
  const p = k.pts; let ins = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
  }
  if (ins) return true;
  for (let i = 0; i < p.length; i++) {
    const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length], dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    if (Math.hypot(x - ax - dx * t, y - ay - dy * t) < tol) return true;
  }
  return false;
}
export function areaEm(a, x, y, u, porId, dpi) { const k = contorno(a, u, porId, dpi); return !!k && dentro(k, x, y, 0); }

const cmdPoli = pts => pts.map(([x, y], i) => [i ? Command.LINE : Command.MOVE, x, y]).concat([[Command.CLOSE]]);
const linhaPoli = pts => pts.concat([pts[0]]).map(([x, y], i) => [i ? Command.LINE : Command.MOVE, x, y]);
const encolhe = (pts, cx, cy, d) => pts.map(([x, y]) => { const L = Math.hypot(x - cx, y - cy) || 1, k = Math.max(0, 1 - d / L); return [cx + (x - cx) * k, cy + (y - cy) * k]; });
const losango = (x, y, s) => cmdPoli([[x, y - s], [x + s * 0.6, y], [x, y + s], [x - s * 0.6, y]]);

/* plano dos itens das áreas (mesmo formato de combate.js); rasc = área sendo desenhada agora (prévia) */
export function planejaAreas(out, { areas, rasc, tokens, dpi, u, papel, fichas }) {
  const porId = new Map(tokens.map(t => [t.id, t])), vis = t => t && (t.visible || papel === 'GM');
  const lista = (areas || []).map(a => ({ a, chave: 'Z' + a.id }));
  if (rasc) lista.push({ a: rasc, chave: 'P', previa: true });
  for (const { a, chave, previa } of lista) {
    if (a.de && porId.has(a.de) && !vis(porId.get(a.de))) continue;
    const k = contorno(a, u, porId, dpi); if (!k) continue;
    const c1 = cor(a.el) || corMana(fichas.get(a.de)), c2 = cor(a.el2) || c1;
    const w = Math.max(2, u * 0.05), b = { tok: null, x: 0, y: 0 };
    out.push({ ...b, id: chave + ':a', tipo: 'forma', cmd: cmdPoli(k.pts), cor: c1, borda: c2, bw: w, opac: previa ? 0.3 : 0.2, z: 1, camada: 'DRAWING' });
    const mi = encolhe(k.pts, k.cx, k.cy, u * 0.22);
    out.push({ ...b, id: chave + ':b', tipo: 'linha', cmd: linhaPoli(mi), cor: c2, w: w * 0.6, dash: [w * 3, w * 2.2], z: 2, camada: 'DRAWING' });
    /* runas: losangos nos cantos (no círculo, oito em volta) */
    const marcas = k.R != null ? Array.from({ length: 8 }, (_, i) => mi[i * 9]) : mi;
    marcas.forEach(([x, y], i) => out.push({ ...b, id: chave + ':r' + i, tipo: 'forma', cmd: losango(x, y, u * 0.12), cor: c2, borda: c2, bw: 0, opac: 0.95, z: 3, camada: 'DRAWING' }));
    /* quem está na área (o conjurador fica de fora em reta, cone e emanação) */
    let n = 0;
    for (const t of tokens) {
      if (!vis(t) || (a.de && t.id === a.de && a.f !== 'circulo' && a.f !== 'quadrado')) continue;
      const g = geoToken(t, dpi);
      if (!dentro(k, g.cx, g.cy, g.r * 0.5)) continue;
      n++;
      out.push({ ...b, id: `${chave}>${t.id}`, tipo: 'forma', cmd: anel(g.r * 1.02, g.r * 1.02 + w * 1.6, 0, 360, 72).map(c => c.length > 1 ? [c[0], c[1] + g.cx, c[2] + g.cy] : c), cor: c1, borda: c1, bw: 0, opac: 0.85, z: 10 });
    }
    /* nome e tamanho: no fim da reta/cone, em cima do círculo/quadrado */
    const fs = Math.max(10, u * 0.32);
    let lx = k.cx, ly = k.cy;
    if (k.dir) { lx = a.x + k.dir[0] * (k.L + fs * 1.4); ly = a.y + k.dir[1] * (k.L + fs * 1.4); }
    else ly = k.cy - (k.R ?? k.s) - fs * 1.6;
    const titulo = a.n ? `${a.n} · ${rotuloForma(a.f, a.t)}` : rotuloForma(a.f, a.t);
    out.push({ ...b, id: chave + ':n', tipo: 'texto', txt: titulo, fs, w: fs * 16, lado: 'c', px: lx, py: ly, cor: '#fff8ec', z: 12 });
    out.push({ ...b, id: chave + ':q', tipo: 'texto', txt: n ? `${n} na área` : 'ninguém na área', fs: fs * 0.8, w: fs * 12, lado: 'c', px: lx, py: ly + fs * 1.15, cor: n ? c1 : '#cfc6b8', z: 12 });
    /* prévia longe do conjurador: linha até o centro e o alcance da magia */
    if (previa && a.desde) {
      const [ox, oy] = a.desde, fora = a.al && a.dist > a.al, cl = fora ? '#ff5a6a' : '#fff1d6';
      out.push({ ...b, id: chave + ':l', tipo: 'linha', cmd: [[Command.MOVE, ox, oy], [Command.LINE, k.cx, k.cy]], cor: cl, w: w * 0.8, dash: [w * 3, w * 2], z: 11 });
      if (a.dist != null) out.push({ ...b, id: chave + ':d', tipo: 'texto', txt: a.al ? `${metros(a.dist)} de ${metros(a.al)}${fora ? ' · fora do alcance' : ''}` : metros(a.dist), fs: fs * 0.8, w: fs * 14, lado: 'c', px: (ox + k.cx) / 2, py: (oy + k.cy) / 2 - fs, cor: cl, z: 12 });
    }
  }
}
