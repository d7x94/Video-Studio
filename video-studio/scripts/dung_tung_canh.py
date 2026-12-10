#!/usr/bin/env python3
"""Phan co hoc cua cach dung tung canh (xem references/dung-tung-canh.md).

Script cua du an chi lo noi dung: ghi canh/<id>/build/ (chep tu build cua new_project.sh roi viet index.html,
co <section id="sc-<id>">). Script nay lo phan con lai.

Dung:
  python3 dung_tung_canh.py tach PROJECT [s03 s07 ...]    # timeline, scenes, audio mot canh roi inject.py
  python3 dung_tung_canh.py can-render PROJECT            # in cac canh phai render (lai)
  python3 dung_tung_canh.py render PROJECT [s03 ...]      # render; khong neu ten thi render cac canh can render

"Can render": chua co renders/canh/<id>.mp4, hoac dau van tay cua canh (moi file trong build/, tru log, cong file loi doc)
khac voi luc render xong. Nho vay doi loi, doi pause_before hay sua hinh deu duoc nhan ra.
"""
import argparse
import hashlib
import json
import math
import os
import shutil
import subprocess
import sys
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
FPS = 30


def doc(path):
    return json.loads(path.read_text(encoding="utf-8"))


def timeline_mot_canh(tl, sid, fps=FPS):
    """Timeline chi co canh sid, bat dau o 0, do dai tron khung."""
    sc = next((s for s in tl["scenes"] if s["id"] == sid), None)
    if sc is None:
        sys.exit(f"Khong co canh {sid} trong timeline.json")
    f0 = round(sc["visual_start"] * fps)
    f1 = round((sc["visual_start"] + sc["visual_duration"]) * fps)
    one = dict(sc)
    one["visual_start"] = 0
    one["visual_duration"] = math.floor((f1 - f0) / fps * 10000) / 10000   # lam tron xuong, khong thua khung
    one["start"] = round(max(0, sc["start"] - f0 / fps), 3)
    out = {k: v for k, v in tl.items() if k not in ("scenes", "total")}
    out.update(total=one["visual_duration"], scenes=[one])
    return out


def van_tay(build):
    h = hashlib.sha256()
    for f in sorted(build.rglob("*")):
        if f.is_file() and f.suffix != ".log":
            h.update(f.relative_to(build).as_posix().encode())
            h.update(f.read_bytes())
    return h.hexdigest()


def van_tay_canh(root):
    """Van tay build/ cong voi file loi doc cua canh: doc lai loi ma do dai khong doi van bi nhan ra."""
    h = hashlib.sha256(van_tay(root / "build").encode())
    tl = root / "timeline.json"
    if tl.exists():
        audio = doc(tl)["scenes"][0].get("audio")
        if audio and (root / audio).is_file():
            h.update((root / audio).read_bytes())
    return h.hexdigest()


def ghi_loi_canh(audio, start, out):
    """voiceover.wav cua mot canh: loi doc cua canh, truoc do la `start` giay im lang."""
    import numpy as np
    import soundfile as sf
    a, sr = sf.read(str(audio), always_2d=False)
    im = np.zeros((int(round(start * sr)),) + a.shape[1:], dtype=a.dtype)
    sf.write(str(out), np.concatenate([im, a]), sr)


def tach(p, ids, tu_tung_tu=True):
    tl = doc(p / "timeline.json")
    scenes = doc(p / "scenes.json")
    for sid in ids:
        root = p / "canh" / sid
        index = root / "build" / "index.html"
        if not index.exists():
            sys.exit(f"Chua co {index}: script cua du an phai dung composition truoc")
        t1 = timeline_mot_canh(tl, sid)
        meta = next(s for s in scenes["scenes"] if s["id"] == sid)
        audio = t1["scenes"][0]["audio"]
        (root / audio).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(p / audio, root / audio)
        (root / "timeline.json").write_text(json.dumps(t1, ensure_ascii=False, indent=1), encoding="utf-8")
        (root / "scenes.json").write_text(json.dumps(dict(scenes, scenes=[meta]), ensure_ascii=False, indent=1),
                                          encoding="utf-8")
        # Composition co speech.js (chibi, line-art, 3D) can canh/<id>/voiceover.wav de inject.py tinh am luong nhep mieng:
        # tao tu loi doc cua canh, chen im lang dung bang "start" cua timeline rieng (numpy + soundfile, khong can ffmpeg)
        ghi_loi_canh(p / audio, t1["scenes"][0]["start"], root / "voiceover.wav")
        cmd = [sys.executable, str(SCRIPTS / "inject.py"), str(root / "timeline.json"), str(index)]
        subprocess.run(cmd + (["--tung-tu"] if tu_tung_tu else []), check=True)


def can_render(p):
    tl = doc(p / "timeline.json")
    ra = []
    for s in tl["scenes"]:
        sid = s["id"]
        root = p / "canh" / sid
        dau = root / "da-render.sha256"
        moi = (p / "renders" / "canh" / f"{sid}.mp4").exists() and dau.exists() and (root / "timeline.json").exists()
        if moi:
            moi = (dau.read_text().strip() == van_tay_canh(root)
                   and doc(root / "timeline.json") == timeline_mot_canh(tl, sid))
        if not moi:
            ra.append(sid)
    return ra


def render(p, ids):
    (p / "renders" / "canh").mkdir(parents=True, exist_ok=True)
    loi = []
    for sid in ids:
        root = p / "canh" / sid
        out = p / "renders" / "canh" / f"{sid}.mp4"
        log = out.with_suffix(".log")
        with log.open("w") as f:
            r = subprocess.run(["bash", str(SCRIPTS / "render.sh"), str(root / "build"), "final", str(out)],
                               stdout=f, stderr=subprocess.STDOUT, env=dict(os.environ, FORCE="1"))
        if r.returncode == 0:
            (root / "da-render.sha256").write_text(van_tay_canh(root))
            print(f"OK {sid}", flush=True)
        else:
            loi.append(sid)
            print(f"LOI {sid} (xem {log})", flush=True)
    return loi


def main():
    ap = argparse.ArgumentParser(description="Tach, tim canh can render va render tung canh")
    ap.add_argument("lenh", choices=["tach", "can-render", "render"])
    ap.add_argument("project")
    ap.add_argument("ids", nargs="*")
    ap.add_argument("--khong-tung-tu", action="store_true", help="phu de theo dong, khong to tung tu")
    a = ap.parse_args()
    p = Path(a.project).resolve()
    tat_ca = [s["id"] for s in doc(p / "timeline.json")["scenes"]]
    if a.lenh == "tach":
        tach(p, a.ids or tat_ca, not a.khong_tung_tu)
    elif a.lenh == "can-render":
        print(" ".join(can_render(p)))
    else:
        ids = a.ids or can_render(p)
        if render(p, ids):
            sys.exit(1)
        print(f"Xong {len(ids)} canh")


if __name__ == "__main__":
    main()
