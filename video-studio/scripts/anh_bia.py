#!/usr/bin/env python3
"""Anh bia TikTok 9:16 tu khung hinh cua chinh video (kho doc), chu nam trong vung an toan.

Dung:  python3 anh_bia.py PROJECT --canh s01 --tieu-de "ĐÔI GIÀY|XIN LỖI" [--phu "Câu móc"] [--dau "THỊ TRẤN LẠ"]
                          [--co 0.8] [--an "CSS selector"]
Chup mot ban sao build/portrait da an phu de, tieu de va nhan chu (--an de an them), ghep chu bang Pillow.
--tieu-de toi da 2 dong, cach nhau bang |. --co < 1: thu nho hinh va ha xuong khi chu de len vat chinh.
Ra PROJECT/bia_9x16.png (package.py tu dung lam thumbnail_9x16.png) va qa/bia_3x4.jpg de xem kieu cat luoi ho so.
"""
import argparse
import json
import os
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ENV = Path(os.environ.get("STUDIO_HOME", Path.home() / "studio")) / "studio.env"
MUC, VANG, DO, TRANG = (59, 38, 32), (255, 225, 77), (229, 50, 45), (255, 255, 255)


def tim_font():
    f = Path("/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf")
    if f.exists():
        return str(f)
    r = subprocess.run(["fc-match", "-f", "%{file}", "Anton:bold"], capture_output=True, text=True)
    if not r.stdout:
        sys.exit("[LOI] Khong tim thay font")
    if "anton" not in r.stdout.lower():
        print(f"[CANH BAO] Khong co Anton, dung {r.stdout}; xem lai dau tieng Viet tren anh", file=sys.stderr)
    return r.stdout


def chup(p, canh, an):
    s = {x["id"]: x for x in json.loads((p / "timeline.json").read_text(encoding="utf-8"))["scenes"]}.get(canh)
    if not s:
        sys.exit(f"[LOI] timeline.json khong co canh {canh}")
    b, ra = p / "build" / "bia", p / "qa" / "bia"
    shutil.rmtree(b, ignore_errors=True)
    shutil.rmtree(ra, ignore_errors=True)
    shutil.copytree(p / "build" / "portrait", b)
    sel = ",".join([".cap", ".hd", "[data-nhan]"] + an)
    f = b / "index.html"
    f.write_text(f.read_text(encoding="utf-8").replace(
        "</head>", f"<style>{sel}{{display:none!important;opacity:0!important}}</style></head>"), encoding="utf-8")
    t = round(s["visual_start"] + s["visual_duration"] * 0.85, 2)
    lenh = shlex.join(["hyperframes", "snapshot", "--at", str(t), "--no-end", "-o", "../../qa/bia"])
    r = subprocess.run(["bash", "-c", f"source {shlex.quote(str(ENV))} && {lenh}"], cwd=b, capture_output=True, text=True)
    anh = sorted(ra.glob("frame-*.png"))
    if r.returncode or not anh:
        sys.exit("[LOI] hyperframes snapshot: " + (r.stdout + r.stderr)[-500:])
    shutil.rmtree(b)
    return Image.open(anh[0]).convert("RGB").resize((1080, 1920))


def nen(fr, co):
    goc = fr.getpixel((5, 5))
    if co >= 1:
        im = Image.new("RGB", (1080, 1920), goc)
        im.paste(fr, (0, 140))
        return im
    w, h = round(1080 * co), round(1920 * co)
    nho = fr.resize((w, h), Image.LANCZOS)
    im = Image.new("RGB", (1080, 1920), goc)
    x = (1080 - w) // 2
    # keo cot mep ra hai ben de nen va mat dat khong bi ho
    if x:
        im.paste(nho.crop((0, 0, 1, h)).resize((x, h)), (0, 1920 - h))
        im.paste(nho.crop((w - 1, 0, w, h)).resize((1080 - w - x, h)), (x + w, 1920 - h))
    im.paste(nho, (x, 1920 - h))
    return im


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("--canh", default="s01")
    ap.add_argument("--tieu-de", required=True)
    ap.add_argument("--phu", default="")
    ap.add_argument("--dau", default="")
    ap.add_argument("--co", type=float, default=1.0)
    ap.add_argument("--an", action="append", default=[])
    a = ap.parse_args()
    p = Path(a.project).expanduser().resolve()
    dong = a.tieu_de.split("|")
    if len(dong) > 2 or not 0.5 <= a.co <= 1:
        sys.exit("[LOI] --tieu-de toi da 2 dong; --co tu 0.5 den 1")
    font = tim_font()
    im = nen(chup(p, a.canh, a.an), a.co)
    d = ImageDraw.Draw(im)

    def vua(s, co):
        f = ImageFont.truetype(font, co)
        while d.textlength(s, font=f) > 960 and co > 30:
            co -= 4
            f = ImageFont.truetype(font, co)
        return f, d.textlength(s, font=f)

    def chu(y, s, co, mau, vien=14):
        f, _ = vua(s, co)
        d.text((540, y), s, font=f, fill=mau, stroke_width=vien, stroke_fill=MUC, anchor="ma")

    if a.dau:
        f, w = vua(a.dau, 54)
        d.rounded_rectangle((540 - w / 2 - 40, 262, 540 + w / 2 + 40, 348), 40, fill=VANG, outline=MUC, width=7)
        d.text((540, 268), a.dau, font=f, fill=MUC, anchor="ma")
    chu(372, dong[0], 150, TRANG)
    if len(dong) > 1:
        chu(552, dong[1], 170, VANG)
    if a.phu:
        f, w = vua(a.phu, 56)
        d.rounded_rectangle((540 - w / 2 - 30, 770, 540 + w / 2 + 30, 865), 24, fill=DO, outline=TRANG, width=6)
        d.text((540, 778), a.phu, font=f, fill=TRANG, anchor="ma")
    im.save(p / "bia_9x16.png")
    (p / "qa").mkdir(exist_ok=True)
    im.crop((0, 240, 1080, 1680)).resize((540, 720)).save(p / "qa" / "bia_3x4.jpg")
    print(p / "bia_9x16.png")
    print(p / "qa" / "bia_3x4.jpg")


if __name__ == "__main__":
    main()
