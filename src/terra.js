// O ID do efeito distingue uma nova conjuração de uma mira que ficou aberta.
export const DANCA='Dança das Lâminas';
export const AJUDANTE='Ajudante de Terra';
export const laminas=e=>e?.n===DANCA?Math.max(0,Math.min(3,Number.isInteger(e.laminas)?e.laminas:3)):0;
export const dancaAtiva=f=>f?.efx?.find(e=>laminas(e)>0);
export function gastarLamina(f,id,esperado){
  const efeito=f.efx?.find(e=>e.id===id);
  if(!esperado||laminas(efeito)!==esperado)return;
  return esperado===1?f.efx.filter(e=>e!==efeito):
    f.efx.map(e=>e===efeito?{...e,laminas:esperado-1}:e);
}
