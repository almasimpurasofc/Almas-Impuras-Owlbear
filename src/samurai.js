// Cap. 3, p. 61. O duelo pertence ao desafiante. Nenhum bônus situacional
// entra no ataque global, pois a mesa escolhe o alvo e rola os dados físicos.
export const POSTURAS=['Postura da Pedra','Postura do Fogo','Postura do Vento','Postura do Relâmpago','Postura da Água'];
// Kata: a RD e o ataque valem isto; o dano, o dobro.
export const passoKata=nv=>1+Number(nv>=6)+Number(nv>=10);
export const nivelSamurai=f=>String(f?.app?.cls||'').split('/').reduce((s,p)=>s+(/^\s*samurai/i.test(p)?Number(p.match(/(\d+)\s*$/)?.[1]||1):0),0);
// Livro de 30/12: PV temporários ao iniciar o duelo. Somem quando ele acaba.
const PV_DUELO='ketto-pv';
export const duelo=f=>f.efx?.find(e=>e.hab==='ketto');
export const postura=f=>f.efx?.find(e=>e.hab==='kamae');
export const impedido=f=>f.cond?.some(c=>['caido','incapacitado','contido'].includes(c.id));
export const foraDoDuelo=f=>!!f&&((!f.semPv&&f.pvm>0&&f.pv<=0)||f.morte?.f>=3||
  f.cond?.some(c=>['inconsciente','morrendo','morto'].includes(c.id)));

export function adotar(f,n,id,rodadas){
  const atual=postura(f), uso=f.rec?.find(b=>b.hab==='kamae');
  if(impedido(f)||!f.app?.posturasSamurai?.includes(n)||!POSTURAS.includes(n)||
    atual?.n===n||(!atual&&!(uso?.v>0)))return null;
  const efeito={id,hab:'kamae',n,k:'transf',el:'Neutro',r:atual?.r??rodadas};
  const r={efx:[...(f.efx||[]).filter(e=>e.hab!=='kamae'),efeito]};
  if(!atual)r.rec=f.rec.map(b=>b===uso?{...b,v:b.v-1,ajuste:(b.ajuste||0)+1}:b);
  return r;
}

export function ajustarSamurai(f,g,r,sab){
  const ativa=postura(g);
  if((ativa&&impedido(g))||(g.efx?.some(e=>e.hab==='ketto')&&foraDoDuelo(g))){
    g.efx=r.efx=g.efx.filter(e=>!(e.hab==='kamae'&&impedido(g))&&!(e.hab==='ketto'&&foraDoDuelo(g)));
  }
  const antes=duelo(f), agora=duelo(g);
  if(agora&&agora.id!==antes?.id&&g.pv>0){
    const pvt=nivelSamurai(g)+sab();
    g.temporarios=r.temporarios=[...(pvt>0?[{id:PV_DUELO,fonte:'ketto',n:'Kettō',valores:{pvt}}]:[]),...(g.temporarios||[]).filter(e=>e.id!==PV_DUELO)];
  }
  if(!agora){
    if(g.temporarios?.some(e=>e.id===PV_DUELO))g.temporarios=r.temporarios=g.temporarios.filter(e=>e.id!==PV_DUELO);
    if(g.efx?.some(e=>e.hab==='kata-duelo'))g.efx=r.efx=g.efx.filter(e=>e.hab!=='kata-duelo');
  }
  // Uma única reserva identificada por fonte. Nunca remover PV de outras origens.
  const pedra=postura(g)?.n===POSTURAS[0];
  if(!pedra&&g.temporarios?.some(e=>e.id==='kamae-pedra'))
    g.temporarios=r.temporarios=g.temporarios.filter(e=>e.id!=='kamae-pedra');
  if(pedra&&postura(f)?.n!==POSTURAS[0]&&g.pv>0)
    g.temporarios=r.temporarios=renovarPedra(g.temporarios,sab());
}

export function renovarPedra(lista,sab){
  return [{id:'kamae-pedra',fonte:'kamae',n:POSTURAS[0],valores:{pvt:Math.max(1,sab)}},
    ...(lista||[]).filter(e=>e.id!=='kamae-pedra')];
}

export function descricaoPostura(n,sab,bba){
  const mod=sab>=0?'+'+sab:String(sab);
  switch(n){
    case POSTURAS[0]: return '−3 m. Receba '+Math.max(1,sab)+' PV temporários ao entrar e no início do turno com PV positivo.';
    case POSTURAS[1]: return '−2 CA. Pode somar SAB ('+mod+') ao dano com a arma da mão primária.';
    case POSTURAS[2]: return '+3 m. Ataques de oportunidade contra você subtraem sua SAB ('+mod+'). Primeiro ataque contra você por rodada sofre −'+Math.max(1,Math.floor(sab/2))+'.';
    case POSTURAS[3]: return 'No Ataque Total: −2 em todos os ataques até o seu próximo turno e um ataque a mais com a mão primária. BBA '+(bba==null?'até '+Math.max(1,sab):Math.min(bba,Math.max(1,sab)))+', SAB ('+mod+') no dano em vez de FOR.';
    case POSTURAS[4]: return 'Acerto com arma permite Derrubar com SAB ('+mod+') como Ação Bônus imediata. Acerto de oportunidade zera o deslocamento do alvo até o fim do turno dele.';
  }
}
