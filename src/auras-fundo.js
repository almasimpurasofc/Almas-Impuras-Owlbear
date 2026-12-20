/* Página de fundo da extensão "Almas Impuras · Auras" (manifest-auras.json).
   Lê a aura de cada token (metadata AURA, salva na cena) e mantém um efeito local preso a ele:
   camada DRAWING (acima do mapa, abaixo dos personagens), attachedTo, sem clique, sem mexer na escala do token.
   Só refaz o que mudou (assinatura por aura). */
import OBR, { buildEffect } from '@owlbear-rodeo/sdk';
import { AURA, auraDe, planoAura, AURA_SKSL } from './auras.js';
import { geoToken } from './geometria.js';
import { blocoToken } from './areas.js';

const TAG = AURA + '/desenho';
export function criaDesenhista(obr = OBR) {
  let papel = 'PLAYER', dpi = 150, rodando = false, deNovo = null;
  const feitos = new Map();          // id → assinatura
  const tokenOk = t => ['CHARACTER', 'MOUNT', 'PROP'].includes(t.layer) && (t.visible || papel === 'GM');
  function planos(itens) {
    const out = [];
    for (const t of itens) {
      const a = tokenOk(t) && auraDe(t);
      if (!a) continue;
      const g=geoToken(t,dpi), bloco=a.f==='quadrado'?blocoToken(t,dpi):null;
      // O anexo segue o token. Gerar cores e parâmetros apenas ao mudar a geometria ou o efeito.
      const sig=[a.e,a.f,a.n,dpi,g.r,bloco?.n].join('/');
      const id=AURA+':'+t.id;
      if(feitos.get(id)===sig)out.push({id,sig});
      else out.push({...planoAura(t.id,g,bloco,a,dpi),sig});
    }
    return out;
  }
  const constroi = p => buildEffect().id(p.id).name('Aura · Almas Impuras').effectType('STANDALONE').blendMode('SRC_OVER')
    .width(p.w).height(p.w).position({ x: p.x, y: p.y }).attachedTo(p.tok)
    .disableAttachmentBehavior(['SCALE', 'ROTATION', 'COPY', 'LOCKED'])
    .layer('DRAWING').zIndex(0).locked(true).disableHit(true).disableAutoZIndex(true)
    .sksl(AURA_SKSL).uniforms(p.uni).metadata({ [TAG]: true }).build();
  async function aplica(itens) {
    if (rodando) { deNovo = itens || deNovo || true; return; }
    rodando = true;
    try {
      let lista = itens;
      do {
        deNovo = null;
        if (!lista || lista === true) lista = await obr.scene.items.getItems();
        const quer = new Map(planos(lista).map(p => [p.id, p]));
        const sai = [...feitos.keys()].filter(id => !quer.has(id) || feitos.get(id) !== quer.get(id).sig);
        if (sai.length) { await obr.scene.local.deleteItems(sai); sai.forEach(id => feitos.delete(id)); }
        const novos = [...quer.values()].filter(p => !feitos.has(p.id));
        if (novos.length) { await obr.scene.local.addItems(novos.map(constroi)); novos.forEach(p => feitos.set(p.id, p.sig)); }
        lista = deNovo;
      } while (lista);
    } catch (e) { console.warn('[Auras]', e); feitos.clear(); }
    finally { rodando = false; }
  }
  /* ao entrar na cena (ou recarregar), apaga desenhos antigos desta extensão e redesenha */
  async function limpa() {
    feitos.clear();
    const velhos = await obr.scene.local.getItems(i => !!(i.metadata && i.metadata[TAG])).catch(() => []);
    if (velhos.length) await obr.scene.local.deleteItems(velhos.map(i => i.id)).catch(() => { });
  }
  return {
    aplica, limpa, feitos,
    set papel(v) { papel = v; }, get papel() { return papel; },
    set dpi(v) { dpi = v; }, get dpi() { return dpi; }
  };
}

if (typeof window !== 'undefined' && !window.__semIniciar) OBR.onReady(async () => {
  const D = criaDesenhista();
  D.papel = await OBR.player.getRole();
  const pronta = async ok => {
    if (!ok) { D.feitos.clear(); return; }
    D.dpi = await OBR.scene.grid.getDpi();
    await D.limpa();
    D.aplica();
  };
  OBR.scene.onReadyChange(pronta);
  OBR.scene.items.onChange(its => D.aplica(its));
  OBR.scene.grid.onChange(g => { if (g && g.dpi && g.dpi !== D.dpi) { D.dpi = g.dpi; D.aplica(); } });
  OBR.player.onChange(p => { if (p.role !== D.papel) { D.papel = p.role; D.aplica(); } });
  if (await OBR.scene.isReady()) pronta(true);
});
