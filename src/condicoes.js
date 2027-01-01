/* Condições de Almas Impuras 2e (capítulo de combate). Livro 0.2: quase todas têm regra própria;
   Amedrontado e Surdo são só citadas por magias, talentos e criaturas sem regra própria: valem os efeitos
   descritos por quem as causou. Ícones: public/cond/<id>.webp (painéis) e <id>.png (em volta do token), feitos no APP (ferramentas/emblemas/condicoes.py).
   cor = aro no token; tom = a cor do ícone, usada nos painéis. */
const SEM_REGRA = 'Citada no livro sem regra própria: siga o que diz o efeito que a causou.';
export const CONDICOES = [
  { id: 'agarrado', n: 'Agarrado', cor: '#9a6b32', tom: '#e6a648', d: 'Preso pela manobra Agarrar: deslocamento 0, −2 nas jogadas de ataque, sem armas de duas mãos nem Ataques de Oportunidade. Para escapar: ação e Teste de Manobra, com Força ou Destreza, contra a Defesa de Manobra de quem agarra. Termina se ele ficar Incapacitado ou se um efeito tirar a criatura do alcance dele.' },
  { id: 'caido', n: 'Caído', cor: '#7a5a3a', tom: '#d8b478', d: '−2 nas jogadas de ataque. Criaturas a até 1,5 m recebem +2 para atacá-la; ataques à distância contra ela sofrem −2. Pode rastejar (cada quadrado custa 1,5 m a mais). Levantar-se gasta metade do deslocamento máximo.' },
  { id: 'cego', n: 'Cego', cor: '#4a4f6a', tom: '#a9bbe6', d: 'Não enxerga: falha automaticamente em testes de Percepção ligados à visão. −2 nas jogadas de ataque; ataques contra ela recebem +2 (menos de quem também está cego).' },
  { id: 'contido', n: 'Contido', cor: '#3f6f86', tom: '#5fb4f0', d: 'Preso, congelado ou impedido de se mover: deslocamento 0, −2 nas jogadas de ataque e criaturas recebem +2 para atacá-la.' },
  { id: 'amedrontado', n: 'Amedrontado', cor: '#6a3fa0', tom: '#c668dc', d: SEM_REGRA },
  { id: 'confuso', n: 'Confuso', cor: '#a0508a', tom: '#f070c0', d: 'Não controla o que faz e não usa Reações. No início de cada turno, rola 1d4. 1: age normalmente. 2: não faz nada. 3: ataca a si mesma (dano da arma na mão, ou 1d4 + Força). 4: vai até a criatura mais próxima e a ataca.' },
  { id: 'envenenado', n: 'Envenenado', cor: '#3f8a3a', tom: '#b4e03c', d: '−2 nas jogadas de ataque, nas salvaguardas e nos testes de perícia.' },
  { id: 'exaustao', n: 'Exaustão', v: true, cor: '#8a7a3a', tom: '#ffc24a', d: 'Em níveis, até o 4º. 1º: −1 em ataques, salvaguardas e testes. 2º: −2 e sem Investidas. 3º: −4 e metade do deslocamento. 4º: Inconsciente até perder um nível. Um Descanso tira um nível.' },
  { id: 'incapacitado', n: 'Incapacitado', cor: '#6a6a6a', tom: '#cbb588', d: 'Não realiza ações nem usa Reações. Ataques contra ela recebem +2, e manobras contra ela têm sucesso automático. Um agarrador Incapacitado solta quem estava agarrado.' },
  { id: 'inconsciente', n: 'Inconsciente', cor: '#3a4f8a', tom: '#9a8cf4', d: 'Incapacitada e Caída, larga o que estiver segurando e não percebe o que acontece ao redor.' },
  { id: 'morrendo', n: 'Morrendo', cor: '#a3182b', tom: '#f0544a', d: '0 PV: Morrendo e Inconsciente. No início de cada turno, 1d20 sem modificadores: 10 ou mais é sucesso. Três sucessos, fica estável; três falhas, morre. 1 natural vale duas falhas; 20 natural recupera 1 PV. Sofrer dano é uma falha (duas se for crítico). Ação Padrão e Medicina CD 15, a até 1,5 m, estabiliza.' },
  { id: 'surpreso', n: 'Surpreso', cor: '#b8862a', tom: '#ffd24a', d: 'Não usa Reações nem realiza Ataques de Oportunidade. Ataques contra ela recebem +2.' },
  { id: 'surdo', n: 'Surdo', cor: '#5a6a7a', tom: '#4fd8b0', d: SEM_REGRA },
  { id: 'sangramento', n: 'Sangramento', cor: '#8a1020', tom: '#f0544a', v: true, d: 'Perde, no início de cada turno, Pontos de Vida iguais ao valor. Ataque Sangrento (Artimanha): valor = dados do Ataque Furtivo, por mod. de Inteligência rodadas, até recuperar PV.' }
];
export const NAO_ACUMULA = 'Uma criatura não pode ser afetada pela mesma condição mais de uma vez ao mesmo tempo.';
export const condDe = id => CONDICOES.find(c => c.id === id) || { id, n: id, cor: '#666', tom: '#999', d: '' };

/* ficha.cond: [{id, r: rodadas (0 = sem duração), v: valor (só Sangramento), o: origem, s: só o mestre e quem edita veem}] */
export function aplicaCond(f, id, extra = {}) {
  const l = (f.cond || []).filter(c => c.id !== id);   // não acumula: aplicar de novo renova
  return { cond: [...l, { id, r: 0, v: condDe(id).v ? 1 : 0, o: '', s: false, ...(f.cond || []).find(c => c.id === id), ...extra }] };
}
export const tiraCond = (f, id) => ({ cond: (f.cond || []).filter(c => c.id !== id) });

/* fim da rodada: conta 1 rodada em todas as condições com duração; devolve as que acabaram */
export function passaRodada(f) {
  const fim = [], cond = [];
  for (const c of f.cond || []) {
    if (c.r > 0) { if (c.r - 1 <= 0) { fim.push(c); continue; } cond.push({ ...c, r: c.r - 1 }); } else cond.push(c);
  }
  return { cond, fim };
}
