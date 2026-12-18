/* Etapa 3 — áreas de magia como ITENS da cena (camada DRAWING): todos veem, e dá para selecionar,
   arrastar, girar e apagar como qualquer desenho do Owlbear.
   A área é sempre um conjunto de quadrados da grade, pela regra de distância do D&D 3.5
   (diagonal: o 1º quadrado vale 1,5 m, o 2º 3 m, e assim por diante):
   - círculo/explosão: raio a partir de um cruzamento da grade;
   - cone: quarto de círculo (90°), simétrico, de 45 em 45°: sai do meio do lado do conjurador (na diagonal, do canto);
   - reta: um quadrado por passo (na diagonal, só os quadrados da diagonal);
   - quadrado/retângulo: alinhados à grade; emanação: em volta dos quadrados do conjurador;
   - personalizada: os quadrados cujo centro fica dentro do polígono marcado.
   Coordenadas em quadrados da grade, relativas à posição do item (sempre num cruzamento).
   Metadata do item AREA = {f, t (m), mc (m por quadrado), R (quadrados), ang, ab, W, L, o, blk, box, pts,
   n nome, el, el2, de conjurador, por, ate, pres}. O aro nos tokens só ajuda a mesa: quem decide é o mestre. */
import { Command, buildPath } from '@owlbear-rodeo/sdk';
import { ID, ELEMENTOS, nomeAtual } from './comum.js';
import { anel, geoToken } from './geometria.js';

export const AREA = ID + '/area';
export const FORMAS = [
  { id: 'reta', n: 'Reta', d: 'Arraste do conjurador na direção da magia.' },
  { id: 'cone', n: 'Cone', d: 'Arraste do conjurador na direção da magia (quarto de círculo, 90°).' },
  { id: 'emanacao', n: 'Emanação', d: 'Toque no conjurador: a área sai dos quadrados dele e o acompanha.' },
  { id: 'circulo', n: 'Círculo', d: 'Esfera ou área circular: toque no cruzamento do centro (área livre: arraste para escolher o raio).' },
  { id: 'quadrado', n: 'Quadrado', d: 'Cubo ou quadrado: toque no centro (área livre: arraste de um canto ao outro).' },
  { id: 'retangulo', n: 'Retângulo', d: 'Arraste do conjurador na direção (largura nas opções) ou, sem conjurador, de um canto ao outro.' },
  { id: 'explosao', n: 'Explosão', d: 'Raio a partir de um ponto: toque no centro (área livre: arraste para escolher o raio).' },
  { id: 'livre', n: 'Personalizada', d: 'Toque para marcar cada canto; duplo toque (ou Enter) fecha a área; Esc cancela. Valem os quadrados de dentro.' }
];
/* opções da próxima área (aba Magias, só neste aparelho) */
export const OPCOES = 'ai-obr:areaop';
export const OPC_PADRAO = () => ({ terreno:'normal', dur: 'pers', pres: 'fixa', man: false, t: 3, l: 3, ab: 0, al: 0 });
export const opcoes = () => { try { return { ...OPC_PADRAO(), ...JSON.parse(localStorage.getItem(OPCOES) || '{}') }; } catch (e) { return OPC_PADRAO(); } };
export const TEMPO = 120000;   // área temporária: some em 2 minutos (ou na próxima rodada)
export const formaDe = id => FORMAS.find(f => f.id === id) || FORMAS[0];

/* magias do livro com área (nome, forma, tamanho em metros, alcance em metros quando a área é posta longe) */
export const MAGIAS = [
  { n:'Fissura I',f:'reta',t:6,el:'Terra' },
  { n:'Fissura II',f:'reta',t:9,el:'Terra',alt:{f:'cone',t:4.5} },   // linha de 9 m ou cone de 4,5 m, à escolha (troque a forma na ferramenta)
  { n:'Lufada de Vento',f:'reta',t:6,l:3,el:'Ar' },
  { n: 'Taqat Thenebris I', f: 'reta', t: 6, el: 'Trevas' },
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
  { n: 'Chão Escorregadio', f: 'quadrado', t: 4.5, al: 9, el: 'Água' },
  { n: 'Estouro Gélido', f: 'quadrado', t: 4.5, al: 9, el: 'Água' },
  { n: 'Palma de Thenebris I', f: 'circulo', t: 1.5, al: 12, el: 'Trevas' },
  { n: 'Palma de Thenebris II', f: 'circulo', t: 3, al: 12, el: 'Trevas' }
];
export const magiaDe = n => { n = nomeAtual(n); return MAGIAS.find(m => m.n === n) || null; };

/* tamanho de uma área em texto: "Cone 4,5 m", "Círculo r 3 m" */
export const metros = v => (Math.round(v * 10) / 10).toLocaleString('pt-BR') + ' m';
export const rotuloForma = (f, t, a = {}) => f === 'livre' ? 'Área personalizada'
  : f === 'retangulo' && a.box && a.L == null ? `Retângulo ${metros(a.box[2] * (a.mc || 1.5)).replace(' m', '')} × ${metros(a.box[3] * (a.mc || 1.5))}`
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


/* ---------- geometria em quadrados (regra 3.5) ---------- */
const EPS = 1e-6;
export const dist35 = (a, b) => Math.max(a, b) + Math.floor(Math.min(a, b) / 2);
/* quadrados percorridos num eixo, do ponto de origem até o centro de um quadrado (d = diferença em quadrados) */
const kk = d => Math.round(Math.abs(d) + 0.25);
export const celulasDe = (m, mc) => Math.max(1, Math.round(m / (mc || 1.5)));
const rad = g => (g || 0) * Math.PI / 180;

/* ponto onde a direção sai do bloco do conjurador, num cruzamento ou no meio de um lado */
export function saida(blk, ang) {
  const { x, y, n } = blk, cx = x + n / 2, cy = y + n / 2, ux = Math.cos(rad(ang)), uy = Math.sin(rad(ang));
  const s = (n / 2) / Math.max(Math.abs(ux), Math.abs(uy)), r = v => Math.round(v * 2) / 2, lim = (v, a, b) => Math.min(b, Math.max(a, v));
  return [lim(r(cx + ux * s), x, x + n), lim(r(cy + uy * s), y, y + n)];
}
/* retângulo com direção (de 90 em 90°): comprimento L a partir de o, largura W centrada */
export function caixaRet(o, ang, L, W) {
  const q = ((Math.round((ang || 0) / 90) % 4) + 4) % 4, [ox, oy] = o, w0 = v => Math.round(v - W / 2 + EPS);
  if (q === 0) return [Math.round(ox), w0(oy), L, W];
  if (q === 2) return [Math.round(ox) - L, w0(oy), L, W];
  if (q === 1) return [w0(ox), Math.round(oy), W, L];
  return [w0(ox), Math.round(oy) - L, W, L];
}
function dentroPoli(p, x, y) {
  let ins = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}

/* quadrados da área: [[i, j], …] (relativos à posição do item) */
export function celulas(m) {
  const R = m.R || 1, out = new Map(), add = (i, j) => out.set(i + ',' + j, [i, j]);
  const [ox, oy] = m.o || [0, 0];
  if (m.f === 'circulo' || m.f === 'explosao') {
    for (let i = Math.floor(ox) - R - 1; i <= ox + R; i++) for (let j = Math.floor(oy) - R - 1; j <= oy + R; j++)
      if (dist35(kk(i + 0.5 - ox), kk(j + 0.5 - oy)) <= R) add(i, j);
  } else if (m.f === 'emanacao') {
    const { x, y, n } = m.blk || { x: 0, y: 0, n: 1 };
    for (let i = x - R; i < x + n + R; i++) for (let j = y - R; j < y + n + R; j++) {
      const a = i < x ? x - i : i >= x + n ? i - (x + n - 1) : 0, b = j < y ? y - j : j >= y + n ? j - (y + n - 1) : 0;
      if (dist35(a, b) <= R) add(i, j);
    }
  } else if (m.f === 'quadrado' || m.f === 'retangulo') {
    const [x, y, w, h] = m.box || [0, 0, R, R];
    for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) add(i, j);
  } else if (m.f === 'cone') {
    const ux = Math.cos(rad(m.ang)), uy = Math.sin(rad(m.ang)), lim = Math.cos(rad((m.ab || 90) / 2)) - EPS;
    for (let i = Math.floor(ox) - R - 1; i <= ox + R; i++) for (let j = Math.floor(oy) - R - 1; j <= oy + R; j++) {
      const vx = i + 0.5 - ox, vy = j + 0.5 - oy, L = Math.hypot(vx, vy);
      if (L > EPS && (vx * ux + vy * uy) / L >= lim && dist35(kk(vx), kk(vy)) <= R) add(i, j);
    }
  } else if (m.f === 'reta') {
    const ux = Math.cos(rad(m.ang)), uy = Math.sin(rad(m.ang)), W = Math.max(1, m.W || 1), mx = Math.abs(ux) >= Math.abs(uy) - EPS;
    const [a0, b0] = mx ? [ox, oy] : [oy, ox], [ua, ub] = mx ? [ux, uy] : [uy, ux], sa = ua < 0 ? -1 : 1, r = ub / Math.abs(ua);
    for (let k = 0; k < 4 * R + 4; k++) {
      const ca = a0 + sa * (k + 0.5), jb = Math.floor(b0 + (k + 0.5) * r + EPS);
      if (dist35(kk(ca - a0), kk(jb + 0.5 - b0)) > R) break;
      const ia = Math.floor(ca);
      // largura par (Lufada de Vento, 3 m = 2 casas): a casa a mais vai para o lado indicado (lado −1 ou +1)
      const w0 = m.lado < 0 ? -Math.ceil((W - 1) / 2) : -Math.floor((W - 1) / 2);
      for (let w = w0; w < w0 + W; w++) mx ? add(ia, jb + w) : add(jb + w, ia);
    }
  } else if (m.f === 'livre' && m.pts && m.pts.length > 2) {
    const xs = m.pts.map(p => p[0]), ys = m.pts.map(p => p[1]);
    for (let i = Math.floor(Math.min(...xs)); i < Math.max(...xs); i++) for (let j = Math.floor(Math.min(...ys)); j < Math.max(...ys); j++)
      if (dentroPoli(m.pts, i + 0.5, j + 0.5)) add(i, j);
  }
  return [...out.values()];
}

/* contorno da união dos quadrados (com buracos), em unidades da cena (s = dpi) */
export function contornoCmd(cel, s) {
  const S = new Set(cel.map(([i, j]) => i + ',' + j)), tem = (i, j) => S.has(i + ',' + j), ed = new Map();
  const poe = (a, b, c, d) => { const k = a + ',' + b; if (!ed.has(k)) ed.set(k, []); ed.get(k).push([c, d]); };
  for (const [i, j] of cel) {
    if (!tem(i, j - 1)) poe(i, j, i + 1, j);
    if (!tem(i + 1, j)) poe(i + 1, j, i + 1, j + 1);
    if (!tem(i, j + 1)) poe(i + 1, j + 1, i, j + 1);
    if (!tem(i - 1, j)) poe(i, j + 1, i, j);
  }
  const cmd = [];
  for (const [k, l] of ed) while (l.length) {
    const [x0, y0] = k.split(',').map(Number), pts = [[x0, y0]];
    let [x, y] = l.pop();
    while (!(x === x0 && y === y0)) { pts.push([x, y]); const n = ed.get(x + ',' + y); if (!n || !n.length) break; [x, y] = n.pop(); }
    const q = pts.filter((p, i) => { const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length]; return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]); });
    q.forEach(([x, y], i) => cmd.push([i ? Command.LINE : Command.MOVE, x * s, y * s]));
    if (q.length) cmd.push([Command.CLOSE]);
  }
  return cmd;
}

/* ---------- área ⇄ item da cena ---------- */
export const coresArea = (m, corPadrao) => { const c1 = cor(m.el) || corPadrao || '#b48cff'; return [c1, cor(m.el2) || c1]; };
export const nomeArea = m => `${m.n || (m.terreno==='natural'?'Difícil natural':m.terreno==='dificil'?'Difícil mágico':'Área')} · ${rotuloForma(m.f, m.t, { l: m.W && m.W * (m.mc || 1.5), ab: m.ab && m.ab !== 90 ? m.ab : 0, box: m.box, mc: m.mc, L: m.L })}`;
const soma = (p, dx, dy) => p && [p[0] + dx, p[1] + dy];
/* espec em quadrados da cena (o, blk, box, pts absolutos) → {meta relativa, P (cruzamento, em quadrados)} */
export function relativa(e) {
  const ref = e.o || (e.box && e.box.slice(0, 2)) || (e.blk && [e.blk.x, e.blk.y]) || (e.pts && e.pts[0]) || [0, 0];
  const P = [Math.floor(ref[0] + EPS), Math.floor(ref[1] + EPS)], m = { ...e };
  if (e.o) m.o = soma(e.o, -P[0], -P[1]);
  if (e.box) m.box = [e.box[0] - P[0], e.box[1] - P[1], e.box[2], e.box[3]];
  if (e.blk) m.blk = { ...e.blk, x: e.blk.x - P[0], y: e.blk.y - P[1] };
  if (e.pts) m.pts = e.pts.map(p => soma(p, -P[0], -P[1]));
  return { m, P };
}
/* refaz o que depende do ângulo e do tamanho (depois de girar ou mudar o tamanho) */
export function recalcula(m) {
  const r = { ...m, R: m.f === 'livre' ? 0 : celulasDe(m.t, m.mc) };
  if ((r.f === 'reta' || r.f === 'cone' || r.f === 'retangulo') && r.blk) r.o = saida(r.blk, r.f === 'retangulo' ? Math.round((r.ang || 0) / 90) * 90 : r.ang);
  if (r.f === 'retangulo' && r.o && r.L != null) { r.L = r.R; r.box = caixaRet(r.o, r.ang, r.L, r.W || 2); }
  if (r.f === 'quadrado' && r.box) r.box = [r.box[0], r.box[1], r.R, r.R];
  return r;
}
export function constroiArea(m, P, dpi, corPadrao) {
  const [c1, c2] = coresArea(m, corPadrao), w = Math.max(2, dpi * 0.035);
  let b = buildPath().commands(contornoCmd(celulas(m), dpi)).fillRule('evenodd').position({ x: P[0] * dpi, y: P[1] * dpi })
    .fillColor(c1).fillOpacity(0.32).strokeColor(c2).strokeOpacity(0.95).strokeWidth(w).strokeDash(m.ate ? [w * 3, w * 2] : [])
    .layer('DRAWING').name(nomeArea(m)).metadata({ [AREA]: m });
  if (m.de && (m.f === 'emanacao' || m.pres === 'presa')) b = b.attachedTo(m.de).disableAttachmentBehavior(['ROTATION', 'SCALE']);
  return b.build();
}
/* item mexido pelo Owlbear (girado, esticado, solto fora do cruzamento): volta para a grade */
export function precisaAjuste(it, dpi) {
  const m = it.metadata && it.metadata[AREA]; if (!m) return false;
  const fora = v => Math.abs(v / dpi - Math.round(v / dpi)) > 0.01;
  return Math.abs(it.rotation || 0) > 0.01 || Math.abs((it.scale?.x ?? 1) - 1) > 0.01 || Math.abs((it.scale?.y ?? 1) - 1) > 0.01 || fora(it.position.x) || fora(it.position.y);
}
export function ajustaArea(x, dpi) {
  let m = { ...x.metadata[AREA] };
  const rot = x.rotation || 0, k = Math.max(Math.abs(x.scale?.x ?? 1), Math.abs(x.scale?.y ?? 1));
  if (Math.abs(rot) > 0.01) {
    if (m.f === 'reta') m.ang = ((m.ang || 0) + rot + 360) % 360;
    else if (m.f === 'cone') m.ang = ((Math.round(((m.ang || 0) + rot) / 45) * 45) % 360 + 360) % 360;
    else if (m.f === 'retangulo') {
      const q = Math.round(rot / 90); m.ang = ((m.ang || 0) + q * 90 + 360) % 360;
      if (!m.blk && m.box && q % 2) m.box = [m.box[0], m.box[1], m.box[3], m.box[2]];
    }
  }
  if (Math.abs(k - 1) > 0.01 && m.f !== 'livre') m.t = Math.max(m.mc || 1.5, Math.round(m.t * k / (m.mc || 1.5)) * (m.mc || 1.5));
  m = recalcula(m);
  x.rotation = 0; x.scale = { x: 1, y: 1 };
  x.position = { x: Math.round(x.position.x / dpi) * dpi, y: Math.round(x.position.y / dpi) * dpi };
  x.commands = contornoCmd(celulas(m), dpi); x.name = nomeArea(m); x.metadata = { ...x.metadata, [AREA]: m };
}
/* muda uma área já posta (aba Magias: girar, tamanho) */
export function mudaArea(x, dpi, f) {
  const m = recalcula(f({ ...x.metadata[AREA] }));
  x.commands = contornoCmd(celulas(m), dpi); x.name = nomeArea(m); x.metadata = { ...x.metadata, [AREA]: m };
}

/* quadrados ocupados por um token (em quadrados da cena) */
export function blocoToken(t, dpi) {
  const g = geoToken(t, dpi), n = Math.max(1, Math.round(2 * g.r / dpi));
  return { x: Math.round(g.cx / dpi - n / 2), y: Math.round(g.cy / dpi - n / 2), n };
}
/* quadrados da área na cena: Set "i,j" */
export function celulasCena(it, dpi) {
  const m = it.metadata[AREA], px = Math.round(it.position.x / dpi), py = Math.round(it.position.y / dpi);
  return new Set(celulas(m).map(([i, j]) => (i + px) + ',' + (j + py)));
}
export const tokenNaArea = (S, b) => { for (let i = b.x; i < b.x + b.n; i++) for (let j = b.y; j < b.y + b.n; j++) if (S.has(i + ',' + j)) return true; return false; };
/* o conjurador fica de fora da contagem em reta, cone, retângulo e emanação (a área sai dele) */
export const conjuradorFora = m => !['circulo', 'quadrado', 'explosao', 'livre'].includes(m.f);

/* aro nos tokens que estão na área: conjurador dourado, aliados verde, inimigos vermelho
   (lado pela ficha: personagem com jogador ou NPC); sem ficha, na cor da magia */
/* enfeite do elemento: um desenho pequeno em cada quadrado da área, tudo num caminho só por área
   (1 ou 2 itens, leve); some na qualidade "desempenho" junto com o nome */
const MOTIVO = {
  Fogo: { f: 1, cor: '#ff8a2c', o: 0.55, d: (x, y, s) => [[0, x, y - s * 0.32], [1, x + s * 0.16, y + s * 0.02], [1, x + s * 0.08, y + s * 0.2], [1, x - s * 0.08, y + s * 0.2], [1, x - s * 0.16, y + s * 0.02], [5]] },
  'Água': { cor: '#9fdcff', d: (x, y, s) => [[0, x - s * 0.28, y], [1, x - s * 0.14, y - s * 0.08], [1, x, y], [1, x + s * 0.14, y - s * 0.08], [1, x + s * 0.28, y]] },
  Ar: { cor: '#eafcff', d: (x, y, s) => [[0, x - s * 0.26, y - s * 0.1], [1, x + s * 0.18, y - s * 0.1], [0, x - s * 0.14, y + s * 0.1], [1, x + s * 0.26, y + s * 0.1]] },
  Eletricidade: { cor: '#e2d6ff', d: (x, y, s) => [[0, x + s * 0.06, y - s * 0.3], [1, x - s * 0.1, y + s * 0.02], [1, x + s * 0.08, y + s * 0.02], [1, x - s * 0.06, y + s * 0.3]] },
  Luz: { f: 1, cor: '#fff1b0', o: 0.7, d: (x, y, s) => [[0, x, y - s * 0.22], [1, x + s * 0.05, y - s * 0.05], [1, x + s * 0.22, y], [1, x + s * 0.05, y + s * 0.05], [1, x, y + s * 0.22], [1, x - s * 0.05, y + s * 0.05], [1, x - s * 0.22, y], [1, x - s * 0.05, y - s * 0.05], [5]] },
  Trevas: { f: 1, cor: '#12041c', o: 0.4, d: (x, y, s) => [[0, x - s * 0.5, y - s * 0.5], [1, x + s * 0.5, y - s * 0.5], [1, x + s * 0.5, y + s * 0.5], [1, x - s * 0.5, y + s * 0.5], [5]] },
  Terra: { f: 1, cor: '#c9a86a', o: 0.75, d: (x, y, s) => [[0, x - s * 0.12, y - s * 0.06], [1, x + s * 0.02, y - s * 0.16], [1, x + s * 0.16, y - s * 0.02], [1, x + s * 0.04, y + s * 0.14], [1, x - s * 0.14, y + s * 0.08], [5]] },
  'Criação': { f: 1, cor: '#ffd6ff', o: 0.8, d: (x, y, s) => [[0, x, y - s * 0.2], [1, x + s * 0.1, y], [1, x, y + s * 0.2], [1, x - s * 0.1, y], [5]] }
};
const CMD = [Command.MOVE, Command.LINE, 0, 0, 0, Command.CLOSE];
function enfeiteArea(out, it, m, S, dpi, z) {
  const els = [m.el, m.el2].filter((e, i, l) => e && MOTIVO[e] && l.indexOf(e) === i);
  els.forEach((el, k) => {
    const mo = MOTIVO[el], cmd = [];
    for (const c of S) {
      const [i, j] = c.split(',').map(Number);
      if (els.length > 1 && (i + j) % 2 !== k) continue;   // dois elementos: alternam como xadrez
      for (const p of mo.d((i + 0.5) * dpi, (j + 0.5) * dpi, dpi)) cmd.push(p[0] === 5 ? [Command.CLOSE] : [CMD[p[0]], p[1], p[2]]);
    }
    if (!cmd.length) return;
    const b = { tok: null, x: 0, y: 0, id: `Z:${it.id}:e${k}`, cmd, camada: 'DRAWING', z };
    out.push(mo.f ? { ...b, tipo: 'forma', cor: mo.cor, borda: mo.cor, bw: 0, opac: mo.o } : { ...b, tipo: 'linha', cor: mo.cor, w: Math.max(1.5, dpi * 0.035), dash: [] });
  });
}

export function planejaAreas(out, { itens, tokens, dpi, papel, fichas, enfeite = true }) {
  const porId = new Map(tokens.map(t => [t.id, t])), vis = t => t && (t.visible || papel === 'GM');
  const lado = t => { const f = fichas.get(t.id); return f ? (f.jog && f.jog.length ? 'pj' : 'npc') : null; };
  const blocos = tokens.filter(vis).map(t => [t, blocoToken(t, dpi), geoToken(t, dpi)]);
  const w = Math.max(2, dpi * 0.05), aros = new Map();
  for (const it of itens) {
    if (!it.visible && papel !== 'GM') continue;
    const m = it.metadata[AREA], S = celulasCena(it, dpi), [c1] = coresArea(m);
    const meu = m.de && porId.get(m.de) ? lado(porId.get(m.de)) : null;
    for (const [t, b, g] of blocos) {
      if (aros.has(t.id) || (m.de && t.id === m.de && conjuradorFora(m)) || !tokenNaArea(S, b)) continue;
      const ld = lado(t), tipo = t.id === m.de ? 'eu' : meu && ld ? (ld === meu ? 'al' : 'in') : '';
      aros.set(t.id, [{ eu: '#f4d77a', al: '#5cf08e', in: '#ff5a6a' }[tipo] || c1, g]);
    }
    if (!enfeite) continue;
    /* nome e quem está na área, em cima dela; enfeite do elemento por quadrado */
    const z = (it.zIndex || 0) + 1;
    enfeiteArea(out, it, m, S, dpi, z);
    let n = 0, al = 0, ini = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity;
    for (const c of S) { const [i, j] = c.split(',').map(Number); x0 = Math.min(x0, i); x1 = Math.max(x1, i + 1); y0 = Math.min(y0, j); }
    for (const [t, b] of blocos) {
      if ((m.de && t.id === m.de && conjuradorFora(m)) || !tokenNaArea(S, b)) continue;
      const ld = lado(t); n++;
      if (t.id !== m.de && meu && ld) { if (ld === meu) al++; else ini++; }
    }
    if (!isFinite(x0)) continue;
    const fs = Math.max(10, dpi * 0.26), cx = (x0 + x1) / 2 * dpi, ty = y0 * dpi - fs * 1.9;
    out.push({ tok: null, x: cx, y: ty, id: `Z:${it.id}:n`, tipo: 'texto', lado: 'c', txt: nomeArea(m), fs, w: fs * 18, px: 0, py: 0, cor: '#fff8ec', camada: 'DRAWING', z: z + 1 });
    const q = n ? `${n} na área${al || ini ? ' · ' + [al && al + ' aliado' + (al > 1 ? 's' : ''), ini && ini + ' inimigo' + (ini > 1 ? 's' : '')].filter(Boolean).join(', ') : ''}` : 'ninguém na área';
    out.push({ tok: null, x: cx, y: ty + fs * 1.1, id: `Z:${it.id}:q`, tipo: 'texto', lado: 'c', txt: q, fs: fs * 0.8, w: fs * 14, px: 0, py: 0, cor: n ? c1 : '#cfc6b8', camada: 'DRAWING', z: z + 1 });
  }
  for (const [id, [cr, g]] of aros)
    out.push({ tok: null, x: 0, y: 0, id: `Z>${id}`, tipo: 'forma', cmd: anel(g.r * 1.02, g.r * 1.02 + w * 1.6, 0, 360, 72).map(c => c.length > 1 ? [c[0], c[1] + g.cx, c[2] + g.cy] : c), cor: cr, borda: cr, bw: 0, opac: 0.85, z: 10 });
}
