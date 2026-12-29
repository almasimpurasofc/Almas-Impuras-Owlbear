import { escolhasDaFicha } from './escolhas.js';
import { dadosFicha } from './modificadores.js';
/* Só o dispositivo conectado à conta lê e grava a ficha. No canal da sala
   trafega apenas o pedido de atualização de um token, nunca a sessão. */
import OBR from '@owlbear-rodeo/sdk';
import { META, SINC, fichaDe, podeVincular, nomesAtuais } from './comum.js';
import { conta, leConta, gravaConta, paraToken, doToken, assinatura, observarConta, fichasConta, lidoDe, comCriadas, VF } from './app-ficha.js';

const estados = new Map();
let conectado = '', cancelar, geracao = 0, vivo = false, lendo = false;
const chave = a => JSON.stringify([a?.uid, a?.fid, a?.por]);
/* `por` = quem vinculou. Enquanto ele está na mesa, só ele grava; sem ele, vale qualquer aparelho com a mesma conta (0.46.0: antes, o
   token posto no computador parava de acompanhar a ficha quando a pessoa abria a mesa no celular). `loc` = ficha sem conta, deste aparelho */
let presentes = new Set();
const daMesma = (f,uid) => f?.app?.fid && f.app.uid && f.app.uid === uid && (!f.app.por || f.app.por === OBR.player.id || !presentes.has(f.app.por));
const meu = (f,uid=conta()?.uid) => daMesma(f,uid) || (f?.app?.fid && !f.app.uid && f.app.loc && f.app.loc === OBR.player.id);

/* A ficha aberta neste mesmo navegador (o mapa dentro do aplicativo): o app guarda o banco em localStorage['ai-fichas'] a cada mudança.
   Ler dali mostra a mudança na hora, sem esperar a nuvem. Fora do aplicativo não existe e nada muda. */
const DAQUI = 'ai-fichas', PARA_APP = 'ficha:domapa';
const banco = () => { try { const B = JSON.parse(localStorage.getItem(DAQUI)); return B && B.fichas ? B : null; } catch (e) { return null; } };
let tDaqui = 0;
function daqui() { if (!globalThis.localStorage?.getItem(DAQUI)) return; clearTimeout(tDaqui); tDaqui = setTimeout(() => { const B = estados.size && banco(); if (B) receber(B, conta()?.uid).catch(() => {}); }, 120); }
/* sem conta: grava no banco do aparelho e avisa a ficha aberta (app.js) */
function gravaDaqui(fid, muda) {
  const B = banco(), x = B && B.fichas[fid]; if (!x || (B.apagadas && B.apagadas[fid] >= (x.atualizado || 0))) throw Error('A ficha não está mais neste aparelho.');
  const y = muda(x); B.fichas[fid] = y; localStorage.setItem(DAQUI, JSON.stringify(B));
  const leve = ({ foto, tkc, itim, ...r }) => r; localStorage.setItem(PARA_APP, JSON.stringify({ antes: leve(x), x: leve(y) }));
  return comCriadas(y, B.custom);
}
const mesmo = (f, e) => meu(f) && chave(f.app) === e.chave;

function escuta(uid) {
  if (conectado === uid) return;
  conectado = uid; cancelar?.(); cancelar = null; vivo = false;
  const g = ++geracao;
  if (!uid || !conta()?.live) return;
  const falha = () => {
    if (g !== geracao) return;
    vivo = false;
    setTimeout(() => { if (g === geracao && !vivo) { conectado = ''; escuta(uid); } }, 30000);
  };
  observarConta(uid, B => {
    if (g !== geracao) return;
    vivo = true;
    receber(B, uid).catch(falha);
  }, falha).then(off => { if (g === geracao) cancelar = off; else off(); }).catch(falha);
}

async function aplica(id, e, x, manual = false) {
  if (estados.get(id) !== e || e.timer || e.gravando) return;
  await OBR.scene.items.updateItems([id], itens => itens.forEach(it => {
    const f = fichaDe(it);
    if (estados.get(id) !== e || !mesmo(f, e) || e.timer || e.gravando || assinatura(f) !== e.base) return;
    // Mesmo um pedido manual pode terminar depois de uma gravação mais nova.
    const at = x.atualizado || 0;
    if (at < (f.app.at || 0) || (!manual && at === f.app.at)) return;
    Object.assign(f, paraToken(x, f));
    f.app.sinc = Date.now();
    e.base = e.ultima = assinatura(f); e.at = f.app.at;
    it.metadata[META] = f;
  }));
}

async function receber(B, uid, forcarId) {
  if (conta()?.uid !== uid || !(await OBR.scene.isReady())) return;
  const fichas = new Map(fichasConta(B).map(x => [x.id, x]));
  for (const [id,e] of estados) {
    if (forcarId && id !== forcarId) continue;
    const x = fichas.get(e.fid);
    if (x && e.incompleta && (x.atualizado || 0) === e.at) {
      await OBR.scene.items.updateItems([id], itens => {
        const f=itens[0]?.metadata?.[META];
        if (mesmo(f,e) && f.app.at===e.at){
          if(!Array.isArray(f.app.foco)) f.app.foco=nomesAtuais(x.foco);
          f.app.dados ??= dadosFicha(x);
          // Migrar apenas as escolhas e os dois saldos que faltavam em 0.29.
          // Um vínculo antigo pode ter a mesma data da ficha atual na nuvem.
          if(!Array.isArray(f.app.posturasSamurai)&&/Samurai/i.test(f.app.cls)){
            f.app.posturasSamurai=escolhasDaFicha(x).posturasSamurai;
            const novos=paraToken(x).rec.filter(r=>['ketto','kamae'].includes(r.hab)&&!f.rec?.some(a=>a.hab===r.hab));
            if(novos.length)f.rec=[...(f.rec||[]),...novos];
          }
        }
      });
      e.incompleta=false;
    }
    // token posto numa versão anterior: ganha itens e magias criadas mesmo sem a ficha ter mudado
    if (x && e.velho && (x.atualizado || 0) === e.at && !e.timer && !e.gravando) {
      await OBR.scene.items.updateItems([id], itens => { const f=itens[0]?.metadata?.[META]; if (mesmo(f,e) && f.app.at===e.at) Object.assign(f.app, lidoDe(x)); });
      e.velho=false;
    }
    if (!x || (!forcarId && (x.atualizado || 0) <= (e.at || 0))) continue;
    if (e.gravando || e.timer) {
      if (!e.pendente || x.atualizado >= e.pendente.atualizado) e.pendente = x;
      continue;
    }
    await aplica(id, e, x, !!forcarId);
  }
}

async function grava(id, e) {
  e.timer = null;
  if (e.gravando || estados.get(id) !== e) return;
  e.gravando = true;
  let falhou = false;
  try {
    const [t] = await OBR.scene.items.getItems([id]), f = fichaDe(t);
    if (!mesmo(f, e) || estados.get(id) !== e) return;
    const s = assinatura(f);
    if (e.base === s) return;
    const muda = x => {
      if (estados.get(id) !== e) throw Error('O vínculo mudou.');
      return doToken(x, f, e.base);
    };
    const y = f.app.uid ? await gravaConta(e.fid, muda, f.app.uid) : gravaDaqui(e.fid, muda);
    if (estados.get(id) !== e) return;
    e.base = s;
    e.gravando = false;
    if (e.ultima !== s) agenda(id, e);
    else await aplica(id, e, y, true);
  } catch {
    falhou = true;
    if (estados.get(id) === e) agenda(id, e, 5000);
  } finally {
    e.gravando = false;
    if (estados.get(id) === e && !falhou && e.ultima !== e.base && !e.timer) agenda(id, e);
    conferirPendente(id, e);
  }
}
// Pode ser apenas o eco da gravação. Só aplicar se ainda for mais nova.
function conferirPendente(id, e) {
  if (!e.pendente || e.timer || e.gravando || estados.get(id) !== e) return;
  const x = e.pendente;
  e.pendente = null;
  if (x.atualizado > e.at) aplica(id, e, x).catch(() => puxa());
}
function agenda(id, e, ms = 450) {
  clearTimeout(e.timer);
  e.timer = setTimeout(() => grava(id, e), ms);
}

export function olha(tokens) {
  const ativos = new Set();
  let novo = false;
  const uid=tokens.some(t=>t.metadata?.[META]?.app?.fid)?conta()?.uid||'':'';
  for (const t of tokens) {
    if(!meu(t.metadata?.[META],uid)) continue;
    const f = fichaDe(t);
    ativos.add(t.id);
    const s = assinatura(f), e = estados.get(t.id);
    if (!e || chave(f.app)!==e.chave || f.app.at !== e.at) {
      clearTimeout(e?.timer);
      estados.set(t.id, { chave: chave(f.app), fid: f.app.fid, base:s, ultima:s, at:f.app.at, velho:(f.app.vf||0)<VF, incompleta:!Array.isArray(f.app.foco)||!f.app.dados||(/Samurai/i.test(f.app.cls)&&!Array.isArray(f.app.posturasSamurai)) });
      novo = true;
    } else if (s !== e.ultima) {
      e.ultima = s;
      clearTimeout(e.timer); e.timer = null;
      if (!e.gravando && s !== e.base) agenda(t.id, e);
      else conferirPendente(t.id, e);
    }
  }
  for (const [id,e] of estados) if (!ativos.has(id)) { clearTimeout(e.timer); estados.delete(id); }
  escuta(tokens.some(t => ativos.has(t.id) && t.metadata[META].app.uid) ? uid : '');
  if (novo) { puxa(); daqui(); }
}

async function puxa(id) {
  if (!estados.size || !conta() || (lendo && !id)) return;
  lendo = true;
  try {
    const {B,uid} = await leConta();
    await receber(B,uid,id);
  } catch { /* nova tentativa no próximo ciclo */ }
  finally { lendo = false; }
}
async function recarrega() {
  if (!await OBR.scene.isReady()) return olha([]);
  olha(await OBR.scene.items.getItems(i => !!i.metadata?.[META]));
}
export function liga() {
  const gente = l => { const n = new Set((l || []).map(p => p.id)), muda = [...presentes].some(i => !n.has(i)) || [...n].some(i => !presentes.has(i)); presentes = n; if (muda) recarrega(); };
  OBR.party.onChange(gente); OBR.party.getPlayers().then(gente).catch(() => {});
  OBR.scene.onReadyChange(pronta => pronta ? recarrega() : olha([]));
  OBR.broadcast.onMessage(SINC, async ({data,connectionId}) => {
    const id = data?.tok;
    if (!id || !estados.has(id)) return;
    const autor = connectionId === await OBR.player.getConnectionId()
      ? { id: OBR.player.id, role: await OBR.player.getRole() }
      : (await OBR.party.getPlayers()).find(p => p.connectionId === connectionId);
    if (!autor) return;
    const [t] = await OBR.scene.items.getItems([id]);
    if (meu(fichaDe(t)) && podeVincular(t, autor.role, autor.id, autor.id === OBR.player.id ? conta()?.uid : null)) await puxa(id);
  });
  addEventListener('storage', e => {
    if (e.key === DAQUI) daqui();
    if (e.key === 'ai-obr:conta') { escuta(''); recarrega(); }
  });
  addEventListener('online', () => puxa());
  setInterval(() => { if (!vivo) puxa(); }, 10000);
  recarrega();
}
