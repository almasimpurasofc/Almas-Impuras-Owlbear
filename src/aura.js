/* Etapa 4 — Surto Elemental: aura animada ao redor do token (efeito SkSL do Owlbear, item local).
   Livro: "Como uma Ação Padrão, você entra em um Surto Elemental por um número de rodadas igual a
   3 + seu modificador de Inteligência" (+2 em Jogadas de Ataque Mágico e +1 na CD enquanto durar).
   Ficha: f.surto = {el: [elemento, segundo?], r: rodadas (0 = sem contar), t0}; sem f.surto = desligado.
   O shader recebe time e size do Owlbear e os uniformes abaixo; o centro do token fica vazio
   (a aura não esconde o personagem). Qualidade: alta = completo, equilibrado = menos camadas,
   desempenho = anel parado (PATH). */

/* identidade de cada mana: [id no shader, cor principal, cor de brilho] */
export const AURA_EL = {
  'Fogo': [0, '#d8301a', '#ffd25a'],
  'Água': [1, '#2f9bff', '#bff0ff'],
  'Terra': [2, '#b07a3c', '#e8c890'],
  'Ar': [3, '#9fe8e0', '#ffffff'],
  'Eletricidade': [4, '#8f7bff', '#e6e0ff'],
  'Luz': [5, '#ffd76a', '#fffbe6'],
  'Trevas': [6, '#6a2bb0', '#1a0630'],
  'Criação': [7, '#ff8ad8', '#e8fff8']
};
export const hexRGB = h => { const n = parseInt(String(h).replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

/* tamanho do efeito: a aura vai de r0 (borda do token) até r0 * (1 + alcance) */
export const AURA_SKSL = `
uniform float time;
uniform vec2 size;
uniform float el1;      // elemento principal (0..7)
uniform float el2;      // segundo elemento (-1 = nenhum)
uniform vec3 a1;        // cor principal do 1º
uniform vec3 b1;        // brilho do 1º
uniform vec3 a2;
uniform vec3 b2;
uniform float rin;      // raio do token / meia largura do efeito (0..1)
uniform float inten;    // intensidade (0..2)
uniform float vel;      // velocidade (0..3)
uniform float opac;     // opacidade (0..1)
uniform float qual;     // 1 = alta, 0 = equilibrado
uniform float ativ;     // ativação: 0 → 1 ao ligar, 1 → 0 ao encerrar

float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.5 * ruido(p); p = p * 2.03 + 7.1; v += 0.25 * ruido(p);
  if (qual > 0.5) { p = p * 2.01 + 3.7; v += 0.125 * ruido(p); }
  return v;
}

/* padrão de um elemento: devolve (intensidade, mistura cor→brilho) em coordenadas polares
   r (0 = centro, 1 = borda do efeito), a (ângulo, -pi..pi), u = r além do token (0..1) */
vec2 padrao(float e, float r, float a, float u, float t) {
  float s = a / 6.2831853 + 0.5;
  if (e < 0.5) {            // Fogo: línguas de chama subindo da borda, brasas
    float ch = fbm(vec2(s * 12.0, u * 2.2 - t * 1.6)) + 0.35 * ruido(vec2(s * 40.0, t * 2.0));
    float f = smoothstep(0.25, 0.85, ch * (1.45 - u * 1.25)) * 1.2;
    float br = step(0.985, h21(floor(vec2(s * 60.0, u * 14.0 - t * 3.0)))) * (1.0 - u);
    return vec2(f * (0.75 + 0.35 * ruido(vec2(s * 60.0, u * 8.0 - t * 4.0))) + br, clamp(1.0 - u * 1.8, 0.0, 1.0) * f + br);
  }
  if (e < 1.5) {            // Água: correntes circulares e ondulações
    float c = sin((s + t * 0.12) * 6.2831853 * 3.0 + u * 9.0 + fbm(vec2(s * 8.0, t * 0.4)) * 4.0);
    float o = 0.5 + 0.5 * sin(u * 26.0 - t * 3.0);
    float f = smoothstep(0.35, 1.0, c) * 0.7 + o * 0.35 * (1.0 - u);
    float g = step(0.992, h21(floor(vec2(s * 80.0 + t, u * 20.0))));
    return vec2(f * (1.0 - u * 0.7) + g, o * 0.5 + g);
  }
  if (e < 2.5) {            // Terra: fragmentos de rocha girando, poeira, fissuras
    vec2 q = vec2((s + t * 0.03) * 22.0, u * 5.0);
    vec2 ci = floor(q), cf = fract(q) - 0.5;
    float k = h21(ci), pedra = step(0.62, k) * smoothstep(0.32, 0.18, max(abs(cf.x), abs(cf.y)) + k * 0.06);
    float po = fbm(vec2(s * 10.0 - t * 0.2, u * 4.0)) * (1.0 - u) * 0.55;
    float fi = smoothstep(0.03, 0.0, abs(fbm(vec2(s * 30.0, 1.7)) - 0.5)) * smoothstep(0.35, 0.0, u);
    return vec2(pedra + po + fi, pedra * 0.3 + fi);
  }
  if (e < 3.5) {            // Ar: espirais de vento
    float sp = sin((s * 4.0 + u * 2.2 - t * 0.5) * 6.2831853);
    float f = smoothstep(0.6, 1.0, sp) * (0.4 + fbm(vec2(s * 12.0 - t, u * 3.0)));
    return vec2(f * (1.1 - u), f);
  }
  if (e < 4.5) {            // Eletricidade: descargas e faíscas
    float lin = abs(fbm(vec2(s * 18.0, floor(t * 7.0) * 0.37 + u * 2.0)) - 0.5);
    float lin2 = abs(fbm(vec2(s * 9.0 + 3.1, floor(t * 5.0) * 0.53 + u * 3.0)) - 0.5);
    float raio = (smoothstep(0.045, 0.0, lin) + smoothstep(0.03, 0.0, lin2) * 0.8) * step(0.3, ruido(vec2(s * 5.0, floor(t * 7.0))));
    raio += smoothstep(0.3, 0.0, u) * 0.25 * (0.5 + 0.5 * sin(t * 20.0 + s * 40.0));
    float fa = step(0.99, h21(floor(vec2(s * 90.0, u * 25.0) + floor(t * 12.0))));
    return vec2((raio + fa) * (1.2 - u), raio + fa);
  }
  if (e < 5.5) {            // Luz: raios luminosos e partículas douradas
    float ra = pow(0.5 + 0.5 * sin(s * 6.2831853 * 12.0 + sin(t * 0.7) * 2.0), 6.0) * (1.0 - u);
    float pa = step(0.985, h21(floor(vec2(s * 70.0, u * 18.0 - t * 1.2))));
    return vec2(ra * 0.9 + pa + (1.0 - u) * 0.25, ra * 0.5 + pa);
  }
  if (e < 6.5) {            // Trevas: fumaça sombria e partículas obscuras
    float fu = fbm(vec2(s * 9.0 + t * 0.05, u * 3.0 - t * 0.35));
    float f = smoothstep(0.3, 0.8, fu) * (1.15 - u);
    float pa = step(0.988, h21(floor(vec2(s * 60.0, u * 16.0 - t * 0.8))));
    return vec2(f + pa * 0.8, pa);
  }
  // Criação: fragmentos cristalinos e formas mágicas
  vec2 q = vec2((s - t * 0.04) * 16.0, u * 4.0);
  vec2 ci = floor(q), cf = fract(q) - 0.5;
  float k = h21(ci);
  float cri = step(0.6, k) * smoothstep(0.3, 0.2, abs(cf.x) + abs(cf.y) * 0.6);
  float bri = 0.5 + 0.5 * sin(t * 3.0 + k * 20.0);
  return vec2(cri * (0.6 + bri * 0.6) + (1.0 - u) * 0.15, cri * bri);
}

half4 main(float2 coord) {
  vec2 p = coord / size * 2.0 - 1.0;          // -1..1, centro do token
  float r = length(p);
  if (r > 1.0 || r < rin * 0.9) return half4(0);
  float t = time * vel, a = atan(p.y, p.x);
  float u = clamp((r - rin) / max(0.001, 1.0 - rin), 0.0, 1.0);
  /* ativação: a aura nasce da borda e se espalha; ao encerrar, recolhe */
  float lim = mix(0.0, 1.0, ativ);
  float corte = smoothstep(lim, lim - 0.12, u);
  vec2 v1 = padrao(el1, r, a, u, t);
  vec3 c = mix(a1, b1, clamp(v1.y, 0.0, 1.0));
  float al = clamp(v1.x, 0.0, 1.2);
  if (el2 > -0.5) {                            // dois elementos: se alternam ao redor do token
    vec2 v2 = padrao(el2, r, a, u, t + 11.0);
    float m = smoothstep(-0.35, 0.35, sin(a * 2.0 + t * 0.6));
    c = mix(c, mix(a2, b2, clamp(v2.y, 0.0, 1.0)), m);
    al = mix(al, clamp(v2.x, 0.0, 1.2), m);
  }
  /* anel de runas na borda do token */
  float rr = abs(u - 0.08);
  float runa = smoothstep(0.035, 0.0, rr) * step(0.4, fract((a / 6.2831853 + t * 0.05) * 24.0)) * 0.9;
  float brilho = smoothstep(0.25, 0.0, u) * 0.45;   // luz junto da moldura
  float fora = smoothstep(1.0, 0.75, r);            // some antes da borda do efeito
  float A = clamp((al * inten + runa + brilho) * fora * corte * opac, 0.0, 1.0);
  if (ativ < 0.999) A += smoothstep(0.06, 0.0, abs(u - lim)) * (1.0 - ativ) * opac * 0.8 * step(0.001, ativ);
  vec3 col = mix(c, b1, runa * 0.7);
  return half4(col * A, A);
}
`;

/* plano da aura de um token (mesmo formato de fundo.js). g = geoToken, r2 = raio por fora das barras.
   C.aura = {on, inten, vel, alc, opac} (Ajustes, só neste aparelho). */
export function planejaAura(out, t, f, g, C, anel) {
  const A = { ...AURA_PADRAO(), ...(C.aura || {}) };
  if (!A.on || !f.surto) return;
  const els = (f.surto.el && f.surto.el.length ? f.surto.el : f.mana || []).filter(e => AURA_EL[e]).slice(0, 2);
  if (!els.length) return;
  const [e1, e2] = els.map(e => AURA_EL[e]), R = g.r * (1 + A.alc);
  if (C.qual === 'desempenho') {     // anel parado, nas cores da mana
    const cmd = anel(g.r * 1.01, g.r * (1 + A.alc * 0.35), 0, 360, 72).map(c => c.length > 1 ? [c[0], c[1] + g.cx, c[2] + g.cy] : c);
    out.push({ tok: t.id, x: 0, y: 0, id: `${t.id}:aurap`, tipo: 'forma', cmd, cor: e1[1], borda: (e2 || e1)[2], bw: Math.max(1, g.r * 0.02), opac: 0.35 * A.opac, z: 0 });
    return;
  }
  const v3 = h => { const [x, y, z] = hexRGB(h); return { x, y, z }; };
  out.push({ tok: t.id, x: g.cx - R, y: g.cy - R, id: `${t.id}:aura`, tipo: 'aura', w: 2 * R, z: 0,
    uni: [['el1', e1[0]], ['el2', e2 ? e2[0] : -1], ['a1', v3(e1[1])], ['b1', v3(e1[2])], ['a2', v3((e2 || e1)[1])], ['b2', v3((e2 || e1)[2])],
      ['rin', g.r / R], ['inten', A.inten], ['vel', A.vel], ['opac', A.opac], ['qual', C.qual === 'alta' ? 1 : 0], ['ativ', 1]].map(([name, value]) => ({ name, value })) });
}
export const AURA_PADRAO = () => ({ on: true, inten: 1, vel: 1, alc: 0.6, opac: 0.9 });

/* Surto na ficha: liga (com os elementos e as rodadas) ou desliga */
export const ligaSurto = (f, el, r) => ({ surto: { el: (el && el.length ? el : f.mana || []).slice(0, 2), r: r || 0, t0: Date.now() } });
export const tiraSurto = () => ({ surto: null });
/* Próxima rodada: conta 1 e encerra no fim */
export function rodadaSurto(f) {
  if (!f.surto || !(f.surto.r > 0)) return { surto: f.surto, fim: false };
  const r = f.surto.r - 1;
  return r <= 0 ? { surto: null, fim: true } : { surto: { ...f.surto, r }, fim: false };
}
