/* Símbolo nas listas: magias (0.42.0) e, desde a 0.43.0, habilidades de classe e efeitos criados. Os desenhos são os mesmos do aplicativo
   (public/magias, public/habilidades e public/efeitos, feitos lá). A runa do elemento fica por baixo e aparece se a imagem não vier.
   A conta de `caminhoEf` é a mesma de src/habilidades.js do APP: mudou aqui, mudar lá. */
import { ICOM } from './magias-ico.js';
import { ICOH, ICOE } from './habilidades-ico.js';
import { runa } from './comum.js';
const tem = new Set(ICOM), temH = { has: k => Object.hasOwn(ICOH, k) }, id = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const OUTRO = { agarrar: 'agarrar-aprimorado', derrubar: 'derrubar-aprimorado', desarmar: 'desarmar-aprimorado', empurrar: 'empurrar-aprimorado', fintar: 'fintar-aprimorado', ultrapassar: 'ultrapassar-aprimorado', 'invocacao-gratis': 'ligacao-primordial', 'dados-de-dobra': 'dobrador-de-essencia', 'disparo-preciso-talento': 'disparo-preciso', 'proficiencia-com-armaduras-leve': 'proficiencia-com-armaduras-leves' };
const EL = { Ar: 'ar', 'Água': 'agua', Terra: 'terra', Fogo: 'fogo', 'Fúria': 'fogo', Eletricidade: 'eletricidade', Trevas: 'trevas', Luz: 'luz', 'Criação': 'criacao' };
const AURA_EL = { fogo: 'fogo', agua: 'agua', terra: 'terra', ar: 'ar', raio: 'eletricidade', trevas: 'trevas', luz: 'luz', gelo: 'agua' };
/* caminho do ícone de uma magia ou habilidade do livro; '' = não tem */
export const icone = n => { const k = id(n), h = temH.has(k) ? k : OUTRO[k]; return tem.has(k) ? 'magias/' + k : h ? 'habilidades/' + h : ''; };
function tipo(p) {
  if (ICOE[p.k]) return p.k;
  if (p.u !== 'inst' && p.aura) return 'aura';
  const an = String(p.anim || '').replace('efx:', ''); if (p.u !== 'inst' && ICOE[an]) return an;
  const m = (p.mods || [])[0], q = m ? '' : ((p.faz || [])[0] || {}).t; if (!m) return /^(cura|pvt|pmr)$/.test(q) ? 'cura' : q === 'fere' ? 'impacto' : 'estrela';
  return m.v < 0 ? 'fraco' : /^mov/.test(m.k) ? 'pes' : /^(ca|rd)$/.test(m.k) ? 'escudo' : /^pv/.test(m.k) ? 'cura' : /^(arma|dano|igneo|bc)$/.test(m.k) ? 'arma' : 'forca';
}
/* `ic` de um efeito criado, só se existir: 'e:<símbolo>' | 'm:<magia>' | 'h:<habilidade>' */
export const icBom = ic => { const s = String(ic || ''), k = s.slice(2); return s[1] === ':' && (s[0] === 'm' ? tem.has(k) : s[0] === 'h' ? temH.has(k) : s[0] === 'e' && Object.hasOwn(ICOE, k)) ? s : ''; };
/* ícone de um efeito criado ou genérico: o escolhido, ou o do visual, na cor do elemento (ou da mana do personagem) */
export function caminhoEf(p, mana) {
  if (Array.isArray(mana)) mana = mana[0];   // f.mana é a lista do personagem
  const ic = icBom(p.ic), k = ic.slice(2);
  if (ic[0] === 'm') return 'magias/' + k;
  if (ic[0] === 'h') return 'habilidades/' + k;
  return `efeitos/${ic ? k : tipo(p)}-${EL[p.el] || (!p.k && p.aura && AURA_EL[p.aura.e]) || EL[mana] || 'neutro'}`;
}
export const SIMBOLOS = Object.entries(ICOE);
/* `cam` = caminho pronto (efeito criado, genérico); sem ele, procura pelo nome; sem ícone próprio, a runa do elemento no mesmo entalhe
   (public/runas, feitas no APP por ferramentas/emblemas/runas.py). A letra só aparece se a imagem não vier */
export const simbolo = (n, el, cam) => { const k = (cam ?? icone(n)) || (runa(el) ? 'runas/' + EL[el] : ''); return `<i aria-hidden="true"${k ? ' class="mgi"' : ''}>${runa(el)}${k ? `<img src="./${k}.webp" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.remove('mgi');this.remove()">` : ''}</i>`; };
