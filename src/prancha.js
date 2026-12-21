/* Prancha Telúrica (0.24.3, pedido do autor): a placa é um item da cena (camada PROP, abaixo dos tokens),
   presa ao conjurador. Arrastar a placa a move sozinha (por exemplo, para baixo do conjurador) e ela continua
   seguindo o token. O ✕ do efeito abre a Conjuração para o arremesso em linha de 6 m (conjurar.js).
   Estado no efeito do conjurador: e.solta = {x,y} (placa parada no campo, fora do token) e e.voando (no ar,
   esperando a resposta "Atingiu uma criatura?"). Se não atingiu, a placa fica parada onde caiu (0.24.5, decisão do autor). */
import OBR, { buildPath, Command } from '@owlbear-rodeo/sdk';
import { ID, META, fichaDe, podeEditar } from './comum.js';
import { geoToken } from './geometria.js';

export const PRANCHA_N = 'Prancha Telúrica';
export const PRANCHA = ID + '/prancha';
export const idPrancha = (tok, eid) => ID + '/prancha:' + tok + ':' + eid;
export const idVeios = (tok, eid) => idPrancha(tok, eid) + ':veios';
export const pranchaDe = (f, eid) => (f?.efx || []).find(e => e.n === PRANCHA_N && (!eid || e.id === eid));

const pol = (pts, fecha = true) => pts.map(([x, y], i) => [i ? Command.LINE : Command.MOVE, x, y]).concat(fecha ? [[Command.CLOSE]] : []);
/* placa de 1 × 2 casas, centrada na posição do item */
export const formaPrancha = d => pol([[-d * .46, -d], [d * .46, -d * .96], [d * .48, d], [-d * .42, d * .97]]);
export const formaVeios = d => [...pol([[-d * .26, -d * .6], [0, -d * .2], [-d * .08, d * .3], [d * .2, d * .72]], false), ...pol([[d * .24, -d * .78], [d * .1, -d * .3]], false)];
/* ao lado do conjurador, onde a placa nasce e para onde volta */
export function aoLado(t, d) {
  const g = geoToken(t, d);
  return { x: g.cx + g.r * 1.08 + d * .47, y: g.cy };
}

// ROTATION no anexo impede herdar o giro do conjurador. O giro próprio
// usa a placa compartilhada, e o Owlbear gira os veios presos a ela.
export function menuGirarPrancha(icon) {
  return {
    id: PRANCHA + '/girar',
    icons: [{ icon, label: 'Girar prancha 45°', filter: {
      min: 1, max: 1, permissions: ['UPDATE'],
      every: [{ key: ['metadata', PRANCHA], value: undefined, operator: '!=' },
        { key: 'locked', value: false }, { key: 'disableHit', value: true, operator: '!=' }]
    } }],
    async onClick({ items }) {
      if (items.length !== 1) return;
      try {
        await OBR.scene.items.updateItems([items[0].id], lista => {
          for (const placa of lista) {
            const m = placa.metadata?.[PRANCHA];
            if (!m || placa.id !== idPrancha(m.tok, m.efx) || placa.locked || placa.disableHit) continue;
            placa.rotation = ((placa.rotation || 0) + 45) % 360;
          }
        });
      } catch {
        OBR.notification.show('Não foi possível girar a prancha.', 'WARNING');
      }
    }
  };
}

function constroi(t, e, d, pos) {
  const meta = { [PRANCHA]: { tok: t.id, efx: e.id } };
  const placa = buildPath().id(idPrancha(t.id, e.id)).name(PRANCHA_N).layer('PROP').position(pos).zIndex(1)
    .commands(formaPrancha(d)).fillColor('#6a5236').fillOpacity(.92).strokeColor('#a8875c').strokeOpacity(1).strokeWidth(d * .035)
    .disableAttachmentBehavior(['SCALE', 'ROTATION', 'COPY', 'LOCKED']).metadata(meta).visible(!e.voando);
  if (!e.solta) placa.attachedTo(t.id);
  const veios = buildPath().id(idVeios(t.id, e.id)).name(PRANCHA_N + ' · veios').layer('PROP').position(pos).zIndex(2)
    .commands(formaVeios(d)).fillOpacity(0).fillColor('#6a5236').strokeColor('#e0c48e').strokeOpacity(1).strokeWidth(d * .02)
    .attachedTo(idPrancha(t.id, e.id)).locked(true).disableHit(true).metadata(meta).visible(!e.voando);
  return [placa.build(), veios.build()];
}

/* Quem cuida da placa: quem lançou (e.por). Sem ele na sala, o mestre. Criar, soltar, prender e apagar. */
export function vigiarPranchas() {
  let fila = Promise.resolve(), esperando = new Set();
  const nascendo = new Map();
  return function vigiar(itens, papel, d) {
    const eu = OBR.player.id;
    const placas = new Map(itens.filter(i => i.metadata?.[PRANCHA]).map(i => [i.id, i]));
    const efeitos = [];
    for (const t of itens) {
      const f = t.metadata?.[META];
      for (const e of f?.efx || []) if (e.n === PRANCHA_N) efeitos.push({ t, e, f });
    }
    const quer = new Set(efeitos.flatMap(({ t, e }) => [idPrancha(t.id, e.id), idVeios(t.id, e.id)]));
    const sobras = [...placas.keys()].filter(id => !quer.has(id));
    if (!efeitos.length && !sobras.length) return;
    fila = fila.then(async () => {
      let ausentes = null;
      const cuido = async e => {
        if (e.por === eu) return true;
        if (papel !== 'GM') return false;
        ausentes ??= new Set((await OBR.party.getPlayers()).map(p => p.id));
        return !e.por || !ausentes.has(e.por);
      };
      // placa sem efeito (encerrado, acabou a duração, conjurador apagado): sai da cena
      if (sobras.length) await OBR.scene.items.deleteItems(sobras).catch(() => { });
      const novos = [], soltar = [], prender = [];
      for (const { t, e, f } of efeitos) {
        if (!podeEditar(t, f, papel, eu) || !(await cuido(e))) continue;
        const id = idPrancha(t.id, e.id), placa = placas.get(id);
        if (!placa) {
          // espera a animação de entrada antes de pôr a placa na mesa
          if (!nascendo.has(id)) nascendo.set(id, Date.now());
          if (Date.now() - nascendo.get(id) < 1100) {
            if (!esperando.has(id)) { esperando.add(id); setTimeout(() => { esperando.delete(id); OBR.scene.items.getItems().then(i => vigiar(i, papel, d)).catch(() => { }); }, 1150); }
            continue;
          }
          nascendo.delete(id);
          novos.push(...constroi(t, e, d, e.solta || aoLado(t, d)));
          continue;
        }
        const ve = !e.voando;
        // solta: só posiciona ao sair do token (depois o jogador pode arrastar a placa no campo)
        if (e.solta && (placa.attachedTo || placa.visible !== ve)) soltar.push({ id, e, mover: !!placa.attachedTo });
        else if (!e.solta && (placa.attachedTo !== t.id || placa.visible !== ve)) prender.push({ id, t, e, volta: placa.attachedTo !== t.id });
      }
      if (novos.length) await OBR.scene.items.addItems(novos).catch(console.warn);
      const mudar = [...soltar, ...prender];
      if (mudar.length) {
        const por = new Map(mudar.map(m => [m.id, m]));
        const ids = mudar.flatMap(m => [m.id, m.id + ':veios']);
        await OBR.scene.items.updateItems(ids, l => l.forEach(x => {
          const m = por.get(x.id) || por.get(x.id.replace(/:veios$/, ''));
          const veio = x.id.endsWith(':veios');
          x.visible = !m.e.voando;
          if (veio) return;
          if (m.e.solta) { if (m.mover) { x.attachedTo = undefined; x.position = { x: m.e.solta.x, y: m.e.solta.y }; } }
          else { x.attachedTo = m.t.id; if (m.volta) x.position = aoLado(m.t, d); }
        })).catch(console.warn);
      }
    }).catch(console.warn);
  };
}
