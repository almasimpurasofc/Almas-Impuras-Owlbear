# Almas Impuras · Owlbear (extensão)

Extensão do Owlbear Rodeo para Almas Impuras RPG. Responder em português. Mesmas regras do dono do APP:
antes de mudar algo já definido (visual, comportamento, efeitos), perguntar; corrigir bug não é tirar coisas.
Livro mais atualizado: repositório `almasimpurasofc/Almas-Impuras-Livro` (branch `claude/upbeat-sagan-3n26cz`, `diagramacao/fonte/AIMP_2e.docx`). Usar só regras e nomes do livro.
Visual: o mesmo do aplicativo (`almasimpurasofc/Almas-Impuras-APP`: carmesim, ouro, Marcellus + Montserrat).

## Estrutura
- `public/manifest.json`: URLs absolutas do GitHub Pages (`https://almasimpurasofc.github.io/Almas-Impuras-Owlbear/`). Subir `version` a cada publicação (e `VERSAO` em `src/comum.js`).
- `fundo.html` → `src/fundo.js`: página de fundo (roda para cada pessoa). Desenha as barras como itens **locais** (`OBR.scene.local`) presos ao token (`attachedTo`, camada ATTACHMENT, abaixo da névoa), cria os menus de contexto. Reconcilia por assinatura (só muda o que mudou), anima com `updateItems(..., fastUpdate)`.
- `src/geometria.js`: anéis (Path com LINE), `trecho` (esq = PV, enche de baixo para cima; dir = PM), `geoToken` (centro e raio a partir de image/grid/scale e o dpi da cena).
- `src/painel.js`: painel do personagem (`criaPainel(el,{modo})`): `menu` = `painel.html` no menu do token (blocos em 2 colunas PV/PM/CA/PV temp./barras/contadores/⚙ Mais + ações rápidas; altura do menu = `alturaMenu`, medida na mesa de teste: mudou o layout, meça de novo); `av` = `painel.html?av=<token>` aberto pelo ⚙ com `OBR.modal` (barras e contadores, mana, mestre, histórico); `cheio` = popover (`index.html` → `src/principal.js`, abas Personagem/Ajustes/Mestre/Sobre).
- Etapa 2 (0.2.0): `src/condicoes.js` (CONDICOES do livro: Agarrado, Caído, Cego, Contido com regra; as citadas sem regra; ícones `public/cond/<id>.png`, gerados de `.svg`), `src/acoes.js` (8 tipos de ação), `src/ferramenta.js` (ferramenta Alvos na barra do Owlbear, um modo por ação), `src/combate.js` (`planejaCond`, `planejaAlvos`: ícones, aro de efeito, miras, linhas, correntes, distância). Números flutuantes em `fundo.js` (`flutua`, `aviso`; canal `AVISO` para CRÍTICO!/RESISTIU!/IMUNE!/ESQUIVOU!).
- Etapa 3 (0.3.0): `src/areas.js` (FORMAS, MAGIAS do livro com área, `contorno`, `planejaAreas`: camada DRAWING) e `src/ferramenta-areas.js` (ferramenta Áreas de magia, um modo por forma; magia escolhida na aba Magias em `localStorage['ai-obr:area']`). Metadata da cena `AREAS` [{id,f,t,x,y,ang,de,n,el,el2,por,t0}]; a prévia (`rasc` em `fundo.js`, ids `P:`) é só local.
- 0.3.1: arraste da ferramenta de áreas usa onToolDown/Move/Up e os eventos de arrastar ligados às mesmas funções (`aperta`/`move`/`solta`); **não usar `preventDrag: {}`** (no Owlbear real bloqueia o arraste). Formas novas `retangulo` (campo `l`), `explosao`, `livre` (`pts`). Opções da próxima área em `localStorage['ai-obr:areaop']` (`opcoes()`: dur pers/temp → `ate`; pres fixa/presa → `pres`,`dx`,`dy` relativos ao centro do conjurador; `man` com `t`,`l`,`ab` cone em graus,`al`). Temporárias saem em 2 min (`TEMPO`; quem pôs ou o mestre apaga, `setInterval` em `fundo.js`) ou em Próxima rodada. Na cena: ⟲ ⟳ (`ang` ±15°) e − ＋ (`t` ±1,5 m). Aros por lado: conjurador dourado, aliado (ficha com `jog`) verde, inimigo vermelho; efeito visual por elemento em `efeitoElemento`.
- Ícones da barra do Owlbear: usar só `path` nos SVG (com `circle` o ícone da Concentração não aparecia) e nunca atributo repetido.
- 0.4.0: áreas viraram **itens da cena** (PATH na camada DRAWING, metadata `AREA` = `br.almasimpuras/area`), selecionáveis/arrastáveis/apagáveis como desenho comum; a metadata `AREAS` da 0.3 é apagada pelo mestre ao abrir. Geometria em quadrados da grade pela regra do 3.5 (`dist35` = maior + ⌊menor/2⌋, `celulas(m)`, `contornoCmd` = contorno da união dos quadrados, evenodd); coordenadas da meta em quadrados relativas à posição do item (sempre num cruzamento): `o` origem, `blk` bloco do conjurador, `box` quadrado/retângulo, `pts` personalizada, `R` quadrados, `mc` m por quadrado. Cone = quarto de círculo (`ab` 90 padrão), de 45 em 45°, sempre com `blk` (conjurador ou o quadrado do início do arraste) e origem `saida` (meio do lado; canto na diagonal), reta = um quadrado por passo (`W` largura), círculo/explosão a partir de cruzamento, emanação em volta do bloco. Emanação e "presa" usam `attachedTo` do conjurador. `fundo.js` › `corrigeAreas`: item girado/esticado/fora do cruzamento volta para a grade (`ajustaArea`, quem pôs ou o mestre). Prévia local própria em `ferramenta-areas.js` (`previa`, ids `…/pv:a|t|l`, fila e só atualiza quando os quadrados ou o rótulo mudam); sem balões. Aros por lado em `planejaAreas` (ids `Z>token`). Rótulos fixos e efeitos por elemento no mapa saíram (desempenho).
- Metadata da cena: `ALVOS` {jogadorId:{tipo,de,para}} (some ao sair da ferramenta), `VINC` [{id,tipo,de,para,por}] (agarrão/concentração, até desfazer ou Mestre › Encerrar combate). Ficha: `cond:[{id,r rodadas,v valor,o origem,s só mestre}]`.
- Selos no token (`fundo.js`, `C.selos`): CA num escudo no vão de baixo e contadores com `tk` em círculos no vão de cima; só com visão 'tudo'.
- `src/comum.js`: chaves, ficha padrão, regras da sala, ajustes locais, histórico/desfazer, dano/cura.
- `teste/obr-falso.js` + `teste/mesa.html`: imitação do SDK e mesa de teste (`npm run teste`, servir `teste-dist/` e abrir `teste/mesa.html?papel=GM|PLAYER`).

## Dados
- Ficha no token: `metadata['br.almasimpuras/ficha'] = {v, pv, pvm, pvt, pm, pmm, ca, rec:[{id,n,v,m,cor,lado:'dir'|'esq'}], cont:[{id,n,v,cor,tk}], mana:[], jog:[ids], vis:''|'tudo'|'pct'|'nada', hist:[{t,u,txt,m:[[campo,de,para]]}] (15)}`.
- Sala: `metadata['br.almasimpuras/sala'] = {jogador, npc}` ('tudo' | 'pct' | 'nada'). Token "de jogador" = tem alguém em `jog`.
- Ajustes da pessoa: `localStorage['ai-obr:cfg']` (qual, mostra, esp, dist, arco, opac, texto, cores). O fundo ouve o evento `storage`.
- Itens locais das barras: `metadata['br.almasimpuras/barra'] = {tok}`; ids `<token>:<pv|pm|pvt|r<id>>:<t trilho|f barra|g fantasma|n número>`.
- Editar: mestre, quem está em `jog` ou quem criou o token. Dano gasta primeiro o PV temporário (como no app).

## Etapas
1 Essencial (feita) · 2 Combate (condições, alvos, indicadores flutuantes) · 3 Magias (áreas) · 4 Efeitos (Surto Elemental, auras com `buildEffect`/SkSL) · 5 Integração com o app · 6 Finalização.

## Registro
Ao terminar qualquer mudança, acrescente uma entrada em `MUDANCAS.md` (data, branch, o que mudou, pendências).
