import { MAX_RAP, itemRapido, rapidaDe, convidaRapida } from './rapida.js';
import { adotar, descricaoPostura, duelo, impedido, nivelSamurai, passoKata, postura } from './samurai.js';
import { ARTIMANHAS, TALENTO_PRECISO, lembrete, tecnica } from './tecnicas.js';
import { gastarDuplicata, gastarGuia, duplicatas } from './sombras.js';
import { inconsciente, emFuria } from './automaticos.js';
import { totais, efeitos, incluir, nivelTotal } from './modificadores.js';
import { painelMod, acaoMod } from './painel-modificadores.js';
import { normaliza, ehDele, donoDe, resumo as resumoCriado, busca as buscaCriado, usar as usarCriado, anotacao, editor as editorCriado, linhaMod, ajustaEditor, lerEditor } from './criados.js';
import { editarBarras } from './ajuste.js';
import { conhecida, escolhasDe, custoEscolha, grupoDe, gaiaDaFicha, vezesPerfume } from './escolhas.js';
import { terreno,naPoeira,comPoeira } from './terreno.js';
import { DANCA, dancaAtiva, laminas } from './terra.js';
import { pedir } from './mira.js';
import { TIPOS_CR } from './tipos-criados.js';
import { conta, lePrefs, gravaPrefs } from './app-ficha.js';
import { estilosVoo, estiloVoo } from './voo.js';
import { altura, metrosVoo } from './regua.js';
/* Painel do personagem. Três formas, mesmo código:
   - 'menu'  (painel.html, no menu do token): compacto, em blocos; ⚙ abre as configurações avançadas.
   - 'cheio' (index.html, botão da extensão): blocos + seções avançadas embaixo.
   - 'av'    (painel.html?av=<token>, janela do Owlbear): só as configurações avançadas.
   Lê e grava a ficha em metadata[META] do token. */
import OBR from '@owlbear-rodeo/sdk';
import { MORTE_PADRAO } from './ferida.js';
import { sinal, cdConc, bonusConc, SV_NOMES } from './rolar.js';
import * as Orbes from './orbes.js';
import { esc, nomeAtual, naMorte, veCa, veMorte, vePm, AVISO, ID, META, ELEMENTOS, fichaDe, FICHA_PADRAO, fichaNova, podeEditar, aplica, dano, desfaz, num, novoId, visao, salaDe, corCont, pagina, VINC } from './comum.js';
import { CONDICOES, condDe, aplicaCond, tiraCond, NAO_ACUMULA } from './condicoes.js';
import { acaoDe } from './acoes.js';
import { AURA_EL, ligaSurto, tiraSurto } from './aura.js';
import { simbolo, icone, caminhoEf } from './simbolo.js';
import { ativos, camEfx, htmlFaixa, htmlBandeja, gradeCond, foto, move, encosta } from './ativos.js';
import { TIPOS, BIBLIOTECA, efeitoDe, tipoDe, coresEfx, EFX } from './efeitos.js';
import { contextoDe, habDe, disponiveis, opcionais, maxDe, durAuto, durManual, durDe, rodadasEfeito, limiteAuto, visual, nomeEfx, sincHab, descansa, passoResil, niveis, mods, DIVINDADES, KATAS, divDe, divPossiveis, deusesApp, magDiv } from './habilidades.js';
/* abrir um editor nunca chama o teclado na tela (pedido do dono) */
const temTeclado = () => matchMedia('(hover:hover) and (pointer:fine)').matches;

const pct = (v, m) => m > 0 ? Math.max(0, Math.min(100, v / m * 100)) : 0;
const relogio = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const hora = t => relogio.format(new Date(t));
export const MODAL = ID + '/avancado';
const elSurto = f => (f.surto && f.surto.el && f.surto.el.length ? f.surto.el : f.surtoEl && f.surtoEl.length ? f.surtoEl : f.mana || []).filter(e => AURA_EL[e]).slice(0, 2);
const nrm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
/* efeitos que o personagem tem pela ficha do app: magias conhecidas, talentos e habilidades das classes */
/* nível mínimo das habilidades de classe da biblioteca (livro, cap. 3) */
const NV_MIN = { 'Guardião do Refúgio':2,'Munições Rúnicas':3,'Indulgência e Julgamento':4,'Dobrador de Essência':4, 'Estudar Alvo': 4, 'Postura Defensiva': 2, 'Guarda Fechada': 4, 'Grito de Guerra': 7, 'Impulso Decisivo': 10, 'Kettō': 3, 'Sentō no Kata': 2 };
function doPers(f) {
  if (!f.app) return [];
  const nomes = new Set([...(f.app.mag || []), ...(f.app.tal || [])].map(n => nrm(nomeAtual(n))));
  const nv = niveis(f), dv = divDe(f)[1];
  return BIBLIOTECA.filter(e => {
    if (!conhecida(f, e.n)) return false;
    const nivel = nv[nrm(e.c)] || 0;
    // Um talento homônimo (Disparo Preciso) não concede uma habilidade de Foco.
    const grupo = grupoDe(e.n);
    if (grupo) return nivel >= (grupo === 'dobras' ? 4 : 1);
    if (e.c === 'Combate') return true;
    if (ARTIMANHAS.includes(e.n)) return true;   // conhecida() já conferiu a escolha na ficha
    if (e.n === TALENTO_PRECISO) return nomes.has('disparo preciso');
    if (nomes.has(nrm(e.n))) return true;
    return e.c !== 'Magia' && e.c !== 'Talento' && nivel >= (NV_MIN[e.n] || 1)
      && (!/^dv-/.test(e.k) || e.n === dv);
  });
}
const corSurto = f => (ELEMENTOS.find(e => e[0] === elSurto(f)[0]) || [, '#d8b25a'])[1];
const ENGRENAGEM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.6 7.6 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.6 7.6 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/></svg>';
const ESCUDO = '<svg viewBox="0 0 24 24" class="esc" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/></svg>';

export function criaPainel(el, { modo = 'cheio', sec: sec0 = '' } = {}) {
  let dpi=150, mapa, itensCena=[];
  const atualizaMapa=()=>{mapa=terreno(itensCena,dpi,papel==='GM');};
  let aberto = '', doToken = null, ultHab = '', eu = '', nome = '', papel = 'PLAYER', jogadores = [], sala = salaDe({}), tokId = null, item = null, abertos = sec0 ? { [sec0]: true } : {}, vinc = [], nomes = new Map();
  const menu = modo === 'menu', av = modo === 'av';

  // A próxima operação precisa ler o resultado da anterior, mesmo em toques rápidos.
  let fila = Promise.resolve();
  let ultimoLote;
  function salva(fn, txt, acao) {
    const alvo = tokId;
    // Somente toques iguais que ainda aguardam a escrita anterior.
    // Cada toque conserva a ordem, o histórico, os limites e a concentração.
    if(acao&&ultimoLote?.acao===acao&&ultimoLote.alvo===alvo){
      ultimoLote.passos.push({fn,txt});
      return fila;
    }
    const lote=ultimoLote={alvo,acao,besta:item?.metadata?.[META]?.besta?.id,passos:[{fn,txt}]};
    fila = fila.then(() => {
      if(ultimoLote===lote)ultimoLote=null;
      return gravar(alvo,lote.passos,lote.besta);
    });
    return fila;
  }
  async function gravar(tokId, passos, besta) {
    if (!tokId) return;
    try {
      await OBR.scene.items.updateItems([tokId], d => d.forEach(x => {
        if(x.metadata?.[META]?.besta?.id!==besta)return;
        const f = fichaDe(x) || FICHA_PADRAO();
        for(const {fn,txt} of passos){
          const antes = (num(f.pv) || 0) + (num(f.pvt) || 0);
          const r = fn(f); if (r && typeof r === 'object') aplica(f, r, txt, nome);
          if(!r?.temporarios&&!r?.efx&&r)posDano(f, antes - ((num(f.pv) || 0) + (num(f.pvt) || 0)), x);
        }
        x.metadata[META] = f;
      }));
    } catch (e) { OBR.notification.show('Sem permissão para mudar este token.', 'ERROR'); }
  }

  async function fimConc(ok) {
    await salva(() => ({ conc: null }), ok ? 'Manteve a concentração' : 'Perdeu a concentração');
    if (!ok) { const m = await OBR.scene.getMetadata(); await OBR.scene.setMetadata({ [VINC]: (m[VINC] || []).filter(v => !(v.tipo === 'concentracao' && v.de === tokId)) }); }
  }
  /* depois de cada mudança: dano em quem tem Cura Acelerada (livro: ao chegar a 0 PV, recupera PV igual às rodadas
     restantes e encerra) e em quem mantém concentração (pede o teste: CD 10 + dano + CM) */
  function posDano(f, dn, x) {
    if (!(dn > 0)) return;
    const ca = f.temporarios.find(e=>e.n==='Cura Acelerada')||(f.efx||[]).find(e=>!e.dirigido&&e.n==='Cura Acelerada');
    if (ca && (num(f.pv) || 0) <= 0) {
      const v = Math.max(1, Math.min(f.pvm || 1, num(ca.r) || 1));
      f.pv=v;f.efx=(f.efx||[]).filter(e=>e!==ca);f.morte=null;
      if(ca.origem){
        f.temporarios=f.temporarios.filter(e=>e!==ca);
        f.dispensados=[...(f.dispensados||[]),ca.id].slice(-80);
      }
      f.hist = [{ t: Date.now(), u: nome, txt: `Cura Acelerada: voltou com ${v} PV`, m: [] }, ...(f.hist || [])].slice(0, 15);
      OBR.broadcast.sendMessage(AVISO, { tok: x.id, txt: `Cura Acelerada +${v}`, cor: '#7fd8ff' }, { destination: 'ALL' }).catch(() => { });
    }
    if (!emFuria(f) && vinc.some(v => v.tipo === 'concentracao' && v.de === x.id)) {
      const cd = Math.max(cdConc(dn), (f.conc && f.conc.cd) || 0);
      f.conc = { cd, t: Date.now() };
      OBR.broadcast.sendMessage(AVISO, { tok: x.id, txt: `Concentração! CD ${cd} + CM`, cor: '#6fe0ff' }, { destination: 'ALL' }).catch(() => { });
    }
  }
  /* concentração pendente: CD e o teste */
  function concLinha(f, pode) {
    if (!f.conc) return '';
    const b = bonusConc(f);
    return `<div class="conc" title="Levou dano mantendo uma concentração. Teste: d20 ${sinal(b)} (nível de conjurador + atributo de conjuração${f.app && f.app.tot && f.app.tot.conc ? ' + Estabilidade Arcana' : ''}) contra 10 + dano + CM da magia: Comum 1, Incomum 2, Sagrada 3, Lendária 4, Divina 5, Profana 6.">
      <span class="mtl">Concentração · <b>CD ${f.conc.cd} + CM</b></span>
      ${pode ? `<span class="mrola" title="Role e marque o resultado">d20 ${sinal(b)}</span><button class="mt s" data-a="concok" title="Manteve">✓</button><button class="mt f" data-a="concfalha" title="Perdeu (desfaz o vínculo)">✕</button>` : ''}</div>`;
  }
  /* salvaguardas da ficha do app, só para ler: nada é rolado (0.34.2). Só as salvaguardas (o dono pediu sem armas no menu) */
  function salvas(f, pode) {
    const t = (f.app?.tot||f.baseManual||f.temporarios.length)&&totais(f); if (!t || !pode) return '';
    const sv = SV_NOMES.map(([k, n]) => `<span class="rl" title="Salvaguarda de ${n}">${n} ${sinal(t.sv && t.sv[k])}</span>`).join('');
    return `<div class="rols">${sv}</div>`;
  }

  /* ---------- habilidades com usos (habilidades.js) ---------- */
  /* usar: gasta (a barra baixando toca o efeito em todos os aparelhos, fundo.js) e, se dura, põe o efeito contínuo */
  function usaHab(id, qt = 1) {
    const h = habDe(id); if (!h || !item) return;
    const f0 = fichaDe(item), vis = visual(f0, h), nm = nomeEfx(f0, h);
    if(['ketto','presa','flechas-runicas','dobras','gaia-espinho','gaia-invoca','grito','estrategista','pal-magia','kiai'].includes(id)||['Inferioridade','Cura Acelerada','Passos do Vento','Precisão Elétrica'].includes(nm))
      return pedir(id==='gaia-invoca'?'Invocar Espírito da Natureza I':nm,tokId,id,av?MODAL:'');
    if(id==='furia'&&inconsciente(f0))return OBR.notification.show('Não é possível entrar em Fúria inconsciente.','WARNING');
    if (h.tog) {
      const on = (f0.efx || []).some(e => e.hab === h.id);
      if (!on && tecnica(nm)) OBR.notification.show(lembrete(nm, contextoDe(f0)));
      if (!on) OBR.broadcast.sendMessage(EFX, { tok: tokId, k: vis.k, el: vis.el, n: nm, mana: f0.mana }, { destination: 'ALL' }).catch(() => { });
      return salva(f => ({ efx: on ? (f.efx || []).filter(e => e.hab !== h.id) : [...(f.efx || []).filter(e => e.hab !== h.id), { id: novoId(), n: nm, k: vis.k, el: vis.el, r: durDe(f, h), hab: h.id }] }), (on ? 'Desfez: ' : 'Ativou: ') + nm);
    }
    const b0 = (f0.rec || []).find(r => r.hab === h.id);
    if (!b0 || num(b0.v) < qt) return OBR.notification.show(`Sem usos de ${h.n}. Volta no Descanso.`, 'WARNING');
    const origem=tokId;
    let interrompe=false;
    return salva(f => {
      if(id==='furia'&&inconsciente(f))return;
      if(id==='surto'&&f.surto)return;
      if (!f.rec.some(x => x.hab === h.id && num(x.v) >= qt)) return;
      const r = { rec: f.rec.map(x => x.hab === h.id ? { ...x, v: num(x.v) - qt } : x) };
      if (h.id === 'asas-demoniacas') {
        if (!podeEditar(item,f,papel,eu) || !disponiveis(f).some(k=>k.id===h.id)) return;
        if(f.asasR>0)return;
        r.asasR = durDe(f,h);r.vooAtivo=false;
      } else if (h.id === 'surto') {
        const md = mods(f), nv = niveis(f).elementar || 1;
        Object.assign(r, ligaSurto(f, f.surtoEl, durDe(f, h)));
        r.pm = Math.min(num(f.pmm), num(f.pm) + Math.max(0, md.int + Math.floor(nv / 2)));
      } else if (durDe(f, h)) {
        r.efx = [...(f.efx || []).filter(e => e.hab !== h.id && (e.n !== nm || e.hab === 'kata-duelo')), { id: novoId(), n: nm, k: vis.k, el: vis.el, r: durDe(f, h), hab: h.id }];
        if(id==='furia'){
          r.efx=r.efx.filter(e=>!/concentração/i.test(efeitoDe(e.n)?.d||''));
          interrompe=vinc.some(v=>v.de===origem&&v.tipo==='concentracao');
        }
      }
      return r;
    }, `${h.n}${qt > 1 ? ' −' + qt : ''} (${num(b0.v) - qt}/${b0.m})`).then(async()=>{
      if(!interrompe)return;
      const [t]=await OBR.scene.items.getItems([origem]);
      if(!t||!emFuria(fichaDe(t)||{}))return;
      const m=await OBR.scene.getMetadata();
      await OBR.scene.setMetadata({[VINC]:(m[VINC]||[]).filter(v=>v.de!==origem||v.tipo!=='concentracao')});
    });
  }
  const textoKata=(n,f)=>{const k=KATAS.find(k=>n==='Kata '+k[0]);return k?n+': '+k[1](passoKata(nivelSamurai(f))):n;};
  function duelosVisiveis(itens){
    let html='';
    for(const t of itens){
      if(!t.visible&&papel!=='GM')continue;
      const ef=t.metadata?.[META]?.efx?.find(e=>e.hab==='ketto'&&(t.id===tokId||e.alvos?.includes(tokId)));
      if(!ef)continue;
      const outro=t.id===tokId?itens.find(i=>i.id===ef.alvos?.[0]&&(i.visible||papel==='GM'))?.name:t.name;
      const g=t.metadata[META], quem=esc(outro||'o adversário'), eleDuelo=(g.efx||[]).find(e=>e.hab==='kata-duelo'), geral=(g.efx||[]).find(e=>e.hab==='sento');
      const kata=eleDuelo?` ${esc(textoKata(eleDuelo.n,g))} só contra ${t.id===tokId?quem:'você'}${geral?` (o ${esc(geral.n)} fica suspenso contra ${t.id===tokId?'esse alvo':'você'})`:''}.`:'';
      html+=t.id===tokId?`<p class="nt"><b>Kettō</b> · contra ${quem}: +1 nas salvaguardas contra magias, habilidades e manobras. −2 na CA contra os demais.${kata}</p>`
        :`<p class="nt"><b>Kettō</b> · duelo com ${quem}: +1 nas salvaguardas contra as suas magias, habilidades e manobras.${kata}</p>`;
    }
    return html;
  }
  const icHab = h => simbolo(h.n, h.el || '', icone(h.n) || 'efeitos/estrela-neutro');
  /* linha do menu: um botão por habilidade (toque = usar; liga/desliga acende) */
  function habLinha(f, pode) {
    const l = disponiveis(f); if (!l.length || !pode) return '';
    return `<div class="habs">${l.map(h => {
      if (h.tog) { const on = (f.efx || []).some(e => e.hab === h.id); return `<button class="hb tg${on ? ' on' : ''}" data-hu="${h.id}" aria-pressed="${on}" title="${esc(h.d)}${on ? ' (toque para desfazer)' : ''}">${icHab(h)}<span>${esc(h.cu || h.n)}</span></button>`; }
      const b = (f.rec || []).find(r => r.hab === h.id); if (!b) return '';
      if(h.id==='kamae'&&postura(f))return `<button class="hb tg on" data-hu="kamae" data-r="${num(postura(f).r)}" title="${esc(postura(f).n)}">${simbolo(postura(f).n, '')}<span>Trocar postura</span><b class="rd" title="Rodadas">${num(postura(f).r)}</b></button>`;
      const rs = h.id === 'resil' ? `<button class="hb mais" data-hres="1" title="Atingido por um ataque: recupera ${passoResil(f)}">＋${passoResil(f)}</button>` : '';
      return `<span class="hbw"><button class="hb" data-hu="${h.id}" data-u="${num(b.m) - num(b.v)}" style="--c:${esc(b.cor || h.cor || '#d8b25a')}" ${h.id==='asas-demoniacas'&&f.asasR>0 ? 'data-asas-on="1"' : num(b.v) > 0 ? '' : 'data-vazio="1" disabled'} title="${h.id==='asas-demoniacas'&&f.asasR>0 ? 'Asas ativas: toque para desativar (o uso não volta)' : esc(h.d)}">${icHab(h)}<span>${h.id==='asas-demoniacas' && f.asasR>0?'Desativar asas · '+num(f.asasR)+' rod.':esc(h.cu || h.b || h.n)}</span><b>${Math.max(0, num(b.m) - num(b.v))}/${num(b.m)}<small> usados</small></b></button>${rs}</span>`;
    }).join('')}</div>`;
  }

  /* ---------- barra rápida (rapida.js, 0.37.0): o toque é o mesmo dos cartões da biblioteca ---------- */
  function rapidaLinha(f, pode) {
    if (!pode) return '';
    if (convidaRapida(f)) return '<button class="rap-conv" data-a="rapida">＋ Escolher a barra rápida</button>';
    const l = rapidaDe(f, presets());
    return l.length ? `<div class="rapb" role="group" aria-label="Barra rápida">${l.map(x => `<button ${x.attr}="${esc(x.v)}" style="--c:${x.cor}" title="${esc(x.n)}">${simbolo(x.n, x.el, x.ic)}<b>${esc(x.n)}</b></button>`).join('')}</div>` : '';
  }
  function rapidaSec(f, aprendidas) {
    const pr = presets(), l = (f.rap || []).slice(0, MAX_RAP).map(k => itemRapido(f, k, pr) || { k, n: 'Efeito que não está neste aparelho', el: '', cor: '#8a7a5a' }), tem = new Set(l.map(x => x.k)), cheia = l.length >= MAX_RAP;
    /* com ficha do app: o que o personagem tem; sem ela (monstros): a biblioteca do livro. Sempre com os favoritos e os criados */
    const chaves = [...new Set([...efcDe(f).map(p => 'a:' + p.id), ...favsDe(f), ...meus(f).map(p => 'p:' + p.id), ...(aprendidas.length ? aprendidas : BIBLIOTECA).map(e => 'n:' + e.n)])];
    return `<p class="nt">Até ${MAX_RAP} magias, habilidades ou efeitos que aparecem direto no menu do token. O toque faz o mesmo que na lista de Magias.</p>
      ${l.length ? `<ol class="rapl">${l.map((x, i) => `<li style="--c:${x.cor}">${simbolo(x.n, x.el, x.ic)}<span>${esc(x.n)}</span><button data-rapmv="${esc(x.k)}" aria-label="Subir ${esc(x.n)}" ${i ? '' : 'disabled'}>↑</button><button data-raptira="${esc(x.k)}" aria-label="Tirar ${esc(x.n)} da barra rápida">✕</button></li>`).join('')}</ol>` : ''}
      ${cheia ? '<p class="nt">A barra está cheia. Tire um para trocar.</p>' : `<input class="busca" data-rapb placeholder="Buscar para adicionar" value="">
      <div class="rapa">${chaves.filter(k => !tem.has(k)).map(k => itemRapido(f, k, pr)).filter(Boolean).map(x => `<button data-rapadd="${esc(x.k)}" data-busca="${esc(semAcento(x.n + ' ' + x.el))}" style="--c:${x.cor}">${simbolo(x.n, x.el, x.ic)}<b>${esc(x.n)}</b><u aria-hidden="true">＋</u></button>`).join('')}</div>`}`;
  }

  /* ---------- blocos: PV, PM, CA, PV temp., barras e contadores ---------- */
  function blocos(f, pode, so) {
    const dis = pode ? '' : 'disabled';
    const n = (attr, v) => `<input type="text" class="ajustavel" enterkeyhint="done" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" title="Valor, + para somar ou − para subtrair" ${attr} value="${esc(v)}" ${dis}>`;
    const fra = (cls, rot, k, km) => `<div class="bl ${cls}" data-orb="${cls}" data-p="${pct(f[k], f[km]) / 100}"><small>${rot}</small>
      ${so ? `<b class="pc">${so === 'barra' ? '' : Math.round(pct(f[k], f[km])) + '%'}</b>` : `<span class="vv">${n(`data-k="${k}"`, f[k])}<i>/</i>${n(`data-k="${km}"`, f[km])}</span>`}<span class="mi"><i style="width:${pct(f[k], f[km])}%"></i></span></div>`;
    if (so) return `<div class="bls">${fra('pv', 'PV', 'pv', 'pvm')}${vePm(item,f,papel,sala,eu)?fra('pm', 'PM', 'pm', 'pmm'):''}</div>`;
    const maisBl = `<button class="bl mais" data-a="avancado" title="Configurações avançadas: barras, contadores, mana, mestre e histórico">${ENGRENAGEM}<small>Mais</small></button>`;
    const menos = (a, v) => pode ? `<button ${a}="${v}" aria-label="${v < 0 ? 'menos' : 'mais'}">${v < 0 ? '−' : '＋'}</button>` : '';
    return `<div class="bls">
      ${fra('pv', 'PV', 'pv', 'pvm')}${vePm(item,f,papel,sala,eu)?fra('pm', 'PM', 'pm', 'pmm'):''}
      ${veCa(item, f, papel, sala, eu) ? `<div class="bl ca"><small>${ESCUDO}CA</small><span class="st">${menos('data-ca', -1)}${n('data-k="ca"', f.ca)}${menos('data-ca', 1)}</span></div>` : `<div class="bl ca"><small>${ESCUDO}CA</small><b class="pc" title="O mestre esconde a CA deste personagem">?</b></div>`}
      <div class="bl pvt"><small>PV temp.</small><span class="vv">${n('data-k="pvt"', f.pvt)}</span></div>
      ${(f.rec || []).filter(r => !r.hab).map(r => `<div class="bl" style="--c:${esc(r.cor || '#d8b25a')}" data-r="${r.id}"><small>${esc(r.n)}</small><span class="vv">${n('data-rk="v"', r.v)}<i>/</i>${n('data-rk="m"', r.m)}</span><span class="mi"><i style="width:${pct(r.v, r.m)}%"></i></span></div>`).join('')}
      ${(f.cont || []).map((c, i) => `<div class="bl" style="--c:${esc(corCont(c, i))}" data-c="${c.id}"><small>${esc(c.n)}</small><span class="st">${menos('data-cv', -1)}${n('data-ck="v"', c.v)}${menos('data-cv', 1)}</span></div>`).join('')}
      ${menu ? maisBl : ''}
    </div>`;
  }

  /* faixa do menu (0.45.0): um ícone por condição, efeito e modificador ativo; tocar abre o cartão dele. Embaixo, os atalhos para aplicar */
  function faixa(f, pode, sec) {
    const l = ativos(f, { sec, pode, nomes }), acoes = [];
    if (pode) acoes.push({ a: 'bandeja', n: 'Condição', cam: 'cond/contido', t: 'Aplicar ou tirar condições' }, { a: 'efxs', n: 'Magia', cam: 'efeitos/orbes-neutro', t: 'Magias e habilidades do personagem' }, { a: 'mods', n: 'Efeito', cam: 'efeitos/estrela-neutro', t: 'Efeitos e modificadores: usar, criar ou aplicar' });
    if (pode && !f.surto && ehElementar(f)) acoes.push({ a: 'surto', n: 'Surto', cam: 'habilidades/surto-elemental', cor: corSurto(f), t: 'Entrar em Surto Elemental' });
    return htmlFaixa(l, acoes, aberto, pode);
  }

  /* salvaguardas contra a morte: 3 sucessos ou 3 falhas (toque marca/desmarca; o jogador rola o dado dele) */
  function morte(f, pode) {
    if (!naMorte(f)||!veMorte(f,papel,sala)) return '';
    const m = { ...MORTE_PADRAO(), ...(f.morte || {}) }, dis = pode ? '' : 'disabled';
    const b = (k, i) => `<button class="mt ${k}${i < m[k] ? ' on' : ''}" data-mt="${k}:${i}" ${dis} aria-label="${k === 's' ? 'Sucesso' : 'Falha'} ${i + 1}">${k === 's' ? '✓' : '✕'}</button>`;
    const fim = m.f >= 3 ? '<b class="mfim f">Morto</b>' : m.s >= 3 ? '<b class="mfim s">Estável</b>' : '';
    return `<div class="morte" title="Salvaguardas contra a morte: d20, 10 ou mais = sucesso, 1 = duas falhas, 20 = volta com 1 PV">
      <span class="mtl">Contra a morte</span><span class="mts">${[0, 1, 2].map(i => b('s', i)).join('')}</span><span class="mts">${[0, 1, 2].map(i => b('f', i)).join('')}</span>
      ${fim || ''}</div>`;
  }

  /* busca dos efeitos: nome, grupo, elemento e tipo, sem acento */
  const semAcento = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const chave = (e, c) => semAcento([e.n, c, e.el, nomeTipo(e)].join(' '));

  function campoRodadas(f, h, pode, surto = false) {
    if(h?.id==='asas-demoniacas')return '<small>1 minuto · 10 rodadas fixas</small>';
    const auto = durAuto(f, h);
    if (!auto) return '';
    const manual = durManual(f, h);
    const vinculada = !!f.app;
    const valor = manual || (vinculada ? auto : '');
    const rotulo = manual ? 'Manual' : vinculada ? 'Automático' : 'Livre';
    return `<div class="duracao"><label>Rodadas <input type="text" autocomplete="off" data-num min="1" data-dur="${h.id}" ${surto ? 'data-sr' : ''} value="${valor}" placeholder="—" ${pode ? '' : 'disabled'}></label>
      ${manual && pode ? `<button class="btn o" data-dauto="${h.id}">${vinculada ? 'Automático · ' + auto : 'Limpar'}</button>` : `<small>${rotulo}</small>`}</div>`;
  }
  function mudaDuracao(id, valor) {
    const h = habDe(id);
    if (!h || !item || !podeEditar(item, fichaDe(item), papel, eu)) return;
    const v = Math.max(0, Math.round(num(valor)));
    return salva(f => id === 'surto' ? { surtoR: v } : { habDur: { ...f.habDur, [id]: v } },
      h.n + ' · ' + (v ? v + ' rodada(s)' : 'duração automática'));
  }

  function opcoesHab(f,h,b,pode){
    if(h.id==='ketto'){
      const e=duelo(f), k=(f.efx||[]).find(x=>x.hab==='kata-duelo');
      if(!e||!pode)return '';
      return `${k?`<small>${esc(textoKata(k.n,f))} contra o desafiado${k.r?' · '+k.r+' rodada(s)':''}</small>`:e.kata?'':`<small>Kata de graça, só contra o desafiado:</small><div class="chips">${KATAS.map(([n,t])=>`<button data-kduelo="${esc(n)}" title="${esc(t(passoKata(nivelSamurai(f))))}">${esc(n)}</button>`).join('')}</div>`}
        <button class="btn o" data-eftira="${esc(e.id)}">Encerrar duelo</button>`;
    }
    const opcoes=escolhasDe(f,h.id);
    if(!opcoes)return '';
    if(!opcoes.length)return '<small>Escolha no app da Ficha em Habilidades e recursos e sincronize o token.</small>';
    if(h.id==='kamae'){
      const atual=postura(f), sab=mods(f).sab, bloqueio=impedido(f);
      return `<div class="apr-op">${bloqueio?'<small>Caído, incapacitado ou contido.</small>':''}${opcoes.map(n=>{
        const mesma=atual?.n===n;
        const legenda=mesma?'Ativa · '+num(atual.r)+' rod.':atual?'Sem gasto':'1 uso';
        return `<button class="btn ${mesma?'main':'o'}" data-kamae="${esc(n)}" ${!pode||bloqueio||mesma||(!atual&&!(b?.v>0))?'disabled':''}>
          <span>${esc(n)}</span><small>${legenda}</small></button>
          <small class="regra-postura">${esc(descricaoPostura(n,sab,f.app?.dados?.bba))}</small>`;
      }).join('')}</div>`;
    }
    return `<div class="apr-op">${opcoes.map(n=>{
      const gasto=custoEscolha(n), saldo=num(b?.v);
      const custo=h.id==='dobras'?'1 dado':gasto===2?'2 pontos':'1 ponto';
      return `<button class="btn o" data-efn="${esc(n)}" ${!pode||saldo<gasto?'disabled':''}><span>${esc(n)}</span><small>${custo}</small></button>`;
    }).join('')}</div>`;
  }
  /* seções próprias de cada classe (como o Surto do Elementar): só aparecem para quem tem a classe */
  const CLASSES = [['Paladino', 'divindade', 'Servir Divindade', 'Divindade'], ['Berserker', 'furia', 'Fúria Incontrolável', 'Fúria'],
    ['Caçador', 'caca', 'Presa Jurada e Foco de Caça', 'Caçada'], ['Discípulo de Gaia', 'gaia', 'Segredos da Natureza', 'Segredos'],
    ['Escudeiro', 'escudeiro', 'Resiliência e Postura Defensiva', 'Resiliência'], ['Guerreiro', 'guerreiro', 'Estrategista e Grito de Guerra', 'Guerreiro'],
    ['Monge', 'monge', 'Mente Paciente', 'Mente'], ['Samurai', 'samurai', 'Samurai · Katas, duelo e posturas', 'Samurai']];
  const ehElementar = f => (niveis(f).elementar || 0) > 0;
  const mostraSurto = f => ehElementar(f) || !!f.surto;
  // Habilidades com usos guarda o que não é de classe (raça, talentos) e o uso do Surto
  const habGerais = f => disponiveis(f).filter(h => h.id === 'surto' || (!CLASSES.some(c => c[0] === h.c) && h.c !== 'Elementar'));
  /* Exímio Explorador (Caçador 4º, livro de 18/12): terrenos escolhidos no app; no predileto ignora terreno difícil natural */
  function eximio(f, pode) {
    const t = f.app?.terrenos || [];
    return `<div class="cl-extra"><h4>Exímio Explorador</h4><p class="nt">${t.length ? 'Terrenos prediletos: <b>' + esc(t.join(', ')) + '</b>.' : 'Escolha os terrenos prediletos no app da Ficha (Habilidades e recursos) e sincronize o token.'} Neles: ignora terreno difícil natural e +2 em iniciativa, Furtividade, Percepção e Sobrevivência para você e os aliados que veem e ouvem você.</p>
      ${pode ? `<button class="btn ${f.predileto ? 'main' : 'o'} lg" data-a="predileto" aria-pressed="${!!f.predileto}">${f.predileto ? '✓ Em terreno predileto' : 'Estou num terreno predileto'}</button>` : f.predileto ? '<p class="nt"><b>Em terreno predileto</b></p>' : ''}</div>`;
  }
  function secoesClasse(f, pode) {
    if (!f.app) return '';
    const nv = niveis(f), todas = disponiveis(f), op = pode ? opcionais(f) : [];
    return CLASSES.map(([c, id, tit]) => {
      if (!(nv[nrm(c)] > 0)) return '';
      const l = todas.filter(h => h.c === c);
      if (!l.length && !(c === 'Discípulo de Gaia' && op.length)) return '';
      return sec('cl-' + id, tit, habSec(f, pode, l, false) + (c === 'Caçador' && nv[nrm(c)] >= 4 ? eximio(f, pode) : ''), l.length ? ` <small>${l.length}</small>` : '');
    }).join('');
  }
  function habSec(f, pode, l = habGerais(f), geral = true) {
    const dis = pode ? '' : 'disabled', cfg = f.habCfg || {}, nv = niveis(f), on = f.habOn || [];
    const sel = (k, ops, v) => `<select data-hcfg="${k}" ${dis}>${ops.map(([val, txt]) => `<option value="${val}" ${String(v) === String(val) ? 'selected' : ''}>${esc(txt)}</option>`).join('')}</select>`;
    const extra = h => h.id === 'pal-divina' ? `<label class="lin"><span>Divindade</span>${divPossiveis(f).length > 1 ? sel('dv', divPossiveis(f).map(d => [DIVINDADES.indexOf(d), `${d[0]} · ${d[1]}`]), DIVINDADES.indexOf(divDe(f))) : `<b>${esc(divDe(f)[0])} · ${esc(divDe(f)[1])}</b>`}</label>${deusesApp(f).length ? `<small>Da ficha do app: ${esc(deusesApp(f).join(', '))}</small>` : ''}`
      : h.id === 'pal-magia' ? (magDiv(f) ? `<small>Magia escolhida: <b>${esc(magDiv(f))}</b></small>` : '<small>Marque a Magia Divina com ✠ no Grimório do app.</small>')
      : h.id === 'sento' ? `<label class="lin"><span>Kata</span>${sel('kata', KATAS.map((k, i) => [i, `${k[0]} (${k[1](passoKata(nivelSamurai(f)))})`]), cfg.kata || 0)}</label>`
      : h.id === 'gaia-perfume' && gaiaDaFicha(f) ? `<small>Escolhas na ficha · ${vezesPerfume(f)}</small>`
      : h.id === 'gaia-perfume' ? `<label class="lin"><span>Vezes que escolheu</span><input type="text" autocomplete="off" data-num min="1" data-hcfg="perf" value="${esc(cfg.perf || 1)}" ${dis}></label>` : '';
    const linha = h => {
      const b = (f.rec || []).find(r => r.hab === h.id), ef = (f.efx || []).find(e => e.hab === h.id);
      const est = h.tog ? (ef ? `<b>ativa</b>${ef.r ? ' · ' + ef.r + ' rodada(s)' : ''}` : 'desligada') : b ? `<b>${Math.max(0, num(b.m) - num(b.v))} de ${num(b.m)} usados</b> · ${(h.rec === 'meio' ? 'o Descanso devolve até a metade' : h.rec === 'combate' ? '1 por combate' : 'volta no Descanso')}` : '';
      const bt = !pode || escolhasDe(f,h.id) ? '' : h.tog ? `<button class="btn ${ef ? 'o' : 'main'}" data-hu="${h.id}">${ef ? 'Desativar' : 'Ativar'}</button>`
        : `<button class="btn main" data-hu="${h.id}" ${b && num(b.v) > 0 && !(h.id==='asas-demoniacas'&&f.asasR>0) ? '' : 'disabled'}>${h.id === 'resil' ? 'Reduzir ' + Math.min(passoResil(f), num(b && b.v)) : 'Usar'}</button>${h.id === 'resil' ? `<button class="btn o" data-hres="1">Atingido +${passoResil(f)}</button>` : ''}`;
      return `<div class="hab" data-hab="${h.id}" style="--c:${esc((b && b.cor) || h.cor || '#d8b25a')}"><div class="hin"><b>${esc(h.n)}</b> <small>${est}</small>
        ${b && !h.tog ? `<div class="usos" data-r="${esc(b.id)}">
          <label>Total<input type="text" class="ajustavel" enterkeyhint="done" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" title="Valor, + para somar ou − para subtrair" data-rk="m" value="${num(b.m)}" ${dis}></label>
          <label>Restantes<input type="text" class="ajustavel" enterkeyhint="done" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" title="Valor, + para somar ou − para subtrair" data-rk="v" value="${num(b.v)}" ${dis}></label>
        </div>` : ''}
        ${b && !h.tog && pode && (b.mf || (b.mAuto === false && !b.ap)) ? `<button class="btn o limite" data-mauto="${h.id}">Total automático · ${maxDe(f, h)}</button>` : ''}
        ${campoRodadas(f, h, pode)}
        <small class="hd">${esc(h.d)}</small>${extra(h)}
        ${opcoesHab(f,h,b,pode)}
        ${h.id==='presa'?(f.efx||[]).filter(e=>e.n==='Presa Jurada').map(e=>`<button data-eftira="${esc(e.id)}">Retirar marca</button>`).join(''):''}</div>
        <div class="hac">${bt}${on.includes(h.id) && pode && !gaiaDaFicha(f) ? `<button class="tira" data-hoff="${h.id}" title="Tirar">✕</button>` : ''}</div></div>`;
    };
    const op = pode ? opcionais(f) : [];
    const chips = op.length ? `<h4>Segredos da Natureza</h4><div class="chips">${op.map(h => `<button data-hon="${h.id}" title="${esc(h.d)}" style="--c:${esc(h.cor || '#d8b25a')}"><i></i>${esc(h.n)}</button>`).join('')}</div>` : '';
    if (!geral) return `${l.length ? `<div class="lista">${l.map(linha).join('')}</div>` : ''}${l.some(h => h.c === 'Discípulo de Gaia') || (op.length && !l.length) ? chips : ''}`;
    const todas = disponiveis(f), deClasse = todas.length - l.length;
    return `<p class="nt">Classes da ficha do app: <b>${esc(f.app.cls)}</b>.</p>
      ${f.app.segredosGaia?.length?`<p class="nt">Segredos da Natureza · ${esc(f.app.segredosGaia.join(', '))}</p>`:''}
      ${f.app.artimanhas?.length?`<p class="nt">Artimanhas · ${esc(f.app.artimanhas.join(', '))}</p>`:''}
      ${f.app.marciais?.length?`<p class="nt">Talentos do Guerreiro · ${esc(f.app.marciais.join(', '))}</p>`:''}
      ${l.length ? `<div class="lista">${l.map(linha).join('')}</div>` : `<p class="nt">${deClasse ? 'As habilidades de classe ficam na seção de cada classe.' : Object.keys(nv).length ? 'Nenhuma habilidade com usos nesses níveis.' : 'A ficha do app não tem classe.'}</p>`}
      ${pode && todas.length ? `<button class="btn o lg" data-desc="1">Descanso: recuperar os usos${deClasse ? ' (todas)' : ''}</button>` : ''}
      <p class="nt">Toque no botão para gastar um uso. Edite o total ou as rodadas para fixar um valor. Use Automático para voltar ao cálculo da ficha. A duração vale para a próxima ativação.</p>`;
  }

  /* ---------- configurações avançadas ---------- */
  function permiteDesfazer(f){
    const h=f.hist?.[0];
    return h && h.txt!=='Fim de modificador' && h.txt!=='Efeito recebido' && !(f.asasR>0&&h.m?.some(([k])=>k==='asasR')) &&
      (veMorte(f,papel,sala)||!/contra a morte/i.test(h.txt));
  }
  function sec(id, tit, corpo, extra = '') {
    return `<details class="sec" data-sec="${id}" ${abertos[id] ? 'open' : ''}><summary>${tit}${extra}</summary>${corpo}</details>`;
  }
  function historico(f, pode) {
    const desfazivel=pode&&permiteDesfazer(f);
    if(!veMorte(f,papel,sala))f={...f,hist:(f.hist||[]).filter(h=>!/contra a morte/i.test(h.txt))};
    return sec('hist', 'Histórico', `${(f.hist || []).length ? `<ol class="hist">${f.hist.map(h => `<li><time>${hora(h.t)}</time> ${esc(h.txt)}${h.u ? ` <small>· ${esc(h.u)}</small>` : ''}</li>`).join('')}</ol>${desfazivel ? '<button class="btn o lg" data-a="desfaz">↶ Desfazer a última</button>' : ''}` : '<p class="nt">Nenhuma mudança ainda.</p>'}`, (f.hist || []).length ? ` <small>${f.hist.length}</small>` : '');
  }
  function botaoLamina(f,pode){
    const e=pode&&dancaAtiva(f), q=pode?duplicatas(f):null, g=pode?(f.efx||[]).filter(x=>x.n==='Sombra Guia'&&x.alvos?.length):[];
    return (q?`<button class="btn main lg" data-duplicata="${esc(q.id)}" title="1d6: ${q.duplicatas>1?'3':'4'} ou mais atinge a duplicata">Duplicata atingida · ${q.duplicatas===1?'resta 1':'restam '+q.duplicatas}</button>`:'')
      +g.map(x=>`<div class="guias"><small>Sombra Guia · dado usado por</small>${x.alvos.map(id=>`<button class="btn o" data-guia="${esc(x.id)}:${esc(id)}">${esc(nomes.get(id)||'alvo')}</button>`).join('')}</div>`).join('')+(e?`<button class="btn main lg" data-lamina="${esc(e.id)}">Usar lâmina · ${laminas(e)}/3</button>`:'');
  }
  /* Efeitos e Magias: lista completa com favoritos (★, neste aparelho), filtros e efeitos criados pelo jogador */
  const GRUPOS = ['Magia', 'Assassino', 'Berserker', 'Caçador', 'Discípulo de Gaia', 'Elementar', 'Escudeiro', 'Monge', 'Guerreiro', 'Paladino', 'Samurai', 'Talento', 'Combate'];
  const FAV = 'ai-obr:efxfav', PRE = 'ai-obr:efxpre', FIL = 'ai-obr:efxfil';
  const ler = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
  const grava = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const favs = () => ler(FAV, []), presets = () => ler(PRE, []);
  /* cada efeito criado é de um personagem (p.de, 0.41.0): só aparece nele. Os antigos, sem dono, aparecem em
     Efeitos e Magias de todos até alguém tocar em "Deixar só neste". */
  const meus = f => presets().filter(p => ehDele(p, f, tokId, item?.name)), semDono = () => presets().filter(p => !p.de);
  /* favoritos que valem neste personagem (o ★ de um efeito criado para outro não conta aqui) */
  const favsDe = f => { const fora = new Set(presets().filter(p => p.de && !ehDele(p, f, tokId, item?.name)).map(p => 'p:' + p.id)); return favs().filter(k => !fora.has(k)); };
  /* o token ganhou uma ficha do app depois: os efeitos feitos nele passam a acompanhar a ficha */
  function adota(f) {
    const fid = f?.app?.fid; if (!fid || !tokId) return;
    const l = presets(); if (!l.some(p => p.de && !p.de.f && p.de.t === tokId)) return;
    mudaPrefs(null, l.map(p => p.de && !p.de.f && p.de.t === tokId ? { ...p, de: donoDe(f, tokId, item?.name) } : p));
  }
  /* Favoritos e efeitos criados acompanham a conta do app (campo owlbear do users/{uid}); sem conta, ficam no aparelho.
     Vence o mais novo (at). Trocar de conta não leva os favoritos de uma para a outra. */
  const AT = 'ai-obr:efxat', DONO = 'ai-obr:efxuid';
  let envio;
  function mudaPrefs(fav, pre) {
    if (fav) grava(FAV, fav); if (pre) grava(PRE, pre);
    grava(AT, Date.now());
    clearTimeout(envio); envio = setTimeout(enviaPrefs, 700);
  }
  async function enviaPrefs() {
    if (!conta()) return;
    try { const uid = await gravaPrefs({ fav: favs(), pre: presets(), at: ler(AT, 0) }); grava(DONO, uid); } catch (e) { }
  }
  async function puxaPrefs() {
    if (!conta()) return false;
    try {
      const { uid, p } = await lePrefs(), mesma = ler(DONO, '') === uid, at = mesma ? ler(AT, 0) : 0;
      if (p && (p.at || 0) > at) { grava(FAV, p.fav || []); grava(PRE, p.pre || []); grava(AT, p.at); grava(DONO, uid); return true; }
      if (!p || (mesma && at > (p.at || 0))) await enviaPrefs();
      else if (!mesma) grava(DONO, uid);
    } catch (e) { }
    return false;
  }
  let bib = { aba: favs().length ? 'fav' : 'todos', tipo: '', classe: '', mana: '', ...ler(FIL, {}), q: '', criar: false };
  const guardaFiltro = () => grava(FIL, { aba: bib.aba, tipo: bib.tipo, classe: bib.classe, mana: bib.mana });
  const nomeTipo = e => { const n = tipoDe(e.k).n; return e.c === 'Talento' || e.c === 'Combate' ? n.split(' / ')[0] : n; };   /* talento e ação de combate não são ataque mágico */
  function cartaoEf(f, x) {
    const on = favs().includes(x.k);
    return `<div class="efc" data-k="${esc(x.k)}" data-g="${x.g || ''}" data-cl="${esc(x.c || '')}" data-el="${esc(x.el ?? '')}"${x.v ? ' data-v="1"' : ''} data-busca="${esc(x.busca || semAcento(x.n))}">
      <button ${x.attrs} style="--c:${x.cor}">${simbolo(x.n, x.el, x.ic)}<b>${esc(x.n)}</b><small>${esc(x.sub)}</small></button>
      <button class="fav${on ? ' on' : ''}" data-fav="${esc(x.k)}" aria-pressed="${on}" aria-label="${on ? 'Tirar dos favoritos' : 'Favoritar'} ${esc(x.n)}">★</button>${x.extra || ''}</div>`;
  }
  /* efeito criado na extensão: `solto` = ainda sem personagem */
  function cartaoCriado(f, bruto, solto) {
    const p = normaliza(bruto); if (!p) return null;
    return { k: 'p:' + p.id, attrs: `data-efp="${esc(p.id)}"`, cor: coresEfx(p.el, f.mana)[0], n: p.n, ic: caminhoEf(p, f.mana), sub: (solto ? 'Sem personagem · ' : 'Criado · ') + resumoCriado(p), g: 'criado', el: p.el || '', busca: 'criado ' + buscaCriado(p),
      extra: `<button class="efx-apaga" data-efpx="${esc(p.id)}" aria-label="Apagar ${esc(p.n)}">✕</button>${solto ? `<button class="efx-fica" data-efpde="${esc(p.id)}">Deixar só neste personagem</button>` : ''}` };
  }
  /* os criados deste personagem: os da extensão e os da ficha do app */
  const cartoesCriados = f => [...meus(f).map(p => cartaoCriado(f, p)).filter(Boolean),
    ...efcDe(f).map(p => p.mg ? { k: 'a:' + p.id, attrs: `data-efa="${esc(p.id)}"`, cor: coresEfx(p.el, f.mana)[0], n: p.n, ic: caminhoEf(p, f.mana), sub: 'Criada · ' + resumoCriado(p), g: 'magia', c: 'Magia', el: p.el || '', busca: 'magia criada ' + buscaCriado(p) } : ({ k: 'a:' + p.id, attrs: `data-efa="${esc(p.id)}"`, cor: coresEfx(p.el, f.mana)[0], n: p.n, ic: caminhoEf(p, f.mana), sub: 'Da ficha · ' + resumoCriado(p), g: 'ficha', el: p.el || '', busca: 'ficha app ' + buscaCriado(p) }))];
  let classesBib;
  const buscasBib = new Map();
  function buscaBib(e) {
    if (!buscasBib.has(e)) buscasBib.set(e, chave(e, e.c));
    return buscasBib.get(e);
  }
  function biblioteca(f) {
    const fv = favsDe(f), cor = el => coresEfx(el, f.mana)[0];
    const itens = [
      ...BIBLIOTECA.filter(e => conhecida(f, e.n)).map(e => ({ k: 'n:' + e.n, attrs: `data-efn="${esc(e.n)}"`, cor: cor(e.el), n: e.n, sub: (['Magia', 'Talento', 'Combate'].includes(e.c) ? '' : e.c + ' · ') + nomeTipo(e) + (e.cont ? ' · contínuo' : ''),
        g: e.c === 'Magia' ? 'magia' : e.c === 'Talento' ? 'talento' : e.c === 'Combate' ? 'combate' : 'classe', c: e.c, el: e.el || '', v: e.c === 'Magia' && !e.el, busca: buscaBib(e) })),
      ...[...TIPOS, ...TIPOS_CR].map(t => ({ k: 't:' + t.id, attrs: `data-eft="${t.id}"`, cor: cor(''), n: t.n, ic: caminhoEf({ k: t.id }, f.mana), sub: 'Genérico · ' + t.d, g: 'gen', el: '', busca: semAcento(t.n + ' generico ' + t.d) })),
      ...cartoesCriados(f), ...semDono().map(p => cartaoCriado(f, p, true)).filter(Boolean)
    ].sort((a, b) => fv.includes(b.k) - fv.includes(a.k));
    const classes = classesBib ??= [...new Set(BIBLIOTECA.filter(e => !['Magia', 'Talento', 'Combate'].includes(e.c)).map(e => e.c))];
    const elementos = [...new Set([...ELEMENTOS.map(e => e[0]), ...itens.map(x => x.el).filter(x => x && !/^dv/.test(x))])];
    const op = (v, t, atual) => `<option value="${esc(v)}" ${atual === v ? 'selected' : ''}>${esc(t)}</option>`;
    return `${bib.criar ? `<div class="efp">
        ${editorCriado(esc, f)}
        <div class="g2"><button class="btn o" data-a="efpcancela">Cancelar</button><button class="btn main" data-a="efpsalva">Salvar efeito</button></div>
      </div>` : '<button class="btn o lg" data-a="efpnovo">＋ Criar efeito</button>'}
      <div class="seg bib-abas"><button data-bab="fav" class="${bib.aba === 'fav' ? 'on' : ''}">★ Favoritos${fv.length ? ` <i>${fv.length}</i>` : ''}</button><button data-bab="todos" class="${bib.aba === 'todos' ? 'on' : ''}">Todos</button></div>
      <input class="busca" data-efb placeholder="Buscar efeito ou magia" value="${esc(bib.q)}">
      <div class="bib-fil">
        <label>Tipo<select data-bf="tipo">${[['', 'Tudo'], ['magia', 'Magias'], ['classe', 'Habilidades de classe'], ['talento', 'Talentos'], ['combate', 'Ações de combate'], ['gen', 'Genéricos'], ['criado', 'Criados por mim'], ['ficha', 'Da ficha do app']].map(([v, t]) => op(v, t, bib.tipo)).join('')}</select></label>
        <label>Classe<select data-bf="classe">${op('', 'Todas', bib.classe)}${classes.map(c => op(c, c, bib.classe)).join('')}</select></label>
        <label>Mana<select data-bf="mana">${op('', 'Todas', bib.mana)}${op('-', 'Cor do personagem', bib.mana)}${elementos.map(e => op(e, e, bib.mana)).join('')}</select></label>
      </div>
      <div class="efl bib"><div class="mgs">${itens.map(x => cartaoEf(f, x)).join('')}</div><p class="nt bib-vazio" hidden></p></div>
      <p class="nt">Um efeito criado junta o visual ao usar, a animação ou aura enquanto dura e os modificadores (CA, atributos, testes, PV…). O que você criar aqui é só deste personagem e fica também em Magias e Habilidades até você apagar no ✕; os da ficha são criados no app, em Efeitos e modificadores, com mais opções.</p>`;
  }
  /* efeitos criados no app (S.efc → f.app.efc) */
  const efcDe = f => (Array.isArray(f.app?.efc) ? f.app.efc : []).map(normaliza).filter(Boolean);
  function usaCriado(p) {
    const f1 = item && fichaDe(item);
    if (!p || !f1 || !podeEditar(item, f1, papel, eu)) return;
    if (p.alvo !== 'eu') return pedir(p.n, tokId, '', av ? MODAL : '', '', '', p);   // escolhe alvos ou área no mapa (conjurar.js)
    const u = usarCriado(p);
    return salva(g => {
      if (!podeEditar(item, g, papel, eu)) return;
      try { const r = u.mudar(g); if (u.efx) OBR.broadcast.sendMessage(EFX, { tok: tokId, ...u.efx, mana: g.mana }, { destination: 'ALL' });
        const x = anotacao(p, g); if (x) OBR.notification.show(x);
        return r; }
      catch (e) { OBR.notification.show(e.message, 'WARNING'); }
    }, u.texto);
  }
  function filtraBib() {
    const box = el.querySelector('.efl.bib'); if (!box) return;
    const fv = favs(), q = semAcento(bib.q.trim()), ws = q ? q.split(/\s+/) : [];
    let n = 0;
    for (const c of box.querySelectorAll('.efc')) {
      const ok = (bib.aba !== 'fav' || fv.includes(c.dataset.k)) && (!bib.tipo || c.dataset.g === bib.tipo) && (!bib.classe || c.dataset.cl === bib.classe)
        // Vários Elementos (data-v) aparece em todos os filtros de mana
        && (!bib.mana || (bib.mana === '-' ? !c.dataset.el : c.dataset.el === bib.mana || !!c.dataset.v)) && ws.every(w => c.dataset.busca.includes(w));
      c.hidden = !ok; if (ok) n++;
    }
    const v = box.querySelector('.bib-vazio');
    v.hidden = !!n; v.textContent = bib.aba === 'fav' && !fv.length ? 'Nenhum favorito ainda. Toque na ★ de um efeito em Todos.' : 'Nada com esses filtros.';
  }
  function avancado(f, pode) {
    const dis = pode ? '' : 'disabled', gm = papel === 'GM';
    const seg = gm || pode, ativas = (f.cond || []).filter(c => seg || !c.s);
    const aprendidas = pode ? doPers(f) : [], todosCr = pode ? cartoesCriados(f) : [], criados = todosCr.filter(x => x.g !== 'magia'), magCr = todosCr.filter(x => x.g === 'magia'), durando = (f.temporarios || []).filter(e => e.criado);
    const vs = vinc.filter(v => v.de === tokId || (v.para || []).includes(tokId));
    return `
      ${sec('rec', 'Barras e contadores', `
        <div class="lista">${(f.rec || []).map((r, i) => r.hab ? '' : `<div class="li" data-r="${r.id}"><input class="nm" data-rk="n" value="${esc(r.n)}" ${dis} placeholder="Nome"><input type="text" class="ajustavel" enterkeyhint="done" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" title="Valor, + para somar ou − para subtrair" data-rk="v" value="${r.v}" ${dis}><span>/</span><input type="text" class="ajustavel" enterkeyhint="done" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" title="Valor, + para somar ou − para subtrair" data-rk="m" value="${r.m}" ${dis}>${pode ? `<input type="color" data-rk="cor" value="${esc(r.cor || '#d8b25a')}" title="Cor"><button data-lado="${i}" class="lado" title="Lado da barra no token: ${r.lado === 'esq' ? 'esquerda (vida)' : 'direita (mana)'}">${r.lado === 'esq' ? 'Esq' : 'Dir'}</button><button data-mv="rec:${i}:-1" title="Subir">↑</button><button data-mv="rec:${i}:1" title="Descer">↓</button><button data-del="rec:${i}" title="Tirar">✕</button>` : ''}</div>`).join('')}
        ${(f.cont || []).map((c, i) => `<div class="li ct" data-c="${c.id}"><input class="nm" data-ck="n" value="${esc(c.n)}" ${dis} placeholder="Contador"><input type="text" class="ajustavel" enterkeyhint="done" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" title="Valor, + para somar ou − para subtrair" data-ck="v" value="${c.v}" ${dis}>${pode ? `<input type="color" data-ck="cor" value="${esc(corCont(c, i))}" title="Cor"><button data-tk="${i}" class="tg ${c.tk === false ? '' : 'on'}" title="Mostrar no token">◉</button><button data-mv="cont:${i}:-1" title="Subir">↑</button><button data-mv="cont:${i}:1" title="Descer">↓</button><button data-del="cont:${i}" title="Tirar">✕</button>` : ''}</div>`).join('')}</div>
        ${f.app && f.app.tot ? '' : `<div class="li ini-b"><span class="nm">Bônus de concentração</span><input type="text" autocomplete="off" data-num data-concb value="${esc(f.concB || 0)}" ${dis} title="Aparece ao lado da CD, para somar ao seu d20 no Teste de Concentração (nível de conjurador + atributo de conjuração + outros). Com a ficha do app, vem dela."></div>`}
        <div class="li ini-b"><span class="nm">Bônus de iniciativa</span><input type="text" autocomplete="off" data-num data-inib value="${esc(f.inib || 0)}" ${dis} title="Aparece embaixo do nome na iniciativa, para somar ao seu d20 (Destreza, Iniciativa Aprimorada +3…)"></div>
        ${pode ? `<div class="g2"><button class="btn o" data-a="novorec">＋ Barra</button><button class="btn o" data-a="novocont">＋ Contador</button></div>` : ''}
        <p class="nt">Barras (recursos de classe) aparecem em arcos finos por fora: do lado direito, junto da mana (Dir), ou do esquerdo, junto da vida (Esq); toque para trocar. Contadores ficam nos blocos do menu e, com ◉ ligado, em selos no alto do token.</p>`)}
      ${sec('efx', 'Magias e Habilidades', `
        ${botaoLamina(f,pode)}
        ${(f.efx || []).length + durando.length ? `<div class="lista">${durando.map(e => `<div class="li vl"><span>${simbolo(e.n, e.elemento, camEfx(e, f.mana))}${esc(e.n)} <small>${e.r ? e.r + ' rodada(s)' : e.descanso ? 'até o Descanso' : 'até tirar'}</small></span>${pode ? `<span class="ac"><button data-fim-mod="${esc(e.id)}" title="Tirar" aria-label="Tirar ${esc(e.n)}">✕</button></span>` : ''}</div>`).join('')}${(f.efx || []).map(e => `<div class="li vl"><span>${simbolo(e.n, e.el, camEfx(e, f.mana))}${esc(e.n)} <small>${Array.isArray(e.alvos)&&e.alvos.length?' → '+esc(e.alvos.map(id=>nomes.get(id)||'alvo').join(', '))+' · ':''}${esc(nomeTipo(e))}${e.r ? ' · ' + e.r + ' rodada(s)' : ''}</small></span>${pode ? `<span class="ac">${['Kettō','Presa Jurada'].includes(e.n)?'':`<button data-efr="${e.id}:-1">−</button><button data-efr="${e.id}:1">＋</button>`}<button data-eftira="${e.id}" title="Tirar">✕</button></span>` : ''}</div>`).join('')}</div>` : '<p class="nt">Nenhum efeito contínuo ativo.</p>'}
        ${pode ? (aprendidas.length || todosCr.length ? `<input class="busca" data-efb placeholder="Buscar magia ou habilidade" value="">
        <div class="efl">${criados.length ? `<h4>Criados para ${esc(item.name || 'este personagem')}</h4><div class="mgs">${criados.map(x => cartaoEf(f, x)).join('')}</div>` : ''}${GRUPOS.map(c => { const l = aprendidas.filter(e => e.c === c), cr = c === 'Magia' ? magCr : []; return l.length || cr.length ? `<h4>${c === 'Magia' ? 'Magias' : c === 'Talento' ? 'Talentos' : c}</h4><div class="mgs">${l.map(e => cartaoEf(f, { k: 'n:' + e.n, attrs: `data-efn="${esc(e.n)}"`, cor: coresEfx(e.el, f.mana)[0], el: e.el || '', n: e.n, sub: nomeTipo(e) + (e.cont ? ' · contínuo' : ''), busca: chave(e, c) })).join('')}${cr.map(x => cartaoEf(f, x)).join('')}</div>` : ''; }).join('')}</div>`
          : `<p class="nt">${f.app ? 'A ficha do app não tem magias nem habilidades com efeito.' : 'Sem ficha do app vinculada: as magias e habilidades do personagem aparecem aqui depois de vincular (Ficha do app).'} A lista completa fica em Efeitos e modificadores.</p>`)
        + `<p class="nt">Instantâneos tocam uma vez para toda a mesa. Contínuos se acumulam nos alvos ou áreas e contam na Próxima rodada se tiverem rodadas. Rodadas dos contínuos (vazio usa a duração da habilidade): <input type="text" autocomplete="off" data-num min="0" data-efrod value="${esc(f.efxR ?? '')}" placeholder="—" style="width:56px">. Só visual: as regras são as do livro.</p>` : ''}`, (f.efx || []).length + durando.length ? ` <small>${(f.efx || []).length + durando.length}</small>` : '')}
      ${pode ? sec('rap', 'Barra rápida', rapidaSec(f, aprendidas), rapidaDe(f, presets()).length ? ` <small>${rapidaDe(f, presets()).length}</small>` : '') : ''}
      ${pode ? sec('mods', 'Efeitos e modificadores', painelMod(f, esc, biblioteca(f)), (f.temporarios || []).length ? ` <small>${f.temporarios.length}</small>` : '') : ''}
      ${f.app && (f.app.cls || disponiveis(f).length) ? sec('hab', 'Habilidades com usos', habSec(f, pode), habGerais(f).length ? ` <small>${habGerais(f).length}</small>` : '') : ''}
      ${sec('cond', 'Condições', `
        ${f.poeira?'<p class="nt">Cego · Fissura. A cegueira da poeira termina ao sair da linha ou quando a magia acaba.</p>':''}
        ${ativas.length ? `<div class="clis">${ativas.map(c => { const d = condDe(c.id);
          if(c.auto)return `<div class="cli" data-auto="cego">${simbolo('Cego', '', 'cond/cego')}<div class="cin"><b>Cego · Fissura</b><small>${esc(d.d)}</small></div></div>`;
          return `<div class="cli"  data-cid="${c.id}" style="--c:${d.tom}">
          ${simbolo(d.n, '', 'cond/' + d.id)}<div class="cin"><b>${esc(d.n)}${c.s ? ' <small>· só o mestre vê</small>' : ''}</b><small>${esc(d.d)}</small>
          <div class="cct"><span>Rodadas</span><span class="st">${pode ? '<button data-cr="-1">−</button>' : ''}<input type="text" autocomplete="off" data-num data-ck2="r" value="${c.r || 0}" ${dis}>${pode ? '<button data-cr="1">＋</button>' : ''}</span>
          ${d.v ? `<span>Valor</span><span class="st">${pode ? '<button data-cvv="-1">−</button>' : ''}<input type="text" autocomplete="off" data-num data-ck2="v" value="${c.v || 0}" ${dis}>${pode ? '<button data-cvv="1">＋</button>' : ''}</span>` : ''}</div>
          <input class="co" data-ck2="o" value="${esc(c.o)}" placeholder="Origem (quem ou o que causou)" ${dis}>
          ${gm ? `<label class="cs"><input type="checkbox" data-ck2="s" ${c.s ? 'checked' : ''}> Só o mestre vê</label>` : ''}</div>
          ${pode ? `<button class="tira" data-ctira="${c.id}" title="Tirar ${esc(d.n)}">✕</button>` : ''}</div>`; }).join('')}</div>` : pode ? '' : '<p class="nt">Nenhuma condição.</p>'}
        ${pode ? `<div class="cgrid">${CONDICOES.map(c => gradeCond(f, c)).join('')}</div>` : ''}
        <p class="nt">Rodadas 0 = sem duração. O mestre conta as rodadas no botão da extensão › Mestre › Próxima rodada. ${NAO_ACUMULA}</p>`)}
      ${vs.length ? sec('vinc', 'Vínculos', `<div class="lista">${vs.map(v => `<div class="li vl"><span>${esc(acaoDe(v.tipo).n)}: ${esc(nomes.get(v.de) || '?')} → ${esc((v.para || []).map(p => nomes.get(p) || '?').join(', '))}</span>${pode || gm ? `<button data-vtira="${v.id}" title="Desfazer">✕</button>` : ''}</div>`).join('')}</div>`) : ''}
      ${secoesClasse(f, pode)}
      ${mostraSurto(f) ? sec('surto', 'Surto Elemental', `
        <p class="nt">${f.surto ? `<b>Ativo</b>${f.surto.r ? ` · ${f.surto.r} rodada(s)` : ''} · ${esc(elSurto(f).join(' + ') || 'sem elemento')}` : 'Desligado.'} Livro: Ação Padrão, dura 3 + mod. de Inteligência rodadas; +2 em Jogadas de Ataque Mágico e +1 na CD das magias.</p>
        <div class="chips">${Object.keys(AURA_EL).map(n => `<button data-sel="${esc(n)}" class="${elSurto(f).includes(n) ? 'on' : ''}" style="--c:${(ELEMENTOS.find(e => e[0] === n) || [, '#999'])[1]}" ${dis}><i></i>${esc(n)}</button>`).join('')}</div>
        <p class="nt">Até 2 elementos na aura (sem escolha: a mana do personagem).</p>
        ${pode ? `${campoRodadas(f, habDe('surto'), pode, true)}
        ${disponiveis(f).some(h => h.id === 'surto') ? '<p class="nt">Entrar consome 1 uso e recupera até ' + Math.max(0, mods(f).int + Math.floor(niveis(f).elementar / 2)) + ' PM. Ajuste os usos em Habilidades com usos.</p>' : ''}
        <div>
        <button class="btn ${f.surto ? 'o' : 'main'}" data-a="surto">${f.surto ? 'Encerrar Surto' : 'Entrar em Surto'}</button></div>` : ''}
        ${f.app && disponiveis(f).some(h => h.c === 'Elementar' && h.id !== 'surto') ? `<div class="cl-extra"><h4>Elementar</h4>${habSec(f, pode, disponiveis(f).filter(h => h.c === 'Elementar' && h.id !== 'surto'), false)}</div>` : ''}`, f.surto ? ' <small>ativo</small>' : '') : ''}
      ${sec('voo', 'Voo e altitude', `
        ${f.asasR>0?`<p class="nt">Asas Demoníacas · 9 m de voo · ${num(f.asasR)} rodada(s) restantes</p>`:''}
        <label class="lin"><span>Efeito de voo</span><select data-voo-estilo ${f.asasR>0?'disabled':dis}>${estilosVoo.map(n=>`<option ${estiloVoo(f)===n?'selected':''}>${n}</option>`).join('')}</select></label>
        <label class="lin"><span>Altitude (m)</span><input type="text" autocomplete="off" data-num min="0" step="1.5" data-altura value="${altura(f)*1.5}" ${dis}></label>
        <div class="g2"><button class="btn o" data-voo="-1" ${altura(f)?dis:'disabled'}>Descer 1,5 m</button>
        <button class="btn main" data-voo="1" ${dis}>Subir 1,5 m</button></div>
        <p class="nt">Cada 1,5 m de subida custa 3 m de movimento. A altitude é arredondada para o quadrado mais próximo.</p>
        ${altura(f)?`<button class="btn o lg" data-voo="0" ${dis}>Pousar</button>`:''}
        ${f.asasR>0?`<small>Pousar mantém as asas até o fim do minuto. Desativar encerra as asas agora, sem devolver o uso.</small><button class="btn lg" data-a="desativarasas" ${dis}>Desativar Asas Demoníacas</button>`:altura(f)||f.vooAtivo?`<button class="btn lg" data-a="desativarvoo" ${dis}>Desativar voo</button>`:''}
      `, ' · '+(altura(f)?metrosVoo(altura(f)):'No chão'))}
      ${sec('mana', 'Mana primordial e afinidades', `<div class="chips">${ELEMENTOS.map(([n, c]) => `<button data-mana="${esc(n)}" class="${f.mana.includes(n) ? 'on' : ''}" style="--c:${c}" ${dis}><i></i>${esc(n)}${f.mana[0] === n ? ' ★' : ''}</button>`).join('')}</div><p class="nt">A primeira marcada (★) é a mana primordial.</p>`)}
      ${sec('app', 'Ficha do app', `${f.app ? `<p class="nt"><b>${esc(f.app.n)}</b>${f.app.cls ? ' · ' + esc(f.app.cls) : ''}${f.app.raca ? ' · ' + esc(f.app.raca) : ''}<br>${f.app.uid ? 'Vinculado à conta do app: PV, PM, condições e contadores vão e voltam.' : 'Importado do app (sem sincronizar).'}</p>` : '<p class="nt">Traga o personagem da ficha de Almas Impuras: pelo código de compartilhar, pelo .json ou pela conta do app (sincroniza).</p>'}
        <button class="btn ${f.app ? 'o' : 'main'} lg" data-a="appf">${f.app ? 'Ficha do app…' : 'Importar da ficha do app'}</button>`, f.app ? ' <small>' + (f.app.uid ? 'vinculada' : 'importada') + '</small>' : '')}
      ${gm ? sec('perm', 'Mestre: quem edita e o que os jogadores veem', `
        <label class="lin"><span>CA para os jogadores</span><select data-cav>${[['', 'Regra da sala (' + (((f.jog.length ? sala.caJog : sala.caNpc) === 'esconde') ? 'escondida' : 'à mostra') + ')'], ['mostra', 'À mostra'], ['esconde', 'Escondida']].map(([k, n]) => `<option value="${k}" ${(f.caV || '') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="lin"><span>Os jogadores veem</span><select data-vis>${[['', 'Regra da sala (' + ({ tudo: 'tudo', pct: 'só %', barra: 'só a barra', nada: 'nada' }[(f.jog.length ? sala.jogador : sala.npc)]) + ')'], ['tudo', 'Barras e números'], ['pct', 'Só a porcentagem'], ['barra', 'Só a barra'], ['nada', 'Nada (escondido)']].map(([k, n]) => `<option value="${k}" ${f.vis === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <div class="jog">${jogadores.length ? jogadores.map(p => `<label><input type="checkbox" data-jog="${esc(p.id)}" ${f.jog.includes(p.id) ? 'checked' : ''}><i style="background:${esc(p.color)}"></i>${esc(p.name)}</label>`).join('') : '<p class="nt">Nenhum jogador na sala agora.</p>'}</div>
        <p class="nt">Marque quem pode editar este personagem. Quem criou o token também pode.</p>`) : ''}
      ${historico(f, pode)}`;
  }

  // Um gasto comum não muda botões, permissões, condições ou habilidades.
  // Se o estado de morte mudou ou outra parte da ficha mudou, refazer o painel.
  // Os objetos recebidos do SDK são retratos do evento. Reutilizar a comparação
  // anterior sem prolongar a vida desses objetos nem registrar dados na ficha.
  const estruturas=new WeakMap(),assinaturas=new WeakMap();
  function estrutura(t) {
    if(estruturas.has(t))return estruturas.get(t);
    const {pv,pvm,pvt,pm,pmm,hist,app,rec,...resto}=fichaDe(t);
    const {at,sinc,...dados}=app||{};
    const barras=(rec||[]).map(r=>{
      if(r.hab)return r;
      const {v,m,...config}=r;
      return config;
    });
    const chave=JSON.stringify([t.id,t.name,t.visible,t.createdUserId,resto,barras,app && dados]);
    estruturas.set(t,chave);
    return chave;
  }
  function atualizarVitais(antes, novo) {
    if (!antes || !novo || estrutura(antes)!==estrutura(novo)) return false;
    const f=fichaDe(novo), a=fichaDe(antes);
    if (!podeEditar(novo,f,papel,eu) || naMorte(a)!==naMorte(f)) return false;
    if (!av) {
      if (!el.querySelector('.bls .pv input')) return false;
      for (const k of ['pv','pvm','pvt','pm','pmm']) {
        if (a[k]===f[k]) continue;
        const campo=el.querySelector('[data-k="'+k+'"]');
        if (campo) campo.defaultValue=campo.value=String(f[k]);
      }
      for (const k of ['pv','pm']) {
        const barra=el.querySelector('.bl.'+k+' .mi i');
        if (barra) { barra.style.width=pct(f[k],f[k+'m'])+'%'; barra.closest('.bl').dataset.p=pct(f[k],f[k+'m'])/100; }
      }
      Orbes.monta(el, novo.id);
    }
    for(const [i,r] of (f.rec||[]).entries()){
      if(r.hab||(a.rec[i].v===r.v&&a.rec[i].m===r.m))continue;
      // Tanto os campos rápidos quanto os de Mais › Barras e contadores.
      for(const linha of el.querySelectorAll('[data-r]')){
        if(linha.dataset.r!==String(r.id))continue;
        for(const k of ['v','m']){
          const campo=linha.querySelector('[data-rk="'+k+'"]');
          if(campo)campo.defaultValue=campo.value=String(r[k]);
        }
        const barra=linha.querySelector('.mi i');
        if(barra)barra.style.width=pct(r.v,r.m)+'%';
      }
    }
    const saldo=el.querySelector('[data-md-pv]');
    if(saldo)saldo.textContent=f.pv+'/'+f.pvm;
    const h=el.querySelector('details[data-sec=hist]');
    if (h && JSON.stringify(a.hist)!==JSON.stringify(f.hist)) {
      abertos.hist=h.open;
      h.outerHTML=historico(f,true);
    }
    ultimoCorpo=null;
    return true;
  }

  let ultimoCorpo;
  /* a janela nunca passa da altura da tela (celular deitado): sem a segunda barra de rolagem do Owlbear */
  async function janela(o) {
    let h = o.height;
    try { const vh = await OBR.viewport.getHeight(); if (vh > 0) h = Math.max(240, Math.min(h, Math.round(vh - 16))); } catch (e) { }
    return OBR.modal.open({ ...o, height: h });
  }

  /* janela Mais: atalhos fixos no alto, na ordem das ações mais usadas na mesa; abrir uma seção fecha as outras */
  const ATALHOS = [['app0', 'Ficha do app'], ['rec', 'Barras'], ['efx', 'Magias'], ['hab', 'Habilidades'], ['cond', 'Condições'], ['vinc', 'Vínculos'],
    ['surto', 'Surto'], ...CLASSES.map(c => ['cl-' + c[1], c[3]]), ['voo', 'Voo'], ['mana', 'Mana'], ['mods', 'Efeitos'], ['rap', 'Barra rápida'],
    ['app', 'Ficha do app'], ['perm', 'Mestre'], ['hist', 'Histórico']];
  /* ordem pedida pelo autor (0.21.0); Ficha do app vem primeiro enquanto o token não está vinculado */
  const ORDEM = ['rec', 'efx', 'hab', 'cond', 'vinc', 'surto', ...CLASSES.map(c => 'cl-' + c[1]), 'voo', 'mana', 'mods', 'rap', 'app', 'perm', 'hist'];
  function ordena(f) {
    const ds = [...el.querySelectorAll(':scope > details[data-sec]')];
    const pos = d => d.dataset.sec === 'app' && !f.app ? -1 : (i => i < 0 ? ORDEM.length : i)(ORDEM.indexOf(d.dataset.sec));
    ds.sort((a, b) => pos(a) - pos(b)).forEach(d => el.appendChild(d));
  }
  function atalhos(html, f) {
    const n = { efx: (f.efx || []).length + (f.temporarios || []).filter(e => e.criado).length, cond: (f.cond || []).length };
    return `<div class="atalhos-w"><button class="atseta" data-as="-1" aria-label="Atalhos anteriores" hidden>‹</button><nav class="atalhos" aria-label="Ir para a seção">${ATALHOS.map(([id, t]) => id === 'app0' ? (f.app ? null : ['app', t]) : id === 'app' && !f.app ? null : [id, t]).filter(x => x && html.includes(`data-sec="${x[0]}"`))
      .map(([id, t]) => `<button data-ir="${id}" class="${abertos[id] ? 'on' : ''}">${t}${n[id] ? `<i>${n[id]}</i>` : ''}</button>`).join('')}</nav><button class="atseta dir" data-as="1" aria-label="Próximos atalhos" hidden>›</button></div>`;
  }
  const suave = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  /* PC: a barra de atalhos anda com a roda do mouse, arrastando com o mouse ou pelas setas ‹ › */
  function setasAtalhos() {
    const n = el.querySelector('.atalhos'); if (!n) return;
    const [a, b] = el.querySelectorAll('.atseta');
    a.hidden = n.scrollLeft <= 2; b.hidden = n.scrollLeft + n.clientWidth >= n.scrollWidth - 2;
  }
  el.addEventListener('scroll', e => { if (e.target.classList?.contains('atalhos')) setasAtalhos(); }, true);
  el.addEventListener('wheel', e => {
    const n = e.target.closest?.('.atalhos'); if (!n || n.scrollWidth <= n.clientWidth) return;
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (!d) return;
    e.preventDefault(); n.scrollLeft += d * (e.deltaMode === 1 ? 32 : 1);
  }, { passive: false });
  let arraste = null, arrastou = false;
  el.addEventListener('pointerdown', e => {
    const n = e.target.closest?.('.atalhos');
    if (n && e.pointerType === 'mouse' && e.button === 0) { arraste = { n, x: e.clientX, l: n.scrollLeft }; arrastou = false; }
  });
  addEventListener('pointermove', e => {
    if (!arraste) return;
    const dx = e.clientX - arraste.x;
    if (Math.abs(dx) > 4) { arrastou = true; arraste.n.classList.add('arrastando'); }
    if (arrastou) arraste.n.scrollLeft = arraste.l - dx;
  });
  addEventListener('pointerup', () => { if (arraste) arraste.n.classList.remove('arrastando'); arraste = null; });
  // soltar depois de arrastar não conta como toque no atalho
  el.addEventListener('click', async e => { if (arrastou && e.target.closest?.('.atalhos')) { e.stopPropagation(); e.preventDefault(); arrastou = false; } }, true);
  function abreSec(id) {
    const d = el.querySelector(`details[data-sec="${id}"]`);
    if (!d) return;
    if (d.open) d.scrollIntoView({ block: 'start', behavior: suave() });
    else d.open = true;   // o toggle fecha as outras e rola
  }

  function desenha() {
    // O editor é local. Conservar os próprios campos ao atualizar o restante
    // da ficha, inclusive quando o teclado do celular perde o foco.
    const editor = bib.criar && el.querySelector('.efp');
    const foco = editor && editor.contains(document.activeElement) ? document.activeElement : null;
    desenhaFicha();
    if (!editor) return;
    const novo = el.querySelector('.efp');
    if (!novo || novo === editor) return;
    novo.replaceWith(editor);
    foco?.focus({ preventScroll: true });
  }

  function desenhaFicha() {
    if (!item) {
      el.innerHTML = `<div class="vazio"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="28" cy="28" r="21"/><circle cx="28" cy="22" r="6.500"/><path d="M15.500 41c1.500-7 6-10.500 12.500-10.500S39 34 40.500 41"/><path class="ch" d="M39 38l19 7.500-8 3.500-3.500 8z"/></svg><p>${tokId ? 'Este token ainda não tem ficha de Almas Impuras.' : 'Selecione um token na mesa para ver a ficha.'}</p>
        ${tokId && !av ? `<button class="btn main" data-a="ativar">Ativar ficha</button>` : ''}</div>`;
      return;
    }
    const base=fichaDe(item), pode=podeEditar(item,base,papel,eu), v=visao(item,base,papel,sala);
    const f=comPoeira(base,naPoeira(item,dpi,mapa),pode||papel==='GM');
    if (!pode && v === 'nada') { el.innerHTML = `<div class="vazio"><p>O mestre escondeu os dados deste personagem.</p></div>`; return; }
    /* saldos das habilidades: cria/ajusta pelo nível (uma vez por mudança, sem histórico) */
    if (pode) { const n = sincHab(f); if (n) { const sg = tokId + JSON.stringify(n.map(r => [r.hab, r.m])); if (sg !== ultHab) { ultHab = sg; setTimeout(() => salva(g => { const x = sincHab(g); if (x) g.rec = x; }, ''), 0); } } }
    const so = !pode && (v === 'pct' || v === 'barra') ? v : false, aviso = `<p class="nt">Você vê só ${so === 'barra' ? 'as barras' : 'a porcentagem'} deste personagem.</p>`;
    const mana = f.mana.length ? `<span class="mn">${f.mana.map(m => `<i style="--c:${(ELEMENTOS.find(e => e[0] === m) || [, '#999'])[1]}" title="${esc(m)}"></i>`).join('')}</span>` : '';
    const topo = `<header class="tk"><h1>${esc(item.name || 'Personagem')}</h1>${mana}${av ? '<button class="fecha" data-a="fechar" aria-label="Fechar">✕</button>' : ''}</header>`;
    if (av) {
      const corpo = so ? aviso : avancado(f, pode);
      el.innerHTML = `<div class="avtopo">${topo}${so ? '' : atalhos(corpo, f)}</div>` + corpo;
      ordena(f);
      setasAtalhos();
      filtraBib();
      const alto = el.querySelector('.avtopo');
      if (alto) el.style.setProperty('--topo', alto.offsetHeight + 8 + 'px');
      return;
    }
    if (doToken !== item.id) aberto = '';   // outro token: fecha o cartão
    const sec = papel === 'GM' || pode;
    const desafios=pode?duelosVisiveis(itensCena):'';
    const corpo = topo + desafios + blocos(f, pode, so) + (menu ? faixa(f, pode, sec) : '') + (so ? aviso : morte(f, pode) + concLinha(f, pode) + (menu ? botaoLamina(f,pode)+habLinha(f, pode)+rapidaLinha(f, pode) : '') + salvas(f, pode)) + (menu && pode && aberto === '+' ? htmlBandeja(f) : '');
    const antes = menu && doToken === item.id ? foto(el) : null; doToken = item.id;
    // A confirmação da conta não deve interromper um toque nem fechar o teclado.
    if (menu && pode && corpo === ultimoCorpo && el.querySelector('.bls')) return;
    ultimoCorpo = corpo;
    el.innerHTML = corpo + (menu || so ? '' : avancado(f, pode)); if (!menu) ordena(f); else { encosta(el); move(el, antes); }
    Orbes.monta(el, item.id);
  }

  el.addEventListener('toggle', e => {
    const d = e.target.closest && e.target.closest('details[data-sec]'); if (!d || !d.isConnected) return;
    // um redesenho recria a seção já aberta: nada mudou, não rola nem fecha as outras
    if (!!abertos[d.dataset.sec] === d.open) return;
    abertos[d.dataset.sec] = d.open;
    if (av && d.open) {
      for (const o of el.querySelectorAll('details[data-sec][open]')) if (o !== d) { o.open = false; abertos[o.dataset.sec] = false; }
      requestAnimationFrame(() => d.scrollIntoView({ block: 'start', behavior: suave() }));
    }
    for (const b of el.querySelectorAll('[data-ir]')) b.classList.toggle('on', !!abertos[b.dataset.ir]);
  }, true);
  /* o teclado do celular não cobre o campo: ao focar, o campo vai para o meio da área visível */
  el.addEventListener('focusin', e => {
    const t = e.target;
    if (!t.matches || !t.matches('input:not([type=checkbox]):not([type=color]):not([type=range]), textarea, select') || !matchMedia('(pointer:coarse)').matches) return;
    setTimeout(() => { if (document.activeElement === t) t.scrollIntoView({ block: 'center', behavior: suave() }); }, 320);
  });   /* tudo começa fechado (pedido do dono); só lembra enquanto a janela está aberta */
  function voo(fn,txt){
    if(!item || !podeEditar(item,fichaDe(item),papel,eu))return;
    return salva(f=>podeEditar(item,f,papel,eu)?fn(f):null,txt);
  }
  function executarMod(obter){
    try {
      const acao=obter();
      return salva(g=>{
        if(!podeEditar(item,g,papel,eu))return;
        try{return acao.mudar(g);} catch(e){OBR.notification.show(e.message,'WARNING');}
      },acao.texto);
    } catch(e){return OBR.notification.show(e.message,'WARNING');}
  }
  el.addEventListener('input', e => {
    if (e.target.hasAttribute('data-rapb')) { const ws = semAcento(e.target.value.trim()).split(/\s+/); for (const c of el.querySelectorAll('.rapa button')) c.hidden = !ws.every(w => c.dataset.busca.includes(w)); }
  });
  el.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b && menu && aberto && !e.target.closest('.at-p, .at-m')) { aberto = ''; return desenha(); }
    if (!b || b.disabled) return;
    if (b.dataset.ir) { abreSec(b.dataset.ir); b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: suave() }); return; }
    if (b.dataset.as) { const n = el.querySelector('.atalhos'); n.scrollBy({ left: Math.sign(+b.dataset.as) * n.clientWidth * .7, behavior: suave() }); return; }
    if (b.dataset.fav) {
      const k = b.dataset.fav, l = favs(), on = !l.includes(k);
      mudaPrefs(on ? [...l, k] : l.filter(x => x !== k));
      for (const x of el.querySelectorAll('[data-fav]')) if (x.dataset.fav === k) { x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }
      const ab = el.querySelector('[data-bab=fav]'); if (ab) { const n = favsDe(fichaDe(item)).length; ab.innerHTML = '★ Favoritos' + (n ? ` <i>${n}</i>` : ''); }
      return filtraBib();
    }
    if (b.dataset.bab) { bib.aba = b.dataset.bab; guardaFiltro(); el.querySelectorAll('[data-bab]').forEach(x => x.classList.toggle('on', x === b)); return filtraBib(); }
    if (['efpnovo','efpcancela'].includes(b.dataset.a)) { bib.criar = b.dataset.a === 'efpnovo'; desenha(); if (bib.criar && temTeclado()) el.querySelector('[data-efpn]')?.focus(); return; }
    if (b.hasAttribute('data-ce-mais')) { const box = el.querySelector('.ce-mods'); if (box && box.children.length < 8) { box.insertAdjacentHTML('beforeend', linhaMod(b.dataset.ceMais)); const l = box.lastElementChild; ajustaEditor(el, l.querySelector('[data-ce-k]')); if (temTeclado()) l.querySelector('input').focus({ preventScroll: true }); } return; }
    if (b.hasAttribute('data-ce-tira')) { b.closest('.ce-mod')?.remove(); return; }
    if (b.dataset.a === 'efpsalva') {
      let p;
      try { p = lerEditor(el.querySelector('.efp')); } catch (e) { el.querySelector('[data-efpn]')?.focus(); return OBR.notification.show(e.message, 'WARNING'); }
      Object.assign(bib, { q: '', classe: '', mana: '' });
      mudaPrefs(null, [...presets(), { ...p, de: donoDe(fichaDe(item), tokId, item?.name) }]); bib.criar = false; bib.aba = 'todos'; bib.tipo = 'criado'; guardaFiltro(); desenha();
      return OBR.notification.show('Efeito criado: ' + p.n, 'SUCCESS');
    }
    if (b.dataset.efa) { const f1 = item && fichaDe(item); return usaCriado(f1 && efcDe(f1).find(x => x.id === b.dataset.efa)); }
    if (b.dataset.efpde) {
      const de = donoDe(fichaDe(item), tokId, item?.name); mudaPrefs(null, presets().map(p => p.id === b.dataset.efpde && !p.de ? { ...p, de } : p)); return desenha();
    }
    if (b.dataset.efpx) {
      if (!b.dataset.cf) { b.dataset.cf = '1'; b.textContent = 'Apagar?'; b.classList.add('cf'); setTimeout(() => { if (b.isConnected) { delete b.dataset.cf; b.textContent = '✕'; b.classList.remove('cf'); } }, 3500); return; }
      const id = b.dataset.efpx; mudaPrefs(favs().filter(k => k !== 'p:' + id), presets().filter(p => p.id !== id)); return desenha();
    }
    if (b.dataset.efp) return usaCriado(normaliza(presets().find(x => x.id === b.dataset.efp)));
    const f0 = item && fichaDe(item);
    const a = b.dataset.a;
    if(a==='mods'&&podeEditar(item,f0,papel,eu))return janela({id:MODAL,url:pagina('painel.html?av='+encodeURIComponent(tokId)+'&sec=mods'),width:420,height:620});
    if(a==='rapida'&&podeEditar(item,f0,papel,eu))return janela({id:MODAL,url:pagina('painel.html?av='+encodeURIComponent(tokId)+'&sec=rap'),width:420,height:620});
    if((b.dataset.rapadd||b.dataset.raptira||b.dataset.rapmv)&&podeEditar(item,f0,papel,eu)){
      const {rapadd,raptira,rapmv}=b.dataset;
      el.querySelector('[data-rapb]')?.blur();   // com o foco na busca, a lista esperaria para se redesenhar
      return salva(f=>{
        const l=(f.rap||[]).slice(0,MAX_RAP), i=l.indexOf(rapmv);
        if(rapadd)return l.includes(rapadd)||l.length>=MAX_RAP?null:{rap:[...l,rapadd]};
        if(raptira)return {rap:l.filter(k=>k!==raptira)};
        if(i<1)return;
        [l[i-1],l[i]]=[l[i],l[i-1]];
        return {rap:l};
      },'');
    }
    if(b.hasAttribute('data-aplicar-rd')&&podeEditar(item,f0,papel,eu)){
      const valor=Number(el.querySelector('[data-fisico]').value);
      const magico=b.dataset.aplicarRd==='rdm';
      if(Number.isSafeInteger(valor)&&valor>0)return salva(g=>dano(g,Math.max(0,valor-(totais(g).v[magico?'rdm':'rd']||0))),`Dano ${magico?'mágico':'físico'} após RD`);
      return;
    }
    if(b.dataset.poder&&podeEditar(item,f0,papel,eu))return pedir(b.dataset.poder,tokId,'',av?MODAL:'');
    if(b.closest('.modificadores')&&!b.dataset.desc){
      if(!podeEditar(item,f0,papel,eu))return;
      return executarMod(()=>acaoMod(b,el));
    }
    if(a==='desativarvoo')return voo(f=>f.asasR>0?null:{alturaQ:0,vooAtivo:false},'Desativou voo');
    // como no fim do minuto: tira as asas e a altitude, sem devolver o uso
    if(a==='desativarasas')return voo(f=>f.asasR>0?{asasR:0,alturaQ:0,vooAtivo:false}:null,'Desativou as Asas Demoníacas');
    if (b.dataset.voo!=null) {
      const delta=Number(b.dataset.voo);
      return voo(f=>({alturaQ:delta?Math.max(0,altura(f)+delta):0,vooAtivo:!(f.asasR>0)&&(delta>0||!!altura(f)||!!f.vooAtivo)}),delta>0?'Subiu 1,5 m':delta<0?'Desceu 1,5 m':'Pousou');
    }
    if (a === 'ativar') return OBR.scene.items.updateItems([tokId], d => d.forEach(x => { x.metadata[META] = fichaNova(papel, OBR.player.id); })).catch(() => OBR.notification.show('Sem permissão para mudar este token.', 'ERROR'));
    if (b.dataset.at != null) { aberto = aberto === b.dataset.at ? '' : b.dataset.at; return desenha(); }
    if (a === 'bandeja') { aberto = aberto === '+' ? '' : '+'; return desenha(); }
    if (b.dataset.fimMod) return executarMod(() => acaoMod(b, el));   // ✕ do modificador na faixa e em Magias e Habilidades (o da seção própria é tratado acima)
    if (a === 'conds') { return janela({ id: MODAL, url: pagina('painel.html?av=' + encodeURIComponent(tokId) + '&sec=cond'), width: 420, height: 620 }); }
    if (b.dataset.cond) { const id = b.dataset.cond, on = (f0.cond || []).some(c => c.id === id); return salva(f => on ? tiraCond(f, id) : aplicaCond(f, id), (on ? 'Tirou ' : '') + condDe(id).n); }
    if (b.dataset.ctira) { const id = b.dataset.ctira; return salva(f => tiraCond(f, id), 'Tirou ' + condDe(id).n); }
    if (b.dataset.cr || b.dataset.cvv) { const id = b.closest('[data-cid]').dataset.cid, k = b.dataset.cr ? 'r' : 'v', d = num(b.dataset.cr || b.dataset.cvv);
      return salva(f => ({ cond: f.cond.map(c => c.id === id ? { ...c, [k]: Math.max(0, num(c[k]) + d) } : c) }), `${condDe(id).n}: ${k === 'r' ? 'rodadas' : 'valor'} ${d > 0 ? '+1' : '−1'}`); }
    if (b.dataset.vtira) return OBR.scene.getMetadata().then(m => OBR.scene.setMetadata({ [VINC]: (m[VINC] || []).filter(v => v.id !== b.dataset.vtira) }));
    if (a === 'avancado') return janela({ id: MODAL, url: pagina('painel.html?av=' + encodeURIComponent(tokId)), width: 420, height: 620 });
    if (a === 'fechar') return OBR.modal.close(MODAL);
    if (a === 'appf') return janela({ id: ID + '/app', url: pagina('app.html?tok=' + encodeURIComponent(tokId)), width: 440, height: 640 });
    if(b.dataset.mt&&!veMorte(f0,papel,sala))return;
    if (b.dataset.mt) { const [k, i] = b.dataset.mt.split(':'); return salva(f => { const m = { ...MORTE_PADRAO(), ...(f.morte || {}) }; m[k] = m[k] === +i + 1 ? +i : +i + 1; return { morte: m }; }, `Contra a morte: ${k === 's' ? 'sucessos' : 'falhas'}`); }
    if (a === 'concok') return fimConc(true);
    if (a === 'concfalha') return fimConc(false);
    if(b.dataset.kamae){
      if(!podeEditar(item,f0,papel,eu))return;
      const n=b.dataset.kamae,tok=tokId;
      let efeito;
      await salva(f=>{
        if(!disponiveis(f).some(h=>h.id==='kamae'))return;
        const r=adotar(f,n,novoId(),durDe(f,habDe('kamae')));
        if(r)efeito=postura(r);
        return r;
      },n);
      if(efeito)await OBR.broadcast.sendMessage(EFX,{...efeito,tok,mira:true},{destination:'ALL'});
      return;
    }
    // 0.21.3: com as asas ativas, o botão do menu desativa (como o botão de Voo e altitude)
    if (b.dataset.hu === 'asas-demoniacas' && f0 && f0.asasR > 0) return voo(f => f.asasR > 0 ? { asasR: 0, alturaQ: 0, vooAtivo: false } : null, 'Desativou as Asas Demoníacas');
    if (b.dataset.hu && escolhasDe(f0,b.dataset.hu)) {
      if(!podeEditar(item,f0,papel,eu))return;
      return janela({id:MODAL,url:pagina('painel.html?av='+encodeURIComponent(tokId)+'&sec=hab&grupo='+b.dataset.hu),width:420,height:620});
    }
    if (b.dataset.hu) { const h = habDe(b.dataset.hu), br = (f0.rec || []).find(r => r.hab === b.dataset.hu); return usaHab(b.dataset.hu, h && h.id === 'resil' ? Math.max(1, Math.min(passoResil(f0), num(br && br.v))) : 1); }
    if (b.dataset.hres) { const p = passoResil(f0); return salva(f => ({ rec: f.rec.map(r => r.hab === 'resil' ? { ...r, v: Math.min(num(r.m), num(r.v) + p) } : r) }), `Resiliência +${p} (atingido)`); }
    if (b.dataset.desc) return salva(f=>{
      let temporarios=f.temporarios.filter(e=>!e.descanso);
      const efx=(f.efx||[]).filter(e=>!e.descanso);
      const pv=Math.floor(nivelTotal(f)/2);
      if(f.app?.raca==='Anão'&&pv>0)temporarios=incluir(temporarios,{id:novoId(),n:'Gordura Anânica',fonte:'raca:anao',valores:{pvt:pv},descanso:true});
      return {rec:descansa(f),temporarios,...(efx.length!==(f.efx||[]).length?{efx}:{})};
    },'Descanso: usos de volta');
    if ((b.dataset.hon||b.dataset.hoff)&&gaiaDaFicha(f0))return;
    if (b.dataset.hon) { const id = b.dataset.hon; abertos.hab = true; return salva(f => { const g = { ...f, habOn: [...new Set([...(f.habOn || []), id])] }; return { habOn: g.habOn, rec: sincHab(g) || g.rec }; }, 'Habilidade: ' + (habDe(id) || {}).n); }
    if (b.dataset.hoff) { const id = b.dataset.hoff; return salva(f => { const g = { ...f, habOn: (f.habOn || []).filter(x => x !== id) }; return { habOn: g.habOn, rec: sincHab(g) || g.rec }; }, 'Tirou habilidade: ' + (habDe(id) || {}).n); }
    if (a === 'desfaz') return salva(f => { if(!permiteDesfazer(f))return; const h = desfaz(f); if (h) OBR.notification.show('Desfeito: ' + h.txt); }, '');
    if (a === 'novorec') { abertos.rec = true; return salva(f => ({ rec: [...f.rec, { id: novoId(), n: 'Recurso', v: 3, m: 3, cor: '#d8b25a' }] }), 'Nova barra'); }
    if (a === 'novocont') { abertos.rec = true; return salva(f => ({ cont: [...f.cont, { id: novoId(), n: 'Contador', v: 0, cor: corCont({}, f.cont.length), tk: true }] }), 'Novo contador'); }
    if (b.dataset.ca) return salva(f => ({ ca: num(f.ca) + num(b.dataset.ca) }), `CA ${num(b.dataset.ca) > 0 ? '+1' : '−1'}`);
    if (b.dataset.cv) { const id = b.closest('[data-c]').dataset.c, d = num(b.dataset.cv); return salva(f => ({ cont: f.cont.map(c => c.id === id ? { ...c, v: num(c.v) + d } : c) }), `${((f0.cont || []).find(c => c.id === id) || {}).n || 'Contador'} ${d > 0 ? '+1' : '−1'}`); }
    if (b.dataset.lado) { const i = +b.dataset.lado; return salva(f => ({ rec: f.rec.map((r, j) => j === i ? { ...r, lado: r.lado === 'esq' ? 'dir' : 'esq' } : r) }), `${(f0.rec[i] || {}).n || 'Barra'}: ${(f0.rec[i] || {}).lado === 'esq' ? 'direita' : 'esquerda'}`); }
    if (b.dataset.tk) { const i = +b.dataset.tk; return salva(f => ({ cont: f.cont.map((c, j) => j === i ? { ...c, tk: c.tk === false } : c) }), 'Contador no token'); }
    if (b.dataset.mv) { const [k, i, d] = b.dataset.mv.split(':'), a2 = +i; return salva(f => { const l = [...f[k]]; let b2 = a2 + +d; while (k === 'rec' && l[b2]?.hab) b2 += +d; if (b2 < 0 || b2 >= l.length) return; [l[a2], l[b2]] = [l[b2], l[a2]]; return { [k]: l }; }, 'Ordem mudou'); }
    if (b.dataset.del) { const [k, i] = b.dataset.del.split(':'); return salva(f => ({ [k]: f[k].filter((_, j) => j !== +i) }), 'Tirou ' + ((f0[k][+i] || {}).n || 'item')); }
    if(b.dataset.duplicata)return salva(f=>gastarDuplicata(f,b.dataset.duplicata),'Duplicata atingida');
    if(b.dataset.guia){const [id,alvo]=b.dataset.guia.split(':');return salva(f=>gastarGuia(f,id,alvo),'Sombra Guia: dado usado');}
    if(b.dataset.kduelo){
      const n='Kata '+b.dataset.kduelo;
      return salva(f=>{
        const e=duelo(f);if(!e||e.kata||!KATAS.some(k=>'Kata '+k[0]===n))return;
        OBR.broadcast.sendMessage(EFX,{tok:tokId,k:'transf',el:'Neutro',n,mana:f.mana},{destination:'ALL'}).catch(()=>{});
        return {efx:[...f.efx.map(x=>x===e?{...x,kata:1}:x),{id:novoId(),n,k:'transf',el:'Neutro',r:durDe(f,habDe('sento')),hab:'kata-duelo',contra:e.alvos}]};
      },n+' no duelo');
    }
    if(b.dataset.lamina&&podeEditar(item,f0,papel,eu)){
      if(dancaAtiva(f0)?.id===b.dataset.lamina)return pedir(DANCA,tokId,'',av?MODAL:'',b.dataset.lamina);
      return;
    }
    if (a === 'efxs') { return janela({ id: MODAL, url: pagina('painel.html?av=' + encodeURIComponent(tokId) + '&sec=efx'), width: 420, height: 620 }); }
    if (b.dataset.efn || b.dataset.eft) {
      const e = b.dataset.efn ? efeitoDe(b.dataset.efn) : { n: '', k: b.dataset.eft, el: '', cont: false };
      if (!e) return;
      if(b.dataset.efn) {
        if(!conhecida(f0,e.n)||!podeEditar(item,f0,papel,eu))return;
        const grupo=grupoDe(e.n);
        if(grupo && f0.app && !f0.app.monstro){
          if(!disponiveis(f0).some(h=>h.id===grupo))return;
          if(!f0.rec.some(r=>r.hab===grupo&&r.v>=custoEscolha(e.n)))return OBR.notification.show('Usos insuficientes.','WARNING');
          return pedir(e.n,tokId,grupo,av?MODAL:'');
        }
        if(e.k.startsWith('dv-')&&divDe(f0)[1]===e.n&&disponiveis(f0).some(h=>h.id==='pal-divina'))return usaHab('pal-divina');

        const liga=disponiveis(f0).find(h=>h.tog&&h.n===e.n&&h.c==='Talento');
        if(liga)return usaHab(liga.id);
        if(e.n==='Postura Defensiva'&&disponiveis(f0).some(h=>h.id==='postura'))return usaHab('postura');
        const h=disponiveis(f0).find(h=>!h.tog&&h.n===e.n);
        if(h && !['ketto','presa','flechas-runicas','dobras','grito','estrategista','kiai','gaia-espinho'].includes(h.id))return usaHab(h.id);
        return pedir(e.n,tokId,h?.id||'',av?MODAL:'');
      }
      return OBR.broadcast.sendMessage(EFX, { tok: tokId, k: e.k, el: e.el, n: e.n || nomeTipo(e), mana: f0.mana, criado: true }, { destination: 'ALL' });
    }
    if (b.dataset.eftira) { const id = b.dataset.eftira;
      /* Prancha Telúrica: o ✕ abre a Conjuração para arremessar a placa (cancelar a estilhaça) */
      if ((f0.efx || []).some(x => x.id === id && x.n === 'Prancha Telúrica') && podeEditar(item, f0, papel, eu)) return pedir('Prancha Telúrica', tokId, '', av ? MODAL : '', '', id);
      return salva(f => ({ efx: (f.efx || []).filter(x => x.id !== id) }), 'Tirou efeito'); }
    if (b.dataset.efr) { const [id, d] = b.dataset.efr.split(':'); return salva(f => ({ efx: (f.efx || []).map(x => x.id === id && !['Kettō','Presa Jurada'].includes(x.n) ? { ...x, r: Math.max(0, num(x.r) + +d) } : x) }), 'Rodadas do efeito'); }
    if (b.dataset.dauto) return mudaDuracao(b.dataset.dauto, 0);
    if (b.dataset.mauto && podeEditar(item, f0, papel, eu)) {
      const id = b.dataset.mauto;
      return salva(f => ({ rec: f.rec.map(r => r.hab === id ? limiteAuto(f, r) : r) }), 'Total automático · ' + habDe(id).n);
    }
    if (a === 'predileto') { if (!podeEditar(item, f0, papel, eu)) return; return salva(f => ({ predileto: !f.predileto }), f0.predileto ? 'Saiu do terreno predileto' : 'Em terreno predileto (Exímio Explorador)'); }
    if (a === 'surto') {
      if (!podeEditar(item, f0, papel, eu)) return;
      if (f0.surto) return salva(tiraSurto, 'Encerrou o Surto Elemental');
      if (disponiveis(f0).some(h => h.id === 'surto')) return usaHab('surto');
      return salva(f => ligaSurto(f, f.surtoEl, f.app ? durDe(f, habDe('surto')) : num(f.surtoR)), 'Entrou em Surto Elemental');
    }
    if (b.dataset.sel) { const m = b.dataset.sel; return salva(f => { const l = elSurto(f), n = l.includes(m) ? l.filter(x => x !== m) : [...l, m].slice(-2); return f.surto ? { surtoEl: n, surto: { ...f.surto, el: n } } : { surtoEl: n }; }, 'Surto: ' + m); }
    if (b.dataset.mana) { const m = b.dataset.mana; return salva(f => ({ mana: f.mana.includes(m) ? f.mana.filter(x => x !== m) : [...f.mana, m] }), 'Mana: ' + m); }
  });
  el.addEventListener('input', e => {
    const t = e.target; if (t.dataset.efb == null) return;
    const caixa = t.closest('.sec') || el;
    if (caixa.querySelector('.efl.bib')) { bib.q = t.value; return filtraBib(); }
    const q = semAcento(t.value.trim());
    caixa.querySelectorAll('.efl .efc').forEach(b => { b.hidden = !!q && !q.split(/\s+/).every(w => b.dataset.busca.includes(w)); });
    caixa.querySelectorAll('.efl h4').forEach(h => { const g = h.nextElementSibling; h.hidden = g && ![...g.children].some(b => !b.hidden); });
  });
  el.addEventListener('change',e=>{
    if(e.target.dataset.bf){bib[e.target.dataset.bf]=e.target.value;guardaFiltro();return filtraBib();}
    const {mdAnimar,mdElementoAtivo}=e.target.dataset;
    if((mdAnimar||mdElementoAtivo)&&podeEditar(item,fichaDe(item),papel,eu)){
      const id=mdAnimar||mdElementoAtivo,k=e.target.value,campo=mdAnimar?'visualMod':'elementoMod';
      return salva(f=>{
        if(!efeitos(f).some(x=>x.id===id))return;
        const dados={...f[campo]};
        if(k==='padrao')delete dados[id];else dados[id]=k;
        return {[campo]:dados};
      },mdAnimar?'Animação do modificador':'Elemento do modificador');
    }
    if(e.target.hasAttribute('data-arma-mod')&&podeEditar(item,fichaDe(item),papel,eu)){
      const armaMod=+e.target.value;
      return salva(()=>({armaMod}),'Escolheu a arma tocada');
    }
    if(e.target.matches('[data-ce-un],[data-ce-aura],[data-ce-gs],[data-ce-alvo],[data-ce-arf],[data-ce-sv],[data-ce-anim],[data-ce-k]'))ajustaEditor(el,e.target);
    if(e.target.hasAttribute('data-md-un'))el.querySelector('[data-md-dur]').disabled=e.target.value==='descanso';
  });
  editarBarras(el, (t, calcular, texto) => {
    if (!item || !podeEditar(item, fichaDe(item), papel, eu)) return;
    const k = t.dataset.k;
    const positivo = v => Math.max(0, calcular(v));
    if (k) {
      const rotulo = {pv:'PV',pvm:'PV máx.',pvt:'PV temp.',pm:'PM',pmm:'PM máx.',ca:'CA'}[k];
      // tirar do PV (-5) gasta primeiro o PV temp., como o dano da ficha do app
      if (k === 'pv' && /^[−-]/.test(texto)) return salva(f => dano(f, -calcular(0)), 'PV ' + texto);
      return salva(f => {
        const v = positivo(f[k]), r = { [k]:v };
        if (k === 'pv') {
          r.pv = Math.min(v, f.pvm);
          if (r.pv > 0 && f.morte) r.morte = null;
        }
        if (k === 'pm') r.pm = Math.min(v, f.pmm);
        if (k === 'pvm' && f.pv > v) r.pv = v;
        if (k === 'pmm' && f.pm > v) r.pm = v;
        return r;
      }, rotulo + (/^[+−-]/.test(texto) ? ' ' : ' = ') + texto);
    }
    const li = t.closest('[data-r],[data-c]');
    if (!li) return;
    const lista = li.dataset.r ? 'rec' : 'cont', id = li.dataset.r || li.dataset.c;
    const campo = t.dataset.rk || t.dataset.ck;
    return salva(f => ({ [lista]: f[lista].map(x => {
      if (x.id !== id) return x;
      if (lista === 'cont') return {...x, v:calcular(x.v)};
      const r = {...x};
      if (x.hab) r.ajuste = num(x.ajuste) + 1;
      if (campo === 'm') {
        r.m = positivo(x.m);
        if (x.hab) { r.mAuto = false; r.mf = 1; }
      }
      r.v = Math.min(num(r.m), campo === 'v' ? positivo(x.v) : num(x.v));
      return r;
    }) }), (campo === 'm' ? 'Máximo ' : 'Valor ') + texto);
  });

  el.addEventListener('change', e => {
    const t = e.target;
    if(t.hasAttribute('data-voo-estilo') && estilosVoo.includes(t.value)){
      const estilo=t.value;
      return voo(()=>({vooEstilo:estilo}),'Voo · '+estilo);
    }
    if(t.hasAttribute('data-altura')){
      const m=Number(String(t.value).trim().replace(',','.'));
      if(!t.value.trim()||!Number.isFinite(m)){ t.value=t.defaultValue; return; }
      const q=Math.max(0,Math.round(m/1.5));
      t.value=String(q*1.5);
      return voo(f=>({alturaQ:q,vooAtivo:!(f.asasR>0)&&!!(q||altura(f)||f.vooAtivo)}),'Altitude · '+metrosVoo(q));
    }
    if (t.dataset.efrod != null) { const v = Math.max(0, Math.round(num(t.value))); return salva(() => ({ efxR: v }), 'Rodadas do efeito = ' + v); }
    if (t.dataset.dur) return mudaDuracao(t.dataset.dur, t.value);
    if (t.dataset.hcfg) { const k = t.dataset.hcfg, v = k === 'perf' ? Math.max(1, Math.round(num(t.value, 1))) : +t.value; return salva(f => { const g = { ...f, habCfg: { ...(f.habCfg || {}), [k]: v } }; return { habCfg: g.habCfg, rec: sincHab(g) || g.rec }; }, k === 'dv' ? 'Divindade: ' + DIVINDADES[v][0] : k === 'kata' ? 'Kata: ' + KATAS[v][0] : 'Segredo Perfumado ×' + v); }
    if (t.dataset.concb != null) { const v = Math.round(num(t.value)); return salva(() => ({ concB: v }), 'Bônus de concentração = ' + v); }
    if (t.dataset.inib != null) { const v = Math.round(num(t.value)); return salva(() => ({ inib: v }), 'Bônus de iniciativa = ' + v); }
    if (t.matches('.ajustavel')) return; // confirmado ao perder o foco
    const li = t.closest('[data-r],[data-c]');
    if (li && (t.dataset.rk || t.dataset.ck)) {
      const lista = li.dataset.r ? 'rec' : 'cont', id = li.dataset.r || li.dataset.c;
      const k = t.dataset.rk || t.dataset.ck, v = t.value;
      return salva(f => ({ [lista]: f[lista].map(x => x.id === id ? { ...x, [k]: v } : x) }), `${k === 'n' ? 'Nome' : 'Cor'}: ${v}`);
    }
    if (t.dataset.ck2) { const id = t.closest('[data-cid]').dataset.cid, k = t.dataset.ck2, v = k === 's' ? t.checked : k === 'o' ? t.value.slice(0, 40) : Math.max(0, Math.round(num(t.value)));
      return salva(f => ({ cond: f.cond.map(c => c.id === id ? { ...c, [k]: v } : c) }), `${condDe(id).n}: ${{ r: 'rodadas', v: 'valor', o: 'origem', s: 'segredo' }[k]} ${k === 's' ? (v ? 'sim' : 'não') : v}`); }
    if (t.dataset.cav != null) return salva(() => ({ caV: t.value }), 'CA para os jogadores: ' + (t.value === 'esconde' ? 'escondida' : t.value === 'mostra' ? 'à mostra' : 'regra da sala'));
    if (t.dataset.vis != null) return salva(() => ({ vis: t.value }), 'Visibilidade: ' + (t.value || 'regra da sala'));
    if (t.dataset.jog) { const id = t.dataset.jog, on = t.checked; return salva(f => ({ jog: on ? [...new Set([...f.jog, id])] : f.jog.filter(x => x !== id) }), (on ? 'Pode editar: ' : 'Não edita mais: ') + ((jogadores.find(p => p.id === id) || {}).name || '')); }
  });

  async function carrega(id) {
    if (tokId !== (id || null)) bib.criar = false;
    tokId = id || null;
    item = tokId ? (await OBR.scene.items.getItems([tokId]))[0] || null : null;
    if (item && !item.metadata[META]) item = null;
    desenha();
  }

  return {
    /* abre uma seção e fecha as outras, guardando a escolha para os próximos desenhos (atalhos do menu) */
    abre(id) { for (const k of Object.keys(abertos)) abertos[k] = false; abertos[id] = true; ultimoCorpo = null; desenha(); },
    async inicia(escolheId) {
      eu = OBR.player.id || await OBR.player.getId(); nome = await OBR.player.getName(); papel = await OBR.player.getRole();
      sala = salaDe(await OBR.room.getMetadata()); jogadores = (await OBR.party.getPlayers()).filter(p => p.role !== 'GM');
      OBR.room.onMetadataChange(m => { sala = salaDe(m); desenha(); });
      if (!menu) puxaPrefs().then(novo => { if (item) adota(fichaDe(item)); if (novo) { bib.aba = favs().length ? 'fav' : bib.aba; desenha(); } });
      OBR.party.onChange(p => { jogadores = p.filter(x => x.role !== 'GM'); desenha(); });
      OBR.player.onChange(p => { if (p.role !== papel) { papel = p.role; atualizaMapa(); desenha(); } nome = p.name; });
      const lerCena = async m => { vinc = (m && m[VINC]) || []; };
      try { await lerCena(await OBR.scene.getMetadata()); } catch (e) { }
      OBR.scene.onMetadataChange(async m => { const a = JSON.stringify(vinc); await lerCena(m); if (JSON.stringify(vinc) !== a) desenha(); });
      const lerNomes = l => {
        nomes.clear();
        for(const i of l)nomes.set(i.id,i.name);
      };
      try {
        dpi=await OBR.scene.grid.getDpi();
        itensCena=await OBR.scene.items.getItems();
        lerNomes(itensCena);atualizaMapa();
      } catch (e) { }
      OBR.scene.grid.onChange(g=>{if(g?.dpi&&g.dpi!==dpi){dpi=g.dpi;atualizaMapa();desenha();}});
      /* só redesenha quando o token escolhido muda (o mestre mexendo em outro token não apaga o que se digita)
         e, com um campo em edição, espera a pessoa sair dele */
      const sigDe=n=>{
        if(!n)return '';
        if(!assinaturas.has(n))assinaturas.set(n,JSON.stringify([n.name,n.visible,n.createdUserId,n.metadata[META]]));
        return assinaturas.get(n);
      };
      let pendente = false;
      const editando = () => { const ae = document.activeElement; return ae && el.contains(ae) && ae.matches('input:not([type=checkbox]):not([type=color]), textarea, select, .efp input, .efp button'); };
      el.addEventListener('focusout', () => setTimeout(() => { if (pendente && !editando()) { pendente = false; desenha(); } }, 0));
      OBR.scene.items.onChange(itens => {
        const anterior=naPoeira(item,dpi,mapa), desafios=duelosVisiveis(itensCena);
        itensCena=itens;atualizaMapa();lerNomes(itens);
        if (!tokId) return;
        const n = itens.find(i => i.id === tokId) || null, novo = n && n.metadata[META] ? n : null;
        const mudouDuelo=desafios!==duelosVisiveis(itens);
        if (!mudouDuelo && sigDe(novo) === sigDe(item)&&anterior===naPoeira(novo,dpi,mapa)){item=novo;return;}
        const antes = item;
        item = novo;
        if(antes?.metadata[META]?.besta?.id!==novo?.metadata[META]?.besta?.id){
          pendente=false;desenha();return;
        }
        if (editando()) { pendente = true; return; }
        if (!mudouDuelo && !pendente && anterior===naPoeira(novo,dpi,mapa) && atualizarVitais(antes, novo)) return;
        desenha();
      });
      await carrega(escolheId ? await escolheId() : ((await OBR.player.getSelection()) || [])[0]);
    },
    carrega
  };
}
