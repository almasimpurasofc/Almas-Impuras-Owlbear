// Artimanhas, talentos e ações de combate (0.49.0). Mesmo contrato dos estilos de vfx-classes.js:
// [ms, pigmento, corpo, lugar]. ab = 1 só na abertura, 0 enquanto o efeito dura.
const aco='.62,.82,1.',ouro='1.,.7,.18',sangue='.96,.06,.12',sombra='.62,.36,.95',jade='.24,.95,.58',ar='.5,1.,.88',brasa='1.,.42,.1',rosa='.95,.2,.42',mana='.67,.34,1.';
export const tingidasTecnicas=['Ataque Furtivo Arcano','Combatente Bélico','Conjuração Persistente','Conjuração Ressoante','Conjuração Silenciosa','Elemento Secundário Aprimorado',
  'Conjuração Ampliada','Conjuração Dilatada','Conjuração Maximizada','Conjuração Potencializada','Conjuração sem Gestos','Crítico Elemental',
  'Foco Expandido','Foco Primordial','Impacto Elemental','Lâmina Arcana'];
export const estilosTecnicas={
  /* Artimanhas do Assassino */
  'Ataque Furtivo Arcano':[980,mana,`
    float2 q=gira(p,.89);
    q.x+=.63-1.26*sai(fase(u,.18,.54));
    float2 g=setor(a-1.3*t,r,5.);
    v=corte(q,.94,.18,.066)+.7*los(g-float2(.7-.22*k,0.),float2(.15,.06));
    c=corte(q,.92,.18,.017)+.62*linha(g,float2(.46,0.),float2(.7,0.),.012);`],
  'Ataque Sangrento':[1240,sangue,`
    float ab=step(.5,budget);
    for(int i=0;i<3;i++){
      float j=float(i)-1.;
      float s=fract(.62*t+.37*float(i));
      float2 g=p-float2(.4*j,.24+.62*s-.12*abs(j));
      float gota=brilho(length(g*float2(1.,.8)),.052)+los(g+float2(0.,.085),float2(.04,.13));
      v+=1.2*gota*sino(s);
      c+=.55*brilho(length(g+float2(.014,.01)),.02)*sino(s);
    }
    v+=ab*corte(gira(p,.7),.86,.2,.062)*(1.-fase(u,.5,.95));
    c+=ab*corte(gira(p,.7),.82,.2,.016)*(1.-fase(u,.4,.8));`],
  'Esconder Arma':[1150,sombra,`
    float2 q=gira(p,.42);
    float corre=1.1-2.*k;
    float some=smoothstep(corre-.12,corre+.12,q.y);
    v=lamina(q)*(1.-some)+.7*brilho(q.x-.16*sin(4.*q.y+3.*t),.035)*some*fio(q.y,.9)
      +.55*brilho(q.x+.27-.13*sin(3.*q.y-2.*t),.028)*some*fio(q.y,.8);
    c=1.3*brilho(q.y-corre,.026)*fio(q.x,.34)*(1.-smoothstep(.6,1.,abs(corre)));`],
  'Finta Ardilosa':[930,rosa,`
    float vai=sai(fase(u,.08,.42)),volta=sai(fase(u,.4,.7));
    float2 q=gira(p+float2(.62-.5*vai,0.),-.7);
    float2 b=gira(p-float2(.62-.62*volta,0.),.7);
    v=.42*lamina(q)*(1.-volta)+lamina(b)*volta+.45*brilho(length(p*float2(1.,1.9)+float2(0.,.55))-.62,.018)*step(p.y,-.2);
    c=1.1*brilho(length(p),.11)*sino(fase(u,.55,.92))+.8*fio(b.x,.013)*fio(b.y+.3,.5)*volta;`],
  'Gatuno dos Telhados':[1180,sombra,`
    float2 q=float2(abs(p.x),p.y);
    v=linha(q,float2(0.,-.02),float2(.72,.42),.03)+linha(q,float2(.52,.32),float2(.52,.66),.024)+.6*linha(q,float2(.0,.16),float2(.5,.47),.016);
    float s=fase(u,.12,.8);
    float2 g=float2(-.8+1.6*s,.36-1.55*s*(1.-s)*1.15-.05);
    float x=clamp((p.x+.8)/1.6,0.,1.);
    float arco=.31-1.78*x*(1.-x);
    c=brilho(length(p-g),.075)+.6*brilho(p.y-arco,.018)*step(p.x,g.x)*smoothstep(g.x-.7,g.x,p.x);`],
  'Golpe de Abertura':[1010,rosa,`
    float2 q=setor(a,r,12.);
    float gira1=fract(a/6.283+.25);
    v=linha(q,float2(.42+.18*k,0.),float2(.62+.28*k,0.),.02)+.6*onda(p,.38+.1*k,.024);
    v+=.34*(1.-smoothstep(0.,.04,gira1-k))*step(r,.42)*smoothstep(.1,.42,r);
    c=lamina(p*float2(1.15,1.)+float2(0.,.08))+.7*onda(p,.2+.72*k,.018);`],
  'Passo Silencioso':[1420,sombra,`
    for(int i=0;i<4;i++){
      float j=float(i);
      float lado=mod(j,2.)<.5?-1.:1.;
      float2 g=gira(p-float2(.3*lado,.62-.42*j),-.2*lado);
      float s=.25*sai(fase(u,.1+.13*j,.3+.13*j))+.95*sino(fase(u,.1+.13*j,.52+.15*j));
      float sola=1.-smoothstep(.86,1.,length((g+float2(0.,.09))/float2(.125,.2)));
      float salto=1.-smoothstep(.84,1.,length((g-float2(0.,.2))/float2(.09,.095)));
      v+=s*(sola+.9*salto);
      c+=.7*s*(brilho(length((g+float2(0.,.09))/float2(.125,.2))-.86,.1)+brilho(length((g-float2(0.,.2))/float2(.09,.095))-.84,.13));
    }`],
  'Pontos de Pressão':[1330,'.86,.3,1.',`
    for(int i=0;i<5;i++){
      float j=float(i);
      float2 g=p-.66*float2(cos(2.513*j-1.571),sin(2.513*j-1.571));
      float s=fract(.7*t-.2*j);
      float2 n=.66*float2(cos(2.513*(j+1.)-1.571),sin(2.513*(j+1.)-1.571));
      v+=onda(g,.03+.17*s,.018)*(1.-s)+.2*linha(p,p-g,n,.011);
      c+=brilho(length(g),.036)*(.55+.6*sino(s));
    }`],
  'Reações Lentas':[1260,'.52,.62,.95',`
    float2 q=float2(abs(p.x),abs(p.y));
    v=linha(q,float2(0.,.04),float2(.36,.55),.03)+linha(q,float2(0.,.6),float2(.44,.6),.034)+.35*onda(p,.86,.016)*step(.5,fract(6.*a/6.283+.13*t));
    float cai=fract(.45*t);
    c=los(p-float2(0.,.43),float2(.27*(.5+.5*cai),.13))+fio(p.x,.014)*step(0.,p.y)*step(p.y,.42)+los(p+float2(0.,.36-.1*cai),float2(.2*(1.-.6*cai),.1));`,'selo'],
  'Olhos da Noite':[1450,'.44,.6,1.',`
    float2 q=float2(abs(p.x)-.36,p.y+.02);
    float abre=.55*k*(.86+.14*h);
    v=brilho(abs(q.y)-abre*(.3-1.7*q.x*q.x),.02)*fio(q.x,.45)+.5*brilho(length(q)-.13*k,.026);
    float2 g=p+float2(0.,.68);
    float lua=length(g)-.17,corta=length(g-float2(.085,-.03))-.145;
    v+=(1.-smoothstep(-.01,.02,lua))*smoothstep(-.02,.02,corta);
    c=los(q,float2(.036,.15*k))+.3*brilho(corta,.012)*step(lua,0.);`],

  /* Talentos */
  'Agarrar Aprimorado':[980,ouro,`
    float2 q=float2(abs(p.x)-.62+.36*k,p.y);
    float d=length(q)-.42;
    v=brilho(d,.05)*smoothstep(-.12,.1,q.x)+.55*brilho(d-.11,.022)*smoothstep(-.02,.2,q.x);
    for(int i=0;i<4;i++){
      float2 g=q-float2(.09,-.27+.18*float(i));
      c+=linha(g,float2(0.,0.),float2(-.17*k,.02),.027);
    }`],
  'Arremessador':[960,aco,`
    float2 q=gira(p,11.*u);
    v=lamina(q*1.12+float2(0.,-.1))+.6*corte(q-float2(.6,0.),.6,.5,.05)*step(0.,q.x);
    c=.8*brilho(r-.62-.05*sin(3.*a-14.*u),.02)*sino(fract(a/6.283-2.2*u));`],
  'Ataque Poderoso':[960,brasa,`
    float ab=step(.5,budget);
    float2 q=p;
    q.y+=ab*(.85*(1.-sai(fase(u,.1,.42))));
    v=fio(q.x,.12)*smoothstep(-.9,-.62,q.y)*(1.-smoothstep(.2,.26,q.y))+linha(q,float2(-.32,.25),float2(.32,.25),.045)+linha(q,float2(0.,.25),float2(0.,.6),.036);
    v+=.62*brilho(abs(q.x)-.2-.05*sin(16.*q.y+9.*t),.045)*sino(fase(q.y,-.95,.25));
    c=fio(q.x,.025)*sino(fase(q.y,-.85,.24))+ab*onda(p*float2(1.,2.2)-float2(0.,.8),.2+.7*k,.03);`,'arma'],
  'Arma Consagrada':[1500,'1.,.9,.5',`
    float2 q=gira(p,-.5);
    float2 g=setor(a+.5*t,r,3.);
    v=lamina(q)*.9+.6*onda(p,.74,.02)+los(g-float2(.74,0.),float2(.1,.14));
    c=cruz(q-float2(0.,.24),.14)+.7*cruz(g-float2(.74,0.),.09)+.3*brilho(r,.3)*h;`,'arma'],
  'Canalização Divina':[1380,'1.,.87,.4',`
    float desce=sai(fase(u,.1,.5));
    float2 q=float2(p.x,(p.y-.5)*2.6);
    v=fio(p.x,.09+.04*h)*step(p.y,-1.1+1.62*desce)*smoothstep(-1.1,-.7,p.y)*.8+onda(q,.24+.5*k,.045)*desce+.5*onda(q,.16+.3*k,.03)*desce;
    c=fio(p.x,.024)*step(p.y,-1.1+1.62*desce)+cruz(p+float2(0.,.1),.27*k);`],
  'Combatente Bélico':[1260,mana,`
    float2 q=setor(a+.7*t,r,6.);
    float2 b=float2(p.x+.17,p.y),g=p-float2(.2,0.);
    v=onda(p,.76,.022)+los(q-float2(.76,0.),float2(.08,.055))+.9*escudo(b*1.75)+.4*onda(p,.62,.012);
    c=.9*lamina(gira(g*1.35,.12))+.5*brilho(r-.76+.04*sin(6.*a-6.*t),.012);`],
  'Conexão de Gaia':[1440,jade,`
    float2 q=float2(abs(p.x)-.66,p.y);
    float liga=fio(p.x,.6);
    v=folha(gira(q-float2(.02,-.05),-1.1),.32)*k+.9*brilho(p.y-.13*sin(9.*p.x-5.*t),.024)*liga;
    c=.8*brilho(p.y+.13*sin(9.*p.x-5.*t),.018)*liga+brilho(length(p-float2(.6*sin(5.*t),.0)),.05);`],
  'Conjuração Persistente':[1500,mana,`
    float2 q=p*float2(1.,1.25);
    float d=dot(q,q)*dot(q,q)-.62*(q.x*q.x-q.y*q.y);
    float s=fract(a/6.283+.8*t);
    v=brilho(d/(.35+1.5*r),.034)*(.55+.6*sino(s));
    c=brilho(d/(.35+1.5*r),.011)*pow(sino(s),3.)*1.5+.35*onda(p,.3+.6*k,.014);`],
  'Conjuração Ressoante':[1480,mana,`
    for(int i=0;i<3;i++){
      float j=float(i);
      float s=fase(u,.2*j,.55+.2*j);
      v+=onda(p,(.86-.17*j)*sai(s),.03-.006*j)*sino(s)*(1.-.16*j);
      c+=.8*los(p,float2(.34,.42)*(.4+.6*s)*(1.-.2*j))*sino(s)*step(.66,dot(abs(p),1./(float2(.34,.42)*(.4+.6*s)*(1.-.2*j))));
    }`],
  'Conjuração Silenciosa':[1350,mana,`
    float cala=1.-sai(fase(u,.18,.58));
    v=brilho(p.y-.34*cala*sin(17.*p.x-11.*t)*fio(p.x,.72),.028)*fio(p.x,.72);
    v+=.7*onda(p,.78,.02)*smoothstep(.1,.35,abs(sin(a)));
    c=los(float2(abs(p.x)-.78,p.y),float2(.07,.2))+.8*brilho(p.y,.01)*fio(p.x,.6)*(1.-cala);`],
  'Disparo Preciso (talento)':[1040,aco,`
    float2 g=abs(p-float2(-.2,.12))-float2(.13,.34),b=abs(p-float2(.22,-.16))-float2(.1,.3);
    v=.62*brilho(max(g.x,g.y),.022)+.62*brilho(max(b.x,b.y),.022);
    float s=-1.+2.*sai(fase(u,.1,.6)),y=.5*sin(3.6*p.x)*fio(p.x,1.);
    v+=.9*brilho(p.y+y,.022)*step(p.x,s);
    c=brilho(length(p-float2(s,-.5*sin(3.6*s)*fio(s,1.))),.07)+.8*mira(p-float2(.78,0.),.13,4.);`],
  'Disparo à Queima-Roupa':[820,brasa,`
    float2 q=p+float2(.55,0.);
    float ang=atan(q.y,q.x+.0001),d=length(q);
    float cone=fio(ang,.62)*sino(fase(d,.05,.4+1.2*k));
    v=cone*(.4+.75*brilho(fract(ang*4.2)-.5,.11))+.6*brilho(d-.25-1.05*k,.045)*fio(ang,.7);
    c=brilho(length(q),.12)*sino(fase(u,.05,.45))+.6*fio(ang,.05)*sino(fase(d,.1,.9));`],
  'Disparo Rápido':[960,ar,`
    for(int i=0;i<3;i++){
      float j=float(i);
      float s=-1.+1.7*sai(fase(u,.06+.17*j,.46+.17*j));
      float2 g=p-float2(s,.3*(j-1.));
      float vivo=sino(fase(u,.04+.17*j,.7+.17*j));
      v+=vivo*(linha(g,float2(-.5,0.),float2(0.,0.),.022)+.5*fio(g.y,.05)*sino(fase(g.x,-.95,0.)));
      c+=vivo*los(g-float2(.04,0.),float2(.14,.058));
    }`],
  'Duelismo':[930,aco,`
    float2 q=gira(p,.78);
    float vai=.62*(1.-sai(fase(u,.1,.42)));
    q.y-=vai;
    v=fio(q.x,.028)*smoothstep(-.95,-.8,q.y)*(1.-smoothstep(.36,.4,q.y))+onda(float2(q.x,(q.y-.42)*2.2),.17,.03)+linha(q,float2(0.,.46),float2(0.,.68),.03);
    float2 g=q+float2(0.,.9);
    float br=sino(fase(u,.4,.82));
    c=br*(fio(g.x,.014)*fio(g.y,.3)+fio(g.y,.014)*fio(g.x,.3)+brilho(length(g),.05))+.5*fio(q.x,.008)*fio(q.y+.25,.6);`],
  'Elemento Secundário Aprimorado':[1340,mana,`
    float2 q=gira(p,2.2*t);
    float2 g=q-float2(.36,0.),b=q+float2(.36,0.);
    v=los(g,float2(.25,.33))+onda(p,.66,.02)*sino(fract(a/6.283-.6*t));
    c=los(b,float2(.16,.21)*(.6+.5*k))+.7*brilho(q.y-.18*sin(9.*q.x),.016)*fio(q.x,.36);`],
  'Empunhadura Dupla':[900,aco,`
    float um=sai(fase(u,.08,.4)),dois=sai(fase(u,.3,.62));
    float2 q=gira(p,.72),b=gira(p,-.72);
    v=corte(q+float2(.5-.5*um,0.),.88,.2,.056)*sino(fase(u,.06,.72))+corte(b+float2(.5-.5*dois,0.),.88,.2,.056)*sino(fase(u,.28,.95));
    c=corte(q+float2(.5-.5*um,0.),.84,.2,.014)*sino(fase(u,.06,.66))+corte(b+float2(.5-.5*dois,0.),.84,.2,.014)*sino(fase(u,.28,.9))+brilho(r,.09)*sino(fase(u,.42,.8));`],
  'Égide':[1180,ouro,`
    float2 g=setor(a,r,16.);
    v=escudo(p*1.05)+.45*escudo(p*1.32)+.8*linha(g,float2(.76,0.),float2(.76+.2*k,0.),.018)*step(p.y,.3);
    c=los(p,float2(.15,.24))+brilho(r-.66-.05*h,.02)*step(p.y,.1)+.4*fio(p.x,.012)*fio(p.y,.5);`],
  'Foco Expandido':[1420,mana,`
    float2 q=abs(gira(p,.9*t)),g=abs(gira(p,-.6*t));
    float d=q.x+q.y-.42*k,e=max(g.x,g.y)-.45;
    v=brilho(d,.03)+.6*brilho(e,.018)+.5*onda(p,.8,.014);
    c=brilho(r,.12*(.6+.5*h))+.7*brilho(length(p-.8*(1.-fract(1.2*t))*float2(cos(7.*t),sin(7.*t))),.04);`],
  'Foco em Arma':[1080,ouro,`
    float2 q=gira(p,.62);
    float2 g=q+float2(0.,.56);
    v=lamina(q)+mira(g,.42-.2*k,4.)*.8;
    c=brilho(length(g),.05)+.7*fio(q.x,.012)*sino(fase(q.y,-.9,.25))+.5*onda(g,.12+.5*k,.012);`],
  'Foco Primordial':[1420,mana,`
    float2 q=setor(a+.785,r,4.);
    v=los(p,float2(.27,.4)*(.6+.4*k))+.8*linha(q,float2(.5,0.),float2(.62+.28*k,0.),.024)+.4*onda(p,.56+.05*h,.014);
    c=brilho(dot(abs(p),float2(1./.4,1./.58))-1.,.05)+.8*brilho(length(p),.08);`],
  'Golpe Desarmado Aprimorado':[830,ouro,`
    float entra=1.5-.6*sai(fase(u,.06,.36));
    float2 q=p*entra;
    for(int i=0;i<4;i++){
      float2 g=abs(q-float2(-.33+.22*float(i),-.06+.04*abs(float(i)-1.4)))-float2(.055,.13);
      v+=.9*brilho(length(max(g,0.))+min(max(g.x,g.y),0.)-.04,.026);
    }
    v+=linha(q,float2(-.36,.25),float2(.2,.29),.05)+onda(p,.3+.62*k,.036);
    float2 b=setor(a+.2,r,9.);
    c=los(b-float2(.5+.32*k,0.),float2(.17,.03))*sino(fase(u,.25,.9));`],
  'Golpe Vital':[1020,brasa,`
    float cai=sai(fase(u,.08,.34));
    float2 q=p+float2(0.,.9-.86*cai);
    float2 g=abs(q)-float2(.36,.19);
    v=brilho(max(g.x,g.y),.04)+.4*(1.-smoothstep(-.02,.02,max(g.x,g.y)))+linha(q,float2(0.,-.2),float2(0.,-.8),.045);
    float2 b=float2(p.x,(p.y-.36)*2.8);
    float bate=fase(u,.34,.9);
    v+=onda(b,.25+.7*sai(bate),.06)*sino(bate);
    float2 s=setor(atan(b.y,b.x+.0001),length(b),7.);
    c=.9*brilho(s.y+.05*sin(18.*s.x),.018)*sino(fase(s.x,.2,.35+.6*bate))*sino(bate);`],
  'Impacto Elemental':[980,mana,`
    float2 q=setor(a+.35,r,7.);
    float vai=.26+.5*k;
    v=los(gira(q-float2(vai,0.),.22),float2(.2,.075))+.7*onda(p,.18+.72*k,.03);
    c=los(q-float2(vai-.05,0.),float2(.12,.022))+brilho(r,.16)*sino(fase(u,.05,.5));`],
  'Iniciativa Aprimorada':[800,ar,`
    float s=fract(a/6.283+.25),cheio=sai(fase(u,.05,.55));
    v=brilho(r-.66,.034)*step(s,cheio)*(.35+.8*smoothstep(cheio-.5,cheio,s));
    float2 q=p+float2(.95-1.1*k,0.);
    v+=.7*linha(q,float2(-.5,-.24),float2(.1,-.24),.018)+.7*linha(q,float2(-.7,0.),float2(.25,0.),.022)+.7*linha(q,float2(-.5,.24),float2(.1,.24),.018);
    float2 g=p-.66*float2(cos(6.283*cheio-1.571),sin(6.283*cheio-1.571));
    c=brilho(length(g),.08)+.5*linha(p,float2(0.),p-g,.012);`],
  'Investida Aprimorada':[880,ouro,`
    float2 q=p+float2(.75-1.05*k,0.);
    float2 g=float2(q.x,abs(q.y));
    v=los(q-float2(.2,0.),float2(.42,.13))+brilho(g.y-.3+.34*q.x*q.x*step(0.,q.x)+.34*q.x,.03)*sino(fase(q.x,-.55,.62));
    v+=.5*linha(g,float2(-.95,.16),float2(-.25,.16),.016)+.4*linha(g,float2(-.8,.36),float2(-.35,.36),.014);
    c=los(q-float2(.26,0.),float2(.34,.035))+.8*brilho(length(p-float2(.62,0.)),.12)*sino(fase(u,.45,.85));`],
  'Lâmina Arcana':[1420,mana,`
    float2 q=gira(p,-.66);
    float corre=fract(1.1*t);
    v=lamina(q)+.7*brilho(abs(q.x)-.13,.018)*sino(fase(q.y,-.85,.25));
    float2 g=float2(q.x,(fract(q.y*4.4)-.5)/4.4);
    c=los(g,float2(.045,.075))*sino(fase(q.y,-.72,.18))*(.5+.8*sino(fase(q.y+.72-.9*corre,-.2,.2)))+.5*onda(float2(q.x,(q.y-.24)*2.6),.32,.016);`,'arma'],
  'Esquiva':[1100,ar,`
    float s=sai(fase(u,.06,.68));
    for(int i=0;i<3;i++){
      float d=.12*(float(i)-1.);
      float curva=p.x+d-.46*sin(2.6*p.y);
      v+=brilho(curva,.026)*step(.7-1.3*s,p.y)*(1.-smoothstep(.7-1.3*s,1.95-1.3*s,p.y))*(1.-.25*abs(float(i)-1.));
    }
    float y=.7-1.3*s;
    float2 g=p-float2(.46*sin(2.6*y),y);
    c=brilho(length(g),.07)+.7*escudo(g*2.);`],
  'Rapidez de Recarga':[880,aco,`
    float s=fract(a/6.283-1.9*u);
    v=brilho(r-.66,.036)*smoothstep(.0,.2,s)*(1.-smoothstep(.78,.82,s));
    float2 g=gira(p,-6.283*(.8+1.9*u))-float2(.66,0.);
    v+=los(gira(g,.4),float2(.15,.1));
    float2 q=p+float2(.5-.62*sai(fase(u,.2,.55)),0.);
    c=linha(q,float2(-.3,0.),float2(.26,0.),.03)+los(q-float2(.32,0.),float2(.13,.06))+brilho(length(p-float2(.4,0.)),.09)*sino(fase(u,.5,.8));`],
  'Saque Rápido':[840,aco,`
    float s=sai(fase(u,.1,.46));
    float2 q=gira(p,1.15-1.5*s);
    v=.62*(brilho(abs(p.x*.42+p.y*.9-.32)-.07,.018)*fio(p.x*.9-p.y*.42+.2,.44));
    v+=fio(q.x,.045)*smoothstep(-.12-.8*s,-.02-.8*s,q.y)*(1.-smoothstep(.2,.25,q.y))+linha(q,float2(-.18,.22),float2(.18,.22),.028)+linha(q,float2(0.,.22),float2(0.,.46),.026);
    float leque=fract((a+1.571+.42)/6.283+.5)-.5;
    c=.5*sino(fase(r,.3,1.))*sino(fase(leque,-.02,.24))*s*(1.-fase(u,.5,.9))+fio(q.x,.012)*sino(fase(q.y,-.95*s,.24));`],
  'Vigoroso':[1300,sangue,`
    float bate=1.+.1*pow(sino(fract(1.7*t)),4.);
    float2 q=p/(.92*bate)*float2(1.25,1.2)-float2(0.,.04);
    float y=-q.y-.62*sqrt(abs(q.x)+.0005)+.16;
    float d=length(float2(q.x,y))-.58;
    v=brilho(d,.05)+.32*(1.-smoothstep(-.05,.02,d))+.6*onda(p,.5+.42*k,.02);
    c=brilho(d+.09,.018)+.8*linha(p,float2(-.34,.05),float2(-.1,.05),.014)+.8*linha(p,float2(-.1,.05),float2(0.,-.18),.014)+.8*linha(p,float2(0.,-.18),float2(.1,.2),.014)+.8*linha(p,float2(.1,.2),float2(.34,.05),.014);`],

  /* Talentos do livro 0.2 */
  'Agarrar Maior':[1040,ouro,`
    float2 q=float2(abs(p.x)-.5+.3*k,p.y);
    float d=length(q)-.36;
    v=brilho(d,.05)*smoothstep(-.1,.1,q.x)+.6*onda(p,.8-.5*k,.026);
    float2 g=setor(a+.4,r,6.);
    c=los(g-float2(.2+.5*fase(u,.4,.95),0.),float2(.16,.03))*sino(fase(u,.36,1.))+brilho(r,.12)*sino(fase(u,.34,.8));
    for(int i=0;i<4;i++)v+=.8*linha(q-float2(.08,-.24+.16*float(i)),float2(0.,0.),float2(-.15*k,.02),.026);`],
  'Ataque de Passagem':[1100,ouro,`
    float s=-1.1+2.3*sai(fase(u,.04,.8));
    float2 g=p-float2(s,.12);
    v=linha(g,float2(-1.,-.1),float2(-.1,-.03),.02)+linha(g,float2(-.9,.12),float2(-.1,.04),.016)+los(g,float2(.3,.075));
    v+=corte(gira(p,.5),.86,.22,.05)*sino(fase(u,.3,.95));
    c=los(g-float2(.04,0.),float2(.2,.022))+corte(gira(p,.5),.82,.22,.014)*sino(fase(u,.3,.85))+particulas(p,fase(u,.42,1.),budget);`],
  'Ataque em Movimento':[1120,ar,`
    float s=sai(fase(u,.05,.85));
    float x=-.95+1.9*s;
    float curva=p.y-.5*cos(1.65*p.x);
    v=brilho(curva,.03)*step(p.x,x)*smoothstep(x-1.1,x,p.x)+.5*brilho(curva-.13,.018)*step(p.x,x-.1)*smoothstep(x-.9,x,p.x);
    float2 q=gira(p+float2(0.,.16),.1);
    v+=corte(gira(q,1.57),.7,.2,.05)*sino(fase(u,.32,.86));
    c=brilho(length(p-float2(x,.5*cos(1.65*x))),.075)+corte(gira(q,1.57),.66,.2,.014)*sino(fase(u,.32,.78));`],
  'Ataque Giratório':[1080,aco,`
    float g=6.283*sai(fase(u,.04,.8));
    float s=fract((a-g)/6.283);
    v=brilho(r-.7,.07)*pow(s,3.)+.6*brilho(r-.52,.03)*pow(s,5.)+.4*onda(p,.3+.62*k,.02);
    c=lamina(gira(p*float2(1.,1.)-.34*float2(cos(g),sin(g)),-g-1.571)*1.3)*sino(fase(u,.02,.98))+brilho(r-.7,.016)*pow(s,2.);`],
  'Combate Montado':[1160,ouro,`
    float2 q=float2(abs(p.x),p.y-.02);
    float d=length(q*float2(1.,.88))-.54;
    v=brilho(d,.085)*(1.-smoothstep(.34,.5,q.y))+.8*linha(q,float2(.36,.5),float2(.2,.5),.05);
    for(int i=0;i<3;i++){float w=.35+.62*float(i);c+=brilho(length(q-.61*float2(cos(w-.9),-.08+sin(w-.9))),.04);}
    c+=.8*onda(p,.2+.7*fase(u,.3,.9),.022)*sino(fase(u,.3,.95));`],
  'Conjuração Ampliada':[1240,mana,`
    float s=sai(fase(u,.1,.66));
    float2 q=gira(p,.785);
    float2 f=float2(q.x,q.y);
    v=los(f-float2(-.72,0.),float2(.2,.2))+linha(f,float2(-.6,0.),float2(-.6+1.22*s,0.),.03)+.55*linha(f,float2(-.5,.13),float2(-.5+.8*s,.13),.016)+.55*linha(f,float2(-.5,-.13),float2(-.5+.8*s,-.13),.016);
    v+=.9*brilho(length(f-float2(.74,0.))-.2,.024);
    c=los(f-float2(-.6+1.22*s,0.),float2(.15,.06))+brilho(length(f-float2(.74,0.)),.08)*sino(fase(u,.5,1.));`],
  'Conjuração Dilatada':[1320,mana,`
    float s=sai(fase(u,.08,.7));
    v=onda(p,.28+.56*s,.034)+.45*onda(p,.28,.018);
    float2 g=setor(a+.785,r,4.);
    v+=.9*los(g-float2(.36+.5*s,0.),float2(.12,.09));
    c=linha(g,float2(.34,0.),float2(.3+.5*s,0.),.014)+los(p,float2(.15,.15))+.25*(1.-smoothstep(.26+.54*s,.3+.56*s,r));`],
  'Conjuração Maximizada':[1260,mana,`
    float2 g=setor(a,r,8.),b=setor(a+.393,r,8.);
    v=linha(g,float2(.34,0.),float2(.34+.56*k,0.),.03)+.7*linha(b,float2(.3,0.),float2(.3+.34*k,0.),.02)+.6*onda(p,.32,.03);
    c=los(p,float2(.26,.26)*(.7+.4*h))+brilho(r,.3*k)+.8*los(g-float2(.34+.5*k,0.),float2(.1,.03));`],
  'Conjuração Potencializada':[1240,mana,`
    float2 q=float2(abs(p.x),p.y);
    for(int i=0;i<3;i++){
      float j=float(i);
      float s=sai(fase(u,.1*j,.5+.1*j));
      float y=.52-.44*j*s;
      v+=linha(q,float2(0.,y-.24),float2(.34-.04*j,y),.036)*(.5+.25*j);
    }
    c=los(p-float2(0.,-.42),float2(.13,.22)*(.5+.5*k))+.8*fio(p.x,.016)*sino(fase(p.y,-.5,.7))+.5*onda(p,.3+.6*k,.014);`],
  'Conjuração sem Gestos':[1280,mana,`
    float ata=sai(fase(u,.1,.5));
    float2 q=float2(abs(p.x)-.3,p.y);
    v=brilho(length(q)-.24,.04)+.5*brilho(length(q)-.15,.018);
    v+=.8*brilho(p.y-.06*sin(14.*p.x+4.*t),.024)*fio(p.x,.2+.5*ata);
    c=los(p-float2(0.,-.56*ata),float2(.1,.17))+brilho(length(p-float2(0.,-.56*ata)),.16)*(.5+.5*h)+.4*onda(p,.8,.012);`],
  'Crítico Elemental':[1000,mana,`
    float2 g=setor(a+.26,r,6.);
    float s=sai(fase(u,.06,.5));
    v=los(g-float2(.2+.34*s,0.),float2(.36,.07))+.7*onda(p,.16+.78*s,.04);
    c=los(p,float2(.14,.5)*(.4+.7*s))+los(p,float2(.5,.14)*(.4+.7*s))+particulas(p,fase(u,.2,1.),budget);`],
  'Disparo em Movimento':[1060,ar,`
    float s=sai(fase(u,.05,.75));
    float2 b=p-float2(-.55+.5*s,.4);
    v=.5*linha(b,float2(-.5,0.),float2(-.06,0.),.022)+.5*linha(b,float2(-.4,.13),float2(-.06,.13),.016)+brilho(length(b*float2(1.,1.))-.1,.03);
    float2 f=gira(p-float2(-.3+1.15*sai(fase(u,.2,.7)),.1-.6*sai(fase(u,.2,.7))),.48);
    v+=linha(f,float2(-.52,0.),float2(0.,0.),.022)*step(.2,u);
    c=los(f-float2(.05,0.),float2(.16,.06))*step(.2,u)+brilho(length(p-float2(.85,-.5)),.12)*sino(fase(u,.62,1.));`],
  'Disparos Múltiplos':[980,ar,`
    float s=-.9+1.7*sai(fase(u,.08,.55));
    for(int i=0;i<2;i++){
      float j=float(i)*2.-1.;
      float2 f=p-float2(s,.15*j*(1.-.55*fase(u,.1,.6)));
      v+=linha(f,float2(-.6,0.),float2(0.,0.),.022)+.5*linha(f,float2(-.66,.07),float2(-.52,0.),.016)+.5*linha(f,float2(-.66,-.07),float2(-.52,0.),.016);
      c+=los(f-float2(.06,0.),float2(.17,.05));
    }
    c+=brilho(length(p-float2(.8,0.)),.2)*sino(fase(u,.45,.9));`],
  'Desviar Objetos':[940,ar,`
    float s=fase(u,.05,.4),z=sai(fase(u,.4,.9));
    float2 f=u<.4?p-float2(1.-.85*s,-.5+.45*s):gira(p-float2(.15+.6*z,-.05+.75*z),1.4);
    v=los(gira(f,-.5),float2(.3,.06));
    v+=corte(gira(p+float2(.1,0.),-.3),.66,.3,.06)*sino(fase(u,.26,.8));
    c=brilho(length(p-float2(.15,-.05)),.14)*sino(fase(u,.34,.7))+.8*onda(p-float2(.15,-.05),.6*z,.02)*(1.-z)+.6*los(gira(f,-.5),float2(.2,.02));`],
  'Dilacerar com Duas Armas':[1000,sangue,`
    float s=sai(fase(u,.06,.42));
    for(int i=0;i<3;i++){
      float j=.2*(float(i)-1.);
      float2 q=gira(p-float2(j,0.),.62),b=gira(p-float2(j,0.),-.62);
      v+=corte(q,.9*s,.1,.034)*sino(fase(u,.02,.86))+corte(b,.9*s,.1,.034)*sino(fase(u,.16,1.));
      c+=.8*corte(q,.86*s,.1,.011)*sino(fase(u,.02,.8))+.8*corte(b,.86*s,.1,.011)*sino(fase(u,.16,.94));
    }
    c+=particulas(p,fase(u,.3,1.),budget);`],
  'Especialização em Combate':[1180,'.36,.74,1.',`
    float ab=step(.5,budget);
    float2 q=p*1.05;
    v=escudo(q)+.35*escudo(q*1.3);
    v+=ab*lamina(gira(p+float2(.5-.5*sai(fase(u,.06,.4)),0.),.62))*sino(fase(u,.04,.9));
    c=.7*fio(p.x,.012)*fio(p.y,.48)+.7*fio(p.y+.08,.012)*fio(p.x,.36)+ab*brilho(length(p),.12)*sino(fase(u,.3,.7));`],
  'Estocada':[860,aco,`
    float ab=step(.5,budget);
    float s=ab*sai(fase(u,.08,.42));
    float2 f=p-float2(-.5+1.05*s,0.);
    v=linha(f,float2(-1.1,0.),float2(.2,0.),.03)+los(f-float2(.26,0.),float2(.26,.085))+.4*brilho(abs(p.y)-.16*(1.-abs(p.x)),.014)*ab;
    c=los(f-float2(.28,0.),float2(.2,.022))+ab*brilho(length(p-float2(.82,0.)),.13)*sino(fase(u,.3,.75));`,'arma'],
  'Golpe Penetrante':[920,aco,`
    float s=sai(fase(u,.08,.5));
    float2 f=p-float2(0.,-.95+1.25*s);
    float racha=fase(u,.34,.9);
    v=los(f,float2(.1,.46))+escudo((p-float2(0.,.06))*1.2)*(1.-.7*racha);
    float2 g=setor(a+.3,r,5.);
    c=los(f,float2(.03,.4))+brilho(g.y+.06*sin(14.*g.x),.018)*sino(fase(g.x,.02,.2+.7*racha))*sino(racha);`],
  'Grande Fortitude Aprimorada':[1300,jade,`
    float2 q=p*float2(1.,1.05);
    v=escudo(q)+.5*escudo(q*(1.5-.3*k));
    float s=fract(a/6.283+.25-.9*u);
    v+=.7*brilho(r-.82,.03)*smoothstep(.2,.9,s);
    float2 g=float2(abs(p.x),p.y);
    c=linha(g,float2(0.,-.3),float2(.2,-.06),.03)+linha(g,float2(0.,-.08),float2(.2,.16),.03)+.5*brilho(r,.3)*h;`],
  'Reflexos Rápidos Aprimorados':[1100,ar,`
    float s=fract(a/6.283+.25-1.3*u);
    v=.8*brilho(r-.82,.03)*smoothstep(.2,.9,s);
    for(int i=0;i<3;i++){
      float j=float(i);
      float2 g=p+float2(.2*j*k,0.);
      v+=(.95-.28*j)*folha(gira(g,-.96),.5);
    }
    c=linha(gira(p,-.96),float2(-.5,0.),float2(.46,0.),.014)+los(p-float2(.3,-.42),float2(.07,.07))+.6*linha(float2(p.x,abs(p.y)),float2(-.72,.2),float2(-.34,.2),.014)*k;`],
  'Vontade de Ferro Aprimorada':[1340,'.6,.68,1.',`
    float s=fract(a/6.283+.25-.9*u);
    v=.8*brilho(r-.82,.03)*smoothstep(.2,.9,s)+olho(p*1.15,.3+.7*k);
    float2 g=setor(a+1.571,r,8.);
    c=los(p,float2(.07,.16))+.7*linha(g,float2(.5,0.),float2(.5+.16*k,0.),.02)*step(.25,abs(p.y));`],
  'Investida Implacável':[960,brasa,`
    float s=-1.05+1.55*sai(fase(u,.05,.5));
    float2 f=p-float2(s,0.);
    v=linha(f,float2(-1.2,0.),float2(.12,0.),.034)+los(f-float2(.2,0.),float2(.28,.1))+.6*corte(f-float2(.1,0.),.5,-.4,.05);
    float2 g=setor(atan(p.y,p.x-.6+.0001),length(p-float2(.6,0.)),9.);
    c=los(g-float2(.16+.3*fase(u,.4,1.),0.),float2(.2,.03))*sino(fase(u,.38,1.))+brilho(length(p-float2(.6,0.)),.2)*sino(fase(u,.34,.8))+.5*los(f-float2(.2,0.),float2(.22,.03));`],
  'Localizar Alvo':[1380,aco,`
    float s=sai(fase(u,.05,.6));
    v=mira(p,.86-.44*s,4.)+.5*onda(p,.62-.34*s,.014);
    float tiro=fase(u,.62,.8);
    v+=linha(p,float2(-1.2,0.),float2(-1.2+1.2*tiro,0.),.024)*step(.62,u)*(1.-fase(u,.86,1.));
    c=brilho(r,.045)+brilho(r,.2)*sino(fase(u,.76,1.))+.8*los(p-float2(-1.2+1.2*tiro,0.),float2(.16,.04))*step(.62,u)*step(u,.84);`],
  'Marcação Cerrada':[1020,ouro,`
    float s=sai(fase(u,.08,.55));
    float2 q=p-float2(.5*s-.1,0.),b=p-float2(.62*sai(fase(u,.28,.75))-.66,0.);
    v=brilho(length(q)-.2,.03)+brilho(length(b)-.2,.03);
    v+=.9*brilho(abs(p.y)-.03-.05*abs(sin(13.*p.x)),.018)*step(b.x-.2,.0+10.)*fio(p.x-.5*(.5*s-.1+.62*sai(fase(u,.28,.75))-.66),.3);
    c=los(b,float2(.09,.09))+.6*los(q,float2(.07,.07))+.7*linha(b,float2(-.5,.0),float2(-.26,0.),.016);`],
  'Reflexos em Combate':[1000,aco,`
    for(int i=0;i<4;i++){
      float j=float(i);
      float2 g=gira(p,1.571*j+.5)-float2(.36,0.);
      float s=sino(fase(u,.02+.16*j,.46+.16*j));
      v+=corte(g,.5,.18,.05)*s;
      c+=corte(g,.46,.18,.014)*s;
    }
    v+=.4*onda(p,.84,.014);c+=.7*brilho(r,.07)*(.5+.5*h);`],
  'Revidar':[920,rosa,`
    float vem=fase(u,.02,.34),vai=sai(fase(u,.36,.66));
    v=.7*los(p-float2(1.-.7*vem,-.22),float2(.3,.05))*(1.-fase(u,.32,.44));
    float2 f=p-float2(-.5+.95*vai,.12);
    v+=(linha(f,float2(-.7,0.),float2(.1,0.),.032)+los(f-float2(.2,0.),float2(.24,.09)))*step(.34,u);
    c=brilho(length(p-float2(.28,-.16)),.15)*sino(fase(u,.28,.54))+los(f-float2(.2,0.),float2(.2,.024))*step(.34,u)+brilho(length(p-float2(.72,.12)),.16)*sino(fase(u,.56,.96));`],
  'Trespassar':[980,brasa,`
    float ab=step(.5,budget);
    float s=ab>.5?sai(fase(u,.06,.7)):1.;
    float arco=fract((a+2.5)/6.283);
    v=brilho(r-.66,.1)*(1.-smoothstep(.84*s-.07,.84*s,arco))*smoothstep(.84*s-.62,.84*s,arco)+.6*brilho(r-.5,.03)*(1.-smoothstep(.84*s-.07,.84*s,arco))*smoothstep(.84*s-.4,.84*s,arco);
    float2 q=p-.62*float2(cos(-1.9),sin(-1.9)),b=p-.62*float2(cos(.9),sin(.9));
    c=brilho(r-.66,.018)*(1.-smoothstep(.84*s-.07,.84*s,arco))*smoothstep(.84*s-.5,.84*s,arco)+ab*(brilho(length(q),.14)*sino(fase(u,.1,.5))+brilho(length(b),.14)*sino(fase(u,.42,.86)));`,'arma'],
  'Trespassar Maior':[1180,brasa,`
    float ab=step(.5,budget);
    float s=ab>.5?sai(fase(u,.04,.82)):1.;
    float arco=fract((a+2.5)/6.283);
    v=brilho(r-.68,.11)*(1.-smoothstep(s-.07,s,arco))*smoothstep(s-.7,s,arco)+.6*brilho(r-.46,.035)*(1.-smoothstep(s-.07,s,arco))*smoothstep(s-.5,s,arco);
    c=brilho(r-.68,.02)*(1.-smoothstep(s-.07,s,arco))*smoothstep(s-.6,s,arco);
    for(int i=0;i<4;i++){
      float w=-2.1+1.45*float(i);
      c+=ab*brilho(length(p-.66*float2(cos(w),sin(w))),.13)*sino(fase(u,.06+.17*float(i),.42+.17*float(i)));
    }`,'arma'],

  /* Ações de combate */
  'Ataque Total':[1180,brasa,`
    for(int i=0;i<4;i++){
      float j=float(i);
      float2 g=gira(p,.7+1.31*j+(mod(j,2.)<.5?0.:1.2));
      float s=fase(u,.05+.15*j,.42+.15*j);
      g.x+=.5-.62*sai(s);
      v+=corte(g,.9-.05*j,.2,.05+.008*j)*sino(s);
      c+=corte(g,.86-.05*j,.2,.015)*sino(s);
    }
    c+=particulas(p,fase(u,.5,1.),budget)+.7*brilho(r,.13)*sino(fase(u,.58,.96));`],
  'Lutar na Defensiva':[1120,'.36,.74,1.',`
    float ab=step(.5,budget);
    float2 q=setor(a+.785+.1*sin(1.4*t),r,4.);
    v=linha(float2(q.x,abs(q.y)),float2(.8,0.),float2(.71,.24),.036)+.5*linha(float2(q.x,abs(q.y)),float2(.68,0.),float2(.61,.19),.016);
    v+=ab*(lamina(gira(p,.72))+lamina(gira(p,-.72)))*sino(fase(u,.08,.7));
    c=los(q-float2(.76,0.),float2(.045,.11))*(.6+.5*h)+ab*brilho(length(p+float2(0.,.14)),.08)*sino(fase(u,.3,.7));`],
  'Lutar com Duas Armas':[980,aco,`
    float s=.5*(1.-sai(fase(u,.08,.42)));
    float2 q=gira(p-float2(s,0.),.74),b=gira(p*1.22+float2(s*1.2,0.),-.74);
    v=lamina(q)+.92*lamina(b);
    c=.8*fio(q.x,.012)*sino(fase(q.y,-.85,.2))+.7*fio(b.x,.012)*sino(fase(b.y,-.85,.2))
      +brilho(length(p+float2(0.,.12)),.1)*sino(fase(u,.36,.78))+particulas(p,fase(u,.4,1.),budget);`],
  'Flanquear':[1060,'1.,.55,.2',`
    float s=sai(fase(u,.1,.5));
    float2 q=float2(abs(p.x)-(1.02-.42*s),p.y);
    v=los(q+float2(.02,0.),float2(.3,.085))+linha(float2(q.x,abs(q.y)),float2(.16,.0),float2(.34,.17),.024)+.7*brilho(r-.3,.02)*smoothstep(.2,.6,abs(sin(a)));
    c=los(q,float2(.26,.022))+brilho(length(p),.07)*(.4+.8*sino(fase(u,.42,.9)))+.6*onda(p,.3+.5*fase(u,.45,1.),.016)*sino(fase(u,.45,1.));`],
  'Investida':[940,ouro,`
    float ab=step(.5,budget);
    float s=ab>.5?sai(fase(u,.04,.5)):1.;
    float2 f=p-float2(-.9+1.1*s,0.);
    float2 g=float2(f.x,abs(f.y));
    v=linha(g,float2(-.2,.4),float2(.26,0.),.05)+.6*linha(g,float2(-.44,.4),float2(.02,0.),.034)+.5*linha(g,float2(-1.1,.14),float2(-.5,.14),.018)+.4*linha(g,float2(-1.,.34),float2(-.56,.34),.014);
    c=linha(g,float2(-.16,.35),float2(.24,0.),.015)+ab*brilho(length(p-float2(.5,0.)),.18)*sino(fase(u,.4,.85))+ab*.7*onda(p-float2(.5,0.),.55*fase(u,.42,1.),.022)*sino(fase(u,.42,1.));`],
  'Defesa Total':[1260,'.36,.74,1.',`
    v=escudo(p*.96)+.5*escudo(p*1.2)+.35*(1.-smoothstep(-.02,.5,max(abs(p.x)-.34,abs(p.y)-.4)));
    float2 g=setor(a+.262,r,12.);
    v+=.6*linha(g,float2(.8,0.),float2(.8+.12*k,0.),.02);
    c=cruz(p+float2(0.,.06),.2)+.7*onda(p,.34+.5*k,.018)*step(.5,budget)+.35*brilho(r,.3)*h;`],
  'Fintar':[940,rosa,`
    float s=sai(fase(u,.06,.4)),z=sai(fase(u,.42,.76));
    float2 f=p-float2(-.8+.5*s-.3*z,-.3),b=p-float2(-.7+1.15*z,.18);
    v=.5*(linha(f,float2(-.5,0.),float2(.2,0.),.024)+los(f-float2(.28,0.),float2(.18,.07)))*(1.-z);
    v+=(linha(b,float2(-.6,0.),float2(.1,0.),.03)+los(b-float2(.2,0.),float2(.24,.085)))*step(.4,u)+.5*brilho(p.x-.3*sin(3.6*p.y+1.2)*(1.-z),.022)*fio(p.y,.7)*sino(fase(u,.2,.7));
    c=los(b-float2(.2,0.),float2(.2,.022))*step(.4,u)+brilho(length(p-float2(.7,.18)),.15)*sino(fase(u,.6,1.));`],
  'Agarrar':[1060,ouro,`
    float s=sai(fase(u,.06,.5));
    float2 q=float2(abs(p.x)-.68+.38*s,p.y);
    float d=length(q*float2(1.,.84))-.36;
    v=brilho(d,.055)*smoothstep(-.06,.12,q.x)+.5*brilho(d-.1,.022)*smoothstep(-.02,.2,q.x);
    for(int i=0;i<3;i++){float2 g=q-float2(.06,-.2+.2*float(i));v+=.8*linha(g,float2(0.,0.),float2(-.2*s,.03),.034);}
    c=.7*onda(p,.5-.28*s,.022)+brilho(r,.11)*sino(fase(u,.4,.9));`],
  'Derrubar':[980,'.9,.62,.3',`
    float s=sai(fase(u,.06,.4)),z=sai(fase(u,.34,.72));
    float2 e=(p-float2(0.,.46))*float2(1.,2.2);
    float x=-.8+1.6*s;
    v=brilho(length(e)-.62,.08)*smoothstep(-.1,.3,e.y)*(1.-smoothstep(x-.1,x+.02,p.x))*smoothstep(x-.9,x,p.x)*(1.-fase(u,.6,.95));
    float2 q=gira(p-float2(-.02,.42),-1.45*z);
    v+=.8*linha(q,float2(0.,0.),float2(0.,-.66),.05)+.8*brilho(length(q-float2(0.,-.84))-.12,.03);
    float2 b=float2(p.x,(p.y-.5)*3.);
    c=onda(b,.2+.7*fase(u,.6,1.),.07)*sino(fase(u,.58,1.))+.6*linha(q,float2(0.,0.),float2(0.,-.62),.014);`],
  'Desarmar':[1000,aco,`
    float z=sai(fase(u,.3,.85));
    float2 q=gira(p-float2(.1+.46*z,-.1-.34*z+.5*z*z),.5+5.2*z);
    v=lamina(q*1.25)+corte(gira(p+float2(.16,-.06),-.7),.84,.22,.056)*sino(fase(u,.04,.62));
    c=.8*fio(q.x,.014)*sino(fase(q.y,-.66,.16))+corte(gira(p+float2(.16,-.06),-.7),.8,.22,.015)*sino(fase(u,.04,.56))+brilho(length(p-float2(.06,-.06)),.15)*sino(fase(u,.22,.52))+particulas(p,fase(u,.28,.9),budget);`],
  'Empurrar':[960,'1.,.6,.24',`
    float s=sai(fase(u,.08,.6));
    for(int i=0;i<3;i++){
      float j=float(i);
      float2 f=p-float2(-.72+.34*j+.66*s,0.);
      v+=corte(f,.46+.16*j,-.3,.05)*(.45+.25*j);
    }
    float2 g=float2(p.x+.62-.5*s,abs(p.y));
    v+=.8*linha(g,float2(0.,.06),float2(.2,.06),.05)+.7*linha(g,float2(0.,.2),float2(.16,.18),.04);
    c=corte(p-float2(-.04+.66*s,0.),.74,-.3,.016)+brilho(length(p+float2(.3-.4*s,0.)),.12)*sino(fase(u,.1,.5));`],
  'Ultrapassar':[1020,'1.,.6,.24',`
    float s=-1.1+2.2*sai(fase(u,.05,.82));
    float2 f=float2(p.x-s,abs(p.y));
    v=linha(f,float2(-.3,.36),float2(.16,0.),.05)+.5*linha(f,float2(-1.,.12),float2(-.1,.07),.02)+.5*linha(f,float2(-.9,.26),float2(-.24,.24),.016);
    float abre=.5*sai(fase(u,.28,.75));
    v+=.7*brilho(length(float2(p.x,abs(p.y)-.26-.3*abre))-.15,.026)*(1.-fase(u,.8,1.));
    c=linha(f,float2(-.26,.3),float2(.14,0.),.016)+brilho(length(p),.15)*sino(fase(u,.3,.7));`]
};
export const trajetosTecnicas={'Arremessador':3,'Disparo Preciso (talento)':3,'Disparo à Queima-Roupa':3,'Disparo Rápido':3,'Disparos Múltiplos':3,'Localizar Alvo':3,'Disparo em Movimento':3,'Ataque Furtivo Arcano':3};
