/* Marcar ponto no mapa (0.37.0): ferramenta de um toque. Todos veem, por alguns segundos, um sinal na cor do elemento
   de quem marcou, com o nome. Nada fica salvo na cena: só um aviso entre os aparelhos (canal PONTO) e desenhos locais. */
import OBR, { buildEffect, buildPath, buildText, Command } from '@owlbear-rodeo/sdk';
import { ID, fichaDe, podeEditar, ELEMENTOS } from './comum.js';
import { coresEfx } from './efeitos.js';
import { reproduzir } from './vfx.js';
import { depois } from './relogio.js';

export const PONTO = ID + '/ponto', FERR_PONTO = ID + '/marcar';
const MS = 3600, ESPERA = 350;
const v3 = h => { const n = parseInt(h.slice(1), 16); return { x: (n >> 16 & 255) / 255, y: (n >> 8 & 255) / 255, z: (n & 255) / 255 }; };

/* quatro setas que fecham no ponto, losango girando e duas ondas; fundo escuro atrás para aparecer em mapa claro */
export const PONTO_SKSL = `
uniform float2 size;
uniform float3 ca;
uniform float3 cb;
uniform float prog;
float sat(float x){return clamp(x,0.,1.);}
float luz(float d,float w){float q=d/w;return 1./(1.+q*q*q*q);}
half4 main(float2 coord){
  float2 p=(coord/size-.5)*2.;
  float r=length(p);
  if(r>=1.)return half4(0.);
  float s=prog*3.6;
  float vida=smoothstep(0.,.05,prog)*(1.-smoothstep(.84,1.,prog));
  float cai=1.-exp(-7.*s);
  float g=s*1.1;
  float2 q=float2(p.x*cos(g)-p.y*sin(g),p.x*sin(g)+p.y*cos(g));
  float pulso=.5+.5*cos(s*5.2);
  float lado=.085+.02*pulso;
  float los=abs(q.x)+abs(q.y)-lado;
  float cheio=1.-smoothstep(-.012,.012,los);
  float contorno=luz(los,.016);
  float raio=.62-.32*cai+.022*pulso;
  float2 a=abs(p);
  float m=max(a.x,a.y);
  float n=min(a.x,a.y);
  float seta=(1.-smoothstep(-.012,.012,n-.62*(m-raio)))*step(raio,m)*(1.-smoothstep(raio+.115,raio+.135,m));
  float aro=luz(r-raio+.075,.014)*.75;
  float ondas=0.;
  for(int i=0;i<2;i++){
    float u=fract(s/1.5-float(i)*.5);
    float viva=step(float(i)*.75,s);
    ondas+=viva*luz(r-.2-.72*u,.012+.03*(1.-u))*(1.-u)*(1.-u);
  }
  float brilho=.55*exp(-r*r*26.)*(.7+.3*pulso);
  float claro=sat(cheio+contorno*.7+seta*.9+aro+ondas+brilho);
  float sombra=.64*exp(-r*r*6.)*(1.-r);
  float3 cor=mix(ca,cb,sat(cheio*.85+contorno*.5+seta*.45+ondas*.25));
  float al=sat(claro+sombra*(1.-claro))*vida;
  return half4(cor*claro*vida,al);
}`;

const n = x => Number.isFinite(x) && Math.abs(x) < 1e8;
/* só o que tem forma certa vira desenho */
export function lePonto(d) {
  if (!d || !n(d.x) || !n(d.y)) return null;
  return { x: d.x, y: d.y, el: ELEMENTOS.some(e => e[0] === d.el) ? d.el : '', n: typeof d.n === 'string' ? d.n.replace(/\s+/g, ' ').trim().slice(0, 24) : '' };
}
/* elemento de quem marca: o token selecionado que controla ou, sem ele, o primeiro personagem próprio com mana */
export function elementoDe(itens, sel, papel, eu) {
  const meus = itens.filter(i => { const f = fichaDe(i); return f?.mana?.[0] && podeEditar(i, f, papel, eu); });
  const t = meus.find(i => sel.includes(i.id)) || (papel === 'GM' ? null : meus.find(i => fichaDe(i).jog?.includes(eu)) || meus[0]);
  return t ? fichaDe(t).mana[0] : '';
}

export async function marcador(ctx) {
  const vivos = new Map();   // conexão → apaga
  let ultimo = 0, serie = 0;
  async function mostra(p, de) {
    vivos.get(de)?.();
    const [ca, cb] = coresEfx(p.el), D = ctx.dpi(), C = ctx.cfg(), id = `${PONTO}/${++serie}`;
    /* o mesmo tamanho na tela com o mapa afastado (celular): no mínimo 120 px de sinal e 13 px de letra */
    const z = await OBR.viewport?.getScale?.().catch(() => 1) || 1, lado = Math.max(D * 2.4, 120 / z), fs = Math.max(D * .24, 13 / z);
    const base = b => b.layer('TEXT').locked(true).disableHit(true).disableAutoZIndex(true).name('Ponto marcado · Almas Impuras');
    const w = fs * 16, itens = [], corta = new AbortController(), parado = C.efxv === false || C.qual === 'desempenho';
    if (p.n) itens.push(base(buildText()).id(id + ':n').zIndex(203).plainText(p.n).textType('PLAIN').width(w).height(fs * 1.5).fontSize(fs).fontWeight(800)
      .textAlign('CENTER').textAlignVertical('MIDDLE').padding(0).fillColor('#fff6e6').strokeColor('#000000').strokeOpacity(.9).strokeWidth(fs * .13)
      .position({ x: p.x - w / 2, y: p.y + lado * .27 }).build());
    if (parado) {   // sem animação: aro e losango parados
      const r = lado * .15, k = r * .55, c = [];
      for (let i = 0; i <= 28; i++) c.push([i ? Command.LINE : Command.MOVE, r * Math.cos(i * Math.PI / 14), r * Math.sin(i * Math.PI / 14)]);
      c.push([Command.CLOSE], [Command.MOVE, 0, -k], [Command.LINE, k, 0], [Command.LINE, 0, k], [Command.LINE, -k, 0], [Command.CLOSE]);
      itens.push(base(buildPath()).id(id + ':a').zIndex(202).commands(c).fillRule('evenodd').fillColor(ca).fillOpacity(.45).strokeColor(cb).strokeOpacity(1).strokeWidth(lado * .014).position({ x: p.x, y: p.y }).build());
    }
    let fora = false, para;
    const apaga = () => { if (fora) return; fora = true; para?.(); corta.abort(); if (vivos.get(de) === apaga) vivos.delete(de); if (itens.length) OBR.scene.local.deleteItems(itens.map(i => i.id)).catch(() => { }); };
    vivos.set(de, apaga);
    if (itens.length) await OBR.scene.local.addItems(itens).catch(() => { });
    if (fora) { if (itens.length) OBR.scene.local.deleteItems(itens.map(i => i.id)).catch(() => { }); return; }
    para = depois(MS, apaga);
    if (parado) return;
    const it = base(buildEffect()).id(id + ':e').zIndex(202).effectType('STANDALONE').blendMode('SRC_OVER').width(lado).height(lado).position({ x: p.x - lado / 2, y: p.y - lado / 2 })
      .sksl(PONTO_SKSL).uniforms([{ name: 'ca', value: v3(ca) }, { name: 'cb', value: v3(cb) }, { name: 'prog', value: 0 }]).build();
    reproduzir(OBR.scene.local, it, MS, false, undefined, corta.signal).catch(console.warn);
  }
  OBR.broadcast.onMessage(PONTO, ({ data, connectionId }) => { const p = lePonto(data); if (p) mostra(p, connectionId || '').catch(console.warn); });
  OBR.scene.onReadyChange(() => { for (const apaga of [...vivos.values()]) apaga(); });

  const icone = new URL('acao/ponto.svg', location.href).href, modo = FERR_PONTO + '/toque';
  await OBR.tool.create({ id: FERR_PONTO, icons: [{ icon: icone, label: 'Marcar ponto (Almas Impuras)' }], defaultMode: modo });
  await OBR.tool.createMode({
    id: modo, icons: [{ icon: icone, label: 'Toque no mapa: todos veem o sinal', filter: { activeTools: [FERR_PONTO] } }], cursors: [{ cursor: 'crosshair' }],
    async onToolClick(c, ev) {
      const agora = Date.now(), p = ev?.pointerPosition;
      if (!p || agora - ultimo < ESPERA) return false;
      ultimo = agora;
      const [sel, nome] = await Promise.all([OBR.player.getSelection(), OBR.player.getName()]);
      const el = elementoDe(ctx.itens(), sel || [], ctx.papel(), OBR.player.id);
      OBR.broadcast.sendMessage(PONTO, { x: p.x, y: p.y, el, n: nome }, { destination: 'ALL' }).catch(console.warn);
      return false;
    }
  });
}
