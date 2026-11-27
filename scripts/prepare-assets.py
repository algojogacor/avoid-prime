"""Prepare optimized web derivative assets for AVOID Prime.

Reads strictly from read-only source directories (the directory specified by
FLASHPEAK_ROOT and docs/asset-audit/asset-previews/characters/) and writes an
allowlisted set of cleaned, compressed brand, icon, background, and character
assets into public/.
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from typing import Final

import UnityPy
from PIL import Image, ImageDraw, ImageFont

PROJECT_ROOT: Final[Path] = Path(__file__).resolve().parent.parent
PREVIEW_CHARS_DIR: Final[Path] = (
    PROJECT_ROOT / "docs" / "asset-audit" / "asset-previews" / "characters"
)
PUBLIC_DIR: Final[Path] = PROJECT_ROOT / "public"

# Four outer-corner brush stroke artifacts identified in docs/art-direction.md Section 5.2
CREST_ARTIFACT_RECTS: Final[tuple[tuple[int, int, int, int], ...]] = (
    (0, 0, 240, 190),
    (815, 830, 1024, 1023),
    (0, 760, 56, 840),
    (948, 185, 1024, 320),
)
CREST_CROP_BOX: Final[tuple[int, int, int, int]] = (16, 84, 1008, 972)

OBSIDIAN_RGB: Final[tuple[int, int, int]] = (13, 15, 18)  # #0D0F12
INK_PRIMARY_RGB: Final[tuple[int, int, int]] = (242, 239, 233)  # #F2EFE9
INK_SECONDARY_RGB: Final[tuple[int, int, int]] = (194, 190, 182)  # #C2BEB6
ACCENT_GOLD_RGB: Final[tuple[int, int, int]] = (245, 166, 35)  # #F5A623

CHARACTER_MAP: Final[dict[str, str]] = {
    "rafael": "1007",
    "steffie": "1012",
    "ford": "1009",
    "maxim": "1005",
    "kelly": "1004",
    "homer": "1010",
    "andrew": "1003",
}

BACKGROUND_SPECS: Final[tuple[tuple[str, str, str, tuple[int, int], int, int], ...]] = (
    (
        "default_assets_gameres_texture_ui_outgame_background_ui_lobby_bg_237b60ee4840ae76821f24ebb335fef9.bundle",
        "UI_Lobby_bg",
        "assets/backgrounds/bg-lobby.webp",
        (1600, 978),
        80,
        140 * 1024,
    ),
    (
        "default_assets_gameres_texture_ui_outgame_background_characterbg2_379a9de979945ad33de0208ffd9abda9.bundle",
        "characterBg2",
        "assets/backgrounds/bg-dugout.webp",
        (1600, 800),
        80,
        120 * 1024,
    ),
    (
        "default_assets_gameres_texture_ui_gameplay_ui_settlement_bg_49dadeb587678990fa2e2da09d18e828.bundle",
        "UI_Settlement_Bg",
        "assets/backgrounds/bg-settlement.webp",
        (1600, 978),
        78,
        100 * 1024,
    ),
)

ALLOWED_PUBLIC_PATHS: Final[frozenset[str]] = frozenset(
    {
        "favicon.ico",
        "favicon-96x96.png",
        "apple-touch-icon.png",
        "web-app-manifest-192x192.png",
        "web-app-manifest-512x512.png",
        "site.webmanifest",
        "assets/brand/avoid-prime-logo.webp",
        "assets/brand/avoid-prime-logo.png",
        "assets/brand/og-image.png",
        "assets/backgrounds/bg-lobby.webp",
        "assets/backgrounds/bg-dugout.webp",
        "assets/backgrounds/bg-settlement.webp",
        *(f"assets/characters/{key}-card.webp" for key in CHARACTER_MAP),
        *(f"assets/characters/{key}-face.webp" for key in CHARACTER_MAP),
    }
)


def get_flashpeak_root() -> Path:
    """Resolve and validate the read-only raw asset root from FLASHPEAK_ROOT."""
    raw = os.environ.get("FLASHPEAK_ROOT", "").strip()
    if not raw:
        raise RuntimeError(
            "FLASHPEAK_ROOT environment variable must be set to the FlashPeak asset root directory."
        )
    root = Path(raw)
    if not root.is_dir():
        raise RuntimeError(f"FLASHPEAK_ROOT directory not found: {root}")
    return root


def load_cleaned_crest(master_crest_path: Path) -> Image.Image:
    """Load the master transparent crest and strip outer corner brush artifacts."""
    if not master_crest_path.is_file():
        raise FileNotFoundError(f"Master crest not found: {master_crest_path}")

    img = Image.open(master_crest_path).convert("RGBA")
    width, height = img.size
    px = img.load()
    assert px is not None

    for x0, y0, x1, y1 in CREST_ARTIFACT_RECTS:
        for y in range(max(0, y0), min(height, y1)):
            for x in range(max(0, x0), min(width, x1)):
                px[x, y] = (0, 0, 0, 0)

    cropped = img.crop(CREST_CROP_BOX)
    side = max(cropped.size)
    square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    offset_x = (side - cropped.width) // 2
    offset_y = (side - cropped.height) // 2
    square.paste(cropped, (offset_x, offset_y), cropped)
    return square


def make_obsidian_badge(crest: Image.Image, canvas_size: int, logo_ratio: float) -> Image.Image:
    """Center the cleaned transparent crest on an obsidian square with safe padding."""
    canvas = Image.new("RGBA", (canvas_size, canvas_size), (*OBSIDIAN_RGB, 255))
    target_logo = int(round(canvas_size * logo_ratio))
    resized = crest.resize((target_logo, target_logo), Image.Resampling.LANCZOS)
    offset = (canvas_size - target_logo) // 2
    canvas.paste(resized, (offset, offset), resized)
    return canvas


def build_brand_and_favicons(crest: Image.Image) -> None:
    """Generate cleaned brand logos, favicons, PWA icons, and site.webmanifest."""
    brand_dir = PUBLIC_DIR / "assets" / "brand"
    brand_dir.mkdir(parents=True, exist_ok=True)

    logo_512 = crest.resize((512, 512), Image.Resampling.LANCZOS)
    logo_320 = crest.resize((320, 320), Image.Resampling.LANCZOS)
    webp_path = brand_dir / "avoid-prime-logo.webp"
    logo_320.save(webp_path, "WEBP", quality=80, alpha_quality=90, method=6)

    png_path = brand_dir / "avoid-prime-logo.png"
    logo_512.save(png_path, "PNG", optimize=True, compress_level=9)
    if png_path.stat().st_size > 150 * 1024:
        logo_512.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(
            png_path, "PNG", optimize=True, compress_level=9
        )

    favicon_96 = crest.resize((96, 96), Image.Resampling.LANCZOS)
    favicon_96.save(PUBLIC_DIR / "favicon-96x96.png", "PNG", optimize=True)

    ico_base = crest.resize((48, 48), Image.Resampling.LANCZOS)
    ico_base.save(
        PUBLIC_DIR / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )

    apple_icon = make_obsidian_badge(crest, 180, 0.80).convert("RGB")
    apple_icon.save(PUBLIC_DIR / "apple-touch-icon.png", "PNG", optimize=True)

    pwa_192 = make_obsidian_badge(crest, 192, 0.76).convert("RGB")
    pwa_192.save(PUBLIC_DIR / "web-app-manifest-192x192.png", "PNG", optimize=True)

    pwa_512 = make_obsidian_badge(crest, 512, 0.76).convert("RGB")
    pwa_512_path = PUBLIC_DIR / "web-app-manifest-512x512.png"
    pwa_512.save(pwa_512_path, "PNG", optimize=True, compress_level=9)
    if pwa_512_path.stat().st_size > 120 * 1024:
        pwa_512.quantize(colors=256, method=Image.Quantize.MEDIANCUT).save(
            pwa_512_path, "PNG", optimize=True, compress_level=9
        )

    manifest = {
        "name": "AVOID Prime",
        "short_name": "AVOID Prime",
        "icons": [
            {
                "src": "/web-app-manifest-192x192.png",
                "sizes": "192x192",
                "type": "image/png",
                "purpose": "maskable",
            },
            {
                "src": "/web-app-manifest-512x512.png",
                "sizes": "512x512",
                "type": "image/png",
                "purpose": "maskable",
            },
        ],
        "theme_color": "#0D0F12",
        "background_color": "#0D0F12",
        "display": "standalone",
    }
    (PUBLIC_DIR / "site.webmanifest").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
    )


def extract_unity_background(
    yoo_default_dir: Path,
    bundle_name: str,
    expected_tex_name: str,
    rel_out: str,
    target_size: tuple[int, int],
    initial_quality: int,
    max_bytes: int,
) -> Path:
    """Extract a native-resolution Texture2D from a read-only Unity bundle and encode WebP."""
    bundle_path = yoo_default_dir / bundle_name
    if not bundle_path.is_file():
        raise FileNotFoundError(f"Unity bundle not found: {bundle_path}")

    env = UnityPy.load(str(bundle_path))
    candidates: list[tuple[int, str, Image.Image]] = []
    for obj in env.objects:
        if obj.type.name == "Texture2D":
            data = obj.read()
            tex_name = getattr(data, "m_Name", "") or getattr(data, "name", "")
            img = data.image
            area = img.width * img.height
            candidates.append((area, tex_name, img))

    if not candidates:
        raise RuntimeError(f"No Texture2D found in bundle {bundle_path}")

    exact = [c for c in candidates if c[1].lower() == expected_tex_name.lower()]
    _, chosen_name, chosen_img = max(exact or candidates, key=lambda c: c[0])
    print(f"Extracted {chosen_name} ({chosen_img.size[0]}x{chosen_img.size[1]}) -> {rel_out}")

    out_path = PUBLIC_DIR / rel_out
    out_path.parent.mkdir(parents=True, exist_ok=True)
    resized = chosen_img.convert("RGB").resize(target_size, Image.Resampling.LANCZOS)

    quality = initial_quality
    while quality >= 60:
        resized.save(out_path, "WEBP", quality=quality, method=4)
        if out_path.stat().st_size <= max_bytes:
            break
        quality -= 4

    return out_path


def find_system_font(candidates: tuple[str, ...], size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    """Load an installed Windows system font without touching proprietary game fonts."""
    fonts_dir = Path(r"C:\Windows\Fonts")
    for filename in candidates:
        font_path = fonts_dir / filename
        if font_path.is_file():
            return ImageFont.truetype(str(font_path), size=size)
    return ImageFont.load_default()


def build_og_image(crest: Image.Image, lobby_webp_path: Path) -> None:
    """Compose 1200x630 Open Graph share card on warm obsidian with lobby bleed and crest."""
    width, height = 1200, 630
    canvas = Image.new("RGBA", (width, height), (*OBSIDIAN_RGB, 255))

    lobby = Image.open(lobby_webp_path).convert("RGBA")
    lobby_resized = lobby.resize((width, int(width * lobby.height / lobby.width)), Image.Resampling.LANCZOS)
    top_crop = max(0, (lobby_resized.height - height) // 2)
    lobby_cropped = lobby_resized.crop((0, top_crop, width, top_crop + height))

    # Left obsidian scrim fading into subtle right court bleed (~25% max opacity)
    scrim_mask = Image.new("L", (width, height), 0)
    mask_px = scrim_mask.load()
    assert mask_px is not None
    for x in range(width):
        progress = max(0.0, min(1.0, (x - 420) / (width - 420)))
        alpha = int(round(progress * 72))
        for y in range(height):
            mask_px[x, y] = alpha

    lobby_cropped.putalpha(scrim_mask)
    canvas = Image.alpha_composite(canvas, lobby_cropped)

    # Top 4px gold accent rule
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((0, 0, width, 4), fill=(*ACCENT_GOLD_RGB, 255))

    # Crest on left
    crest_size = 280
    crest_resized = crest.resize((crest_size, crest_size), Image.Resampling.LANCZOS)
    canvas.paste(crest_resized, (92, (height - crest_size) // 2), crest_resized)

    # Editorial typography on right
    font_kicker = find_system_font(("segoeuib.ttf", "arialbd.ttf", "bahnschrift.ttf"), 24)
    font_title = find_system_font(("arialbd.ttf", "segoeuib.ttf", "bahnschrift.ttf"), 76)
    font_sub = find_system_font(("segoeuib.ttf", "arialbd.ttf", "bahnschrift.ttf"), 32)
    font_meta = find_system_font(("segoeui.ttf", "arial.ttf"), 24)

    text_x = 432
    draw.text((text_x, 178), "DIVISI AVOID CITY  |  SECOND WAVE  |  FLASH PEAK", font=font_kicker, fill=(*ACCENT_GOLD_RGB, 255))
    draw.text((text_x, 224), "AVOID PRIME", font=font_title, fill=(*INK_PRIMARY_RGB, 255))
    draw.text((text_x, 326), "Competitive team. Family-driven community.", font=font_sub, fill=(*INK_PRIMARY_RGB, 255))
    draw.line((text_x, 392, 1080, 392), fill=(42, 48, 59, 255), width=2)
    draw.text((text_x, 418), "Berdiri 28 September 2026  |  One Team, One Dream.", font=font_meta, fill=(*INK_SECONDARY_RGB, 255))

    out_path = PUBLIC_DIR / "assets" / "brand" / "og-image.png"
    og_rgb = canvas.convert("RGB")
    og_rgb.save(out_path, "PNG", optimize=True, compress_level=9)
    if out_path.stat().st_size > 220 * 1024:
        og_rgb.quantize(colors=256, method=Image.Quantize.MEDIANCUT).save(
            out_path, "PNG", optimize=True, compress_level=9
        )


def build_characters() -> None:
    """Convert the 7 confirmed RGBA card cutouts and 7 face icons to WebP."""
    chars_out = PUBLIC_DIR / "assets" / "characters"
    chars_out.mkdir(parents=True, exist_ok=True)

    for key, char_id in CHARACTER_MAP.items():
        card_src = PREVIEW_CHARS_DIR / f"ui_fpcard_{char_id}_{key}.png"
        face_src = PREVIEW_CHARS_DIR / f"icon_ui_icon_face_{key}.png"
        if not card_src.is_file():
            raise FileNotFoundError(f"Character card source missing: {card_src}")
        if not face_src.is_file():
            raise FileNotFoundError(f"Character face source missing: {face_src}")

        card_img = Image.open(card_src).convert("RGBA")
        if card_img.size != (450, 450):
            card_img = card_img.resize((450, 450), Image.Resampling.LANCZOS)
        card_img.save(chars_out / f"{key}-card.webp", "WEBP", quality=86, method=4)

        face_img = Image.open(face_src).convert("RGBA")
        if face_img.size != (100, 100):
            face_img = face_img.resize((100, 100), Image.Resampling.LANCZOS)
        face_img.save(chars_out / f"{key}-face.webp", "WEBP", quality=86, method=4)


def verify_allowlist_and_budgets() -> None:
    """Fail fast if any unallowlisted file exists in public/ or budgets are exceeded."""
    found: set[str] = set()
    for path in PUBLIC_DIR.rglob("*"):
        if path.is_file():
            rel = path.relative_to(PUBLIC_DIR).as_posix()
            found.add(rel)

    unexpected = sorted(found - ALLOWED_PUBLIC_PATHS)
    missing = sorted(ALLOWED_PUBLIC_PATHS - found)
    if unexpected:
        raise RuntimeError(f"Disallowed files found in public/: {unexpected}")
    if missing:
        raise RuntimeError(f"Expected public assets missing: {missing}")

    budgets: dict[str, int] = {
        "favicon.ico": 25 * 1024,
        "favicon-96x96.png": 20 * 1024,
        "apple-touch-icon.png": 35 * 1024,
        "web-app-manifest-192x192.png": 40 * 1024,
        "web-app-manifest-512x512.png": 120 * 1024,
        "assets/brand/avoid-prime-logo.webp": 56 * 1024,
        "assets/brand/avoid-prime-logo.png": 150 * 1024,
        "assets/brand/og-image.png": 220 * 1024,
        "assets/backgrounds/bg-lobby.webp": 140 * 1024,
        "assets/backgrounds/bg-dugout.webp": 120 * 1024,
        "assets/backgrounds/bg-settlement.webp": 100 * 1024,
    }
    for key in CHARACTER_MAP:
        budgets[f"assets/characters/{key}-card.webp"] = 50 * 1024
        budgets[f"assets/characters/{key}-face.webp"] = 10 * 1024

    for rel, max_bytes in budgets.items():
        size = (PUBLIC_DIR / rel).stat().st_size
        status = "OK" if size <= max_bytes else "OVER"
        print(f"  [{status}] {rel}: {size / 1024:.1f} KB (budget {max_bytes / 1024:.0f} KB)")
        if size > max_bytes:
            raise RuntimeError(f"Asset exceeds budget: {rel} ({size} > {max_bytes} bytes)")


def main() -> int:
    flashpeak_root = get_flashpeak_root()
    master_crest_path = flashpeak_root / "Recruitment_CB_Assets" / "avoid_prime_logo_transparent.png"
    yoo_default_dir = flashpeak_root / "extracted_base" / "assets" / "yoo" / "Default"

    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    crest = load_cleaned_crest(master_crest_path)
    build_brand_and_favicons(crest)

    lobby_path: Path | None = None
    for bundle_name, tex_name, rel_out, size, quality, max_bytes in BACKGROUND_SPECS:
        out = extract_unity_background(
            yoo_default_dir, bundle_name, tex_name, rel_out, size, quality, max_bytes
        )
        if rel_out.endswith("bg-lobby.webp"):
            lobby_path = out

    assert lobby_path is not None
    build_og_image(crest, lobby_path)
    build_characters()

    print("\nPublic asset verification:")
    verify_allowlist_and_budgets()
    print(f"\nAll {len(ALLOWED_PUBLIC_PATHS)} allowlisted public assets verified.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
