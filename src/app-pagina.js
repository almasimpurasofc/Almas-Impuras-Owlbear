/* Janela "Ficha do app" (app.html?tok=<id>, OBR.modal): importar, vincular à conta, exportar. Ver app-ficha.js. */
import OBR from '@owlbear-rodeo/sdk';
import { META, ID, fichaDe, FICHA_PADRAO, podeEditar } from './comum.js';
import { monstro, leTexto, nomeFicha, classes, paraToken, conta, entra, sai, leConta, fichasConta, exportaJSON, gravaConta, doToken, SITE_APP } from './app-ficha.js';

const $ = s => document.querySelector(s), el = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tokId = new URLSearchParams(location.search).get('tok');
export const JANELA_APP = ID + '/app';
let item = null, papel = 'PLAYER', eu = '', escolha = null, msg = '', ocupado = false, usaNome = true;
const hora = t => t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';

let monstros = false;
const rascunhos = ['', ''];
const daAba = x => monstro(x) === monstros;
async function importar(txt) {
  const todas = await leTexto(txt), l = todas.filter(daAba);
  if (!l.length) throw new Error(monstros ? 'Nenhum monstro. Use a aba Personagens para fichas do app Ficha.' : 'Nenhum personagem. Use a aba Monstros para fichas do Mestre.');
  if (todas.length === 1) return aplica(l[0]);
  escolha = { l };
}

async function aplica(x, uid) {
  await OBR.scene.items.updateItems([tokId], d => d.forEach(it => {
    if (x.token) { it.metadata[META] = { ...FICHA_PADRAO(), ...x.token, hist: (fichaDe(it) || {}).hist || [] }; return; }
    const g = { ...FICHA_PADRAO(), ...(fichaDe(it) || {}) }, r = paraToken(x, g);
    Object.assign(g, r); g.app = { ...r.app, uid: uid || '', sinc: Date.now() };
    it.metadata[META] = g;
    if (usaNome && nomeFicha(x) !== 'Personagem sem nome') it.name = nomeFicha(x);
  }));
  escolha = null; msg = x.token ? 'Ficha do token importada.' : `Pronto: ${nomeFicha(x)} está no token.${uid ? ' Vinculado à conta: as mudanças vão e voltam sozinhas.' : ''}`;
  await carrega();
}

function desenha() {
  if (!item) { el.innerHTML = '<p class="nt">Token não encontrado.</p>'; return; }
  const f = fichaDe(item) || FICHA_PADRAO(), pode = podeEditar(item, f, papel, eu), a = f.app, c = conta();
  const vinc = a && a.uid && c && a.uid === c.uid;
  el.innerHTML = `<header class="tk"><h1>Ficha do app · ${esc(item.name || 'Token')}</h1><button class="fecha" data-a="fechar" aria-label="Fechar">✕</button></header>
  ${msg ? `<p class="aviso-app">${esc(msg)}</p>` : ''}
  ${a ? `<div class="cartao-app"><b>${esc(a.n)}</b><small>${esc([a.cls, a.raca].filter(Boolean).join(' · '))}</small>
    <small>${a.uid ? (vinc ? 'Vinculado à sua conta do app' : 'Vinculado à conta de outra pessoa (quem entrou nela sincroniza)') : 'Importado por código ou arquivo (sem sincronizar)'}${a.sinc ? ' · ' + hora(a.sinc) : ''}</small>
    <small>${(a.mag || []).length} magia(s) · ${(a.tal || []).length} talento(s): aparecem primeiro em Efeitos e na aba Magias.</small>
    ${pode ? `<div class="g2">${vinc ? '<button class="btn o" data-a="puxa">Atualizar agora</button><button class="btn o" data-a="envia">Enviar a mesa para a ficha</button>' : ''}<button class="btn o" data-a="desv">Desvincular</button></div>` : ''}</div>` : ''}
  ${!pode ? '<p class="nt">Só quem edita este personagem pode importar ou vincular.</p>' : `
  <nav class="abas" aria-label="Importar ficha">
    ${['Personagens','Monstros'].map((n,i)=>`<button data-tipo="${i}" class="${monstros===!!i?'on':''}" aria-pressed="${monstros===!!i}" ${ocupado?'disabled':''}>${n}</button>`).join('')}
  </nav>
  <h3>Importar sem conta</h3>
  <p class="nt">${monstros ? 'No Mestre, abra Enviar ao Owlbear. Copie o código ou baixe a ficha JSON. Para grupos, escolha uma criatura por token.' : 'No app Ficha, abra Personagens › ⋯ › Compartilhar ou Exportar .json.'}</p>
  <textarea id="cod" placeholder="Cole o código ou o link da ficha" rows="3">${esc(rascunhos[+monstros])}</textarea>
  <div class="g2"><button class="btn main" data-a="cola">Importar</button><label class="btn o arq">Abrir .json<input type="file" id="arq" accept=".json,application/json" hidden></label></div>
  <label class="lin2"><input type="checkbox" id="nome" ${usaNome ? 'checked' : ''}> Usar o nome da ficha no token</label>
  ${escolha ? `<h3>Qual ${monstros?'monstro':'personagem'}?</h3><div class="lista">${escolha.l.map((x, i) => `<button class="li esc-app" data-esc="${i}"><b>${esc(nomeFicha(x))}</b><small>${esc(classes(x) || '—')}${x.f && x.f.raca ? ' · ' + esc(x.f.raca) : ''}</small></button>`).join('')}</div>` : ''}
  <h3>Conta do app (sincroniza)</h3>
  ${c ? `<p class="nt">Conta: <b>${esc(c.email)}</b>. Escolha ${monstros?'o monstro':'o personagem'}: PV, PM, PV temporários, condições e contadores do modo sessão passam da ficha para a mesa e da mesa para a ficha (a cada 20 s, enquanto o Owlbear estiver aberto neste aparelho).</p>
    <div class="g2"><button class="btn main" data-a="lista" ${ocupado ? 'disabled' : ''}>Escolher da minha conta</button><button class="btn o" data-a="sai">Sair da conta</button></div>`
    : `<p class="nt">A mesma conta do app (e-mail e senha). Fica salva só neste aparelho; a senha não é guardada.</p>
    <div class="g"><input id="em" type="email" placeholder="E-mail" autocomplete="username"><input id="se" type="password" placeholder="Senha" autocomplete="current-password"></div>
    <button class="btn main lg" data-a="entra" ${ocupado ? 'disabled' : ''}>Entrar</button>`}
  <h3>Exportar</h3>
  <div class="g2"><button class="btn o" data-a="baixa">Baixar .json do token</button><button class="btn o" data-a="copia">Copiar</button></div>
  <h3>Imagem do token</h3>
  <label class="lin2"><input type="checkbox" id="sempv" ${f.semPv ? 'checked' : ''}> A barra de vida já está desenhada na imagem (token feito no app com "Barra de vida"): não desenhar a barra de PV por cima</label>`}
  <p class="nt">Sem conta, nada sai do Owlbear: o código só traz os dados para o token. <a href="${monstros?'https://almasimpurasofc.github.io/Almas-Impuras-Mestre/':SITE_APP}" target="_blank" rel="noopener">Abrir ${monstros?'Mestre':'Ficha'}</a></p>`;
}

async function carrega() { [item] = await OBR.scene.items.getItems([tokId]); desenha(); }
const trabalha = async fn => { ocupado = true; msg = ''; desenha(); try { await fn(); } catch (e) { msg = e.message || String(e); } ocupado = false; desenha(); };

el.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.tipo != null) {
    monstros = b.dataset.tipo === '1';
    escolha = null; msg = '';
    return desenha();
  }
  const a = b.dataset.a;
  if (a === 'fechar') return OBR.modal.close(JANELA_APP);
  if (b.dataset.esc != null) { const x = escolha.l[+b.dataset.esc]; return trabalha(() => aplica(x, escolha.uid)); }
  if (a === 'cola') { const txt = $('#cod').value; return trabalha(() => importar(txt)); }
  if (a === 'entra') { const em = $('#em').value.trim(), se = $('#se').value; return trabalha(async () => { await entra(em, se); msg = 'Conta conectada.'; }); }
  if (a === 'sai') { escolha = null; sai(); msg = 'Saiu da conta neste aparelho.'; return desenha(); }
  if (a === 'lista') return trabalha(async () => { const { B, uid } = await leConta(); const l = fichasConta(B).filter(daAba).sort((p, q) => nomeFicha(p).localeCompare(nomeFicha(q), 'pt')); if (!l.length) throw new Error(monstros ? 'Nenhum monstro nesta conta. Crie uma cópia no Mestre.' : 'Nenhum personagem nesta conta.'); escolha = { l, uid }; });
  if (a === 'puxa') { localStorage.setItem('ai-obr:puxa', String(Date.now())); return trabalha(async () => { const { B } = await leConta(), f = fichaDe(item), x = B.fichas[f.app.fid]; if (!x) throw new Error('O personagem não está mais na conta.'); await aplica(x, f.app.uid); }); }
  if (a === 'envia') return trabalha(async () => { const f = fichaDe(item), y = await gravaConta(f.app.fid, x => doToken(x, f)); await OBR.scene.items.updateItems([tokId], d => d.forEach(it => { it.metadata[META].app = { ...it.metadata[META].app, at: y.atualizado, sinc: Date.now() }; })); msg = 'Ficha do app atualizada com a mesa.'; await carrega(); });
  if (a === 'desv') return trabalha(async () => { await OBR.scene.items.updateItems([tokId], d => d.forEach(it => { delete it.metadata[META].app; })); msg = 'Desvinculado (os valores ficam no token).'; await carrega(); });
  if (a === 'baixa' || a === 'copia') {
    const txt = exportaJSON(item, fichaDe(item));
    if (a === 'copia') return navigator.clipboard.writeText(txt).then(() => { msg = 'Copiado. Para trazer de volta, cole em Importar.'; desenha(); }, () => { $('#cod').value = txt; msg = 'Não deu para copiar: o texto está no campo de cima.'; desenha(); });
    const u = URL.createObjectURL(new Blob([txt], { type: 'application/json' })), l = document.createElement('a');
    l.href = u; l.download = (item.name || 'token').replace(/[^\p{L}\p{N} _-]/gu, '') + '.almas-impuras.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
});
el.addEventListener('input', e => { if (e.target.id === 'cod') rascunhos[+monstros] = e.target.value; });
el.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'nome') usaNome = t.checked;
  if (t.id === 'arq' && t.files[0]) { const txt = await t.files[0].text(); trabalha(() => importar(txt)); }
  if (t.id === 'sempv') { const v = t.checked; await OBR.scene.items.updateItems([tokId], d => d.forEach(it => { it.metadata[META].semPv = v; })); carrega(); }
});
el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'se') el.querySelector('[data-a=entra]').click(); });

OBR.onReady(async () => {
  papel = await OBR.player.getRole(); eu = await OBR.player.getId();
  await carrega();
  if (item && fichaDe(item)?.app?.monstro) { monstros = true; desenha(); }
});
