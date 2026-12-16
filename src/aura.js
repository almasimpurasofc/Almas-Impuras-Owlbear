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

/* ruído sem emenda ao redor do token: amostra num círculo (ângulo a + giro) */
float anelR(float a, float u, float esc, float giro, float sobe) {
  vec2 d = vec2(cos(a + giro), sin(a + giro));
  return fbm(d * esc + vec2(u * 3.0 - sobe, u * 1.7 + sobe * 0.5));
}
float h11(float n) { return fract(sin(n * 91.345) * 47453.5453); }
float estrela(vec2 q, float s) { q = abs(q); return smoothstep(s, 0.0, q.x * q.y * 40.0 + max(q.x, q.y) * 0.6); }

/* padrão de um elemento: devolve (intensidade, mistura cor→brilho).
   p (-1..1, centro do token), r, a (ângulo), u = 0 na borda do token, 1 na borda do efeito */
vec2 padrao(float e, vec2 p, float r, float a, float u, float t) {
  vec2 dir = p / max(r, 0.001);
  if (e < 0.5) {            // Fogo: labaredas altas subindo (mais em cima), núcleo claro, brasas e calor
    float n = fbm(p * 3.4 + vec2(0.0, t * 1.9)) * 0.65 + anelR(a, u, 2.5, 0.0, t * 0.8) * 0.35;
    float alto = 0.55 + 0.75 * smoothstep(0.6, -1.0, p.y);
    float lim = (n - 0.05) * 1.6 * alto;
    float ch = smoothstep(lim, lim - 0.22, u);
    float nuc = smoothstep(lim * 0.5, lim * 0.5 - 0.15, u);
    float br = 0.0;
    for (int i = 0; i < 8; i++) {
      float fi = float(i), vida = fract(t * (0.35 + 0.25 * h11(fi)) + h11(fi + 2.0));
      float an = h11(fi + 5.0 + floor(t * (0.35 + 0.25 * h11(fi)) + h11(fi + 2.0))) * 6.2831853;
      vec2 c = dir * 0.0 + vec2(cos(an), sin(an)) * (rin + 0.06) + vec2(sin(vida * 8.0 + fi) * 0.05, -vida * 0.55);
      br += smoothstep(0.025, 0.0, length(p - c)) * (1.0 - vida);
    }
    return vec2(ch * 1.05 + br, nuc * 0.95 + br);
  }
  if (e < 1.5) {            // Água: anel de correnteza com cristas de onda, espuma, bolhas subindo
    float crista = 0.18 + 0.07 * sin(a * 6.0 + t * 2.2) + 0.04 * sin(a * 11.0 - t * 3.1);
    float corpo = smoothstep(crista + 0.03, crista - 0.03, u);
    float corr = sin((a + t * 0.9) * 5.0 + u * 14.0 + anelR(a, u, 3.0, t * 0.5, 0.0) * 5.0);
    float caus = pow(0.5 + 0.5 * corr, 4.0);
    float espuma = smoothstep(0.035, 0.0, abs(u - crista)) * (0.6 + 0.4 * ruido(vec2(a * 8.0 + t, 1.0)));
    float bol = 0.0;
    for (int i = 0; i < 8; i++) {
      float fi = float(i), vida = fract(t * (0.25 + 0.15 * h11(fi)) + h11(fi + 9.0));
      float an = h11(fi + 1.0) * 6.2831853 + vida * 1.5;
      vec2 c = vec2(cos(an), sin(an)) * (rin + 0.05 + vida * 0.3);
      float l = length(p - c), rb = 0.022 * (1.0 - vida * 0.5);
      bol += (smoothstep(rb, rb - 0.008, l) - smoothstep(rb - 0.008, rb - 0.016, l) * 0.7) * (1.0 - vida);
    }
    float rede = smoothstep(0.03, 0.0, abs(u - 0.55 - 0.05 * sin(a * 4.0 - t))) * 0.3;
    return vec2(corpo * (0.45 + caus * 0.6) + espuma + bol + rede, caus * 0.6 + espuma + bol);
  }
  if (e < 2.5) {            // Terra: rochas orbitando em dois anéis (giros opostos), chão rachado e poeira
    float A = 0.0, M = 0.0;
    for (int k = 0; k < 2; k++) {
      float fk = float(k), n = 9.0 + fk * 4.0, giro = t * (fk < 0.5 ? 0.25 : -0.18);
      float aa = a + giro, cel = floor((aa / 6.2831853 + 0.5) * n), fa = fract((aa / 6.2831853 + 0.5) * n) - 0.5;
      float vivo = step(0.3, h11(cel + fk * 31.0));
      float rr = rin + 0.09 + fk * 0.13 + (h11(cel + 4.0) - 0.5) * 0.05 + 0.015 * sin(t * 1.5 + cel);
      float tam = 0.06 + 0.035 * h11(cel + 8.0) - fk * 0.015;
      vec2 q = vec2(fa * 6.2831853 / n * rr, r - rr) / tam;
      float forma = length(q) + (ruido(q * 2.0 + cel) - 0.5) * 0.6;
      float pedra = smoothstep(1.0, 0.85, forma) * vivo;
      float luz = clamp(0.55 - q.y * 0.35 - q.x * 0.2, 0.0, 1.0);
      A = max(A, pedra); M = max(M, pedra * luz * (0.6 + 0.4 * ruido(q * 5.0)));
    }
    float racha = smoothstep(0.06, 0.0, u) * 0.6 * (0.6 + 0.4 * anelR(a, 0.0, 5.0, 0.0, 0.0));
    float poe = anelR(a, u, 3.0, t * 0.15, t * 0.3) * smoothstep(0.7, 0.0, u) * 0.45;
    return vec2(A + racha + poe, M + racha * 0.2);
  }
  if (e < 3.5) {            // Ar: tornado de linhas finas girando rápido, névoa e grãos de poeira
    float L = 0.0;
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float ph = fract((a / 6.2831853 + 0.5) * (1.0 + fi) + t * (0.6 + fi * 0.15) + u * (1.5 + fi * 0.3) + h11(fi));
      float rr = rin + 0.08 + fi * 0.1 + 0.03 * sin(a * 3.0 + t * 2.0 + fi);
      L += smoothstep(0.016, 0.0, abs(r - rr)) * smoothstep(0.0, 0.25, ph) * smoothstep(0.7, 0.35, ph);
    }
    float nev = anelR(a, u, 2.0, t * 1.2, 0.0) * smoothstep(0.8, 0.0, u) * 0.35;
    float gr = step(0.993, h21(floor(vec2((a + t * 2.5) * 30.0, u * 22.0))));
    return vec2(L + nev + gr, L * 0.8 + gr);
  }
  if (e < 4.5) {            // Eletricidade: raios saindo para fora com galhos, aro crepitando e faíscas
    float R = 0.0;
    for (int i = 0; i < 7; i++) {
      float fi = float(i), tq = floor(t * 6.0 + fi * 0.41);
      float vivo = step(0.2, h11(tq + fi * 13.0));
      float a0 = h11(tq * 1.7 + fi * 3.0) * 6.2831853;
      float da = a - a0; da = da - 6.2831853 * floor((da + 3.14159) / 6.2831853);
      float zig = (ruido(vec2(u * 9.0, tq + fi)) - 0.5) * 0.35 * u + (ruido(vec2(u * 25.0, tq * 2.0 + fi)) - 0.5) * 0.08;
      float dist = abs(da - zig) * r;
      float compr = 0.65 + 0.35 * h11(tq + fi * 7.0);
      R += (smoothstep(0.018, 0.0, dist) + smoothstep(0.07, 0.0, dist) * 0.45) * smoothstep(compr, compr - 0.15, u) * vivo;
      float gb = abs(da - zig - (u - 0.3) * 0.6 * sign(h11(fi + tq) - 0.5)) * r;
      R += smoothstep(0.009, 0.0, gb) * step(0.3, u) * smoothstep(compr * 0.8, compr * 0.8 - 0.1, u) * vivo * 0.8;
    }
    float aro = smoothstep(0.05, 0.0, abs(u - 0.04)) * (0.4 + 0.6 * step(0.5, ruido(vec2(a * 10.0, t * 15.0))));
    float fa = step(0.99, h21(floor(vec2(a * 40.0, u * 25.0) + floor(t * 14.0))));
    return vec2(R + aro + fa, R + fa + aro * 0.5);
  }
  if (e < 5.5) {            // Luz: halo, raios suaves girando, estrelas cintilando e partículas subindo
    float ra = pow(0.5 + 0.5 * sin(a * 10.0 + t * 0.5), 8.0) * 0.7 + pow(0.5 + 0.5 * sin(a * 6.0 - t * 0.35 + 1.0), 10.0) * 0.5;
    ra *= smoothstep(1.0, 0.0, u);
    float halo = smoothstep(0.06, 0.0, abs(u - 0.32)) * 0.7 + smoothstep(0.35, 0.0, u) * 0.4;
    float st = 0.0;
    for (int i = 0; i < 6; i++) {
      float fi = float(i), ph = fract(t * 0.4 + h11(fi));
      float an = h11(fi + 3.0 + floor(t * 0.4 + h11(fi))) * 6.2831853;
      vec2 c = vec2(cos(an), sin(an)) * (rin + 0.1 + 0.25 * h11(fi + 6.0));
      st += estrela((p - c) / 0.07, 0.5) * sin(ph * 3.14159);
    }
    float mo = step(0.99, h21(floor(vec2(a * 30.0, u * 18.0 + t * 1.4))));
    return vec2(ra + halo + st + mo, halo * 0.6 + st + mo + ra * 0.3);
  }
  if (e < 6.5) {            // Trevas: fumaça densa e escura com tentáculos para fora, brilho roxo e olhos
    float fu = anelR(a, u, 2.6, -t * 0.25, t * 0.45);
    float fum = smoothstep(0.3, 0.75, fu) * smoothstep(0.85, 0.05, u);
    float tent = 0.0;
    for (int i = 0; i < 6; i++) {
      float fi = float(i), a0 = fi * 1.047 + sin(t * 0.4 + fi) * 0.3;
      float da = a - a0; da = da - 6.2831853 * floor((da + 3.14159) / 6.2831853);
      float w = 0.16 * (1.0 - u) + 0.01;
      float alc = 0.55 + 0.3 * sin(t * 0.7 + fi * 2.0);
      tent += smoothstep(w, w * 0.3, abs(da - sin(u * 7.0 - t * 1.5 + fi) * 0.15)) * smoothstep(alc, alc - 0.2, u);
    }
    float borda = smoothstep(0.05, 0.0, abs(fu - 0.55)) * fum * 0.8;
    float olho = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i), pis = step(0.15, fract(t * 0.21 + h11(fi)));
      float an = h11(fi + 2.0 + floor(t * 0.21 + h11(fi))) * 6.2831853;
      vec2 c = vec2(cos(an), sin(an)) * (rin + 0.25);
      vec2 q = (p - c) * vec2(1.0, 2.5); vec2 sep = vec2(0.035, 0.0);
      olho += (smoothstep(0.016, 0.0, length(q - sep)) + smoothstep(0.016, 0.0, length(q + sep))) * pis;
    }
    return vec2(fum * 0.95 + tent * 0.85 + borda + olho, clamp(fum * 0.75 + tent * 0.6 - borda - olho * 2.0, 0.0, 1.0));
  }
  // Criação: flor de pétalas abrindo, cristais girando e brilho de arco-íris
  float pet = 0.5 + 0.5 * cos(a * 8.0 + t * 0.3);
  float flor = smoothstep(0.04, 0.0, u - pet * 0.42 * (0.85 + 0.15 * sin(t * 1.2))) * smoothstep(-0.02, 0.06, u);
  float veio = smoothstep(0.02, 0.0, abs(sin(a * 8.0 + t * 0.3) * 0.5)) * flor * 0.5;
  float cri = 0.0, M = 0.0;
  for (int i = 0; i < 7; i++) {
    float fi = float(i), an = fi * 0.8976 + t * 0.35;
    vec2 c = vec2(cos(an), sin(an)) * (rin + 0.26 + 0.03 * sin(t * 2.0 + fi));
    vec2 q = p - c; float ga = t * 1.5 + fi;
    q = vec2(q.x * cos(ga) - q.y * sin(ga), q.x * sin(ga) + q.y * cos(ga));
    float d = abs(q.x) / 0.05 + abs(q.y) / 0.085;
    float k = smoothstep(1.0, 0.85, d);
    cri += k; M += k * (0.5 + 0.5 * sin(t * 3.0 + fi * 2.0));
  }
  return vec2(flor * 0.85 + veio + cri, flor * 0.25 + M + veio);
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
  vec2 v1 = padrao(el1, p, r, a, u, t);
  vec3 c = mix(a1, b1, clamp(v1.y, 0.0, 1.0));
  float al = clamp(v1.x, 0.0, 1.2);
  if (el2 > -0.5) {                            // dois elementos: se alternam ao redor do token
    vec2 v2 = padrao(el2, p, r, a, u, t + 11.0);
    float m = smoothstep(-0.35, 0.35, sin(a * 2.0 + t * 0.6));
    c = mix(c, mix(a2, b2, clamp(v2.y, 0.0, 1.0)), m);
    al = mix(al, clamp(v2.x, 0.0, 1.2), m);
  }
  /* anel de runas na borda do token */
  float rr = abs(u - 0.08);
  float runa = smoothstep(0.02, 0.0, rr) * step(0.55, fract((a / 6.2831853 + t * 0.05) * 24.0)) * 0.35;
  float brilho = smoothstep(0.2, 0.0, u) * 0.25;   // luz junto da moldura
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
