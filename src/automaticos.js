// Habilidades com duração. A contagem permanece no efeito que já existe no token.
const locais={
  'Fúria Incontrolável':{for:4,con:4,vo:1,ca:-2},
  'Postura Defensiva':{ataque:-2,movPct:-50},
  'Postura da Pedra':{mov:-3},'Postura do Fogo':{ca:-2},'Postura do Vento':{mov:3},
  'Kata Tartaruga':{ca:1},'Kata Falcão':{ataque:1},'Kata Tigre':{dano:2},
  'Arma Flamejante':{igneo:2},'Escudo Rochoso':{rd:2}
};
export const dirigidos={
  'Grito de Guerra':{ataque:1},'Inferioridade':{ataque:-1},
  'Precisão Elétrica':{arma:1},'Passos do Vento':{mov:3},'Cura Acelerada':{regen:1},
  'Olhar do Campeão':{ataque:-1,vo:-1}
};
export const emFuria=f=>!!f.efx?.some(e=>e.hab==='furia');
export const inconsciente=f=>f.pv<=0||f.cond?.some(c=>c.id==='inconsciente');
export function automaticos(f){
  const lista=[];
  for(const e of f.efx||[]){
    const valores=e.hab==='furia'?locais['Fúria Incontrolável']:Object.hasOwn(locais,e.n)?locais[e.n]:null;
    if(valores&&e.hab)lista.push({...e,valores,id:'efx:'+e.id});
  }
  if(f.surto)lista.push({id:'surto',n:'Surto Elemental',r:f.surto.r,valores:{bg:2,cd:1}});
  if(f.asasR>0)lista.push({id:'asas',n:'Asas Demoníacas',r:f.asasR,valores:{voo:9}});
  return lista;
}
export function condicoesAuto(f,g,r){
  if(inconsciente(g)&&g.efx?.some(e=>e.hab==='furia'||e.hab==='pal-divina'))
    g.efx=r.efx=g.efx.filter(e=>e.hab!=='furia'&&e.hab!=='pal-divina');
  if(emFuria(g)&&g.conc)r.conc=null;
  if(emFuria(f)&&!emFuria(g)){
    const atual=g.cond.find(c=>c.id==='exaustao');
    g.cond=r.cond=[...g.cond.filter(c=>c!==atual),{r:0,o:'Fúria',s:false,...atual,id:'exaustao',v:atual?Math.max(1,atual.v||0)+1:1}];
  }
  if(g.pv>0&&g.cond?.some(c=>c.fimFuria))g.cond=r.cond=g.cond.filter(c=>!c.fimFuria);
}
export function encerrar(f,id){
  if(id==='surto')return {surto:null};
  if(id==='asas')return {asasR:0,alturaQ:0};
  if(id.startsWith('efx:'))return {efx:f.efx.filter(e=>e.id!==id.slice(4))};
  const e=f.temporarios.find(x=>x.id===id);
  return {temporarios:f.temporarios.filter(x=>x!==e),...(e?.origem?{dispensados:[...(f.dispensados||[]),id].slice(-40)}:{})};
}
