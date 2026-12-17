/* Só 0 PV ou a condição Morrendo alteram a imagem do token. */
import { Command } from '@owlbear-rodeo/sdk';
import { hexRGB } from './aura.js';
import { naMorte } from './comum.js';
export { naMorte };

export const FERIDA_SKSL = `
uniform float time;
uniform vec2 size;
uniform float rin;     // raio do token / meia largura do efeito
uniform float opac;
uniform float qual;    // 1 = alta (com detalhes)
uniform vec3 cor;      // vermelho do sangue

float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * ruido(p); p = p * 2.1 + 5.3; a *= 0.5; } return v; }
/* corte (arranhão): segmento curvo afinando nas pontas */
float corte(vec2 q, vec2 a, vec2 b, float w) {
  vec2 pa = q - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  float lw = w * sin(h * 3.14159) + 0.0005;
  return smoothstep(lw, lw * 0.3, length(pa - ba * h));
}
/* mancha de sangue com respingos em volta */
float mancha(vec2 q, vec2 c, float r, float sd) {
  float e = length(q - c) / r + (fbm((q - c) * 7.0 + sd) - 0.5) * 0.9;
  float m = smoothstep(1.0, 0.85, e);
  for (int k = 0; k < 4; k++) {
    float fk = float(k), an = h1(sd + fk) * 6.2832, dd = r * (1.3 + h1(sd + fk + 9.0) * 0.9);
    m = max(m, smoothstep(r * 0.22, r * 0.12, length(q - c - vec2(cos(an), sin(an)) * dd)));
  }
  return m;
}

half4 main(float2 coord) {
  vec2 p = (coord / size) * 2.0 - 1.0;
  vec2 q = p / rin;                              // 1 = borda do token
  float d = length(q);
  vec2 dir = q / max(d, 0.001);
  float dentro = 1.0 - smoothstep(0.985, 1.0, d);
  float borda = fbm(dir * 2.4 + vec2(time * 0.15, 0.0)) * 0.22;
  float a = 0.0, esc = 0.0;
  vec3 c = cor;

    /* morrendo: token escurecido, batida do coração cada vez mais fraca, alma subindo e aro por fora */
    float per = 1.6, tt = fract(time / per);
    float b = exp(-pow((tt - 0.08) / 0.045, 2.0)) + 0.65 * exp(-pow((tt - 0.26) / 0.05, 2.0));
    esc = 0.5 + 0.12 * b;
    a = smoothstep(0.3 + borda, 1.02, d) * (0.45 + 0.4 * b);
    c = cor * 0.75;
    float alma = 0.0;
    if (qual > 0.5) {
      for (int k = 0; k < 5; k++) {
        float fk = float(k), vida = fract(time * 0.12 + h1(fk));
        float x = (h1(fk + 3.0) - 0.5) * 1.1 + sin(vida * 6.0 + fk) * 0.12;
        float y = 0.6 - vida * 1.9;
        vec2 e = (q - vec2(x, y)) * vec2(1.0, 0.45);
        float fio = smoothstep(0.03, 0.0, abs(q.x - x - sin(q.y * 8.0 + time) * 0.03)) * smoothstep(y - 0.02, y + 0.35, q.y) * smoothstep(y + 0.6, y + 0.3, q.y);
        alma += (smoothstep(0.11, 0.0, length(e)) + fio * 0.5) * sin(vida * 3.14159) * 0.45;
      }
      a = max(a, mancha(q, vec2(0.15, 0.55), 0.2, 11.0) * 0.65);
    }
    /* aro por fora do token */
    float aro = exp(-pow((d - 1.04 - 0.05 * b) / (0.035 + 0.04 * b), 2.0)) * (0.55 + 0.45 * b) * 1.4;
    float fora = exp(-pow(max(0.0, d - 1.0) / (0.08 + 0.14 * b), 2.0)) * step(1.0, d) * 0.45 * b;
    float o = min(1.0, max(aro, fora)) * opac;
    vec3 ca = mix(cor, vec3(1.0, 0.45, 0.45), aro * 0.5);
    if (d >= 1.0) return half4(half3(ca * o), half(o));
    /* a alma: branca azulada, por cima de tudo */
    float al = alma * dentro * opac;
    a *= dentro * opac; esc *= dentro * opac;
    float A = a + esc * (1.0 - a);
    vec3 col = c * a;
    col = col * (1.0 - al) + vec3(0.85, 0.9, 1.0) * al;
    A = A * (1.0 - al) + al;
    return half4(half3(col), half(A));
}
`;

/* salvaguardas contra a morte: 3 sucessos (estável) ou 3 falhas (morto); com 0 PV ou Morrendo */
export const MORTE_PADRAO = () => ({ s: 0, f: 0 });
/* d20: 20 = volta com 1 PV; 1 = duas falhas; 10 ou mais = sucesso; senão falha */
export function rolaMorte(f, d) {
  const m = { ...MORTE_PADRAO(), ...(f.morte || {}) };
  if (d === 20) return { r: { pv: Math.max(1, f.pv), morte: null, cond: (f.cond || []).filter(c => c.id !== 'morrendo') }, txt: 'natural 20: volta com 1 PV!' };
  if (d >= 10) m.s = Math.min(3, m.s + 1); else m.f = Math.min(3, m.f + (d === 1 ? 2 : 1));
  const fim = m.f >= 3 ? ' · morreu' : m.s >= 3 ? ' · estável' : '';
  return { r: { morte: m }, txt: `${d}: ${d >= 10 ? 'sucesso' : d === 1 ? 'duas falhas' : 'falha'} (${m.s}✓ ${m.f}✗)${fim}` };
}
export function planejaMorte(out, t, f, g, C) {
  if (!naMorte(f)) return;
  const m = { ...MORTE_PADRAO(), ...(f.morte || {}) }, r = g.r, rc = r * 0.085 * (C.texto || 1), passo = rc * 2.5, y0 = r * 0.42;
  const base = { tok: t.id, x: g.cx, y: g.cy };
  const circ = (rr, x, y) => Array.from({ length: 20 }, (_, i) => [i ? Command.LINE : Command.MOVE, x + rr * Math.cos(i * Math.PI / 10), y + rr * Math.sin(i * Math.PI / 10)]).concat([[Command.CLOSE]]);
  out.push({ ...base, id: `${t.id}:mt:f`, tipo: 'forma', cmd: caixa(-passo * 3.3, y0 - rc * 1.6, passo * 6.6, rc * 3.2), cor: '#0c0608', borda: '#d8b25a', bw: Math.max(1, r * 0.012), opac: 0.8, z: 5 });
  for (let i = 0; i < 3; i++) {
    const xs = -passo * (2.9 - i), xf = passo * (0.9 + i);
    out.push({ ...base, id: `${t.id}:mt:s${i}`, tipo: 'forma', cmd: circ(rc, xs, y0), cor: i < m.s ? '#3fcf6e' : '#1a2a1e', borda: '#3fcf6e', bw: Math.max(1, r * 0.012), opac: 0.95, z: 6 });
    out.push({ ...base, id: `${t.id}:mt:f${i}`, tipo: 'forma', cmd: circ(rc, xf, y0), cor: i < m.f ? '#e0303f' : '#2a1216', borda: '#e0303f', bw: Math.max(1, r * 0.012), opac: 0.95, z: 6 });
  }
  if (m.f >= 3 || m.s >= 3) out.push({ ...base, id: `${t.id}:mt:n`, tipo: 'texto', txt: m.f >= 3 ? 'MORTO' : 'ESTÁVEL', w:r*1.6*(C.texto||1), fs: r * 0.15 * (C.texto || 1), lado: 'c', px: 0, py: y0 - rc * 3.4, cor: m.f >= 3 ? '#ff6a76' : '#7af0a0', z: 6 });
}
const caixa = (x, y, w, h) => [[Command.MOVE, x, y], [Command.LINE, x + w, y], [Command.LINE, x + w, y + h], [Command.LINE, x, y + h], [Command.CLOSE]];

export function planejaFerida(out, t, f, g, C, anel) {
  if (C.ferida === false) return;
  if (!naMorte(f)) return;
  if (C.qual === 'desempenho') {
    const cmd = anel(g.r * 0.92, g.r * 1.06, 0, 360, 72).map(c => c.length > 1 ? [c[0], c[1] + g.cx, c[2] + g.cy] : c);
    out.push({ tok: t.id, x: 0, y: 0, id: `${t.id}:ferp`, tipo: 'forma', cmd, cor: '#a3121f', borda: '#a3121f', bw: 0, opac: 0.6, z: 0 });
    return;
  }
  const R = g.r * 1.3, [x, y, z] = hexRGB('#b0101e');
  out.push({ tok: t.id, x: g.cx - R, y: g.cy - R, id: `${t.id}:ferida`, tipo: 'aura', sksl: 'ferida', w: 2 * R, z: 0,
    uni: [['rin', g.r / R], ['opac', 1], ['qual', C.qual === 'alta' ? 1 : 0], ['cor', { x, y, z }]].map(([name, value]) => ({ name, value })) });
}
