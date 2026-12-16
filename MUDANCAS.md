# Registro de mudanças (extensão do Owlbear)

A mais nova no topo. O APP (`almasimpurasofc/Almas-Impuras-APP`) tem o seu próprio `MUDANCAS.md`.

---

## 2026-12-16 · Claude · branch `claude/affectionate-thompson-k7owh8` · 0.1.0 (Etapa 1)
- Projeto criado: Vite + `@owlbear-rodeo/sdk` 3.1.0, três páginas (popover, painel do menu do token, fundo) e publicação no GitHub Pages (`.github/workflows/pages.yml`).
- Barras curvas locais presas ao token (PV à esquerda, PM à direita, PV temporário e recursos por fora), números/%/só barras, animação e pisca em crítico, ajustes por aparelho.
- Painel: PV, PM, PV temp., CA, dano (gasta o temporário primeiro), cura, gastar/recuperar PM, recursos com barra, contadores (reordenar, tirar), mana primordial e afinidades, histórico (15) com desfazer.
- Mestre: regra da sala (jogadores × NPCs) e por token (tudo, só %, nada); quem pode editar. Tokens escondidos não mostram barras aos jogadores.
- Testado na mesa de teste (imitação do SDK): o Owlbear de verdade não abre deste ambiente.
- Distância padrão das barras 0.9 do raio (testada com o token do Asmodeus, moldura do app: encosta na moldura sem cobrir); mesa de teste aceita `?img=` e `?nome=`.
- Publicada no `main` e no GitHub Pages (manifest: https://almasimpurasofc.github.io/Almas-Impuras-Owlbear/manifest.json).
- Pendências: conferir no Owlbear real a fonte dos números, o tamanho das barras nos tokens do app e o desempenho no celular; os limites de metadata não estão nos tipos do SDK.
