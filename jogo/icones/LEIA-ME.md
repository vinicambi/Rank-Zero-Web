# Ícones do Rank Zero (enviados pelo usuário)

Arte do próprio usuário para usar no jogo. Veja tudo de uma vez nos catálogos:
`catalogo-pintados.png` e `catalogo-valenhurst-pixel32.png`.

| Pasta | O que tem | Tamanho | Estilo |
|---|---|---|---|
| `pintados/` | 111 ícones de interface e equipamento (espadas, escudos, poções, moedas, coroa, troféu, sino, envelope, calendário, cadeado, mapa/bússola, comida, clima…). `manifest.json` lista nome e folha de origem. | 128×128 | Pintado, contorno grosso, colorido (parece desenho, não pixel art) |
| `pintados/brancos/` | 63 silhuetas brancas dos mesmos ícones, boas para botões do HUD (dá para tingir com CSS/canvas). | 128×128 | Silhueta branca |
| `valenhurst/` | 23 ícones que já estavam no jogo antigo do navegador (Valenhurst): armas e roupas de treino/novato/cristal, núcleos, poções, materiais. | 128×128 | Pintado |
| `pixel32/` | 61 ícones do rebuild Godot: itens por conjunto (treino, novato, cristal, sombra), materiais e **ícones das habilidades** das classes. | 32×32 | **Pixel art** (combina com o jogo) |

Sugestão de uso:
- Barra de habilidades e itens no jogo: `pixel32/` (mesmo estilo pixel do mapa e dos personagens). Desenhar com `imageSmoothingEnabled=false`, escala inteira (32→64).
- Menus, HUD, inventário, Associação, correio, conquistas, loja simulada: `pintados/` e `pintados/brancos/`.
- Hoje o jogo desenha ícones próprios em código (`ICONS` em `js/skills.js`, `pixIcon` em `js/items.js`). Trocar por estes PNGs mantendo o desenho antigo como reserva caso a imagem não carregue.

Quem usa: HUD (botões e menus), Mecânicas (itens, skills, refino, gemas), Gameplay (contratos, coleta, eventos), Personagem (equipamentos e cosméticos).
