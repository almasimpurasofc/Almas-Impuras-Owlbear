/* 0.7.3 — Efeito de ferimento: sobre o token, conforme a vida que resta.
   Níveis (não são regra do livro, só leitura visual; ajuste em LIMITES):
     1 ferido        PV ≤ 50% do máximo  → borda avermelhada respirando e respingos
     2 muito ferido  PV ≤ 25%            → borda forte pulsando, sangue escorrendo do alto
     3 morrendo      PV 0 ou a condição Morrendo → token escurecido e aro batendo como coração
   Item local (efeito SkSL do Owlbear, camada ATTACHMENT, preso ao token). Qualidade: alta = completo,
   equilibrado = sem os detalhes (respingos/escorridos), desempenho = aro parado (PATH). */
import { Command } from '@owlbear-rodeo/sdk';
import { hexRGB } from './aura.js';
import { naMorte } from './comum.js';
export { naMorte };

export const LIMITES = { ferido: 0.5, muito: 0.25 };
export const NIVEIS = ['', 'Ferido', 'Muito ferido', 'Morrendo'];

export function nivelFerida(f) {
  if ((f.cond || []).some(c => c.id === 'morrendo')) return 3;
  if (f.semPv || !(f.pvm > 0)) return 0;
  const fr = (Number(f.pv) || 0) / f.pvm;
  return fr <= 0 ? 3 : fr <= LIMITES.muito ? 2 : fr <= LIMITES.ferido ? 1 : 0;
}

export const FERIDA_SKSL = `
uniform float time;
uniform vec2 size;
uniform float nivel;   // 1 ferido, 2 muito ferido, 3 morrendo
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
  float a = 0.0, esc = 0.0, brilho = 0.0;
  vec3 c = cor;

  if (nivel < 1.5) {
    /* ferido: vinheta respirando, mancha e um arranhão */
    float resp = 0.8 + 0.2 * sin(time * 1.7);
    a = smoothstep(0.6 + borda, 1.02, d) * 0.5 * resp;
    if (qual > 0.5) {
      a = max(a, mancha(q, vec2(0.52, 0.42), 0.13, 3.0) * 0.75);
      a = max(a, mancha(q, vec2(-0.6, -0.25), 0.09, 7.0) * 0.7);
      float ar = corte(q, vec2(-0.55, 0.62), vec2(0.15, 0.08), 0.045);
      a = max(a, ar * 0.7); esc = max(esc, ar * 0.4);
    }
  } else if (nivel < 2.5) {
    /* muito ferido: vinheta pulsando com o coração, veias vindo da borda, três arranhões, sangue escorrendo */
    float tt = fract(time / 0.9);
    float bat = exp(-pow((tt - 0.1) / 0.06, 2.0)) + 0.6 * exp(-pow((tt - 0.3) / 0.07, 2.0));
    a = smoothstep(0.38 + borda, 1.02, d) * (0.55 + 0.25 * bat);
    if (qual > 0.5) {
      float ve = fbm(dir * 3.0 + q * 2.0);
      float veia = smoothstep(0.03, 0.0, abs(ve - 0.5)) * smoothstep(0.45, 0.95, d);
      a = max(a, veia * (0.55 + 0.4 * bat));
      for (int k = 0; k < 3; k++) {
        float fk = float(k);
        float ar = corte(q, vec2(-0.5 + fk * 0.22, 0.7 - fk * 0.05), vec2(0.15 + fk * 0.22, -0.15 - fk * 0.05), 0.05);
        a = max(a, ar * 0.85); esc = max(esc, ar * 0.5);
      }
      for (int k = 0; k < 7; k++) {
        float fk = float(k);
        float x0 = -0.7 + fk * 0.23 + (h1(fk) - 0.5) * 0.1;
        float w = 0.03 + h1(fk + 5.0) * 0.03;
        float topo = -sqrt(max(0.0, 1.0 - x0 * x0)) + 0.02;
        float ciclo = time * (0.08 + h1(fk + 2.0) * 0.06) + h1(fk + 7.0);
        float len = 0.25 + 0.55 * smoothstep(0.0, 0.8, fract(ciclo));
        float fy = (q.y - topo) / len;
        float onda = sin(q.y * 12.0 + fk) * 0.012;
        float lx = abs(q.x - x0 - onda) / (w * (1.0 - 0.55 * clamp(fy, 0.0, 1.0)));
        float gota = step(0.0, fy) * (1.0 - smoothstep(0.95, 1.0, fy)) * (1.0 - smoothstep(0.7, 1.0, lx));
        float ponta = 1.0 - smoothstep(0.8, 1.0, length(vec2((q.x - x0 - onda) / (w * 1.3), (q.y - topo - len) / (w * 1.5))));
        /* gota que se solta e cai */
        float fc = fract(ciclo), cai = smoothstep(0.8, 1.0, fc);
        float solta = (1.0 - smoothstep(0.8, 1.0, length(vec2((q.x - x0) / w, (q.y - topo - len - cai * 0.5) / (w * 1.4))))) * step(0.8, fc) * (1.0 - cai);
        float g = max(max(gota, ponta), solta);
        a = max(a, g * 0.9);
        brilho = max(brilho, g * smoothstep(0.5, 0.0, abs(q.x - x0 - onda + w * 0.35) / w) * 0.35);
      }
    }
    c = cor * 0.9;
  } else {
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
  a *= dentro * opac;
  esc *= dentro * opac;
  brilho *= dentro * opac;
  float al = a + esc * (1.0 - a);
  vec3 col = c * a * (1.0 - esc * 0.5) + vec3(1.0, 0.6, 0.6) * brilho;
  return half4(half3(col), half(al));
}
`;

/* pouca mana: 1 = PM ≤ 25% (faíscas azuis se apagando do lado da mana), 2 = PM 0 (aro azul falhando) */
export function nivelMana(f) {
  if (!(f.pmm > 0)) return 0;
  const fr = (Number(f.pm) || 0) / f.pmm;
  return fr <= 0 ? 2 : fr <= LIMITES.muito ? 1 : 0;
}

export const MANA_SKSL = `
uniform float time;
uniform vec2 size;
uniform float nivel;   // 1 pouca, 2 sem mana
uniform float rin;
uniform float opac;
uniform float qual;
uniform vec3 cor;

float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 3; i++) { v += a * ruido(p); p = p * 2.1 + 5.3; a *= 0.5; } return v; }

half4 main(float2 coord) {
  vec2 p = (coord / size) * 2.0 - 1.0;
  vec2 q = p / rin;
  float d = length(q);
  vec2 dir = q / max(d, 0.001);
  float ang = atan(q.y, q.x);
  float lado = smoothstep(-0.3, 0.3, dir.x);       // do lado direito (onde fica a barra de mana)
  float a = 0.0, b = 0.0;                          // b = mistura para o branco (brilho)
  vec3 c = cor;
  if (nivel < 1.5) {
    /* pouca mana: aro em cacos que piscam e se soltam, faíscas virando fumaça azul */
    float n = 26.0, s = (ang / 6.2832 + 0.5) * n, id = floor(s), fs = fract(s);
    float pis = step(0.25, ruido(vec2(id * 3.1, time * 2.2)));
    float caco = smoothstep(0.05, 0.15, fs) * smoothstep(0.95, 0.85, fs) * pis;
    float rr = 1.06 + 0.015 * sin(id * 2.0 + time * 3.0);
    float aro = smoothstep(0.045, 0.02, abs(d - rr)) * caco;
    float halo = exp(-pow((d - 1.06) / 0.09, 2.0)) * 0.35 * (0.6 + 0.4 * ruido(vec2(time * 3.0, 1.0)));
    a = (aro * 0.9 + halo) * lado; b = aro * 0.5;
    if (qual > 0.5) {
      for (int k = 0; k < 9; k++) {
        float fk = float(k), per = 0.45 + 0.3 * h1(fk);
        float cic = time * per + h1(fk + 4.0), vida = fract(cic);
        float an = (h1(fk + 11.0 + floor(cic)) - 0.5) * 2.4;
        vec2 cc = vec2(cos(an), sin(an)) * (1.06 + vida * 0.28) + vec2(0.0, -vida * 0.12);
        float l = length(q - cc), rs = 0.05 * (1.0 - vida * 0.5);
        float nuc = smoothstep(rs, rs * 0.2, l), gl = exp(-pow(l / (rs * 2.5), 2.0)) * 0.7;
        float vivo = (1.0 - vida) * step(vida, 0.6);
        float fum = smoothstep(0.6, 0.75, vida) * (1.0 - vida) * fbm(q * 9.0 + fk) * exp(-pow(l / 0.1, 2.0)) * 1.5;
        a = max(a, (max(nuc, gl) * vivo + fum) * lado);
        b = max(b, nuc * vivo);
      }
      float nev = fbm(dir * 3.0 + vec2(0.0, -time * 0.5)) * smoothstep(1.32, 1.0, d) * step(1.0, d) * 0.25 * lado;
      a = max(a, nev);
    }
  } else {
    /* sem mana: aro rachado e apagado, falha como lâmpada, uma faísca às vezes, fumaça cinza */
    float fal = step(0.55, ruido(vec2(time * 6.0, 3.0))) * 0.5 + 0.5;
    float racha = smoothstep(0.25, 0.32, ruido(dir * 3.5 + vec2(0.0, time * 0.3)));
    float aro = exp(-pow((d - 1.05) / 0.045, 2.0)) * racha + exp(-pow((d - 1.05) / 0.12, 2.0)) * 0.25;
    float ultimo = exp(-pow((d - 1.05) / 0.08, 2.0)) * smoothstep(0.92, 1.0, ruido(vec2(time * 1.5, 7.0))) * 0.8;
    c = mix(cor, vec3(0.55, 0.6, 0.72), 0.45);
    a = (aro * 0.95 * fal + ultimo) * lado; b = ultimo * 0.6;
    if (qual > 0.5) {
      float fum = fbm(vec2(dir.x * 3.0, d * 3.0 - time * 0.4) + dir * 2.0);
      a = max(a, smoothstep(0.5, 0.8, fum) * smoothstep(1.35, 1.05, d) * step(1.0, d) * 0.3 * lado);
      for (int k = 0; k < 3; k++) {          // estalos: faíscas que somem rápido
        float fk = float(k), tq = floor(time * 1.3 + h1(fk) * 5.0);
        float vivo = step(0.55, h1(tq + fk * 7.0));
        float vida = fract(time * 1.3 + h1(fk) * 5.0);
        float an = (h1(tq * 2.0 + fk) - 0.5) * 2.2;
        vec2 cc = vec2(cos(an), sin(an)) * (1.05 + vida * 0.15);
        float l = length(q - cc);
        float f = smoothstep(0.035, 0.0, l) * (1.0 - vida) * vivo * step(vida, 0.35);
        a = max(a, f); b = max(b, f);
      }
    }
  }
  a *= opac;
  vec3 col = mix(c, vec3(0.9, 0.96, 1.0), clamp(b, 0.0, 1.0));
  return half4(half3(col * a), half(a));
}
`;

export function planejaMana(out, t, f, g, C) {
  if (C.ferida === false || C.qual === 'desempenho') return;
  const n = nivelMana(f);
  if (!n) return;
  const R = g.r * 1.35, [x, y, z] = hexRGB('#5aa0ff');
  out.push({ tok: t.id, x: g.cx - R, y: g.cy - R, id: `${t.id}:mana`, tipo: 'aura', sksl: 'mana', w: 2 * R, z: 0, nivel: n,
    uni: [['nivel', n], ['rin', g.r / R], ['opac', 1], ['qual', C.qual === 'alta' ? 1 : 0], ['cor', { x, y, z }]].map(([name, value]) => ({ name, value })) });
}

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
  if (m.f >= 3 || m.s >= 3) out.push({ ...base, id: `${t.id}:mt:n`, tipo: 'texto', txt: m.f >= 3 ? 'MORTO' : 'ESTÁVEL', fs: r * 0.15 * (C.texto || 1), lado: 'c', px: 0, py: y0 - rc * 3.4, cor: m.f >= 3 ? '#ff6a76' : '#7af0a0', z: 6 });
}
const caixa = (x, y, w, h) => [[Command.MOVE, x, y], [Command.LINE, x + w, y], [Command.LINE, x + w, y + h], [Command.LINE, x, y + h], [Command.CLOSE]];

export function planejaFerida(out, t, f, g, C, anel) {
  if (C.ferida === false) return;
  const n = nivelFerida(f);
  if (!n) return;
  if (C.qual === 'desempenho') {
    const cmd = anel(g.r * 0.92, g.r * (n === 3 ? 1.06 : 1), 0, 360, 72).map(c => c.length > 1 ? [c[0], c[1] + g.cx, c[2] + g.cy] : c);
    out.push({ tok: t.id, x: 0, y: 0, id: `${t.id}:ferp`, tipo: 'forma', cmd, cor: '#a3121f', borda: '#a3121f', bw: 0, opac: [0, 0.25, 0.45, 0.6][n], z: 0 });
    return;
  }
  const R = g.r * 1.3, [x, y, z] = hexRGB('#b0101e');
  out.push({ tok: t.id, x: g.cx - R, y: g.cy - R, id: `${t.id}:ferida`, tipo: 'aura', sksl: 'ferida', w: 2 * R, z: 0, nivel: n,
    uni: [['nivel', n], ['rin', g.r / R], ['opac', 1], ['qual', C.qual === 'alta' ? 1 : 0], ['cor', { x, y, z }]].map(([name, value]) => ({ name, value })) });
}
