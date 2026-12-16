/* Popover do botão da extensão: abas Personagem, Ajustes (deste aparelho), Mestre e Sobre. */
import OBR from '@owlbear-rodeo/sdk';
import { META, SALA, ALVOS, VINC, VERSAO, fichaDe, FICHA_PADRAO, salaDe, cfg, salvaCfg, CFG_PADRAO, visao, podeEditar } from './comum.js';
import { anel, trecho } from './geometria.js';
import { criaPainel } from './painel.js';
import { passaRodada, condDe } from './condicoes.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let aba = 'pers', papel = 'PLAYER', eu = '', painel = null, escolhido = null;

function abas() {
  document.querySelectorAll('[data-aba]').forEach(b => b.classList.toggle('on', b.dataset.aba === aba));
  document.querySelectorAll('[data-sec-aba]').forEach(s => s.hidden = s.dataset.secAba !== aba);
  $('[data-aba="mestre"]').hidden = papel !== 'GM';
  if (aba === 'ajustes') ajustes();
  if (aba === 'mestre') mestre();
}

/* ---------- lista de personagens da cena ---------- */
async function lista() {
  const box = $('#tokens'); if (!box || !(await OBR.scene.isReady())) { if (box) box.innerHTML = ''; return; }
  const sala = salaDe(await OBR.room.getMetadata());
  const its = (await OBR.scene.items.getItems(i => i.metadata && i.metadata[META])).filter(i => {
    const f = fichaDe(i); return papel === 'GM' || (i.visible && (podeEditar(i, f, papel, eu) || visao(i, f, papel, sala) !== 'nada'));
  });
  box.innerHTML = its.length ? its.map(i => { const f = fichaDe(i); return `<button data-tok="${i.id}" class="${i.id === escolhido ? 'on' : ''}"><b>${esc(i.name || 'Token')}</b><span class="mb"><i class="pv" style="width:${f.pvm ? Math.min(100, f.pv / f.pvm * 100) : 0}%"></i></span><span class="mb"><i class="pm" style="width:${f.pmm ? Math.min(100, f.pm / f.pmm * 100) : 0}%"></i></span></button>`; }).join('')
    : `<p class="nt">Nenhum personagem com ficha nesta cena. Toque com o botão direito (ou segure) num token e escolha <b>Ativar ficha de Almas Impuras</b>.</p>`;
}

/* ---------- ajustes deste aparelho, com prévia ---------- */
function svgPath(cmd) { return cmd.map(c => c[0] === 0 ? `M${c[1].toFixed(1)} ${c[2].toFixed(1)}` : c[0] === 1 ? `L${c[1].toFixed(1)} ${c[2].toFixed(1)}` : 'Z').join(''); }
function previa(C) {
  const r = 60, r1 = r * C.dist, r2 = r1 + r * C.esp, arco = C.arco, b = r * 0.014;
  const p = (lado, fr, ra, rb, cor, o) => fr > 0 ? `<path d="${svgPath(anel(ra, rb, ...trecho(lado, arco, fr)))}" fill="${cor}" fill-opacity="${o}"/>` : '';
  const tr = lado => `<path d="${svgPath(anel(r1 - b, r2 + b, ...trecho(lado, arco, 1)))}" fill="${C.cores.trilho}" fill-opacity="${C.opac * 0.8}" stroke="${C.cores.borda}" stroke-width="${b}"/>`;
  const fs = r * 0.2 * C.texto, num = (t, x, y, a) => C.mostra === 'barras' ? '' : `<text x="${x}" y="${y}" font-size="${fs}" text-anchor="${a}" fill="#fff8ec" stroke="#000" stroke-width="${fs * 0.12}" paint-order="stroke" font-weight="700">${t}</text>`;
  const ex = Math.cos((180 - arco / 2) * Math.PI / 180) * (r2 + r * 0.06), ey = Math.sin((180 - arco / 2) * Math.PI / 180) * (r2 + r * 0.06) + fs;
  const fina = r * C.esp * 0.55, gap = r * C.esp * 0.25;
  return `<svg viewBox="-110 -100 220 200" class="prev"><defs><radialGradient id="g"><stop offset="0" stop-color="#5a2430"/><stop offset="1" stop-color="#1a070d"/></radialGradient></defs>
    <circle r="${r}" fill="url(#g)" stroke="#d8b25a" stroke-width="3"/><text y="8" text-anchor="middle" font-size="26" fill="#d8b25a" font-family="Marcellus">AI</text>
    ${tr('esq')}${tr('dir')}${p('esq', 0.62, r1, r2, C.cores.pv, C.opac)}${p('dir', 0.4, r1, r2, C.cores.pm, C.opac)}${p('esq', 0.3, r2 + gap, r2 + gap + fina, C.cores.pvt, C.opac)}
    ${C.selos ? `<path d="M-10 ${r1 + 2} L0 ${r1 - 1} L10 ${r1 + 2} L10 ${r1 + 11} L0 ${r1 + 20} L-10 ${r1 + 11}Z" fill="#12202a" stroke="${C.cores.borda}" stroke-width="1.2"/><text y="${r1 + 13}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff8ec">16</text>` : ''}
    ${num(C.mostra === 'pct' ? '62%' : '31/50 +5', ex, ey, 'end')}${num(C.mostra === 'pct' ? '40%' : '8/20', -ex, ey, 'start')}</svg>`;
}
function ajustes() {
  const C = cfg(), box = $('#ajustes');
  const sl = (k, rot, a, b, p, fmt) => `<label class="sl"><span>${rot}<b>${fmt(C[k])}</b></span><input type="range" data-c="${k}" min="${a}" max="${b}" step="${p}" value="${C[k]}"></label>`;
  const op = (k, l) => `<div class="seg">${l.map(([v, n, d]) => `<button data-o="${k}:${v}" class="${C[k] === v ? 'on' : ''}" title="${esc(d || '')}">${n}</button>`).join('')}</div>`;
  box.innerHTML = `${previa(C)}
    <h3>Qualidade gráfica</h3>${op('qual', [['alta', 'Alta', 'Animações completas, pedaço perdido some aos poucos, vida crítica pisca'], ['equilibrado', 'Equilibrado', 'Animações curtas'], ['desempenho', 'Desempenho', 'Sem animações']])}
    <p class="nt">${{ alta: 'Animações completas: a barra desliza, o pedaço perdido some aos poucos e a vida crítica pisca.', equilibrado: 'Animações curtas, sem piscar: gasta menos bateria.', desempenho: 'Sem animações: só as barras e os números.' }[C.qual]} Vale só para este aparelho.</p>
    <h3>Números</h3>${op('mostra', [['valores', 'Valores'], ['pct', 'Porcentagem'], ['barras', 'Só as barras']])}
    <h3>No token</h3>
    <div class="lin"><span>CA e contadores<small>A CA num escudo embaixo e os contadores (com ◉) no alto.</small></span><div class="seg sn"><button data-o="selos:1" class="${C.selos ? 'on' : ''}">Sim</button><button data-o="selos:0" class="${C.selos ? '' : 'on'}">Não</button></div></div>
    <div class="lin"><span>Condições<small>Ícones ao redor do token, com as rodadas que faltam.</small></span><div class="seg sn"><button data-o="conds:1" class="${C.conds ? 'on' : ''}">Sim</button><button data-o="conds:0" class="${C.conds ? '' : 'on'}">Não</button></div></div>
    <div class="lin"><span>Efeitos das condições<small>Aro colorido; Morrendo pulsa.</small></span><div class="seg sn"><button data-o="efx:1" class="${C.efx ? 'on' : ''}">Sim</button><button data-o="efx:0" class="${C.efx ? '' : 'on'}">Não</button></div></div>
    <div class="lin"><span>Números flutuantes<small>−5 PV, +3 PM, CRÍTICO!… sobem e somem.</small></span><div class="seg sn"><button data-o="flut:1" class="${C.flut ? 'on' : ''}">Sim</button><button data-o="flut:0" class="${C.flut ? '' : 'on'}">Não</button></div></div>
    <div class="lin"><span>Alvos e vínculos<small>Miras, linhas, correntes e distâncias.</small></span><div class="seg sn"><button data-o="alvos:1" class="${C.alvos ? 'on' : ''}">Sim</button><button data-o="alvos:0" class="${C.alvos ? '' : 'on'}">Não</button></div></div>
    <h3>Tamanho e posição</h3>
    ${sl('esp', 'Espessura', 0.04, 0.22, 0.01, v => Math.round(v * 100) + '%')}
    ${sl('dist', 'Distância da borda', 0.85, 1.3, 0.01, v => Math.round(v * 100) + '%')}
    ${sl('arco', 'Comprimento das barras', 50, 170, 5, v => v + '°')}
    ${sl('opac', 'Opacidade', 0.3, 1, 0.05, v => Math.round(v * 100) + '%')}
    ${sl('texto', 'Tamanho dos números', 0.6, 1.8, 0.1, v => Math.round(v * 100) + '%')}
    <h3>Cores</h3><div class="cores">${[['pv', 'Vida'], ['pm', 'Mana'], ['pvt', 'Vida temp.'], ['trilho', 'Fundo'], ['borda', 'Borda']].map(([k, n]) => `<label><input type="color" data-cor="${k}" value="${C.cores[k]}"><span>${n}</span></label>`).join('')}</div>
    <button class="btn o lg" data-a="padrao">Voltar ao padrão</button>`;
}
function mudaCfg(fn) { const C = cfg(); fn(C); salvaCfg(C); ajustes(); }

/* ---------- regras da sala (mestre) ---------- */
async function mestre() {
  const s = salaDe(await OBR.room.getMetadata()), box = $('#mestre');
  const sel = (k, rot, d) => `<label class="lin col"><span>${rot}</span><small>${d}</small><div class="seg">${[['tudo', 'Barras e números'], ['pct', 'Só %'], ['nada', 'Nada']].map(([v, n]) => `<button data-s="${k}:${v}" class="${s[k] === v ? 'on' : ''}">${n}</button>`).join('')}</div></label>`;
  box.innerHTML = `<h3>O que os jogadores veem</h3>
    ${sel('jogador', 'Personagens dos jogadores', 'Tokens com algum jogador autorizado a editar.')}
    ${sel('npc', 'NPCs e inimigos', 'Tokens que só o mestre controla.')}
    <p class="nt">Cada token pode ter a sua própria regra no painel (menu do token › Almas Impuras). Tokens escondidos e sob a névoa nunca mostram barras para os jogadores.</p>
    <h3>Combate</h3>
    <button class="btn main lg" data-a="rodada">Próxima rodada</button>
    <p class="nt">Conta 1 rodada em todas as condições com duração e tira as que acabaram.</p>
    <button class="btn o lg" data-a="encerra">Encerrar combate</button>
    <p class="nt">Tira os alvos marcados e os vínculos (agarrões, concentrações) da cena. As condições ficam.</p>
    <h3>Atalhos</h3><button class="btn o lg" data-a="ativartodos">Ativar ficha em todos os personagens da cena</button>`;
}

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.aba) { aba = b.dataset.aba; abas(); return; }
  if (b.dataset.tok) { escolhido = b.dataset.tok; await painel.carrega(escolhido); lista(); return; }
  if (b.dataset.o) { const [k, v] = b.dataset.o.split(':'); mudaCfg(C => { C[k] = ['selos', 'conds', 'efx', 'flut', 'alvos'].includes(k) ? v === '1' : v; }); return; }
  if (b.dataset.a === 'padrao') { salvaCfg(CFG_PADRAO()); ajustes(); return; }
  if (b.dataset.s) { const [k, v] = b.dataset.s.split(':'), s = salaDe(await OBR.room.getMetadata()); s[k] = v; await OBR.room.setMetadata({ [SALA]: s }); mestre(); return; }
  if (b.dataset.a === 'rodada') {
    const its = await OBR.scene.items.getItems(i => i.metadata && i.metadata[META] && (i.metadata[META].cond || []).some(c => c.r > 0));
    const fins = [];
    if (its.length) await OBR.scene.items.updateItems(its.map(i => i.id), d => d.forEach(x => {
      const f = { ...FICHA_PADRAO(), ...x.metadata[META] }, { cond, fim } = passaRodada(f);
      fim.forEach(c => fins.push(`${condDe(c.id).n} (${x.name})`));
      x.metadata[META] = { ...f, cond };
    }));
    OBR.notification.show(fins.length ? 'Acabou: ' + fins.join(', ') : its.length ? 'Rodada contada.' : 'Nenhuma condição com duração.');
    return;
  }
  if (b.dataset.a === 'encerra') { await OBR.scene.setMetadata({ [ALVOS]: {}, [VINC]: [] }); OBR.notification.show('Combate encerrado: alvos e vínculos tirados.'); return; }
  if (b.dataset.a === 'ativartodos') {
    const its = await OBR.scene.items.getItems(i => i.type === 'IMAGE' && i.layer === 'CHARACTER' && !(i.metadata && i.metadata[META]));
    if (its.length) await OBR.scene.items.updateItems(its.map(i => i.id), d => d.forEach(x => { x.metadata[META] = FICHA_PADRAO(); }));
    OBR.notification.show(its.length ? `Ficha ativada em ${its.length} personagem(ns).` : 'Todos os personagens já têm ficha.');
    lista();
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.c) { const C = cfg(); C[t.dataset.c] = Number(t.value); salvaCfg(C); const p = document.querySelector('.prev'); if (p) p.outerHTML = previa(C); const b = t.closest('.sl').querySelector('b'); if (b) b.textContent = { esp: v => Math.round(v * 100) + '%', dist: v => Math.round(v * 100) + '%', arco: v => v + '°', opac: v => Math.round(v * 100) + '%', texto: v => Math.round(v * 100) + '%' }[t.dataset.c](C[t.dataset.c]); }
  if (t.dataset.cor) { const C = cfg(); C.cores[t.dataset.cor] = t.value; salvaCfg(C); const p = document.querySelector('.prev'); if (p) p.outerHTML = previa(C); }
});

OBR.onReady(async () => {
  papel = await OBR.player.getRole(); eu = await OBR.player.getId();
  $('#ver').textContent = 'v' + VERSAO;
  painel = criaPainel($('#painel'));
  await painel.inicia(async () => ((await OBR.player.getSelection()) || [])[0]);
  escolhido = ((await OBR.player.getSelection()) || [])[0] || null;
  OBR.player.onChange(async p => {
    if (p.role !== papel) { papel = p.role; abas(); }
    const s = (p.selection || [])[0];
    if (s && s !== escolhido) { escolhido = s; await painel.carrega(s); lista(); }
  });
  OBR.scene.items.onChange(() => lista());
  OBR.scene.onReadyChange(() => lista());
  abas(); lista();
});
