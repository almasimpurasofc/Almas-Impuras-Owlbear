/* Janela "Equipamentos" (itens.html?tok=<id>): o que o personagem carrega, com ícone e quantidade. Acompanha o token ao vivo. */
import OBR from '@owlbear-rodeo/sdk';
import { esc, META, fichaDe, visao, salaDe, podeEditar } from './comum.js';
import { grade } from './itens-grade.js';
import { JANELA_ITENS } from './itens-id.js';
const el = document.querySelector('#ig'), tok = new URLSearchParams(location.search).get('tok');
let item = null, papel = 'PLAYER', eu = '', sala = salaDe({}), feito = '';
function desenha() {
  const f = item && fichaDe(item), a = f && f.app, ve = f && (papel === 'GM' || podeEditar(item, f, papel, eu) || visao(item, f, papel, sala) === 'tudo');
  const corpo = !f ? '<p class="nt">Token não encontrado.</p>' : !ve ? '<p class="nt">O mestre não mostra os itens deste personagem.</p>' : !a ? '<p class="nt">Este token não está ligado a uma ficha do aplicativo.</p>'
    : !Array.isArray(a.inv) ? '<p class="nt">Os itens chegam assim que quem vinculou a ficha abrir o mapa na versão nova.</p>' : grade(a);
  const h = `<header class="tk"><h1>Equipamentos${a?.n ? ' · ' + esc(a.n) : ''}</h1><button class="fecha" data-a="fechar" aria-label="Fechar">✕</button></header>${corpo}`;
  if (h === feito) return; feito = h;
  const ab = [...el.querySelectorAll('details')].findIndex(d => d.open); el.innerHTML = h; const d = ab >= 0 && el.querySelectorAll('details')[ab]; if (d) d.open = true;
}
el.addEventListener('click', e => { if (e.target.closest('[data-a=fechar]')) OBR.modal.close(JANELA_ITENS); });
OBR.onReady(async () => {
  papel = await OBR.player.getRole(); eu = OBR.player.id; sala = salaDe(await OBR.room.getMetadata());
  [item] = await OBR.scene.items.getItems([tok]); desenha();
  OBR.scene.items.onChange(l => { item = l.find(i => i.id === tok) || null; desenha(); });
  OBR.room.onMetadataChange(m => { sala = salaDe(m); desenha(); });
  OBR.player.onChange(p => { if (p.role !== papel) { papel = p.role; desenha(); } });
});
