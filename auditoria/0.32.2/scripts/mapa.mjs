import {parseAst} from 'rollup/parseAst';
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const dir=process.argv[2];
const fontes=[],grandes=[],iguais=new Map(),exportados=[],importados=new Set();
const linhas=(s)=>s.split('\n').length;
for(const n of fs.readdirSync('src').filter(n=>n.endsWith('.js'))){
 const s=fs.readFileSync('src/'+n,'utf8'),dados={n,linhas:linhas(s),chamadas:{}};
 fontes.push(dados);
 const linha=i=>linhas(s.slice(0,i));
 function varrer(t,p){
  if(!t||typeof t!=='object')return;
  if(t.type==='ImportDeclaration')for(const i of t.specifiers)importados.add(t.source.value.split('/').pop()+':'+(i.imported?.name||'*'));
  if(t.type==='ExportNamedDeclaration'){
   for(const i of t.declaration?.declarations||[])exportados.push(n+':'+i.id.name);
   if(t.declaration?.id)exportados.push(n+':'+t.declaration.id.name);
  }
  if(t.type==='CallExpression'){
   const k=s.slice(t.callee.start,t.callee.end);
   if(/^(OBR\.|.*\.(getItems|updateItems|onChange|sendMessage|setMetadata)$|setTimeout$|setInterval$|requestAnimationFrame$)/.test(k)&&k.length<65)dados.chamadas[k]=(dados.chamadas[k]||0)+1;
  }
  if(['FunctionDeclaration','ArrowFunctionExpression','FunctionExpression'].includes(t.type)){
   const nome=t.id?.name||p?.id?.name||p?.key?.name||'callback';
   const a=linha(t.start),b=linha(t.end),codigo=s.slice(t.body.start,t.body.end),bytes=codigo.length;
   const desc={n,nome,a,b,linhas:b-a+1,bytes};
   if(bytes>200)grandes.push(desc);
   if(bytes>85){
    const h=createHash('sha256').update(codigo.replace(/\s+/g,' ')).digest('hex');
    if(!iguais.has(h))iguais.set(h,[]);
    iguais.get(h).push(desc);
   }
  }
  for(const v of Object.values(t))if(v&&typeof v==='object')varrer(v,t);
 }
 varrer(parseAst(s));
}
const pacote=fs.readdirSync('dist',{recursive:true}).filter(n=>fs.statSync('dist/'+n).isFile()).map(n=>{
 const b=fs.readFileSync('dist/'+n);return {n,bytes:b.length,gzip:gzipSync(b,{level:9}).length}
}).sort((a,b)=>b.bytes-a.bytes);
const dup=[...iguais.values()].filter(g=>g.length>1);
const semImport=exportados.filter(k=>!importados.has(k)&&!importados.has(k.split(':')[0]+':*'));
const mapa={fontes,grandes:grandes.sort((a,b)=>b.linhas-a.linhas),dup,semImport,pacote};
fs.writeFileSync(dir+'/dados/mapa.json',JSON.stringify(mapa,null,2));
console.log(fontes.length,fontes.reduce((x,y)=>x+y.linhas-1,0));
console.table(grandes.slice(0,10));console.log('duplicadas',dup.map(g=>g.map(x=>x.n+':'+x.a)));console.log('sem import nomeado',semImport.slice(0,22));
for(const re of [/./,/\.js$/,/\.(png|webp|svg)$/, /woff2$/,/\.css$/]){
 const a=pacote.filter(x=>re.test(x.n));console.log(re,a.length,a.reduce((t,x)=>t+x.bytes,0),a.reduce((t,x)=>t+x.gzip,0));
}
