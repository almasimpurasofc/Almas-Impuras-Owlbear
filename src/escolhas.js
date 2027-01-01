import { POSTURAS } from './samurai.js';
import { ARTIMANHAS } from './tecnicas.js';
// Cap. 3. Só o nível da classe concede escolhas, nunca o máximo editável de usos.
export const FOCOS = ['Tensionar','Disparo Preciso','Disparo Desarmante','Disparo Rasteiro','Disparo Arrastado','Reconhecimento','Vigília','Preparo','Rastrear','Recuar'];
export const DOBRAS = ['Acelerada','Estendida','Certeira','Eficiente','Mirada'].map(n=>'Dobra '+n);
const PERFUME = 'Segredo Perfumado';
const SEGREDOS = ['Segredo Espinhoso', PERFUME, 'Segredo Frutífero','Segredo Viscoso','Segredo Frondoso'];
/* nome antigo (até a 0.34.1), ainda guardado em fichas e tokens */
const ANTIGOS = {'Segredo Viçoso':'Segredo Viscoso','Proficiência com Armaduras Leve':'Proficiência com Armaduras Leves','Mobilidade':'Esquiva'};
export const nomeAtualDe = n => ANTIGOS[n]||n;
/* os talentos Marciais do livro 0.2, na mesma ordem da ficha do app */
const MARCIAIS = 'Agarrar Aprimorado|Agarrar Maior|Arremessador|Arremessar Qualquer Coisa|Ataque de Passagem|Ataque em Movimento|Ataque Giratório|Ataque Poderoso|Combate Montado|Combatente Bélico|Corte Duplo|Crítico Aprimorado|Defesa com Duas Armas|Derrubar Aprimorado|Derrubar Maior|Desarmar Aprimorado|Desarmar Maior|Desviar Objetos|Dilacerar com Duas Armas|Disparo à Queima-Roupa|Disparo em Movimento|Disparo Preciso|Disparo Rápido|Disparos Múltiplos|Duelismo|Égide|Empunhadura Dupla|Empunhadura Dupla Aprimorada|Empurrar Aprimorado|Empurrar Maior|Especialização com Arma|Especialização com Arma Maior|Especialização em Combate|Esquiva|Estocada|Fintar Aprimorado|Fintar Maior|Foco em Arma|Foco em Arma Maior|Foco em Escudo|Golpe Desarmado Aprimorado|Golpe Penetrante|Golpe Vital|Iniciativa Aprimorada|Investida Aprimorada|Investida Implacável|Localizar Alvo|Lutar às Cegas|Manobras Ágeis|Marcação Cerrada|Mestre do Escudo|Presença Intimidadora|Proficiência com Armaduras Leves|Proficiência com Armaduras Médias|Proficiência com Armaduras Pesadas|Proficiência com Armas Marciais|Proficiência com Armas Simples|Proficiência com Escudos de Corpo|Proficiente com Armas Exóticas|Rapidez de Recarga|Reflexos em Combate|Revidar|Saque Rápido|Trespassar|Trespassar Maior|Ultrapassar Aprimorado|Ultrapassar Maior'.split('|');
const norm = n => String(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
function ativas(lista, catalogo, classe, niveis, x) {
  const nv=(x.cls||[]).reduce((v,c)=>v+(norm(c?.n)===norm(classe)?Math.max(0,Math.floor(+c.l)||0):0),0);
  const limite=niveis.filter(n=>nv>=n).length, result=[];
  for (const n of Array.isArray(lista)?lista:[]) {
    if(result.length>=limite)break;
    if(typeof n!=='string')continue;
    const nome=catalogo.find(o=>norm(o)===norm(nomeAtualDe(n))||(catalogo===DOBRAS&&norm(o)===norm('Dobra '+n)));
    if(nome && (nome===PERFUME||!result.includes(nome)))result.push(nome);
  }
  return result;
}
export function escolhasDaFicha(x) {
  return {
    posturasSamurai:ativas(x.posturasSamurai,POSTURAS,'Samurai',[4,4,7,10],x),
    focosCaca:ativas(x.focosCaca,FOCOS,'Caçador',[1,1,4,7,10],x),
    dobras:ativas(x.dobras,DOBRAS,'Elementar',[4,4,7,10],x),
    // null preserva os segredos configurados no token antes de a Ficha ter esse campo.
    segredosGaia:Array.isArray(x.segredosGaia)?ativas(x.segredosGaia,SEGREDOS,'Discípulo de Gaia',[1,4,7,10],x):null,
    artimanhas:ativas(x.artimanhas,ARTIMANHAS,'Assassino',[2,4,6,8,10],x),
    marciais:ativas(x.marciais,MARCIAIS,'Guerreiro',[1,4,7,10],x)
  };
}
export const grupoDe = n => FOCOS.includes(n)?'foco-caca':DOBRAS.includes(n)?'dobras':null;
export const custoEscolha = n => n==='Preparo'?2:1;
export const escolhasDe = (f,id) => id==='dobras'?(f.app?.dobras||[]).map(n=>n.startsWith('Dobra ')?n:'Dobra '+n)
  :id==='kamae'?(f.app?.posturasSamurai||[]):id==='foco-caca'?(f.app?.focosCaca||[]):null;
export const gaiaDaFicha = f => Array.isArray(f.app?.segredosGaia);
export const temSegredo = (f,n) => gaiaDaFicha(f)&&f.app.segredosGaia.some(x=>nomeAtualDe(x)===n);
export const vezesPerfume = f => gaiaDaFicha(f)?f.app.segredosGaia.filter(n=>n===PERFUME).length:Math.max(1,Math.floor(Number(f.habCfg?.perf)||1));
export function conhecida(f,n) {
  if(!f.app||f.app.monstro)return true;
  const grupo=grupoDe(n);
  if(grupo)return escolhasDe(f,grupo).includes(n);
  if(n==='Dobrador de Essência')return false;
  if(ARTIMANHAS.includes(n))return !!f.app.artimanhas?.includes(n);
  if(SEGREDOS.includes(n)&&gaiaDaFicha(f))return temSegredo(f,n);
  return true;
}
