/* Vínculos salvos em cenas anteriores à 0.9.5. */
export const ACOES = [
  { id: 'agarrao', n: 'Agarrão', cor: '#c9c1b2', continuo: true, d: 'Correntes ligando os dois enquanto durar.' },
  { id: 'concentracao', n: 'Concentração', cor: '#6fe0ff', continuo: true, d: 'Vínculo mágico enquanto durar.' }
];
export const acaoDe = id => ACOES.find(a => a.id === id) || ACOES[0];
