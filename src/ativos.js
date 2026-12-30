/* O que está valendo no personagem agora (0.45.0): condições, efeitos de magias e habilidades, modificadores, Surto e asas, com o ícone, as rodadas e
   o cartão que abre ao tocar. Uma lista só para a faixa do menu do token, o painel do turno e a janela Ficha. Nada aqui grava: os botões usam os
   mesmos atributos das outras telas (data-cr, data-efr, data-ctira…), tratados em painel.js. */
import { esc, num } from './comum.js';
import { condDe, CONDICOES } from './condicoes.js';
import { simbolo, icone, caminhoEf } from './simbolo.js';
import { coresEfx, efeitoDe, tipoDe } from './efeitos.js';
import { contextoDe, habDe, mods } from './habilidades.js';
import { nomeAtualDe } from './escolhas.js';
import { CAMPOS } from './modificadores.js';
import { descricaoPostura } from './samurai.js';
import { lembrete, tecnica } from './tecnicas.js';
import { sinal } from './rolar.js';

const CAM = /^(efeitos|magias|habilidades)\/[a-z0-9-]+$/, FIXAS = ['Kettō', 'Presa Jurada'];
/* ícone de um efeito em curso: guardado ao usar (criados), o da magia ou habilidade, ou o do visual */
export function camEfx(e, mana) {
  if (CAM.test(e.cam || '')) return e.cam;
  return icone(nomeAtualDe(e.n)) || (e.hab && icone(habDe(e.hab)?.n)) || caminhoEf({ k: e.k, el: e.el ?? e.elemento, anim: e.anim, aura: e.aura, mods: Object.entries(e.valores || {}).map(([k, v]) => ({ k, v })) }, (mana || [])[0]);
}
const valores = e => [...Object.entries(e.valores || {}), ...(e.poder ? [['dano', 2 * e.poder]] : [])].map(([k, v]) => sinal(k === 'pvt' && v > 0 ? Math.max(0, v - (e.gastos || 0)) : v) + ' ' + (CAMPOS[k] || k)).join(' · ');
const rod = r => r === 1 ? 'acaba na próxima vez' : r > 1 ? r + ' rodadas' : '';

/* [{k chave, n, cam, el, cor, r, v, sub, d}]; `sec` = vê o que é só do mestre, `pode` = vê os modificadores */
export function ativos(f, { sec = true, pode = true, nomes = new Map() } = {}) {
  const l = [], mana = f.mana || [];
  for (const c of f.cond || []) if (sec || !c.s) { const d = condDe(c.id), r = num(c.r); l.push({ k: 'c:' + c.id, id: c.id, n: d.n + (c.auto ? ' · Fissura' : ''), cam: 'cond/' + d.id, cor: d.tom || d.cor, r, v: d.v ? num(c.v) : 0, tv: !!d.v, auto: !!c.auto, sub: [rod(r), c.o, c.s && 'só o mestre vê'].filter(Boolean).join(' · '), d: d.d }); }
  if (f.surto) l.push({ k: 's', n: 'Surto Elemental', cam: 'habilidades/surto-elemental', el: (f.surto.el || [])[0], cor: coresEfx((f.surto.el || [])[0], mana)[0], r: num(f.surto.r), sub: rod(num(f.surto.r)), d: '+2 em Jogadas de Ataque Mágico e +1 na CD das magias.' });
  if (num(f.asasR) > 0) l.push({ k: 'a', n: 'Asas Demoníacas', cam: 'habilidades/asas-demoniacas', cor: '#f0544a', r: num(f.asasR), sub: rod(num(f.asasR)), d: '9 m de voo. O uso não volta ao desativar.' });
  for (const e of f.efx || []) { const h = e.hab && habDe(e.hab), alvo = (Array.isArray(e.alvos) ? e.alvos : []).map(i => nomes.get(i)).filter(Boolean).join(', ');
    l.push({ k: 'x:' + e.id, id: e.id, n: e.n, cam: camEfx(e, mana), el: e.el, cor: coresEfx(e.el, mana)[0], r: num(e.r), fixo: FIXAS.includes(e.n), sub: [rod(num(e.r)), alvo && '→ ' + alvo].filter(Boolean).join(' · '), d: valores(e) || (!e.criado && tecnica(e.n) && lembrete(e.n, contextoDe(f)).split(' · ').slice(1).join(' · ')) || (e.hab === 'kamae' && descricaoPostura(e.n, mods(f).sab, null)) || h?.d || efeitoDe(e.n)?.d || (e.k ? tipoDe(e.k).n : '') }); }
  if (pode) for (const e of f.temporarios || []) if (!(f.efx || []).some(x => x.n === e.n)) l.push({ k: 't:' + e.id, id: e.id, n: e.n, cam: camEfx(e, mana), el: e.elemento, cor: coresEfx(e.elemento, mana)[0], r: num(e.r), sub: e.terminando ? 'até o fim do turno' : rod(num(e.r)) || (e.descanso ? 'até o Descanso' : 'até tirar'), d: [valores(e), e.sangra && `−${e.sangra} PV no início de cada turno`, e.n === 'Reações Lentas' && 'Sem Reações'].filter(Boolean).join(' · ') });
  return l;
}

const MAX = 10;
const botao = x => `<button class="at${x.r === 1 ? ' fim' : ''}" data-at="${esc(x.k)}" data-r="${x.r || ''}" data-v="${x.v || ''}" style="--c:${esc(x.cor)}" title="${esc(x.n + (x.sub ? ' · ' + x.sub : ''))}" aria-label="${esc(x.n + (x.sub ? ', ' + x.sub : ''))}">${simbolo(x.n, x.el, x.cam)}${x.r ? `<b>${x.r}</b>` : ''}${x.v ? `<b class="v">${x.v}</b>` : ''}</button>`;
/* faixa do menu: os ícones do que está valendo e, para quem edita, os atalhos para aplicar */
export function htmlFaixa(l, acoes, aberto, pode) {
  const cabe = l.length > MAX ? l.slice(0, MAX - 1) : l;
  return `<div class="ats">${l.length ? `<div class="at-l" role="group" aria-label="Condições e efeitos ativos">${cabe.map(botao).join('')}${l.length > MAX ? `<button class="at at-n" data-a="efxs" title="Ver todos">+${l.length - cabe.length}</button>` : ''}</div>` : ''}
    ${acoes.length ? `<div class="at-b">${acoes.map(a => `<button data-a="${a.a}" class="${a.on ? 'on' : ''}" ${a.cor ? `style="--c:${esc(a.cor)}"` : ''} title="${esc(a.t)}">${simbolo(a.n, '', a.cam)}<span>${a.n}</span></button>`).join('')}</div>` : ''}
    ${aberto ? cartao(l.find(x => x.k === aberto), pode) : ''}</div>`;
}
const passo = (a, v) => `<span class="st"><button ${a(-1)} aria-label="menos">−</button><b>${v || '—'}</b><button ${a(1)} aria-label="mais">＋</button></span>`;
function cartao(x, pode) {
  if (!x) return '';
  const t = x.k[0], mexe = pode && !x.auto;
  const tira = !mexe ? '' : t === 'c' ? `data-ctira="${x.id}"` : t === 'x' ? `data-eftira="${esc(x.id)}"` : t === 't' ? `data-fim-mod="${esc(x.id)}"` : t === 's' ? 'data-a="surto"' : 'data-a="desativarasas"';
  const linhas = !mexe ? '' : t === 'c' ? `<label>Rodadas ${passo(d => `data-cr="${d}"`, x.r)}</label>${x.tv ? `<label>Valor ${passo(d => `data-cvv="${d}"`, x.v)}</label>` : ''}` : t === 'x' && !x.fixo ? `<label>Rodadas ${passo(d => `data-efr="${esc(x.id)}:${d}"`, x.r)}</label>` : '';
  return `<div class="at-p" role="dialog" aria-label="${esc(x.n)}" ${t === 'c' ? `data-cid="${x.id}"` : ''} style="--c:${esc(x.cor)}">
    <header>${simbolo(x.n, x.el, x.cam)}<div><strong>${esc(x.n)}</strong>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</div><button data-at="" class="at-x" aria-label="Fechar">✕</button></header>
    ${x.d ? `<p>${esc(x.d)}</p>` : ''}${linhas ? `<div class="at-c">${linhas}</div>` : ''}
    ${pode ? `<footer>${tira ? `<button class="btn d" ${tira}>${t === 's' || t === 'a' ? 'Encerrar' : 'Tirar'}</button>` : ''}<button class="btn o" data-a="${t === 'c' ? 'conds' : t === 't' ? 'mods' : 'efxs'}">Mais opções</button></footer>` : ''}</div>`;
}
/* bandeja das condições, por cima do menu: um toque põe, outro tira, e ela continua aberta */
export function htmlBandeja(f) {
  return `<div class="at-m" role="dialog" aria-label="Condições"><header><strong>Condições</strong><button data-at="" class="at-x" aria-label="Fechar">✕</button></header>
    <div class="at-g">${CONDICOES.map(c => gradeCond(f, c)).join('')}</div>
    <button class="btn o" data-a="conds">Rodadas, origem e regras</button></div>`;
}
export function gradeCond(f, c) {
  const x = (f.cond || []).find(y => y.id === c.id && !y.auto);
  return `<button data-cond="${c.id}" data-r="${x ? num(x.r) || '' : ''}" class="${x ? 'on' : ''}" style="--c:${c.tom}" title="${esc(c.d)}" aria-pressed="${!!x}">${simbolo(c.n, '', 'cond/' + c.id)}<span>${esc(c.n)}</span>${x && num(x.r) ? `<b>${num(x.r)}</b>` : ''}</button>`;
}

/* ---------- movimento: só transform e opacity, até um terço de segundo, nada em laço ---------- */
const SEL = '[data-at]:not([data-at=""]), [data-hu], [data-cond]', chave = b => b.dataset.at ? 'a' + b.dataset.at : b.dataset.hu ? 'h' + b.dataset.hu : 'c' + b.dataset.cond;
const parado = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function foto(el) {
  if (parado()) return null;
  const m = new Map(); for (const b of el.querySelectorAll(SEL)) m.set(chave(b), { q: b.getBoundingClientRect(), r: b.dataset.r, v: b.dataset.v, u: b.dataset.u, on: b.classList.contains('on'), no: b });
  return { m, p: !!el.querySelector('.at-p'), b: !!el.querySelector('.at-m') };
}
export function move(el, a) {
  if (!a) return;
  const vai = (x, k, ms) => x?.animate?.(k, { duration: ms, easing: 'cubic-bezier(.2,.8,.2,1)' }), SALTO = [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.14)', opacity: 1, offset: .6 }, { transform: 'none' }], BATE = [{ transform: 'scale(1.6)' }, { transform: 'none' }];
  const novos = new Set(), caixa = el.querySelector('.ats');
  for (const b of el.querySelectorAll(SEL)) {
    const c = chave(b), x = a.m.get(c), t = c[0]; novos.add(c);
    if (!x) { if (t === 'a') vai(b, SALTO, 340); continue; }
    if (t === 'a') { const q = b.getBoundingClientRect(), dx = x.q.left - q.left, dy = x.q.top - q.top; if ((dx || dy) && x.q.width) vai(b, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], 240); }
    if (x.r !== b.dataset.r) vai(b.querySelector('b:not(.v)'), BATE, 280);
    if (x.v !== b.dataset.v) vai(b.querySelector('b.v'), BATE, 280);
    if (x.on !== b.classList.contains('on') || x.u !== b.dataset.u) vai(b.querySelector('i'), [{ transform: 'scale(1.28)' }, { transform: 'none' }], 300);
  }
  if (caixa) { const o = caixa.getBoundingClientRect(); for (const [c, x] of a.m) if (c[0] === 'a' && !novos.has(c) && x.q.width) { const g = x.no; g.removeAttribute('data-at'); g.classList.add('at-foi'); g.style.cssText += `;left:${x.q.left - o.left}px;top:${x.q.top - o.top}px;width:${x.q.width}px;height:${x.q.height}px`; caixa.append(g); const an = vai(g, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.3)', opacity: 0 }], 220); if (an) an.onfinish = () => g.remove(); else g.remove(); } }
  if (!a.p) vai(el.querySelector('.at-p'), [{ transform: 'translateY(-6px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], 200);
  if (!a.b) vai(el.querySelector('.at-m'), [{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 220);
}
/* o cartão abre para onde há lugar, sem aumentar a altura do menu (no Owlbear ela é fixa) */
export function encosta(el) {
  const p = el.querySelector('.at-p'), c = el.querySelector('.ats'); if (!p || !c) return;
  const o = c.getBoundingClientRect(), q = el.getBoundingClientRect(), cima = o.top - q.top, baixo = q.bottom - o.bottom, l = el.querySelector('.at-l')?.getBoundingClientRect();
  if (baixo + 50 < p.offsetHeight && cima > baixo) { p.style.bottom = '100%'; p.style.top = 'auto'; } else p.style.top = (l ? l.height + 5 : 0) + 'px';
}
