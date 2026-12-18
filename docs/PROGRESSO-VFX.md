# Retomada dos VFX de Almas Impuras

**Ponto de parada em 0.14.0** — Água implementada. Aguardar o teste da mesa e o retorno do autor antes de começar Terra. Atualizar este arquivo, CLAUDE.md e MUDANCAS.md a cada entrega.

**Modificadores temporários em 0.17.0** — [Animações, elementos e indicadores](MODIFICADORES.md) usam o estado do token e o relógio local do renderizador. Esta entrega mantém a sequência das magias no ponto indicado acima.

## Revisão de Água em 0.17.1

![Prévia animada das magias de Água de 05 a 15](agua-05-15.webp)

A prévia usa os desenhos e trajetórias da extensão em Skia, com tokens de exemplo. As magias rápidas se repetem para facilitar a comparação. Os campos persistentes são encerrados depois de três segundos na prévia. A duração na mesa segue cada magia.

- 07 e 12 mostram a opção **Acertou**. Para comparar, lance de novo com **Só disparo**.
- 09 começa com a gota. A perda de PV ou de PV temporários dispara os espinhos uma vez.
- 11 usa duas vítimas vizinhas. Na mesa, experimente também escolher a mesma vítima nas duas etapas.
- 08, 10 e 14 mostram a abertura e a dissipação. Confira também como ficam em conjunto na mesa.

A revisão em Skia preservou as animações existentes. Falta o retorno do autor sobre Água na mesa antes de avançar para Terra.

## Histórico de decisões

- O autor aprovou as direções da Etapa 1 com os ajustes individuais registrados por número em [DIRECAO-VFX.md](DIRECAO-VFX.md). Consultar também cada descrição integral no capítulo 7 do PDF Almas Impuras 2e - Alta Qualidade. Perguntar diante de lacunas. As regras de acerto, dano e salvaguardas ficam com a mesa, que usa dados físicos.
- Ar 01–04 aprovado em 0.13.1. Manter a janela pequena de desenho, a fila por cliente e o limite de partículas. As opções comuns e a engrenagem por conjuração foram entregues em 0.13.0.
- As barras do celular foram corrigidas e publicadas em 0.13.2, commit 34eb782, antes de continuar Água. O manifesto público foi conferido. Aguardar avaliação do desempenho em aparelho real.
- Água 05–15 implementada na 0.14.0 após leitura dos verbetes das páginas 86 a 96. A próxima etapa autorizável começa em 16, Ajudante de Terra. Prestar atenção especial às decisões 20 e 21. Criação reservada. Revés, Sopro de Ventus e demais menções sem verbete ficam fora.

## Onde continuar

- `src/conjurar.js` cuida da mira, validação inclusive ao confirmar e evento EFX. `src/confirmar.js` e `src/opcoes-magia.js` cuidam das opções anteriores à mira. Em 07 e 12 a mesa escolhe Só disparo ou Acertou. Em 11, `ferido` identifica a primeira vítima e `alvos[0]` a segunda. O alcance padrão de 1,5 m é relativo à primeira. Pode repetir a vítima e alterar o limite na engrenagem.
- `src/animacoes.js` faz a seleção de efeitos e usa as coordenadas da grade. `src/vfx-agua.js` contém os desenhos de lançamento, as fases persistentes e a dissipação das áreas. Uma área inteira usa um único desenho persistente. As fases contínuas usam o relógio do Owlbear. A fila em `src/vfx.js` só recebe os efeitos transitórios. Não enviar quadros pela rede.
- `src/agua-cena.js` observa PV e PV temporários do alvo da gota em cada notificação da cena. Não ler a carga inicial, alteração de máximo ou de PM como dano. `src/fundo.js` serializa o consumo por ID. Quem conjurou retira o efeito da ficha de origem e comunica os espinhos por EFX. Se saiu, o primeiro GM disponível assume. O alvo precisa de valores de PV na extensão para o gatilho funcionar. A redução manual de PV também dispara o visual. Nunca debitar o dano dos espinhos.
- Testes locais com `npm run build`, `npm run docs`, `npm run e2e`, `node teste/agua.mjs`, `node teste/vfx.mjs`, `node teste/animacoes.mjs`, `node teste/barras.mjs`, `node teste/usos.mjs` e `node teste/terreno.mjs`. Em máquinas com Chromium instalado definir CHROMIUM_PATH. O simulador SVG valida os eventos e posições. Para inspecionar o visual renderizar os shaders no Skia ou abrir uma sala real.
- Teste pendente no celular e no PC em dois clientes da mesma sala. Verificar uma gota por efeito, disparo único ao gastar temporários, dissipação ao encerrar a magia, flecha para a mesma vítima ou vizinho e vários campos ativos em zoom alto. Só seguir após o retorno do autor.
