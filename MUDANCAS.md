# Registro de mudanças (extensão do Owlbear)

A mais nova no topo. O APP (`almasimpurasofc/Almas-Impuras-APP`) tem o seu próprio `MUDANCAS.md`.

---

## 0.51.1 · Golpe Penetrante e Revidar · Claude · claude/affectionate-thompson-k7owh8 · 2027-01-02 (publicada com o OK do dono)

- O lembrete do talento diz 4 de RD/Físico e 4 de RD/Mágico (eram 2), junto da Ficha 0.52.0.1.
- O de Revidar diz "dentro do seu alcance".

## 0.51.0 · Habilidades das origens · Claude · claude/affectionate-thompson-k7owh8 · 2027-01-02 (publicada com o OK do dono)

- Junto da Ficha 0.52.0. `src/habilidades.js`: oito habilidades de origem com uso por Descanso (`c: 'Origem'`, `o` = a origem, nível do personagem), com os mesmos ids `o-…` do app. O efeito ao usar é o geral do tipo (`k`), sem desenho próprio; `teste/classes.mjs` trata como os talentos.
- Presença Intimidadora saiu da lista de talentos marciais (`escolhas.js`). Ícones novos em `public/habilidades`.

## 0.50.1 · Ícones dos escudos leves e pesados · Claude · claude/affectionate-thompson-k7owh8 · 2027-01-01 (publicada com o OK do dono)

- Junto da Ficha 0.51.1: `public/itens/escudo-*.webp` e `src/itens-ico.js`, gerados por `ferramentas/itens_extensao.py` do APP. Nenhuma regra mudou.

## 0.50.0 · Livro 0.2: talentos, manobras, condições e Concentração · Claude · claude/affectionate-thompson-k7owh8 · 2027-01-01 (publicada com o OK do dono)

- Pedido do dono, junto da Ficha 0.51.0. `src/tecnicas.js`: 26 talentos e 8 ações de combate novos, com desenho próprio em `vfx-tecnicas.js`; Golpe Pesado virou Golpe Vital e Mobilidade virou Esquiva (nome antigo aceito em `escolhas.js`). `v` agora pode ser função do contexto e vale também para talentos.
- Concentração: `cdConc` = 10 + dano, mais a CM da magia, que o token não conhece e por isso aparece escrita "+ CM". `bonusConc` = nível de conjurador + atributo + `cc_o` + Estabilidade Arcana.
- `modificadores.js`: BBA e salvaguardas do livro 0.2; atributo de conjuração é o da classe do 1º nível.
- Condições com as regras novas, Surpreso, e Exaustão até o 4º nível. `teste/tecnicas.mjs` confere que nenhuma condição fica sem nome, cor ou texto.
- Contadores novos: Especialização Marcial, Resposta Tática e as três salvaguardas Aprimoradas. Fúria Prolongada na duração da Fúria. Convocação Ampliada nas bestas.
- Ficha do token mostra Concentração, Manobra e Defesa de Manobra. `VF` 6.

## 0.49.0 · Livro de 30/12: Artimanhas, Samurai, talentos, ações de combate e duas magias · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-30 (publicada com o OK do dono)

- Pedido do dono, junto da Ficha 0.50.0. Regras em `src/tecnicas.js` (10 Artimanhas, 30 talentos, 4 ações de combate; não importa nada, porque o APP usa o mesmo arquivo) e desenhos em `src/vfx-tecnicas.js`, um por técnica. `d` é o lembrete mostrado ao usar: nada rola.
- Efeito que fica no alvo (`dir`): Ataque Sangrento, Pontos de Pressão, Reações Lentas (`comTecnica`, `noAlvo`, `beneficiarios.js`). A perda de PV do sangramento é fixa e entra em `comecaTurno`; `estancado` para quando o alvo recupera PV.
- Samurai: `passoKata`, RD mágica (`rdm`), PV temporários e Kata de graça do Kettō (`hab: 'kata-duelo'`, só anotada, porque vale contra um alvo). `bonusDuelo` saiu.
- Magias Duplicatas de Sombra e Sombra Guia (`src/sombras.js`, `vfx-trevas.js`): botões Duplicata atingida e dado usado no painel.
- Ficha do token mostra o Ataque Total (`ataqueTotal` em `modificadores.js`, lista `tot.at` do app).
- Assassino: Aparar saiu, Estudar Alvo no 4º nível. Condição Sangramento cita o Ataque Sangrento.
- PDF corrigido no mesmo dia: Ataque Poderoso pelo BBA (`passoPoderoso(bba)`): `bc` negativo no efeito e `poder` nos totais, que soma no dano de cada arma corpo a corpo (2×, 3× com duas mãos, 1× na mão inábil ou natural secundário). "Proficiência com Armaduras Leves" com o nome antigo aceito. `VF` 5.
- Teste novo `teste/tecnicas.mjs`; mudados `classes`, `samurai`, `animacoes`, `usos`, `modificadores`, `custo` e `e2e.cjs`, que cobravam as regras antigas.

## 0.48.2 · Teclado não abre sozinho · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-29 (publicada com o OK do dono)

- Pedido do dono, junto da Ficha 0.49.0.1: no celular, abrir o editor de efeito ou acrescentar uma linha não chama mais o teclado (`temTeclado` em `src/painel.js`).

## 0.48.1 · Contador de rodadas no lugar · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-29 (publicada com o OK do dono)

- Vídeo do dono: no menu do token, o número de rodadas da postura caía em cima do nome "Trocar postura". Volta para o canto do ícone (`.hb.tg > b.rd` em `src/estilo.css`; a regra `grid-column: 2` dos usos também pegava nele).
- O resto do vídeo (a ficha mudando de tamanho sem parar) era do mapa do app: ver Ficha 0.49.0. Teste `teste/mapa_caca.py` no APP.

## 0.48.0 · Ícones de itens desenhados e Mochila · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-29 (publicada com o OK do dono)

- Pedido do dono, junto da Ficha 0.48.0: os 231 ícones da janela Equipamentos agora são os desenhos a lápis e aquarela do app (`public/itens`, GERADOS por `ferramentas/itens_extensao.py` do APP).
- O lugar Bolsa se chama Mochila (`src/app-ficha.js`, `src/itens-grade.js`); o id lido da ficha continua `bolsa`. `VF` 4: ficha já posta no mapa se atualiza sozinha.
- Teste `teste/sincronizacao.mjs`.

## 0.47.1 · Ícones novos de 19 itens · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-29 (publicada com o OK do dono)

- Pedido do dono: pote de óleo de meio litro pela foto dele e 3D melhor de armas, armaduras e equipamentos. `public/itens/` gerado de novo no APP (`ferramentas/itens_extensao.py`); nenhum código mudou além do número da versão.

## 0.47.0 · Efeitos e modificadores numa aba só; o efeito pode dar mais que dano e cura · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-29 (publicada com o OK do dono)

- Pedido do dono: poder escolher a aura ao criar um efeito; nem toda magia dá dano ou cura (PV temporário, modificador…); unir a aba de modificadores temporários com a de efeitos.
- **Seção única `mods`, "Efeitos e modificadores"** (`painelMod(f, esc, biblioteca(f))`): valendo agora, modificador rápido, efeitos (lista, favoritos, criar) e os totais. A seção `bib` saiu. Na faixa do menu do token, os botões são Condição, Magia (Magias e Habilidades) e Efeito (a seção única).
- **Editor** (`criados.js`): aura e animação sempre à vista; com Instantâneo, escolher uma delas, um modificador ou PV temporários põe 1 minuto. "Dados" e "Modificadores" viraram a lista **O que faz**: dano, cura, PV temporários, recuperar PM, qualquer campo ou texto livre.
- Formato: `faz: [{t, q}]`, igual ao do APP 0.46.0. Número inteiro num campo, com duração, vai para `mods` e vale sozinho; dados e texto são só anotação (nada rola). `rol`/`rt` antigos continuam lidos e gravados. `VF` = 3.
- Testes: `criados.mjs`, `criados-mira.cjs`, `criados-dono.cjs`, `e2e.cjs`.

## 0.46.0 · Ficha do app na hora, magias criadas e janela Equipamentos · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-28 (publicada com o OK do dono)

- Pedido do dono: magia posta no APP não aparecia de imediato no VTT; ver os equipamentos com ícone e quantidade; magia criada com efeito próprio.
- **`src/sinc.js`**: três causas corrigidas. (1) Dentro do aplicativo, lê o banco da ficha aberta (`localStorage['ai-fichas']`, evento `storage`) e mostra a mudança na hora, sem esperar a nuvem; sem conta também sincroniza (`app.loc`, ida por `ficha:domapa`). (2) Token posto em outro aparelho da mesma conta: se quem vinculou não está na mesa, este aparelho assume (`daMesma`, `presentes`); com ele presente, só ele grava. (3) Token posto em versão anterior ganha o que é novo sem a ficha mudar (`vf`/`VF`).
- **Magias criadas** (`B.custom` do app): `comCriadas` anexa em `mc` as que a ficha conhece (só leitura, nunca gravada), `magiaCriada` (criados.js) vira um efeito com `mg` = categoria; aparece em Magias, na janela Ficha, na barra rápida. A CD soma a categoria e o Foco Elemental vale no custo. Sem efeito próprio, toca o impacto do elemento.
- **Equipamentos** (menu do token; `itens.html`, `src/itens-pagina.js`, `src/itens-grade.js`): grade por lugar com ícone, ×quantidade e moedas; tocar mostra os detalhes. A mesma grade na aba Itens da janela Ficha. Dados em `f.app.inv`/`f.app.mo`. Vê quem é mestre, quem pode editar ou quando o mestre mostra tudo.
- `src/itens-ico.js` e `public/itens/` são GERADOS no APP (`ferramentas/itens_extensao.py`).
- Corrigido: a janela Ficha não relia a conta quando a ficha mudava; as abas Perícias, Magias e Itens dela agora respeitam o que o mestre esconde; `caminhoEf` aceita a lista de mana (alguns ícones saíam sem a cor do elemento).
- 28 ícones de magia redesenhados e runas dos elementos no mesmo entalhe (`public/runas/`, gerados no APP; a forma é a da fonte do livro). `simbolo()` usa a runa quando a coisa não tem ícone; a letra só aparece se a imagem não vier.
- Testes: `teste/sincronizacao.mjs` (outro aparelho, magia criada, itens, token antigo); no APP, `teste/mapa_ficha_viva.py`.

## 0.45.0 · Faixa de ícones ativos, bandeja de condições e condições redesenhadas · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-28 (publicada com o OK do dono)

- Pedido do dono: melhorar a parte de efeitos e condições do menu do token, com os ícones, mais dinâmica, e refazer os ícones das condições.
- **Condições**: 13 desenhos em emblema entalhado, GERADOS no APP (`ferramentas/emblemas/condicoes.py`): `public/cond/<id>.webp` nos painéis e `<id>.png` (medalhão redondo, traço mais cheio) em volta do token. Saíram os `.svg` e o `ferramentas/icones.cjs`. `tom` em `CONDICOES` = cor do ícone nos painéis; `cor` (aro no token) não mudou.
- **Faixa do menu** (`src/ativos.js`): no lugar do ＋ / ± / ✧ com número, um ícone por condição, efeito e modificador ativo, com as rodadas no canto (dourado quando acaba na próxima vez). Tocar abre um cartão por cima do menu: regra, rodadas, valor, Tirar e Mais opções. Embaixo, os atalhos Condição, Efeito, Modificador e Surto. Mais de dez: os últimos viram "+N".
- **Bandeja**: Condição abre as 13 dentro do menu; um toque põe, outro tira, e ela continua aberta.
- Habilidades com usos (Kiai, Kettō, posturas, Kata, Fúria…) com ícone; na janela, ícone também em Condições, nos efeitos em curso e nos modificadores; no painel do turno e na janela Ficha idem.
- Movimento curto (entra, sai, muda de lugar, muda o número), só `transform`/`opacity`, sem laço, e nada com "reduzir movimento".
- Efeito criado guarda `cam` (caminho do ícone) para quem não tem o efeito na biblioteca; só vale no formato `pasta/nome`.
- Corrigido: o ✕ do efeito criado em Magias e Habilidades não fazia nada.
- Nome e usos cabem inteiros nos botões das habilidades com o ícone (na Resiliência, só `0/15`, sem "usados").
- `alturaMenu` refeita para a faixa nova. Teste `teste/ativos.cjs`. Não testado no Owlbear real.

## 0.44.0 · Ícones de magias, habilidades e efeitos refeitos · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-28 (publicada com o OK do dono)

- Pedido do dono: tudo no mesmo estilo, emblema entalhado em giz da cor do elemento sobre couro escuro. Trocaram as imagens de `public/magias/`, `public/habilidades/` e `public/efeitos/`, GERADAS no APP (`ferramentas/emblemas/`): ids, nomes e código iguais.
- Não testado no Owlbear real.

## 0.43.0 · Ícones nas habilidades e nos efeitos criados · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-28 (publicada com o OK do dono)

- Pedido do dono: as habilidades de classe e os efeitos que o jogador cria também têm ícone, no mesmo traço de luz das magias (não 3D). `public/habilidades/` (160 px), `public/efeitos/` (128 px) e `src/habilidades-ico.js` são GERADOS por `ferramentas/icones_habilidades/empacota.py` do APP: não editar aqui.
- `src/simbolo.js`: `icone(nome)` devolve o caminho (magia ou habilidade); `caminhoEf(p, mana)` = ícone do efeito criado, com a MESMA conta do `HabIco.efeito` do APP; `icBom` valida o campo `ic` (`e:`, `m:`, `h:`), que vem da ficha ou do campo Ícone do editor de efeitos. Valor desconhecido cai no automático.
- Usado na barra rápida, em Magias e Habilidades, em Efeitos e Magias e na janela Ficha.
- Teste `teste/icones-magias.cjs` ampliado. Não testado no Owlbear real.

## 0.42.0 · Ícone próprio em cada magia · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-28 (publicada com o OK do dono)

- Pedido do dono: as magias com ícones em traço de luz, os mesmos do aplicativo. `public/magias/<id>.webp` (160 px, 460 KB) e `src/magias-ico.js` são GERADOS por `ferramentas/icones_magias/empacota.py` do APP: não editar aqui.
- `src/simbolo.js`: `simbolo(nome, elemento, criado)` = ícone sobre a runa (a runa aparece se a imagem não vier). Usado na barra rápida, em Magias e Habilidades, em Efeitos e Magias, nas áreas (aba Magias) e na janela Ficha. Habilidades, talentos, genéricos e efeitos criados continuam com a runa.
- A altura do menu do token não mudou, e na barra rápida cabem os mesmos nomes de antes.
- Teste `teste/icones-magias.cjs` (depois de `npm run teste`). Não testado no Owlbear real.

## 0.41.3 · Fotos guardadas à parte pelo app · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-25 (publicado no `main` com o OK do dono)

- A Ficha 0.36.0 tira as imagens do campo `ficha` da conta (limite de 1 MB do Firebase): a imagem fica em `users/{uid}/fichaWall/im_<marca>` e a ficha leva `_im: {foto: marca}`. `comFotos` (`src/app-ficha.js`) põe de volta só para mostrar, na janela Ficha e no mapa. Nunca usar no banco que vai ser gravado.
- A 0.41.2 continua funcionando com a ficha nova: só mostra a imagem do token no lugar da foto, e não apaga nada.
- Teste no APP: `teste/imagens_mapa.py`.

## 0.41.2 · Vidros nas Estatísticas do token e ficha ativada pelo jogador · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-24 (publicada no `main` com o OK do dono)

- Pedido do dono: a Vida e a Mana do menu do token são os vidros com líquido da janela Ficha. `src/orbes.js` aceita qualquer `[data-orb][data-p]`; `src/painel.js` chama `Orbes.monta` depois de desenhar e em `atualizarVitais`. Sem WebGL, fica o desenho de antes.
- Quem ativa a ficha de um token posto pelo mestre passa a ser editor dela (`fichaNova` em `src/comum.js`, usada em `fundo.js` e `painel.js`). Antes, o jogador ativava e não conseguia ligar a ficha do aplicativo.
- Testes: `e2e.cjs` (318), `combate.cjs` (55, passou a ignorar o aviso de desempenho do WebGL por programa, que os vidros provocam só no navegador de teste), `orbes.cjs`, modificadores, barras, usos, criados, encontros, iniciativa-app. Não testado no Owlbear real.

## 0.41.1 · Janela Ficha com orbes de vidro e textos diagramados · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-24 (publicada no `main` com o OK do dono)

- Pedido do dono: a Vida e a Mana da janela Ficha são os mesmos vidros da ficha do aplicativo, com o líquido que balança com o aparelho (`src/orbes.js`, cópia do desenho e da física do APP; `data-orb`/`data-p` em `src/ficha-ver.js`; `.fv-o.vidro` no estilo). Perder ou ganhar pontos agita o líquido.
- Só redesenha enquanto se move e com a janela aberta. No Owlbear, o sensor depende de a página dele repassar: sem isso, o líquido só se mexe quando o valor muda.
- Pedido do dono: os textos da janela Ficha (habilidades especiais, classe, raça, origem, regras, história, notas, itens mágicos, talentos e efeitos) aparecem diagramados, com a mesma formatação do APP (`src/textos.js`, cópia de `blocos` de `src/config.js` do APP).
- A pena ao lado do título mostra o texto para escrever, com Salvar e Cancelar. Grava só aquele campo na ficha da conta (`gravaConta`); avisa se o texto mudou no aplicativo enquanto isso e não perde o que foi escrito se a internet falhar. Só para quem está com a conta dona da ficha. Texto vazio fica no fim, só com a pena.
- Testes `teste/orbes.cjs` e `teste/textos.cjs` (depois de `npm run teste`).

## 0.41.0 · Efeito criado é de cada personagem · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-24 (publicada com o OK do dono)

- Pedido do dono: o ✕ cobria a ★ nos cartões dos efeitos criados. Agora o cartão ocupa a linha inteira, com ★ e ✕ lado a lado (44 px cada), e o texto não passa por baixo deles (`.efc:has(.efx-apaga)` em `src/estilo.css`).
- Pedido do dono: um efeito criado na extensão aparece só no personagem para o qual foi feito. Cada um guarda `de: {f ficha do app, t token, n nome}` (`donoDe` e `ehDele` em `src/criados.js`): com ficha do app, acompanha a ficha em qualquer token; sem ela, vale o token ou outro sem ficha com o mesmo nome. Token que ganha ficha depois leva os efeitos junto (`adota` em `src/painel.js`). Continuam guardados na conta (campo `owlbear`).
- Eles e os criados no app (`f.app.efc`) aparecem no alto de Magias e Habilidades, em "Criados para <nome>", até serem apagados. Efeito criado que está durando também entra na lista de ativos dali, com ✕ para tirar.
- Efeitos antigos, sem personagem: seguem em Efeitos e Magias de todos, como "Sem personagem", com o botão "Deixar só neste personagem". Nada é apagado.
- Barra rápida e Favoritos também só mostram os do personagem.
- Testes: `e2e.cjs`, `criados.mjs`, `prefs.mjs`, `criados-dono.cjs` (novo, tela de celular), `criados-mira.cjs`, `combate.cjs`, modificadores, barras, usos, encontros, iniciativa-app. Não testado no Owlbear real.

## 0.40.0 · Ícones de condições e efeitos maiores · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-24 (publicada a pedido do dono)

- Pedido do dono: no menu do token, ＋, ±, ✦, ✧ e as condições ativas passam de 30 (34 no toque) para 44 px, com os números das rodadas maiores (`.cds`/`.cd` em `src/estilo.css`). Na janela de condições, os desenhos passam de 30 para 42 px.
- `alturaMenu` conta os ícones de verdade: quatro por linha em 240 px. O texto "Condições" some quando há o ícone do Surto, para não quebrar a linha.
- Testes: `e2e.cjs` (316), `combate.cjs` (55), encontros, criados, modificadores, barras, usos; altura conferida em 240 px com 0, 1, 4, 5 e 9 condições. Não testado no Owlbear real.

## 0.39.0 · Painel sem Dano e Cura · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-24 (publicada com a autorização do dono)

- Pedido do dono: sai do painel do token o bloco de quantidade, Dano, Cura, −PM, +PM e ±Uso da besta (`rapido`, `qtd` em `src/painel.js`; `.rap2` no estilo; 152 px a menos em `alturaMenu`).
- Continua: tocar no número de PV, PM e PV temp. e escrever `-5`, `+3` ou o valor. Os usos da besta mudam na barra dela.
- Pedido do dono: um `-5` no PV gasta primeiro o PV temp. e só o que passar sai do PV (`editarBarras` em `src/painel.js`, com `dano`). Escrever o valor inteiro muda só o PV.
- Testes: `e2e.cjs` (316), `combate.cjs` (55), modificadores, usos, barras, iniciativa-app. Não testado no Owlbear real.
- Painel sem token escolhido: a figura "(A)" virou um personagem com o cursor (`src/painel.js`, `src/estilo.css`).

## 0.38.0 · Painel do turno muda de lugar · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-24 (publicada com a autorização do dono)

- Pedido do dono (vídeo no celular: o painel cobria a lista de jogadores e não saía dali).
- Arrastar pelo alto do painel; tocar na alça ⠿ pula de canto em canto. O lugar fica em `localStorage ai-obr:turno-pos` (`{d,b,x,y,h}`: bordas a que está preso e distâncias), por aparelho. Embaixo, prende pela base e cresce para cima. Virar o aparelho recoloca.
- O Owlbear não deixa mover uma janela aberta: `turno.js` grava o lugar e `iniciativa-fundo.js` (evento `storage`) fecha e abre de novo. Enquanto arrasta, a guia é um modal em tela cheia, transparente e sem toque (`turno.html?guia=1`), avisado por `BroadcastChannel`.
- `html` ficava pintado atrás do painel (cantos quadrados escuros): agora é transparente em `janela-turno`.
- Testes: `teste/combate.cjs` (55) e, com dedo em tela de celular, `teste/mapa_extensao.py` do APP. Não testado no Owlbear real: se a guia aparece transparente e se a janela presa pela base sobe ao crescer.
- Medida do dono no Redmi Pad 2 (Owlbear, 16 janelas de extensão, 8 nossas): Máximo 76 quadros parado e 27 movendo; Equilibrado 60 e 22; Nítido 25 e 19. Cinco vezes mais pontos na tela só leva de 27 a 19: movendo, a resolução não é o gargalo. Travadas longas de 1,8 a 4,4 s em 8 s, nenhuma atribuída a extensão. Falta saber o que anima parado (medir cena vazia na mesma sala).

## 0.37.0 · Painel do turno, encontros prontos, barra rápida e marcar ponto · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-24 (publicada com a autorização do dono; inclui a 0.36.0)

- Pedido do dono (escolhidos da lista de sugestões). Nada é rolado em nenhum deles.
- Painel do turno: `turno.html` + `src/turno.js` (`dadosTurno` monta, `htmlTurno` desenha), aberto como popover por `src/iniciativa-fundo.js` quando `emCombate` (todos com valor ou a vez já andou). Mestre e quem está na vez veem o cartão; os outros, uma linha. Escondido nunca tem o nome anunciado ao jogador. `localStorage ai-obr:turno` = '' | 'mini' | 'nao'; botão na janela da Iniciativa. Passar a vez = `operaIni`.
- Encontros prontos: `src/encontros.js`, no alto da aba Mestre. Salva os tokens selecionados (ficha descansada, sem uid da conta), põe no centro da tela, escondidos e na iniciativa sem valor (duas opções), numeração contínua. Guardado em `ai-obr:encontros` e, com a conta, em `users/{uid}/fichaWall/encontros`.
- Barra rápida: `src/rapida.js`, `f.rap` no token (até 6 chaves iguais às da biblioteca), seção `rap` da janela Mais, linha `.rapb` no menu; `alturaMenu` ganhou `nr`. Personagem do app sem barra vê o convite "Escolher a barra rápida".
- Marcar ponto: `src/ponto.js`, ferramenta `br.almasimpuras/marcar`; canal `/ponto`, só desenho local por 3,6 s, um por pessoa, cor da mana do personagem. Na qualidade Desempenho ou sem efeitos, sinal parado.
- Testes: `teste/encontros.mjs` (partes sem tela), `teste/combate.cjs` (47 verificações na mesa de teste), `teste/prefs.mjs`. Desenho do ponto conferido no mapa próprio.
- Não testado: Owlbear real (posição do painel na tela, `addItems` de muitos tokens) e a regra do Firestore para `fichaWall/encontros` (se recusar, fica só no aparelho e a aba avisa).

## 0.36.0 · Interface no visual do aplicativo · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-24 (publicada junto da 0.37.0)

- Pedido do dono: aprimorar o visual da interface da extensão tendo como base o novo visual do APP (tema Retrato). Só a interface: tokens, barras no mapa, auras, magias e efeitos não mudaram, nem mecânicas, textos, ids ou ordem.
- `src/estilo.css`: variáveis novas no `:root` (`--card1`, `--campo`, `--linha`, `--carm`, `--marfim`, `--tit`). Fundo quase preto, títulos Cinzel em marfim, ouro nos números, carmesim na ação principal, pílula marfim no escolhido. Cópias das fontes do app: `Cinzel-Bold` e `AlmasImpuras-Simbolos` (OFL em `public/fontes/licencas`).
- Orbes de vida e mana (menu do token, aba Personagem e janela Ficha): só CSS. São os blocos `.bl.pv`/`.bl.pm` de sempre; o líquido é a barrinha `.mi` girada. Nada se move sozinho (desempenho no tablet).
- Magias e efeitos: brilho e runa do elemento (`runa(el)` em `comum.js`); sem elemento, ponto de luz. Abas principais em cápsula com ícones (`.nave`).
- Janela Ficha: retrato no alto, orbes, CA e iniciativa visíveis em todas as abas (`numerosTopo`). Vida e mana saíram do Resumo porque estão no alto.
- `alturaMenu` medida de novo (240 px, mouse e toque). De quebra: o menu de quem só vê o personagem cortava uns 30 px, e o de Concentração e morte também.

## 0.35.1 · Barras paradas sem relógio · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-24 (publicada com a autorização do dono)

- Pedido do dono: desempenho no Redmi Pad 2, sem mudar o visual. O programa das barras declarava `uniform float time` mesmo sem pulsar, o que pede desenho contínuo. `BARRA_PARADA_SKSL` é o mesmo programa sem o relógio (32 variações comparadas em Skia: diferença zero). A pulsação abaixo da metade continua igual.
- `skslBarra(p)` escolhe; ao cruzar a metade, `reconcilia` troca o item no mesmo envio (mesmo id), partindo do nível na tela.
- Suposição não confirmada: que o Owlbear só repouse quando nenhum efeito usa `time`. Medir com "Testar o desempenho" da Ficha 0.27.0. Auras, efeitos contínuos, barras pulsando e tokens animados continuam redesenhando.

## 0.35.0 · Iniciativa do mapa no app da Ficha · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-23 (publicada com a autorização do dono; inclui a 0.34.2)

- Pedido do dono: a iniciativa do app é a mesma do mapa. `src/iniciativa-app.js` publica a iniciativa da cena na conta de quem está conectado e atende os pedidos do app (valor, entrar, tirar, próximo, voltar, encerrar).
- `operaIni` em `src/iniciativa.js`: a regra dos botões virou função única, com as permissões (jogador só mexe no seu token e só passa a própria vez). Entrada sem token guarda `fid`.
- Jogador só recebe o que já vê no mapa. Teste: `node teste/iniciativa-app.mjs`. e2e e os outros testes passam. Precisa da Ficha 0.22.0.
- Não testado: Firestore real (regra de `fichaWall/combate`; se recusar, usa campos do documento principal).

## 0.34.2 · Nenhuma rolagem na extensão e Segredo Viscoso · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-23

- Pedido do dono: "Nada é para ser rolado, nem iniciativa". Iniciativa: entra sem valor (`v:null`), com o bônus anotado; cada um rola e digita o total. Antes do primeiro ⏭ a vez fica com o maior valor (`on`). Saíram 🎲 e "Rolar os NPCs de novo".
- Contra a morte e concentração: só marcar ✓ / ✕ (bônus e CD à vista). Salvaguardas do menu viraram texto. `rolar.js` ficou só com CD, bônus e sinal; saíram `rolaExp`, `teste`, `rolaMorte`.
- Nome corrigido: Segredo Viscoso (era "Viçoso"). `nomeAtualDe`/`temSegredo` em `escolhas.js` leem fichas e tokens com o nome antigo.

## 0.34.1 · Nada rola sozinho nos efeitos criados · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-23

- Pedido do dono: sem rolagem automática; dados, salvaguarda e CD ficam só anotados para o jogador. `rolagem` virou `anotacao` (texto no aviso de quem usou e no histórico); saiu o resultado sobre o alvo.
- Segredo Viçoso (resposta do dono): não sorteia mais o 1d4 nem dá PV temporários sozinho; mostra a animação e o lembrete. O jogador rola e lança os PV temporários. `beneficiarios.js` ainda lê os que já estavam ativos.

## 0.34.0 · Efeitos criados viram magias e habilidades próprias · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-23

- Pedido do dono: visuais "Ao usar" repetidos, setas de positivo e negativo no Fortalecimento e no Enfraquecimento contínuos, mais animações, e efeitos criados que afetam inimigos ou áreas como uma magia.
- `src/vfx-criados.js` (sem o SDK): um shader por visual, em três formas: token (`cr-<id>`), casas da área (`cra-<id>`, mesma conta de `celulas` de areas.js, conferida em 865 áreas) e caminho até o alvo (`crv`). `roteiro` diz a ordem das fases. `src/tipos-criados.js` tem os 16 visuais novos. `src/efeitos-criados.js` toca na mesa e desenha o que dura. Magias e habilidades do livro não mudaram de desenho.
- Segundo pedido (mesmo dia): desenhos no nível das magias existentes. Os 25 corpos, as áreas e os trajetos foram refeitos. Cada corpo devolve matéria (`A`, tom `m`: sombra → cor → clara → branco) e luz (`H` halo, `N` núcleo incandescente); `tinta`/`chama` pintam. Volume em espada, cristal, corrente, escudo e orbes, faíscas (`brasas`), antecipação e fim que se dissipa, chão com veios, frente que varre a área e borda acesa. Raio por distância real (`fioR`). Laços curtos de propósito: medir o custo antes de aumentar.
- Os nove genéricos da biblioteca usam os mesmos desenhos novos (`criado:true` no canal EFX) e os 16 novos entraram na lista.
- Formato (com o APP 0.21.0): `alvo`, `qt`, `al`, `ar:{f,t,l}`, `quem`, `rol`, `rt`, `sv`, `cd`. Sem esses campos, vale "em mim", como antes.
- Fora de si, `usaCriado` abre a mira (`pedir(..., criado)`; `s.criado` em conjurar.js, nome com ✦ para não cair nas regras de uma magia de mesmo nome). Custo e duração ficam em `f.efx` de quem usou (`criado`, `dirigido`, `alvos`, `area`, `valores`); `beneficiarios.js` leva modificadores e aura aos alvos, gravados por quem pode editar cada token. Tirar o efeito limpa todos.
- Na área com duração, recebem os modificadores as criaturas que estavam nela na hora de usar. Entrar ou sair depois não muda.
- Dados e CD só são anunciados (sobre o alvo, na notificação e no histórico). Os PV não mudam sozinhos.
- Setas: `visuais` marca positivo/negativo também quando a animação é Fortalecimento/Enfraquecimento sem modificadores.
- Testes: `teste/criados-mira.cjs` (novo, 24 conferências, depois de `npm run teste`) e `teste/criados.mjs`.

## 0.33.3 · Animação enquanto dura dos efeitos criados · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-23

- "Mana do personagem" vale também para a animação enquanto dura (`usar` em `criados.js`); antes saía dourada, só o visual ao usar seguia a mana.
- Animações contínuas de efeito criado (Faíscas, Arco de energia, Redemoinho; `e.criado`) começam do lado de fora da moldura do token: `FORA` e `RAIO_CRIADO` em `efeitos.js`. Magias e habilidades não mudam.
- A prévia do app (0.20.2) é gerada destes shaders: ao mudar `vfx-modificadores.js`, `efeitos.js`, `auras.js` ou `vfx-bordas.js`, rodar `node ferramentas/vfx_efeitos.mjs` no repositório do APP.

## 0.33.2 · Custo com quantidade · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-22

- Pedido do dono: o efeito criado escolhe qual barra ou contador consome e quanto. `gq` em `criados.js` (padrão 1) vale para `normaliza`, `usar` e `resumo`. Sem saldo suficiente, avisa "precisa de N, tem M".
- O editor da extensão agora recebe a ficha (`editor(esc, f)`) e oferece a lista de barras e contadores do token, mais "Outro"; novos atributos `data-ce-gs` e `data-ce-gq`.
- Ligado ao APP 0.20.1 (mesmo campo `gq`). `teste/criados.mjs` ganhou os casos de quantidade.

## 0.33.1 · Extensão Ficha: retrato animado · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-22

- Print do dono: o retrato da janela Ficha aparecia quebrado com token animado (WebM do criador de token do app). Agora vídeo (`image.mime` video/* ou .webm/.mp4) vai num `<video autoplay loop muted playsinline>`, preservado entre redesenhos (`.fv-foto[data-u]`); imagem que falha vira o ícone. Nome "Personagem sem nome" do app cede ao nome do token. Arquivos: `src/ficha-ver.js`, `src/estilo.css`.

## 0.33.0 · Efeitos criados unificados e extensão Ficha · Claude · claude/affectionate-thompson-k7owh8 · 2026-12-22

- Pedido do dono: "Criar efeito" e "Criar modificador temporário" viraram um só **Criar efeito** (`src/criados.js`: `normaliza`, `resumo`, `usar`, `auraAtiva`, editor `data-ce-*`).
  - O efeito junta: visual ao usar (TIPOS, por broadcast `EFX`), animação enquanto dura (ANIMACOES no modificador, ou `efx:<tipo>` como o Contínuo antigo em `f.efx`), aura em volta, modificadores (até 8), duração, custo em PM e "gasta 1 de" uma barra ou contador.
  - Formatos antigos (`cont`/`r` e `mod`) continuam com o mesmo comportamento.
- Aura dos efeitos: fica em `temporarios[].aura` e some junto com o efeito. Quem desenha é a página de fundo principal (`criaDesenhista` foi para `src/aura-desenho.js`, com `de`, `tag` e `prefixo`; ids `br.almasimpuras/efxaura:<token>`). Não precisa da extensão Auras.
- Ligado ao APP 0.20.0: `S.efc` → `f.app.efc` em `paraToken` (até 24, descrição com até 120 caracteres). Aparece em Efeitos e Magias, filtro "Da ficha do app" (`data-efa`).
- Extensão nova **Almas Impuras · Ficha** (`public/manifest-ficha.json`, `ficha.html` → `src/ficha-ver.js`, ícones `acao/ficha.svg` e `ficha-cor.svg`): consulta só de leitura do token selecionado (ou do primeiro que a pessoa controla).
  - Abas Resumo, Perícias, Magias, Itens e Textos. Respeita `visao`, `veCa` e `vePm`.
  - Itens e textos vêm da conta do app, só para quem vinculou com a mesma conta.
- Versões em 5 lugares agora: `comum.js`, `package.json` e os manifestos principal, Iniciativa e Auras. O manifesto da Ficha tem a sua.
- Testes: `teste/criados.mjs` (novo), todas as suítes Node e `e2e.cjs` com o editor novo, a aura do efeito e a saída dela. A extensão Ficha foi conferida na mesa de teste. Falta a sala real.

## 0.32.6 · Publicação · Codex · main · 2026-12-20

- Publicação autorizada da nova Lufada de Vento, da correção do editor de efeitos e dos modelos de modificador temporário descritos abaixo. Atualizadas as versões dos manifestos e do pacote. Backup da 0.32.5 em `backup/antes-efeitos-0.32.5-20261220` (`29cfbcc`).
- Compilação de produção, 21 suítes Node, 309 verificações de ponta a ponta, transições de barras e carga com 24 tokens aprovadas. Sem teste em celular físico ou sala real.

## Lufada de Vento · Codex · codex/lufada-de-vento · 2026-12-20

- A pedido do autor, substituídas as rajadas isoladas por três faixas translúcidas com reflexos em curvas cúbicas. Na concentração, retiradas as pontas bulbosas e as caudas. As correntes atravessam as casas na direção da mira. Mantidos alcance, largura, duração, custo, contorno, número de itens locais e sincronização.
- Base `c34bcda`, com editor e modelos de efeitos. Compilação de produção e 21 suítes Node aprovadas. Conferidos os controles das curvas nas oito direções. Prévia em Skia por CPU e 32 comparações de continuidade em casas adjacentes, com igualdade dos pixels coincidentes. Sem validação na sala real ou em celular físico.

## Editor de efeitos e modificadores reutilizáveis · Codex · codex/rascunho-efeitos · 2026-12-20

- Base 0.32.5 (`29cfbcc`). Reproduzida a perda dos cinco campos de Criar efeito ao atualizar o token e os participantes durante a edição. O painel conserva os campos do editor e recupera o foco ao reconstruir a mesma ficha. Salvar, cancelar, fechar a janela ou trocar de token encerra o rascunho. Não há gravação a cada tecla.
- Adicionado Criar modificador temporário na biblioteca. Salvar guarda um modelo com nome, campo, valor positivo ou negativo, duração, animação e elemento nas preferências de efeitos. O cartão em Criados por mim usa os favoritos e a remoção existentes. Tocar aplica ao token editável, usando a mesma validação, duração, animação e regra de fontes do painel de modificadores. Encerrar não exclui o modelo. Sem mudança no app da ficha.
- Testes específicos no Chromium com toque e mouse, criação consecutiva, cancelamento, persistência local após recarregar, favorito e remoção. Conferidos −2 CA por 3 minutos (30 rodadas), renovação, fontes diferentes, término, descanso e valores inválidos. Compilação de produção e 21 suítes Node e 309 verificações de ponta a ponta aprovadas. Sem teste em aparelho físico, sala real ou sincronização entre contas reais.

## 0.32.5 · Sincronização visual de todas as barras · Codex · 2026-12-20

- Relato do autor com PV 35/35, PM 7/28 e Cabaça 2/4. Em uma cópia da 0.32.3, ao descartar os quadros de atualização, o painel confirmava 2/4 e o arco local permanecia em 4/4. O teste também revelou que perder o último envio sem retornar erro podia deixar o arco cheio mesmo na primeira correção da branch. Simulação do sintoma, sem diagnóstico direto do aparelho.
- `src/fundo.js` incorpora a correção de transição abaixo. Depois do último quadro, confere de uma vez somente os arcos concluídos pelo ID local. Se o nível ou rastro ainda divergir, reaplica os parâmetros visuais uma vez. Descarta leituras antigas após outra edição, remoção ou mudança de cena. Nenhuma leitura periódica, alteração nos valores da ficha ou repetição de dano, cura ou gasto. Sem mudanças no visual, posicionamento, regras ou no app da ficha.
- `teste/transicao.cjs` edita a Cabaça como jogador pelo painel de toque, inclusive saldo zero, reposição e mudança de máximo. Em seguida confere PV, PM, PV temporários e recursos nas duas laterais simultaneamente. Testes adicionais com os três perfis gráficos, SDK 3.1.0 com transporte simulado e leituras atrasadas como mestre e jogador. No Skia por CPU, a amostra de 1.000 pontos encontrou 49,9% na Cabaça e 24,9% na mana.
- Compilação de produção, 21 suítes Node e 301 verificações de ponta a ponta aprovadas. Em 24 tokens com 18 transições, todas concluídas e zero envios em repouso tanto em velocidade normal quanto com CPU 4 vezes mais lenta no simulador.
- Sem acesso à sala real ou ao aparelho físico. Publicação autorizada pelo autor após aprovação nos testes. Base para retorno em `93f843a` (0.32.3). O ajuste de movimento da 0.32.4 permanece revertido.

## Correção de barras · Codex · codex/barras-0325 · 2026-12-20

- Base 0.32.3 (`93f843a`). Captura com PV 17/24 e PM 19/52, mas arcos quase cheios. Reproduzida a divergência ao simular uma falha no primeiro envio ou descartar as atualizações rápidas. A captura sozinha não determina a causa na sala real.
- Em `src/fundo.js`, o último quadro de cada barra agora usa a atualização normal. Só após o retorno do SDK são registrados o progresso e o término da transição. Uma falha permite uma nova tentativa local. Após dois erros consecutivos, o próximo evento revalida o desenho. Um retorno atrasado não encerra uma animação mais nova. Mantidos o shader, a curva, as durações, o rastro, o posicionamento, as permissões e os valores compartilhados. Nenhum comando de combate é repetido.
- Teste reproduzível com `npm run teste` e `node teste/transicao.cjs`. A simulação em `teste/obr-falso.js` permite recusar o primeiro ou último quadro e descartar envios rápidos. Conferidos PV, PM, recurso extra, CA, alterações sucessivas e saldo zero com toque e mouse. Também verificados os três perfis gráficos, o processamento de alterações locais pelo SDK 3.1.0 com transporte simulado e o desenho em Skia por CPU (70,9% e 36,5% por amostragem). A execução de carga com 24 tokens terminou as 18 transições sem envios em repouso. Compilação de produção, 21 suítes Node e 301 verificações de ponta a ponta aprovadas.
- Não foi possível testar em um celular físico ou na sala do autor. A otimização de movimento da versão revertida 0.32.4 continua fora desta correção.

## Retorno à 0.32.3 · Codex · main · 2026-12-20

- O autor relatou piora acentuada após a publicação da 0.32.4 e pediu a reversão. Restaurados o código, os testes, os manifestos e a versão do pacote do backup `backup/antes-movimento-0.32.3-20261220` (`aa2948e`). Nenhuma mudança no aplicativo da Ficha.
- Conferência integral contra o backup, com diferenças apenas em CLAUDE.md e MUDANCAS.md. Compilação, 21 suítes, testes numéricos e três manifestos aprovados. Sem validação em aparelho físico. A causa da piora permanece em aberto.

## 0.32.4 · Arraste de tokens com efeitos · Codex · main · 2026-12-20

- Publicação autorizada após os testes automatizados da candidata `81a1f14`. Versão atualizada nos três manifestos, no módulo comum e nos arquivos do pacote.
- Preparação. Backup da 0.32.3 em `backup/antes-movimento-0.32.3-20261220` (`aa2948e`). Relato de lentidão ao mover tokens e navegar no mapa no Brave com sete imagens animadas e dois efeitos ativos.
- Investigação. No simulador com sete tokens, o fundo reenviava a posição de efeitos já transportados pelo Owlbear. Nenhum manipulador da extensão refaz a cena ao deslocar ou ampliar só a câmera.
- Mudança em `src/fundo.js`. Para efeitos locais presos ao token, comparar a posição relativa ao portador, mesmo se outro personagem lançou a magia. Nenhum arredondamento no desenho. Mantidas as áreas sem portador, a transição do Surto, os shaders, o relógio, os metadados e a sincronização. Não alterar a arte dos tokens ou a qualidade com o zoom.
- Verificação. `npm run build`, `npm run e2e` (301 verificações), 21 suítes, regras e 4.096 comparações da ficha. `teste/obr-falso.js` simula a translação automática do SDK no arraste. `node teste/movimento.cjs` após `npm run teste` confere deslocamento fracionário, escala, mudança do ponto de referência e encerramento. Para mestre e jogador simulados, 90 movimentos do conjurador sem efeito próprio mantiveram zero atualizações locais. No portador do fortalecimento e no alvo da barreira, 90 passaram a zero em cada caso. Nenhuma mensagem de rede adicional no simulador.
- Imagens. Cinco capturas do painel idênticas ao backup. Doze estados do desenho iguais por perfil. Na renderização local dos efeitos e barras, 36 pares de quadros iguais em três ampliações. Sem medição de FPS no Redmi Pad 2 ou Poco F6 e sem validação do Brave com as imagens animadas reais, Dice+ e vários jogadores conectados. A redução de escritas não comprova melhora de FPS ao navegar pelo mapa.

## 0.32.3 · Otimizações e investigação da Palma de Thenebris II · Codex · main · 2026-12-20

- Publicação autorizada pelo autor após a investigação. Incorporadas as otimizações A1–A3, B1–B3, B5, C1–C3 e C5 da candidata `4e571b6`. Atualizados os três manifestos e o número de versão do projeto. Nenhuma alteração no aplicativo da Ficha.
- [Investigação da Palma II](auditoria/0.32.2/PALMA-II.md). Picos em momentos variáveis nas duas versões. Desenho e parâmetros iguais ao backup. Mantidos os efeitos e o ritmo. A causa exata do intervalo original de 51,9 ms permanece indeterminada.
- Compilações de produção e teste, 21 suítes, 4.096 comparações de sincronização, regras, sequências e cinco capturas conferidas. Os 103 arquivos de teste equivalem aos da candidata que passou em 301 verificações, descontando versão, nomes de arquivos gerados e identificador de montagem. Conferidos os três manifestos locais. Celular físico e sala real com vários jogadores continuam pendentes.
- Retorno. Tag `backup/antes-otimizacoes-0.32.2-20261220` em `c4099b8`, equivalente em produção à versão anterior `19a8cb7`. Ver [instruções e métricas](auditoria/0.32.2/RESULTADO.md).

## 0.32.2 · Otimizações · Codex · codex/otimizacoes-owlbear-0322 · 2026-12-20

- Preparação. Backup remoto `backup/antes-otimizacoes-0.32.2-20261220` em `c4099b8`, com os mesmos fontes de produção de `19a8cb7` e a auditoria. Cópia integral do histórico verificada com `git bundle verify`.
- A1–A3 e B5. Percurso direto dos prazos, custo serializado uma vez por confirmação, índices apenas do catálogo estático e reutilização do escape e dos botões idênticos. Build, 18 suítes, regras e sequências iguais à base. Interface ainda a comparar no navegador.
- B1 e B2. Uma ficha por item da lista e mapas sem vetores intermediários. Ignorar antes da consulta apenas o aviso de mira sustentada já descartado. Sem cache de permissões nem fusão de leituras da cena. Compilação, 18 suítes e comparações de regras e sequências passaram. Validação em sala real pendente.
- C1. Foco textual unitário reconhece o nome legado. Formato de foco desconhecido bloqueia o cálculo. Modificador sem valores continua registrado e pode ser encerrado, sem gerar bônus nem animação. Sondas sintéticas, build e 19 suítes passaram. Nenhuma ficha real foi migrada.
- C2. A extensão pula a reconstrução de condições e contadores inalterados, mantendo o merge por recurso. Sem alterar filas, envios ou o app. Build e 19 suítes passaram. Comparação de 4.096 casos com a tag e nova suíte de sincronização passaram, incluindo edições simultâneas simuladas, eco antigo, falha e nova tentativa. Rede real pendente.
- B3, C3 e C5. Relógios curtos encerrados na saída da cena, descarte do worker com erro e mapa interno reaproveitado só depois de cada quadro. Nova tentativa única de apagar um efeito local identificado após falha. Áreas continuam no ciclo existente, com erro registrado no console. Testes de 100 ciclos e falhas, compilação, regras, sequências e 427 renderizações passaram. Sem alteração nos shaders ou repetição de ações compartilhadas.
- B5, revisão do pacote. A função compartilhada passou ao módulo comum que as quatro páginas já importavam, evitando um arquivo JS adicional. Catálogo e biblioteca com HTML idêntico ao backup nos perfis mestre e jogador. Busca com e sem acentos preservou o foco e os resultados.
- Verificação. [Relatório com medições e restauração](auditoria/0.32.2/RESULTADO.md). Build, 21 suítes e 301 verificações em Chromium aprovados. Conferidos 1.647 custos, 4.096 combinações de envio, 61 sequências e 427 amostras. As variações mínimas de borda também ocorreram no backup. Na repetição, cinco capturas idênticas. Frequência mediana em CPU limitada de 50,0 para 54,4 fps, com mais atualizações locais, memória ligeiramente maior e pacote 598 bytes maior.
- Publicação pendente. Pico de 51,9 ms em Palma de Thenebris II no controle. Ainda faltam celular físico e sala em rede real com vários jogadores. Manter main, manifesto e versão 0.32.2 intactos. B4, B6 e C4 fora do escopo.

## 0.32.2 · Auditoria final · Codex · codex/auditoria-0.32.2 · 2026-12-20

- Etapa 0. Tag de backup `backup/antes-auditoria-0.32.2-20261220` em `19a8cb7`. [Linha de base](auditoria/0.32.2/REPRODUZIR.md) com cinco telas, 427 amostras de 61 magias, perfis de carga e resultados de mana, PV, CA, bônus e CD. Build, 18 suítes Node e 301 verificações em Chromium passaram. Na repetição, variaram 18 pixels da borda do bloqueio de PM.
- Etapa 1. [Relatório para aprovação](auditoria/0.32.2/README.md). Os 7 PM viram 11 dentro do foco se o elemento diverge da mana primordial. Fora do foco continuam 7. Dois formatos inválidos reproduziram exceções. A versão auditada permanece intacta.
- Pendências. Aguardar aprovação antes de otimizar. Verificação em celular físico, sala real e comparação após mudanças ainda pendentes. Sem alteração no app da Ficha, no pacote distribuído ou na publicação.

## 0.32.2 · Auras em metros · Codex · main · 2026-12-20

- O painel de Auras agora usa 1,5 m por casa nos quatro atalhos, na edição e ao reabrir a aura. A unidade da cena não altera o alcance. A extensão não muda a grade da sala. Os valores gravados continuam em casas e o desenho continua medido a partir da borda do token.
- `src/auras-painel.js`, `auras.html`, `teste/obr-falso.js` e `teste/e2e.cjs`. Compilação e 18 suítes Node passaram. Executado o bloco de Auras no Chromium em 340 px com grades simuladas de 5 ft e 1,5 m, 13 verificações incluindo seleção, 7,5 m = 5 casas, remoção e prévia WebGL. Falta teste em sala real.

## 0.32.1 · Confirmação no teclado do celular · Codex · main · 2026-12-20

- Em `src/painel.js`, os campos de PV, PM, CA, barras, usos e contadores solicitam Concluir ao teclado e conservam os sinais de ajuste. Em `src/ajuste.js`, Enter, tecla numérica e quebras de linha do teclado virtual tiram o foco. O único ponto de gravação continua sendo a saída do campo.
- `teste/e2e.cjs` simula as duas ações de entrada seguidas de Enter, com dano e recuperação de mana. Compilação, 18 suítes Node e 293 verificações em Chromium passaram. Confirmar também com Gboard em um aparelho físico.

## 0.32.0 · Barras e desempenho · Codex · main · 2026-12-19

- [Prévia em Skia](docs/barras-032.webp). Cada recurso tem um desenho local com fundo, cor, rastro de perda e pulsação. A transição começa no nível visível e também funciona no modo Desempenho. Escudo de CA com borda facetada e número independente. Os limites de visibilidade continuam os da sala.
- Relógio compartilhado de transições. O SDK move os anexos com o token. Os painéis, a iniciativa, as auras, os modificadores e a sincronização reutilizam dados do evento. Preservar cópias dos parâmetros de VFX quando a trajetória os modifica.
- Testes com 24 tokens, cada um com PV, PM, CA e recurso extra. A mesa simulada passou de 240 para 168 itens locais. Em 1,65 s de repouso com PV e PM baixos, chamadas de atualização de 6 para 0. Ao alterar 18 barras simultâneas, 834 para 288 estados visuais distintos observados, incluindo a pulsação antiga. A GPU agora desenha a pulsação sem chamadas periódicas. Os valores não representam FPS.
- Compilação, 18 suítes Node e 290 verificações em Chromium. CPU simulada quatro vezes mais lenta terminou as 18 transições com saldo correto e menos quadros intermediários. Testar ainda em celulares físicos, inclusive ao alterar o zoom e reiniciar a sala.

## 0.31.0 · Habilidades de classe e Auras · Codex · main · 2026-12-19

- Corrigida a grafia Kiai em conjunto com a Ficha 0.17.0.2. O ID interno continua `kiai`. Nomes antigos e saldos são aceitos na sincronização.
- [Prévia de 57 efeitos](docs/classes-031.mp4). Abertura, impacto e dissipação próprios para as habilidades acionáveis de classe, incluindo Focos, Dobras, dons do Paladino e três Katas. Kettō e as cinco posturas de Kamae mantêm as animações de 0.30.0. Segredo Frondoso ganhou uma entrada visual no próprio personagem.
- [Prévia das 13 auras e do Surto](docs/auras-031.webp). A forma, o alcance, as permissões e as auras salvas permanecem. A borda identifica o efeito em movimento e deixa o centro livre para ler o mapa.
- Compilação, 18 arquivos de testes Node, 289 verificações em Chromium na mesa simulada e compilação Skia dos programas. Falta observar uma sala real com jogadores em aparelhos diferentes. Ver docs/PROGRESSO-VFX.md.

## 0.30.0 · Samurai, duelo e posturas · Codex · main · 2026-12-19

- Livro Alta Qualidade, página 61, texto das habilidades. A Ficha 0.17.0.1 já possui Kettō no 3º nível e Kamae no Waza no 4º, inclusive a tabela e o PDF. Verificado em `teste/samurai.py`. A extensão recebe `posturasSamurai` e os usos `ketto` e `kamae` por vínculo ou importação. Um personagem de nível 4, 7 ou 10 de Samurai tem respectivamente duas, três ou quatro posturas ativas na lista de escolhas.
- A mira de Kettō exige um adversário. Cancelar preserva o uso por Descanso. O painel mostra ataque e dano entre os dois e contra terceiros, com magnitude 2, 3 ou 4 nos níveis 3, 6 e 9. A inconsciência, morte, remoção do alvo ou encerramento do combate pela iniciativa ou aba Mestre encerra o duelo. Se um aliado ferir o desafiado, use o botão na seção Samurai. A extensão recebe os PV sem autoria do dano.
- Kamae usa o modificador de Sabedoria, mínimo um uso por Descanso. Começa com dez rodadas por padrão. Trocar com Ação Bônus mantém o prazo e funciona mesmo com saldo zero. Caído, Contido ou Incapacitado encerra a postura. Pedra renova a sua reserva de PV temporários no início do turno com PV positivo. Pedra e Vento mudam deslocamento, Fogo reduz a CA. O cartão exibe regras de ataque e manobra para resolver com dados físicos.
- `src/vfx-samurai.js` cria o selo de espadas e cinco animações de postura. [Prévia](docs/samurai-030.webp). Ver `docs/EXPANDIR.md` para sincronização e regras. Testes em Chromium, mesa simulada e Skia. Pendente conferir em sala real com a conta do jogador, celular físico e desempenho na GPU do aparelho.

## 0.29.0 — Invocar Espírito da Natureza I com ficha de criatura · Codex · main · 2026-12-19

- A casa livre gera uma peça móvel com a animação da besta. Uma miniatura editável recebe uma ficha temporária e uma aura elemental discreta. Ao encerrar, a miniatura recupera a ficha original.
- A mira mostra a categoria, os PV, a CA e os usos. O nível de Discípulo de Gaia sugere a categoria. O menu da besta tem controles de gasto e reposição de usos. As salvaguardas vêm do conjurador.
- Zero PV, exclusão do token ou encerramento da magia desfazem o vínculo. A leitura de cenas antigas mantém a animação fixa. Nenhuma mudança nas regras de custo ou nos efeitos da extensão Auras.
- [Prévia](docs/espirito-029.webp) e [roteiro para testar na mesa](docs/PROGRESSO-VFX.md).

---

## 0.28.1 — Manifesto das Auras aceito pelo Owlbear · Claude (Opus, sessão claude.ai/code) · main · 2026-12-19

- **Erro (print do autor):** ao adicionar `manifest-auras.json`, o Owlbear recusou o manifesto: "description length must be less than or equal to 128 characters long". A descrição tinha mais de 128 caracteres.
- **Correção:** a descrição foi encurtada para 114 caracteres. `teste/auras.mjs` agora confere o limite nos três manifestos.
- **Reverter:** `git revert` deste commit.

---

## 0.28.0 — Nova extensão "Almas Impuras · Auras" · Claude (Opus, sessão claude.ai/code) · main · 2026-12-19

- **Pedido do autor:** sistema de auras preso aos tokens, numa extensão própria com o botão no canto superior esquerdo do Owlbear. Link: `manifest-auras.json`.
- **Arquivos:**
  - `src/auras.js`: catálogo, geometria e shader;
  - `src/auras-painel.js` + `auras.html`: o popover;
  - `src/auras-fundo.js` + `auras-fundo.html`: o desenho;
  - `public/manifest-auras.json` e os ícones `acao/auras.svg` e `acao/auras-cor.svg`;
  - `vite.config.js`: duas páginas novas.
- **Painel (identidade carmesim e ouro):**
  - alvo = tokens selecionados (o mapa e os desenhos ficam de fora);
  - 8 elementos (Fogo, Água, Terra, Ar, Raio, Trevas, Luz, Gelo) e 5 outros (Cura, Veneno, Escudo arcano, Fúria, Silêncio);
  - Círculo ou Quadrado;
  - alcance a partir da borda do token: 1,5 / 3 / 4,5 / 6 m na escala da cena, ou um valor em metros (vira casas, de meia em meia, até 30);
  - Aplicar/Atualizar e Remover; selecionar um token com aura mostra a aura dele;
  - a prévia animada usa o mesmo shader em WebGL.
- **Estado:** fica na metadata do token (`br.almasimpuras/aura`), salvo na cena; todos veem em tempo real.
- **Desenho:** em cada aparelho, a página de fundo desenha um efeito SkSL local:
  - `attachedTo` o token, que o leva junto ao mover; camada DRAWING (acima do mapa, abaixo dos personagens); `disableHit`, `locked`;
  - só é refeito quando a aura ou o tamanho mudam; token escondido só para o mestre;
  - o quadrado é alinhado à grade: o bloco do token mais n casas para cada lado;
  - **legibilidade:** preenchimento de 0,15 no centro a 0,28 perto da borda; padrão do efeito só numa faixa de cerca de 1 casa junto da borda; o token fica limpo; borda nítida, pulsante, com um brilho curto por fora.
- **Validação:**
  - o shader compila e desenha no Skia (CanvasKit); a prévia das 13 auras e de dois quadrados está em [docs/auras-028.png](docs/auras-028.png);
  - também compila em WebGL no painel;
  - `teste/auras.mjs` (dados, geometria do círculo e do quadrado, desenho preso ao token, mover sem refazer, só refazer o que mudou);
  - bloco Auras no `e2e.cjs` (aplicar em 2 tokens, atualizar com 7,5 m = 5 casas, remover só um, prévia sem erro);
  - `Tudo certo (274)`.
- **Visual:** é um padrão novo, à parte dos VFX das magias (não mexe nos desenhos do Codex). O autor avalia na sala.
- **Falta testar** numa sala real: permissão de jogador para mudar a metadata de token alheio e desempenho com muitas auras no celular.

---

## 0.27.0 — Invocar Espírito da Natureza I · Codex · main · 2026-12-19

- Cinco animações de mana variável na casa escolhida. Céus ganha um falcão de Ar ou Eletricidade, Planícies um lobo de Fogo ou Terra e Mares uma arraia de Água.
- Cada cliente monta uma superfície local por invocação. O último quadro aguarda a camada contínua. Ao encerrar a magia, a silhueta se desfaz. Permanecem as regras de custo, duração, visibilidade e seleção.
- [Prévia das cinco formas](docs/natureza-027.webp) e [roteiro para testar na mesa](docs/PROGRESSO-VFX.md). Conferir fluidez no celular físico.

---

## 0.26.0 — Continuidade das conjurações, desempenho e Luz · Codex · main · 2026-12-19

- A abertura aguarda a montagem do desenho persistente. Vale para Trevas, Luz, Golpe Veloz, Lâmina de Fogo e efeitos sustentados de Terra. O Ajudante já mostra os fragmentos no fim da formação e a Prancha espera a peça compartilhada, com limite de segurança. Preservadas a travessia, as setas e a expulsão de Portal.
- Mãos Flamejantes, Fissura no Ar, Redirecionar Ataque I/II, Thenebris Hudur e Palma de Thenebris I/II ganharam ajustes de cálculo e retomada após atrasos. Não alterar a direção de arte em pedidos de desempenho.
- Luz ganhou Espírito da Sorte, Fado e Equinócio solar e lunar. A escolha de alvos, a fase, os gastos e a contagem de rodadas continuam com a mesa. Não foi adicionada automação de regras.
- Passaram 14 arquivos de teste da extensão, 9 testes do Mestre e 268 verificações de ponta a ponta. A simulação de toque cobriu 13 conjurações sustentadas. A Prancha também foi verificada com entrega atrasada.
- [Prévia, medições, limitações e testes no celular](docs/PROGRESSO-VFX.md). Verificar em sala real com o aparelho do autor.

---

## 0.25.3 — Portal: travessia sem segundo salto e expulsão com a saída ocupada · Claude (Opus, sessão claude.ai/code) · main · 2026-12-19

- **Erro (vídeo do autor):** logo depois de atravessar, o token saltava de novo para um canto do mapa.
  - **Causa:** um segundo aviso do Owlbear chegava antes da mudança, e a travessia era aplicada de novo somando o mesmo deslocamento à posição atual.
  - **Correção (`portal.js`):** a posição agora é absoluta (o centro do token vai ao centro da casa, `levar`). Enquanto a travessia de um token está a caminho, os avisos dele são ignorados (`indo`).
- **Saída ocupada (pedido do autor):** a criatura não atravessa e é expulsa de volta para a casa antes do portal, a do lado da entrada. Se essa casa também estiver ocupada, volta para onde estava.
- **Testes:**
  - `teste/portal.mjs`: dois avisos seguidos atravessam uma vez só; saída ocupada expulsa a criatura; com a casa de volta também ocupada, ela volta para onde estava;
  - `node teste/*.mjs` e `npm run e2e`: `Tudo certo (266)`.
- **Reverter:** `git revert` deste commit.

---

## 0.25.2 — Régua fluida e visível para a mesa; ferramenta de áreas mais leve · Claude (Opus, sessão claude.ai/code) · main · 2026-12-19

- **Régua visível por padrão (pedido do autor; muda a decisão da 0.10.x de começar com o olho fechado):**
  - O olho começa aberto e todos da mesa veem a régua.
  - A escolha do olho fica guardada no aparelho (`localStorage['ai-obr:regua-publica']`) e não volta a fechar ao trocar de cena.
- **Régua dos outros jogadores sem travar (`regua.js`):**
  - Os sinais saem a cada 50 ms (antes eram 80 ms).
  - Quem recebe desliza a linha entre um sinal e outro (`anima`, passos de 22 ms) em vez de pular, e termina exatamente no último ponto.
  - O renderizador só manda ao SDK os itens que mudaram; o texto e a placa só mudam quando o valor muda.
  - Os prazos usam `depois()` (`src/relogio.js` + `relogio-worker.js`): um setTimeout com reserva num Worker, no padrão do relógio de reserva do Codex, porque os timers do iframe de fundo atrasam em alguns celulares.
- **Ferramenta de áreas (`ferramenta-areas.js`):**
  - Os tokens e a seleção chegam pelos avisos do Owlbear (`scene.items.onChange`, `player.onChange`). Antes a cena inteira era lida a cada 600 ms enquanto o ponteiro se movia, e a cada toque.
  - A mesma espec não refaz quadrados, contagem nem contorno.
  - A prévia só manda ao SDK o item que mudou (área, rótulo ou linha).
- **Testes:**
  - `e2e.cjs` com a régua começando visível e a régua remota que desliza e termina no ponto certo;
  - `node teste/*.mjs`: `Tudo certo (266)`.
- **Falta medir:** numa sala real com jogadores no celular.
- **Reverter:** `git revert` deste commit.

---

## 0.25.1 — Portal: lados por deslize, setas e travessia · Claude (Opus, sessão claude.ai/code) · main · 2026-12-19

- **Pedido do autor, escolher os lados na mira (`conjurar.js`, modo da mira):**
  - Para cada portal, o jogador põe o dedo na casa e desliza para o lado da entrada e depois para o lado da saída (`onToolDragStart/Move/End`); são só os quatro lados da casa.
  - A seta acompanha o dedo na prévia.
  - Um toque sem deslize também funciona: a entrada fica voltada para o conjurador e a saída mantém a direção.
  - O efeito guarda `e.lados = [[dx,dy] da entrada, [dx,dy] da saída]` junto com `e.pontos`.
- **Setas durante o efeito:** `continuos()` desenha duas setas (`:seta0` entrando, `:seta1` saindo) por cima dos portais da 0.25.0. Os shaders e o desenho do Codex não mudaram.
- **Travessia (`src/portal.js`, `vigiarPortais` em `fundo.js`):**
  - Um token Médio ou menor (1 casa) solto na casa do portal de entrada sai na casa vizinha ao portal de saída, no lado escolhido.
  - Como no livro: só entra pelo lado da seta (senão, aviso) e, se a saída estiver ocupada, a travessia falha (aviso).
  - Quem soltou o token (`lastModifiedUserId`) faz a mudança; sem essa informação, o mestre.
- **Testes:**
  - novo `teste/portal.mjs` (lados, setas, travessia, lado errado, saída ocupada, outro jogador);
  - `e2e.cjs` (deslize na mira, setas na prévia e no efeito, token atravessa): `Tudo certo (265)`.
- **Não testado:** num aparelho de toque real com o Owlbear, conferir se o arrasto da ferramenta da mira chega como deslize (no PC, arrastar com o mouse).
- **Reverter:** `git revert` deste commit.

---

## 0.25.0 — Trevas, Prancha Telúrica e continuidade de Mãos Flamejantes · Codex · main · 2026-12-19

- As 23 magias de Trevas receberam efeitos próprios em `src/vfx-trevas.js`. Doze têm abertura, movimento sustentado e encerramento pela ficha compartilhada. O observador que entra depois vê a fase ativa. Os três pares de ataques têm coreografias distintas mesmo em desempenho.
- Espelho Negro usa a mira de ponto a até 9 m. A mesa resolve o desvio. Conservados os eventos e os saldos de PM.
- A formação, o voo e o estilhaço da Prancha Telúrica usam `src/vfx-prancha.js`. A peça persistente continua em `src/prancha.js` com as decisões da 0.24.5.
- Mãos Flamejantes conserva o shader, o cone, as partículas e os 1.620 ms. Um worker local só durante a conjuração acorda a fila se os temporizadores do iframe atrasarem. Continua havendo um único lote em trânsito. O encerramento libera o worker.
- Validação local concluída com os 13 arquivos de teste, 263 verificações na mesa simulada, 9 testes do Mestre e 38 shaders no Skia. Comparação de 98 quadros de Mãos Flamejantes sem diferenças de pixels.
- Conferir as duas prévias e o roteiro em [Progresso dos VFX](docs/PROGRESSO-VFX.md). Compilar com `npm run build`, executar os arquivos `teste/*.mjs` individualmente e rodar `npm run e2e`. Falta medir no aparelho da gravação e em uma sala real com jogadores.

---

## 0.24.5 — Prancha Telúrica que não atinge ninguém fica parada · Claude (Opus, sessão claude.ai/code) · main · 2026-12-19

- **Decisão do autor:** isto resolve a pendência da 0.24.4. Se a prancha não atingir uma criatura, ela só fica parada onde caiu e não volta mais ao conjurador no início do turno dele.
  - Saiu a volta automática em `passaUma` (`iniciativa.js`).
  - A placa continua no campo, solta, e dá para arrastá-la; o efeito continua até acabar a duração ou até o ✕ (novo arremesso ou estilhaço).
- **Testes:**
  - `teste/prancha.mjs`: no próximo turno, a placa continua solta e no mesmo lugar;
  - `node teste/*.mjs` e `e2e.cjs`: `Tudo certo (262)`.
- **Reverter:** `git revert` deste commit.

---

## 0.24.4 — Prancha Telúrica pelo texto novo do livro · Claude (Opus, sessão claude.ai/code) · main · 2026-12-19

- **Pedido do autor:** o PDF "Alta Qualidade" do livro (p. 97) trouxe uma descrição nova; conferi o que muda na mecânica.
- **Mudou na extensão:** o arremesso agora é "em uma linha reta de 6 m **a partir de sua posição**" (antes era a partir da placa). `areaPrancha` (`conjurar.js`) usa o bloco do conjurador; a placa voa de onde estiver até o fim dessa linha.
- **Mudanças do livro que a extensão não automatiza (ficam com a mesa):**
  - quem está sobre a placa desce para um quadrado livre quando ela se estilhaça;
  - o deslocamento flutuante de 12 m em cima da placa (antes era a Ação de Movimento);
  - o empurrão de 3 m na direção do arremesso, e nenhum empurrão no sucesso.
- **Para o autor decidir:** o texto novo não diz mais que a prancha volta ao conjurador no início do próximo turno se não atingir ninguém (e tirou "ignora aliados"). Mantive o comportamento da 0.24.3 (fica no campo e volta no próximo turno) até o autor confirmar.
- **Testes:** `node teste/*.mjs`; `e2e.cjs` com a verificação nova (o fim da linha fica a 4 casas do conjurador): `Tudo certo (262)`.
- **Reverter:** `git revert` deste commit.

---

## 0.24.3 — Prancha Telúrica: arrastar, arremessar e estilhaçar · Claude (Opus, sessão claude.ai/code) · main · 2026-12-19

O autor pediu isto com uma captura de tela.
- **Arrastar:**
  - A placa agora é um item da cena (`src/prancha.js`): camada PROP, abaixo dos tokens, presa ao conjurador (`attachedTo`) e desbloqueada.
  - Arrastar a placa a move sozinha (por exemplo, para baixo do conjurador, que fica "em cima" dela), e ela continua seguindo o token.
  - Os veios são um segundo item, preso à placa, com `disableHit`.
  - Quem cuida da placa é quem lançou (`e.por`), ou o mestre se essa pessoa não estiver na sala. `vigiarPranchas` em `fundo.js`:
    - cria a placa 1,1 s depois da conjuração, para a animação de entrada terminar antes;
    - solta, prende e esconde a placa conforme o efeito;
    - apaga a placa quando o efeito acaba.
  - O desenho local que a 0.24.2 punha em `continuos()` saiu.
- **✕ do efeito:**
  - No painel (`data-eftira`), o ✕ não apaga mais o efeito: abre a Conjuração no modo arremesso (`pedir(..., prancha)`, `s.prancha` em `conjurar.js`).
  - A linha de 6 m sai da placa, onde ela estiver; o botão vira **Arremessar**, sem gasto de PM.
  - **Cancelar** (ou fechar a mira antes de arremessar) estilhaça a placa onde ela está e encerra o efeito.
- **Arremesso:**
  - A placa voa até a última casa da linha (fase `voo` em `animacoes.js`) e a Conjuração pergunta **"A prancha atingiu uma criatura?"**.
  - **Sim:** estilhaça no fim da linha (fase `estilhaca`) e o efeito acaba.
  - **Não** (ou fechar a pergunta): a placa fica no campo, solta do token (`e.solta`), e dá para arrastá-la ali.
  - No início do próximo turno do conjurador (`passaUma` em `iniciativa.js`), a placa volta para o lado dele e torna a segui-lo.
- **Prancha Telúrica entrou em `proprio`:** a conjuração não pede mais um alvo.
- **Testes:**
  - novo `teste/prancha.mjs` (nasce presa, arrasta, arremessa, volta no turno, outro jogador não mexe, some);
  - `animacoes.mjs` (sem desenho local; voo e estilhaço);
  - `e2e.cjs` (12 PM, placa presa na camada PROP, arremesso com a pergunta, Sim e Cancelar estilhaçam): `Tudo certo (261)`.
- **Visual:** a placa, o voo e o estilhaço são formas vetoriais provisórias (padrão de efeitos do Codex: o autor avalia antes de refazer).
- **Não testado no Owlbear de verdade:** a permissão de jogador para criar e mover itens da cena depende das configurações da sala.
- **Reverter:** `git revert` deste commit.

---

## 0.24.2 — Envolver Elemento de 1 hora, Prancha Telúrica e uma arma animada por portador · Claude (Opus, sessão claude.ai/code) · main · 2026-12-18

- **Pedido do autor (páginas por imagem):**
  - Envolver Elemento I e II duram 1 hora, com alcance Toque. Em `efeitos.js` ficam contínuas (`cont`, `r` 600). O desenho do Codex continua na conjuração.
  - Nova **Prancha Telúrica** (Terra, 12 PM, 1 hora) em `efeitos.js` e `opcoes-magia.js`.
- **Arma animada:**
  - **pedido do autor:** as melhorias de arma se aglomeravam no mesmo personagem;
  - **correção:** `continuos()` em `animacoes.js` (`melhoraArma`, `portadorDe`) desenha por portador só a mais recente: tipo `arma`, Arma Flamejante, Precisão Elétrica, Golpe Veloz e Lâmina de Fogo;
  - as outras continuam ativas, com rodadas e regras, só não se empilham na tela;
  - a Dança das Lâminas (Terra) não entra nessa regra.
- **Prancha Telúrica, desenho provisório em formas vetoriais (a série de efeitos do Codex pode substituir):**
  - na conjuração, a placa sobe do chão ao lado do conjurador com lascas em volta, sem o anel genérico no ponto tocado;
  - durante a magia, a placa de 1,5 × 3 m fica presa ao token, com sombra e veios (`:prancha`, tipo `forma`);
  - o arremesso de 6 m, o dano e o empurrão ficam com a mesa, como nas outras magias.
- **Testes:**
  - `teste/animacoes.mjs`: 61 magias, Envolver contínuo, placa presa ao token e uma arma por portador;
  - a Prancha entra na exceção do teste de efeito único de Terra, como a Lufada;
  - `custo.mjs`: 61; `e2e.cjs`: 61 magias;
  - os resultados estão na linha de testes do commit.
- **Pendência:** a imagem do Envolver Elemento II diz "Custo 5 PM", mas a Tabela 7–1 diz 8 PM. Fica 8 PM até o autor confirmar.
- **Reverter:** `git revert` deste commit.

---

## 0.24.1 — Correções de Envolver Elemento, busca, Fissura II e Lufada de Vento · Claude (Opus, sessão claude.ai/code) · main · 2026-12-18

- **Numeração:** feito como 0.23.3 em paralelo à 0.24.0 do Codex (animações de Lufada, Envolver Elemento, Fissura II e Eletricidade). Juntado por merge sem mudar os desenhos do Codex; a linha da largura em `areaConfigurada` era igual nos dois lados.

- **Relato do autor (vídeos no celular):** Envolver Elemento não conjurava, a busca de Efeitos e Magias não filtrava, a Fissura II não oferecia linha ou cone e a Lufada de Vento só funcionava para um lado.
- **Envolver Elemento:**
  - **causa:** sem elemento fixo, o custo ficava `null` e o Confirmar não liberava;
  - **correção:** `conjurar.js` (`faltaOpcao`) usa a mana primordial do conjurador (`s.opAuto`, refeito se o conjurador mudar). Só pergunta o elemento (`confirmar.js`, `ELEM_ENVOLVER` em `opcoes-magia.js`) quando a criatura não tem mana primordial, como o autor pediu. O elemento colore o efeito.
- **Busca:**
  - **causa:** um comentário que coloquei na 0.23.0 em `filtraBib` (`painel.js`) desligava o `ws.every(...)` da busca;
  - **correção:** comentário tirado da linha da condição.
- **Fissura II:** antes de mirar, a mira pergunta "Linha de 9 m" ou "Cone de 4,5 m" (`exigeOpcao`/`validaOpcao`, `confirmar.js`). `areaConfigurada(..., op)` usa o `alt` do cone; a animação recebe a forma pelo efeito.
- **Lufada de Vento:**
  - a mira não passava a largura de 3 m: `areaConfigurada` agora põe `W` (2 casas) e `lado`;
  - com largura par, a casa a mais vai para o lado em que o jogador tocou (`areas.js`, `celulas`), nas quatro direções;
  - a animação usa `W` e `lado` da área guardada.
- **Testes:** no `teste/e2e.cjs`, Envolver sem pergunta e com 5 PM, Fissura II em cone (R 3, 9 PM), Lufada para a direita e para a esquerda com `W` 2 e a busca "Fissura" com três resultados. Os efeitos criados no teste são restaurados depois. Passaram `npm run build`, os `teste/*.mjs` e o e2e (255 verificações antes do merge; 257 depois de juntar com a 0.24.0 do Codex).
- **Reverter:** `git revert` deste commit.

---

## 0.24.0 — Fluidez de Lanças e Fogo, magias novas e Eletricidade · Codex · main · 2026-12-18

- Conferência de publicação após a02292a. Os endereços de fundo e painel nos dois manifestos ainda apontavam para v=0.22.2. Alinhados à versão 0.24.0 para renovar o cache.

- O autor relatou uma pausa no mesmo ponto a cada lançamento. Em `src/vfx.js`, se o SDK responder depois do prazo do próximo quadro, a fila envia a fase atual assim que a resposta chega. Continua com um único envio em andamento, sem repetir quadros atrasados. Frequência, duração e qualidade permanecem as mesmas.
- Lanças encerra o desenho de cada projétil já transparente e limita os cálculos das lascas à região que cada uma alcança. Estouro, Explosão e Mãos descartam trabalho fora das máscaras e da faixa das brasas. O desenho da Lâmina foi mantido intacto. Em Skia, 405 quadros em alta a 150 px por casa foram idênticos à referência restaurada em 0.22.2. Outros 672 quadros de áreas foram conferidos nas oito direções, nos dois orçamentos de partículas.
- Medição local em Skia CPU, três passagens intercaladas, mediana por quadro. O percentil 95 de Lanças passou de 40,54 para 33,97 ms e o de Estouro de 64,02 para 55,13 ms. Nos cones, caíram as medianas de Explosão e Mãos, com variação nos picos entre execuções. A mesa simulada permite atrasar a resposta do SDK, mas não reproduz a GPU do jogador. A pausa específica ainda precisa de conferência em sala real.
- Fonte para as magias novas e Eletricidade em [Almas Impuras 2e — Alta Qualidade](https://drive.google.com/file/d/1B0Os9NKKc2I6K70ZXoMEUNIXubPu_LLf/view), capítulo 7, edição de 18/12. A integração partiu da 0.23.2. Preservados o catálogo, o pagamento de mana e os eventos compartilhados.
- Lufada de Vento conserva as nove rajadas, alinhadas à mira de duas casas de largura. Correntes permanecem na área confirmada durante a concentração. Fissura II abre placas ramificadas, com progressão a partir da origem inclusive para eventos em cone. Fissura e Fissura I continuam com o desenho anterior.
- `src/vfx-armas.js` anima Envolver Elemento I e II com o elemento do evento ou a mana do conjurador. O grau II acrescenta uma contraespiral e um selo. Só há custos na tabela para esses dois nomes. Mantidos o alvo e a duração do catálogo, sem criar regras de combate.
- Golpe Elétrico concentra a descarga no arco do ataque. Golpe Veloz acompanha o conjurador e se dissipa quando o efeito sai de `efx`. A mesa retira o efeito em caso de acerto antes das três rodadas. O observador que entra durante a magia vê apenas o estado sustentado.
- Passaram a compilação, a geração da biblioteca, 12 arquivos de testes da extensão e 9 verificações de compatibilidade do Mestre. A suíte de ponta a ponta passou com 250 verificações. Após os ajustes de Lufada e dos novos desenhos, o bloco com mestre e jogador passou separadamente com 15 verificações, incluindo duas novas. Chromium com toque simulado e CPU limitada verificou execução e limpeza em 11 magias. A advertência do Vite sobre fontes.css é anterior e o arquivo consta em dist.
- [Prévia, roteiro de teste e pendências](docs/PROGRESSO-VFX.md). Aguardar avaliação antes de Trevas. Reverter com `git revert` deste commit.

---

## 0.23.2 — Passo Nebuloso · Claude (Opus, sessão claude.ai/code) · main · 2026-12-18

- **Pedido do autor (PDF corrigido):** Passo Nebuloso Básico passa a se chamar **Passo Nebuloso**.
  - Alterados `efeitos.js`, `opcoes-magia.js` e `conjurar.js` (mira para uma casa livre a até 6 m, teletransporte) e o `e2e.cjs`.
  - O nome antigo vai para `NOMES_ANTIGOS` (`comum.js`).
- **Pendência no livro:** o verbete diz "Trevas, Incomum", mas a Tabela 7–1 diz Comum, 5 PM. O custo continua 5 PM.
- **Testes:** passaram `npm run build`, `npm run docs`, os `teste/*.mjs` e o e2e (250 verificações).
- **Reverter:** `git revert` deste commit.

---

## 0.23.1 — Fissura II Incomum, 9 PM · Claude (Opus, sessão claude.ai/code) · main · 2026-12-18

- **Pedido do autor:** novo PDF "Alta Qualidade", com Fissura II Incomum e 9 PM na Tabela 7–1 e no verbete. O custo foi trocado em `src/efeitos.js`; a categoria não é usada pela extensão.
- **Confirmações:** Palma de Thenebris II segue com 12 PM (como já estava). Redirecionar Ataque II segue com 12 PM.
- **Testes:** passaram `npm run build`, `npm run docs`, os `teste/*.mjs` e o e2e (250 verificações).
- **Reverter:** `git revert` deste commit.

---

## 0.23.0 — Livro de 18/12: magias e habilidades novas · Claude (Opus, sessão claude.ai/code) · main · 2026-12-18

- **Fonte:** "Almas Impuras 2e - Alta Qualidade.pdf" enviado pelo autor em 18/12, comparado com o de 17/12. O APP foi feito antes, na Ficha 0.14.0.
- **Nomes (`comum.js`, `NOMES_ANTIGOS`):** Fissura → Fissura I; Flechas Rúnicas → Munições Rúnicas. O nome antigo continua valendo em fichas, efeitos e eventos. `ehFissura()` reconhece "Fissura", "Fissura I" e "Fissura II" em `fundo.js`, `terreno.js`, `animacoes.js` e `vfx-terra.js`. `terra['Fissura I']` e `terra['Fissura II']` apontam para a animação da Fissura do Codex, sem mudar o desenho dela.
- **Magias:**
  - `efeitos.js`, `areas.js` e `opcoes-magia.js` têm Fissura I (linha de 6 m), **Fissura II** (linha de 9 m e, com `alt`, cone de 4,5 m; a forma é trocada na ferramenta de áreas), **Lufada de Vento** (Ar, 8 PM, linha de 6 m com 3 m de largura, `l` agora respeitado em `ferramenta-areas.js`; concentração 1 minuto) e **Envolver Elemento I e II** (5 e 8 PM, visual de arma envolvida). Envolver Elemento não tem verbete no livro: área e duração ficam pendentes.
  - `areaFissura` aceita cone: a poeira e o Cego valem para o cone da Fissura II.
- **Animação nova:** Lufada de Vento, em `animacoes.js` (`quadro`), com nove rajadas em três faixas correndo do conjurador ao fim da linha e o contorno da faixa. Conferida desenhando os quadros. A Fissura II usa o shader da Fissura.
- **Habilidades (`habilidades.js`):**
  - `flechas-runicas` passa a se chamar Munições Rúnicas (contador "Munições"; o "Flechas" antigo é renomeado e mantém o saldo);
  - `armadilhas` (Caçador, 2 por dia, +1 no 4º, 7º e 10º);
  - `julgamento` (Indulgência e Julgamento, Paladino 4º, 1 por descanso).
- **Efeitos (`efeitos.js`):**
  - quatro armadilhas: Armadilha de Caça, Isca Elemental, Graxa Alquímica e Explosão de Vento;
  - Munições Rúnicas;
  - Indulgência e Julgamento (o mínimo de nível fica em `NV_MIN`, `painel.js`).
- **Terreno:** o Guardião do Refúgio não ignora mais terreno difícil natural. Na seção do Caçador, o **Exímio Explorador** (4º) mostra os terrenos escolhidos no app (`app.terrenos`, de `S.terrenos`) e o botão "Estou num terreno predileto" (`f.predileto`); só com ele ligado a régua ignora o terreno difícil natural (`terreno.js`).
- **Efeitos e Magias:** magias de Vários Elementos (sem elemento fixo: Envolver Elemento, Invocar Espírito da Natureza) aparecem em todos os filtros de mana (`data-v`).
- **Testes:**
  - `animacoes.mjs`: 60 magias, áreas novas, `alt` e largura, nomes antigos e Lufada desenhada;
  - `terreno.mjs`: Guardião sem terreno, Exímio só no predileto;
  - `usos.mjs`: `armadilhas` e `julgamento`;
  - `custo.mjs`: 60 magias;
  - `e2e.cjs`: 60 magias, Fissura I e filtro de mana com Vários Elementos;
  - `npm run docs` regenerou `docs/BIBLIOTECA.md`;
  - passaram `npm run build`, os `teste/*.mjs` e o e2e (250 verificações).
- **Pendências:**
  - verbete de Envolver Elemento;
  - categoria e custo da Fissura II, Palma II e Redirecionar II no livro (Comum) contra o pedido anterior (Incomum, 12 PM);
  - animações próprias das armadilhas e de Envolver Elemento, que hoje usam os visuais genéricos por tipo (aguardam a ordem de efeitos do Codex e a avaliação do autor).
- **Não verificado:** sala real.
- **Reverter:** `git revert` deste commit.

---

## 0.22.3 — Botão das asas no menu também desativa · Claude (Opus, sessão claude.ai/code) · main · 2026-12-18

- **Numeração:** feito como 0.21.3 em paralelo ao Codex, que publicou 0.21.3 a 0.22.2 (Ajudante, Fogo). Juntado por merge sem mudar o trabalho do Codex e renumerado para 0.22.3.
- **Pedido do autor (aprovou a sugestão da 0.21.2):** com as Asas Demoníacas ativas, o botão delas no menu do token deixa de ficar desligado. Ele mostra "Desativar asas · N rod." e, ao ser tocado, desativa as asas como o botão de Voo e altitude: `asasR` e altitude a 0, sem devolver o uso. Fica marcado com `data-asas-on`.
- **`src/painel.js`:** `habLinha` (rótulo e estado) e o clique em `data-hu` antes de `usaHab`.
- **Testes:** `teste/e2e.cjs`. "Asas Demoníacas automáticas" agora espera o botão ligado com "Desativar asas"; novo "botão do menu desativa as asas"; passaram `npm run build`, os `teste/*.mjs` e o e2e (236 verificações antes do merge; 250 depois de juntar com a 0.22.2 do Codex).
- **Reverter:** `git revert` deste commit.

---

## 0.22.2 — Restauração de Lanças de Terra e Fogo · Codex · main · 2026-12-18

- **Orientação do autor.** O pedido de desempenho não autorizava o redesenho da 0.22.1. Preservar a aparência original e consultar o autor antes de mudar desenho, brilho, partículas, ritmo ou qualidade.
- **Restauração.** `src/vfx-terra.js`, `src/vfx-fogo.js`, `src/animacoes.js`, `src/fundo.js` e as prévias de Terra e Fogo são idênticos aos do commit `3751f0b` (0.22.0). Retirados os caminhos vetoriais da 0.22.1 e a redução automática de partículas e de cadência pelo tipo de ponteiro. A qualidade selecionada pela pessoa volta a reger a animação.
- **Processamento.** Em `src/vfx.js` a lista de parâmetros é preparada de uma vez por item, evitando editar objetos aninhados no Immer. As atualizações emitidas pelo SDK em teste foram iguais às da 0.22.0, descontados os identificadores aleatórios. A pequena economia observada na preparação de dados não reduz o custo de renderização. A fluidez em sala real e no celular permanece pendente.
- **Comparação.** Nos três níveis de qualidade, com e sem toque, os dados de 2.028 quadros foram iguais aos da 0.22.0. A comparação em Skia de 405 quadros em qualidade alta a 150 px por casa coincidiu pixel por pixel, incluindo transparência. `teste/animacoes.mjs` compara a reprodução com e sem toque nas cinco magias.
- **Verificação.** Passaram a compilação, a geração da biblioteca, os 12 arquivos de teste .mjs, as 249 verificações de ponta a ponta e os 9 testes de integração com o Mestre.
- **Reversão.** A 0.22.1 contém o visual rejeitado. Usar `3751f0b` como referência para restaurar estes efeitos.

---

## 0.22.1 — Desempenho de Lanças de Terra e Fogo · Codex · main · 2026-12-18

- **Relato.** A mesa ainda observou travamentos durante as três lanças e as quatro magias de Fogo.
- **Desenho.** `src/vfx-vetores.js` agrupa as lanças, os fragmentos e as áreas de Fogo em três caminhos por magia, um por cor. `src/vfx-terra.js` preserva as trajetórias, os alvos e os intervalos de lançamento. Em `src/vfx-fogo.js` e `src/fundo.js`, a Lâmina de Fogo usa uma superfície estreita com cálculo mais simples. Os contornos ficam mais definidos e o brilho mais discreto. As prévias em `docs/PROGRESSO-VFX.md` refletem o novo desenho.
- **Execução.** `src/animacoes.js` e `src/vfx.js` reutilizam a fila, com um lote local por quadro e sem sobrepor envios. Em dispositivos com `pointer: coarse`, as cinco magias usam a cadência econômica de até 30 atualizações por segundo e menos partículas. Cada atualização vetorial transporta mais coordenadas. As regras, os tempos, o gasto e os eventos compartilhados continuam iguais.
- **Medição.** Medianas aproximadas do desenho em Skia na CPU com grade de 150 px, nas mesmas cenas, do lançamento ao fim. Em ms por quadro, Lanças de Terra passou de 22,2 para 0,4, Estouro Flamejante de 50,2 para 1,6, Explosão Ígnea de 5,9 para 0,3, Lâmina de Fogo de 4,1 para 2,5 e Mãos Flamejantes de 62,0 para 0,3. Em teste separado do SDK com cópia das mensagens em memória, o custo mediano de montar e copiar cada atualização no modo de toque ficou abaixo de 0,3 ms. Essas medições locais não estimam o FPS do Owlbear.
- **Verificação.** Compilação, biblioteca, 12 arquivos de teste .mjs, 249 verificações de ponta a ponta e 9 testes do Mestre passaram. O simulador SVG passou a interpretar curvas quadráticas. Conferidos 672 quadros das áreas padrão e 1.344 com variação de tamanho no Skia. Na verificação final em Chromium com toque simulado e CPU limitada em 4×, todas as cinco animações terminaram sem resíduos. Repetidas as 13 verificações com dois clientes simulados. Falta validar em aparelho físico e sala real.
- **Reversão.** Usar `git revert` neste commit.

---

## 0.22.0 — As quatro magias de Fogo · Codex · main · 2026-12-18

- **Livro e escopo.** Fogo 24–27 conforme os verbetes de Almas Impuras 2e, Alta Qualidade, páginas impressas 90, 91, 94 e 95. Custos, regras de alcance, durações, condições e dano continuam como estavam.
- **Áreas.** Em `src/vfx-fogo.js` e `src/animacoes.js`, Estouro Flamejante acende o contorno e expele um anel de brasas. Explosão Ígnea forma um leque curto. Mãos Flamejantes acumula calor e solta duas frentes de fogo sobrepostas. Os cones respeitam a direção e a origem que a mira confirmou. Cada área usa uma superfície local com recorte pela grade.
- **Lâmina de Fogo.** A representação da arma acende ao lado do token do portador e apaga da ponta ao cabo. `vigiarSustentados` em `src/fundo.js` acompanha a mesma lista compartilhada que Terra e evita repetir a conjuração ao receber o evento. A fase ativa usa o relógio local. A mesa escolhe o portador e controla a arma metálica.
- **Trevas.** O autor pediu diferença clara de movimento e potência entre os graus I e II. Direção registrada em `docs/DIRECAO-VFX.md` para Palma de Thenebris, Redirecionar Ataque e Taqat Thenebris. Os dois PDFs disponíveis no Drive em 18/12 traziam apenas Taqat nos dois graus. O catálogo já inclui os três pares. Consultar a 0.19.0 e conferir a edição atualizada ao chegar a Trevas. Aguardar avaliação de Fogo antes de Eletricidade.
- **Testes.** Passaram `npm run build`, `npm run docs`, os 12 arquivos de teste em `teste/*.mjs`, incluindo `teste/fogo.mjs`, as 249 verificações de `npm run e2e` e os 9 testes de integração do Mestre. O Skia compilou os cinco desenhos e respeitou a mira em 672 quadros de teste com oito direções, dois tamanhos de token e ambas as qualidades. Prévia e roteiro em `docs/PROGRESSO-VFX.md`. Falta conferir numa sala real e em celular físico.
- **Reversão.** Usar `git revert` neste commit.

---

## 0.21.3 — Ajudante vinculado ao token e desempenho das Lanças de Terra · Codex · main · 2026-12-18

- **Ajudante de Terra** agora exige escolher no mapa ou na lista um token diferente do conjurador com barra ativa e PV positivos. O alcance padrão continua em 7,5 m. Se o alvo ficar indisponível durante o pagamento, a mira volta à seleção sem debitar PM.
- **Vínculo e término.** `src/conjurar.js` guarda o ID em `efx[].alvos[0]` no conjurador. `src/fundo.js` e `src/ajudante.js` encerram apenas essa conjuração quando o token chega a 0 PV ou é excluído, mesmo com os desenhos desligados. Um cliente com permissão de edição do conjurador grava a mudança. Ao carregar a cena, ele também confere vínculos pendentes. Ocultar mantém a magia. Conjurações antigas com apenas coordenadas seguem até expirar, ser encerradas ou substituídas.
- **Animações.** Em `src/vfx-terra.js`, cinco fragmentos orbitam o ajudante usando o relógio local do renderizador. As Lanças limitam o cálculo das facetas e dos estilhaços à região visível. Em `src/animacoes.js` e `src/vfx.js`, as três entram e saem em lote com o mesmo relógio e preservam os disparos escalonados. O SDK só recebe os projéteis que mudaram.
- **Desempenho.** No Skia local em CPU, a mediana para desenhar as três lanças passou de cerca de 116 ms para 18 ms por quadro em ensaios de 104 quadros com raio de token de 75 px. O simulador registrou uma inclusão e uma remoção por trio em ambas as qualidades. A fluidez em aparelho físico e numa sala real ainda precisa de verificação.
- **Verificação.** Passaram `npm run build`, os 11 arquivos `teste/*.mjs`, as 246 verificações de `npm run e2e` e os 9 testes do Mestre. `npm run docs` não alterou a biblioteca. A mesa simulada cobriu dois clientes, ocultação, alvo inválido antes do débito, 1 e 0 PV, cura após o fim e exclusão durante a formação.
- **Retomada.** Ver a prévia e o roteiro de teste em `docs/PROGRESSO-VFX.md`. Aguardar avaliação da mesa antes de começar Fogo.
- **Reversão.** Usar `git revert` neste commit.

---

## 0.21.2 — Desativar as Asas Demoníacas · Claude (Opus, sessão claude.ai/code) · main · 2026-12-18

- **Pedido do autor:** no voo do demônio, poder desativar também. Antes, com as asas ativas, Voo e altitude só permitia pousar (as asas ficavam até o fim do minuto).
- **`src/painel.js`, seção Voo e altitude:** botão "Desativar Asas Demoníacas" (`data-a="desativarasas"`). Faz o mesmo que o fim do minuto em `iniciativa.js` (`asasR` 0 e altitude 0, `vooAtivo` falso) e não devolve o uso. Entra no histórico ("Desativou as Asas Demoníacas") e pode ser desfeito.
- **Mantido:** Pousar continua mantendo as asas, e o botão das asas no menu do token segue desligado enquanto elas estão ativas.
- **Testes:** `teste/e2e.cjs`, "desativar as Asas Demoníacas" (asas somem e o uso não volta); passaram `npm run build`, os `teste/*.mjs` e o e2e (235 verificações).
- **Reverter:** `git revert` deste commit.

---

## 0.21.1 — Atalhos da janela Mais no PC · Claude (Opus, sessão claude.ai/code) · main · 2026-12-18

- **Pedido do autor (vídeo no PC):** a barra de atalhos do alto não se movia. A barra de rolagem é escondida e a roda do mouse só rola na vertical.
- **`src/painel.js`:**
  - a barra ganhou o embrulho `.atalhos-w`, com as setas `.atseta` (`data-as`) que andam 70% da largura e somem nas pontas (`setasAtalhos`, que acompanha o `scroll`);
  - a roda do mouse sobre a barra rola na horizontal (`wheel` com `passive: false`);
  - arrastar com o mouse (`pointerType` mouse) rola a barra, e soltar depois de arrastar não abre a seção (`click` em captura);
  - o atalho tocado se ajusta à vista.
- **`src/estilo.css`:** setas só com `pointer: fine` (no celular, nada muda), cursor de mão e, durante o arraste, `pointer-events: none` nos botões.
- **Testes:** `teste/e2e.cjs` confere a roda do mouse, a seta e o arraste sem abrir seção; passaram `npm run build`, os `teste/*.mjs` e o e2e (234 verificações).
- **Não verificado:** touchpad de notebook (rolagem horizontal de dois dedos já é nativa) e o Owlbear real no Windows ou Mac.
- **Reverter:** `git revert` deste commit.

---

## 0.21.0 — Favoritos na conta, ordem da janela Mais, seções por classe, celular deitado · Claude (Opus, sessão claude.ai/code) · main · 2026-12-18

- **Pedido do autor (com vídeo do celular deitado):**
  - favoritos acompanham a conta do jogador;
  - com o celular deitado apareciam duas barras de rolagem;
  - os atalhos do alto rolavam duros;
  - nova ordem das seções;
  - seções que só aparecem para cada classe, como o Surto do Elementar.
- **Favoritos na conta:**
  - `src/app-ficha.js` ganhou `lePrefs` e `gravaPrefs`. O campo próprio `owlbear` do documento `users/{uid}` guarda `{fav, pre, at}`; a gravação usa `updateMask` só desse campo, sem tocar em `ficha`/`dados` do app e do TCG.
  - Em `src/painel.js`, `mudaPrefs`/`enviaPrefs` (envio 0,7 s depois) e `puxaPrefs` ao abrir a janela: vence o `at` mais novo.
  - `ai-obr:efxuid` evita levar os favoritos de uma conta para outra.
  - Sem conta do app, tudo fica no aparelho como na 0.20.0.
  - A regra do Firestore (cada um lê e grava o próprio documento) já permite o campo.
- **Celular deitado:**
  - `janela()` abre as janelas com a altura limitada à da tela (`OBR.viewport.getHeight()`). Antes eram 620 px fixos, o que fazia o Owlbear criar a segunda rolagem.
  - Com `max-height: 520px`, o nome some e o ✕ fica na linha dos atalhos.
- **Atalhos:** sem `scroll-snap`, `touch-action: pan-x` e sem encolher no toque (só muda a cor).
- **Ordem (`ORDEM`, `ordena`, reordena os `<details>` no DOM):**
  - Barras;
  - Magias e Habilidades;
  - Habilidades com usos;
  - Condições (Vínculos logo depois);
  - Surto Elemental e seções das classes;
  - Voo;
  - Mana;
  - Efeitos e Magias;
  - Modificadores;
  - Ficha do app (primeira enquanto o token não está vinculado);
  - Mestre;
  - Histórico.

  Os atalhos seguem a mesma ordem.
- **Seções por classe (`CLASSES`, `secoesClasse`, `habGerais`, com os nomes do livro):** os cartões de cada classe saíram de Habilidades com usos e só aparecem para quem tem a classe na ficha do app.
  - Servir Divindade (Paladino);
  - Fúria Incontrolável (Berserker);
  - Presa Jurada e Foco de Caça (Caçador);
  - Segredos da Natureza (Discípulo de Gaia, com os segredos para ligar);
  - Resiliência e Postura Defensiva (Escudeiro);
  - Estrategista e Grito de Guerra (Guerreiro);
  - Mente Paciente (Monge);
  - KIAI e Sentō no Kata (Samurai).
- **Elementar:** Dobrador de Essência vai para dentro de Surto Elemental. A seção Surto e o ✦ do menu só aparecem para o Elementar ou com o Surto ativo. Assassino não tem habilidade com usos na extensão, então não ganhou seção.
- **Habilidades com usos:** fica com o que não é de classe (raça, talentos) e o cartão do Surto (usos e rodadas). O Descanso continua ali e recupera tudo.
- **Correções:** o atalho do menu (`grupo`) abre a seção da classe com `abre()`. O `toggle` de uma seção já aberta, recriada num redesenho, não rola mais a janela.
- **Testes:**
  - passaram `npm run build`, os `teste/*.mjs` (o novo `teste/prefs.mjs` confere o campo `owlbear`) e `npm run e2e`;
  - no e2e, a ordem nova, a seção do Paladino e os atalhos para Servir Divindade e Habilidades;
  - fotos em pé e deitado enviadas ao autor.
- **Não verificado:**
  - os favoritos numa conta real em dois aparelhos (o envio só foi conferido com o Firestore simulado);
  - `OBR.viewport.getHeight()` num Owlbear real com o celular deitado;
  - a rolagem dos atalhos com o dedo.
- **Reverter:** `git revert` do commit 0.21.0. O campo `owlbear` na conta fica sem uso.

---

## 0.20.0 — Interface no celular, Magias e Habilidades, Efeitos e Magias · Claude (Opus, sessão claude.ai/code) · main · 2026-12-18

- **Pedido do autor (com vídeo do painel no celular):** melhorar a interface só na extensão (no APP não). O autor aprovou as fotos de antes e depois, pediu a tela de carregando e pediu para não forçar o teclado numérico.
- **`src/painel.js`, janela Mais (`av`):**
  - `.avtopo` fixo com o nome e `ATALHOS` (`atalhos()`, `abreSec()`), na ordem do uso na mesa: Magias, Efeitos, Condições, Habilidades, Modificadores, Surto, Voo, Barras, Mana, Vínculos, Ficha do app, Mestre, Histórico. Condições e Efeitos mostram quantos estão ativos.
  - Abrir uma seção fecha as outras (no `toggle`, só no `av`) e rola até ela. Isso muda o comportamento anterior; o autor aprovou.
  - `focusin` rola o campo focado para o meio da tela no toque, para o teclado não cobrir.
  - A ordem das seções de 0.17.1 foi mantida. Só entrou `bib` depois de `efx`.
- **Seção `efx`** renomeada para **Magias e Habilidades**: efeitos ativos e só o que o personagem possui (`doPers`, agrupado por Magias, classes e Talentos). A lista completa e os genéricos saíram dela.
- **Nova seção `bib`, Efeitos e Magias** (`biblioteca`, `cartaoEf`, `filtraBib`):
  - abas ★ Favoritos e Todos;
  - busca;
  - filtros Tipo (Magias, Habilidades de classe, Talentos, Genéricos, Criados por mim), Classe e Mana (inclui "Cor do personagem");
  - ★ em cada cartão. Os favoritos ficam no topo de Todos e têm aba própria.
- **Efeitos criados pelo jogador:** nome, visual (`TIPOS`), cor (elemento ou mana), contínuo e rodadas.
  - Tocar toca a animação para a mesa (`EFX`). Se for contínuo, entra em `f.efx` do token com `criado: true`.
  - Para apagar, toque duas vezes no ✕.
  - Favoritos, filtros e efeitos criados ficam no aparelho: `localStorage` `ai-obr:efxfav`, `ai-obr:efxpre` e `ai-obr:efxfil`. Nada novo vai para a cena além do `efx` já existente.
- **Teclado:** os campos `type="number"` de `painel.js`, `painel-modificadores.js`, `iniciativa.js` e `principal.js` viraram `type="text"` com `data-num`, sem `inputmode`, para abrir o teclado normal. A altitude não usa mais `valueAsNumber` e aceita vírgula. Os seletores CSS trocaram `[type=number]` por `[data-num]`.
- **`src/estilo.css`, bloco 0.20.0:**
  - campos sem estilo escuros (antes alguns ficavam brancos: usos, altitude);
  - `:active` com escala e brilho;
  - cabeçalhos de 48 px com seta que gira;
  - conteúdo das seções com `secAbre` (só transform e opacidade);
  - alvos de 44 px com `pointer:coarse` na janela Mais;
  - no menu, CA ± de 30×32, condições de 34 px e rolagens de 32 px;
  - `overflow-x: clip` na janela Mais, para o topo fixo funcionar;
  - estilos de `.efc`, `.bib-fil` e `.efp`;
  - `.carregando`.
- **`src/comum.js`:** `alturaMenu` acompanha os ícones maiores: faixa 42 + 40 por linha de 6, rolagens 42.
- **`painel.html` e `app.html`:** fundo escuro já no HTML e "Carregando…" com anel girando até o primeiro desenho. Antes aparecia um quadro cinza vazio.
- **Testes:**
  - passaram `npm run build` e os dez `teste/*.mjs`;
  - `npm run e2e` mudou em três pontos: a ordem esperada inclui `bib`; atalhos reabrem Habilidades e Surto (uma seção por vez); novas verificações de Favoritos, filtro de mana e efeito criado contínuo no token;
  - fotos antes e depois enviadas ao autor (mesa de teste, 360 px);
  - resultado final: 230 verificações de ponta a ponta.
- **Não verificado:** celular real dentro do Owlbear (teclado, altura real do menu, rolagem com o dedo) e retrato ou paisagem em aparelho.
- **Reverter:** `git revert` do commit 0.20.0. Os dados no `localStorage` ficam e são ignorados.

---

## 0.19.0 — Palma de Thenebris I e II, Redirecionar Ataque I e II · Claude (Opus, sessão claude.ai/code) · main · 2026-12-18

- **Pedido do autor (com as páginas novas por imagem):** Palma de Thenebris passa a se chamar Palma de Thenebris I e Redirecionar Ataque passa a se chamar Redirecionar Ataque I. Entram as versões II: Trevas, Incomum, 12 PM. As imagens das II diziam "Comum" (a Palma II com 8 PM); segui o pedido escrito, como no APP, e anotei a dúvida.
- **`src/efeitos.js`, `src/areas.js`, `src/opcoes-magia.js`:**
  - nomes novos;
  - Palma I = `circulo` t 1,5, al 12;
  - Palma II = `circulo` t 3, al 12;
  - custos 8/12 e 8/12.
- **`src/comum.js`:** `NOMES_ANTIGOS`, `nomeAtual` e `nomesAtuais`, usados em:
  - `efeitoDe` e `magiaDe`;
  - `app-ficha.js` (`mag`, `foco`, `dv.m`) e `sinc.js` (`foco`);
  - `custo.js` (Foco);
  - `painel.js` (`doPers`);
  - `principal.js` (magias do personagem);
  - `animar()` em `animacoes.js`.

  Efeitos, fichas e eventos de aparelhos antigos com o nome antigo continuam funcionando.
- **`src/animacoes.js`:** a Palma I mantém a animação anterior, que já cobria duas casas, igual à nova área. A Palma II é a mesma mão no dobro do tamanho, com:
  - anel dourado externo;
  - seis runas em órbita;
  - contorno dourado na mão;
  - nove fendas;
  - duas ondas no impacto.

  Redirecionar Ataque I mantém o portal de três arcos que já tinha (tipo `tele`). A II acrescenta arcos dourados em contrarrotação, um núcleo luminoso e quatro setas de desvio. Não mexi na série VFX (Água/Terra/Fogo) nem na ordem "avaliar Terra antes de Fogo".
- **Fora do escopo:** sem cálculo automático do dano redirecionado. A mesa continua resolvendo dano, ataque e salvaguarda, como nas outras magias.
- **Testes:** `teste/animacoes.mjs` confere 56 magias, áreas, custos, que a II tem mais traços que a I e que o nome antigo anima igual ao novo, além de `paraToken` com nomes antigos. Também atualizados `teste/custo.mjs` (Foco com nome antigo) e `teste/e2e.cjs` (56 magias no painel; Palma I confirmada como círculo de raio 1 casa). Passaram `npm run build`, `npm run docs` (regenerou `docs/BIBLIOTECA.md`), os dez `teste/*.mjs` e `npm run e2e` (225 verificações).
- **Não verificado:** sala real do Owlbear no celular/PC e a aparência das animações em tela real (só inspeção das geometrias).
- **Reverter:** `git revert` deste commit; a publicação no Pages volta sozinha com o push.

---

## 0.18.0 — VFX de Terra 16–23 · Codex · main · 2026-12-18

- O autor corrigiu o pedido da etapa para Terra. Conferidos os oito verbetes do capítulo 7 de Almas Impuras 2e — Alta Qualidade (Drive, páginas 87–91 e 94) e as decisões em docs/DIRECAO-VFX.md. Água continua como estava. Prévia das oito magias em docs/PROGRESSO-VFX.md.
- src/vfx-terra.js, animacoes.js, fundo.js e vfx.js. Constructo na casa escolhida, placas, rocha em arco, crosta, lâminas em órbita e em ataque, quatro linhas de proteção, rachadura e poeira por casa e três lanças em cadência. Cada cliente usa a ficha para abrir e encerrar os sustentados. Recuperar a cena restaura os efeitos ativos sem repetir a entrada. A fila de animação local pode cancelar a formação. Fissura preserva terreno difícil e Cego.
- src/terra.js, mira.js, painel.js, comum.js e conjurar.js. Dança guarda três lâminas no efeito ao conjurar. Botão para quem controla o token. A confirmação revalida a mira, o ID e o saldo. Cada uso retira uma lâmina sem outro débito de PM. Até 1,5 m o visual é de corte, acima disso até 9 m é de arremesso. O Ajudante valida alcance e ocupação. Arremessar Rocha usa o alcance de 15 m. A mesa controla ações, dano, salvaguardas, efeitos numéricos, armadura em uso e o token móvel do Ajudante.
- Compilação, geração da biblioteca, dez scripts .mjs, 225 verificações com SDK simulado em Chromium e nove testes do Mestre passaram. Testes por toque nos dois painéis, dois clientes simulados, trajetória nas oito direções e renderização Skia. O aviso anterior do Vite sobre fontes.css permanece com o CSS presente em dist. Pendente conferir em sala real no celular e no computador. Aguardar a avaliação de Terra antes de Fogo.

## 0.17.1 — Ordem do painel do token e revisão de Água · Codex · main · 2026-12-18

- Em src/painel.js, apenas reposicionados os blocos de avancado(). Barras e contadores, Efeitos, Modificadores, Habilidades, Condições, Surto, Voo, Mana, Ficha, Mestre e Histórico. A seção condicional Vínculos continua logo após Condições. Títulos, conteúdo, permissões, estilo e atalhos preservados.
- teste/e2e.cjs agora confere a ordem dos 11 identificadores. Compilação, npm run docs, nove scripts .mjs e 209 verificações de ponta a ponta passaram. Por toque simulado em 355 px, mestre e jogador abriram e fecharam todas as seções disponíveis, respectivamente 11 e 10.
- Água 05–15 já implementada na 0.14.0. Compilados em Skia 11 desenhos de lançamento e sete contínuos. A prévia em docs/PROGRESSO-VFX.md mostra as 11 magias com alvos de exemplo. Código de animação preservado. Pendente testar em sala real e celular físico e receber a avaliação de Água pelo autor antes de Terra.

## 0.17.0 — Modificadores elementais e custo de mana editável · Codex · main · 2026-12-18

- Painel ± em src/painel-modificadores.js e painel.js. Escolha opcional de elemento na criação e no efeito ativo. Atalhos negativos para CA, PV máximos, PM máximos e PV temporários. Valores personalizados com sinal. Bônus e penalidade sem nome têm fontes distintas. Repetir um nome renova a fonte.
- src/modificadores.js, fundo.js e vfx-modificadores.js. Os clientes leem o mesmo estado do token e desenham os efeitos localmente, sem enviar quadros. As três marcas verdes e vermelhas sem haste ocupam lados distintos, mesmo quando os valores se anulam. Sem animação preserva os indicadores. Oito materiais e seis movimentos. A Cura exibe sinais de + verdes. A Barreira ilumina a malha sobre o retrato sem acrescentar um ícone. As duas usam uma só camada interna. Prévias em docs/MODIFICADORES.md.
- conjurar.html, src/confirmar.js, custo.js e conjurar.js. Custo final manual inteiro a partir de zero com percentual sobre a base original. Botões continuam usando o subtotal após Foco. Conferir o saldo na edição e no débito. Mudança de Foco ou mana primordial exige rever o custo.
- Compilação, npm run docs, nove scripts .mjs, 208 verificações em Chromium com SDK simulado e nove testes de compatibilidade do Mestre passaram. O simulador cobre dois clientes e a remoção independente da Cura e da Barreira. Renderização em Skia das 48 combinações em dois instantes. Após retirar o ícone da Barreira, nova compilação, testes .mjs e renderização em Skia. O aviso antigo do Vite sobre fontes.css permanece com o arquivo presente em dist. Pendente validar em celular físico e em sala real com outras pessoas.

## 0.16.0 — Modificadores temporários · Codex · main · 2026-12-17

- Sobre a 0.15.0. O autor aprovou somar fontes diferentes e renovar a mesma, tempo de jogo (10 rodadas por minuto, 600 por hora), Fúria e Surto pelo livro e o grupo de posturas e efeitos com duração. As demais habilidades situacionais e magias não foram automatizadas. Referências no Drive, Almas Impuras 2e - Alta Qualidade e Ficha Almas Impuras 2e V 1.1, conferidas com os dados da Ficha.
- Modelo em src/modificadores.js, comum.js, app-ficha.js e sinc.js. app.dados traz escores e componentes dos testes, inclusive no vínculo antigo. temporarios identifica as fontes e ajustes registra as diferenças materializadas. assinatura e doToken removem as parcelas temporárias. Uma Fúria concede e retira PV também no saldo. PV temporários gastos não reaparecem na renovação. Nível de cada habilidade vem da classe. Usos de descanso conservam a base da conta.
- Painel ± em painel.js, painel-modificadores.js e estilo.css. Atalhos, personalizados, atributos ausentes, limite de DES, testes, arma tocada, dano físico com RD, relógio em rodadas, descanso e encerramento. Iniciativa e rolagens usam os derivados. Animação opcional reaproveita os efeitos locais de fundo.js e voo.js.
- Habilidades e condições em automaticos.js, habilidades.js, condicoes.js, beneficiarios.js, conjurar.js, iniciativa.js e terreno.js. Mira para beneficiários, conferência de edição no destino e término pela fonte. A decisão de interceptar, identificar quem derrubou um alvo, indicar aliados, qual arma foi tocada e qual dano é físico continua com a mesa. Ver docs/MODIFICADORES.md e README.
- Compilação por etapa e final, npm run docs, oito scripts .mjs, 183 verificações npm run e2e em Chromium com SDK simulado e nove testes do Mestre passaram. O aviso do Vite sobre fontes.css é anterior e o CSS está em dist/. A mira também foi testada com Grito, Cura Acelerada, Olhar e Segredo Viçoso no simulador. Pendente conferir aparelho físico, renderização no Owlbear e sincronização real com conta e dois jogadores. Para reverter, encerre antes os modificadores da sala e reverta este commit.

## 0.15.0 — Custo das magias e Foco Elemental · Codex · main · 2026-12-17

- Integrado sobre 0.14.0. Mantidos os efeitos de Ar e Água, terreno, seleção de alvos, engrenagem de alcance e duração e ajustes das barras. Esta versão não inicia a etapa Terra.
- Em `src/efeitos.js`, os 54 custos em PM foram conferidos com `src/dados.js` da Ficha. `src/app-ficha.js` separa `app.foco` da lista combinada de magias. `src/sinc.js` também recupera o Foco nos vínculos antigos com data igual sem substituir os saldos. Quem importou uma ficha sem conta antes dessa versão precisa reimportá-la.
- `src/custo.js`, `src/conjurar.js`, `src/confirmar.js`, `conjurar.html` e `src/principal.js`. Depois da mira, o Foco aplica +50% se o elemento diferir da mana primordial definida. Equinócio tem Luz e Trevas. Invocar Espírito da Natureza I usa a escolha da besta. Arredondamento para cima após o Foco e novamente após o percentual manual sobre o subtotal. O padrão é 0%. Repetir o botão zera o ajuste.
- A página de fundo valida o custo e o saldo no token antes de movimentar, aplicar o efeito e transmitir. O débito e o efeito contínuo entram juntos no histórico. Cancelar, alvo inválido ou PM insuficientes não gastam. Habilidades e desenho livre não recebem custo de magia. README, guia de expansão, versões e manifestos atualizados.
- Passaram build, docs, os sete testes .mjs, os nove testes de compatibilidade do Mestre e 169 verificações de ponta a ponta em Chromium com o SDK simulado. Cobertura adicional em `teste/custo.mjs`, `teste/e2e.cjs` e `teste/obr-falso.js`. Conferir também em sala real com Ficha vinculada. Reverter o commit restaura a versão anterior.

## 0.14.0 — Etapa de Água · Codex

- O autor aprovou Ar. A correção de barras 0.13.2 foi publicada e conferida antes desta etapa. Retomada detalhada em docs/PROGRESSO-VFX.md. Encerrar aqui para teste de Água antes de iniciar Terra.
- Lidos os 11 verbetes de Água no PDF Alta Qualidade. src/vfx-agua.js, src/animacoes.js e src/fundo.js usam os efeitos locais, o relógio e o orçamento de Ar. Fases contínuas com tempo nativo e encerramento por remoção da área. SRC_OVER para conservar os vermelhos também em mapas claros. A conjuração segue pelo canal EFX sem transmitir quadros.
- 05 Absorção Sanguínea puxa fios da vítima até o conjurador. 06 Bênção de Aqua reúne gotas do ambiente. 07 Cacos de Gelo forma um leque e recristaliza no acerto. 08 Chão Escorregadio cobre o quadrado com uma película de gelo. 09 Deteriorar Ferimento usa uma gota e espinhos. 10 Estouro Gélido ergue cristais no cubo. 11 Flecha de Sangue sai da vítima do ataque. 12 Flecha Gélida leva o frio às casas adjacentes no acerto. 13 Névoa Congelante segue o cone confirmado. 14 Nuvem de Neblina forma uma esfera persistente. 15 Sede Carmesim pulsa na ferida e depois no atacante.
- src/conjurar.js, confirmar.js e opcoes-magia.js mantêm a engrenagem, ajustam o alcance das magias de Água em metros e permitem que a mesa informe o acerto em 07 e 12. Na 11, a vítima inicial e o alvo podem coincidir. O limite entre eles é de 1,5 m salvo ajuste da mesa. O evento informa a primeira vítima separadamente para preservar o alvo final.
- src/agua-cena.js acompanha apenas os efeitos em curso. A primeira perda de PV ou PV temporários durante 09 dispara o visual quando registrada no token. Reduzir apenas o máximo, entrar na sala e gastar mana não disparam. A remoção por ID não altera outros efeitos. Dano, cura, acerto, salvaguardas e condições dependentes de teste permanecem manuais.
- 159 testes de interface em Chromium com SDK simulado, compilação Vite, 109 efeitos percorridos, 18 shaders de Água compilados em Skia 144 e vídeo demonstrativo pré-renderizado. Validar fluidez e sincronização entre clientes reais, inclusive após saída do conjurador.

## 0.13.2 — Resposta das barras no celular · Codex

- O autor aprovou Ar e pediu publicar a correção de PV, PM e barras extras antes de continuar Água. Esta versão contém só a correção das barras. Ponto de retomada em docs/PROGRESSO-VFX.md.
- fundo.js usa o relógio de envio para agrupar os desenhos por toque, com uma chamada em andamento e até 30 atualizações por segundo. Sai a espera fixa de 80 ms além do tempo do SDK. A interpolação usa o instante do envio e, depois do quadro inicial, só troca os comandos do traçado. Mantém o pulso, o trecho perdido, a subida dos números e o modo Desempenho. Corrigida também a contagem de números simultâneos de PV e PM. A seleção e as regras da sala são reutilizadas entre os eventos do SDK no fundo e na lista de personagens.
- geometria.js usa até quatro curvas cúbicas por barra. Os 40 casos de teste/barras.mjs passaram de 49.847 para 13.584 caracteres de comandos JSON. A mesa simulada em teste/mesa.js também desenha as curvas. A prévia dos ajustes e os demais efeitos continuam com a geometria original.
- painel.js preserva os campos das barras manuais em alterações de saldo e máximo. Ações rápidas consecutivas do mesmo tipo aguardando a gravação podem compartilhar a próxima atualização. Cada toque é aplicado ao saldo em ordem, com verificações pós-dano e histórico. Uma ação diferente ou outro token abre novo lote. Sem alterar o protocolo da Ficha.
- Testar no aparelho em qualidade Alta. Tocar em Dano, Cura, − PM e + PM, editar com sinal uma barra manual e o máximo dela e verificar os dois painéis, o token e o histórico. Verificar em mesa real com vários jogadores. Testes locais em Chromium com SDK simulado e scripts barras, usos, terreno, animacoes e vfx. 147 testes de interface passaram. Em quatro cliques alternados de dano e cura no painel de toque em Chromium, primeiro quadro em 28–55 ms (antes 103–112 ms), 15–16 quadros por transição (antes 7). Sem medição de FPS em telefone físico.

## 0.13.1 — Desempenho dos VFX de Ar · Codex

- O autor aprovou o visual e relatou lentidão no PC e celular. Etapa ainda em Ar, aguardando novo teste da mesa. Água não foi iniciada.
- Em `src/vfx.js`, os lançamentos compartilham o relógio e uma chamada local por quadro. Passar os itens ao SDK evita a consulta e a cópia do shader a cada atualização. Só posição e parâmetros mudam. Se a página de fundo não receber requestAnimationFrame, o temporizador acompanha a cadência em vez de esperar 100 ms por quadro. A fila aguarda o SDK, ignora quadros atrasados, usa o tempo real e libera os recursos. Meta de 60 quadros/s em qualidade normal e 30 em Desempenho. O limite continua em 12 lançamentos e 10 partículas, com 3 partículas sob carga ou em Desempenho.
- `janelaAr` em `src/vfx-ar.js` acompanha a frente do efeito em vez de pintar todo o retângulo entre os extremos. Em `src/animacoes.js` o ponto inicial e o destino continuam nas mesmas coordenadas do mapa. Manter os tempos de avanço em sincronia com os shaders. O corte descarta espaço transparente, o tufão e os laços de vento usam projeções em vez de ângulos por pixel. As extremidades mais fracas do brilho são recortadas. Nenhuma alteração no broadcast, regras da magia ou duração.
- Medição local com Skia 144 em CPU, média de 49 quadros por lançamento, 86 px por casa, deslocamento de quatro casas em cada eixo ou efeito pessoal. Apenas o desenho do shader em ms por quadro, antes e depois. Fissura no Ar 113,92 → 18,18. Passos Leves 15,68 → 3,55. Retorno 58,62 → 9,74. Volí Tyfónas 186,10 → 15,64. O teste não mede FPS no cliente do Owlbear. Verificar na sala com dois clientes, zoom alto, lançamentos simultâneos e Passos Leves ativo.
- `node teste/vfx.mjs` valida o SDK com ponte simulada, relógio de fundo sem callbacks de tela, fila lenta, cancelamento e coordenadas. Executar também `node teste/animacoes.mjs`, `node teste/terreno.mjs`, `node teste/usos.mjs`, `npm run build`, `npm run docs` e `npm run e2e`. Os 143 testes de interface passaram em Chromium com a sala simulada.

## 0.13.0 — Etapa 2 dos VFX, Ar e ajustes da conjuração · Codex

- docs/DIRECAO-VFX.md registra 54 verbetes pela ordem da revisão e as decisões do autor. Parar para teste de Ar. Não iniciar Água antes dele. O código dos demais elementos ainda usa as animações anteriores.
- vfx.js tem funções SkSL compartilhadas para curvas, brilho, rastros, corte, raios, estilhaços, ondas e partículas. Efeitos de Ar usam um item local aditivo PLUS e atualizam só prog, com requestAnimationFrame, tempo real, modo leve, até 12 emissões e 10 partículas por efeito (3 sob carga ou modo leve). Liberação no finally e cancelamento ao fechar a cena. Sem tráfego de rede por quadro.
- vfx-ar.js e animacoes.js tratam 01 Fissura no Ar (arco e rasgo espacial), 02 Passos Leves (fios e laços persistentes), 03 Retorno (trajeto confirmado ou vento localizado se já se moveu) e 04 Volí Tyfónas (tufão e pulso sônico). Sem rolagem nem empurrão automático. fundo.js registra o efeito contínuo dos tornozelos.
- conjurar.html, confirmar.js e conjurar.js usam a mesma mira e o mesmo broadcast. A engrenagem só muda esta conjuração. Ajustes de r substituem a duração do livro, inclusive zero. O alcance explícito filtra alvos e pontos e é revalidado antes da confirmação. Em áreas que partem do conjurador o ajuste tamanho usa a grade, até 60 m. Em magias pessoais com alvo único, preencher alcance libera outro alvo. Campos vazios retomam os valores anteriores. Para alcance de arma, cabe à mesa informar os metros.
- opcoes-magia.js guarda referências de alcance da Ficha e valida as escolhas iniciais. O evento e o efeito persistente registram fase em Equinócio e besta e mana em Invocar Espírito da Natureza I. A animação específica desses dois fica para suas etapas.
- npm run build, node teste/usos.mjs, node teste/terreno.mjs, node teste/vfx.mjs, node teste/animacoes.mjs e npm run e2e. Os 143 testes de interface são em Chromium com SDK simulado. Cinco shaders validados à parte com Skia 144. Pendente medir taxa de quadros e observar sincronização entre clientes reais. O vídeo local a 60 fps é pré-renderizado.

### Também em 0.13.0 — Fissura, terreno e régua · Codex

- terreno.js compartilha as casas de Fissura entre animacoes.js, fundo.js e painel.js. Condição Cego derivada das áreas visíveis na cena, sem gravar na conta nem editar outro token. Dura enquanto houver poeira sobre qualquer casa ocupada. Mantém cegueira de outra origem. Caído exige teste. Fissura no Ar é independente.
- regua.js usa o mesmo mapa no arrasto e na medição. Distância geométrica preservada. Ao entrar em uma casa difícil, 2 unidades em reta, 3 na diagonal, sem somar áreas repetidas. Traçado reto por interpolação. Em trajetos com altitude positiva em uma das pontas, considera o trajeto aéreo. Passos do Vento ignora a dificuldade e Guardião do Refúgio ignora somente a natural. Chão Escorregadio exige salvaguarda, sem custo dobrado no texto.
- principal.js, areas.js e ferramenta-areas.js permitem classificar áreas livres como normais, difíceis naturais ou mágicas. Testes em teste/terreno.mjs, teste/animacoes.mjs e teste/e2e.cjs, incluindo retirar a magia sem mover o alvo. Conferir em mesa real.

- Integra as alterações paralelas até 0.12.2 (5abe637). Compartilhar régua transmite o custo correto. A chave do desenho inclui presença de poeira, e a atualização parcial de vitais não suprime a condição. As numerações locais 0.11.5 e 0.12.0 deste trabalho não foram publicadas separadamente.

## 0.12.2 — Resposta do painel e animações de vida no celular · Codex · main · 2026-12-17

- O autor pediu manter as animações. Em `src/painel.js` e `src/principal.js`, ao editar PV, PV temporários e PM, atualizamos os valores, os preenchimentos e o histórico sem reconstruir controles nem a lista de personagens. Mudanças de permissões, morte ou estrutura continuam com desenho completo. Em `src/iniciativa.js` usamos os tokens já recebidos no evento.
- `src/fundo.js` guarda os desenhos locais da extensão, reutiliza os planos de tokens inalterados e evita buscar toda a camada local a cada toque. No celular, reúne notificações próximas por 16 ms para o desenho. O envio à Ficha continua imediato pelo fluxo anterior. As animações retomam da posição desenhada quando a vida muda novamente. Preservados o trecho perdido, o pulso, os números flutuantes e as qualidades gráficas. Sem migração de dados.
- Comparação com 0.12.1 em Chromium com toque, CPU limitada em 4× e SDK simulado, oito personagens com ficha. Três rodadas de oito cliques programáticos alternando Dano 1 e Cura 1, a partir de 17 PV sem temporários. Mediana do clique até o primeiro quadro com o saldo correto no campo de PV caiu de 171 para 34 ms. Intervalos entre quadros acima de 50 ms passaram de 51/452 para 30/447. A mesa de teste usa SVG. Ainda é preciso verificar o FPS em aparelho e sala reais.
- Atualizados `docs/EXPANDIR.md`, versões, manifestos, `teste/obr-falso.js` e `teste/e2e.cjs`. Passaram 129 verificações de ponta a ponta, incluindo toques seguidos, quadros intermediários, limpeza dos efeitos, morte e cura. Passaram também build, docs, testes de usos, animações e os 9 testes do Mestre com OWLBEAR. Reverter o commit restaura a versão anterior.

## 0.12.1 — Teclado padrão nas barras · Codex · main · 2026-12-17

- Por pedido do autor, src/ajuste.js e src/estilo.css deixam de exibir os três botões flutuantes ao editar no celular. src/painel.js usa campos de texto sem forçar teclado numérico nos ajustes com sinal. Enter ou saída confirmam. Vazio, sinal isolado e Esc cancelam. Preservado o seletor de quantidade para dano, cura e PM. Sem mudança de dados ou sincronização.
- Atualizados README, docs/EXPANDIR, versões e teste/e2e.cjs. Passaram npm run build, npm run docs, testes de usos e animações e 123 verificações de npm run e2e, incluindo toque sem sobreposição. Conferido em Chromium com toque simulado, sem aparelho físico.

## 0.12.0 — Ajustes com sinal, olho da régua e desempenho no celular · Codex · main · 2026-12-17

- src/ajuste.js, painel.js e estilo.css. Nos campos de barras, máximos, CA, contadores e usos, o saldo vira referência ao focar. Enter, saída do campo ou ✓ confirmam. Vazio, sinal isolado, texto inválido e Esc cancelam. Valor sem sinal substitui, + ou − opera sobre o valor lido na gravação. PV direto edita a barra escolhida. Dano continua absorvendo primeiro os PV temporários. Mantidos histórico, permissões e sincronização da Ficha.
- src/regua.js e public/acao/olho*.svg. Olho começa fechado e vale para medir e mover. Aberto envia apenas geometria e medidas pelo canal remoto br.almasimpuras/regua/linha. As réguas são locais por conexão, com limite de frequência e expiração após 3,6 s sem sinal. Fechar o olho mantém a linha própria. Sem alteração dos dados persistentes dos tokens.
- src/fundo.js agrupa quadros locais no toque, sem sobrepor chamadas de barras, pulsos e números flutuantes. Gera o caminho dos trilhos só ao construir itens. src/principal.js reutiliza o evento da cena. No Chromium com toque e SDK simulado, em 1,85 s após Dano 1 (sem PV temporários) ou −1 PM, 39 → 17 e 39 → 15 chamadas locais respectivamente frente à 0.11.5. Não mede FPS em aparelho físico.
- README, docs/EXPANDIR, versões de pacotes, src/comum.js e dois manifestos. Passaram npm run build, npm run docs, node teste/usos.mjs, node teste/animacoes.mjs e npm run e2e (122 verificações com teste/obr-falso.js e teste/e2e.cjs). Conferido o menu em larguras de 220 e 256 px. Pendente validar FPS e o olho em sala real com dois aparelhos atualizados. Reverter o commit restaura o comportamento anterior.

## 0.11.5 — CA, sincronização e controles de toque · Codex · 2026-12-17 · codex/sincronizacao-ca-barras

- src/app-ficha.js inclui CA na assinatura e em doToken, preserva zeros e compara os recursos pela habilidade ou nome para não repor outra barra alterada na conta. src/sinc.js rejeita leituras antigas e guarda a última atualização durante envios. O formato permanece compatível com a Ficha e o Mestre. Usar com Ficha 0.10.5 para combinar alterações simultâneas nos dois lados.
- src/painel.js enfileira gravações e mantém o controle montado no menu. src/estilo.css e src/comum.js trazem linha horizontal − / quantidade / +, repetição ao segurar e ações de 44 px. Conferido em 220 e 256 px. README e versões dos pacotes e manifesto atualizados.
- src/fundo.js reutiliza os itens recebidos do SDK e separa a sincronização da animação. Agrupa barra e trecho perdido, evita quadros sobrepostos e reduz chamadas no toque. Em 3 execuções no Chromium com toque simulado, um gasto de 1 PM em t1 gerou 39–44 chamadas locais de atualização em 1,85 s contra 78–87 na 0.11.4. Isso mede chamadas ao SDK simulado, não FPS.
- Passaram npm run build, node teste/usos.mjs, node teste/animacoes.mjs, npm run e2e (109 verificações incluindo CA, quatro gastos até zero com resposta lenta e seletor) e 9 testes do Mestre com OWLBEAR. Pendente validar em aparelho e sala reais com Firebase. Reverter o commit restaura a versão anterior sem migração.

## 0.11.4 — Limites de alvos por habilidade · Codex · 2026-12-17

- src/limites.js e src/conjurar.js aplicam as regras dos capítulos 3 e 7 do livro Alta Qualidade na mira do mapa, na lista e ao confirmar. Guardião do Refúgio usa mods(f).sab da ficha (inclui o ajuste manual existente), sem permitir o próprio caçador. Com modificador ausente ou não positivo a mira não admite alvos. Atualizar a ficha vinculada se necessário. Sem mudança no contrato da Ficha.
- Estrategista permite o próprio guerreiro e aliados. Grito de Guerra aceita outros aliados. Resposta Tática aceita um aliado. Todos a até 9 m, medidos entre as casas mais próximas com diagonal alternada. Mantido o teto técnico de 64 destinos do receptor. Não inferir facção pelo dono ou pela permissão de edição. Visão, audição, consentimento e condições de uso ficam com a mesa.
- Fado e Equinócio pedem até três escolhas distintas na área. Equinócio pede primeiro um centro até 9 m e considera criaturas no círculo de 6 m dentro do alcance de 9 m na seleção. animacoes.js preserva o contorno e só aplica a aura aos selecionados presentes na área, inclusive ao voltar. Preserva áreas antigas sem lista. Lanças de Terra permite repetir até três disparos a 15 m. Troca de Portais exige dois tokens distintos a 6 m.
- painel.js encaminha Cura Acelerada, Passos do Vento e Precisão Elétrica à mira de um alvo. Segredos Perfumado e Frutífero não abrem seleção coletiva. A mira relê a cena antes de confirmar e solicita revisão se a seleção encolher.
- Testes em teste/e2e.cjs (Chromium e SDK simulado) e teste/animacoes.mjs (modificador, distância, saída e retorno à aura). Rodar também node teste/usos.mjs e npm run build. Conferir ao vivo com dois jogadores.

## 0.11.3 — Escolhas de classe da Ficha 0.10.4 · Codex · 2026-12-17

- src/escolhas.js reúne os nomes usados por efeitos.js e valida o que chega em app-ficha.js por vínculo, sincronização ou importação. A ordem da ficha define as opções ativas. O app guarda as demais em reserva. Aumentar o número de usos no token não libera novas escolhas.
- focosCaca tem duas escolhas de Caçador no 1º e mais uma nos níveis 4, 7 e 10. Não confundir com foco, as magias do Elementar. dobras aceita nomes antigos sem prefixo e dá duas opções no 4º de Elementar, mais uma no 7º e 10º. O crescimento separado dos dados permanece em habilidades.js.
- segredosGaia e marciais têm uma vaga nos níveis 1, 4, 7 e 10 de Discípulo de Gaia e Guerreiro, respectivamente. Os marciais entram na lista de talentos sem duplicar nomes. Com segredosGaia ausente, preservar habOn e habCfg.perf dos tokens antigos. Uma lista vazia explícita retira as escolhas. Só Segredo Perfumado se repete, com dois usos e mais um a cada repetição. A Ficha traz os segredos descritos no Círculo I.
- painel.js e painel-menu.js abrem o grupo ao tocar em Foco ou Dobras. As ações disponíveis mostram os custos. A biblioteca respeita as escolhas, inclusive no caso de Disparo Preciso, também nome de talento. conjurar.js valida a escolha e o saldo na confirmação e antes de gastar. Preparo custa dois pontos, demais habilidades de Foco um, cada Dobra um dado. Cancelar não consome. Nenhuma alteração nos efeitos visuais.
- Verificação local com npm run build, node teste/usos.mjs, node teste/animacoes.mjs e npm run e2e em Chromium com SDK simulado. Casos incluem multiclasse, compatibilidade, importação e retorno, cancelar Dobra Mirada, confirmar Preparo e retirar uma escolha com a mira aberta. Em sala real, sincronizar uma ficha atualizada e confirmar o saldo em dois aparelhos.

## 0.11.2 — Voo, mira, deslocamento e testes contra a morte · Codex · 2026-12-17

- painel.js, habilidades.js e voo.js separam alturaQ do efeito manual vooAtivo. Pousar e descer a zero preservam o efeito. Desativar voo encerra o manual. Asas Demoníacas usam asasR fixo em 10 rodadas. Ignora ajustes anteriores e impede interrupção por pouso, descanso, reativação ou desfazer o uso. Mantém a contagem existente pela iniciativa.
- principal.js, comum.js, painel.js e fundo.js usam sala.morteNpc, inicialmente mostra. Só GM oculta as marcas, o resultado, o histórico de testes e o aviso nos clientes de jogador para fichas de NPC, monstro ou sem jogadores autorizados. Metadados continuam compartilhados. ferida.js reserva largura para ESTÁVEL.
- conjurar.js reutiliza a geometria de areas.js na prévia local. Conta criaturas visíveis por bloco, exclui o lançador das atingidas conforme a forma e atualiza antes da confirmação ao mover tokens. Passo Nebuloso Básico e Troca de Portais aplicam posições no mesmo updateItems após validar controle, alcance de 6 m pela diagonal alternada e ocupação. Consentimento e linha de visão conferidos na mesa. Sem automação de dano.
- animacoes.js desenha as fendas e a poeira de Fissura por célula da reta, sem aura circular. Shader registrado em fundo.js. Não afeta Fissura no Ar.
- Testes em teste/animacoes.mjs, teste/usos.mjs e teste/e2e.cjs com Chromium e SDK simulado. Verificar visual do shader em sala real. Manifests e pacote 0.11.2.

## 0.11.1 — Mira, barras e visibilidade de mana · Codex · 2026-12-17

- src/conjurar.js agora abre a confirmação antes da ferramenta e usa uma ferramenta temporária com modo inicial próprio. A antiga dependência da troca de modo em Áreas de magia podia deixar a cena na forma padrão. A ferramenta é retirada ao terminar. Se o toque não tiver alvo, verifica a posição no token. conjurar.html e src/confirmar.js oferecem a lista de criaturas como alternativa, incluindo para Presa Jurada. Revalida permissões e visibilidade ao selecionar e confirmar. Para marcar uma área em chão vazio, toque diretamente no mapa.
- src/ferida.js conserva somente Morrendo. Em src/fundo.js os arcos preenchidos de PV e PM pulsam separadamente abaixo de 50%, com variação de até 24% da opacidade e ciclo de 3,2 a 1,6 s. Sem pulso no modo Desempenho ou com efeitos de vida e mana desativados. A mana primordial, Surto e voo continuam independentes.
- Mestre → O que os jogadores veem. SALA.pmJog e pmNpc aceitam mostra (padrão compatível), esconde (GM e editores) e gm (só GM). vePm em comum.js governa arco, trilho, números, avisos flutuantes, menu e lista do painel. A opção controla a exibição, sem alterar PM, metadados da ficha ou a sincronização.
- Validação em Chromium com SDK simulado, npm run e2e (77 verificações). teste/obr-falso.js agora simula o modo inicial e falha de ativação. Testados o botão de Presa Jurada com lista, cancelamento sem débito, mira de Lanças e Palma, permissões e pulso. npm run build, node teste/usos.mjs e node teste/animacoes.mjs passaram. Conferir o comportamento de toque no Owlbear real. Reverter este commit e republicar ambos os manifestos para voltar.

## 0.11.0 — Alta Qualidade e conjuração na cena · Codex · 2026-12-17

- Livro de 112 páginas e APP 0.10.0 Alpha. Catálogo de 54 magias, 15 com área. Entram Fissura, Passos Leves e Sede Carmesim. Sai Lâmina de Sangue. Chão Escorregadio e Estouro Gélido passam a 4,5 m. Em efeitos.js, r é o prazo máximo em rodadas de 6 s. Concentração e condições de encerramento antecipado ficam com a mesa.
- app-pagina.js e app-ficha.js classificam por modelo do Bestiário antes da flag npc. As abas filtram conta, link e arquivo. Os números de PV e PM encolhem conforme o comprimento dentro da largura do token. Mantidas as permissões de visibilidade.
- habilidades.js e painel.js reconhecem Presa Jurada, Flechas Rúnicas, Guardião do Refúgio e Dobras. O APP envia x.dobras e ss.fimPresa. A marca é única por caçador, acompanha o alvo mesmo sem ficha e sai em Mais → Efeitos, em Habilidades com usos ou na sincronização de um novo pedido de retirada. Não se encerra ao chegar a zero PV, por pedido do autor.
- principal.js e painel.js solicitam a mira pelo BroadcastChannel local de mira.js. fundo.js instala o modo de ferramenta de conjurar.js. O popover conjurar.html + confirmar.js só envia comandos com o id da sessão. Revalidar conjurador e alvos antes do débito. O campo ajuste evita repetir o efeito de gasto. A mensagem EFX apenas desenha. Nenhuma rolagem ou cobrança automática de PM.
- animacoes.js desenha caminhos temporários locais, sem salvar quadros na cena. Famílias visuais por tipo e elemento, com sequências específicas como lanças, palma, absorção e tufão. Efeitos persistentes em f.efx no conjurador, com alvos por id, pontos ou área. Sem corte em três. A iniciativa conta no turno do conjurador. A área livre tradicional continua disponível.
- npm run build, npm run docs, node teste/usos.mjs, node teste/animacoes.mjs (109 entradas), npm run e2e (70 verificações em Chromium com SDK simulado). Ainda validar na sala real com dois aparelhos e WebGL. Para reverter a extensão, reverter o commit e republicar os dois manifestos. A versão anterior não interpreta alvos nos efeitos salvos.

## 0.10.2 — Mover e medir · Codex

- src/regua.js, src/fundo.js e public/acao/caminhar.svg. Segundo modo da régua para arrastar o token com prévia do SDK. Calcula o deslocamento em casas inteiras a partir do ponto de toque, com diagonais alternadas, sem alterar a altura. A régua simples continua padrão.
- Somente tokens visíveis, livres e editáveis. Ao soltar, confere permissões e origem novamente e altera apenas position. Cancelar, Esc ou trocar de modo encerra a prévia. Sem mudança de ficha.
- Build, teste/usos.mjs e 62 verificações em teste/e2e.cjs com teste/obr-falso.js. Validar ainda em sala real. Reverter o commit para retirar o modo, sem desfazer deslocamentos já feitos.

## 2026-12-17 · Codex · main · 0.10.1 — Régua acompanha o ponteiro

- Em src/regua.js, a origem fica no ponto pressionado e a ponta acompanha cada movimento, inclusive dentro da mesma casa. A etiqueta segue a linha. O cálculo usa a grade como antes, incluindo blocos de criaturas, diagonais alternadas e altitude.
- Soltar, encerrar ou cancelar o arraste e trocar de ferramenta removem linha e etiqueta pelo mesmo caminho, sem o temporizador de 1,6 s. Sem alterações nos dados da cena ou das fichas.
- teste/e2e.cjs lê o valor durante o arraste e verifica a limpeza dos quatro itens locais, além de movimentos rápidos dentro da casa. Verificar com npm run build, node teste/usos.mjs e npm run e2e (SDK simulado).

## 2026-12-17 · Codex · main · 0.10.0 — Régua, voo e Asas Demoníacas

- src/regua.js e public/acao/regua.svg. Ferramenta da extensão principal, local e temporária. Reutiliza blocoToken e dist35. Considera as casas mais próximas, sem mudar a escala da cena. Em 3D usa os dois maiores deslocamentos absolutos para contar passos diagonais, e soma ao custo a diferença positiva de altura. A grade é quadrada, 1,5 m por casa. Sem compartilhamento da régua e sem desconto automático.
- src/fundo.js, voo.js, painel.js e estilo.css. alturaQ em quadrados, vooEstilo e asasR em rodadas na metadata da ficha do token, com histórico. Sem altura definida significa solo. Placa interna separada dos contadores e da iniciativa. Asas SkSL com penas, ou animação elemental da aura sem ligar Surto. Desempenho omite efeitos. Regras existentes de visibilidade e edição.
- src/habilidades.js, iniciativa.js e app-ficha.js. Livro parcial, Demônios p. 10, também conferido em dados.js da Ficha. Asas Demoníacas usa a raça vinculada, uma vez por Descanso, Ação Bônus, 9 m por 1 minuto. Conversão de 10 rodadas pelo exemplo de Escolher 20 (20 rodadas em cerca de 2 minutos). Sem impor decolagem. Pousar ou terminar encerra e zera a altura, sem dano automático. O uso é do token, fora de ss.cont e da assinatura de sincronização, porque a Ficha remove contadores automáticos desconhecidos. Descanso na mesa restaura o saldo. Não altera o bônus de perícia no app.
- Testes com build Vite, node teste/usos.mjs, Chromium com SDK simulado e compilação isolada das asas em Skia. Validar na sala real o toque, posição e outros complementos. Para reverter, restaurar 0e38e5b e republicar ambos os manifestos com versão nova. Os campos extras são opcionais.

## 2026-12-16 · Codex · main · 0.9.9 — Sincronização da ficha

- Em Ficha do app, Sincronizar agora pede nova leitura da conta. Só o GM e quem vinculou podem pedir, substituir ou remover vínculos de conta. A primeira importação continua com os editores. O vínculo guarda o ID Owlbear em app.por. Para antigos sem autor, exige a conta correspondente e acesso de edição. Importar arquivo não restaura credenciais nem vínculo.
- O fundo valida o remetente pelo connectionId do Owlbear. Só o cliente do titular conectado acessa o documento. A mensagem da sala contém apenas o ID do token. Sem confirmação em 5 segundos, a janela avisa. Isso controla o fluxo da extensão, não é uma ACL do armazenamento de metadados da sala.
- Novos logins ativam onSnapshot em users/{uid}. Sessões REST antigas consultam a cada 10 segundos até sair e entrar. Mudanças da mesa são agrupadas por 450 ms, relidas antes da gravação e protegidas por updateTime. Campos não alterados são preservados por grupo (condições e contadores são grupos). Mesmo formato da Ficha.
- Verificação com node teste/usos.mjs, npm run build e npm run e2e. Mesa e respostas REST simuladas. Conferir em sala com dois dispositivos para validar o transporte real.

## 2026-12-16 · Codex · branch `main` · 0.9.8 — Duração e usos da ficha vinculada

- painel.js e habilidades.js. As ativações do Surto pelo menu, pelo botão da habilidade e por Mais → Surto Elemental aplicam a mesma duração. Com a classe Elementar, descontam um uso e recuperam PM no limite da ficha. Encerrar não devolve o uso. Sem essa classe, permanece a opção visual. Sem ficha a duração do Surto continua livre.
- Surto, Postura Defensiva, Habilidade Divina, Sentō no Kata e Fúria Incontrolável exibem rodadas editáveis. surtoR preserva edições antigas e habDur guarda as demais no token. Apagar o valor ou usar Automático restaura o cálculo para a próxima ativação. O efeito ativo preserva a contagem. Efeitos visuais equivalentes também usam essas durações salvo se efxR estiver definido. Efeitos instantâneos e durações por evento continuam distintos de rodadas.
- app-ficha.js. Modificadores vêm de tot.md ou, quando faltam, do atributo temporário ou base da Ficha. A Fúria desconsidera aumentos temporários de CON quando a base está disponível em app.conBase. Limites ausentes usam as regras da classe, saldo ausente começa cheio e saldo zero é distinto de ausência. mf:1 preserva o limite manual. Total automático repõe a fórmula e envia mf:0. Os campos de duração não são exportados à conta. Ficha 0.9.6 compatível sem alteração.
- Referência Almas Impuras 2e Parcial Alta, classes. Testes node teste/usos.mjs, npm run build e npm run e2e com Chromium. Conferir em sala real com conta vinculada. Tokens antigos sem modificadores ou sem conBase recebem os atributos na próxima atualização da ficha ou reimportação. Para reverter restaurar fontes 0.9.7 e incrementar a versão.
## 2026-12-16 · Codex · branch `main` · 0.9.7 — Usos de habilidades nos botões

- `fundo.js`, `comum.js`, `painel.js` e `estilo.css` mantêm recursos com `hab` em `f.rec` por compatibilidade, sem desenhar arcos nem blocos ou linhas de barra. A altura do menu conta as linhas dos botões. Ordenar barras pula recursos ocultos. O nome sozinho não identifica mais uma habilidade.
- Os botões exibem gastos/total, bloqueiam o uso sem saldo e mantêm as ações de ativação e Resiliência. Em Mais → Habilidades com usos, Total fixa o limite e Restantes ajusta o saldo entre zero e o máximo. `ajuste` distingue correção de gasto para não disparar efeitos. Descanso continua usando as regras de cada habilidade.
- `app-ficha.js` relaciona habilidades pelo ID de `ss.cont[].hab`. A assinatura considera mudanças só de limite. A edição do total envia `max` e `mf:1` além de `v`. A Ficha 0.9.6 (1667c8b, src/usos.js) já lê esses campos. O vínculo por conta é necessário para o retorno automático. Importação por arquivo ou link continua sendo uma cópia.
- Validação com `node teste/usos.mjs`, `npm run e2e` e `npm run build`. Cobertura de Paladino 2 como jogador, janela de 320 px, edição, descanso, limite zero, homônimos e ida e volta dos dados. Pendentes apenas a conferência em sala real e com conta Firebase em aparelho físico.

## 2026-12-16 · Codex · branch `main` · 0.9.6 — Importação do Mestre
- Pages em dois jobs com nome por tentativa. O deploy só começa após finalizar o envio e pode ser reexecutado sem duplicar artefatos.
- Em Ficha do app, `src/app-pagina.js` separa Personagens e Monstros para códigos, JSON e conta. Cada aba preserva seu texto durante a sessão. Pacotes mistos exibem só as fichas compatíveis, com escolha explícita. Trocar de aba não altera o vínculo ativo.
- `src/app-ficha.js` reconhece `mestre.modelo` e grava `app.monstro` no token para reabrir a aba e reconhecer exportações. NPCs antigos da Ficha sem o identificador seguem em Personagens. Exportações antigas de tokens sem marcação também.
- Build e 20 testes na mesa simulada passaram, incluindo pacote misto, troca de aba e aplicação do monstro. Resta testar a conta em sala real.

## 2026-12-16 · Codex · branch `main` · 0.9.5 — Retirada da ferramenta Alvos
- Removidos o ícone de mira “Alvos (Almas Impuras)” da barra direita, seus modos, linhas de distância, marcas e ajuda. Retirado `src/ferramenta.js`. O fundo não observa nem desenha metadata antiga de alvos.
- `src/combate.js` mantém condições e vínculos salvos de agarrão e concentração. A opção de visibilidade segue usando a chave local alvos. Os vínculos antigos podem ser desfeitos no painel. Não há criação nova pela mira. Áreas de magia e iniciativa permanecem independentes.
- Atualizados README, guia, biblioteca e teste de registro de ferramentas. Build e 17 verificações passaram em Chromium na mesa simulada. Conferir a barra lateral em sala real após recarregar.

## 2026-12-16 · Codex · branch `main` · 0.9.4 — Remoção pelo retrato
- Em `src/iniciativa.js`, removido o ✕ ao lado do dado para dar mais espaço ao nome. O retrato continua usando `data-ia="tira"` com as mesmas permissões. O ✕ do cabeçalho fecha o painel.
- `teste/e2e.cjs` verifica a ausência do botão duplicado, os dados e o fechamento. Sem alterações na ficha ou nos dados da cena. Pendente validar em celular físico.

## 2026-12-16 · Codex · branch `main` · 0.9.3 — Iniciativa no celular
- Reproduzido o corte com nome comprido nas larguras 260 e 300 px. Em `src/estilo.css`, a coluna da grade pode encolher até zero, o nome recebe reticências, o valor mantém a largura e os botões ficam mais próximos em painéis de até 320 px.
- Em `src/iniciativa.js`, tocar na foto (inclusive animada) executa a mesma remoção imediata do ✕. Quem não controla o token vê só a imagem. A ação confere a permissão novamente. Preserva ficha e token na cena e mantém a regra de vez existente, sem cobrar uma rodada extra.
- `teste/e2e.cjs` aceita CHROMIUM_PATH opcional. Build e 15 verificações passaram na mesa simulada em Chromium, incluindo larguras 260, 300 e 480 px, toque no participante ativo e visualização sem permissão. Sem mudança de metadata. Pendente conferir em aparelho físico com Owlbear.
- Versões dos dois manifestos, VERSAO e pacote atualizadas. Lockfile alinhado ao pacote, sem troca de dependências.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.9.2, publicado no `main`
- Com o APP 0.9.6 (barras com cor e contadores em "Vida, Mana, Defesa e Outros"): `paraToken` usa a `cor` do app e marca o que veio de lá com `ap:1`; barra/contador apagado no app sai do token; trocar barra ↔ contador no app troca no token.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.9.1, publicado no `main`
- Pedido do dono: o sistema não tem Descanso Longo. Um só botão "Descanso" (o de 8 horas) devolve todos os usos; a Resiliência volta até a metade (texto dela). `descansa(f)` sem tipo; textos sem "Descanso Longo".
- Ligado ao APP 0.9.5 (`usos.js`): `paraToken` copia `x.dv` (`{d deuses, m magias, g a gratuita agora}`) para `f.app.dv`; contadores do modo sessão com `hab` viram barras com `hab` e `mAuto:false` (o app manda no máximo). Paladino: a Habilidade Divina segue os deuses da ficha (`divPossiveis`, `divDe`; deus escrito à mão não tem habilidade conhecida); Magia Divina usa o nome e o visual da magia escolhida (`magDiv`, `efeitoDe`).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.9.0, publicado no `main`
- Pedido do dono: as habilidades com usos só aparecem com a ficha do app vinculada (classe e nível automáticos). Saiu o campo de classes escrito à mão (`f.clsM`); os talentos vêm só da ficha do app; em Mais sobram para ligar à mão só os Segredos da Natureza.
- Print do dono: Grito de Guerra, Impulso Decisivo e Guarda Fechada (Guerreiro, níveis 7, 10 e 4 no livro) apareciam em "Do personagem" para qualquer nível. Agora `doPers` respeita o nível mínimo (`NV_MIN`) e mostra só a habilidade divina da divindade escolhida.
- Pedido do dono: Mais e as janelas avançadas abrem com todos os tópicos fechados (só o tópico pedido, `sec=`, abre). Não guarda mais o estado em `ai-obr:abertos`.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.7.8, publicado no `main`
- Pedido do dono: usos de habilidades automatizados, com efeito animado ao usar ou ao baixar o contador. `src/habilidades.js` (livro, cap. 3 e 6):
  - Caçador: Foco de Caça (tabela 2,2,2,3,3,3,4,4,4,5; Descanso Longo).
  - Discípulo de Gaia: Invocação grátis (Ligação Primordial, 1 vez por Descanso) e os segredos com usos, ligados à mão em Mais › Habilidades (Espinhoso 3 + SAB por dia, Perfumado 2 por dia × vezes escolhido, Frutífero 1 por Descanso).
  - Elementar: Surto Elemental (1 por Descanso; Usar liga o Surto e recupera INT + metade do nível em PM).
  - Escudeiro: Resiliência (5 + nível + CON; Reduzir gasta até 2/4/6/8; "Atingido" recupera o mesmo tanto; Descanso Longo volta até a metade) e Postura Defensiva (liga/desliga, CON rodadas).
  - Monge: Mente Paciente (2, +1 nos níveis 4, 7 e 10).
  - Paladino: Habilidade Divina (escolha da divindade; efeito divino por 3 + CAR rodadas), Magia Divina (nível 2) e Arma Abençoada (liga/desliga).
  - Samurai: KIAI (SAB por Descanso) e Sentō no Kata (2 por Descanso, kata escolhido, 3 + SAB rodadas).
  - Também Berserker (Fúria), Guerreiro (Estrategista, Grito de Guerra, Impulso Decisivo) e os talentos Foco Expandido (uso), Ataque Poderoso e Arma Consagrada (liga/desliga).
  - Usos viram barras (lado da mana) criadas pelo nível. Linha de botões no menu do token; seção "Habilidades com usos" em Mais com descrição, Descanso e Descanso Longo.
  - Barra baixando por qualquer caminho (Usar, campo, ficha do app) toca o efeito da habilidade para a mesa (`gastos` no `fundo.js`).
- Pedido do dono (print): o menu mostra só as salvaguardas; as armas saíram. Pedido do dono: sem dados 3D e sem rolagens nas habilidades (testes na mesa ou pelo Dice+).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.7.7, publicado no `main`
- Pedido do dono (as três ajudas sugeridas):
  1. Concentração: dano (PV + PV temp.) em quem tem vínculo de Concentração (`de`) põe `f.conc = {cd, t}` (CD 10 ou metade do dano, a maior; regra clássica, o livro só cita o "teste de concentração") e avisa a mesa; linha "Concentração · CD X" no menu (`concLinha`): d20 + bônus (`bonusConc`: Fortitude + Estabilidade Arcana da ficha do app, ou "Bônus de concentração" `f.concB` em Mais), ✓ manteve, ✕ perdeu (desfaz o vínculo). Ganchos em `posDano` (dentro do `salva` do painel).
  2. Turno certo: Próximo da iniciativa chama `comecaTurno(tok)` (`iniciativa.js`): Cura Acelerada +1 PV, as durações daquele token contam 1 rodada, aviso "Teste contra a morte!" com 0 PV; "Sua vez! · contra a morte" na placa. Na virada da rodada `contaRodada(fora)` conta só quem não está na lista (e as áreas temporárias). Mestre › Próxima rodada continua contando todos. Cura Acelerada: +1 PV ao ligar e, se o token chegar a 0 PV, volta com PV = rodadas restantes e o efeito acaba (livro). Habilidades divinas sem rodadas escolhidas duram 3 + mod. de Carisma (da ficha do app).
  3. Rolar pela ficha: `src/rolar.js` (`teste`, `rolaExp`, crypto). Com `f.app.tot` (APP 0.9.4: `S.tot = {sv:{fo,re,vo}, md, ini, conc, arm:[{n,a,d}]}`), o menu mostra Fort/Ref/Von e as armas (ataque e dano); o resultado sobe sobre o token para todos (AVISO), notifica quem rolou e entra no histórico. `paraToken` copia `x.tot` para `f.app.tot`.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.7.6, publicado no `main`
- Pedido do dono: esconder a CA dos jogadores. Regra da sala (Mestre: "CA dos personagens dos jogadores" / "CA dos NPCs e inimigos", `sala.caJog`/`sala.caNpc` = 'mostra' | 'esconde') e por token (Mais › Mestre: "CA para os jogadores", `f.caV` = '' regra | 'mostra' | 'esconde'). `veCa` em `comum.js`: mestre e quem edita o token sempre veem. Escondida: sem o escudo no token e "?" no bloco CA do menu.
- Pedido do dono ("capriche"): `FERIDA_SKSL` refeito — ferido: vinheta respirando, manchas com respingos e um arranhão; muito ferido: vinheta batendo com o coração, veias vindo da borda, três arranhões e sangue escorrendo com gotas que se soltam e caem; morrendo: escurecido, batida dupla mais lenta, mancha e almas (fiapos brancos) subindo, aro por fora. `MANA_SKSL` refeito — pouca: aro em cacos que piscam, faíscas que se soltam e viram fumaça azul, névoa; sem mana: aro rachado falhando, último brilho de vez em quando, estalos e fumaça cinza.
- 0.7.5 publicada antes (aviso da vez reduzido para 0,19 × raio a pedido do dono).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.7.5, publicado no `main`
- Pedido do dono: animação para cada habilidade divina do Paladino (livro, Servir Divindade). `src/divina.js` (`TIPOS_DV`, `DIVINA_SKSL`, mesmos uniformes do `EFX_SKSL`): Cura Acelerada (Aqua: anel de água, gotas, ondas), Arma Flamejante (Ignis: labaredas e brasas), Escudo Rochoso (Tharion: placas de pedra girando), Inferioridade (Thenebris: fumaça na cabeça, fios escorrendo, olhos), Precisão Elétrica (Tonitrus: raios saltando), Passos do Vento (Tyfã: correntes girando, folhas). Na biblioteca (grupo Paladino, contínuas); `shaderDe(k)` escolhe o shader (`planejaEfx`, `tocaEfx`, `sksl:'divina'`).
- Pedido do dono (escolheu "Refazer as do Surto"): `padrao` do `AURA_SKSL` refeito, cada elemento bem diferente e sem emenda à esquerda (`anelR` amostra num círculo): Fogo labaredas altas e brasas; Água anel com cristas, espuma e bolhas; Terra rochas em dois anéis girando ao contrário; Ar tornado de linhas finas; Eletricidade raios para fora com galhos; Luz halo, raios e estrelas; Trevas fumaça com tentáculos e olhos; Criação flor de pétalas e cristais. Anel de runas e brilho da moldura mais discretos.
- Print do dono: a busca de Efeitos passava 20 px da borda (`.sec > :not(summary)` põe margem de 10 px; `.sec > .busca` = `calc(100% - 20px)`) e tinha o fundo branco do navegador; agora no estilo do painel. A busca acha por nome, grupo, elemento e tipo, sem acento, todas as palavras (`chave`, `semAcento`).
- Print do dono: "Vez de …"/"Sua vez!" mais destacado e perto do token (`iniciativa-fundo.js`): placa escura com borda dourada e ponta apontando para o token (`…/ini-vez:p`), letra 0,19 × raio (o dono pediu menor antes de publicar), logo acima do token (sobe se houver ícones de condição).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.7.4, publicado no `main`
- 0.7.3 publicada no `main` (o primeiro deploy do Pages falhou por erro do GitHub ao ler o artefato; rodou de novo por `workflow_dispatch`).
- Pedido do dono: animação de pouca mana. `MANA_SKSL`/`planejaMana` em `src/ferida.js` (id `tok:mana`): PM ≤ 25% = brilho fraco piscando e faíscas azuis se apagando do lado da mana; PM 0 = aro azul falhando como lâmpada. Só em alta/equilibrado (equilibrado sem as faíscas).
- Pedido do dono: com 0 PV (ou Morrendo), os marcadores clássicos de 3 sucessos / 3 falhas. `f.morte = {s, f}`; no token, faixa com 3 bolinhas verdes e 3 vermelhas (`tok:mt:*`, mais "ESTÁVEL"/"MORTO"); no painel e no menu rápido, linha "Contra a morte" (`morte()` em `painel.js`, `data-mt="s|f:i"` marca/desmarca, botão d20 `rolaMorte`: 10+ sucesso, 1 = duas falhas, 20 = volta com 1 PV e tira Morrendo — regra clássica; o livro cita "salvaguarda contra a morte" com natural 20, mas não achei o capítulo com os números). Curar ou digitar PV > 0 zera (`cura` em `comum.js`). `naMorte` em `comum.js`; `alturaMenu` +44.
- Ajustes: "Efeito de ferimento" virou "Efeitos de vida e mana" (mesma chave `C.ferida`).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.7.3
- Pedido do dono: os números de PV e PM eram iguais (creme) e, com duas criaturas lado a lado, o PV de uma ficava junto do PM da outra. Agora cada número tem a cor da sua barra, clareada (`tinta(cor, 0.45)` em `fundo.js`: PV `#e1898f`-ish, PM azul claro; segue as cores escolhidas em `C.cores`).
- Efeito de ferimento (`src/ferida.js`, `FERIDA_SKSL`, `planejaFerida`, id `tok:ferida`, desempenho = `tok:ferp` PATH): ferido (PV ≤ 50%) borda vermelha respirando e respingos; muito ferido (≤ 25%) borda forte pulsando e sangue escorrendo do alto; morrendo (PV 0 ou a condição Morrendo) token escurecido e aro batendo como coração (batida dupla). Equilibrado tira respingos e escorridos. Limites em `LIMITES` (não são regra do livro). Liga/desliga em Ajustes › Efeito de ferimento (`C.ferida`). Fica abaixo das barras (z 0). Conferido com canvaskit.
- `teste/mesa.js`: efeito usa o uniforme `cor` no desenho falso.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.7.2
- Pedido do dono: a iniciativa não aparece mais na extensão principal. O menu do token "Entrar ou sair da iniciativa" (id `…/ini-menu`) e o "Sua vez!"/"Vez de …" (item local `…/ini-vez`) foram para a página de fundo da extensão Iniciativa (`iniciativa-fundo.html` → `src/iniciativa-fundo.js`, `background_url` em `manifest-iniciativa.json`). Saíram do principal: o rótulo em `fundo.js`, o menu, o texto e o link na aba Sobre, e Encerrar combate não mexe mais na iniciativa (ela tem o próprio Encerrar). Ficou no principal: o campo "Bônus de iniciativa" da ficha (Mais › Barras e contadores) e `contaRodada` (Mestre › Próxima rodada).
- Etapa 6 (finalização): `npm run e2e` (`teste/e2e.cjs`: monta a mesa de teste, serve numa porta livre e confere 10 comportamentos — barras, dano, digitar com a cena mudando, rodada, Só a barra, área com nome/enfeite, importar do app, iniciativa); `npm run docs` (`ferramentas/biblioteca.mjs` gera `docs/BIBLIOTECA.md` do código: condições, ações, formas, magias com área, tipos de efeito, os 65 efeitos, elementos); `ferramentas/icones.cjs` (PNG das condições a partir do SVG); `docs/EXPANDIR.md` (como acrescentar condição, magia com área, efeito, elemento, página); README refeito (duas extensões, hospedar a própria cópia, atualizar).
- Etapa 6 (começo): perfil com 42 tokens e 508 itens desenhados: mudar o PV de um token só mexe nos itens dele; a extensão gasta ~5 ms por mudança (o resto é a mesa de teste).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.7.1, publicado no `main`
- O dono corrigiu: a iniciativa era para a **barra de cima à esquerda** (ícones das extensões), não a de ferramentas. O Owlbear dá um ícone por extensão, então a iniciativa virou uma segunda extensão no mesmo site: `public/manifest-iniciativa.json` (ação = `iniciativa.html?acao=1`, ✕ chama `OBR.action.close`; ícone `acao/iniciativa-cor.svg`). Instala-se uma vez pelo link `…/manifest-iniciativa.json` (aba Sobre tem o link e Copiar). Saiu o ícone da barra de ferramentas (`ferramentaIniciativa`). Os dados continuam na metadata da cena (`INI`), o menu do token e o "Sua vez!" seguem na extensão principal.
- Visibilidade nova **"Só a barra"** (`vis`/regra da sala `'barra'`): o jogador vê as barras sem números nem porcentagem (fundo: `numeros = 'barras'`, sem selos; menu: blocos sem número; avisos flutuantes sem valor).
- Print do dono: tokens animados (WebM do criador de token do app) ficavam sem retrato na iniciativa (`<img>` não toca vídeo). Agora vídeo mudo em loop (`video(t)` pelo `mime`/extensão) e a lista só é refeita quando o HTML muda (`ultimoHtml`), para o vídeo não reiniciar.
- Versão em 4 lugares agora: `comum.js`, `manifest.json`, `manifest-iniciativa.json`, `package.json`.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.7.0 (Etapa 5 — integração com o app), publicado no `main`
- `src/app-ficha.js`: lê o código/link de compartilhar do app (`AIF1.` gzip / `AIF0.`, `#ficha=`), o .json (pacote, ficha solta, backup com várias, ou o .json exportado daqui) e mapeia para o token (`paraToken`): nome, PV/PV máx./PV temp., PM, CA, iniciativa (`f.ini`, senão mod. de DES) → `inib`, mana primordial (primeira de `mana`), condições e contadores do modo sessão (`ss.cond` pelo nome do livro, `ss.cont` com máximo → barra, sem → contador) e `f.app = {fid, uid, n, cls, raca, orig, mag, tal, at, sinc}`.
- Conta do app (grátis, sem servidor novo): Firebase do app pela REST (`signInWithPassword`, `securetoken`; só o refresh token em `localStorage['ai-obr:conta']`), Firestore `users/{uid}` campo `ficha` (`leConta`, `gravaConta` com `currentDocument.updateTime`, 3 tentativas, troca só aquele personagem e põe `atualizado` novo). `src/sinc.js` na página de fundo de quem entrou: puxa a cada 20 s (app → mesa quando `atualizado` > `f.app.at`) e grava 2,5 s depois que PV/PM/PV temp./condições/contadores mudam no token (`assinatura`, `doToken`).
- Janela "Ficha do app" (`app.html` → `src/app-pagina.js`, `OBR.modal`), aberta em Mais › Ficha do app: importar (colar/abrir .json, escolher entre vários), entrar na conta e escolher o personagem, atualizar agora, enviar a mesa para a ficha, desvincular, exportar .json (baixar/copiar), "a barra de vida já está na imagem" (`f.semPv`: o fundo não desenha o arco de PV; token do app com Barra de vida).
- Magias e talentos da ficha aparecem primeiro: Efeitos › "Do personagem" (magias, talentos e habilidades das classes) e aba Magias › "De <nome>" (magias com área que ele conhece, pelo token selecionado).
- Relato do dono: jogador com permissão não conseguia mudar os números (o histórico mostrava os cliques de CA, então a permissão funcionava). Causa: o painel redesenhava a cada mudança de qualquer item da cena (outro token andando, barras, áreas) e o campo em edição perdia o foco no meio da digitação. Agora `painel.js` só redesenha quando o token escolhido muda (`sigDe`) e, com um campo em edição, espera sair dele (`pendente`, `focusout`); a janela da iniciativa faz o mesmo (`redesenha`). Teste: digitando com outro token se mexendo a cada 150 ms, o valor fica.
- Print do dono: a lista de fichas em campo (aba Personagem) não rolava com o mouse (barra escondida desde a 0.1.3). Agora a roda rola de lado, dá para arrastar com o mouse e há setas ‹ › nas pontas quando sobram fichas (`rolagemTokens` em `principal.js`, `.tkrola`/`.tkseta`); a ficha escolhida entra na vista.
- As magias novas do livro com área já estavam em `areas.js` (Explosão Distorcida, Taqat Thenebris I/II, Thenebris Hudur…).
- APP 0.9.3 (no repositório do APP): a ficha ouve `users/{uid}` ao vivo (onSnapshot) e mescla o que a extensão grava.
- Pendências: testar com a conta real (a chave da web pode ter restrição de domínio; a extensão roda em almasimpurasofc.github.io, o mesmo domínio do app). Conta entrou com Google? Não há: o app só tem e-mail e senha. Edição feita no app no mesmo segundo em que a mesa grava o mesmo personagem pode se perder (vence o `atualizado` mais novo, regra do app).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.6.1
- Pedido do dono (prints no Owlbear): a iniciativa saiu da aba do popover e ganhou **ícone próprio na barra de ferramentas da direita** (`ferramentaIniciativa` em `src/iniciativa.js`, `OBR.tool.create` com `onClick` que devolve `false`): abre e fecha a janela flutuante (`iniciativa.html`, ao lado do ícone, `anchorElementId`), agora com todos os botões. Aberta/fechada em `localStorage['ai-obr:ini-aberta']`.
- Fora do quadro: aba Sobre cortada (voltaram as 5 abas no tamanho de antes) e o campo "Buscar magia" passando da borda (`box-sizing`).
- Seções do menu/janela do token (Condições, Barras, Efeitos, Surto…) lembram se foram fechadas: `localStorage['ai-obr:abertos']`, ficam fechadas até a pessoa abrir.
- Respostas do dono: voltaram nas áreas o **nome da magia, quem está na área e o enfeite do elemento** (um desenho por quadrado, num caminho só por elemento; dois elementos em xadrez), tirados só na qualidade "desempenho" (`planejaAreas` `enfeite`, ids `Z:<área>:e0|e1|n|q`). Ferramenta Alvos sem balões (ficou só o aviso de origem inválida).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.6.0 (iniciativa)
- Pedido do dono (vídeo de referência): **sistema de iniciativa** (`src/iniciativa.js`). Aba Iniciativa no botão da extensão: retrato, nome e valor de cada um, vez atual em destaque, ⇅ ordenar, ⏮ ⏭ e Rodada; 🎲 rola de novo, ✕ tira, número editável. Botões: entrar/sair dos selecionados, todos com ficha (mestre), rolar os NPCs de novo, encerrar. ⧉ abre uma janela flutuante compacta (`iniciativa.html`) que fica aberta sobre o mapa.
- Menu do token: "Entrar ou sair da iniciativa" (d20 + bônus de iniciativa da ficha, novo campo em Mais › Barras e contadores).
- "Sua vez!" sobre o token para quem o controla ("Vez de …" para os outros). Jogador vê só os tokens visíveis e passa a própria vez.
- Ao voltar ao primeiro, a rodada sobe e conta tudo como Mestre › Próxima rodada (condições, Surto, efeitos, áreas temporárias; refeito em `contaRodada`). Mestre › Encerrar combate limpa a iniciativa.
- Abas do popover menores (seis abas cabem; em janela estreita rolam de lado).
- Pendências: conferir no Owlbear real o filtro do menu (CHARACTER ou MOUNT), a janela flutuante e se o jogador consegue contar a rodada em tokens de outros (permissão de editar itens).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.5.0 (Etapa 4 — efeitos visuais)
- **Surto Elemental** (`src/aura.js`): aura animada (efeito SkSL do Owlbear, item local preso ao token) com a cara de cada mana: Fogo chamas e brasas, Água correntes e ondulações, Terra rochas girando, poeira e fissuras, Ar espirais, Eletricidade descargas e faíscas, Luz raios e partículas douradas, Trevas fumaça e partículas, Criação cristais. Runas girando junto da moldura; o centro fica livre (não esconde o personagem). Dois elementos se alternam ao redor. Entra crescendo da borda e recolhe ao encerrar. Desempenho: anel parado.
- Ficha: `f.surto = {el, r, t0}` (elementos escolhidos em `f.surtoEl`, rodadas em `f.surtoR`; sem rodadas = não conta). Menu do token: botão ✦ liga/desliga; janela ⚙ › Surto Elemental (texto do livro, elementos, rodadas). Próxima rodada conta e encerra.
- Ajustes › Surto Elemental: aura sim/não, intensidade, velocidade, alcance, opacidade (só no aparelho, `C.aura`).
- **Efeitos de magias e habilidades** (`src/efeitos.js`): 9 tipos visuais (cura, escudo, fortalecimento, enfraquecimento, teletransporte/portal, invocação, transformação, impacto, arma encantada) num shader; biblioteca com as magias do livro que não são de área, habilidades ativas de classe e talentos (nomes do livro, só visual). Instantâneos tocam para toda a mesa (broadcast `EFX`, com o nome subindo); contínuos ficam na ficha (`f.efx`, até 3, com rodadas). Menu do token: botão ✧; janela ⚙ › Efeitos (busca, por classe, genéricos). Ajustes: efeitos sim/não (`C.efxv`).
- Shaders conferidos no CanvasKit (mesmo Skia do Owlbear): compilam e as imagens de cada elemento/tipo saíram certas. A mesa de teste não roda shader (desenha um anel no lugar).
- Pendências: conferir no Owlbear real a posição do efeito (supus que a posição é o canto de cima à esquerda) e o desempenho no celular; o dono revisar o tipo visual escolhido para cada magia/habilidade (`BIBLIOTECA`).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.4.1
- Cone (prints do dono, comparando com a extensão de referência): saía de um canto e ficava torto (faltava quadrado). Agora é sempre simétrico, de 45 em 45°: na reta sai do meio do lado do conjurador (4,5 m = 1, 3, 3 quadrados; 3 m = 1, 3), na diagonal sai do canto. Sem conjurador, sai do quadrado onde o arraste começou. Girar (Owlbear ou ⟲ ⟳) anda 45°.
- Ícone da Concentração aparecia vazio no Owlbear (SVG com `circle`): redesenhado só com `path`.
- Ficha: o dono confirmou +6/+2 (o app já mostra) e o nome Assassino (o app já usa).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.4.0 (áreas na grade)
- Pedido do dono (2 vídeos, comparando com outra extensão): desempenho ruim ao pôr as áreas, quadrados mal preenchidos, quadrado torto, balões demais, área posta não se mexia como objeto, ícones apagados.
- Áreas agora são **itens da cena** (desenho na camada DRAWING): tocar com a ferramenta de mover do Owlbear seleciona, arrasta, gira, apaga (Delete/menu). Girar ou esticar refaz a área na grade; soltar fora do lugar encaixa no cruzamento.
- Sempre quadrados inteiros, pela regra de distância do D&D 3.5 (diagonal 1,5 m, 3 m, 1,5 m…): círculo/explosão a partir de um cruzamento, cone em quarto de círculo (90°) saindo da borda do conjurador, reta com um quadrado por passo (na diagonal, só os da diagonal), quadrado e retângulo alinhados, emanação em volta dos quadrados do token, personalizada = quadrados de dentro.
- Prévia rápida: itens locais só atualizados quando os quadrados mudam (teste: 2 atualizações em 40 movimentos), rótulo com nome, tamanho, quantos na área e alcance (vermelho fora do alcance). Sem balões (só aviso de erro e "Emanação: toque no seu personagem").
- Ícones: `acao/area.svg` e `acao/circulo.svg` tinham `stroke-width` repetido (SVG inválido = em branco).
- Taqat Thenebris I: reta de 6 m (era 4,5; livro final). As outras 13 magias conferidas no livro.
- Saíram do mapa (desempenho, perguntar ao dono se quer de volta): rótulos fixos de nome/quantos na área e efeitos por elemento dentro da área. Os aros nos tokens ficam.
- Mesa de teste: desenha itens PATH da cena, `fillRule`, `?dpi=`. Testado sem erros (cone, reta, quadrado, emanação, círculo livre, girar/arrastar, aros, prévia). Publicada no `main` com a autorização do dono (GitHub Pages 0.4.0 no ar). Pendência: conferir no Owlbear real o encaixe depois de arrastar e as permissões de jogador para mover/apagar.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.3.1 (Etapa 3 completa)
- Bug (vídeo do dono): não dava para arrastar nenhuma área. Causa: `preventDrag: {}` nos modos, que no Owlbear real segura os eventos de arrastar. Agora apertar/mover/soltar do ponteiro e os eventos de arrastar chamam a mesma lógica (`aperta`/`move`/`solta`, `src/ferramenta-areas.js`); mexer menos de 0,2 quadrado vale como toque. Tirado também da ferramenta Alvos (`src/ferramenta.js`).
- Formas novas: Retângulo (comprimento pelo arraste, largura nas opções), Explosão (raio num ponto) e Personalizada (toques marcam os cantos; duplo toque ou Enter fecha; Esc cancela). Ícones `public/acao/retangulo|explosao|livre.svg`.
- Aba Magias › Opções da próxima área: persistente/temporária (some em 2 min ou na Próxima rodada), fixa/presa ao conjurador (anda junto), medidas à mão (tamanho, largura, abertura do cone, alcance; valem também para as magias da lista).
- Na cena: ⟲ ⟳ giram reta/cone/retângulo 15°, − ＋ mudam o tamanho 1,5 m; mostra "temporária"/"presa".
- Quem está na área: conjurador dourado, aliados verde, inimigos vermelho (lado pela ficha: com jogador = aliado). Efeito visual pelo elemento (raios de luz/explosão, anéis de água/ar, fogo tracejado, zigue-zague elétrico, núcleo de trevas, pontos de terra).
- Testado na mesa de teste (arraste por ponteiro e por eventos de arrastar, formas novas, opções, girar/tamanho, rodada tirando a temporária) sem erros. Publicada no `main` com a autorização do dono (GitHub Pages 0.3.1 no ar). Pendência: conferir no Owlbear real o arraste e o duplo toque da Personalizada.

## 2026-12-16 · Claude · branch `claude/upbeat-sagan-3n26cz` · 0.3.0 (Etapa 3 — áreas de magia)
- Pedido do dono (print da janela ⚙): tirar a seção "Avisos de combate" (CRÍTICO!/RESISTIU!/IMUNE!/ESQUIVOU!) da janela ⚙; o botão "Desfazer a última" saía da caixa (largura 100% + margem da seção): `.sec > .btn.lg` com `calc(100% - 20px)`. O canal `AVISO` continua no fundo, sem botão.
- Etapa 3: ferramenta **Áreas de magia** na barra do Owlbear (`src/ferramenta-areas.js`), modos Reta, Cone, Emanação, Círculo e Quadrado; desenho em `src/areas.js` (camada DRAWING, abaixo dos tokens; nome, tamanho e "N na área" por cima; aro nos tokens que parecem estar na área). Metadata da cena `AREAS` (até 30), apagadas por duplo toque, pelo botão da ferramenta, pela aba Magias ou por Mestre › Encerrar combate.
- Aba **Magias** no popover: as 14 magias do livro com área (nome, forma, tamanho, alcance e elemento conferidos no livro, cap. 7), escolher abre a ferramenta na forma certa (`localStorage['ai-obr:area']`); área livre (tamanho pelo arraste, de 1,5 em 1,5 m); lista das áreas da cena. Círculo e quadrado com magia acompanham o ponteiro e mostram a distância até o conjurador e o alcance (vermelho se passar).
- Ajustes › No token: liga/desliga as áreas. Grade em pés: 5 ft = 1,5 m.
- O livro não define a largura da reta nem a abertura do cone: usei reta de 1,5 m e cone que termina tão largo quanto é comprido (perguntar ao dono). Emanação conta da borda do token.
- Testado na mesa de teste (reta, cone, emanação, prévia do quadrado com alcance, janela ⚙) sem erros. Pendências: conferir no Owlbear real o arraste da ferramenta (preventDrag) e o encaixe na grade (`snapPosition`); publicada no `main` com a autorização do dono (GitHub Pages 0.3.0 no ar).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.2.0 (Etapa 2 — combate)
- Condições do livro (cap. de combate): Agarrado, Caído, Cego, Contido (com regra) + citadas sem regra (Amedrontado, Confuso, Envenenado, Exaustão, Incapacitado, Inconsciente, Morrendo, Surdo) + Sangramento (talento Ataque Furtivo, com valor). Ícones próprios. No token: anel por fora das barras (alto e lados), rodadas e valor em selinhos; aro de efeito (Morrendo pulsa). Menu: faixa de condições + ＋; janela ⚙: aplicar/tirar, rodadas, valor, origem, "só o mestre vê", descrição do livro. Mestre › Próxima rodada / Encerrar combate.
- Ferramenta Alvos (barra do Owlbear), 8 modos: ataque (mira), magia ofensiva (círculo rúnico na cor da mana primordial), cura, proteção (escudo), agarrão (correntes, vínculo), fortalecimento (▲), enfraquecimento (▼), concentração (fio mágico, vínculo). Vários alvos, distância em metros pela escala da grade, cancelar (✕, Esc, duplo toque no vazio). Respeita tokens escondidos.
- Números flutuantes (−5 PV, +3 PM; "Dano!" para quem vê só %), avisos CRÍTICO!/RESISTIU!/IMUNE!/ESQUIVOU! para toda a mesa. Ficam na camada abaixo da névoa.
- Ajustes › No token: liga/desliga CA e contadores, condições, efeitos, números flutuantes, alvos.
- Testado na mesa de teste (mestre e jogador) sem erros. Pendências: conferir no Owlbear real a ferramenta (cliques, cursor), as imagens dos ícones e o desempenho no celular; o Owlbear não tem passar o mouse sobre itens do mapa, por isso a descrição fica no painel.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.1.3
- O dono abriu a janela ⚙ logo depois de publicar a 0.1.2 e viu a 0.1.1: o GitHub Pages manda guardar as páginas por 10 min (`max-age=600`).
- Pedido do dono (prints no PC e no celular): barras de rolagem aparecendo, botões saindo da janela, espaço vazio no menu.
  - Rolagem fina e discreta (cor da borda), sem rolagem horizontal; campos de número sem as setinhas do navegador.
  - Linhas de barras/contadores: nome em cima, números e botões embaixo, quebrando quando falta espaço (nada sai da janela).
  - Menu do token: 2 colunas fixas, blocos de 58 px; ⚙ virou o último bloco ("Mais"), ocupando o vão; altura do menu calculada para o token selecionado (`alturaMenu` em `comum.js`, `ajustaMenu` em `fundo.js` recria o menu com a altura certa).
- Correção: `__MONTAGEM__` (marca de cada montagem, `define` no `vite.config.js`) vai no endereço do menu do token e da janela ⚙ (`pagina()` em `comum.js`); o manifest leva `?v=<versão>` no fundo e no popover.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.1.2
- Pedido do dono: escolher o lado de cada barra de recurso. Configurações avançadas › Barras e contadores: botão Dir/Esq (`rec[].lado`, padrão 'dir').
- No token, cada lado empilha as suas barras por fora; na esquerda começam por fora da vida temporária.
- Linha de cada barra/contador quebra em duas na janela estreita do celular (nome em cima).

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.1.1
- Pedido do dono (vídeo do Owl Trackers como referência): menu do token mais limpo para o celular.
- Menu do token em blocos coloridos: PV, PM, CA (ícone de escudo, − +), PV temp., barras de recurso e contadores (− +); ações rápidas em duas linhas com a quantidade no meio.
- Saíram do menu as seções; o botão ⚙ no fim abre a janela "configurações avançadas" (`OBR.modal`, `painel.html?av=`): barras e contadores (criar, cor, ordem, tirar, ◉ mostrar no token), mana primordial, mestre, histórico.
- No token: CA num escudo embaixo e contadores em selos no alto (Ajustes › CA e contadores no token).
- Testado na mesa de teste (GM e jogador, %, escondido) sem erros.

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.1.0 (Etapa 1)
- Projeto criado: Vite + `@owlbear-rodeo/sdk` 3.1.0, três páginas (popover, painel do menu do token, fundo) e publicação no GitHub Pages (`.github/workflows/pages.yml`).
- Barras curvas locais presas ao token (PV à esquerda, PM à direita, PV temporário e recursos por fora), números/%/só barras, animação e pisca em crítico, ajustes por aparelho.
- Painel: PV, PM, PV temp., CA, dano (gasta o temporário primeiro), cura, gastar/recuperar PM, recursos com barra, contadores (reordenar, tirar), mana primordial e afinidades, histórico (15) com desfazer.
- Mestre: regra da sala (jogadores × NPCs) e por token (tudo, só %, nada); quem pode editar. Tokens escondidos não mostram barras aos jogadores.
- Testado na mesa de teste (imitação do SDK): o Owlbear de verdade não abre deste ambiente.
- Distância padrão das barras 0.9 do raio (testada com o token do Asmodeus, moldura do app: encosta na moldura sem cobrir); mesa de teste aceita `?img=` e `?nome=`.
- Publicada no `main` e no GitHub Pages (manifest: https://almasimpurasofc.github.io/Almas-Impuras-Owlbear/manifest.json).
- Pendências: conferir no Owlbear real a fonte dos números, o tamanho das barras nos tokens do app e o desempenho no celular; os limites de metadata não estão nos tipos do SDK.
