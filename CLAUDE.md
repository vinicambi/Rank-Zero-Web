# Rank Zero (repositório)

Leia antes de tudo:
1. `LEIA-PRIMEIRO.md`: quem é o usuário, regras, links, como o jogo funciona.
2. `HISTORIA-E-DESIGN.md`: lore e design.
3. `SESSOES.md`: qual sessão cuida de quê e o que cada uma deve fazer.

Regras rápidas:
- Responder sempre em **português do Brasil**. O usuário fala por voz (texto com erros), não é programador e quer ver funcionando: publique e mande o link.
- Arte, personagens e cenários **originais**. Pode imitar estilo e mecânicas (Soulbound, Ragnarok), nunca copiar arte, nomes ou telas. Os prints do Soulbound ficam em `imagens/referencias-privadas/` (fora do Git, o repositório é público): só referência, nunca publicar. `imagens/do-usuario/` só tem prints do próprio Rank Zero.
- Nada de pagamento real. Não colocar o e-mail ou dados pessoais do usuário em lugar nenhum.
- PixelLab (api.pixellab.ai): a credencial é injetada pelo proxy; use `Authorization: Bearer dummy`. Cada geração custa ~1 crédito: avise o custo ao usuário.

Pastas:
- `jogo/`: o jogo (JavaScript puro, sem build). Rodar: `cd jogo && python3 -m http.server 8765 --bind 127.0.0.1`. Checar: `for f in js/*.js lib/*.js; do node --check $f; done`. Testes Playwright em `testes/` (`node st.js`, `stm.js`, `inv.js`, `m2.js`; capturas em `testes/capturas/`).
- `editor-mapas/`: editor de mapas (uma página só, `index.html`, abre direto no navegador). Fonte em `editor-mapas/fonte/editor.src.html` + `bank.json` + `char.json` (o `index.html` é a fonte com `/*BANK*/null` e `/*CHAR*/null` trocados pelo conteúdo desses JSON). Peças soltas em `editor-mapas/banco/`. Scripts de geração no PixelLab: `fonte/gen.py`, `fonte/build_assets.py`.
- `estudio-sprites/`: estúdio de personagem em camadas (peças PixelLab) e `biblioteca-pecas.zip` (peças + manifesto para o jogo).
- `kit-artista/`, `versoes-anteriores/`, `conversa/`, `imagens/`: material de apoio.

Skills (em `.claude/skills/`, carregam sozinhas em toda sessão):
- Do projeto: `rank-zero-mapas` (editor e formato de mapa), `rank-zero-pixellab` (gerar arte nova).
- Coleção awesome-gamedev-agent-skills (Apache-2.0, ver `third_party/awesome-gamedev-agent-skills/PROCEDENCIA.md`): `router` (escolhe a skill certa), `game-feel`, `camera-systems`, `input-systems`, `game-ai`, `ai-behavior-trees-utility-ai`, `game-ui-ux`, `audio-design`, `save-systems`, `procedural-gen`, `level-design`, `performance-optimization`, `physics-tuning`, `dialogue-systems`, `shader-programming`, `create-game-assets`, `rpg`, `roguelike`, `phaser-core`, `phaser-arcade-physics`, `pixijs-rendering`, `game-docs`, `prototype-fast`. São consulta: se um conselho não servir ao jogo, não siga.

Formato dos mapas do editor: ver o `LEIA-ME-MAPA.md` que o botão "Pacote para o agente" gera (terreno por cantos, objetos ordenados pelo pé, colisão, altura/penhascos/escadas, luz por multiplicação).
