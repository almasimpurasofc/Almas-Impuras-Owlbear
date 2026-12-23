# Almas Impuras · Owlbear Rodeo

Extensão oficial de **Almas Impuras RPG** para o [Owlbear Rodeo](https://www.owlbear.rodeo/).
Funciona no celular, no tablet e no computador. Grátis: hospedada no GitHub Pages, sem servidor próprio.

## Instalar na sala
São duas extensões do mesmo site (o Owlbear dá um ícone por extensão):

| Extensão | Link do manifest | O que faz |
|---|---|---|
| **Almas Impuras** | `https://almasimpurasofc.github.io/Almas-Impuras-Owlbear/manifest.json` | barras, painel, condições, áreas, efeitos, ficha do app |
| **Almas Impuras · Iniciativa** | `https://almasimpurasofc.github.io/Almas-Impuras-Owlbear/manifest-iniciativa.json` | ordem de iniciativa, rodadas, "Sua vez!" |
| **Almas Impuras · Auras** | `https://almasimpurasofc.github.io/Almas-Impuras-Owlbear/manifest-auras.json` | auras animadas presas aos tokens (8 elementos e 5 efeitos), em círculo ou quadrado na grade |

1. Na sala, abra **Extensões** (peça de quebra-cabeça) › **Adicionar extensão personalizada** e cole o link.
2. Ative a extensão na sala. O mestre instala; os jogadores da sala recebem junto.

## Ajustar as barras

Toque no valor atual de PV, PM ou de uma barra de recurso. O valor anterior fica como referência enquanto você digita. Com 18 PV, digite `-5` para ficar com 13, `+2` para recuperar dois até o máximo ou `10` para definir 10 PV. Zero é um valor válido. Para descontar primeiro dos PV temporários, use **Dano**.

Use o teclado padrão do aparelho. Confirme com Enter ou ao sair do campo. Deixe em branco ou pressione Esc para cancelar. Os ajustes com sinal usam o saldo da mesa no momento da confirmação. Também funcionam nos máximos, na CA, em PV temporários, nos contadores e nos usos.

## Régua e voo

Fissura aplica Cego dentro da poeira e altera o custo das casas da linha. Para classificar outra área, use **Magias → Opções de área livre** ou toque no terreno em **Na cena**. A régua e o modo Mover e medir mostram a distância e, se diferente, o custo. Terreno difícil custa 3 m por casa reta e 4,5 m na diagonal. Passos do Vento e o voo ignoram o custo extra. Um Caçador a partir do 2º nível ignora terreno difícil natural.

- Escolha **Régua em metros (Almas Impuras)** na lateral e arraste entre casas ou criaturas. A linha acompanha o dedo ou mouse, começa privada e desaparece ao soltar. Na grade quadrada cada casa vale 1,5 m, mesmo com o mapa em pés. Uma, duas, três e quatro diagonais somam 1,5 m, 4,5 m, 6 m e 9 m.
- Toque no **olho fechado** para mostrar a linha, a distância e o custo de subida a todos que usam a extensão atualizada. Toque no **olho aberto** para ocultar a medição dos demais. A escolha vale nos dois modos e volta a ser privada ao trocar de cena ou recarregar.
- No menu da régua, escolha o ícone de caminhada **Mover e medir**. Arraste uma criatura que você controla. Ao soltar, ela se desloca em casas inteiras e mantém a altitude. Esc cancela o movimento. Tokens bloqueados ou anexados não podem ser arrastados.
- No token com ficha abra **Mais → Voo e altitude**. Escolha asas, uma das oito manas ou só altitude. Edite os metros ou use os botões de 1,5 m. **Pousar** zera a altitude e mantém o efeito. **Desativar voo** encerra o voo manual. As asas raciais permanecem até terminar o minuto, mesmo no chão. O modo Desempenho mostra apenas a placa de altitude.
- A régua usa a altura de cada criatura, com casas vazias no chão. Para um passo simultâneo em dois ou três eixos contamos uma diagonal. Subir acrescenta 1,5 m por nível de altura ao custo indicado. A medição simples não move a criatura.
- Fichas de **Demônio** recebem o botão **Asas Demoníacas**. É uma Ação Bônus, com deslocamento de voo de 9 m por 1 minuto (10 rodadas). A altura é escolhida separadamente. Ajuste os usos em **Habilidades com usos**. Use **Descanso** no Owlbear para recuperar o uso racial. Avance os turnos ou rodadas para contar a duração.

## Conjuração e privacidade

- Selecione a magia, o conjurador e os alvos. Toque em **Gasto de PM**. A tela mostra a base, o acréscimo do Foco, o ajuste e o custo final. Toque em um percentual para escolhê-lo e novamente para voltar a zero. **Voltar** permite rever a mira. **Cancelar** encerra sem gastar.
- Toque em **Custo final** para digitar o gasto exato em PM. Use um inteiro a partir de zero. O ajuste manual compara o valor com a base da magia. Por exemplo, 5 PM sobre uma base de 7 PM dá −28,57%. Se faltar mana, a confirmação fica bloqueada. Toque em um percentual para voltar ao cálculo pelo subtotal.
- Se a magia está no Foco Elemental e o elemento difere da mana primordial, some 50% e arredonde para cima. O ajuste usa esse subtotal e arredonda para cima novamente. Uma magia de 7 PM passa a 11 PM pelo Foco e a 14 PM com +25%. O ajuste de −100% permite custo zero. Sem mana primordial definida, confira o aviso e configure o primeiro elemento no token.
- Equinócio corresponde a Luz e Trevas. Invocar Espírito da Natureza I usa a mana escolhida para a besta. O Foco vem da Ficha. Se um token antigo foi importado sem conta, importe a ficha atual novamente para distinguir o Foco das magias conhecidas.
- **Confirmar** confere o saldo do conjurador antes de descontar os PM e transmitir o efeito. Com saldo insuficiente, ajuste o custo ou cancele. Habilidades e áreas livres mantêm seu funcionamento.

- Ao escolher a área de uma magia, confira a forma, o tamanho e quantas criaturas visíveis estão dentro e seriam atingidas. A prévia acompanha movimentos até confirmar ou cancelar. O dano continua por conta da mesa.
- **Passo Nebuloso Básico** move o conjurador para uma casa livre. Escolha um local visível a até 6 m. **Troca de Portais** inverte a posição de duas criaturas voluntárias a até 6 m do conjurador. Confirme o consentimento na mesa. Se faltar acesso a algum token, peça ao mestre para executar a troca.
- Em **Mestre → O que os jogadores veem → Testes contra a morte dos NPCs e inimigos**, escolha **Só GM** para ocultar os resultados na interface. A indicação de Morrendo continua. Os metadados da cena são compartilhados pelo Owlbear.

## Habilidades aprendidas

1. Na Ficha 0.10.4 ou mais recente, abra **Ficha → Habilidades e recursos**. Escolha os Focos de Caça, Dobras, Segredos da Natureza ou talentos marciais adicionais de acordo com o nível de cada classe.
2. No Owlbear, abra **Ficha do app** no token e use **Sincronizar agora** para atualizar o vínculo. Se importou sem conta, importe novamente o arquivo ou código atualizado.
3. Toque em **Foco** ou **Dobras** no painel do token para ver as opções aprendidas. Abrir a lista e cancelar a mira preservam o saldo. Confirmar Preparo gasta dois pontos de Foco, outras habilidades de Foco gastam um ponto e cada Dobra gasta um dado.

Fichas antigas de Discípulo de Gaia conservam os segredos configurados no token até a primeira escolha na Ficha. Os talentos marciais adicionais aparecem junto aos talentos do personagem. Confira os pré-requisitos na mesa.

## Ajustar uma conjuração

Em **Magias**, toque na engrenagem ao lado de **Confirmar**. Informe rodadas e alcance em metros e toque em **Aplicar**. O ajuste vale só para este lançamento. Use **Padrão** para limpar os dois campos. Com zero rodadas o efeito é instantâneo. Para áreas que começam no conjurador, ajuste a dimensão da área em vez da distância até o centro.

Em **Retorno**, confirme se continua no ponto de arremesso. Se mudou de posição, marque a localização da arma para ver o vento ali. Em **Equinócio**, escolha Dia ou Noite. Em **Invocar Espírito da Natureza I**, escolha a besta e sua mana antes de apontar a casa. A mesa resolve ataques, dano e salvaguardas.

## Magias de Terra

[Prévia animada e roteiro para testar as oito magias](docs/PROGRESSO-VFX.md#terra-em-0180)

Em **Dança das Lâminas**, confirme a conjuração uma vez. No painel do personagem, toque em **Usar lâmina** e escolha uma criatura pelo mapa ou pela lista. Até 1,5 m, a animação mostra um corte. Além disso, até 9 m, mostra o arremesso. Cada confirmação gasta uma lâmina e mantém os PM. Cancelar preserva o saldo. O botão desaparece com a última lâmina ou ao encerrar a magia. A mesa controla a ação bônus por turno.

Em **Ajudante de Terra**, coloque o token do ajudante na cena e ative a barra de PV na extensão. Na conjuração, selecione o token pelo mapa ou pela lista a até 7,5 m. Ele precisa ter pelo menos 1 PV. Cinco fragmentos de terra acompanham o token enquanto a magia estiver ativa. A magia termina quando ele chega a 0 PV, é apagado, a duração acaba ou você encerra ou conjura a magia de novo. A ficha do ajudante mantém seus próprios valores.

Em **Armadura de Terra**, confira o alcance de toque e a ausência de armadura antes de confirmar.

## Escolha de alvos

Abra **Mais → Efeitos de magias e habilidades** no token. Selecione pelo mapa ou pela lista. Em grupos, toque de novo para desmarcar. Em **Lanças de Terra**, repetir o alvo atribui outra lança. Use **Voltar** para retirar a última.

- **Guardião do Refúgio** permite escolher outras criaturas até o modificador de Sabedoria. Com Sabedoria 16, o caçador pode escolher até três. Se o valor estiver ausente, sincronize a ficha.
- **Fado** parte do conjurador e **Equinócio** pede primeiro o centro. Escolha até três criaturas na área e confirme. O contorno mostra a área inteira e a aura identifica quem está recebendo o efeito.
- **Grito de Guerra**, **Estrategista** e **Resposta Tática** usam alcance de 9 m. A mesa confirma quem é aliado e as condições de visão e audição.

## O que faz
- **Iniciativa** — toque no número para editar ou no retrato para retirar o personagem da ordem. O token continua no mapa. O mestre pode remover qualquer participante e os jogadores podem remover apenas os que controlam.
- **Barras curvas** presas à moldura do token: vida à esquerda, mana à direita, vida temporária e recursos de classe em arcos finos por fora. Acompanham o token, animam ao mudar (o pedaço perdido some aos poucos), PV e PM abaixo da metade pulsam suavemente. Só Morrendo altera o retrato. Tokens estáticos e animados.
- **Visibilidade da mana** em Mestre → O que os jogadores veem. Selecione À mostra, GM e editores ou Só GM para cada grupo.
- **Painel do personagem** (menu do token): PV, PM, CA, PV temp., dano/cura/mana rápidos, barras e contadores, condições, mana primordial e afinidades, histórico com desfazer. Digite a quantidade ou segure − ou + para repetir. Com a conta vinculada, a CA também volta para a Ficha. As seções lembram se ficaram fechadas.
- **Condições** do livro com ícones ao redor do token, rodadas, valor (Sangramento), origem e "só o mestre vê".
- **Números flutuantes**: −15 PV, +8 PM, CRÍTICO!, RESISTIU!, IMUNE!, ESQUIVOU!.
- **Áreas de magia** nos quadrados da grade (regra de distância do 3.5): reta, cone, emanação, círculo, quadrado, retângulo, explosão e personalizada; magias do livro já com forma e tamanho; temporárias ou persistentes, fixas ou presas ao conjurador; nome, quem está na área (aliado/inimigo/conjurador) e enfeite do elemento.
- **Surto Elemental**: aura animada por mana (8 elementos, dois combinados), runas, entrada e saída animadas, ajustes de intensidade, velocidade, alcance e opacidade.
- **Conjuração** de 54 magias do livro Alta Qualidade. Em Magias, toque no nome, no conjurador e depois nos alvos ou no chão. Também é possível selecionar criaturas pela lista do painel, inclusive com Presa Jurada. Voltar corrige a seleção. Confira o custo de mana e confirme para transmitir a animação. O dano continua por conta da mesa.
- **Efeitos** de magias, habilidades e talentos. Os contínuos se acumulam. A duração conta na iniciativa do conjurador. Para retirar antes, use Mais → Efeitos no conjurador. A Presa Jurada também pode ser retirada em Usos na Ficha vinculada.
- **Vínculo de ficha** com abas Personagens, NPCs e Monstros. A classificação vem dos dados da Ficha e do Bestiário.
- **Iniciativa** (extensão própria): cada um rola o seu dado e digita o total (o bônus fica anotado), ordem, vez, rodadas que contam as durações, retratos (animados também), janela que fica aberta, "Sua vez!" sobre o token.
- **Ficha do app**: trazer o personagem do app pelo código/link de compartilhar ou pelo .json; com a conta do app, PV, PM, condições e contadores sincronizam nos dois sentidos. Exportar o token em .json.
  O GM e quem vinculou podem usar **Sincronizar agora**. A pessoa que vinculou precisa estar conectada na sala. Para ativar o tempo real numa sessão antiga, saia e entre novamente na extensão.
  - Selecione **Monstros** para importar cópias criadas no Mestre ou **Personagens** para fichas e NPCs do app Ficha. A separação vale para conta, código e arquivo.
- **Mestre e permissões**: o mestre edita tudo e escolhe quem edita cada personagem; o que os jogadores veem (barras e números, só %, só a barra, nada) por sala e por token; tokens escondidos e sob a névoa não revelam nada.
- **Desempenho**: três qualidades (Alta, Equilibrado, Desempenho) e cada efeito liga/desliga em Ajustes, só no aparelho de cada pessoa.

## Hospedar a sua cópia (grátis)
1. Faça um fork deste repositório no GitHub.
2. Troque `almasimpurasofc.github.io/Almas-Impuras-Owlbear` pelo endereço do seu site nos dois `public/manifest*.json` e em `SITE` (`src/comum.js`).
3. Em **Settings › Pages › Source**, escolha **GitHub Actions**: o `.github/workflows/pages.yml` monta e publica o `dist/` a cada push no `main`.
4. Instale na sala pelo seu `https://<usuário>.github.io/<repositório>/manifest.json`.

## Modificadores temporários

Use **±** no token para aplicar bônus e penalidades, escolher a duração e controlar as animações. Veja o [guia de uso e testes](docs/MODIFICADORES.md) para conferir a sincronização e as habilidades automatizadas.

## Atualizar
1. Suba a versão em `src/comum.js` (`VERSAO`), `public/manifest.json`, `public/manifest-iniciativa.json`, `public/manifest-auras.json` (campo `version` e os `?v=`) e `package.json`.
2. Anote em `MUDANCAS.md` e faça o push no `main`. Em uns minutos o site novo está no ar; quem está na sala recarrega a página para pegar.

## Desenvolvimento
```
npm install
npm run dev      # servidor local (no Owlbear: Adicionar extensão com http://localhost:5173/manifest.json)
npm run build    # gera dist/
npm run teste    # gera teste-dist/ com a mesa de teste (teste/mesa.html?papel=GM|PLAYER), que imita o Owlbear
npm run e2e      # monta a mesa de teste e roda os testes automáticos (precisa do Playwright)
npm run docs     # gera docs/BIBLIOTECA.md (condições, ações, áreas, efeitos, elementos)
```
- `docs/BIBLIOTECA.md`: biblioteca de efeitos e símbolos.
- `docs/EXPANDIR.md`: como acrescentar condições, magias com área, efeitos, elementos e páginas.
- `CLAUDE.md`: organização do código; `MUDANCAS.md`: histórico.
- Assets: `public/cond/` (condições), `public/acao/` (ações, formas, iniciativa), `public/fontes/` (Marcellus e Montserrat), `public/icone.svg` e `public/logo.webp`.
