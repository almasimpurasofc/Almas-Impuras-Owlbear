# Palma de Thenebris II · Investigação do intervalo de 51,9 ms

20/12/2026 · [Resultado anterior](RESULTADO.md) · Backup `c4099b8` e candidata `4e571b6`

**Não há evidência suficiente para alterar a animação ou o relógio da extensão.** O [registro original](depois/controle-final0322.jsonl) guarda o intervalo máximo, a duração e o total de mensagens, sem o instante do pico. A primeira passagem teve 123 atualizações e a segunda, 125. O simulador mediu entregas locais em JavaScript com o desenho do mapa desativado. O pico registrado de 51,9 ms não mede o custo de renderizar o impacto no celular. Não é possível recuperar a causa exata daquela execução.

## Ritmo das atualizações

Na [nova série](palma/ritmo.jsonl), alternamos os dois códigos em oito grupos no Chromium com tela de 390 × 820 e toque. Foram 32 conjurações de Palma II e oito de Palma I para controle. Cada grupo começou em um navegador novo. Os grupos 1 a 4 usaram CPU normal e os grupos 5 a 8 limitaram a CPU pelo fator quatro. O valor 0 em `versao` identifica o backup e 1 identifica a candidata.

| Perfil e versão | Conjurações de Palma II | Mediana dos intervalos máximos | Maior intervalo |
|---|---:|---:|---:|
| Normal, backup | 10 | 20,1 ms | 29,5 ms |
| Normal, candidata | 10 | 19,8 ms | 36,8 ms |
| CPU limitada, backup | 6 | 28,1 ms | 36,9 ms |
| CPU limitada, candidata | 6 | 25,6 ms | 26,9 ms |

Apenas dois intervalos da Palma II alcançaram 33 ms nessa série. Na candidata, um intervalo de 36,8 ms ocorreu entre 35,16% e 36,73% do efeito, antes da queda. No backup, um intervalo de 36,9 ms ocorreu entre 84,54% e 85,47%, durante o recuo. O impacto está em 57% da animação. Na mesma janela dos dois picos, um relógio independente de 5 ms ficou sem resposta por 20,5 e 19,7 ms respectivamente. Isso sugere atrasos também no navegador, sem identificar a tarefa que os provocou. O próprio monitor acrescenta trabalho. A Palma I chegou a 47,8 ms no backup. Não houve inversão de progresso nem itens locais sobrando.

## Onde o navegador parou

O [primeiro rastreamento](palma/traces.jsonl) acrescentou oito conjurações da Palma II com CPU limitada, quatro por versão. Registramos as tarefas na mesma linha de execução do navegador que recebe os avisos. O rastreamento tem custo próprio e seus tempos ficam separados da tabela anterior.

| Versão | Progresso antes do intervalo | Intervalo de entrega | Tempo sem pulso independente | Evento de maior duração na janela |
|---|---:|---:|---:|---|
| Backup | 77,44% | 48,3 ms | 34,2 ms | Retorno de quadro do navegador, 31,28 ms |
| Candidata | 12,04% | 55,9 ms | 42,8 ms | Retorno de temporizador, 40,44 ms |
| Candidata | 4,88% | 42,1 ms | 28,1 ms | Retorno de quadro do navegador, 25,78 ms |

A tabela cobre os intervalos de pelo menos 33 ms. São durações de relógio, incluindo eventuais suspensões da tarefa. Os eventos internos podem estar aninhados e não devem ser somados. O ponto mais lento da candidata aconteceu ainda na abertura. No backup ocorreu no recuo. Nenhum deles coincide com o instante em que surgem as fissuras. A limitação artificial da CPU também pode provocar esperas.

Na [repetição com identificação das funções](palma/isolado.jsonl), também com quatro conjurações por versão, o maior intervalo de entrega foi de 61,7 ms no backup e 45,7 ms na candidata. Nesta última, a janela entre marcas do navegador abrangeu cerca de 37 ms de tarefas. Duas chamadas da página de fundo registraram aproximadamente 2,6 e 11,9 ms de CPU. Não há evidência de uma função da magia que consuma sozinha todo o intervalo. As marcas são registradas um pouco antes da medição de entrega, portanto os dois intervalos podem diferir. Uma execução intermediária coincidiu com a compilação e foi excluída da comparação.

## Custo de desenhar a mão

O [ensaio do Skia](palma/desenho.json) comparou os programas de desenho e parâmetros de todos os quadros nas duas versões. Foram iguais byte a byte. Em seguida, executou o desenho compartilhado em superfície de software, com uma passagem de aquecimento e cinco repetições em ordem embaralhada, usando a semente 322. Os tempos abaixo são medianas de CPU por quadro, sem aceleração gráfica. **Não representam os tempos da GPU do celular.**

| Desenho | Dimensões | Tempo de CPU |
|---|---:|---:|
| Palma I | 300 × 300 | 21,55 ms |
| Palma II com a mesma área de tela da I | 300 × 300 | 37,89 ms |
| Palma II no mesmo zoom da I | 600 × 600 | 144,04 ms |

Na mesma área, os detalhes da II custaram cerca de 1,76 vez o custo da I. Dobrar o lado da II quadruplicou a área e multiplicou o custo por 3,8. No tamanho maior, a mediana passou de 139,34 ms na queda para 146,31 ms no começo das fissuras e 147,17 ms entre 69% e 91% da animação. O tamanho do desenho teve influência maior do que a mudança de fase neste ensaio. As medidas de CPU não explicam por si o pico de entrega, pois o simulador de mensagens não executou esse desenho.

**Decisão para a 0.32.3.** Publicar as otimizações já autorizadas. Manter a animação da Palma II, as duas ondas, as fissuras, a duração de 2,09 s, o raio de 3 m e o custo de 12 PM. Os picos apareceram em momentos diferentes nas duas versões. Não foi identificada uma falha específica da magia que justificasse mudar seu visual ou ritmo.

## Como reproduzir

1. Em cópias separadas do backup `c4099b8` e da candidata `4e571b6`, instale as dependências e execute `npm run teste`. A versão com este relatório mantém a lógica da candidata e atualiza a identificação para 0.32.3.
2. Na raiz da versão com o relatório, use Chromium, Playwright e skia-python como na [linha de base](REPRODUZIR.md). A execução usou Chromium 156, Playwright 1.62.1, Node 24.22.3 e skia-python 144.1. Não faça outros testes de carga enquanto estiver medindo.
3. Execute separadamente os comandos abaixo, substituindo os caminhos pelas pastas das versões. O segundo comando inclui rastreamento, com os campos de duração e tempo de CPU das funções quando o Chromium os disponibilizar.

```sh
d=auditoria/0.32.2/scripts
export CHROMIUM_PATH=/usr/bin/chromium
node "$d/palma.cjs" /caminho/backup /caminho/candidata
PALMA_TRACE=1 node "$d/palma.cjs" /caminho/backup /caminho/candidata
python "$d/palma-skia.py" /caminho/backup
```

## Verificação pendente

Na mesa real, testar no mesmo aparelho com a câmera parada. Comparar a primeira conjuração e as seguintes em dois níveis de zoom, mantendo alvo e qualidade iguais. Registrar os tempos de apresentação dos quadros, o momento da queda, o impacto e a saída da mão. Se o atraso aumentar com a área da tela e coincidir com as fissuras, investigar o desenho nessa fase. Se o mapa inteiro parar em pontos variáveis, verificar a atividade da página e do SDK naquele instante. Estes testes não reproduzem a GPU, a rede ou o SDK de produção no celular.
