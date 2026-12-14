# Rank Zero (jogo)

Leia primeiro `../LEIA-PRIMEIRO.md` (contexto, regras do usuário, mapa do código) e `../HISTORIA-E-DESIGN.md` (lore e design).

Resumo rápido:
- Responder sempre em português do Brasil; o usuário fala por voz (texto com erros), não é programador e quer ver funcionando.
- JavaScript puro, sem build. Ordem dos scripts em `index.html` importa (globais compartilhadas). `boot()` é chamado no fim de `js/portals.js`.
- Rodar: `python3 -m http.server 8765 --bind 127.0.0.1` nesta pasta. Checar: `node --check` em cada `js/*.js`.
- Testar no computador e no celular (Playwright, scripts em `../testes/`) e olhar as capturas antes de publicar.
- Arte e personagens originais (pode imitar estilo e mecânicas, não copiar arte de outros jogos). Nada de pagamento real. Não expor dados pessoais do usuário.
- Textos de história ficam em dados (`js/historia.js`, lidos por `MAPS` em `js/portals.js`) e são provisórios.
