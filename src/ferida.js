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

half4 main(float2 coord) {
  vec2 p = (coord / size) * 2.0 - 1.0;          // -1..1 no quadrado do efeito
  vec2 q = p / rin;                              // 1 = borda do token
  float d = length(q);
  float a = 0.0;                                 // opacidade do vermelho
  float esc = 0.0;                               // escurecimento (preto)
  vec3 c = cor;
  float dentro = 1.0 - smoothstep(0.985, 1.0, d);
  vec2 dir = q / max(d, 0.001);
  float borda = ruido(dir * 2.2 + vec2(time * 0.25, 0.0)) * 0.18;  // borda irregular da vinheta

  if (nivel < 1.5) {
    float resp = 0.82 + 0.18 * sin(time * 1.6);
    a = smoothstep(0.62 + borda, 1.0, d) * 0.42 * resp;
    if (qual > 0.5) {                            // respingos fixos perto da borda
      for (int k = 0; k < 5; k++) {
        float fk = float(k);
        float an = h1(fk + 3.0) * 6.2832, rr = 0.66 + h1(fk + 9.0) * 0.22;
        vec2 cc = vec2(cos(an), sin(an)) * rr;
        float rs = 0.07 + h1(fk + 17.0) * 0.06;
        float e = length(q - cc) / rs + ruido(q * 9.0 + fk) * 0.6;
        a = max(a, (1.0 - smoothstep(0.75, 1.0, e)) * 0.62);
      }
    }
  } else if (nivel < 2.5) {
    float bat = 0.7 + 0.3 * pow(0.5 + 0.5 * sin(time * 4.0), 2.0);
    a = smoothstep(0.42 + borda, 1.0, d) * 0.66 * bat;
    if (qual > 0.5) {                            // escorridos descendo do alto
      for (int k = 0; k < 6; k++) {
        float fk = float(k);
        float x0 = -0.62 + fk * 0.25 + (h1(fk) - 0.5) * 0.12;
        float w = 0.035 + h1(fk + 5.0) * 0.03;
        float topo = -sqrt(max(0.0, 1.0 - x0 * x0));
        float len = 0.35 + 0.5 * fract(time * (0.06 + h1(fk + 2.0) * 0.05) + h1(fk + 7.0));
        float fy = (q.y - topo) / len;
        float lx = abs(q.x - x0) / (w * (1.0 - 0.5 * clamp(fy, 0.0, 1.0)));
        float gota = step(0.0, fy) * (1.0 - smoothstep(0.92, 1.0, fy)) * (1.0 - smoothstep(0.7, 1.0, lx));
        float ponta = 1.0 - smoothstep(0.8, 1.0, length(vec2((q.x - x0) / (w * 1.25), (q.y - topo - len) / (w * 1.4))));
        a = max(a, max(gota, ponta) * 0.78);
      }
    }
    c = cor * 0.85;
  } else {
    /* batida dupla (tum-tum) a cada 1,3 s */
    float t = fract(time / 1.3);
    float b = exp(-pow((t - 0.08) / 0.045, 2.0)) + 0.7 * exp(-pow((t - 0.27) / 0.05, 2.0));
    esc = 0.42 + 0.1 * b;
    a = smoothstep(0.35 + borda, 1.0, d) * (0.5 + 0.35 * b);
    c = cor * 0.7;
    /* aro por fora do token */
    float aro = exp(-pow((d - 1.04 - 0.05 * b) / (0.035 + 0.04 * b), 2.0)) * (0.55 + 0.45 * b) * 1.4;
    float fora = exp(-pow(max(0.0, d - 1.0) / (0.08 + 0.12 * b), 2.0)) * step(1.0, d) * 0.4 * b;
    float o = min(1.0, max(aro, fora)) * opac;
    vec3 ca = mix(cor, vec3(1.0, 0.45, 0.45), aro * 0.5);
    if (d >= 1.0) return half4(half3(ca * o), half(o));
  }
  a *= dentro * opac;
  esc *= dentro * opac;
  /* preto por baixo, vermelho por cima (pré-multiplicado) */
  float al = a + esc * (1.0 - a);
  return half4(half3(c * a), half(al));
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

half4 main(float2 coord) {
  vec2 p = (coord / size) * 2.0 - 1.0;
  vec2 q = p / rin;
  float d = length(q);
  vec2 dir = q / max(d, 0.001);
  float lado = smoothstep(-0.25, 0.35, dir.x);     // do lado direito (onde fica a barra de mana)
  float a = 0.0;
  vec3 c = cor;
  if (nivel < 1.5) {
    /* brilho fraco piscando na borda */
    float pis = 0.55 + 0.45 * ruido(vec2(time * 3.0, 1.0));
    a = exp(-pow((d - 1.04) / 0.07, 2.0)) * 0.7 * pis * lado;
    if (qual > 0.5) {
      for (int k = 0; k < 7; k++) {         // faíscas saindo e se apagando
        float fk = float(k);
        float vida = fract(time * (0.35 + h1(fk) * 0.25) + h1(fk + 4.0));
        float an = (h1(fk + 11.0 + floor(time * (0.35 + h1(fk) * 0.25) + h1(fk + 4.0))) - 0.5) * 2.0;
        vec2 cc = vec2(cos(an), sin(an)) * (1.0 + vida * 0.22);
        cc.y -= vida * 0.1;
        float rs = 0.07 * (1.0 - vida * 0.6);
        float l = length(q - cc);
        float e = max(1.0 - smoothstep(0.0, rs, l), 0.5 * exp(-pow(l / (rs * 2.2), 2.0)));
        a = max(a, e * (1.0 - vida) * lado);
      }
    }
  } else {
    /* sem mana: aro azul apagado, falhando como lâmpada */
    float fal = step(0.62, ruido(vec2(time * 7.0, 3.0))) * 0.8 + 0.2;
    float corte = step(0.35, ruido(dir * 3.0 + vec2(0.0, time * 0.4)));
    a = exp(-pow((d - 1.04) / 0.05, 2.0)) * 0.85 * fal * corte * lado;
    c = mix(cor, vec3(0.45, 0.5, 0.6), 0.5);
  }
  a *= opac;
  return half4(half3(c * a), half(a));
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
