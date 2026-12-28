/* Símbolo de uma magia nas listas (0.42.0): o ícone dela (public/magias/<id>.webp, os mesmos desenhos do aplicativo) sobre a runa do elemento.
   A runa fica por baixo e aparece se a imagem não vier; o que não é magia do livro continua só com a runa. */
import { ICOM } from './magias-ico.js';
import { runa } from './comum.js';
const tem = new Set(ICOM), id = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const icone = n => tem.has(id(n)) ? id(n) : '';
/* `criado` = feito pelo jogador: um nome igual ao de uma magia não ganha o ícone dela */
export const simbolo = (n, el, criado) => { const k = criado ? '' : icone(n); return `<i aria-hidden="true"${k ? ' class="mgi"' : ''}>${runa(el)}${k ? `<img src="./magias/${k}.webp" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.remove('mgi');this.remove()">` : ''}</i>`; };
