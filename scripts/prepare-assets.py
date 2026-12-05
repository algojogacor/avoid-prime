"""Prepare optimized web derivative assets for AVOID CITY HUB.

Reads strictly from read-only source directories specified by FLASHPEAK_ROOT and
TUR_AVOID_ROOT environment variables, and writes an allowlisted set of cleaned,
compressed brand, icon, background, character, tournament, and media assets into public/.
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
PUBLIC_DIR: Final[Path] = PROJECT_ROOT / "public"

# Four outer-corner brush stroke artifacts on the Avoid Prime crest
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

# All 11 active Flash Peak characters across AVOID Prime, Impact, Nova, and Academy
CHARACTER_SPRITES: Final[dict[str, tuple[str, str]]] = {
    "rafael": ("UI_FPCard_1007_Rafael", "UI_Icon_Face_Rafael"),
    "steffie": ("UI_FPCard_1012_Steffie", "UI_Icon_Face_Steffie"),
    "ford": ("UI_FPCard_1009_Ford", "UI_Icon_Face_Ford"),
    "maxim": ("UI_FPCard_1005_maxim", "UI_Icon_Face_Maxim"),
    "kelly": ("UI_FPCard_1004_Kelly", "UI_Icon_Face_Kelly"),
    "homer": ("UI_FPCard_1010_Homer", "UI_Icon_Face_Homer"),
    "andrew": ("UI_FPCard_1003_Andrew", "UI_Icon_Face_Andrew"),
    "orion": ("UI_FPCard_1001_Orion", "UI_Icon_Face_Orion"),
    "hayato": ("UI_FPCard_1002_Hayato", "UI_Icon_Face_Hayato"),
    "shirou": ("UI_FPCard_1006_ShiRou", "UI_Icon_Face_Shirou"),
    "tatsuya": ("UI_FPCard_1013_Tatsuya", "UI_Icon_Face_Tatsuya"),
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

TOURNAMENT_TEAM_LOGOS: Final[tuple[tuple[str, str], ...]] = (
    ("peserta/logos/01_rvg_alliance.jpg", "assets/tournament/teams/01-rvg-alliance.webp"),
    ("peserta/logos/02_helix_eclipse.png", "assets/tournament/teams/02-helix-eclipse.webp"),
    ("peserta/logos/03_helix_moonbreaker.png", "assets/tournament/teams/03-helix-moonbreaker.webp"),
    ("peserta/logos/04_the_chosen_one.jpg", "assets/tournament/teams/04-the-chosen-one.webp"),
    ("peserta/logos/05_nox_apex.jpg", "assets/tournament/teams/05-nox-apex.webp"),
    ("peserta/logos/06_nox_abyss.jpg", "assets/tournament/teams/06-nox-abyss.webp"),
)

MEDIA_POSTER_SPECS: Final[tuple[tuple[str, str, int, int], ...]] = (
    ("poster_avoid_city_s1_v4_extended_ig.png", "assets/media/poster-tournament-s1.webp", 900, 260 * 1024),
    ("poster_open_recruitment_avoid_city_v3.jpg", "assets/media/poster-recruitment.webp", 768, 220 * 1024),
    ("new_management_lemonz_benned_real.jpg", "assets/media/management-duo.webp", 800, 180 * 1024),
    ("welcome_leozeo_flashpeak_avoid.jpg", "assets/media/technical-director.webp", 688, 160 * 1024),
    ("captain_avoid_prime_lemonz.jpg", "assets/media/captain-lemonz.webp", 800, 160 * 1024),
)

# Files owned by prepare-3d-assets.py (excluded from 2D-only stale-file failure)
MANAGED_BY_3D_PREFIXES: Final[tuple[str, ...]] = (
    "assets/3d/",
    "assets/audio/",
)
MANAGED_BY_3D_BGS: Final[frozenset[str]] = frozenset(
    {
        "assets/backgrounds/bg-match-loading.webp",
        "assets/backgrounds/bg-rank-podium.webp",
        "assets/backgrounds/bg-login-tunnel.webp",
    }
)

ALLOWED_PUBLIC_PATHS: Final[frozenset[str]] = frozenset(
    {
        "favicon.ico",
        "favicon-96x96.png",
        "apple-touch-icon.png",
        "web-app-manifest-192x192.png",
        "web-app-manifest-512x512.png",
        "site.webmanifest",
        "assets/brand/avoid-city-logo.webp",
        "assets/brand/avoid-city-logo.png",
        "assets/brand/avoid-prime-logo.webp",
        "assets/brand/avoid-prime-logo.png",
        "assets/brand/tournament-s1-logo.webp",
        "assets/brand/og-image.png",
        "assets/backgrounds/bg-lobby.webp",
        "assets/backgrounds/bg-dugout.webp",
        "assets/backgrounds/bg-settlement.webp",
        *(f"assets/characters/{key}-card.webp" for key in CHARACTER_SPRITES),
        *(f"assets/characters/{key}-face.webp" for key in CHARACTER_SPRITES),
        *(rel_out for _, rel_out in TOURNAMENT_TEAM_LOGOS),
        *(rel_out for _, rel_out, _, _ in MEDIA_POSTER_SPECS),
    }
)


def get_env_dir(var_name: str) -> Path:
    """Resolve and validate a read-only source directory from an environment variable."""
    raw = os.environ.get(var_name, "").strip()
    if not raw:
        raise RuntimeError(f"{var_name} environment variable must be set.")
    root = Path(raw)
    if not root.is_dir():
        raise RuntimeError(f"{var_name} directory not found: {root}")
    return root


def load_cleaned_prime_crest(master_crest_path: Path) -> Image.Image:
    """Load the AVOID Prime crest and strip outer corner brush artifacts."""
    if not master_crest_path.is_file():
        raise FileNotFoundError(f"Master Prime crest not found: {master_crest_path}")

    img = Image.open(master_crest_path).convert("RGBA")
    width, height = img.size
    px = img.load()
    assert px is not None

    for x0, y0, x1, y1 in CREST_ARTIFACT_RECTS:
        for y in range(max(0, y0), min(height, y1)):
            for x in range(max(0, x0), min(width, x1)):
                px[x, y] = (0, 0, 0, 0)

    cropped = img.crop(CREST_CROP_BOX)
    return pad_square_rgba(cropped)


def pad_square_rgba(img: Image.Image) -> Image.Image:
    """Pad an RGBA image symmetrically onto a square transparent canvas."""
    rgba = img.convert("RGBA")
    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)
    side = max(rgba.size)
    square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    square.paste(rgba, ((side - rgba.width) // 2, (side - rgba.height) // 2), rgba)
    return square


def make_obsidian_badge(crest: Image.Image, canvas_size: int, logo_ratio: float) -> Image.Image:
    """Center a cleaned transparent crest on an obsidian square with safe padding."""
    canvas = Image.new("RGBA", (canvas_size, canvas_size), (*OBSIDIAN_RGB, 255))
    target_logo = int(round(canvas_size * logo_ratio))
    resized = crest.resize((target_logo, target_logo), Image.Resampling.LANCZOS)
    offset = (canvas_size - target_logo) // 2
    canvas.paste(resized, (offset, offset), resized)
    return canvas


def save_png_under_budget(img: Image.Image, out_path: Path, max_bytes: int) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, "PNG", optimize=True, compress_level=9)
    if out_path.stat().st_size > max_bytes:
        img.quantize(colors=256, method=Image.Quantize.FASTOCTREE).save(
            out_path, "PNG", optimize=True, compress_level=9
        )


def save_webp_under_budget(
    img: Image.Image,
    out_path: Path,
    initial_quality: int,
    max_bytes: int,
    alpha_quality: int = 90,
) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    quality = initial_quality
    while quality >= 56:
        if img.mode == "RGBA":
            img.save(out_path, "WEBP", quality=quality, alpha_quality=alpha_quality, method=6)
        else:
            img.save(out_path, "WEBP", quality=quality, method=6)
        if out_path.stat().st_size <= max_bytes:
            return
        quality -= 4


def build_brand_and_favicons(city_crest: Image.Image, prime_crest: Image.Image, tour_crest: Image.Image) -> None:
    """Generate cleaned Avoid City, Avoid Prime, and Tournament S1 logos plus favicons."""
    brand_dir = PUBLIC_DIR / "assets" / "brand"
    brand_dir.mkdir(parents=True, exist_ok=True)

    # AVOID City primary crest
    save_webp_under_budget(
        city_crest.resize((360, 360), Image.Resampling.LANCZOS),
        brand_dir / "avoid-city-logo.webp",
        84,
        65 * 1024,
    )
    save_png_under_budget(
        city_crest.resize((512, 512), Image.Resampling.LANCZOS),
        brand_dir / "avoid-city-logo.png",
        160 * 1024,
    )

    # AVOID Prime division crest
    save_webp_under_budget(
        prime_crest.resize((320, 320), Image.Resampling.LANCZOS),
        brand_dir / "avoid-prime-logo.webp",
        80,
        56 * 1024,
    )
    save_png_under_budget(
        prime_crest.resize((512, 512), Image.Resampling.LANCZOS),
        brand_dir / "avoid-prime-logo.png",
        150 * 1024,
    )

    # Tournament S1 crest
    save_webp_under_budget(
        tour_crest.resize((360, 360), Image.Resampling.LANCZOS),
        brand_dir / "tournament-s1-logo.webp",
        82,
        65 * 1024,
    )

    # Favicons & PWA icons anchored on Avoid City crest
    save_png_under_budget(
        city_crest.resize((96, 96), Image.Resampling.LANCZOS),
        PUBLIC_DIR / "favicon-96x96.png",
        20 * 1024,
    )
    city_crest.resize((48, 48), Image.Resampling.LANCZOS).save(
        PUBLIC_DIR / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )
    save_png_under_budget(
        make_obsidian_badge(city_crest, 180, 0.80).convert("RGB"),
        PUBLIC_DIR / "apple-touch-icon.png",
        35 * 1024,
    )
    save_png_under_budget(
        make_obsidian_badge(city_crest, 192, 0.78).convert("RGB"),
        PUBLIC_DIR / "web-app-manifest-192x192.png",
        40 * 1024,
    )
    save_png_under_budget(
        make_obsidian_badge(city_crest, 512, 0.78).convert("RGB"),
        PUBLIC_DIR / "web-app-manifest-512x512.png",
        120 * 1024,
    )

    manifest = {
        "name": "AVOID CITY HUB",
        "short_name": "AVOID CITY",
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
            candidates.append((img.width * img.height, tex_name, img))

    if not candidates:
        raise RuntimeError(f"No Texture2D found in bundle {bundle_path}")

    exact = [c for c in candidates if c[1].lower() == expected_tex_name.lower()]
    _, chosen_name, chosen_img = max(exact or candidates, key=lambda c: c[0])
    print(f"Extracted {chosen_name} ({chosen_img.size[0]}x{chosen_img.size[1]}) -> {rel_out}")

    out_path = PUBLIC_DIR / rel_out
    resized = chosen_img.convert("RGB").resize(target_size, Image.Resampling.LANCZOS)
    save_webp_under_budget(resized, out_path, initial_quality, max_bytes)
    return out_path


def find_system_font(candidates: tuple[str, ...], size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    """Load an installed Windows system font without touching proprietary game fonts."""
    fonts_dir = Path(r"C:\Windows\Fonts")
    for filename in candidates:
        font_path = fonts_dir / filename
        if font_path.is_file():
            return ImageFont.truetype(str(font_path), size=size)
    return ImageFont.load_default()


def build_og_image(city_crest: Image.Image, lobby_webp_path: Path) -> None:
    """Compose 1200x630 Open Graph share card on warm obsidian with lobby bleed and Avoid City crest."""
    width, height = 1200, 630
    canvas = Image.new("RGBA", (width, height), (*OBSIDIAN_RGB, 255))

    lobby = Image.open(lobby_webp_path).convert("RGBA")
    lobby_resized = lobby.resize((width, int(width * lobby.height / lobby.width)), Image.Resampling.LANCZOS)
    top_crop = max(0, (lobby_resized.height - height) // 2)
    lobby_cropped = lobby_resized.crop((0, top_crop, width, top_crop + height))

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

    draw = ImageDraw.Draw(canvas)
    draw.rectangle((0, 0, width, 4), fill=(*ACCENT_GOLD_RGB, 255))

    crest_size = 290
    crest_resized = city_crest.resize((crest_size, crest_size), Image.Resampling.LANCZOS)
    canvas.paste(crest_resized, (86, (height - crest_size) // 2), crest_resized)

    font_kicker = find_system_font(("segoeuib.ttf", "arialbd.ttf", "bahnschrift.ttf"), 24)
    font_title = find_system_font(("arialbd.ttf", "segoeuib.ttf", "bahnschrift.ttf"), 74)
    font_sub = find_system_font(("segoeuib.ttf", "arialbd.ttf", "bahnschrift.ttf"), 30)
    font_meta = find_system_font(("segoeui.ttf", "arial.ttf"), 24)

    text_x = 432
    draw.text((text_x, 174), "OFFICIAL ORGANIZATION PORTAL  |  FLASH PEAK", font=font_kicker, fill=(*ACCENT_GOLD_RGB, 255))
    draw.text((text_x, 220), "AVOID CITY HUB", font=font_title, fill=(*INK_PRIMARY_RGB, 255))
    draw.text((text_x, 324), "Prime  |  Impact  |  Nova  |  Academy  |  Tournament S1", font=font_sub, fill=(*INK_PRIMARY_RGB, 255))
    draw.line((text_x, 390, 1110, 390), fill=(42, 48, 59, 255), width=2)
    draw.text((text_x, 418), "We Avoid Limits, We Peak Together.", font=font_meta, fill=(*INK_SECONDARY_RGB, 255))

    out_path = PUBLIC_DIR / "assets" / "brand" / "og-image.png"
    save_png_under_budget(canvas.convert("RGB"), out_path, 220 * 1024)


def extract_all_character_sprites(yoo_dir: Path) -> None:
    """Extract all 11 character 450x450 cards and 100x100 face icons directly from Unity SpriteAtlases."""
    chars_out = PUBLIC_DIR / "assets" / "characters"
    chars_out.mkdir(parents=True, exist_ok=True)

    bundles = [str(p) for p in yoo_dir.glob("*fpcard*")] + [str(p) for p in yoo_dir.glob("*playeravatar*")]
    env = UnityPy.load(*bundles)

    tex_by_pid: dict[int, Image.Image] = {}
    for obj in env.objects:
        if obj.type.name == "Texture2D":
            tex_by_pid[obj.path_id] = obj.read().image.convert("RGBA")

    sprites_by_name: dict[str, Image.Image] = {}
    for obj in env.objects:
        if obj.type.name == "SpriteAtlas":
            sa = obj.read()
            rmap = dict(sa.m_RenderDataMap)
            for p in sa.m_PackedSprites:
                sp = p.read()
                key = sp.m_RenderDataKey
                if key not in rmap:
                    continue
                rd = rmap[key]
                atlas_img = tex_by_pid.get(rd.texture.path_id)
                if atlas_img is None:
                    continue
                tr = rd.textureRect
                aw, ah = atlas_img.size
                x0 = int(round(tr.x))
                x1 = int(round(tr.x + tr.width))
                # Unity SpriteAtlas textureRect Y origin is bottom-left
                y0 = ah - int(round(tr.y + tr.height))
                y1 = ah - int(round(tr.y))
                crop = atlas_img.crop((x0, y0, x1, y1))

                full_w = int(round(sp.m_Rect.width))
                full_h = int(round(sp.m_Rect.height))
                if crop.size != (full_w, full_h):
                    canvas = Image.new("RGBA", (full_w, full_h), (0, 0, 0, 0))
                    ox = int(round(rd.textureRectOffset.x))
                    oy = full_h - crop.height - int(round(rd.textureRectOffset.y))
                    canvas.paste(crop, (ox, oy), crop)
                    crop = canvas
                sprites_by_name[sp.m_Name] = crop

    for key, (card_name, face_name) in CHARACTER_SPRITES.items():
        if card_name not in sprites_by_name:
            raise RuntimeError(f"Sprite {card_name} not found in FPCard atlas")
        if face_name not in sprites_by_name:
            raise RuntimeError(f"Sprite {face_name} not found in PlayerAvatar atlas")

        card_img = sprites_by_name[card_name]
        if card_img.size != (450, 450):
            card_img = card_img.resize((450, 450), Image.Resampling.LANCZOS)
        save_webp_under_budget(card_img, chars_out / f"{key}-card.webp", 86, 55 * 1024)

        face_img = sprites_by_name[face_name]
        if face_img.size != (100, 100):
            face_img = face_img.resize((100, 100), Image.Resampling.LANCZOS)
        save_webp_under_budget(face_img, chars_out / f"{key}-face.webp", 86, 12 * 1024)


def build_tournament_and_media_assets(tur_root: Path) -> None:
    """Optimize public team logos and official promotional/management posters."""
    for rel_src, rel_out in TOURNAMENT_TEAM_LOGOS:
        src_path = tur_root / rel_src
        if not src_path.is_file():
            raise FileNotFoundError(f"Team logo missing: {src_path}")
        im = Image.open(src_path)
        has_alpha = im.mode in ("RGBA", "LA") or ("transparency" in im.info)
        if has_alpha:
            sq = pad_square_rgba(im).resize((240, 240), Image.Resampling.LANCZOS)
        else:
            rgb = im.convert("RGB")
            side = max(rgb.size)
            bg_color = rgb.getpixel((0, 0))
            sq = Image.new("RGB", (side, side), bg_color)
            sq.paste(rgb, ((side - rgb.width) // 2, (side - rgb.height) // 2))
            sq = sq.resize((240, 240), Image.Resampling.LANCZOS)
        save_webp_under_budget(sq, PUBLIC_DIR / rel_out, 84, 55 * 1024)

    for rel_src, rel_out, max_w, max_bytes in MEDIA_POSTER_SPECS:
        src_path = tur_root / rel_src
        if not src_path.is_file():
            raise FileNotFoundError(f"Media poster missing: {src_path}")
        im = Image.open(src_path).convert("RGB")
        if im.width > max_w:
            target_h = int(round(im.height * (max_w / im.width)))
            im = im.resize((max_w, target_h), Image.Resampling.LANCZOS)
        save_webp_under_budget(im, PUBLIC_DIR / rel_out, 84, max_bytes)


def verify_allowlist_and_budgets() -> None:
    """Verify all 2D/media/brand/tournament assets in public/ against budgets and strict exclusions."""
    found: set[str] = set()
    for path in PUBLIC_DIR.rglob("*"):
        if not path.is_file():
            continue
        rel = path.relative_to(PUBLIC_DIR).as_posix()
        if rel.startswith(MANAGED_BY_3D_PREFIXES) or rel in MANAGED_BY_3D_BGS:
            continue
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
        "assets/brand/avoid-city-logo.webp": 65 * 1024,
        "assets/brand/avoid-city-logo.png": 160 * 1024,
        "assets/brand/avoid-prime-logo.webp": 56 * 1024,
        "assets/brand/avoid-prime-logo.png": 150 * 1024,
        "assets/brand/tournament-s1-logo.webp": 65 * 1024,
        "assets/brand/og-image.png": 220 * 1024,
        "assets/backgrounds/bg-lobby.webp": 140 * 1024,
        "assets/backgrounds/bg-dugout.webp": 120 * 1024,
        "assets/backgrounds/bg-settlement.webp": 100 * 1024,
    }
    for key in CHARACTER_SPRITES:
        budgets[f"assets/characters/{key}-card.webp"] = 55 * 1024
        budgets[f"assets/characters/{key}-face.webp"] = 12 * 1024
    for _, rel_out in TOURNAMENT_TEAM_LOGOS:
        budgets[rel_out] = 55 * 1024
    for _, rel_out, _, max_bytes in MEDIA_POSTER_SPECS:
        budgets[rel_out] = max_bytes

    for rel, max_bytes in budgets.items():
        size = (PUBLIC_DIR / rel).stat().st_size
        status = "OK" if size <= max_bytes else "OVER"
        print(f"  [{status}] {rel}: {size / 1024:.1f} KB (budget {max_bytes / 1024:.0f} KB)")
        if size > max_bytes:
            raise RuntimeError(f"Asset exceeds budget: {rel} ({size} > {max_bytes} bytes)")


def main() -> int:
    flashpeak_root = get_env_dir("FLASHPEAK_ROOT")
    tur_root = get_env_dir("TUR_AVOID_ROOT")

    prime_crest_path = flashpeak_root / "Recruitment_CB_Assets" / "avoid_prime_logo_transparent.png"
    city_crest_path = tur_root / "assets" / "avoid_city_logo_transparent.png"
    tour_crest_path = tur_root / "logo_avoid_city_tournament.png"
    yoo_default_dir = flashpeak_root / "extracted_base" / "assets" / "yoo" / "Default"

    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    prime_crest = load_cleaned_prime_crest(prime_crest_path)
    city_crest = pad_square_rgba(Image.open(city_crest_path))
    tour_crest = pad_square_rgba(Image.open(tour_crest_path))

    build_brand_and_favicons(city_crest, prime_crest, tour_crest)

    lobby_path: Path | None = None
    for bundle_name, tex_name, rel_out, size, quality, max_bytes in BACKGROUND_SPECS:
        out = extract_unity_background(
            yoo_default_dir, bundle_name, tex_name, rel_out, size, quality, max_bytes
        )
        if rel_out.endswith("bg-lobby.webp"):
            lobby_path = out

    assert lobby_path is not None
    build_og_image(city_crest, lobby_path)
    extract_all_character_sprites(yoo_default_dir)
    build_tournament_and_media_assets(tur_root)

    print("\nPublic asset verification:")
    verify_allowlist_and_budgets()
    print(f"\nAll {len(ALLOWED_PUBLIC_PATHS)} allowlisted 2D/media assets verified.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
