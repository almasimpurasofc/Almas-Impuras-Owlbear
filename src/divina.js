/* 0.7.5 — Habilidades divinas do Paladino (livro, cap. 3, Servir Divindade): uma animação própria para cada deus.
   Mesmos uniformes do EFX_SKSL (k, ca, cb, prog, rin, opac): prog −1 = contínuo (pelo time), 0..1 = instantâneo.
   k: 0 Cura Acelerada (Aqua), 1 Arma Flamejante (Ignis), 2 Escudo Rochoso (Tharion),
      3 Inferioridade (Thenebris), 4 Precisão Elétrica (Tonitrus), 5 Passos do Vento (Tyfã). */

export const TIPOS_DV = [
  { id: 'dv-aqua', n: 'Cura Acelerada', k: 0, sk: 'divina', d: 'Gotas e ondas de água que sobem e fecham as feridas.' },
  { id: 'dv-ignis', n: 'Arma Flamejante', k: 1, sk: 'divina', d: 'Chamas sagradas lambendo a borda e brasas subindo.' },
  { id: 'dv-tharion', n: 'Escudo Rochoso', k: 2, sk: 'divina', d: 'Placas de pedra girando em volta, com poeira.' },
  { id: 'dv-thenebris', n: 'Inferioridade', k: 3, sk: 'divina', d: 'Fumaça escura que envolve a mente e escorre para baixo.' },
  { id: 'dv-tonitrus', n: 'Precisão Elétrica', k: 4, sk: 'divina', d: 'Raios estalando ao redor do personagem.' },
  { id: 'dv-tyfa', n: 'Passos do Vento', k: 5, sk: 'divina', d: 'Correntes de vento girando nos pés.' }
];

export const DIVINA_SKSL = `
uniform float time;
uniform vec2 size;
uniform float k;
uniform vec3 ca;
uniform vec3 cb;
uniform float prog;
uniform float rin;
uniform float opac;

float h11(float n) { return fract(sin(n * 91.345) * 47453.5453); }
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * ruido(p); p = p * 2.03 + 17.1; a *= 0.5; } return v; }
float linha(vec2 p, vec2 a, vec2 b, float w) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return smoothstep(w, 0.0, length(pa - ba * h)); }

half4 main(float2 coord) {
  vec2 p = coord / size * 2.0 - 1.0;
  float r = length(p), a = atan(p.y, p.x);
  if (r > 1.0) return half4(0);
  bool cont = prog < 0.0;
  float t = cont ? time : prog * 2.0;
  float env = cont ? 1.0 : smoothstep(0.0, 0.12, prog) * smoothstep(1.0, 0.7, prog);
  float u = (r - rin) / max(0.001, 1.0 - rin);     // 0 na borda do token, 1 na borda do efeito
  vec2 dir = p / max(r, 0.001);
  float A = 0.0, m = 0.0;

  if (k < 0.5) {
    /* Aqua: anel de água ondulando, gotas subindo e ondas que se abrem */
    float on = 0.5 + 0.5 * sin(a * 7.0 + t * 2.0) * sin(a * 3.0 - t * 1.3);
    float anel = smoothstep(0.16, 0.0, abs(u - 0.12 - 0.05 * on));
    float caus = pow(ruido(p * 6.0 + vec2(t * 0.6, -t * 0.4)), 3.0) * 2.5 * smoothstep(0.45, 0.0, u);
    float gotas = 0.0;
    for (int i = 0; i < 10; i++) {
      float fi = float(i), vida = fract(t * 0.35 + h11(fi));
      float an = h11(fi + 3.1) * 6.2831853;
      vec2 c0 = vec2(cos(an), sin(an)) * mix(rin, 0.9, h11(fi + 7.0));
      vec2 c = c0 + vec2(0.0, -vida * 0.45);
      vec2 q = (p - c) * vec2(1.0, 0.75);
      gotas += smoothstep(0.035, 0.012, length(q)) * sin(vida * 3.14159);
    }
    float fr = fract(t * 0.4);
    float onda = smoothstep(0.03, 0.0, abs(u - fr)) * (1.0 - fr) * 0.8;
    A = anel * 0.75 + caus * 0.5 + gotas + onda; m = gotas + caus * 0.6 + onda;
  } else if (k < 1.5) {
    /* Ignis: línguas de fogo subindo da borda, brasas */
    float n = fbm(p * 3.2 + vec2(0.0, t * 1.6)) * 0.7 + fbm(dir * 2.0 + vec2(t * 0.3, 0.0)) * 0.3;
    float alto = 0.6 + 0.6 * smoothstep(0.5, -0.9, p.y);            // mais alto em cima
    float lim = (n - 0.12) * 1.5 * alto;
    float chama = step(-0.03, u) * smoothstep(lim, lim - 0.18, u);
    float nucleo = step(-0.03, u) * smoothstep(lim * 0.55, lim * 0.55 - 0.12, u);
    float br = 0.0;
    for (int i = 0; i < 12; i++) {
      float fi = float(i), vida = fract(t * (0.45 + 0.3 * h11(fi)) + h11(fi + 2.0));
      float an = h11(fi + 5.0) * 6.2831853;
      vec2 c = vec2(cos(an), sin(an)) * (rin + 0.05) + vec2(sin(vida * 9.0 + fi) * 0.04, -vida * 0.6);
      br += smoothstep(0.022, 0.0, length(p - c)) * (1.0 - vida);
    }
    A = chama * 0.95 + br; m = nucleo * 0.85 + br;
  } else if (k < 2.5) {
    /* Tharion: placas de pedra girando em volta, com rachaduras e poeira */
    float rot = a + t * 0.35;
    float seg = 7.0;
    float id = floor(rot / 6.2831853 * seg);
    float fa = fract(rot / 6.2831853 * seg);
    float r0 = rin + 0.08 + 0.04 * h11(id);
    float larg = 0.1 + 0.03 * h11(id + 4.0);
    float placa = smoothstep(0.08, 0.14, fa) * smoothstep(0.92, 0.86, fa) * smoothstep(larg, larg - 0.025, abs(r - r0));
    float tex = fbm(vec2(fa * 6.0, r * 14.0) + id * 3.0);
    float racha = smoothstep(0.03, 0.0, abs(tex - 0.5)) * placa;
    float poe = fbm(p * 5.0 + vec2(t * 0.3, t * 0.2)) * smoothstep(0.55, 0.0, u) * 0.35;
    float brilho = smoothstep(0.02, 0.0, abs(r - r0 - larg + 0.015)) * placa;
    A = placa * (0.75 + 0.25 * tex) + poe + brilho * 0.4; m = placa * (1.0 - racha) * (tex - 0.2) * 0.9 + brilho * 0.8;
  } else if (k < 3.5) {
    /* Thenebris: fumaça escura sobre a cabeça e escorrendo para baixo */
    vec2 q = vec2(p.x * 2.4, p.y * 2.0 + t * 0.5);
    float fum = fbm(q + fbm(q + t * 0.2));
    float topo = smoothstep(0.4, -0.6, p.y);                       // mais em cima (a mente)
    float borda = smoothstep(0.55, 0.0, u) * step(-0.05, u);
    float ve = smoothstep(0.25, 0.7, fum) * (borda + topo * smoothstep(1.0, 0.5, r) * 0.8);
    float fio = 0.0;
    for (int i = 0; i < 5; i++) {
      float fi = float(i), x0 = -0.6 + fi * 0.3 + 0.08 * sin(t * 0.7 + fi);
      float y = p.y + 1.0;
      fio += smoothstep(0.035, 0.0, abs(p.x - x0 - 0.06 * sin(y * 6.0 + t * 1.5 + fi))) * smoothstep(rin * 1.05, rin * 1.25, r) * smoothstep(-0.6, 0.6, p.y);
    }
    float olho = 0.0;
    vec2 e1 = vec2(-0.16, -rin - 0.12), e2 = vec2(0.16, -rin - 0.12);
    float pis = step(0.12, fract(t * 0.23));
    olho = (smoothstep(0.03, 0.0, length((p - e1) * vec2(1.0, 2.2))) + smoothstep(0.03, 0.0, length((p - e2) * vec2(1.0, 2.2)))) * pis;
    A = ve * 1.1 + fio * 0.7 + olho; m = olho + smoothstep(0.4, 0.8, fum) * 0.7;
    if (olho > 0.1) m = 0.0;
  } else if (k < 4.5) {
    /* Tonitrus: raios saltando ao redor; cada clarão dura pouco */
    float L = 0.0;
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float tq = floor(t * 7.0 + fi * 0.37);
      float vivo = step(0.45, h11(tq + fi * 11.0));
      float a0 = h11(tq * 1.3 + fi) * 6.2831853, a1 = a0 + 0.6 + h11(tq + fi * 5.0) * 1.2;
      vec2 prev = vec2(cos(a0), sin(a0)) * (rin + 0.04);
      for (int j = 1; j <= 6; j++) {
        float fj = float(j) / 6.0;
        float aj = mix(a0, a1, fj);
        float rj = rin + 0.04 + (h21(vec2(tq + fj * 9.0, fi)) - 0.3) * 0.22 * sin(fj * 3.14159);
        vec2 cur = vec2(cos(aj), sin(aj)) * rj;
        L += (linha(p, prev, cur, 0.016) + linha(p, prev, cur, 0.05) * 0.35) * vivo;
        prev = cur;
      }
    }
    float halo = smoothstep(0.3, 0.0, u) * (0.25 + 0.35 * step(0.6, h11(floor(t * 9.0)))) * step(-0.02, u);
    float fa = step(0.985, h21(floor(p * 40.0) + floor(t * 12.0))) * smoothstep(0.4, 0.0, u);
    A = L + halo + fa; m = L + fa;
  } else {
    /* Tyfã: correntes de vento girando em espiral, mais fortes nos pés, com folhas */
    float sw = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float ph = fract(a / 6.2831853 + t * (0.45 + fi * 0.12) + fi * 0.31 + u * 0.4);
      float rr = rin + 0.08 + fi * 0.09 + 0.03 * sin(a * 2.0 + t + fi);
      sw += smoothstep(0.025, 0.0, abs(r - rr)) * smoothstep(0.0, 0.3, ph) * smoothstep(0.65, 0.3, ph);
    }
    float pes = 0.55 + 0.45 * smoothstep(-0.3, 0.7, p.y);
    float fol = 0.0;
    for (int i = 0; i < 5; i++) {
      float fi = float(i), an = t * (1.4 + 0.3 * fi) + h11(fi) * 6.28;
      vec2 c = vec2(cos(an), sin(an) * 0.85) * (rin + 0.14 + 0.08 * h11(fi + 2.0));
      vec2 q = p - c; float ca2 = cos(an * 2.0), sa = sin(an * 2.0);
      q = vec2(q.x * ca2 - q.y * sa, q.x * sa + q.y * ca2);
      fol += smoothstep(0.03, 0.022, length(q * vec2(1.0, 2.4)));
    }
    float bruma = fbm(dir * 2.5 + vec2(-t * 1.5, u * 3.0)) * smoothstep(0.5, 0.0, u) * 0.3;
    A = (sw * 0.85 + bruma) * pes + fol; m = sw * 0.6 + fol;
  }
  A = clamp(A * env * opac * step(rin * 0.9, r) * smoothstep(1.0, 0.86, r), 0.0, 1.0);
  vec3 col = mix(ca, cb, clamp(m, 0.0, 1.0));
  return half4(col * A, A);
}
`;
