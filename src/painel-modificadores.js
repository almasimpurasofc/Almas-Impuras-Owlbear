import { encerrar, emFuria } from './automaticos.js';
import { ELEMENTOS_MOD, ANIMACOES, ATRIBUTOS, CAMPOS, totais, pericias, incluir, efeitos } from './modificadores.js';
import { sinal } from './rolar.js';
import { novoId } from './comum.js';

function opcoes(anim,auto=false){
  return Object.entries({...(auto?{padrao:'Da habilidade'}:{}),off:'Sem animação',...ANIMACOES})
    .map(([k,n])=>`<option value="${k}" ${anim===k?'selected':''}>${n}</option>`).join('');
}
function elementos(atual){
  return ['',...ELEMENTOS_MOD].map(el=>`<option value="${el}" ${atual===el?'selected':''}>${el||'Nenhum'}</option>`).join('');
}
const botoes=negativo=>Object.entries(atalhos).map(([k,v])=>`<button class="btn o" data-atalho="${negativo?'-':''}${k}">${sinal(negativo?-v:v)} ${CAMPOS[k]}</button>`).join('');
const atalhos={ca:1,pvm:5,pmm:5,pvt:5};
function tempo(e){
  if(e.descanso)return 'Até o fim do descanso';

  if(e.terminando)return 'Até o fim do turno';
  if(e.n==='Segredo Viçoso'&&!e.r)return 'Até gastar';
  return e.r?+e.r+(e.r===1?' rodada':' rodadas'):'Até encerrar';
}
export function painelMod(f,esc){
  const dados=f.app?.dados||{},t=totais(f),base=t.atr;
  const atributos=Object.entries(ATRIBUTOS);
  const faltam=atributos.filter(([k])=>dados.atr?.[k]==null);
  const linha=e=>`<article><div><strong>${esc(e.n)}</strong> · ${tempo(e)}</div>
    <p>${Object.entries(e.valores??{}).map(([k,v])=>esc(sinal(k==='pvt'&&v>0?Math.max(0,v-(e.gastos||0)):v)+' '+CAMPOS[k])).join(' · ')}</p>
    <label>Animação<select data-md-animar="${esc(e.id)}">${opcoes(f.visualMod?.[e.id]??e.anim,!!e.hab||!!e.origem||['asas','surto'].includes(e.id))}</select></label>
    <label>Elemento<select data-md-elemento-ativo="${esc(e.id)}">${elementos(f.elementoMod?.[e.id]??e.elemento)}</select></label>
    <button class="btn o" data-fim-mod="${esc(e.id)}">Encerrar</button></article>`;
  return `<div class="modificadores">
    ${f.app?.orig==='Campeão'?'<button class="btn o" data-poder="Olhar do Campeão">Olhar do Campeão · escolher adversário</button>':''}
    ${f.app?.segredosGaia?.includes('Segredo Viçoso')?'<button class="btn o" data-poder="Segredo Viçoso">Segredo Viçoso · escolher aliados</button>':''}
    ${efeitos(f).map(linha).join('')}
    ${t.v.rd>0?`<label>Dano físico antes da RD<input data-fisico type="text" autocomplete="off" data-num min="1" step="1" value="1"></label><button class="btn o" data-aplicar-rd>Aplicar dano físico com RD ${+t.v.rd}</button>`:''}
    ${(t.v.arma||t.v.igneo)&&t.armas.length?`<label>Arma tocada<select data-arma-mod>${t.armas.map((w,i)=>`<option value="${i}" ${i===+(f.armaMod||0)?'selected':''}>${esc(w.n)}</option>`).join('')}</select></label>`:''}
    <h4>Duração</h4>
    <div class="md-par"><input aria-label="Duração" data-md-dur type="text" autocomplete="off" data-num min="1" step="1" value="1">
    <select aria-label="Unidade de duração" data-md-un>
      <option value="r">Rodadas</option><option value="min">Minutos</option><option value="h">Horas</option>
      <option value="descanso">Até o fim do descanso</option></select></div>
    <label>Animação durante o efeito<select data-md-anim>${opcoes('off')}</select></label>
    <label>Elemento<select data-md-elemento>${elementos('')}</select></label>
    <h4>Fortalecimento</h4>
    <div class="md-grade">${botoes(false)}</div>
    <h4>Enfraquecimento</h4>
    <div class="md-grade">${botoes(true)}</div>
    <h4>Personalizado</h4><p class="nt">Fontes diferentes somam. Repetir o mesmo nome renova a duração. 1 min = 10 rodadas.</p>
    <input placeholder="Nome do efeito (opcional)" aria-label="Nome do efeito" data-md-nome maxlength="48">
    <div class="md-par"><input aria-label="Valor com sinal" type="text" data-md-val value="2">
    <select data-md-campo aria-label="Valor a modificar">${Object.entries(CAMPOS).filter(([k])=>!['regen','voo'].includes(k)).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div>
    <button class="btn main" data-aplica-mod>Aplicar modificador</button>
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
  const area=el.querySelector('.modificadores'), ler=q=>area.querySelector('[data-md-'+q+']').value.trim();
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
  if(!Number.isSafeInteger(v)||!v||!Object.hasOwn(CAMPOS,k))throw Error('Informe um valor inteiro diferente de zero.');
  const n=(!atalho&&ler('nome'))||((v<0?'Penalidade em ':'')+CAMPOS[k]),u=ler('un'),d=Number(ler('dur'));
  if(u!=='descanso'&&(!Number.isSafeInteger(d)||d<1||d>99999))throw Error('Use uma duração inteira entre 1 e 99999.');
  const dur=u==='descanso'?{descanso:true}:u==='r'?{r:d}:{r:d*(u==='min'?10:600)};
  const efeito={id:novoId(),n,anim:ler('anim'),elemento:ler('elemento'),valores:{[k]:v},...dur};
  return {texto:n+' '+sinal(v),mudar:g=>{
    if(Object.hasOwn(ATRIBUTOS,k)&&g.app?.dados?.atr?.[k]==null&&g.baseManual?.[k]==null)
      throw Error('Preencha '+CAMPOS[k]+' em Dados de base.');
    if(k==='con'&&!g.app?.cls&&!(g.baseManual?.nivel>0))throw Error('Preencha o nível em Dados de base.');
    return {temporarios:incluir(g.temporarios,efeito)};
  }};
}
