/* Mesa de teste: cria uma cena falsa e desenha itens da cena e itens locais num SVG. */
import {anel,trecho} from '../src/geometria.js';
import {BARRA_SKSL,BARRA_PARADA_SKSL,ESCUDO_SKSL} from '../src/barras.js';
import OBR from '@owlbear-rodeo/sdk';
const E = window.__obr, q = new URLSearchParams(location.search);
if (q.get('dpi')) E.dpi = +q.get('dpi');
E.papel = q.get('papel') || 'GM'; E.eu = E.papel === 'GM' ? 'eu' : 'j1'; E.nome = E.papel === 'GM' ? 'Mestre' : 'Ana';
const TOK = q.get('img') ? { width: +q.get('w') || 1024, height: +q.get('w') || 1024, mime: 'image/webp', url: q.get('img') } : { width: 300, height: 300, mime: 'image/webp', url: '../logo.webp' };
const img = (id, nome, x, y, esc, ficha, extra = {}) => ({ id, type: 'IMAGE', name: nome, visible: true, locked: false, createdUserId: 'eu', zIndex: 1, position: { x, y }, rotation: 0, scale: { x: esc, y: esc },
  metadata: ficha ? { 'br.almasimpuras/ficha': ficha } : {}, layer: 'CHARACTER', image: TOK, grid: { dpi: TOK.width, offset: { x: TOK.width / 2, y: TOK.height / 2 } }, ...extra });
E.itens = [
  img('t1', q.get('nome') || 'Cibelé Áurea', 170, 170, 1.4, { v: 1, pv: 17, pvm: 17, pvt: 10, pm: 13, pmm: 13, ca: 18, rec: [{ id: 'r1', n: 'Fúria', v: 2, m: 3, cor: '#e8622c' }], cont: [], mana: ['Terra', 'Fogo'], jog: ['j1'], vis: '', hist: [] }),
  img('t2', 'Bandido', 470, 180, 1, { v: 1, pv: 3, pvm: 14, pvt: 0, pm: 0, pmm: 8, ca: 13, rec: [], cont: [], mana: [], jog: [], vis: '', hist: [] }),
  img('t3', 'Lobo Sombrio', 330, 420, 1, null),
  img('t4', 'Espião (escondido)', 590, 420, 1, { v: 1, pv: 9, pvm: 9, pvt: 0, pm: 4, pmm: 4, ca: 12, rec: [], cont: [], mana: [], jog: [], vis: '', hist: [] }, { visible: false })
];
E.sel = [q.get('sel') || 't1'];
const svg = document.getElementById('cena'), d = c => c.map(k => k[0] === 0 ? `M${k[1]} ${k[2]}` : k[0] === 1 ? `L${k[1]} ${k[2]}` : k[0] === 4 ? 'C'+k.slice(1).join(' ') : 'Z').join('');
function desenha() {
  const it = [...E.itens].sort((a, b) => a.zIndex - b.zIndex), lo = [...E.locais].sort((a, b) => a.zIndex - b.zIndex);
  svg.innerHTML = `<defs><pattern id="gr" width="${E.dpi}" height="${E.dpi}" patternUnits="userSpaceOnUse"><path d="M${E.dpi} 0H0V${E.dpi}" fill="none" stroke="#333b52"/></pattern></defs><rect width="720" height="560" fill="url(#gr)"/>` +
    it.map(i => i.type !== 'IMAGE' ? outro(i) : (() => { const k = E.dpi / i.grid.dpi, w = i.image.width * k * i.scale.x; return `<image href="${i.image.url}" x="${i.position.x - w / 2}" y="${i.position.y - w / 2}" width="${w}" height="${w}" opacity="${i.visible ? 1 : 0.45}"/><text x="${i.position.x}" y="${i.position.y + w / 2 + 14}" text-anchor="middle" fill="#ccc" font-size="11">${i.name}</text>`; })()).join('') +
    lo.map(i => outro(i)).join('');
}
// O simulador SVG não executa SkSL. Representar nele os mesmos raios e níveis.
function recurso(i){
  const {forma,paleta,nivel,estilo}=Object.fromEntries(i.uniforms.map(u=>[u.name,u.value]));
  const lado=forma.x<0?'esq':'dir', r=Math.abs(forma.x), arco=forma.z*360/Math.PI;
  const x=i.position.x+(forma.x<0?i.height/2:i.width-i.height/2), y=i.position.y+i.height/2;
  const cor=n=>'#'+n.toString(16).padStart(6,'0');
  const caminho=(f,b,c,op)=>f>0?`<path d="${d(anel(r-forma.y-b,r+forma.y+b,...trecho(lado,arco,f)))}" fill="${c}" opacity="${op}"/>`:'';
  return `<g transform="translate(${x} ${y})">${caminho(1,1.5*estilo.x,cor(paleta.z),.9)}${caminho(1,.5*estilo.x,cor(paleta.y),1)}${caminho(nivel.y,0,'#fff1e0',nivel.z)}${caminho(nivel.x,0,cor(paleta.x),estilo.y)}</g>`;
}
function outro(i) {
  if(i.sksl===BARRA_SKSL||i.sksl===BARRA_PARADA_SKSL)return recurso(i);
  if(i.sksl===ESCUDO_SKSL)return `<path transform="translate(${i.position.x} ${i.position.y}) scale(${i.width/100})" d="M6 18 L50 5 L94 18 Q97 78 50 96 Q3 78 6 18Z" fill="#12202a" stroke="#d8b25a" stroke-width="5"/>`;
  if (i.type === 'EFFECT') { const a = (i.uniforms.find(u => u.name === 'ativ') || { value: 1 }).value, c = (i.uniforms.find(u => u.name === 'a1' || u.name === 'ca' || u.name === 'cor') || { value: { x: 1, y: 1, z: 1 } }).value, cor = `rgb(${c.x * 255},${c.y * 255},${c.z * 255})`; return `<circle class="efx" cx="${i.position.x + i.width / 2}" cy="${i.position.y + i.height / 2}" r="${i.width / 2 * 0.8}" fill="none" stroke="${cor}" stroke-width="${i.width * 0.12}" stroke-opacity="${0.6 * a}"/>`; }
  return i.type === 'IMAGE' ? (() => { const k = E.dpi / i.grid.dpi, w = i.image.width * k * i.scale.x; return `<image href="${i.image.url}" x="${i.position.x - w / 2}" y="${i.position.y - w / 2}" width="${w}" height="${w}"/>`; })() : i.type === 'PATH' ? `<path fill-rule="${i.fillRule || 'nonzero'}" d="${d(i.commands)}" transform="translate(${i.position.x} ${i.position.y})" fill="${i.style.fillColor}" fill-opacity="${i.style.fillOpacity}" stroke="${i.style.strokeColor}" stroke-opacity="${i.style.strokeWidth ? i.style.strokeOpacity : 0}" stroke-width="${i.style.strokeWidth}" stroke-dasharray="${(i.style.strokeDash || []).join(' ')}"/>`
      : i.type === 'TEXT' ? `<text x="${i.position.x + (i.text.style.textAlign === 'RIGHT' ? (i.text.width) : i.text.style.textAlign === 'CENTER' ? i.text.width / 2 : 0)}" y="${i.position.y + (i.text.style.textAlignVertical === 'MIDDLE' ? i.text.height / 2 + i.text.style.fontSize * 0.36 : i.text.style.fontSize)}" font-size="${i.text.style.fontSize}" font-weight="${i.text.style.fontWeight}" text-anchor="${i.text.style.textAlign === 'RIGHT' ? 'end' : i.text.style.textAlign === 'CENTER' ? 'middle' : 'start'}" fill="${i.text.style.fillColor}" fill-opacity="${i.text.style.fillOpacity ?? 1}" stroke-opacity="${i.text.style.strokeOpacity ?? 1}" stroke="${i.text.style.strokeColor}" stroke-width="${i.text.style.strokeWidth}" paint-order="stroke">${i.text.plainText}</text>` : '';
}
OBR.scene.items.onChange(desenha); OBR.scene.local.onChange(desenha); desenha();
document.getElementById('fundo').src = '../fundo.html';
document.getElementById('pop').src = '../index.html';
document.getElementById('menu').src = '../painel.html';
window.desenha = desenha;
OBR._ouve('modal', m => { const f = document.getElementById('modal'); f.hidden = !m; if (m) f.src = m.url; });
