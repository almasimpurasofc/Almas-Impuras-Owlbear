# Retomada dos VFX de Almas Impuras

## Habilidades e Auras · 0.31.0

[Vídeo das habilidades](classes-031.mp4) · [Auras em movimento](auras-031.webp)

As prévias foram renderizadas com os programas Skia da extensão. Os discos representam tokens e mostram a abertura e, quando aplicável, o efeito em andamento. O vídeo isola o impacto. Confira as trajetórias entre tokens na mesa.

- A biblioteca de efeitos e as habilidades com usos passam por `src/vfx-classes.js`. O catálogo inclui as opções de Caçador e Elementar. Habilidade Divina usa o dom da divindade, Magia Divina usa a magia escolhida e a invocação de Gaia conserva o efeito do espírito. Habilidades passivas sem disparo continuam passivas.
- Em `src/fundo.js`, confira o gasto de uma carga, o evento EFX e os efeitos persistentes. A chamada antiga de brilho genérico é suprimida quando a classe tem desenho próprio. Para Presa Jurada, o selo animado no alvo já contém a marca. Um único item acompanha a criatura até o caçador remover o efeito.
- Os impactos são locais. A fila de `src/vfx.js` libera os itens temporários e limita o número simultâneo a 12. Alvos repetidos são removidos antes de montar cada lote. Para as cordas e o chicote, a partir de 16 casas a extensão exibe só o impacto para evitar uma textura grande. Disparos usam uma janela móvel pequena. Os resultados de ataques e salvaguardas ficam com a mesa.
- A extensão Auras compartilha `src/vfx-bordas.js` com o Surto Elemental e a prévia WebGL. O raio ou a largura ainda vem de `planoAura`. A economia do Surto conserva o anel estático. A aura da extensão independente permanece vinculada à chave de cena anterior.
- Verificados os 114 programas de abertura e sustentação, dois de trajetória e os dois de aura com Skia. Na mesa simulada, 289 verificações com Chromium, entre elas a compilação WebGL da prévia. Rodar também `node teste/classes.mjs`, `node teste/animacoes.mjs`, `node teste/auras.mjs` e `npm run build`.
- Teste humano pendente em uma sala real. Usar Presa Jurada e Estudar Alvo na mesma criatura, mover e encerrar separadamente. Testar Kiai com um Samurai antigo, um disparo do Caçador e cada Kata. Em Auras, alternar Fogo e Água entre círculo e quadrado, mudar o tamanho e remover. Conferir em dois celulares, com névoa e várias auras, sem presumir uma taxa de quadros.

## Samurai · 0.30.0

[Prévia animada dos seis efeitos](samurai-030.webp) renderizada em Skia com os programas de abertura e sustentação da extensão. Os discos com S representam os tokens.

- Kettō mostra o encontro de duas lâminas, depois um selo no alto de cada duelista visível. O símbolo acompanha o token. A postura pode permanecer durante o duelo.
- Pedra usa oito placas facetadas. Fogo sobe pelas laterais. Vento tem três arcos em órbita. Relâmpago alterna descargas bifurcadas. Água mantém cristas onduladas.
- A abertura dura 860 ms pelo relógio de `reproduzirLote`. A sustentação usa o tempo nativo de cada shader. `continuos` reconstrói a cena pelos efeitos compartilhados, sem atualizações por quadro na rede. O jogador que entrar depois vê o estado vigente. O filtro de visibilidade e a opção de desativar efeitos continuam valendo.
- Validar no celular físico a leitura dos selos junto às barras. Não houve mudança de direção nos VFX de magias.

**Magias em 0.29.0** — A etapa 54 ganhou ficha de criatura e dois modos de invocação. Aguardar o teste da mesa. Criação continua reservada. Manter este arquivo, CLAUDE.md e MUDANCAS.md em dia.

## Ficha do espírito · 0.29.0

[Prévia dos dois modos na categoria Sagrada](espirito-029.webp). A prévia usa os desenhos e valores obtidos no simulador, com uma coruja ilustrativa no segundo exemplo. A aura da invocação pertence à extensão principal e funciona sem a extensão Auras.

Escolha a besta, a mana e o conjurador. A mira sugere a categoria com base no nível de Discípulo de Gaia, começando em Comum e avançando nos níveis 3, 5, 7 e 9. Se necessário, escolha manualmente a categoria antes de confirmar os PM. O seletor altera a ficha da besta. O custo continua no painel de gasto.

| Besta | PV em Comum | PV por categoria adicional | CA | Usos |
| --- | ---: | ---: | --- | --- |
| Céus | 6 | 10 | 15 + CM | CM |
| Planícies | 8 | 12 | 14 + CM | Metade da CM, para cima |
| Mares | 12 | 15 | 13 + CM | Metade da CM, para cima |

CM vale de 1 (Comum) a 5 (Divina). A habilidade vem da mana escolhida. As salvaguardas usam os totais do conjurador no momento da invocação.

1. Toque numa casa livre e confirme. Mova a criatura criada. Confira PV à esquerda, CA no centro e usos à direita. No menu da criatura, use **− Uso** e **＋ Uso** com a quantidade desejada.
2. Repita com uma miniatura editável, com ou sem ficha. Confira a aura leve, aplique dano e encerre a magia no conjurador. A miniatura mantém a posição e recupera a ficha anterior.
3. Reduza os PV da criatura a zero. O trecho de encerramento do livro diz “Pontos de Alma”, mas as três fichas só trazem PV. A extensão usa zero PV para esse fim. Verifique também a exclusão da criatura e a expiração em rodadas.
4. Observe as duas telas na mesa, inclusive ao mover o token. Testes locais usam o SDK simulado. Confirmar as permissões de criação e exclusão do jogador em sala real.

## Invocar Espírito da Natureza I · histórico da 0.27.0

[Prévia animada das cinco combinações](natureza-027.webp). Os desenhos usam os shaders da extensão no Skia. A prévia abrevia a fase ativa.

| Besta | Mana | O que observar |
| --- | --- | --- |
| Céus | Ar | O falcão estende as asas e duas correntes de vento circulam as penas. |
| Céus | Eletricidade | Descargas ramificadas atravessam as asas. |
| Planícies | Fogo | O lobo firma as patas e a juba arde. |
| Planícies | Terra | Rochas flutuam junto aos ombros e veios pulsam nas patas. |
| Mares | Água | A arraia ondula a cauda e as nadadeiras entre bolhas e ondas. |

Na mesa, escolha a besta, a mana e uma casa livre a até 6 m. Confirme os PM e acompanhe a conjuração como mestre e jogador. Mova o conjurador. O espírito permanece na casa selecionada. Entre de novo durante a concentração e confira que a abertura não se repete. Encerre o efeito e verifique se toda a energia se dissipa.

As silhuetas representam os ambientes descritos nas páginas 92–94. A escolha do animal pela mesa continua livre. As invocações antigas sem vínculo continuam como desenhos fixos. Para usar a nova ficha, conjure novamente.

O teste de dois clientes em Chromium observa a transição e a remoção com o SDK simulado. No Skia, o quadro final da abertura e o primeiro da fase ativa com tempo zero coincidiram nas cinco formas a 84 e 168 pixels. Falta validar em aparelho físico e sala real.

## Luz e continuidade em 0.26.0

[Prévia animada de Espírito da Sorte, Fado e das duas fases de Equinócio](luz-026.webp). A prévia usa os shaders em Skia, tokens ilustrativos e duração abreviada da fase ativa.

| Teste | Resultado esperado |
| --- | --- |
| Espírito da Sorte | Selecione a criatura. A luz ganha asas e pousa no ombro. Mova o alvo e confira o vínculo até o encerramento. |
| Fado | Selecione até três criaturas. Quatro pétalas abrem e fios alcançam o limite da emanação de 9 m. Só os beneficiários visíveis dentro da área recebem as marcas. Mova o conjurador e teste saída e reentrada. |
| Equinócio | Repita no mesmo centro com Dia e Noite. Confira a coroa solar e o crescente lunar, a área de 6 m e os três alvos. A fase vem do evento da mesa. |
| Passagem para o efeito ativo | Verifique os seis Aprimorar, Ataque Guiado, Portal e as duas Transmutações. Compare a visão de mestre e jogador. O último quadro continua na cena até a camada ativa estar montada. Teste encerrar antes do encaixe e abrir a sala com a magia já ativa. |
| Desempenho | Repita Mãos Flamejantes, Fissura no Ar, Palma I/II, Hudur e Redirecionar I/II na mesma posição, zoom e qualidade. Compare na horizontal e diagonal. O relógio só compensa atrasos significativos, com teto de 180 ms. |

### Diagnóstico e limites das medições

A fila removia a conjuração em `finally` antes da reconciliação que criava o efeito duradouro. O teste novo observa cada alteração local, incluindo o intervalo da troca. A Prancha usa uma peça da cena, então a apresentação aguarda a placa por até 1,2 s adicionais se a rede atrasar. O Ajudante começa a formar o anel ao dissolver o corpo.

A reserva do relógio não resolve atrasos enquanto um envio ao SDK aguarda resposta. A retomada agora amortece o salto sem reproduzir uma fila de quadros antigos. O desenho também pesava em fases distintas. Fissura no Ar avaliava dez fragmentos fora do anel. Em Redirecionar o quadrado do desenho crescia com a distância mesmo em tiros horizontais. A janela agora acompanha a projeção da trajetória e mantém margem para os halos. Palma calcula a distância aos quatro dedos em conjunto. Curvas de tempo comuns aos pixels passam como parâmetros do quadro.

Medição de referência em CPU Skia com 48 pixels por casa, qualidade alta, tempo simulado a 60 Hz. Comparação com 0.25.3 alternando a ordem de desenho das duas versões, duas amostras por quadro sobre fundo opaco. Medianas em ms de desenho local, sem o SDK ou o navegador. São medidas de laboratório. A causa exata de cada pausa no aparelho da gravação continua sem confirmação.

| Magia | 0.25.3 | 0.26.0 |
| --- | ---: | ---: |
| Mãos Flamejantes | 7,51 | 6,32 |
| Fissura no Ar | 6,03 | 5,98 |
| Redirecionar Ataque I | 12,81 | 6,51 |
| Redirecionar Ataque II | 32,99 | 17,77 |
| Thenebris Hudur | 7,83 | 5,97 |
| Palma de Thenebris I | 3,57 | 2,89 |
| Palma de Thenebris II | 24,37 | 18,23 |

A comparação corresponde ao tiro horizontal de quatro casas e aos tamanhos padrão das áreas. O percentil 95 da Fissura caiu de 12,42 para 9,23 ms, mas o pior quadro isolado subiu de 14,79 para 16,66 ms. O ganho varia com a direção e a GPU. Houve pequenas diferenças de arredondamento e nas bordas dos halos, até 4 níveis em 255 por canal nas sete sequências testadas e até 2 em Mãos Flamejantes.

## Trevas e Prancha Telúrica em 0.25.0

[Comparação animada dos graus I e II e da Prancha Telúrica](trevas-025.webp) · [Atributos, transformações, fendas e distorções](trevas-paineis-025.webp)

As prévias usam os shaders do projeto em Skia e tokens de exemplo. A segunda encurta a espera dos efeitos sustentados e repete os instantâneos. O PDF Alta Qualidade anexado tem 61 magias no capítulo 7, contando os graus separadamente. Prancha Telúrica aparece no corpo do capítulo. Os três perfis de besta pertencem à mesma invocação. A Tabela 7–1 traz Retorno, que aparece com o título “Quando Retorno” na descrição. Mantidos os nomes do catálogo.

| Teste na mesa | Resultado esperado |
| --- | --- |
| Mãos Flamejantes | No celular, repita o cone de 4,5 m na vertical e na diagonal com o mesmo zoom da gravação. Observe a passagem da chama aberta para as brasas, em especial o último meio segundo. Compare a cada conjuração, com e sem outras animações. |
| Prancha Telúrica | Arraste a placa e use o ✕. A linha parte do conjurador e a placa sai do lugar em que estava. Confirme acerto, erro e cancelamento em tentativas separadas. A placa só fica no campo se errar. |
| Palma de Thenebris | Compare os raios de 1,5 m e 3 m. No II, os dedos se abrem entre dois aros. Um impacto produz fendas e duas ondas. |
| Redirecionar Ataque | Use o mesmo alvo nos dois graus. O II prende o golpe entre arcos, abre uma segunda fenda e dobra o trajeto. A mesa decide o acerto. |
| Taqat Thenebris | Mire a mesma reta de 6 m. O I corta e se fecha atrás da ponta. O II comprime duas correntes e implode de volta. Repetir no modo de desempenho. |
| Aprimorar, Confundir Mente e Transmutação Bestial | Mova o beneficiário, entre como observador, oculte e revele o token e encerre o efeito. As formas acompanham a criatura enquanto estiver visível. |
| Ataque Guiado, Portal e Espelho Negro | A fenda se orienta para a criatura. As duas portas abrem nas casas escolhidas. O espelho aparece em uma casa a até 9 m, mesmo vazia. |
| Passo Nebuloso, Troca de Portais e Portal do Destino | Verifique origem e destino da névoa, os discos sob as duas criaturas e a abertura sobre o aliado, respectivamente. |
| Explosão Distorcida e Thenebris Hudur | Confira o deslocamento das dobras com o conjurador e a contração instantânea da emanação de Hudur. |

A queda da gravação entre 8,6 e 9,2 s motivou o pulso de reserva de Mãos Flamejantes. A simulação em Chromium suspendeu temporizadores do iframe durante 560 ms. A fila continuou avançando com o worker. O teste não mede a GPU do celular nem identifica a causa exata na sala real. Preservar integralmente o desenho restaurado na 0.22.2.

**Modificadores temporários em 0.17.0** — [Animações, elementos e indicadores](MODIFICADORES.md) usam o estado do token e o relógio local do renderizador. Esta entrega mantém a sequência das magias no ponto indicado acima.

## Novas magias e Eletricidade em 0.24.0

![Prévia de Lufada de Vento, Fissura II, Envolver Elemento I e II, Golpe Elétrico e Golpe Veloz](magias-024.webp)

A prévia em Skia usa tokens de exemplo. Envolver Elemento alterna entre Fogo e Água em lançamentos distintos. O Golpe Elétrico se repete. O tempo dos efeitos sustentados foi encurtado apenas na prévia.

| Magia | Como testar na mesa |
| --- | --- |
| Lufada de Vento | Confirme uma reta de 6 m × 3 m na horizontal e outra na diagonal. Confira nove rajadas na direção escolhida, seguidas por correntes nas casas da mira durante a concentração. Mover o conjurador deve manter a área confirmada. |
| Fissura II | Compare a fratura de 9 m com Fissura I. As placas se abrem em ramos dourados e a poeira deixa ver os veios laterais. Para uma área em cone, a abertura segue a distância à origem. A mira de conjuração continua em linha. A ferramenta de Áreas mantém a escolha de forma. |
| Envolver Elemento I e II | Selecione um portador. A mana percorre a lâmina. No grau II, uma segunda espiral cruza a primeira e aparece um selo na ponta. A Tabela 7–1 traz os dois custos, mas o PDF ainda não tem os verbetes. Mantidos a mira, a duração e os custos do catálogo. |
| 28 · Golpe Elétrico | Escolha o alvo corpo a corpo. A carga acompanha o arco da arma e se ramifica só no contato. O desenho é local ao atacante. A mesa resolve o acerto. |
| 29 · Golpe Veloz | Confirme no conjurador. Observe dois pulsos seguidos de imagens residuais. Mova o token e reabra a cena. Avance três rodadas ou encerre o efeito ao acertar. A mesa comunica o acerto retirando o efeito no painel. |

- **Desempenho**. Repetir Lanças de Terra e as quatro magias de Fogo nas mesmas posições e no mesmo zoom. Observar o impacto e as brasas, primeiro em alta e depois em desempenho. Os desenhos aprovados permanecem a referência. A comparação de 405 quadros em Skia foi idêntica. O relógio local envia a fase atual ao receber uma resposta atrasada. Falta confirmar a pausa no celular do autor.
- **Próxima etapa**. Comparar os graus de Palma de Thenebris, Redirecionar Ataque e Taqat Thenebris pelos movimentos indicados em [Direção dos efeitos](DIRECAO-VFX.md). Os verbetes do PDF Alta Qualidade de 18/12 já distinguem os graus de Palma, Redirecionar e Taqat. A tabela ainda traz uma linha única de Redirecionar. Conferir a edição vigente antes de criar os efeitos de Trevas.

## Restauração em 0.22.2

O visual de referência para Lanças de Terra e Fogo é o do commit `3751f0b` (0.22.0). O autor rejeitou o redesenho da 0.22.1. Os desenhos, os tempos e as prévias originais foram restaurados. Para otimizar desempenho, preservar brilho, contornos, trajetória, quantidade de partículas e cadência de cada qualidade. Consultar o autor antes de alterar o visual. Testar com `node teste/animacoes.mjs` e `node teste/vfx.mjs` e comparar quadros com a referência. A redução do trabalho no SDK não resolve por si só o custo de desenhar em cada aparelho. Falta conferir a fluidez na mesa real.

## Fogo em 0.22.0

![Prévia das quatro animações de Fogo em Skia](fogo-24-27.webp)

A prévia usa os desenhos da extensão. Repete a Explosão Ígnea e encurta a duração da Lâmina para mostrar a dissipação. As quatro cenas têm escalas diferentes.

| Magia | Como testar na mesa |
| --- | --- |
| 24 · Estouro Flamejante | Confirme no conjurador. Observe a borda do token acender e a onda de 1,5 m se romper em brasas. |
| 25 · Explosão Ígnea | Mire na horizontal e depois na diagonal. O leque de 1,5 m deve partir da borda escolhida e respeitar a prévia. |
| 26 · Lâmina de Fogo | Escolha o portador da arma. Mova o token, reabra a cena e confira a lâmina junto ao portador. Avance cinco rodadas ou encerre antes para ver o fogo apagar da ponta ao cabo. |
| 27 · Mãos Flamejantes | Oriente o cone de 4,5 m. Compare a carga na palma e as frentes em curva com o estalo da Explosão. Repita com o tamanho ajustado. |

- `src/vfx-fogo.js` contém os desenhos. Os cones em `src/animacoes.js` usam a saída e a direção confirmadas. A Lâmina e as magias sustentadas de Terra compartilham `vigiarSustentados` em `src/fundo.js`. A Lâmina acesa usa o relógio local, sem mensagens por quadro. Conferir com `node teste/fogo.mjs`, `node teste/animacoes.mjs` e `npm run e2e`.
- **Trevas depois de Eletricidade.** Ler as seções 40, 44, 45 e 46 de [Direção dos efeitos](DIRECAO-VFX.md). Palma de Thenebris II, Redirecionar Ataque II e Taqat Thenebris II precisam mostrar superioridade por movimento e silhueta. Verificar os pares em ambos os modos de qualidade. Os PDFs do Drive consultados em 18/12 ainda traziam Palma e Redirecionar sem graus. Usar o registro da 0.19.0 e conferir a edição nova antes de animar Trevas.

## Terra em 0.18.0

![Prévia animada das oito magias de Terra com os desenhos da extensão](terra-16-23.webp)

A prévia mostra os efeitos da versão 0.21.3 renderizados em Skia em tokens de exemplo. A prévia encurta as durações e repete os projéteis. As rodadas da mesa continuam contando pela iniciativa ou por **Próxima rodada**.

| Magia | Como testar na mesa |
| --- | --- |
| 16 · Ajudante de Terra | Escolha o token do ajudante com PV ativos a até 7,5 m. Mova e oculte o token, revele e reduza os PV a zero. Conjure de novo com outro token e apague esse token. Confira o fim da magia em ambos os casos. |
| 17 · Armadura de Terra | Escolha uma criatura sem armadura ao alcance de toque. Mova o alvo e confira se as placas o acompanham. Encerre para ver o desmoronamento. |
| 18 · Arremessar Rocha | Escolha uma criatura a até 15 m. Observe o recuo, o arco da rocha e as lascas no destino. |
| 19 · Casca Rochosa | Observe o contorno irregular crescendo sobre o personagem. Encerre e confira a descamação. |
| 20 · Dança das Lâminas | Com duas pessoas na sala, confira três lâminas em órbita. Cancele uma mira, depois confirme alvos a 1,5 m e a até 9 m. Confira o saldo e o desaparecimento do botão com a última lâmina ou ao encerrar. |
| 21 · Escudo Pétreo | Confira quatro linhas de terra ao redor do token e avance até o começo do próximo turno. |
| 22 · Fissura | Teste uma reta e uma diagonal. Confira a progressão da poeira por casa, o terreno difícil na régua e a saída da condição Cego ao deixar a área. |
| 23 · Lanças de Terra | Escolha o mesmo alvo três vezes ou distribua as lanças. Com dois alvos selecionados, a terceira lança volta ao primeiro. |

O autor solicitou Terra após a revisão de Água. Fonte conferida no capítulo 7 de Almas Impuras 2e — Alta Qualidade, páginas impressas 87–91 e 94, e nas decisões 16–23 de [DIRECAO-VFX.md](DIRECAO-VFX.md). Ataques, dano, ações, salvaguardas e alterações de CA e PV ficam a cargo da mesa.

## Revisão de Água em 0.17.1

![Prévia animada das magias de Água de 05 a 15](agua-05-15.webp)

A prévia usa os desenhos e trajetórias da extensão em Skia, com tokens de exemplo. As magias rápidas se repetem para facilitar a comparação. Os campos persistentes são encerrados depois de três segundos na prévia. A duração na mesa segue cada magia.

- 07 e 12 mostram a opção **Acertou**. Para comparar, lance de novo com **Só disparo**.
- 09 começa com a gota. A perda de PV ou de PV temporários dispara os espinhos uma vez.
- 11 usa duas vítimas vizinhas. Na mesa, experimente também escolher a mesma vítima nas duas etapas.
- 08, 10 e 14 mostram a abertura e a dissipação. Confira também como ficam em conjunto na mesa.

A revisão em Skia preservou as animações existentes.

## Histórico de decisões

- O autor aprovou as direções da Etapa 1 com os ajustes individuais registrados por número em [DIRECAO-VFX.md](DIRECAO-VFX.md). Consultar também cada descrição integral no capítulo 7 do PDF Almas Impuras 2e - Alta Qualidade. Perguntar diante de lacunas. As regras de acerto, dano e salvaguardas ficam com a mesa, que usa dados físicos.
- Ar 01–04 aprovado em 0.13.1. Manter a janela pequena de desenho, a fila por cliente e o limite de partículas. As opções comuns e a engrenagem por conjuração foram entregues em 0.13.0.
- As barras do celular foram corrigidas e publicadas em 0.13.2, commit 34eb782, antes de continuar Água. O manifesto público foi conferido. Aguardar avaliação do desempenho em aparelho real.
- Água 05–15 implementada na 0.14.0 após leitura dos verbetes das páginas 86 a 96. A etapa de Terra foi solicitada em seguida. Criação reservada. Revés, Sopro de Ventus e demais menções sem verbete ficam fora.

## Ajustes de Terra em 0.21.3

- **Ajudante** usa o ID do token em `efx[].alvos[0]` no conjurador. A formação fica presa ao token e dá lugar a um anel local animado pelo renderizador. A extensão acompanha os PV também com os efeitos visuais desligados. Ao receber a cena, quem pode editar a origem encerra vínculos com ajudantes apagados ou sem vida. Magias antigas só com coordenadas continuam até o fim da duração ou até a próxima conjuração.
- **Lanças** entram e saem juntas da fila de efeitos locais. As três usam o mesmo relógio. A cada atualização, só os projéteis que mudaram precisam de envio ao SDK. Conferir alvos únicos e repetidos com zoom alto em aparelho real.

## Onde continuar

- Terra usa `src/vfx-terra.js` para os desenhos e trajetórias. `src/fundo.js` acompanha as entradas e saídas dos efeitos pela ficha. A entrada numa cena já em andamento restaura os desenhos persistentes. A animação de Fissura percorre uma célula por vez, e a poeira é local. A duração e as regras do terreno continuam independentes do desenho.
- O saldo de Dança mora em `efx[].laminas` no token. A mira leva o identificador da conjuração. `src/terra.js` rejeita confirmações de uma conjuração anterior ou de saldo desatualizado. Testar com `node teste/terra.mjs` e `npm run e2e`. Em aparelhos reais verificar também o custo de várias defesas ativas com zoom alto.

- `src/conjurar.js` cuida da mira, validação inclusive ao confirmar e evento EFX. `src/confirmar.js` e `src/opcoes-magia.js` cuidam das opções anteriores à mira. Em 07 e 12 a mesa escolhe Só disparo ou Acertou. Em 11, `ferido` identifica a primeira vítima e `alvos[0]` a segunda. O alcance padrão de 1,5 m é relativo à primeira. Pode repetir a vítima e alterar o limite na engrenagem.
- `src/animacoes.js` faz a seleção de efeitos e usa as coordenadas da grade. `src/vfx-agua.js` contém os desenhos de lançamento, as fases persistentes e a dissipação das áreas. Uma área inteira usa um único desenho persistente. As fases contínuas usam o relógio do Owlbear. A fila em `src/vfx.js` só recebe os efeitos transitórios. Não enviar quadros pela rede.
- `src/agua-cena.js` observa PV e PV temporários do alvo da gota em cada notificação da cena. Não ler a carga inicial, alteração de máximo ou de PM como dano. `src/fundo.js` serializa o consumo por ID. Quem conjurou retira o efeito da ficha de origem e comunica os espinhos por EFX. Se saiu, o primeiro GM disponível assume. O alvo precisa de valores de PV na extensão para o gatilho funcionar. A redução manual de PV também dispara o visual. Nunca debitar o dano dos espinhos.
- Testes locais com `npm run build`, `npm run docs`, `npm run e2e`, `node teste/agua.mjs`, `node teste/vfx.mjs`, `node teste/animacoes.mjs`, `node teste/barras.mjs`, `node teste/usos.mjs` e `node teste/terreno.mjs`. Em máquinas com Chromium instalado definir CHROMIUM_PATH. O simulador SVG valida os eventos e posições. Para inspecionar o visual renderizar os shaders no Skia ou abrir uma sala real.
- Teste pendente no celular e no PC em dois clientes da mesma sala. Verificar uma gota por efeito, disparo único ao gastar temporários, dissipação ao encerrar a magia, flecha para a mesma vítima ou vizinho e vários campos ativos em zoom alto. Os testes de Água permanecem úteis para regressão.
