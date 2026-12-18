// Caminhos locais agrupados por cor. O custo depende dos contornos, sem
// executar uma função de iluminação para cada pixel da área com zoom.
const M=0,L=1,Q=2,Z=5; // Command do SDK
const {sin,cos,PI}=Math;
const tau=2*PI;
const sat=x=>Math.max(0,Math.min(1,x));
const fase=(t,a,b)=>sat((t-a)/(b-a));
const sai=x=>1-(1-x)**3;
const arco=x=>sin(PI*sat(x));
const camada=(cor,borda,esp,op=1)=>({cor,borda,esp,op,cmd:[]});
const inicio=(c,p)=>c.cmd.push([M,...p]);
const linha=(c,p)=>c.cmd.push([L,...p]);
const curva=(c,p,q)=>c.cmd.push([Q,...p,...q]);
const fechar=c=>c.cmd.push([Z]);
function losango(c,x,y,u,v,w){
  c.cmd.push([M,x+u,y+v],[L,x-v*w,y+u*w],[L,x-u,y-v],[L,x+v*w,y-u*w],[Z]);
}
function circulo(c,x,y,r){
  if(r<=0)return;
  inicio(c,[x+r,y]);
  for(let i=1;i<=8;i++){
    const a=i*PI/4,b=a-PI/8,h=r/cos(PI/8);
    curva(c,[x+h*cos(b),y+h*sin(b)],[x+r*cos(a),y+r*sin(a)]);
  }
  fechar(c);
}

// O contorno externo, as faces e os veios são compartilhados pelas três
// lanças. As lascas têm a mesma gravidade e atraso do disparo de origem.
export function quadroLancas(janelas,t,leve){
  const raio=janelas[0].uni.escala;
  const pedra=camada('#683826','#ad6333',raio*.055);
  const face=camada('#cf8544','#ffc56c',raio*.028);
  const veio=camada('#fff0ad','#ffbd43',raio*.024);
  for(const j of janelas){
    const {ordem:i,eixo}=j.uni,atraso=.144*i;
    if(t<=.02||t>=.71+atraso)continue;
    const {x,y}=j.centro(t);
    const u=fase(t,.21+atraso,.48+atraso);
    const forma=fase(t,.02,.21)*(1-fase(t,.48+atraso,.54+atraso));
    if(forma>0){
      const r=raio*forma;
      const p=(a,b)=>[x+r*(a*eixo.x-b*eixo.y),y+r*(a*eixo.y+b*eixo.x)];
      const pol=(c,pares)=>{
        inicio(c,p(...pares[0]));
        for(let k=1;k<pares.length;k++)linha(c,p(...pares[k]));
        fechar(c);
      };
      const cauda=-.88-.74*arco(u);
      pol(pedra,[[cauda,0],[-.76,-.12],[.49,-.105],[.42,-.266],[1.22,0],[.42,.266],[.49,.105],[-.76,.12]]);
      pol(face,[[cauda,0],[-.76,-.103],[.5,-.08],[.44,-.245],[1.22,0],[.66,.064],[.42,-.015],[-.52,.04]]);
      pol(veio,[[-.78,0],[.42,-.034],[.54,-.16],[.57,-.05],[1.14,0],[.61,.017]]);
    }
    const v=fase(t,.47+atraso,.71+atraso);
    if(v>0&&v<1){
      const r=raio*.8*v;
      for(let k=0;k<(leve?3:10);k++){
        const h=(.5+k*.618)%1,g=(.29+k*.377)%1;
        const a=h*6+v*(3+k),w=raio*(.083+.086*g)*(1-v*v);
        losango(k%3===0?veio:k%3===1?pedra:face,x+r*(h-.5)*3.3,y+r*(3.28*v-.65-g*2.7),cos(a)*w,sin(a)*w,.62);
      }
    }
  }
  return [pedra,face,veio];
}

function chamas(r,op){
  return [camada('#ec3b0c','#ff4e08',r*.047,op*.86),
    camada('#ff9614','#ffac16',r*.024,op),camada('#ffef8c','#fff6ca',r*.012,op)];
}
// Na distância 3,5 da mesa, a primeira casa excluída de cada fileira
// satisfaz i + piso(j/2) = alcance + 1. O círculo inscrito evita
// lançar uma ponta sobre uma casa excluída ao alterar o tamanho.
function raioLivre(alcance,corpo){
  let limite=alcance;
  for(let j=1;j<=alcance;j++){
    const i=alcance+1-Math.floor(j/2);
    if(i<j)break;
    limite=Math.min(limite,Math.hypot(i-1+corpo,j-1+corpo)-corpo);
  }
  return limite;
}

function estouro(j,t,leve){
  const {passo,corpo,alcance}=j.uni;
  const r=passo*raioLivre(alcance,corpo)*.97,base=corpo*passo;
  const u=sai(fase(t,.16,.64)),v=fase(t,.41,1);
  const cam=chamas(r,fase(t,0,.105)*(1-fase(t,.59,.82)));
  const n=leve?10:16;
  for(let k=0;k<3;k++){
    const c=cam[k],externo=base+r*u*(.84-.117*k);
    const interno=base+r*u*(.02+.125*k+.45*v)-(.08-.018*k)*passo;
    if(interno>=externo||t>.82)continue;
    const p=(a,s)=>[cos(a)*s,sin(a)*s];
    for(let i=0;i<n;i++){
      const a=i*tau/n+.12*sin(t*8),b=a+PI/n;
      const d=externo+r*u*(.067*sin(5*a-14*t)+.028*cos(7*a+t*19));
      const ponta=p(b+.044*sin(9*t+3*a),d+.055*u*r);
      const vale=p(a,d-.121*u*r);
      if(!i)inicio(c,vale);else linha(c,vale);
      curva(c,p(a+.07,d-.03*u*r),ponta);
    }
    fechar(c);
    // O sentido inverso deixa o retrato livre.
    inicio(c,p(0,interno));
    for(let i=1;i<=10;i++)curva(c,p((.5-i)*tau/10,interno/.95106),p(-i*tau/10,interno));
    fechar(c);
  }
  if(v>0){
    const fagulhas=cam[2];
    fagulhas.op=Math.max(fagulhas.op,arco(v));
    const qtd=leve?12:27;
    for(let i=0;i<qtd;i++){
      const a=i*tau/qtd,h=(i*.617)%1;
      const s=base+r*(.48+.25*h+.12*v);
      const w=r*arco(v)*(.022+.025*h);
      losango(fagulhas,cos(a)*s,sin(a)*s-r*.1*v*v,w*cos(a),w*(sin(a)-v*.5),.41);
    }
  }
  return cam;
}

// Coordenadas relativas à saída da mira. A primeira casa nos eixos tem
// meia casa de largura de cada lado. Na diagonal o cone sai do vértice.
function leque(j,t,leve,longo){
  const {passo,alcance,eixo}=j.uni,r=passo*alcance;
  const diagonal=Math.abs(eixo.x*eixo.y)>.1;
  const f=diagonal?raioLivre(alcance,0)/alcance:1;
  const p=(dist,a)=>{
    const escala=(!diagonal&&alcance>3) ? 1-.21*sat(Math.abs(a)*4) : f;
    const x=dist*cos(a)*escala,y=dist*sin(a)*escala;
    const largura=diagonal?x*.93:x*(alcance===1?.67:.45);
    const b=Math.max(-largura,Math.min(largura,y*(diagonal?1:.68)));
    return [passo*(x*eixo.x-b*eixo.y),passo*(x*eixo.y+b*eixo.x)];
  };
  const energia=arco(fase(t,0,longo?.42:.29));
  const u=sai(longo?fase(t,.21,.84):fase(t,.14,.46));
  const v=longo?fase(t,.48,1):fase(t,.32,1);
  const cam=chamas(r,Math.max(energia,1-fase(v,.16,.69)));
  for(const c of cam)c.esp=0;
  const n=longo?(leve?5:7):(leve?7:11);
  for(let k=0;k<3;k++){
    const c=cam[k];
    if(energia>.01){
      const w=passo*energia*(.114-.034*k),[x,y]=p(.24,0);
      circulo(c,x,y,w);
    }
    if(!u||v>=.65)continue;
    const amplitude=.732-.043*k;
    const base=.025+alcance*u*(.015+.92*v);
    const h=alcance*u*(.91-k*(longo?.145:.103));
    if(base>h*.83)continue;
    inicio(c,p(base,-amplitude));
    for(let i=0;i<n;i++){
      const a=amplitude*(2*i/n-1),b=a+amplitude/n;
      const ponta=h*(.93+.059*sin(4*i+13*t)+.021*cos(i*7-15*t));
      const vale=Math.max(base,h*(.59+.068*sin(i*4-9*t)));
      const curvaFogo=longo?.148*sin(i*3.4+12*t):.033*sin(i+13*t);
      const ang=b+curvaFogo;
      if(i===0)linha(c,p(vale,a));
      curva(c,p(ponta*.84,a-curvaFogo),p(ponta,ang));
      curva(c,p(ponta*.82,b+amplitude/n-curvaFogo*.68),p(vale,b+amplitude/n));
    }
    linha(c,p(base,amplitude));
    curva(c,p(base*.83,0),p(base,-amplitude));
    fechar(c);
  }
  if(v>0){
    const qtd=leve?6:longo?17:13;
    cam[2].op=Math.max(cam[2].op,arco(v));
    for(let i=0;i<qtd;i++){
      const a=(i/(qtd-1)-.5)*1.34,g=(.33+.618*i)%1;
      const [x,y]=p(alcance*(.47+.19*g+.15*v),a+.037*sin(11*v+i));
      const w=arco(v)*(.023+.032*g),[dx,dy]=p(w*alcance,a);
      losango(cam[2],x,y,dx,dy,.31);
    }
  }
  return cam;
}
export function quadroFogo(j,t,leve){
  return j.uni.corpo?estouro(j,t,leve):leque(j,t,leve,j.longo);
}
