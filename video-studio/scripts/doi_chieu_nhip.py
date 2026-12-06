#!/usr/bin/env python3
"""Doi chieu so nhip trong mot file tieng dong (tieng go cua, tieng buoc, tieng tim dap...) voi so nhip tren hinh.
File tieng thuong dai hon hoac nhieu nhip hon hinh (vd mp3 cua nguoi dung co 5 tieng go, hinh chi co 3 nhip "COC").
Dung: doi_chieu_nhip.py FILE_TIENG --so-nhip 3 [--nhip-hinh 17.05,17.6,18.15 --bat-dau 17.05] [--nguong 0.25] [--cach 0.15]
  --so-nhip    so nhip tren hinh (bat buoc neu khong co --nhip-hinh)
  --nhip-hinh  giay cua tung nhip tren hinh (dong ho video); co thi kiem them tung nhip co tieng khop trong --sai-so
  --bat-dau    giay tren video ma file tieng bat dau phat (mac dinh 0); dung de doi nhip trong file ra giay video
  --nguong     dinh duoc tinh la nhip khi cao hon ti le nay cua dinh lon nhat (mac dinh 0,25)
  --cach       khoang cach nho nhat giua hai nhip (giay, mac dinh 0,15)
Thoat ma 1 khi so nhip lech hoac co nhip hinh khong co tieng. In ra moc tung nhip de cat lai (ffmpeg -ss/-t).
Chi dung numpy; khong thay the viec nghe.
"""
import argparse, subprocess, sys
import numpy as np
SR = 16000

def tai(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    if r.returncode or not r.stdout:
        sys.exit(f"[LOI] ffmpeg khong doc duoc {f}: {r.stderr.decode(errors='replace')[-200:]}")
    return np.frombuffer(r.stdout, np.float32).astype(float)

def tim_nhip(x, nguong=0.25, cach=0.15):
    """Tra ve danh sach giay bat dau (onset) cua tung nhip: dinh cua duong bao nang luong, lui ve luc bat dau tang."""
    w = int(0.01*SR)
    e = np.sqrt(np.convolve(x**2, np.ones(w)/w, mode="same"))
    e = np.convolve(e, np.ones(3)/3, mode="same")
    if e.max() <= 1e-6:
        return []
    ng = nguong*e.max(); gap = int(cach*SR)
    cand = [i for i in range(1, len(e)-1) if e[i] >= ng and e[i] >= e[i-1] and e[i] > e[i+1]]
    dinh = []
    for i in cand:  # giu dinh cao nhat trong moi cua so 'cach'
        if dinh and i-dinh[-1] < gap:
            if e[i] > e[dinh[-1]]: dinh[-1] = i
        else:
            dinh.append(i)
    out = []
    for i in dinh:
        j = i
        while j > 0 and e[j] > 0.2*e[i] and i-j < int(0.25*SR): j -= 1
        out.append(j/SR)
    return out

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("tieng"); ap.add_argument("--so-nhip", type=int); ap.add_argument("--nhip-hinh", default="")
    ap.add_argument("--bat-dau", type=float, default=0.0); ap.add_argument("--sai-so", type=float, default=0.15)
    ap.add_argument("--nguong", type=float, default=0.25); ap.add_argument("--cach", type=float, default=0.15)
    a = ap.parse_args()
    hinh = [float(v) for v in a.nhip_hinh.split(",") if v.strip()]
    if a.so_nhip is None and not hinh:
        sys.exit("[LOI] Can --so-nhip hoac --nhip-hinh")
    ky_vong = a.so_nhip if a.so_nhip is not None else len(hinh)
    if hinh and a.so_nhip is not None and len(hinh) != a.so_nhip:
        sys.exit(f"[LOI] --so-nhip {a.so_nhip} khac so moc trong --nhip-hinh ({len(hinh)})")
    nhip = tim_nhip(tai(a.tieng), a.nguong, a.cach)
    giay = [a.bat_dau+t for t in nhip]
    print(f"Tieng: {len(nhip)} nhip; hinh: {ky_vong} nhip.")
    for k, t in enumerate(nhip, 1):
        print(f"  tieng {k}: {t:.3f}s trong file, {giay[k-1]:.3f}s tren video")
    loi = 0
    if len(nhip) != ky_vong:
        loi = 1
        print(f"[LECH] File co {len(nhip)} nhip, hinh co {ky_vong}. " + ("Cat bot nhip thua (giu nhip khop hinh) roi dat lai." if len(nhip) > ky_vong else "Thieu tieng cho nhip hinh: them nhip hay doi nguong/--cach."))
    for h in hinh:
        gan = min((abs(h-g) for g in giay), default=None)
        if gan is None or gan > a.sai_so:
            loi = 1
            print(f"[LECH] Nhip hinh {h:.3f}s khong co tieng trong {a.sai_so}s" + ("" if gan is None else f" (gan nhat lech {gan:.3f}s)"))
    print("KET QUA: " + ("KHOP" if not loi else "LECH"))
    sys.exit(loi)

if __name__ == "__main__":
    main()
