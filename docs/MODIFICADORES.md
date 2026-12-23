# Modificadores temporários · 0.17.0

## Usar na mesa

Selecione um token que você pode editar. Abra **±** no menu ou **Modificadores temporários** na ficha avançada. Escolha a duração e a animação antes de tocar em uma predefinição. Use **Fortalecimento** ou **Enfraquecimento** para aplicar ±1 de CA ou ±5 de PV máximos, PM máximos ou PV temporários.

Para aplicar +2 em Força, digite um nome para a fonte, escolha Força, informe 2 e toque em **Aplicar modificador**. Para reduzir Força em dois pontos, informe −2. O nome identifica a fonte manual, sem distinguir maiúsculas de minúsculas. Sem nome, o painel separa bônus e penalidades do mesmo campo. Repetir a fonte renova seu prazo e atualiza o campo. Campos diferentes da mesma fonte permanecem juntos. Fontes diferentes somam. Renovar uma barreira não devolve os PV temporários já consumidos.

As durações usam o relógio da mesa. Um minuto equivale a 10 rodadas e uma hora a 600. A iniciativa conta no turno do personagem. Para quem estiver fora da ordem, a contagem ocorre na virada da rodada. Fora de combate, use **Mestre → Próxima rodada**. Evite contar a mesma rodada manualmente e pela iniciativa. **Concluir descanso** também recupera os usos de habilidades. **Encerrar** retira apenas o efeito escolhido.

## Animações e indicadores

![Prévia animada de Cura, Barreira e efeitos de sinais opostos](modificadores-animados.webp)

Escolha **Animação durante o efeito** e, se quiser, **Elemento**. Para mudar o visual sem reiniciar a duração, use os seletores do efeito ativo. **Nenhum** mantém a animação sem elemento. **Sem animação** desliga o efeito visual e preserva os valores e os indicadores de bônus e penalidade.

- **Cura** faz sinais de + verdes subirem pelas laterais do retrato.
- **Barreira** cria uma malha translúcida com um brilho que atravessa o token.
- Três marcas verdes apontam para cima à esquerda quando há bônus. Três vermelhas apontam para baixo à direita quando há penalidade. As duas aparecem juntas mesmo quando o resultado é zero. Ao terminar a última fonte de um sinal, as marcas correspondentes desaparecem.

![Seis animações combinadas com os oito elementos](modificadores.webp)

## Bases e valores derivados

- Fichas vinculadas trazem os seis atributos, incluindo substituições preenchidas na Ficha. Em tokens antigos importados por arquivo, importe novamente ou complete os campos ausentes em **Dados de base e armadura**. Um modificador de +3 sozinho não distingue Força 16 de 17.
- Informe o limite de Destreza na CA quando a armadura restringir a contribuição. O inventário não identifica com segurança a armadura em uso. A CA permanente continua manual.
- **Testes e valores derivados** mostra perícias, ataques, armas, salvaguardas, iniciativa, CD base e deslocamento quando disponível. As rolagens de salvaguarda e concentração usam os valores atualizados. Um valor fixo de ataque prevalece sobre o cálculo automático de uma arma.
- A variação no modificador de Constituição altera o máximo de PV por nível de personagem. Só uma regra expressa, como Fúria, dá PV atuais junto com o máximo. Reduzir máximos limita o saldo. Aumentar o máximo de PM não recupera mana por si só. Não existe uma conversão geral entre um atributo e PM máximos.
- A ficha na conta conserva as bases. Os efeitos vivem no token compartilhado. Dano, cura e gasto continuam sincronizados, descontando as parcelas temporárias. O nível citado em uma habilidade é o da classe que a concede. Características raciais sem classe usam o nível do personagem.

## Habilidades aprovadas

| Fonte | Resultado e como testar |
|---|---|
| Fúria Incontrolável | +4 FOR e CON, +1 em Vontade e −2 CA. Confira o aumento de PV atuais e máximos e a interrupção da concentração. Sofra dano e encerre. Os PV concedidos saem dos dois valores, a Exaustão aumenta em 1. Se a retirada zerar a vida, Inconsciente dura até 10 rodadas ou até receber cura. |
| Surto Elemental | Pelo botão da classe, recupere uma única vez o modificador de INT mais a metade inteira do nível de Elementar, até o máximo. Confira +2 no ataque mágico e +1 na CD enquanto durar. |
| Postura Defensiva e Sentō no Kata | Confira −2 no ataque e metade do deslocamento na postura. Confira +1 CA, +1 no ataque ou +2 no dano com armas conforme o kata. A decisão de interceptar uma agressão pertence ao jogador. |
| Grito de Guerra | Escolha aliados na mira a até 9 m. Confira +1 nos ataques até o início da próxima vez do Guerreiro. |
| Arma Flamejante, Precisão Elétrica, Escudo Rochoso | Confira +2 de dano ígneo ou +1 no ataque na arma tocada. Se houver várias armas, selecione a correta no painel. Para a RD 2, use **Aplicar dano físico com RD**. O botão genérico não identifica o tipo de dano. |
| Inferioridade, Passos do Vento, Cura Acelerada | Use a mira. Confira, respectivamente, −1 nos ataques, +3 m e passagem por terreno difícil, ou cura ao ativar e no início dos turnos do beneficiário. A queda a zero pelo botão de dano consome as rodadas restantes da cura. |
| Olhar do Campeão | Quando reduzir uma criatura a zero, abra **±** na origem Campeão e escolha o adversário na mira. O Owlbear não identifica automaticamente o autor de todo dano. O escolhido recebe −1 em ataques e Vontade até o fim de seu próximo turno. |
| Segredo Viscoso | Selecione dois ou mais aliados atingidos, incluindo o conjurador quando aplicável. A mira pode abrir após uma magia com vários alvos. Também existe o atalho em **±**. O mapa não determina alianças. A mesa mostra a animação e o lembrete. O jogador rola o 1d4 e lança os PV temporários. |
| Gordura Anânica e Asas Demoníacas | No descanso do Anão, confira metade do nível em PV temporários. Para o Demônio, confira o voo de 9 m com duração de 10 rodadas e o controle de animação. |

A seleção manual é necessária para ações que a mesa não observa. As outras habilidades situacionais e as magias de aprimoramento não receberam automação nesta versão.

## Verificação técnica

1. Rode `npm run build` após cada etapa e `node teste/modificadores.mjs` para validar os valores e as transições.
2. Rode `npm run e2e` com Chromium e Playwright. A mesa de teste simula o SDK. Inclui toque, efeitos entre tokens, duração, descanso, mudança de animação e preservação de CA.
3. Para conferir a sincronização real, use dois aparelhos na mesma sala. Com a Ficha vinculada, aplique uma fonte de CA por uma rodada e outra até o descanso. Gaste PM na Ficha, aplique dano na sala e avance a rodada. Compare os saldos nos dois aparelhos. A Ficha deve manter a CA permanente. Confira se o segundo bônus desaparece ao descansar.
4. Para efeitos dirigidos, deixe um mestre ou editor do destinatário conectado. As páginas de fundo conferem os metadados e escrevem apenas em tokens editáveis. Recarregue a sala em todos os clientes depois de atualizar.
