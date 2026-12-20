# Auditoria da extensão Almas Impuras para Owlbear Rodeo

**20/12/2026 · Etapas 0 e 1 · Registro da auditoria anterior às mudanças**

[Resultados das otimizações aprovadas e como restaurar o backup](RESULTADO.md)

A revisão cobre a versão **0.32.2** de [19a8cb7](https://github.com/almasimpurasofc/Almas-Impuras-Owlbear/commit/19a8cb7492be8196cbd489f9fe94a27a60e21a7a). O código executado pelos jogadores, o app da Ficha e a publicação permanecem como estavam. A [tag de backup](https://github.com/almasimpurasofc/Almas-Impuras-Owlbear/tree/backup/antes-auditoria-0.32.2-20261220) aponta para esse mesmo commit. Todo o material da auditoria fica fora do pacote.

**Recomendação para a primeira rodada:** autorizar A1 a A3 em uma branch isolada, uma alteração por vez. Medir o ganho de cada uma e descartar qualquer mudança que afete o jogador, mesmo que seja mais rápida. São hipóteses de redução de trabalho. Ainda não há ganho medido.

## O que requer decisão

- **Mana.** A regra escrita no escopo e o código coincidem. Uma magia de 7 PM fora do foco custa **7**. Dentro do foco, com outro elemento, custa **11**. O exemplo da etapa 3 inverte essa condição. Os testes fixam o comportamento atual. Mudar o exemplo para 11 fora do foco exigiria alterar a regra.
- **60 fps.** O relógio de VFX mira 60 Hz em qualidade normal. Há um modo leve de 30 Hz, transições com outras cadências e temporizadores de reserva para a janela de fundo. Forçar 60 Hz em tudo, reduzir partículas ou pular telas invisíveis pode mudar o efeito e o instante da exibição. Preservar os ritmos.
- **Compatibilidade.** Duas entradas sintéticas malformadas produzem exceções. Não há evidência de que fichas válidas antigas usem esses formatos. Recuperá-las requer definir o destino dos dados. Consulte C1.
- **Criação.** O projeto mantém o elemento reservado para magias. Há suporte visual em outras funções. A biblioteca atual não contém uma magia exclusiva de Criação que permita comparação. Não foi criada nenhuma.

## Medições de referência

Três execuções por condição, com Chromium em 390 × 820 e toque simulado. A cena inclui 24 tokens, 168 desenhos locais e uma alteração conjunta de 18 barras em seis personagens. Cada célula mostra a mediana das três execuções. O cenário seguinte alterna 10 gastos de 1 PM com 10 recuperações. [Dados de cada execução](dados/carga.jsonl).

| Indicador | CPU normal | CPU 4× mais lenta | Depois |
|---|---:|---:|---|
| Frequência de quadros da página durante a transição | 59,44 Hz | 50,00 Hz | Pendente |
| Intervalo abaixo do qual ficaram 95% dos quadros | 16,8 ms | 33,3 ms | Pendente |
| Maior intervalo de cada execução, mediana | 33,3 ms | 133,3 ms | Pendente |
| Atualizações locais em 1,65 s de repouso | 0 | 0 | Pendente |
| Chamadas locais de atualização durante as 18 transições | 27 | 22 | Pendente |
| Alterações de desenhos das barras | 270 | 170 | Pendente |
| Eventos de itens compartilhados em 20 comandos | 20 | 20 | Pendente |
| Mensagens de broadcast em 20 comandos | 0 | 0 | Pendente |
| Chamadas locais de atualização em 20 comandos | 122 | 55 | Pendente |
| Memória JS após coleta, antes dos 20 comandos | 4,63 MB | 4,63 MB | Pendente |
| Memória JS após coleta, depois dos 20 comandos | 4,89 MB | 4,85 MB | Pendente |
| Pacote completo de produção | 1.084.271 bytes | Mesmo pacote | Pendente |

Todos os saldos intermediários e finais conferiram. Menos envios na CPU limitada acompanham a perda de quadros intermediários. O contador de atualizações indica chamadas a `scene.local.updateItems` no SDK simulado. Os eventos de itens são observados separadamente. Não houve medição do tráfego real, do Firestore, da memória de GPU nem dos quadros exibidos por um celular físico.

### Animações de maior interesse

Duas passagens por efeito. O simulador registrou o intervalo das notificações de desenho local. O Skia renderizou os pixels separadamente. A frequência de mensagens não garante que o telefone tenha exibido cada quadro.

| Magia | Atualizações por disparo | Frequência observada nas duas passagens | Maior intervalo |
|---|---:|---:|---:|
| Mãos Flamejantes | 97 | 59,92 e 59,90 Hz | 21,9 ms |
| Lanças de Terra | 104 | 59,90 e 59,91 Hz | 19,4 ms |
| Palma de Thenebris I | 87 | 59,91 e 59,91 Hz | 20,1 ms |
| Palma de Thenebris II | 125 | 59,99 e 59,93 Hz | 42,5 ms |
| Redirecionar Ataque I | 70 | 59,97 e 59,87 Hz | 30,1 ms |
| Redirecionar Ataque II | 100 | 59,93 e 59,94 Hz | 18,8 ms |

Os 12 disparos terminaram sem desenhos locais adicionais. A memória JS após coleta passou de 3,54 para 3,85 MB. Uma amostra curta inclui o aquecimento do navegador e não estabelece vazamento. O intervalo de 42,5 ms merece repetição em aparelho real. Os dados não permitem atribuir as travadas históricas a uma instrução específica. [Medições por disparo](dados/disparos.jsonl).

## Achados por risco

O risco indica o que a intervenção pode mudar para o jogador. Os itens abaixo são propostas para aprovação.

| ID | Risco | Evidência e ação proposta | Como validar |
|---|---|---|---|
| A1 | Baixo | [vfx.js, linhas 52–82 e 164–170](../../src/vfx.js#L52) cria arrays para calcular o menor prazo e testar se existe um efeito pronto ou de reserva. Percorrer o conjunto diretamente sem modificar a ordem, os horários das leituras do relógio, os limites ou as funções de cancelamento. | Comparar as sequências completas, inclusive modo leve, interrupção, espera longa do SDK e mais de seis desenhos. Descartar se mudar o ritmo. |
| A2 | Baixo | [conjurar.js, linhas 505–516](../../src/conjurar.js#L505) serializa o mesmo custo duas vezes na mesma confirmação e lê duas vezes o saldo. Reutilizar o resultado local dentro dessa chamada. Preservar a comparação com a prévia e a releitura do token no ato da escrita. | Alterar foco e PM com a janela aberta, cancelar, pagar manualmente e confirmar que nunca ocorre débito duplo. Ganho provável pequeno. |
| A3 | Baixo | [painel.js, linhas 432–449](../../src/painel.js#L432) refaz a lista estática de classes da biblioteca a cada montagem. [principal.js, linhas 177–181](../../src/principal.js#L177) normaliza nomes de catálogo repetidamente. Pré-calcular só dados constantes, mantendo filtros, ordem, nomes antigos, favoritos, permissões e buscas por token. | Comparar HTML, imagens do painel, rolagem, teclado, busca por acento e abas de magias dos dois perfis. |
| B1 | Médio | [fundo.js, linhas 62–79 e 491–558](../../src/fundo.js#L62) já reutiliza planos, mas monta mapas e assinaturas com JSON a cada reconciliação. [painel.js, linhas 546–563](../../src/painel.js#L546) já usa WeakMap e atualizações parciais. [iniciativa.js, linhas 110–136](../../src/iniciativa.js#L110) monta o HTML antes de comparar com o último. Medir o custo por evento antes de acrescentar cache. | Risco de exibir valores ou permissões antigos. Comparar troca de token, névoa, movimento, visibilidade, foco do teclado e histórico. |
| B2 | Médio | [fundo.js, linhas 773–785](../../src/fundo.js#L773) consulta primeiro a origem e depois os alvos de um disparo. [conjurar.js, linhas 221, 286, 326 e 448](../../src/conjurar.js#L221) atualiza a seleção em vários momentos. Medir separadamente leituras e latência. As consultas podem corresponder a versões distintas da cena. | Agrupá-las poderia antecipar o desenho, ignorar uma exclusão ou consultar alvos antes de validar a visibilidade. Manter por enquanto. |
| B3 | Médio | [fundo.js, linhas 284, 610, 623, 683 e 755](../../src/fundo.js#L610) tem relógios próprios para texto flutuante, efeitos curtos, Surto e pulsação. [vfx.js, linhas 151–206](../../src/vfx.js#L151) já libera fila, listener, worker e itens ao final. Investigar troca de cena durante efeitos e falhas de remoção. | Testar 100 ciclos, interrupção no meio do efeito, reconexão e retorno à mesa. Não foi confirmado vazamento permanente. |
| B4 | Médio | [auras-painel.js, linhas 114–172](../../src/auras-painel.js#L114) usa um canvas WebGL e suspende a prévia quando a página fica oculta. A falha de compilação pode deixar recursos parciais até o descarte do contexto. [relogio.js](../../src/relogio.js) conserva um worker por página. | Medir abertura e fechamento do painel, contextos perdidos e erros simulados antes de mexer no ciclo de vida. |
| B5 | Médio | A análise de 67 módulos encontrou a mesma função de escape em app-pagina.js:7, iniciativa.js:17, painel.js:28 e principal.js:17, além da montagem repetida de botões em principal.js:180–181. Os maiores blocos são criaPainel (1.030 linhas, incluindo funções internas), instalarMira (632), o manipulador de clique (180) e confirmar (152). | Eventual extração exige validar escape, estado capturado, ordem e foco. Evitar uma reestruturação geral durante a otimização. |
| B6 | Médio | Não encontrei chamadas internas diretas para `arredonda` em areas.js:73, `SITE` em comum.js:23 ou `areaDe` em conjurar.js:39. Podem existir consumidores externos. A análise de importações é indicativa. | Preservar as exportações. Confirmar eventual ganho no pacote compilado antes de propor remoção. |
| C1 | Alto | [custo.js:5](../../src/custo.js#L5) lança erro se o token bruto trouxer foco como texto. [modificadores.js:85](../../src/modificadores.js#L85) lança erro com modificador sem `valores`. [Reprodução sintética](dados/limites.jsonl). Um token sem ficha retorna nulo. Uma ficha padrão sem vínculo calcula 7 PM normalmente. | Não assumir que uma entrada inválida equivale a zero ou lista vazia. Uma futura recuperação deve preservar o original, sem gravar de volta dados inventados. |
| C2 | Alto | [sinc.js, linhas 32–45, 79–140](../../src/sinc.js#L79) protege contra eco, usa fila de 450 ms, repete falhas em 5 s e mantém a versão pendente. [painel.js, linhas 66–95](../../src/painel.js#L66) serializa toques. A conta recebe os valores permanentes. Há operações de leitura e escrita dos vínculos de cena em painel.js:99, 187 e 813. | Não ampliar a janela nem combinar comandos de jogadores. Ensaiar dois editores concorrentes em rede real, com dano, cura e remoções simultâneas. O simulador não comprova atomicidade entre aparelhos. |
| C3 | Alto | [vfx.js, linhas 3–44, 94–131 e 151–158](../../src/vfx.js#L3) concentra curvas, brilho, rastros, arcos, raios, estilhaços, ondas e partículas. Os desenhos usam cálculos no shader. Já há limite de 12 desenhos simultâneos e orçamento de 3 ou 10 conforme carga e qualidade. Os efeitos específicos mantêm trajetórias próprias. | Não trocar efeitos, limitar partículas, mudar mistura de cores, reutilizar objetos mutáveis entregues ao SDK ou suspender fora da tela. A janela de fundo pode estar oculta enquanto a mesa está visível. |
| C4 | Alto | [vite.config.js](../../vite.config.js) tem nove páginas de produção. Os 24 JS somam 515.586 bytes, imagens 377.300, fontes 132.108 e CSS 37.315. O maior JS é o de fundo. O SDK é a dependência direta de execução e Vite é usado no build. Nenhuma dependência direta dispensável foi confirmada. | Importar efeitos só no primeiro uso pode recriar a pausa de conjuração. Preservar o carregamento. Qualquer tentativa de compressão exige igualdade dos pixels decodificados, dimensões, transparência e referências. |
| C5 | Alto | [vfx.js:206](../../src/vfx.js#L206) ignora falha na exclusão local e [fundo.js:794](../../src/fundo.js#L794) ignora falha ao remover áreas expiradas. A falha de transmissão depois do débito produz aviso em [conjurar.js:580](../../src/conjurar.js#L580). | Injetar rejeições no simulador antes de propor recuperação. Não repetir pagamento ou conjuração após erro de transporte. |

## Regras e compatibilidade congeladas

A [matriz automática](dados/regras.json) tem 1.647 resultados de custo, com 61 magias, três condições e nove ajustes. Nos efeitos de elemento variável, a opção de teste é Ar. A ordem dos percentuais é 0, +25, +50, +75, +100, −25, −50, −75, −100.

| Estouro Flamejante, base 7 PM | 0 | +25 | +50 | +75 | +100 | −25 | −50 | −75 | −100 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Fora do foco ou no foco com Fogo | 7 | 9 | 11 | 13 | 14 | 6 | 4 | 2 | 0 |
| No foco com Terra | 11 | 14 | 17 | 20 | 22 | 9 | 6 | 3 | 0 |

O valor manual substitui o total, admite inteiros seguros a partir de zero e mostra a diferença sobre a base. A confirmação revalida saldo e foco. A mesa simulada bloqueou 15 PM com saldo 14, aceitou custo zero com saldo zero e manteve o saldo ao cancelar. Palma de Thenebris e Redirecionar Ataque sem numeral resolvem para I. Ambas as versões I custam 8 PM e as versões II custam 12 PM antes de ajustes.

| Personagem de referência | PV | CA | FOR e modificador | CD |
|---|---:|---:|---:|---:|
| Berserker 2 e Elementar 5 | 22/23 | 14 | 17 (+3) | 12 |
| Escudo renovado e Sorte | 22/30 | 18 | 19 (+4) | 13 |
| Com −2 de Força adicional | 22/30 | 18 | 17 (+3) | 13 |
| Fúria isolada | 36/37 | 12 | 21 (+5) | 12 |
| Após 10 de dano e fim da Fúria | 15/23 | 14 | 17 (+3) | 12 |
| Surto isolado | 22/23 | 14 | 17 (+3) | 13 |

O aumento retroativo de Constituição usa os sete níveis do personagem. O Surto usa os cinco níveis de Elementar, recupera PM uma vez até o teto e acrescenta 2 ao ataque mágico. A duração de Fúria usa a Constituição de base. O encerramento no caso testado acrescenta 1 Exaustão. Fontes diferentes somam, o mesmo nome renova o prazo sem repor PV temporários gastos. Os dois sinais visuais permanecem possíveis quando bônus e penalidade se anulam.

As predefinições continuam em ±1 CA e ±5 PV máximos, PM máximos e PV temporários. O painel aceita inteiros positivos e negativos, rodadas, minutos de 10 rodadas, horas de 600 e descanso. O painel avançado segue [a ordenação atual](../../src/painel.js#L614). Sem vínculo, Ficha do app aparece primeiro. As seções presentes dependem da classe, das permissões e do estado do token.

## Provas e limites

- Build de produção concluído, [18 suítes Node](dados/node.txt) e [301 verificações no Chromium](dados/mesa.txt) passaram. Houve simulação de mestre e jogador com metadados replicados. Faltam o aparelho físico, sala real, sincronização simultânea de contas reais, reconexão e medição na GPU do celular.
- [Galeria, instruções e critério para repetir](REPRODUZIR.md). Foram capturadas 4.798 atualizações visuais de teste, com 427 amostras renderizadas. Os hashes das 61 sequências e as nove imagens de grupo coincidiram na repetição da mesma versão. Quatro de cinco imagens de painel foram idênticas. A quinta variou em 18 pixels da borda inferior da janela de bloqueio. A divergência está preservada para análise e não autoriza tolerância automática.
- A etapa 2 aguarda aprovação. As etapas 3 e 4 dependem das alterações aprovadas. Nenhuma mudança foi publicada na extensão. Para voltar à referência em um ambiente de teste, criar uma nova branch a partir da tag de backup. Uma reversão em produção exigiria validar e publicar novamente aquele código com a versão de distribuição adequada.
