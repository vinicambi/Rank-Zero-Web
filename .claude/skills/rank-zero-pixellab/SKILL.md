---
name: rank-zero-pixellab
description: >
  Como gerar arte nova do Rank Zero no PixelLab (api.pixellab.ai v2): objetos de mapa, tilesets e
  peças de personagem, com custo, limites e o estilo combinado. Use ao criar peças de mapa,
  terrenos ou roupas/armas novas.
---

# PixelLab no Rank Zero

- A credencial é injetada pelo proxy: mande `Authorization: Bearer dummy`. Nunca peça nem grave chave.
- Custo: ~1 geração por objeto ou tileset padrão; o modo "pro" de tileset custa 15 e ficou repetitivo (não usar). Diga ao usuário quanto vai gastar. Saldo: `GET /v2/balance`.
- Fila: `editor-mapas/fonte/gen.py tarefas.json resultados.json` (até 8 jobs ao mesmo tempo, espera e salva). Exemplos de tarefas em `fonte/round_m*.json`.
- Objeto de mapa: `POST /v2/map-objects` com `description` (inglês, terminar com ", pixel art"), `image_size` (32 a 400 px por lado: abaixo de 32 falha), `view: "high top-down"`, `outline: "single color outline"`, `shading/detail: "medium ..."`. Baixe por `GET /map-objects/{id}` → `download_url` (com o mesmo cabeçalho).
- Tileset: `POST /v2/create-tileset` (16 px, `mode: standard`). Os rótulos lower/upper nem sempre batem com a descrição: identifique pela cor. Não mande `*_walkable` junto com `*_base_tile_id` (erro 422).
- Estilo: traço tipo Soulbound (contorno escuro, cores chapadas, vista de cima 3/4), mas **arte original**: nunca descrever ou copiar peças de outros jogos.
- Confira sempre uma prévia (montagem em PNG) antes de pôr no banco; refaça peças que vieram erradas (ex.: feno virou casinha).
