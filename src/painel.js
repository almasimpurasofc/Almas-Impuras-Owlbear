/* Painel do personagem: o mesmo código serve ao menu do token (painel.html, compacto) e ao
   botão da extensão (index.html). Lê e grava a ficha em metadata[META] do token. */
import OBR from '@owlbear-rodeo/sdk';
import { META, ELEMENTOS, fichaDe, FICHA_PADRAO, podeEditar, aplica, desfaz, dano, cura, gasta, recupera, num, novoId, visao, salaDe } from './comum.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (v, m) => m > 0 ? Math.max(0, Math.min(100, v / m * 100)) : 0;
const hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

export function criaPainel(el, { compacto = false } = {}) {
  let eu = '', nome = '', papel = 'PLAYER', jogadores = [], sala = salaDe({}), tokId = null, item = null, qtd = 1, abertos = {};

  async function salva(fn, txt) {
    if (!tokId) return;
    try {
      await OBR.scene.items.updateItems([tokId], d => d.forEach(x => {
        const f = fichaDe(x) || FICHA_PADRAO();
        const r = fn(f); if (r && typeof r === 'object') aplica(f, r, txt, nome);
        x.metadata[META] = f;
      }));
    } catch (e) { OBR.notification.show('Sem permissão para mudar este token.', 'ERROR'); }
  }

  function desenha() {
    if (!item) {
      el.innerHTML = `<div class="vazio"><img src="./icone.svg" alt=""><p>${tokId ? 'Este token ainda não tem ficha de Almas Impuras.' : 'Selecione um token na mesa para ver a ficha.'}</p>
        ${tokId ? `<button class="btn main" data-a="ativar">Ativar ficha</button>` : ''}</div>`;
      return;
    }
    const f = fichaDe(item), pode = podeEditar(item, f, papel, eu), v = visao(item, f, papel, sala), gm = papel === 'GM';
    if (!pode && v === 'nada') { el.innerHTML = `<div class="vazio"><p>O mestre escondeu os dados deste personagem.</p></div>`; return; }
    const so = v === 'pct' && !pode, dis = pode ? '' : 'disabled';
    const campo = (k, rot) => `<label class="cp"><small>${rot}</small><input type="number" inputmode="numeric" data-k="${k}" value="${esc(f[k])}" ${dis}></label>`;
    const barra = (cls, a, b) => `<div class="bar ${cls}"><i style="width:${pct(a, b)}%"></i><b>${so ? Math.round(pct(a, b)) + '%' : a + ' / ' + b}</b></div>`;
    const sec = (id, tit, corpo, extra = '') => `<details class="sec" data-sec="${id}" ${abertos[id] ?? !compacto ? 'open' : ''}><summary>${tit}${extra}</summary>${corpo}</details>`;
    el.innerHTML = `
      <header class="tk"><h1>${esc(item.name || 'Personagem')}</h1>${f.mana.length ? `<span class="mn">${f.mana.map(m => `<i style="--c:${(ELEMENTOS.find(e => e[0] === m) || [, '#999'])[1]}" title="${esc(m)}"></i>`).join('')}</span>` : ''}</header>
      <div class="bars">${barra('pv', f.pv, f.pvm)}${f.pvt > 0 ? barra('pvt', f.pvt, Math.max(f.pvt, f.pvm)) : ''}${barra('pm', f.pm, f.pmm)}</div>
      ${so ? `<p class="nt">Você vê só a porcentagem deste personagem.</p>` : `
      ${pode ? `<div class="rap">
        <div class="qtd"><button data-q="-1">−</button><input type="number" inputmode="numeric" id="qtd" value="${qtd}" min="1"><button data-q="1">＋</button></div>
        <div class="acoes"><button class="btn d" data-a="dano">Dano</button><button class="btn c" data-a="cura">Cura</button><button class="btn m" data-a="gasta">Gastar PM</button><button class="btn r" data-a="recupera">Recuperar PM</button></div>
      </div>` : ''}
      <div class="grade">${campo('pv', 'PV')}${campo('pvm', 'PV máx.')}${campo('pvt', 'PV temp.')}${campo('pm', 'PM')}${campo('pmm', 'PM máx.')}
        <label class="cp ca"><small>CA</small><span class="pm1">${pode ? '<button data-ca="-1">−</button>' : ''}<input type="number" inputmode="numeric" data-k="ca" value="${esc(f.ca)}" ${dis}>${pode ? '<button data-ca="1">＋</button>' : ''}</span></label></div>
      ${sec('rec', 'Recursos e contadores', `
        <div class="lista">${(f.rec || []).map((r, i) => `<div class="li" data-r="${r.id}"><input class="nm" data-rk="n" value="${esc(r.n)}" ${dis} placeholder="Nome"><input type="number" data-rk="v" value="${r.v}" ${dis}><span>/</span><input type="number" data-rk="m" value="${r.m}" ${dis}>${pode ? `<input type="color" data-rk="cor" value="${esc(r.cor || '#d8b25a')}"><button data-mv="rec:${i}:-1" title="Subir">↑</button><button data-mv="rec:${i}:1" title="Descer">↓</button><button data-del="rec:${i}" title="Tirar">✕</button>` : ''}</div>`).join('')}
        ${(f.cont || []).map((c, i) => `<div class="li ct" data-c="${c.id}"><input class="nm" data-ck="n" value="${esc(c.n)}" ${dis} placeholder="Contador">${pode ? `<button data-cv="${i}:-1">−</button>` : ''}<input type="number" data-ck="v" value="${c.v}" ${dis}>${pode ? `<button data-cv="${i}:1">＋</button><button data-mv="cont:${i}:-1">↑</button><button data-mv="cont:${i}:1">↓</button><button data-del="cont:${i}">✕</button>` : ''}</div>`).join('')}</div>
        ${pode ? `<div class="g2"><button class="btn o" data-a="novorec">＋ Recurso com barra</button><button class="btn o" data-a="novocont">＋ Contador</button></div>` : ''}
        ${!(f.rec || []).length && !(f.cont || []).length ? '<p class="nt">Recursos de classe (com barra ao lado da mana) e contadores livres.</p>' : ''}`)}
      ${sec('mana', 'Mana e afinidades', `<div class="chips">${ELEMENTOS.map(([n, c]) => `<button data-mana="${esc(n)}" class="${f.mana.includes(n) ? 'on' : ''}" style="--c:${c}" ${dis}><i></i>${esc(n)}${f.mana[0] === n ? ' ★' : ''}</button>`).join('')}</div><p class="nt">A primeira marcada (★) é a mana primordial.</p>`)}
      ${gm ? sec('perm', 'Mestre: quem edita e o que os jogadores veem', `
        <label class="lin"><span>Os jogadores veem</span><select data-vis>${[['', 'Regra da sala (' + ({ tudo: 'tudo', pct: 'só %', nada: 'nada' }[(f.jog.length ? sala.jogador : sala.npc)]) + ')'], ['tudo', 'Barras e números'], ['pct', 'Só a porcentagem'], ['nada', 'Nada (escondido)']].map(([k, n]) => `<option value="${k}" ${f.vis === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <div class="jog">${jogadores.length ? jogadores.map(p => `<label><input type="checkbox" data-jog="${esc(p.id)}" ${f.jog.includes(p.id) ? 'checked' : ''}><i style="background:${esc(p.color)}"></i>${esc(p.name)}</label>`).join('') : '<p class="nt">Nenhum jogador na sala agora.</p>'}</div>
        <p class="nt">Marque quem pode editar este personagem. Quem criou o token também pode.</p>`) : ''}
      ${sec('hist', 'Histórico', `${(f.hist || []).length ? `<ol class="hist">${f.hist.map(h => `<li><time>${hora(h.t)}</time> ${esc(h.txt)}${h.u ? ` <small>· ${esc(h.u)}</small>` : ''}</li>`).join('')}</ol>${pode ? '<button class="btn o lg" data-a="desfaz">↶ Desfazer a última</button>' : ''}` : '<p class="nt">Nenhuma mudança ainda.</p>'}`, (f.hist || []).length ? ` <small>${f.hist.length}</small>` : '')}
      `}`;
  }

  el.addEventListener('toggle', e => { const d = e.target.closest && e.target.closest('details[data-sec]'); if (d) abertos[d.dataset.sec] = d.open; }, true);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const n = Math.max(1, num(qtd, 1));
    if (b.dataset.q) { qtd = Math.max(1, num(qtd, 1) + num(b.dataset.q)); const i = el.querySelector('#qtd'); if (i) i.value = qtd; return; }
    const a = b.dataset.a;
    if (a === 'ativar') return OBR.scene.items.updateItems([tokId], d => d.forEach(x => { x.metadata[META] = FICHA_PADRAO(); })).catch(() => OBR.notification.show('Sem permissão para mudar este token.', 'ERROR'));
    if (a === 'dano') return salva(f => dano(f, n), `−${n} PV (dano)`);
    if (a === 'cura') return salva(f => cura(f, n), `+${n} PV (cura)`);
    if (a === 'gasta') return salva(f => gasta(f, n), `−${n} PM`);
    if (a === 'recupera') return salva(f => recupera(f, n), `+${n} PM`);
    if (a === 'desfaz') return salva(f => { const h = desfaz(f); if (h) OBR.notification.show('Desfeito: ' + h.txt); }, '');
    if (a === 'novorec') { abertos.rec = true; return salva(f => ({ rec: [...f.rec, { id: novoId(), n: 'Recurso', v: 3, m: 3, cor: '#d8b25a' }] }), 'Novo recurso'); }
    if (a === 'novocont') { abertos.rec = true; return salva(f => ({ cont: [...f.cont, { id: novoId(), n: 'Contador', v: 0 }] }), 'Novo contador'); }
    if (b.dataset.ca) return salva(f => ({ ca: num(f.ca) + num(b.dataset.ca) }), `CA ${num(b.dataset.ca) > 0 ? '+1' : '−1'}`);
    if (b.dataset.cv) { const [i, d] = b.dataset.cv.split(':').map(Number); return salva(f => ({ cont: f.cont.map((c, j) => j === i ? { ...c, v: num(c.v) + d } : c) }), `${(fichaDe(item).cont[i] || {}).n || 'Contador'} ${d > 0 ? '+1' : '−1'}`); }
    if (b.dataset.mv) { const [k, i, d] = b.dataset.mv.split(':'), a2 = +i, b2 = +i + +d; return salva(f => { const l = [...f[k]]; if (b2 < 0 || b2 >= l.length) return; [l[a2], l[b2]] = [l[b2], l[a2]]; return { [k]: l }; }, 'Ordem mudou'); }
    if (b.dataset.del) { const [k, i] = b.dataset.del.split(':'); return salva(f => ({ [k]: f[k].filter((_, j) => j !== +i) }), 'Tirou ' + ((fichaDe(item)[k][+i] || {}).n || 'item')); }
    if (b.dataset.mana) { const m = b.dataset.mana; return salva(f => ({ mana: f.mana.includes(m) ? f.mana.filter(x => x !== m) : [...f.mana, m] }), 'Mana: ' + m); }
  });
  el.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'qtd') { qtd = Math.max(1, num(t.value, 1)); return; }
    if (t.dataset.k) { const k = t.dataset.k, v = Math.max(0, Math.round(num(t.value))); return salva(f => { const r = { [k]: v }; if (k === 'pv') r.pv = Math.min(v, f.pvm); if (k === 'pm') r.pm = Math.min(v, f.pmm); if (k === 'pvm' && f.pv > v) r.pv = v; if (k === 'pmm' && f.pm > v) r.pm = v; return r; }, ({ pv: 'PV', pvm: 'PV máx.', pvt: 'PV temp.', pm: 'PM', pmm: 'PM máx.', ca: 'CA' }[k]) + ' = ' + v); }
    const li = t.closest('[data-r],[data-c]');
    if (li && (t.dataset.rk || t.dataset.ck)) {
      const lista = li.dataset.r ? 'rec' : 'cont', id = li.dataset.r || li.dataset.c, k = t.dataset.rk || t.dataset.ck, v = k === 'n' || k === 'cor' ? t.value : num(t.value);
      return salva(f => ({ [lista]: f[lista].map(x => x.id === id ? { ...x, [k]: v, ...(k === 'm' && x.v > v ? { v } : {}) } : x) }), `${k === 'n' ? 'Nome' : k === 'cor' ? 'Cor' : 'Valor'}: ${v}`);
    }
    if (t.dataset.vis != null) return salva(() => ({ vis: t.value }), 'Visibilidade: ' + (t.value || 'regra da sala'));
    if (t.dataset.jog) { const id = t.dataset.jog, on = t.checked; return salva(f => ({ jog: on ? [...new Set([...f.jog, id])] : f.jog.filter(x => x !== id) }), (on ? 'Pode editar: ' : 'Não edita mais: ') + ((jogadores.find(p => p.id === id) || {}).name || '')); }
  });

  async function carrega(id) {
    tokId = id || null;
    item = tokId ? (await OBR.scene.items.getItems([tokId]))[0] || null : null;
    if (item && !item.metadata[META]) item = null;
    desenha();
  }

  return {
    async inicia(escolheId) {
      eu = OBR.player.id || await OBR.player.getId(); nome = await OBR.player.getName(); papel = await OBR.player.getRole();
      sala = salaDe(await OBR.room.getMetadata()); jogadores = (await OBR.party.getPlayers()).filter(p => p.role !== 'GM');
      OBR.room.onMetadataChange(m => { sala = salaDe(m); desenha(); });
      OBR.party.onChange(p => { jogadores = p.filter(x => x.role !== 'GM'); desenha(); });
      OBR.player.onChange(p => { if (p.role !== papel) { papel = p.role; desenha(); } nome = p.name; });
      OBR.scene.items.onChange(itens => {
        if (!tokId) return;
        const n = itens.find(i => i.id === tokId) || null;
        const foco = document.activeElement && el.contains(document.activeElement) && document.activeElement.tagName === 'INPUT' && document.activeElement.type !== 'checkbox' ? document.activeElement : null;
        const sel = foco && (foco.dataset.k || foco.dataset.rk || foco.dataset.ck || foco.id);
        item = n && n.metadata[META] ? n : null; desenha();
        if (sel) { const x = el.querySelector(`[data-k="${sel}"],#${sel}`); if (x && sel === 'qtd') x.focus(); }
      });
      await carrega(escolheId ? await escolheId() : ((await OBR.player.getSelection()) || [])[0]);
    },
    carrega
  };
}
