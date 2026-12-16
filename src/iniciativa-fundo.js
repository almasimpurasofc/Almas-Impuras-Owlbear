/* Página de fundo da extensão "Almas Impuras · Iniciativa" (manifest-iniciativa.json):
   menu do token "Entrar ou sair da iniciativa" e o "Sua vez!" / "Vez de …" sobre o token da vez
   (item local preso ao token; some quando ninguém está na vez). A extensão principal não mostra nada da iniciativa. */
import OBR, { buildText } from '@owlbear-rodeo/sdk';
import { ID, fichaDe, podeEditar } from './comum.js';
import { geoToken } from './geometria.js';
import { INI, iniDe, menuIniciativa } from './iniciativa.js';

const VEZ = ID + '/ini-vez';
let papel = 'PLAYER', eu = '', dpi = 150, ultimo = '';

async function rotulo() {
  if (!(await OBR.scene.isReady())) { ultimo = ''; return; }
  const ini = iniDe(await OBR.scene.getMetadata()), atual = ini.lista[ini.vez];
  const [t] = atual ? await OBR.scene.items.getItems([atual.tok]) : [];
  let quer = null;
  if (t && (t.visible || papel === 'GM')) {
    const g = geoToken(t, dpi), f = fichaDe(t), meu = papel !== 'GM' && f && podeEditar(t, f, papel, eu);
    const fs = Math.max(10, g.r * 0.24), w = fs * 10, h = fs * 1.4;
    quer = { tok: t.id, txt: meu ? 'Sua vez!' : 'Vez de ' + (t.name || atual.n), x: g.cx - w / 2, y: g.cy - g.r * 1.27 - fs - h / 2, fs, w, h };
  }
  const sig = JSON.stringify(quer);
  if (sig === ultimo) return;
  ultimo = sig;
  const velhos = await OBR.scene.local.getItems(i => !!(i.metadata && i.metadata[VEZ]));
  if (velhos.length) await OBR.scene.local.deleteItems(velhos.map(i => i.id));
  if (!quer) return;
  await OBR.scene.local.addItems([buildText().id(VEZ).name('Almas Impuras · vez').attachedTo(quer.tok).disableAttachmentBehavior(['SCALE', 'ROTATION', 'COPY', 'LOCKED'])
    .layer('ATTACHMENT').locked(true).disableHit(true).disableAutoZIndex(true).zIndex(6).metadata({ [VEZ]: true })
    .plainText(quer.txt).textType('PLAIN').width(quer.w).height(quer.h).fontSize(quer.fs).fontWeight(700).textAlign('CENTER').textAlignVertical('MIDDLE')
    .fillColor('#ffd77a').strokeColor('#000000').strokeOpacity(0.8).strokeWidth(Math.max(1, quer.fs * 0.1)).padding(0)
    .position({ x: quer.x, y: quer.y }).build()]);
}

OBR.onReady(async () => {
  papel = await OBR.player.getRole(); eu = await OBR.player.getId();
  await menuIniciativa();
  const pronta = async ok => { if (ok) { dpi = await OBR.scene.grid.getDpi(); } ultimo = ''; rotulo(); };
  OBR.scene.onReadyChange(pronta);
  OBR.scene.onMetadataChange(m => rotulo());
  OBR.scene.items.onChange(() => rotulo());
  OBR.player.onChange(p => { if (p.role !== papel) { papel = p.role; ultimo = ''; rotulo(); } });
  if (await OBR.scene.isReady()) pronta(true);
});
