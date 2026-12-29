import { linhasRapida } from './rapida.js';
import { marcador } from './ponto.js';
import { ehClasse, programaClasse } from './vfx-classes.js';
import { continuosSamurai } from './vfx-samurai.js';
import {observarEspiritos} from './espirito.js';
import {NATUREZA,continuosNatureza} from './vfx-natureza.js';
import {VELOZ,velozAtivo} from './vfx-armas.js';
import {LUFADA,vento} from './vfx-ar.js';
import {LAMINA,continuosFogo} from './vfx-fogo.js';
import { planejaMod, shadersMod } from './vfx-modificadores.js';
import {limparVfx} from './vfx.js';
import {observarAgua} from './agua-cena.js';
import {luz,continuosLuz} from './vfx-luz.js';
import {continuosTrevas} from './vfx-trevas.js';
import {continuosTerra} from './vfx-terra.js';
import {acabouAjudante,observarAjudante} from './ajudante.js';
import {AJUDANTE,DANCA} from './terra.js';
import {continuosAgua} from './vfx-agua.js';
import {tornozelos} from './vfx-ar.js';
import { instalarMira } from './conjurar.js';
import { POEIRA, continuos, animar } from './animacoes.js';
import { vigiarPranchas, PRANCHA_N, idPrancha } from './prancha.js';
import { vigiarPortais } from './portal.js';
import { ASAS, planejaVoo } from './voo.js';
import { regua, altura } from './regua.js';
import { terreno, naPoeira, comPoeira } from './terreno.js';
let blocosRegua=[], mapaTerreno;
/* Página de fundo: roda para cada pessoa da sala, o tempo todo.
   Desenha, como itens LOCAIS (só no aparelho de quem vê), as barras curvas presas a cada token
   que tem ficha de Almas Impuras. Assim cada um escolhe a própria qualidade gráfica e cores, e o
   mestre vê os números de todos enquanto os jogadores veem só o que a regra da sala permite.
   As barras ficam na camada ATTACHMENT (abaixo da névoa) e seguem o token (attachedTo). */
import { reverDuelos } from './duelos.js';
import { criaDesenhista } from './aura-desenho.js';
import { auraAtiva } from './criados.js';
import OBR, { buildPath, buildText, buildImage, buildEffect, Command } from '@owlbear-rodeo/sdk';
import { visuais } from './modificadores.js';
import { sincronizarDestinos } from './beneficiarios.js';
import { ehFissura, META, TAG, ID, VINC, AREAS, AVISO, fichaDe, salaDe, visao, veCa, veMorte, vePm, cfg, limita, corCont, pagina, alturaMenu, podeEditar, SALA_PADRAO, FICHA_PADRAO, fichaNova } from './comum.js';
import { skslBarra, ESCUDO_SKSL, desenhoBarra, desenhoEscudo, nivel } from './barras.js';
import { anel, ponto, geoToken, estado } from './geometria.js';
import { planejaCond, planejaVinculos } from './combate.js';
import { blocoToken, planejaAreas, AREA, precisaAjuste, ajustaArea } from './areas.js';
import { ferramentaAreas } from './ferramenta-areas.js';
import { planejaAura, AURA_SKSL } from './aura.js';
import { planejaFerida, planejaMorte, FERIDA_SKSL } from './ferida.js';
import { EFX_SKSL, EFX, uniformesEfx, coresEfx, shaderDe, DUR_INST } from './efeitos.js';
import { DIVINA_SKSL } from './divina.js';
import * as Sinc from './sinc.js';
import { JANELA_ITENS } from './itens-id.js';
import * as IniApp from './iniciativa-app.js';
import { animarCriado, continuosCriados } from './efeitos-criados.js';
import { programaCriado, ehCriado, coresCr } from './vfx-criados.js';
import { disponiveis, habDe, visual, nomeEfx } from './habilidades.js';

let papel = 'PLAYER', dpi = 150, sala = SALA_PADRAO(), C = cfg(), cena = {}, escala = { m: 1.5, u: 'm', d: 1 };
const mostrado = new Map();   // id da barra → fração na tela (para animar)
const toque = matchMedia('(pointer: coarse)');
const anims = new Map();      // transições locais das barras
let pulso = null;
let areaItens = [];            // áreas de magia (itens da cena com AREA)

const ativo = it => (it.layer === 'CHARACTER' || it.layer === 'MOUNT' || it.layer === 'PROP') && it.metadata && it.metadata[META];

/* ---------- monta a lista do que deve existir ---------- */
let planos = new Map();
function planeja(tokens, todos, fichas) {
  const proximos = new Map();
  const out = [], eu = OBR.player.id;
  const visiveis = new Map(), indices=new Map();
  for(const t of todos)if(t.visible||papel==='GM')visiveis.set(t.id,t);
  for (const t of tokens) {
    const f = fichas.get(t.id), v = visao(t, f, papel, sala);
    if (v === 'nada') continue;
    if (!t.visible && papel !== 'GM') continue;
    // Efeitos com destinos dependem de outros tokens. Os demais desenhos
    // podem ser reaproveitados se posição, visibilidade e ficha não mudaram.
    const g = geoToken(t, dpi);
    const {hist,app,...visualFicha} = f;
    const poeira=naPoeira(t,dpi,mapaTerreno);
    const chave=JSON.stringify([g,dpi,poeira,t.createdUserId,t.visible,visualFicha,app?.npc,app?.monstro]);
    const anterior = planos.get(t.id);
    if (chave && anterior?.chave === chave) {
      proximos.set(t.id, anterior);
      out.push(...anterior.itens);
      // A mira e o terreno continuam reagindo aos outros tokens da cena.
      if(anterior.visual)continuos(out,t,anterior.visual,visiveis,dpi,C,indices,formando);
      continue;
    }
    const inicio=out.length;
    const r = g.r, esp = r * C.esp, r1 = r * C.dist, r2 = r1 + esp, borda = Math.max(1, r * 0.014);
    const arco = limita(C.arco, 40, 170), base = { tok: t.id, x: g.cx, y: g.cy,
      dx:g.cx-t.position.x,dy:g.cy-t.position.y };
    const numeros = v === 'pct' ? 'pct' : v === 'barra' ? 'barras' : C.mostra;
    const barra = (k, lado, val, max, cor, ra, rb, rotulo) => {
      const fr = max > 0 ? limita(val / max, 0, 1) : 0, est = estado(val, max);
      const ritmo=C.ferida!==false && C.qual!=='desempenho' && (k==='pv'||k==='pm') && fr>0 ? Math.max(0,1-2*fr) : 0;
      out.push({...base,id:`${t.id}:${k}:f`,tipo:'barra',lado,arco,ra,rb,fr,ritmo,
        cor:est==='critico'?clareia(cor):cor,opac:C.opac,bw:borda,trilho:C.cores.trilho,
        borda:est==='vazio'&&k==='pm'?'#7a7f8c':C.cores.borda,z:2});
      if (rotulo && numeros !== 'barras') {
        // Reservar duas colunas dentro da largura do token, inclusive com três dígitos.
        const txt = numeros === 'pct' ? Math.round(fr * 100) + '%' : rotulo;
        const w = r*.74, fs = Math.min(r*.20*C.texto, w/(.72*txt.length+.2));
        out.push({ ...base, id: `${t.id}:${k}:n`, tipo:'texto', txt, fs, w, lado:'c',
          px: (lado==='esq' ? -1 : 1)*r*.60, py: rb+r*.08, cor:tinta(cor,.45), z:6 });
      }
    };
    if (!f.semPv) barra('pv', 'esq', f.pv, f.pvm, C.cores.pv, r1, r2, `${f.pv}/${f.pvm}${f.pvt > 0 ? ' +' + f.pvt : ''}`);   // semPv: a vida já está na imagem (token do app)
    if (vePm(t,f,papel,sala,eu)) barra('pm', 'dir', f.pm, f.pmm, C.cores.pm, r1, r2, `${f.pm}/${f.pmm}`);
    /* PV temporários: arco fino por fora da vida */
    const fina = esp * 0.55, gap = esp * 0.25;
    if (f.pvt > 0) barra('pvt', 'esq', Math.min(f.pvt, f.pvm || f.pvt), f.pvm || f.pvt, C.cores.pvt, r2 + gap, r2 + gap + fina, '');
    /* recursos extras: arcos finos por fora da mana, um sobre o outro */
    /* recursos: arcos finos por fora, um sobre o outro, do lado escolhido (padrão: direita, junto da mana);
       na esquerda, começam por fora da vida temporária */
    const pilha = { esq: f.pvt > 0 ? 1 : 0, dir: 0 };
    (f.rec || []).forEach(x => {
      if (!x || x.hab || !(x.m > 0)) return;
      if(f.besta&&x.id==='besta'){
        barra('rbesta','dir',x.v,x.m,x.cor,r1,r2,x.v+'/'+x.m);
        return;
      }
      const lado = x.lado === 'esq' ? 'esq' : 'dir', ra = r2 + gap + pilha[lado]++ * (fina + gap);
      barra('r' + x.id, lado, x.v, x.m, x.cor || '#d8b25a', ra, ra + fina, '');
    });
    /* selos: CA num escudo no vão de baixo, contadores em círculos no vão de cima */
    if (C.selos && v === 'tudo') {
      const rm = (r1 + r2) / 2, s = r * 0.17 * C.texto, bw = Math.max(1, r * 0.018);
      if (veCa(t, f, papel, sala, eu)) {   // o mestre pode esconder a CA dos jogadores
        out.push({...base,id:`${t.id}:ca:e`,tipo:'escudo',s,rm,borda:C.cores.borda,z:5});
        const txt=String(f.ca), fs=s*Math.min(1.02,2.09/Math.max(1,txt.length));
        out.push({...base,id:`${t.id}:ca:n`,tipo:'texto',txt,fs,lado:'c',px:0,py:rm-s*.075,cor:'#fff8ec',z:6});
      }
      const cs = (f.cont || []).map((c, i) => ({ c, i })).filter(({ c }) => c.tk !== false).slice(0, 5);
      const rc = r * 0.12 * C.texto, passo = (2.35 * rc / rm) * 180 / Math.PI;
      cs.forEach(({ c, i }, k) => {
        const g = 270 + (k - (cs.length - 1) / 2) * passo, [px, py] = ponto(rm, g);
        out.push({ ...base, id: `${t.id}:c${c.id}:e`, tipo: 'forma', cmd: circulo(rc, px, py), cor: corCont(c, i), borda: '#1a0a05', bw, opac: 0.95, z: 5 });
        out.push({ ...base, id: `${t.id}:c${c.id}:n`, tipo: 'texto', txt: String(c.v), fs: rc * 1.05, lado: 'c', px, py, cor: '#ffffff', z: 6 });
      });
    }
    /* condições: por fora de tudo (barras finas incluídas) */
    planejaFerida(out, t, f, g, C, anel);
    if(veMorte(f,papel,sala))planejaMorte(out, t, f, g, C);
    const visual=visuais(f);
    planejaMod(out,t,visual,g,C);
    planejaAura(out,t,visual,g,C,anel);
    planejaVoo(out,t,visual,g,C,anel);
    const seg=papel==='GM'||podeEditar(t,f,papel,eu);
    planejaCond(out, t, comPoeira(f,poeira,seg), g, r2 + gap + Math.max(pilha.esq, pilha.dir) * (fina + gap), C, seg);
    proximos.set(t.id,{chave,itens:out.slice(inicio),visual:visual.efx.length?visual:null});
    if(visual.efx.length)continuos(out,t,visual,visiveis,dpi,C,indices,formando);
  }
  if(mapaTerreno.poeira.size)for(const t of visiveis.values()){
    if(ativo(t)||t.layer==='PROP'||!naPoeira(t,dpi,mapaTerreno))continue;
    const g=geoToken(t,dpi);
    planejaCond(out,t,comPoeira({},true,false),g,g.r,C,false);
  }
  for(const t of tokens)if(visiveis.has(t.id)&&visao(t,fichas.get(t.id),papel,sala)!=='nada')continuosCriados(out,t,fichas.get(t.id),visiveis,dpi,C);
  planos=proximos;
  if (C.areas && areaItens.length) planejaAreas(out, { itens: areaItens, tokens: todos, dpi, papel, fichas, enfeite: C.qual !== 'desempenho' });
  if (C.alvos) planejaVinculos(out, { vinc: cena[VINC], tokens: todos, dpi, papel });
  return out;
}

/* ---------- números e avisos flutuantes (−5 PV, +3 PM, CRÍTICO!…) ---------- */
const ultimo = new Map();   // token → {pv, pvt, pm}
let nFlut = 0;
function flutua(tokens, fichas) {
  for(const id of ultimo.keys())if(!fichas.has(id))ultimo.delete(id);
  for (const t of tokens) {
    const f = fichas.get(t.id), a = ultimo.get(t.id), agora = { pv: f.pv, pvt: f.pvt, pm: f.pm, h: usosDe(f) };
    ultimo.set(t.id, agora);
    if (a) gastos(t, f, a.h, agora.h);
    if (!a || !C.flut) continue;
    const v = visao(t, f, papel, sala); if (v === 'nada' || (!t.visible && papel !== 'GM')) continue;
    const so = v === 'pct' || v === 'barra', dv = (agora.pv + agora.pvt) - (a.pv + a.pvt), dm = agora.pm - a.pm;
    if (dv) aviso(t, so ? (dv < 0 ? 'Dano!' : 'Cura!') : `${dv > 0 ? '+' : '−'}${Math.abs(dv)} PV`, dv < 0 ? '#ff5a6a' : '#5cf08e');
    if (dm && vePm(t,f,papel,sala,OBR.player.id)) aviso(t, so ? (dm < 0 ? 'Mana!' : '+Mana') : `${dm > 0 ? '+' : '−'}${Math.abs(dm)} PM`, dm < 0 ? '#6aa8ff' : '#9fd0ff', dv ? 1 : 0);
  }
}
/* usos de habilidades (habilidades.js): barras e contadores que são habilidades → valor */
function usosDe(f) {
  const m = {};
  for (const r of [...(f.rec || []), ...(f.cont || [])]) { const h = r.hab && habDe(r.hab); if (h) m[r.id] = { v: Number(r.v) || 0, h, n: r.n, mx: r.m, ajuste: r.ajuste }; }
  return m;
}
/* o saldo baixou por uso e não por ajuste manual: toca o efeito animado da habilidade */
function gastos(t, f, antes, agora) {
  if (!antes || C.efxv === false) return;
  const v = visao(t, f, papel, sala); if (v === 'nada' || (!t.visible && papel !== 'GM')) return;
  for (const [id, x] of Object.entries(agora)) {
    const a = antes[id]; if (!a || a.ajuste !== x.ajuste || !(x.v < a.v)) continue;
    const vi = visual(f, x.h);
    animar(t,{...vi,n:nomeEfx(f,x.h)},new Map(),dpi,C).catch(console.warn);
    tocaEfx(t, { classe:ehClasse(nomeEfx(f,x.h)), k: vi.k, el: vi.el, mana: f.mana, n: `${/^pal-/.test(x.h.id) ? nomeEfx(f, x.h) : x.h.b || x.h.n}${x.mx != null && v === 'tudo' ? ` ${x.v}/${x.mx}` : ''}` });
  }
}
// Os desenhos são locais desta extensão. Passar o item ao SDK evita uma
// nova leitura por quadro. Os tokens compartilhados continuam lidos da cena.
const desenhos = new Map();
function registrar(itens) {
  for (const i of itens) desenhos.set(i.id,i);
}
function alterarLocais(ids, alterar, rapido) {
  const itens=ids.map(id=>desenhos.get(id));
  return OBR.scene.local.updateItems(itens.every(Boolean) ? itens : ids, alterar, rapido);
}

// Números flutuantes e trechos perdidos criados no mesmo ciclo vão juntos.
const pendentes = new Map();
function sobrepor(it) {
  return new Promise((ok, erro)=>{
    if(!pendentes.size)queueMicrotask(async()=>{
      const lote=[...pendentes.values()];
      pendentes.clear();
      if (!lote.length) return;
      const itens=lote.map(q=>q.it);
      registrar(itens);
      try {
        await OBR.scene.local.addItems(itens);
        lote.forEach(q=>q.ok());
      } catch(e) {
        lote.forEach(q=>{desenhos.delete(q.it.id);q.erro(e);});
      }
    });
    pendentes.set(it.id,{it,ok,erro});
  });
}
function retirar(id) {
  desenhos.delete(id);
  const q=pendentes.get(id);
  if(q){pendentes.delete(id);q.ok();return;}
  OBR.scene.local.deleteItems([id]).catch(()=>{});
}

// No celular, agrupar todos os quadros locais em uma chamada por vez.
// A edição dos tokens e a sincronização não passam por essa fila.
const quadros = [];
let loteAtivo = false;
async function enviarQuadros() {
  ultimoEnvio=performance.now();
  const lote = quadros.splice(0);
  const ids = [...new Set(lote.flatMap(q => q.ids))];
  try {
    await alterarLocais(ids, itens => {
      const porId = new Map(itens.map(it => [it.id,it]));
      for (const q of lote) q.aplicar(q.ids.map(id => porId.get(id)).filter(Boolean));
    }, lote.every(q => q.rapido));
    lote.forEach(q => q.ok());
  } catch (erro) {
    lote.forEach(q => q.falha(erro));
  } finally {
    loteAtivo = false;
    if (quadros.length) agendarLote();
  }
}
let ultimoEnvio=-Infinity;
function agendarLote() {
  if (loteAtivo) return;
  loteAtivo = true;
  // Primeiro quadro imediato. A espera do SDK já conta no intervalo.
  setTimeout(enviarQuadros,Math.max(0,1000/30-(performance.now()-ultimoEnvio)));
}
function quadroLocal(ids, aplicar, rapido) {
  if (!toque.matches) return alterarLocais(ids, aplicar, rapido);
  return new Promise((ok, falha) => {
    quadros.push({ids, aplicar, rapido, ok, falha});
    agendarLote();
  });
}

// Só a cena que abriu esses relógios pode continuar a atualizá-los.
let cicloCena=0;
const curtos=new Set();
function fecharRelogios(){
  cicloCena++;
  for(const timer of curtos)clearInterval(timer);
  curtos.clear();
  ativosFlut.clear();
  for(const timer of auraAnim.values())clearInterval(timer);
  auraAnim.clear();
  saindo.clear();
}
const ativosFlut = new Map();   // token → quantos estão subindo agora (para empilhar)
async function aviso(t, txt, cor, extra = 0, grande = false) {
  if (!C.flut) return;
  const ciclo=cicloCena;
  const g = geoToken(t, dpi), fs = g.r * (grande ? 0.34 : 0.28) * C.texto, w = fs * 8, h = fs * 1.4;
  const n = (ativosFlut.get(t.id) || 0); ativosFlut.set(t.id, n + 1);
  const id = `${ID}/f${++nFlut}`, y0 = g.cy - g.r * 1.62 - Math.max(extra,n) * h * 0.95;
  const it = buildText().id(id).name('Almas Impuras').attachedTo(t.id).layer('ATTACHMENT').locked(true).disableHit(true).disableAutoZIndex(true).zIndex(30)
    .disableAttachmentBehavior(['SCALE', 'ROTATION', 'COPY', 'LOCKED']).metadata({ [TAG + '/f']: 1 })
    .plainText(txt).textType('PLAIN').width(w).height(h).fontSize(fs).fontWeight(800).textAlign('CENTER').textAlignVertical('MIDDLE')
    .fillColor(cor).strokeColor('#000000').strokeOpacity(0.9).strokeWidth(Math.max(1, fs * 0.12)).padding(0)
    .position({ x: g.cx - w / 2, y: y0 - h / 2 }).build();
  let tm;
  const fim = () => {
    if(ciclo!==cicloCena)return;
    curtos.delete(tm);
    const n=ativosFlut.get(t.id);
    if(n>1)ativosFlut.set(t.id,n-1);else ativosFlut.delete(t.id);
    retirar(id);
  };
  try { await sobrepor(it); } catch (e) { return fim(); }
  if(ciclo!==cicloCena)return;
  if (C.qual === 'desempenho') {
    tm=setTimeout(fim,1300);
    curtos.add(tm);
    return tm;
  }
  const dur = C.qual === 'alta' ? 1500 : 1100, passo = toque.matches ? 100 : C.qual === 'alta' ? 40 : 100, t0 = performance.now(), sobe = g.r * 0.5;
  let ocupado = false;
  tm = setInterval(async () => {
    if (ocupado) return;
    ocupado = true;
    const k = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - k, 2), o = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
    await quadroLocal([id], d => d.forEach(x => { x.position = { x: g.cx - w / 2, y: y0 - h / 2 - sobe * e }; x.text.style.fillOpacity = o; x.text.style.strokeOpacity = 0.9 * o; }), k < 1).catch(() => { });
    ocupado = false;
    if (k >= 1) { clearInterval(tm); fim(); }
  }, passo);
  curtos.add(tm);
}

/* ---------- transforma o plano em itens do Owlbear ---------- */
const comum = (b, it) => (it.tok ? b.attachedTo(it.tok) : b).id(it.id).name('Almas Impuras').position({ x: it.x, y: it.y }).layer(it.camada || 'ATTACHMENT')
  .locked(true).disableHit(true).disableAutoZIndex(true).zIndex(it.z).visible(true)
  .disableAttachmentBehavior(['SCALE', 'ROTATION', 'COPY', 'LOCKED']).metadata({ [TAG]: { tok: it.tok } });

const circulo = (rc, x, y) => Array.from({ length: 24 }, (_, i) => { const [a, b] = ponto(rc, i * 15); return [i ? Command.LINE : Command.MOVE, x + a, y + b]; }).concat([[Command.CLOSE]]);

function constroi(it, fr) {
  if (it.tipo === 'texto' && it.lado === 'c') {
    const w = it.w || it.fs * 4, h = it.fs * 1.4;
    return comum(buildText(), it).plainText(it.txt).textType('PLAIN').width(w).height(h).fontSize(it.fs).fontWeight(700)
      .textAlign('CENTER').textAlignVertical('MIDDLE')
      .fillColor(it.cor).strokeColor('#000000').strokeOpacity(0.8).strokeWidth(Math.max(1, it.fs * 0.1)).padding(0)
      .position({ x: it.x + it.px - w / 2, y: it.y + it.py - h / 2 }).build();
  }
  if (it.tipo === 'texto') {
    const w = it.fs * 6, h = it.fs * 1.5;
    return comum(buildText(), it).plainText(it.txt).textType('PLAIN').width(w).height(h).fontSize(it.fs).fontWeight(700)
      .textAlign(it.lado === 'esq' ? 'RIGHT' : 'LEFT').textAlignVertical('TOP')
      .fillColor(it.cor).strokeColor('#000000').strokeOpacity(0.85).strokeWidth(Math.max(1, it.fs * 0.12)).padding(0)
      .position({ x: it.x + it.px - (it.lado === 'esq' ? w : 0), y: it.y + it.py }).build();
  }
  if(it.tipo==='barra'||it.tipo==='escudo'){
    const barra=it.tipo==='barra', q=barra?desenhoBarra(it,fr):desenhoEscudo(it);
    return comum(buildEffect(),it).effectType('STANDALONE').blendMode('SRC_OVER')
      .width(q.w).height(q.h).position({x:q.x,y:q.y})
      .sksl(barra?skslBarra(it):ESCUDO_SKSL).uniforms(q.uni).build();
  }
  if (it.tipo === 'aura') {
    return comum(buildEffect(), it).effectType('STANDALONE').width(it.w).height(it.h??it.w).sksl(ehCriado(it.sksl)?programaCriado(it.sksl):ehClasse(it.sksl)?programaClasse(it.sksl,true):continuosSamurai[it.sksl] || shadersMod[it.sksl] || continuosFogo[it.sksl] || continuosTerra[it.sksl] || continuosTrevas[it.sksl] || continuosLuz[it.sksl] || continuosNatureza[it.sksl] || continuosAgua[it.sksl] || { [VELOZ]:velozAtivo, [LUFADA]:vento, tornozelos, poeira: POEIRA, asas: ASAS, efx: EFX_SKSL, divina: DIVINA_SKSL, ferida: FERIDA_SKSL }[it.sksl] || AURA_SKSL).uniforms(it.uni).build();
  }
  if (it.tipo === 'img') {
    const k = it.tam / dpi;
    return comum(buildImage({ width: 128, height: 128, url: new URL(it.url, location.href).href, mime: 'image/png' }, { dpi: 128, offset: { x: 64, y: 64 } }), it)
      .position({ x: it.x + it.px, y: it.y + it.py }).scale({ x: k, y: k }).build();
  }
  const b = comum(buildPath(), it);
  if (it.tipo === 'linha') return b.commands(it.cmd).fillOpacity(0).strokeColor(it.cor).strokeOpacity(0.9).strokeWidth(it.w).strokeDash(it.dash || []).build();
  if (it.tipo === 'forma') return b.commands(it.cmd).fillColor(it.cor).fillOpacity(it.opac).strokeColor(it.borda).strokeOpacity(1).strokeWidth(it.bw).build();
  throw new Error('Desenho desconhecido '+it.tipo);
}
const clareia = h => { const n = parseInt(h.slice(1), 16), c = k => Math.min(255, ((n >> k) & 255) + 50); return '#' + ((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0'); };

/* mistura a cor com branco (t = 0..1) */
const tinta = (h, t) => { const n = parseInt(h.slice(1), 16), c = k => Math.round(((n >> k) & 255) * (1 - t) + 255 * t); return '#' + ((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0'); };

const assinaturas = new WeakMap();
function assinatura(it) {
  if(!assinaturas.has(it)){
    // Os anexos acompanham o token. Só a posição relativa afeta o desenho.
    const anexo=it.dx!==undefined;
    assinaturas.set(it,JSON.stringify(anexo?{...it,x:it.dx,y:it.dy}:it));
  }
  return assinaturas.get(it);
}

/* ---------- reconcilia: cria, atualiza e apaga só o que mudou ---------- */
let rodando = false, deNovo = false;
const vistos = new Map(); // id → assinatura já aplicada
let cenaPendente, ultimaCena, esperaCena, prontoLocal=false;
function invalidarLocais() {
  anims.clear();
  ajustaPulso([]);
  prontoLocal=false;
  planos.clear();
  vistos.clear();
  desenhos.clear();
}
// Efeitos sustentados começam e terminam pela ficha compartilhada. Ao entrar
// na cena desenhamos o estado atual sem repetir a conjuração para o recém-chegado.
const vigiarEspiritos=observarEspiritos(OBR,()=>papel);
const encerrarAjudante=observarAjudante(OBR,()=>papel);
const formando=new Map();
// A montagem pode estar ocupada com outra notificação. Confirmar a
// passagem só depois de aplicar o plano que contém o efeito sustentado.
const passagens=new Set();
let cenaAtual;
// A Prancha é o único desenho que passa para uma peça compartilhada.
// Se a rede atrasar, conservar a laje até a peça chegar ou o efeito sair.
function aguardarPlaca(tok,efeito){
  const id=idPrancha(tok,efeito);
  function pronta(itens){
    return itens.some(i=>i.id===id)||!itens.find(i=>i.id===tok)?.metadata?.[META]?.efx?.some(e=>e.id===efeito);
  }
  if(cenaAtual&&pronta(cenaAtual))return;
  return new Promise(ok=>{
    const desligar=OBR.scene.items.onChange(itens=>{if(pronta(itens))fim();});
    const prazo=setTimeout(fim,1200);
    function fim(){clearTimeout(prazo);desligar();ok();}
    if(!cenaAtual)OBR.scene.items.getItems([id,tok]).then(itens=>{if(pronta(itens))fim();}).catch(fim);
  });
}
function sustentar(id,controle){
  if(formando.get(id)!==controle||controle.signal.aborted)return;
  formando.delete(id);
  return new Promise(ok=>{
    passagens.add(ok);
    reconcilia(cenaPendente||cenaAtual);
  });
}
let anterioresSustentados;
const sustentado=n=>n===NATUREZA||Object.hasOwn(luz,n)||Object.hasOwn(continuosTrevas,n)||n===VELOZ||n===LAMINA||n===AJUDANTE||ehFissura(n)||Object.hasOwn(continuosTerra,n);
function vigiarSustentados(itens){
  vigiarEspiritos(itens);
  const atuais=new Map();
  let visiveis,porId;
  function tocar(t,e,sinal,fim=false,passar){
    if(C.efxv===false||!t?.metadata?.[META]||(!t.visible&&papel!=='GM')||visao(t,fichaDe(t),papel,sala)==='nada')return;
    visiveis??=new Map(itens.filter(i=>i.visible||papel==='GM').map(i=>[i.id,i]));
    const chave=e.n===NATUREZA?'encerrarNatureza':Object.hasOwn(luz,e.n)?'encerrarLuz':Object.hasOwn(continuosTrevas,e.n)?'encerrarTrevas':e.n===LAMINA?'encerrarFogo':e.n===VELOZ?'encerrarVeloz':'encerrarTerra';
    return animar(t,{...e,[chave]:fim},visiveis,dpi,C,sinal,passar);
  }
  for(const t of itens)for(const e of t.metadata?.[META]?.efx||[]){
    if(!sustentado(e.n))continue;
    const id=t.id+':conj:'+e.id;
    if(e.n===AJUDANTE&&e.alvos?.[0]){
      porId??=new Map(itens.map(i=>[i.id,i]));
      const alvo=porId.get(e.alvos[0]);
      if(acabouAjudante(alvo)){
        encerrarAjudante(t,e,!alvo).catch(console.warn);
        continue;
      }
    }
    let ultimo;
    if(e.espirito&&e.n===NATUREZA){
      porId??=new Map(itens.map(i=>[i.id,i]));
      const alvo=porId.get(e.espirito);
      if(alvo&&(alvo.visible||papel==='GM')){
        const {cx,cy,r}=geoToken(alvo,dpi);
        ultimo={x:cx,y:cy,r};
      }
    }
    atuais.set(id,{tok:t.id,e,ultimo});
    if(!anterioresSustentados||anterioresSustentados.has(id)){
      if(formando.has(id)&&e.n===DANCA&&anterioresSustentados?.get(id)?.e.laminas!==e.laminas){
        formando.get(id).abort();
        formando.delete(id);
      }
      continue;
    }
    const controle=new AbortController();
    const passar=ehFissura(e.n)?undefined:()=>sustentar(id,controle);
    const inicio=tocar(t,e,controle.signal,false,passar);
    if(!inicio)continue;
    formando.set(id,controle);
    if(ehFissura(e.n))controle.inicio=performance.now();
    inicio.catch(console.warn).finally(()=>{
      if(formando.get(id)!==controle)return;
      formando.delete(id);
      if(!ehFissura(e.n))reconcilia();
    });
  }
  if(anterioresSustentados)for(const [id,{tok,e,ultimo}] of anterioresSustentados){
    if(atuais.has(id))continue;
    formando.get(id)?.abort();
    formando.delete(id);
    if(e.n===NATUREZA&&e.espirito){
      if(ultimo)tocar(itens.find(t=>t.id===tok),{...e,alvos:[],pontos:[ultimo]},undefined,true)?.catch(console.warn);
      continue;
    }
    if(e.n!==DANCA&&!ehFissura(e.n))tocar(itens.find(t=>t.id===tok),e,undefined,true)?.catch(console.warn);
  }
  anterioresSustentados=atuais;
}
const lerAgua=observarAgua();
let consumoAgua=Promise.resolve();
// Na sala inteira, apenas quem lançou a magia consome a gota. Se sair,
// o primeiro mestre disponível assume. Só a remoção vai para a ficha.
async function consumirGota({t,e,alvo}){
  const eu=OBR.player.id;
  if(!podeEditar(t,fichaDe(t),papel,eu))return;
  if(e.por!==eu){
    if(papel!=='GM')return;
    const outros=await OBR.party.getPlayers();
    if(outros.some(p=>p.id===e.por||p.role==='GM'&&p.id<eu))return;
  }
  let consumida=false;
  await OBR.scene.items.updateItems([t.id],itens=>{
    const atual=itens[0],f=fichaDe(atual);
    if(!f||!podeEditar(atual,f,papel,eu))return;
    const resto=(f.efx||[]).filter(x=>x.id!==e.id||x.n!==e.n||x.alvos?.[0]!==alvo.id);
    if(resto.length===(f.efx||[]).length)return;
    atual.metadata[META].efx=resto;
    consumida=true;
  });
  if(consumida)await OBR.broadcast.sendMessage(EFX,{tok:t.id,id:e.id,n:e.n,alvos:[alvo.id],mira:true,espinhos:true},{destination:'ALL'});
}
function vigiarAgua(itens){
  const {disparos,fins}=lerAgua(itens);
  // Duas gotas do mesmo conjurador podem disparar no mesmo evento.
  // A segunda atualização precisa ler o resultado da primeira.
  for(const d of disparos)consumoAgua=consumoAgua.then(()=>consumirGota(d)).catch(console.warn);
  for(const {t,e} of fins){
    if((t.visible||papel==='GM')&&visao(t,fichaDe(t),papel,sala)!=='nada')
      animar(t,{...e,encerrarAgua:true},new Map(),dpi,C).catch(console.warn);
  }
}
async function reconcilia(itens) {
  if (itens) cenaPendente = itens;
  else planos.clear();
  if (rodando) { deNovo = true; return; }
  rodando = true;
  try {
    do {
      deNovo = false;
      if (!prontoLocal && !(await OBR.scene.isReady())) { invalidarLocais(); continue; }
      const atuais = cenaPendente;
      cenaPendente = null;
      const personagem = it => it.layer === 'CHARACTER' || it.layer === 'MOUNT' || it.layer === 'PROP';
      const lista = atuais || await OBR.scene.items.getItems();
      const todos = lista.filter(personagem);
      if(!atuais){if(!cenaPendente)cenaAtual=undefined;vigiarAgua(todos);vigiarSustentados(todos);}
      reverDuelos(todos,papel).catch(console.warn);
      const tokens = todos.filter(ativo);
      const recebidos=sincronizarDestinos(OBR,tokens,papel);
      if(recebidos)await recebidos;
      const fichas=new Map();
      for(const t of tokens)fichas.set(t.id,fichaDe(t));
      blocosRegua = todos.filter(t => (t.visible || papel === 'GM') && (t.layer !== 'PROP' || ativo(t))).map(t => {
        const f=fichas.get(t.id);
        return { ...blocoToken(t,dpi), token:t, id:t.id, z:f && visao(t,f,papel,sala)!=='nada' ? altura(f) : 0 };
      });
      const area = i => !!i.metadata?.[AREA];
      areaItens = lista.filter(area);
      mapaTerreno=terreno([...tokens,...areaItens],dpi,papel==='GM');
      flutua(tokens,fichas);
      const plano = planeja(tokens, todos,fichas), quer = new Map();
      for(const p of plano)quer.set(p.id,p);
      // O filtro por função do SDK transfere TODOS os itens locais. Ler só
      // ao entrar, mudar estrutura/configuração ou recuperar de uma falha.
      if (!prontoLocal || !atuais) {
        const locais=await OBR.scene.local.getItems(i=>i.metadata?.[TAG]);
        const presentes=new Set(locais.map(i=>i.id));
        for(const id of vistos.keys()) if(!presentes.has(id)){
          vistos.delete(id); desenhos.delete(id); mostrado.delete(id);
        }
        // Migração de cenas abertas na 0.31. O SDK não troca o tipo PATH por EFFECT.
        const antigos=locais.filter(i=>i.type==='PATH'&&['barra','escudo'].includes(quer.get(i.id)?.tipo));
        if(antigos.length){
          await OBR.scene.local.deleteItems(antigos.map(i=>i.id));
          for(const i of antigos){vistos.delete(i.id);presentes.delete(i.id);desenhos.delete(i.id);}
        }
        registrar(locais.filter(i=>presentes.has(i.id)));
        for(const id of presentes) if(!vistos.has(id))vistos.set(id,null);
        prontoLocal=true;
      }
      const apagar = [...vistos.keys()].filter(id => !quer.has(id) && !saindo.has(id)).filter(id => {
        if (!id.endsWith(':aura') || C.qual === 'desempenho') return true;
        saindo.add(id); animaAura(id, 1, 0, () => { saindo.delete(id); vistos.delete(id); retirar(id); });
        return false;
      });
      const novos = [], muda = [];
      for (const p of plano) {
        const s = assinatura(p);
        if (!vistos.has(p.id)) { novos.push(p); }
        else if (saindo.has(p.id)) { saindo.delete(p.id); animaAura(p.id, 0.3, 1); }
        else if (vistos.get(p.id) !== s) muda.push(p);
        vistos.set(p.id, s);
      }
      apagar.forEach(id => { anims.delete(id); vistos.delete(id); desenhos.delete(id); mostrado.delete(id); });
      if (apagar.length) await OBR.scene.local.deleteItems(apagar);
      if (novos.length) {
        const nv = novos.map(p => {
          const it=constroi(p);
          if(p.id.endsWith(':aura'))it.uniforms=it.uniforms.map(u=>u.name==='ativ'?{...u,value:0}:u);
          if(p.fissura&&formando.has(p.fissura))it.uniforms=it.uniforms.map(u=>u.name==='aberta'?{...u,value:0}:u);
          return it;
        });
        await OBR.scene.local.addItems(nv); registrar(nv);
        // Uma mudança local por célula, na passagem da rachadura. Quem
        // entra depois da abertura já recebe o terreno inteiro.
        novos.forEach((p,i)=>{
          if(!p.fissura||!nv[i].uniforms.some(u=>u.name==='aberta'&&!u.value))return;
          const inicio=formando.get(p.fissura)?.inicio;
          setTimeout(()=>{
            if(desenhos.get(p.id)!==nv[i])return;
            quadroLocal([p.id],itens=>{
              for(const it of itens)it.uniforms.find(u=>u.name==='aberta').value=1;
            },false).catch(console.warn);
          },Math.max(0,(inicio??0)+p.atraso-performance.now()));
        });
        novos.filter(p => p.id.endsWith(':aura')).forEach(p => animaAura(p.id, 0, 1)); novos.forEach(p => p.tipo === 'barra' && mostrado.set(p.id, p.fr)); }
      // A barra passou a pulsar ou deixou de pulsar: troca o programa no mesmo envio,
      // no nível que está na tela. A transição segue dali.
      const trocas = muda.filter(p => p.tipo === 'barra' && desenhos.has(p.id) && desenhos.get(p.id).sksl !== skslBarra(p));
      if (trocas.length) {
        const nv = trocas.map(p => constroi(p, mostrado.get(p.id) ?? p.fr));
        trocas.forEach(p => anims.delete(p.id));
        await Promise.all([OBR.scene.local.deleteItems(nv.map(i => i.id)), OBR.scene.local.addItems(nv)]);
        registrar(nv);
      }
      if (muda.length) {
        const fixos = muda.filter(p => p.tipo !== 'barra' || !anima(p));
        if (fixos.length) {
          const porId = new Map(fixos.map(p => [p.id, constroi(p)])), ids = [...porId.keys()];
          const rap = ids.filter(id => id.startsWith('P')), resto = ids.filter(id => !id.startsWith('P'));
          if (resto.length) await alterarLocais(resto, d => d.forEach(x => copia(x, porId.get(x.id))));
          if (rap.length) await alterarLocais(rap, d => d.forEach(x => copia(x, porId.get(x.id))), true);
          registrar(porId.values());
        }
      }
      ajustaPulso(plano);
    } while (deNovo);
  } catch (e) { invalidarLocais(); console.warn('[Almas Impuras] barras:', e); }
  rodando = false;
  for(const ok of passagens)ok();
  passagens.clear();
}
function copia(x, n) {
  x.position = n.position; x.zIndex = n.zIndex; x.visible = n.visible;
  if (n.commands) { x.commands = n.commands; x.style = n.style; }
  if (n.text) x.text = n.text;
  if (n.image) { x.image = n.image; x.scale = n.scale; }
  if (n.uniforms) { x.uniforms = n.uniforms; x.width = n.width; x.height = n.height; }
}

/* efeito instantâneo: item local preso ao token, prog 0 → 1, e o nome subindo */
async function tocaEfx(t, d) {
  const g = geoToken(t, dpi), cores = coresEfx(d.el, d.mana);
  if (d.n) aviso(t, String(d.n).slice(0, 24), cores[1], 0, true);
  if (C.qual === 'desempenho'||d.classe||ehClasse(d.n)) return;
  const R = g.r * 1.7, id = `${ID}/fxi:${t.id}:${Date.now()}`;
  const it = comum(buildEffect(), { tok: t.id, id, x: g.cx - R, y: g.cy - R, z: 0.4 }).effectType('STANDALONE').width(2 * R).height(2 * R)
    .sksl(shaderDe(d.k) === 'divina' ? DIVINA_SKSL : EFX_SKSL).uniforms(uniformesEfx(d.k, cores, 0, g.r / R, 1)).build();
  const ciclo=cicloCena;
  it.metadata = {};   // fora do plano (reconcilia não apaga)
  try { await OBR.scene.local.addItems([it]); } catch (e) { return; }
  if(ciclo!==cicloCena)return;
  const t0 = performance.now(), passo = C.qual === 'alta' ? 40 : 80;
  const tm = setInterval(() => {
    const k = limita((performance.now() - t0) / DUR_INST, 0, 1);
    OBR.scene.local.updateItems([id], l => l.forEach(x => { x.uniforms = x.uniforms.map(u => u.name === 'prog' ? { ...u, value: k } : u); }), k < 1).catch(() => { });
    if (k >= 1) { clearInterval(tm); curtos.delete(tm); OBR.scene.local.deleteItems([id]).catch(() => { }); }
  }, passo);
  curtos.add(tm);
}

/* aura do Surto: nasce da borda (ativ 0 → 1) e, ao encerrar, recolhe antes de sumir */
const auraAnim = new Map();
function animaAura(id, de, ate, fim) {
  clearInterval(auraAnim.get(id));
  if (C.qual === 'desempenho') { if (fim) fim(); return; }
  const t0 = performance.now(), dur = 900;
  const tm = setInterval(() => {
    const k = limita((performance.now() - t0) / dur, 0, 1), v = de + (ate - de) * (1 - Math.pow(1 - k, 3));
    OBR.scene.local.updateItems([id], d => d.forEach(x => { if (x.uniforms) x.uniforms = x.uniforms.map(u => u.name === 'ativ' ? { ...u, value: v } : u); }), k < 1).catch(() => { });
    if (k >= 1) { clearInterval(tm); auraAnim.delete(id); if (fim) fim(); }
  }, 50);
  auraAnim.set(id, tm);
}
const saindo = new Set();

/* ---------- animação: a barra desliza até o valor novo; o pedaço perdido some aos poucos ---------- */
// Um único relógio para PV, mana e recursos. O movimento recomeça da
// fração visível, mesmo se o jogador tocar de novo durante uma transição.
let relogio=null;
function anima(p){
  const de=mostrado.get(p.id);
  anims.delete(p.id);
  if(de==null||de===p.fr){
    mostrado.set(p.id,p.fr);
    return false;
  }
  const alta=C.qual==='alta';
  anims.set(p.id,{p,de,inicio:performance.now(),dur:alta?480:C.qual==='equilibrado'?360:280,
    rastro:alta&&de>p.fr,base:constroi(p,de),primeiro:true});
  if(relogio===null)relogio=setTimeout(moverBarras,0);
  return true;
}
// Um envio pode terminar sem erro e o arco continuar no nível anterior.
// Conferir em lote apenas os IDs que acabaram, sem travar as demais barras.
async function conferirBarras(finais){
  const esperados=new Map(finais.map(i=>[i.id,i]));
  const locais=await OBR.scene.local.getItems([...esperados.keys()]);
  const divergentes=locais.filter(it=>{
    const alvo=esperados.get(it.id);
    // Uma nova edição, troca de cena ou remoção invalida esta leitura.
    if(!alvo||desenhos.get(it.id)!==alvo||anims.has(it.id))return false;
    const atual=it.uniforms?.find(u=>u.name==='nivel')?.value;
    const fim=alvo.uniforms.find(u=>u.name==='nivel').value;
    return !atual||Math.abs(atual.x-fim.x)>1e-6||atual.z!==0;
  });
  if(!divergentes.length)return;
  // Uma só correção, sem mover o anexo ou repetir a ação na ficha.
  await OBR.scene.local.updateItems(divergentes,itens=>{
    for(const it of itens)it.uniforms=esperados.get(it.id).uniforms;
  },false);
}
async function moverBarras(){
  const inicio=performance.now(), ids=[...anims.keys()], ciclo=cicloCena;
  // O quadro definitivo usa o mesmo envio normal que os números. Se o
  // prazo vencer dentro da fila de toque, concluir no próximo lote normal.
  const rapido=ids.every(id=>{
    const a=anims.get(id);
    return !a.repetir && inicio-a.inicio<a.dur;
  });
  const enviados=[];
  try{
    if(ids.length)await quadroLocal(ids,itens=>{
      if(ciclo!==cicloCena)return;
      const agora=performance.now();
      for(const x of itens){
        const a=anims.get(x.id);
        if(!a)continue;
        const {p,de,base}=a, k=limita((agora-a.inicio)/a.dur,0,1);
        const fr=k===1?p.fr:p.fr+(de-p.fr)*(1-k)**3;
        const u=base.uniforms.slice(0,3);
        u.push(nivel(fr,k===1?fr:de,a.rastro ? .85*(1-k) : 0));
        if(a.primeiro){
          x.position=base.position;x.width=base.width;x.height=base.height;
        }
        x.uniforms=u;
        enviados.push({a,fr,u,fim:k===1&&!rapido});
      }
    },rapido);
    // Não confirmar um envio recusado nem apagar uma transição mais nova.
    const finais=[];
    for(const {a,fr,u,fim} of enviados){
      const id=a.p.id;
      if(anims.get(id)!==a)continue;
      if(a.primeiro||fim)desenhos.set(id,{...a.base,uniforms:u});
      a.primeiro=false;
      a.repetir=false;
      mostrado.set(id,fr);
      if(fim){
        anims.delete(id);
        finais.push(desenhos.get(id));
      }
    }
    if(finais.length)conferirBarras(finais).catch(e=>console.warn('[Almas Impuras] fim das barras',e));
  }catch(e){
    if(ciclo!==cicloCena)return;
    for(const {a} of enviados){
      const id=a.p.id;
      if(anims.get(id)!==a)continue;
      // Uma tentativa local. Não repetir o dano, a cura ou o gasto de mana.
      if(!a.repetir){a.repetir=true;continue;}
      anims.delete(id);
      mostrado.delete(id);
      vistos.set(id,null);
    }
    if(!enviados.length)invalidarLocais();
    console.warn('[Almas Impuras] transição',e);
  }finally{
    const passo=toque.matches?1:C.qual==='alta'?33:50;
    relogio=anims.size?setTimeout(moverBarras,Math.max(1,passo-(performance.now()-inicio))):null;
  }
}

// As barras pulsam no shader. Este relógio só mantém o aro de Morrendo.
let pulsantes=new Map(), atualizando=false;
function ajustaPulso(plano) {
  pulsantes=new Map(plano.filter(p=>p.pulsa && C.qual==='alta').map(p=>[p.id,p]));
  if(!pulsantes.size){clearInterval(pulso);pulso=null;return;}
  if(pulso!==null)return;
  pulso=setInterval(async()=>{
    if(atualizando)return;
    atualizando=true;
    const agora=performance.now();
    try{
      await quadroLocal([...pulsantes.keys()], itens=>{
        for(const x of itens){
          const p=pulsantes.get(x.id);
          if(p)x.style.fillOpacity=.4+.25*Math.sin(agora*2*Math.PI/3200);
        }
      },true);
    }catch(e){ /* a cena pode ter sido fechada */ }
    finally{atualizando=false;}
  },toque.matches ? 270 : 120);
}

/* ---------- menu de contexto ---------- */
const url = p => new URL(p, location.href).href;
let alturaAtual = 0;
/* o menu do token tem altura fixa no Owlbear: recria com a altura certa para o token selecionado,
   assim não sobra espaço vazio nem aparece barra de rolagem */
async function menuPainel(altura) {
  if (altura === alturaAtual) return;
  alturaAtual = altura;
  await OBR.contextMenu.create({
    id: ID + '/painel',
    icons: [{ icon: url('icone.svg'), label: 'Almas Impuras', filter: { every: [{ key: ['metadata', META], value: undefined, operator: '!=' }] } }],
    embed: { url: pagina('painel.html'), height: altura }
  });
}
let selecaoMenu;
async function ajustaMenu(sel, itens) {
  try {
    if(sel!==undefined)selecaoMenu=sel;
    selecaoMenu??=await OBR.player.getSelection()||[];
    const id=selecaoMenu[0];
    const it = id ? (itens ? itens.find(i => i.id === id) : (await OBR.scene.items.getItems([id]))[0]) : null, f = it && fichaDe(it);
    if (!f) return;
    const pode = podeEditar(it, f, papel, OBR.player.id), v = visao(it, f, papel, sala);
    await menuPainel(alturaMenu(f, pode, (v === 'pct' || v === 'barra') && !pode, pode ? disponiveis(f).length : 0, pode ? linhasRapida(f) : 0));
  } catch (e) { }
}
async function menus() {
  await menuPainel(alturaMenu(FICHA_PADRAO(), true, false));
  /* o que o personagem carrega, com ícone e quantidade (0.46.0) */
  await OBR.contextMenu.create({
    id: JANELA_ITENS,
    icons: [{ icon: url('bolsa.svg'), label: 'Equipamentos', filter: { max: 1, every: [{ key: ['metadata', META, 'app'], value: undefined, operator: '!=' }] } }],
    onClick(ctx) { const t = ctx.items[0]; if (t) OBR.modal.open({ id: JANELA_ITENS, url: pagina('itens.html?tok=' + encodeURIComponent(t.id)), width: 440, height: 600 }); }
  });
  await OBR.contextMenu.create({
    id: ID + '/ativar',
    icons: [{ icon: url('icone.svg'), label: 'Ativar ficha de Almas Impuras', filter: { every: [{ key: 'type', value: 'IMAGE' }, { key: 'layer', value: 'MAP', operator: '!=' }, { key: ['metadata', META], value: undefined }], permissions: ['UPDATE'] } }],
    async onClick(ctx) {
      await OBR.scene.items.updateItems(ctx.items.map(i => i.id), d => d.forEach(x => { if (!x.metadata[META]) x.metadata[META] = fichaNova(papel, OBR.player.id); }));
      OBR.notification.show('Ficha de Almas Impuras ativada. Toque de novo no token para abrir o painel.', 'SUCCESS');
    }
  });
}

/* área de magia girada, esticada ou solta fora do cruzamento: volta para os quadrados da grade
   (quem pôs ou o mestre; o resultado é o mesmo, então não briga) */
async function corrigeAreas(its) {
  const l = (its || []).filter(i => i.metadata && i.metadata[AREA] && (papel === 'GM' || i.metadata[AREA].por === OBR.player.id) && precisaAjuste(i, dpi));
  if (l.length) await OBR.scene.items.updateItems(l.map(i => i.id), d => d.forEach(x => ajustaArea(x, dpi))).catch(() => { });
}

/* ---------- liga tudo ---------- */
OBR.onReady(async () => {
  papel = await OBR.player.getRole();
  await menus();
  Sinc.liga();
  IniApp.liga();
  const lerSala = m => { sala = salaDe(m); };
  lerSala(await OBR.room.getMetadata());
  OBR.room.onMetadataChange(m => { const a = JSON.stringify(sala); lerSala(m); if (JSON.stringify(sala) !== a) reconcilia(); });
  OBR.player.onChange(async p => { if (p.role !== papel) { papel = p.role; reconcilia(); } ajustaMenu(p.selection); });
  const lerEscala = async () => { try { const e = await OBR.scene.grid.getScale(); escala = { m: e.parsed.multiplier, u: e.parsed.unit, d: e.parsed.digits }; } catch (e) { } };
  /* auras dos efeitos criados (criados.js): duram o mesmo que o efeito na ficha do token */
  const DA = criaDesenhista(OBR, { tag: ID + '/efxaura/desenho', prefixo: ID + '/efxaura:', de: t => {
    const f = t.metadata?.[META]; if (!f || C.efxv === false || visao(t, fichaDe(t), papel, sala) === 'nada') return null;
    return auraAtiva(f);
  } });
  DA.papel = papel;
  const pronta = async ok => {
    if (ok) { DA.dpi = await OBR.scene.grid.getDpi(); DA.papel = papel; DA.limpa().then(() => DA.aplica()).catch(console.warn); } else DA.feitos.clear();
    if(!ok){cenaAtual=undefined;anterioresSustentados=undefined;formando.clear();lerAgua([]);fecharRelogios();limparVfx();selecaoMenu=undefined;}
    if (ok) {
      dpi = await OBR.scene.grid.getDpi(); await lerEscala(); cena = await OBR.scene.getMetadata(); reconcilia();
      OBR.scene.items.getItems().then(its=>{pranchas(its,papel,dpi);portais(its,papel,dpi);}).catch(()=>{});
      if (papel === 'GM' && cena[AREAS]) OBR.scene.setMetadata({ [AREAS]: undefined }).catch(() => { });   // áreas da 0.3 (metadata) saem
    }
    else { clearTimeout(esperaCena); esperaCena=ultimaCena=cenaPendente=null; anims.clear(); ajustaPulso([]); invalidarLocais(); mostrado.clear(); ultimo.clear(); }
  };
  OBR.scene.onMetadataChange(m => { const a = JSON.stringify(cena[VINC]); cena = m; if (JSON.stringify(m[VINC]) !== a) reconcilia(); });
  OBR.broadcast.onMessage(AVISO, async ({ data }) => {
    if (!data || !data.tok) return;
    const t = (await OBR.scene.items.getItems([data.tok]))[0]; if (!t) return;
    const f = fichaDe(t); if (f && visao(t, f, papel, sala) === 'nada') return;
    if (!t.visible && papel !== 'GM') return;
    if(f&&!veMorte(f,papel,sala)&&/contra a morte/i.test(data.txt))return;
    aviso(t, String(data.txt).slice(0, 24), data.cor || '#f4d77a', 0, true);
  });
  /* efeitos instantâneos de magias e habilidades (efeitos.js): tocam uma vez em cada aparelho */
  OBR.broadcast.onMessage(EFX, async ({ data }) => {
    if (!data || !data.tok || C.efxv === false) return;
    // A ficha já dispara estes efeitos. O aviso duplicado não usa a origem.
    if(!data.criado&&data.mira&&sustentado(data.n)&&data.r>0&&!data.lamina)return;
    const t = (await OBR.scene.items.getItems([data.tok]))[0]; if (!t) return;
    const f = fichaDe(t); if (f && visao(t, f, papel, sala) === 'nada') return;
    if (!t.visible && papel !== 'GM') return;
    if(data.criado){   // efeito criado (0.34.0): desenhos próprios, em si, em criaturas ou numa área
      const ids=Array.isArray(data.alvos)?data.alvos.filter(x=>typeof x==='string').slice(0,64):[];
      const ts=ids.length?await OBR.scene.items.getItems([...new Set(ids)]):[];
      if(data.n)aviso(t,String(data.n).slice(0,24),coresCr(data.el,data.mana)[1],0,true);
      return animarCriado(t,{...data,alvos:ids},new Map(ts.filter(x=>x.visible||papel==='GM').map(x=>[x.id,x])),dpi,C).catch(console.warn);
    }
    if(data.mira){
      const ids=Array.isArray(data.alvos)?data.alvos.filter(x=>typeof x==='string').slice(0,64):[];
      if(data.n==='Flecha de Sangue'&&typeof data.ferido==='string')ids.push(data.ferido);
      const ts=ids.length?await OBR.scene.items.getItems([...new Set(ids)]):[];
      const mapa=new Map(ts.filter(x=>x.visible||papel==='GM').map(x=>[x.id,x]));
      const placa=data.n===PRANCHA_N&&data.id&&data.r>0&&!data.fase;
      return animar(t,{...data,alvos:ids},mapa,dpi,C,undefined,
        placa?()=>aguardarPlaca(t.id,data.id):undefined).catch(console.warn);
    }
    animar(t,data,new Map(),dpi,C).catch(console.warn);
    tocaEfx(t, data);
  });
  /* áreas temporárias: quem pôs (ou o mestre) tira da cena quando o tempo acaba */
  setInterval(async () => {
    const agora = Date.now(), fim = areaItens.filter(i => { const m = i.metadata[AREA]; return m.ate && m.ate < agora && (m.por === OBR.player.id || papel === 'GM'); });
    if (fim.length) OBR.scene.items.deleteItems(fim.map(i => i.id)).catch(console.warn);
  }, 5000);
  regua({terreno:()=>mapaTerreno,dpi:()=>dpi,blocos:()=>blocosRegua, podeMover:t=>podeEditar(t,fichaDe(t),papel,OBR.player.id)});
  marcador({papel:()=>papel,dpi:()=>dpi,cfg:()=>C,itens:()=>cenaAtual||[]}).catch(console.warn);
  instalarMira({papel:()=>papel,dpi:()=>dpi});
  ferramentaAreas({ papel: () => papel, dpi: () => dpi, escala: () => escala });
  OBR.scene.onReadyChange(pronta);
  OBR.scene.grid.onChange(async g => { if (g && g.dpi && g.dpi !== dpi) { dpi = g.dpi; DA.dpi = dpi; DA.aplica(); } await lerEscala(); reconcilia(); });
  const pranchas=vigiarPranchas(), portais=vigiarPortais();
  OBR.scene.items.onChange(its => {
    cenaAtual=its;
    DA.papel=papel; DA.aplica(its);
    pranchas(its,papel,dpi);
    portais(its,papel,dpi);
    vigiarAgua(its);vigiarSustentados(its);
    Sinc.olha(its.filter(ativo));
    IniApp.olha(its);
    corrigeAreas(its);
    ajustaMenu(undefined,its);
    if (!toque.matches) return reconcilia(its);
    // Dar prioridade ao toque e reunir notificações consecutivas do mesmo
    // quadro. O iframe de fundo pode estar oculto, sem requestAnimationFrame.
    ultimaCena = its;
    if (!esperaCena) esperaCena = setTimeout(()=>{
      esperaCena=null;
      reconcilia(ultimaCena);
      ultimaCena=null;
    },16);
  });
  window.addEventListener('storage', e => { if (e.key === 'ai-obr:cfg') { C = cfg(); invalidarLocais(); reconcilia(); } });
  if (await OBR.scene.isReady()) pronta(true);
});
