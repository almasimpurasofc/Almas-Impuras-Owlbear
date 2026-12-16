# Almas Impuras · Owlbear Rodeo

Extensão oficial de **Almas Impuras RPG** para o [Owlbear Rodeo](https://www.owlbear.rodeo/).
Funciona no celular, no tablet e no computador.

## Instalar na sala
1. No Owlbear Rodeo, abra a sala e toque no ícone de extensões (peça de quebra-cabeça) › **Add Custom Extension**.
2. Cole o endereço do manifest:
   `https://almasimpurasofc.github.io/Almas-Impuras-Owlbear/manifest.json`
3. Ative a extensão **Almas Impuras** na sala.

## O que já faz (Etapa 1)
- **Barras curvas** presas à moldura do token: vida na lateral esquerda, mana na direita, vida temporária e recursos de classe em arcos finos por fora. Acompanham o token ao mover e ao mudar de tamanho.
- **Animação** ao receber dano, curar, gastar ou recuperar mana (o pedaço perdido some aos poucos); vida e mana críticas (≤ 25%) piscam.
- **Painel do personagem** (menu do token › Almas Impuras, ou o botão da extensão): PV, PV máx., PV temp., PM, PM máx., CA, botões rápidos de dano/cura/mana, recursos com barra, contadores, mana primordial e afinidades, histórico com desfazer.
- **Ajustes de cada pessoa** (só no próprio aparelho): qualidade gráfica (Alta, Equilibrado, Desempenho), números (valores, porcentagem ou só barras), espessura, distância, comprimento, opacidade, tamanho dos números e cores.
- **Mestre**: decide o que os jogadores veem (barras e números, só %, nada) para personagens dos jogadores e para NPCs, e por token; escolhe quem pode editar cada personagem.
- Tokens escondidos e sob a névoa não mostram barras para os jogadores.

## Desenvolvimento
```
npm install
npm run dev      # servidor local (para testar no Owlbear: Add Custom Extension com http://localhost:5173/manifest.json)
npm run build    # gera dist/ (o GitHub Pages publica sozinho a cada push no main)
npm run teste    # gera teste-dist/ com a mesa de teste (teste/mesa.html), que imita o Owlbear
```
Veja `CLAUDE.md` para a organização do código e `MUDANCAS.md` para o histórico.
