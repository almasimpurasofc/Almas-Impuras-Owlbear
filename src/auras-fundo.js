/* Página de fundo da extensão "Almas Impuras · Auras" (manifest-auras.json).
   Lê a aura de cada token (metadata AURA, salva na cena) e mantém um efeito local preso a ele:
   camada DRAWING (acima do mapa, abaixo dos personagens), attachedTo, sem clique, sem mexer na escala do token.
   Só refaz o que mudou (assinatura por aura). */
import OBR from '@owlbear-rodeo/sdk';
import { criaDesenhista } from './aura-desenho.js';
export { criaDesenhista };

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
