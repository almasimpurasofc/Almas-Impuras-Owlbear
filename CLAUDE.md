# Almas Impuras · Owlbear (extensão)

Extensão do Owlbear Rodeo para Almas Impuras RPG. Responder em português. Mesmas regras do dono do APP:
antes de mudar algo já definido (visual, comportamento, efeitos), perguntar; corrigir bug não é tirar coisas.
Livro mais atualizado: repositório `almasimpurasofc/Almas-Impuras-Livro` (branch `claude/upbeat-sagan-3n26cz`, `diagramacao/fonte/AIMP_2e.docx`). Usar só regras e nomes do livro.
Visual da interface (0.36.0): o tema Retrato do aplicativo (`almasimpurasofc/Almas-Impuras-APP`, `src/retrato.css`): quase preto, títulos Cinzel em marfim (`--tit`), números em ouro, ação principal carmesim (`--carm`), escolhido = pílula marfim, magias com brilho e runa do elemento (`runa()`), PV e PM em orbes só de CSS (o líquido é `.mi` girado; não animar sozinho). Use as variáveis do `:root` de `src/estilo.css`; `auras.html` e `conjurar.html` têm estilo próprio com as mesmas cores.

## Estrutura
- Visibilidade (`vis`, regra da sala): 'tudo' | 'pct' | 'barra' (0.7.1, sem números) | 'nada'.
- `public/manifest.json`: URLs absolutas do GitHub Pages (`https://almasimpurasofc.github.io/Almas-Impuras-Owlbear/`). Subir `version` a cada publicação (e `VERSAO` em `src/comum.js`).
- `fundo.html` → `src/fundo.js`: página de fundo (roda para cada pessoa). Desenha as barras como itens **locais** (`OBR.scene.local`) presos ao token (`attachedTo`, camada ATTACHMENT, abaixo da névoa), cria os menus de contexto. Reconcilia por assinatura (só muda o que mudou), anima com `updateItems(..., fastUpdate)`.
- `src/geometria.js`: anéis (Path com LINE), `trecho` (esq = PV, enche de baixo para cima; dir = PM), `geoToken` (centro e raio a partir de image/grid/scale e o dpi da cena).
- `src/painel.js`: painel do personagem (`criaPainel(el,{modo})`): `menu` = `painel.html` no menu do token (blocos em 2 colunas PV/PM/CA/PV temp./barras/contadores/⚙ Mais; altura do menu = `alturaMenu`, medida na mesa de teste: mudou o layout, meça de novo); `av` = `painel.html?av=<token>` aberto pelo ⚙ com `OBR.modal` (barras e contadores, mana, mestre, histórico); `cheio` = popover (`index.html` → `src/principal.js`, abas Personagem/Ajustes/Mestre/Sobre).
- Etapa 2 (0.2.0): `src/condicoes.js` (CONDICOES do livro: Agarrado, Caído, Cego, Contido com regra; as citadas sem regra; ícones `public/cond/`, GERADOS no APP desde a 0.45.0), `src/acoes.js` (vínculos antigos), `src/combate.js` (`planejaCond`, `planejaVinculos`). Números flutuantes em `fundo.js` (`flutua`, `aviso`; canal `AVISO` para CRÍTICO!/RESISTIU!/IMUNE!/ESQUIVOU!).
- Etapa 3 (0.3.0): `src/areas.js` (FORMAS, MAGIAS do livro com área, `contorno`, `planejaAreas`: camada DRAWING) e `src/ferramenta-areas.js` (ferramenta Áreas de magia, um modo por forma; magia escolhida na aba Magias em `localStorage['ai-obr:area']`). Metadata da cena `AREAS` [{id,f,t,x,y,ang,de,n,el,el2,por,t0}]; a prévia (`rasc` em `fundo.js`, ids `P:`) é só local.
- 0.3.1: arraste da ferramenta de áreas usa onToolDown/Move/Up e os eventos de arrastar ligados às mesmas funções (`aperta`/`move`/`solta`); **não usar `preventDrag: {}`** (no Owlbear real bloqueia o arraste). Formas novas `retangulo` (campo `l`), `explosao`, `livre` (`pts`). Opções da próxima área em `localStorage['ai-obr:areaop']` (`opcoes()`: dur pers/temp → `ate`; pres fixa/presa → `pres`,`dx`,`dy` relativos ao centro do conjurador; `man` com `t`,`l`,`ab` cone em graus,`al`). Temporárias saem em 2 min (`TEMPO`; quem pôs ou o mestre apaga, `setInterval` em `fundo.js`) ou em Próxima rodada. Na cena: ⟲ ⟳ (`ang` ±15°) e − ＋ (`t` ±1,5 m). Aros por lado: conjurador dourado, aliado (ficha com `jog`) verde, inimigo vermelho; efeito visual por elemento em `efeitoElemento`.
- Ícones da barra do Owlbear: usar só `path` nos SVG (com `circle` o ícone da Concentração não aparecia) e nunca atributo repetido.
- 0.4.0: áreas viraram **itens da cena** (PATH na camada DRAWING, metadata `AREA` = `br.almasimpuras/area`), selecionáveis/arrastáveis/apagáveis como desenho comum; a metadata `AREAS` da 0.3 é apagada pelo mestre ao abrir. Geometria em quadrados da grade pela regra do 3.5 (`dist35` = maior + ⌊menor/2⌋, `celulas(m)`, `contornoCmd` = contorno da união dos quadrados, evenodd); coordenadas da meta em quadrados relativas à posição do item (sempre num cruzamento): `o` origem, `blk` bloco do conjurador, `box` quadrado/retângulo, `pts` personalizada, `R` quadrados, `mc` m por quadrado. Cone = quarto de círculo (`ab` 90 padrão), de 45 em 45°, sempre com `blk` (conjurador ou o quadrado do início do arraste) e origem `saida` (meio do lado; canto na diagonal), reta = um quadrado por passo (`W` largura), círculo/explosão a partir de cruzamento, emanação em volta do bloco. Emanação e "presa" usam `attachedTo` do conjurador. `fundo.js` › `corrigeAreas`: item girado/esticado/fora do cruzamento volta para a grade (`ajustaArea`, quem pôs ou o mestre). Prévia local própria em `ferramenta-areas.js` (`previa`, ids `…/pv:a|t|l`, fila e só atualiza quando os quadrados ou o rótulo mudam); sem balões. Aros por lado em `planejaAreas` (ids `Z>token`). Rótulos fixos e efeitos por elemento no mapa saíram (desempenho).
- Metadata da cena: `VINC` [{id,tipo,de,para,por}] (agarrão/concentração, até desfazer ou Mestre › Encerrar combate). Ficha: `cond:[{id,r rodadas,v valor,o origem,s só mestre}]`.
- Selos no token (`fundo.js`, `C.selos`): CA num escudo no vão de baixo e contadores com `tk` em círculos no vão de cima; só com visão 'tudo'.
- `src/comum.js`: chaves, ficha padrão, regras da sala, ajustes locais, histórico/desfazer, dano/cura.
- Etapa 6: `npm run e2e` (testes, `teste/e2e.cjs`, rodar antes de publicar), `npm run docs` (gera `docs/BIBLIOTECA.md`), `ferramentas/icones.cjs` (PNG das condições), `docs/EXPANDIR.md` (guia de expansão: manter em dia ao mudar a estrutura).
- `teste/obr-falso.js` + `teste/mesa.html`: imitação do SDK e mesa de teste (`npm run teste`, servir `teste-dist/` e abrir `teste/mesa.html?papel=GM|PLAYER`).

## Dados
- Ficha no token: `metadata['br.almasimpuras/ficha'] = {v, pv, pvm, pvt, pm, pmm, ca, rec:[{id,n,v,m,cor,lado:'dir'|'esq'}], cont:[{id,n,v,cor,tk}], mana:[], jog:[ids], vis:''|'tudo'|'pct'|'nada', hist:[{t,u,txt,m:[[campo,de,para]]}] (15)}`.
- Sala: `metadata['br.almasimpuras/sala'] = {jogador, npc}` ('tudo' | 'pct' | 'nada'). Token "de jogador" = tem alguém em `jog`.
- Ajustes da pessoa: `localStorage['ai-obr:cfg']` (qual, mostra, esp, dist, arco, opac, texto, cores). O fundo ouve o evento `storage`.
- Itens locais das barras: `metadata['br.almasimpuras/barra'] = {tok}`; ids `<token>:<pv|pm|pvt|r<id>>:<f barra com trilho e rastro|n número>`.
- Editar: mestre, quem está em `jog` ou quem criou o token. Dano gasta primeiro o PV temporário (como no app).

## Etapas
- 0.5.0 (Etapa 4): `src/aura.js` (Surto Elemental: `AURA_SKSL`, `AURA_EL` id/cores por mana, `planejaAura` tipo `aura` = buildEffect STANDALONE com uniformes, id `tok:aura`; desempenho = `tok:aurap` PATH; `animaAura` em `fundo.js` mexe no uniforme `ativ` ao entrar/sair, `saindo`), `src/efeitos.js` (`EFX_SKSL` com `k` 0..8, `BIBLIOTECA`, `planejaEfx` ids `tok:fx:<id>`, instantâneos por broadcast `EFX` → `tocaEfx` em `fundo.js`, item local sem TAG). Shader: `uniform float time; uniform vec2 size;` (do Owlbear) e `half4 main(float2 coord)`, coord 0..size, cor pré-multiplicada. Conferir shaders com canvaskit-wasm (`CK.RuntimeEffect.Make`). No painel, `data-q` é dos botões de quantidade: não reutilizar.
- 0.6.0 (iniciativa, pedido do dono fora das etapas): `src/iniciativa.js` (metadata da cena `INI` = `br.almasimpuras/ini` `{lista:[{id,tok,n,v,b,txt}],rod,vez}`; ordena v desc, bônus, nome; d20 crypto + `f.inib` (Mais › Barras e contadores); `contaRodada` = conta condições, Surto, efeitos e apaga áreas temporárias, usada por Mestre › Próxima rodada e quando a vez volta ao primeiro). Ícone próprio na barra de cima (0.7.1): segunda extensão `public/manifest-iniciativa.json` cuja ação é `iniciativa.html?acao=1` (`criaIniciativa(el,{acao})`); subir a versão nela também. Desde a 0.7.2 só a extensão Iniciativa mostra a iniciativa: sua página de fundo `iniciativa-fundo.html` (`src/iniciativa-fundo.js`) cria o menu do token e o rótulo da vez; o principal não importa nada de `iniciativa.js` além de `contaRodada`, menu do token "Entrar ou sair da iniciativa" (`menuIniciativa`, ícone `acao/iniciativa.svg`), "Sua vez!"/"Vez de …" sobre o token em `fundo.js` (id `tok:ini`). Jogador: só tokens visíveis, muda o número e passa a vez só dos seus; mestre tudo. Encerrar combate limpa `INI`. Na mesa de teste, `setMetadata` com `undefined` apaga a chave (como no Owlbear).
- 0.6.1: seções do painel lembram aberto/fechado (`localStorage['ai-obr:abertos']`); áreas têm de novo nome, contagem e enfeite do elemento por quadrado (`MOTIVO`, `enfeiteArea`), exceto na qualidade desempenho.
- 0.7.0 (Etapa 5): `src/app-ficha.js` (ler código/link/.json do app, `paraToken`, `doToken`, `assinatura`, conta Firebase REST `entra`/`leConta`/`gravaConta`, chave `FB` do projeto do app), `src/sinc.js` (fundo: `olha(tokens)` no reconcilia, `puxa` a cada 20 s ou no evento `storage` `ai-obr:puxa`), `app.html` → `src/app-pagina.js` (janela Ficha do app). Ficha: `f.app`, `f.semPv`. Só sincroniza quem entrou na mesma conta (`f.app.uid`).
- 0.7.3: números de PV/PM na cor da barra clareada (`tinta` em `fundo.js`); `src/ferida.js` (efeito de ferimento: `nivelFerida` 1 ≤50%, 2 ≤25%, 3 PV 0/Morrendo; `FERIDA_SKSL`, tipo `aura` com `sksl:'ferida'`, id `tok:ferida`; desempenho `tok:ferp`; `C.ferida` em Ajustes).
- 0.7.4: pouca mana (`MANA_SKSL`, `planejaMana`, id `tok:mana`: ≤25% faíscas, 0 aro falhando); salvaguardas contra a morte `f.morte = {s,f}` (`naMorte` em `comum.js`, `rolaMorte`/`planejaMorte` em `ferida.js`, ids `tok:mt:*`; painel `morte()`, `data-mt`, `data-a="rolamorte"`; curar zera). Não reutilizar `data-mt`.
- 0.7.5: `src/divina.js` (habilidades divinas do Paladino, `TIPOS_DV` ids `dv-*`, `DIVINA_SKSL`; `shaderDe` em `efeitos.js`); `AURA_SKSL` com `padrao(e, p, r, a, u, t)` novo por elemento (`anelR` = ruído sem emenda); "vez" da iniciativa = placa PATH `…/ini-vez:p` + texto `…/ini-vez`.
- 0.7.6: CA escondida (`veCa` em `comum.js`; `sala.caJog`/`caNpc`; `f.caV`; `data-cav` no painel); `FERIDA_SKSL`/`MANA_SKSL` refeitos (arranhões `corte`, `mancha`, gotas que caem, almas; cacos e faíscas da mana).
- 0.7.7: `src/rolar.js`; `f.conc`/`f.concB` (concentração, `posDano`/`concLinha`/`fimConc` no painel); `comecaTurno` e `contaRodada(fora)` em `iniciativa.js`; `f.app.tot` vem do APP 0.9.4 (`S.tot`). Atributos `data-rs`, `data-rat`, `data-rdn`, `data-concb`: não reutilizar.
- 0.7.8: `src/habilidades.js` (`HABS`: usos de habilidades de classe e talentos). Barras em `f.rec` com `hab` (id), máximo pelo nível (`niveis`: `f.app.cls` ou `f.clsM`) e mods (`f.app.tot.md`); `mAuto:false` quando o máximo é editado à mão. `sincHab` em `paraToken` e no `desenha` do painel (adiado com setTimeout). `f.habOn` (segredos/talentos ligados à mão), `f.habCfg = {dv, kata, perf}`. Efeitos contínuos das habilidades têm `hab`. Barra que baixa → `gastos` em `fundo.js` toca o efeito em cada aparelho (sem broadcast); liga/desliga manda `EFX`. Sem rolagens nas habilidades (pedido do dono: testes na mesa ou pelo Dice+); armas saíram do menu (só salvaguardas). Atributos `data-hu`, `data-hres`, `data-desc`, `data-hon`, `data-hoff`, `data-hcfg`, `data-clsm`: não reutilizar.
- 0.9.0: habilidades só com `f.app.cls` (sem `f.clsM`); `doPers` com `NV_MIN`; painel começa com os tópicos fechados (`criaPainel(el, {modo, sec})`, sem localStorage).
- 0.9.1: só Descanso (sem Descanso Longo); `f.app.dv` do APP 0.9.5 (`divPossiveis`, `magDiv`); contadores do app com `hab` mandam no máximo (`mAuto:false`).
- 0.9.2: barras/contadores do app com `cor` e `ap:1` (o que some do app sai do token).
1 Essencial (feita) · 2 Combate (condições, indicadores flutuantes) · 3 Magias (áreas) · 4 Efeitos (Surto Elemental, auras com `buildEffect`/SkSL) · 5 Integração com o app · 6 Finalização.

- 0.9.3 — A grade .ini-l usa minmax(0, 1fr) para nomes longos não empurrarem a iniciativa para fora. O retrato editável reutiliza data-ia="tira". Preserve a verificação pode(e) e o teste de toque em teste/e2e.cjs.

- 0.9.5 — Ferramenta Alvos removida a pedido do dono. C.alvos controla apenas a exibição dos vínculos antigos. Manter Áreas de magia independente.

- 0.9.6 — Transformação em token grava app.monstro a partir de mestre.modelo. Não filtrar por npc isoladamente. A tela app-pagina.js filtra só a importação, mantendo sincronização por fid.

- 0.35.0 — Iniciativa compartilhada com o app: `src/iniciativa-app.js` (publica `resumo` em `users/{uid}/fichaWall/combate`, atende `combateCmd`) e `operaIni` em `src/iniciativa.js` (única porta para mudar a ordem, com permissões). Do outro lado, `src/combate.js` do APP: mudar os dois juntos.
- 0.39.0 — quantidade, Dano, Cura, ±PM e ±Uso da besta saíram do painel a pedido do dono (não recriar): PV, PM e PV temp. se mudam tocando no número (`-5`, `+3` ou o valor). Um `-5` no PV não gasta o PV temp.
- 0.37.0 — `src/turno.js` (painel do turno, popover da extensão Iniciativa), `src/encontros.js` (encontros prontos, aba Mestre), `src/rapida.js` (`f.rap`, barra rápida no menu; passar as linhas a `alturaMenu`), `src/ponto.js` (marcar ponto, nada fica na cena). Testes `teste/encontros.mjs` e `teste/combate.cjs`.
- 0.38.0 — o painel do turno se arrasta: lugar em `ai-obr:turno-pos` (`cantoTurno`/`daTelaTurno` em `src/iniciativa.js`); `iniciativa-fundo.js` fecha e abre de novo no lugar gravado; guia transparente = `turno.html?guia=1`. Página transparente precisa de `html` sem fundo e sem `color-scheme`.
- 0.34.2 — Nada é rolado na extensão (pedido do dono): dados, CD, bônus e iniciativa são só anotação ou digitados. Não criar botão nem sorteio de dado. Segredo Viscoso é o nome certo (`nomeAtualDe` lê o antigo).
- 0.41.0 — Efeito criado na extensão é de um personagem: `p.de` (`donoDe`/`ehDele` em `src/criados.js`); no painel usar `meus(f)`, `favsDe(f)` e `cartoesCriados(f)`, nunca `presets()`/`favs()` direto na tela. Sem `de` = antigo, aparece em todos até o jogador fixar.
- 0.34.0 — Efeitos criados em criaturas e áreas: `src/tipos-criados.js` (lista), `src/vfx-criados.js` (shaders, `roteiro`, sem o SDK), `src/efeitos-criados.js` (mesa), mira em `conjurar.js` (`s.criado`), alvos por `beneficiarios.js`. Testar com `npm run teste` e `node teste/criados-mira.cjs`; ao mudar desenho, gerar a prévia no APP
- 0.33.0 — Efeitos criados unificados em `src/criados.js` (formato igual ao `S.efc` do APP 0.20.0, `f.app.efc`); aura dos efeitos em `temporarios[].aura`, desenhada pelo fundo principal com `src/aura-desenho.js`. Extensão Ficha: `manifest-ficha.json`, `ficha.html`, `src/ficha-ver.js` (só leitura). Atributos `data-ce-*`, `data-efa`, `data-fv-*`: não reutilizar. Subir a versão também em `manifest-ficha.json`. Rodar `node teste/criados.mjs`.

## Registro
Ao terminar qualquer mudança, acrescente uma entrada em `MUDANCAS.md` (data, branch, o que mudou, pendências).

- 0.9.7 — Recursos com hab são saldos internos dos botões. Não desenhar como barras, não associar pelo nome. Total editado na extensão usa mf:1 da Ficha. Rodar também node teste/usos.mjs.

- 0.9.8 — Use durDe para a próxima ativação e durAuto para o valor calculado. Não grave o automático em surtoR/habDur. Preserve o uso do Surto por usaHab quando houver a classe Elementar. Consulte MUDANCAS.md antes de alterar a integração com mf da Ficha.
- 0.9.9 — src/sinc.js substitui o ciclo de 20 s por onSnapshot e fallback de 10 s. Ver podeVincular em comum.js, app.por, SINC e os casos em teste/e2e.cjs. Manter a identidade de quem vinculou ao atualizar.
- 0.10.0 — regua.js mede em metros entre blocos da grade, voo.js desenha a placa e asas locais. No token alturaQ é em casas, asasR em rodadas e vooEstilo é o efeito manual. A habilidade asas-demoniacas é racial e só a mesa guarda seu uso. Ver MUDANCAS.md antes de alterar a sincronização.
- 0.10.1 — src/regua.js usa coordenadas contínuas para o desenho e casas para calcular os metros. Remover ao soltar, sem temporizador.
- 0.10.2 — O segundo modo da régua usa interação temporária do SDK e grava só a posição ao soltar. Ver MUDANCAS.md.

- 0.11.0 — Antes de alterar o fluxo de conjuração, ler MUDANCAS.md. A fonte é o PDF Alta Qualidade e o contrato da Ficha 0.10.0. Regerar a biblioteca e executar os três testes documentados.

- 0.11.1 — A seleção de magias e habilidades tem ferramenta temporária própria e lista no painel. Não depende da ferramenta de áreas. Conferir vePm para novas representações de mana. Ver MUDANCAS.md e teste/e2e.cjs.

- 0.11.2 — ver MUDANCAS.md. Pousar só zera altitude. Asas raciais obrigatórias por dez rodadas. Respeitar morteNpc e separar prévia local de área da movimentação após confirmar. Poeira de Fissura por célula.

- 0.11.3 — Ficha 0.10.4. Ver MUDANCAS.md e src/escolhas.js. Manter focosCaca independente de foco, dobras independente da quantidade de dados, segredosGaia ausente compatível com escolha manual e marciais separado dos talentos comuns na origem. Validar também na confirmação da mira. Rodar teste/usos.mjs e npm run e2e.

- 0.11.4 — Limites por habilidade em src/limites.js. A mira é comum ao mapa e à lista. Manter a validação antes de confirmar, a origem dos modificadores em mods(f) e a distinção entre criaturas dentro da área e selecionadas. Ver MUDANCAS.md.

- 0.13.0 — Condições de área e custo da régua usam terreno.js. Não persistir Cego automático na ficha. Ver teste/terreno.mjs.

- 0.13.0 — Consultar docs/DIRECAO-VFX.md e MUDANCAS.md. Aguardar o teste do autor em Ar antes de implementar Água. Preservar engrenagem, opções, tempo de vida e custo local de cada lançamento. Testar limites com node teste/vfx.mjs.
- 0.13.1 — Otimização de Ar. Manter janelaAr sincronizada com os tempos dos shaders e reutilizar itens locais em lote. Não buscar o shader a cada quadro. Testar com node teste/vfx.mjs. Aguardar teste do desempenho pelo autor antes de iniciar Água.
- 0.13.2 — Ar aprovado pelo autor. Correção das barras antes da etapa de Água. Executar node teste/barras.mjs ao tocar na geometria, preservar o agrupamento das atualizações e o histórico. Consultar e atualizar docs/PROGRESSO-VFX.md e MUDANCAS.md para continuar.
- 0.14.0 — Água 05–15 implementada. Ler docs/PROGRESSO-VFX.md antes de continuar, aguardar o teste do autor para Terra e registrar sempre a retomada. Executar node teste/agua.mjs para gatilhos e trajetórias.
- 0.17.0 — Modificadores em src/vfx-modificadores.js. Guardar apenas escolhas no token. Os indicadores dependem dos valores de cada fonte, mesmo com a animação desligada. Cura e Barreira compartilham a superfície. Manter a Barreira sem ícone e as três marcas sem haste. Rodar node teste/mod-visuais.mjs e node teste/custo.mjs. Ver docs/MODIFICADORES.md e MUDANCAS.md.
- 0.17.1 — Ordem das seções em avancado() de src/painel.js. Manter os IDs e as permissões. Vínculos só aparece quando há vínculo. A prévia de Água em docs/PROGRESSO-VFX.md usa os efeitos da 0.14.0. Aguardar o retorno do autor sobre Água.
- 0.18.0 — Terra 16–23 implementada. Ver docs/PROGRESSO-VFX.md e MUDANCAS.md. Aguardar a avaliação de Terra antes de iniciar Fogo. Preservar a identificação e o saldo das lâminas, a ativação pela ficha nos efeitos sustentados e a trajetória por célula da Fissura. Testar com node teste/terra.mjs e npm run e2e.
- 0.21.3 — Ajudante de Terra exige um token com PV. Conferir src/ajudante.js, src/fundo.js, teste/terra.mjs e teste/e2e.cjs. Lanças usa reproduzirLote em src/vfx.js. Rodar também node teste/vfx.mjs. Aguardar avaliação antes de Fogo.
- 0.22.0 — Fogo 24–27 implementado em src/vfx-fogo.js. Testar com node teste/fogo.mjs e npm run e2e. Aguardar avaliação de Fogo antes de Eletricidade. Em Trevas, diferenciar os movimentos e a potência dos graus I e II de Palma de Thenebris, Redirecionar Ataque e Taqat Thenebris. Ver docs/DIRECAO-VFX.md e docs/PROGRESSO-VFX.md.
- 0.22.2 — O autor pediu preservar o visual da 0.22.0 em Lanças de Terra e Fogo. A 0.22.1 foi desfeita. Pedidos de desempenho não autorizam redesenhar efeitos, reduzir partículas, mudar tempos ou forçar qualidade pelo toque. Consultar o autor antes de qualquer mudança perceptível. Ver docs/PROGRESSO-VFX.md e MUDANCAS.md. Aguardar avaliação antes de Eletricidade.

- 0.24.0 — Codex. Ler docs/PROGRESSO-VFX.md antes de continuar com Trevas 30. Fogo e Lanças conservam o desenho restaurado. Testar resposta tardia em teste/vfx.mjs. Lufada usa duas casas de largura na mira e no desenho, Fissura II tem ramos próprios, Envolver Elemento e Eletricidade ficam em src/vfx-armas.js. Golpe Veloz é sustentado por efx, com acerto resolvido na mesa. Nenhum quadro novo é enviado pela rede. Ver também teste/animacoes.mjs e teste/e2e.cjs.

- 0.25.0 — Codex. Trevas 30–50 e Prancha Telúrica implementadas. Ler docs/PROGRESSO-VFX.md e aguardar a avaliação do autor antes de Luz 51. Preservar os três pares de graus e a prancha solta da 0.24.5. Mãos Flamejantes tem um pulso de reserva em src/vfx.js e src/pulso-vfx.js. Manter o desenho original. Testar teste/vfx.mjs, teste/fogo.mjs, teste/animacoes.mjs, teste/prancha.mjs e npm run e2e.
- 0.26.0 — Codex. Luz 51–53, continuidade e custo de desenho. Ler docs/PROGRESSO-VFX.md e aguardar a avaliação antes de Invocar Espírito da Natureza I (54). Preservar a confirmação da camada ativa antes de excluir o último quadro. Testar teste/vfx.mjs, teste/animacoes.mjs e npm run e2e. Não confundir tempo de CPU do Skia com FPS do celular.
- 0.27.0 — Codex. Invocar Espírito da Natureza I (54) fecha a lista de VFX aprovada. Ver src/vfx-natureza.js e docs/PROGRESSO-VFX.md. Preservar as cinco combinações, a casa fixa e a passagem para o desenho contínuo. Testar node teste/animacoes.mjs e npm run e2e. Aguardar a avaliação do autor. Criação permanece reservada.
- 0.28.0 (Auras, pedido do autor): terceira extensão `public/manifest-auras.json` (botão na barra do canto superior esquerdo; subir a versão nela também). Popover `auras.html` (`src/auras-painel.js`: alvo = seleção, 13 efeitos em `EFEITOS` de `src/auras.js`, círculo/quadrado, alcance em casas a partir da borda do token, prévia WebGL com o mesmo shader). Estado na metadata do token `br.almasimpuras/aura` `{e,f,n,por,at}` (salvo na cena). Fundo `auras-fundo.html` (`src/auras-fundo.js`, `criaDesenhista`): efeito SkSL local `AURA_SKSL` preso ao token (attachedTo), camada DRAWING, `disableHit`, só refaz quando a aura ou o tamanho mudam. Centro 0,15–0,28 de opacidade, borda nítida. Testes `teste/auras.mjs` e bloco Auras no `e2e.cjs`.
- 0.29.0 — Codex. A etapa 54 agora aceita casa livre ou miniatura editável. Ler src/espirito.js e docs/PROGRESSO-VFX.md. Preservar a ficha original, o ID de vínculo, a aura local do retrato e a compatibilidade das conjurações antigas. Conferir teste/espirito.mjs, teste/animacoes.mjs, teste/auras.mjs e npm run e2e. Atualizar os três manifestos em cada publicação.
- 0.30.0 · Codex · Samurai da página 61 do PDF Alta Qualidade anexado em 19/12/2026. A Ficha 0.17.0.1 já publicou as escolhas. Manter os identificadores ketto, kamae e posturasSamurai. Ler src/samurai.js, src/duelos.js, docs/PROGRESSO-VFX.md e teste/samurai.mjs. O dano de aliado é informado pelo jogador. Não inferir a autoria pela variação de PV.
- 0.31.0 · Codex. Ler docs/PROGRESSO-VFX.md e teste/classes.mjs. Kiai acompanha a Ficha 0.17.0.2 mantendo o ID kiai. Habilidades em src/vfx-classes.js, auras e Surto em src/vfx-bordas.js. Preservar as duas ordens de índices dos elementos e os vínculos antigos.

- 0.32.0 · Codex. Ler src/barras.js, src/fundo.js e teste/carga.cjs. O shader recebe quatro parâmetros vetoriais. A animação da fração usa um só relógio e a pulsação usa time do Owlbear. Nunca reutilizar objetos de parâmetros que mover() precisa editar. Leia docs/EXPANDIR.md.

### 0.32.1 · Teclado do celular
Nos campos ajustáveis preservar `enterkeyhint="done"` e o teclado de texto para digitar sinais. Em `src/ajuste.js` Enter e beforeinput causam blur. Gravar só no focusout, senão os teclados que emitem os dois eventos podem duplicar o ajuste. Teste manual no menu do token com PV −3, PM +2, Enter e depois reabrir.

### 0.32.2 · Auras
O alcance das auras é sempre 1,5 m por casa, qualquer que seja a unidade nativa da sala. Preservar o campo n em casas, inclusive meias casas personalizadas. Não converter de novo o valor de auras salvas.

### 0.32.3 · Otimização e Palma de Thenebris II
Ler auditoria/0.32.2/PALMA-II.md antes de alterar o efeito. O simulador mede notificações locais. O ensaio separado do Skia usa CPU. Preservar os parâmetros de desenho e a sincronização descrita em MUDANCAS.md.

### Histórico · 0.32.4 revertida em 2026-12-20
Em `src/fundo.js`, o Owlbear já transporta anexos pela posição. A assinatura das auras presas ao token usa a posição relativa ao portador. Preserve o cálculo da posição absoluta no construtor, a mira, a exceção do Surto e as áreas fixas. Valide com `npm run teste && node teste/movimento.cjs` e `npm run e2e`. Em testes que arrastam o token, use `window.__obr.moverToken(token, pos)` antes de emitir a mudança de itens.

### Versão ativa · retorno à 0.32.3
A orientação de arraste da entrada anterior foi revertida junto com a 0.32.4. O teste movimento.cjs e o auxiliar moverToken pertencem somente à versão revertida. O simulador não reproduziu a piora informada pelo autor na mesa real.

### Barras de PV, PM e recursos · 2026-12-20
Após `npm run teste`, executar `node teste/transicao.cjs`. Validar o último quadro em envio normal e confirmar a transição somente depois de concluir a chamada ao SDK. Se falhar, repetir apenas o desenho local, nunca o comando que mudou a ficha. O retorno de um quadro anterior não deve encerrar a animação atual.

### 0.32.5 · Barras do token · Codex · 2026-12-20
Base em 0.32.3, sem o ajuste de movimento da 0.32.4. Conferir também o caso da Cabaça em `teste/transicao.cjs`. Para PV, PM, PV temporários e recursos, `conferirBarras` lê por ID apenas o lote finalizado, uma vez. Uma resposta atrasada perde validade quando muda o desenho registrado ou há outra animação. Manter essa leitura fora do relógio de animação, sem varrer a cena e sem repetir comandos. Em testes de repouso, distinguir os números flutuantes dos arcos.

### Editor de efeitos e modelos de modificador · Codex · 2026-12-20
Em `src/painel.js`, preservar o nó `.efp` ao redesenhar a mesma ficha. O rascunho pertence ao painel, nunca ao token ou à conta. O cartão salvo em Criados por mim pode ter `mod` (campo, valor, duração original, animação e elemento). Aplicar por `aplicarModelo` em `src/painel-modificadores.js`, sem enviar também o evento visual genérico. O fluxo antigo dos cartões sem `mod` continua válido. Verificar `node teste/modificadores.mjs` e `npm run e2e` com alteração do token e de participantes durante a edição.

### Lufada de Vento · Codex · 2026-12-20
Em `src/animacoes.js`, três véus com filetes em curvas cúbicas fazem a conjuração. Em `src/vfx-ar.js`, o shader `vento` continua o fluxo entre casas por eixo e deslocamento. Evitar terminações arredondadas ou pontos nas correntes. Rodar `node teste/animacoes.mjs` para conferir as oito direções.

### 0.32.6 · Codex · 2026-12-20
Publicação conjunta das duas entradas anteriores. Para restaurar a versão anterior consultar a referência de backup em MUDANCAS.md.

### 0.35.1 · repouso do mapa
Só declarar `uniform float time` em efeito que realmente se move. Barra sem pulsação = `BARRA_PARADA_SKSL` (`skslBarra` em `src/barras.js`), com os mesmos pixels. Mexer nas duas pelo mesmo `programa(pulsa)`.

0.41.2: os mesmos vidros no menu do token (`.bl.pv`, `.bl.pm`); ativar ficha usa `fichaNova(papel, id)`, nunca `FICHA_PADRAO()` direto.
0.41.1: `src/orbes.js` = orbes de vidro da janela Ficha, cópia adaptada de `src/orbes.js` do APP (mudou lá, mudar aqui); `monta(caixa, id)` depois de cada redesenho. Teste `teste/orbes.cjs`. `src/textos.js` = `blocos` do APP; na janela Ficha, `texto(k, nome, f)` mostra diagramado e a pena abre o campo (`edt`; com ele aberto, `desenha` só refaz os números). Teste `teste/textos.cjs`.
0.42.0: magia em lista usa `simbolo()` de `src/simbolo.js` (ícone em `public/magias`, gerado no APP), nunca `runa()` direto. Teste `teste/icones-magias.cjs`.
0.43.0: habilidades e efeitos criados também têm ícone (`public/habilidades`, `public/efeitos`, `src/habilidades-ico.js`, gerados no APP). Efeito criado usa `simbolo(n, el, caminhoEf(p, mana))`; campo `ic` sempre por `icBom`. A conta do ícone automático é a mesma do `src/habilidades.js` do APP: mudar nos dois.
0.44.0: ícones de `public/magias`, `public/habilidades` e `public/efeitos` refeitos em emblema entalhado, GERADOS no APP (`ferramentas/emblemas/`); mesmos ids. Não editar aqui.
0.45.0: `src/ativos.js` = tudo o que está valendo no personagem (`ativos(f)`), a faixa do menu do token (`htmlFaixa`, cartão `.at-p`, bandeja `.at-m`), a grade de condições (`gradeCond`) e o movimento (`foto`/`move`: curto, sem laço). Coisa nova que dura no token entra em `ativos()` e na conta de `alturaMenu` (`comum.js`). Ícone de efeito em curso sempre por `camEfx(e, mana)`. Condição nova: desenho em `ferramentas/emblemas/condicoes.py` do APP + `CONDICOES` com `tom`. Teste `teste/ativos.cjs` (confere também a altura do menu).
