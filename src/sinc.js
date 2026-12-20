import { escolhasDaFicha } from './escolhas.js';
import { dadosFicha } from './modificadores.js';
/* Só o dispositivo conectado à conta lê e grava a ficha. No canal da sala
   trafega apenas o pedido de atualização de um token, nunca a sessão. */
import OBR from '@owlbear-rodeo/sdk';
import { META, SINC, fichaDe, podeVincular, nomesAtuais } from './comum.js';
import { conta, leConta, gravaConta, paraToken, doToken, assinatura, observarConta, fichasConta } from './app-ficha.js';

const estados = new Map();
let conectado = '', cancelar, geracao = 0, vivo = false, lendo = false;
const chave = a => JSON.stringify([a?.uid, a?.fid, a?.por]);
const meu = (f,uid=conta()?.uid) => f?.app?.fid && f.app.uid && f.app.uid === uid && (!f.app.por || f.app.por === OBR.player.id);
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
    const y = await gravaConta(e.fid, x => {
      if (estados.get(id) !== e) throw Error('O vínculo mudou.');
      return doToken(x, f, e.base);
    }, f.app.uid);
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
      estados.set(t.id, { chave: chave(f.app), fid: f.app.fid, base:s, ultima:s, at:f.app.at, incompleta:!Array.isArray(f.app.foco)||!f.app.dados||(/Samurai/i.test(f.app.cls)&&!Array.isArray(f.app.posturasSamurai)) });
      novo = true;
    } else if (s !== e.ultima) {
      e.ultima = s;
      clearTimeout(e.timer); e.timer = null;
      if (!e.gravando && s !== e.base) agenda(t.id, e);
      else conferirPendente(t.id, e);
    }
  }
  for (const [id,e] of estados) if (!ativos.has(id)) { clearTimeout(e.timer); estados.delete(id); }
  escuta(ativos.size ? uid : '');
  if (novo) puxa();
}

async function puxa(id) {
  if (!estados.size || (lendo && !id)) return;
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
    if (e.key === 'ai-obr:conta') { escuta(''); recarrega(); }
  });
  addEventListener('online', () => puxa());
  setInterval(() => { if (!vivo) puxa(); }, 10000);
  recarrega();
}
