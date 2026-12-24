#!/usr/bin/env python3
"""kiem_video.py VIDEO.mp4 [VIDEO2.mp4 ...] [--buoc 2.5] [--tai 12.3,41] [--ra THU_MUC]: kiem hinh MP4 da render, re token.

In moi video mot dong (khung, giay) va cac moc nghi chop hinh (khung doi manh roi tro lai ngay khung sau).
--tai: them <ten>-tai.jpg, moi hang 6 khung lien tiep tu moi giay da cho (soat tay, vat cam, chuyen canh).
Xuat hai anh cho moi video: <ten>-luoi.jpg (mot khung moi --buoc giay) va, neu co moc nghi, <ten>-chop.jpg
(moi hang 6 khung lien tiep quanh mot moc). Chi can mo hai anh nay, khong can trich tung khung.
Rung may va chu bat co the bi bao nham: xem anh roi moi ket luan. Am luong va thong so do check_output.py lo.
Thoat 0 neu khong co moc nghi, 1 neu co."""
import argparse
import subprocess
import sys
from pathlib import Path

import numpy as np

W, H, FPS = 135, 240, 30
NGUONG = 0.15   # ti le diem anh chop; do tren 6 video 2026-12-23: chuyen canh chop 0,3-0,5, rung may chu y duoi 0,1


def ffmpeg(*a):
    return subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, a)], check=True, capture_output=True).stdout


def doc(path):
    raw = ffmpeg("-i", path, "-vf", f"fps={FPS},scale={W}:{H},format=gray", "-f", "rawvideo", "-")
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)


def moc_chop(a, toi_da=6):
    if len(a) < 3:
        return []
    d1 = np.abs(np.diff(a, axis=0))
    ve = np.abs(a[2:] - a[:-2]) < 12
    diem = ((d1[:-1] > 40) & (d1[1:] > 40) & ve).mean(axis=(1, 2))
    kq = []
    for i in np.argsort(diem)[::-1]:
        t = (int(i) + 1) / FPS
        if diem[i] < NGUONG or len(kq) >= toi_da:
            break
        if all(abs(t - s) > 1 for s, _ in kq):
            kq.append((round(t, 2), round(float(diem[i]), 2)))
    return sorted(kq)


def dai_khung(v, mocs, ra_anh):
    """Moi moc mot hang 6 khung lien tiep, xep doc thanh mot anh."""
    dai = []
    for i, t in enumerate(mocs):
        o = ra_anh.with_name(f"{ra_anh.stem}-{i}.jpg")
        ffmpeg("-ss", max(0, t), "-i", v, "-vf", "scale=216:384,tile=6x1:padding=4", "-frames:v", "1", "-update", "1", o)
        dai.append(o)
    if len(dai) == 1:
        dai[0].replace(ra_anh)
        return
    ffmpeg(*[x for o in dai for x in ("-i", o)], "-filter_complex", f"vstack={len(dai)}", "-frames:v", "1", "-update", "1", ra_anh)
    for o in dai:
        o.unlink()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video", nargs="+")
    ap.add_argument("--buoc", type=float, default=2.5)
    ap.add_argument("--ra", default=".")
    ap.add_argument("--tai", default="", help="cac giay can xem 6 khung lien tiep, cach nhau dau phay")
    a = ap.parse_args()
    ra = Path(a.ra)
    ra.mkdir(parents=True, exist_ok=True)
    loi = False
    for v in map(Path, a.video):
        k = doc(v)
        giay = len(k) / FPS
        hang = max(1, int(np.ceil(giay / a.buoc / 6)))
        ffmpeg("-i", v, "-vf", f"fps=1/{a.buoc},scale=216:384,tile=6x{hang}:padding=4", "-frames:v", "1", "-update", "1", ra / f"{v.stem}-luoi.jpg")
        chop = moc_chop(k)
        print(f"{v.name}: {len(k)} khung, {giay:.1f} giay, nghi chop: {', '.join(f'{t}s ({d})' for t, d in chop) or 'khong'}")
        if chop:
            loi = True
            dai_khung(v, [t - 3 / FPS for t, _ in chop], ra / f"{v.stem}-chop.jpg")
        if a.tai:
            mocs = [float(x) for x in a.tai.split(",") if x.strip()]
            ngoai = [t for t in mocs if t > giay - 1 / FPS]   # ngoai video thi ffmpeg khong ra anh nao
            if ngoai:
                print(f"[CANH BAO] {v.name}: bo qua moc --tai ngoai video ({giay:.1f} giay): {', '.join(map(str, ngoai))}")
            mocs = [t for t in mocs if t not in ngoai]
            if mocs:
                dai_khung(v, mocs, ra / f"{v.stem}-tai.jpg")
    sys.exit(1 if loi else 0)


if __name__ == "__main__":
    main()
