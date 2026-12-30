// Capítulos 3 e 7. Camadas e visibilidade são verificadas pela mira.
import { mods } from './habilidades.js';
import { dist35 } from './areas.js';
import { tecnica } from './tecnicas.js';

export const seletiva = n => n === 'Fado' || n === 'Equinócio';
export const alcance = n => n==='Lanças de Terra'?15:n==='Troca de Portais'?6:n==='Equinócio'||n==='Sombra Guia'||alcance9(n)?9:tecnica(n)?.m||0;
export const alcance9 = n => ['Grito de Guerra','Estrategista','Resposta Tática'].includes(n);
export function limite(n,f) {
  if(n==='Guardião do Refúgio')return Math.max(0,Math.floor(mods(f).sab));
  if(seletiva(n)||n==='Lanças de Terra'||n==='Sombra Guia')return 3;
  if(n==='Troca de Portais')return 2;
  if(n==='Kettō'||n==='Resposta Tática'||tecnica(n))return 1;
  return 64; // limite técnico do receptor de efeitos
}
export function perto(a,b,metros=9) {
  const gap=(u,v)=>Math.max(0,u-v-b.n+1,v-u-a.n+1);
  return dist35(gap(a.x,b.x),gap(a.y,b.y))<=metros/1.5;
}
