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

Total otimizado: ~97 KB (WebP, tom ajustado à direção de arte).
