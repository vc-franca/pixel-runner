# PIXEL RUNNER

Jogo 2D de tiro com visão de cima (top-down), inspirado em Hotline Miami, feito com **HTML Canvas e JavaScript puro**, sem bibliotecas nem engine. A estética imita o Game Boy clássico: cada fase tem a sua paleta de 4 tons (verde, azul, laranja e roxo). Os sons são sintetizados na hora pelo navegador, sem arquivos de áudio.

## Como jogar

| Ação | Controle |
|---|---|
| Mover | `W` `A` `S` `D` |
| Mirar | Mouse |
| Atirar | Clique esquerdo (pode segurar) |
| Trocar de arma | `1` Normal · `2` Espingarda · `3` Perfurante |
| Ligar/desligar o som | `M` |
| Começar / continuar | Clique ou `Enter` |

**Objetivo:** eliminar todos os inimigos de cada fase. São 4 fases, e a última tem um chefe. Inimigos que encostam em você tiram vida. Ao limpar uma fase você recupera 30 de vida.

## Como executar

Basta abrir o `index.html` (página inicial) no navegador (clique duas vezes). Não precisa de servidor nem de instalação. A fonte *Press Start 2P* vem do Google Fonts; sem internet, o jogo usa uma fonte monoespaçada no lugar.

## Estrutura de arquivos

```
pixel-runner/
├── index.html      Página inicial: sobre o jogo
├── devs.html       Página dos desenvolvedores (editar os dados de exemplo)
├── jogo.html       Página do jogo: canvas, comandos e objetivo
├── style.css       Visual da página (moldura, cores, fonte)
├── README.md       Esta documentação
└── js/
    ├── sound.js    Efeitos sonoros (Web Audio API)
    ├── map.js      Paleta de cores, paredes, desenho do mapa e colisões
    ├── player.js   Jogador: movimento, mira, desenho
    ├── combat.js   Armas, tiros, dano e partículas
    ├── enemies.js  Fases (com paletas), inimigos e chefe
    ├── ui.js       HUD, menu e telas finais
    └── main.js     Estado do jogo, game loop e entrada (teclado/mouse)
```

Os scripts são carregados **nessa ordem** no `jogo.html`, como scripts comuns (sem `type="module"`), para o jogo funcionar abrindo o arquivo direto no navegador. Todos compartilham as mesmas variáveis globais.

### Divisão sugerida para quatro pessoas

| Pessoa | Arquivos |
|---|---|
| 1 — Jogador e sons | `player.js`, `sound.js` |
| 2 — Combate e inimigos | `combat.js`, `enemies.js` |
| 3 — Cenário e interface | `map.js`, `ui.js`, `style.css` |
| 4 — Integração | `main.js`, `index.html`, `README.md` |

## Como o jogo funciona

### Game loop

O Canvas não atualiza sozinho como uma página comum. O jogo repete, a cada quadro (cerca de 60 vezes por segundo), dois passos: **`update(dt)`** calcula o que mudou (posições, colisões, vida) e **`draw()`** desenha tudo de novo. O parâmetro `dt` é o tempo, em segundos, desde o quadro anterior. Multiplicar velocidades por `dt` faz o jogo andar na mesma velocidade em computadores rápidos ou lentos.

### Estados do jogo

A variável `state` controla o que está acontecendo:

| Estado | Significado |
|---|---|
| `menu` | Tela inicial |
| `play` | Jogando |
| `next` | Fase concluída, aguardando clique |
| `win` | Chefe derrotado |
| `lose` | Vida chegou a zero |

### Variáveis globais principais

| Variável | Onde | Para que serve |
|---|---|---|
| `cv`, `ctx` | main.js | O elemento canvas e seu contexto de desenho 2D |
| `W`, `H` | main.js | Tamanho do canvas (960 × 540) |
| `keys` | main.js | Objeto com as teclas pressionadas, ex.: `keys.w === true` |
| `mouse` | main.js | Posição `x`, `y` e se o botão está pressionado (`down`) |
| `state`, `stateT` | main.js | Estado atual e há quantos segundos ele começou |
| `player`, `enemies`, `bullets`, `parts` | main.js | Jogador, lista de inimigos, tiros e partículas |
| `PAL` | map.js | Paleta da fase atual: `dark`, `mid`, `light`, `lightest`. Todo o desenho usa `PAL.xxx` em vez de cores fixas |
| `WEAPONS`, `weaponIdx` | combat.js | Os 3 tipos de tiro e o índice da arma escolhida |
| `muted` | sound.js | Se o som está desligado |
| `score`, `level` | main.js | Pontuação e índice da fase atual (começa em 0) |
| `walls` | map.js | Paredes da fase atual |
| `LEVELS` | enemies.js | Configuração das 4 fases (inclui a paleta `pal` de cada uma) |

---

## Referência dos métodos do jogo

### main.js

| Método | O que faz |
|---|---|
| `clamp(v, a, b)` | Limita o valor `v` ao intervalo entre `a` e `b`. Usada nas colisões com as paredes. |
| `FONT(s)` | Devolve a string de fonte do canvas com tamanho `s` (ex.: `"14px 'Press Start 2P', monospace"`). |
| `start()` | Começa um jogo novo: zera fase, pontos e arma, cria o jogador e carrega a fase 1. |
| `loadLevel()` | Carrega a fase `level`: aplica a paleta da fase, monta as paredes (borda + obstáculos), cria os inimigos, limpa tiros e partículas, e coloca o jogador no ponto inicial com 1 segundo de invulnerabilidade. |
| `update(dt)` | Atualiza o jogo se `state === 'play'`: chama `updatePlayer`, `updateEnemies` e `updateCombat`. Se a vida zera, vai para `lose`. Se não restam inimigos, vai para `next` ou `win` (na última fase). |
| `draw()` | Desenha o quadro: mapa, inimigos, jogador, tiros e partículas, e depois o HUD ou a tela de overlay do estado atual. |
| `loop(t)` | Calcula o `dt` (limitado a 0,05 s para evitar saltos se a aba travar), chama `update` e `draw`, e agenda o próximo quadro com `requestAnimationFrame`. |
| `act()` | Reage ao clique ou `Enter`: inicia o jogo no menu, avança de fase em `next` e recomeça em `win`/`lose`. Nas telas finais espera 0,6 s para evitar cliques acidentais. |
| `setMouse(e)` | Converte a posição do mouse na página para coordenadas do canvas (considerando que o canvas é redimensionado pelo CSS). |

**Eventos registrados:** `keydown` e `keyup` (preenchem `keys`; no `keydown` também ficam as teclas `1`/`2`/`3` para trocar de arma e `M` para o som), `mousemove` (atualiza a mira), `mousedown` (começa a atirar e chama `act`) e `mouseup` (para de atirar). Os eventos de teclado e clique também chamam `initAudio()`, porque o navegador só libera o som depois de uma ação do jogador.

### map.js

| Método / constante | O que faz |
|---|---|
| `BORDER` | As 4 paredes que cercam a arena. |
| `L1_BLOCKS` | Obstáculos da fase 1. Cada parede é `[x, y, largura, altura]`. |
| `PAL` | Objeto com as 4 cores da fase atual (veja "Paleta" abaixo). |
| `setPalette(pal)` | Troca a paleta do jogo e também as variáveis de cor do CSS, para a moldura e os textos da página acompanharem a fase. |
| `drawMap()` | Pinta o chão, a grade e as paredes da fase atual. |
| `pushOut(o)` | Colisão círculo × retângulo. Acha o ponto da parede mais próximo do centro do objeto; se a distância for menor que o raio, empurra o objeto para fora. |
| `moveObj(o, dx, dy)` | Move um objeto primeiro em X e depois em Y, resolvendo a colisão a cada eixo. Isso faz o objeto **deslizar** pela parede em vez de travar. |
| `inWall(x, y)` | Diz se um ponto está dentro de alguma parede. Usada para os tiros. |

### player.js

| Método | O que faz |
|---|---|
| `newPlayer()` | Cria o jogador: posição inicial, raio 12, vida 100, ângulo, intervalo de tiro (`cd`) e tempo de invulnerabilidade (`inv`). |
| `updatePlayer(dt)` | Lê WASD, normaliza a direção (para andar na diagonal sem ficar mais rápido), move a 200 px/s com `moveObj`, calcula o ângulo da mira com `Math.atan2` e reduz os temporizadores. Se o mouse está pressionado, chama `shoot()`. |
| `drawPlayer()` | Desenha o jogador como um quadrado com visor e o cano da arma, girados para a direção da mira. Pisca enquanto está invulnerável. |

### combat.js

| Método | O que faz |
|---|---|
| `WEAPONS` | Lista dos 3 tipos de tiro (veja "Armas" abaixo). |
| `setWeapon(i)` | Troca a arma pelo índice `i` (0 a 2) e toca o som de troca. |
| `shoot()` | Dispara a arma atual na direção da mira, saindo da ponta da arma. Cria 1 projétil (ou 5, na espingarda), respeita o intervalo entre tiros da arma e toca o som correspondente. |
| `burst(x, y, n, color)` | Cria `n` partículas que se espalham em direções aleatórias. Usada em impactos, mortes e dano no jogador. |
| `hitEnemies(b)` | Testa se o tiro `b` acertou algum inimigo e tira vida igual ao dano da arma. Se a vida zera, o inimigo morre e o jogador ganha 100 pontos (1000 para o chefe). Tiros comuns somem ao acertar; o perfurante continua e anota quem já atingiu. |
| `updateCombat(dt)` | Move os tiros em passos curtos (para tiros rápidos não atravessarem paredes nem inimigos); um tiro some ao bater na parede ou quando seu tempo de vida acaba. Chama `hitEnemies`, remove tiros e inimigos mortos e anima as partículas. |
| `drawCombat()` | Desenha os tiros (quadradinhos; o perfurante é uma barra comprida girada na direção do disparo) e as partículas com transparência que diminui conforme somem. |

### enemies.js

| Método / constante | O que faz |
|---|---|
| `LEVELS` | Lista com a configuração de cada fase: `pal` (cores), `walls` (obstáculos), `hp` e `speed` dos inimigos comuns e `spawns` (posições `[x, y]`; um terceiro valor `true` marca o chefe). |
| `newEnemies()` | Cria os inimigos da fase atual. Comuns têm raio 12; o chefe tem raio 28, 25 de vida e velocidade 70. |
| `updateEnemies(dt)` | Cada inimigo gira em direção ao jogador e anda até ele. O chefe alterna 2,5 s andando e 0,6 s em investida (velocidade 300, com som próprio). Inimigos se afastam um do outro para não se sobrepor. Se encostam no jogador (e ele não está invulnerável), tiram 20 de vida (35 o chefe). |
| `drawEnemies()` | Desenha cada inimigo como um quadrado com olhos, girado para o jogador. O tamanho acompanha o raio, então o chefe aparece maior. Inimigos resistentes (2 de vida) são mais escuros até levarem o primeiro tiro. |

### ui.js

| Método | O que faz |
|---|---|
| `text(t, x, y, size, col, align)` | Atalho para escrever texto no canvas com fonte, cor e alinhamento. |
| `drawHUD()` | Desenha barra de vida, pontos, inimigos restantes, fase atual (ex.: 2/4), a arma escolhida, o estado do som e, quando existe um chefe, a barra de vida dele na parte de baixo. |
| `overlay(title, col, l1, l2)` | Cobre o jogo com uma tela escura e mostra título e duas linhas de texto. É usada no menu, em "fase limpa", na vitória e no game over. (O parâmetro `col` não é mais usado, pois as cores vêm da paleta da fase.) |

### sound.js

Todos os sons são gerados na hora pela **Web Audio API** (osciladores e ruído), então não há arquivos de áudio e o jogo continua funcionando ao abrir o `index.html` direto.

| Método | O que faz |
|---|---|
| `initAudio()` | Cria o contexto de áudio na primeira tecla ou clique (o navegador exige uma ação do jogador antes de tocar sons). |
| `toggleMute()` | Liga ou desliga o som (tecla `M`). |
| `tone(freq, dur, tipo, vol, slide, delay)` | Toca uma nota; `slide` faz a frequência deslizar até outro valor (bom para tiros e explosões). |
| `noise(dur, vol, cutoff, delay)` | Toca ruído filtrado (disparos, explosões); `cutoff` controla se soa mais grave ou mais agudo. |
| `melody(notas, passo, tipo, vol)` | Toca uma sequência de notas (início de fase, vitória, derrota). |
| `sfx(nome)` | Toca um som da lista `SOUNDS`. Ignora o pedido se o som está desligado ou se o mesmo som já tocou há menos de 0,04 s. |

Sons existentes em `SOUNDS`: `shoot`, `shotgun`, `pierce`, `hit`, `kill`, `bossKill`, `hurt`, `dash`, `switch`, `start`, `next`, `win` e `lose`.

## Armas

Troque com as teclas `1`, `2` e `3`. Todas estão disponíveis desde o começo. Elas ficam na lista `WEAPONS`, em `combat.js`.

| Tecla | Arma | Como funciona |
|---|---|---|
| `1` | Normal | 1 projétil por vez, rápido e com intervalo de 0,25 s. |
| `2` | Espingarda | 5 projéteis em leque, intervalo de 0,7 s e alcance curto (somem em 0,35 s). Forte de perto, fraca de longe. |
| `3` | Perfurante | Projétil veloz que **atravessa todos os inimigos** da linha de tiro, com dano 2. Intervalo de 0,5 s. |

Para criar outra arma, acrescente um objeto à lista `WEAPONS` (e a tecla correspondente em `main.js`):

```js
{ name: 'RAJADA', cd: .12, speed: 800, w: 4, h: 4, dmg: 1, pellets: 1, spread: 0, life: 2, pierce: false, sound: 'shoot' }
```

## Paleta e cores das fases

Cada fase tem a sua paleta de 4 tons, no campo `pal` de `LEVELS`:

| Tom | Usado em |
|---|---|
| `dark` | Paredes, contornos, jogador, HUD e fundo das telas de texto |
| `mid` | Inimigos comuns, partículas e contorno das paredes |
| `light` | Linhas da grade do chão e textos secundários |
| `lightest` | Chão e textos das telas |

| Fase | Cor |
|---|---|
| 1 | Verde (clássico Game Boy) |
| 2 | Azul |
| 3 | Laranja |
| 4 | Roxo (chefe) |

O desenho nunca usa cores fixas: tudo lê `PAL.dark`, `PAL.mid`, etc. Ao carregar a fase, `setPalette` copia a paleta da fase para `PAL` e atualiza também o CSS.

---

## APIs do navegador e do JavaScript usadas

**Canvas 2D (`ctx`)**

| Método / propriedade | Uso no jogo |
|---|---|
| `getContext('2d')` | Obtém o contexto de desenho |
| `fillRect`, `strokeRect` | Desenham retângulos preenchidos e só com contorno (chão, paredes, personagens, barras) |
| `beginPath`, `moveTo`, `lineTo`, `stroke` | Desenham as linhas da grade do chão |
| `fillText` | Escreve texto |
| `save`, `restore` | Guardam e restauram o estado do canvas ao desenhar cada personagem |
| `translate`, `rotate`, `scale` | Movem, giram e ampliam o sistema de coordenadas para desenhar personagens virados para a mira e o chefe maior |
| `fillStyle`, `strokeStyle`, `lineWidth`, `globalAlpha`, `font`, `textAlign` | Cor, espessura, transparência e texto |

**Matemática (`Math`)**

| Função | Uso |
|---|---|
| `Math.atan2(dy, dx)` | Ângulo de um ponto até outro (mira e perseguição) |
| `Math.cos`, `Math.sin` | Transformam um ângulo em direção (x, y) |
| `Math.hypot(dx, dy)` | Distância entre dois pontos |
| `Math.min`, `Math.max` | Limites (vida, `dt`, temporizadores) |
| `Math.random()` | Direção e velocidade das partículas |
| `Math.floor` | Faz o jogador piscar enquanto está invulnerável |

**Outros**

| Recurso | Uso |
|---|---|
| `requestAnimationFrame` | Chama o game loop a cada quadro |
| `performance.now()` | Marca o instante inicial do game loop, usado para calcular `dt` |
| `addEventListener` | Teclado e mouse |
| `getBoundingClientRect()` | Tamanho real do canvas na tela, para converter a posição do mouse |
| `Array.map` | Cria os inimigos a partir da lista de posições |
| `Array.forEach` | Desenha paredes e tiros |
| `Array.filter` | Remove tiros, partículas e inimigos mortos |
| `Array.some` | Verifica se um ponto está em alguma parede |
| `Array.find` | Procura o chefe na lista de inimigos |
| Operador `...` (spread) | Junta a borda e os obstáculos em `walls` |

---

## Como adicionar uma fase

Em `js/enemies.js`, acrescente um objeto à lista `LEVELS`:

```js
{
  pal: { dark: '#0f380f', mid: '#306230', light: '#8bac0f', lightest: '#9bbc0f' }, // cores da fase
  walls: [[300, 200, 60, 30]],        // [x, y, largura, altura]
  hp: 2,                              // tiros para matar cada inimigo
  speed: 95,                          // velocidade em px/s
  spawns: [[500, 100], [500, 440]]    // onde os inimigos nascem
}
```

O jogo reconhece a nova fase automaticamente. A última da lista é a que termina o jogo; para usar um chefe, adicione `true` como terceiro valor de uma posição, por exemplo `[800, 270, true]`. Lembre-se de não colocar inimigos dentro das paredes nem perto do ponto inicial do jogador (90, 270).

## Ajustes rápidos

| Quero mudar... | Onde |
|---|---|
| Velocidade do jogador | `updatePlayer`, em `player.js` (valor `200`) |
| Vida inicial | `newPlayer`, em `player.js` |
| Dano dos inimigos | `updateEnemies`, em `enemies.js` |
| Cores de uma fase | Campo `pal` da fase, em `LEVELS` (`enemies.js`) |
| Armas (cadência, dano, alcance) | Lista `WEAPONS`, em `combat.js` |
| Volume geral | `master.gain.value` em `initAudio`, em `sound.js` |
| Sons | Lista `SOUNDS`, em `sound.js` |

**Paleta da fase 1:** `#0f380f` (escuro), `#306230` (médio), `#8bac0f` (claro) e `#9bbc0f` (mais claro).
