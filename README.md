# A Casa Sempre Ganha — simulador educativo de caça-níquel

**Jogue aqui:** https://rilker.github.io/a-casa-sempre-ganha/

Um caça-níquel em HTML, CSS e JavaScript puro, feito para **mostrar por que a casa sempre ganha**. Usa apenas fichas fictícias: não há dinheiro real, cadastro nem pagamento.

<p align="center">
  <img src="prints/1-tela-inicial.png" alt="Tela inicial do jogo" width="720">
</p>

## Prints

| Rolos girando | Linhas de vitória |
|---|---|
| <img src="prints/2-rolos-girando.png" alt="Rolos girando"> | <img src="prints/3-linhas-de-vitoria.png" alt="Linhas ligando os símbolos premiados"> |

| Grande vitória | No celular |
|---|---|
| <img src="prints/4-grande-vitoria.png" alt="Celebração de grande vitória"> | <img src="prints/6-celular.png" alt="Jogo na tela do celular" width="300"> |

**Parte educativa:** RTP, perda disfarçada de vitória, programação da casa e simulação de 5 jogadores.

<img src="prints/5-parte-educativa.png" alt="Parte educativa com gráfico da simulação" width="720">

## O que o projeto ensina

- **RTP (retorno ao jogador):** o jogo devolve cerca de 91% do que é apostado. Os outros 9% são a vantagem da casa. O valor foi calibrado e medido em 2 milhões de giros simulados.
- **Perda disfarçada de vitória:** cerca de 73% dos giros mostram algum ganho, com luzes e som de vitória, mas só cerca de 20% devolvem mais do que foi apostado. O jogo avisa quando isso acontece.
- **Modo "a casa sempre ganha" (padrão):** a máquina ainda acende e comemora, mas nenhum giro devolve mais do que foi apostado e o bônus nunca sai. O saldo só desce.
- **Programação da casa:** botões para trocar para um RTP (99%, 91%, 75%, 50%) e comparar.
- **Simulação de 10.000 giros:** um gráfico mostra o saldo de um ou de cinco jogadores ao longo do tempo.

## Mecânica

- Grade 5×4 com combinações por *ways*: 3 ou mais símbolos iguais em colunas seguidas, a partir da esquerda.
- Cascatas: os símbolos premiados somem, os de cima caem e o multiplicador sobe +1 a cada cascata.
- Rodadas grátis: 3 ou mais símbolos de bônus dão 8 rodadas, e nelas o multiplicador não volta a ×1.
- Rolos girando, linhas de vitória e celebração em três níveis (grande, mega e épica).
- Aposta livre (digitada ou com +/−), Turbo, Auto e botão para apostar todo o saldo.

## Destaques técnicos

| Parte | Como foi feito |
|---|---|
| Sons | Sintetizados em tempo real com a **Web Audio API** (osciladores, ruído filtrado e envelopes), sem nenhum arquivo de áudio. Arquivo [`sfx.js`](sfx.js). |
| Partículas | Moedas, confete, faíscas e texto flutuante desenhados num `<canvas>` com física simples (gravidade e atrito). |
| Lógica | Sorteio com pesos, avaliação por *ways*, cascatas e multiplicador em [`game.js`](game.js), separados da interface. |
| Matemática | Pagamentos escalam de forma linear, então o RTP desejado é aplicado como um fator `k = RTP / 91`. |
| Layout | Responsivo com `dvh` e `clamp()`: a máquina inteira cabe na tela do celular e do PC. |
| Build | Um script em Node junta HTML, CSS, JS e imagens num único `dist/index.html`, fácil de compartilhar. |

## Rodar localmente

Abra o `index.html` no navegador. Para ter tudo num arquivo só, use o `dist/index.html`.

## Estrutura

```
index.html   página e interface
style.css    visual e animações
game.js      lógica do jogo, interface e simulação
sfx.js       sons (Web Audio) e partículas (canvas)
img/         imagens dos símbolos
arte.png     cenário de fundo
dist/        versão em arquivo único
prints/      imagens deste README
```

---

Projeto educativo. Fichas fictícias, sem valor real.
