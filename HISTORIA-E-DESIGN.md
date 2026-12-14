# Rank Zero: história (lore) e design do jogo

Tudo o que existe de história e de design, num lugar só. Quando um texto veio do usuário, está marcado como **palavras do usuário**. O resto foi escrito pelo assistente como **rascunho provisório**, e o usuário vai aprofundar e substituir.

---

## 1. A ideia original (palavras do usuário)

> "Meu jogo é um mmorpg, em um mundo medieval onde tem um Deus que quer acabar com a humanidade e um outro que quer salvar a humanidade. Esse que quer acabar tentou acabar usando alguns portais que nascem pelo mundo com monstros. O que quer salvar deu seus poderes para os seres humanos para eles poderem se defender, e tem uma organização que organiza tudo isso; em cada país tem a sua. Bem parecido com Solo Leveling."

(Texto levemente corrigido. A mensagem original, ditada por voz, está em `conversa/conversa.md`.)

Pontos fixos dessa ideia:
- **Dois deuses**: um quer destruir a humanidade e outro quer salvá-la.
- **Portais** surgem pelo mundo com monstros: são a arma do deus destruidor.
- O deus protetor **dá poder aos humanos**, os caçadores.
- Uma **Associação dos Caçadores** organiza tudo, **uma por país**.
- Ranks de caçador: **F, E, D, C, B, A, S**. O nome do jogo, **Rank Zero**, conversa com isso.
- Inspiração de gênero: Solo Leveling. Pode usar o gênero (portais, caçadores, ranks, associação), mas **sem copiar** personagens, nomes, visuais ou poderes da obra.

## 2. Nomes já usados (rascunho, ainda não confirmados pelo usuário)

Do primeiro jogo completo ("Caçadores da Fenda", em `versoes-anteriores/cacadores/`):
- **Deus da Ruína**: abre os portais e manda os monstros.
- **Deus Protetor**: "despertou" o jogador e dá a **Bênção**, o poder dos caçadores. A Bênção cresce com o nível e aparece como brilho/aura no personagem.
- **O Cristal**: guarda a Bênção do Deus Protetor na cidade (a energia das Ervas Lunares vem dele).
- Cidade com a Associação, e o mapa **Bosque de Vellmar** (saída pelo portão leste).
- NPCs:
  - **Comandante Varo**: Associação de Caçadores, missão principal.
  - **Lyra**: quadro de missões.
  - **Brunna**: ferreira, refino e gemas.
  - **Teo**: mercador.
  - **Sábia Ilsa**: guardiã do Cristal.
  - **Arauto Corvin**: evento Lua Rubra.
- Monstros: Lobo Cinzento, Cogumelo Saltitante (fungo que ganhou vida com a energia das fendas), Diabrete da Fenda ("criatura menor do Deus da Ruína"), Brutamonte Corrompido, **Javali Ancião** (senhor do bosque, corrompido) e **Guardião da Fenda** (chefe que mantém o portal aberto).

No Rank Zero atual (o jogo em `jogo/`), o mapa é o **Bosque do Lago Velho**, os monstros são slimes e os chefes são "reis" slime.

## 3. Capítulo 1 do jogo antigo (missão principal, textos completos)

1. **Registro na Associação.** Varo: "Então você é o novo desperto. O Deus Protetor te deu poder, mas poder sem treino não fecha portal nenhum. Seu nome está no registro. Comece pelo Bosque de Vellmar, saindo pelo portão leste."
2. **Primeira caçada** (6 lobos). "Os lobos estão atacando as carroças da estrada." Depois: "Bom trabalho. Você se move como caçador. A Sábia Ilsa precisa de ajuda: os feridos da última fenda precisam de ervas."
3. **Remédio para os feridos** (4 Ervas Lunares). Ilsa: "O brilho delas vem da mesma energia do Cristal. O Comandante quer falar com você: uma fenda se abriu no bosque."
4. **A primeira fenda.** Varo: "Portais se abrem pelo bosque, e o Deus da Ruína manda monstros por eles. Se ninguém fechar a tempo, eles transbordam. Entre, derrote o Guardião e o portal se fecha." Depois: "Você voltou inteiro, e a fenda está selada. É assim que se protege uma cidade."
5. **O peso do rank** (nível 5). "Caçadores sobem de rank conforme a Bênção cresce neles." Depois: "Rank D. Agora a Bênção começa a aparecer em você: repare no brilho ao seu redor."
6. **O Javali Ancião.** "Algo corrompeu o Javali Ancião, o senhor do bosque." Depois: "O bosque está mais calmo. Mas a corrupção dele veio de algum lugar. Isso fica para o próximo capítulo."
7. **Fim do capítulo 1.** "Capítulo 2 em breve."

Secundárias: Ferro para a forja (Brunna, ensina refino), Pelagens para o inverno (Teo), Esporos instáveis (Ilsa: "Os cogumelos do bosque estão absorvendo energia das fendas").

## 4. A história atual do Rank Zero (no jogo publicado)

Está em `jogo/js/historia.js` (objetos `LORE`, `HIST.lago` e `HIST.deserto`); `MAPS.lago` em `portals.js` só lê de lá.

**Bosque do Lago Velho · Fenda do Lago Velho.** "Aqui se abriu a primeira fenda do reino. A Associação dos Caçadores ergueu o posto de contratos ao lado dela e vigia cada camada que desperta. Ninguém sabe o que existe no fundo."

**Regra do usuário:** cada mapa tem **um portal fixo ligado à história**. Conforme a história avança, o jogador é **obrigado a destruir** esse portal. Exemplo do usuário: um governo tem um problema com o portal, não consegue resolver e chama o caçador. ("Isso é só um exemplo, a gente ainda vai se aprofundar mais na história.")

**Camadas** (cada uma revela seu texto quando é concluída pela primeira vez):
1. O Musgo: "Os primeiros caçadores só acharam slimes. Mas no fundo da sala um deles usava coroa. Alguém o coroou."
2. As Brasas: "Mais fundo, o chão esquenta. As coroas são forjadas aqui, numa lava que não existe no nosso mundo."
3. O Eco: "As paredes repetem vozes de caçadores que nunca voltaram. A Associação jura que são só ecos."
4. O Frio: "O gelo guarda corpos de outra época, com armaduras que levam o brasão da antiga Associação."
5. A Raiz: "A fenda não foi aberta de fora para dentro. Foi aberta daqui de baixo, há séculos."
6. O Coração: "Um coração bate no centro das brasas. A cada batida, um portal se abre em algum mapa do reino."
7. O Senhor: "Ele te reconhece. Diz que todo caçador de rank zero já esteve aqui antes, e que você também vai voltar."

**Quem pede ajuda:** Conselho de Lago Velho, Regente Aldric. Carta: "Ao caçador enviado pela Associação: a Fenda do Lago Velho cresce a cada lua. A guarda do Conselho desceu três vezes e não voltou. Nossos magos não conseguem fechá-la por fora: o que a mantém aberta está lá no fundo. Pedimos que desça camada por camada até o núcleo e destrua a fenda antes que ela engula o bosque."

**Fim do capítulo:** "O núcleo se parte com um som de vidro. A fenda se fecha sobre si mesma e o bosque fica em silêncio pela primeira vez em anos. O Conselho escreve seu nome no livro dos seladores. Mas, no mesmo instante, os vigias da Associação mandam notícias: outras fendas se abriram em outros mapas do reino."

Depois: a fenda vira **cicatriz**, e as camadas ficam como **Ecos** para treinar e buscar equipamento.

**Fios soltos para o usuário decidir:** quem coroa os slimes; a antiga Associação cujas armaduras estão no gelo; o "coração" que abre portais em outros mapas; o Senhor que diz que todo caçador de rank zero "já esteve aqui antes" (dá para ligar ao nome do jogo); como isso se encaixa nos dois deuses.

## 5. Estrutura do mundo e do jogo (combinada com o usuário)

- **Cidade principal** (zona segura): Associação, lojas, ferreiro, banco, quadro de missões.
- **Mapas de campo**, um por faixa de nível (floresta, ruínas, deserto…): monstros para farmar, coleta, NPCs, chefe de campo.
- **Portais**: o usuário decidiu que são **masmorras (DGs) de verdade**, instanciadas, e que **não** soltam monstros no mapa. Hoje: um portal fixo por mapa, com camadas.
- **Cores das missões** (pedido do usuário): **amarela** = principal (história dos deuses, libera mapas e rank), **azul** = secundária, **verde** = diária, **roxa** = evento. Sugestão: também um símbolo por tipo (★ ! ↻ ◆), por acessibilidade.
- **Contra a repetição**: variar a atividade (caça, portais, chefes, coleta, eventos), o jeito (modificadores sorteados nas masmorras, já feito) e o motivo (nível, rank, equipamento, reputação, bestiário, cosméticos). Ranking entre as Associações de cada país.
- **Progressão pedida pelo usuário**:
  - missões diárias e semanais para juntar recursos;
  - refino de equipamento e gemas;
  - **conquistas que dão status permanente à conta**;
  - bestiário;
  - passe de batalha com 2 trilhas, no futuro, para monetizar (sem pagamento real por enquanto).
- **Classes**:
  - Primeiro pedido: espadachim, arqueiro, mago e assassino (o jogo antigo tem essas 4).
  - O Rank Zero atual tem 6, vindas do motor de peças do usuário: espadachim, cavaleiro, paladino, sombrio, arqueiro e mago.
- **Combate**: estilo Ragnarok, bate parado, com alvo travado. Auxiliar automático inspirado no do Rubinot: poções e cura por % de HP/SP e combo de skills.

## 6. O que já existe em cada versão

| Sistema | Jogo antigo `versoes-anteriores/cacadores` | Rank Zero `jogo/` |
|---|---|---|
| Cidade + NPCs + diálogos | sim | não (só o campo e o quadro da Associação) |
| Missão principal (cap. 1) | sim | missões simples de tutorial + história da fenda |
| Secundárias / diárias / semanais / evento (Lua Rubra) | sim | não |
| Coleta (erva, minério) e materiais | sim | não |
| Refino (+1 a +10, pode falhar) e gemas | sim | não |
| Conquistas com status de conta | sim (15) | não |
| Bestiário | sim | não |
| Passe de batalha grátis + elite (simulado) | sim | não |
| Masmorra instanciada com salas, chefe, nota, baú | básica | **completa** (mini-chefe, minimapa, alertas, afixos) |
| Personagem em camadas com as peças do usuário | não | **sim** |
| Inventário equipamento/cosmético/relíquias | básico | **completo** |
| Auxiliar (poções, cura, buffs, combo) | não | **sim** |
| Sons | não | **sim** |
| Arte no traço Soulbound | não | **sim** |

O próximo passo natural é **trazer os sistemas do jogo antigo para o Rank Zero**, com a arte e a interface novas, conforme o usuário pedir.

## 7. Feira do Deserto (rascunho, segundo mapa)

Em `jogo/js/historia.js`, `HIST.deserto`. **Fenda da Areia Rubra**, aberta na mesma noite em que a do Lago Velho se fechou. Quem pede ajuda: **Guilda dos Mercadores, Mestra Zahra**. Camadas próprias: A Areia, O Mercado Perdido, A Sede, O Vidro, A Rota, A Batida, O Guardião da Rota. Fio novo: as fendas são **ramos da mesma coisa**, ligados por uma estrada de pedra subterrânea, e o **coração** do Lago Velho continua batendo; fechar fendas "ensina o coração a bater mais forte".
