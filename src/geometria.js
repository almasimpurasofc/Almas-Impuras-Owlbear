/* Geometria das barras curvas. Ângulos em graus, eixo y para baixo (como no Owlbear):
   0° = direita, 90° = baixo, 180° = esquerda, 270° = cima.
   Barra esquerda (PV): centrada em 180°, enche de baixo (180 − arco/2) para cima.
   Barra direita (PM): centrada em 0°, enche de baixo (arco/2) para cima (−arco/2). */
import { Command } from '@owlbear-rodeo/sdk';

const rad = g => g * Math.PI / 180;
export const ponto = (r, g) => [r * Math.cos(rad(g)), r * Math.sin(rad(g))];

/* anel entre r1 e r2, de a0 a a1 (graus), como polígono fechado (curvas suaves com muitos lados) */
export function anel(r1, r2, a0, a1, lados) {
  const n = Math.max(2, lados || Math.ceil(Math.abs(a1 - a0) / 4));
  const cmd = [];
  for (let i = 0; i <= n; i++) { const [x, y] = ponto(r2, a0 + (a1 - a0) * i / n); cmd.push([i ? Command.LINE : Command.MOVE, x, y]); }
  for (let i = n; i >= 0; i--) { const [x, y] = ponto(r1, a0 + (a1 - a0) * i / n); cmd.push([Command.LINE, x, y]); }
  cmd.push([Command.CLOSE]);
  return cmd;
}

/* trecho da barra preenchido pela fração f (0–1); lado 'esq' ou 'dir' */
export function trecho(lado, arco, f) {
  if (lado === 'esq') { const a0 = 180 - arco / 2; return [a0, a0 + arco * f]; }
  const a0 = arco / 2; return [a0, a0 - arco * f];
}

/* centro e raio do token (em unidades da cena). Para imagens: grid.offset é o ponto da imagem
   que fica em item.position; grid.dpi é quantos pixels da imagem cabem em 1 quadrado. */
export function geoToken(item, dpiCena) {
  const sx = Math.abs(item.scale?.x ?? 1), sy = Math.abs(item.scale?.y ?? 1);
  if (item.type === 'IMAGE' && item.image && item.grid) {
    const k = dpiCena / (item.grid.dpi || dpiCena);
    const w = item.image.width * k * sx, h = item.image.height * k * sy;
    const cx = item.position.x + (item.image.width / 2 - item.grid.offset.x) * k * sx;
    const cy = item.position.y + (item.image.height / 2 - item.grid.offset.y) * k * sy;
    return { cx, cy, r: Math.min(w, h) / 2 };
  }
  if (item.type === 'SHAPE') {
    const w = (item.width || dpiCena) * sx, h = (item.height || dpiCena) * sy;
    const circ = item.shapeType === 'CIRCLE' || item.shapeType === 'HEXAGON';
    return { cx: item.position.x + (circ ? 0 : w / 2), cy: item.position.y + (circ ? 0 : h / 2), r: Math.min(w, h) / 2 };
  }
  return { cx: item.position.x, cy: item.position.y, r: dpiCena / 2 };
}

/* nível da barra: normal / crítico (≤ 25%) / vazio */
export const estado = (v, m) => (m <= 0 ? 'normal' : v <= 0 ? 'vazio' : v / m <= 0.25 ? 'critico' : 'normal');

// Duas curvas de Bézier por lado bastam até o arco máximo de 170°.
// Mantém os extremos exatos e reduz o volume de comandos por atualização.
export function arcoBarra(r1,r2,a0,a1) {
  const n=Math.ceil(Math.abs(a1-a0)/90)||1;
  const cmd=[[Command.MOVE,...ponto(r2,a0)]];
  function curva(r,de,ate){
    const passo=(ate-de)/n, k=4/3*Math.tan(rad(passo)/4);
    let [x,y]=ponto(r,de);
    for(let i=1;i<=n;i++){
      const [u,v]=ponto(r,de+i*passo);
      cmd.push([Command.CUBIC,x-y*k,y+x*k,u+v*k,v-u*k,u,v]);
      x=u;y=v;
    }
  }
  curva(r2,a0,a1);
  cmd.push([Command.LINE,...ponto(r1,a1)]);
  curva(r1,a1,a0);
  cmd.push([Command.CLOSE]);
  return cmd;
}
