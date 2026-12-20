# Otimizações da extensão do Owlbear Rodeo

20 de dezembro de 2026 · Referência 0.32.2 · [Auditoria original](README.md) · [Como repetir os testes](REPRODUZIR.md)

**Registro anterior à publicação.** A [investigação da Palma II](PALMA-II.md) foi concluída e o autor autorizou a publicação da 0.32.3. As observações de produção e pendências abaixo registram o estado da candidata na data do ensaio.

**Na etapa de validação.** A branch `codex/otimizacoes-owlbear-0322` contém apenas mudanças da extensão e os testes e registros correspondentes. A versão da mesa continua em `main`. A validação em celular físico e sala real com conexões independentes segue pendente.

## O que mudou

| Aprovação | Resultado e limite de segurança |
|---|---|
| A1 e C3 | A fila de animações consulta os prazos diretamente e reutiliza um mapa privado após cada envio. Não reaproveita itens entregues ao Owlbear. A frequência, as trajetórias, os shaders, os limites e as partículas continuam iguais. |
| A2 | A confirmação reutiliza a leitura do saldo e a representação do custo dentro do mesmo pagamento. O token é relido no instante do débito, inclusive após alteração de foco ou de mana. |
| A3 e B5 | A busca reutiliza nomes e classes fixas. Quatro telas compartilham o mesmo tratamento de texto e a lista reutiliza o botão de magia. Favoritos, personagens e permissões continuam sendo avaliados a cada atualização. |
| B1 | A lista lê a ficha uma vez por token. A montagem dos mapas da cena e da lista de duelos gera menos dados temporários. Não se guarda uma cópia de permissões entre eventos. |
| B2 | Avisos duplicados de conjurações sustentadas que já eram descartados dispensam a consulta à origem. Para os outros disparos, juntá-la com a leitura dos alvos poderia alterar a visibilidade, o instante do efeito ou a resposta a uma exclusão. Essas leituras continuam separadas. |
| B3 | Ao sair da cena, os relógios dos avisos, efeitos curtos e aura do Surto são encerrados. A fila abandona o relógio auxiliar se ele falhar. |
| C1 | Um foco textual unitário é lido pelo nome, inclusive antigo. Um formato de foco desconhecido bloqueia o cálculo. Um modificador sem valores continua disponível para encerramento, sem criar estatísticas. Os testes usam registros sintéticos. Não houve migração de contas. |
| C2 | Uma alteração de PM ou PV evita remontar condições e contadores que permaneceram iguais. A extensão ainda preserva o dado da conta para campos não alterados na mesa. Mantidos os intervalos de 450 ms para envio e de 5 s para nova tentativa. Nenhuma modificação no app. |
| C5 | Se a exclusão local falhar, a extensão consulta os IDs originais e faz no máximo outra tentativa para efeitos da mesma cena, tipo, nome e shader. Não repete conjurações nem cobranças. Áreas compartilhadas mantêm a verificação existente de 5 s com registro da falha no console. |

B4, B6 e C4 ficaram de fora. A estrutura das páginas e o carregamento foram preservados. Não foram reduzidos os efeitos nem forçados 60 quadros por segundo no modo econômico.

## Comparação com o backup

A compilação de produção, as [21 suítes de código](depois/node.txt) e as [301 verificações do navegador](depois/mesa.txt) passaram. Os [resumos SHA-256](depois/conferencia.sha256) permitem conferir as imagens, sequências e regras com a linha de base.

- **Regras.** Os [1.647 custos e estados de atributos, PV, bônus e CD](dados/regras.json) coincidiram byte a byte. O exemplo de 7 PM custa 11 PM **no foco** com elemento diferente da mana primordial. Fora do foco custa 7 PM. Esse era o comportamento da extensão. O painel continua aceitando zero manual e bloqueando saldo insuficiente.
- **Animações.** Semente 322. Os [4.798 estados agrupados em 61 sequências](dados/sequencias.json) coincidiram com a referência. As nove pranchas com 427 quadros renderizados pelo Skia coincidiram byte a byte. As imagens iguais estão na [galeria original](REPRODUZIR.md). Não existe magia exclusiva de Criação nessa biblioteca. Os testes do elemento nos modificadores continuam ativos.
- **Painel.** Com toque simulado em 390 × 820, a primeira captura diferiu em 18 pixels no bloqueio e 23 em modificadores, por um ponto de 255 em cada canal afetado. As duas variações ocorreram também com o código antigo. Na segunda passagem, as cinco imagens ficaram idênticas às originais. [Variações observadas](depois/variacao) e [capturas originais](painel). O HTML dos dois catálogos e as buscas com e sem acento coincidiram para [mestre e jogador antes](depois/catalogo-base0322.jsonl) e [depois](depois/catalogo-final0322.jsonl).
- **Sincronização.** [4.096 combinações](scripts/equivalencia.mjs) deram os mesmos resultados que o backup, inclusive CA, bônus temporários, saldos zerados, contadores e fichas sem sessão. O [teste com editores simulados](../../teste/sincronizacao.mjs) cobriu edição durante envio, falha de rede, nova tentativa, eco antigo, desvinculação e autoria. Não demonstra atomicidade na rede real.
- **Limpeza.** [100 ciclos de interrupção](../../teste/limpeza.mjs) sem desenhos, listeners de cancelamento ou workers remanescentes. Falhas simuladas confirmaram que uma mudança de cena ou a substituição por outro desenho impede a nova exclusão. [Sondas de dados antigos](depois/limites.jsonl).

## Medições no simulador

Mediana de três execuções por perfil, 24 tokens, 168 desenhos e 18 barras alteradas em seis personagens. A seguir, 20 comandos alternados de mana. A frequência da página mede o ritmo do navegador. O simulador não reproduz a GPU, a rede ou a bateria de um celular. [Amostras anteriores](dados/carga.jsonl) e [atuais](depois/carga.jsonl).

| Métrica | Antes | Depois | Antes com CPU 4× mais lenta | Depois com CPU 4× mais lenta |
|---|---:|---:|---:|---:|
| Quadros por segundo da página | 59,44 | 60,00 | 50,00 | 54,40 |
| Intervalo de 95% dos quadros, em ms | 16,8 | 16,8 | 33,3 | 16,8 |
| Maior intervalo por execução, em ms | 33,3 | 16,8 | 133,3 | 99,9 |
| Memória JS antes dos comandos, MB | 4,63 | 4,66 | 4,63 | 4,66 |
| Memória JS após os comandos, MB | 4,89 | 4,92 | 4,85 | 4,90 |
| Atualizações locais de 18 barras | 27 | 27 | 22 | 31 |
| Atualizações locais em 20 comandos | 122 | 124 | 55 | 68 |
| Eventos compartilhados em 20 comandos | 20 | 20 | 20 | 20 |
| Mensagens em 20 comandos | 0 | 0 | 0 | 0 |
| Atualizações em repouso | 0 | 0 | 0 | 0 |

Todos os saldos intermediários e finais conferiram. O total de atualizações locais varia com o relógio e com a quantidade de quadros intermediários entregues. Um valor menor, sozinho, não demonstra melhor desempenho.

| Verificação específica | Antes | Depois |
|---|---:|---:|
| Leituras da lista para 100 avisos sustentados duplicados | 100 | 0 |
| Atualizações locais tardias após sair durante um aviso | 14 | 0 |
| Pacote de produção em bytes | 1.084.271 | 1.084.869 |
| Arquivos de produção | 98 | 98 |
| JavaScript em bytes | 515.586 | 516.184 |
| Imagens em bytes | 377.300 | 377.300 |
| Preparo local de 3.000 envios de PM em ms | 66,08 | 32,48 |

Os 598 bytes a mais incluem as proteções contra erros. O [teste de avisos anterior](depois/avisos-base0322.json) e o [atual](depois/avisos-final0322.json) entraram novamente na cena sem erros. O [teste isolado de PM](depois/campos.json) mede a preparação local de uma ficha sintética com quatro condições e seis contadores, sem tempo de rede. Foram cinco aquecimentos e sete séries, alternando a ordem das versões.

### Conjurações mais sensíveis

Duas passagens por magia. Frequência das notificações do simulador em Hz e maior intervalo nas duas passagens em ms. [Antes](dados/disparos.jsonl) e [depois](depois/disparos.jsonl).

| Magia | Hz antes | Hz depois | Maior intervalo antes | Maior intervalo depois |
|---|---:|---:|---:|---:|
| Mãos Flamejantes | 59,92 e 59,90 | 59,91 e 59,93 | 21,9 | 26,4 |
| Lanças de Terra | 59,90 e 59,91 | 59,93 e 59,91 | 19,4 | 20,7 |
| Palma de Thenebris I | 59,91 e 59,91 | 59,90 e 59,93 | 20,1 | 19,3 |
| Palma de Thenebris II | 59,99 e 59,93 | 59,93 e 59,36 | 42,5 | 40,5 |
| Redirecionar Ataque I | 59,97 e 59,87 | 59,98 e 58,67 | 30,1 | 37,8 |
| Redirecionar Ataque II | 59,93 e 59,94 | 59,92 e 59,88 | 18,8 | 21,4 |

Os 12 disparos terminaram sem resíduos locais. Duas passagens não permitem garantir estabilidade em aparelhos reais.

### Como interpretar os resultados

Com CPU limitada, a mediana de quadros da página passou de 50,0 para 54,4. O objetivo de 60 fps sustentados ainda não está demonstrado. As atualizações locais ficaram mais frequentes e a memória JS após os comandos aumentou cerca de 0,05 MB nesse perfil. As mensagens e os eventos compartilhados permaneceram iguais. A preparação dos dados de PM levou aproximadamente metade do tempo no ensaio isolado. Esse ganho representa cerca de 0,011 ms por operação no ambiente medido e não reduz a espera da rede.

Na primeira comparação, os maiores intervalos de Mãos Flamejantes, Lanças de Terra e Redirecionar Ataque I e II aumentaram. Por isso, também executei um controle com as duas versões em sequência na mesma máquina. A medição reflete o agendamento do navegador e as notificações do SDK simulado. Não comprova que uma travada foi eliminada no mapa real.

No [controle com o backup](depois/controle-base0322.jsonl) e na [repetição da versão candidata](depois/controle-final0322.jsonl), os maiores intervalos de Mãos Flamejantes foram 22,1 e 22,1 ms. Lanças de Terra registrou 19,6 e 19,5 ms. Redirecionar Ataque I registrou 20,0 e 19,5 ms, e a versão II registrou 19,7 e 19,8 ms. Palma de Thenebris I passou de 20,7 para 18,8 ms. **Palma de Thenebris II teve um pico de 51,9 ms na candidata, frente a 21,1 ms no controle.** Como o pico variou entre as execuções, não foi possível atribuí-lo a uma mudança específica. Fica pendente verificar o ritmo dessa magia em dispositivo real antes da publicação.

## Reprodução, validação em mesa e retorno

1. Extraia a tag `backup/antes-otimizacoes-0.32.2-20261220` em uma pasta separada. Use as instruções da [linha de base](REPRODUZIR.md) em ambas as versões e guarde as saídas em pastas distintas. Na branch nova, execute também `node auditoria/0.32.2/scripts/equivalencia.mjs /caminho/do/backup` e `node auditoria/0.32.2/scripts/campos.mjs /caminho/do/backup`.
2. Execute `npm run teste` em cada cópia. Na raiz de cada uma, rode os scripts `avisos.cjs` e `catalogo.cjs` da pasta de scripts **da branch nova**. Eles acessam a compilação de teste do diretório atual. Compare os dois perfis e confirme que a volta à cena recompõe os desenhos.
3. Antes de publicar, use uma sala de teste, um celular físico e um segundo jogador em outra conexão. No mesmo token vinculado, alterne dano, cura e PM enquanto o outro editor muda CA e um contador. Interrompa a rede, reconecte, reabra a ficha e confira cada saldo e o histórico. Repita com dados antigos. Teste também alvos ocultos e excluídos, foco alterado durante o pagamento e saída no meio de uma conjuração. Compare os efeitos no mapa e os intervalos de quadro com o backup no mesmo aparelho.
4. **Retorno.** A produção continua intacta. A [tag de backup](https://github.com/almasimpurasofc/Almas-Impuras-Owlbear/tree/backup/antes-otimizacoes-0.32.2-20261220) aponta para `c4099b8481b062feef082f4bda721595628c727d`, com os mesmos fontes de produção de `19a8cb7`. Para trabalhar nessa versão sem apagar o histórico, execute `git fetch origin --tags` e `git switch -c restaurar-0322 backup/antes-otimizacoes-0.32.2-20261220`. Depois de uma eventual publicação, restaure os arquivos da extensão a partir da tag em uma branch de correção, valide as diferenças, registre uma nova versão e publique pelo fluxo normal do projeto. O backup do repositório não contém salas nem fichas dos jogadores.
