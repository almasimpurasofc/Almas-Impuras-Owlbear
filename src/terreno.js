// Estado derivado da cena. Não grava cegueira temporária na ficha permanente.
import { META, ehFissura } from './comum.js';
import { AREA, blocoToken, celulas, celulasCena, tokenNaArea } from './areas.js';
import { niveis } from './habilidades.js';

export function areaFissura(e) {
  const a=e.area;
  // Fissura I: linha de 6 m. Fissura II: linha de 9 m ou cone de 4,5 m (livro de 18/12).
  if(ehFissura(e.n) && (a?.f==='reta'||a?.f==='cone') && Array.isArray(a.o) && a.o.length===2 &&
      a.o.every(Number.isFinite) && Number.isFinite(a.ang))return {f:a.f,R:e.tamanho>0&&e.tamanho<=60?Math.max(1,Math.round(e.tamanho/1.5)):a.f==='cone'?3:e.n==='Fissura II'?6:4,o:a.o,ang:a.ang};
}

export function terreno(itens,dpi,gm=false) {
  const poeira=new Set(), dificil=new Set(), natural=new Set(), vento=new Set();
  const somar=(dest,casas)=>{for(const c of casas)dest.add(c);};
  for(const t of itens){
    if(t.visible===false&&!gm)continue;
    const m=t.metadata?.[AREA];
    if(m && (!m.ate||m.ate>Date.now())){
      if(ehFissura(m.n))somar(poeira,celulasCena(t,dpi));
      else if(m.terreno==='natural')somar(natural,celulasCena(t,dpi));
      else if(m.terreno==='dificil')somar(dificil,celulasCena(t,dpi));
    }
    if(t.metadata?.[META]?.temporarios?.some(e=>e.origem&&e.n==='Passos do Vento'))vento.add(t.id);
    for(const e of t.metadata?.[META]?.efx||[]){
      const a=areaFissura(e);
      if(a)somar(poeira,celulas(a).map(c=>c.join(',')));
      if(!e.dirigido&&e.n==='Passos do Vento')somar(vento,e.alvos?.length?e.alvos:[t.id]);
    }
  }
  somar(dificil,poeira);
  return {poeira,dificil,natural,vento};
}
export const naPoeira=(t,dpi,mapa)=>!!(t&&mapa?.poeira.size&&tokenNaArea(mapa.poeira,blocoToken(t,dpi)));
export function comPoeira(f,ativa,segredos){
  if(!ativa)return f;
  const cond=(f.cond||[]).filter(c=>segredos||!c.s);
  if(!cond.some(c=>c.id==='cego'))cond.push({id:'cego',auto:true,o:'Fissura',r:0});
  return {...f,cond,poeira:true};
}

// O trajeto é a reta percorrida na grade, incluindo o destino, sem cobrar a origem.
export function extraTerreno(m,a,b,mapa,tamanho=1){
  if(!mapa||(!mapa.dificil.size&&!mapa.natural.size)||mapa.vento.has(a.id)||a.z||b.z)return 0;
  // Exímio Explorador (Caçador 4º): só no terreno predileto marcado no painel. O Guardião do Refúgio não ignora mais terreno difícil.
  const fa=a.token?.metadata?.[META]||{};
  const ignoraNatural=mapa.natural.size && niveis(fa).cacador>=4 && !!fa.predileto;
  const dx=m.u-m.x,dy=m.v-m.y,passos=Math.max(Math.abs(dx),Math.abs(dy));
  let x=m.x,y=m.y,extra=0,diag=0;
  for(let i=1;i<=passos;i++){
    const u=Math.round(m.x+dx*i/passos),v=Math.round(m.y+dy*i/passos);
    const diagonal=u!==x&&v!==y;
    const normal=diagonal?1+(diag++%2):1;
    x=u;y=v;
    const bloco={x,y,n:tamanho};
    if(tokenNaArea(mapa.dificil,bloco)||(!ignoraNatural&&tokenNaArea(mapa.natural,bloco)))
      extra+=(diagonal?3:2)-normal;
  }
  return extra;
}
