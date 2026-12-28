import { criaEncontros } from './encontros.js';
import { pedir } from './mira.js';
import { BIBLIOTECA } from './efeitos.js';
import { simbolo } from './simbolo.js';
/* Popover do botão da extensão: abas Personagem, Ajustes (deste aparelho), Mestre e Sobre. */
import OBR from '@owlbear-rodeo/sdk';
import { esc, nomeAtual, META, SALA, VINC, AREAS, VERSAO, fichaDe, FICHA_PADRAO, salaDe, cfg, salvaCfg, CFG_PADRAO, visao, vePm, podeEditar } from './comum.js';
import { anel, trecho } from './geometria.js';
import { criaPainel } from './painel.js';
import { passaRodada, condDe } from './condicoes.js';
import { FORMAS, MAGIAS, rotuloForma, metros, OPCOES, opcoes, AREA, nomeArea, mudaArea } from './areas.js';
import { AURA_PADRAO } from './aura.js';
import { reverDuelos } from './duelos.js';
import { contaRodada } from './iniciativa.js';
import { FERR_AREA, modoArea, ESCOLHA, escolha, apagaArea, itensArea } from './ferramenta-areas.js';
import { ELEMENTOS } from './comum.js';

const $ = s => document.querySelector(s);
let aba = 'pers', papel = 'PLAYER', eu = '', painel = null, escolhido = null;

let encontros;
function abas() {
  document.querySelectorAll('[data-aba]').forEach(b => b.classList.toggle('on', b.dataset.aba === aba));
  document.querySelectorAll('[data-sec-aba]').forEach(s => s.hidden = s.dataset.secAba !== aba);
  $('[data-aba="mestre"]').hidden = papel !== 'GM';
  if (aba === 'ajustes') ajustes();
  if (aba === 'mestre') { mestre(); (encontros ||= criaEncontros($('#encontros'), { papel: () => papel, eu: () => eu })).abre(); }
  if (aba === 'magias') magias();
}

/* ---------- lista de personagens da cena ---------- */
/* a lista rola de lado sem barra aparente: roda do mouse, arrastar e setas ‹ › nas pontas */
function rolagemTokens() {
  const box = $('#tokens'), [ant, prox] = document.querySelectorAll('.tkseta');
  const setas = () => { const sobra = box.scrollWidth - box.clientWidth > 2; ant.hidden = !sobra || box.scrollLeft <= 2; prox.hidden = !sobra || box.scrollLeft >= box.scrollWidth - box.clientWidth - 2; };
  box.addEventListener('wheel', e => { if (box.scrollWidth <= box.clientWidth) return; const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; box.scrollLeft += d; e.preventDefault(); }, { passive: false });
  let ini = null, moveu = false;
  box.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; ini = { x: e.clientX, l: box.scrollLeft }; moveu = false; });
  addEventListener('pointermove', e => { if (!ini) return; const d = e.clientX - ini.x; if (Math.abs(d) > 4) moveu = true; box.scrollLeft = ini.l - d; });
  addEventListener('pointerup', () => { ini = null; });
  box.addEventListener('click', e => { if (moveu) { e.stopPropagation(); e.preventDefault(); moveu = false; } }, true);
  [ant, prox].forEach(b => b.addEventListener('click', () => box.scrollBy({ left: +b.dataset.ts * box.clientWidth * 0.8, behavior: 'smooth' })));
  box.addEventListener('scroll', setas); addEventListener('resize', setas);
  new MutationObserver(() => { setas(); const on = box.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }).observe(box, { childList: true });
}

const pctLista=(v,m)=>(m ? Math.min(100,v/m*100) : 0)+'%';
let regrasLista;
async function lista(itens) {
  const box = $('#tokens'); if (!box || (!itens && !(await OBR.scene.isReady()))) { if (box) box.innerHTML = ''; return; }
  const sala = regrasLista??=salaDe(await OBR.room.getMetadata());
  const its = itens || await OBR.scene.items.getItems(i => i.metadata?.[META]);
  const linhas=[];
  for(const i of its){
    if (!i.metadata?.[META]) continue;
    const f=fichaDe(i);
    if (!(papel === 'GM' || (i.visible && (podeEditar(i, f, papel, eu) || visao(i, f, papel, sala) !== 'nada')))) continue;
    const largura=k=>pctLista(f[k],f[k+'m']);
    linhas.push({id:i.id,nome:i.name||'Token',pv:largura('pv'),pm:vePm(i,f,papel,sala,eu)?largura('pm'):null});
  }
  // Preservar a faixa de tokens e sua rolagem quando só a largura muda.
  const botoes=box.children;
  if (linhas.length && linhas.length===botoes.length && linhas.every((l,i)=>{
    const b=botoes[i];
    return b.dataset.tok===l.id && b.firstElementChild.textContent===l.nome &&
      b.classList.contains('on')===(l.id===escolhido) && !!b.querySelector('.pm')===(l.pm!==null);
  })) {
    linhas.forEach((l,i)=>{
      for (const k of ['pv','pm']) if (l[k]!==null) botoes[i].querySelector('.'+k).style.width=l[k];
    });
    return;
  }
  box.innerHTML = linhas.length ? linhas.map(l=>`<button data-tok="${esc(l.id)}" class="${l.id===escolhido?'on':''}"><b>${esc(l.nome)}</b><span class="mb"><i class="pv" style="width:${l.pv}"></i></span>${l.pm!==null?`<span class="mb"><i class="pm" style="width:${l.pm}"></i></span>`:''}</button>`).join('')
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
    ${C.selos ? `<g transform="translate(0 ${(r1+r2)/2}) scale(${C.texto})"><path d="M-11 -8 L0 -12 L11 -8 Q12 6 0 12 Q-12 6 -11 -8Z" fill="#12202a" stroke="${C.cores.borda}" stroke-width="1.5"/><path d="M-1 8L0 6L1 8L0 10Z" fill="${C.cores.borda}"/><text y="3" text-anchor="middle" font-size="10" font-weight="700" fill="#fff8ec">16</text></g>` : ''}
    ${num(C.mostra === 'pct' ? '62%' : '31/50 +5', ex, ey, 'end')}${num(C.mostra === 'pct' ? '40%' : '8/20', -ex, ey, 'start')}</svg>`;
}
function ajustes() {
  const C = cfg(), box = $('#ajustes');
  const sl = (k, rot, a, b, p, fmt) => `<label class="sl"><span>${rot}<b>${fmt(C[k])}</b></span><input type="range" data-c="${k}" min="${a}" max="${b}" step="${p}" value="${C[k]}"></label>`;
  const op = (k, l) => `<div class="seg">${l.map(([v, n, d]) => `<button data-o="${k}:${v}" class="${C[k] === v ? 'on' : ''}" title="${esc(d || '')}">${n}</button>`).join('')}</div>`;
  box.innerHTML = `${previa(C)}
    <h3>Qualidade gráfica</h3>${op('qual', [['alta', 'Alta', 'Animações completas, pedaço perdido some aos poucos, vida crítica pisca'], ['equilibrado', 'Equilibrado', 'Animações curtas'], ['desempenho', 'Desempenho', 'Transição breve das barras']])}
    <p class="nt">${{ alta: 'Animações completas: a barra desliza, o pedaço perdido some aos poucos e a vida crítica pisca.', equilibrado: 'Animações curtas, sem piscar: gasta menos bateria.', desempenho: 'Transição breve das barras e números fixos.' }[C.qual]} Vale só para este aparelho.</p>
    <h3>Números</h3>${op('mostra', [['valores', 'Valores'], ['pct', 'Porcentagem'], ['barras', 'Só as barras']])}
    <h3>No token</h3>
    <div class="lin"><span>CA e contadores<small>A CA num escudo embaixo e os contadores (com ◉) no alto.</small></span><div class="seg sn"><button data-o="selos:1" class="${C.selos ? 'on' : ''}">Sim</button><button data-o="selos:0" class="${C.selos ? '' : 'on'}">Não</button></div></div>
    <div class="lin"><span>Condições<small>Ícones ao redor do token, com as rodadas que faltam.</small></span><div class="seg sn"><button data-o="conds:1" class="${C.conds ? 'on' : ''}">Sim</button><button data-o="conds:0" class="${C.conds ? '' : 'on'}">Não</button></div></div>
    <div class="lin"><span>Efeitos das condições<small>Aro colorido; Morrendo pulsa.</small></span><div class="seg sn"><button data-o="efx:1" class="${C.efx ? 'on' : ''}">Sim</button><button data-o="efx:0" class="${C.efx ? '' : 'on'}">Não</button></div></div>
    <div class="lin"><span>Efeitos de vida e mana<small>Abaixo de 50%, a própria barra pulsa suavemente. Só Morrendo anima o retrato.</small></span><div class="seg sn"><button data-o="ferida:1" class="${C.ferida !== false ? 'on' : ''}">Sim</button><button data-o="ferida:0" class="${C.ferida !== false ? '' : 'on'}">Não</button></div></div>
    <div class="lin"><span>Números flutuantes<small>−5 PV, +3 PM… sobem e somem.</small></span><div class="seg sn"><button data-o="flut:1" class="${C.flut ? 'on' : ''}">Sim</button><button data-o="flut:0" class="${C.flut ? '' : 'on'}">Não</button></div></div>
    <div class="lin"><span>Vínculos existentes<small>Agarrões e concentrações em cenas antigas.</small></span><div class="seg sn"><button data-o="alvos:1" class="${C.alvos ? 'on' : ''}">Sim</button><button data-o="alvos:0" class="${C.alvos ? '' : 'on'}">Não</button></div></div>
    <div class="lin"><span>Áreas de magia<small>Aro em quem está dentro de uma área (reta, cone, emanação, círculo, quadrado…).</small></span><div class="seg sn"><button data-o="areas:1" class="${C.areas ? 'on' : ''}">Sim</button><button data-o="areas:0" class="${C.areas ? '' : 'on'}">Não</button></div></div>
    <div class="lin"><span>Efeitos de magias e habilidades<small>Cura, escudo, portal, impacto… no token (instantâneos e contínuos).</small></span><div class="seg sn"><button data-o="efxv:1" class="${C.efxv !== false ? 'on' : ''}">Sim</button><button data-o="efxv:0" class="${C.efxv !== false ? '' : 'on'}">Não</button></div></div>
    <h3>Surto Elemental (aura)</h3>${(() => { const A = { ...AURA_PADRAO(), ...(C.aura || {}) }, sa = (k, rot, a, b, p) => `<label class="sl"><span>${rot}<b>${Math.round(A[k] * 100)}%</b></span><input type="range" data-ac="${k}" min="${a}" max="${b}" step="${p}" value="${A[k]}"></label>`;
      return `<div class="lin"><span>Aura animada<small>Chamas, correntes, rochas, ventos, faíscas, raios, fumaça ou cristais pela mana, com runas em volta. Na qualidade Desempenho fica um anel parado.</small></span><div class="seg sn"><button data-au="1" class="${A.on ? 'on' : ''}">Sim</button><button data-au="0" class="${A.on ? '' : 'on'}">Não</button></div></div>
      ${sa('inten', 'Intensidade', 0.3, 2, 0.1)}${sa('vel', 'Velocidade', 0, 3, 0.1)}${sa('alc', 'Alcance', 0.2, 1.2, 0.05)}${sa('opac', 'Opacidade', 0.2, 1, 0.05)}`; })()}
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
  const sel = (k, rot, d) => `<label class="lin col"><span>${rot}</span><small>${d}</small><div class="seg">${[['tudo', 'Barras e números'], ['pct', 'Só %'], ['barra', 'Só a barra'], ['nada', 'Nada']].map(([v, n]) => `<button data-s="${k}:${v}" class="${s[k] === v ? 'on' : ''}">${n}</button>`).join('')}</div></label>`;
  const selPm = (k,rot) => `<div class="lin col"><span>${rot}</span><div class="seg">${[['mostra','À mostra'],['esconde','GM e editores'],['gm','Só GM']].map(([v,n])=>`<button data-s="${k}:${v}" aria-pressed="${s[k]===v}" class="${s[k]===v?'on':''}">${n}</button>`).join('')}</div></div>`;
  const selCa = (k, rot) => `<label class="lin col"><span>${rot}</span><small>Quem edita o token e o mestre sempre veem.</small><div class="seg">${[['mostra', 'À mostra'], ['esconde', 'Escondida']].map(([v, n]) => `<button data-s="${k}:${v}" class="${s[k] === v ? 'on' : ''}">${n}</button>`).join('')}</div></label>`;
  box.innerHTML = `<h3>O que os jogadores veem</h3>
    ${sel('jogador', 'Personagens dos jogadores', 'Tokens com algum jogador autorizado a editar.')}
    ${sel('npc', 'NPCs e inimigos', 'Tokens que só o mestre controla.')}
    ${selPm('pmJog', 'Barra de mana dos personagens dos jogadores')}
    ${selPm('pmNpc', 'Barra de mana dos NPCs e inimigos')}
    <p class="nt">Só GM esconde a barra, os números e os avisos de PM de todos os jogadores.</p>
    ${selCa('caJog', 'CA dos personagens dos jogadores')}
    ${selCa('caNpc', 'CA dos NPCs e inimigos')}
    <div class="lin col"><span>Testes contra a morte dos NPCs e inimigos</span><div class="seg">${[['mostra','À mostra'],['esconde','Só GM']].map(([v,n])=>`<button data-s="morteNpc:${v}" aria-pressed="${s.morteNpc===v}" class="${s.morteNpc===v?'on':''}">${n}</button>`).join('')}</div></div>
    <p class="nt">Cada token pode ter a sua própria regra no painel (menu do token › Almas Impuras). Tokens escondidos e sob a névoa nunca mostram barras para os jogadores.</p>
    <h3>Combate</h3>
    <button class="btn main lg" data-a="rodada">Próxima rodada</button>
    <p class="nt">Conta 1 rodada em todas as condições com duração e no Surto Elemental, e tira o que acabou (e as áreas de magia temporárias).</p>
    <button class="btn o lg" data-a="encerra">Encerrar combate</button>
    <p class="nt">Tira os vínculos (agarrões e concentrações) e as áreas de magia da cena. As condições ficam.</p>
    <h3>Atalhos</h3><button class="btn o lg" data-a="ativartodos">Ativar ficha em todos os personagens da cena</button>`;
}

/* ---------- magias com área (ferramenta Áreas de magia) ---------- */
const corEl = el => (ELEMENTOS.find(e => e[0] === el) || [, '#b48cff'])[1];
let ultimaLista='',selecaoMagias=[],pedidoMagias=0,jogadoresMagias=[],lendoMagias=false,pendenteMagias;
const catalogo=BIBLIOTECA.filter(e=>e.c==='Magia').map(e=>MAGIAS.find(a=>a.n===e.n)||e);
const nrm=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const nomesCatalogo=catalogo.map(m=>nrm(m.n));
const porForma=new Map(FORMAS.map(f=>[f.id,MAGIAS.filter(m=>m.f===f.id)]));
const pessoais=catalogo.filter(m=>!m.f);
async function magias(itens) {
  const box = $('#magias'); if (!box) return;
  const e=escolha(), evento=!!itens;
  if(evento&&lendoMagias){pendenteMagias=itens;return;}
  if(!itens){
    pendenteMagias=undefined;
    const pedido=++pedidoMagias;
    lendoMagias=true;
    try{
      const pronta=await OBR.scene.isReady();
      const [lista,sel,jogadores]=pronta?await Promise.all([
        OBR.scene.items.getItems(),OBR.player.getSelection(),OBR.party.getPlayers()
      ]):[[],[],[]];
      if(pedido!==pedidoMagias)return;
      itens=pendenteMagias||lista;
      selecaoMagias=sel||[];
      jogadoresMagias=jogadores;
    }finally{
      if(pedido===pedidoMagias){lendoMagias=false;pendenteMagias=undefined;}
    }
  }
  const areas=itens.filter(i=>i.metadata?.[AREA]).map(i=>({...i.metadata[AREA],id:i.id,nome:i.name}));
  const fp=itens.find(i=>selecaoMagias.includes(i.id)&&i.metadata?.[META]?.app?.mag?.length)?.metadata[META];
  const chave=JSON.stringify([areas,fp?.app.n,fp?.app.mag,e,papel,opcoes()]);
  if(evento && ultimaLista===chave)return;
  const jogadores=jogadoresMagias;
  ultimaLista=chave;
  const nomes=new Map([[eu,'você'],...jogadores.map(p=>[p.id,p.name])]);
  const conhecidas=new Set((fp?.app.mag||[]).map(n=>nrm(nomeAtual(n))));
  const doPers=catalogo.filter((m,i)=>conhecidas.has(nomesCatalogo[i]));
  const botao = m => `<button data-mg="${esc(m.n)}" class="${e && e.n === m.n ? 'on' : ''}" style="--c:${corEl(m.el)}${m.el2 ? ';--c2:' + corEl(m.el2) : ''}">${simbolo(m.n, m.el)}<b>${esc(m.n)}</b><small>${m.f?rotuloForma(m.f,m.t):esc(m.d)}${m.al ? ' · alcance ' + metros(m.al) : ''}</small></button>`;
  const grupo = f => porForma.get(f.id).map(botao).join('');
  box.innerHTML = `<p class="nt">Escolha a magia, toque no conjurador e indique os alvos ou a área. Confira o gasto de PM antes de confirmar.</p>
    ${doPers.length ? `<h3>De ${esc(fp.app.n)}</h3><p class="nt dica">Magias que o personagem conhece (ficha do app).</p><div class="mgs">${doPers.map(botao).join('')}</div>` : ''}
    ${FORMAS.map(f => porForma.get(f.id).length ? `<h3>${f.n}</h3><p class="nt dica">${f.d}</p><div class="mgs">${grupo(f)}</div>` : '').join('')}
    <h3>Magias pessoais e de alvo</h3><div class="mgs">${pessoais.map(botao).join('')}</div>
    <h3>Opções de área livre</h3>${(() => { const o = opcoes(), sg = (k, l) => `<div class="seg">${l.map(([v, n]) => `<button data-op="${k}:${v}" class="${String(o[k]) === v ? 'on' : ''}">${n}</button>`).join('')}</div>`;
      return '<p class="nt">Terreno para novas áreas livres</p>'+sg('terreno', [['normal','Normal'],['natural','Difícil natural'],['dificil','Difícil mágico']])+'<p class="nt">A régua considera as casas da área. Guardião do Refúgio ignora apenas a dificuldade natural.</p>'+sg('dur', [['pers', 'Persistente'], ['temp', 'Temporária']]) + sg('pres', [['fixa', 'Fixa no cenário'], ['presa', 'Presa ao conjurador']]) + sg('man', [['false', 'Medidas do livro'], ['true', 'Medidas à mão']])
        + (o.man ? `<div class="opm">${[['t', 'Tamanho (m)'], ['l', 'Largura (m)'], ['ab', 'Abertura do cone (°)'], ['al', 'Alcance (m)']].map(([k, n]) => `<label>${n}<input type="text" autocomplete="off" data-num min="0" step="${k === 'ab' ? 15 : 1.5}" data-opn="${k}" value="${o[k] || ''}" placeholder="${k === 'ab' ? 'livro' : k === 'al' ? '—' : ''}"></label>`).join('')}</div>` : '')
        + '<p class="nt">Temporária some em 2 minutos ou na próxima rodada. Presa ao conjurador anda junto com ele.</p>'; })()}
    <h3>Área livre</h3><div class="seg">${FORMAS.map(f => `<button data-livre="${f.id}" class="${e && e.n === '' && e.f === f.id ? 'on' : ''}">${f.n}</button>`).join('')}</div>
    <p class="nt">Sem magia escolhida, o tamanho sai do arraste, de 1,5 em 1,5 m.</p>
    <h3>Na cena</h3>${areas.length ? `<div class="lista">${areas.map(a => `<div class="li vl"><span><i class="pt" style="--c:${corEl(a.el)}"></i>${esc(nomeArea(a))}${a.ate ? ' · temporária' : ''}${a.pres === 'presa' ? ' · presa' : ''} <small>(${esc(nomes.get(a.por) || 'outro jogador')})</small></span>${a.por === eu || papel === 'GM' ? `<span class="ac">${!a.n?`<button data-solo="${a.id}" title="Alternar terreno">${a.terreno==='natural'?'Natural':a.terreno==='dificil'?'Mágico':'Normal'}</button>`:''}${['reta', 'cone', 'retangulo'].includes(a.f) ? `<button data-gira="${a.id}:-15" title="Girar −15°">⟲</button><button data-gira="${a.id}:15" title="Girar +15°">⟳</button>` : ''}${a.f !== 'livre' ? `<button data-tam="${a.id}:-1.5" title="Menor">−</button><button data-tam="${a.id}:1.5" title="Maior">＋</button>` : ''}<button data-atira="${a.id}" title="Apagar">✕</button></span>` : ''}</div>`).join('')}</div>
      <div class="g2"><button class="btn o" data-a="minhas">Apagar as minhas</button>${papel === 'GM' ? '<button class="btn o" data-a="todas">Apagar todas</button>' : ''}</div>` : '<p class="nt">Nenhuma área na cena.</p>'}
    <p class="nt">As áreas pegam quadrados inteiros, pela regra de distância do D&amp;D 3.5 (na diagonal, o 1º quadrado vale 1,5 m, o 2º 3 m, e assim por diante). A reta tem 1 quadrado de largura e o cone é um quarto de círculo (90°); mude em Medidas à mão. A área posta é um desenho da cena: com a ferramenta de mover do Owlbear dá para selecionar, arrastar, girar e apagar. ⟲ ⟳ giram e − ＋ mudam o tamanho. O aro nos tokens mostra quem está na área: quem decide é o mestre.</p>`;
}
async function usaArea(f, n) {
  localStorage.setItem(ESCOLHA, JSON.stringify({ n, f }));
  await OBR.tool.activateTool(FERR_AREA);
  await OBR.tool.activateMode(FERR_AREA, modoArea(f));
  magias();
}

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.aba) { aba = b.dataset.aba; abas(); return; }
  if (b.dataset.mg) return pedir(b.dataset.mg);
  if (b.dataset.livre) { await usaArea(b.dataset.livre, ''); return; }
  if (b.dataset.op) { const [k, v] = b.dataset.op.split(':'), o = opcoes(); o[k] = k === 'man' ? v === 'true' : v; localStorage.setItem(OPCOES, JSON.stringify(o)); magias(); return; }
  if(b.dataset.solo){
    const dpi=await OBR.scene.grid.getDpi();
    await OBR.scene.items.updateItems([b.dataset.solo],ls=>ls.forEach(x=>{
      const m=x.metadata[AREA];
      if(!m||m.n||m.por!==eu&&papel!=='GM')return;
      mudaArea(x,dpi,o=>({...o,terreno:o.terreno==='natural'?'dificil':o.terreno==='dificil'?'normal':'natural'}));
    }));
    return magias();
  }
  if (b.dataset.gira || b.dataset.tam) {
    const [id, d] = (b.dataset.gira || b.dataset.tam).split(':'), n = +d, dpi = await OBR.scene.grid.getDpi();
    await OBR.scene.items.updateItems([id], l => l.forEach(x => mudaArea(x, dpi, m => b.dataset.gira
      ? { ...m, ang: ((m.ang || 0) + (m.f === 'retangulo' ? Math.sign(n) * 90 : m.f === 'cone' ? Math.sign(n) * 45 : n) + 360) % 360, box: m.f === 'retangulo' && !m.blk && m.box ? [m.box[0], m.box[1], m.box[3], m.box[2]] : m.box }
      : { ...m, t: Math.max(m.mc || 1.5, (m.t || 0) + Math.sign(n) * (m.mc || 1.5)) })));
    magias(); return;
  }
  if (b.dataset.atira) { await apagaArea(b.dataset.atira); magias(); return; }
  if (b.dataset.a === 'minhas' || b.dataset.a === 'todas') { const l = (await itensArea()).filter(i => b.dataset.a === 'todas' || i.metadata[AREA].por === eu); if (l.length) await OBR.scene.items.deleteItems(l.map(i => i.id)); magias(); return; }
  if (b.dataset.tok) { escolhido = b.dataset.tok; await painel.carrega(escolhido); lista(); return; }
  if (b.dataset.au) { mudaCfg(C => { C.aura = { ...AURA_PADRAO(), ...(C.aura || {}), on: b.dataset.au === '1' }; }); return; }
  if (b.dataset.o) { const [k, v] = b.dataset.o.split(':'); mudaCfg(C => { C[k] = ['selos', 'conds', 'efx', 'ferida', 'flut', 'alvos', 'areas', 'efxv'].includes(k) ? v === '1' : v; }); return; }
  if (b.dataset.a === 'padrao') { salvaCfg(CFG_PADRAO()); ajustes(); return; }
  if (b.dataset.s) { if(await OBR.player.getRole()!=='GM')return; const [k, v] = b.dataset.s.split(':'), s = salaDe(await OBR.room.getMetadata()); s[k] = v; await OBR.room.setMetadata({ [SALA]: s }); mestre(); return; }
  if (b.dataset.a === 'rodada') {
    const { fins, n } = await contaRodada();
    OBR.notification.show(fins.length ? 'Acabou: ' + fins.join(', ') : n ? 'Rodada contada.' : 'Nenhuma condição com duração.');
    return;
  }
  if (b.dataset.a === 'encerra') {
    if(await OBR.player.getRole()!=='GM')return;
    await reverDuelos(await OBR.scene.items.getItems(),'GM',true);
    const ar = await itensArea();
    if (ar.length) await OBR.scene.items.deleteItems(ar.map(i => i.id));
    await OBR.scene.setMetadata({ [VINC]: [] });
    OBR.notification.show('Combate encerrado. Duelos, vínculos e áreas de magia removidos.');
    return;
  }
  if (b.dataset.a === 'ativartodos') {
    const its = await OBR.scene.items.getItems(i => i.type === 'IMAGE' && i.layer === 'CHARACTER' && !(i.metadata && i.metadata[META]));
    if (its.length) await OBR.scene.items.updateItems(its.map(i => i.id), d => d.forEach(x => { x.metadata[META] = FICHA_PADRAO(); }));
    OBR.notification.show(its.length ? `Ficha ativada em ${its.length} personagem(ns).` : 'Todos os personagens já têm ficha.');
    lista();
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.ac) { const C = cfg(), k = t.dataset.ac; C.aura = { ...AURA_PADRAO(), ...(C.aura || {}), [k]: Number(t.value) }; salvaCfg(C); const b = t.closest('.sl').querySelector('b'); if (b) b.textContent = Math.round(C.aura[k] * 100) + '%'; return; }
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
    if (p.role !== papel) { papel = p.role; abas(); lista(); }
    const s = (p.selection || [])[0];
    if (aba === 'mestre') encontros?.selecao(p.selection);
    if(aba==='magias'&&JSON.stringify(p.selection||[])!==JSON.stringify(selecaoMagias))magias();
    if (s && s !== escolhido) { escolhido = s; await painel.carrega(s); lista(); }
  });
  OBR.scene.items.onChange(itens => { lista(itens); if (aba === 'magias') magias(itens); });
  OBR.room.onMetadataChange(m => {regrasLista=salaDe(m);lista();});
  OBR.scene.onReadyChange(()=>{lista();if(aba==='magias')magias();});
  OBR.party.onChange(() => { if (aba === 'magias') magias(); });
  rolagemTokens(); abas(); lista();
});

document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.opn; if (!k) return;
  const o = opcoes(), v = parseFloat(String(e.target.value).replace(',', '.')); o[k] = v > 0 ? v : 0;
  localStorage.setItem(OPCOES, JSON.stringify(o));
});
