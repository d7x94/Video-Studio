#!/usr/bin/env python3
"""Ghep khung hinh thanh it trang anh nho de AI xem mot luot (khong phai mo tung anh, tung video).

Dung:  python3 xem_nhanh.py DU_AN [DU_AN ...] [--doi]        # anh chup cua `lam_loat.py dung` (qa/snap)
       python3 xem_nhanh.py DU_AN ... --video                # giua moi canh cua renders/final_portrait.mp4
       python3 xem_nhanh.py CLIP.mp4 [--moi 5]               # video bat ky: moi N giay mot anh, het ca video
       ... [-o THU_MUC] [--cot 7] [--o 216]
--doi: chi ghep canh da doi so voi lan xem truoc (dau luu o DU_AN/qa/xem.json), dung sau khi sua.
In ra duong dan tung trang (xem-01.jpg ...) va cac cap canh lien nhau gan giong het (canh co the thieu hanh dong).
"""
import argparse
import json
import subprocess
import sys
import tempfile
import unicodedata
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

CAO_TRANG = 1536


def lay_khung(video, t, ra):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", str(video), "-frames:v", "1", str(ra)], check=True)
    return ra


def thoi_luong(video):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)],
                       capture_output=True, text=True, check=True)
    return float(r.stdout)


def khung_cua(nguon, a, tam):
    """Tra [(nhan, duong dan anh)] theo thu tu thoi gian."""
    if nguon.is_file():
        d, ds, t = thoi_luong(nguon), [], a.moi / 2
        while t < d:
            ds.append((f"{t:.0f}s", lay_khung(nguon, t, tam / f"{len(tam.name)}-{nguon.stem}-{len(ds):04d}.png")))
            t += a.moi
        return ds
    tl = json.loads((nguon / "timeline.json").read_text(encoding="utf-8"))["scenes"]
    if a.video:
        v = nguon / "renders" / "final_portrait.mp4"
        return [(s["id"], lay_khung(v, s["visual_start"] + s["visual_duration"] * 0.6, tam / f"{nguon.name}-{s['id']}.png")) for s in tl]
    # hyperframes dat ten frame-00-at-1.2s.png theo thu tu moc; sap theo so de frame-100 khong dung truoc frame-11
    snap = sorted((nguon / "qa" / "snap").glob("frame-*.png"), key=lambda f: int(f.name.split("-")[1]))
    if len(snap) != len(tl):
        sys.exit(f"[LOI] {nguon.name}: qa/snap co {len(snap)} anh, timeline co {len(tl)} canh. Chay lai lam_loat.py dung.")
    return [(s["id"], f) for s, f in zip(tl, snap)]


def khong_dau(s):
    """Font mac dinh cua Pillow thieu dau tieng Viet (ra o vuong) nen nhan viet khong dau."""
    s = unicodedata.normalize("NFD", s.replace("đ", "d").replace("Đ", "D"))
    return "".join(c for c in s if not unicodedata.combining(c))


def nho(f):
    return Image.open(f).convert("L").resize((64, 114))


def gan_giong(x, y, nguong):
    return ImageStat.Stat(ImageChops.difference(x, y)).mean[0] < nguong


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("nguon", nargs="+")
    ap.add_argument("--video", action="store_true")
    ap.add_argument("--doi", action="store_true")
    ap.add_argument("--moi", type=float, default=5.0)
    ap.add_argument("-o", "--ra", default="xem-nhanh")
    ap.add_argument("--cot", type=int, default=7)
    ap.add_argument("--o", type=int, default=216, help="be rong moi anh nho (px)")
    a = ap.parse_args()
    if a.moi <= 0 or a.cot < 1 or a.o < 64:
        ap.error("--moi > 0, --cot >= 1, --o >= 64")
    ra = Path(a.ra)
    ra.mkdir(parents=True, exist_ok=True)
    for cu in ra.glob("xem-*.jpg"):
        cu.unlink()
    try:
        font = ImageFont.load_default(18)
    except TypeError:       # Pillow < 10.1 khong nhan co chu: dung font bitmap mac dinh (nho hon)
        font = ImageFont.load_default()
    trang, hang, da_ghi = [], [], []

    def dong_trang():
        if not hang:
            return
        w = max(x.width for x in hang)
        t = Image.new("RGB", (w, sum(x.height for x in hang)), "black")
        y = 0
        for x in hang:
            t.paste(x, (0, y))
            y += x.height
        f = ra / f"xem-{len(trang) + 1:02d}.jpg"
        t.save(f, quality=82)
        trang.append(f)
        hang.clear()

    with tempfile.TemporaryDirectory() as tm:
        for n in a.nguon:
            p = Path(n).expanduser().resolve()
            ds = khung_cua(p, a, Path(tm))
            dau_tep = p / "qa" / "xem.json" if p.is_dir() else None
            cu = json.loads(dau_tep.read_text()) if dau_tep and dau_tep.exists() else {}
            moi, chon, truoc, dung = {}, [], None, []
            for nhan, f in ds:
                g = nho(f)
                moi[nhan] = g.tobytes().hex()
                if truoc and gan_giong(truoc[1], g, 2.0):
                    dung.append(f"{truoc[0]}~{nhan}")
                truoc = (nhan, g)
                # so voi anh lan truoc: bo qua khac biet rat nho do chim, may bay trong nen
                if a.doi and nhan in cu and gan_giong(Image.frombytes("L", (64, 114), bytes.fromhex(cu[nhan])), g, 0.6):
                    continue
                chon.append((nhan, f))
            if dung:
                print(f"  [CHU Y] {p.name}: canh lien nhau gan giong het: {', '.join(dung)}")
            if dau_tep:
                da_ghi.append((dau_tep, moi))
            if not chon:
                print(f"  {p.name}: khong canh nao doi")
                continue
            with Image.open(chon[0][1]) as m:
                cao = round(a.o * m.height / m.width)
            cot = min(a.cot, max(len(chon), 3))
            for i in range(0, len(chon), cot):
                dai = Image.new("RGB", (a.o * cot, cao), "black")
                ve = ImageDraw.Draw(dai)
                for k, (nhan, f) in enumerate(chon[i:i + cot]):
                    with Image.open(f) as m:
                        dai.paste(m.convert("RGB").resize((a.o, cao)), (k * a.o, 0))
                    chu = f"{khong_dau(p.stem)[:14]} {nhan}" if i == 0 and k == 0 else nhan
                    ve.rectangle([k * a.o, 0, k * a.o + ve.textlength(chu, font=font) + 8, 24], fill="black")
                    ve.text((k * a.o + 4, 2), chu, fill="white", font=font)
                if sum(x.height for x in hang) + cao > CAO_TRANG:
                    dong_trang()
                hang.append(dai)
        dong_trang()
    # ghi dau sau cung: loi giua chung thi lan sau van thay du canh chua xem
    for tep, d in da_ghi:
        tep.parent.mkdir(exist_ok=True)
        tep.write_text(json.dumps(d))
    for f in trang:
        print(f)


if __name__ == "__main__":
    main()
