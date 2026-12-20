#!/usr/bin/env python3
"""Pipeline de assets Poly Haven (CC0, sem chave) para o LUMIA.

Uso:  python3 tools/fetch-polyhaven.py
Baixa os mapas Diffuse 1K escolhidos via API pública, otimiza para
web/mobile (WebP, tom ajustado à direção de arte de cada mundo) e
grava assets/textures/*.webp + assets/manifest.json.
O jogo NÃO depende da API ao vivo: os arquivos finais são versionados.
"""
import base64
import io
import json
import urllib.request
from datetime import date
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "textures"
API = "https://api.polyhaven.com"
UA = "LUMIA/1.0 (https://lumia-game-ten.vercel.app; game asset pipeline)"

# slug -> (arquivo final, tamanho, tratamento)
ASSETS = {
    "stone_block_wall": ("stone-block-wall.webp", 768, "mono_dark"),
    "old_wood_floor": ("old-wood.webp", 512, "mono_dark"),
    "rock_ground": ("rock-ground.webp", 512, "mono_dark"),
    "grass_ground": ("grass-ground.webp", 768, "violet_night"),
    # 2026-12-20 (stack): Distrito/Castelo, árvore-raiz, chão da Lua de Sangue
    "brick_moss_001": ("brick-moss.webp", 640, "warm_dark"),
    "bark_brown_01": ("bark-brown.webp", 640, "warm_dark"),
    "cracked_red_ground": ("cracked-red-ground.webp", 640, "red_dark"),
}


def fetch_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def fetch_bytes(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def diffuse_1k_url(slug):
    files = fetch_json(f"{API}/files/{slug}")
    diffuse = files["Diffuse"]
    for res in ("1k", "2k", "4k"):
        if res in diffuse:
            for fmt in ("jpg", "png"):
                if fmt in diffuse[res]:
                    node = diffuse[res][fmt]
                    return node["url"], res, fmt, node.get("size")
    raise RuntimeError(f"sem Diffuse para {slug}: {list(diffuse)}")


def treat(img, mode):
    img = img.convert("RGB")
    if mode == "mono_dark":
        # Mundo I é P&B: textura real em cinza, escura, contraste alto
        img = ImageOps.grayscale(img).convert("RGB")
        img = ImageEnhance.Contrast(img).enhance(1.28)
        img = ImageEnhance.Brightness(img).enhance(0.62)
    elif mode == "warm_dark":
        # Terras da Aurora / raízes: cor real, noite quente, sem lavar
        img = ImageEnhance.Color(img).enhance(1.08)
        img = ImageEnhance.Contrast(img).enhance(1.12)
        img = ImageEnhance.Brightness(img).enhance(0.72)
    elif mode == "red_dark":
        # Lua de Sangue / Vale: vermelho profundo sob névoa verde-petróleo
        img = ImageEnhance.Color(img).enhance(1.22)
        img = ImageEnhance.Contrast(img).enhance(1.15)
        img = ImageEnhance.Brightness(img).enhance(0.66)
    elif mode == "violet_night":
        # Mundo III: grama real sob a noite violeta, sem perder identidade
        gray = ImageOps.grayscale(img)
        img = ImageOps.colorize(gray, black="#12081f", white="#8f7bb8", mid="#3d2a5e")
        img = ImageEnhance.Brightness(img).enhance(0.85)
    return img


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {
        "source": "Poly Haven (https://polyhaven.com)",
        "license": "CC0 1.0 Universal (domínio público)",
        "api": API,
        "fetched_at": date.today().isoformat(),
        "assets": [],
    }
    for slug, (fname, size, mode) in ASSETS.items():
        url, res, fmt, orig_size = diffuse_1k_url(slug)
        raw = fetch_bytes(url)
        img = Image.open(io.BytesIO(raw))
        img = treat(img, mode)
        img = img.resize((size, size), Image.LANCZOS)
        dest = OUT / fname
        img.save(dest, "WEBP", quality=72, method=6)
        entry = {
            "slug": slug,
            "file": f"assets/textures/{fname}",
            "map": "Diffuse",
            "source_resolution": res,
            "source_format": fmt,
            "source_bytes": orig_size,
            "final_size_px": size,
            "final_bytes": dest.stat().st_size,
            "treatment": mode,
            "page": f"https://polyhaven.com/a/{slug}",
        }
        manifest["assets"].append(entry)
        print(f"{slug}: {res} {fmt} {orig_size}B -> {fname} {entry['final_bytes']}B")
    (ROOT / "assets" / "manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n"
    )
    # textures.js: data URIs p/ publicar via conector GitHub (UTF-8)
    lines = ["/* Texturas Poly Haven CC0 embutidas (gerado por tools/fetch-polyhaven.py).",
             "   Ver assets/manifest.json. Carregado sob demanda por mundo. */",
             "window.LUMIA_TEXTURES={"]
    for a in manifest["assets"]:
        name = Path(a["file"]).stem
        b64 = base64.b64encode((ROOT / a["file"]).read_bytes()).decode()
        lines.append(f'"{name}":"data:image/webp;base64,{b64}",')
    lines.append("};")
    (ROOT / "assets" / "textures.js").write_text("\n".join(lines) + "\n")
    total = sum(a["final_bytes"] for a in manifest["assets"])
    print(f"total otimizado: {total} bytes ({total/1024:.0f} KB)")


if __name__ == "__main__":
    main()
