import { nomeAtual } from './comum.js';
// O valor base (pm) e os descritores vêm do Grimório da Ficha.
export const ajustes = [0,25,50,75,100,-25,-50,-75,-100];
export function dadosCusto(e,f,op) {
  const foco = !!f.app?.foco?.some(n => nomeAtual(n) === e.n);
  const primordial = f.mana?.[0] || '';
  // Equinócio tem os dois descritores. A besta usa a mana escolhida antes da mira.
  const elementos = e.n==='Equinócio' ? ['Luz','Trevas'] : [e.el || op?.mana];
  return {base:e.pm, foco, primordial, elementos};
}
export function calcular(c,ajuste,manual) {
  if(manual!==undefined&&(!Number.isSafeInteger(manual)||manual<0||ajuste!==0))return null;
  if (!Number.isInteger(c.base) || c.base<0 || !ajustes.includes(ajuste) || !c.elementos[0]) return null;
  const acrescimo = !!(c.foco && c.primordial && !c.elementos.includes(c.primordial));
  const subtotal = acrescimo ? Math.ceil(c.base*3/2) : c.base;
  return {acrescimo,subtotal,final:manual??Math.ceil(subtotal*(100+ajuste)/100)};
}
