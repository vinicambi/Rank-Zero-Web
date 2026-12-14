# Testes (Playwright)

1. Na pasta `jogo/`: `python3 -m http.server 8765 --bind 127.0.0.1`
2. Aqui: `npm i playwright` (ou use um Playwright já instalado), `mkdir -p capturas`, depois `node st.js` (ou outro).
3. As capturas vão para `capturas/`. Olhe as imagens: o teste só imprime estados e erros (`erros []` = sem erro de JavaScript).
- `mapa.js`: mapas do Editor no jogo (Feira do Deserto): colisão com paredão, escada, troca de mapa e noite. `mapa2.js`: o mesmo no celular, entrando e saindo de uma masmorra.
