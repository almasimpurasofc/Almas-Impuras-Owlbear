# Galeria e reprodução da linha de base

[Voltar ao relatório](README.md) · Referência 0.32.2 · 19a8cb7 · 20/12/2026

## Painel no simulador

| Menu do token | Janela avançada sem vínculo | Modificadores |
|---|---|---|
| ![Menu](painel/menu.png) | ![Seções](painel/secoes.png) | ![Modificadores](painel/modificadores.png) |

| 7 PM com acréscimo | 15 PM com saldo 14 | Repetição do bloqueio |
|---|---|---|
| ![Custo](painel/mana.png) | ![Confirmação desabilitada](painel/bloqueio.png) | ![Segunda execução](dados/bloqueio-repeticao.png) |

A página de teste mede 390 × 820 em CSS, com toque e escala 1. As capturas mostram as janelas internas da mesa simulada nas próprias dimensões. A imagem do menu é um recorte de 220 × 380. O retângulo das discrepâncias na última imagem foi x de 9 a 278 e y de 294 a 296, com 18 pixels RGB diferentes.

## Magias

As linhas usam a ordem da biblioteca do jogo. Da esquerda para a direita, a amostra mais próxima de 8%, 23%, 38%, 53%, 68%, 83% e 95% dos estados não vazios de cada disparo. O enquadramento é fixo dentro de cada linha. O fundo é neutro e as camadas foram geradas no Skia com os parâmetros do simulador. Essas imagens não incluem a composição final de mapa e tokens da mesa real.

- [01 a 07](quadros/grupo-01.png) · [08 a 14](quadros/grupo-02.png) · [15 a 21](quadros/grupo-03.png)
- [22 a 28](quadros/grupo-04.png) · [29 a 35](quadros/grupo-05.png) · [36 a 42, incluindo Lanças de Terra e Mãos Flamejantes](quadros/grupo-06.png)
- [43 a 49, incluindo as duas Palmas](quadros/grupo-07.png) · [50 a 56, incluindo os dois Redirecionamentos](quadros/grupo-08.png) · [57 a 61](quadros/grupo-09.png)

![Lanças de Terra e Mãos Flamejantes](quadros/grupo-06.png)
![Palma de Thenebris I e II](quadros/grupo-07.png)
![Redirecionar Ataque I e II](quadros/grupo-08.png)

As 61 entradas incluem 5 de Ar, 11 de Água, 10 de Terra, 4 de Fogo, 2 de Eletricidade, 23 de Trevas, 3 de Luz e 3 que dependem da escolha de elemento. Envolver Elemento I e II e Invocar Espírito da Natureza I entram nesse último grupo. Há um cenário visual por magia. Os testes especializados complementam essas amostras com outras formas, opções e direções.

## Como repetir

A partir da raiz da extensão com estes arquivos presentes, use Node 24, Chromium 156, Playwright 1.62.1, Vite 6.4.6 e SDK 3.1.0. O Python usou skia-python 144.1 e a fonte DejaVu Sans do Debian. A pasta de saída deve ser nova, fora do pacote distribuído. Playwright pode ser instalado localmente com `npm install --no-save --package-lock=false playwright@1.62.1` após `npm ci`.

```bash
set -eu
export CHROMIUM_PATH=/usr/bin/chromium
d=auditoria/0.32.2
out=$(mktemp -d)
mkdir -p "$out/dados" "$out/quadros" "$out/painel"
npm run build
for teste in teste/*.mjs
do
  node "$teste"
done
npm run e2e
node "$d/scripts/mapa.mjs" "$out"
node "$d/scripts/regras.mjs" "$out"
node "$d/scripts/limites.mjs" > "$out/dados/limites.jsonl"
node "$d/scripts/quadros.mjs" "$out" "$out/estados.json"
python3 "$d/scripts/render.py" "$out" "$out/estados.json"
node "$d/scripts/painel.cjs" "$out"
for rate in 1 4 1 4 1 4
do
  CPU_RATE="$rate" node "$d/scripts/carga.cjs" >> "$out/dados/carga.jsonl"
done
node "$d/scripts/disparos.cjs" > "$out/dados/disparos.jsonl"
echo "$out"
diff -u "$d/dados/regras.json" "$out/dados/regras.json"
diff -u "$d/dados/sequencias.json" "$out/dados/sequencias.json"
diff -qr "$d/quadros" "$out/quadros"
diff -qr "$d/painel" "$out/painel"
```

O relógio das sequências avança pelo prazo dos timers simulados. A semente 322 é reiniciada por magia. O hash SHA-256 cobre os estados dos itens locais, sem ID aleatório ou data de modificação. Um hash divergente exige examinar a sequência. Um hash igual não garante cadência igual. O controle em tempo real usa o navegador, separadamente da renderização Skia. Os scripts de painel e carga aproveitam trechos dos testes da mesma versão, sem editar o SDK ou os arquivos de produção.

[Mapa dos módulos, funções, chamadas e tamanhos](dados/mapa.json) · [Assinaturas das sequências](dados/sequencias.json) · [Valores esperados](dados/regras.json) · [Resultados da mesa](dados/mesa.txt)

## Critérios para a próxima etapa

1. Comparar as mesmas cenas antes e depois, nas mesmas condições. Examinar toda divergência, inclusive ritmo e duração. Reverter qualquer mudança perceptível. Não adotar tolerância automática de 18 pixels.
2. Repetir com aparelhos reais, mestre e jogador em clientes separados, nomes antigos, token sem vínculo e modificadores ativos já salvos. Testar alterações simultâneas, queda da conexão e reentrada. Confirmar visibilidade durante a passagem de efeito instantâneo para contínuo.
3. Conferir que o tempo da conjuração, o saldo de cada cliente, os avisos, a recuperação e a ordem das seções são idênticos. Comparar tempo por quadro, memória após coleta, chamadas locais, gravações compartilhadas e tamanho do pacote. Interromper a publicação se houver regressão ou verificação obrigatória pendente.
