/* Efeitos criados (0.33.0): "Criar efeito" e "Criar modificador temporário" viraram uma coisa só.
   Um efeito criado junta, tudo opcional:
   - k: visual ao usar (TIPOS de efeitos.js), tocado uma vez para a mesa (o sinal de que o personagem usou);
   - anim: animação enquanto dura, em volta do token: ANIMACOES de modificadores.js (vai com o modificador) ou um dos
     outros TIPOS (vira efeito contínuo em f.efx, como o "Contínuo" antigo);
   - aura: {e, f, n} aura presa ao token enquanto dura (EFEITOS de auras.js; desenhada pela página de fundo);
   - mods: [{k, v}] modificadores (CAMPOS de modificadores.js), somados enquanto dura;
   - u/dur: duração ('inst' instantâneo, 'r' rodadas, 'min', 'h', 'descanso', 'sem' até encerrar);
   - pm: custo em PM; gasta: nome de uma barra ou contador que perde gq (padrão 1) a cada uso.
   - alvo (0.34.0): 'eu' (padrão), 'criatura' (qt criaturas a até al metros, 0 = sem limite) ou 'area' (ar: {f, t metros, l largura da reta},
     al só para círculo e quadrado, quem: 'todos' | 'aliados' | 'inimigos'). Fora de si, o mapa abre a mira (conjurar.js), e a duração fica em
     f.efx de quem usou ({criado, dirigido, alvos, area, valores}); os modificadores chegam aos alvos por beneficiarios.js;
   - faz (0.47.0): [{t, q}] o que concede só como anotação: t = FAZ ou um campo de CAMPOS_EF, q = dados ("2d6+3") ou texto. Número inteiro num campo,
     com duração, vai para `mods` e vale sozinho (separa). rol/rt = o primeiro dano ou cura, formato antigo, ainda lido; sv/cd: salvaguarda anotada (cd 0 = CD de magia da ficha). Só informação: nada rola nem muda PV.
   - ic (0.43.0): ícone escolhido ('' = pelo visual e elemento, ver simbolo.js).
   - mg (0.46.0): categoria, quando é uma magia criada na ficha (magiaCriada): a CD soma a categoria e o Foco Elemental vale no custo.
   Vêm de dois lugares com o mesmo formato: a biblioteca da pessoa (preferências `pre`, na conta) e a ficha do app
   (`S.efc` → `f.app.efc`, criados no app em "Efeitos e modificadores"). Formatos antigos (`cont`/`r` e `mod`) são lidos aqui. */
import { CAMPOS, ATRIBUTOS, ANIMACOES, ELEMENTOS_MOD, incluir } from './modificadores.js';
import { EFEITOS as AURAS, MAX_CASAS } from './auras.js';
import { TIPOS as TIPOS_L } from './efeitos.js';
import { TIPOS_CR } from './tipos-criados.js';
import { novoId, num } from './comum.js';
import { icBom, SIMBOLOS, caminhoEf } from './simbolo.js';
import { sinal } from './rolar.js';
import { totais } from './modificadores.js';
import { dadosCusto, calcular } from './custo.js';

export const UNIDADES = { inst: 'Instantâneo', r: 'Rodadas', min: 'Minutos', h: 'Horas', descanso: 'Até o fim do descanso', sem: 'Até encerrar' };
export const CAMPOS_EF = Object.fromEntries(Object.entries(CAMPOS).filter(([k]) => !['regen', 'voo'].includes(k)));
const MAX_MODS = 8;
const TIPOS = [...TIPOS_L, ...TIPOS_CR];
export const ALVOS = { eu: 'Em mim', criatura: 'Criaturas', area: 'Uma área' };
export const FORMAS_CR = { circulo: 'Círculo (raio)', quadrado: 'Quadrado (lado)', cone: 'Cone', reta: 'Linha', emanacao: 'Em volta de mim' };
export const QUEM = { todos: 'Todos', aliados: 'Só aliados', inimigos: 'Só inimigos' };
export const SALVAS = { fo: 'Fortitude', re: 'Reflexo', vo: 'Vontade' };
const metro = v => String(v).replace('.', ',') + ' m';
const casas15 = (v, max) => Math.min(max, Math.max(1.5, Math.round(num(String(v ?? '').replace(',', '.'), 1.5) / 1.5) * 1.5));
/* animação enquanto dura: as de modificador, os três contínuos antigos e os novos com `cont` */
export const CONTINUAS = { ...ANIMACOES, 'efx:impacto': 'Faíscas contínuas', 'efx:arma': 'Arco de energia', 'efx:tele': 'Redemoinho', ...Object.fromEntries(TIPOS_CR.filter(t => t.cont).map(t => ['efx:' + t.id, t.cont])) };
/* modificadores que chegam a outra ficha: só campos conhecidos, inteiros e dentro do limite */
export const modsSeguros = v => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([k, x]) => Object.hasOwn(CAMPOS_EF, k) && Number.isInteger(x) && x && Math.abs(x) <= 999));

/* o que o efeito faz: uma lista só, a mesma do app (`FAZ` em src/efeitos.js de lá). 'dano' já é o campo "Dano com armas" */
export const FAZ = { fere: 'Dano', cura: 'Cura', pmr: 'Recupera PM', txt: 'Outro' };
const ROL = /^[+-]?(\d{0,2}d[1-9]\d{0,2}|\d{1,3})([+-](\d{0,2}d[1-9]\d{0,2}|\d{1,3})){0,5}$/;
const fazBom = x => {
  if (!x || !(Object.hasOwn(FAZ, x.t) || Object.hasOwn(CAMPOS_EF, x.t))) return null;
  const q = String(x.q ?? '').replace(/−/g, '-').trim();
  if (x.t === 'txt') return q ? { t: 'txt', q: q.slice(0, 60) } : null;
  const v = q.replace(/\s+/g, '').toLowerCase();
  return v.length <= 24 && ROL.test(v) && !/d0/.test(v) && num(v.replace(/d/g, ''), 1) ? { t: x.t, q: v } : null;
};
export const fazTxt = ({ t, q }) => t === 'txt' ? q : t === 'pmr' ? 'recupera ' + q + ' PM' : FAZ[t] ? q + ' de ' + FAZ[t].toLowerCase() : t === 'pvt' ? q.replace(/^\+/, '') + ' PV temporários' : (/^[+-]/.test(q) ? '' : '+') + q + ' ' + CAMPOS_EF[t];
/* linhas do editor → o que vale sozinho (mods) e o que só anota (faz) */
const separa = (l, u) => { const vale = x => u !== 'inst' && Object.hasOwn(CAMPOS_EF, x.t) && /^[+-]?\d{1,3}$/.test(x.q); return { mods: l.filter(vale).map(x => ({ k: x.t, v: parseInt(x.q, 10) })), faz: l.filter(x => !vale(x)) }; };

const inteiro = v => { const n = Math.trunc(num(String(v ?? '').replace(/^−/, '-'), NaN)); return Number.isSafeInteger(n) ? n : NaN; };

/* de quem é o efeito criado na extensão (0.41.0): {f: ficha do app, t: token, n: nome}. Com ficha, acompanha a ficha
   em qualquer token; sem ela, o token ou outro sem ficha com o mesmo nome (cena nova, token posto de novo). */
export const donoDe = (f, t, nome) => ({ ...(f?.app?.fid ? { f: String(f.app.fid) } : {}), t: String(t || ''), n: String(nome || '').trim().slice(0, 60) });
export function ehDele(p, f, t, nome) {
  const d = p?.de; if (!d) return false;
  if (d.f) return d.f === f?.app?.fid;
  return !!d.t && d.t === t || !f?.app?.fid && !!d.n && d.n === String(nome || '').trim().slice(0, 60);
}
/* CD = base + categoria (livro, cap. 4; a mesma tabela do app) */
export const CATM = { Comum: 1, Incomum: 2, Sagrada: 3, 'Lendária': 4, Divina: 5, Profana: 6 };
/* magia criada no app {n,e,c,p,t,r,k,u,d,fx}: vira um efeito criado com o nome, o elemento e o custo dela. Sem efeito feito pelo jogador, toca o impacto */
export function magiaCriada(s) {
  if (!s || !String(s.n || '').trim()) return null;
  const fx = s.fx && typeof s.fx === 'object' ? s.fx : { k: 'impacto', u: 'inst' }, els = ELEMENTOS_MOD.filter(e => String(s.e || '').includes(e));
  const id = 'mg-' + String(s.n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36);
  return normaliza({ ...fx, id, n: s.n, d: s.d, el: fx.el || (els.length === 1 ? els[0] : ''), pm: parseInt(String(s.p || '').replace(/^\D+/, ''), 10) || 0, mg: Object.hasOwn(CATM, s.c) ? s.c : 'Comum' });
}
const custoDe = (p, g) => { if (!p.mg || !p.pm) return p.pm; const r = calcular(dadosCusto({ n: p.n, el: p.el, pm: p.pm }, g, { mana: (g.mana || [])[0] }), 0); return r ? r.final : p.pm; };
/* deixa qualquer efeito criado (novo, antigo ou vindo do app) no formato atual, sem confiar no que veio */
export function normaliza(p) {
  if (!p || typeof p !== 'object') return null;
  const n = String(p.n || '').trim().slice(0, 48);
  if (!n) return null;
  const tipos = new Set(TIPOS.map(t => t.id));
  const r = { id: String(p.id || 'n' + n.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').slice(0, 30)).slice(0, 40), n, d: String(p.d || '').slice(0, 400), k: '', el: '', anim: 'off', mods: [], u: 'inst', dur: 1, aura: null, pm: 0, gasta: '', gq: 1,
    alvo: 'eu', qt: 1, al: 9, ar: null, quem: 'todos', faz: [], rol: '', rt: 'dano', sv: '', cd: 0, ic: icBom(p.ic), ...(Object.hasOwn(CATM, p.mg) ? { mg: p.mg } : {}) };
  if (p.mod) {             // modificador temporário da 0.32.6: {k, v, u, d, anim, elemento}
    r.mods = [{ k: p.mod.k, v: p.mod.v }];
    r.u = p.mod.u; r.dur = p.mod.d; r.anim = p.mod.anim; r.el = p.mod.elemento || p.el || '';
  } else if (p.mods || p.u) {
    r.k = p.k || ''; r.el = p.el || ''; r.anim = p.anim || 'off'; r.u = p.u || 'inst'; r.dur = p.dur;
    r.mods = Array.isArray(p.mods) ? p.mods : [];
    r.aura = p.aura || null;
  } else {                 // efeito criado antigo: {k, el, cont, r}
    r.k = p.k || ''; r.el = p.el || '';
    if (p.cont) { r.u = p.r > 0 ? 'r' : 'sem'; r.dur = p.r || 1; r.anim = 'efx:' + p.k; }   // mesmo desenho de antes (f.efx)
  }
  r.pm = p.pm; r.gasta = p.gasta || ''; r.gq = p.gq;
  if (!tipos.has(r.k)) r.k = '';
  if (r.el && !ELEMENTOS_MOD.includes(r.el) && r.el !== 'Neutro') r.el = '';
  if (r.anim !== 'off' && !Object.hasOwn(ANIMACOES, r.anim) && !(r.anim.startsWith('efx:') && tipos.has(r.anim.slice(4)))) r.anim = 'off';
  if (!Object.hasOwn(UNIDADES, r.u)) r.u = 'inst';
  r.dur = Math.min(99999, Math.max(1, inteiro(r.dur) || 1));
  r.mods = r.mods.map(m => ({ k: m && m.k, v: inteiro(m && m.v) })).filter(m => Object.hasOwn(CAMPOS_EF, m.k) && m.v).slice(0, MAX_MODS);
  if (r.aura && Object.hasOwn(AURAS, r.aura.e)) {
    const casas = Math.min(MAX_CASAS, Math.max(0.5, Math.round(num(r.aura.n, 1) * 2) / 2));
    r.aura = { e: r.aura.e, f: r.aura.f === 'quadrado' ? 'quadrado' : 'circulo', n: casas };
  } else r.aura = null;
  r.pm = Math.max(0, Math.min(999, inteiro(r.pm) || 0));
  r.gasta = String(r.gasta || '').trim().slice(0, 40);
  r.gq = Math.max(1, Math.min(999, inteiro(r.gq) || 1));
  if (Object.hasOwn(ALVOS, p.alvo)) r.alvo = p.alvo;
  if (r.alvo !== 'eu') {
    r.qt = Math.max(1, Math.min(12, inteiro(p.qt) || 1));
    r.al = num(String(p.al ?? 9).replace(',', '.'), 9) <= 0 ? 0 : casas15(p.al ?? 9, 300);
    if (r.alvo === 'area') {
      const a = p.ar || {}, f = Object.hasOwn(FORMAS_CR, a.f) ? a.f : 'circulo';
      r.ar = { f, t: casas15(a.t ?? 3, 30), ...(f === 'reta' ? { l: casas15(a.l ?? 1.5, 9) } : {}) };
      if (Object.hasOwn(QUEM, p.quem)) r.quem = p.quem;
      r.aura = null;   // a própria área já é desenhada enquanto dura
    }
  }
  const rol = String(p.rol || '').replace(/\s+/g, '').replace(/−/g, '-').slice(0, 24);
  if (/^[+-]?(\d{0,2}d\d{1,3}|\d{1,3})([+-](\d{0,2}d\d{1,3}|\d{1,3})){0,5}$/i.test(rol) && !/d0/i.test(rol)) r.rol = rol.toLowerCase();
  if (p.rt === 'cura') r.rt = 'cura';
  r.faz = (Array.isArray(p.faz) ? p.faz : r.rol ? [{ t: r.rt === 'cura' ? 'cura' : 'fere', q: r.rol }] : []).map(fazBom).filter(Boolean).slice(0, MAX_MODS);
  if (Array.isArray(p.faz)) { const d = r.faz.find(x => x.t === 'fere' || x.t === 'cura'); r.rol = d ? d.q : ''; r.rt = d && d.t === 'cura' ? 'cura' : 'dano'; }
  if (Object.hasOwn(SALVAS, p.sv)) r.sv = p.sv;
  r.cd = Math.max(0, Math.min(99, inteiro(p.cd) || 0));
  if (r.u === 'inst') { r.mods = []; r.anim = 'off'; r.aura = null; }   // sem duração, só o visual
  return r;
}

const tempo = p => p.u === 'inst' ? 'instantâneo' : p.u === 'descanso' ? 'até o descanso' : p.u === 'sem' ? 'até encerrar' : p.dur + ' ' + { r: 'rod.', min: 'min', h: 'h' }[p.u];
export function resumo(p) {
  const partes = [];
  if (p.alvo === 'criatura') partes.push((p.qt > 1 ? 'até ' + p.qt + ' criaturas' : '1 criatura') + (p.al ? ' a ' + metro(p.al) : ''));
  if (p.alvo === 'area') partes.push(FORMAS_CR[p.ar.f].replace(/ \(.*/, '').toLowerCase() + ' ' + metro(p.ar.t) + (['circulo', 'quadrado'].includes(p.ar.f) && p.al ? ' a ' + metro(p.al) : '') + (p.quem !== 'todos' ? ', ' + QUEM[p.quem].toLowerCase() : ''));
  partes.push(...p.faz.map(fazTxt));
  if (p.sv) partes.push(SALVAS[p.sv] + (p.cd ? ' CD ' + p.cd : ''));
  if (p.mods.length) partes.push(p.mods.map(m => sinal(m.v) + ' ' + CAMPOS_EF[m.k]).join(', '));
  if (p.k) partes.push((TIPOS.find(t => t.id === p.k) || {}).n);
  if (p.aura) partes.push('aura de ' + AURAS[p.aura.e][0] + ' ' + String(p.aura.n * 1.5).replace('.', ',') + ' m');
  else if (p.anim !== 'off') partes.push(CONTINUAS[p.anim] || (TIPOS.find(t => 'efx:' + t.id === p.anim) || {}).n + ' contínuo');
  partes.push(tempo(p));
  if (p.pm) partes.push(p.pm + ' PM');
  if (p.gasta) partes.push(p.gq + ' de ' + p.gasta);
  return partes.join(' · ');
}
export const busca = p => [p.n, p.d, p.el, resumo(p)].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* Usar: o que muda na ficha do token. O visual ao usar vai por broadcast (quem chama manda, com `efx`). */
export function usar(p, mira) {
  const rodadas = p.u === 'r' ? p.dur : p.u === 'min' ? p.dur * 10 : p.u === 'h' ? p.dur * 600 : 0;
  const cont = p.anim.startsWith('efx:') && p.u !== 'inst' && !mira ? p.anim.slice(4) : '';
  const temp = !mira && p.u !== 'inst' && (p.mods.length || (p.anim !== 'off' && !cont) || p.aura);
  const efeito = temp && {
    id: novoId(), n: p.n, anim: cont ? 'off' : p.anim, elemento: p.el || '', valores: Object.fromEntries(p.mods.map(m => [m.k, m.v])),
    ...(p.aura ? { aura: p.aura } : {}), criado: p.id,
    ...(p.u === 'descanso' ? { descanso: true } : rodadas ? { r: rodadas } : {})
  };
  const somados = Object.fromEntries(p.mods.map(m => [m.k, p.mods.filter(x => x.k === m.k).reduce((s, x) => s + x.v, 0)]));
  // modificadores somados no mesmo campo por vários itens viram um valor só
  if (efeito) efeito.valores = somados;
  return {
    texto: p.n + (p.mods.length ? ' ' + p.mods.map(m => sinal(m.v) + ' ' + CAMPOS_EF[m.k]).join(', ') : ''),
    efx: p.k ? { k: p.k, el: p.el, n: p.n, criado: true } : null,
    mudar: g => {
      const r = {}, cam = caminhoEf(p, (g.mana || [])[0]);   // o ícone vai junto: quem vê o token não tem o efeito criado
      const pm = custoDe(p, g);
      if (pm) {
        if ((g.pm || 0) < pm) throw Error('PM insuficientes para ' + p.n + ' (' + pm + ').');
        r.pm = g.pm - pm;
      }
      if (p.gasta) {
        const igual = x => x && String(x.n || '').trim().toLowerCase() === p.gasta.toLowerCase();
        const i = (g.rec || []).findIndex(igual), j = i < 0 ? (g.cont || []).findIndex(igual) : -1;
        if (i < 0 && j < 0) throw Error('Não há barra ou contador "' + p.gasta + '" neste token.');
        const lista = i >= 0 ? 'rec' : 'cont', k = i >= 0 ? i : j, atual = g[lista][k];
        if ((atual.v || 0) < p.gq) throw Error(atual.n + ': precisa de ' + p.gq + ', tem ' + (atual.v || 0) + '.');
        r[lista] = g[lista].map((x, q) => q === k ? { ...x, v: x.v - p.gq } : x);
      }
      if (efeito) {
        for (const m of p.mods) {
          if (Object.hasOwn(ATRIBUTOS, m.k) && g.app?.dados?.atr?.[m.k] == null && g.baseManual?.[m.k] == null)
            throw Error('Preencha ' + CAMPOS[m.k] + ' em Dados de base.');
          if (m.k === 'con' && !g.app?.cls && !(g.baseManual?.nivel > 0)) throw Error('Preencha o nível em Dados de base.');
        }
        // sem elemento escolhido vale a mana do personagem, como no visual ao usar (antes saía dourado)
        const mana = (g.mana || [])[0];
        r.temporarios = incluir(g.temporarios || [], { ...efeito, elemento: p.el || (ELEMENTOS_MOD.includes(mana) ? mana : ''), cam });
      }
      if (mira && p.u !== 'inst') r.efx = [...(g.efx || []).filter(e => !(e.criado && e.n === p.n)), { id: novoId(), n: p.n, k: p.anim === 'off' ? '' : p.anim.replace(/^efx:/, ''), el: p.el, r: rodadas,
        alvos: mira.alvos || [], pontos: [], area: mira.area || null, criado: true, cam, dirigido: true, valores: modsSeguros(somados), ...(p.aura ? { aura: p.aura } : {}), ...(p.u === 'descanso' ? { descanso: true } : {}) }];
      if (cont) r.efx = [...(g.efx || []).filter(e => !(e.criado && e.n === p.n)), { id: novoId(), n: p.n, k: cont, el: p.el, r: rodadas, alvos: [], pontos: [], area: null, criado: true, cam }];
      return r;
    }
  };
}

/* dados e salvaguarda anotados no efeito, para o jogador ler ao usar. Nada é rolado (pedido do dono, 0.34.1). */
export function anotacao(p, f) {
  const l = [...p.faz.map(fazTxt), p.sv && SALVAS[p.sv] + ' CD ' + (p.cd || totais(f).cd + (CATM[p.mg] || 0))].filter(Boolean);
  return l.length ? p.n + ': ' + l.join(' · ') : '';
}

/* aura de efeito criado ativa no token (a última que começou), lida da ficha: some sozinha quando o efeito acaba */
export function auraAtiva(f) {
  const l = (f && f.temporarios) || [];
  for (let i = l.length - 1; i >= 0; i--) {
    const a = l[i] && l[i].aura;
    if (a && Object.hasOwn(AURAS, a.e) && num(a.n, 0) > 0) return { e: a.e, f: a.f === 'quadrado' ? 'quadrado' : 'circulo', n: Math.min(MAX_CASAS, Math.round(num(a.n, 1) * 2) / 2) };
  }
  return null;
}

/* ---------- editor (painel da extensão) ---------- */
const op = (v, t, atual) => `<option value="${v}"${v === atual ? ' selected' : ''}>${t}</option>`;
const EXEMPLO = t => t === 'txt' ? 'Ex.: fica Caído' : Object.hasOwn(CAMPOS_EF, t) && t !== 'pvt' ? '+2' : '2d6+3';
export function linhaMod(t = 'ca') {
  return `<div class="md-par ce-mod${t === 'txt' ? ' txt' : ''}"><input aria-label="Quanto" type="text" autocomplete="off" maxlength="60" data-ce-v placeholder="${EXEMPLO(t)}">
    <select data-ce-k aria-label="O quê"><optgroup label="Dano, cura e pontos">${op('fere', FAZ.fere, t)}${op('cura', FAZ.cura, t)}${op('pvt', CAMPOS_EF.pvt, t)}${op('pmr', FAZ.pmr, t)}${op('txt', FAZ.txt, t)}</optgroup><optgroup label="Modificadores">${Object.entries(CAMPOS_EF).filter(([k]) => k !== 'pvt').map(([k, n]) => op(k, n, t)).join('')}</optgroup></select><button class="btn o ce-x" data-ce-tira aria-label="Tirar">✕</button></div>`;
}
export function editor(esc, f) {
  const nomes = [...new Set([...((f && f.rec) || []), ...((f && f.cont) || [])].map(x => x && String(x.n || '').trim()).filter(Boolean))];
  const ELS = ['', ...ELEMENTOS_MOD];
  return `<div class="efp-mod ce">
    <label>Nome<input data-efpn maxlength="40" placeholder="Ex.: Escudo de Ossos"></label>
    <h4>Afeta</h4>
    <div class="md-par ce-dois"><label>Quem ou onde<select data-ce-alvo>${Object.entries(ALVOS).map(([k, n]) => op(k, n, 'eu')).join('')}</select></label>
    <label class="ce-al" hidden>Alcance (m, 0 = livre)<input data-ce-al type="text" inputmode="decimal" autocomplete="off" value="9"></label></div>
    <div class="ce-cr" hidden><label>Quantas criaturas, no máximo<input data-ce-qt type="text" autocomplete="off" data-num value="1"></label></div>
    <div class="ce-ar" hidden><div class="md-par ce-dois"><label>Forma<select data-ce-arf>${Object.entries(FORMAS_CR).map(([k, n]) => op(k, n, 'circulo')).join('')}</select></label>
      <label>Tamanho (m)<input data-ce-art type="text" inputmode="decimal" autocomplete="off" value="3"></label></div>
      <div class="md-par ce-dois"><label>Atinge<select data-ce-quem>${Object.entries(QUEM).map(([k, n]) => op(k, n, 'todos')).join('')}</select></label>
      <label class="ce-arl" hidden>Largura (m)<input data-ce-arl type="text" inputmode="decimal" autocomplete="off" value="1,5"></label></div></div>
    <h4>Ao usar</h4>
    <div class="md-par ce-dois"><label>Visual<select data-ce-tipo>${op('', 'Nenhum', '')}${TIPOS.map(t => op(t.id, esc(t.n), 'impacto')).join('')}</select></label>
    <label>Elemento<select data-ce-el>${ELS.map(e => op(e, e || 'Mana do personagem', '')).join('')}</select></label></div>
    <label>Ícone<select data-ce-ic>${op('', 'Automático (o do visual)', '')}${SIMBOLOS.map(([k, n]) => op('e:' + k, n, '')).join('')}</select></label>
    <h4>Duração</h4>
    <div class="md-par"><input aria-label="Duração" data-ce-dur type="text" autocomplete="off" data-num value="1" disabled>
    <select aria-label="Unidade de duração" data-ce-un>${Object.entries(UNIDADES).map(([k, n]) => op(k, n, 'inst')).join('')}</select></div>
    <div class="ce-dura">
      <h4>Enquanto dura</h4>
      <label class="ce-au">Aura em volta<select data-ce-aura>${op('', 'Sem aura', '')}${Object.entries(AURAS).map(([k, a]) => op(k, a[0], '')).join('')}</select></label>
      <div class="md-par ce-aurao" hidden><select data-ce-auraf aria-label="Forma da aura">${op('circulo', 'Círculo', 'circulo')}${op('quadrado', 'Quadrado', '')}</select>
      <select data-ce-auran aria-label="Alcance da aura">${[0.5, 1, 2, 3, 4, 6].map(n => op(String(n), String(n * 1.5).replace('.', ',') + ' m', '1')).join('')}</select></div>
      <label>Animação<select data-ce-anim>${op('off', 'Sem animação', 'off')}${Object.entries(CONTINUAS).map(([k, n]) => op(k, n, 'off')).join('')}</select></label>
      <h4>O que faz</h4><div class="ce-mods"></div>
      <div class="ce-mais">${[['fere', 'Dano'], ['cura', 'Cura'], ['pvt', 'PV temporários'], ['ca', 'Modificador'], ['pmr', 'Recuperar PM'], ['txt', 'Outro']].map(([k, n]) => `<button type="button" class="btn o" data-ce-mais="${k}">＋ ${n}</button>`).join('')}</div>
      <p class="nt">Pode ficar vazio. Número com sinal num modificador (+2, −1) ou em PV temporários vale sozinho enquanto dura. Dados (2d6+3), dano, cura e PM são só anotação: nada é rolado.</p>
      <div class="md-par ce-dois"><label>Salvaguarda<select data-ce-sv>${op('', 'Nenhuma', '')}${Object.entries(SALVAS).map(([k, n]) => op(k, n, '')).join('')}</select></label>
      <label>CD (0 = da ficha)<input data-ce-cd type="text" autocomplete="off" data-num value="0" disabled></label></div>
    </div>
    <h4>Custo</h4>
    <div class="md-par ce-custo"><label>PM<input data-ce-pm type="text" autocomplete="off" data-num value="0"></label>
    <label>Quantidade<input data-ce-gq type="text" autocomplete="off" data-num value="1" disabled></label></div>
    <label>Barra ou contador que consome<select data-ce-gs>${op('', 'Nenhum', '')}${nomes.map(n => op(esc(n), esc(n), '')).join('')}${op('*', 'Outro (escrever o nome)', '')}</select></label>
    <input data-ce-gasta maxlength="40" placeholder="Nome da barra ou contador" hidden>
    <p class="nt">Em criaturas ou numa área, usar abre a mira no mapa, e a duração conta em você. 1 min = 10 rodadas. Usar de novo um efeito com o mesmo nome renova a duração.</p>
  </div>`;
}
/* mostra ou esconde partes do editor (chamar no change, com o campo mexido). Aura, animação, modificador e PV temporários precisam de tempo:
   com Instantâneo, escolher um deles já põe 1 minuto; voltar a Instantâneo tira a aura e a animação */
export function ajustaEditor(el, t) {
  const un = el.querySelector('[data-ce-un]'); if (!un) return;
  const au = el.querySelector('[data-ce-aura]'), an = el.querySelector('[data-ce-anim]');
  if (t === un && un.value === 'inst') { au.value = ''; an.value = 'off'; }
  else if (un.value === 'inst' && (au.value || an.value !== 'off' || t && t.matches('[data-ce-k]') && Object.hasOwn(CAMPOS_EF, t.value))) { un.value = 'min'; el.querySelector('[data-ce-dur]').value = '1'; }
  for (const l of el.querySelectorAll('.ce-mod')) { const k = l.querySelector('[data-ce-k]').value; l.classList.toggle('txt', k === 'txt'); l.querySelector('[data-ce-v]').placeholder = EXEMPLO(k); }
  el.querySelector('[data-ce-dur]').disabled = ['inst', 'descanso', 'sem'].includes(un.value);
  const alvo = el.querySelector('[data-ce-alvo]').value, forma = el.querySelector('[data-ce-arf]').value;
  el.querySelector('.ce-al').hidden = alvo === 'eu' || (alvo === 'area' && !['circulo', 'quadrado'].includes(forma));
  el.querySelector('.ce-cr').hidden = alvo !== 'criatura';
  el.querySelector('.ce-ar').hidden = alvo !== 'area';
  el.querySelector('.ce-arl').hidden = forma !== 'reta';
  el.querySelector('.ce-au').hidden = alvo === 'area';
  el.querySelector('[data-ce-cd]').disabled = !el.querySelector('[data-ce-sv]').value;
  el.querySelector('.ce-aurao').hidden = alvo === 'area' || !el.querySelector('[data-ce-aura]').value;
  const gs = el.querySelector('[data-ce-gs]').value;
  el.querySelector('[data-ce-gasta]').hidden = gs !== '*';
  el.querySelector('[data-ce-gq]').disabled = !gs;
}
export function lerEditor(el) {
  const v = q => el.querySelector(q).value;
  const aura = v('[data-ce-aura]');
  const L = [...el.querySelectorAll('.ce-mod')].map(l => ({ t: l.querySelector('[data-ce-k]').value, q: l.querySelector('[data-ce-v]').value })), bons = L.map(fazBom);
  const p = normaliza({
    id: novoId(), n: v('[data-efpn]'), k: v('[data-ce-tipo]'), el: v('[data-ce-el]'), u: v('[data-ce-un]'), dur: v('[data-ce-dur]'),
    anim: v('[data-ce-anim]'), aura: aura ? { e: aura, f: v('[data-ce-auraf]'), n: v('[data-ce-auran]') } : null,
    ...separa(bons.filter(Boolean), v('[data-ce-un]')),
    pm: v('[data-ce-pm]'), gasta: v('[data-ce-gs]') === '*' ? v('[data-ce-gasta]') : v('[data-ce-gs]'), gq: v('[data-ce-gq]'),
    alvo: v('[data-ce-alvo]'), qt: v('[data-ce-qt]'), al: v('[data-ce-al]'), ar: { f: v('[data-ce-arf]'), t: v('[data-ce-art]'), l: v('[data-ce-arl]') }, quem: v('[data-ce-quem]'),
    sv: v('[data-ce-sv]'), cd: v('[data-ce-cd]'), ic: v('[data-ce-ic]')
  });
  if (!p) throw Error('Dê um nome ao efeito.');
  const ruim = bons.findIndex(x => !x);
  if (ruim >= 0) throw Error(L[ruim].q.trim() ? 'Escreva um número (+2, -1) ou dados (2d6+3).' : 'Preencha o valor ou tire a linha no ✕.');
  if (!p.k && p.u === 'inst' && !p.faz.length) throw Error('Escolha um visual, uma duração ou o que ele faz.');
  return p;
}
