// Duplicatas de Sombra e Sombra Guia (livro de 30/12, cap. 7). O dado é rolado na mesa: aqui só se marca o resultado.
export const DUPLICATAS='Duplicatas de Sombra', GUIA='Sombra Guia';
export const quantas=e=>e?.n===DUPLICATAS?Math.max(0,Math.min(2,Number.isInteger(e.duplicatas)?e.duplicatas:2)):0;
export const duplicatas=f=>{const e=f?.efx?.find(e=>quantas(e)>0);return e?{id:e.id,duplicatas:quantas(e)}:null;};
export function gastarDuplicata(f,id){
  const e=f.efx?.find(x=>x.id===id),n=quantas(e);
  if(!n)return;
  return {efx:n===1?f.efx.filter(x=>x!==e):f.efx.map(x=>x===e?{...x,duplicatas:n-1}:x)};
}
// Cada criatura perde o efeito quando o dado dela é usado.
export function gastarGuia(f,id,alvo){
  const e=f.efx?.find(x=>x.id===id&&x.n===GUIA);
  if(!e?.alvos?.includes(alvo))return;
  const alvos=e.alvos.filter(a=>a!==alvo);
  return {efx:alvos.length?f.efx.map(x=>x===e?{...x,alvos}:x):f.efx.filter(x=>x!==e)};
}
