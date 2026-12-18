#!/usr/bin/env python3
"""anh_nho.py DU_AN [chieu_rong=240]: gop khung qa/snap/frame-*.png thanh MOT anh nho (1 hang x N cot, ghi nhan thoi diem)
de xem truoc voi it token. Dung thay vi doc 3 contact-sheet lon. Ket qua: qa/snap/nho.jpg"""
import glob, os, re, shutil, subprocess, sys
du_an = os.path.abspath(sys.argv[1]); w = int(sys.argv[2]) if len(sys.argv) > 2 else 240
# frame-00-at-1.2s.png: sap theo so de frame-100 khong dung truoc frame-11
fr = sorted(glob.glob(du_an + "/qa/snap/frame-*.png"), key=lambda f: int(os.path.basename(f).split("-")[1]))
if not fr: sys.exit("Chua co khung qa/snap/frame-*.png (chay buoc chup)")
tmp = du_an + "/qa/snap/_nho"; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
for k, f in enumerate(fr):
    t = re.search(r"at-([\d.]+)s", f).group(1)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f, "-vf",
        f"scale={w}:-1,drawtext=text='{t}s':x=4:y=4:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6",
        f"{tmp}/{k:03d}.png"], check=True)
n = len(fr); cols = 7; rows = -(-n // cols)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "1", "-i", f"{tmp}/%03d.png",
    "-vf", f"tile={cols}x{rows}", "-frames:v", "1", "-q:v", "4", du_an + "/qa/snap/nho.jpg"], check=True)
print(du_an + "/qa/snap/nho.jpg", f"({n} khung)")
