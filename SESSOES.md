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

## Notas entre sessões

- **Personagem (14/12/2026):** o jogo foi republicado num link novo, https://claude.ai/artifact/LBt3o7ahjy1Fase4GCRpNS, porque o link antigo não abre com esta conta. Quem publicar o jogo deve usar esse. O `jogo/js/lib.js` agora aplica a regra de contorno do estúdio (`LIBM.contorno`: tom/fixo/preto) em todas as peças. Observação: o ataque com rastro e a corrida já vêm desenhados nas folhas do PixelLab; o estúdio não tem efeitos de ataque nem balanço de cabeça a mais para trazer.
- **Personagem (14/12/2026):** protótipo de **skins por coleção** em `jogo/js/items.js` (`SKIN_COLECAO=true`; `false` volta a liberar tudo). Cada classe usa o próprio visual padrão; as outras peças saem no baú da masmorra (60/40/30/20% pela nota S/A/B/C) e na missão final (Épica ou melhor), ou são compradas com moedas do jogo. As armas ficam livres. O save guarda `gear.skins`. Para Gameplay/Mecânicas: deixei só uma linha de gancho em `dungeon.js` (`skinChest(gi)` no `openChest`) e em `portals.js` (`skinFinal()` na recompensa da missão final). Ícones do inventário: só `icones/pintados/` (`ICP` em `items.js`); a ombreira usa escudo até sair o ícone próprio da sessão Ícones.
