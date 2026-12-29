#!/usr/bin/env python3
"""Prepare the checked-in Blank Master ZIP for GitHub Pages without modifying its map."""
from pathlib import Path
import hashlib
import shutil
import zipfile

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "CANDY_MAGIC_ROYALE_ULTIMATE_BLANK_MASTER_V2_GITHUB_READY.zip"
PUBLIC = ROOT / "public"
MAP_SHA256 = "beef62452f03686454663cc6b8129cabb510545bc32718309472896dd9116af7"
ASSET_DIRS = (
    "00_branding",
    "00_production_blank_ready",
    "01_main_hud",
    "02_board_hud_and_boosters_blank",
    "03_stars_and_fill_bar",
    "03_banners_rgba",
    "04_avatars_20_circular_rgba",
    "05_avatar_frames_15_rgba",
    "06_profile_ui_kit_blank_rgba",
    "09_endless_badge_tiers_10_rgba",
    "10_data",
    "11_ready_code",
    "13_standalone_boosters_rewards_wheel",
    "assets",
)

def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def main() -> None:
    if not ARCHIVE.is_file():
        raise SystemExit(f"Required master archive is missing: {ARCHIVE.name}")
    PUBLIC.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(ARCHIVE) as archive:
        members = set(archive.namelist())
        map_member = "public/map.html"
        if map_member not in members:
            raise SystemExit("Protected public/map.html is missing from the master archive")
        map_bytes = archive.read(map_member)
        actual_map_hash = sha256(map_bytes)
        if actual_map_hash != MAP_SHA256:
            raise SystemExit(f"Protected map checksum mismatch: {actual_map_hash}")
        protected_map = PUBLIC / "map.html"
        if protected_map.exists():
            existing_hash = sha256(protected_map.read_bytes())
            if existing_hash != MAP_SHA256:
                raise SystemExit("Existing public/map.html differs from the protected master copy; refusing to overwrite")
        else:
            protected_map.write_bytes(map_bytes)
        for directory in ASSET_DIRS:
            prefix = directory.rstrip("/") + "/"
            selected = [name for name in archive.namelist() if name.startswith(prefix) and not name.endswith("/")]
            if not selected:
                raise SystemExit(f"Required asset directory is missing or empty: {directory}")
            for name in selected:
                target = PUBLIC / name
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(archive.read(name))
        required = (
            "00_production_blank_ready/18_victory_screen_blank_notext.jpg",
            "00_production_blank_ready/19_board_entry_loading_blank_notext.jpg",
            "06_profile_ui_kit_blank_rgba/01_windows_and_bars/hub_card_blank.webp",
            "06_profile_ui_kit_blank_rgba/01_windows_and_bars/input_pill_dark_blank.webp",
            "06_profile_ui_kit_blank_rgba/02_buttons_and_badges/btn_back_gold.webp",
            "06_profile_ui_kit_blank_rgba/02_buttons_and_badges/btn_primary_emerald_blank.webp",
            "06_profile_ui_kit_blank_rgba/02_buttons_and_badges/btn_secondary_gold_blank.webp",
            "13_standalone_boosters_rewards_wheel/reward_01_coins_stack.webp",
            "13_standalone_boosters_rewards_wheel/reward_02_diamond_gem.webp",
            "assets/stars_1.webm",
            "assets/stars_2.webm",
            "assets/stars_3.webm",
        )
        missing = [name for name in required if not (PUBLIC / name).is_file()]
        if missing:
            raise SystemExit("Missing required case-sensitive assets: " + ", ".join(missing))
        if sha256(protected_map.read_bytes()) != MAP_SHA256:
            raise SystemExit("Protected public/map.html changed during asset preparation")
        print(f"Prepared {len(ASSET_DIRS)} asset folders; protected map SHA-256 verified: {MAP_SHA256}")

if __name__ == "__main__":
    main()
