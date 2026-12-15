# Novo jogo (projeto separado)

Projeto novo e independente, ainda sem nome. **Não tem relação com o Rank Zero**: não use código, arte, história, nomes nem documentos do Rank Zero. Esse projeto fica nos outros branches deste repositório e não deve ser misturado com este.

Regras rápidas:
- Responder sempre em **português do Brasil**. O usuário fala por voz (o texto chega com erros), não é programador e quer ver funcionando: publique o que for visual e mande o link.
- O jogo ainda vai ser bolado com o usuário. Comece conversando: pergunte a ideia, o gênero, a plataforma (navegador/celular) e o estilo de arte antes de escolher tecnologia.
- Arte, personagens, nomes e cenários **originais**. Pode se inspirar em mecânicas e estilos de jogos famosos, mas nunca copiar arte, nomes ou telas.
- Nada de pagamento real. Não colocar o e-mail ou dados pessoais do usuário em lugar nenhum.
- PixelLab (api.pixellab.ai) está disponível para gerar arte: a credencial é injetada pelo proxy, use `Authorization: Bearer dummy`. Cada geração custa crédito: diga o custo e espere o usuário aceitar.
- Trabalhe neste branch (`novo-jogo`) ou em branches que comecem com `novo-jogo/`. Nunca faça merge com `main` nem com os branches `area/*` (são do Rank Zero).

Skills (em `.claude/skills/`, carregam sozinhas): coleção awesome-gamedev-agent-skills (Apache-2.0, ver `third_party/awesome-gamedev-agent-skills/PROCEDENCIA.md`): `router` (escolhe a skill certa), `game-feel`, `camera-systems`, `input-systems`, `game-ai`, `ai-behavior-trees-utility-ai`, `game-ui-ux`, `audio-design`, `save-systems`, `procedural-gen`, `level-design`, `performance-optimization`, `physics-tuning`, `dialogue-systems`, `shader-programming`, `create-game-assets`, `rpg`, `roguelike`, `phaser-core`, `phaser-arcade-physics`, `pixijs-rendering`, `game-docs`, `prototype-fast`. São guias de consulta. Se o jogo pedir uma engine ou gênero que não está aqui (Godot, plataforma, cartas…), dá para instalar a skill que falta da mesma coleção.
