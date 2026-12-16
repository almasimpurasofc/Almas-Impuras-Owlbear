/* Página de fundo: roda para cada pessoa da sala, o tempo todo.
   Desenha, como itens LOCAIS (só no aparelho de quem vê), as barras curvas presas a cada token
   que tem ficha de Almas Impuras. Assim cada um escolhe a própria qualidade gráfica e cores, e o
   mestre vê os números de todos enquanto os jogadores veem só o que a regra da sala permite.
   As barras ficam na camada ATTACHMENT (abaixo da névoa) e seguem o token (attachedTo). */
import OBR, { buildPath, buildText, Command } from '@owlbear-rodeo/sdk';
import { META, TAG, ID, fichaDe, salaDe, visao, cfg, limita, corCont, pagina, alturaMenu, podeEditar, SALA_PADRAO, FICHA_PADRAO } from './comum.js';
import { anel, trecho, ponto, geoToken, estado } from './geometria.js';

let papel = 'PLAYER', dpi = 150, sala = SALA_PADRAO(), C = cfg();
const mostrado = new Map();   // id da barra → fração na tela (para animar)
const anims = new Map();      // id → animação em curso
let pulso = null;

const ativo = it => (it.layer === 'CHARACTER' || it.layer === 'MOUNT' || it.layer === 'PROP') && it.metadata && it.metadata[META];

/* ---------- monta a lista do que deve existir ---------- */
function planeja(tokens) {
  const out = [];
  for (const t of tokens) {
    const f = fichaDe(t), v = visao(t, f, papel, sala);
    if (v === 'nada') continue;
    if (!t.visible && papel !== 'GM') continue;
    const g = geoToken(t, dpi), r = g.r, esp = r * C.esp, r1 = r * C.dist, r2 = r1 + esp, borda = Math.max(1, r * 0.014);
    const arco = limita(C.arco, 40, 170), base = { tok: t.id, x: g.cx, y: g.cy };
    const numeros = v === 'pct' ? 'pct' : C.mostra;
    const barra = (k, lado, val, max, cor, ra, rb, rotulo) => {
      const fr = max > 0 ? limita(val / max, 0, 1) : 0, est = estado(val, max);
      out.push({ ...base, id: `${t.id}:${k}:t`, tipo: 'trilho', cmd: anel(ra - borda, rb + borda, ...trecho(lado, arco, 1)), cor: C.cores.trilho, opac: C.opac * 0.8, borda: est === 'vazio' && k === 'pm' ? '#7a7f8c' : C.cores.borda, bw: borda, z: 1 });
      out.push({ ...base, id: `${t.id}:${k}:f`, tipo: 'barra', lado, arco, ra, rb, fr, cor, opac: C.opac, est, z: 2 });
      if (rotulo && numeros !== 'barras') {
        const [ex, ey] = ponto(rb + r * 0.06, lado === 'esq' ? 180 - arco / 2 : arco / 2);
        const fs = r * 0.2 * C.texto, txt = numeros === 'pct' ? Math.round(fr * 100) + '%' : rotulo;
        out.push({ ...base, id: `${t.id}:${k}:n`, tipo: 'texto', txt, fs, lado, px: ex, py: ey, cor: '#fff8ec', z: 4 });
      }
    };
    barra('pv', 'esq', f.pv, f.pvm, C.cores.pv, r1, r2, `${f.pv}/${f.pvm}${f.pvt > 0 ? ' +' + f.pvt : ''}`);
    barra('pm', 'dir', f.pm, f.pmm, C.cores.pm, r1, r2, `${f.pm}/${f.pmm}`);
    /* PV temporários: arco fino por fora da vida */
    const fina = esp * 0.55, gap = esp * 0.25;
    if (f.pvt > 0) barra('pvt', 'esq', Math.min(f.pvt, f.pvm || f.pvt), f.pvm || f.pvt, C.cores.pvt, r2 + gap, r2 + gap + fina, '');
    /* recursos extras: arcos finos por fora da mana, um sobre o outro */
    /* recursos: arcos finos por fora, um sobre o outro, do lado escolhido (padrão: direita, junto da mana);
       na esquerda, começam por fora da vida temporária */
    const pilha = { esq: f.pvt > 0 ? 1 : 0, dir: 0 };
    (f.rec || []).forEach(x => {
      if (!x || !(x.m > 0)) return;
      const lado = x.lado === 'esq' ? 'esq' : 'dir', ra = r2 + gap + pilha[lado]++ * (fina + gap);
      barra('r' + x.id, lado, x.v, x.m, x.cor || '#d8b25a', ra, ra + fina, '');
    });
    /* selos: CA num escudo no vão de baixo, contadores em círculos no vão de cima */
    if (C.selos && v === 'tudo') {
      const rm = (r1 + r2) / 2, s = r * 0.17 * C.texto, bw = Math.max(1, r * 0.018);
      out.push({ ...base, id: `${t.id}:ca:e`, tipo: 'forma', cmd: escudo(s, 0, rm), cor: '#12202a', borda: C.cores.borda, bw, opac: 0.95, z: 5 });
      out.push({ ...base, id: `${t.id}:ca:n`, tipo: 'texto', txt: String(f.ca), fs: s * 0.95, lado: 'c', px: 0, py: rm - s * 0.05, cor: '#fff8ec', z: 6 });
      const cs = (f.cont || []).map((c, i) => ({ c, i })).filter(({ c }) => c.tk !== false).slice(0, 5);
      const rc = r * 0.12 * C.texto, passo = (2.35 * rc / rm) * 180 / Math.PI;
      cs.forEach(({ c, i }, k) => {
        const g = 270 + (k - (cs.length - 1) / 2) * passo, [px, py] = ponto(rm, g);
        out.push({ ...base, id: `${t.id}:c${c.id}:e`, tipo: 'forma', cmd: circulo(rc, px, py), cor: corCont(c, i), borda: '#1a0a05', bw, opac: 0.95, z: 5 });
        out.push({ ...base, id: `${t.id}:c${c.id}:n`, tipo: 'texto', txt: String(c.v), fs: rc * 1.05, lado: 'c', px, py, cor: '#ffffff', z: 6 });
      });
    }
  }
  return out;
}

/* ---------- transforma o plano em itens do Owlbear ---------- */
const comum = (b, it) => b.id(it.id).name('Almas Impuras').attachedTo(it.tok).position({ x: it.x, y: it.y }).layer('ATTACHMENT')
  .locked(true).disableHit(true).disableAutoZIndex(true).zIndex(it.z).visible(true)
  .disableAttachmentBehavior(['SCALE', 'ROTATION', 'COPY', 'LOCKED']).metadata({ [TAG]: { tok: it.tok } });

function cmdBarra(it, fr) { const [a0, a1] = trecho(it.lado, it.arco, fr); return fr <= 0.001 ? [] : anel(it.ra, it.rb, a0, a1); }

const escudo = (s, x, y) => [[-1, -0.85], [0, -1.08], [1, -0.85], [1, 0.05], [0.86, 0.45], [0.52, 0.8], [0, 1.08], [-0.52, 0.8], [-0.86, 0.45], [-1, 0.05]]
  .map(([a, b], i) => [i ? Command.LINE : Command.MOVE, x + a * s, y + b * s]).concat([[Command.CLOSE]]);
const circulo = (rc, x, y) => Array.from({ length: 24 }, (_, i) => { const [a, b] = ponto(rc, i * 15); return [i ? Command.LINE : Command.MOVE, x + a, y + b]; }).concat([[Command.CLOSE]]);

function constroi(it, fr) {
  if (it.tipo === 'texto' && it.lado === 'c') {
    const w = it.fs * 4, h = it.fs * 1.4;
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
  const b = comum(buildPath(), it);
  if (it.tipo === 'forma') return b.commands(it.cmd).fillColor(it.cor).fillOpacity(it.opac).strokeColor(it.borda).strokeOpacity(1).strokeWidth(it.bw).build();
  if (it.tipo === 'trilho') return b.commands(it.cmd).fillColor(it.cor).fillOpacity(it.opac).strokeColor(it.borda).strokeOpacity(0.9).strokeWidth(it.bw).build();
  const cor = it.est === 'critico' ? clareia(it.cor) : it.cor;
  return b.commands(cmdBarra(it, fr ?? it.fr)).fillColor(cor).fillOpacity(it.opac).strokeColor('#000000').strokeOpacity(0).strokeWidth(0).build();
}
const clareia = h => { const n = parseInt(h.slice(1), 16), c = k => Math.min(255, ((n >> k) & 255) + 50); return '#' + ((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0'); };

const assinatura = it => JSON.stringify(it);

/* ---------- reconcilia: cria, atualiza e apaga só o que mudou ---------- */
let rodando = false, deNovo = false;
const vistos = new Map(); // id → assinatura já aplicada
async function reconcilia() {
  if (rodando) { deNovo = true; return; }
  rodando = true;
  try {
    do {
      deNovo = false;
      if (!(await OBR.scene.isReady())) { vistos.clear(); continue; }
      const tokens = (await OBR.scene.items.getItems(ativo));
      const plano = planeja(tokens), quer = new Map(plano.map(p => [p.id, p]));
      const locais = await OBR.scene.local.getItems(i => i.metadata && i.metadata[TAG]);
      const tem = new Map(locais.map(i => [i.id, i]));
      const apagar = locais.filter(i => !quer.has(i.id)).map(i => i.id);
      const novos = [], muda = [];
      for (const p of plano) {
        const s = assinatura(p);
        if (!tem.has(p.id)) { novos.push(p); }
        else if (vistos.get(p.id) !== s) muda.push(p);
        vistos.set(p.id, s);
      }
      apagar.forEach(id => { vistos.delete(id); mostrado.delete(id); });
      if (apagar.length) await OBR.scene.local.deleteItems(apagar);
      if (novos.length) { await OBR.scene.local.addItems(novos.map(p => constroi(p))); novos.forEach(p => p.tipo === 'barra' && mostrado.set(p.id, p.fr)); }
      if (muda.length) {
        const fixos = muda.filter(p => p.tipo !== 'barra' || !anima(p));
        if (fixos.length) {
          const porId = new Map(fixos.map(p => [p.id, constroi(p)]));
          await OBR.scene.local.updateItems([...porId.keys()], d => d.forEach(x => copia(x, porId.get(x.id))));
        }
      }
      ajustaPulso(plano);
    } while (deNovo);
  } catch (e) { console.warn('[Almas Impuras] barras:', e); }
  rodando = false;
}
function copia(x, n) {
  x.position = n.position; x.zIndex = n.zIndex; x.visible = n.visible;
  if (n.commands) { x.commands = n.commands; x.style = n.style; }
  if (n.text) x.text = n.text;
}

/* ---------- animação: a barra desliza até o valor novo; o pedaço perdido some aos poucos ---------- */
function anima(p) {
  const de = mostrado.get(p.id);
  mostrado.set(p.id, p.fr);
  if (C.qual === 'desempenho' || de == null || Math.abs(de - p.fr) < 0.001) return false;
  const passo = C.qual === 'alta' ? 33 : 90, dur = C.qual === 'alta' ? 480 : 360, t0 = performance.now();
  clearInterval(anims.get(p.id));
  const fantasma = C.qual === 'alta' && p.fr < de ? p.id.replace(/:f$/, ':g') : null;
  if (fantasma) OBR.scene.local.addItems([comum(buildPath(), { ...p, id: fantasma, z: 3 }).commands(anel(p.ra, p.rb, ...faixa(p, p.fr, de))).fillColor('#fff1e0').fillOpacity(0.85).strokeWidth(0).build()]).catch(() => { });
  const id = setInterval(async () => {
    const k = limita((performance.now() - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3), fr = de + (p.fr - de) * e;
    const n = constroi(p, fr);
    try {
      await OBR.scene.local.updateItems([p.id], d => d.forEach(x => copia(x, n)), k < 1);
      if (fantasma) await OBR.scene.local.updateItems([fantasma], d => d.forEach(x => { x.style.fillOpacity = 0.85 * (1 - k); }), k < 1);
    } catch (_) { }
    if (k >= 1) { clearInterval(id); anims.delete(p.id); if (fantasma) OBR.scene.local.deleteItems([fantasma]).catch(() => { }); }
  }, passo);
  anims.set(p.id, id);
  return true;
}
function faixa(p, a, b) { const [, xa] = trecho(p.lado, p.arco, a), [, xb] = trecho(p.lado, p.arco, b); return [xa, xb]; }

/* vida crítica pisca devagar (só na qualidade alta) */
function ajustaPulso(plano) {
  const crit = plano.filter(p => p.tipo === 'barra' && p.est === 'critico' && p.id.endsWith(':pv:f') || (p.tipo === 'barra' && p.est === 'critico' && p.id.endsWith(':pm:f')));
  clearInterval(pulso); pulso = null;
  if (C.qual !== 'alta' || !crit.length) return;
  const ids = crit.map(p => p.id), base = C.opac;
  pulso = setInterval(() => {
    const o = base * (0.62 + 0.38 * (0.5 + 0.5 * Math.sin(performance.now() / 260)));
    OBR.scene.local.updateItems(i => ids.includes(i.id), d => d.forEach(x => { x.style.fillOpacity = o; }), true).catch(() => { });
  }, 110);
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
async function ajustaMenu(sel) {
  try {
    const id = (sel || (await OBR.player.getSelection()) || [])[0];
    const it = id ? (await OBR.scene.items.getItems([id]))[0] : null, f = it && fichaDe(it);
    if (!f) return;
    const pode = podeEditar(it, f, papel, OBR.player.id), v = visao(it, f, papel, sala);
    await menuPainel(alturaMenu(f, pode, v === 'pct' && !pode));
  } catch (e) { }
}
async function menus() {
  await menuPainel(alturaMenu(FICHA_PADRAO(), true, false));
  await OBR.contextMenu.create({
    id: ID + '/ativar',
    icons: [{ icon: url('icone.svg'), label: 'Ativar ficha de Almas Impuras', filter: { every: [{ key: 'type', value: 'IMAGE' }, { key: 'layer', value: 'MAP', operator: '!=' }, { key: ['metadata', META], value: undefined }], permissions: ['UPDATE'] } }],
    async onClick(ctx) {
      await OBR.scene.items.updateItems(ctx.items.map(i => i.id), d => d.forEach(x => { if (!x.metadata[META]) x.metadata[META] = FICHA_PADRAO(); }));
      OBR.notification.show('Ficha de Almas Impuras ativada. Toque de novo no token para abrir o painel.', 'SUCCESS');
    }
  });
}

/* ---------- liga tudo ---------- */
OBR.onReady(async () => {
  papel = await OBR.player.getRole();
  await menus();
  const lerSala = m => { sala = salaDe(m); };
  lerSala(await OBR.room.getMetadata());
  OBR.room.onMetadataChange(m => { const a = JSON.stringify(sala); lerSala(m); if (JSON.stringify(sala) !== a) reconcilia(); });
  OBR.player.onChange(async p => { if (p.role !== papel) { papel = p.role; reconcilia(); } ajustaMenu(p.selection); });
  const pronta = async ok => { if (ok) { dpi = await OBR.scene.grid.getDpi(); reconcilia(); } else { vistos.clear(); mostrado.clear(); } };
  OBR.scene.onReadyChange(pronta);
  OBR.scene.grid.onChange(g => { if (g && g.dpi && g.dpi !== dpi) { dpi = g.dpi; reconcilia(); } });
  OBR.scene.items.onChange(() => { reconcilia(); ajustaMenu(); });
  window.addEventListener('storage', e => { if (e.key === 'ai-obr:cfg') { C = cfg(); vistos.clear(); reconcilia(); } });
  if (await OBR.scene.isReady()) pronta(true);
});
