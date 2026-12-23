/* Efeitos criados na mesa (0.34.0): toca o visual ao usar e desenha o que dura em outras criaturas ou em áreas.
   Os shaders e o roteiro ficam em vfx-criados.js (sem o SDK, para o APP poder gerar a prévia). */
import OBR, { buildEffect } from '@owlbear-rodeo/sdk';
import { novoId, fichaDe } from './comum.js';
import { planejaEfx } from './efeitos.js';
import { hexRGB } from './aura.js';
import { geoToken } from './geometria.js';
import { blocoToken } from './areas.js';
import { reproduzirLote } from './vfx.js';
import { planejaMod } from './vfx-modificadores.js';
import { ANIMACOES, ELEMENTOS_MOD } from './modificadores.js';
import { temVisual, programaCriado, janelaArea, roteiro, coresCr, areaSegura } from './vfx-criados.js';

const v3 = h => { const [x, y, z] = hexRGB(h); return { x, y, z }; };
const uniformes = (uni, cores, prog, opac) => Object.entries({ k: 0, ...uni, ca: v3(cores[0]), cb: v3(cores[1]), prog, opac })
  .map(([name, v]) => ({ name, value: Array.isArray(v) ? { x: v[0], y: v[1] } : v }));

const casa = (t, d) => { const g = geoToken(t, d); return { x: g.cx / d, y: g.cy / d, r: g.r / d, id: t.id }; };

/* ao usar: e = {k, el, alvos: [ids], area}; tokens = Map dos alvos que este aparelho pode ver */
export async function animarCriado(t, e, tokens, d, C, sinal) {
  if (C.efxv === false || !temVisual(e.k)) return;
  const ids = Array.isArray(e.alvos) ? [...new Set(e.alvos)] : [], area = areaSegura(e.area);
  const alvos = ids.map(id => tokens.get(id)).filter(Boolean).map(x => casa(x, d));
  if (ids.length && !alvos.length && !area) return;   // nenhum alvo visível para este aparelho
  const cores = coresCr(e.el, (fichaDe(t) || {}).mana);
  for (const [ms, l] of roteiro(e.k, casa(t, d), alvos, area, janelaArea)) for (let i = 0; i < l.length && !sinal?.aborted; i += 12)
    await reproduzirLote(OBR.scene.local, l.slice(i, i + 12).map(x => {
      const b = buildEffect().id(novoId()).name('Efeito criado').effectType('STANDALONE').blendMode('SRC_OVER').width(x.l * d).height(x.l * d)
        .position({ x: x.x * d, y: x.y * d }).layer(area && x.sk !== 'crv' ? 'DRAWING' : 'ATTACHMENT').locked(true).disableHit(true)
        .sksl(programaCriado(x.sk)).uniforms(uniformes(x.uni, cores, 0, 1));
      if (x.tok) b.attachedTo(x.tok).disableAttachmentBehavior(['SCALE', 'ROTATION', 'COPY', 'LOCKED']);
      return { item: b.build() };
    }), ms, C.qual === 'desempenho', sinal);
}

/* enquanto dura, quando o efeito está em outras criaturas ou numa área: desenhado a partir da ficha de quem criou
   (e.criado e e.dirigido em f.efx). Os modificadores chegam aos alvos por beneficiarios.js. */
export function continuosCriados(out, t, f, visiveis, d, C) {
  if (C.efxv === false) return;
  for (const e of f.efx || []) {
    if (!e.criado || !e.dirigido) continue;
    const id = t.id + ':cr:' + e.id, k = temVisual(e.k) ? e.k : '';
    let area = areaSegura(e.area);
    if (area) {
      if (area.f === 'emanacao') area = { ...area, blk: blocoToken(t, d) };   // acompanha quem criou
      const j = janelaArea(area);
      out.push({ id: id + ':area', x: j.x * d, y: j.y * d, w: j.l * d, tipo: 'aura', sksl: 'cra-' + (k || 'nevoa'), z: .2, camada: 'DRAWING',
        uni: uniformes({ ...j.uni }, coresCr(e.el, f.mana), C.qual === 'desempenho' ? .5 : -1, k ? .8 : .45) });
    }
    const v = Object.values(e.valores || {}), sobe = v.some(x => x > 0) || !v.length && k === 'forca', desce = v.some(x => x < 0) || !v.length && k === 'fraco';
    for (const a of (Array.isArray(e.alvos) ? e.alvos : []).slice(0, 64)) {
      const x = visiveis.get(a); if (!x) continue;
      const g = geoToken(x, d), mod = !area && Object.hasOwn(ANIMACOES, k), el = e.el || (f.mana || [])[0], mat = mod && ELEMENTOS_MOD.includes(el);
      planejaMod(out, x, { elementais: mat ? [{ id: e.id, k, el }] : [], curaVisual: mod && k === 'cura', barreiraVisual: mod && k === 'escudo' ? el || 'Neutro' : '', positivo: sobe, negativo: desce }, g, C);
      if (k && !area && !mat) planejaEfx(out, x, { mana: f.mana, efx: [{ ...e, criado: !mod }] }, g, C, 0, id + ':' + a);
    }
  }
}
