import { bordas } from './vfx-bordas.js';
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

${bordas}
vec4 aura(vec2 coord){
  vec2 p=coord/size*2.-1.;
  float r=length(p);
  float d=forma>.5?max(abs(p.x),abs(p.y)):r;
  float e=(borda-d)/cel;
  if(e<-.23)return vec4(0.);
  float livre=smoothstep(rin*.9,rin*1.04,r);
  float preenchimento=(.115+.086*smoothstep(.5,1.,d/borda))*step(0.,e);
  if(e>.89)return vec4(cor1,1.)*preenchimento;
  // O quadrado tem quatro lados de mesmo comprimento. Não distorcer
  // o padrão perto das quinas com a coordenada angular do círculo.
  float volta;
  if(forma>.5){
    vec2 q=p/max(.00001,d);
    volta=abs(q.x)>abs(q.y)?(q.x>0.?q.y:4.-q.y):(q.y>0.?2.-q.x:6.+q.x);
    volta=fract(volta*.125);
  }else volta=.5+atan(p.y,p.x+.000001)/6.2831853;
  float per=(forma>.5?8.:6.2831853)*borda/cel;
  vec2 fx=desenhoBorda(estilo,volta,e,per,time)*livre*smoothstep(-.12,.055,e);
  float pulso=.84+.16*cos(12.56637*volta-time*2.);
  float w=clamp(3.2/(cel*size.x),.016,.075);
  float linha=faixa(e,w)*.88;
  float luz=faixa(e,.19)*.27*pulso;
  float tinta=fx.x*.66+luz;
  float branco=fx.y*.8+linha;
  float A=preenchimento+tinta+branco;
  vec3 rgb=(cor1*preenchimento+cor2*tinta+mix(cor2,cor3,.82)*branco);
  float alpha=min(A,.95);
  return vec4(rgb*(alpha/max(.001,A)),alpha);
}
`;
export const AURA_SKSL = CORPO + `
half4 main(float2 coord) { return half4(aura(coord)); }
`;
