# Blender no LUMIA — pipeline pronto, Blender ausente no ambiente

Verificado em 2026-12-20 no ambiente da Muse: `blender` não está
instalado e não há instalação leve disponível (pacote grande, sem
candidato no apt local). Nada foi forçado e o jogo não travou por isso.

## O que ficou pronto

- `export_lumia.py` — exportação headless: `.blend` → `.glb` otimizado
  (Draco/WebP) e/ou sprite sheet transparente de câmera lateral
  (personagem 2.5D andando de perfil, origem nos pés, frente +X).
- Convenções de arte: escala em metros, materiais PBR simples, sem
  luz embutida (luz/névoa/pós são do jogo + camada PixiJS), texturas
  reais CC0 da Poly Haven (`assets/manifest.json`) nos materiais.

## Alternativa equivalente em uso agora

Arte pintada cinematográfica em camadas (fundos por mundo) + PixiJS
GPU (partículas, névoa, brilho) + texturas Poly Haven CC0 + personagem
articulado em canvas. É o caminho do hiper-realismo prático 2.5D até
sprites/modelos Blender (ou fal.ai) entrarem como assets versionados.

## Quando o Blender estiver disponível

1. Modelar/animar (Noa, Elias, Vera, Lila, ronin; props; cenários).
2. `blender -b cena.blend -P tools/blender/export_lumia.py -- --out assets/models --name noa --sprites 24`
3. Otimizar (WebP ≤220 KB por sprite/fundo), versionar no repo,
   carregar sob demanda por mundo com fallback para a arte atual.
4. Cutscenes: renderizar sequências curtas e tocar como camada sobre
   o mundo vivo (sincronizadas ao slot de trilha), nunca vídeo pesado
   bloqueando o controle.
