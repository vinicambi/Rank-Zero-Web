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

## Levar ao jogo (já funciona)
- Carregador: `jogo/js/mapas.js` (carregado antes de `portals.js`). Um mapa do editor é uma pasta `jogo/mapas/<id>/` com o pacote (`mapa.json` com `celulas`, `terreno.png`, `objetos/*.png`) e uma entrada em `MAPS` (`js/portals.js`) com `ed:'mapas/<id>/'`, `rift`, `board` (quadro da Associação), `inicio`, `spawns` (monstros) e, opcional, `dummy`.
- Exportar do editor para a pasta sem abrir o navegador: `cd editor-mapas/fonte && NODE_PATH=$(npm root -g) node exportar.js <editor.json | exemplo:vila|deserto|mina> ../../jogo/mapas/<id>` (apague `mapa.png`/`mapa_sem_luz.png`, que são só para conferir). Também grava `editor.json` para reabrir no editor.
- Com `EM` ativo: chão = `terreno.png` com sombras pintadas; objetos entram no `drawList` (tipo 12) pelo pé; colisão igual ao modo Testar do editor (`emMove`, caixa 10×4, alturas por `celulas`, slimes não usam escada); luz do mapa multiplicada (`emLight`) e, à noite, as luzes do mapa abrem o escuro. `DUN` (masmorra) continua valendo por cima.
- Trocar de mapa: `goMap(id)` (botão provisório "Ir para…" nas Opções; `?mapa=<id>` na URL; último mapa em `localStorage 'rz_mapa'`).
- Teste: `testes/mapa.js` e `testes/mapa2.js` (celular + masmorra).
- Prévia da sessão Mapa: https://claude.ai/artifact/ESpa7xmuW4fZhH3jvob9VV
