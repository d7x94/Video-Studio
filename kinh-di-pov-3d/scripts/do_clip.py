#!/usr/bin/env python3
"""Do mot clip khoi doc va so voi bang chuan 'kinh di goc nhin thu nhat'.
Dung: python3 -I do_clip.py VIDEO [--chuan ../references/chuan-do.json] [--json ra.json]
Can: ffmpeg, opencv-python, numpy. Doc file, khong ghi de.
"""
import argparse, json, os, re, subprocess, sys
import cv2, numpy as np


def loudness(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    s = r[r.rfind("Summary"):]
    g = lambda k: (re.search(k + r":\s+(-?[\d.]+)", s) or [None, None])[1]
    return float(g("I")) if g("I") else None, float(g("LRA")) if g("LRA") else None


def hinh(path):
    cap = cv2.VideoCapture(path)
    fps = cap.get(5) or 30.0
    prev = None; diffs = []; lum = []; flow = []; sub = []
    st = max(1, int(round(fps / 10)))
    i = 0
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        g = cv2.cvtColor(cv2.resize(fr, (144, 256)), cv2.COLOR_BGR2GRAY)
        lum.append(float(g.mean()))
        if prev is not None:
            diffs.append(float(np.abs(g.astype(np.int16) - prev).mean()))
            if i % 3 == 0:
                fl = cv2.calcOpticalFlowFarneback(prev, g, None, .5, 2, 15, 2, 5, 1.1, 0)
                flow.append(float(np.hypot(fl[..., 0], fl[..., 1]).mean()))
        if i % st == 0:
            h, w = fr.shape[:2]
            b = cv2.cvtColor(fr[int(h * .74):int(h * .86), int(w * .08):int(w * .92)], cv2.COLOR_BGR2GRAY)
            sub.append((i / fps, float((b > 225).mean())))
        prev = g; i += 1
    cap.release()
    n = len(lum)
    if n < 2 or not flow:
        sys.exit("Khong doc duoc video hoac video qua ngan: %s" % path)
    dur = n / fps
    d = np.array(diffs); med = float(np.median(d))
    cuts = []
    for k in range(len(d)):
        if d[k] > max(12, 6 * med):
            t = (k + 1) / fps
            if not cuts or t - cuts[-1] > 0.3:
                cuts.append(round(t, 2))
    on = [v > 0.012 for _, v in sub]
    segs = []; s = None
    for k, (t, _) in enumerate(sub):
        if on[k] and s is None:
            s = t
        if (not on[k] or k == len(sub) - 1) and s is not None:
            if t - s >= 0.4:
                segs.append((s, t))
            s = None
    sd = [b - a for a, b in segs]
    return dict(
        dur=round(dur, 1), fps=fps,
        cat_moi_phut=round(len(cuts) / dur * 60, 1),
        do_sang_tb=round(float(np.mean(lum)), 1),
        giay_toi=int(sum(1 for k in range(0, n, int(fps)) if lum[k] < 25)),
        chuyen_dong_tb=round(float(np.mean(flow)), 2),
        phu_de_so_cum=len(segs),
        phu_de_phu_pct=round(100 * sum(sd) / dur, 0) if sd else 0,
        phu_de_cum_tb_s=round(float(np.mean(sd)), 1) if sd else None,
    )


def so(r, chuan):
    out = []
    for k, (lo, hi) in chuan["khoang"].items():
        v = r.get(k)
        if v is None:
            out.append((k, v, "KHONG DO DUOC")); continue
        out.append((k, v, "DAT" if lo <= v <= hi else "LECH (chuan %s..%s)" % (lo, hi)))
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--chuan", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "references", "chuan-do.json"))
    ap.add_argument("--json")
    a = ap.parse_args()
    r = hinh(a.video)
    r["lufs"], r["lra"] = loudness(a.video)
    with open(a.chuan, encoding="utf-8") as f:
        chuan = json.load(f)
    kq = so(r, chuan)
    for k, v, t in kq:
        print(f"{k:22s} {str(v):>8s}  {t}")
    if a.json:
        with open(a.json, "w", encoding="utf-8") as f:
            json.dump(r, f, ensure_ascii=False, indent=1)
    sys.exit(0 if all(t == "DAT" for _, _, t in kq) else 1)
