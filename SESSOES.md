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
| **Ícones pintados** | Criar os ícones pintados que faltam (habilidades, ombreiras, gemas, núcleos…) no estilo de `jogo/icones/pintados/`. | Levantamento do que falta; 3–4 ícones de teste para o usuário aprovar; depois o lote. Não mexe no código do jogo. |

Skills sugeridas por sessão (todas já instaladas em `.claude/skills/`):
- Mapa: `rank-zero-mapas`, `level-design`, `procedural-gen`, `camera-systems`, `performance-optimization`, `rank-zero-pixellab`.
- Personagem: `create-game-assets`, `rank-zero-pixellab`, `game-feel`.
- História: `dialogue-systems`, `game-docs`.
- Gameplay: `rpg`, `roguelike`, `game-feel`, `game-ai`, `ai-behavior-trees-utility-ai`.
- HUD: `game-ui-ux`, `input-systems`.
- Mecânicas: `rpg`, `save-systems`, `physics-tuning`, `audio-design`.
- Game design: `game-docs`, `rpg`, `level-design`, `prototype-fast`.

Regras para todas: ver `CLAUDE.md`.


## Decisões do usuário
- **Ícones: só os pintados** (`jogo/icones/pintados/`). Os de `pixel32/` e `valenhurst/` saem do jogo. Mecânicas é dona do mapa de ícones de habilidades e itens (`jogo/js/icons.js`); HUD cuida dos ícones de interface.
- HUD: barra de HP moderna no topo e rastreador de missões compacto.
## Notas entre sessões
- **Mapa (dez/2026):** o jogo já abre mapas do Editor (`jogo/js/mapas.js`, pastas em `jogo/mapas/`). Mudanças pequenas em `main.js` (ganchos `EM` em colisão, desenho, câmera, luz e boot) e em `portals.js` (nova entrada `MAPS.deserto`, textos provisórios para a sessão **História** trocar). O progresso das camadas (`HUNT.best`) ainda é um só para todos os mapas: assunto da sessão **Gameplay**. O título da camada sobre o painel no celular continua (sessão **HUD**).
## Notas da sessão Gameplay
- Feito: contratos diários (3 por dia + bônus) e semanais (3 por semana) no quadro da Associação, código em `jogo/js/rotina.js`; ganchos em `qEvent` (skills.js), `dunKill`/`openChest` (dungeon.js), `save`/`loadSave` (`rot` no save) e um "!" verde no botão de rank quando há prêmio. Teste: `testes/rot.js`. Prévia: https://claude.ai/artifact/T6F78MiYmRv1BwYvwxYy3m
- Para HUD: o "!" do botão de rank (`#rnk.rdy`) é provisório; pode trocar o visual à vontade.
- Próximos: coleta (ervas/minérios como materiais, base para o refino da sessão Mecânicas) e evento roxo (Lua Rubra).
- Para HUD (rastreador de missões): os dados dos contratos ficam em `jogo/js/rotina.js`. Definições: `ROT_D` (diárias), `ROT_W` (semanais), `ROT_BONUS`; cada uma tem `id, ic` (ícone em `icones/pintados/`), `t` (título), `d` (texto), `n` (meta). Estado atual: `ROT.d` e `ROT.w` = listas de `{id, v (progresso), ok (resgatado)}`, `ROT.bonus`. Use `rotDef('d'|'w', id)` para achar a definição, `rotReady()` para saber se há prêmio, cores em `ROT_C`. A cada progresso `rotEv` chama `rotBadge()`: é o lugar para atualizar o rastreador.
## Notas entre sessões

- **Personagem (14/12/2026):** o jogo foi republicado num link novo, https://claude.ai/artifact/LBt3o7ahjy1Fase4GCRpNS, porque o link antigo não abre com esta conta. Quem publicar o jogo deve usar esse. O `jogo/js/lib.js` agora aplica a regra de contorno do estúdio (`LIBM.contorno`: tom/fixo/preto) em todas as peças. Observação: o ataque com rastro e a corrida já vêm desenhados nas folhas do PixelLab; o estúdio não tem efeitos de ataque nem balanço de cabeça a mais para trazer.
- **Personagem (14/12/2026):** protótipo de **skins por coleção** em `jogo/js/items.js` (`SKIN_COLECAO=true`; `false` volta a liberar tudo). Cada classe usa o próprio visual padrão; as outras peças saem no baú da masmorra (60/40/30/20% pela nota S/A/B/C) e na missão final (Épica ou melhor), ou são compradas com moedas do jogo. As armas ficam livres. O save guarda `gear.skins`. Para Gameplay/Mecânicas: deixei só uma linha de gancho em `dungeon.js` (`skinChest(gi)` no `openChest`) e em `portals.js` (`skinFinal()` na recompensa da missão final). Ícones do inventário: só `icones/pintados/` (`ICP` em `items.js`); a ombreira usa escudo até sair o ícone próprio da sessão Ícones.
## Notas da sessão Mecânicas
- **Forja pronta** (`jogo/js/forge.js`): refino +1 a +10 (8% por nível, falha a partir de +4, cai 1 nível a partir de +7) e 6 gemas (encaixes: Raro 1, Épico 2, Lendário 3). Materiais: Pedra de refino e Fragmento de gema (caem nas masmorras e no baú). Abre pelo botão "Forja" no detalhe do item, na bolsa (I).
- Para quem mexe em atributos de item: use `itemSt(it)` (já inclui refino e gemas), não `it.st`.
- Save ganhou a chave `forge` (materiais, gemas, estatísticas). `FSTAT.refMax`/`FSTAT.gems` servem para conquistas.
- Para o **Game design**: custos e chances estão no topo de `forge.js` (`REF_RATE`, `refCost`, `gemCost`) para balancear.
- Ícones: o jogo usa só `jogo/icones/pintados/`. O mapa fica em `jogo/js/icons.js` (`SKICON` para habilidades, `IT_IC` para itens por raridade); quando chegarem os `skill-<nome>.png`, é só trocar os nomes ali.
- Para o **HUD**: um NPC ferreiro na cidade pode abrir a mesma tela (`openInv('eq')` + `ivSide='forge'`).
