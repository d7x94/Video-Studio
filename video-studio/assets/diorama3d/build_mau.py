#!/usr/bin/env python3
"""Dung canh/<id>/build cho tung canh (chi kho doc). Sua mot canh: sua PROJECT/canh_src/<id>.js roi
   python3 build_mau.py PROJECT <id> ; python3 $STUDIO_SKILL/scripts/dung_tung_canh.py render PROJECT <id> ; ghep lai."""
import json, os, shutil, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
# Dung:  python3 build_mau.py PROJECT [s01 s02 ...]   (can new_project.sh PROJECT portrait dio truoc)
# Ma tung canh: PROJECT/canh_src/<id>.js (mau: vi-du/canh-mau.md). Sua canh nao thi chay lai voi id do roi render canh do.
P = Path(sys.argv[1]).resolve()
sys.argv = [sys.argv[0]] + sys.argv[2:]
SKILL = Path(os.environ["STUDIO_SKILL"])
T = P / "canh_src"
LIB = P / "build" / "portrait"
tl = json.loads((P / "timeline.json").read_text())
sc = {s["id"]: s for s in json.loads((P / "scenes.json").read_text())["scenes"]}
tls = {s["id"]: s for s in tl["scenes"]}
if not (LIB / "world.js").exists():
    sys.exit(f"[LOI] Chua co {LIB}/world.js. Chay truoc: bash $STUDIO_SKILL/scripts/new_project.sh {P} portrait dio")
BASE = {"3d": LIB, "chibi": LIB, "venet": LIB, "tomanh": LIB}
# truong "kieu" cua tung canh trong scenes.json: 3d (hoac ve-tay, ten cu), chibi, ve-net (hoac venet), to-manh (hoac tomanh: 3D hoat hinh
# to manh, to_manh.js, khong co khung tieu de va khong co ban tay; xem references/mot-boi-canh-mot-ngay.md)
KIEU = {"3d": "3d", "ve-tay": "3d", "chibi": "chibi", "ve-net": "venet", "venet": "venet", "to-manh": "tomanh", "tomanh": "tomanh"}

HEAD = """<!doctype html>
<html lang="vi" data-resolution="portrait"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<link rel="stylesheet" href="fonts/400.css" /><link rel="stylesheet" href="fonts/600.css" /><link rel="stylesheet" href="fonts/800.css" />
<script src="gsap.min.js"></script>
<script type="importmap">{ "imports": { "three": "./three.module.js" } }</script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#f6ecd8}
#root{position:relative;width:100%;height:100%;font-family:"Be Vietnam Pro",sans-serif;color:#1d3557}
.clip{position:absolute;inset:0}
.layer{position:absolute;inset:0;width:1080px;height:1920px}
#fx{z-index:8;pointer-events:none}
.scene{z-index:10;pointer-events:none;display:flex;justify-content:center;align-items:flex-start;padding-top:190px}
.scene .title{font-weight:800;font-size:64px;line-height:1.15;text-align:center;background:#fffaf0;padding:14px 34px 18px;border-radius:24px;box-shadow:0 9px 0 #1d3557;max-width:920px;text-wrap:balance}
.bub{position:absolute;background:#fff;border:7px solid #2a2320;border-radius:46px;padding:22px 30px 26px;text-align:center;font-weight:800;line-height:1.15;color:#2a2320;text-wrap:balance;box-shadow:0 10px 0 rgba(0,0,0,.2);opacity:0}
.bub b{color:#e0332b}
.bub.down::after,.bub.up::after{content:"";position:absolute;left:calc(50% - 26px + var(--tx));width:52px;height:52px;background:#fff;border:solid #2a2320}
.bub.down::after{bottom:-33px;border-width:0 7px 7px 0;transform:rotate(45deg)}
.bub.up::after{top:-33px;border-width:7px 0 0 7px;transform:rotate(45deg)}
.cap{display:flex;align-items:flex-end;justify-content:center;padding:0 60px 380px;z-index:50;pointer-events:none}
.cap span{font-weight:800;font-size:66px;text-align:center;color:#fff;-webkit-text-stroke:12px #111;paint-order:stroke fill}
__CSS__
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="1" data-width="1080" data-height="1920">
"""
TAIL_HTML = """<div id="fx" class="layer"></div>
<!-- SCENES:BEGIN -->
<section id="sc-__ID__" class="clip scene" data-start="0" data-duration="1"><div class="title">__TITLE__</div></section>
<!-- SCENES:END -->
<!-- AUDIO:BEGIN -->
<!-- AUDIO:END -->
<!-- CAPTIONS:BEGIN -->
<!-- CAPTIONS:END -->
</div>
"""
JS_HEAD = """import * as THREE from "three";
import * as D from "./world.js";
import * as S from "./shell.js";
const DUR=Number(document.getElementById("root").dataset.duration);
// TIMES:BEGIN
const T={};
// TIMES:END
"""

def page(kieu, sid, body):
    css = ""
    if kieu == "3d":
        layers = '<canvas id="c" class="layer" width="1080" height="1920"></canvas>\n<canvas id="veil" class="layer" width="1080" height="1920" style="z-index:5"></canvas>\n<canvas id="hand" class="layer" width="1080" height="1920" style="z-index:6"></canvas>\n'
        pre = ""
        js = JS_HEAD + 'const st=D.stage(document.getElementById("c"));const {scene,camera}=st;\n' + body
    elif kieu == "tomanh":
        css = ".scene{display:none}"
        layers = '<canvas id="c" class="layer" width="1080" height="1920"></canvas>\n'
        pre = ""
        js = JS_HEAD + 'import * as TM from "./to_manh.js";\nconst st=TM.stage(document.getElementById("c"));const {scene,camera}=st;\n' + body
    elif kieu == "chibi":
        layers = ('<canvas id="c" class="layer" width="1080" height="1920"></canvas>\n<svg id="under" class="layer"></svg>\n'
                  '<svg id="cb" class="layer" xmlns="http://www.w3.org/2000/svg"></svg>\n<svg id="over" class="layer" style="z-index:7"></svg>\n')
        pre = '<script src="speech.js"></script>\n<script src="tinh-cach.js"></script>\n'
        js = JS_HEAD + 'import * as CB from "./chibi.js";\nimport * as K from "./chibi_kit.js";\nconst st=D.stage(document.getElementById("c"));const {scene,camera}=st;\n' + body
    else:
        css = '#paper{background:radial-gradient(ellipse at 50% 45%,#fbf7ee 50%,#e6dcc2 130%)}\n.scene{justify-content:center}'
        layers = ('<div id="paper" class="layer"></div>\n<svg id="v" class="layer" xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"></svg>\n'
                  '<canvas id="hand" class="layer" width="1080" height="1920" style="z-index:6"></canvas>\n')
        pre = ""
        js = JS_HEAD + 'import * as VN from "./venet.js";\nimport * as K from "./venet_kit.js";\nconst V=VN.createStage(document.getElementById("v"),{width:1080,height:1920,duration:DUR});\n' + body
    title = (sc[sid].get("on_screen") or {}).get("title", "")
    if not title.strip():   # khong co tieu de (kieu hoat hinh ke chuyen lien mach): an khung tieu de
        css += "\n.scene .title{display:none}"
    h = HEAD.replace("__CSS__", css) + layers + TAIL_HTML.replace("__ID__", sid).replace("__TITLE__", title)
    return h + pre + '<script type="module">\n' + js + '\nwindow.__timelines=window.__timelines||{};\nwindow.__timelines["main"]=window.__timelines["main"];\n</script>\n</body></html>\n'

def voice(sid):
    """voiceover.wav rieng cua canh (de chibi nhep mieng)."""
    s = tls[sid]
    a, sr = sf.read(str(P / s["audio"]))
    off = max(0, s["start"] - round(s["visual_start"] * 30) / 30)
    n = int(s["visual_duration"] * sr)
    out = np.zeros((n,) + a.shape[1:])
    i = int(off * sr); m = min(len(a), n - i)
    out[i:i + m] = a[:m]
    sf.write(str(P / "canh" / sid / "voiceover.wav"), out, sr)

def build(sid):
    k = sc[sid].get("kieu")
    if k not in KIEU:
        sys.exit(f"[LOI] Canh {sid}: truong kieu trong scenes.json la {k!r}; chi nhan {', '.join(KIEU)}")
    kieu = KIEU[k]
    d = P / "canh" / sid / "build"
    if d.exists():
        shutil.rmtree(d)
    shutil.copytree(BASE[kieu], d, ignore=shutil.ignore_patterns("snaps", "audio", "index.html", "*.log", ".hyperframes"))
    (d / "index.html").write_text(page(kieu, sid, (T / f"{sid}.js").read_text()), encoding="utf-8")
    voice(sid)
    env = [sys.executable, str(SKILL / "scripts/dung_tung_canh.py"), "tach", str(P), sid, "--khong-tung-tu"]
    subprocess.run(env, check=True, stdout=subprocess.DEVNULL)
    root = P / "canh" / sid
    subprocess.run([sys.executable, str(SKILL / "scripts/inject.py"), str(root / "timeline.json"), str(d / "index.html"), "--cum-ngan"], check=True, stdout=subprocess.DEVNULL)
    print("dung", sid, kieu, flush=True)

ids = sys.argv[1:] or [s for s in tls if (T / f"{s}.js").exists()]
for i in ids:
    (P / "canh" / i).mkdir(parents=True, exist_ok=True)
    build(i)
