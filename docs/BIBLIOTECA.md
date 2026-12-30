# Biblioteca de efeitos e símbolos

Gerado de `src/` por `npm run docs`: não edite à mão. Os nomes e regras são os do livro *Almas Impuras 2e*.

## Condições (13)
Ícones em `public/cond/<id>.svg` (e `.png`, que é o usado no Owlbear).

| Ícone | Id | Nome | Cor | Regra |
|---|---|---|---|---|
| ![](../public/cond/agarrado.svg) | agarrado | Agarrado | #9a6b32 | Deslocamento reduzido a 0 e sem bônus de deslocamento. −2 nas jogadas de ataque. Termina se o agarrador ficar Incapacitado ou se um efeito tirar a criatura do alcance dele. |
| ![](../public/cond/caido.svg) | caido | Caído | #7a5a3a | −2 nas jogadas de ataque. Criaturas a até 1,5 m recebem +2 para atacá-la; ataques à distância contra ela sofrem −2. Pode rastejar (cada quadrado custa 1,5 m a mais). Levantar-se gasta metade do deslocamento máximo. |
| ![](../public/cond/cego.svg) | cego | Cego | #4a4f6a | Não enxerga: falha automaticamente em testes de Sabedoria (Percepção) ligados à visão. −2 nas jogadas de ataque; ataques contra ela recebem +2 (menos de quem também está cego). |
| ![](../public/cond/contido.svg) | contido | Contido | #3f6f86 | Preso, congelado ou impedido de se mover: deslocamento 0, −2 nas jogadas de ataque e criaturas recebem +2 para atacá-la. |
| ![](../public/cond/amedrontado.svg) | amedrontado | Amedrontado | #6a3fa0 | Citada no livro sem regra própria: siga o que diz o efeito que a causou. |
| ![](../public/cond/confuso.svg) | confuso | Confuso | #a0508a | Citada no livro sem regra própria: siga o que diz o efeito que a causou. |
| ![](../public/cond/envenenado.svg) | envenenado | Envenenado | #3f8a3a | Citada no livro sem regra própria: siga o que diz o efeito que a causou. |
| ![](../public/cond/exaustao.svg) | exaustao | Exaustão | #8a7a3a | Citada no livro sem regra própria: siga o que diz o efeito que a causou. |
| ![](../public/cond/incapacitado.svg) | incapacitado | Incapacitado | #6a6a6a | Citada no livro sem regra própria: siga o que diz o efeito que a causou. Um agarrador Incapacitado solta quem estava agarrado. |
| ![](../public/cond/inconsciente.svg) | inconsciente | Inconsciente | #3a4f8a | Citada no livro sem regra própria: siga o que diz o efeito que a causou. |
| ![](../public/cond/morrendo.svg) | morrendo | Morrendo | #a3182b | Recebida quando os Pontos de Vida chegam a 0. |
| ![](../public/cond/surdo.svg) | surdo | Surdo | #5a6a7a | Citada no livro sem regra própria: siga o que diz o efeito que a causou. |
| ![](../public/cond/sangramento.svg) | sangramento | Sangramento | #8a1020 | Perde, no início de cada turno, Pontos de Vida iguais ao valor. Ataque Lacerante (talento): valor = d6 sacrificados, por metade do nível + 1 rodadas, até recuperar todos os PV. Ataque Sangrento (Artimanha): valor = dados do Ataque Furtivo, por mod. de Inteligência rodadas, até recuperar PV. |

## Vínculos de cenas antigas (2)
Ícones em `public/acao/<id>.svg`.

| Ícone | Id | Nome | Contínua | Visual |
|---|---|---|---|---|
| ![](../public/acao/agarrao.svg) | agarrao | Agarrão | sim | Correntes ligando os dois enquanto durar. |
| ![](../public/acao/concentracao.svg) | concentracao | Concentração | sim | Vínculo mágico enquanto durar. |

## Formas de área (8)
| Ícone | Id | Nome | Como pôr |
|---|---|---|---|
| ![](../public/acao/reta.svg) | reta | Reta | Arraste do conjurador na direção da magia. |
| ![](../public/acao/cone.svg) | cone | Cone | Arraste do conjurador na direção da magia (quarto de círculo, 90°). |
| ![](../public/acao/emanacao.svg) | emanacao | Emanação | Toque no conjurador: a área sai dos quadrados dele e o acompanha. |
| ![](../public/acao/circulo.svg) | circulo | Círculo | Esfera ou área circular: toque no cruzamento do centro (área livre: arraste para escolher o raio). |
| ![](../public/acao/quadrado.svg) | quadrado | Quadrado | Cubo ou quadrado: toque no centro (área livre: arraste de um canto ao outro). |
| ![](../public/acao/retangulo.svg) | retangulo | Retângulo | Arraste do conjurador na direção (largura nas opções) ou, sem conjurador, de um canto ao outro. |
| ![](../public/acao/explosao.svg) | explosao | Explosão | Raio a partir de um ponto: toque no centro (área livre: arraste para escolher o raio). |
| ![](../public/acao/livre.svg) | livre | Personalizada | Toque para marcar cada canto; duplo toque (ou Enter) fecha a área; Esc cancela. Valem os quadrados de dentro. |

## Magias com área (18)
| Magia | Área | Elemento | Alcance |
|---|---|---|---|
| Fissura I | Reta 6 m | Terra |  |
| Fissura II | Reta 9 m | Terra |  |
| Lufada de Vento | Reta 6 × 3 m | Ar |  |
| Taqat Thenebris I | Reta 6 m | Trevas |  |
| Taqat Thenebris II | Reta 6 m | Trevas |  |
| Explosão Ígnea | Cone 1,5 m | Fogo |  |
| Mãos Flamejantes | Cone 4,5 m | Fogo |  |
| Névoa Congelante | Cone 4,5 m | Água |  |
| Estouro Flamejante | Emanação 1,5 m | Fogo |  |
| Explosão Distorcida | Emanação 1,5 m | Trevas |  |
| Thenebris Hudur | Emanação 3 m | Trevas |  |
| Fado | Emanação 9 m | Luz |  |
| Nuvem de Neblina | Círculo r 3 m | Água | 9 m |
| Equinócio | Círculo r 6 m | Luz + Trevas | 9 m |
| Chão Escorregadio | Quadrado 4,5 m | Água | 9 m |
| Estouro Gélido | Quadrado 4,5 m | Água | 9 m |
| Palma de Thenebris I | Círculo r 1,5 m | Trevas | 12 m |
| Palma de Thenebris II | Círculo r 3 m | Trevas | 12 m |

## Tipos de efeito visual (9)
Shader `EFX_SKSL` em `src/efeitos.js` (uniforme `k`).

| k | Id | Nome | Visual |
|---|---|---|---|
| 0 | cura | Cura | Brilho que sobe e fecha as feridas. |
| 1 | escudo | Escudo / barreira | Cúpula de placas em volta do personagem. |
| 2 | forca | Fortalecimento | Símbolos subindo. |
| 3 | fraco | Enfraquecimento | Símbolos descendo, sombra. |
| 4 | tele | Teletransporte / portal | Redemoinho que puxa para dentro. |
| 5 | invoca | Invocação | Círculo de runas no chão. |
| 6 | transf | Transformação | Anel de garras girando. |
| 7 | impacto | Impacto / ataque mágico | Onda de choque e faíscas. |
| 8 | arma | Arma encantada | Arco de energia girando em volta. |

## Efeitos de magias, habilidades e talentos (160)
Contínuo = acompanha os alvos ou a área até o fim da duração ou a retirada; senão toca uma vez para toda a mesa.

| Nome | Origem | Tipo | Elemento | Contínuo |
|---|---|---|---|---|
| Absorção Sanguínea | Magia | Cura | Água |  |
| Ajudante de Terra | Magia | Invocação | Terra | sim |
| Aprimorar Carisma | Magia | Fortalecimento | Trevas | sim |
| Aprimorar Constituição | Magia | Fortalecimento | Trevas | sim |
| Aprimorar Destreza | Magia | Fortalecimento | Trevas | sim |
| Aprimorar Força | Magia | Fortalecimento | Trevas | sim |
| Aprimorar Inteligência | Magia | Fortalecimento | Trevas | sim |
| Aprimorar Sabedoria | Magia | Fortalecimento | Trevas | sim |
| Armadura de Terra | Magia | Escudo / barreira | Terra | sim |
| Arremessar Rocha | Magia | Impacto / ataque mágico | Terra |  |
| Ataque Guiado | Magia | Fortalecimento | Trevas | sim |
| Bênção de Aqua | Magia | Cura | Água |  |
| Cacos de Gelo | Magia | Impacto / ataque mágico | Água |  |
| Casca Rochosa | Magia | Escudo / barreira | Terra | sim |
| Chão Escorregadio | Magia | Enfraquecimento | Água | sim |
| Confundir Mente | Magia | Enfraquecimento | Trevas | sim |
| Dança das Lâminas | Magia | Arma encantada | Terra | sim |
| Deteriorar Ferimento | Magia | Enfraquecimento | Água | sim |
| Espírito da Sorte | Magia | Fortalecimento | Luz | sim |
| Duplicatas de Sombra | Magia | Invocação | Trevas | sim |
| Envolver Elemento I | Magia | Arma encantada | mana do personagem | sim |
| Envolver Elemento II | Magia | Arma encantada | mana do personagem | sim |
| Equinócio | Magia | Invocação | Luz | sim |
| Escudo Pétreo | Magia | Escudo / barreira | Terra | sim |
| Espelho Negro | Magia | Teletransporte / portal | Trevas |  |
| Estouro Flamejante | Magia | Impacto / ataque mágico | Fogo |  |
| Estouro Gélido | Magia | Impacto / ataque mágico | Água | sim |
| Explosão Distorcida | Magia | Impacto / ataque mágico | Trevas | sim |
| Explosão Ígnea | Magia | Impacto / ataque mágico | Fogo |  |
| Fado | Magia | Fortalecimento | Luz | sim |
| Fissura I | Magia | Impacto / ataque mágico | Terra | sim |
| Fissura II | Magia | Impacto / ataque mágico | Terra | sim |
| Flecha de Sangue | Magia | Impacto / ataque mágico | Água |  |
| Flecha Gélida | Magia | Impacto / ataque mágico | Água |  |
| Fissura no Ar | Magia | Impacto / ataque mágico | Ar |  |
| Golpe Elétrico | Magia | Impacto / ataque mágico | Eletricidade |  |
| Golpe Veloz | Magia | Arma encantada | Eletricidade | sim |
| Invocar Espírito da Natureza I | Magia | Invocação | mana do personagem | sim |
| Lanças de Terra | Magia | Impacto / ataque mágico | Terra |  |
| Lufada de Vento | Magia | Impacto / ataque mágico | Ar | sim |
| Lâmina de Fogo | Magia | Arma encantada | Fogo | sim |
| Mãos Flamejantes | Magia | Impacto / ataque mágico | Fogo |  |
| Névoa Congelante | Magia | Impacto / ataque mágico | Água |  |
| Nuvem de Neblina | Magia | Invocação | Água | sim |
| Palma de Thenebris I | Magia | Impacto / ataque mágico | Trevas |  |
| Palma de Thenebris II | Magia | Impacto / ataque mágico | Trevas |  |
| Passo Nebuloso | Magia | Teletransporte / portal | Trevas |  |
| Passos Leves | Magia | Fortalecimento | Ar | sim |
| Portal | Magia | Teletransporte / portal | Trevas | sim |
| Portal do Destino | Magia | Teletransporte / portal | Trevas |  |
| Redirecionar Ataque I | Magia | Teletransporte / portal | Trevas |  |
| Redirecionar Ataque II | Magia | Teletransporte / portal | Trevas |  |
| Prancha Telúrica | Magia | Invocação | Terra | sim |
| Retorno | Magia | Impacto / ataque mágico | Ar |  |
| Sede Carmesim | Magia | Cura | Água |  |
| Sombra Guia | Magia | Fortalecimento | Trevas | sim |
| Taqat Thenebris I | Magia | Impacto / ataque mágico | Trevas |  |
| Taqat Thenebris II | Magia | Impacto / ataque mágico | Trevas |  |
| Thenebris Hudur | Magia | Impacto / ataque mágico | Trevas |  |
| Transmutação Bestial I | Magia | Transformação | Trevas | sim |
| Transmutação Bestial II | Magia | Transformação | Trevas | sim |
| Troca de Portais | Magia | Teletransporte / portal | Trevas |  |
| Volí Tyfónas | Magia | Impacto / ataque mágico | Ar |  |
| Presa Jurada | Caçador | Enfraquecimento | Terra | sim |
| Guardião do Refúgio | Caçador | Escudo / barreira | Terra |  |
| Munições Rúnicas | Caçador | Impacto / ataque mágico | mana do personagem |  |
| Armadilha de Caça | Caçador | Enfraquecimento | Terra |  |
| Isca Elemental | Caçador | Impacto / ataque mágico | mana do personagem |  |
| Armadilha de Graxa Alquímica | Caçador | Enfraquecimento | mana do personagem |  |
| Armadilha de Explosão de Vento | Caçador | Impacto / ataque mágico | Ar |  |
| Dobrador de Essência | Elementar | Invocação | mana do personagem |  |
| Dobra Acelerada | Elementar | Invocação | mana do personagem |  |
| Dobra Estendida | Elementar | Invocação | mana do personagem |  |
| Dobra Certeira | Elementar | Invocação | mana do personagem |  |
| Dobra Eficiente | Elementar | Invocação | mana do personagem |  |
| Dobra Mirada | Elementar | Invocação | mana do personagem |  |
| Tensionar | Caçador | Impacto / ataque mágico | Ar |  |
| Disparo Preciso | Caçador | Impacto / ataque mágico | Ar |  |
| Disparo Desarmante | Caçador | Impacto / ataque mágico | Ar |  |
| Disparo Rasteiro | Caçador | Impacto / ataque mágico | Ar |  |
| Disparo Arrastado | Caçador | Impacto / ataque mágico | Ar |  |
| Reconhecimento | Caçador | Impacto / ataque mágico | Ar |  |
| Vigília | Caçador | Impacto / ataque mágico | Ar |  |
| Preparo | Caçador | Impacto / ataque mágico | Ar |  |
| Rastrear | Caçador | Impacto / ataque mágico | Ar |  |
| Recuar | Caçador | Impacto / ataque mágico | Ar |  |
| Segredo Espinhoso | Discípulo de Gaia | Impacto / ataque mágico | Terra |  |
| Segredo Perfumado | Discípulo de Gaia | Enfraquecimento | Terra |  |
| Segredo Frondoso | Discípulo de Gaia | Escudo / barreira | Terra |  |
| Segredo Frutífero | Discípulo de Gaia | Cura | Terra |  |
| Estrategista | Guerreiro | Teletransporte / portal | Ar |  |
| Resposta Tática | Guerreiro | Arma encantada | Neutro |  |
| Surto Elemental | Elementar | Fortalecimento | mana do personagem | sim |
| Mente Paciente | Monge | Fortalecimento | Luz |  |
| Resiliência | Escudeiro | Escudo / barreira | Terra |  |
| Ataque Furtivo | Assassino | Impacto / ataque mágico | Neutro |  |
| Estudar Alvo | Assassino | Enfraquecimento | Neutro | sim |
| Fúria Incontrolável | Berserker | Transformação | Fúria | sim |
| Foco de Caça | Caçador | Enfraquecimento | Neutro |  |
| Ataque com Escudo | Escudeiro | Impacto / ataque mágico | Neutro |  |
| Postura Defensiva | Escudeiro | Escudo / barreira | Neutro | sim |
| Grito de Guerra | Guerreiro | Fortalecimento | Neutro | sim |
| Guarda Fechada | Guerreiro | Escudo / barreira | Neutro | sim |
| Impulso Decisivo | Guerreiro | Fortalecimento | Neutro |  |
| Arma Abençoada | Paladino | Arma encantada | Luz | sim |
| Indulgência e Julgamento | Paladino | Impacto / ataque mágico | mana do personagem |  |
| Cura Acelerada | Paladino | dv-aqua | Água | sim |
| Arma Flamejante | Paladino | dv-ignis | Fogo | sim |
| Escudo Rochoso | Paladino | dv-tharion | Terra | sim |
| Inferioridade | Paladino | dv-thenebris | Trevas | sim |
| Precisão Elétrica | Paladino | dv-tonitrus | Eletricidade | sim |
| Passos do Vento | Paladino | dv-tyfa | Ar | sim |
| Kettō | Samurai | Impacto / ataque mágico | Neutro | sim |
| Kiai | Samurai | Impacto / ataque mágico | Neutro |  |
| Sentō no Kata | Samurai | Transformação | Neutro | sim |
| Ataque Furtivo Arcano | Assassino | Impacto / ataque mágico | mana do personagem |  |
| Ataque Sangrento | Assassino | Enfraquecimento | Neutro | sim |
| Esconder Arma | Assassino | Fortalecimento | Neutro |  |
| Finta Ardilosa | Assassino | Impacto / ataque mágico | Neutro |  |
| Gatuno dos Telhados | Assassino | Fortalecimento | Neutro |  |
| Golpe de Abertura | Assassino | Impacto / ataque mágico | Neutro |  |
| Passo Silencioso | Assassino | Fortalecimento | Neutro |  |
| Pontos de Pressão | Assassino | Enfraquecimento | Neutro | sim |
| Reações Lentas | Assassino | Enfraquecimento | Neutro | sim |
| Olhos da Noite | Assassino | Fortalecimento | Neutro |  |
| Agarrar Aprimorado | Talento | Impacto / ataque mágico | Neutro |  |
| Arremessador | Talento | Impacto / ataque mágico | Neutro |  |
| Ataque Lacerante | Talento | Enfraquecimento | Neutro | sim |
| Ataque Poderoso | Talento | Fortalecimento | Neutro | sim |
| Arma Consagrada | Talento | Arma encantada | Luz | sim |
| Canalização Divina | Talento | Cura | Luz |  |
| Combatente Bélico | Talento | Fortalecimento | mana do personagem |  |
| Conexão de Gaia | Talento | Cura | Criação |  |
| Conjuração Persistente | Talento | Fortalecimento | mana do personagem |  |
| Conjuração Ressoante | Talento | Fortalecimento | mana do personagem |  |
| Conjuração Silenciosa | Talento | Fortalecimento | mana do personagem |  |
| Disparo Preciso (talento) | Talento | Impacto / ataque mágico | Neutro |  |
| Disparo à Queima-Roupa | Talento | Impacto / ataque mágico | Neutro |  |
| Disparo Rápido | Talento | Impacto / ataque mágico | Neutro |  |
| Duelismo | Talento | Impacto / ataque mágico | Neutro |  |
| Elemento Secundário Aprimorado | Talento | Fortalecimento | mana do personagem |  |
| Empunhadura Dupla | Talento | Impacto / ataque mágico | Neutro |  |
| Égide | Talento | Escudo / barreira | Neutro |  |
| Foco Expandido | Talento | Arma encantada | mana do personagem |  |
| Foco em Arma | Talento | Impacto / ataque mágico | Neutro |  |
| Foco Primordial | Talento | Fortalecimento | mana do personagem |  |
| Golpe Desarmado Aprimorado | Talento | Impacto / ataque mágico | Neutro |  |
| Golpe Pesado | Talento | Impacto / ataque mágico | Neutro |  |
| Impacto Elemental | Talento | Impacto / ataque mágico | mana do personagem |  |
| Iniciativa Aprimorada | Talento | Fortalecimento | Neutro |  |
| Investida Aprimorada | Talento | Impacto / ataque mágico | Neutro |  |
| Lâmina Arcana | Talento | Arma encantada | mana do personagem | sim |
| Mobilidade | Talento | Fortalecimento | Neutro |  |
| Rapidez de Recarga | Talento | Fortalecimento | Neutro |  |
| Saque Rápido | Talento | Fortalecimento | Neutro |  |
| Vigoroso | Talento | Escudo / barreira | Neutro |  |
| Ataque Total | Combate | Impacto / ataque mágico | Neutro |  |
| Lutar na Defensiva | Combate | Escudo / barreira | Neutro | sim |
| Lutar com Duas Armas | Combate | Impacto / ataque mágico | Neutro |  |
| Flanquear | Combate | Impacto / ataque mágico | Neutro |  |

## Elementos e Surto Elemental (8)
Shader `AURA_SKSL` em `src/aura.js` (uniforme `el1`/`el2` = índice).

| Índice | Elemento | Cor da barra/área | Cor da aura | Brilho |
|---|---|---|---|---|
| 0 | Fogo | #e8622c | #d8301a | #ffd25a |
| 1 | Água | #3a8fe0 | #2f9bff | #bff0ff |
| 2 | Terra | #a8874a | #b07a3c | #e8c890 |
| 3 | Ar | #8fd6d0 | #9fe8e0 | #ffffff |
| 4 | Eletricidade | #8a6cff | #8f7bff | #e6e0ff |
| 5 | Luz | #f4d77a | #ffd76a | #fffbe6 |
| 6 | Trevas | #6a3fa0 | #6a2bb0 | #1a0630 |
| 7 | Criação | #d77ae0 | #ff8ad8 | #e8fff8 |
