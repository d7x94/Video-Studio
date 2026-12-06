#!/usr/bin/env python3
"""Tieng dong kinh di tong hop bang code, canh theo tu trong loi doc (moc-tu.json). Tao audio/hieu-ung-kinh-di.wav.
Dung: python3 sfx_kinh_di.py PROJECT [--su-kien FILE.json] [--danh-sach]
Danh sach su kien mac dinh doc tu PROJECT/sfx-kinh-di.json: moi dong [canh, cum tu, loai, luc, dB, pan, dai].
Tat dinh: cung PROJECT va cung su kien thi ra cung mot file. Chua duoc nghe thu bang tai nguoi tren video that."""
import argparse, json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent))
import tieng_dong as TD, moc_tu
SR = TD.SR; TAU = 2*np.pi
def T(n, d): return np.arange(int(d*SR))/SR
def noise(d, lo, hi): return TD.bandpass(rng.standard_normal(int(d*SR)), lo, hi)
def clink(d=0.0): t = T(0, .5); x = sum(a*np.sin(TAU*f*t)*np.exp(-t/tau) for f, a, tau in ((2650, 1, .12), (4100, .5, .07), (6300, .25, .04))); return TD.attack(TD.norm(x), .001)
def slap(d=0.0): t = T(0, .35); x = np.sin(TAU*140*t)*np.exp(-t/.05)+.6*noise(.35, 300, 3000)*np.exp(-t/.02); return TD.norm(x*.8+0.5*clink()[:len(t)].astype(float)*np.exp(-t/.2))
def scrape(d): n = int(d*SR); t = np.arange(n)/SR; env = (.6+.4*np.sin(TAU*9*t+rng.random()*6))*np.minimum(1, t/.08)*np.minimum(1, (d-t)/.15); x = noise(d, 250, 2200)*env+0.4*np.sign(np.sin(TAU*55*t))*env*.3; return TD.norm(x)
def creak(d): n = int(d*SR); t = np.arange(n)/SR; f = 190+120*np.sin(TAU*1.7*t)+60*np.cumsum(rng.standard_normal(n))/np.sqrt(SR)*3; x = np.sin(TAU*np.cumsum(f)/SR)*(1+.7*np.sign(np.sin(TAU*23*t)))*np.minimum(1, t/.2)*np.minimum(1, (d-t)/.3); return TD.norm(x*.7+.4*noise(d, 800, 2500)*np.minimum(1, t/.3)*np.minimum(1, (d-t)/.3))
def breath(d): n = int(d*SR); t = np.arange(n)/SR; env = np.sin(np.pi*np.clip(t/d, 0, 1))**2; return TD.norm(noise(d, 700, 3800)*env)
def scratch(d): n = int(d*SR); t = np.arange(n)/SR; env = np.clip(np.sin(TAU*5*t), 0, 1)**.7*np.minimum(1, (d-t)/.2); return TD.norm(noise(d, 3000, 8000)*env)
def roll(d): n = int(d*SR); t = np.arange(n)/SR; m = 2*np.pi*np.cumsum(5+22*(t/d)**2)/SR; x = (np.sin(TAU*1500*t)+.5*np.sin(TAU*2400*t))*np.abs(np.sin(m))*np.exp(-t/(d*.45))+.3*noise(d, 200, 1200)*np.abs(np.sin(m)); return TD.norm(x)
def buzz(d): n = int(d*SR); t = np.arange(n)/SR; g = (rng.random(int(d*40)+2) > .35).astype(float); env = np.repeat(g, SR//40)[:n]; return TD.norm((np.sign(np.sin(TAU*100*t))*.6+np.sin(TAU*200*t)*.4+.3*noise(d, 2000, 6000))*env)
def bubble(d):
    n = int(d*SR); x = noise(d, 80, 300)*.15
    for _ in range(int(d*9)):
        i = int(rng.random()*(n-4000)); f = 200+300*rng.random(); t = np.arange(3500)/SR; x[i:i+3500] += np.sin(TAU*f*(1+4*t)*t)*np.exp(-t/.02)*.6
    return TD.norm(x)
def whine(d): n = int(d*SR); t = np.arange(n)/SR; return TD.norm(np.sin(TAU*(3100+300*t)*t)*np.minimum(1, t/.5)*np.minimum(1, (d-t)/.4))
def boom(d=0): t = T(0, 2.4); return TD.norm(np.sin(TAU*(42-10*np.minimum(t, .6)/.6)*t)*np.exp(-t/.55)+.3*noise(2.4, 40, 400)*np.exp(-t/.2))
def click(d=0): t = T(0, .05); return TD.norm(noise(.05, 1500, 7000)*np.exp(-t/.008))
def mau_file(ten):
    """mau:<goi>/<ten> -> PROJECT/audio/thu-vien/<goi>/<ten>.ogg"""
    goi, _, con = ten.partition("/")
    return P/"audio/thu-vien"/goi/(con+".ogg")
def mau(ten):
    """tieng that tu thu vien CC0: loai ghi la mau:<goi>/<ten> (tai bang lay_am_thanh.py); dai khong dung"""
    import soundfile as sf
    x, sr = sf.read(mau_file(ten), always_2d=True)
    x = x.mean(1)
    if sr != SR: x = np.interp(np.arange(int(len(x)*SR/sr))/SR, np.arange(len(x))/sr, x)
    return TD.norm(x)
def steps(d): return TD.s_buoc_chan(rng, d)
def heart(d): return TD.s_tim_dap(rng, d)
def wind(d): n = int(d*SR); t = np.arange(n)/SR; env = .55+.45*np.sin(TAU*.11*t+1)*np.sin(TAU*.047*t+2); return noise(d, 150, 700)*env*np.minimum(1, t/4)
SND = dict(clink=clink, slap=slap, scrape=scrape, creak=creak, breath=breath, scratch=scratch, roll=roll, buzz=buzz, bubble=bubble, whine=whine, boom=boom, click=click, steps=steps, heart=heart)
ap = argparse.ArgumentParser(); ap.add_argument("project", nargs="?"); ap.add_argument("--su-kien"); ap.add_argument("--danh-sach", action="store_true")
a = ap.parse_args()
if a.danh_sach:
    for k in SND: print(k)
    print("mau:<goi>/<ten>  (tieng that CC0, xem: python3 lay_am_thanh.py --danh-sach)")
    sys.exit(0)
if not a.project: ap.error("can PROJECT")
P = Path(a.project).resolve(); rng = np.random.default_rng(7)
total = json.loads((P/"timeline.json").read_text())["total"]
moc = moc_tu.load_or_build(P)
EV = json.loads(Path(a.su_kien or P/"sfx-kinh-di.json").read_text(encoding="utf-8"))
bad = [e for e in EV if e[2] not in SND and not e[2].startswith("mau:")]
if bad: sys.exit("[LOI] loai khong co: " + ", ".join(sorted({e[2] for e in bad})))
CAT = Path(__file__).resolve().parent.parent/"assets/am-thanh/am-thanh-cc0.json"
TEN_MAU = {f["goi"]+"/"+f["path"][:-4] for f in json.loads(CAT.read_text(encoding="utf-8"))["files"]}
MAU = sorted({e[2][4:] for e in EV if e[2].startswith("mau:")})
sai = [t for t in MAU if t not in TEN_MAU]
if sai: sys.exit("[LOI] mau khong co trong danh muc (dang mau:<goi>/<ten>): " + ", ".join(sai))
thieu = [t for t in MAU if not mau_file(t).exists()]
if thieu: sys.exit("[LOI] chua tai mau, chay truoc: python3 lay_am_thanh.py " + str(P) + "".join(" --ten " + t for t in thieu))
if MAU:
    try: import soundfile  # noqa: F401
    except ImportError: sys.exit("[LOI] thieu thu vien soundfile: pip install --break-system-packages soundfile")
buf = np.zeros((2, int((total+1)*SR))); log = []
def put(sig, at, db, pan):
    TD.place(buf, sig.astype(float), at, db, pan)
w = wind(total+.5); put(w, 0, -26, 0)
for k in range(int(total/9)):  # tieng cot ket / goi gio thinh thoang
    t0 = 5+k*9+rng.random()*4
    if t0 < total-3 and not (136 < t0): put(creak(.7+rng.random()), t0, -30, rng.uniform(-.8, .8))
for sid, phrase, k, luc, db, pan, dai in EV:
    sc = next(x for x in moc["scenes"] if x["id"] == sid); t = moc_tu.find({"scenes": [sc]}, phrase)
    if t is None: print("[LOI] khong thay", sid, phrase); continue
    put(mau(k[4:]) if k.startswith("mau:") else SND[k](dai), t+luc, db, pan); log.append(f"{t+luc:6.2f}s {sid} {k}")
buf /= max(1, np.max(np.abs(buf))*1.02)
TD.write_wav(P/"audio/hieu-ung-kinh-di.wav", buf)
print("\n".join(log)); print("Xong", len(log), "su kien")
