/* Página de fundo da extensão "Almas Impuras · Iniciativa" (manifest-iniciativa.json):
   menu do token "Entrar ou sair da iniciativa" e o "Sua vez!" / "Vez de …" sobre o token da vez
   (item local preso ao token; some quando ninguém está na vez). A extensão principal não mostra nada da iniciativa. */
import OBR, { buildText, buildPath, Command } from '@owlbear-rodeo/sdk';
import { ID, fichaDe, podeEditar, naMorte, pagina } from './comum.js';
import { geoToken } from './geometria.js';
import { iniDe, menuIniciativa, emCombate, modoTurno, TURNO, JANELA_TURNO, POS_TURNO, LARG_TURNO, posTurno, cantoTurno } from './iniciativa.js';

const VEZ = ID + '/ini-vez';
let papel = 'PLAYER', eu = '', dpi = 150, ultimo = '';

let ini, itens, ocupado=false, pendente=false;
async function rotulo(){
  if(!ini)return;
  pendente=true;
  if(ocupado)return;
  ocupado=true;
  try{
    while(pendente&&ini){
      pendente=false;
      const atual=ini.lista[ini.vez];
      const t=!atual?null:itens?itens.find(i=>i.id===atual.tok):(await OBR.scene.items.getItems([atual.tok]))[0];
      if(!pendente&&ini)await pintar(atual,t);
    }
  }catch(e){ultimo='';console.warn('[Iniciativa]',e);}
  finally{ocupado=false;}
}
async function pintar(atual,t){
  let quer = null;
  if (t && (t.visible || papel === 'GM')) {
    const g = geoToken(t, dpi), f = fichaDe(t), meu = papel !== 'GM' && f && podeEditar(t, f, papel, eu);
    /* faixa logo acima do token (acima dos ícones de condição, se houver), com uma ponta apontando para ele */
    const txt = (meu ? 'Sua vez!' : 'Vez de ' + (t.name || atual.n)) + (naMorte(f) ? ' · contra a morte' : ''), conds = (f && f.cond || []).filter(c => !c.s).length;
    const fs = Math.max(9, g.r * 0.19), w = fs * (0.62 * txt.length + 1.6), h = fs * 1.5, ponta = fs * 0.4;
    const base = g.cy - g.r * (conds ? 1.42 : 1.06) - ponta;
    quer = { tok: t.id, txt, meu, x: g.cx - w / 2, y: base - h, fs, w, h, ponta, cx: g.cx };
  }
  const sig = JSON.stringify(quer);
  if (sig === ultimo) return;
  ultimo = sig;
  const velhos = await OBR.scene.local.getItems(i => !!(i.metadata && i.metadata[VEZ]));
  if (velhos.length) await OBR.scene.local.deleteItems(velhos.map(i => i.id));
  if (!quer) return;
  const { x, y, w, h, ponta, cx, fs } = quer, rr = h * 0.5;
  const comum = b => b.attachedTo(quer.tok).disableAttachmentBehavior(['SCALE', 'ROTATION', 'COPY', 'LOCKED'])
    .layer('ATTACHMENT').locked(true).disableHit(true).disableAutoZIndex(true).metadata({ [VEZ]: true });
  /* placa arredondada com ponta embaixo */
  const arco = (ax, ay, a0, a1) => Array.from({ length: 7 }, (_, i) => { const a = a0 + (a1 - a0) * i / 6; return [Command.LINE, ax + rr * Math.cos(a), ay + rr * Math.sin(a)]; });
  const cmd = [[Command.MOVE, x + rr, y], [Command.LINE, x + w - rr, y], ...arco(x + w - rr, y + rr, -Math.PI / 2, Math.PI / 2),
    [Command.LINE, cx + ponta, y + h], [Command.LINE, cx, y + h + ponta], [Command.LINE, cx - ponta, y + h],
    [Command.LINE, x + rr, y + h], ...arco(x + rr, y + rr, Math.PI / 2, Math.PI * 1.5), [Command.CLOSE]];
  const cor = quer.meu ? '#ffd24a' : '#f2d08a';
  await OBR.scene.local.addItems([
    comum(buildPath()).id(VEZ + ':p').name('Almas Impuras · vez').zIndex(6).commands(cmd)
      .fillColor(quer.meu ? '#3a0a12' : '#1c0a10').fillOpacity(0.92).strokeColor(cor).strokeOpacity(1).strokeWidth(Math.max(1.5, fs * 0.12)).position({ x: 0, y: 0 }).build(),
    comum(buildText()).id(VEZ).name('Almas Impuras · vez').zIndex(7)
      .plainText(quer.txt).textType('PLAIN').width(w).height(h).fontSize(fs).fontWeight(800).textAlign('CENTER').textAlignVertical('MIDDLE')
      .fillColor(cor).strokeColor('#000000').strokeOpacity(0.9).strokeWidth(Math.max(1, fs * 0.08)).padding(0)
      .position({ x, y }).build()]);
}

/* painel do turno (turno.js): abre quando o combate começa e fecha no fim; a página acerta a própria altura */
let turnoAberto = false;
/* embaixo, a janela fica presa pela base: ao crescer, sobe em vez de sair da tela */
async function abreTurno() {
  const p = posTurno(), h = p.h || 48; let left = p.x, top = p.y;
  if (p.d || p.b) { const [vw, vh] = await Promise.all([OBR.viewport.getWidth(), OBR.viewport.getHeight()]); const c = cantoTurno(p, vw, vh, h); left = c.left + (p.d ? LARG_TURNO : 0); top = c.top + (p.b ? h : 0); }
  const o = { horizontal: p.d ? 'RIGHT' : 'LEFT', vertical: p.b ? 'BOTTOM' : 'TOP' };
  return OBR.popover.open({ id: JANELA_TURNO, url: pagina('turno.html'), width: LARG_TURNO, height: h, anchorReference: 'POSITION', anchorPosition: { left, top }, anchorOrigin: o, transformOrigin: o, hidePaper: true, disableClickAway: true, marginThreshold: 0 });
}
function janelaTurno() {
  const quer = !!ini && emCombate(ini) && modoTurno() !== 'nao';
  if (quer === turnoAberto) return;
  turnoAberto = quer;
  (quer ? abreTurno() : OBR.popover.close(JANELA_TURNO)).catch(e => { turnoAberto = !quer; console.warn('[Turno]', e); });
}
/* o painel foi arrastado (turno.js grava o lugar): uma janela do Owlbear não anda, então fecha e abre no lugar novo */
let mudando = Promise.resolve();
const mudaTurno = () => { mudando = mudando.then(async () => { if (!turnoAberto) return; await OBR.popover.close(JANELA_TURNO); if (turnoAberto) await abreTurno(); }).catch(e => console.warn('[Turno]', e)); };

OBR.onReady(async () => {
  papel = await OBR.player.getRole(); eu = await OBR.player.getId();
  await menuIniciativa();
  let cena=0;
  const pronta = async ok => {
    const chave=++cena;
    ini=itens=undefined;ultimo='';
    if(!ok)return janelaTurno();
    const [d,m]=await Promise.all([OBR.scene.grid.getDpi(),OBR.scene.getMetadata()]);
    if(chave!==cena)return;
    dpi=d;ini=iniDe(m);rotulo();janelaTurno();
  };
  addEventListener('storage',e=>{if(e.key===TURNO)janelaTurno();else if(e.key===POS_TURNO)mudaTurno();});
  // virar o aparelho troca as bordas de lugar
  try{screen.orientation?.addEventListener('change',()=>setTimeout(mudaTurno,400));}catch(e){}
  OBR.scene.onReadyChange(pronta);
  OBR.scene.onMetadataChange(m=>{ini=iniDe(m);rotulo();janelaTurno();});
  OBR.scene.items.onChange(l=>{itens=l;if(ini?.lista.length||ultimo!=='null')rotulo();});
  OBR.scene.grid.onChange(g=>{if(g?.dpi&&dpi!==g.dpi){dpi=g.dpi;rotulo();}});
  OBR.player.onChange(p => { if (p.role !== papel) { papel = p.role; ultimo = ''; rotulo(); } });
  if (await OBR.scene.isReady()) pronta(true);
});
