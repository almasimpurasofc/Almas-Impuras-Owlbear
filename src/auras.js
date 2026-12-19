/* Auras (extensão "Almas Impuras · Auras", 0.28.0, pedido do autor).
   Estado: metadata do token AURA = {e: id do efeito, f: 'circulo' | 'quadrado', n: casas a partir da borda do token, por, at}.
   Fica salvo na cena e todos veem; cada aparelho desenha um efeito SkSL local preso ao token (auras-fundo.js),
   na camada DRAWING (abaixo dos personagens), sem clique. Centro translúcido (0,15–0,28), borda nítida e animada. */
import { ID } from './comum.js';

export const AURA = ID + '/aura';

/* id → [nome, grupo, estilo no shader, cor do preenchimento, cor da borda, cor do brilho] */
export const EFEITOS = {
  fogo:     ['Fogo', 'el', 0, '#c2310f', '#ff8a2a', '#ffe08a'],
  agua:     ['Água', 'el', 1, '#1f6fd0', '#53b8ff', '#d4f4ff'],
  terra:    ['Terra', 'el', 2, '#7a5426', '#c08a48', '#f0d6a0'],
  ar:       ['Ar', 'el', 3, '#6fbfb8', '#b8f4ec', '#ffffff'],
  raio:     ['Raio', 'el', 4, '#4b3bd6', '#8f80ff', '#f2eeff'],
  trevas:   ['Trevas', 'el', 5, '#2a0a46', '#7a2fd0', '#d6a8ff'],
  luz:      ['Luz', 'el', 6, '#c99a26', '#ffd76a', '#fffbe6'],
  gelo:     ['Gelo', 'el', 7, '#5fa6d6', '#bfe6ff', '#ffffff'],
  cura:     ['Cura', 'outro', 8, '#1f9a4a', '#5fe08a', '#e6ffe8'],
  veneno:   ['Veneno', 'outro', 9, '#4f8a12', '#a6e02a', '#e8ff9a'],
  escudo:   ['Escudo arcano', 'outro', 10, '#1e4fb0', '#5fa0ff', '#e0f0ff'],
  furia:    ['Fúria', 'outro', 11, '#7a0a14', '#e0263a', '#ffb0a0'],
  silencio: ['Silêncio', 'outro', 12, '#4a4a56', '#9a9aa8', '#f0f0f6']
};
export const GRUPOS = [['el', 'Elementos'], ['outro', 'Outros efeitos']];
export const FORMAS = [['circulo', 'Círculo'], ['quadrado', 'Quadrado']];
export const ALCANCES = [1, 2, 3, 4];          // casas (1,5 m · 3 m · 4,5 m · 6 m na escala padrão)
export const MAX_CASAS = 30;

/* aura válida (o que vem da cena é conferido antes de desenhar) */
export function auraDe(item) {
  const a = item && item.metadata && item.metadata[AURA];
  if (!a || !Object.hasOwn(EFEITOS, a.e)) return null;
  const n = Number(a.n);
  if (!Number.isFinite(n) || n <= 0) return null;
  return { e: a.e, f: a.f === 'quadrado' ? 'quadrado' : 'circulo', n: Math.min(MAX_CASAS, Math.round(n * 2) / 2) };
}
export const novaAura = (e, f, n, por) => ({ e, f: f === 'quadrado' ? 'quadrado' : 'circulo', n: Math.min(MAX_CASAS, Math.max(0.5, Math.round(n * 2) / 2)), por: por || '', at: Date.now() });

const rgb = h => { const v = parseInt(h.slice(1), 16); return { x: (v >> 16 & 255) / 255, y: (v >> 8 & 255) / 255, z: (v & 255) / 255 }; };

/* geometria: g = geoToken (centro e raio do token), blk = blocoToken (casas ocupadas), d = dpi da grade.
   Círculo: raio = raio do token + n casas. Quadrado: o bloco do token + n casas para cada lado, na grade.
   O item tem uma margem para o brilho de fora. */
export function planoAura(tok, g, blk, a, d, uni = true) {
  const quadrado = a.f === 'quadrado';
  const R = quadrado ? (blk.n / 2 + a.n) * d : g.r + a.n * d;          // meia largura da área
  const cx = quadrado ? (blk.x + blk.n / 2) * d : g.cx, cy = quadrado ? (blk.y + blk.n / 2) * d : g.cy;
  const margem = 0.35 * d, M = R + margem, w = 2 * M;
  const [, , estilo, c1, c2, c3] = EFEITOS[a.e];
  const plano = { id: AURA + ':' + tok, tok, x: cx - M, y: cy - M, w, e: a.e };
  if (uni) plano.uni = [
    ['forma', quadrado ? 1 : 0], ['estilo', estilo], ['borda', R / M], ['cel', d / M], ['rin', Math.min(0.95, g.r / M)],
    ['cor1', rgb(c1)], ['cor2', rgb(c2)], ['cor3', rgb(c3)]
  ].map(([name, value]) => ({ name, value }));
  return plano;
}

/* Shader: corpo comum ao Owlbear (SkSL) e à prévia do painel (WebGL). time e size vêm do Owlbear.
   p de -1 a 1; s = distância normalizada (1 na borda da área); dentro: s < 1. */
export const CORPO = `
uniform float time;
uniform vec2 size;
uniform float forma;
uniform float estilo;
uniform float borda;
uniform float cel;
uniform float rin;
uniform vec3 cor1;
uniform vec3 cor2;
uniform vec3 cor3;

float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { return 0.55 * ruido(p) + 0.3 * ruido(p * 2.03 + 7.1) + 0.15 * ruido(p * 4.1 + 3.7); }
float faixa(float x, float w) { return smoothstep(w, 0.0, abs(x)); }

vec4 aura(vec2 coord) {
  vec2 p = coord / size * 2.0 - 1.0;
  float t = time;
  float r = length(p);
  float a = atan(p.y, p.x);
  float dq = max(abs(p.x), abs(p.y));
  float d = forma > 0.5 ? dq : r;
  float s = d / borda;                        // 1 na borda da área
  float e = (borda - d) / cel;                // casas até a borda (positivo dentro)
  if (e < -0.35) return vec4(0.0);
  /* posição ao longo da borda (0..1): ângulo no círculo; perímetro no quadrado */
  float ao = a / 6.2831853 + 0.5;
  float per = borda / cel * 8.0;              // casas no perímetro (aprox.)
  vec2 q = p / cel;                           // em casas
  vec2 cs = vec2(cos(a), sin(a));             // ruído ao redor sem emenda: amostra num círculo
  float R1 = per * 0.15;
  float est = estilo;
  float dentro = step(0.0, e);

  /* 1. preenchimento: 0,15 no centro até ~0,28 junto da borda */
  float fill = dentro * mix(0.15, 0.28, smoothstep(0.0, 1.0, s * s));
  /* 2. borda nítida e um brilho curto por fora */
  float linha = faixa(e, 0.06) ;
  float halo = exp(-max(-e, 0.0) * 9.0) * (1.0 - dentro) * 0.55 + exp(-max(e, 0.0) * 5.0) * dentro * 0.35;
  float pulso = 0.82 + 0.18 * sin(t * 2.0 + ao * 6.2831853 * 2.0);
  /* 3. padrão do efeito numa faixa junto da borda (até ~0,9 casa para dentro) */
  float banda = dentro * smoothstep(0.95, 0.0, e);
  float pad = 0.0;
  vec3 tom = cor2;
  if (est < 0.5) {                            // Fogo: línguas de fogo subindo da borda para dentro
    float n = fbm(cs * R1 + vec2(e * 2.2 - t * 1.6, t * 0.35 - e));
    float lim = 0.25 + 0.55 * n;
    pad = smoothstep(lim, lim - 0.25, e) * banda * 1.1;
    tom = mix(cor2, cor3, smoothstep(0.35, 0.0, e) * n);
    pulso = 0.75 + 0.25 * fbm(cs * 4.8 + vec2(t * 3.0, -t * 1.1));
  } else if (est < 1.5) {                     // Água: ondas que correm para fora e espuma na borda
    float onda = sin(e * 9.0 + t * 2.6 + sin(ao * 6.2831853 * 3.0 + t) * 0.8);
    pad = smoothstep(0.55, 1.0, onda) * banda * 0.8 + faixa(e - 0.12 - 0.05 * sin(ao * 6.2831853 * 10.0 + t * 2.0), 0.05) * 0.6;
    tom = mix(cor2, cor3, smoothstep(0.7, 1.0, onda));
  } else if (est < 2.5) {                     // Terra: pedras soltas junto da borda, rachaduras no chão e poeira lenta
    vec2 g = q * 2.0;
    vec2 c = floor(g);
    vec2 f = fract(g) - 0.5 - (vec2(h21(c + 3.1), h21(c + 7.7)) - 0.5) * 0.4;
    float raio = 0.16 + 0.14 * h21(c + 1.3) + 0.05 * (ruido(g * 5.0) - 0.5);
    float pedra = smoothstep(0.03, -0.03, length(f) - raio) * step(0.5, h21(c)) * smoothstep(0.85, 0.2, e) * dentro;
    float aro = faixa(length(f) - raio, 0.035) * step(0.5, h21(c)) * smoothstep(0.85, 0.2, e) * dentro;
    float racha = faixa(fbm(q * 1.4 + 2.0) - 0.5, 0.022) * banda;
    float poeira = fbm(q * 3.0 + vec2(t * 0.15, -t * 0.1)) * banda * 0.25;
    pad = pedra * 0.55 + aro * 0.6 + racha * 0.8 + poeira;
    tom = mix(cor2, cor3, aro + racha * 0.5);
  } else if (est < 3.5) {                     // Ar: correntes girando em espiral
    float giro = sin(ao * 6.2831853 * 5.0 + e * 3.0 - t * 2.4);
    pad = smoothstep(0.82, 1.0, giro) * banda * 1.1;
    tom = cor3;
  } else if (est < 4.5) {                     // Raio: arcos que tremulam pela borda
    float salto = floor(t * 9.0);
    float desvio = (fbm(cs * per * 0.11 + vec2(salto * 7.3, salto * 3.1)) - 0.5) * 0.5;
    float arco = faixa(e - 0.18 - desvio, 0.035) * step(0.35, h21(vec2(floor(ao * 12.0), salto)));
    pad = arco * 1.5 + faixa(e - 0.05, 0.02) * 0.6 * step(0.5, h21(vec2(salto, 3.0)));
    tom = mix(cor2, cor3, arco);
    pulso = 0.7 + 0.3 * step(0.4, h21(vec2(salto, 1.0)));
  } else if (est < 5.5) {                     // Trevas: fumaça escura escorrendo para dentro, runas violeta
    float fum = fbm(cs * R1 * 0.6 + vec2(e * 1.6 + t * 0.5, t * 0.2));
    pad = smoothstep(0.4, 0.75, fum) * banda * 0.9;
    float Nr = floor(per * 0.5 + 0.5);
    float runa = faixa(e - 0.32, 0.06) * step(0.55, fract(ao * Nr - t * 0.05)) * step(0.3, h21(vec2(floor(ao * Nr - t * 0.05), 2.0)));
    pad += runa * 0.8;
    tom = mix(cor1, cor3, runa);
  } else if (est < 6.5) {                     // Luz: raios girando e centelhas
    float raio = smoothstep(0.75, 1.0, sin(ao * 6.2831853 * 8.0 + t * 0.8)) * smoothstep(1.2, 0.0, e) * dentro;
    vec2 gl3 = q * 2.6;
    vec2 fl = fract(gl3) - 0.5 - (vec2(h21(floor(gl3) + 2.0), h21(floor(gl3) + 5.0)) - 0.5) * 0.6;
    float pisca = max(0.0, sin(t * 2.5 + h21(floor(gl3)) * 40.0));
    float cent = (faixa(length(fl), 0.07) + faixa(fl.x, 0.012) * faixa(fl.y, 0.2) + faixa(fl.y, 0.012) * faixa(fl.x, 0.2)) * step(0.8, h21(floor(gl3) + 9.0)) * pisca * banda;
    pad = raio * 0.55 + cent * 1.2;
    tom = cor3;
  } else if (est < 7.5) {                     // Gelo: pontas de cristal entrando pela borda, geada
    float Ng = floor(per * 1.1 + 0.5);
    float dente = abs(fract(ao * Ng) - 0.5) * 2.0;
    float altura = 0.12 + 0.2 * h21(vec2(floor(ao * Ng), 4.0));
    float ponta = smoothstep(0.02, -0.02, e - altura * (1.0 - dente)) * dentro;
    pad = ponta * 0.4 + faixa(e - altura * (1.0 - dente), 0.025) * dentro * 0.9 + fbm(q * 4.0) * banda * 0.25;
    tom = mix(cor2, cor3, 0.5 + 0.5 * sin(t * 1.5 + ao * 40.0));
  } else if (est < 8.5) {                     // Cura: brilhos em cruz subindo devagar
    vec2 g = q * 1.4 + vec2(0.0, t * 0.35);
    vec2 c = floor(g), f = fract(g) - 0.5;
    float viva = step(0.55, h21(c));
    float cruz = (faixa(f.x, 0.05) * faixa(f.y, 0.2) + faixa(f.y, 0.05) * faixa(f.x, 0.2));
    pad = cruz * viva * smoothstep(1.6, 0.2, e) * dentro * 0.9 + faixa(e - 0.1, 0.05) * 0.4;
    tom = cor3;
  } else if (est < 9.5) {                     // Veneno: bolhas subindo e estourando
    vec2 g = q * 1.8 + vec2(0.0, t * 0.5);
    vec2 c = floor(g), f = fract(g) - 0.5;
    float rb = 0.12 + 0.2 * h21(c + 9.0);
    float bolha = faixa(length(f) - rb, 0.04) * step(0.5, h21(c));
    pad = bolha * smoothstep(1.4, 0.1, e) * dentro + fbm(q * 2.0 + t * 0.2) * banda * 0.45;
    tom = mix(cor2, cor3, bolha);
  } else if (est < 10.5) {                    // Escudo: malha hexagonal com um brilho que varre
    vec2 h = q * 2.2;
    h.x *= 0.866;
    vec2 cc = vec2(fract(h.x) - 0.5, fract(h.y + 0.5 * mod(floor(h.x), 2.0)) - 0.5);
    float hexa = faixa(max(abs(cc.x) * 1.15 + abs(cc.y) * 0.5, abs(cc.y)) - 0.42, 0.05);
    float varre = faixa(fract(ao - t * 0.12) - 0.5, 0.12);
    pad = hexa * banda * (0.6 + 1.0 * varre) + faixa(e - 0.28, 0.03) * 0.6;
    tom = mix(cor2, cor3, varre);
  } else if (est < 11.5) {                    // Fúria: pulso de coração e veias escuras
    float bate = pow(abs(sin(t * 2.4)), 6.0);
    float onda = faixa(e - fract(t * 0.8) * 1.4, 0.08);
    float veia = faixa(fbm(q * 2.5 + t * 0.1) - 0.5, 0.03) * banda;
    pad = onda * 0.8 + veia * 0.9 + bate * banda * 0.35;
    tom = mix(cor2, cor3, bate);
    pulso = 0.7 + 0.5 * bate;
  } else {                                    // Silêncio: anel tracejado parado e símbolos cortados
    float Ns = floor(per * 0.5 + 0.5);
    float traco = step(0.5, fract(ao * Ns + t * 0.03));
    float anel = faixa(e - 0.22, 0.035) * traco;
    float Nq = floor(per * 0.25 + 0.5);
    vec2 g = vec2((fract(ao * Nq) - 0.5) * per / Nq * 0.25, (e - 0.55) * 1.6);
    float simbolo = (faixa(length(g) - 0.22, 0.03) + faixa(g.x + g.y, 0.03) * step(length(g), 0.22)) * dentro;
    pad = anel * 0.8 + simbolo * 0.6 + (h21(q * 9.0 + floor(t * 6.0)) - 0.5) * 0.12 * banda;
    tom = cor3;
    pulso = 1.0;
  }
  /* o token fica limpo: nada de padrão sobre ele */
  float tok = smoothstep(rin * 0.92, rin * 1.02, r);
  pad *= tok;
  float A = fill + clamp(pad, 0.0, 1.2) * 0.62 + linha * 0.95 * pulso + halo * pulso;
  A = clamp(A, 0.0, 0.95);
  vec3 col = cor1 * fill + tom * clamp(pad, 0.0, 1.2) * 0.62 + mix(cor2, cor3, 0.45) * (linha * 0.95 + halo) * pulso;
  col = col / max(A, 0.001);
  return vec4(col * A, A);
}
`;
export const AURA_SKSL = CORPO + `
half4 main(float2 coord) { return half4(aura(coord)); }
`;
