#!/usr/bin/env python3
"""Ghep 2 bai nhac co san thanh mot nen: soundscape (deu) lam nen suot, bai dong (cao trao) canh cho
cao trao nhac trung voi nhip kich ban. Dung: nhac_ghep_2bai.py PROJECT SOUNDSCAPE.mp3 DONG.mp3 --lech-dong 5 --im-truoc s33"""
import argparse, json, subprocess, sys
from pathlib import Path
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument("project"); ap.add_argument("deu"); ap.add_argument("dong")
ap.add_argument("--lech-dong", type=float, default=5.0, help="giay tren video ma bai dong bat dau (bat dau tu 0 cua bai)")
ap.add_argument("--im-truoc", default="s33"); ap.add_argument("--db-deu", type=float, default=-7); ap.add_argument("--db-dong", type=float, default=-5)
a = ap.parse_args(); P = Path(a.project); SR = 48000
tl = json.loads((P/"timeline.json").read_text()); total = tl["total"]+0.2
cut = next(s["visual_start"] for s in tl["scenes"] if s["id"] == a.im_truoc)-0.5
def load(f):
    r = subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).T.astype(float)
n = int(total*SR); t = np.arange(n)/SR; out = np.zeros((2, n))
d = load(a.deu)[:, :n]; out[:, :d.shape[1]] += d*10**(a.db_deu/20)*np.minimum(1, t[:d.shape[1]]/1.5)
b = load(a.dong); off = int(a.lech_dong*SR); m = min(b.shape[1], n-off); g = np.ones(m)/1.0
tb = np.arange(m)/SR; env = np.minimum(1, tb/10)*np.minimum(1, ((cut-a.lech_dong)-tb)/1.5).clip(0, 1)
out[:, off:off+m] += b[:, :m]*10**(a.db_dong/20)*env
# im lang truoc canh chot
vol = np.ones(n); i0 = int(cut*SR); vol[i0:] = 0.12; vol[i0-int(0.5*SR):i0] = np.linspace(1, 0.12, int(0.5*SR))
out *= vol; out *= np.minimum(1, (total-t)/2.5)
pk = np.max(np.abs(out)); out /= max(1, pk*1.05)
import soundfile as sf; sf.write(P/"audio/nhac-nen.wav", out.T, SR); print("Da ghep nhac, dinh", round(pk, 2))
