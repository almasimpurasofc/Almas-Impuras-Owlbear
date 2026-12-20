/* Painel da extensão "Almas Impuras · Auras": aplica, atualiza e remove a aura dos tokens selecionados.
   A aura vai na metadata do token (salva na cena, todos veem); quem desenha é a página de fundo (auras-fundo.js). */
import OBR from '@owlbear-rodeo/sdk';
import { AURA, EFEITOS, GRUPOS, FORMAS, ALCANCES, MAX_CASAS, auraDe, novaAura, planoAura, CORPO } from './auras.js';

const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tokenOk = t => t && ['CHARACTER', 'MOUNT', 'PROP'].includes(t.layer);
const PREF = 'ai-obr:aura-ultima';

export function criaPainel(obr = OBR) {
  const lembra = (() => { try { return JSON.parse(localStorage.getItem(PREF) || 'null'); } catch { return null; } })() || {};
  const st = { e: Object.hasOwn(EFEITOS, lembra.e) ? lembra.e : 'fogo', f: lembra.f === 'quadrado' ? 'quadrado' : 'circulo', n: +lembra.n > 0 ? +lembra.n : 2,
    grupo: 'el', sel: [], escala: { m: 1.5, u: 'm' }, aviso: '', papel: 'PLAYER' };
  st.grupo = EFEITOS[st.e][1];
  const metros = n => (Math.round(n * st.escala.m * 10) / 10).toLocaleString('pt-BR') + ' ' + st.escala.u;
  const guarda = () => { try { localStorage.setItem(PREF, JSON.stringify({ e: st.e, f: st.f, n: st.n })); } catch { } };

  function desenha() {
    const sel = st.sel, comAura = sel.filter(auraDe);
    $('#alvo').innerHTML = sel.length
      ? `<b>${sel.length === 1 ? esc(sel[0].name || 'Token') : sel.length + ' tokens'}</b><small>${comAura.length ? (sel.length === 1 ? 'Já tem aura · ' + esc(EFEITOS[auraDe(sel[0]).e][0]) : comAura.length + ' com aura') : 'Sem aura'}</small>`
      : '<b>Nenhum token</b><small>Selecione um ou mais tokens no mapa</small>';
    $('#grupos').innerHTML = GRUPOS.map(([g, n]) => `<button type="button" data-grupo="${g}" aria-pressed="${st.grupo === g}">${n}</button>`).join('');
    $('#efeitos').innerHTML = Object.entries(EFEITOS).filter(([, v]) => v[1] === st.grupo).map(([id, [n, , , c1, c2, c3]]) =>
      `<button type="button" class="ef" data-e="${id}" aria-pressed="${st.e === id}" style="--c1:${c1};--c2:${c2};--c3:${c3}"><i></i><span>${esc(n)}</span></button>`).join('');
    $('#formas').innerHTML = FORMAS.map(([f, n]) => `<button type="button" data-f="${f}" aria-pressed="${st.f === f}"><i class="fm ${f}"></i>${n}</button>`).join('');
    $('#alcances').innerHTML = ALCANCES.map(n => `<button type="button" data-n="${n}" aria-pressed="${st.n === n}">${metros(n)}</button>`).join('');
    const campo = $('#casas');
    if (document.activeElement !== campo) campo.value = String(st.n * st.escala.m).replace('.', ',');
    $('#unid').textContent = st.escala.u + ' · ' + st.n.toLocaleString('pt-BR') + (st.n === 1 ? ' casa' : ' casas');
    const atualiza = sel.length && comAura.length === sel.length;
    $('#aplicar').textContent = atualiza ? 'Atualizar aura' : 'Aplicar aura';
    $('#aplicar').disabled = !sel.length;
    $('#remover').disabled = !comAura.length;
    $('#aviso').textContent = st.aviso;
    previa.muda(st);
  }
  let pedido=0;
  async function leSelecao(ids,itens) {
    const seq=itens?pedido:++pedido;
    ids = ids || (await obr.player.getSelection()) || [];
    const its = itens || (ids.length ? await obr.scene.items.getItems(ids) : []);
    if(seq!==pedido)return;
    const sel=its.filter(tokenOk);
    if(itens && sel.length===st.sel.length && sel.every((t,i)=>{
      const antes=st.sel[i];
      return t.id===antes.id && t.name===antes.name && JSON.stringify(auraDe(t))===JSON.stringify(auraDe(antes));
    }))return;
    st.sel = sel;
    /* um token com aura: o painel mostra a aura dele, para ajustar */
    const a = st.sel.length === 1 && auraDe(st.sel[0]);
    if (a) { st.e = a.e; st.f = a.f; st.n = a.n; st.grupo = EFEITOS[a.e][1]; }
    st.aviso = '';
    desenha();
  }
  async function muda(fn, txt) {
    const ids = st.sel.map(t => t.id);
    if (!ids.length) return;
    try {
      await obr.scene.items.updateItems(ids, l => l.forEach(fn));
      st.aviso = txt;
    } catch (e) {
      st.aviso = 'Sem permissão para mudar algum token. Peça ao mestre.';
    }
    await leSelecao(ids);
    st.aviso = st.aviso;
    $('#aviso').textContent = st.aviso;
  }
  const aplicar = () => {
    guarda();
    const nova = novaAura(st.e, st.f, st.n, obr.player.id);
    return muda(x => { x.metadata[AURA] = nova; }, `Aura de ${EFEITOS[st.e][0]} em ${st.sel.length === 1 ? (st.sel[0].name || 'token') : st.sel.length + ' tokens'}.`);
  };
  const remover = () => muda(x => { delete x.metadata[AURA]; }, 'Aura removida.');

  document.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.grupo) { st.grupo = b.dataset.grupo; return desenha(); }
    if (b.dataset.e) { st.e = b.dataset.e; guarda(); return desenha(); }
    if (b.dataset.f) { st.f = b.dataset.f; guarda(); return desenha(); }
    if (b.dataset.n) { st.n = +b.dataset.n; guarda(); return desenha(); }
    if (b.id === 'aplicar') return aplicar();
    if (b.id === 'remover') return remover();
  });
  $('#casas').addEventListener('change', ev => {
    const m = Number(String(ev.target.value).replace(',', '.'));
    if (!(m > 0)) { st.aviso = 'Informe o alcance em ' + st.escala.u + '.'; return desenha(); }
    st.n = Math.min(MAX_CASAS, Math.max(0.5, Math.round(m / st.escala.m * 2) / 2));
    st.aviso = ''; guarda(); desenha();
  });

  const previa = criaPrevia($('#previa'));
  return {
    st, desenha, leSelecao, aplicar, remover,
    async inicia() {
      st.papel = await obr.player.getRole().catch(() => 'PLAYER');
      try { const e = await obr.scene.grid.getScale(); if (e && e.parsed && e.parsed.multiplier > 0) st.escala = { m: e.parsed.multiplier, u: e.parsed.unit || 'm' }; } catch { }
      desenha();
      obr.player.onChange(p => leSelecao(p.selection || []));
      obr.scene.items.onChange(itens => {
        if(!st.sel.length)return;
        const ids=new Set(st.sel.map(t=>t.id));
        leSelecao([],itens.filter(t=>ids.has(t.id)));
      });
      await leSelecao();
    }
  };
}

/* prévia no painel: o MESMO shader do mapa, em WebGL, sobre uma grade de pergaminho com um token no meio */
function criaPrevia(canvas) {
  const gl = canvas && canvas.getContext('webgl', { premultipliedAlpha: true, antialias: true });
  let atual = null, ativo = true;
  if (!gl) return { muda() { } };
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = 'precision highp float;\n' + CORPO + `
uniform vec2 tela;
uniform float tokR;
void main(){
  vec2 px = vec2(gl_FragCoord.x, tela.y - gl_FragCoord.y);
  vec2 off = (tela - size) * 0.5;
  vec2 c = px - off;
  vec3 fundo = vec3(0.86, 0.76, 0.58) - 0.032 * cos(px.x*.053+px.y*.04);
  float g = cel * size.x * 0.5;                     /* uma casa em pixels */
  vec2 m = mod(px - tela * 0.5 + g * 0.5, g);
  fundo = mix(fundo, vec3(0.55, 0.45, 0.32), 0.45 * (1.0 - smoothstep(0.0, 1.2, min(m.x, m.y))));
  float dt = length(px - tela * 0.5);
  fundo = mix(fundo, vec3(0.28, 0.12, 0.14), (1.-smoothstep(tokR - 1., tokR + 1., dt)));
  fundo = mix(fundo, vec3(0.85, 0.66, 0.3), faixa(dt - tokR, 1.6));
  vec4 o = (c.x >= 0.0 && c.y >= 0.0 && c.x <= size.x && c.y <= size.y) ? aura(c) : vec4(0.0);
  gl_FragColor = vec4(o.rgb + fundo * (1.0 - o.a), 1.0);
}`;
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.warn('[Auras] prévia', e); window.__previaErro = String(e.message || e); return { muda() { } }; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const lp = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  const loc=new Map();
  const U=n=>{if(!loc.has(n))loc.set(n,gl.getUniformLocation(prog,n));return loc.get(n);};
  let anterior,w=0,h=0,raf;
  const solicitar=()=>{if(ativo && raf==null)raf=requestAnimationFrame(quadro);};
  const t0 = performance.now();
  function quadro() {
    raf=null;
    if (!ativo || !atual) return;
    const W = canvas.width, H = canvas.height;
    if(anterior!==atual||W!==w||H!==h){
      anterior=atual;w=W;h=H;
      /* casa da prévia: cabe a aura inteira no quadro */
      const casas = 1 + 2 * atual.n + 0.8, d = Math.min(W, H) / casas;
      const g = { cx: 0, cy: 0, r: d / 2 }, blk = { x: -0.5, y: -0.5, n: 1 };
      const p = planoAura('previa', g, blk, atual, d);
      gl.viewport(0, 0, W, H);
      gl.uniform2f(U('size'), p.w, p.w);
      gl.uniform2f(U('tela'), W, H);
      gl.uniform1f(U('tokR'), d * 0.42);
      for (const { name, value } of p.uni) typeof value === 'number' ? gl.uniform1f(U(name), value) : gl.uniform3f(U(name), value.x, value.y, value.z);
    }
    gl.uniform1f(U('time'), (performance.now() - t0) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    solicitar();
  }
  document.addEventListener('visibilitychange', () => { ativo = !document.hidden; if (ativo) solicitar(); });
  return { muda(st) { const ia = !atual; atual = { e: st.e, f: st.f, n: Math.min(st.n, 6) }; if (ia) solicitar(); } };
}

if (typeof window !== 'undefined' && !window.__semIniciar) OBR.onReady(() => criaPainel().inicia());
