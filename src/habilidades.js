/* Usos de habilidades de classe e de talentos (livro, cap. 3 e 6).
   Cada habilidade com usos vira um recurso interno em f.rec com `hab` (id daqui); o máximo vem do nível da classe
   (f.app.cls, só com a ficha do app) e dos modificadores (f.app.tot.md). Mexer no máximo à mão
   desliga a conta automática daquele recurso (`mAuto:false`).
   Usar = −1 (ou o que a habilidade gasta); cada aparelho vê o saldo baixar e toca o efeito animado
   (fundo.js, `gastos`), também quando o saldo baixa pelo − ou pela ficha do app.
   Habilidades de liga/desliga (Postura Defensiva, Arma Abençoada, Ataque Poderoso…) viram efeitos contínuos.
   Nada é rolado aqui: os testes são feitos na mesa ou pelo Dice+. */
import { gaiaDaFicha, temSegredo, vezesPerfume } from './escolhas.js';
import { novoId, num } from './comum.js';
import { efeitoDe } from './efeitos.js';
import { tecnica, contexto } from './tecnicas.js';

const nrm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const pos = x => Math.max(0, x);

/* divindades do Paladino (Servir Divindade): habilidade divina, elemento e tipo visual */
export const DIVINDADES = [
  ['Aqua', 'Cura Acelerada', 'Água', 'dv-aqua'], ['Ignis', 'Arma Flamejante', 'Fogo', 'dv-ignis'],
  ['Tharion', 'Escudo Rochoso', 'Terra', 'dv-tharion'], ['Thenebris', 'Inferioridade', 'Trevas', 'dv-thenebris'],
  ['Tonitrus', 'Precisão Elétrica', 'Eletricidade', 'dv-tonitrus'], ['Tyfã', 'Passos do Vento', 'Ar', 'dv-tyfa']
];
export const KATAS = [['Tartaruga', p => `RD ${p}/Físico e RD ${p}/Mágico`], ['Falcão', p => `+${p} nas jogadas de ataque`], ['Tigre', p => `+${2 * p} no dano com armas`]];
const MANA_DV = { 'Água': 0, 'Fogo': 1, 'Terra': 2, 'Trevas': 3, 'Eletricidade': 4, 'Ar': 5 };
/* deuses marcados na ficha do app (S.dv.d; podem ser escritos à mão, sem habilidade conhecida) */
export const deusesApp = f => ((f.app && f.app.dv && f.app.dv.d) || []);
export const divPossiveis = f => { const l = DIVINDADES.filter(d => deusesApp(f).some(n => nrm(n) === nrm(d[0]))); return l.length ? l : DIVINDADES; };
export const divDe = f => { const v = f.habCfg && f.habCfg.dv, l = divPossiveis(f), x = v !== undefined && v !== null && v !== '' && DIVINDADES[+v];
  return (x && l.includes(x) && x) || (l.length < DIVINDADES.length ? l[0] : DIVINDADES[MANA_DV[(f.mana || [])[0]] ?? 0]); };
/* Magia Divina escolhida na ficha do app (a gratuita no nível atual) */
export const magDiv = f => (f.app && f.app.dv && f.app.dv.g) || '';
const kataDe = f => KATAS[num(f.habCfg && f.habCfg.kata, 0)] || KATAS[0];

/* O Descanso (8 horas) devolve todos os usos ("por dia" também).
   rec: 'meio' = o Descanso devolve até a metade (Resiliência, pelo texto da habilidade); 'combate' = 1 por combate.
   cu = nome curto no botão do menu; tog = liga/desliga sem usos; opc = escolha do jogador (segredos), ligada em Habilidades › ＋.
   dur = rodadas do efeito contínuo ao usar (0 = instantâneo). */
const H = o => ({ min: 1, rec: 'longo', el: 'Neutro', dur: () => 0, ...o });
export const HABS = [
  H({id:'presa',n:'Presa Jurada',b:'Presa',c:'Caçador',max:n=>1+(n>=4)+(n>=7)+(n>=10),k:'fraco',el:'Terra',cor:'#ecb359',d:'Marque uma criatura. Retire em Efeitos ou na ficha do caçador. Cada nova presa substitui a anterior.'}),
  H({id:'flechas-runicas',n:'Munições Rúnicas',b:'Munições',c:'Caçador',min:3,max:(n,m)=>pos(m.sab+Math.floor(n/2)),k:'impacto',el:'',cor:'#95e2bc',d:'Munições com runas da sua mana primordial ou da de um aliado que as toque. Sabedoria (mod.) + metade do nível por Descanso.'}),
  H({id:'armadilhas',n:'Armadilheiro',b:'Armadilhas',c:'Caçador',min:1,max:n=>2+(n>=4)+(n>=7)+(n>=10),k:'fraco',el:'Terra',cor:'#b89157',d:'Armadilhas fabricadas por dia (1 hora cada). CD 10 + mod. de Sabedoria + nível; Dado de Armadilha 1d8 (1d10 no 4º, 2d6 no 7º, 2d8 no 10º).'}),
  H({id:'julgamento',n:'Indulgência e Julgamento',b:'Julgamento',c:'Paladino',min:4,max:()=>1,k:'impacto',el:'dv',cor:'#ffd77a',d:'Ação Padrão contra criatura a até 1,5 m com metade ou menos dos PV: Vontade CD 10 + mod. de Carisma + metade do nível; falha 1d6 por nível de paladino (metade no sucesso).'}),
  H({id:'dobras',n:'Dobrador de Essência',b:'Dobras',c:'Elementar',min:4,max:n=>2+(n>=6)+(n>=8)+(n>=10),k:'invoca',el:'',cor:'#ab94ed',d:'Um dado por dobra. D4 para magia comum, um passo acima a cada categoria.'}),
  H({ id: 'asas-demoniacas', n: 'Asas Demoníacas', b: 'Asas Demoníacas', c: 'Raça', max: () => 1, dur: () => 10, rec: 'curto', k: 'transf', el: 'Trevas', cor: '#ac88ed', d: 'Ação Bônus. Voo de 9 m por 1 minuto (10 rodadas), uma vez por Descanso. A raça recebe +2 em Voo. Ajuste a altura em Voo e altitude.' }),
  H({ id: 'foco-caca', n: 'Foco de Caça', b: 'Foco', c: 'Caçador', max: nv => [2, 2, 2, 3, 3, 3, 4, 4, 4, 5][Math.min(10, nv) - 1], k: 'forca', cor: '#8fcf6a', d: '1 ponto por habilidade de foco (Preparo gasta 2).' }),
  H({ id: 'gaia-invoca', n: 'Invocação grátis', b: 'Invocar', c: 'Discípulo de Gaia', max: () => 1, rec: 'curto', k: 'invoca', el: '', cor: '#6fd08c', d: 'Ligação Primordial: Invocar Espírito da Natureza na maior categoria sem PM, 1 vez por Descanso (rodada completa).' }),
  H({ id: 'gaia-espinho', n: 'Segredo Espinhoso', b: 'Espinhos', c: 'Discípulo de Gaia', opc: 1, max: (nv, md) => pos(3 + md.sab), k: 'impacto', el: 'Terra', cor: '#9bbd4a', d: 'Chicote de Espinhos sem PM, 3 + mod. de Sabedoria vezes por dia.' }),
  H({ id: 'gaia-perfume', n: 'Segredo Perfumado', b: 'Perfumado', c: 'Discípulo de Gaia', opc: 1, max: (nv, md, f) => 1 + vezesPerfume(f), k: 'forca', el: 'Criação', cor: '#e59ad8', d: '2d20 (fica o maior) num teste de perícia de Carisma, 2 vezes ao dia (+1 por escolha adicional).' }),
  H({ id: 'gaia-fruto', n: 'Segredo Frutífero', b: 'Frutos', c: 'Discípulo de Gaia', opc: 1, max: () => 1, rec: 'curto', k: 'cura', el: 'Criação', cor: '#f0a05a', d: 'Cria frutos (metade do nível de Gaia), 1 vez por Descanso.' }),
  H({ id: 'surto', n: 'Surto Elemental', b: 'Surto', c: 'Elementar', dur: (nv, md) => Math.max(1, 3 + md.int), max: () => 1, rec: 'curto', k: 'forca', el: '', cor: '#b98cff', d: 'Ação Padrão: 3 + mod. de Inteligência rodadas e recupera mod. de Inteligência + metade do nível em PM. 1 vez por Descanso.' }),
  H({ id: 'resil', n: 'Resiliência', cu: 'Resil.', b: 'Resiliência', c: 'Escudeiro', max: (nv, md) => pos(5 + nv + md.con), rec: 'meio', k: 'escudo', cor: '#c9a35a', d: 'Reduz o dano (até 2, +2 nos níveis 4, 7 e 10) gastando o mesmo tanto; atingido por ataque recupera 2 (+2 nos mesmos níveis). O Descanso devolve até a metade.' }),
  H({ id: 'postura', n: 'Postura Defensiva', cu: 'Postura', c: 'Escudeiro', min: 2, tog: 1, k: 'escudo', dur: (nv, md) => Math.max(1, md.con), d: 'Ação Padrão: −2 no ataque e metade do deslocamento; dura mod. de Constituição rodadas. Desfaz com Ação Livre.' }),
  H({ id: 'mente', n: 'Mente Paciente', b: 'Mente', c: 'Monge', min: 2, max: nv => 2 + (nv >= 4) + (nv >= 7) + (nv >= 10), k: 'forca', el: 'Luz', cor: '#f2e2a0', d: 'Soma 1d4 (1d6 no 5º nível) a uma salvaguarda.' }),
  H({ id: 'pal-divina', n: 'Habilidade Divina', b: 'Divina', c: 'Paladino', max: () => 1, k: 'dv', cor: '#ffd77a', dur: (nv, md) => Math.max(1, 3 + md.car), d: 'A habilidade da sua divindade, 3 + mod. de Carisma rodadas, 1 vez por Descanso.' }),
  H({ id: 'pal-magia', n: 'Magia Divina', b: 'Magia div.', c: 'Paladino', min: 2, max: () => 1, k: 'impacto', el: 'dv', cor: '#ffe9a8', d: 'Magia da divindade sem PM (Comum; Incomum no 4º, Sagrada no 7º, Lendária no 10º), 1 vez por Descanso.' }),
  H({ id: 'pal-arma', n: 'Arma Abençoada', cu: 'Arma aben.', c: 'Paladino', tog: 1, k: 'arma', el: 'dv', d: 'Empunhar a arma da divindade (+1 no 3º nível, +2 no 5º, +3 no 7º, +4 no 9º).' }),
  H({ id: 'kiai', n: 'Kiai', b: 'Kiai', c: 'Samurai', max: (nv, md) => pos(md.sab), rec: 'curto', k: 'impacto', cor: '#ff8a5a', d: 'Errou o ataque: Ação Bônus, +1d4 na jogada. Mod. de Sabedoria vezes por Descanso.' }),
  H({ id:'ketto', n:'Kettō', b:'Kettō', c:'Samurai', min:3, max:n=>1+(n>=6)+(n>=9), rec:'curto', k:'impacto', cor:'#ed7272', d:'Ação Livre. Desafie uma criatura que possa ver: PV temporários iguais ao nível de Samurai + Sabedoria, +1 nas salvaguardas contra magias e habilidades dela, +1 na Defesa de Manobra contra ela e −2 na CA contra os demais. Pode ativar um Kata de graça, só contra ela. Termina se um dos dois ficar inconsciente ou morrer, ou no fim do combate.' }),
  H({ id:'kamae', n:'Kamae no Waza', b:'Kamae', c:'Samurai', min:4, max:(nv,md)=>Math.max(1,md.sab), rec:'curto', k:'transf', cor:'#88d9e6', dur:()=>10, d:'Ação Bônus. Trocar de postura mantém o tempo e não gasta uso. Termina ao cair, ficar incapacitado ou contido.' }),
  H({ id: 'sento', n: 'Sentō no Kata', b: 'Kata', c: 'Samurai', min: 2, max: () => 2, rec: 'curto', k: 'transf', cor: '#e0607a', dur: (nv, md) => Math.max(1, 3 + md.sab), d: 'Kata da Tartaruga (RD 1/Físico e 1/Mágico), do Falcão (+1 no ataque) ou do Tigre (+2 no dano com armas); a RD e o ataque sobem 1, e o dano 2, no 6º e no 10º nível. 3 + mod. de Sabedoria rodadas, 2 vezes por Descanso.' }),
  H({ id: 'furia', n: 'Fúria Incontrolável', b: 'Fúria', c: 'Berserker', max: () => 2, rec: 'curto', k: 'transf', el: 'Fúria', cor: '#e0323f', dur: (nv, md, f) => Math.max(1, 3 + (temTal(f, 'Fúria Prolongada') ? 2 : 1) * Math.min(md.con, f.app?.conBase ?? md.con)), d: 'Ação Bônus: +4 FOR e CON, +1 Von., −2 CA; 3 + mod. de Constituição rodadas (o dobro do mod. com Fúria Prolongada). Ao terminar, 1 nível de exaustão. 2 vezes, volta no Descanso.' }),
  H({ id: 'estrategista', n: 'Estrategista', b: 'Estrategista', c: 'Guerreiro', min: 2, max: () => 1, k: 'tele', cor: '#7ab8e8', d: 'Ao rolar iniciativa, você e aliados a 9 m movem até 3 m. 1 vez por Descanso.' }),
  H({ id: 'grito', n: 'Grito de Guerra', b: 'Grito', c: 'Guerreiro', min: 7, max: () => 2, k: 'forca', cor: '#f0b04a', d: 'Ação Bônus: aliados a 9 m +1 no ataque até o seu próximo turno. 2 vezes por Descanso.' }),
  H({ id: 'impulso', n: 'Impulso Decisivo', b: 'Impulso', c: 'Guerreiro', min: 10, max: () => 1, rec: 'combate', k: 'forca', cor: '#f07a4a', d: 'Uma Ação Padrão a mais neste turno, 1 vez por combate.' }),
  H({ id: 'espec-marcial', n: 'Especialização Marcial', b: 'Espec.', c: 'Guerreiro', min: 5, max: nv => Math.floor(nv / 2), k: 'impacto', cor: '#f0c050', d: 'Ação Bônus ao realizar a ação Atacar: mais um ataque com a mesma arma, sem a Força no dano.' }),
  H({ id: 'resposta', n: 'Resposta Tática', b: 'Resposta', c: 'Guerreiro', min: 8, max: () => 3, k: 'arma', cor: '#6fb8f0', d: 'Use a sua Reação para dar uma Reação a mais a um aliado a até 9 m. 3 vezes por Descanso.' }),
  /* talentos */
  H({ id: 't-fort', n: 'Grande Fortitude Aprimorada', cu: 'Fort. de novo', b: 'Fort.', c: 'Talento', max: () => 1, k: 'escudo', cor: '#7fd89a', d: 'Role de novo uma salvaguarda de Fort. Decida antes de saber se passou e use o segundo resultado. 1 vez por Descanso.' }),
  H({ id: 't-ref', n: 'Reflexos Rápidos Aprimorados', cu: 'Ref. de novo', b: 'Ref.', c: 'Talento', max: () => 1, k: 'escudo', cor: '#8fe8d8', d: 'Role de novo uma salvaguarda de Ref. Decida antes de saber se passou e use o segundo resultado. 1 vez por Descanso.' }),
  H({ id: 't-von', n: 'Vontade de Ferro Aprimorada', cu: 'Von. de novo', b: 'Von.', c: 'Talento', max: () => 1, k: 'escudo', cor: '#a8b4ff', d: 'Role de novo uma salvaguarda de Von. Decida antes de saber se passou e use o segundo resultado. 1 vez por Descanso.' }),
  H({ id: 't-foco-exp', n: 'Foco Expandido', b: 'Foco exp.', c: 'Talento', max: () => 1, k: 'arma', el: '', cor: '#a98cff', d: 'Guarda uma magia no Foco Elemental e solta com Ação Bônus, 1 vez por Descanso.' }),
  /* origens (Ficha 0.52.0): `o` = a origem; o nível é o do personagem */
  H({ id: 'o-mistura', n: 'Mistura Rápida', b: 'Mistura', c: 'Origem', o: 'Alquimista', max: () => 1, k: 'cura', el: 'Água', cor: '#7fd89a', d: 'Ação Padrão e Ação de Movimento: Poção de Cura Menor ou de Mana Menor, que restaura a mais o seu nível de personagem. 1 vez por Descanso.' }),
  H({ id: 'o-casca', n: 'Casca Grossa', cu: 'Casca', b: 'Casca', c: 'Origem', o: 'Escravo', max: () => 1, k: 'escudo', el: 'Terra', cor: '#b89157', d: 'Reduzido a 0 PV sem morrer, continua de pé até o fim do seu próximo turno, só com uma Ação Padrão ou de Movimento e Ações Livres. Dano sofrido conta como falha. 1 vez por Descanso.' }),
  H({ id: 'o-bencao', n: 'Bênção', b: 'Bênção', c: 'Origem', o: 'Filho do Templo', max: () => 1, k: 'forca', el: 'Luz', cor: '#ffe08a', d: '+1d4 num teste de atributo, de perícia ou salvaguarda, depois de rolar e antes de saber o resultado. 1 vez por Descanso.' }),
  H({ id: 'o-privilegiado', n: 'Privilegiado', b: 'Nome', c: 'Origem', o: 'Nobre', max: () => 1, k: 'forca', el: 'Luz', cor: '#e8c65a', d: 'Role de novo Blefar, Diplomacia ou Intimidação contra quem entende o seu idioma e fique com o melhor. 1 vez por Descanso.' }),
  H({ id: 'o-comida', n: 'Comida de Verdade', cu: 'Refeição', b: 'Refeição', c: 'Origem', o: 'Cozinheiro de Estrada', max: () => 1, k: 'cura', el: 'Fogo', cor: '#f0a05a', d: 'Ofícios (culinária) CD 15, com rações e utensílios: até 4 criaturas recebem PM temporários (1; 2 no 6º nível; 3 no 10º). 1 vez por Descanso.' }),
  H({ id: 'o-li', n: 'Já Li Sobre Isso', cu: 'Já li', b: 'Já Li', c: 'Origem', o: 'Estudioso', max: nv => 1 + (nv >= 6) + (nv >= 10), k: 'forca', el: 'Luz', cor: '#a8b4ff', d: 'Role de novo um teste de Conhecimento e fique com o melhor. Mais um uso no 6º e no 10º nível.' }),
  H({ id: 'o-desconfiado', n: 'Passo Desconfiado', cu: 'Desconfiado', b: 'Desconfiado', c: 'Origem', o: 'Explorador de Ruínas', max: () => 1, k: 'escudo', el: 'Terra', cor: '#c9b27a', d: 'Reação, quando você ou um aliado a até 9 m aciona uma armadilha: +4 na Salvaguarda ou na CA contra ela. 1 vez por Descanso.' }),
  H({ id: 'o-arrancada', n: 'Arrancada', b: 'Arrancada', c: 'Origem', o: 'Mensageiro', max: nv => 1 + (nv >= 6) + (nv >= 10), k: 'tele', el: 'Ar', cor: '#8fe8d8', d: 'Ação Bônus: +3 m de deslocamento até o fim do turno, uma vez por turno. Soma com os +3 m da primeira rodada. Mais um uso no 6º e no 10º nível.' }),
  H({ id: 't-ataque-pod', n: 'Ataque Poderoso', cu: 'At. poderoso', c: 'Talento', tog: 1, k: 'forca', dur: () => 1, d: '−1 nos ataques corpo a corpo e +2 no dano (+3 com duas mãos, +1 na mão inábil), e de novo a cada 4 de BBA. Até o início do seu próximo turno.' }),
  H({ id: 't-arma-cons', n: 'Arma Consagrada', cu: 'Consagrada', c: 'Talento', tog: 1, k: 'arma', el: 'Luz', d: 'Empunhando a Arma Abençoada: +1 em todas as salvaguardas.' })
];
export const habDe = id => HABS.find(h => h.id === id) || null;
/* níveis por classe: "Caçador 3 / Paladino 2" (ficha do app) ou o texto escrito em Habilidades */
export function niveis(f) {
  const t = (f.app && f.app.cls) || '', m = {};   // só com a ficha do app vinculada (classe e nível automáticos)
  for (const p of String(t).split('/')) { const x = p.trim().match(/^(.*?)\s*(\d+)?$/); if (x && x[1]) m[nrm(x[1])] = (m[nrm(x[1])] || 0) + (+x[2] || 1); }
  return m;
}
const MD0 = { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 };
import { totais } from './modificadores.js';
export const mods = f => totais(f).md;
// Backups mais antigos podem trazer só os atributos, sem tot.md.
export function totaisFicha(x, anterior) {
  const t = x.tot || {}, md = { ...t.md };
  for (const k of Object.keys(MD0)) {
    const valor = [x.f?.[k + '_t'], x.f?.[k]].find(v => v != null && v !== '' && Number.isFinite(+v));
    if (valor != null && (md[k] == null || md[k] === '')) md[k] = Math.floor((+valor - 10) / 2);
  }
  if (!Object.keys(md).length) return x.tot || anterior || null;
  return { ...t, md };
}
const temTal = (f, n) => ((f.app && f.app.tal) || []).some(t => nrm(t) === nrm(n));
export const demonio = f => /^(demonios?|demoniac[oa]s?|raca demoniaca)$/.test(nrm(f.app?.raca));
export const nivelDe = (f, h) => h.id === 'asas-demoniacas' ? Number(demonio(f)) : h.c === 'Origem' ? (nrm(f.app?.orig) === nrm(h.o) ? Math.max(1, Object.values(niveis(f)).reduce((s, n) => s + n, 0)) : 0) : h.c === 'Talento' ? (temTal(f, h.n) ? 1 : 0) : (niveis(f)[nrm(h.c)] || 0);

/* habilidades que o personagem tem agora */
export function disponiveis(f) {
  const on = f.habOn || [];
  return HABS.filter(h => { const nv = nivelDe(f, h); return nv >= h.min && (!h.opc || (gaiaDaFicha(f) ? temSegredo(f,h.n) : on.includes(h.id))); });
}
/* opcionais que ainda dá para ligar (segredos da classe que tem; os talentos vêm da ficha do app) */
export const opcionais = f => gaiaDaFicha(f)?[]:HABS.filter(h => h.opc && (niveis(f)[nrm(h.c)] || 0) >= h.min && !(f.habOn || []).includes(h.id));

// Usos por descanso sincronizam com a conta. Um efeito temporário não concede
// permanentemente usos adicionais a cada ativação e desativação.
function modsBase(f){
  const md={};
  for(const k of Object.keys(MD0)){
    const valor=f.app?.dados?.atr?.[k]??f.baseManual?.[k];
    md[k]=valor!=null?Math.floor((valor-10)/2):num(f.mdM?.[k]??f.app?.tot?.md?.[k]);
  }
  return md;
}
export const maxDe = (f, h) => Math.max(0, Math.round(h.max(nivelDe(f, h), modsBase(f), f) || 0));
export const durAuto = (f, h) => Math.max(0, Math.round(h.dur(nivelDe(f, h), h.id==='furia'?modsBase(f):mods(f), f) || 0));
export const durManual = (f, h) => Math.max(0, Math.round(num(h.id === 'surto' ? f.surtoR : f.habDur?.[h.id])));
export const durDe = (f, h) => h.id==='asas-demoniacas'?10:durManual(f, h) || durAuto(f, h);
/* níveis e Inteligência para as contas das técnicas (tecnicas.js) */
export const contextoDe = f => contexto(f, mods(f).int);
export function rodadasEfeito(f, e) {
  if (num(f.efxR) > 0) return num(f.efxR);
  const t = tecnica(e.n);
  if (t?.dur && !HABS.some(h => h.n === e.n)) return Math.max(1, t.dur(contextoDe(f)));
  const h = /^dv-/.test(e.k) ? habDe('pal-divina') : HABS.find(h => h.n === e.n);
  return h && (f.app || durManual(f, h)) ? durDe(f, h) : 0;
}
export function limiteAuto(f, r) {
  const m = maxDe(f, habDe(r.hab));
  // A Ficha adiciona a diferença ao subir e só limita o saldo ao descer.
  const anterior = r.m == null || r.m === '' ? m : num(r.m);
  const v = r.v == null || r.v === '' ? m : num(r.v) + pos(m - anterior);
  return { ...r, m, v: Math.min(m, pos(v)), mAuto: true, mf: 0 };
}

/* elemento e tipo visual (o Paladino segue a divindade) */
export function visual(f, h) {
  const dv = divDe(f), mg = h.id === 'pal-magia' && magDiv(f) && efeitoDe(magDiv(f));
  if (mg) return { k: mg.k, el: mg.el || dv[2] };
  return { k: h.k === 'dv' ? dv[3] : h.k, el: h.el === 'dv' ? dv[2] : h.el };
}
/* nome do efeito contínuo daquela habilidade */
export function nomeEfx(f, h) {
  if (h.id === 'pal-divina') return divDe(f)[1];
  if (h.id === 'pal-magia' && magDiv(f)) return magDiv(f);
  if (h.id === 'sento') return 'Kata ' + kataDe(f)[0];
  return h.n;
}

/* cria/atualiza os saldos das habilidades; devolve a lista nova ou null se nada mudou */
export function sincHab(f) {
  const tem = new Set(), rec = [...(f.rec || [])]; let mudou = false;
  for (const h of disponiveis(f)) {
    if (h.tog) continue;
    tem.add(h.id);
    const m = maxDe(f, h), i = rec.findIndex(r => r.hab === h.id);
    if (i < 0) { rec.push({ id: novoId(), hab: h.id, n: h.b || h.n, v: m, m, cor: h.cor || '#d8b25a', lado: 'dir' }); mudou = true; continue; }
    let r = rec[i];
    if (h.id==='kiai'&&r.n===h.n.toUpperCase()) { rec[i]=r={...r,n:h.n}; mudou=true; }
    // Flechas Rúnicas virou Munições Rúnicas (livro de 18/12): o saldo fica, só o nome muda
    if (h.id === 'flechas-runicas' && r.n === 'Flechas') { r = rec[i] = { ...r, n: h.b }; mudou = true; }
    if (r.m == null || r.m === '' || (r.mAuto !== false && !r.mf && num(r.m) !== m)) {
      rec[i] = limiteAuto(f, r); mudou = true;
    } else if (r.v == null || r.v === '') {
      rec[i] = { ...r, v: num(r.m) }; mudou = true;
    }
  }
  const l = rec.filter(r => !r.hab || tem.has(r.hab) || (r.mAuto === false && !(gaiaDaFicha(f)&&habDe(r.hab)?.opc)));
  if (l.length !== rec.length) mudou = true;
  return mudou ? l : null;
}

/* Resiliência: quanto reduz e quanto recupera ao ser atingido */
export const passoResil = f => 2 * (1 + (niveis(f).escudeiro >= 4) + (niveis(f).escudeiro >= 7) + (niveis(f).escudeiro >= 10));

/* Descanso: devolve todos os usos (a Resiliência até a metade do máximo) */
export function descansa(f) {
  return (f.rec || []).map(r => {
    const h = habDe(r.hab); if (!h) return r;
    return { ...r, v: h.rec === 'meio' ? Math.max(num(r.v), Math.floor(num(r.m) / 2)) : num(r.m) };
  });
}
