/* Ferramenta "Alvos" na barra do Owlbear: um modo para cada tipo de ação (acoes.js).
   - 1º toque num personagem seu (o mestre: qualquer um) = origem; ela já vem da seleção, se houver.
   - toques seguintes em outros tokens = marca ou desmarca alvos (vários de uma vez).
   - tocar na origem de novo ou no mapa vazio duas vezes = cancela.
   - Agarrão e Concentração viram vínculos: ficam na cena e seguem os dois até alguém desfazer
     (tocar de novo no mesmo alvo, no mesmo modo, ou ✕ no painel).
   A seleção de cada pessoa fica em metadata[ALVOS] da cena (todos veem); ao sair da ferramenta ela some. */
import OBR from '@owlbear-rodeo/sdk';
import { ID, META, ALVOS, VINC, fichaDe, podeEditar, novoId } from './comum.js';
import { ACOES, acaoDe } from './acoes.js';

export const FERRAMENTA = ID + '/alvos';
const modoId = a => ID + '/alvo/' + a;
const url = p => new URL(p, location.href).href;
const tokenOk = it => it && (it.layer === 'CHARACTER' || it.layer === 'MOUNT' || it.layer === 'PROP');

async function minha() { const m = await OBR.scene.getMetadata(); return ((m[ALVOS] || {})[OBR.player.id]) || null; }
async function grava(sel) {
  const m = await OBR.scene.getMetadata(), a = { ...(m[ALVOS] || {}) };
  if (sel) a[OBR.player.id] = { ...sel, t: Date.now() }; else delete a[OBR.player.id];
  await OBR.scene.setMetadata({ [ALVOS]: a });
}
export async function limpaAlvos() { await grava(null); }
export async function tiraVinculo(id) {
  const m = await OBR.scene.getMetadata();
  await OBR.scene.setMetadata({ [VINC]: (m[VINC] || []).filter(v => v.id !== id) });
}
async function alternaVinculo(tipo, de, para) {
  const m = await OBR.scene.getMetadata(), l = [...(m[VINC] || [])];
  const i = l.findIndex(v => v.tipo === tipo && v.de === de && (v.para || [])[0] === para);
  if (i >= 0) { l.splice(i, 1); OBR.notification.show(`${acaoDe(tipo).n} desfeito.`); }
  else { l.push({ id: novoId(), tipo, de, para: [para], t: Date.now(), por: OBR.player.id }); OBR.notification.show(`${acaoDe(tipo).n}: vínculo criado. Toque de novo no alvo para desfazer.`); }
  await OBR.scene.setMetadata({ [VINC]: l });
}

export async function ferramenta(papelDe) {
  const papel = () => papelDe();
  const podeOrigem = async it => papel() === 'GM' || podeEditar(it, fichaDe(it), papel(), OBR.player.id);
  await OBR.tool.create({
    id: FERRAMENTA, icons: [{ icon: url('acao/alvo.svg'), label: 'Alvos (Almas Impuras)' }],
    defaultMode: modoId('ataque')
  });
  for (const a of ACOES) {
    await OBR.tool.createMode({
      id: modoId(a.id),
      icons: [{ icon: url(`acao/${a.id}.svg`), label: `${a.n}${a.continuo ? ' (vínculo)' : ''}`, filter: { activeTools: [FERRAMENTA] } }],
      cursors: [{ cursor: 'crosshair' }],
      preventDrag: {},
      async onActivate() {
        const s = await minha();
        if (s) { if (s.tipo !== a.id) await grava({ ...s, tipo: a.id, para: a.continuo ? [] : s.para }); return; }
        const id = ((await OBR.player.getSelection()) || [])[0], it = id && (await OBR.scene.items.getItems([id]))[0];
        if (tokenOk(it) && await podeOrigem(it)) await grava({ tipo: a.id, de: it.id, para: [] });
      },
      async onToolClick(ctx, ev) {
        const it = ev.target && (ev.target.attachedTo ? (await OBR.scene.items.getItems([ev.target.attachedTo]))[0] : ev.target);
        const s = await minha();
        if (!tokenOk(it)) return false;
        if (!s || !s.de) {
          if (!(await podeOrigem(it))) { OBR.notification.show('Escolha primeiro um personagem seu como origem da ação.', 'WARNING'); return false; }
          await grava({ tipo: a.id, de: it.id, para: [] });
          OBR.notification.show(`Origem: ${it.name || 'personagem'}. Agora toque nos alvos.`);
          return false;
        }
        if (it.id === s.de) { await grava(null); return false; }
        if (a.continuo) { await alternaVinculo(a.id, s.de, it.id); return false; }
        const para = s.para.includes(it.id) ? s.para.filter(x => x !== it.id) : [...s.para, it.id];
        await grava({ ...s, tipo: a.id, para });
        return false;
      },
      async onToolDoubleClick(ctx, ev) { if (!ev.target) await grava(null); return false; },
      onKeyDown(ctx, ev) { if (ev.key === 'Escape') grava(null); }
    });
  }
  await OBR.tool.createAction({
    id: ID + '/alvo/limpar', icons: [{ icon: url('acao/limpar.svg'), label: 'Cancelar seleção de alvos', filter: { activeTools: [FERRAMENTA] } }],
    onClick() { grava(null); }
  });
  /* saiu da ferramenta: a seleção some (os vínculos ficam) */
  OBR.tool.onToolChange(id => { if (id !== FERRAMENTA) minha().then(s => s && grava(null)).catch(() => { }); });
}
