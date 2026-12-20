# Como expandir a extensão

Guia para acrescentar coisas novas sem quebrar o que existe. Antes de publicar: `npm run e2e` (testes), `npm run docs` (biblioteca) e suba a versão (veja o README).
Nomes e regras vêm do livro *Almas Impuras 2e*: não invente mecânica nova.

## Onde fica cada coisa
| Arquivo | O quê |
|---|---|
| `src/comum.js` | chaves de metadata, ficha padrão (`FICHA_PADRAO`), elementos (`ELEMENTOS`), ajustes do aparelho (`CFG_PADRAO`), visibilidade (`visao`), permissão (`podeEditar`), histórico |
| `src/fundo.js` | página de fundo: desenha tudo no mapa como itens **locais** (cada pessoa desenha o seu), menus do token, animações |
| `src/ajuste.js` | entrada de valores absolutos e relativos, confirmação pelo teclado ou ao sair do campo |
| `src/regua.js` | medição, movimento e olho da régua. Canal temporário `br.almasimpuras/regua/linha`, um desenho local por conexão |
| `src/painel.js` | painel do personagem (menu do token, popover e janela ⚙) |
| `src/principal.js` | popover do botão da extensão (abas Personagem, Magias, Ajustes, Mestre, Sobre) |
| `src/condicoes.js` | condições do livro |
| `src/acoes.js`, `src/combate.js` | vínculos antigos, ícones das condições no token |
| `src/areas.js`, `src/ferramenta-areas.js` | áreas de magia (geometria da grade, magias com área, ferramenta) |
| `src/aura.js` | Surto Elemental (shader `AURA_SKSL`) |
| `src/efeitos.js` | efeitos de magias/habilidades/talentos (shader `EFX_SKSL`, `BIBLIOTECA`) |
| `src/iniciativa.js`, `src/iniciativa-fundo.js` | extensão Iniciativa (janela e página de fundo) |
| `src/app-ficha.js`, `src/sinc.js`, `src/app-pagina.js` | integração com o app de ficha |
| `teste/obr-falso.js`, `teste/mesa.js` | imitação do SDK do Owlbear e mesa de teste |

## Dados guardados
- Ficha no token: `metadata['br.almasimpuras/ficha']` (veja `FICHA_PADRAO` e `CLAUDE.md`). Campos novos: acrescente em `FICHA_PADRAO` com valor padrão; fichas antigas recebem o padrão ao abrir (`{...FICHA_PADRAO(), ...ficha}`).
- Cena: `…/vinc`, `…/ini`. Sala: `…/sala`. Itens de área: `…/area`.
- Do aparelho: `localStorage` com prefixo `ai-obr:`.
- Toda mudança de ficha passa por `salva(fn, texto)` no painel: entra no histórico (desfazer) e aparece para todos.

## Atualizações frequentes de vida e mana
- Em `src/painel.js`, `atualizarVitais` mantém os campos montados para quem edita. Se criar outro controle que dependa de PV ou PM, atualize-o ali ou peça o desenho completo quando ele mudar.
- Em `src/fundo.js`, inclua na chave de `planeja` qualquer dado novo de que o desenho dependa. Recalcule efeitos que dependam de outros tokens. Trate os planos já assinados como imutáveis.
- Guarde em `desenhos` apenas itens locais da extensão. Use `quadroLocal` para agrupar a animação no toque. Ao editar uma ficha, continue lendo o saldo atual do token compartilhado.
- Para conferir no celular, alterne dano e cura antes do fim da animação, gaste mana, atravesse a metade e o zero, depois recupere. Confira saldo, pulso, números flutuantes, estado de morte e histórico.

## Nova condição
1. Em `src/condicoes.js`, acrescente em `CONDICOES`: `{ id: 'atordoado', n: 'Atordoado', cor: '#…', d: 'regra do livro' }` (`v: true` se tiver valor, como Sangramento).
2. Desenhe `public/cond/<id>.svg` (64×64, mesmo estilo das outras) e gere o PNG: `node ferramentas/icones.cjs <id>`.
3. O app de ficha casa as condições pelo **nome** (`n`): use o mesmo nome do livro/da ficha.

## Nova magia com área
Em `src/areas.js`, acrescente em `MAGIAS`: `{ n: 'Nome do livro', f: 'cone', t: 4.5, el: 'Fogo' }`.
- `f`: `reta`, `cone`, `emanacao`, `circulo`, `quadrado`, `retangulo`, `explosao` (veja `FORMAS`).
- `t`: tamanho em metros (raio, lado ou comprimento); `al`: alcance em metros (opcional); `el`/`el2`: elementos (cor e enfeite).
- Medidas fora do padrão (largura da reta, abertura do cone) entram pelas opções "Medidas à mão" da aba Magias.

## Novo efeito de magia, habilidade ou talento
Em `src/efeitos.js`, acrescente em `BIBLIOTECA`: `L('Nome', 'tipo', 'Elemento', contínuo 0|1, 'Magia' | 'Talento' | nome da classe)`.
- `tipo`: um dos `TIPOS` (`cura`, `escudo`, `forca`, `fraco`, `tele`, `invoca`, `transf`, `impacto`, `arma`). Elemento vazio = a mana do personagem.
- Para uma magia, inclua o custo inteiro `pm` do Grimório na entrada de `BIBLIOTECA`. Os descritores para o Foco ficam em `src/custo.js`. Se o elemento for variável, use a escolha já validada da conjuração. Verifique com `node teste/custo.mjs`. O painel envia apenas o percentual. Valide de novo o custo e o saldo ao atualizar o token em `src/conjurar.js`.
- Um tipo visual novo: acrescente em `TIPOS` com o próximo `k` e o ramo `else if (k < …)` no `EFX_SKSL`.
- Classe nova: acrescente o nome na lista de grupos da seção Efeitos em `src/painel.js`.

## Novo elemento de mana
1. `ELEMENTOS` em `src/comum.js` (nome e cor da barra/área).
2. `AURA_EL` em `src/aura.js` (índice, cor e brilho) e a conversão em `padrao` para o índice visual de `src/vfx-bordas.js`.
3. `MOTIVO` em `src/areas.js` (enfeite da área por quadrado).

## Shaders (SkSL)
- Entram `uniform float time; uniform vec2 size;` (do Owlbear) e `half4 main(float2 coord)`; `coord` vai de 0 a `size`; a cor volta pré-multiplicada (`rgb * a`).
- Confira se compila e como fica fora do Owlbear com o `canvaskit-wasm` (`CanvasKit.RuntimeEffect.Make(sksl)`): a mesa de teste não roda shader (desenha um anel no lugar).
- Cada pessoa escolhe a qualidade: em `desempenho` nada de shader (anel parado ou nada).

## Nova página (janela)
1. Crie `<nome>.html` na raiz e `src/<nome>.js`.
2. Acrescente a entrada em `vite.config.js` (`build.rollupOptions.input`).
3. Abra com `OBR.modal.open({ url: pagina('<nome>.html?...') })` (ou `OBR.popover.open`). `pagina()` põe a marca da montagem no endereço (sem cópia velha no navegador).

## Ícones da barra do Owlbear
SVG só com `path`, sem atributo repetido (com `circle` o ícone pode aparecer vazio no Owlbear).

## Cuidados
- O painel e a iniciativa só redesenham quando o próprio token/lista muda e esperam o campo em edição: mantenha isso ao mexer nos `onChange`.
- No painel, `data-q` é dos botões de quantidade: não reutilize.
- Respeite a visibilidade: nada de token escondido ou sob a névoa para jogador (`visivel`, `visao`).
- Desenhos no mapa são itens locais com `metadata[TAG]` e id estável; o `reconcilia` cria, muda e apaga só o que mudou (assinatura).

### VFX de magias
Consultar [o progresso](PROGRESSO-VFX.md) e [as decisões por magia](DIRECAO-VFX.md) antes de iniciar outro elemento. O repertório em efeitos.js continua identificando cada magia. A seleção de shaders por nome fica em animacoes.js. Os efeitos de Ar e Água usam vfx.js e os respectivos vfx-ar.js e vfx-agua.js. A observação de dano pertence a agua-cena.js. Atualizar os testes de tempo de vida, o simulador e os registros de progresso junto com o código.

Em Trevas, registrar a abertura em `trevas` e usar `mantidos` para gerar também a fase ativa e o encerramento. A geometria em `src/vfx-trevas.js` recebe os pontos da mira e os destinos visíveis do cliente. `vigiarSustentados` em `src/fundo.js` evita reproduzir a abertura novamente ao receber o evento de conjuração. A Prancha Telúrica tem um objeto compartilhado em `src/prancha.js`. Manter os desenhos transitórios em `src/vfx-prancha.js`.

Para Mãos Flamejantes, `reserva` ativa o worker temporário em `src/pulso-vfx.js`. O worker só avisa a fila de reprodução existente. Testar a ausência de rAF e de timers do iframe, a espera por respostas do SDK e o encerramento com `node teste/vfx.mjs`.

A passagem de uma conjuração para uma camada persistente usa o parâmetro opcional `sustentar` em `reproduzirLote`. Só invocar após o término natural. Esperar a montagem da camada antes de apagar a abertura. Em Luz, usar `src/vfx-luz.js` para o núcleo, as duas faixas estreitas de Fado e as marcas em alvos visíveis. Manter a fase de Equinócio enviada pela mesa e os dois tamanhos do efeito retangular. O teste em `teste/e2e.cjs` observa os estados intermediários nos dois clientes.

Para a magia de mana variável 54, `src/vfx-natureza.js` valida a combinação em `opcoes-magia.js` e segue o token em `e.espirito`. A primeira casa de `pontos` ainda atende às cenas da 0.27.0. Cada mana aceita hoje uma única besta. Se o livro passar a permitir a mesma mana para duas bestas, incluir a besta na chave do shader. Manter a montagem pela ficha compartilhada para evitar uma segunda abertura pelo evento.

A partir da 0.29.0, `src/espirito.js` prepara a peça, registra a ficha da besta e conserva a ficha anterior da miniatura fora de `META` durante o efeito. Só o participante que confirma pode criar uma peça. O observador revalida o vínculo antes de restaurar a miniatura ou apagar a peça gerada. O identificador da conjuração precisa coincidir com o da ficha. Preservar os demais metadados, inclusive os da extensão Auras. Cobertura em `teste/espirito.mjs` e `teste/e2e.cjs`.

### Posturas e duelos do Samurai · 0.30.0

A origem das escolhas é a Ficha. A lista em `src/samurai.js` contém os nomes canônicos e `src/escolhas.js` aplica a progressão por nível. `src/app-ficha.js` filtra efeitos ao substituir a ficha ou perder uma escolha. Para um vínculo anterior com o mesmo carimbo de atualização, `src/sinc.js` completa escolhas e contadores ausentes. Mantenha a reserva de escolhas do app ao transmitir apenas saldos em `doToken`.

A entrada e a troca passam por `adotar` sobre a ficha mais recente. A postura é um efeito local à ficha do Samurai. A fonte de PV temporários da Pedra tem id fixo e fica em `temporarios` para aproveitar a contabilidade de gastos. A renovação acontece em `rodar` com `turno=true`. CA e deslocamento são modificadores reversíveis. O valor base sincronizado exclui os ajustes.

Kettō passa pela mira com um alvo diferente do desafiante. Só a ficha do desafiante contém o efeito, inclusive com alvo sem ficha. `reverDuelos` trata o adversário, a iniciativa e o comando do Mestre. A mesa resolve os ataques e informa dano de aliado. Para testar, use `node teste/samurai.mjs`, `node teste/animacoes.mjs` e `npm run e2e`.

## Desenhos de classe e de aura na 0.31.0

Registre o nome completo da habilidade em `src/vfx-classes.js`. Mantenha o identificador da ficha ao alterar a grafia. Confira a geometria da entrada em `janelasClasse` e do efeito em andamento em `persistirClasse`. Para auras, adicione a forma animada em `desenhoBorda`, compartilhada por SkSL e GLSL. Preserve os índices de `EFEITOS` e de `AURA_EL`, que têm ordens distintas. Veja os testes e as prévias em [Progresso dos VFX](PROGRESSO-VFX.md).

## Barras e medições na 0.32.0

A geometria está em src/barras.js. A fração atual, a fração anterior e a intensidade do rastro ficam no último parâmetro, nivel. O escudo usa uma janela própria e o texto da CA ainda é um item TEXT. Os antigos PATH são substituídos ao recarregar. O modo Desempenho usa 280 ms, o Equilibrado 360 ms e o Alto 480 ms. Alterações de visibilidade continuam sendo decididas antes da construção do desenho.

Para reproduzir a medição rode `npm run carga` com Chromium do Playwright ou defina CHROMIUM_PATH. Repita com CPU_RATE=4. O teste desliga a cópia SVG da mesa, observa atualizações de 24 tokens e confere os valores de 18 barras depois de uma alteração simultânea. O volume é a soma dos caracteres JSON dos campos inspecionados. Não mede tráfego de rede nem custo da GPU. [Prévia](barras-032.webp).
