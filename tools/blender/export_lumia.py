#!/usr/bin/env python3
"""Pipeline Blender -> LUMIA (personagens/cenários/props/cutscenes 2.5D/3D).

Estado no ambiente da Muse (2026-12-20): Blender NÃO instalado e sem
instalação leve disponível — este script fica pronto para rodar onde o
Blender existir (notebook do Bruno ou ambiente futuro), sem travar o
jogo. Alternativa equivalente enquanto isso: arte pintada em camadas +
PixiJS (GPU) + texturas CC0 Poly Haven, já no jogo.

Uso (headless, sem conta):
  blender -b cena.blend -P tools/blender/export_lumia.py -- \
      --out assets/models --name noa --sprites 24

Saídas otimizadas para web/mobile:
  - <name>.glb       glTF binário (Draco se disponível), texturas <=1K
  - <name>-sprites/  frames PNG transparentes da câmera ortográfica
                     lateral (sprite sheet p/ personagem 2.5D), se pedido
Regras: escala em metros, origem nos pés, frente = +X (perfil andando
para a direita, igual ao jogo), materiais PBR simples, sem luzes
embutidas (a luz cinematográfica é do jogo/PixiJS).
"""
import argparse
import os
import sys

try:
    import bpy
except ImportError:
    sys.exit("Rode dentro do Blender: blender -b cena.blend -P export_lumia.py -- --out ... --name ...")


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--out", required=True)
    p.add_argument("--name", required=True)
    p.add_argument("--sprites", type=int, default=0, help="frames do sprite sheet (0 = não gerar)")
    p.add_argument("--sprite-size", type=int, default=512)
    return p.parse_args(argv)


def export_glb(out, name):
    path = os.path.join(out, name + ".glb")
    kwargs = dict(filepath=path, export_format="GLB", export_apply=True,
                  export_yup=True, export_image_format="WEBP")
    try:
        bpy.ops.export_scene.gltf(export_draco_mesh_compression_enable=True, **kwargs)
    except TypeError:
        bpy.ops.export_scene.gltf(**kwargs)
    print("GLB:", path, os.path.getsize(path), "bytes")


def export_sprites(out, name, frames, size):
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT" if hasattr(scene, "eevee") else scene.render.engine
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.render.image_settings.file_format = "PNG"
    folder = os.path.join(out, name + "-sprites")
    os.makedirs(folder, exist_ok=True)
    start, end = scene.frame_start, scene.frame_end
    for i in range(frames):
        scene.frame_set(start + int((end - start) * i / max(1, frames - 1)))
        scene.render.filepath = os.path.join(folder, f"{name}-{i:02d}.png")
        bpy.ops.render.render(write_still=True)
    print("Sprites:", frames, "frames em", folder,
          "-> otimizar p/ WebP <=220KB e versionar em assets/ (nunca API ao vivo)")


def main():
    a = parse_args()
    os.makedirs(a.out, exist_ok=True)
    export_glb(a.out, a.name)
    if a.sprites:
        export_sprites(a.out, a.name, a.sprites, a.sprite_size)


if __name__ == "__main__":
    main()
