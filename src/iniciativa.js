/* Iniciativa (pedido do dono, depois da Etapa 4): ordem do combate, rodada e vez, na metadata da cena
   INI = {lista: [{id, tok, n, v, txt}], rod, vez}. Mesmo jeito da ficha (aba Mestre do APP): d20 + bônus,
   maior primeiro, Próximo › passa a vez; no começo do turno de cada um as durações dele contam (comecaTurno), e na virada da rodada contam as de quem está fora da lista e as áreas temporárias.

   Bônus de cada token: f.inib (Iniciativa Aprimorada, Sabedoria etc. ficam por conta de quem preenche).
   Aparece na aba Iniciativa do popover e na janela flutuante (iniciativa.html); "Sua vez!" sobre o token. */
import { reverDuelos } from './duelos.js';
import OBR from '@owlbear-rodeo/sdk';
import { ID, META, AVISO, fichaDe, FICHA_PADRAO, podeEditar, num, pagina, naMorte } from './comum.js';
import { passaRodada, condDe } from './condicoes.js';
import { rodadaSurto } from './aura.js';
import { AREA } from './areas.js';

export const INI = ID + '/ini';
export const JANELA_INI = ID + '/janela-ini';
export const iniDe = m => { const s = (m && m[INI]) || {}; return { lista: s.lista || [], rod: s.rod || 1, vez: s.vez || 0 }; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fm = v => (v >= 0 ? '+' : '−') + Math.abs(v);
const d20 = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + (a[0] % 20); };
export const tokenOk = it => it && (it.layer === 'CHARACTER' || it.layer === 'MOUNT') && (it.type === 'IMAGE' || it.type === 'SHAPE');

function ordena(st, atual) {
  const cur = atual || st.lista[st.vez];
  st.lista.sort((a, b) => b.v - a.v || (b.b || 0) - (a.b || 0) || String(a.n).localeCompare(String(b.n), 'pt'));
  const i = cur ? st.lista.findIndex(x => x.id === cur.id) : 0; st.vez = i >= 0 ? i : 0;
}
export async function mudaIni(fn) {
  const st = iniDe(await OBR.scene.getMetadata());
  const r = await fn(st);
  if (st.vez >= st.lista.length) st.vez = 0;
  await OBR.scene.setMetadata({ [INI]: st.lista.length || st.rod > 1 ? st : undefined });
  return r;
}
/* entra (rolando d20 + bônus) ou sai */
import { atualizar, rodar, totais } from './modificadores.js';
export const rolaToken = it => { const f = fichaDe(it), b = f?totais(f).ini:0, d = d20(); return { id: it.id, tok: it.id, n: it.name || 'Personagem', v: d + b, b, txt: `d20 ${d} ${fm(b)}` }; };
export async function alternaTokens(its) {
  return mudaIni(st => {
    const atual = st.lista[st.vez];
    for (const it of its) {
      const i = st.lista.findIndex(x => x.tok === it.id);
      if (i >= 0) { st.lista.splice(i, 1); if (st.vez > i) st.vez--; }
      else st.lista.push(rolaToken(it));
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
      if ((f.temporarios.some(e=>e.valores.regen>0)||(f.efx||[]).some(e=>!e.dirigido&&e.n==='Cura Acelerada')) && f.pv<f.pvm) {
        f.pv = Math.min(f.pvm, (Number(f.pv) || 0) + 1); if (f.pv > 0) f.morte = null;
        f.hist = [{ t: Date.now(), u: '', txt: 'Cura Acelerada: +1 PV no início do turno', m: [] }, ...(f.hist || [])].slice(0, 15);
        avisos.push(['+1 PV', '#7fd8ff']);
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
        ${ed ? `<input type="text" autocomplete="off" data-num data-iv value="${esc(e.v)}" aria-label="Iniciativa de ${esc(e.n)}">` : `<b>${esc(e.v)}</b>`}
        ${ed && !compacto ? `<button data-ia="rola" title="Rolar de novo (d20 + bônus)">🎲</button>` : ''}</li>`;
    };
    const html = `<div class="ini${compacto ? ' cmp' : ''}">
      <div class="ini-topo"><b>Iniciativa</b>${gm ? `<button data-ia="ordena" title="Ordenar">⇅</button>` : ''}<button data-ia="fecha" title="Fechar">✕</button></div>
      ${L.length ? `<ol class="ini-l">${L.map(linha).join('')}</ol>` : `<p class="nt">${compacto ? 'Ninguém na iniciativa.' : 'Ninguém na iniciativa. No menu do token: <b>Entrar ou sair da iniciativa</b>, ou use os botões abaixo.'}</p>`}
      <div class="ini-rod">${gm ? '<button data-ia="volta" title="Voltar a vez">⏮</button>' : ''}<span>Rodada ${st.rod}</span>${gm || minha ? `<button data-ia="prox" title="${gm ? 'Próximo' : 'Terminar a minha vez'}">⏭</button>` : ''}</div>
      ${compacto ? '' : `<div class="g2"><button class="btn o" data-ia="sel">Entrar / sair: selecionados</button>${gm ? '<button class="btn o" data-ia="todos">Todos com ficha</button>' : ''}</div>
      ${gm ? '<div class="g2"><button class="btn o" data-ia="rolanpc">Rolar os NPCs de novo</button><button class="btn o" data-ia="fim">Encerrar</button></div>' : ''}
      <p class="nt">Toque no número para mudar ou no retrato para tirar da iniciativa. O bônus de cada um (Destreza, Iniciativa Aprimorada…) fica no menu do token › Mais › Barras e contadores. Na vez de cada um, as durações dele contam 1 rodada, a Cura Acelerada dá 1 PV e, com 0 PV, vem o lembrete do teste contra a morte. Ao voltar ao primeiro, a rodada sobe (quem não está na lista conta aí).</p>`}
    </div>`;
    if (html === ultimoHtml) return;   // nada mudou: não refaz (o vídeo dos tokens animados não reinicia)
    ultimoHtml = html; el.innerHTML = html;
  }

  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-ia]'); if (!b) return;
    const a = b.dataset.ia, li = b.closest('[data-ie]'), id = li && li.dataset.ie;
    if (a === 'fecha') return acao ? OBR.action.close() : OBR.popover.close(JANELA_INI);
    if (a === 'sel') { const s = (await OBR.player.getSelection()) || [], its = (await OBR.scene.items.getItems(s)).filter(tokenOk).filter(i => papel === 'GM' || podeEditar(i, fichaDe(i), papel, eu)); if (its.length) await alternaTokens(its); return desenha(); }
    if (a === 'todos') { const its = await OBR.scene.items.getItems(i => tokenOk(i) && i.metadata && i.metadata[META]); await mudaIni(st => { for (const it of its) if (!st.lista.some(x => x.tok === it.id)) st.lista.push(rolaToken(it)); ordena(st); }); return desenha(); }
    let fins = null, anterior;
    await mudaIni(async st => {
      const atual = st.lista[st.vez];
      anterior=atual?.tok;
      if (a === 'tira') { const i = st.lista.findIndex(x => x.id === id); if (i >= 0 && pode(st.lista[i])) { st.lista.splice(i, 1); if (st.vez > i) st.vez--; } }
      if (a === 'rola') { const x = st.lista.find(y => y.id === id), t = x && porId.get(x.tok); if (x && t) Object.assign(x, rolaToken(t), { id: x.id }); ordena(st, atual); }
      if (a === 'rolanpc') { for (const x of st.lista) { const t = porId.get(x.tok), f = t && fichaDe(t); if (t && !(f && f.jog && f.jog.length)) Object.assign(x, rolaToken(t), { id: x.id }); } ordena(st, atual); }
      if (a === 'ordena') ordena(st, atual);
      if (a === 'prox' && st.lista.length) { st.vez++; if (st.vez >= st.lista.length) { st.vez = 0; st.rod++; fins = true; } }
      if (a === 'volta' && st.lista.length) { st.vez--; if (st.vez < 0) { st.vez = st.lista.length - 1; st.rod = Math.max(1, st.rod - 1); } }
      if (a === 'fim') { st.lista = []; st.rod = 1; st.vez = 0; }
    });
    if(a==='fim'&&papel==='GM')await reverDuelos(await OBR.scene.items.getItems(),papel,true);
    if (a === 'prox') {
      if(anterior&&fichaDe(porId.get(anterior))?.temporarios.some(e=>e.terminando))
        await OBR.scene.items.updateItems([anterior],itens=>itens.forEach(t=>{
          const f=fichaDe(t);
          if(f)t.metadata[META]={...f,temporarios:f.temporarios.filter(e=>!e.terminando)};
        }));
      const st2 = iniDe(await OBR.scene.getMetadata()), cur = st2.lista[st2.vez], acabou = [];
      if (fins) acabou.push(...(await contaRodada(st2.lista.map(x => x.tok).filter(Boolean))).fins);   // quem não está na iniciativa conta na virada
      if (cur && cur.tok) acabou.push(...(await comecaTurno(cur.tok)).fins);
      if (acabou.length) OBR.notification.show(`${fins ? 'Rodada ' + st2.rod + '. ' : ''}Acabou: ${acabou.join(', ')}`);
    }
    desenha();
  });
  el.addEventListener('change', async e => {
    const t = e.target; if (t.dataset.iv == null) return;
    const id = t.closest('[data-ie]').dataset.ie, v = Math.round(num(t.value));
    await mudaIni(st => { const atual = st.lista[st.vez], x = st.lista.find(y => y.id === id); if (x) { x.v = v; x.txt = 'à mão'; } ordena(st, atual); });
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
