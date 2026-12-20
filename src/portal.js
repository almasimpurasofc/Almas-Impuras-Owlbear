/* Portal (0.25.1, pedido do autor): o lado de entrada e o de saída escolhidos deslizando o dedo na mira,
   setas mostrando a escolha, e o token solto no portal de entrada sai no quadrado vizinho à saída.
   e.pontos = [centro da entrada, centro da saída]; e.lados = [[dx,dy] lado da entrada, [dx,dy] lado da saída]
   (vetores de uma casa: o lado de onde se entra e o lado por onde se sai). */
import OBR, { Command } from '@owlbear-rodeo/sdk';
import { META, podeEditar } from './comum.js';
import { blocoToken } from './areas.js';
import { geoToken } from './geometria.js';

export const PORTAL = 'Portal';
/* direção de um deslize ou de um vetor, presa aos quatro lados da casa */
export function ladoDe(dx, dy) {
  if (!dx && !dy) return null;
  return Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx) || 0, 0] : [0, Math.sign(dy) || 0];
}
const inv = l => [0 - l[0] || 0, 0 - l[1] || 0];
/* sem deslize: entra pelo lado voltado ao conjurador e sai mantendo a direção */
export function ladoPadrao(i, p, de, lados) {
  if (i === 1) return lados[0] ? inv(lados[0]) : [1, 0];
  return ladoDe(de.x - p.x, de.y - p.y) || [-1, 0];
}
export const ladosValidos = l => Array.isArray(l) && l.length === 2 && l.every(v => Array.isArray(v) && v.length === 2 && Math.abs(v[0]) + Math.abs(v[1]) === 1);

/* seta (polígono fechado) de a para b */
function seta(a, b, d) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const h = d * .2, w = d * .06, c = { x: b.x - ux * h, y: b.y - uy * h };
  const pts = [[a.x + nx * w, a.y + ny * w], [c.x + nx * w, c.y + ny * w], [c.x + nx * h * .85, c.y + ny * h * .85], [b.x, b.y],
    [c.x - nx * h * .85, c.y - ny * h * .85], [c.x - nx * w, c.y - ny * w], [a.x - nx * w, a.y - ny * w]];
  return pts.map(([x, y], i) => [i ? Command.LINE : Command.MOVE, x, y]).concat([[Command.CLOSE]]);
}
/* entrada: seta de fora para dentro pelo lado escolhido; saída: de dentro para fora */
export function setaPortal(p, lado, saida, d) {
  const fora = { x: p.x + lado[0] * d * 1.02, y: p.y + lado[1] * d * 1.02 }, dentro = { x: p.x + lado[0] * d * .3, y: p.y + lado[1] * d * .3 };
  return saida ? seta(dentro, fora, d) : seta(fora, dentro, d);
}
export const casaDe = (p, d) => ({ x: Math.floor(p.x / d), y: Math.floor(p.y / d) });

/* Atravessar: um token Médio ou menor solto na casa da entrada, vindo do lado da entrada, sai na casa vizinha
   à saída, no lado escolhido. Quem soltou o token faz a mudança (o mestre, se o Owlbear não disser quem foi). */
export function vigiarPortais() {
  const antes = new Map(), indo = new Set();
  let fila = Promise.resolve();
  /* posição absoluta: o centro do token vai para o centro da casa (i, j); nunca soma o deslocamento duas vezes */
  const levar = (t, i, j, d) => {
    indo.add(t.id);
    antes.set(t.id, { x: (i + .5) * d, y: (j + .5) * d });
    fila = fila.then(() => OBR.scene.items.updateItems([t.id], l => l.forEach(x => {
      const g = geoToken(x, d);
      x.position = { x: x.position.x + (i + .5) * d - g.cx, y: x.position.y + (j + .5) * d - g.cy };
    }))).catch(console.warn).finally(() => indo.delete(t.id));
  };
  const livre = (tokens, t, alvo, papel, d) => !tokens.some(o => o.id !== t.id && (o.visible || papel === 'GM') && (() => { const k = blocoToken(o, d); return k.x <= alvo.x && alvo.x < k.x + k.n && k.y <= alvo.y && alvo.y < k.y + k.n; })());
  return function vigiar(itens, papel, d) {
    const portais = [];
    for (const t of itens) for (const e of t.metadata?.[META]?.efx || [])
      if (e.n === PORTAL && Array.isArray(e.pontos) && e.pontos.length === 2 && ladosValidos(e.lados)) portais.push(e);
    const tokens = itens.filter(i => ['CHARACTER', 'MOUNT'].includes(i.layer));
    const movidos = [];
    for (const t of tokens) {
      if (indo.has(t.id)) continue;   // a travessia deste token ainda está a caminho
      const g = geoToken(t, d), a = antes.get(t.id);
      antes.set(t.id, { x: g.cx, y: g.cy });
      if (a && (Math.abs(a.x - g.cx) > .5 || Math.abs(a.y - g.cy) > .5)) movidos.push({ t, a, g });
    }
    const presentes=new Set(tokens.map(t=>t.id));
    for(const id of antes.keys())if(!presentes.has(id))antes.delete(id);
    if (!portais.length || !movidos.length) return;
    const eu = OBR.player.id;
    for (const { t, a, g } of movidos) {
      const quem = t.lastModifiedUserId;
      if (quem ? quem !== eu : papel !== 'GM') continue;
      const b = blocoToken(t, d);
      for (const e of portais) {
        const ent = casaDe(e.pontos[0], d);
        if (b.n !== 1 || b.x !== ent.x || b.y !== ent.y) continue;
        const [L, X] = e.lados, cx = (ent.x + .5) * d, cy = (ent.y + .5) * d;
        if ((a.x - cx) * L[0] + (a.y - cy) * L[1] <= 0) { OBR.notification.show('Portal: entre pelo lado da seta.', 'WARNING'); break; }
        const sai = casaDe(e.pontos[1], d), alvo = { x: sai.x + X[0], y: sai.y + X[1] };
        if (papel !== 'GM' && t.locked) break;
        if (!livre(tokens, t, alvo, papel, d)) {
          // saída ocupada: não atravessa e é expulsa de volta para a casa antes do portal (a do lado da entrada)
          const volta = { x: ent.x + L[0], y: ent.y + L[1] };
          OBR.notification.show('Portal: a saída está ocupada. A criatura é expulsa de volta.', 'WARNING');
          if (livre(tokens, t, volta, papel, d)) levar(t, volta.x, volta.y, d);
          else levar(t, Math.floor(a.x / d), Math.floor(a.y / d), d);
          break;
        }
        levar(t, alvo.x, alvo.y, d);
        break;
      }
    }
  };
}
