# Sessões de trabalho (uma por área)

O usuário pediu uma sessão do Claude Code para cada área. Todas usam este repositório. Cada sessão trabalha num **branch próprio** (`area/<nome>`), testa, publica o que for visual e avisa o usuário com o link. Quando uma área precisa de outra (ex.: HUD precisa de um dado da mecânica), combine pelo código e deixe uma nota aqui.

| Sessão | O que cuida | Primeiros passos sugeridos |
|---|---|---|
| **Mapa** | Mapas do jogo e o editor (`editor-mapas/`). | Fazer o jogo carregar mapas exportados do editor (`mapa.json` + PNGs) como entradas em `MAPS` (`jogo/js/portals.js`), com terreno, objetos ordenados pelo pé, colisão, altura/escadas e luz. Primeiro mapa: refazer o Bosque do Lago Velho no editor; depois deserto e mina. |
| **Personagem** | Personagem, skins/cosméticos, estúdio de sprites (`estudio-sprites/`, `jogo/js/lib.js`, `jogo/lib/`). | Levar ao jogo as melhorias recentes do estúdio (contorno "tom da cor", ataque leve horizontal, efeitos de ataque, corrida com balanço da cabeça); skins como cosméticos no inventário. |
| **História** | Lore, textos, NPCs, capítulos (`HISTORIA-E-DESIGN.md`, `MAPS[...].story`). | Receber a história aprofundada do usuário e organizar em dados; capítulo 1 com cidade e NPCs. |
| **Gameplay** | Laço de jogo: caça, masmorras, recompensas, progressão por mapa. | Trazer do jogo antigo: diárias/semanais, coleta, eventos. |
| **HUD** | Interface: painéis, barras, minimapa, menus, celular. | Revisar HUD no computador e no celular; corrigir o título da camada sobre o painel no celular (pendência antiga). |
| **Mecânicas** | Sistemas: combate, skills por classe, itens, refino, gemas, auxiliar. | Refino +1 a +10 e gemas; conquistas com status de conta; bestiário. |
| **Game design** | Visão geral, balanceamento, documento de design, ritmo da progressão. | Tabela de níveis/ranks/recompensas; plano dos mapas por faixa de nível; passe de batalha simulado (sem pagamento real). |

Skills sugeridas por sessão (todas já instaladas em `.claude/skills/`):
- Mapa: `rank-zero-mapas`, `level-design`, `procedural-gen`, `camera-systems`, `performance-optimization`, `rank-zero-pixellab`.
- Personagem: `create-game-assets`, `rank-zero-pixellab`, `game-feel`.
- História: `dialogue-systems`, `game-docs`.
- Gameplay: `rpg`, `roguelike`, `game-feel`, `game-ai`, `ai-behavior-trees-utility-ai`.
- HUD: `game-ui-ux`, `input-systems`.
- Mecânicas: `rpg`, `save-systems`, `physics-tuning`, `audio-design`.
- Game design: `game-docs`, `rpg`, `level-design`, `prototype-fast`.

Regras para todas: ver `CLAUDE.md`.

## Notas da sessão Mecânicas
- **Forja pronta** (`jogo/js/forge.js`): refino +1 a +10 (8% por nível, falha a partir de +4, cai 1 nível a partir de +7) e 6 gemas (encaixes: Raro 1, Épico 2, Lendário 3). Materiais: Pedra de refino e Fragmento de gema (caem nas masmorras e no baú). Abre pelo botão "Forja" no detalhe do item, na bolsa (I).
- Para quem mexe em atributos de item: use `itemSt(it)` (já inclui refino e gemas), não `it.st`.
- Save ganhou a chave `forge` (materiais, gemas, estatísticas). `FSTAT.refMax`/`FSTAT.gems` servem para conquistas.
- Para o **Game design**: custos e chances estão no topo de `forge.js` (`REF_RATE`, `refCost`, `gemCost`) para balancear.
- Ícones: o jogo usa só `jogo/icones/pintados/`. O mapa fica em `jogo/js/icons.js` (`SKICON` para habilidades, `IT_IC` para itens por raridade); quando chegarem os `skill-<nome>.png`, é só trocar os nomes ali.
- Para o **HUD**: um NPC ferreiro na cidade pode abrir a mesma tela (`openInv('eq')` + `ivSide='forge'`).
