import { bordas } from './vfx-bordas.js';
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

${bordas}
// Os índices de Luz, Trevas e Criação são específicos do Surto.
vec2 padrao(float el,float a,float u,float t){
  float id=el>6.5?13.:el>5.5?5.:el>4.5?6.:el;
  vec2 desenho=desenhoBorda(id,a/6.2831853+.5,u*.83,qual>.5?13.:9.,t);
  float filamento=faixa(u-.18-.052*sin(5.*a-2.*t),.051);
  return vec2(desenho.x*.84+desenho.y*.86+.34*filamento,desenho.y+.29*filamento);
}
half4 main(float2 coord) {
  vec2 p = coord / size * 2.0 - 1.0;          // -1..1, centro do token
  float r = length(p);
  if (r > 1.0 || r < rin * 0.9) return half4(0);
  float t = time * vel, a = atan(p.y, p.x);
  float u = clamp((r - rin) / max(0.001, 1.0 - rin), 0.0, 1.0);
  /* ativação: a aura nasce da borda e se espalha; ao encerrar, recolhe */
  float lim = mix(0.0, 1.0, ativ);
  float corte = 1.-smoothstep(lim-.12,lim,u);
  vec2 v1 = padrao(el1, a, u, t);
  vec3 c = mix(a1, b1, clamp(v1.y, 0.0, 1.0));
  float al = clamp(v1.x, 0.0, 1.2);
  if (el2 > -0.5) {                            // dois elementos: se alternam ao redor do token
    vec2 v2 = padrao(el2, a, u, t + 11.0);
    float m = smoothstep(-0.35, 0.35, sin(a * 2.0 + t * 0.6));
    c = mix(c, mix(a2, b2, clamp(v2.y, 0.0, 1.0)), m);
    al = mix(al, clamp(v2.x, 0.0, 1.2), m);
  }
  /* anel de runas na borda do token */
  float rr = abs(u - 0.08);
  float runa = faixa(rr,.02) * step(0.55, fract((a / 6.2831853 + t * 0.05) * 24.0)) * 0.35;
  float brilho = faixa(u,.2) * 0.25;   // luz junto da moldura
  float fora = (1.-smoothstep(.75,1.,r));            // some antes da borda do efeito
  float A = clamp((al * inten + runa + brilho) * fora * corte * opac, 0.0, 1.0);
  if (ativ < 0.999) A += faixa(u-lim,.06) * (1.0 - ativ) * opac * 0.8 * step(0.001, ativ);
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
