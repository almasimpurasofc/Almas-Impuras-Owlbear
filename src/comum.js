/* Dados compartilhados pela extensão.
   - Ficha do token: metadata[META] do item (vai para todos da sala, fica salva na cena).
   - Regras da sala (mestre): metadata[SALA] da sala.
   - Ajustes de cada pessoa (qualidade, cores, espessura…): localStorage, só naquele aparelho. */

import { dancaAtiva } from './terra.js';
export const ID = 'br.almasimpuras';
export const META = ID + '/ficha';
export const SALA = ID + '/sala';
export const VINC = ID + '/vinc';     // metadata da cena: [{id, tipo, de, para, t, por}] (agarrão, concentração)
export const AREAS = ID + '/areas';  // metadata da cena: áreas de magia (ver areas.js)
export const AVISO = ID + '/aviso';   // canal de mensagens: {tok, txt, cor}
export const TAG = ID + '/barra';
export const VERSAO = '0.51.1';
/* Magias renomeadas no livro (0.19.0). Fichas, efeitos e eventos de versões antigas ainda trazem o nome antigo. */
export const NOMES_ANTIGOS = { ['Kiai'.toUpperCase()]: 'Kiai', 'Palma de Thenebris': 'Palma de Thenebris I', 'Redirecionar Ataque': 'Redirecionar Ataque I', 'Fissura': 'Fissura I', 'Flechas Rúnicas': 'Munições Rúnicas', 'Passo Nebuloso Básico': 'Passo Nebuloso' };
/* Fissura I e II (livro de 18/12) usam a mesma poeira e o mesmo terreno difícil; 'Fissura' é o nome de efeitos antigos */
export const ehFissura = n => /^Fissura( I{1,2})?$/.test(n || '');
export const nomeAtual = n => Object.hasOwn(NOMES_ANTIGOS, n) ? NOMES_ANTIGOS[n] : n;
export const nomesAtuais = a => [...new Set((Array.isArray(a) ? a : []).map(nomeAtual))];
/* endereço de uma página da extensão com a marca da montagem (evita cópia velha no navegador) */
export const pagina = (p, base = location.href) => { const u = new URL(p, base); u.searchParams.set('m', __MONTAGEM__); return u.href; };
export const SITE = 'https://almasimpurasofc.github.io/Almas-Impuras-Owlbear/';

export const ELEMENTOS = [
  ['Fogo', '#e8622c'], ['Água', '#3a8fe0'], ['Terra', '#a8874a'], ['Ar', '#8fd6d0'],
  ['Eletricidade', '#8a6cff'], ['Luz', '#f4d77a'], ['Trevas', '#6a3fa0'], ['Criação', '#d77ae0']
];
/* letra da runa do elemento na fonte do livro ("Almas Impuras Simbolos"); sem elemento = '' (aparece um ponto de luz) */
const RUNAS = { Fogo: 'F', 'Água': 'A', Terra: 'T', Ar: 'R', Eletricidade: 'E', Luz: 'L', Trevas: 'S', 'Criação': 'C' };
export const runa = el => RUNAS[el] || '';

/* ---------- ficha guardada no token ---------- */
export const FICHA_PADRAO = () => ({
  v: 1, pv: 10, pvm: 10, pvt: 0, pm: 10, pmm: 10, ca: 10,
  temporarios: [], // {id, n, valores, r | descanso, anim}. ajustes guarda só as diferenças aplicadas.
  rec: [],      // recursos com barra: {id, n, v, m, cor, lado: 'dir' (padrão) | 'esq'}
  cont: [],     // contadores: {id, n, v, cor, tk (mostrar no token, padrão sim)}
  cond: [],     // condições: {id, r, v, o, s} (ver condicoes.js)
  mana: [],     // elementos (mana primordial primeiro)
  jog: [],      // ids dos jogadores que podem editar
  vis: '',      // '' = regra da sala, 'tudo' | 'pct' | 'barra' | 'nada' (o que os jogadores veem)
  hist: []      // últimas mudanças: {t, u, txt, m:[[campo, de, para]]}
});

/* quem ativa a ficha de um token pode editá-la: o token pode ter sido posto pelo mestre */
export const fichaNova = (papel, eu) => ({ ...FICHA_PADRAO(), jog: papel === 'GM' || !eu ? [] : [eu] });

export const fichaDe = item => {
  const f = item && item.metadata && item.metadata[META];
  return f ? { ...FICHA_PADRAO(), ...f } : null;
};

/* cor de um contador (os antigos não tinham cor) */
export const CORES_CONT = ['#8a6cff', '#3fae66', '#e8622c', '#3a8fe0', '#d77ae0', '#d8b25a', '#8fd6d0', '#c8283a'];
export const corCont = (c, i) => (c && c.cor) || CORES_CONT[i % CORES_CONT.length];

export const num = (v, d = 0) => { const n = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : d; };
export const novoId = () => Math.random().toString(36).slice(2, 9);
export const limita = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- regras da sala ---------- */
export const SALA_PADRAO = () => ({ morteNpc:'mostra', npc: 'tudo', jogador: 'tudo', pmJog: 'mostra', pmNpc: 'mostra', caNpc: 'mostra', caJog: 'mostra' });
/* a CA deste token aparece para quem está olhando? Mestre e quem edita sempre veem;
   f.caV: '' = regra da sala (caJog/caNpc), 'mostra' ou 'esconde' */
export function veCa(item, ficha, papel, sala, eu) {
  if (papel === 'GM' || podeEditar(item, ficha, papel, eu)) return true;
  if (ficha.caV === 'esconde') return false;
  if (ficha.caV === 'mostra') return true;
  return (ficha.jog && ficha.jog.length ? sala.caJog : sala.caNpc) !== 'esconde';
}
export const veMorte=(f,papel,sala)=>papel==='GM'||sala.morteNpc!=='esconde'||!!(f.jog?.length&&!f.app?.npc&&!f.app?.monstro);
export function vePm(item, ficha, papel, sala, eu) {
  if(ficha.besta)return false;
  const regra = ficha.jog?.length ? sala.pmJog : sala.pmNpc;
  return papel === 'GM' || regra === 'mostra' || (regra !== 'gm' && podeEditar(item, ficha, papel, eu));
}
export const salaDe = meta => ({ ...SALA_PADRAO(), ...((meta && meta[SALA]) || {}) });

/* o que um jogador vê deste token: 'tudo' (barras e números), 'pct' (barras e %), 'barra' (só as barras, sem número), 'nada' */
export function visao(item, ficha, papel, sala) {
  if (papel === 'GM') return 'tudo';
  if (ficha.vis) return ficha.vis;
  return ficha.jog && ficha.jog.length ? sala.jogador : sala.npc;
}

export const podeEditar = (item, ficha, papel, eu) =>
  papel === 'GM' || (ficha && ficha.jog && ficha.jog.includes(eu)) || (item && item.createdUserId === eu);

/* altura do menu do token (o Owlbear pede um número fixo): orbes e blocos em 2 colunas,
   cabeçalho e ações rápidas; medida na mesa de teste */
/* salvaguardas contra a morte aparecem com 0 PV ou a condição Morrendo */
export const naMorte = f => !!f && ((f.pvm > 0 && !f.semPv && (Number(f.pv) || 0) <= 0) || (f.cond || []).some(c => c.id === 'morrendo'));
/* nr = linhas da barra rápida (rapida.js; -1 = o convite para escolher) */
export function alturaMenu(f, pode, so, nh = 0, nr = 0) {
  /* medido na 0.36.0 em 240 px, com mouse e com toque: orbes 88 + linhas de blocos de 54 (+6) */
  if (!f) return 200;
  /* faixa (ativos.js, 0.45.0): ícones de 41 px, cinco por linha em 240 px (no máximo duas linhas), e a fila de atalhos de 46 */
  const nAt = (f.cond || []).filter(c => pode || !c.s).length + (f.efx || []).length + (f.surto ? 1 : 0) + (Number(f.asasR) > 0 ? 1 : 0) + (pode ? (f.temporarios || []).length : 0);
  const icones = nAt ? 4 + 45 * Math.min(2, Math.ceil(nAt / 5)) : 0;
  if (so) return 184 + icones;
  const faixa = icones + (pode ? 53 : 0);
  const linhas = Math.ceil((4 + (f.rec || []).filter(r => !r.hab).length + (f.cont || []).length + 1) / 2);
  const rols = (pode && (f.app?.tot || f.baseManual || f.temporarios?.length) ? 42 : 0) + (pode && nh ? 6 + 45 * Math.ceil(nh / 2) : 0) + (!pode || !nr ? 0 : nr < 0 ? 40 : 6 + 46 * nr);   // salvaguardas, habilidades e barra rápida
  return Math.max(170, Math.min(660, 78 + faixa + linhas * 60 + (naMorte(f) ? 68 : 0) + (f.conc ? (pode ? 68 : 36) : 0) + rols + (pode && dancaAtiva(f) ? 50 : 0)));
}

/* ---------- ajustes de cada pessoa ---------- */
const CFG = 'ai-obr:cfg';
export const CFG_PADRAO = () => ({
  qual: 'alta',          // 'alta' | 'equilibrado' | 'desempenho'
  mostra: 'valores',     // 'valores' | 'pct' | 'barras'
  esp: 0.1,              // espessura (fração do raio)
  dist: 0.9,            // distância da borda (fração do raio)
  arco: 130,             // abertura de cada barra em graus
  opac: 0.95,
  texto: 1,              // tamanho dos números
  selos: true,           // CA (escudo embaixo) e contadores (no alto) sobre o token
  conds: true,           // ícones das condições ao redor do token
  efx: true,             // efeitos de condição (aro colorido; Morrendo pulsa)
  ferida: true,          // Morrendo e pulso de PV/PM
  flut: true,            // números e avisos flutuantes (−5 PV, CRÍTICO!…)
  alvos: true,           // chave histórica de visibilidade dos vínculos
  areas: true,           // áreas de magia (reta, cone, emanação, círculo, quadrado)
  cores: { pv: '#c8283a', pm: '#2f74e0', pvt: '#b85ad8', trilho: '#160a10', borda: '#d8b25a' }
});
export function cfg() {
  try { const c = JSON.parse(localStorage.getItem(CFG) || '{}'); const p = CFG_PADRAO(); return { ...p, ...c, cores: { ...p.cores, ...(c.cores || {}) } }; }
  catch (e) { return CFG_PADRAO(); }
}
export function salvaCfg(c) { localStorage.setItem(CFG, JSON.stringify(c)); }

/* ---------- mudanças com histórico (desfazer) ---------- */
import { atualizar } from './modificadores.js';
export function aplica(ficha, mudancas, txt, quem) {
  mudancas=atualizar(ficha,{...mudancas});
  const m = [];
  for (const [k, v] of Object.entries(mudancas)) { if (ficha[k] !== v) { m.push([k, ficha[k], v]); ficha[k] = v; } }
  if (m.length) ficha.hist = [{ t: Date.now(), u: quem || '', txt, m }, ...(ficha.hist || [])].slice(0, 15);
  return m.length > 0;
}
export function desfaz(ficha) {
  const h = (ficha.hist || [])[0]; if (!h) return false;
  for (const [k, de] of h.m) ficha[k] = de;
  ficha.hist = ficha.hist.slice(1);
  return h;
}

/* dano: os PV temporários absorvem primeiro (como na ficha do app) */
export function dano(f, n) {
  const t = Math.min(f.pvt, n), r = n - t;
  return { pvt: f.pvt - t, pv: Math.max(0, f.pv - r) };
}
export const cura = (f, n) => { const pv = Math.min(f.pvm, f.pv + n); return pv > 0 && f.morte ? { pv, morte: null } : { pv }; };   // voltou: zera as salvaguardas contra a morte
export const gasta = (f, n) => ({ pm: Math.max(0, f.pm - n) });
export const recupera = (f, n) => ({ pm: Math.min(f.pmm, f.pm + n) });

// Vínculos anteriores à 0.9.9 só guardavam o UID da conta.
export const SINC = ID + '/sincronizar';
export function podeVincular(item, papel, eu, uid) {
  if (papel === 'GM') return true;
  const f = fichaDe(item), a = f?.app;
  if (!a?.uid) return podeEditar(item, f, papel, eu);
  return a.por === eu || a.uid === uid && podeEditar(item, f, papel, eu);   // a mesma conta em outro aparelho também manda no vínculo
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
