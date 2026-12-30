export const NATUREZA='Invocar Espírito da Natureza I';
// Capítulo 7. Texto exibido como referência, sem converter alcance de arma em toque.
export const alcances={
  "Absorção Sanguínea": "9 metros",
  "Ajudante de Terra": "7,5 metros",
  "Aprimorar Carisma": "Toque",
  "Aprimorar Constituição": "Toque",
  "Aprimorar Destreza": "Toque",
  "Aprimorar Força": "Toque",
  "Aprimorar Inteligência": "Toque",
  "Aprimorar Sabedoria": "Toque",
  "Armadura de Terra": "Toque",
  "Arremessar Rocha": "15 metros",
  "Ataque Guiado": "6 metros",
  "Bênção de Aqua": "9 metros",
  "Cacos de Gelo": "15 metros",
  "Casca Rochosa": "Pessoal",
  "Chão Escorregadio": "9 metros",
  "Confundir Mente": "9 metros",
  "Dança das Lâminas": "Pessoal",
  "Deteriorar Ferimento": "9 metros",
  "Espírito da Sorte": "9 metros",
  "Duplicatas de Sombra": "Pessoal",
  "Equinócio": "9 metros",
  "Escudo Pétreo": "Pessoal",
  "Espelho Negro": "9 metros",
  "Estouro Flamejante": "Pessoal (emanação de 1,5 metros)",
  "Estouro Gélido": "9 metros",
  "Explosão Distorcida": "Pessoal (emanação de 1,5 m)",
  "Explosão Ígnea": "Pessoal",
  "Fado": "Pessoal (emanação de 9 metros)",
  "Fissura I": "Pessoal (linha de 6 m)",
  "Fissura II": "Pessoal (linha de 9 m ou cone de 4,5 m)",
  "Envolver Elemento I": "Toque",
  "Envolver Elemento II": "Toque",
  "Prancha Telúrica": "Pessoal e linha de 6 metros",
  "Lufada de Vento": "Pessoal (linha de 6 m)",
  "Flecha de Sangue": "pessoal",
  "Flecha Gélida": "Toque",
  "Fissura no Ar": "15 metros",
  "Golpe Elétrico": "Pessoal",
  "Golpe Veloz": "Pessoal",
  "Invocar Espírito da Natureza I": "6 metros",
  "Lanças de Terra": "15 metros",
  "Lâmina de Fogo": "Toque",
  "Mãos Flamejantes": "Pessoal (cone de 4,5 metros)",
  "Névoa Congelante": "Pessoal (cone de 4,5 metros)",
  "Nuvem de Neblina": "9 metros",
  "Palma de Thenebris I": "12 metros",
  "Palma de Thenebris II": "12 metros",
  "Passo Nebuloso": "Pessoal",
  "Passos Leves": "Pessoal",
  "Portal": "Especial (Veja abaixo)",
  "Portal do Destino": "9 metros",
  "Redirecionar Ataque I": "Pessoal",
  "Redirecionar Ataque II": "Pessoal",
  "Retorno": "9 metros",
  "Sede Carmesim": "Pessoal",
  "Sombra Guia": "9 metros",
  "Taqat Thenebris I": "Pessoal (linha de 6 m)",
  "Taqat Thenebris II": "Pessoal (linha de 6 m)",
  "Thenebris Hudur": "Pessoal (emanação de 3 m)",
  "Transmutação Bestial I": "Pessoal",
  "Transmutação Bestial II": "Pessoal",
  "Troca de Portais": "6 metros",
  "Volí Tyfónas": "Toque"
};
export const bestas={'Céus':['Ar','Eletricidade'],'Planícies':['Fogo','Terra'],'Mares':['Água']};
export const geloComAtaque=n=>n==='Cacos de Gelo'||n==='Flecha Gélida';
/* 18/12: Fissura II escolhe linha de 9 m ou cone de 4,5 m; Envolver Elemento (Vários Elementos) escolhe o elemento */
export const envolve=n=>n==='Envolver Elemento I'||n==='Envolver Elemento II';
export const ELEM_ENVOLVER=['Água','Ar','Fogo','Terra','Eletricidade','Luz','Trevas'];
export const exigeOpcao=n=>geloComAtaque(n)||envolve(n)||['Retorno','Equinócio','Invocar Espírito da Natureza I','Fissura II','Pontos de Pressão','Ataque Lacerante'].includes(n);
export function validaOpcao(n,op){
  if(geloComAtaque(n)&&typeof op?.acerto==='boolean')return {acerto:op.acerto};
  if(n==='Retorno'&&typeof op?.mesmaOrigem==='boolean')return {mesmaOrigem:op.mesmaOrigem};
  if(n==='Equinócio'&&['Dia','Noite'].includes(op?.fase))return {fase:op.fase};
  if(n==='Fissura II'&&['reta','cone'].includes(op?.forma))return {forma:op.forma};
  if(n==='Pontos de Pressão'&&['for','des'].includes(op?.atr))return {atr:op.atr};
  if(n==='Ataque Lacerante'&&Number.isInteger(op?.dados)&&op.dados>0&&op.dados<=6)return {dados:op.dados};
  if(envolve(n)&&ELEM_ENVOLVER.includes(op?.mana))return {mana:op.mana};
  if(n==='Invocar Espírito da Natureza I'&&Object.hasOwn(bestas,op?.besta)&&bestas[op.besta].includes(op.mana))return {besta:op.besta,mana:op.mana};
}
