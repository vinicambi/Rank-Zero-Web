# Mapa “Feira do deserto” — como montar no jogo

Gerado pelo Editor de mapas. Tudo em pixels do mapa; blocos de 16×16. Tamanho: 48×32 blocos (768×512 px).

## Arquivos
- `mapa.json`: terrenos, objetos, luzes, ambiente e bloqueios.
- `terrenos/<id>.png`: terreno base = 1 bloco 16×16 (repete); terreno de borda = folha 64×64 com 16 blocos (4×4).
- `objetos/<id>.png`: cada peça recortada; o ponto de apoio é o **centro da base** da imagem.
- `terreno.png`: o chão pronto (terreno, penhascos, escadas e peças `no_chao`), sem objetos em pé e sem luz. O jogo pode desenhar só esta imagem em vez de montar o terreno.
- `mapa.png` / `mapa_sem_luz.png`: como o mapa fica, para conferir.

## 1. Terreno (autotile pelos cantos)
`vertices` é uma grade de (48+1)×(32+1) números; cada número é o índice em `terrenos`. O bloco (x,y) olha os 4 cantos: NO=(x,y), NE=(x+1,y), SO=(x,y+1), SE=(x+1,y+1).
Para cada bloco:
1. Desenhe o fundo: o terreno **base** (`base:true`) que estiver nos cantos. Se nenhum canto for base, desenhe o `base_de` e por cima o bloco cheio (b=15) do primeiro terreno de `ordem_terrenos` presente nos cantos. Base repete o bloco único.
2. Para cada outro terreno presente nos cantos, na ordem de `ordem_terrenos`, calcule `b = 8·(NO==t) + 4·(NE==t) + 2·(SO==t) + 1·(SE==t)` e desenhe o bloco da folha na coluna `b % 4`, linha `floor(b / 4)`. `b=15` é o bloco cheio.
   - Terreno com `textura` (textura simples com bordas geradas pelo editor): a folha tem 16 colunas (coluna = `b`) e uma linha por fase; linha = `(y % fases_y) · fases_x + (x % fases_x)`. Assim uma textura de 32×32 continua com os pixels do tamanho original.
   As bordas das folhas são transparentes onde seria grama/madeira: o que estiver embaixo aparece (por isso areia encosta direto na pedra, água vira praia etc.).

## 2. Objetos
`objetos[]`: `peca` (ver `pecas`), `x,y` = pé do objeto no mapa, `escala`, `espelhar`. Desenhe a imagem com tamanho `largura·escala × altura·escala` (sem suavizar: vizinho mais próximo) em `(x − largura·escala/2, y − altura·escala)`.
- `no_chao: true` (tapete, flores, tufos): desenhe logo após o terreno, abaixo de todos.
- Os demais e os personagens são ordenados pelo **y do pé** (menor y desenha antes). Assim o personagem passa atrás da árvore quando está acima dela.
- Sombra (opcional, como no editor): elipse rgba(10,6,20,.28) no pé, largura ≈ 0,62 × largura da colisão + 4.

## 3. Colisão
Bloqueia: (a) bloco com 2+ cantos de terreno `andavel:false` (ex.: água); (b) retângulo de colisão de cada objeto com `bloqueia:true`, de largura `colisao.largura·escala` e altura `colisao.altura·escala` com a base no pé (`x − l/2 … x + l/2`, `y − a … y`); (c) blocos em `bloqueios_extra` ([x,y]). Exceção: peças com `ponte:true` liberam (a) e (c) quando a caixa do personagem está dentro da parte interna da ponte (de 4% a 96% da largura e de 22% a 92% da altura da imagem já na escala). O personagem usa uma caixa de 10×4 px no pé.

## 3b. Altura (penhascos, montanhas e escadas)
`alturas` tem um número por bloco (0 = chão, 1 a 3 = mais alto). O topo de uma área alta é desenhado no próprio lugar, como terreno normal.
- **Paredão**: logo abaixo da borda de baixo (sul) de uma área de altura `h`, os blocos mais baixos viram paredão de rocha, com 2 blocos de altura por nível de diferença. Um bloco (x,y) de altura h0 é paredão se, subindo a coluna, o primeiro bloco com altura diferente for mais alto (h) e estiver a até (h − h0)·2 blocos.
- Desenho do paredão (como o penhasco do Rank Zero): 2 a 4 px de borda com a cor do terreno de cima, 1 px escuro, faixas de rocha de 7 px na `penhasco.cor`, rachaduras verticais e 1 px bem escuro no pé. Abaixo do paredão, sombra de 4 px no chão.
- Bordas de cima e dos lados de uma área alta: linha escura de 1 px.
- **Escadas**: blocos de paredão listados em `escadas` viram degraus (5–6 px cada) e dá para passar.
- **Colisão**: o jogador tem um nível. Só anda em blocos da mesma altura; paredão bloqueia; escada liga o nível de baixo ao de cima.

## 3c. Grade pronta (`celulas`)
`celulas[y][x]` resume a colisão de cada bloco: `-1` = bloqueado (água, paredão, bloqueio extra), `0` a `3` = chão nessa altura, `100 + 10·baixo + cima` = escada que liga as alturas `baixo` e `cima`. O personagem guarda as alturas onde está (uma, ou duas na escada) e só entra num bloco cuja altura (ou uma das alturas da escada) está nessa lista. Em cima de uma ponte a grade é ignorada.

## 4. Luz
1. Desenhe a cena normalmente.
2. Crie uma camada de luz do tamanho da tela, preenchida com a cor do ambiente misturada ao branco: `cor = branco + (ambiente.cor − branco) × ambiente.escuridao`.
3. Em modo **aditivo** ("lighter"), para cada luz (de `luzes` e de `objetos[].luz`), desenhe um gradiente radial no ponto da luz com raio = `alcance`: paradas 0 → cor·forca, 0,35 → cor·0,6·forca, 0,7 → cor·0,2·forca, 1 → transparente.
4. Multiplique ("multiply") a camada de luz por cima da cena.
5. Brilho: em modo "screen", gradiente no ponto da luz com raio 0,32·alcance e opacidade 0,32·forca·escuridao.
6. `tremula:true`: multiplique raio e força por 1 + 0,05·sen(t·0,011) + 0,035·sen(t·0,027) + 0,02·sen(t·0,061) (t em ms; varie a fase por luz).
No Phaser: uma RenderTexture para a camada de luz com blend ADD para as luzes e a RenderTexture desenhada com blend MULTIPLY por cima do mundo.

## 5. Início
`inicio` (se houver) = onde o jogador começa (pé).
