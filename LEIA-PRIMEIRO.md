# Rank Zero: pacote de passagem para o próximo agente

> **Novidades (dezembro de 2026):** além do jogo, este repositório agora tem o **Editor de mapas** (`editor-mapas/`, publicado em https://claude.ai/artifact/H8WRQ6AioUCrX2aytL1BQW) com terreno por cantos, texturas próprias com bordas automáticas, altura (penhascos, montanhas, escadas), objetos com colisão e luz, ponte, tamanho por objeto, banco de 72 peças (vila, interior, deserto, ermo, mina de cristal) e exportação para agente; e o **Estúdio de sprites** (`estudio-sprites/`, https://claude.ai/artifact/Jzag559iPYVKaNpNx1Xi6i). As sessões por área estão em `SESSOES.md`.

Este pacote tem tudo o que foi feito e conversado na sessão anterior do Claude Code: o jogo como está publicado, o kit do artista, as versões antigas, o motor de sprites do usuário, as imagens de referência, os testes e a conversa inteira em texto.

Ordem de leitura:
1. este arquivo (como trabalhar, links, código);
2. **`HISTORIA-E-DESIGN.md`**: todo o lore e o design do jogo num lugar só;
3. `conversa/conversa.md` quando precisar de um detalhe.

---

## 1. Quem é o usuário e como trabalhar com ele

- Fala **português do Brasil** e quase sempre manda mensagem **por voz**, então o texto vem com erros de digitação e palavras trocadas ("dgs" = dungeons/masmorras, "pots" = poções, "minutar" = minimizar, "Soulbouund" = Soulbound, "rubinot rtc" = o auxiliar automático de um servidor de Tibia). Interprete pela intenção e **responda sempre em português**.
- Não é programador. Quer ver funcionando: **publique e mande o link**, com um resumo curto do que mudou e do que testar.
- Gosta de MMORPGs (Ragnarok, Tibia/Rubinot, Solo Leveling como referência de história). Fala em termos de jogador.
- Pede várias coisas numa mensagem só. Faça todas, teste e publique tudo junto.
- Regras que valem sempre:
  - Não colocar o e-mail do usuário em lugar nenhum.
  - Nada de pagamento de verdade (o passe de batalha é ideia futura; se fizer, só simulado).
  - Pode imitar **mecânicas** e **estilo** de jogos famosos (Ragnarok, Soulbound), mas **personagens, cenários e desenhos têm de ser originais**. Não copiar arte, nomes ou telas de outros jogos e não pôr prints de outros jogos nas páginas publicadas.
  - Os textos de história são **provisórios**: o usuário vai aprofundar a história e mandar depois. Mantenha os textos em dados (objetos `MAPS`, `layers`, `story`), fáceis de trocar.

## 2. O jogo

**Rank Zero** é um MMORPG em pixel art, visto de cima (3/4), num mundo medieval.

História base (palavras do usuário): existe um Deus que quer acabar com a humanidade e outro que quer salvá-la. O primeiro tenta acabar com os humanos com **portais que nascem pelo mundo cheios de monstros**. O outro dá poderes aos humanos para se defenderem. Uma **Associação dos Caçadores** organiza tudo, uma por país ("bem parecido com Solo Leveling"). Ranks de caçador F → E → D → C → B → A → S.

Visão de longo prazo que o usuário pediu. Quase tudo isto **já existe no jogo antigo** (`versoes-anteriores/cacadores/`) mas **ainda não foi trazido para o Rank Zero**; ver a tabela em `HISTORIA-E-DESIGN.md`:
- missões diárias e semanais para coletar recursos;
- refino de equipamento, talvez gemas;
- conquistas que dão **status permanente para a conta**;
- bestiário;
- passe de batalha (2 tipos) no futuro, para monetizar;
- skills separadas por classe.

Estilo de arte decidido: traço parecido com o do **Soulbound** (personagem pequeno, contorno escuro, cores chapadas, equipamento em camadas), com desenhos nossos. Tudo é desenhado **por código** (canvas), menos as peças do personagem, que vêm do motor de sprites do usuário (ver seção 5).

## 3. Links publicados (artefatos do Claude, privados do usuário)

| O quê | Link | Pasta neste zip |
|---|---|---|
| **Jogo atual: "Rank Zero: vitrine de arte"** (é aqui que se trabalha). Link novo desta conta (dez/2026, sessão Personagem): https://claude.ai/artifact/LBt3o7ahjy1Fase4GCRpNS · link antigo (outra conta, não abre mais daqui): | https://claude.ai/artifact/SEcW5PXhABDzuwhiAT254B · slug `cc5b0393-4698-4309-b517-603159c0cbf0` · última versão `1797254526-cd92` | `jogo/` |
| Kit para o artista ("Este é o kit por enquanto": **não mexer** sem pedido) | https://claude.ai/artifact/7poVkgoovL9WhRYcRtT4q7 | `kit-artista/` |
| Jogo antigo completo "Caçadores da Fenda" (classes, cidade, masmorra gerada) | https://claude.ai/artifact/BmBuNoJAGSsT6Rv4XGgtg2 | `versoes-anteriores/cacadores/` |
| Vitrine antiga estilo CrossCode | https://claude.ai/artifact/Lu63menRFHWcod3Rke5Fce | `versoes-anteriores/vitrine/` |
| Primeira demonstração | https://claude.ai/artifact/2xqZq6mk2jbbeGy2tq3bTT | `versoes-anteriores/demo-cacadores/` |

Se o próximo agente tiver as ferramentas de artefato do Claude e a mesma conta, pode republicar no mesmo slug com `publish_files` (só os arquivos que mudaram, `base_version` = versão atual; pegue a atual com `get_artifact`). Se não tiver, abra `jogo/index.html` com um servidor local.

## 4. Como rodar e testar

```bash
cd jogo
python3 -m http.server 8765 --bind 127.0.0.1
# abrir http://127.0.0.1:8765/index.html
```

Precisa de servidor (os PNG das peças são carregados por caminho). Não há build nem dependências: é JavaScript puro, cada arquivo é um `<script>` normal.

Checagem de sintaxe: `for f in js/*.js lib/*.js; do node --check $f; done`

Testes: os scripts de `testes/` usam Playwright com Chromium sem tela. Troque a constante `S` no topo de cada um para uma pasta sua (é onde salvam as capturas).
- `st.js`: masmorra (mini-chefe, alertas, chefe, baú), missão final e destruição da fenda, recarregar o save. Computador.
- `stm.js`: o mesmo no celular (iPhone 13), mini-chefe e minimapa.
- `dg3.js`, `dg4.js`: masmorra completa e migração de save antigo.
- `inv.js`: inventário.
- `m2.js`: celular, interface e combo automático repetindo skills.
- Para entrar na masmorra num teste, use `hero.inv=3;hero.st='move'` antes de pôr o herói em cima do portal (senão um slime empurra o herói para fora).

Sempre olhe as capturas antes de publicar: computador (1366×820) **e** celular (iPhone 13).

## 5. Estrutura do código (`jogo/`)

Ordem dos scripts em `index.html` (importa: todos dividem as variáveis globais de topo, `let`/`const`):

1. `js/core.js`: utilidades (`mk`, cores, ruído, `seeded`) e o renderizador 3D → pixel art (`render3d`).
2. `js/world.js`: terreno do campo (planalto, penhasco, escada, lago, trilha, ruínas), sombras, objetos.
3. `js/models.js`: modelos 3D simples (slimes, árvores, pedras, cristal, boneco de treino…).
4. `js/doll.js`: personagem antigo "boneco de papel" em camadas sobre esqueleto, `CLASSES`, e `slimeSpr` (sprites dos slimes: `teal, pink, gold, lava, void, ice` e as versões coroadas `tealK, lavaK, voidK, iceK`).
5. `lib/manifesto.js`: manifesto gerado do **Estúdio de sprites** do usuário (quadro 64×64, pivô 32,58, linhas down/up/right, esquerda = espelho, animações idle/walk/run/attack/sit…).
6. `js/lib.js`: carrega as peças PNG de `lib/pecas/<camada>/<peça>/` e monta o herói com elas. `LIB_W` define o estilo de ataque de cada arma (alcance, velocidade, dano, área). Tons de cor das peças (`LIB_TONS`).
7. `js/scenery.js`: sprites do cenário no traço Soulbound (árvores em cachos, pedras em lajes, pilares, cristal…).
8. `js/audio.js`: **sons sintetizados** com Web Audio, sem arquivos. `snd('coin'|'hit'|'crit'|'kill'|'hurt'|'cast'|'pot'|'pick'|'door'|'boom'|'lvl'|'chest'|'boss'|'mini'|'win'|'rift'|'drop0'…'drop4')`. `drop0..4` = um som por raridade (Comum → Lendário). Liga no primeiro toque/tecla; botão "Som" em Opções; preferência em `localStorage 'rz_som'`.
9. `js/main.js`: carregamento, mundo, entrada (mouse/teclado/toque), câmera, combate básico (`damage`, `killSlime`, `hurtHero`), IA dos slimes (`updSlime`), desenho de tudo (`render`, `drawList`, `drawBars` = barras de HP/SP embaixo do herói e HP embaixo dos monstros, estilo Ragnarok). Canvas de baixa resolução `lx` (VW×VH) ampliado por `SC` no `ctx`; texto nítido vai no `ctx`. `isTouch` = celular.
10. `js/skills.js`: nível/EXP (`PROG`), missões (`QUESTS`), habilidades por classe (`SKILLS`: espadachim, cavaleiro, paladino, sombrio, arqueiro, mago), barra de skills, HUD (`hudTick`), toasts, **save** (`save`/`loadSave`, chave `SAVE_K` no localStorage).
11. `js/auto.js`: **Auxiliar** (tecla H): poções e cura automáticas por % de HP/SP, renovação de buffs, e **combo**: com o combo ligado, clicar num monstro faz o herói soltar a sequência de skills e **repetir cada skill quando o cooldown acaba**, enquanto aquele alvo estiver selecionado (`comboTick`). `PAUSED` e `anyModal()`.
12. `js/items.js`: itens e inventário (tecla I). Abas **Equipamento / Cosméticos / Itens**, prévia girando do personagem, 6+6 espaços de equipamento, 6 espaços de relíquia liberados pelo rank, conjuntos salvos, barra rápida. **Equipamento = só atributos; cosmético (skin) = só visual**, separados. Raridades `RAR` (Comum, Incomum, Raro, Épico, Lendário). Drop com `dropSnd(raridade)`.
13. `js/dungeon.js`: **masmorras instanciadas** (DG). Ver seção 6.
13b. `js/historia.js`: **todos os textos de história** (`LORE` = mundo e deuses; `HIST[mapa]` = lore, camadas e carta de cada mapa). Para trocar um texto, mexa só aqui.
14. `js/portals.js`: ranks (`RANKS`, `HUNT`), as 7 camadas (`PTIER`), **mapas e história** (`MAPS`), o portal fixo do mapa (`RIFT`), a Associação (tecla B), a missão final e a destruição da fenda. **No fim chama `boot()`.**

`js/body2.js` é sobra de um teste antigo e não é carregado.

## 6. Sistemas principais (como funcionam hoje)

**Combate**: estilo Ragnarok, bate parado. Clica no monstro → trava o alvo → anda até o alcance → ataca. Skills 1–4, poções Q/E, esquiva Espaço, combo R, auxiliar H, Associação B, bolsa I. No celular: arco de skills em volta do botão "Alvo", coluna de utilidades à direita, HUD compacto, menu ☰.

**Portais = masmorras (DGs)**: o usuário **não** quer monstros saindo do portal para o mundo. Cada mapa tem **um portal fixo ligado à história** (`MAPS.lago.rift`, "Fenda do Lago Velho"). Na Associação o jogador escolhe uma camada (1 a 7, liberadas pelo rank) e "desperta" a fenda; entrando nela, vai para uma masmorra só dele:
- salas em sequência; a porta de trás fecha e só abre quando a sala é limpa;
- **mini-chefe** ("Guardião de brasa/do vazio/do musgo/de gelo") na última sala de luta, e outro no meio a partir da camada 4. Cerca de 4× a vida, usa o pulo e a chuva do chefe, sempre deixa um item;
- **chefe** com ataques marcados no chão (pulo esmagador, chuva, onda), chama reforços em 50% e 25% e fica furioso;
- **alertas grandes na tela** (`alertBan`): CHEFE, MINI-CHEFE, MINI-CHEFE DERROTADO, CHEFE DERROTADO, MISSÃO FINAL, FENDA DESTRUÍDA;
- **minimapa** (`dunMap`, canvas `#mmap` no painel do herói): mostra só salas já vistas mais a próxima, a sala do chefe marcada desde o início, portas, monstros, baú, saída e o herói piscando;
- cronômetro com nota **S/A/B/C** (cada morte soma 20 s), baú com recompensa pela nota, modificadores (vigor, fúria, inquietos, explosivos) a partir da camada 3;
- primeira vez em cada camada revela um trecho de história.

**História por mapa** (`MAPS.lago.story`, textos provisórios):
1. O **Conselho de Lago Velho** (Regente Aldric) pede à Associação que desça até o núcleo e destrua a fenda (carta na Associação, com progresso X/7).
2. Concluídas as 7 camadas, aparece **"Aceitar a missão final"**. A fenda vira um **núcleo vermelho pulsante** e uma seta aponta para ele.
3. Entrar no núcleo → cena de destruição → texto de fim de capítulo → recompensa (rank, EXP, moedas, Lendário, Épico, relíquia).
4. Fica uma **cicatriz**; as camadas viram **"Ecos"** para treinar e buscar equipamento.

O estado fica em `HUNT.maps[mapa]` (`'core'` ou `'done'`), salvo no save. `riftSync()` aplica ao carregar. O texto de fim já diz que "outras fendas se abriram em outros mapas": é o gancho para os próximos mapas, cada um com o próprio portal e a própria história (basta outra entrada em `MAPS`).

## 7. O que o usuário vai mandar em seguida

- Um **motor de mapa** dele, com **PNGs** (tiles e objetos), para fazer mapas em pixel art. Respondemos que **sim**: o agente pode mexer no motor, colocar os sprites dele no jogo e montar os mapas a partir do que vier. Os mapas novos devem virar entradas em `MAPS` (nome, portal, camadas, história).
- A história mais aprofundada (quem é o Conselho, os Deuses, outras fendas).
- O motor de personagens dele já veio: `motor-do-usuario/estudio-sprites.zip` e `biblioteca-pecas.zip`. As peças já estão em `jogo/lib/pecas/` e o manifesto em `jogo/lib/manifesto.js`.

## 8. Pendências e ideias anotadas

- No celular, o título que aparece ao entrar numa camada ("Camada 5 · A Raiz") fica alguns segundos por cima do painel do herói. Detalhe visual antigo, ainda não corrigido.
- Os sons foram testados sem erro, mas ninguém ouviu ainda: pergunte ao usuário se o volume e o tipo de som agradam.
- Trazer do jogo antigo para o Rank Zero: cidade e NPCs, capítulo 1, diárias/semanais/evento, coleta, refino, gemas, conquistas com status de conta, bestiário, passe de batalha simulado (ver `HISTORIA-E-DESIGN.md`).

## 9. Conteúdo deste zip

```
LEIA-PRIMEIRO.md          este arquivo
HISTORIA-E-DESIGN.md      lore completo e design do jogo (o que existe em cada versão)
jogo/                     o jogo atual (= artefato publicado), com CLAUDE.md
kit-artista/              página do kit para o artista e imagens
versoes-anteriores/       cacadores (jogo antigo completo), demo-cacadores, vitrine
motor-do-usuario/         estudio-sprites.zip e biblioteca-pecas.zip enviados pelo usuário
imagens/do-usuario/       prints do próprio Rank Zero que o usuário mandou
imagens/referencias-privadas/  prints do Soulbound (só referência; fora do Git porque o repositório é público)
imagens/geradas/          imagens que geramos (corpo base, espadachim, manequim)
testes/                   scripts Playwright
conversa/conversa.md      a conversa inteira em texto (mensagens do usuário e respostas completas; ferramentas resumidas)
referencias.md            fontes externas usadas
```
