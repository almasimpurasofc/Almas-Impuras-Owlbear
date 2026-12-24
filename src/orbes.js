/* Orbes de vidro da janela Ficha (0.41.1) e das Estatísticas do token (0.41.2): os mesmos da ficha do aplicativo (`src/orbes.js` de lá; o desenho e a física são cópia, mudou lá, mudar aqui).
 - A Vida e a Mana são líquido numa esfera de vidro e balançam com o aparelho (`devicemotion`), só com o painel à vista; parado, nada redesenha.
 - No mapa próprio e no aplicativo o sensor chega. No Owlbear, a página de fora pode não repassar o sensor: aí o líquido só se mexe quando o valor muda.
 - Qualidade gráfica Equilibrada ou Desempenho: metade dos quadros. "Reduzir movimento": vidro parado. Sem WebGL: o desenho antigo, só CSS.
 monta(caixa, id) depois de redesenhar; cada orbe (`.fv-o` na Ficha, `.bl` no painel) tem data-orb (pv/pm) e data-p (0 a 1). */
import { cfg } from './comum.js';

const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;
uniform vec2 o;uniform float s,h,ag,t;uniform vec3 u,ca,cb;uniform vec3 b[6];
float onda(vec3 p){return ag*(.055*sin(p.x*5.+t*7.)+.035*sin(p.z*6.-t*8.3+1.)+.022*sin(p.x*11.-t*12.+p.z*4.));}
void main(){
vec2 q=(gl_FragCoord.xy-o)/s*2.-1.;float r=length(q),px=2./s;
float mask=1.-smoothstep(1.-px*2.,1.,r);if(mask<=0.){gl_FragColor=vec4(0.);return;}
float z=sqrt(max(0.,1.-r*r));
/* vidro vazio: escurece um pouco o que está atrás e deixa a foto passar */
vec3 cor=vec3(.050,.024,.032)*(.7+.5*q.y);float al=.40+.42*smoothstep(.55,1.,r);
/* o líquido fica numa cavidade menor, com a espessura do vidro em volta */
vec2 c=q/.925;float rc=length(c);
if(rc<1.){
  float zc=sqrt(1.-rc*rc),apx=px*1.6,borda=1.-smoothstep(1.-px*3.,1.,rc);
  vec3 F=vec3(c,zc),B=vec3(c,-zc);
  float df=dot(F,u)-h-onda(F),dt=dot(B,u)-h-onda(B);
  float frente=1.-smoothstep(-apx,apx,df),fundo=1.-smoothstep(-apx,apx,dt);
  /* face de cima do líquido, vista por dentro do vidro */
  float zs=clamp((h-dot(c,u.xy))/max(u.z,.05),-zc,zc);vec3 S=vec3(c,zs);
  float br=.5+.5*sin(S.x*9.+S.z*7.+t*3.);
  vec3 topo=mix(ca*.62,ca*1.12+.10,smoothstep(-.8,.9,S.z*-.6+S.x*-.5))+ag*br*.10;
  float a1=fundo*(1.-frente)*borda;cor=mix(cor,topo,a1*.92);al=mix(al,1.,a1*.90);
  /* corpo do líquido: mais claro perto da superfície e onde a luz se junta no fundo */
  float prof=clamp((h-dot(F,u))/1.5,0.,1.);
  vec3 liq=mix(ca,cb,pow(prof,.50));
  float veio=sin(c.x*4.+sin(c.y*5.+t*.7)*1.3+t*.5)*sin(c.y*4.6-t*.6+c.x*2.);
  liq*=1.+.10*veio;
  liq*=.62+.50*zc;
  liq+=ca*.55*exp(-dot(c-vec2(.34,-.60),c-vec2(.34,-.60))*7.);
  for(int i=0;i<6;i++){float rb=b[i].z;if(rb>0.){float d=length(c-b[i].xy)/rb;
    liq+=(ca*.6+.25)*(smoothstep(.62,.92,d)*(1.-smoothstep(.92,1.08,d))*.8+(1.-smoothstep(.0,.42,length(c-b[i].xy-vec2(-.35,.35)*rb)/rb))*.9);}}
  /* menisco: a linha clara onde a superfície encosta no vidro */
  liq+=(ca*.5+.35)*(1.-smoothstep(0.,.055,abs(df)))*.75;
  float a2=frente*borda;cor=mix(cor,liq,a2);al=mix(al,1.,a2*.97);
  cor+=(ca*.4+.2)*a1*(1.-smoothstep(0.,.03,abs(dt)))*.6;
}
/* vidro: borda, janela de luz em cima e reflexo fino embaixo, que escorregam um pouco com a inclinação */
float fr=pow(1.-z,2.6);
cor*=1.-.45*smoothstep(.88,1.,r);
vec3 luz=vec3(1.,.95,.92);
float g=atan(q.x+u.x*.10,q.y)+.50+u.x*.35;
float janela=smoothstep(.66,.74,r)*(1.-smoothstep(.83,.92,r))*(1.-smoothstep(.34,.72,abs(g)));
float ponto=1.-smoothstep(.02,.085,length(q-vec2(.56+u.x*.05,.56)));
float g2=atan(q.x-u.x*.10,-q.y)-.70;
float baixo=smoothstep(.84,.89,r)*(1.-smoothstep(.92,.96,r))*(1.-smoothstep(.25,.85,abs(g2)));
float veu=(1.-smoothstep(.0,.62,length((q-vec2(-.16,.50))*vec2(.85,1.45))))*.13;
vec3 br=luz*(janela*.62+ponto*.55+veu+fr*.20)+mix(luz,ca,.6)*baixo*.55;
float ba=clamp(max(max(br.r,br.g),br.b),0.,1.);
gl_FragColor=vec4(cor*al*(1.-ba*.35)+br,max(al,ba))*mask;
}`;
const COR = { pv: [[.90, .13, .20], [.27, .012, .05]], pm: [[.20, .47, .95], [.022, .085, .34]] };
const reduz = matchMedia('(prefers-reduced-motion: reduce)');
const orb = k => ({ k, h: null, vh: 0, alvo: 0, u: [0, .97, .24], v: [0, 0, 0], ag: 0, b: Array.from({ length: 6 }, () => [0, 0, 0, 0]), w: k === 'pv' ? 9.6 : 10.8, cv: null, cx: null });
const O = { pv: orb('pv'), pm: orb('pm') };
let gl = null, tela = null, L = null, morto = false, caixa = null, ficha = null, vis = false, raf = 0, antes = 0, tempo = 0, ouvindo = false, calmo = 0;
let sens = null;          // último "para cima" do aparelho, já filtrado
const alvoU = () => sens || [0, .97, .24];

let quieto = false, leve = false;       // quieto: vidro parado ("reduzir movimento"); leve: metade dos quadros e menos pontos
const vequieto = () => { quieto = reduz.matches; leve = cfg().qual !== 'alta'; };
const parado = () => quieto;
const nivel = p => p <= 0 ? -1.3 : -1.02 + 1.86 * Math.min(1, p);   // cheio ainda deixa um pouco de ar, para o balanço aparecer

function liga() {
  if (gl || morto) return !!gl;
  tela = document.createElement('canvas');
  gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) { morto = true; return false; }
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (window.console) console.warn('orbes', gl.getProgramInfoLog(p), gl.getError()); gl = null; morto = true; return false; }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  L = {}; ['o', 's', 'h', 'ag', 't', 'u', 'ca', 'cb', 'b'].forEach(n => { L[n] = gl.getUniformLocation(p, n); });
  // a placa de vídeo foi tomada (outro aplicativo, memória): volta ao desenho antigo e tenta de novo no próximo redesenho
  tela.addEventListener('webglcontextlost', () => { gl = null; solta(); });
  return true;
}
function solta() { cancelAnimationFrame(raf); raf = 0; ouve(false); if (caixa) caixa.querySelectorAll('[data-orb].vidro').forEach(e => { e.classList.remove('vidro'); const c = e.querySelector('canvas'); if (c) c.remove(); }); }

/* ---------- física ---------- */
function passo(x, dt) {
  const a = alvoU();
  for (let i = 0; i < 3; i++) { x.v[i] += ((a[i] - x.u[i]) * x.w * x.w - x.v[i] * 2.5) * dt; x.u[i] += x.v[i] * dt; }
  const m = Math.hypot(...x.u) || 1; for (let i = 0; i < 3; i++) x.u[i] /= m;
  x.vh += ((x.alvo - x.h) * 62 - x.vh * 6.5) * dt; x.h += x.vh * dt;
  x.ag = Math.min(1, x.ag + Math.hypot(...x.v) * dt * .55) * Math.exp(-1.25 * dt);
}
function bolhas(x, dt) {
  const n = Math.hypot(x.u[0], x.u[1]) || 1, ux = x.u[0] / n, uy = x.u[1] / n;
  for (const b of x.b) {
    if (b[2] <= 0) { if (x.ag > .10 && x.h > -.75 && Math.random() < dt * x.ag * 2.6) { const a = Math.random() * 6.28, r = Math.random() * .7; b[0] = Math.cos(a) * r; b[1] = Math.sin(a) * r; b[2] = .035 + Math.random() * .05; b[3] = Math.random() * 6; if (b[0] * x.u[0] + b[1] * x.u[1] > x.h - .25) b[2] = 0; } continue; }
    const s = (.30 + b[2] * 5) * dt; b[0] += ux * s + Math.sin(tempo * 6 + b[3]) * .10 * dt; b[1] += uy * s;
    if (b[0] * x.u[0] + b[1] * x.u[1] > x.h - b[2] * .8 || Math.hypot(b[0], b[1]) > .96) b[2] = 0;
  }
}

/* ---------- desenho ---------- */
function pinta() {
  const xs = Object.values(O).filter(x => x.cv && x.cv.isConnected); if (!xs.length || !gl) return;
  const n = xs[0].cv.width; if (tela.width !== n * 2 || tela.height !== n) { tela.width = n * 2; tela.height = n; }
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(L.s, n); gl.uniform1f(L.t, tempo);
  xs.forEach((x, i) => {
    gl.viewport(i * n, 0, n, n); gl.uniform2f(L.o, i * n, 0); gl.uniform1f(L.h, x.h); gl.uniform1f(L.ag, x.ag); gl.uniform3fv(L.u, x.u); gl.uniform3fv(L.ca, COR[x.k][0]); gl.uniform3fv(L.cb, COR[x.k][1]);
    gl.uniform3fv(L.b, x.b.flatMap(b => [b[0], b[1], b[2]])); gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  xs.forEach((x, i) => { x.cx.clearRect(0, 0, n, n); x.cx.drawImage(tela, i * n, 0, n, n, 0, 0, n, n); });
}
const ativo = () => gl && vis && !document.hidden && !parado();
function quadro(agora) {
  raf = 0; if (!ativo()) { ouve(false); return; }
  raf = requestAnimationFrame(quadro);
  const d = agora - antes; if (d < (leve ? 30 : 14)) return;   // telas de 90/120 Hz: 60 quadros bastam
  antes = agora; const dt = Math.min(.05, d / 1000), n = Math.max(1, Math.ceil(dt / .009)); tempo += dt;
  let mexe = 0; const a = alvoU();
  for (const x of Object.values(O)) { if (x.h == null) continue; for (let i = 0; i < n; i++) passo(x, dt / n); bolhas(x, dt); mexe = Math.max(mexe, x.ag, Math.hypot(...x.v), Math.abs(x.vh), Math.abs(x.alvo - x.h), Math.hypot(a[0] - x.u[0], a[1] - x.u[1]), x.b.some(b => b[2] > 0) ? 1 : 0); }
  pinta();
  calmo = mexe < .012 ? calmo + dt : 0; if (calmo > .4) { cancelAnimationFrame(raf); raf = 0; }   // parado: nada a desenhar até o próximo movimento
}
function acorda() { calmo = 0; if (ativo()) { ouve(true); if (!raf) { antes = performance.now() - 16; raf = requestAnimationFrame(quadro); } } else ouve(false); }

/* ---------- sensor ---------- */
// o iPhone dá a gravidade com o sinal trocado. Não reconhecer por requestPermission: o Chromium novo (Android e computador) também tem essa função
const ios = () => !!(window.CSS && CSS.supports('-webkit-touch-callout', 'none'));
function sente(e) {
  const g = e.accelerationIncludingGravity; if (!g || g.x == null || g.y == null) return;
  const k = (ios() ? -1 : 1) / 9.81, r = ((screen.orientation && screen.orientation.angle) || 0) * Math.PI / 180, x = g.x * k, y = g.y * k, z = (g.z || 0) * k;
  // do aparelho para a tela (deitada ou em pé)
  let sx = x * Math.cos(r) - y * Math.sin(r), sy = x * Math.sin(r) + y * Math.cos(r); const m = Math.hypot(sx, sy);
  // aparelho deitado na mesa: não há "para baixo" na tela, então o líquido fica de pé e só acompanha um pouco
  sy += Math.max(0, .55 - m) * 1.3;
  const sz = Math.max(-.12, Math.min(.40, z * .42 + .06)), q = Math.hypot(sx, sy) || 1, f = Math.min(1.25, Math.max(.8, q)) / q, novo = [sx * f, sy * f, sz], n = Math.hypot(...novo);
  for (let i = 0; i < 3; i++) novo[i] /= n;
  if (!sens) { sens = novo; acorda(); return; }
  const d = Math.hypot(novo[0] - sens[0], novo[1] - sens[1], novo[2] - sens[2]);
  for (let i = 0; i < 3; i++) sens[i] += (novo[i] - sens[i]) * .45;
  const sac = Math.abs(q - 1); if (sac > .25) for (const o of Object.values(O)) o.ag = Math.min(1, o.ag + sac * .10);   // chacoalhar
  if (d > .012 || sac > .25) acorda();
}
function ouve(sim) { if (sim === ouvindo) return; ouvindo = sim; if (sim) addEventListener('devicemotion', sente); else removeEventListener('devicemotion', sente); }
let pediu = false;
document.addEventListener('click', e => {
  if (pediu || !ios() || !e.target.closest('[data-orb]')) return; pediu = true;
  if (typeof DeviceMotionEvent.requestPermission === 'function') DeviceMotionEvent.requestPermission().catch(() => {});
}, true);

/* ---------- ligação com a ficha ---------- */
const olho = 'IntersectionObserver' in window ? new IntersectionObserver(l => { vis = l[l.length - 1].isIntersecting; acorda(); }) : null;
export function monta(cx, id) {
  const es = [...cx.querySelectorAll('[data-orb][data-p]')]; if (!es.length) return;
  vequieto(); if (!liga()) return;
  caixa = cx; const outra = ficha !== id; ficha = id; const dpr = Math.min(leve ? 1.5 : 2.5, devicePixelRatio || 1);
  es.forEach(e => {
    const x = O[e.dataset.orb], h = nivel(+e.dataset.p); if (!x) return;
    const n = Math.round((e.clientWidth || 104) * dpr);
    if (!x.cv) { x.cv = document.createElement('canvas'); x.cv.setAttribute('aria-hidden', 'true'); x.cx = x.cv.getContext('2d'); }
    if (x.cv.width !== n) x.cv.width = x.cv.height = n;
    const ninho = e.querySelector(':scope > i') || e; if (x.cv.parentNode !== ninho) ninho.prepend(x.cv); e.classList.add('vidro');
    if (x.h == null || outra || parado()) { x.h = h; x.vh = 0; } else if (Math.abs(h - x.alvo) > .001) { x.ag = Math.min(1, x.ag + .22 + Math.abs(h - x.alvo) * .5); x.v[0] += (Math.random() < .5 ? -1 : 1) * (.5 + Math.abs(h - x.alvo) * 1.6); }
    x.alvo = h;
    if (parado()) { x.u = [0, .97, .24]; x.v = [0, 0, 0]; x.ag = 0; x.b.forEach(b => { b[2] = 0; }); }
  });
  const larg = es[0].clientWidth; if (larg) pinta();
  if (olho) { olho.disconnect(); olho.observe(es[0]); } else vis = true;
  acorda();
}
document.addEventListener('visibilitychange', acorda);
const refaz = () => { if (caixa) monta(caixa, ficha); };
addEventListener('resize', refaz); reduz.addEventListener && reduz.addEventListener('change', refaz);
export const estado = () => ({ pv: { h: O.pv.h, u: [...O.pv.u], ag: O.pv.ag }, pm: { h: O.pm.h, u: [...O.pm.u], ag: O.pm.ag }, rodando: !!raf, ouvindo, gl: !!gl });
