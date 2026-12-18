# Almas Impuras · Owlbear (extensão)

Extensão do Owlbear Rodeo para Almas Impuras RPG. Responder em português. Mesmas regras do dono do APP:
antes de mudar algo já definido (visual, comportamento, efeitos), perguntar; corrigir bug não é tirar coisas.
Livro mais atualizado: repositório `almasimpurasofc/Almas-Impuras-Livro` (branch `claude/upbeat-sagan-3n26cz`, `diagramacao/fonte/AIMP_2e.docx`). Usar só regras e nomes do livro.
Visual: o mesmo do aplicativo (`almasimpurasofc/Almas-Impuras-APP`: carmesim, ouro, Marcellus + Montserrat).

## Estrutura
- Visibilidade (`vis`, regra da sala): 'tudo' | 'pct' | 'barra' (0.7.1, sem números) | 'nada'.
- `public/manifest.json`: URLs absolutas do GitHub Pages (`https://almasimpurasofc.github.io/Almas-Impuras-Owlbear/`). Subir `version` a cada publicação (e `VERSAO` em `src/comum.js`).
- `fundo.html` → `src/fundo.js`: página de fundo (roda para cada pessoa). Desenha as barras como itens **locais** (`OBR.scene.local`) presos ao token (`attachedTo`, camada ATTACHMENT, abaixo da névoa), cria os menus de contexto. Reconcilia por assinatura (só muda o que mudou), anima com `updateItems(..., fastUpdate)`.
- `src/geometria.js`: anéis (Path com LINE), `trecho` (esq = PV, enche de baixo para cima; dir = PM), `geoToken` (centro e raio a partir de image/grid/scale e o dpi da cena).
- `src/painel.js`: painel do personagem (`criaPainel(el,{modo})`): `menu` = `painel.html` no menu do token (blocos em 2 colunas PV/PM/CA/PV temp./barras/contadores/⚙ Mais + ações rápidas; altura do menu = `alturaMenu`, medida na mesa de teste: mudou o layout, meça de novo); `av` = `painel.html?av=<token>` aberto pelo ⚙ com `OBR.modal` (barras e contadores, mana, mestre, histórico); `cheio` = popover (`index.html` → `src/principal.js`, abas Personagem/Ajustes/Mestre/Sobre).
- Etapa 2 (0.2.0): `src/condicoes.js` (CONDICOES do livro: Agarrado, Caído, Cego, Contido com regra; as citadas sem regra; ícones `public/cond/<id>.png`, gerados de `.svg`), `src/acoes.js` (vínculos antigos), `src/combate.js` (`planejaCond`, `planejaVinculos`). Números flutuantes em `fundo.js` (`flutua`, `aviso`; canal `AVISO` para CRÍTICO!/RESISTIU!/IMUNE!/ESQUIVOU!).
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
- Itens locais das barras: `metadata['br.almasimpuras/barra'] = {tok}`; ids `<token>:<pv|pm|pvt|r<id>>:<t trilho|f barra|g fantasma|n número>`.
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
