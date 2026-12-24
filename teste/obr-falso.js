/* Imitação do SDK do Owlbear Rodeo, só para os testes (npm run teste).
   O estado fica em window.top.__obr, então a mesa de teste e as páginas da extensão
   (em iframes, mesma origem) enxergam a mesma cena, como no Owlbear de verdade. */
const T = window.top;
if (!T.__obr) T.__obr = {
  papel: 'GM', eu: 'eu', nome: 'Mestre', sel: [], dpi: 150, sala: {}, jogadores: [{ id: 'j1', name: 'Ana', color: '#e0a030', role: 'PLAYER' }],
  itens: [], locais: [], menus: [], avisos: [], ouv: {}, atual: 0, cena: {}, ferr: null, modos: {}, acoesF: {}, msgs: []
};
const E = T.__obr;
const ouve = (k, f) => { (E.ouv[k] = E.ouv[k] || []).push(f); return () => { E.ouv[k] = E.ouv[k].filter(x => x !== f); }; };
const emite = (k, v) => (E.ouv[k] || []).slice().forEach(f => { try { f(v); } catch (e) { console.error(e); } });
const copia = o => JSON.parse(JSON.stringify(o));
const filtra = (lista, f) => !f ? lista : Array.isArray(f) ? lista.filter(i => f.includes(i.id)) : lista.filter(f);
let seq = 0;
const novoId = () => 'x' + (++seq) + Math.random().toString(36).slice(2, 6);

function api(chave, evento) {
  return {
    async getItems(f) {
      if (chave === 'locais' && !Array.isArray(f)) E.leiturasLocais=(E.leiturasLocais||0)+1;
      return copia(filtra(E[chave], f));
    },
    async updateItems(f, fn, rapido) {
      if (chave==='locais' && typeof f?.[0]==='object') E.lotesDiretos=(E.lotesDiretos||0)+1;
      const alvo = Array.isArray(f) && f.length && typeof f[0] === 'object' ? f.map(i => i.id) : f;
      const sel = filtra(E[chave], alvo), rascunho = copia(sel); fn(rascunho);
      // Permite simular a perda ou a recusa de quadros sem tocar na cena compartilhada.
      if (chave === 'locais' && E.filtrarQuadro?.(rascunho, rapido) === false) return;
      rascunho.forEach(d => { const i = E[chave].findIndex(x => x.id === d.id); if (i >= 0) E[chave][i] = { ...d, lastModified: new Date().toISOString() }; });
      if (chave === 'locais') E.atual++;
      emite(evento, copia(E[chave]));
    },
    async addItems(l) { E[chave].push(...copia(l)); emite(evento, copia(E[chave])); },
    async deleteItems(ids) { E[chave] = E[chave].filter(i => !ids.includes(i.id)); emite(evento, copia(E[chave])); },
    async getItemBounds() { return { min: { x: 0, y: 0 }, max: { x: 0, y: 0 }, width: 0, height: 0, center: { x: 0, y: 0 } }; },
    async getItemAttachments() { return []; },
    onChange: f => ouve(evento, f)
  };
}

const OBR = {
  isReady: true, isAvailable: true,
  onReady(f) { setTimeout(f, 10); },
  player: {
    get id() { return E.eu; },
    async getConnectionId() { return "x"; }, async getId() { return E.eu; }, async getName() { return E.nome; }, async getRole() { return E.papel; },
    async getSelection() { return E.sel.slice(); }, async select(ids) { E.sel = ids; emite('player', OBR._eu()); },
    async getColor() { return '#d8b25a'; }, onChange: f => ouve('player', f)
  },
  _eu: () => ({ id: E.eu, role: E.papel, name: E.nome, selection: E.sel.slice(), color: '#d8b25a', metadata: {} }),
  party: { async getPlayers() { return copia(E.jogadores); }, onChange: f => ouve('party', f) },
  room: {
    id: 'sala', async getMetadata() { return copia(E.sala); },
    async setMetadata(u) { Object.assign(E.sala, copia(u)); emite('sala', copia(E.sala)); },
    onMetadataChange: f => ouve('sala', f), async getPermissions() { return []; }, onPermissionsChange: () => () => { }
  },
  scene: {
    async isReady() { return true; }, onReadyChange: f => ouve('pronta', f),
    grid: { async getDpi() { return E.dpi; }, onChange: f => ouve('grade', f),
      async getScale() {
        if (new URLSearchParams(location.search).get('grade') === '5ft') return {raw:'5ft', parsed:{multiplier:5,unit:'ft',digits:0}};
        return { raw: '1.5m', parsed: { multiplier: 1.5, unit: 'm', digits: 1 } }; },
      async getDistance(a, b) { return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) / E.dpi; } },
    items: api('itens', 'itens'), local: api('locais', 'locais'),
    async getMetadata() { return copia(E.cena); }, async setMetadata(u) { Object.assign(E.cena, copia(u)); for (const k in u) if (u[k] === undefined) delete E.cena[k]; emite('cena', copia(E.cena)); },
    onMetadataChange: f => ouve('cena', f)
  },
  contextMenu: { async create(m) { E.menus = E.menus.filter(x => x.id !== m.id); E.menus.push(m); }, async remove(id) { E.menus = E.menus.filter(x => x.id !== id); } },
  notification: { async show(m, t) { E.avisos.push([m, t || 'DEFAULT']); } },
  popover: {
    async setHeight(id,h){if(id.endsWith('/turno')){E.turnoAlto=h;emite('turnoAlto',h);return;}if(id.endsWith('/conjurar'))T.document.querySelector('#miraTeste').height=h;},
    async open(o) {
    if(o.id.endsWith('/turno')){E.turno=o;emite('turno',o);return;}
    if(!o.id.endsWith('/conjurar'))return;
    const tela=T.document.createElement('iframe');tela.id='miraTeste';tela.src=o.url;tela.width=o.width;tela.height=o.height;
    T.document.body.append(tela);
  }, async close(id) { if(id.endsWith('/turno')){E.turno=null;emite('turno',null);} if(id.endsWith('/conjurar')) T.document.querySelector('#miraTeste')?.remove(); } },
  modal: { async open(m) { E.modal = m; emite('modal', m); }, async close() { E.modal = null; emite('modal', null); } },
  _ouve: ouve, action: { async setBadgeText() { }, async open() { }, async close() { E.fechou=true; } },
  broadcast: { async sendMessage(c, data, o) { E.msgs.push([c, data]); if(o?.destination!=='REMOTE') emite('msg:' + c, { data, connectionId: 'x' }); }, onMessage: (c, f) => ouve('msg:' + c, f) },
  interaction: { async startItemInteraction(itens){
    const previa=E.previa=copia(itens);
    return [fn=>fn(previa),()=>{if(E.previa===previa)E.previa=null;}];
  }},
  tool: { async remove(id){delete E.ferramentas[id];}, async create(t) { (E.ferramentas ||= {})[t.id] = t; E.ferr = t; }, async createMode(m) { E.modos[m.id] = m; }, async createAction(a) { E.acoesF[a.id] = a; },
    onToolChange: f => ouve('ferr', f), async activateTool(id) { if(E.falhaMira&&id.endsWith('/mapa'))throw Error('Falha de ativação simulada');
      E.ferrAtiva = id; E.modoAtivo=E.ferramentas[id]?.defaultMode; emite('ferr', id); }, async activateMode(t, m) { E.modoAtivo = m; }, async getActiveToolMode(){return undefined;}, async getActiveTool() { return 'x'; } },
  viewport: { async getWidth(){return 720;}, async getHeight(){return 560;}, async getScale(){return E.zoom||1;}, async inverseTransformPoint(p){return {x:p.x,y:p.y};}, async transformPoint(p){return p;} },
  theme: { async getTheme() { return { mode: 'DARK' }; }, onChange: () => () => { } }
};
T.__obrEmite = emite;
export default OBR;

export const Command = { MOVE: 0, LINE: 1, QUAD: 2, CONIC: 3, CUBIC: 4, CLOSE: 5 };

class Gen {
  constructor(tipo, extra) { this.i = { id: novoId(), type: tipo, name: '', visible: true, locked: false, createdUserId: E.eu, zIndex: 0, position: { x: 0, y: 0 }, rotation: 0, scale: { x: 1, y: 1 }, metadata: {}, layer: 'DRAWING', ...extra }; }
  id(v) { this.i.id = v; return this; } name(v) { this.i.name = v; return this; } position(v) { this.i.position = v; return this; }
  layer(v) { this.i.layer = v; return this; } locked(v) { this.i.locked = v; return this; } visible(v) { this.i.visible = v; return this; }
  zIndex(v) { this.i.zIndex = v; return this; } metadata(v) { this.i.metadata = v; return this; } attachedTo(v) { this.i.attachedTo = v; return this; }
  disableHit(v) { this.i.disableHit = v; return this; } disableAutoZIndex(v) { this.i.disableAutoZIndex = v; return this; }
  disableAttachmentBehavior(v) { this.i.disableAttachmentBehavior = v; return this; } scale(v) { this.i.scale = v; return this; } rotation(v) { this.i.rotation = v; return this; }
  build() { return copia(this.i); }
}
class PathB extends Gen {
  constructor() { super('PATH', { commands: [], fillRule: 'nonzero', style: { fillColor: '#000', fillOpacity: 1, strokeColor: '#000', strokeOpacity: 1, strokeWidth: 1, strokeDash: [] } }); }
  commands(v) { this.i.commands = v; return this; } fillRule(v) { this.i.fillRule = v; return this; }
  fillColor(v) { this.i.style.fillColor = v; return this; } fillOpacity(v) { this.i.style.fillOpacity = v; return this; }
  strokeColor(v) { this.i.style.strokeColor = v; return this; } strokeOpacity(v) { this.i.style.strokeOpacity = v; return this; }
  strokeWidth(v) { this.i.style.strokeWidth = v; return this; } strokeDash(v) { this.i.style.strokeDash = v; return this; }
}
class TextB extends Gen {
  constructor() { super('TEXT', { text: { plainText: '', richText: [], type: 'PLAIN', width: 'AUTO', height: 'AUTO', style: { fillColor: '#fff', fillOpacity: 1, strokeColor: '#000', strokeOpacity: 1, strokeWidth: 0, textAlign: 'LEFT', textAlignVertical: 'TOP', fontFamily: 'Roboto', fontSize: 24, fontWeight: 400, lineHeight: 1.5, padding: 8 } } }); }
  plainText(v) { this.i.text.plainText = v; return this; } textType(v) { this.i.text.type = v; return this; }
  width(v) { this.i.text.width = v; return this; } height(v) { this.i.text.height = v; return this; }
}
['fillColor', 'fillOpacity', 'strokeColor', 'strokeOpacity', 'strokeWidth', 'textAlign', 'textAlignVertical', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'padding']
  .forEach(k => { TextB.prototype[k] = function (v) { this.i.text.style[k] = v; return this; }; });
export const buildPath = () => new PathB();
export const buildText = () => new TextB();
class ImgB extends Gen {
  constructor(img, grid) { super('IMAGE', { image: img, grid, text: undefined }); }
}
export const buildImage = (img, grid) => new ImgB(img, grid);
class EffB extends Gen {
  constructor() { super('EFFECT', { width: 100, height: 100, effectType: 'STANDALONE', sksl: '', uniforms: [], blendMode: 'SRC_OVER' }); }
  width(v) { this.i.width = v; return this; } height(v) { this.i.height = v; return this; } sksl(v) { this.i.sksl = v; return this; }
  effectType(v) { this.i.effectType = v; return this; } uniforms(v) { this.i.uniforms = v; return this; } blendMode(v) { this.i.blendMode = v; return this; }
}
export const buildEffect = () => new EffB();
