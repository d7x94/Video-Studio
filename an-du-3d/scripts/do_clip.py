#!/usr/bin/env python3
"""Do mot video va so voi so do cua clip mau (references/chuan-do.json). Dung: python3 do_clip.py VIDEO.mp4"""
import json, re, subprocess as sp, sys
from pathlib import Path
import cv2, numpy as np
f = sys.argv[1]; C = json.loads((Path(__file__).resolve().parent.parent / "references/chuan-do.json").read_text(encoding="utf-8"))
c = cv2.VideoCapture(f); fps = c.get(5) or 30; n = int(c.get(7)); buoc = max(1, round(fps / 10)); p = pm = None; mv = []; cat = 0; bh = []; i = 0
while True:
    ok, a = c.read()
    if not ok: break
    if i % buoc == 0:
        s = cv2.resize(a, (144, 256) if a.shape[0] > a.shape[1] else (256, 144)); g = cv2.cvtColor(s, cv2.COLOR_BGR2GRAY); h = cv2.cvtColor(s, cv2.COLOR_BGR2HSV); bh.append((h[..., 1].mean() / 255, h[..., 2].mean() / 255))
        if p is not None:
            v = cv2.calcOpticalFlowFarneback(p, g, None, .5, 3, 15, 2, 5, 1.1, 0); mv.append(np.median(np.hypot(v[..., 0], v[..., 1])) / s.shape[0] * 100)
        p = g
    i += 1
sc = sp.run(["ffmpeg", "-hide_banner", "-i", f, "-vf", "select='gt(scene,0.2)',showinfo", "-f", "null", "-"], capture_output=True, text=True).stderr; ds = [float(x) for x in re.findall(r"pts_time:([\d.]+)", sc)]; cat = len([a for a, b in zip(ds, [-9] + ds) if a - b > .12])
e = sp.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; L = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]) if "LUFS" in e else -99
mv = np.array(mv); bh = np.array(bh).mean(0); d = n / fps; kq = {"giay_moi_canh": d / (cat + 1), "may_dung_yen": float((mv < .1).mean()), "chuyen_nhanh": float((mv > 2).mean()), "bao_hoa": bh[0], "do_sang": bh[1], "lufs": L}; loi = 0
for k, v in kq.items(): a, b = C["khoang"][k]; ok = a <= v <= b; loi += not ok; print(("[DAT] " if ok else "[XEM] ") + f"{k}: {v:.2f} (mau {C['mau'][k]}" + (f", mau hai {C['mau2'][k]}" if k in C.get('mau2', {}) else "") + f", khoang {a} den {b})")
sys.exit(0)
