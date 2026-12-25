#!/usr/bin/env python3
"""Nhac nen kinh di tu tong hop bang code (khong dung file nhac nao cua nguoi khac).
Dung: python3 nhac_kinh_di.py PROJECT [--muc -9] [--seed N] [--diem s12:rise,s13:hit,...] [--chi-tao]
Lop nhac: drone tram lech am (nua cung + tritone), LFO cham, tieng tim dap tang dan, ma sat kim loai,
cum cao chot (shepard-like) tang dan theo thang leo, hop nhac lech tong thua thua, riser va hit o cac canh chi dinh,
cat ngat ro (im lang) truoc canh chot. Mac dinh diem nhan lay theo nhip trong scenes.json (nhip 5 = leo thang, 6 = cu lat, 8 = chot).
"""
import argparse, json, os, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
SK = Path(sys.argv[0]).resolve()
sys.path.insert(0, str(Path(__file__).resolve().parent))
import nhac_nen as NN
SR = NN.SR

def sine(f, n, ph=0): return np.sin(2*np.pi*f*np.arange(n)/SR + ph)

def build(P, total, seed, diem):
    rng = np.random.default_rng(seed); n = int(total*SR); t = np.arange(n)/SR
    buf = np.zeros((2, n))
    tl = {s["id"]: s for s in json.loads((P/"timeline.json").read_text())["scenes"]}
    sc = json.loads((P/"scenes.json").read_text())["scenes"]
    start = {s["id"]: tl[s["id"]]["visual_start"] for s in sc}
    nhip = {s["id"]: s.get("nhip", 0) for s in sc}
    t5 = min(start[i] for i in start if nhip[i] == 5); t6 = min(start[i] for i in start if nhip[i] == 6)
    t8 = min(start[i] for i in start if nhip[i] == 8)
    prog = np.clip((t-t5)/(t6-t5), 0, 1)           # 0 -> 1 trong thang leo
    # 1) drone: D1 + nua cung lech (Eb) + tritone (Ab), do tram rung cham
    drone = 0
    for f, g in ((36.7, 1.0), (38.9, 0.55), (55.0, 0.35), (51.9, 0.3), (73.4, 0.25)):
        lfo = 1 + 0.35*np.sin(2*np.pi*(0.07+0.03*rng.random())*t + rng.random()*6)
        drone = drone + g*lfo*np.sin(2*np.pi*f*t + 0.6*np.sin(2*np.pi*0.11*t))
    drone *= (0.55 + 0.45*prog) * np.minimum(1, t/4)
    # 2) cum cao ma quai tang dan: nhieu sine gan nhau trong 1200-2400Hz, tu mo dan theo thang leo
    high = 0
    for k in range(6):
        f0 = 1100 + k*137*(1 + 0.05*rng.random())
        glide = f0*(1 + 0.06*prog*(k % 2*2-1))
        high = high + np.sin(2*np.pi*np.cumsum(glide)/SR)*(0.5+0.5*np.sin(2*np.pi*(0.13+0.05*k)*t))
    high *= 0.045*np.clip((prog-0.15)/0.85, 0, 1)**1.6
    # 3) tim dap: 2 nhip thinh thich, nhanh dan trong thang leo
    heart = np.zeros(n); tt = 0.0
    while tt < total-0.5:
        bpm = 52 + 44*float(np.interp(tt, [t5, t6], [0, 1], left=0, right=1))
        for off, g in ((0, 1.0), (0.18, 0.65)):
            i0 = int((tt+off)*SR); m = min(int(0.28*SR), n-i0)
            if m > 0: heart[i0:i0+m] += g*np.sin(2*np.pi*(52-40*np.arange(m)/SR/0.28*0.5)*np.arange(m)/SR)*np.exp(-np.arange(m)/SR*14)
        tt += 60/bpm
    heart *= (0.0 + 0.9*np.clip((t-t5+6)/10, 0, 1))
    # 4) hop nhac lech tong, thua, hat thinh thoang trong phan dau va cau chot
    box = np.zeros(n)
    notes = [62, 63, 66, 65, 62, 68, 66, 63]   # thang lech, khong hoa am
    tt = 3.0; k = 0
    while tt < total-2:
        if tt < t5 or tt > t8:
            f = NN.hz(notes[k % 8]+12)*(1+0.012*rng.standard_normal()); i0 = int(tt*SR); m = min(int(2.2*SR), n-i0)
            x = np.arange(m)/SR; box[i0:i0+m] += 0.05*(sine(f, m)+0.4*sine(f*2.76, m))*np.exp(-x*2.2)
            k += 1
        tt += 1.1 + 0.6*rng.random() + (0.6 if tt < t5 else 0)
    # 5) ma sat / tieng ho rit ngau nhien (noise loc)
    scr = np.zeros(n)
    for _ in range(int(total/9)):
        i0 = int(rng.random()*(n-SR*2)); m = int(SR*(0.6+1.2*rng.random())); x = np.arange(m)/m
        nz = rng.standard_normal(m); f = 2500 + 1800*rng.random()
        sc_ = nz*np.sin(2*np.pi*f*np.arange(m)/SR)*np.sin(np.pi*x)**2
        scr[i0:i0+m] += 0.03*sc_
    L = drone*0.16 + high + heart*0.5 + box + scr
    R = drone*0.16 + high*0.9 + heart*0.5 + np.roll(box, 900) + np.roll(scr, 1500)
    buf = np.vstack([L, R])
    # 6) diem nhan theo canh: riser (tang) va hit (dap + vang)
    def riser(a, b, g=0.5):
        i0, i1 = int(a*SR), int(b*SR); m = i1-i0; x = np.arange(m)/m
        nz = rng.standard_normal(m)*x**2.2; f = 300+3200*x**2
        s = np.sin(2*np.pi*np.cumsum(f)/SR)*x**2.5*0.6 + nz*0.35
        buf[:, i0:i1] += g*0.35*np.vstack([s, s*0.92])
    def hit(a, g=0.8):
        i0 = int(a*SR); m = min(int(2.6*SR), n-i0); x = np.arange(m)/SR
        s = np.sin(2*np.pi*(48-20*np.minimum(x, 0.4)/0.4)*x)*np.exp(-x*3.2) + 0.5*rng.standard_normal(m)*np.exp(-x*9)
        s += 0.25*np.sin(2*np.pi*1750*x)*np.exp(-x*5)*(1+0.3*np.sin(2*np.pi*7*x))
        buf[:, i0:i0+m] += g*0.5*np.vstack([s, s])
    for sid, kind in diem:
        if sid not in start:
            print(f"[CANH BAO] --diem: khong co canh {sid} trong scenes.json, bo qua"); continue
        a = start[sid]
        if kind == "rise": riser(max(0, a-2.2), a); 
        elif kind == "hit": hit(a)
        elif kind == "hit0": hit(a-0.05, 0.6)
    # 7) cat ngat: chim vao im lang ngay truoc canh chot, roi chi con drone mo
    cuoi = sc[-1]["id"]   # canh chot = canh cuoi trong scenes.json
    cut0 = start[cuoi]-0.5; i0 = int(cut0*SR)
    fade = np.ones(n); fade[i0:i0+int(0.25*SR)] = np.linspace(1, 0.04, int(0.25*SR)); fade[i0+int(0.25*SR):] = 0.04
    quiet = fade.copy(); quiet[int((start[cuoi]+0.6)*SR):] = np.linspace(0.04, 0.5, n-int((start[cuoi]+0.6)*SR))**1.0
    buf *= quiet
    z = np.zeros_like(buf); zi = int((start[cuoi]+0.6)*SR)
    d2 = 0.12*(sine(36.7, n-zi)+0.7*sine(38.9, n-zi)) * np.minimum(1, np.arange(n-zi)/SR/2.0)
    z[:, zi:] = d2; buf += z
    buf = NN.reverb(buf, rng, 2.8, 0.30)
    buf *= np.minimum(1, (total-t)/2.5)
    buf /= np.max(np.abs(buf))*1.05
    return buf

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("project"); ap.add_argument("--muc", type=float, default=-9.0)
    ap.add_argument("--seed", type=int, default=13); ap.add_argument("--chi-tao", action="store_true"); ap.add_argument("--chi-tong-hop", action="store_true", help="ghi audio/nhac-nen.tong-hop.wav (lop nhan) de dung voi mix_kinh_di.py; khong ghep")
    ap.add_argument("--diem", default=None, help="vd s12:rise,s13:hit,s20:hit0; bo trong thi lay theo nhip (5 = rise, 6 = hit, canh cuoi = hit0)")
    a = ap.parse_args(); P = Path(a.project).resolve(); total = json.loads((P/"timeline.json").read_text())["total"]
    if a.diem is None:
        sc = json.loads((P/"scenes.json").read_text())["scenes"]
        first = lambda k: next((s["id"] for s in sc if s.get("nhip") == k), None)
        diem = [[i, k] for i, k in ((first(5), "rise"), (first(6), "hit"), (sc[-1]["id"], "hit0")) if i]
    else:
        diem = [d.split(":") for d in a.diem.split(",") if d]
    m = build(P, float(total)+0.2, a.seed, diem)
    w = P/("audio/nhac-nen.tong-hop.wav" if a.chi_tong_hop else "audio/nhac-nen.wav"); sf.write(w, m.T, SR)
    if not a.chi_tong_hop:
        json.dump({"kieu": "kinh-di", "seed": a.seed, "muc_db": a.muc, "giay": round(float(total), 2)}, open(P/"audio/nhac-nen.json", "w"))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(w), "-b:a", "160k", str(w.with_suffix(".mp3"))], check=True)
    print("Da tao", w)
    if a.chi_tao or a.chi_tong_hop: return
    fx = [f for f in (P/"audio/hieu-ung.wav", P/"audio/tieng-dong.wav") if f.exists()]
    v = P/"renders/final_portrait.mp4"; raw = v.with_name(v.stem+".khong-nhac.mp4"); tmp = v.with_name(v.stem+".tmp.mp4")
    NN.mix(raw, w, tmp, a.muc, fx, ()); tmp.replace(v)
    os.utime(v, (raw.stat().st_atime, raw.stat().st_mtime))   # giu gio ban render, nhu nhac_nen.py
    print("Da ghep:", v)
if __name__ == "__main__": main()
