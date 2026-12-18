#!/usr/bin/env python3
"""lap.py: lap canh cua video vao composition chibipy (build/portrait/index.html), chay lai bao nhieu lan cung duoc.

Dung:  python3 lap.py DU_AN
Viec lam:
  1. cue.py --lap (neu co cue.json): ghi build/portrait/cue.js
  2. dan vao khoi SETUP: cue.js + assets/canh2d.js + assets/chung.js (neu canh.js khong tu khai bao K) + DU_AN/tools/canh.js
     (canh cua video, dung K = CANH2D, CUE, Plan, META, M = window.MOI; chay.json "debug": true bat lop do lech vi tri)
  3. sua ham render: sau C.render(t) goi window.__POST(t) (canh.js dat may quay va hieu ung o do)
  4. tao <section id="sc-sNN"> cho moi canh; canh co on_screen.title thi tieu de hien 2 giay dau roi mo (quy tac du an)
  5. chay inject.py (T, tieng, phu de) voi tuy chon trong DU_AN/chay.json: cum_ngan (mac dinh true), cum_y (mac dinh 0.5)
  6. node --check doan script module de bat loi cu phap som (hyperframes check chi bao mot loi page_error kho doc)
Khong doi gi ngoai cac khoi co marker. Dan bang ham thay the (khong qua regex thay the) nen dau gach nguoc trong canh.js giu nguyen.
"""
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent


def thay_khoi(s, bat_dau, ket_thuc, noi_dung):
    i = s.index(bat_dau) + len(bat_dau)
    j = s.index(ket_thuc, i)
    return s[:i] + noi_dung + s[j:]


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    du_an = Path(sys.argv[1]).expanduser().resolve()
    index = du_an / "build" / "portrait" / "index.html"
    if not index.exists():
        sys.exit(f"[LOI] Thieu {index}: chay tao_du_an.sh truoc")
    cfg = json.loads((du_an / "chay.json").read_text(encoding="utf-8")) if (du_an / "chay.json").exists() else {}
    if (du_an / "cue.json").exists():
        r = subprocess.run([sys.executable, str(SKILL / "scripts" / "cue.py"), str(du_an), "--lap"])
        if r.returncode:
            sys.exit(r.returncode)
    cue_js = (du_an / "build" / "portrait" / "cue.js")
    canh = du_an / "tools" / "canh.js"
    if not canh.exists():
        sys.exit(f"[LOI] Thieu {canh}")
    canh_txt = canh.read_text(encoding="utf-8")
    # assets/chung.js (K, M, META, Plan, DBG): tu dan neu canh.js khong tu khai bao K (canh.js cu van chay nhu truoc)
    dung_chung = not re.search(r"^\s*(const|let|var)\s+K\b", canh_txt, re.M)
    chung = [("// --- chung.js (Plan, META, DBG; debug bang chay.json \"debug\": true)"), ("window.DBG_ON = true;\n" if cfg.get("debug") else "") + (SKILL / "assets" / "chung.js").read_text(encoding="utf-8")] if dung_chung else []
    setup = "\n".join([
        "// --- cue.js (sinh tu cue.json bang cue.py)", cue_js.read_text(encoding="utf-8") if cue_js.exists() else "window.CUE = {};",
        "// --- canh2d.js (thu vien cua chibi2dnew)", (SKILL / "assets" / "canh2d.js").read_text(encoding="utf-8"),
        *chung,
        "// --- canh.js (canh cua video)", canh_txt,
    ])
    s = index.read_text(encoding="utf-8")
    s = thay_khoi(s, "// SETUP:BEGIN\n", "\n        // SETUP:END", setup)
    ham = s.split("function render(t)", 1)[1]
    if "__POST" not in ham.split("const tl", 1)[0]:
        s = s.replace("C.render(t);\n      }", "C.render(t);\n        if (window.__POST) window.__POST(t);\n      }", 1)
    scenes = json.loads((du_an / "scenes.json").read_text(encoding="utf-8"))["scenes"]
    secs, anim = [], []
    for sc in scenes:
        tt = (sc.get("on_screen") or {}).get("title")
        inner = f'<div class="title">{tt.replace("|", "<br>")}</div>' if tt else ""
        secs.append(f'<section id="sc-{sc["id"]}" class="clip scene" data-start="0" data-duration="1">{inner}</section>')
        if tt:
            sel = f"#sc-{sc['id']} .title"
            anim.append(f'tl.fromTo("{sel}", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }}, T.{sc["id"]} + 0.05);')
            anim.append(f'tl.to("{sel}", {{ opacity: 0, duration: 0.4, ease: "power1.in" }}, T.{sc["id"]} + 1.8);')
    s = thay_khoi(s, "<!-- SCENES:BEGIN -->\n", "<!-- SCENES:END -->", "      " + "\n      ".join(secs) + "\n      ")
    s = thay_khoi(s, "// ANIMATION:BEGIN\n", "// ANIMATION:END", "      " + "\n      ".join(anim) + "\n      ")
    index.write_text(s, encoding="utf-8")
    cmd = [sys.executable, str(SKILL / "scripts" / "inject.py"), str(du_an / "timeline.json"), str(index)]
    if cfg.get("cum_ngan", True):
        cmd += ["--cum-ngan", "--cum-y", str(cfg.get("cum_y", 0.5))]
    r = subprocess.run(cmd, capture_output=True, text=True)
    sys.stdout.write(r.stdout[-400:])
    if r.returncode:
        sys.exit(r.stderr[-800:] or "[LOI] inject.py that bai")
    m = re.search(r'<script type="module">(.*?)</script>', index.read_text(encoding="utf-8"), re.S)
    tmp = du_an / "qa" / "_module_check.mjs"
    tmp.parent.mkdir(parents=True, exist_ok=True)
    tmp.write_text(m.group(1), encoding="utf-8")
    if shutil.which("node"):
        c = subprocess.run(["node", "--check", str(tmp)], capture_output=True, text=True)
        tmp.unlink()
        if c.returncode:
            sys.exit("[LOI] Cu phap JS trong index.html:\n" + c.stderr[:600])
    print("[OK] lap xong: cu phap JS dung, index.html san sang cho hyperframes check")


if __name__ == "__main__":
    main()
