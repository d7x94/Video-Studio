#!/usr/bin/env python3
"""Lap mot bai nhac nen cua nguoi dung cho vua do dai video: noi vong bang crossfade, vao dan, ra dan,
tang am o cac doan cao trao, im lang truoc canh chot. Ghi audio/nhac-nen.wav (+ nhac-nen.json) de dung voi
mix_kinh_di.py hoac nhac_nen.py. Nhac phai do nguoi dung cung cap va chiu trach nhiem ban quyen (ghi vao credits).

Dung: nhac_lap_nguoi_dung.py PROJECT NHAC.mp3 [--xfade 4] [--vao 1.5] [--ra 2.5]
        [--cao-trao s11:s23 --db-cao 3] [--im-truoc s32] [--db-im -28]
  --xfade     giay giao nhau khi noi vong (bai ngan hon video); toi da 1/4 do dai bai
  --cao-trao  tu dau canh A den het canh B nhac to hon --db-cao dB, len va xuong dan 0,8 giay; lap duoc nhieu lan
  --im-truoc  canh chot: nhac tat dan (0,25 giay) tu 0,5 giay truoc canh do va xuong --db-im
Moc canh lay tu timeline.json (visual_start, start + duration).
"""
import argparse, json, subprocess, sys
from pathlib import Path
import numpy as np
SR = 48000

def tai(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    if r.returncode or not r.stdout:
        sys.exit(f"[LOI] ffmpeg khong doc duoc {f}: {r.stderr.decode(errors='replace')[-200:]}")
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).T.astype(float)

def noi_vong(x, n, xf):
    """Noi x lap lai cho du n mau, moi moi noi la crossfade cong suat deu xf mau."""
    L = x.shape[1]
    if L >= n:
        return x[:, :n].copy()
    xf = max(1, min(xf, L // 4))
    t = np.linspace(0, 1, xf)
    ra, vao = np.cos(t*np.pi/2), np.sin(t*np.pi/2)
    out = x.copy()
    while out.shape[1] < n:
        out[:, -xf:] = out[:, -xf:]*ra + x[:, :xf]*vao
        out = np.concatenate([out, x[:, xf:]], axis=1)
    return out[:, :n]

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project"); ap.add_argument("nhac")
    ap.add_argument("--xfade", type=float, default=4.0); ap.add_argument("--vao", type=float, default=1.5); ap.add_argument("--ra", type=float, default=2.5)
    ap.add_argument("--cao-trao", action="append", default=[], metavar="A:B"); ap.add_argument("--db-cao", type=float, default=3.0)
    ap.add_argument("--im-truoc", default=None); ap.add_argument("--db-im", type=float, default=-28.0)
    a = ap.parse_args(); P = Path(a.project)
    tl = json.loads((P/"timeline.json").read_text()); total = float(tl["total"]) + 0.2
    mo = {s["id"]: s for s in tl["scenes"]}
    def dau(i):
        if i not in mo: sys.exit(f"[LOI] Khong co canh {i} trong timeline.json")
        return float(mo[i].get("visual_start", mo[i]["start"]))
    def cuoi(i):
        if i not in mo: sys.exit(f"[LOI] Khong co canh {i} trong timeline.json")
        return float(mo[i]["start"]) + float(mo[i]["duration"])
    n = int(total*SR); t = np.arange(n)/SR
    nhac = tai(a.nhac)
    if nhac.shape[1] < SR:
        sys.exit("[LOI] Bai nhac ngan hon 1 giay")
    out = noi_vong(nhac, n, int(a.xfade*SR))
    env = np.minimum(1, t/max(a.vao, 1e-3))*np.minimum(1, (total-t)/max(a.ra, 1e-3))
    g = np.ones(n)
    for kk in a.cao_trao:
        try: A, B = kk.split(":")
        except ValueError: sys.exit(f"[LOI] --cao-trao can dang A:B (vd s11:s23), nhan duoc {kk!r}")
        t0, t1 = dau(A), cuoi(B)
        if t1 <= t0: sys.exit(f"[LOI] --cao-trao {kk}: canh {B} ket thuc truoc khi canh {A} bat dau")
        r = 0.8
        w = np.clip((t-(t0-r))/r, 0, 1)*np.clip(((t1+r)-t)/r, 0, 1)
        g *= 10**(a.db_cao*w/20)
    out = out*env*g
    if a.im_truoc:
        c = dau(a.im_truoc)-0.5; lo = 10**(a.db_im/20)
        v = np.ones(n); i0 = max(0, int(c*SR)); d = int(0.25*SR)
        v[i0:i0+d] = np.linspace(1, lo, len(v[i0:i0+d])); v[i0+d:] = lo
        out = out*v
    pk = float(np.max(np.abs(out)))
    if pk <= 0: sys.exit("[LOI] Nhac nen im lang")
    out = out/(pk*1.05)
    import soundfile as sf
    (P/"audio").mkdir(exist_ok=True)
    sf.write(P/"audio/nhac-nen.wav", out.T, SR)
    json.dump({"kieu": "nguoi-dung", "nguon": Path(a.nhac).name, "giay": round(total, 2), "xfade": a.xfade, "cao_trao": a.cao_trao, "im_truoc": a.im_truoc}, open(P/"audio/nhac-nen.json", "w"), ensure_ascii=False)
    print(f"Da lap {Path(a.nhac).name} ({nhac.shape[1]/SR:.1f}s) thanh {total:.1f}s: audio/nhac-nen.wav; cao trao {a.cao_trao or 'khong'}, im truoc {a.im_truoc or 'khong'}")

if __name__ == "__main__":
    main()
