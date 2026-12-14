---
name: rank-zero-mapas
description: >
  Como criar e mudar mapas do Rank Zero com o Editor de mapas (editor-mapas/) e como o formato
  exportado funciona (terreno por cantos, texturas com bordas automáticas, objetos ordenados pelo
  pé, colisão, altura com penhascos e escadas, pontes, luz). Use ao mexer no editor, no banco de
  peças ou ao levar um mapa do editor para o jogo.
---

# Mapas do Rank Zero

- Editor publicado: https://claude.ai/artifact/H8WRQ6AioUCrX2aytL1BQW (slug `829e8e5a-d8ec-46f5-8da0-bd516680a14b`). Uma página só.
- Fonte: `editor-mapas/fonte/editor.src.html`. Para gerar `editor-mapas/index.html`, troque `/*BANK*/null` pelo conteúdo de `fonte/bank.json` e `/*CHAR*/null` pelo de `fonte/char.json`.
- Banco de peças: `fonte/build_assets.py` monta `bank.json` (terrenos, texturas, atlas de objetos com nome, categoria, colisão e luz) a partir dos resultados do PixelLab (`res_m*.json`). Peças soltas em `editor-mapas/banco/`.
- Bloco de 16 px; personagem ≈ 2 blocos (corpo ~34 px, quadro 64×64, pivô 32,58).

## Formato (botão "Pacote para o agente" gera `mapa.json` + PNGs + `LEIA-ME-MAPA.md`)
- Terreno: grade de vértices (w+1)×(h+1). Bloco = 4 cantos; base (grama/madeira) e depois cada terreno na ordem `ordem_terrenos`, bloco b = 8·NO + 4·NE + 2·SO + 1·SE da folha 4×4. Texturas (`textura`) têm folha 16 colunas × fases.
- Objetos: `x,y` = pé; desenha em (x − l·escala/2, y − a·escala). `no_chao` antes; o resto ordenado por y junto com personagens.
- Colisão: terreno não andável (2+ cantos), retângulo na base dos objetos, `bloqueios_extra`; `ponte` libera a água por cima.
- Altura: `alturas` por bloco (0–3). Paredão de 2 blocos por nível abaixo da borda sul; `escadas` são blocos de paredão passáveis; o jogador tem nível e só anda na mesma altura ou pela escada.
- Luz: camada com a cor do ambiente misturada ao branco pela `escuridao`, luzes somadas (aditivo) com gradiente radial, multiplicada sobre a cena, brilho em "screen"; `tremula` para fogo.

## Levar ao jogo
O jogo (`jogo/`) hoje desenha o Bosque do Lago Velho por código (`js/world.js`, penhasco `CH=28`). O caminho combinado: carregar `mapa.json` como uma entrada de `MAPS` (`js/portals.js`), com terreno pré-renderizado num canvas, objetos no `drawList` ordenados pelo pé, colisão por bloco e a luz por multiplicação.

## Texturas do usuário (dez/2026)
- 35 texturas de chão do usuário entraram no banco como terrenos de textura (`tex: true`, versão 32 px), com categoria `cat`: Campo, Deserto, Vulcânico, Mina (o painel de Terrenos filtra por categoria).
- Os originais em 16/32/64 px estão em `editor-mapas/banco/texturas-originais/`. Para trocar o tamanho usado, mude `_32x32` em `fonte/add_user_assets.py`.
- Objetos novos: `cristais_vermelhos` (Mina, com luz) e `pilha_rochas_grande` (Ermo).
- Montagem: `fonte/build_assets.py` (PixelLab) gera `bank_base.json`; `fonte/add_user_assets.py <pasta dos zips> <pasta da grama>` acrescenta as peças do usuário e grava `bank.json`. Depois troque `/*BANK*/null` e `/*CHAR*/null` no `editor.src.html` para gerar `index.html`.
- Exemplo novo: "Vulcão" (aba Mapa → Exemplos).
