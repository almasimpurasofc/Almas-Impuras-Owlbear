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
  { id: 'quadrado', n: 'Quadrado', d: 'Cubo ou quadrado: toque no centro (área livre: arraste para escolher o lado).' },
  { id: 'retangulo', n: 'Retângulo', d: 'Arraste do conjurador (ou de um ponto) na direção: comprimento pelo arraste, largura nas opções.' },
  { id: 'explosao', n: 'Explosão', d: 'Raio a partir de um ponto: toque no centro (área livre: arraste para escolher o raio).' },
  { id: 'livre', n: 'Personalizada', d: 'Toque para marcar cada canto; duplo toque (ou Enter) fecha a área; Esc cancela.' }
];
/* opções da próxima área (aba Magias, só neste aparelho) */
export const OPCOES = 'ai-obr:areaop';
export const OPC_PADRAO = () => ({ dur: 'pers', pres: 'fixa', man: false, t: 3, l: 3, ab: 0, al: 0 });
export const opcoes = () => { try { return { ...OPC_PADRAO(), ...JSON.parse(localStorage.getItem(OPCOES) || '{}') }; } catch (e) { return OPC_PADRAO(); } };
export const TEMPO = 120000;   // área temporária: some em 2 minutos (ou na próxima rodada)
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
export const rotuloForma = (f, t, a = {}) => f === 'livre' ? 'Área personalizada'
  : f === 'retangulo' ? `Retângulo ${metros(t).replace(' m', '')} × ${metros(a.l || 3)}`
  : f === 'reta' && a.l && a.l !== 1.5 ? `Reta ${metros(t).replace(' m', '')} × ${metros(a.l)}`
  : `${formaDe(f).n} ${f === 'circulo' || f === 'explosao' ? 'r ' : ''}${metros(t)}${f === 'cone' && a.ab ? ` (${Math.round(a.ab)}°)` : ''}`;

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
export function contorno(a0, u, porId, dpi) {
  let a = a0;
  /* presa ao conjurador: x, y (e os cantos da personalizada) contam a partir do centro dele */
  if (a.pres === 'presa' && a.f !== 'emanacao') {
    const t = porId.get(a.de); if (!t) return null; const g = geoToken(t, dpi);
    a = { ...a, x: g.cx + (a.dx || 0), y: g.cy + (a.dy || 0), pts: a.pts && a.pts.map(([x, y]) => [g.cx + x, g.cy + y]) };
  }
  const rad = (a.ang || 0) * Math.PI / 180, ux = Math.cos(rad), uy = Math.sin(rad), px = -uy, py = ux;
  if (a.f === 'livre') {
    const pts = a.pts || []; if (pts.length < 2) return null;
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const s = Math.max(...pts.map(([x, y]) => Math.hypot(x - cx, y - cy)));
    return { pts, cx, cy, s, aberto: a.aberto };
  }
  if (a.f === 'emanacao' || a.f === 'circulo' || a.f === 'explosao') {
    let cx = a.x, cy = a.y, R = a.t * u;
    if (a.f === 'emanacao') { const t = porId.get(a.de); if (!t) return null; const g = geoToken(t, dpi); cx = g.cx; cy = g.cy; R += g.r; }
    const pts = Array.from({ length: 72 }, (_, i) => { const g = i * 5 * Math.PI / 180; return [cx + Math.cos(g) * R, cy + Math.sin(g) * R]; });
    return { pts, cx, cy, R };
  }
  if (a.f === 'quadrado') {
    const s = a.t * u / 2;
    return { pts: [[a.x - s, a.y - s], [a.x + s, a.y - s], [a.x + s, a.y + s], [a.x - s, a.y + s]], cx: a.x, cy: a.y, s };
  }
  const L = a.t * u, w = a.f === 'reta' || a.f === 'retangulo' ? (a.l || (a.f === 'reta' ? 1.5 : 3)) * u / 2 : 0;
  const fim = [a.x + ux * L, a.y + uy * L], lg = a.f === 'cone' ? (a.ab ? L * Math.tan(a.ab * Math.PI / 360) : L / 2) : w;
  const pts = a.f === 'cone'
    ? [[a.x, a.y], [fim[0] + px * lg, fim[1] + py * lg], [fim[0] - px * lg, fim[1] - py * lg]]
    : [[a.x + px * w, a.y + py * w], [fim[0] + px * w, fim[1] + py * w], [fim[0] - px * w, fim[1] - py * w], [a.x - px * w, a.y - py * w]];
  return { pts, cx: a.x + ux * L * (a.f === 'cone' ? 0.62 : 0.5), cy: a.y + uy * L * (a.f === 'cone' ? 0.62 : 0.5), dir: [ux, uy], L, o: [a.x, a.y] };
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

/* efeito visual pelo elemento da magia, dentro da área (anéis da própria forma, encolhidos) */
function efeitoElemento(out, chave, k, a, u, w, c1, c2) {
  const b = { tok: null, x: 0, y: 0 }, el = a.el || '', aneis = d => encolhe(k.pts, k.cx, k.cy, d);
  const lin = (sufixo, pts, o) => out.push({ ...b, id: chave + ':e' + sufixo, tipo: 'linha', cmd: pts.concat([pts[0]]).map(([x, y], i) => [i ? Command.LINE : Command.MOVE, x, y]), cor: c1, w: w * 0.5, dash: [], z: 2, camada: 'DRAWING', ...o });
  const raio = k.R ?? k.s ?? Math.max(...k.pts.map(([x, y]) => Math.hypot(x - k.cx, y - k.cy)));
  if (a.f === 'explosao' || el === 'Luz') {   // raios saindo do centro
    const n = 12, cmd = [];
    for (let i = 0; i < n; i++) { const g = i * 2 * Math.PI / n, r0 = raio * 0.12, r1 = raio * (i % 2 ? 0.55 : 0.8); cmd.push([Command.MOVE, k.cx + Math.cos(g) * r0, k.cy + Math.sin(g) * r0], [Command.LINE, k.cx + Math.cos(g) * r1, k.cy + Math.sin(g) * r1]); }
    out.push({ ...b, id: chave + ':ex', tipo: 'linha', cmd, cor: el === 'Luz' ? '#fff3c4' : c2, w: w * 0.7, dash: [], z: 2, camada: 'DRAWING' });
  }
  if (!el) return;
  const passos = [0.45, 0.7].map(f => raio * f);
  if (el === 'Água' || el === 'Ar') passos.forEach((d, i) => lin(i, aneis(d), { dash: el === 'Ar' ? [w * 4, w * 3] : [], cor: el === 'Ar' ? '#e6fbff' : c1 }));
  else if (el === 'Fogo') passos.forEach((d, i) => lin(i, aneis(d), { dash: [w * 2, w * 1.5], cor: i ? '#ffd25a' : '#ff7a2c', w: w * 0.7 }));
  else if (el === 'Eletricidade') passos.forEach((d, i) => lin(i, aneis(d).map(([x, y], j) => { const L = Math.hypot(x - k.cx, y - k.cy) || 1, e = (j % 2 ? 1 : -1) * u * 0.12; return [x + (x - k.cx) / L * e, y + (y - k.cy) / L * e]; }), { cor: '#d8ccff' }));
  else if (el === 'Trevas') out.push({ ...b, id: chave + ':et', tipo: 'forma', cmd: cmdPoli(aneis(raio * 0.25)), cor: '#14051f', borda: c1, bw: 0, opac: 0.35, z: 1, camada: 'DRAWING' });
  else if (el === 'Terra') aneis(raio * 0.35).forEach(([x, y], i) => i % 3 === 0 && out.push({ ...b, id: chave + ':ep' + i, tipo: 'forma', cmd: losango(x, y, u * 0.09), cor: '#c9a86a', borda: '#c9a86a', bw: 0, opac: 0.8, z: 2, camada: 'DRAWING' }));
  else if (el === 'Criação') aneis(raio * 0.4).forEach(([x, y], i) => i % 4 === 0 && out.push({ ...b, id: chave + ':ep' + i, tipo: 'forma', cmd: losango(x, y, u * 0.08), cor: '#ffd6ff', borda: '#ffd6ff', bw: 0, opac: 0.9, z: 2, camada: 'DRAWING' }));
}

const cmdPoli = pts => pts.map(([x, y], i) => [i ? Command.LINE : Command.MOVE, x, y]).concat([[Command.CLOSE]]);
const linhaPoli = pts => pts.concat([pts[0]]).map(([x, y], i) => [i ? Command.LINE : Command.MOVE, x, y]);
const encolhe = (pts, cx, cy, d) => pts.map(([x, y]) => { const L = Math.hypot(x - cx, y - cy) || 1, k = Math.max(0, 1 - d / L); return [cx + (x - cx) * k, cy + (y - cy) * k]; });
const losango = (x, y, s) => cmdPoli([[x, y - s], [x + s * 0.6, y], [x, y + s], [x - s * 0.6, y]]);

/* plano dos itens das áreas (mesmo formato de combate.js); rasc = área sendo desenhada agora (prévia) */
export function planejaAreas(out, { areas, rasc, tokens, dpi, u, papel, fichas }) {
  const porId = new Map(tokens.map(t => [t.id, t])), vis = t => t && (t.visible || papel === 'GM');
  const lista = (areas || []).map(a => ({ a, chave: 'Z' + a.id }));
  if (rasc) lista.push({ a: rasc, chave: 'P', previa: true });
  const agora = Date.now();
  for (const { a, chave, previa } of lista) {
    if (a.ate && a.ate < agora) continue;
    if (a.de && porId.has(a.de) && !vis(porId.get(a.de))) continue;
    const k = contorno(a, u, porId, dpi); if (!k) continue;
    const c1 = cor(a.el) || corMana(fichas.get(a.de)), c2 = cor(a.el2) || c1;
    const w = Math.max(2, u * 0.05), b = { tok: null, x: 0, y: 0 };
    if (k.aberto) {   // personalizada ainda sendo marcada: linha e cantos
      out.push({ ...b, id: chave + ':b', tipo: 'linha', cmd: k.pts.map(([x, y], i) => [i ? Command.LINE : Command.MOVE, x, y]), cor: c2, w, dash: [w * 3, w * 2], z: 2, camada: 'DRAWING' });
      k.pts.forEach(([x, y], i) => out.push({ ...b, id: chave + ':r' + i, tipo: 'forma', cmd: losango(x, y, u * 0.14), cor: c2, borda: c2, bw: 0, opac: 0.95, z: 3, camada: 'DRAWING' }));
      continue;
    }
    out.push({ ...b, id: chave + ':a', tipo: 'forma', cmd: cmdPoli(k.pts), cor: c1, borda: c2, bw: w, opac: previa ? 0.3 : 0.2, z: 1, camada: 'DRAWING' });
    const mi = encolhe(k.pts, k.cx, k.cy, u * 0.22);
    out.push({ ...b, id: chave + ':b', tipo: 'linha', cmd: linhaPoli(mi), cor: c2, w: w * 0.6, dash: [w * 3, w * 2.2], z: 2, camada: 'DRAWING' });
    /* runas: losangos nos cantos (no círculo, oito em volta) */
    const marcas = k.R != null ? Array.from({ length: 8 }, (_, i) => mi[i * 9]) : mi;
    marcas.forEach(([x, y], i) => out.push({ ...b, id: chave + ':r' + i, tipo: 'forma', cmd: losango(x, y, u * 0.12), cor: c2, borda: c2, bw: 0, opac: 0.95, z: 3, camada: 'DRAWING' }));
    efeitoElemento(out, chave, k, a, u, w, c1, c2);
    /* quem está na área: conjurador em dourado, aliados em verde, inimigos em vermelho (pelo lado:
       personagem de jogador ou NPC, pela ficha); sem ficha, na cor da magia. O conjurador fica de fora
       da contagem em reta, cone, retângulo e emanação (a área sai dele). */
    const lado = t => { const f = fichas.get(t.id); return f ? (f.jog && f.jog.length ? 'pj' : 'npc') : null; };
    const meu = a.de && porId.get(a.de) ? lado(porId.get(a.de)) : null;
    let n = 0, al = 0, ini = 0;
    for (const t of tokens) {
      if (!vis(t)) continue;
      const sai = a.de && t.id === a.de && !['circulo', 'quadrado', 'explosao', 'livre'].includes(a.f);
      const g = geoToken(t, dpi);
      if (sai || !dentro(k, g.cx, g.cy, g.r * 0.5)) continue;
      const eu = t.id === a.de, ld = lado(t), tipo = eu ? 'eu' : meu && ld ? (ld === meu ? 'al' : 'in') : '';
      const cr = { eu: '#f4d77a', al: '#5cf08e', in: '#ff5a6a' }[tipo] || c1;
      n++; if (tipo === 'al') al++; if (tipo === 'in') ini++;
      out.push({ ...b, id: `${chave}>${t.id}`, tipo: 'forma', cmd: anel(g.r * 1.02, g.r * 1.02 + w * 1.6, 0, 360, 72).map(c => c.length > 1 ? [c[0], c[1] + g.cx, c[2] + g.cy] : c), cor: cr, borda: cr, bw: 0, opac: 0.85, z: 10 });
    }
    /* nome e tamanho: no fim da reta/cone, em cima do círculo/quadrado */
    const fs = Math.max(10, u * 0.32);
    let lx = k.cx, ly = k.cy;
    if (k.dir) { lx = k.o[0] + k.dir[0] * (k.L + fs * 1.4); ly = k.o[1] + k.dir[1] * (k.L + fs * 1.4); }
    else ly = k.cy - (k.R ?? k.s) - fs * 1.6;
    const titulo = a.n ? `${a.n} · ${rotuloForma(a.f, a.t, a)}` : rotuloForma(a.f, a.t, a);
    out.push({ ...b, id: chave + ':n', tipo: 'texto', txt: titulo, fs, w: fs * 16, lado: 'c', px: lx, py: ly, cor: '#fff8ec', z: 12 });
    out.push({ ...b, id: chave + ':q', tipo: 'texto', txt: n ? `${n} na área${al || ini ? ` · ${[al && al + ' aliado' + (al > 1 ? 's' : ''), ini && ini + ' inimigo' + (ini > 1 ? 's' : '')].filter(Boolean).join(', ')}` : ''}` : 'ninguém na área', fs: fs * 0.8, w: fs * 12, lado: 'c', px: lx, py: ly + fs * 1.15, cor: n ? c1 : '#cfc6b8', z: 12 });
    /* prévia longe do conjurador: linha até o centro e o alcance da magia */
    if (previa && a.desde) {
      const [ox, oy] = a.desde, fora = a.al && a.dist > a.al, cl = fora ? '#ff5a6a' : '#fff1d6';
      out.push({ ...b, id: chave + ':l', tipo: 'linha', cmd: [[Command.MOVE, ox, oy], [Command.LINE, k.cx, k.cy]], cor: cl, w: w * 0.8, dash: [w * 3, w * 2], z: 11 });
      if (a.dist != null) out.push({ ...b, id: chave + ':d', tipo: 'texto', txt: a.al ? `${metros(a.dist)} de ${metros(a.al)}${fora ? ' · fora do alcance' : ''}` : metros(a.dist), fs: fs * 0.8, w: fs * 14, lado: 'c', px: (ox + k.cx) / 2, py: (oy + k.cy) / 2 - fs, cor: cl, z: 12 });
    }
  }
}
