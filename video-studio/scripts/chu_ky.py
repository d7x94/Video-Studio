#!/usr/bin/env python3
"""Dong chu ky kenh (chu mo) suot video, doi cho theo tung canh de kho cat hay che.

Dung (chay SAU CUNG, sau nhac_nen.py va chuan_am.sh, truoc check_output.py):
  python3 chu_ky.py PROJECT --ten @ten-kenh [--kho portrait|landscape] [--mo 0.5]
      [--vi-tri s14=0.59,0.59 ...] [--het-canh s24:3.6]
--vi-tri    doi cho cho mot canh (goc tren trai cua chu, ti le 0 den 1 theo rong, cao) khi chu de len noi dung.
--het-canh  thoi chu ky tu giay thu N cua canh do (canh ket da co nhan kenh rieng).
Ghi de renders/final_<kho>.mp4. Ban chua dong chu giu o renders/goc-chu-ky_final_<kho>.mp4, nen chay lai
de doi chu, do mo, vi tri khong bi chong chu. Chay lai nhac_nen.py thi phai chay lai script nay.
Chi nhan ten kenh khong dau (chu ASCII). Can ffmpeg, Pillow, font Be Vietnam Pro do setup.sh cai.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

DAU = "chu-ky:"   # ghi vao metadata comment cua mp4 de biet file da dong chu
CHO = [(0.23, 0.29), (0.59, 0.62), (0.22, 0.62), (0.59, 0.29), (0.41, 0.46)]


def lich(canh, vi_tri, het_canh):
    """[(giay bat dau, x, y)], giay thoi chu ky (None: het video)."""
    ra, het = [], None
    for i, s in enumerate(canh):
        x, y = vi_tri.get(s["id"], CHO[i % len(CHO)])
        ra.append((s["visual_start"], x, y))
        if het_canh and s["id"] == het_canh[0]:
            het = s["visual_start"] + het_canh[1]
    return ra, het


def bieu_thuc(moc):
    """moc [(giay, gia tri)] thanh bieu thuc ffmpeg theo t."""
    e = str(moc[0][1])
    for giay, v in moc[1:]:
        e = f"if(gte(t,{giay - 0.01:.3f}),{v},{e})"
    return e


def font_path():
    tools = Path(os.environ.get("STUDIO_TOOLS") or Path.home() / "studio" / ".tools")
    f = tools / "node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-800-normal.woff"
    if not f.exists():
        sys.exit(f"[LOI] Khong thay font {f}. Chay setup.sh truoc")
    return f


def ve_chu(ten, co, mo, ra):
    from PIL import Image, ImageDraw, ImageFont
    font = ImageFont.truetype(str(font_path()), co)
    vien = max(2, round(co / 18))
    box = font.getbbox(ten, stroke_width=vien)
    im = Image.new("RGBA", (box[2] - box[0] + 8, box[3] - box[1] + 8), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((4 - box[0], 4 - box[1]), ten, font=font, fill=(255, 255, 255, 255),
                            stroke_width=vien, stroke_fill=(45, 30, 25, 255))
    im.putalpha(im.getchannel("A").point(lambda v: round(v * mo)))
    im.save(ra)


def probe(f, muc):
    return subprocess.run(["ffprobe", "-v", "error", "-show_entries", muc, "-of", "csv=p=0", str(f)],
                          capture_output=True, text=True, check=True).stdout.strip()


def main():
    ap = argparse.ArgumentParser(description="Dong chu ky kenh suot video")
    ap.add_argument("project")
    ap.add_argument("--ten", required=True)
    ap.add_argument("--kho", default="portrait", choices=["portrait", "landscape"])
    ap.add_argument("--mo", type=float, default=0.5)
    ap.add_argument("--vi-tri", action="append", default=[], metavar="ID=X,Y")
    ap.add_argument("--het-canh", metavar="ID:GIAY")
    a = ap.parse_args()
    if not re.fullmatch(r"[!-~]+", a.ten):
        ap.error("--ten chi nhan chu khong dau, khong khoang trang")
    if not 0 < a.mo <= 1:
        ap.error("--mo trong khoang 0 den 1")
    p = Path(a.project).resolve()
    canh = json.loads((p / "timeline.json").read_text(encoding="utf-8"))["scenes"]
    ids = {s["id"] for s in canh}
    vi_tri, het_canh = {}, None
    for v in a.vi_tri:
        m = re.fullmatch(r"([^=]+)=([\d.]+),([\d.]+)", v)
        if not m or m[1] not in ids:
            ap.error(f"--vi-tri {v}: can ID=X,Y voi ID co trong timeline.json")
        vi_tri[m[1]] = (float(m[2]), float(m[3]))
    if a.het_canh:
        i, _, giay = a.het_canh.partition(":")
        if i not in ids or not giay:
            ap.error("--het-canh can ID:GIAY voi ID co trong timeline.json")
        het_canh = (i, float(giay))

    video = p / "renders" / f"final_{a.kho}.mp4"
    goc = video.with_name("goc-chu-ky_" + video.name)
    if not video.exists():
        sys.exit(f"[LOI] Chua co {video}")
    if DAU in probe(video, "format_tags=comment"):
        if not goc.exists():
            sys.exit(f"[LOI] {video.name} da dong chu ma khong con {goc.name}: ghep lai ban cuoi roi chay lai")
    else:
        shutil.copy2(video, goc)
    rong, cao = (int(v) for v in probe(goc, "stream=width,height").splitlines()[0].split(",")[:2])
    moc, het = lich(canh, vi_tri, het_canh)
    x = bieu_thuc([(t, round(fx * rong)) for t, fx, _ in moc])
    y = bieu_thuc([(t, round(fy * cao)) for t, _, fy in moc])
    bat = f":enable='lt(t,{het:.3f})'" if het is not None else ""
    with tempfile.TemporaryDirectory() as tmp:
        png = Path(tmp) / "chu.png"
        ve_chu(a.ten, round(min(rong, cao) * 0.05), a.mo, png)
        part = video.with_name("tam-chu-ky_" + video.name)   # khong bat dau bang final_ de nhac_nen.py khong ghep nham
        # hinh lay tu ban chua dong chu, tieng lay tu ban cuoi hien tai
        cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(goc), "-i", str(png), "-i", str(video),
               "-filter_complex", f"[0:v][1:v]overlay=x='{x}':y='{y}'{bat}[v]",
               "-map", "[v]", "-map", "2:a?", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
               "-c:a", "copy", "-metadata", f"comment={DAU}{a.ten}", "-movflags", "+faststart", str(part)]
        try:
            subprocess.run(cmd, check=True)
        except BaseException:
            part.unlink(missing_ok=True)   # loi giua chung: khong de file do dang lai
            raise
    # giu moc gio: nhac_nen.py so moc gio de biet ban nao moi render
    st = video.stat()
    os.utime(part, (st.st_atime, st.st_mtime))
    os.replace(part, video)
    print(f"[OK] {video}: chu ky {a.ten}")


if __name__ == "__main__":
    main()
