/* Tipos de ação da ferramenta de alvos. "continuo" = vira um vínculo que fica na cena e acompanha
   os personagens até alguém desfazer (agarrão, concentração). */
export const ACOES = [
  { id: 'ataque', n: 'Ataque', cor: '#e0323f', d: 'Mira vermelha no alvo.' },
  { id: 'magia', n: 'Magia ofensiva', cor: null, d: 'Círculo rúnico na cor da mana primordial de quem conjura.' },
  { id: 'cura', n: 'Cura', cor: '#4fe08a', d: 'Brilho verde no alvo.' },
  { id: 'protecao', n: 'Proteção', cor: '#6fb6ff', d: 'Escudo translúcido sobre o alvo.' },
  { id: 'agarrao', n: 'Agarrão', cor: '#c9c1b2', continuo: true, d: 'Correntes ligando os dois enquanto durar.' },
  { id: 'fortalecimento', n: 'Fortalecimento', cor: '#f0c64a', d: 'Símbolo para cima no alvo.' },
  { id: 'enfraquecimento', n: 'Enfraquecimento', cor: '#b05ae8', d: 'Símbolo para baixo no alvo.' },
  { id: 'concentracao', n: 'Concentração', cor: '#6fe0ff', continuo: true, d: 'Vínculo mágico enquanto durar.' }
];
export const acaoDe = id => ACOES.find(a => a.id === id) || ACOES[0];
