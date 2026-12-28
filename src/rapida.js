/* Barra rápida (0.37.0): até 6 magias, habilidades ou efeitos criados num toque, no menu do token.
   Fica no token (f.rap = chaves, na ordem), então quem abre o personagem em outro aparelho vê a mesma.
   Chaves iguais às da biblioteca do painel: n:nome (livro), t:tipo (genérico), a:id (criado na ficha do app), p:id (criado neste aparelho ou conta). */
import { TIPOS, efeitoDe, coresEfx } from './efeitos.js';
import { TIPOS_CR } from './tipos-criados.js';
import { conhecida } from './escolhas.js';
import { normaliza } from './criados.js';
import { caminhoEf } from './simbolo.js';

export const MAX_RAP = 6;
const lidos = () => { try { return JSON.parse(localStorage.getItem('ai-obr:efxpre')) || []; } catch (e) { return []; } };

/* {k, n, ic, el, cor, attr, v}: attr/v = o mesmo atributo que a biblioteca usa, então o toque cai nas mesmas ações */
export function itemRapido(f, k, pre = lidos()) {
  const s = String(k), id = s.slice(2), faz = (n, el, attr, v, ic) => ({ k: s, n, ic, el: el || '', cor: coresEfx(el, f.mana)[0], attr, v });
  if (s.startsWith('n:')) { const e = efeitoDe(id); return e && conhecida(f, e.n) ? faz(e.n, e.el, 'data-efn', e.n) : null; }
  if (s.startsWith('t:')) { const t = [...TIPOS, ...TIPOS_CR].find(x => x.id === id); return t ? faz(t.n, '', 'data-eft', t.id, caminhoEf({ k: t.id }, f.mana)) : null; }
  const l = s.startsWith('a:') ? f.app?.efc : s.startsWith('p:') ? pre : null;
  const p = Array.isArray(l) && normaliza(l.find(x => x?.id === id));
  return p ? faz(p.n, p.el, s[0] === 'a' ? 'data-efa' : 'data-efp', p.id, caminhoEf(p, f.mana)) : null;
}
export const rapidaDe = (f, pre) => (Array.isArray(f?.rap) ? f.rap : []).slice(0, MAX_RAP).map(k => itemRapido(f, k, pre)).filter(Boolean);
/* personagem com magias ou efeitos na ficha e a barra ainda vazia: o menu mostra o convite para escolher */
export const convidaRapida = f => !(f.rap || []).length && !!f.app && !f.app.monstro && !!((f.app.mag || []).length || (f.app.efc || []).length);
/* linhas para a altura do menu: -1 = convite */
export const linhasRapida = f => convidaRapida(f) ? -1 : Math.ceil(rapidaDe(f).length / 2);
