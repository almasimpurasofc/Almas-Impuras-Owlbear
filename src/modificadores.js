import { nomeAtualDe } from './escolhas.js';
import { ajustarSamurai, renovarPedra, postura, POSTURAS } from './samurai.js';
import { automaticos, condicoesAuto, emFuria } from './automaticos.js';
// A ficha traz os escores exatos. Um modificador isolado não revela a paridade.
export const ATRIBUTOS = {for:'Força',des:'Destreza',con:'Constituição',int:'Inteligência',sab:'Sabedoria',car:'Carisma'};
export const CAMPOS = {...ATRIBUTOS, ca:'CA',pvm:'PV máximos',pmm:'PM máximos',pvt:'PV temporários',
  fo:'Fortitude',re:'Reflexo',vo:'Vontade',ini:'Iniciativa',bc:'Ataque corpo a corpo',bd:'Ataque à distância',bg:'Ataque mágico',cd:'CD de magia',
  ataque:'Ataques',dano:'Dano com armas',mov:'Movimento (m)',rd:'RD físico',rdm:'RD mágico',arma:'Ataque com arma tocada',igneo:'Dano ígneo da arma',
  movPct:'Movimento (%)',voo:'Voo (m)',regen:'Cura por turno'};
const numero = v => v != null && String(v).trim() && Number.isFinite(+v) ? Math.trunc(+v) : null;
export const mod = v => Math.floor((v-10)/2);
const PERICIAS=[['Acrobacia','des',0],['Adestrar Animais','sab',1],['Atuação','car',1],['Artes Mágicas','int',0],['Avaliação','int',0],['Blefar','car',0],['Cavalgar','des',0],['Conhecimento (arcano)','int',1],['Conhecimento (bélico)','int',1],['Conhecimento (engenharia)','int',1],['Conhecimento (geografia)','int',1],['Conhecimento (história)','int',1],['Conhecimento (local)','int',1],['Conhecimento (masmorras)','int',1],['Conhecimento (natureza)','int',1],['Conhecimento (nobreza)','int',1],['Conhecimento (religião)','int',1],['Diplomacia','car',0],['Disfarce','car',0],['Escalar','for',0],['Fluxo Elemental','sab',0],['Furtividade','des',0],['Intimidação','car',0],['Ladinagem','des',1],['Linguística','int',1],['Medicina','sab',0],['Metanoia','car',1],['Natação','for',0],['Ofícios|','int',0],['Ofícios|','int',0],['Percepção','sab',0],['Profissão|','sab',1],['Profissão|','sab',1],['Sentir Motivação','sab',0],['Sobrevivência','sab',0],['Voo','des',0]];

export function dadosFicha(x) {
  const f=x.f||{}, atr={}, per=[];
  for(const k of Object.keys(ATRIBUTOS)){
    const v=numero(f[k+'_t'])??numero(f[k]);
    if(v!=null)atr[k]=v;
  }
  PERICIAS.forEach((_,i)=>{
    const g=numero(f['sg'+i])||0;
    per.push(g+(numero(f['so'+i])||0)+(x.pr?.['sk_'+i]&&g>=1?2:0));
  });
  // Mesmas progressões de csum() em APP/src/app.js. Preserva bases digitadas.
  const prog={Assassino:'MMAR',Berserker:'BARR','Caçador':'BRMM','Discípulo de Gaia':'RRMA',
    Elementar:'RRMA',Escudeiro:'MARM',Guerreiro:'BAMR',Monge:'BMMM',Paladino:'MMRM',Samurai:'BAMR'};
  let b=0;
  const graus={A:[12,48],M:[9,24],R:[8,0]},som=[0,0,0],fix=[0,0,0];
  for(const c of x.cls||[]){
    const p=c.n==='Outra'?[c.pb,c.p0,c.p1,c.p2]:prog[c.n];
    if(!p||!(+c.l>0))continue;
    b+=({B:4,M:3,R:2}[p[0]]||0)*Math.floor(c.l);
    for(let i=0;i<3;i++){
      const [passo,inicio]=graus[p[i+1]]||[0,0];
      som[i]+=passo*Math.floor(c.l);
      fix[i]=Math.max(fix[i],inicio);
    }
  }
  const sv={};
  ['fo','re','vo'].forEach((k,i)=>{
    sv[k]=(numero(f[k+'_b'])??Math.floor((som[i]+fix[i])/24))+mod(atr[['con','des','sab'][i]]??10)
      +Number(f[k+'_m']||0)+Number(f[k+'_o']||0);
  });
  const classes=(x.cls||[]).filter(c=>c.n&&Object.hasOwn(prog,c.n)&&+c.l>0);
  // livro 0.2: o atributo de conjuração é o da classe do 1º nível (a primeira da lista)
  const prim=classes[0]?.n;
  const conj=f.conj || (prim==='Paladino'?'car':prim==='Discípulo de Gaia'?'sab':prim?'int':'');
  const armas=(x.l?.arm||[]).filter(w=>w&&(w.n||w.d)).map(w=>{
    const p=((w.p||'')+' '+(w.a||'')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    return {n:String(w.n||'Arma').trim(),fixo:numero(w.b),tipo:/alcance \d|municao/.test(p)?'bd':/acuidade/.test(p)?'melhor':'bc',d:String(w.d||''),...(/duas maos/.test(p)?{dm:1}:{})};
  });
  return {atr,per,sv,armas,bba:Math.floor(b/4),desl:parseFloat(String(f.desl).replace(',','.'))||null,conj,cd:numero(f.cd_o)||0,cc:numero(f.cc_o)||0,iniManual:numero(f.ini)!=null,
    ataque:['bc','bd','bg'].map(k=>[numero(f[k+'_b']),numero(f[k+'_m'])+numero(f[k+'_o'])]),
    magiaManual:numero(f.bg_a)};
}

export function baseDoToken(f) {
  const a=f.ajustes;
  if(!a)return f;
  // A conta guarda os máximos e a CA permanentes. Saldos continuam acompanhando o jogo.
  const base={...f};
  for(const k of ['ca','pvm','pmm','pvt'])base[k]=f[k]-(a[k]||0);
  for(const k of ['pv','pm'])base[k]=Math.min(base[k+'m'],Math.max(0,f[k]-(a[k]||0)));
  delete base.ajustes;
  return base;
}
export const pericias=(f,md)=>PERICIAS.map(([nome,k],i)=>[nome.replace('|',''),md[k]+(f.app?.dados?.per?.[i]||0),k]).filter(([n,,k])=>!emFuria(f)||n==='Intimidação'||!['int','des','car'].includes(k));

// O texto identifica a fonte manual. Renovar não repõe PV temporários gastos.
export function incluir(lista,e) {
  const fonte=e.fonte||'manual:'+e.n.trim().normalize('NFC').toLowerCase();
  const ant=lista.find(x=>x.fonte===fonte);
  const novo={...e,fonte};
  if(ant){
    novo.id=ant.id;
    novo.valores={...ant.valores,...e.valores};
    if(ant.gastos)novo.gastos=ant.gastos;
  }
  return [...lista.filter(x=>x!==ant),novo];
}
export const nivelTotal=f=>f.app?.cls?f.app.cls.split('/').reduce((s,p)=>s+Number(p.trim().match(/\d+$/)?.[0]||1),0):Math.max(0,f.baseManual?.nivel||0);
export const efeitos=f=>[...(f.temporarios||[]),...automaticos(f)];
const saldo=e=>Math.max(0,(e.valores?.pvt||0)-(e.gastos||0));
export function totais(f){
  const v={},atr={},md={},delta={},d=f.app?.dados||{},t=f.app?.tot||{};
  let poder=0;   // Ataque Poderoso: só corpo a corpo; o dano depende das mãos
  for(const e of efeitos(f)){
    if(!e?.valores)continue;
    poder+=e.poder||0;
    for(const [k,b] of Object.entries(e.valores)){
      if(!Object.hasOwn(CAMPOS,k))continue;
      v[k]=(v[k]||0)+(k==='pvt'&&b>0?saldo(e):Number(b));
    }
  }
  for(const k of Object.keys(ATRIBUTOS)){
    const a=d.atr?.[k]??f.baseManual?.[k];
    const m=a!=null?mod(a):Number(f.mdM?.[k]??t.md?.[k]??0);
    if(a!=null)atr[k]=a+(v[k]||0);
    // Bônus pares também funcionam em uma ficha antiga sem o escore exato.
    md[k]=a!=null?mod(atr[k]):m+Math.trunc((v[k]||0)/2);
    delta[k]=md[k]-m;
  }
  const cap=f.baseManual?.limite??Infinity;
  const ca=(v.ca||0)+Math.min(cap,md.des)-Math.min(cap,md.des-delta.des);
  const sv={};
  for(const [k,a] of Object.entries({fo:'con',re:'des',vo:'sab'}))
    sv[k]=(Number(t.sv?.[k]??d.sv?.[k]??f.besta?.sv?.[k]??(md[a]-delta[a])))+delta[a]+(v[k]||0);
  const ataque={};
  for(const [i,k] of ['bc','bd','bg'].entries()){
    const a=['for','des',d.conj][i], [b,o]=d.ataque?.[i]||[0,0];
    const atributo=k==='bg'&&d.magiaManual!=null?d.magiaManual:(md[a]||0);
    ataque[k]=(b??d.bba??0)+o+atributo+(v[k]||0)+(v.ataque||0);
  }
  const armas=(d.armas||[]).map((w,i)=>{
    const especial=+(f.armaMod||0)===i;
    const a=w.fixo!=null?w.fixo+(v.ataque||0)-(w.tipo==='bd'?0:poder):w.tipo==='melhor'?Math.max(ataque.bc+poder,ataque.bd)-poder:ataque[w.tipo];
    return {n:w.n,a:a+(especial?v.arma||0:0),d:w.d,extra:(v.dano||0)+(w.tipo==='bd'?0:poder*(w.dm?3:2)),igneo:especial?v.igneo||0:0};
  });
  const deslocamento=d.desl??f.baseManual?.desl;
  const mov=deslocamento==null?null:Math.max(0,(deslocamento+(v.mov||0))*(1+(v.movPct||0)/100));
  return {atr,md,sv,v,poder,ataque,mov,armas,cd:10+(md[d.conj]||0)+(d.cd||0)+(v.cd||0),
    ini:(f.inib||0)+(d.iniManual?0:delta.des)+(v.ini||0),
    ajuste:{ca,pvm:delta.con*nivelTotal(f)+(v.pvm||0),pmm:v.pmm||0,pvt:v.pvt||0}};
}

// Ataque Total (0.49.0): a lista vem pronta do app (tot.at); aqui entra só o que mudou no token.
export function ataqueTotal(f,t=totais(f)){
  const {at,arm}=f.app?.tot||{};
  if(!Array.isArray(at)||!Array.isArray(arm))return [];
  return at.slice(0,24).filter(x=>x&&Number.isFinite(x.a)).map(x=>{
    const w=t.armas[x.i],base=arm[x.i]?.a,dano=t.v.dano||0,nota=String(x.nota||'').slice(0,120);
    /* Ataque Poderoso: metade na mão inábil e no natural secundário, 1,5 × no único ataque natural */
    const pod=w?w.extra-dano:0,com=!pod?0:x.m||/^secund/.test(nota)?t.poder:/^único/.test(nota)?3*t.poder:pod;
    return {n:String(x.n||'Arma').slice(0,60),a:x.a+(w&&Number.isFinite(base)?w.a-base:t.v.ataque||0),d:String(x.d||'').slice(0,40),extra:dano+com,nota};
  });
}
// Os componentes que consomem a ficha diretamente (barras, custos e outros jogadores)
// recebem totais prontos. Só a diferença efetivamente aplicada vai para ajustes.
export function atualizar(f,r,daConta=false){
  const g={...f,...r};
  for(const campo of ['visualMod','elementoMod']){
    if(!f[campo]||r[campo])continue;
    const ativos=new Set(efeitos(g).map(e=>e.id));
    if(Object.keys(f[campo]).some(k=>!ativos.has(k)))
      r[campo]=Object.fromEntries(Object.entries(f[campo]).filter(([k])=>ativos.has(k)));
  }
  if(!f.ajustes&&!f.temporarios?.length&&!r.temporarios?.length&&!f.efx?.length&&!g.efx?.length&&!g.cond?.some(c=>c.fimFuria))return r;
  const base={...baseDoToken(f)};
  if(daConta&&g.pv===base.pv)g.pv=f.pv;
  condicoesAuto(f,g,r);
  ajustarSamurai(f,g,r,()=>totais(g).md.sab);
  if(!daConta&&r.pvt!=null&&r.pvt<f.pvt){
    let gasto=f.pvt-r.pvt;
    g.temporarios=g.temporarios.map(e=>{
      const n=Math.min(gasto,saldo(e));
      gasto-=n;
      return n?{...e,gastos:(e.gastos||0)+n}:e;
    });
    r.temporarios=g.temporarios=g.temporarios.filter(e=>!e.valores||nomeAtualDe(e.n)!=='Segredo Viscoso'||!e.fonte||saldo(e)>0);
    base.pvt=Math.max(0,base.pvt-gasto);
  }
  const {ajuste}=totais(g);
  for(const k of ['ca','pvm','pmm','pvt']){
    let b=base[k]||0;
    if(daConta&&r[k]!=null)b=r[k];
    else if(r[k]!=null&&!(k==='pvt'&&r[k]<f[k]))b=Math.max(0,r[k]-(f.ajustes?.[k]||0));
    const valor=Math.max(0,b+ajuste[k]);
    ajuste[k]=valor-b;
    if(valor!==f[k]||k in r)r[k]=valor;
  }
  const antes=f.ajustes?.pv||0;
  if(emFuria(g))ajuste.pv=2*nivelTotal(g);
  for(const k of ['pv','pm']){
    const max=r[k+'m']??f[k+'m'];
    let valor=g[k];
    if(daConta&&r[k]!=null&&r[k]===base[k]&&f[k]>base[k+'m'])valor=f[k]; // eco da conta preserva o excedente temporário
    if(k==='pv'){
      if(daConta&&r.pv!=null&&r.pv!==base.pv)valor+=antes;
      valor+=(ajuste.pv||0)-antes;
      if(antes&&!ajuste.pv&&g.pv>0&&valor<=0&&!g.cond?.some(c=>c.id==='inconsciente'))
        r.cond=[...(g.cond||[]),{id:'inconsciente',r:10,o:'Fúria',fimFuria:true,s:false,v:0}];
    }
    valor=Math.max(0,Math.min(max,valor));
    if(valor!==f[k]||k in r)r[k]=valor;
  }
  const a=Object.values(ajuste).some(Boolean)?ajuste:null;
  if(JSON.stringify(a)!==JSON.stringify(f.ajustes??null))r.ajustes=a;
  return r;
}

export function rodar(f,fins,nome,turno=false){
  const lista=[];
  for(const e of f.temporarios||[]){
    if(turno&&e.fimTurno)lista.push({...e,terminando:true});
    else if(!e.r||e.origem)lista.push(e);
    else if(e.r>1)lista.push({...e,r:e.r-1});
    else fins.push(e.n+' ('+nome+')');
  }
  return turno&&f.pv>0&&postura(f)?.n===POSTURAS[0]?renovarPedra(lista,totais(f).md.sab):lista;
}

export const ANIMACOES={escudo:'Barreira',forca:'Fortalecimento',fraco:'Enfraquecimento',invoca:'Runas',transf:'Transformação',cura:'Cura'};
export const ELEMENTOS_MOD=['Ar','Água','Terra','Fogo','Eletricidade','Trevas','Luz','Criação'];
// Os sinais vêm das fontes, inclusive quando se anulam no total.
export function visuais(f){
  const escolhas=f.visualMod||{},extras=[],elementais=[],substituir=new Set();
  let positivo=false,negativo=false,curaVisual=false,barreiraVisual='';
  for(const e of efeitos(f)){
    if(!e?.valores)continue;
    for(const [campo,v] of Object.entries(e.valores)){
      if(v>0&&(campo!=='pvt'||saldo(e)>0))positivo=true;
      if(v<0)negativo=true;
    }
    const anim=escolhas[e.id]??e.anim, el=f.elementoMod?.[e.id]??e.elemento;
    const personalizado=Object.hasOwn(ANIMACOES,anim);
    if(anim==='off'||personalizado||ELEMENTOS_MOD.includes(el))substituir.add(e.id);
    // Fortalecimento e Enfraquecimento escolhidos sem valores também levam a seta (0.34.0)
    if(!Object.values(e.valores).some(Boolean)){if(anim==='forca')positivo=true;if(anim==='fraco')negativo=true;}
    if(anim==='off')continue;
    const original=e.k||e.visual?.k;
    const k=personalizado?anim:Object.hasOwn(ANIMACOES,original)?original:
      e.valores.regen?'cura':Object.values(e.valores).every(v=>v<0)?'fraco':'forca';
    if(k==='cura')curaVisual=true;
    if(k==='escudo')barreiraVisual=el||'Neutro';
    if(ELEMENTOS_MOD.includes(el)){
      elementais.push({id:e.id,k,el});
    }else if(personalizado)extras.push({id:'mod-'+e.id,k:anim,n:'Modificador',el:'Neutro'});
    else if(e.origem&&e.visual)extras.push({id:'mod-'+e.id,n:e.n,...e.visual});
  }
  const efx=(f.efx||[]).filter(e=>!substituir.has('efx:'+e.id)&&!e.dirigido);
  return {...f,positivo,negativo,elementais,curaVisual,barreiraVisual,efx:[...efx,...extras],
    surto:substituir.has('surto')?null:f.surto,ocultarAsas:substituir.has('asas')};
}
