import { dadosFicha, baseDoToken, atualizar } from './modificadores.js';
import { nomesAtuais } from './comum.js';
/* Etapa 5: integração com o aplicativo de ficha (almasimpurasofc/Almas-Impuras-APP).
   Duas formas, as duas grátis:
   1) Sem conta: colar o código/link de compartilhar do app (AIF1./AIF0., "#ficha=") ou abrir o .json
      (ficha, pacote ou backup com várias). Copia para o token: nome, PV, PM, CA, mana primordial, classes,
      raça, iniciativa, magias, talentos, condições e contadores do modo sessão.
   2) Com a conta do app: entrar com e-mail e senha (Firebase Auth com persistência
      neste aparelho), escolher o personagem e vincular. A página de fundo de quem entrou
      acompanha a ficha via Firestore (app → mesa) e grava CA, PV, PM, PV temp., condições e contadores quando o token muda
      (mesa → app), lendo e gravando só aquele personagem com o `atualizado` novo (a mesclagem do app aceita).
   Ficha do app (localStorage 'ai-fichas' / campo `ficha` de users/{uid}): {id, atualizado, f:{nome,pv,pvm,pvt,pm,pmm,
   ca,ini,des,raca,mana,...}, known:[magias], l:{tal:[{n}]}, cls:[{n,l}], ss:{cond:[{n,d,r}], cont:[{n,v,max}]}}. */
import { escolhasDaFicha, nomeAtualDe } from './escolhas.js';
import { normaliza, magiaCriada } from './criados.js';
import { icoItem } from './itens-ico.js';
import { novoId, num, ELEMENTOS } from './comum.js';
import { CONDICOES } from './condicoes.js';
import { niveis, demonio, sincHab, habDe, totaisFicha, maxDe, disponiveis } from './habilidades.js';

export const FB = { k: 'AIzaSyCKht6BOd4_2-wPxrM_8B6TKlmegUdwxWY', p: 'almas-impuras-tcg' };   // mesmo projeto do app (chave pública da web)
const CONTA = 'ai-obr:conta';
export const SITE_APP = 'https://almasimpurasofc.github.io/Almas-Impuras-APP/';

const norm = s => String(s ?? '').trim().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const nn = v => { if (v == null || String(v).trim() === '') return null; const n = num(v, NaN); return Number.isFinite(n) ? Math.round(n) : null; };

/* ---------- código, link e .json ---------- */
const deb64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); const b = atob(s + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(b, c => c.charCodeAt(0)); };
const gunzip = async u8 => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());

/* devolve a lista de fichas do app que o texto traz (código, link, pacote, ficha solta ou backup) */
export async function leTexto(txt) {
  txt = String(txt || '').trim();
  const m = txt.match(/AIF([01])\.([A-Za-z0-9_-]+)/);
  let o;
  if (m) { const u8 = deb64u(m[2]); o = JSON.parse(new TextDecoder().decode(m[1] === '1' ? await gunzip(u8) : u8)); }
  else { try { o = JSON.parse(txt); } catch (e) { throw new Error('Não reconheci: cole o código ou o link de compartilhar do app, ou abra o arquivo .json.'); } }
  if (o && o.t === 'ficha-almas-impuras' && o.ficha) return [comCriadas(o.ficha, o.magias)];
  if (o && o.t === 'token-almas-impuras' && o.ficha) return [{ token: o.ficha, f: { nome: o.nome || 'Token' } }];   // exportado daqui
  if (o && o.fichas) return Object.values(o.fichas).filter(x => x && x.f).map(x => comCriadas(x, o.custom));
  if (o && o.f) return [o];
  throw new Error('O arquivo não tem uma ficha de Almas Impuras.');
}
// Modelos do Bestiário também têm npc=true, portanto têm prioridade.
export const monstro = x => Boolean(x?.mestre?.modelo || x?.token?.app?.monstro);
export const tipoFicha = x => monstro(x) ? 1 : x?.npc || x?.token?.app?.npc ? 2 : 0;
export const nomeFicha = x => (x && x.f && String(x.f.nome || '').trim()) || 'Personagem sem nome';
export const classes = x => (x.cls || []).filter(c => c && c.n).map(c => `${c.n} ${c.l || 1}`).join(' / ');

/* ---------- app → token ---------- */
/* magias criadas pelo jogador (0.46.0): no app ficam fora das fichas, em B.custom. Aqui cada ficha leva em `mc` as que ela conhece,
   só para ler: quem grava usa a ficha crua do banco */
export function comCriadas(x, custom) {
  const usa = new Set([...(x.known || []), ...(x.foco || []), ...((x.dv && x.dv.m) || [])]), m = new Map();
  for (const s of [...(Array.isArray(custom) ? custom : []), ...(Array.isArray(x.mc) ? x.mc : [])]) if (s && usa.has(s.n) && !m.has(s.n)) m.set(s.n, s);
  return m.size || x.mc ? { ...x, mc: [...m.values()] } : x;
}
/* formato do que vai da ficha para o token: subiu, o token já posto ganha o que é novo sem esperar a ficha mudar (sinc.js) */
export const VF = 6;
const curto = (t, n) => String(t ?? '').trim().slice(0, n);
/* armas, armaduras e equipamentos com o ícone e a quantidade (janela Equipamentos, 0.46.0): {k, n, q, i ícone, s lugar, d resumo, m efeitos mágicos} */
export function itensDe(x) {
  const l = x.l || {}, LUG = { corpo: 'Corpo', cinto: 'Cinto', bolsa: 'Mochila' }; for (const e of Array.isArray(x.espacos) ? x.espacos : []) if (e && e.id && e.n) LUG[e.id] = curto(e.n, 40);
  const lugar = (k, r) => { let s = r.s; if (s == null && k === 'eq' && r.l) s = Object.keys(LUG).slice(0, 3).find(c => norm(r.l).includes(c) || c === 'bolsa' && norm(r.l).includes('mochila')); return Object.hasOwn(LUG, s) ? LUG[s] : ''; };
  const faz = (k, r) => {
    const fl = k === 'eq' && r.flechas && typeof r.flechas === 'object' ? Object.values(r.flechas).reduce((s, v) => s + (Math.max(0, parseInt(v, 10)) || 0), 0) : 0, q = k === 'eq' ? Math.max(0, parseFloat(String(r.q ?? '').replace(',', '.'))) : 1;
    const d = k === 'arm' ? [r.d, r.c && 'crítico ' + r.c, r.a].filter(Boolean).join(' · ') : k === 'arv' ? [r.c && 'CA ' + r.c, r.f && 'Força ' + r.f, r.x && r.x !== '0' && 'penalidade ' + r.x].filter(Boolean).join(' · ') : fl ? fl + ' de 20 flechas' : r.d;
    const mg = (Array.isArray(r.mg) ? r.mg : []).map(m => m && m.n).filter(Boolean).slice(0, 4).map(n => curto(n, 40));
    return { k, n: curto(r.n, 60), q: Number.isFinite(q) && String(r.q ?? '').trim() !== '' ? q : 1, i: icoItem(k, r), ...(lugar(k, r) ? { s: lugar(k, r) } : {}), ...(d ? { d: curto(d, 80) } : {}), ...(mg.length ? { m: mg } : {}) };
  };
  return ['arm', 'arv', 'eq'].flatMap(k => (Array.isArray(l[k]) ? l[k] : []).filter(r => r && curto(r.n, 60)).map(r => faz(k, r))).slice(0, 80);
}
const moedasDe = f => Object.fromEntries(['pp', 'po', 'pa', 'pc'].map(k => [k, curto(f['mo_' + k], 12)]).filter(p => p[1] && p[1] !== '0'));
/* o que a mesa só lê da ficha */
export const lidoDe = x => ({
  efc: [...(Array.isArray(x.efc) ? x.efc : []).map(normaliza).filter(Boolean).slice(0, 24).map(p => ({ ...p, d: p.d.slice(0, 120) })), ...(Array.isArray(x.mc) ? x.mc : []).map(magiaCriada).filter(Boolean).slice(0, 30).map(p => ({ ...p, d: p.d.slice(0, 240) }))],
  inv: itensDe(x), mo: moedasDe(x.f || {}), vf: VF
});
export function paraToken(x, f0 = {}) {
  const f = x.f || {}, ss = x.ss || {}, r = {};
  const pvm = nn(f.pvm), pmm = nn(f.pmm);
  if (pvm != null) { r.pvm = pvm; r.pv = Math.min(nn(f.pv) ?? pvm, pvm); }
  if (pmm != null) { r.pmm = pmm; r.pm = Math.min(nn(f.pm) ?? pmm, pmm); }
  if (f.pvt != null) r.pvt = Math.max(0, nn(f.pvt) ?? 0);
  if (nn(f.ca) != null) r.ca = nn(f.ca);
  const des = nn(f.des_t) ?? nn(f.des), ini = nn(f.ini);
  r.inib = ini != null ? ini : des != null ? Math.floor((des - 10) / 2) : (f0.inib || 0);
  const el = ELEMENTOS.find(e => e[0] === f.mana);
  if (el) r.mana = [el[0], ...(f0.mana || []).filter(m => m !== el[0])];
  /* condições do modo sessão (pelo nome do livro) */
  const cs = [];
  for (const c of ss.cond || []) {
    const d = CONDICOES.find(k => norm(k.n) === norm(c.n)); if (!d || cs.some(k => k.id === d.id)) continue;
    const velha = (f0.cond || []).find(k => k.id === d.id);
    cs.push({ v: d.v ? 1 : 0, o: '', s: false, ...velha, ...(d.id==="exaustao"&&c.v?{v:c.v}:{}), id: d.id, r: Math.max(0, nn(c.r) || 0) });
  }
  r.cond = x.ss ? cs : (f0.cond || []);   // com modo sessão, a ficha manda nas condições
  /* habilidades viram botões; recursos manuais com máximo viram barras */
  /* barras e contadores do app (ap:1): cor e nome vêm de lá; o que sumiu do app sai do token */
  const chave = c => c.hab ? 'hab:' + c.hab : 'nome:' + norm(c.n);
  const vem = new Set((ss.cont || []).filter(c => c && c.n).map(chave));
  const rec = (f0.rec || []).filter(k => !k.ap || !x.ss || vem.has(chave(k))), cont = (f0.cont || []).filter(k => !k.ap || !x.ss || vem.has(chave(k)));
  const escolhas=escolhasDaFicha(x);
  r.app = {
    ...(f0.app || {}), monstro: monstro(x), npc: tipoFicha(x)===2, fimPresa: ss.fimPresa || 0, ...escolhas, fid: x.id || (f0.app && f0.app.fid) || '', n: nomeFicha(x), cls: classes(x), raca: f.raca || '', orig: f.orig || '', terrenos: Array.isArray(x.terrenos) ? x.terrenos.slice(0, 10) : [],
    // A duração da Fúria não inclui aumentos temporários de Constituição.
    dados: dadosFicha(x), conBase: nn(f.con) == null ? null : Math.floor((nn(f.con) - 10) / 2),
    tot: totaisFicha(x, x.id && f0.app?.fid === x.id ? f0.app?.tot : null), dv: x.dv ? { ...x.dv, m: nomesAtuais(x.dv.m) } : null, foco: nomesAtuais(x.foco), mag: nomesAtuais([...(x.known || []), ...(x.foco || [])]), ...lidoDe(x), tal: [...new Set([...((x.l && x.l.tal) || []).map(t => t && t.n).filter(Boolean).map(nomeAtualDe), ...escolhas.marciais])], at: x.atualizado || Date.now()
  };
  if (f0.app?.fid !== x.id || (ss.fimPresa || 0) > (f0.app?.fimPresa || 0))
    r.efx = (f0.efx || []).filter(e => e.n !== 'Presa Jurada');
  const ativos=r.efx||f0.efx||[];
  if(ativos.some(e=>e.hab==='kamae'||e.hab==='ketto')){
    const nv=niveis(r).samurai||0;
    r.efx=ativos.filter(e=>e.hab==='kamae'?r.app.fid===f0.app?.fid&&escolhas.posturasSamurai.includes(e.n)
      :e.hab!=='ketto'||(r.app.fid===f0.app?.fid&&nv>=3));
  }
  const ficha = { ...f0, ...r };
  // O app remove contadores raciais desconhecidos. A mesa mantém esse uso por token.
  if (!demonio(ficha) || (x.id && f0.app?.fid !== x.id)) {
    if (f0.asasR) { r.asasR = 0; r.alturaQ = 0; }
    for(let i=rec.length-1;i>=0;i--) if(rec[i].hab==='asas-demoniacas')rec.splice(i,1);
  }
  const habilidades = disponiveis(ficha).filter(h => !h.tog);
  for (const c of ss.cont || []) {
    if (!c || !c.n) continue;
    const h = c.hab && habilidades.find(h => h.id === c.hab);
    if(escolhas.segredosGaia && habDe(c.hab)?.opc && !h)continue;
    const informado = nn(c.max);
    const fixo = !!c.mf && informado != null;
    const atributo = { resil: 'con', kiai: 'sab', kamae: 'sab', 'gaia-espinho': 'sab','flechas-runicas':'sab' }[c.hab];
    const semMod = atributo && r.app.tot?.md?.[atributo] == null && informado != null;
    const mx = c.hab ? Math.max(0, informado ?? (h ? maxDe(ficha, h) : 0)) : informado;
    const v = c.hab ? Math.max(0, Math.min(mx, nn(c.v) ?? mx)) : nn(c.v) || 0;
    const hb = c.hab ? { hab: c.hab, mAuto: !!h && !fixo && !semMod, mf: fixo ? 1 : 0 } : {};
    const cor = c.cor ? { cor: c.cor } : {};
    if (c.hab || mx > 0) { const i = rec.findIndex(k => chave(k) === chave(c)); if (i >= 0) rec[i] = { ...rec[i], v, m: mx, ap: 1, ...hb, ...cor }; else rec.push({ id: novoId(), n: c.n, v, m: mx, cor: (habDe(c.hab) || {}).cor || '#d8b25a', ap: 1, ...hb, ...cor });
      const k = cont.findIndex(q => q.ap && chave(q) === chave(c)); if (k >= 0) cont.splice(k, 1); }   // virou barra
    else { const i = cont.findIndex(k => norm(k.n) === norm(c.n)); if (i >= 0) cont[i] = { ...cont[i], v, ap: 1, ...cor }; else cont.push({ id: novoId(), n: c.n, v, tk: true, ap: 1, ...cor });
      const k = rec.findIndex(q => q.ap && !q.hab && norm(q.n) === norm(c.n)); if (k >= 0) rec.splice(k, 1); }
  }
  r.rec = rec; r.cont = cont;
  const hb = sincHab({ ...f0, ...r });   // usos das habilidades pelo nível novo
  if (hb) r.rec = hb;
  return atualizar(f0,r,true);
}

/* ---------- token → app (só o que muda na mesa) ---------- */
const assinar = f => JSON.stringify([f.pv, f.pvm, f.pvt, f.pm, f.pmm, (f.cond || []).map(c => c.id==="exaustao"?[c.id,c.r,c.v]:[c.id,c.r]), (f.rec || []).filter(r=>r.hab!=='asas-demoniacas').map(r => r.hab ? [r.hab, r.v, r.m, r.mf] : [r.n, r.v]), (f.cont || []).map(c => [c.n, c.v]), f.ca]);
export const assinatura = f => assinar(baseDoToken(f));
export function doToken(x, f, base) {
  f=baseDoToken(f);
  const y = JSON.parse(JSON.stringify(x)), g = y.f = y.f || {}, ss = y.ss = y.ss || {};
  g.pv = String(f.pv); g.pvt = f.pvt ? String(f.pvt) : ''; g.pm = String(f.pm);
  for (const k of ['pvm','pmm','ca']) if (f[k] != null) g[k] = String(f[k]);
  // Preservar o campo da conta sem reconstruí-lo se a mesa não o alterou.
  const antes = base && JSON.parse(base), depois = base && JSON.parse(assinar(f));
  const igual = i => JSON.stringify(antes[i]) === JSON.stringify(depois[i]);
  if (base && igual(5)) ss.cond = x.ss?.cond;
  else {
    const ant = ss.cond || [];
    ss.cond = (f.cond || []).map(c => { const d = CONDICOES.find(k => k.id === c.id) || { n: c.id }, a = ant.find(k => norm(k.n) === norm(d.n)); return { n: d.n, d: (a && a.d) || '', r: c.r || 0, ...(c.id==='exaustao'?{v:c.v||1}:{}) }; })
      .concat(ant.filter(a => !CONDICOES.some(d => norm(d.n) === norm(a.n))));   // condições inventadas na ficha ficam
  }
  const manterCont = base && igual(6) && igual(7);
  if (manterCont) ss.cont = x.ss?.cont;
  else {
    const recursos = f.rec || [];
    ss.cont = (ss.cont || []).map(c => {
      if (c.hab) {
        const r = recursos.find(k => k.hab === c.hab);
        return r ? { ...c, v: r.v, ...(r.mf || r.mAuto === true ? { max: r.m, mf: r.mf ? 1 : 0 } : {}) } : c;
      }
      const r = [...recursos, ...(f.cont || [])].find(k => !k.hab && norm(k.n) === norm(c.n));
      return r ? { ...c, v: r.v } : c;
    });
    // Fichas antigas podem ainda não ter o contador criado pelo app.
    for (const r of recursos) {
      if (r.hab && r.hab!=='asas-demoniacas' && !r.ap && !ss.cont.some(c => c.hab === r.hab))
        ss.cont.push({ hab: r.hab, n: r.n, v: r.v, max: r.m, ...(r.mf ? { mf: 1 } : {}) });
    }
  }
  if (base) {
    ['pv','pvm','pvt','pm','pmm'].forEach((k,i) => {
      if (igual(i)) g[k] = x.f?.[k];
    });
    if (igual(8)) g.ca = x.f?.ca;
    if (!manterCont) {
      // Um gasto não deve repor outro recurso alterado na conta durante o envio.
      const porChave = a => new Map([...a[6], ...a[7]].map(r => [
        r.length > 2 ? 'h:' + r[0] : 'n:' + norm(r[0]), JSON.stringify(r)
      ]));
      const inicial = porChave(antes), final = porChave(depois);
      ss.cont = ss.cont.map((c,i) => {
        const k = c.hab ? 'h:' + c.hab : 'n:' + norm(c.n);
        return x.ss?.cont?.[i] && inicial.get(k) === final.get(k) ? x.ss.cont[i] : c;
      });
    }
  }
  y.atualizado = Math.max(Date.now(), (Number(x.atualizado)||0)+1);
  return y;
}

/* ---------- exportar ---------- */
export function exportaJSON(item, f) {
  const { hist, ...ficha } = f;
  return JSON.stringify({ t: 'token-almas-impuras', v: 1, nome: item && item.name, ficha }, null, 1);
}
/* ---------- conta do app (Firebase pela REST) ---------- */
export const conta = () => { try { return JSON.parse(localStorage.getItem(CONTA)) || null; } catch (e) { return null; } };
const guarda = c => c ? localStorage.setItem(CONTA, JSON.stringify(c)) : localStorage.removeItem(CONTA);
const ERROS = { INVALID_LOGIN_CREDENTIALS: 'E-mail ou senha incorretos.', INVALID_PASSWORD: 'E-mail ou senha incorretos.', EMAIL_NOT_FOUND: 'Não existe conta com esse e-mail.', INVALID_EMAIL: 'E-mail inválido.', MISSING_PASSWORD: 'Escreva a senha.', TOO_MANY_ATTEMPTS_TRY_LATER: 'Muitas tentativas. Espere um pouco.', USER_DISABLED: 'Conta desativada.' };
const erroDe = async r => { let m = ''; try { m = (await r.json()).error.message; } catch (e) { } return new Error(ERROS[String(m).split(' ')[0]] || 'A conta recusou: ' + (m || r.status)); };
// A extensão e o app usam instâncias separadas para não trocar a sessão um do outro.
let inicializacao;
async function firebase() {
  if (!inicializacao) inicializacao = (async () => {
    const [app, a, f] = await Promise.all(['app', 'auth', 'firestore'].map(n =>
      import(/* @vite-ignore */ 'https://www.gstatic.com/firebasejs/10.12.2/firebase-' + n + '.js')));
    const projeto = app.getApps().find(x => x.name === 'ai-owlbear') || app.initializeApp({
      apiKey: FB.k, projectId: FB.p, authDomain: FB.p + '.firebaseapp.com',
      appId: '1:292042788776:web:bba4de96045e3e20db579d'
    }, 'ai-owlbear');
    const auth = a.initializeAuth(projeto, { persistence: a.browserLocalPersistence });
    await auth.authStateReady();
    return { auth, a, f, db: f.getFirestore(projeto) };
  })().catch(e => { inicializacao = null; throw e; });
  return inicializacao;
}
export async function entra(email, senha) {
  const { a, auth } = await firebase();
  await a.setPersistence(auth, a.browserLocalPersistence);
  const { user } = await a.signInWithEmailAndPassword(auth, email, senha);
  const c = { uid: user.uid, email: user.email, live: true };
  guarda(c);
  return c;
}
export async function sai() {
  const c = conta();
  if (c?.live) {
    const { auth, a } = await firebase();
    await a.signOut(auth);
  }
  FOTOS.clear(); try { await globalThis.caches?.delete('ai-fotos'); } catch (e) { /* sem armazenamento */ }
  guarda(null);
}
export async function observarConta(uid, recebe, falha) {
  const { db, auth, f } = await firebase();
  if (auth.currentUser?.uid !== uid) throw new Error('Reconecte a conta para sincronizar.');
  return f.onSnapshot(f.doc(db, 'users', uid), { includeMetadataChanges: true }, snap => {
    if (snap.metadata.fromCache || snap.metadata.hasPendingWrites || conta()?.uid !== uid) return;
    try { recebe(JSON.parse(snap.data()?.ficha || '{}')); } catch { falha(); }
  }, falha);
}
/* iniciativa do mapa no app (0.35.0, iniciativa-app.js): documentos pequenos ao lado da ficha. Se as regras do Firestore não deixarem,
   usa os campos `combate` e `combateCmd` do documento principal (o app lê os dois jeitos). */
let noPrincipal = false;
const recusou = e => e?.code === 'permission-denied';
export async function publicaCombate(uid, d) {
  const { db, auth, f } = await firebase();
  if (auth.currentUser?.uid !== uid) return;
  const s = JSON.stringify(d);
  if (!noPrincipal) try { return await f.setDoc(f.doc(db, 'users', uid, 'fichaWall', 'combate'), { d: s, at: d.at }); } catch (e) { if (!recusou(e)) throw e; noPrincipal = true; }
  return f.setDoc(f.doc(db, 'users', uid), { combate: s }, { merge: true });
}
/* avisa quando há pedidos novos do app */
export async function ouvePedidos(uid, tem, falha) {
  const { db, auth, f } = await firebase();
  if (auth.currentUser?.uid !== uid) throw new Error('Reconecte a conta da Ficha.');
  const offs = [], ouve = (ref, l, erro) => offs.push(f.onSnapshot(ref, s => { if (!s.metadata.hasPendingWrites && (l(s.data()) || []).length) tem(); }, erro));
  ouve(f.doc(db, 'users', uid, 'fichaWall', 'combateCmd'), d => d?.l, e => {
    if (!recusou(e)) return falha(e);
    noPrincipal = true; ouve(f.doc(db, 'users', uid), d => d?.combateCmd, falha);
  });
  return () => offs.forEach(x => x());
}
/* tira da fila os pedidos desta sala e devolve os que ainda valem (um pedido só é feito uma vez, por um aparelho) */
export async function tomaPedidos(uid, rid) {
  const { db, f } = await firebase(), r = noPrincipal ? f.doc(db, 'users', uid) : f.doc(db, 'users', uid, 'fichaWall', 'combateCmd'), k = noPrincipal ? 'combateCmd' : 'l';
  return f.runTransaction(db, async tx => {
    const l = (await tx.get(r)).data()?.[k] || [], meus = l.filter(c => c && (!c.rid || c.rid === rid)), fica = l.filter(c => !meus.includes(c) && Date.now() - c.at < 90000);
    if (l.length !== fica.length) tx.set(r, { [k]: fica }, { merge: true });
    return meus.filter(c => Math.abs(Date.now() - c.at) < 90000);
  });
}
async function token() {
  const c = conta(); if (!c) throw new Error('Entre na conta do app.');
  if (c.live) {
    const { auth } = await firebase();
    if (auth.currentUser?.uid !== c.uid) throw new Error('Entre novamente na conta da Ficha.');
    return { ...c, it: await auth.currentUser.getIdToken() };
  }
  if (c.it && c.ate > Date.now()) return c;
  const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FB.k}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(c.rt) });
  if (!r.ok) { if (r.status === 400) guarda(null); throw await erroDe(r); }
  const d = await r.json(), n = { ...c, rt: d.refresh_token, it: d.id_token, ate: Date.now() + (+d.expires_in - 60) * 1000 };
  if (conta()?.uid !== c.uid) throw new Error('A conta mudou.');
  guarda(n); return n;
}
const DOC = uid => `https://firestore.googleapis.com/v1/projects/${FB.p}/databases/(default)/documents/users/${uid}`;
/* lê o banco do app da conta: {B (JSON do campo ficha), t (updateTime, para gravar sem atropelar)} */
export async function leConta() {
  const c = await token();
  const r = await fetch(DOC(c.uid) + '?mask.fieldPaths=ficha', { headers: { Authorization: 'Bearer ' + c.it } });
  if (r.status === 404) return { B: { fichas: {} }, t: null, uid: c.uid };
  if (!r.ok) throw await erroDe(r);
  const d = await r.json(), s = d.fields && d.fields.ficha && d.fields.ficha.stringValue;
  return { B: s ? JSON.parse(s) : { fichas: {} }, t: d.updateTime, uid: c.uid };
}
/* fotos (app 0.36.0, src/imagens.js do APP): a imagem fica em users/{uid}/fichaWall/im_<marca> {d} e a ficha leva só {_im:{foto:marca}}.
   Põe as imagens de volta nas fichas dadas, para mostrar. Nunca usar no banco que vai ser gravado (gravaConta lê de novo, com as marcas).
   Uma imagem nunca muda de conteúdo, então o que já veio fica guardado. exige = falhar se a rede não deixar baixar */
const FOTOS = new Map();
async function foto(m) {
  if (FOTOS.has(m)) return FOTOS.get(m);
  const g = globalThis.caches ? await caches.open('ai-fotos').catch(() => null) : null, k = 'https://ai-fotos.invalid/' + m, ja = g && await g.match(k).catch(() => null);
  let s = ja ? await ja.text() : '';
  if (!s) {
    const c = await token(), r = await fetch(DOC(c.uid) + '/fichaWall/im_' + m, { headers: { Authorization: 'Bearer ' + c.it } });
    if (r.status === 404) return ''; if (!r.ok) throw await erroDe(r);
    s = (await r.json()).fields?.d?.stringValue || ''; if (s && g) await g.put(k, new Response(s)).catch(() => {});
  }
  if (s) FOTOS.set(m, s); return s;
}
export async function comFotos(fichas, exige) {
  const l = []; for (const x of fichas) for (const o of [x, x?.tkc]) if (o?._im) for (const k in o._im) if (o[k] == null && /^[0-9a-f]{32}$/.test(o._im[k])) l.push([o, k, o._im[k]]);
  await Promise.all(l.map(async ([o, k, m]) => { try { const s = await foto(m); if (s) o[k] = s; } catch (e) { if (exige) throw e; } }));
  return fichas;
}
/* preferências da extensão na conta (0.21.0): favoritos e efeitos criados, campo próprio `owlbear` (o app e o TCG não usam) */
export async function lePrefs() {
  const c = await token();
  const r = await fetch(DOC(c.uid) + '?mask.fieldPaths=owlbear', { headers: { Authorization: 'Bearer ' + c.it } });
  if (r.status === 404) return { uid: c.uid, p: null };
  if (!r.ok) throw await erroDe(r);
  const d = await r.json(), v = d.fields?.owlbear?.stringValue;
  return { uid: c.uid, p: v ? JSON.parse(v) : null };
}
export async function gravaPrefs(p) {
  const c = await token();
  const r = await fetch(DOC(c.uid) + '?updateMask.fieldPaths=owlbear', { method: 'PATCH', headers: { Authorization: 'Bearer ' + c.it, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: { owlbear: { stringValue: JSON.stringify(p) } } }) });
  if (!r.ok) throw await erroDe(r);
  return c.uid;
}
/* encontros prontos do mestre (encontros.js): documento só deles, users/{uid}/fichaWall/encontros {d, at} */
const ENC = uid => DOC(uid) + '/fichaWall/encontros';
export async function leEncontros() {
  const c = await token(), r = await fetch(ENC(c.uid), { headers: { Authorization: 'Bearer ' + c.it } });
  if (r.status === 404) return {};
  if (!r.ok) throw await erroDe(r);
  const v = (await r.json()).fields?.d?.stringValue;
  return v ? JSON.parse(v) : {};
}
export async function gravaEncontros(B) {
  const c = await token(), r = await fetch(ENC(c.uid), { method: 'PATCH', headers: { Authorization: 'Bearer ' + c.it, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: { d: { stringValue: JSON.stringify(B) }, at: { integerValue: String(Date.now()) } } }) });
  if (!r.ok) throw await erroDe(r);
}
const viva = (B, x) => x && x.f && !(B.apagadas && B.apagadas[x.id] >= (x.atualizado || 0));
export const fichasConta = B => Object.values((B && B.fichas) || {}).filter(x => viva(B, x)).map(x => comCriadas(x, B.custom));
/* grava um personagem: lê de novo, troca só ele, grava com a condição do updateTime (tenta 3 vezes) */
export async function gravaConta(fid, muda, uid = conta()?.uid) {
  for (let i = 0; i < 3; i++) {
    const { B, t, uid: atual } = await leConta();
    if (!uid || atual !== uid) throw new Error('Conta diferente da vinculada.');
    const x = Object.values(B.fichas || {}).find(y => y && y.id === fid && viva(B, y));   // a crua: as magias criadas não vão para dentro da ficha
    if (!x) throw new Error('O personagem não está mais na conta.');
    const y = muda(x); if (!y) return x;
    B.fichas[fid] = y;
    const c = await token(), q = '?updateMask.fieldPaths=ficha&updateMask.fieldPaths=fichaAtualizada' + (t ? '&currentDocument.updateTime=' + encodeURIComponent(t) : '');
    if (c.uid !== uid) throw new Error("A conta mudou.");
    const r = await fetch(DOC(c.uid) + q, { method: 'PATCH', headers: { Authorization: 'Bearer ' + c.it, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { ficha: { stringValue: JSON.stringify(B) }, fichaAtualizada: { integerValue: String(Date.now()) } } }) });
    if (r.ok) return y;
    if (r.status !== 400 && r.status !== 409 && r.status !== 412) throw await erroDe(r);
  }
  throw new Error('A ficha mudou ao mesmo tempo em outro lugar; tento de novo na próxima mudança.');
}
