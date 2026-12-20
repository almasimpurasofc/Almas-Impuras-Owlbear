// Sondas de dados sintéticos. Nenhuma leitura ou gravação de fichas reais.
import {calcular,dadosCusto} from '../../../src/custo.js';
import {FICHA_PADRAO,fichaDe} from '../../../src/comum.js';
import {totais} from '../../../src/modificadores.js';
import {efeitoDe} from '../../../src/efeitos.js';
const e=efeitoDe('Estouro Flamejante');
const casos={
  semFicha:()=>fichaDe({metadata:{}}),
  semVinculo:()=>calcular(dadosCusto(e,FICHA_PADRAO()),0),
  focoTexto:()=>dadosCusto(e,{app:{foco:e.n}}),
  modSemValores:()=>totais({...FICHA_PADRAO(),temporarios:[{id:'a'}]}).cd,
  palmaAntiga:()=>efeitoDe('Palma de Thenebris').n,
  redirecionarAntiga:()=>efeitoDe('Redirecionar Ataque').n
};
for(const [caso,ler] of Object.entries(casos)){
  try{console.log(JSON.stringify({caso,retorno:ler()}))}
  catch(e){console.log(JSON.stringify({caso,erro:e.message}))}
}
