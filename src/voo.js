import { Command } from '@owlbear-rodeo/sdk';
import { AURA_EL, planejaAura } from './aura.js';
import { altura, metrosVoo } from './regua.js';

export const estilosVoo=['Asas negras','Asas de luz',...Object.keys(AURA_EL),'Só altitude'];
export const estiloVoo=f=>f.asasR>0?'Asas negras':estilosVoo.includes(f.vooEstilo)?f.vooEstilo:'Ar';

// Duas fileiras de penas espelhadas. A ponta acompanha o batimento com atraso.
export const ASAS=`
uniform vec2 size;
uniform float time;
uniform float luz;
half4 main(float2 coord){
  vec2 p=coord/size*2.0-1.0;
  p.x=abs(p.x);
  if(p.x<0.29 || p.y>0.38 || p.y< -0.94 || length(p)<0.44) return half4(0);
  float batida=sin(time*3.6-p.x*1.5);
  p.y-=batida*(p.x-0.30)*0.35;
  vec3 base=mix(vec3(0.034,0.017,0.072),vec3(0.91,0.57,0.12),luz);
  vec3 brilho=mix(vec3(0.56,0.42,0.86),vec3(1.0,1.0,0.94),luz);
  vec3 cor=vec3(0.0);
  float alfa=0.0;
  for(int j=0;j<14;j++){
    float curta=step(7.0,float(j));
    float k=mod(float(j),7.0)/6.0;
    vec2 raiz=vec2(0.30+0.23*k,-0.075-0.30*k);
    vec2 ponta=vec2(0.53+0.43*k,0.16-0.83*k+0.07*sin(3.14*k));
    ponta=mix(ponta,raiz+vec2(0.21,0.06-0.20*k),curta);
    vec2 d=ponta-raiz;
    float u=dot(p-raiz,d)/dot(d,d);
    if(u<0.0 || u>1.0)continue;
    float v=dot(p-raiz,vec2(-d.y,d.x))/length(d)+0.043*sin(u*3.14159);
    float w=(0.098-0.025*curta)*(1.0-u*u)*(0.55+0.60*sin(u*2.80));
    float borda=abs(v)-w;
    float a=1.0-smoothstep(-0.005,0.005,borda);
    float fio=1.0-smoothstep(0.0,0.006,abs(v));
    float reflexo=0.10+0.12*k+0.09*curta+0.45*fio+0.43*smoothstep(-0.022,0.0,borda);
    reflexo+=luz*(0.45+0.14*sin(time*3.6+u*4.0));
    cor=mix(cor,mix(base,brilho,min(1.0,reflexo)),a);
    alfa=max(alfa,a);
  }
  return half4(cor*alfa,alfa);
}`;

export function planejaVoo(out,t,f,g,C,anel) {
  const q=altura(f);
  if(!q && !f.vooAtivo && !(f.asasR>0))return;
  const estilo=estiloVoo(f), r=g.r, txt=metrosVoo(q);
  const base={tok:t.id,x:g.cx,y:g.cy}, y=-.60*r, fs=.235*r;
  const w=fs*(.57*txt.length+.7),h=.16*r,b=w/2;
  const cmd=[[-b,y],[-b+h*.6,y-h],[b-h*.6,y-h],[b,y],[b-h*.6,y+h],[-b+h*.6,y+h]]
    .map(([x,y],i)=>[i?Command.LINE:Command.MOVE,x,y]).concat([[Command.CLOSE]]);
  if(q)out.push({...base,id:t.id+':voo:placa',tipo:'forma',cmd,cor:'#180d23',borda:'#ffe3a1',bw:r*.017,opac:.93,z:8},
    {...base,id:t.id+':voo:altura',tipo:'texto',txt,fs,w,lado:'c',px:0,py:y,cor:'#fff3c7',z:9});
  if(C.qual==='desempenho'||f.ocultarAsas||estilo==='Só altitude')return;
  if(estilo.startsWith('Asas')){
    const R=2.18*r;
    out.push({tok:t.id,id:t.id+':voo:asas',tipo:'aura',sksl:'asas',w:R*2,x:g.cx-R,y:g.cy-R,z:0,
      uni:[{name:'luz',value:estilo==='Asas de luz'?1:0}]});
  }else{
    // Reusa apenas a renderização da mana. Não ativa Surto nem gasta usos.
    const efeitos=[];
    planejaAura(efeitos,t,{surto:{el:[estilo]}},g,{...C,aura:{on:true,alc:.74,opac:.82,vel:1.2}},anel);
    for(const e of efeitos)out.push({...e,id:t.id+':voo:mana'});
  }
}
