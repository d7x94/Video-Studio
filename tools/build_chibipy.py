#!/usr/bin/env python3
"""Build video-studio/assets/chibipy/chibipy.js tu tools/chibipy (player.js chay chuyen dong) va video-studio/scripts/chibipy_ve.py (ve nhan vat va boi canh).
Dung:  python3 tools/build_chibipy.py          (ghi de chibipy.js)
       python3 tools/build_chibipy.py --check  (chi kiem chibipy.js khop nguon, khong ghi)
Khong can npm: chi Python thuan, dau ra tat dinh.
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "chibipy"
OUT = ROOT / "video-studio" / "assets" / "chibipy" / "chibipy.js"
sys.path.insert(0, str(ROOT / "video-studio" / "scripts"))
import chibipy_ve as pyart  # noqa: E402

BANNER = ("// chibipy.js: nhan vat chibi 2D ve bang Python (video-studio/scripts/chibipy_ve.py), dan 12 nhan vat khoa cua roster, "
          "chay chuyen dong bang player.js. Khong sua tay: sua video-studio/scripts/chibipy_ve.py hoac tools/chibipy/player.js roi chay python3 tools/build_chibipy.py.\n")


def build():
    chars, bgs = pyart.all_art()
    art = json.dumps({"chars": chars, "bgs": bgs}, ensure_ascii=False, separators=(",", ":"))
    return BANNER + "const ART = " + art + ";\n" + (SRC / "player.js").read_text(encoding="utf-8")


if __name__ == "__main__":
    out = build()
    if "--check" in sys.argv:
        if OUT.exists() and OUT.read_text(encoding="utf-8") == out:
            print("[OK] chibipy.js khop nguon")
        else:
            print("[LOI] chibipy.js khong khop nguon: chay python3 tools/build_chibipy.py roi commit"); sys.exit(1)
    else:
        OUT.parent.mkdir(parents=True, exist_ok=True)
        OUT.write_text(out, encoding="utf-8")
        print(f"Da ghi {OUT} ({len(out) // 1024} KB)")
