/* Textos da ficha diagramados (0.41.1): cópia de `blocos`/`inline` de `src/config.js` do APP (mudou lá, mudar aqui).
   Só as marcas reconhecidas viram elementos; nunca HTML do usuário. O estilo é `.fv-t` em estilo.css. */
const RUNA={fogo:'Fogo',agua:'Água','água':'Água',terra:'Terra',ar:'Ar',eletricidade:'Eletricidade',raio:'Eletricidade',luz:'Luz',trevas:'Trevas','criação':'Criação',criacao:'Criação',mana:'Mana'};
/* runas na fonte oficial do livro "Almas Impuras Simbolos" (M A R C E F L T S) */
const LETRA={Fogo:'F','Água':'A',Terra:'T',Ar:'R',Eletricidade:'E',Luz:'L',Trevas:'S','Criação':'C',Mana:'M'};
const MARCAS=/\[(fogo|água|agua|terra|ar|eletricidade|raio|luz|trevas|criação|criacao|mana)\]|\*\*([^*]+)\*\*|__([^_]+)__|~~([^~]+)~~|\*([^*\s][^*]*)\*/gi;
function inline(alvo,texto){
  let fim=0;
  for(const g of texto.matchAll(new RegExp(MARCAS.source,'gi'))){
    alvo.append(texto.slice(fim,g.index));
    if(g[1]){
      const nome=RUNA[g[1].toLowerCase()],ic=document.createElement('span');
      ic.className='runa-tx';ic.textContent=LETRA[nome];ic.setAttribute('role','img');ic.setAttribute('aria-label','Runa de '+nome);ic.title=nome;alvo.append(ic);
    }else{
      const tag=g[2]?'b':g[3]?'u':g[4]?'s':'i',parte=document.createElement(tag);
      inline(parte,g[2]||g[3]||g[4]||g[5]);alvo.append(parte);
    }
    fim=g.index+g[0].length;
  }
  alvo.append(texto.slice(fim));
}
/* monta a página: devolve um fragmento com os blocos */
export function blocos(texto){
  const frag=document.createDocumentFragment(),linhas=String(texto).split('\n');
  let lista=null,caixa=null;
  const fechaLista=()=>{lista=null},fechaCaixa=()=>{caixa=null};
  for(let k=0;k<linhas.length;k++){
    const bruta=linhas[k],l=bruta.trim();
    if(!l){fechaLista();fechaCaixa();continue;}
    let m;
    if(/^>/.test(l)){                                          // caixa de destaque (como "Exemplo de Jogo" no livro)
      fechaLista();
      const t=l.replace(/^>\s?/,'');
      if(!caixa){caixa=document.createElement('div');caixa.className='lv-caixa';frag.append(caixa);
        const tt0=t.match(/^\*\*([^*]+)\*\*$/);if(tt0){const h=document.createElement('div');h.className='lv-caixa-t';inline(h,tt0[1]);caixa.append(h);continue;}}
      const p=document.createElement('p');inline(p,t);caixa.append(p);continue;
    }
    fechaCaixa();
    if(/^---+$/.test(l)){fechaLista();const d=document.createElement('div');d.className='lv-div';d.setAttribute('role','separator');frag.append(d);continue;}
    if((m=l.match(/^(#{1,3})\s+(.+)$/))||(m=l.match(/^()\*\*([^*]+)\*\*$/))){
      fechaLista();const h=document.createElement(m[1].length>=2?'h4':'h3');inline(h,m[2]);frag.append(h);continue;
    }
    if((m=l.match(/^@([^:]{1,60}):\s*(.*)$/))){                // habilidade: nome em versalete vermelho, texto ao lado
      fechaLista();const p=document.createElement('p');p.className='lv-hab';const b=document.createElement('b');inline(b,m[1].trim());p.append(b,' ');inline(p,m[2]);frag.append(p);continue;
    }
    if((m=l.match(/^([-•]|\d+[.)])\s+(.+)$/))){
      const num=/\d/.test(m[1]);
      if(!lista||lista.tagName!==(num?'OL':'UL')){lista=document.createElement(num?'ol':'ul');lista.className='lv-lista';frag.append(lista);}
      const li=document.createElement('li');inline(li,m[2]);lista.append(li);continue;
    }
    fechaLista();
    if(l.includes(' | ')){
      const tab=document.createElement('table');tab.className='ct';
      let primeira=true;
      while(k<linhas.length&&linhas[k].includes(' | ')){
        const tr=document.createElement('tr');
        for(const c of linhas[k].split(' | ')){const td=document.createElement(primeira?'th':'td');inline(td,c.trim());tr.append(td);}
        tab.append(tr);primeira=false;k++;
      }
      k--;frag.append(tab);continue;
    }
    const par=document.createElement('p');inline(par,l);frag.append(par);
  }
  return frag;
}
/* preenche os [data-fmt] de uma caixa com o texto que cada chave aponta */
export const diagrama = (caixa, le) => caixa.querySelectorAll('[data-fmt]').forEach(e => e.replaceChildren(blocos(le(e.dataset.fmt) || '')));
