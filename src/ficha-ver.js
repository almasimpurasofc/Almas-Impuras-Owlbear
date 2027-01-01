/* Extensão "Almas Impuras · Ficha" (manifest-ficha.json, 0.33.0): consultar a ficha do personagem sem sair da mesa.
   Só leitura. Lê o token (ao vivo: PV, PM, CA, condições, efeitos, totais que vieram do app) e, se quem olha entrou na
   conta do app que vinculou o token, a ficha inteira da conta (equipamento, textos, talentos com descrição, foto).
   Mostra o token selecionado; sem seleção, o primeiro que a pessoa controla. Respeita o que o mestre esconde (visao). */
import OBR from '@owlbear-rodeo/sdk';
import { esc, META, fichaDe, visao, salaDe, veCa, vePm, podeEditar, num } from './comum.js';
import { ataqueTotal, totais, pericias, ATRIBUTOS, CAMPOS } from './modificadores.js';
import { condDe } from './condicoes.js';
import { BIBLIOTECA } from './efeitos.js';
import { simbolo, icone, caminhoEf } from './simbolo.js';
import { camEfx } from './ativos.js';
import { normaliza, resumo as resumoCriado } from './criados.js';
import { conta, leConta, fichasConta, gravaConta, comFotos } from './app-ficha.js';
import { sinal, bonusConc } from './rolar.js';
import * as Orbes from './orbes.js';
import { diagrama } from './textos.js';
import { grade } from './itens-grade.js';

const $ = s => document.querySelector(s);
let papel = 'PLAYER', eu = '', sala = salaDe({}), itens = [], escolhido = '', selecao = [], cheia = null, lendo = false, erroConta = '', lidoAt = 0;
const tem = v => v != null && String(v).trim() !== '';
const md = v => Math.floor((v - 10) / 2);
const ABAS = [['res', 'Resumo'], ['per', 'Perícias'], ['mag', 'Magias'], ['eq', 'Itens'], ['txt', 'Textos']];
let aba = 'res';

function visiveis() {
  return itens.filter(i => {
    const f = i.metadata?.[META] && fichaDe(i); if (!f) return false;
    return papel === 'GM' || (i.visible && (podeEditar(i, f, papel, eu) || visao(i, f, papel, sala) !== 'nada'));
  }).sort((a, b) => podeEditar(b, fichaDe(b), papel, eu) - podeEditar(a, fichaDe(a), papel, eu));
}
function atual() {
  const l = visiveis();
  const sel = selecao.find(id => l.some(i => i.id === id));
  if (sel && sel !== escolhido) { escolhido = sel; cheia = null; }
  if (!l.some(i => i.id === escolhido)) { escolhido = (l.find(i => podeEditar(i, fichaDe(i), papel, eu)) || l[0] || {}).id || ''; cheia = null; }
  return l.find(i => i.id === escolhido);
}

/* ficha inteira pela conta do app (só de quem vinculou com a mesma conta) */
async function puxaCheia(f) {
  const c = conta(), a = f.app;
  if (lendo || !c || !a?.fid || a.uid !== c.uid) return;
  lendo = true; erroConta = '';
  try { const { B } = await leConta(); const x = fichasConta(B).find(x => x.id === a.fid) || null; if (x) await comFotos([x]); cheia = x; }
  catch (e) { erroConta = e.message || 'Não consegui ler a conta.'; }
  lendo = false; desenha();
}

const bloco = (n, v, cls = '') => `<div class="fv-b ${cls}"><small>${esc(n)}</small><b>${v}</b></div>`;
const sec = (t, corpo) => corpo ? `<section class="fv-s"><h3>${esc(t)}</h3>${corpo}</section>` : '';
const lista = l => l.length ? `<ul class="fv-l">${l.join('')}</ul>` : '';

/* orbes de vida e mana, CA e iniciativa: ficam no alto em todas as abas */
function numerosTopo(item, f) {
  const t = totais(f), so = visao(item, f, papel, sala), pode = papel === 'GM' || podeEditar(item, f, papel, eu);
  const numeros = pode || so === 'tudo';
  const pct = (v, m) => m > 0 ? Math.max(0, Math.min(100, Math.round(v / m * 100))) : 0;
  const orbe = (cls, n, v, m, extra) => `<div class="fv-o ${cls}" data-orb="${cls}" data-p="${pct(v, m) / 100}" style="--n:${pct(v, m)}%" role="img" aria-label="${n}: ${numeros ? v + ' de ' + m : pct(v, m) + '%'}"><i></i><span>${numeros ? `<b>${v}</b><small>de ${m} ${cls.toUpperCase()}</small>` : `<b>${m ? pct(v, m) + '%' : '—'}</b><small>${n}</small>`}</span>${extra ? `<em title="PV temporários">+${extra}</em>` : ''}</div>`;
  const vazio = '<div class="fv-o pm"><i></i><span><b>—</b><small>Mana</small></span></div>', mini = (n, v) => `<div><b>${v}</b><small>${n}</small></div>`;
  return `<div class="fv-num">${orbe('pv', 'Vida', f.pv, f.pvm, numeros && f.pvt)}<div class="fv-n">${mini('CA', veCa(item, f, papel, sala, eu) ? f.ca : '?')}${mini('Inic.', sinal(t.ini))}</div>${vePm(item, f, papel, sala, eu) ? orbe('pm', 'Mana', f.pm, f.pmm) : vazio}</div>`;
}
function resumo(item, f, x) {
  const t = totais(f), a = f.app || {}, so = visao(item, f, papel, sala), pode = papel === 'GM' || podeEditar(item, f, papel, eu);
  let h = '';
  if (!pode && so !== 'tudo') return '<p class="nt">O mestre mostra só parte deste personagem.</p>';
  const atr = Object.entries(ATRIBUTOS).map(([k, n]) => {
    const v = t.atr[k]; return bloco(n.slice(0, 3).toUpperCase(), v == null ? sinal(t.md[k] || 0) : `${v} <i>${sinal(md(v))}</i>`);
  }).join('');
  h += sec('Atributos', `<div class="fv-g6">${atr}</div>`);
  h += sec('Testes', `<div class="fv-g3">${bloco('Fortitude', sinal(t.sv.fo))}${bloco('Reflexo', sinal(t.sv.re))}${bloco('Vontade', sinal(t.sv.vo))}
    ${bloco('Corpo a corpo', sinal(t.ataque.bc))}${bloco('Distância', sinal(t.ataque.bd))}${bloco('Mágico', sinal(t.ataque.bg))}
    ${bloco('CD de magia', t.cd)}${t.mov != null ? bloco('Deslocamento', String(t.mov).replace('.', ',') + ' m') : ''}${a.tot ? bloco('Concentração', sinal(bonusConc(f))) : ''}${a.tot?.mn ? bloco('Manobra', sinal(a.tot.mn.t)) + bloco('Defesa de Manobra', a.tot.mn.d) : ''}</div>`);
  h += sec('Armas', lista(t.armas.map(w => `<li><b>${esc(w.n)}</b> <span>${sinal(w.a)} · ${esc(w.d)}${w.extra ? ' ' + sinal(w.extra) : ''}</span></li>`)));
  const at = ataqueTotal(f, t);
  if (at.length > 1) h += sec('Ataque Total', lista(at.map((w, i) => `<li><b>${i + 1}. ${esc(w.n)}</b> <span>${sinal(w.a)} · ${esc(w.d)}${w.extra ? ' ' + sinal(w.extra) : ''}${w.nota ? ' · ' + esc(w.nota) : ''}</span></li>`)) + '<p class="nt">Usa a Ação Padrão e a de Movimento. De movimento, só o Passo de Ajuste.</p>');
  const recs = [...(f.rec || []).map(r => `<li><b>${esc(r.n)}</b> <span>${r.v}/${r.m}</span></li>`), ...(f.cont || []).map(c => `<li><b>${esc(c.n)}</b> <span>${c.v}</span></li>`)];
  h += sec('Habilidades e recursos', lista(recs));
  const ativos = [...(f.cond || []).filter(c => !c.s || papel === 'GM').map(c => `<li class="cm">${simbolo('', '', 'cond/' + condDe(c.id).id)}<b>${esc(condDe(c.id)?.n || c.id)}</b> <span>${c.r ? c.r + ' rod.' : 'sem prazo'}</span></li>`),
    ...(f.temporarios || []).map(e => `<li class="cm">${simbolo('', e.elemento, camEfx(e, f.mana))}<b>${esc(e.n)}</b> <span>${Object.entries(e.valores || {}).map(([k, v]) => sinal(v) + ' ' + (CAMPOS[k] || k)).join(', ')}${e.r ? ' · ' + e.r + ' rod.' : ''}</span></li>`),
    ...(f.efx || []).map(e => `<li class="cm">${simbolo('', e.el, camEfx(e, f.mana))}<b>${esc(e.n)}</b> <span>${e.r ? e.r + ' rod.' : 'contínuo'}</span></li>`)];
  h += sec('Agora', lista(ativos));
  const efc = (Array.isArray(a.efc) ? a.efc : []).map(normaliza).filter(Boolean);
  h += sec('Efeitos e modificadores da ficha', lista(efc.map((p, i) => p.mg ? '' : `<li class="cm">${simbolo(p.n, p.el, caminhoEf(p, f.mana))}<b>${esc(p.n)}</b> <span>${esc(resumoCriado(p))}</span>${p.d ? `<div class="fv-td" data-fmt="efc:${i}"></div>` : ''}</li>`)));
  const tal = x?.l?.tal?.length ? x.l.tal.filter(z => z && z.n).map((z, i) => `<li><b>${esc(z.n)}</b>${z.c ? ` <span>${esc(z.c)}</span>` : ''}${z.d ? '<div class="fv-td" data-fmt="tal:' + i + '"></div>' : ''}</li>`)
    : (a.tal || []).map(n => `<li><b>${esc(n)}</b></li>`);
  h += sec('Talentos', lista(tal));
  return h;
}
function abaPericias(f) {
  const t = totais(f), l = pericias(f, t.md);
  if (!f.app?.dados?.per) return '<p class="nt">As perícias vêm da ficha do app. Vincule o token em "Ficha do app".</p>';
  return `<ul class="fv-l fv-per">${l.map(([n, v, k]) => `<li><b>${esc(n)}</b> <i>${k.toUpperCase()}</i> <span>${sinal(v)}</span></li>`).join('')}</ul>`;
}
function abaMagias(f) {
  const a = f.app || {}, mags = a.mag || [];
  if (!mags.length) return '<p class="nt">Nenhuma magia conhecida na ficha.</p>';
  const foco = new Set(a.foco || []), div = new Set(a.dv?.m || []), criada = new Map((Array.isArray(a.efc) ? a.efc : []).map(normaliza).filter(p => p?.mg).map(p => [p.n, p]));
  return lista(mags.map(n => {
    const b = BIBLIOTECA.find(e => e.n === n), m = !b && criada.get(String(n).trim().slice(0, 48));
    if (m) return `<li class="cm">${simbolo(n, m.el, caminhoEf(m, f.mana?.[0]))}<b>${esc(n)}${foco.has(n) ? ' ◈' : ''}</b> <span>${esc(['Magia criada', m.mg, m.el, m.pm ? m.pm + ' PM' : '', m.d].filter(Boolean).join(' · '))}</span></li>`;
    const info = b ? [b.el || 'Vários elementos', b.pm != null ? b.pm + ' PM' : '', b.d || ''].filter(Boolean).join(' · ') : '';
    return `<li${icone(n) ? ' class="cm"' : ''}>${icone(n) ? simbolo(n, b?.el) : ''}<b>${esc(n)}${foco.has(n) ? ' ◈' : ''}${div.has(n) ? ' ✠' : ''}</b> <span>${esc(info)}</span></li>`;
  })) + '<p class="nt">◈ no Foco Elemental · ✠ Magia Divina. O texto completo fica no Grimório do app.</p>';
}
function abaItens(x, a) {
  if (Array.isArray(a.inv)) return grade(a) + (x ? texto('magicos', 'Itens mágicos', x.f || {}) : '');
  if (!x) return contaAviso();
  const l = x.l || {}, f = x.f || {};
  const moedas = [['pp', 'PL'], ['po', 'PO'], ['pa', 'PP'], ['pc', 'PC']].filter(([k]) => tem(f['mo_' + k])).map(([k, n]) => `${esc(f['mo_' + k])} ${n}`).join(' · ');
  return (moedas ? `<p class="fv-moedas">${moedas}</p>` : '')
    + sec('Armas', lista((l.arm || []).filter(w => w && w.n).map(w => `<li><b>${esc(w.n)}</b> <span>${esc([w.d, w.c, w.p].filter(tem).join(' · '))}</span></li>`)))
    + sec('Armaduras e proteção', lista((l.arv || []).filter(w => w && w.n).map(w => `<li><b>${esc(w.n)}</b> <span>${esc([tem(w.c) ? 'CA ' + w.c : '', w.p].filter(tem).join(' · '))}</span></li>`)))
    + sec('Equipamentos', lista((l.eq || []).filter(w => w && w.n).map(w => `<li><b>${esc(w.n)}</b> <span>${num(w.q, 1) > 1 ? '×' + esc(w.q) : ''}</span></li>`)))
    + texto('magicos', 'Itens mágicos', f);
}
function abaTextos(x) {
  if (!x) return contaAviso();
  const f = x.f || {};
  const dados = [['alin', 'Alinhamento'], ['div', 'Divindade'], ['tam', 'Tamanho'], ['idi', 'Idiomas'], ['idade', 'Idade'], ['alt', 'Altura'], ['peso', 'Peso'], ['olhos', 'Olhos'], ['cab', 'Cabelo'], ['pele', 'Pele']]
    .filter(([k]) => tem(f[k])).map(([k, n]) => bloco(n, esc(f[k]))).join('');
  const L = [['excl', 'Habilidades especiais'], ['classeinfo', 'Informações da classe'], ['raciais', 'Informações raciais'], ['origem', 'Origem'],
    ['talentos', 'Anotações de talentos'], ['regras', 'Regras importantes'], ['hist', 'História'], ['nt', 'Notas']];
  return (dados ? `<div class="fv-g3">${dados}</div>` : '') + [...L.filter(([k]) => tem(f[k])), ...L.filter(([k]) => !tem(f[k]))].map(([k, n]) => texto(k, n, f)).join('');   // os vazios ficam no fim, só com a pena
}
/* ---------- textos: diagramados; a pena mostra o texto para escrever (pedido do dono). Só aparece com a ficha da conta de quem olha ---------- */
const PENA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 3.500c-7 .3-12.500 4.200-14 11.500l-1.500 5.500M6.500 14.500c5.500.8 10.800-2.300 12-7M9 11.500l5.500-4.500"/></svg>';
let edt = null;   // {fid, k, era: texto quando a pena foi tocada, erro, indo}
function texto(k, n, f) {
  const on = edt && edt.k === k, cheio = tem(f[k]);
  return `<section class="fv-s fv-x${cheio || on ? '' : ' vazia'}"><h3>${esc(n)}${on ? '' : `<button class="fv-pena" data-fv-pena="${k}" title="Escrever" aria-label="Escrever ${esc(n)}">${PENA}</button>`}</h3>${on
    ? `<textarea class="fv-ed" data-fv-ed aria-label="${esc(n)}">${esc(edt.txt)}</textarea><p class="fv-er" role="alert"></p><div class="fv-eb"><button class="btn o" data-fv-nao>Cancelar</button><button class="btn" data-fv-ok>Salvar</button></div><p class="nt">**negrito**, *itálico*, # Título, ## Subtítulo, - lista, &gt; destaque, @Nome: texto e [fogo] para as runas.</p>`
    : cheio ? `<div class="fv-t" data-fmt="f:${k}"></div>` : ''}</section>`;
}
const leTx = (x, efc) => q => { const [t, k] = [q.slice(0, q.indexOf(':')), q.slice(q.indexOf(':') + 1)]; return t === 'f' ? x?.f?.[k] : t === 'tal' ? x?.l?.tal?.filter(z => z && z.n)[k]?.d : efc[k]?.d; };
const fechaEd = () => { edt = null; desenha(); };
async function salvaEd() {
  const e = edt, campo = $('[data-fv-ed]'), er = $('.fv-er'), ok = $('[data-fv-ok]'); if (!e || !campo || e.indo) return; const novo = campo.value.trimEnd(); if (novo === e.era.trimEnd()) return fechaEd();
  e.indo = true; ok.disabled = true; ok.textContent = 'Salvando…'; er.textContent = '';
  try {
    const y = await gravaConta(e.fid, x => { const la = String(x.f?.[e.k] ?? ''); if (la !== e.era) { e.era = la; throw new Error('Este texto mudou no aplicativo enquanto você escrevia. Salvar de novo fica com o seu.'); } return { ...x, f: { ...x.f, [e.k]: novo }, atualizado: Date.now() }; }, e.uid);
    await comFotos([y]); cheia = y; if (edt === e) fechaEd();
  } catch (x) { e.indo = false; if (edt === e && ok.isConnected) { ok.disabled = false; ok.textContent = 'Salvar'; er.textContent = navigator.onLine === false ? 'Sem internet. O texto continua aqui: salve quando ela voltar.' : x.message || 'Não consegui salvar.'; } }
}
function contaAviso() {
  const f = fichaDe(atual()) || {}, c = conta();
  if (erroConta) return `<p class="nt">${esc(erroConta)}</p>`;
  if (lendo) return '<p class="nt">Lendo a ficha da conta…</p>';
  if (!f.app?.fid) return '<p class="nt">Este token não está ligado a uma ficha do app.</p>';
  if (!c) return '<p class="nt">Para ver itens e textos, entre na conta do app na janela "Ficha do app" (menu do token › Almas Impuras › ⚙ Mais).</p>';
  return '<p class="nt">Itens e textos aparecem só para quem vinculou este personagem com a própria conta do app.</p>';
}

/* abre o campo: refaz tudo mesmo com outro texto aberto */
const desenha0 = () => { const v = $('[data-fv-ed]'); if (v) v.remove(); desenha(); };
function desenha() {
  const box = $('#fv'), item = atual();
  const l = visiveis();
  const fichas = l.length > 1 ? `<select class="fv-sel" data-fv-tok aria-label="Personagem">${l.map(i => `<option value="${esc(i.id)}"${i.id === escolhido ? ' selected' : ''}>${esc(i.name || 'Token')}</option>`).join('')}</select>` : '';
  if (!item) { box.innerHTML = '<div class="vazio"><img src="./icone.svg" alt=""><p>Nenhum personagem com ficha que você possa ver nesta cena.</p></div>'; return; }
  const f = fichaDe(item), a = f.app || {}, x = cheia && cheia.id === a.fid ? cheia : null;
  /* a ficha mudou no app depois de lida: lê de novo */
  if (((!x && !erroConta) || (x && (a.at || 0) > (x.atualizado || 0) && lidoAt !== a.at && !edt)) && !lendo && a.fid && conta() && a.uid === conta().uid) { lidoAt = a.at; setTimeout(() => puxaCheia(f), 0); }
  /* retrato: foto da conta, senão a imagem do token (token animado é vídeo WebM: vai num <video>) */
  const url = x?.foto || item.image?.url || '';
  const video = !x?.foto && (/^video\//.test(item.image?.mime || '') || /\.(webm|mp4|mov)(\?|#|$)/i.test(url));
  const foto = !url ? '' : video ? `<video class="frente" src="${esc(url)}" autoplay loop muted playsinline></video>` : `<img class="fundo" src="${esc(url)}" alt="" onerror="this.remove()"><img class="frente" src="${esc(url)}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('img'),{src:'./icone.svg',className:'frente'}))">`;
  /* escrevendo: só o alto muda, para o campo e o teclado não sumirem quando a mesa muda */
  if (edt && edt.fid !== a.fid) edt = null; const num0 = box.querySelector('.fv-num');
  if (edt && num0 && box.querySelector('[data-fv-ed]')) { num0.outerHTML = numerosTopo(item, f); Orbes.monta(box, item.id); return; }
  const nome = a.n && a.n !== 'Personagem sem nome' ? a.n : item.name || a.n || 'Personagem';
  const sub = [a.cls, a.raca, a.orig].filter(Boolean).join(' · ');
  const ve = papel === 'GM' || podeEditar(item, f, papel, eu) || visao(item, f, papel, sala) === 'tudo';   // perícias, magias e itens também respeitam o que o mestre esconde
  const corpo = !ve ? resumo(item, f, x) : aba === 'per' ? abaPericias(f) : aba === 'mag' ? abaMagias(f) : aba === 'eq' ? abaItens(x, a) : aba === 'txt' ? abaTextos(x) : resumo(item, f, x);
  const velha = box.querySelector('.fv-foto');   // o vídeo não recomeça a cada mudança do token
  box.innerHTML = `<header class="fv-cab${foto ? '' : ' sem'}">${foto ? `<div class="fv-foto${x?.foto ? ' cheia' : ''}" data-u="${esc(url)}">${foto}</div>` : ''}<div class="fv-nome"><h1>${esc(nome)}</h1><small>${esc(sub || 'Sem ficha do app vinculada')}</small></div>${numerosTopo(item, f)}</header>${fichas}
    <nav class="abas">${ABAS.map(([k, n]) => `<button data-fv-aba="${k}" class="${aba === k ? 'on' : ''}">${n}</button>`).join('')}</nav>
    <main class="fv">${corpo}${x || (a.fid && conta() && a.uid === conta()?.uid) ? `<p class="nt fv-pe">Ficha da conta${x?.atualizado ? ' · ' + new Date(x.atualizado).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''} <button class="btn o" data-fv-puxa>Atualizar</button></p>` : ''}</main>`;
  const nova = box.querySelector('.fv-foto');
  if (velha && nova && velha.dataset.u === nova.dataset.u) nova.replaceWith(velha);
  diagrama(box, leTx(x, (Array.isArray(a.efc) ? a.efc : []).map(normaliza).filter(Boolean)));
  Orbes.monta(box, item.id);
}

OBR.onReady(async () => {
  papel = await OBR.player.getRole(); eu = OBR.player.id;
  sala = salaDe(await OBR.room.getMetadata());
  selecao = (await OBR.player.getSelection()) || [];
  const leItens = async () => { itens = (await OBR.scene.isReady()) ? await OBR.scene.items.getItems(i => !!i.metadata?.[META]) : []; desenha(); };
  OBR.scene.items.onChange(its => { itens = its.filter(i => i.metadata?.[META]); desenha(); });
  OBR.scene.onReadyChange(leItens);
  OBR.room.onMetadataChange(m => { sala = salaDe(m); desenha(); });
  OBR.player.onChange(p => { const s = p.selection || []; if (p.role !== papel || s.join() !== selecao.join()) { papel = p.role; selecao = s; desenha(); } });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.fvPena) { const f = fichaDe(atual()), t = String(cheia?.f?.[b.dataset.fvPena] ?? ''); if (!cheia) return; edt = { fid: cheia.id, uid: conta()?.uid, k: b.dataset.fvPena, era: t, txt: t }; desenha0(); const c = $('[data-fv-ed]'); c.focus({ preventScroll: true }); c.setSelectionRange(0, 0); c.closest('section').scrollIntoView({ block: 'start' }); return void f; }
    if (b.hasAttribute('data-fv-nao')) return fechaEd(); if (b.hasAttribute('data-fv-ok')) return void salvaEd();
    if (b.dataset.fvAba) { edt = null; aba = b.dataset.fvAba; desenha(); $('#fv main')?.scrollTo(0, 0); }
    if (b.hasAttribute('data-fv-puxa')) { edt = null; cheia = null; erroConta = ''; const f = fichaDe(atual()); if (f) puxaCheia(f); desenha(); }
  });
  document.addEventListener('change', e => { if (e.target.matches('[data-fv-tok]')) { edt = null; escolhido = e.target.value; selecao = []; cheia = null; erroConta = ''; desenha(); } });
  await leItens();
});
