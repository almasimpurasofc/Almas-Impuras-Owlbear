/* Iniciativa (pedido do dono, depois da Etapa 4): ordem do combate, rodada e vez, na metadata da cena
   INI = {lista: [{id, tok, n, v, txt}], rod, vez}. Mesmo jeito da ficha (aba Mestre do APP): cada um rola o próprio d20 e digita o total (v; null = ainda sem valor),
   maior primeiro. on = o combate já andou: até lá, a vez fica com o maior valor. Nada é rolado aqui (pedido do dono, 0.34.2).
   Próximo › passa a vez; no começo do turno de cada um as durações dele contam (comecaTurno), e na virada da rodada contam as de quem está fora da lista e as áreas temporárias.

   Bônus de cada token: f.inib (Iniciativa Aprimorada, Sabedoria etc. ficam por conta de quem preenche).
   Aparece na aba Iniciativa do popover e na janela flutuante (iniciativa.html); "Sua vez!" sobre o token. */
import { reverDuelos } from './duelos.js';
import OBR from '@owlbear-rodeo/sdk';
import { esc, ID, META, AVISO, fichaDe, FICHA_PADRAO, podeEditar, num, novoId, naMorte } from './comum.js';
import { passaRodada, condDe } from './condicoes.js';
import { rodadaSurto } from './aura.js';
import { AREA } from './areas.js';

export const INI = ID + '/ini';
export const JANELA_INI = ID + '/janela-ini';
export const JANELA_TURNO = ID + '/turno';
/* painel do turno (turno.js), escolha de cada aparelho: 'nao' = desligado, 'mini' = recolhido */
export const TURNO = 'ai-obr:turno';
export const modoTurno = () => { try { return localStorage.getItem(TURNO) || ''; } catch (e) { return ''; } };
export const gravaTurno = v => { try { localStorage.setItem(TURNO, v); } catch (e) { } };
/* onde o painel fica neste aparelho: {d,b} = preso à direita / embaixo, {x,y} = distância dessas bordas, h = última altura. Sem escolha: alto à esquerda */
export const POS_TURNO = 'ai-obr:turno-pos', LARG_TURNO = 300;
export const posTurno = () => { try { const p = JSON.parse(localStorage.getItem(POS_TURNO)); if (p && [p.x, p.y].every(Number.isFinite)) return p; } catch (e) { } return { d: 0, b: 0, x: 10, y: 64 }; };
export const gravaPosTurno = p => { try { localStorage.setItem(POS_TURNO, JSON.stringify(p)); } catch (e) { } };
/* de "distância das bordas" para o canto alto à esquerda, sempre dentro da tela, e de volta */
export function cantoTurno(p, vw, vh, h) { const l = Math.max(0, vw - LARG_TURNO), t = Math.max(0, vh - h); return { left: Math.min(l, Math.max(0, p.d ? l - p.x : p.x)), top: Math.min(t, Math.max(0, p.b ? t - p.y : p.y)) }; }
export function daTelaTurno(left, top, vw, vh, h) { const l = Math.max(0, vw - LARG_TURNO), t = Math.max(0, vh - h), x = Math.min(l, Math.max(0, left)), y = Math.min(t, Math.max(0, top)), d = x > l / 2 ? 1 : 0, b = y > t / 2 ? 1 : 0; return { d, b, x: Math.round(d ? l - x : x), y: Math.round(b ? t - y : y) }; }
/* o combate começou: alguém já passou a vez ou todos têm valor */
export const emCombate = st => !!st?.lista.length && (!!st.on || st.rod > 1 || st.lista.every(e => e.v != null && e.v !== ''));
export const iniDe = m => { const s = (m && m[INI]) || {}; return { lista: s.lista || [], rod: s.rod || 1, vez: s.vez || 0, ...(s.on ? { on: true } : {}) }; };
const val = e => e.v == null || e.v === '' ? -1e9 : Number(e.v) || 0;
const fm = v => (v >= 0 ? '+' : '−') + Math.abs(v);
export const tokenOk = it => it && (it.layer === 'CHARACTER' || it.layer === 'MOUNT') && (it.type === 'IMAGE' || it.type === 'SHAPE');

function ordena(st, atual) {
  const andou = st.on || st.rod > 1 || st.vez > 0, cur = andou ? atual || st.lista[st.vez] : null;
  st.lista.sort((a, b) => val(b) - val(a) || (b.b || 0) - (a.b || 0) || String(a.n).localeCompare(String(b.n), 'pt'));
  const i = cur ? st.lista.findIndex(x => x.id === cur.id) : 0; st.vez = i >= 0 ? i : 0;
}
export async function mudaIni(fn) {
  const st = iniDe(await OBR.scene.getMetadata());
  const r = await fn(st);
  if (st.vez >= st.lista.length) st.vez = 0;
  await OBR.scene.setMetadata({ [INI]: st.lista.length || st.rod > 1 ? st : undefined });
  return r;
}
/* entra (sem valor, com o bônus anotado) ou sai */
import { atualizar, rodar, totais } from './modificadores.js';
const entrada = it => { const f = fichaDe(it), b = f?totais(f).ini:0; return { id: it.id, tok: it.id, n: it.name || 'Personagem', v: null, b, txt: `bônus ${fm(b)}` }; };
export async function alternaTokens(its) {
  return mudaIni(st => {
    const atual = st.lista[st.vez];
    for (const it of its) {
      const i = st.lista.findIndex(x => x.tok === it.id);
      if (i >= 0) { st.lista.splice(i, 1); if (st.vez > i) st.vez--; }
      else st.lista.push(entrada(it));
    }
    ordena(st, atual && st.lista.includes(atual) ? atual : null);
  });
}

/* conta 1 rodada numa ficha: condições, Surto e efeitos; empurra em fins o que acabou */
function passaUma(f0, nome, fins,turno=false) {
  const f = { ...FICHA_PADRAO(), ...f0 }, { cond, fim } = passaRodada(f), su = rodadaSurto(f);
  fim.forEach(c => fins.push(`${condDe(c.id).n} (${nome})`));
  if (f.asasR>0 && --f.asasR===0) {
    f.alturaQ=0;
    fins.push(`Asas Demoníacas (${nome})`);
  }
  if (su.fim) fins.push(`Surto Elemental (${nome})`);
  const efx = (f.efx || []).map(e => e.r > 0 ? { ...e, r: e.r - 1, fim: e.r === 1 } : e);
  efx.filter(e => e.fim).forEach(e => fins.push(`${e.n} (${nome})`));
  const r=atualizar(f,{cond,surto:su.surto,efx:efx.filter(e=>!e.fim),temporarios:rodar(f,fins,nome,turno)});
  if(f.temporarios.length!==r.temporarios.length||f.efx?.length!==r.efx.length&&f.efx?.some(e=>e.hab))r.hist=[{t:Date.now(),txt:'Fim de modificador',m:[]} ,...(f.hist||[])].slice(0,15);
  return {...f,...r};
}
const temDuracao = m => m && (m.temporarios?.some(e=>e.r&&!e.origem)||m.asasR>0 || (m.cond || []).some(c => c.r > 0) || (m.surto && m.surto.r > 0) || (m.efx || []).some(e => e.r > 0));

/* conta 1 rodada em tudo que tem duração; devolve o que acabou.
   fora = ids que já contam no próprio turno (os que estão na iniciativa) e ficam de fora aqui */
export async function contaRodada(fora = []) {
  const its = await OBR.scene.items.getItems(i => i.metadata && temDuracao(i.metadata[META]) && !fora.includes(i.id));
  const fins = [];
  if (its.length) await OBR.scene.items.updateItems(its.map(i => i.id), d => d.forEach(x => { x.metadata[META] = passaUma(x.metadata[META], x.name, fins); }));
  const ar = await OBR.scene.items.getItems(i => !!(i.metadata && i.metadata[AREA] && i.metadata[AREA].ate));
  if (ar.length) { await OBR.scene.items.deleteItems(ar.map(i => i.id)); fins.push(`${ar.length} área(s) temporária(s)`); }
  return { fins, n: its.length };
}

/* início do turno de um token na iniciativa: Cura Acelerada dá 1 PV (livro), as durações dele contam 1 rodada
   e, com 0 PV, lembra do teste contra a morte. Devolve {fins, avisos} */
export async function comecaTurno(tok) {
  const fins = [], avisos = [];
  const [t] = await OBR.scene.items.getItems([tok]);
  if (!t || !t.metadata || !t.metadata[META]) return { fins, avisos };
  try {
    await OBR.scene.items.updateItems([tok], d => d.forEach(x => {
      let f = { ...FICHA_PADRAO(), ...x.metadata[META] };
      if ((f.temporarios.some(e=>e.valores?.regen>0)||(f.efx||[]).some(e=>!e.dirigido&&e.n==='Cura Acelerada')) && f.pv<f.pvm) {
        f.pv = Math.min(f.pvm, (Number(f.pv) || 0) + 1); if (f.pv > 0) f.morte = null;
        f.hist = [{ t: Date.now(), u: '', txt: 'Cura Acelerada: +1 PV no início do turno', m: [] }, ...(f.hist || [])].slice(0, 15);
        const seco = estancado(f, f.pv - 1, f.pv);
        if (seco.length) { f.temporarios = f.temporarios.filter(e => !seco.includes(e)); f.dispensados = [...(f.dispensados || []), ...seco.map(e => e.id)].slice(-80); }
        avisos.push(['+1 PV', '#7fd8ff']);
      }
      // Ataque Sangrento e Ataque Lacerante (0.49.0): a perda é fixa, sem dado
      const sangra = f.temporarios.reduce((s, e) => s + (Number(e.sangra) || 0), 0);
      if (sangra > 0 && f.pvm > 0 && f.pv > 0) {
        f.hist = [{ t: Date.now(), u: '', txt: `Sangrando: −${sangra} PV no início do turno`, m: [] }, ...(f.hist || [])].slice(0, 15);
        f.pv = Math.max(0, f.pv - sangra); avisos.push([`−${sangra} PV · sangrando`, '#ff6a76']);
      }
      if (f.pv>0&&f.cond.some(c=>c.fimFuria))f.cond=f.cond.filter(c=>!c.fimFuria);
      if (temDuracao(f)) f = passaUma(f, x.name, fins,true);
      if (naMorte(f)) avisos.push(['Teste contra a morte!', '#ff6a76']);
      x.metadata[META] = f;
    }));
  } catch (e) { /* sem permissão para mudar o token: segue sem contar */ }
  for (const [txt, cor] of avisos) OBR.broadcast.sendMessage(AVISO, { tok, txt, cor }, { destination: 'ALL' }).catch(() => { });
  return { fins, avisos };
}

/* tudo o que se faz na iniciativa, com as permissões: os botões daqui e os pedidos do app da Ficha (iniciativa-app.js) usam a mesma função.
   op: tira | ordena | prox | volta | fim | valor (v) | entra (tok, ou n para quem não tem token; v opcional) */
export async function operaIni(op, { id, v, tok, n, b, fid, papel, eu }) {
  const gm = papel === 'GM', toks = new Map((await OBR.scene.items.getItems(tokenOk)).map(t => [t.id, t]));
  const pode = e => { const t = e && toks.get(e.tok); return gm || !!(t && podeEditar(t, fichaDe(t), papel, eu)); };
  const valor = x => x == null || String(x).trim() === '' ? null : Math.round(num(x));
  let virou = false, anterior, feito = false;
  await mudaIni(st => {
    const atual = st.lista[st.vez], x = st.lista.find(y => y.id === id);
    anterior = atual?.tok;
    if (op === 'tira' && x && pode(x)) { const i = st.lista.indexOf(x); st.lista.splice(i, 1); if (st.vez > i) st.vez--; feito = true; }
    if (op === 'valor' && x && pode(x)) { x.v = valor(v); ordena(st, atual); feito = true; }
    if (op === 'entra') {
      const t = tok && toks.get(tok);
      if (t && pode({ tok })) { let e = st.lista.find(y => y.tok === tok); if (!e) st.lista.push(e = entrada(t)); if (valor(v) != null) e.v = valor(v); ordena(st, atual); feito = true; }
      else if (!tok && gm && n) { if (!fid || !st.lista.some(y => y.fid === fid)) st.lista.push({ id: novoId(), ...(fid ? { fid: String(fid).slice(0, 40) } : {}), n: String(n).slice(0, 60), v: valor(v), ...(b ? { b: num(b), txt: `bônus ${fm(num(b))}` } : {}) }); ordena(st, atual); feito = true; }
    }
    if (op === 'ordena' && gm) { ordena(st, atual); feito = true; }
    if (op === 'prox' && st.lista.length && (gm || pode(atual))) { st.on = true; st.vez++; feito = true; if (st.vez >= st.lista.length) { st.vez = 0; st.rod++; virou = true; } }
    if (op === 'volta' && st.lista.length && gm) { st.vez--; feito = true; if (st.vez < 0) { st.vez = st.lista.length - 1; st.rod = Math.max(1, st.rod - 1); } }
    if (op === 'fim' && gm) { st.lista = []; st.rod = 1; st.vez = 0; delete st.on; feito = true; }
  });
  if (!feito) return false;
  if (op === 'fim') await reverDuelos(await OBR.scene.items.getItems(), papel, true);
  if (op === 'prox') {
    if (anterior && fichaDe(toks.get(anterior))?.temporarios.some(e => e.terminando))
      await OBR.scene.items.updateItems([anterior], itens => itens.forEach(t => {
        const f = fichaDe(t);
        if (f) t.metadata[META] = { ...f, temporarios: f.temporarios.filter(e => !e.terminando) };
      }));
    const st2 = iniDe(await OBR.scene.getMetadata()), cur = st2.lista[st2.vez], acabou = [];
    if (virou) acabou.push(...(await contaRodada(st2.lista.map(x => x.tok).filter(Boolean))).fins);   // quem não está na iniciativa conta na virada
    if (cur && cur.tok) acabou.push(...(await comecaTurno(cur.tok)).fins);
    if (acabou.length) OBR.notification.show(`${virou ? 'Rodada ' + st2.rod + '. ' : ''}Acabou: ${acabou.join(', ')}`);
  }
  return true;
}

/* ---------- interface (aba do popover e janela flutuante) ---------- */
/* acao = aberta pelo ícone da extensão "Almas Impuras · Iniciativa" (manifest-iniciativa.json) na barra de cima */
export function criaIniciativa(el, { compacto = false, acao = false } = {}) {
  let papel = 'PLAYER', eu = '', st = iniDe({}), porId = new Map(), ultimoHtml = '';
  /* token animado (WebM do criador de token do app, MP4): vídeo mudo em loop no retrato */
  const video = t => /^video\//.test(t.image.mime || '') || /\.(webm|mp4)(\?|$)/i.test(t.image.url || '');
  const pode = e => { const t = porId.get(e.tok); return papel === 'GM' || (t && podeEditar(t, fichaDe(t), papel, eu)); };
  const visivel = e => { const t = porId.get(e.tok); return papel === 'GM' || !e.tok || (t && t.visible); };

  async function desenha(itens) {
    // O evento de itens já traz os tokens. A iniciativa muda pelo evento de metadata.
    if(!itens)st = iniDe(await OBR.scene.getMetadata());
    const toks = itens ? itens.filter(tokenOk) : await OBR.scene.items.getItems(tokenOk);
    porId = new Map(toks.map(t => [t.id, t]));
    const L = st.lista.filter(e => !e.tok || porId.has(e.tok)), gm = papel === 'GM', atual = st.lista[st.vez];
    const minha = atual && pode(atual);
    const linha = (e) => {
      const t = porId.get(e.tok), img = t && t.type === 'IMAGE' ? t.image.url : '', ed = pode(e), vez = atual && e.id === atual.id;
      if (!visivel(e)) return '';
      const retrato = !img ? '<i></i>' : video(t) ? `<video src="${esc(img)}" muted autoplay loop playsinline disablepictureinpicture></video>` : `<img src="${esc(img)}" alt="">`;
      return `<li class="${vez ? 'vez' : ''}${t && !t.visible ? ' oc' : ''}" data-ie="${e.id}">
        ${ed ? `<button type="button" class="av" data-ia="tira" title="Tirar da iniciativa" aria-label="Tirar ${esc(e.n)} da iniciativa">${retrato}</button>` : `<span class="av">${retrato}</span>`}
        <span class="nm" title="${esc(e.txt || '')}">${esc(e.n)}${!compacto && e.txt ? `<small>${esc(e.txt)}</small>` : ''}</span>
        ${ed ? `<input type="text" autocomplete="off" data-num data-iv value="${esc(e.v ?? '')}" placeholder="—" title="Digite o total que você rolou" aria-label="Iniciativa de ${esc(e.n)}">` : `<b>${esc(e.v ?? '—')}</b>`}</li>`;
    };
    const html = `<div class="ini${compacto ? ' cmp' : ''}">
      <div class="ini-topo"><b>Iniciativa</b>${gm ? `<button data-ia="ordena" title="Ordenar">⇅</button>` : ''}<button data-ia="fecha" title="Fechar">✕</button></div>
      ${L.length ? `<ol class="ini-l">${L.map(linha).join('')}</ol>` : `<p class="nt">${compacto ? 'Ninguém na iniciativa.' : 'Ninguém na iniciativa. No menu do token: <b>Entrar ou sair da iniciativa</b>, ou use os botões abaixo.'}</p>`}
      <div class="ini-rod">${gm ? '<button data-ia="volta" title="Voltar a vez">⏮</button>' : ''}<span>Rodada ${st.rod}</span>${gm || minha ? `<button data-ia="prox" title="${gm ? 'Próximo' : 'Terminar a minha vez'}">⏭</button>` : ''}</div>
      ${compacto ? '' : `<div class="g2"><button class="btn o" data-ia="sel">Entrar / sair: selecionados</button>${gm ? '<button class="btn o" data-ia="todos">Todos com ficha</button>' : ''}</div>
      <div class="g2">${gm ? '<button class="btn o" data-ia="fim">Encerrar</button>' : ''}<button class="btn o" data-ia="turno" aria-pressed="${modoTurno() !== 'nao'}">Painel do turno: ${modoTurno() === 'nao' ? 'não' : 'sim'}</button></div>
      <p class="nt">Nada é rolado aqui: role o seu dado e digite o total no campo ao lado do nome. O bônus aparece embaixo do nome, só para lembrar. Toque no retrato para tirar da iniciativa. O bônus de cada um (Destreza, Iniciativa Aprimorada…) fica no menu do token › Mais › Barras e contadores. Na vez de cada um, as durações dele contam 1 rodada, a Cura Acelerada dá 1 PV e, com 0 PV, vem o lembrete do teste contra a morte. Ao voltar ao primeiro, a rodada sobe (quem não está na lista conta aí).</p>`}
    </div>`;
    if (html === ultimoHtml) return;   // nada mudou: não refaz (o vídeo dos tokens animados não reinicia)
    ultimoHtml = html; el.innerHTML = html;
  }

  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-ia]'); if (!b) return;
    const a = b.dataset.ia, li = b.closest('[data-ie]'), id = li && li.dataset.ie;
    if (a === 'turno') { gravaTurno(modoTurno() === 'nao' ? '' : 'nao'); return desenha(); }
    if (a === 'fecha') return acao ? OBR.action.close() : OBR.popover.close(JANELA_INI);
    if (a === 'sel') { const s = (await OBR.player.getSelection()) || [], its = (await OBR.scene.items.getItems(s)).filter(tokenOk).filter(i => papel === 'GM' || podeEditar(i, fichaDe(i), papel, eu)); if (its.length) await alternaTokens(its); return desenha(); }
    if (a === 'todos') { const its = await OBR.scene.items.getItems(i => tokenOk(i) && i.metadata && i.metadata[META]); await mudaIni(st => { for (const it of its) if (!st.lista.some(x => x.tok === it.id)) st.lista.push(entrada(it)); ordena(st); }); return desenha(); }
    await operaIni(a, { id, papel, eu });
    desenha();
  });
  el.addEventListener('change', async e => {
    const t = e.target; if (t.dataset.iv == null) return;
    await operaIni('valor', { id: t.closest('[data-ie]').dataset.ie, v: t.value, papel, eu });
    desenha();
  });

  return {
    async inicia() {
      papel = await OBR.player.getRole(); eu = await OBR.player.getId();
      OBR.player.onChange(p => { if (p.role !== papel) { papel = p.role; desenha(); } });
      OBR.scene.onMetadataChange(m => { if (JSON.stringify(iniDe(m)) !== JSON.stringify(st)) {st=iniDe(m);redesenha([...porId.values()]);} });
      let pend = false;
      const editando = () => { const ae = document.activeElement; return ae && el.contains(ae) && ae.tagName === 'INPUT'; };
      el.addEventListener('focusout', () => setTimeout(() => { if (pend && !editando()) { pend = false; desenha(); } }, 0));
      const redesenha = itens => { if (editando()) pend = true; else desenha(itens); };
      OBR.scene.items.onChange(redesenha);
      OBR.scene.onReadyChange(ok => ok && desenha());
      if (await OBR.scene.isReady()) desenha();
    },
    desenha
  };
}

/* menu do token: entrar ou sair da iniciativa */
export async function menuIniciativa(papel) {
  await OBR.contextMenu.create({
    id: ID + '/ini-menu',
    icons: [{ icon: new URL('./acao/iniciativa.svg', location.href).href, label: 'Entrar ou sair da iniciativa', filter: { every: [{ key: 'layer', value: 'CHARACTER', coordinator: '||' }, { key: 'layer', value: 'MOUNT' }], permissions: ['UPDATE'] } }],
    async onClick(ctx) { await alternaTokens(ctx.items.filter(tokenOk)); }
  });
}
