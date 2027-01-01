/* Etapa 4 — biblioteca de efeitos de magias, habilidades de classe e talentos (nomes do livro; só visual,
   nenhuma regra nova). Cada efeito tem um tipo visual (TIPOS) e um elemento (cor).
   - instantâneo: toca uma vez em todos os aparelhos (broadcast EFX) e some;
   - contínuo: fica na ficha (f.efx = [{id, n, k, el, r rodadas, d duração do livro}]) até tirar ou acabar as rodadas.
   As magias de área (cones, explosões, emanações) ficam com a ferramenta Áreas de magia. */
import { FOCOS, DOBRAS } from './escolhas.js';
import { TECNICAS } from './tecnicas.js';
import { ID, nomeAtual } from './comum.js';
import { AURA_EL, hexRGB } from './aura.js';
import { TIPOS_DV } from './divina.js';
import { TIPOS_CR } from './tipos-criados.js';

export const EFX = ID + '/efx';   // canal de broadcast dos instantâneos

export const TIPOS = [
  { id: 'cura', n: 'Cura', k: 0, d: 'Brilho que sobe e fecha as feridas.' },
  { id: 'escudo', n: 'Escudo / barreira', k: 1, d: 'Cúpula de placas em volta do personagem.' },
  { id: 'forca', n: 'Fortalecimento', k: 2, d: 'Símbolos subindo.' },
  { id: 'fraco', n: 'Enfraquecimento', k: 3, d: 'Símbolos descendo, sombra.' },
  { id: 'tele', n: 'Teletransporte / portal', k: 4, d: 'Redemoinho que puxa para dentro.' },
  { id: 'invoca', n: 'Invocação', k: 5, d: 'Círculo de runas no chão.' },
  { id: 'transf', n: 'Transformação', k: 6, d: 'Anel de garras girando.' },
  { id: 'impacto', n: 'Impacto / ataque mágico', k: 7, d: 'Onda de choque e faíscas.' },
  { id: 'arma', n: 'Arma encantada', k: 8, d: 'Arco de energia girando em volta.' }
];
export const tipoDe = id => TIPOS.find(t => t.id === id) || TIPOS_DV.find(t => t.id === id) || TIPOS_CR.find(t => t.id === id) || TIPOS[7];
/* shader do efeito: 'efx' (genéricos) ou 'divina' (habilidades divinas do Paladino) */
export const shaderDe = id => tipoDe(id).sk || 'efx';

/* [nome do livro, tipo, elemento ('' = cor da mana do personagem; 'Neutro' = dourado), contínuo?, onde] */
const L = (n, k, el, cont, c) => ({ n, k, el, cont: !!cont, c });
/* talentos de liga e desliga: a animação fica enquanto o talento está ligado */
const CONTINUAS = ['Ataque Poderoso', 'Arma Consagrada', 'Lâmina Arcana'];
export const BIBLIOTECA = [
  /* Livro atualizado, capítulo 7. O turno de 6 s dá 10 rodadas por minuto. */
  { ...L('Absorção Sanguínea', 'cura', 'Água', 0, 'Magia'), pm:7, r:0, d:'Instantânea' },
  { ...L('Ajudante de Terra', 'invoca', 'Terra', 1, 'Magia'), pm:5, r:100, d:'10 minutos' },
  { ...L('Aprimorar Carisma', 'forca', 'Trevas', 1, 'Magia'), pm:6, r:600, d:'1 hora' },
  { ...L('Aprimorar Constituição', 'forca', 'Trevas', 1, 'Magia'), pm:6, r:600, d:'1 hora' },
  { ...L('Aprimorar Destreza', 'forca', 'Trevas', 1, 'Magia'), pm:6, r:600, d:'1 hora' },
  { ...L('Aprimorar Força', 'forca', 'Trevas', 1, 'Magia'), pm:6, r:600, d:'1 hora' },
  { ...L('Aprimorar Inteligência', 'forca', 'Trevas', 1, 'Magia'), pm:6, r:600, d:'1 hora' },
  { ...L('Aprimorar Sabedoria', 'forca', 'Trevas', 1, 'Magia'), pm:6, r:600, d:'1 hora' },
  { ...L('Armadura de Terra', 'escudo', 'Terra', 1, 'Magia'), pm:7, r:600, d:'1 hora' },
  { ...L('Arremessar Rocha', 'impacto', 'Terra', 0, 'Magia'), pm:7, r:0, d:'Instantânea' },
  { ...L('Ataque Guiado', 'forca', 'Trevas', 1, 'Magia'), pm:6, r:1, d:'1 rodada' },
  { ...L('Bênção de Aqua', 'cura', 'Água', 0, 'Magia'), pm:6, r:0, d:'Instantânea' },
  { ...L('Cacos de Gelo', 'impacto', 'Água', 0, 'Magia'), pm:5, r:0, d:'Instantânea' },
  { ...L('Casca Rochosa', 'escudo', 'Terra', 1, 'Magia'), pm:5, r:600, d:'1 hora' },
  { ...L('Chão Escorregadio', 'fraco', 'Água', 1, 'Magia'), pm:7, r:10, d:'Concentração, 1 minuto' },
  { ...L('Confundir Mente', 'fraco', 'Trevas', 1, 'Magia'), pm:6, r:3, d:'Concentração, 3 rodadas' },
  { ...L('Dança das Lâminas', 'arma', 'Terra', 1, 'Magia'), pm:7, r:10, d:'Concentração, até 1 minuto' },
  { ...L('Deteriorar Ferimento', 'fraco', 'Água', 1, 'Magia'), pm:7, r:1, d:'1 rodada' },
  { ...L('Espírito da Sorte', 'forca', 'Luz', 1, 'Magia'), pm:6, r:10, d:'Concentração, 1 minuto' },
  { ...L('Duplicatas de Sombra', 'invoca', 'Trevas', 1, 'Magia'), pm:6, r:10, d:'1 minuto' },
  /* Envolver Elemento: só na Tabela 7–1 do livro de 18/12 (Vários Elementos), ainda sem verbete; visual de arma envolvida na mana */
  { ...L('Envolver Elemento I', 'arma', '', 1, 'Magia'), pm:5, r:600, d:'1 hora' },
  { ...L('Envolver Elemento II', 'arma', '', 1, 'Magia'), pm:8, r:600, d:'1 hora' },
  { ...L('Equinócio', 'invoca', 'Luz', 1, 'Magia'), pm:7, r:10, d:'Concentração, 1 minuto' },
  { ...L('Escudo Pétreo', 'escudo', 'Terra', 1, 'Magia'), pm:6, r:1, d:'1 rodada' },
  { ...L('Espelho Negro', 'tele', 'Trevas', 0, 'Magia'), pm:6, r:0, d:'Instantânea' },
  { ...L('Estouro Flamejante', 'impacto', 'Fogo', 0, 'Magia'), pm:7, r:0, d:'Instantânea' },
  { ...L('Estouro Gélido', 'impacto', 'Água', 1, 'Magia'), pm:8, r:10, d:'Concentração, 1 minuto' },
  { ...L('Explosão Distorcida', 'impacto', 'Trevas', 1, 'Magia'), pm:6, r:10, d:'Concentração, 1 minuto' },
  { ...L('Explosão Ígnea', 'impacto', 'Fogo', 0, 'Magia'), pm:7, r:0, d:'Instantânea' },
  { ...L('Fado', 'forca', 'Luz', 1, 'Magia'), pm:8, r:10, d:'1 minuto' },
  { ...L('Fissura I', 'impacto', 'Terra', 1, 'Magia'), pm:6, r:1, d:'1 rodada' },
  { ...L('Fissura II', 'impacto', 'Terra', 1, 'Magia'), pm:9, r:1, d:'1 rodada' },
  { ...L('Flecha de Sangue', 'impacto', 'Água', 0, 'Magia'), pm:6, r:0, d:'instantânea' },
  { ...L('Flecha Gélida', 'impacto', 'Água', 0, 'Magia'), pm:5, r:0, d:'Instantânea' },
  { ...L('Fissura no Ar', 'impacto', 'Ar', 0, 'Magia'), pm:5, r:0, d:'Instantânea' },
  { ...L('Golpe Elétrico', 'impacto', 'Eletricidade', 0, 'Magia'), pm:7, r:0, d:'Instantânea' },
  { ...L('Golpe Veloz', 'arma', 'Eletricidade', 1, 'Magia'), pm:5, r:3, d:'3 rodadas ou até atingir uma criatura com um ataque bem-sucedido' },
  { ...L('Invocar Espírito da Natureza I', 'invoca', '', 1, 'Magia'), pm:10, r:600, d:'Concentração, até 1 hora' },
  { ...L('Lanças de Terra', 'impacto', 'Terra', 0, 'Magia'), pm:6, r:0, d:'Instantânea' },
  { ...L('Lufada de Vento', 'impacto', 'Ar', 1, 'Magia'), pm:8, r:10, d:'Concentração, 1 minuto' },
  { ...L('Lâmina de Fogo', 'arma', 'Fogo', 1, 'Magia'), pm:8, r:5, d:'5 rodadas' },
  { ...L('Mãos Flamejantes', 'impacto', 'Fogo', 0, 'Magia'), pm:8, r:0, d:'Instantânea' },
  { ...L('Névoa Congelante', 'impacto', 'Água', 0, 'Magia'), pm:6, r:0, d:'Instantânea' },
  { ...L('Nuvem de Neblina', 'invoca', 'Água', 1, 'Magia'), pm:8, r:10, d:'Concentração, até 1 minuto' },
  { ...L('Palma de Thenebris I', 'impacto', 'Trevas', 0, 'Magia'), pm:8, r:0, d:'Instantânea' },
  { ...L('Palma de Thenebris II', 'impacto', 'Trevas', 0, 'Magia'), pm:12, r:0, d:'Instantânea' },
  { ...L('Passo Nebuloso', 'tele', 'Trevas', 0, 'Magia'), pm:5, r:0, d:'Instantânea' },
  { ...L('Passos Leves', 'forca', 'Ar', 1, 'Magia'), pm:5, r:600, d:'1 hora' },
  { ...L('Portal', 'tele', 'Trevas', 1, 'Magia'), pm:8, r:1, d:'1 rodada' },
  { ...L('Portal do Destino', 'tele', 'Trevas', 0, 'Magia'), pm:5, r:0, d:'Instantânea' },
  { ...L('Redirecionar Ataque I', 'tele', 'Trevas', 0, 'Magia'), pm:8, r:0, d:'Instantânea' },
  { ...L('Redirecionar Ataque II', 'tele', 'Trevas', 0, 'Magia'), pm:12, r:0, d:'Instantânea' },
  { ...L('Prancha Telúrica', 'invoca', 'Terra', 1, 'Magia'), pm:12, r:600, d:'1 hora' },
  { ...L('Retorno', 'impacto', 'Ar', 0, 'Magia'), pm:5, r:0, d:'Instantânea' },
  { ...L('Sede Carmesim', 'cura', 'Água', 0, 'Magia'), pm:5, r:0, d:'Instantânea' },
  { ...L('Sombra Guia', 'forca', 'Trevas', 1, 'Magia'), pm:6, r:5, d:'Especial (5 rodadas)' },
  { ...L('Taqat Thenebris I', 'impacto', 'Trevas', 0, 'Magia'), pm:5, r:0, d:'Instantânea' },
  { ...L('Taqat Thenebris II', 'impacto', 'Trevas', 0, 'Magia'), pm:8, r:0, d:'Instantânea' },
  { ...L('Thenebris Hudur', 'impacto', 'Trevas', 0, 'Magia'), pm:7, r:0, d:'Instantânea' },
  { ...L('Transmutação Bestial I', 'transf', 'Trevas', 1, 'Magia'), pm:8, r:10, d:'1 minuto' },
  { ...L('Transmutação Bestial II', 'transf', 'Trevas', 1, 'Magia'), pm:12, r:100, d:'10 minutos' },
  { ...L('Troca de Portais', 'tele', 'Trevas', 0, 'Magia'), pm:5, r:0, d:'Instantânea' },
  { ...L('Volí Tyfónas', 'impacto', 'Ar', 0, 'Magia'), pm:5, r:0, d:'Instantânea' },
  L('Presa Jurada','fraco','Terra',1,'Caçador'),
  L('Guardião do Refúgio','escudo','Terra',0,'Caçador'),
  L('Munições Rúnicas','impacto','',0,'Caçador'),
  L('Armadilha de Caça','fraco','Terra',0,'Caçador'), L('Isca Elemental','impacto','',0,'Caçador'),
  L('Armadilha de Graxa Alquímica','fraco','',0,'Caçador'), L('Armadilha de Explosão de Vento','impacto','Ar',0,'Caçador'),
  L('Dobrador de Essência','invoca','',0,'Elementar'),
  ...DOBRAS.map(n=>L(n,'invoca','',0,'Elementar')),
  ...FOCOS.map(n=>L(n,'impacto','Ar',0,'Caçador')),
  L('Segredo Espinhoso','impacto','Terra',0,'Discípulo de Gaia'),
  L('Segredo Perfumado','fraco','Terra',0,'Discípulo de Gaia'),
  L('Segredo Frondoso','escudo','Terra',0,'Discípulo de Gaia'),
  L('Segredo Frutífero','cura','Terra',0,'Discípulo de Gaia'),
  L('Estrategista','tele','Ar',0,'Guerreiro'),
  L('Resposta Tática','arma','Neutro',0,'Guerreiro'), L('Especialização Marcial','impacto','Neutro',0,'Guerreiro'),
  L('Surto Elemental','forca','',1,'Elementar'),
  L('Mente Paciente','forca','Luz',0,'Monge'),
  L('Resiliência','escudo','Terra',0,'Escudeiro'),
  /* habilidades de classe (cap. 3) */
  L('Ataque Furtivo', 'impacto', 'Neutro', 0, 'Assassino'), L('Estudar Alvo', 'fraco', 'Neutro', 1, 'Assassino'),
  L('Fúria Incontrolável', 'transf', 'Fúria', 1, 'Berserker'), L('Foco de Caça', 'fraco', 'Neutro', 0, 'Caçador'),
  L('Ataque com Escudo', 'impacto', 'Neutro', 0, 'Escudeiro'), L('Postura Defensiva', 'escudo', 'Neutro', 1, 'Escudeiro'),
  {...L('Grito de Guerra', 'forca', 'Neutro', 1, 'Guerreiro'),r:1}, L('Guarda Fechada', 'escudo', 'Neutro', 1, 'Guerreiro'), L('Impulso Decisivo', 'forca', 'Neutro', 0, 'Guerreiro'),
  L('Arma Abençoada', 'arma', 'Luz', 1, 'Paladino'),
  L('Indulgência e Julgamento', 'impacto', '', 0, 'Paladino'),
  /* habilidades divinas (Servir Divindade): 1 por Descanso, 3 + mod. de Carisma rodadas */
  L('Cura Acelerada', 'dv-aqua', 'Água', 1, 'Paladino'), L('Arma Flamejante', 'dv-ignis', 'Fogo', 1, 'Paladino'),
  L('Escudo Rochoso', 'dv-tharion', 'Terra', 1, 'Paladino'), L('Inferioridade', 'dv-thenebris', 'Trevas', 1, 'Paladino'),
  L('Precisão Elétrica', 'dv-tonitrus', 'Eletricidade', 1, 'Paladino'), L('Passos do Vento', 'dv-tyfa', 'Ar', 1, 'Paladino'), L('Kettō','impacto','Neutro',1,'Samurai'), L('Kiai', 'impacto', 'Neutro', 0, 'Samurai'), L('Sentō no Kata', 'transf', 'Neutro', 1, 'Samurai'),
  /* Artimanhas, talentos e ações de combate (tecnicas.js) */
  ...Object.entries(TECNICAS).map(([n, t]) => ({ ...L(n, t.k, t.el, t.dur || CONTINUAS.includes(n), t.c), ...(t.dur ? { r: 1 } : {}) }))
];
export const efeitoDe = n => { n = nomeAtual(n); return BIBLIOTECA.find(e => e.n === n) || null; };

/* cores do efeito: elemento do livro, a mana do personagem ('') ou dourado (Neutro) */
const EXTRA = { 'Neutro': ['#d8b25a', '#fff1c4'], 'Fúria': ['#c8283a', '#ff9a6a'] };
export function coresEfx(el, mana) {
  const e = el || (mana && mana[0]) || 'Neutro';
  const c = AURA_EL[e] ? [AURA_EL[e][1], AURA_EL[e][2]] : EXTRA[e] || EXTRA.Neutro;
  return c;
}
const v3 = h => { const [x, y, z] = hexRGB(h); return { x, y, z }; };
/* uniformes do shader: prog 0..1 (instantâneo) ou -1 (contínuo, anima pelo time) */
export const uniformesEfx = (k, cores, prog, rin, opac) => [['k', tipoDe(k).k], ['ca', v3(cores[0])], ['cb', v3(cores[1])], ['prog', prog], ['rin', rin], ['opac', opac]]
  .map(([name, value]) => ({ name, value }));
export const DUR_INST = 1700;   // ms de um efeito instantâneo

export const EFX_SKSL = `
uniform float time;
uniform vec2 size;
uniform float k;
uniform vec3 ca;
uniform vec3 cb;
uniform float prog;
uniform float rin;
uniform float opac;

float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float chevron(vec2 q, float w) { q.x = abs(q.x); return smoothstep(w, 0.0, abs(q.y + q.x * 0.9)) * step(q.x, 0.5); }

half4 main(float2 coord) {
  vec2 p = coord / size * 2.0 - 1.0;
  float r = length(p), a = atan(p.y, p.x), s = a / 6.2831853 + 0.5;
  if (r > 1.0) return half4(0);
  bool cont = prog < 0.0;
  float t = cont ? time : prog * 1.7;
  float env = cont ? 1.0 : smoothstep(0.0, 0.12, prog) * smoothstep(1.0, 0.7, prog);  // entra e sai
  float u = (r - rin) / max(0.001, 1.0 - rin);           // 0 na borda do token
  float A = 0.0, m = 0.0;
  if (k < 0.5) {            // cura: faíscas subindo e brilho que pulsa
    vec2 q = vec2(p.x * 9.0, p.y * 6.0 + t * 4.0);
    float sp = step(0.93, h21(floor(q))) * smoothstep(0.5, 0.1, length(fract(q) - 0.5));
    float gl = smoothstep(0.35, 0.0, abs(u - 0.15)) * (0.6 + 0.4 * sin(t * 5.0));
    A = (sp * step(r, 0.95) + gl) ; m = sp;
  } else if (k < 1.5) {     // escudo: cúpula de hexágonos
    vec2 q = p * 7.0; q.y *= 1.1547; q.x += mod(floor(q.y), 2.0) * 0.5;
    vec2 f = fract(q) - 0.5; float hx = max(abs(f.x) * 1.5 + abs(f.y), abs(f.y) * 2.0);
    float bord = smoothstep(0.08, 0.0, abs(hx - 0.9));
    float casca = smoothstep(0.25, 0.0, abs(u - 0.35)) ;
    float onda = 0.5 + 0.5 * sin(r * 14.0 - t * 4.0);
    A = (bord * 0.8 + 0.25) * smoothstep(0.65, 0.2, u) * step(rin * 0.92, r) + casca * 0.6; m = onda * bord;
  } else if (k < 2.5 || k < 3.5) {   // fortalecimento (sobe) e enfraquecimento (desce)
    float dir = k < 2.5 ? 1.0 : -1.0;
    vec2 q = vec2(p.x * 3.0, p.y * 3.0 + dir * t * 1.6);
    float c = chevron(vec2(fract(q.x) - 0.5, (fract(q.y) - 0.5) * dir), 0.09) * step(0.55, h21(vec2(floor(q.x), 3.0)));
    float gl = smoothstep(0.4, 0.0, u) * (k < 2.5 ? 0.45 : 0.6);
    A = c * smoothstep(1.0, 0.6, r) + gl; m = c;
    if (k > 2.5) m = 0.0;
  } else if (k < 4.5) {     // teletransporte: redemoinho que puxa para dentro
    float sw = sin((s * 5.0 + r * 3.0 + t * 1.5) * 6.2831853);
    float vort = smoothstep(0.3, 1.0, sw) * smoothstep(1.0, 0.3, r);
    float nev = ruido(vec2(s * 12.0, r * 4.0 - t * 2.0)) * smoothstep(1.0, 0.4, r) * 0.6;
    A = vort + nev; m = vort;
  } else if (k < 5.5) {     // invocação: círculo de runas no chão
    float anel1 = smoothstep(0.03, 0.0, abs(r - 0.86)), anel2 = smoothstep(0.025, 0.0, abs(r - 0.7));
    float runa = step(0.5, fract((s + t * 0.06) * 18.0)) * smoothstep(0.06, 0.0, abs(r - 0.78));
    float est = smoothstep(0.03, 0.0, abs(sin((a + t * 0.2) * 3.0) * 0.7 - r * sin(1.0)));
    A = (anel1 + anel2 + runa + est * step(r, 0.7) * 0.7) * (cont ? 1.0 : smoothstep(0.0, 0.4, prog) + 0.2); m = runa;
  } else if (k < 6.5) {     // transformação: garras girando e tremor
    float g = pow(abs(sin((s * 8.0 - t * 0.5) * 3.14159)), 18.0) * smoothstep(0.7, 0.05, u);
    float tr = ruido(vec2(s * 30.0, t * 6.0)) * smoothstep(0.3, 0.0, u) * 0.6;
    A = g + tr; m = g;
  } else if (k < 7.5) {     // impacto: onda de choque e faíscas saindo
    float fr = cont ? fract(t * 0.6) : prog;
    float onda = smoothstep(0.08, 0.0, abs(r - mix(rin, 1.0, fr))) * (1.0 - fr);
    float fa = step(0.8, ruido(vec2(s * 40.0, 1.0))) * smoothstep(0.1, 0.0, abs(r - mix(rin, 0.95, fr * 1.1))) * (1.0 - fr);
    float fl = smoothstep(0.5, 0.0, u) * (1.0 - fr) * 0.8;
    A = onda + fa + fl; m = fa + onda * 0.5;
  } else {                  // arma encantada: arco girando
    float d = fract(s - t * 0.35);
    float arco = smoothstep(0.08, 0.0, abs(u - 0.18)) * smoothstep(0.0, 0.35, d) * step(d, 0.5);
    float rastro = smoothstep(0.2, 0.0, abs(u - 0.18)) * 0.25;
    A = arco + rastro; m = arco;
  }
  float rune = abs(fract(s * 12.0 + t * 0.32) - 0.5);
  float signo = smoothstep(0.043,0.0,abs(abs(u-0.32)+rune*0.48-0.105));
  A += signo*0.45; m += signo*0.65;
  A = clamp(A * env * opac * step(rin * 0.88, r) * smoothstep(1.0, 0.85, r), 0.0, 1.0);
  vec3 col = mix(ca, cb, clamp(m, 0.0, 1.0));
  return half4(col * A, A);
}
`;

/* efeito criado contínuo: borda de dentro e raio, em raios do token (a prévia do app usa os mesmos) */
export const FORA = 1.22, RAIO_CRIADO = 1.95;
/* plano dos efeitos contínuos de um token */
export function planejaEfx(out, t, f, g, C, offset=0, uid='') {
  if (C.efxv === false || !(f.efx && f.efx.length)) return;
  f.efx.forEach((e, i) => {
    // efeito criado: começa do lado de fora da moldura do token (0.33.3), senão some numa moldura da mesma cor
    const b = e.criado && !shaderDe(e.k).startsWith('cr-') ? FORA : 1, R = g.r * ((e.criado ? RAIO_CRIADO : 1.46) + .12 * ((i+offset)%5));
    out.push({ tok: t.id, x: g.cx - R, y: g.cy - R, id: uid || `${t.id}:fx:${e.id}`, tipo: 'aura', w: 2 * R, z: 0.5 + i * 0.1,
      sksl: shaderDe(e.k), uni: uniformesEfx(e.k, coresEfx(e.el, f.mana), C.qual === 'desempenho' ? 0.5 : -1, b * g.r / R, Math.max(.42,.88/Math.sqrt(f.efx.length+offset))) });
  });
}
