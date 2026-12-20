# Assets — Poly Haven (CC0)

Texturas reais baixadas via API pública da Poly Haven
(https://api.polyhaven.com), licença **CC0 1.0 Universal** (domínio
público), sem chave/cadastro. O jogo não depende da API ao vivo:
os arquivos finais otimizados ficam versionados aqui e carregam sob
demanda por mundo, com fallback procedural se falharem.

Regenerar: `python3 tools/fetch-polyhaven.py`
(manifesto completo com slug/origem/peso em `manifest.json`)

| Arquivo | Slug Poly Haven | Uso |
|---|---|---|
| `textures/stone-block-wall.webp` | `stone_block_wall` | pedra real da Catedral (Mundo I) |
| `textures/old-wood.webp` | `old_wood_floor` | madeira dos postes (Mundo I) |
| `textures/rock-ground.webp` | `rock_ground` | chão rochoso (Mundo I) |
| `textures/grass-ground.webp` | `grass_ground` | grama sob o campo violeta (Mundo III) |
| `textures/brick-moss.webp` | `brick_moss_001` | tijolo com musgo — Distrito/Castelo (Terras) |
| `textures/bark-brown.webp` | `bark_brown_01` | casca/raiz da Árvore do Diamante e do Campo |
| `textures/cracked-red-ground.webp` | `cracked_red_ground` | chão rachado vermelho — Lua de Sangue/Vale |

Total otimizado: ~211 KB (7 texturas WebP, tom ajustado à direção de
arte; `textures.js` embute data URIs p/ publicação UTF-8, carregado
sob demanda). Novas 3 baixadas em 2026-12-20 via API, manifesto
atualizado com slug/origem/peso.
