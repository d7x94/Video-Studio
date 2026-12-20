#!/usr/bin/env python3
"""Build chibi25d/assets/chibipy/chibipy.js tu tools/chibi25d (player.js chay chuyen dong) va chibi25d/scripts/chibipy_ve.py (ve nhan vat va boi canh).
Dung:  python3 tools/build_chibi25d.py          (ghi de chibipy.js)
       python3 tools/build_chibi25d.py --check  (chi kiem chibipy.js khop nguon, khong ghi)
Khong can npm: chi Python thuan, dau ra tat dinh.
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "chibi25d"
OUT = ROOT / "chibi25d" / "assets" / "chibipy" / "chibipy.js"
sys.path.insert(0, str(ROOT / "chibi25d" / "scripts"))
import chibipy_ve as pyart  # noqa: E402

BANNER = ("// chibipy.js: nhan vat chibi 2D ve bang Python (chibi25d/scripts/chibipy_ve.py), dan 12 nhan vat khoa cua roster, "
          "chay chuyen dong bang player.js. Khong sua tay: sua chibi25d/scripts/chibipy_ve.py hoac tools/chibi25d/player.js roi chay python3 tools/build_chibi25d.py.\n")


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
            print("[LOI] chibipy.js khong khop nguon: chay python3 tools/build_chibi25d.py roi commit"); sys.exit(1)
    else:
        OUT.parent.mkdir(parents=True, exist_ok=True)
        OUT.write_text(out, encoding="utf-8")
        print(f"Da ghi {OUT} ({len(out) // 1024} KB)")
