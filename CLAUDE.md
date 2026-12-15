# Rank Zero (jogo novo, isométrico)

O usuário decidiu chamar este jogo novo de **Rank Zero**, mas **só o nome** vem do projeto antigo. A história, o código, a arte e os documentos são novos: não use nada do Rank Zero antigo (outros branches deste repositório) e não misture os dois.

Estado atual (Capítulo 1 jogável), em `jogo/` — abra `jogo/index.html` no navegador:
- RPG de ação isométrico, navegador e celular. Sons por código. Arte: imagens geradas pelo usuário (fora do PixelLab) e processadas por scripts em `arte/` para `jogo/img/`.
- Direção de arte nova: ilustração vetorial 2D, proporções alongadas (prompts em `arte/PROMPTS_ESTILO_VETOR.md`). O herói em uso agora é o **Ren por camadas** (bancada do usuário, lote9): peças em `img/ren_rig.webp`, dados por quadro em `js/ren_rig.js` (8 direções de verdade, 13 animações), montado em `drawHero6`; gerado por `arte/processar_ren_rig.py`. O Ren vetor (`img/ren_frente/costas.webp`, `drawHero5`) fica como reserva. Moradores, monstros e cenário ainda são do estilo antigo.
- História: Aurel (Deus da Aurora) x Morvath (Senhor do Abismo). Os Despertos recebem Rank de E a S; o herói (nome escolhido pelo jogador, padrão Ren) fica "Rank Zero", o único poder que cresce sem limite (Coração da Aurora).
- `js/` são scripts comuns carregados em ordem e com escopo global compartilhado: `base` (tela, sons), `personagens` (esqueleto do herói, monstros, moradores, retratos), `mundo` (chão, objetos, mapas Vale e Fenda), `dados` (falas, cenas, monstros, missões), `jogo` (estado, combate, chefe, salvar), `desenho` (render, luz), `interface` (HUD, cenas, menu, controles), `main` (laço).
- Salvamento: localStorage + nuvem do Claude (`db` em `data/users/<id>/save`) quando publicado; vale o mais recente.
- Publicado como Artifact com os arquivos de `js/` em `files` e capabilities `db`, `user`, `ui`.
- Protótipos de estilo antigos ficam em `prototipos/`.

Regras rápidas:
- Responder sempre em **português do Brasil**. O usuário fala por voz (o texto chega com erros), não é programador e quer ver funcionando: publique o que for visual e mande o link.
- Decisões já tomadas: isométrico, personagens coloridos com animação por esqueleto, combate estilo Ragnarok (tocar no alvo) + analógico, HUD de celular, mundo em regiões conectadas, capítulos (2: Floresta Sussurrante, 3: Deserto de Cinzas, 4: Capital dos Despertos, 5: Abismo).
- Arte, personagens, nomes e cenários **originais**. Pode se inspirar em mecânicas e estilos de jogos famosos, mas nunca copiar arte, nomes ou telas.
- Nada de pagamento real. Não colocar o e-mail ou dados pessoais do usuário em lugar nenhum.
- O usuário **não quer usar o PixelLab**: arte só por código.
- Trabalhe neste branch (`novo-jogo`) ou em branches que comecem com `novo-jogo/`. Nunca faça merge com `main` nem com os branches `area/*` (são do Rank Zero).

Skills (em `.claude/skills/`, carregam sozinhas): coleção awesome-gamedev-agent-skills (Apache-2.0, ver `third_party/awesome-gamedev-agent-skills/PROCEDENCIA.md`): `router` (escolhe a skill certa), `game-feel`, `camera-systems`, `input-systems`, `game-ai`, `ai-behavior-trees-utility-ai`, `game-ui-ux`, `audio-design`, `save-systems`, `procedural-gen`, `level-design`, `performance-optimization`, `physics-tuning`, `dialogue-systems`, `shader-programming`, `create-game-assets`, `rpg`, `roguelike`, `phaser-core`, `phaser-arcade-physics`, `pixijs-rendering`, `game-docs`, `prototype-fast`. São guias de consulta. Se o jogo pedir uma engine ou gênero que não está aqui (Godot, plataforma, cartas…), dá para instalar a skill que falta da mesma coleção.
