import { encerrar, emFuria } from './automaticos.js';
import { ataqueTotal, ELEMENTOS_MOD, ANIMACOES, ATRIBUTOS, CAMPOS, totais, pericias, incluir, efeitos } from './modificadores.js';
import { sinal } from './rolar.js';
import { nomeAtualDe, temSegredo } from './escolhas.js';
import { novoId } from './comum.js';
import { simbolo } from './simbolo.js';
import { camEfx } from './ativos.js';

function opcoes(anim,auto=false){
  return Object.entries({...(auto?{padrao:'Da habilidade'}:{}),off:'Sem animação',...ANIMACOES})
    .map(([k,n])=>`<option value="${k}" ${anim===k?'selected':''}>${n}</option>`).join('');
}
function elementos(atual){
  return ['',...ELEMENTOS_MOD].map(el=>`<option value="${el}" ${atual===el?'selected':''}>${el||'Nenhum'}</option>`).join('');
}
const botoes=negativo=>Object.entries(atalhos).map(([k,v])=>`<button class="btn o" data-atalho="${negativo?'-':''}${k}">${sinal(negativo?-v:v)} ${CURTO[k]||CAMPOS[k]}</button>`).join('');
const atalhos={ca:1,pvm:5,pmm:5,pvt:5}, CURTO={pvm:'PV máx.',pmm:'PM máx.',pvt:'PV temp.'};
function tempo(e){
  if(e.descanso)return 'Até o fim do descanso';

  if(e.terminando)return 'Até o fim do turno';
  if(nomeAtualDe(e.n)==='Segredo Viscoso'&&!e.r)return 'Até gastar';
  return e.r?+e.r+(e.r===1?' rodada':' rodadas'):'Até encerrar';
}
const duracao=prefixo=>`<div class="md-par"><input aria-label="Duração" data-${prefixo}-dur type="text" autocomplete="off" data-num min="1" step="1" value="1">
    <select aria-label="Unidade de duração" data-${prefixo}-un>
      <option value="r">Rodadas</option><option value="min">Minutos</option><option value="h">Horas</option>
      <option value="descanso">Até o fim do descanso</option></select></div>`;
const visual=prefixo=>`<label>Animação<select data-${prefixo}-anim>${opcoes('off')}</select></label>
    <label>Elemento<select data-${prefixo}-elemento>${elementos('')}</select></label>`;
function valorCampo(prefixo){
  return `<div class="md-par"><input aria-label="Valor com sinal" type="text" data-${prefixo}-val value="2">
    <select data-${prefixo}-campo aria-label="Valor a modificar">${Object.entries(CAMPOS).filter(([k])=>!['regen','voo'].includes(k)).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div>`;
}
// Efeitos e modificadores numa seção só (0.47.0, pedido do dono): o que está valendo e o modificador rápido, depois criar e usar
// efeitos (`efeitosHtml`, de painel.js), por fim os totais e os dados de base.
export function painelMod(f,esc,efeitosHtml=''){
  const dados=f.app?.dados||{},t=totais(f),base=t.atr;
  const atributos=Object.entries(ATRIBUTOS);
  const faltam=atributos.filter(([k])=>dados.atr?.[k]==null);
  const linha=e=>`<article><div class="md-t">${simbolo(e.n,e.elemento||e.el,camEfx(e,f.mana))}<span><strong>${esc(e.n)}</strong> · ${tempo(e)}</span></div>
    <p>${[...Object.entries(e.valores??{}),...(e.poder?[['dano',2*e.poder]]:[])].map(([k,v])=>esc(sinal(k==='pvt'&&v>0?Math.max(0,v-(e.gastos||0)):v)+' '+CAMPOS[k])).join(' · ')}</p>
    <label>Animação<select data-md-animar="${esc(e.id)}">${opcoes(f.visualMod?.[e.id]??e.anim,!!e.hab||!!e.origem||['asas','surto'].includes(e.id))}</select></label>
    <label>Elemento<select data-md-elemento-ativo="${esc(e.id)}">${elementos(f.elementoMod?.[e.id]??e.elemento)}</select></label>
    <button class="btn o" data-fim-mod="${esc(e.id)}">Encerrar</button></article>`;
  return `<div class="modificadores">
    ${f.app?.orig==='Campeão'?'<button class="btn o" data-poder="Olhar do Campeão">Olhar do Campeão · escolher adversário</button>':''}
    ${temSegredo(f,'Segredo Viscoso')?'<button class="btn o" data-poder="Segredo Viscoso">Segredo Viscoso · escolher aliados</button>':''}
    ${efeitos(f).length?'<h4>Valendo agora</h4>':''}${efeitos(f).map(linha).join('')}
    ${t.v.rd>0||t.v.rdm>0?`<label>Dano antes da RD<input data-fisico type="text" autocomplete="off" data-num min="1" step="1" value="1"></label>${t.v.rd>0?`<button class="btn o" data-aplicar-rd="rd">Aplicar dano físico com RD ${+t.v.rd}</button>`:''}${t.v.rdm>0?`<button class="btn o" data-aplicar-rd="rdm">Aplicar dano mágico com RD ${+t.v.rdm}</button>`:''}`:''}
    ${(t.v.arma||t.v.igneo)&&t.armas.length?`<label>Arma tocada<select data-arma-mod>${t.armas.map((w,i)=>`<option value="${i}" ${i===+(f.armaMod||0)?'selected':''}>${esc(w.n)}</option>`).join('')}</select></label>`:''}
    <h4>Modificador rápido</h4>
    ${valorCampo("md")}
    ${duracao("md")}
    <div class="md-grade">${visual("md")}</div>
    <input placeholder="Nome do efeito (opcional)" aria-label="Nome do efeito" data-md-nome maxlength="48">
    <button class="btn main" data-aplica-mod>Aplicar modificador</button>
    <div class="md-grade md-atalhos">${botoes(false)}${botoes(true)}</div>
    <p class="nt">Fontes diferentes somam. Repetir o mesmo nome renova a duração. 1 min = 10 rodadas.</p>
  </div>
  <div class="ef-uso"><h4>Efeitos</h4>${efeitosHtml}</div>
  <div class="modificadores">
    <h4>Atributos e testes</h4>
    <div class="md-grade">${atributos.map(([k,n])=>{
      const v=base[k];
      return `<span>${n} <b>${v==null?'—':+v+' ('+sinal(t.md[k])+')'}</b></span>`;
    }).join('')}</div>
    <details><summary>Testes e valores derivados</summary>
    <p>CA ${+f.ca} · PV <span data-md-pv>${+f.pv}/${+f.pvm}</span> · Iniciativa ${sinal(t.ini)}</p>
    <p>Fort ${sinal(t.sv.fo)} · Ref ${sinal(t.sv.re)} · Von ${sinal(t.sv.vo)}</p>
    <p>Corpo a corpo ${sinal(t.ataque.bc)} · Distância ${sinal(t.ataque.bd)} · Mágico ${sinal(t.ataque.bg)} · CD ${t.cd} + categoria</p>
    ${t.armas.map(w=>`<p>${esc(w.n)} · ataque ${sinal(w.a)} · ${esc(w.d)} ${w.extra?sinal(w.extra):''} ${w.igneo?sinal(w.igneo)+' ígneo':''}</p>`).join('')}
    ${ataqueTotal(f,t).length>1?`<p><b>Ataque Total</b> · ${ataqueTotal(f,t).map(x=>`${esc(x.n)} ${sinal(x.a)}`).join(' · ')}</p>`:''}
    ${t.mov!=null?`<p>Deslocamento ${t.mov} m</p>`:''}
    ${emFuria(f)?'<p>Fúria impede concentração e perícias de DES, INT e CAR, exceto Intimidação.</p>':''}
    <div class="md-grade">${pericias(f,t.md).map(([n,v])=>`<span>${n} ${sinal(v)}</span>`).join('')}</div>
    </details>
    <details><summary>Dados de base e armadura</summary>
      <p class="nt">Complete os campos ausentes. Os valores da ficha vinculada têm prioridade. Deixe o limite de Destreza em branco se não houver restrição.</p>
      <div class="md-grade">${[...faltam,...(f.app?.cls?[]:[['nivel','Nível total']]),['limite','Limite de DES na CA'],...(dados.desl==null?[['desl','Deslocamento (m)']]:[])].map(([k,n])=>
        `<label>${n}<input type="text" autocomplete="off" data-num data-base-mod="${k}" value="${esc(f.baseManual?.[k])}" step="1"></label>`).join('')}</div>
      <button class="btn o" data-salvar-base>Salvar dados de base</button>
    </details>
    ${f.app?.raca==='Anão'||f.temporarios.some(e=>e.descanso)?'<button class="btn o" data-desc="1">Concluir descanso</button>':''}
  </div>`;
}

export function acaoMod(b,el){
  const area=b.closest('.modificadores')||el, ler=q=>area.querySelector('[data-md-'+q+']').value.trim();
  if(b.hasAttribute('data-salvar-base')){
    const baseManual={};
    for(const t of area.querySelectorAll('[data-base-mod]')){
      if(!t.value&&!t.validity.badInput)continue;
      if(!t.validity.valid||!Number.isSafeInteger(+t.value))throw Error('Use números inteiros nos dados de base.');
      baseManual[t.dataset.baseMod]=+t.value;
    }
    return {texto:'Atualizou os dados de base',mudar:()=>({baseManual})};
  }
  if(b.dataset.fimMod)return {texto:'Encerrou modificador',mudar:g=>encerrar(g,b.dataset.fimMod)};
  const atalho=b.dataset.atalho, negativo=atalho?.startsWith('-');
  const k=atalho?atalho.replace(/^-/,''):ler('campo');
  const texto=ler('val').replace(/^−/,'-');
  const v=atalho?(negativo?-1:1)*atalhos[k]:/^[+-]?[0-9]+$/.test(texto)?Number(texto):NaN;
  const n=(!atalho&&ler('nome'))||((v<0?'Penalidade em ':'')+CAMPOS[k]);
  return aplicarModelo(n,{k,v,u:ler('un'),d:Number(ler('dur')),anim:ler('anim'),elemento:ler('elemento')});
}

// O modelo não guarda ID de aplicação, saldo gasto ou rodadas restantes.
function validarModelo({k,v,u,d,anim,elemento}){
  if(!Number.isSafeInteger(v)||!v||!Object.hasOwn(CAMPOS,k)||['regen','voo'].includes(k))throw Error('Informe um valor inteiro diferente de zero.');
  if(!['r','min','h','descanso'].includes(u)||u!=='descanso'&&(!Number.isSafeInteger(d)||d<1||d>99999))throw Error('Use uma duração inteira entre 1 e 99999.');
  if((anim!=='off'&&!Object.hasOwn(ANIMACOES,anim))||(elemento&&!ELEMENTOS_MOD.includes(elemento)))throw Error('Animação ou elemento inválido.');
}
export function aplicarModelo(n,modelo){
  validarModelo(modelo);
  const {k,v,u,d,anim,elemento}=modelo;
  const dur=u==='descanso'?{descanso:true}:{r:d*(u==='min'?10:u==='h'?600:1)};
  const efeito={id:novoId(),n,anim,elemento,valores:{[k]:v},...dur};
  return {texto:n+' '+sinal(v),mudar:g=>{
    if(Object.hasOwn(ATRIBUTOS,k)&&g.app?.dados?.atr?.[k]==null&&g.baseManual?.[k]==null)
      throw Error('Preencha '+CAMPOS[k]+' em Dados de base.');
    if(k==='con'&&!g.app?.cls&&!(g.baseManual?.nivel>0))throw Error('Preencha o nível em Dados de base.');
    return {temporarios:incluir(g.temporarios,efeito)};
  }};
}
