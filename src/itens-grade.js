/* Equipamentos do personagem com ícone e quantidade (0.46.0, pedido do dono): grade usada na janela Equipamentos (itens.html) e na aba Itens da
   janela Ficha. Lê `f.app.inv` (itensDe em app-ficha.js), que vem da ficha do app com o token. Só leitura: mexer nos itens é na ficha.
   Os desenhos são os do app; dentro do mapa do aplicativo vêm da pasta dele (Hs.artesItens), sem repetir as imagens. */
import { esc } from './comum.js';
import { icoBom } from './itens-ico.js';

const PASTA = (() => { try { return parent.__obr?.artesItens || './itens/'; } catch (e) { return './itens/'; } })();
const TIPO = { arm: 'Arma', arv: 'Armadura ou proteção', eq: 'Equipamento' }, MOEDA = [['pp', 'PL'], ['po', 'PO'], ['pa', 'PP'], ['pc', 'PC']];
const nq = q => String(Math.round(q * 100) / 100).replace('.', ',');
export function peca(r) {
  const q = Number(r.q), n = esc(r.n || 'Item');
  return `<details class="ig-p${r.m ? ' mg' : ''}${q === 0 ? ' zero' : ''}" name="ig"><summary title="${n}" aria-label="${n}${q !== 1 ? ', ' + nq(q) + ' unidades' : ''}"><span class="ig-q"><img src="${PASTA}${icoBom(r.i)}.webp" alt="" loading="lazy" decoding="async">${q !== 1 ? `<em>×${nq(q)}</em>` : ''}</span><b>${n}</b></summary>
    <div class="ig-d"><small>${esc([TIPO[r.k], r.s || 'Sem lugar', q !== 1 ? nq(q) + ' unidades' : ''].filter(Boolean).join(' · '))}</small>${r.d ? `<p>${esc(r.d)}</p>` : ''}${r.m ? `<p class="ig-m">${r.m.map(esc).join(' · ')}</p>` : ''}</div></details>`;
}
/* agrupado por lugar, na ordem da ficha: o que está no Corpo primeiro, o que não tem lugar por último */
export function grade(a) {
  const inv = Array.isArray(a?.inv) ? a.inv.filter(r => r && r.n) : [], mo = a?.mo || {}, lug = new Map([['Corpo', []], ['Cinto', []], ['Mochila', []]]), sem = [];
  for (const r of inv) { if (!r.s) sem.push(r); else { if (!lug.has(r.s)) lug.set(r.s, []); lug.get(r.s).push(r); } }
  const bloco = (n, l) => l.length ? `<section class="ig-s"><h3>${esc(n)} <small>${l.length}</small></h3><div class="ig-g">${l.map(peca).join('')}</div></section>` : '';
  const m = MOEDA.filter(([k]) => mo[k]).map(([k, n]) => `<span>${esc(mo[k])} <small>${n}</small></span>`).join('');
  return `<div class="ig">${m ? `<div class="ig-mo"><img src="${PASTA}moeda.webp" alt="">${m}</div>` : ''}${[...lug].map(([n, l]) => bloco(n, l)).join('')}${bloco('Sem lugar', sem)}${inv.length ? '' : '<p class="nt">Nenhum item na ficha.</p>'}</div>`;
}
/* o item aberto perto do fim da janela aparece inteiro */
if (typeof document !== 'undefined') document.addEventListener('toggle', e => { const d = e.target; if (d.open && d.classList?.contains('ig-p')) d.scrollIntoView({ block: 'nearest' }); }, true);
