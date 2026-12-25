#!/usr/bin/env python3
"""Ghep am thanh kinh di: giong tram + vang + lop thi tham, nhac nen to hon, ep nhe theo loi doc.
Dung: python3 mix_kinh_di.py PROJECT [--nhac-db -3] [--tonghop-db -9] [--giong-db -3]"""
import argparse, os, subprocess
from pathlib import Path
ap = argparse.ArgumentParser(); ap.add_argument("project")
ap.add_argument("--nhac-db", type=float, default=-2); ap.add_argument("--tonghop-db", type=float, default=-9)
ap.add_argument("--giong-db", type=float, default=-3); ap.add_argument("--ratio", type=float, default=5)
ap.add_argument("--sfx-db", type=float, default=4); ap.add_argument("--thr", type=float, default=0.02); ap.add_argument("--out", default="renders/final_portrait.mp4")
a = ap.parse_args(); P = Path(a.project)
raw = P/"renders/final_portrait.khong-nhac.mp4"; out = P/a.out
th = P/"audio/nhac-nen.tong-hop.wav"; co_th = th.exists()   # lop nhac tong hop (nhac_kinh_di.py) khong bat buoc
ins = ["-i", str(raw), "-i", str(P/"audio/nhac-nen.wav")] + (["-i", str(th)] if co_th else [])
base = 3 if co_th else 2
fxs = [f for f in (P/"audio/tieng-dong.wav", P/"audio/hieu-ung-kinh-di.wav") if f.exists()]
for f in fxs: ins += ["-i", str(f)]
F = [
 "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=3[a1][a2][a3]",
 # giong chinh: tram hon (~1 cung), cat bot cao chroi, vang ngan
 f"[a1]highpass=f=80,asetrate=45120,aresample=48000,atempo=1.0638,equalizer=f=200:t=q:w=1:g=3,equalizer=f=4500:t=q:w=1:g=-4,lowpass=f=7500,volume={a.giong_db}dB,aecho=0.85:0.5:70|140:0.28|0.16[vm]",
 # lop thi tham: tram sau, lech 90ms, am nho
 "[a2]highpass=f=150,asetrate=38400,aresample=48000,atempo=1.25,lowpass=f=2800,adelay=90|110,aecho=0.8:0.7:180|320:0.5|0.3,volume=-13dB[vw]",
 f"[1:a]volume={a.nhac_db}dB,aformat=sample_rates=48000:channel_layouts=stereo[ms]",
 *([f"[2:a]volume={a.tonghop_db}dB,aformat=sample_rates=48000:channel_layouts=stereo[mt]",
   "[ms][mt]amix=inputs=2:duration=first:normalize=0[mn]"] if co_th else ["[ms]anull[mn]"]),
 f"[mn][a3]sidechaincompress=threshold={a.thr}:ratio={a.ratio}:attack=40:release=600:makeup=1[md]",
]
labels = ["[vm]", "[vw]", "[md]"]
for j, f in enumerate(fxs):
    g = a.sfx_db if f.name.startswith("hieu-ung") else 0
    F.append(f"[{base+j}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={g}dB[fx{j}]"); labels.append(f"[fx{j}]")
F.append("".join(labels)+f"amix=inputs={len(labels)}:duration=first:normalize=0[a]")
tmp = out.with_name(out.stem+".tmp.mp4")
subprocess.run(["ffmpeg","-v","error","-y",*ins,"-filter_complex",";".join(F),"-map","0:v","-c:v","copy","-map","[a]","-c:a","aac","-b:a","192k","-movflags","+faststart",str(tmp)],check=True)
tmp.replace(out)
os.utime(out, (raw.stat().st_atime, raw.stat().st_mtime))   # giu gio ban render, nhu nhac_nen.py
print("Da ghep", out)
