#!/usr/bin/env python3
"""Anh bia TikTok 9:16 tu khung hinh cua chinh video (kho doc), chu nam trong vung an toan.

Dung:  python3 anh_bia.py PROJECT --canh s01 --tieu-de "ĐÔI GIÀY|XIN LỖI" [--phu "Câu móc"] [--dau "THỊ TRẤN LẠ"]
                          [--co 0.8] [--at GIAY] [--toi 0.45] [--dich 0] [--an "CSS selector"]
       python3 anh_bia.py PROJECT --canh s10 --thu 8        # chi chup 8 khung ung vien -> qa/bia-ung-vien.jpg (ghi giay tren moi o), chon roi dat --at
Chup mot ban sao build/portrait da an phu de, tieu de, nhan chu va chu bat (.pop-chu; --an de an them), ghep chu bang Pillow.
--at: giay chup tuyet doi (mac dinh 85% cua canh). Mac dinh giu nguyen ca khung (khong lam mo, khong mat mep duoi);
--toi: do toi cua lop chuyen sac sau chu (0 den 0.8, mac dinh 0.45, 0 de tat) cho chu de doc ma khong che hinh.
--dich PX: day hinh xuong PX px (mac dinh 0); dai tren la hang pixel tren cung keo dan va lam mo, mat PX px duoi cua khung.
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

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ENV = Path(os.environ.get("STUDIO_HOME", Path.home() / "studio")) / "chibi25d.env"
MUC, VANG, DO, TRANG = (59, 38, 32), (255, 225, 77), (229, 50, 45), (255, 255, 255)
UU_TIEN = "Anton,Be Vietnam Pro,Inter,Noto Sans,DejaVu Sans"   # fc-match: font du ky tu truoc, roi theo thu tu nay


def tim_font(chu):
    """Font dam co du moi ky tu cua chu (dau tieng Viet). Uu tien Anton; thieu thi lay font khac du dau, khong thi dung."""
    cs = " ".join(f"{ord(c):x}" for c in sorted(set(chu)) if not c.isspace())
    du = subprocess.run(["fc-list", "--format", "%{file}\n", f":charset={cs}"], capture_output=True, text=True).stdout.split()
    r = subprocess.run(["fc-match", "-f", "%{file}|%{index}|%{family}", f"{UU_TIEN}:weight=bold:charset={cs}"],
                       capture_output=True, text=True).stdout.split("|")
    if len(r) < 3 or r[0] not in du:
        sys.exit(f"[LOI] Khong co font nao du ky tu cua: {chu}")
    if "anton" not in r[2].lower():
        print(f"[CANH BAO] Khong co Anton, dung {r[2]} ({r[0]})", file=sys.stderr)
    return r[0], int(r[1] or 0)


def chup(p, canh, an, at=None, thu=0):
    s = {x["id"]: x for x in json.loads((p / "timeline.json").read_text(encoding="utf-8"))["scenes"]}.get(canh)
    if not s:
        sys.exit(f"[LOI] timeline.json khong co canh {canh}")
    b, ra = p / "build" / "bia", p / "qa" / "bia"
    shutil.rmtree(b, ignore_errors=True)
    shutil.rmtree(ra, ignore_errors=True)
    try:
        return _chup(p, s, b, ra, an, at, thu)
    finally:
        shutil.rmtree(b, ignore_errors=True)   # khong de ban sao lot vao du-an-nguon.zip


def _chup(p, s, b, ra, an, at=None, thu=0):
    shutil.copytree(p / "build" / "portrait", b)
    sel = ",".join([".cap", ".hd", "[data-nhan]", ".pop-chu", "text[font-weight='800']"] + an)   # pop-chu: chu bat (ÚI!, RẮC!); selector thuoc tinh cho video lam bang canh2d.js cu
    f = b / "index.html"
    f.write_text(f.read_text(encoding="utf-8").replace(
        "</head>", f"<style>{sel}{{display:none!important;opacity:0!important}}</style></head>"), encoding="utf-8")
    a0, d0 = s["visual_start"], s["visual_duration"]
    if thu:   # nhieu khung ung vien trong canh, tu 15% den 95%
        mocs = [round(a0 + d0 * (0.15 + 0.8 * i / max(thu - 1, 1)), 2) for i in range(thu)]
    else:
        mocs = [round(at if at is not None else a0 + d0 * 0.85, 2)]
    lenh = shlex.join(["hyperframes", "snapshot", "--at", ",".join(map(str, mocs)), "--no-end", "-o", "../../qa/bia"])
    r = subprocess.run(["bash", "-c", f"source {shlex.quote(str(ENV))} && {lenh}"], cwd=b, capture_output=True, text=True)
    anh = sorted(ra.glob("frame-*.png"))
    if r.returncode or not anh:
        sys.exit("[LOI] hyperframes snapshot: " + (r.stdout + r.stderr)[-500:])
    if thu:
        return [(m, Image.open(f).convert("RGB").resize((1080, 1920))) for m, f in zip(mocs, anh)]
    return Image.open(anh[0]).convert("RGB").resize((1080, 1920))


def to_ung_vien(p, kq):
    """Ghep cac khung ung vien thanh qa/bia-ung-vien.jpg (4 cot), ghi giay len moi o."""
    n, cot = len(kq), 4
    dong = (n + cot - 1) // cot
    w, h = 270, 480
    sheet = Image.new("RGB", (cot * w, dong * h), (20, 20, 20))
    d = ImageDraw.Draw(sheet)
    for i, (m, im) in enumerate(kq):
        x, y = (i % cot) * w, (i // cot) * h
        sheet.paste(im.resize((w, h)), (x, y))
        d.rectangle((x, y, x + 96, y + 26), fill=(0, 0, 0))
        d.text((x + 6, y + 6), f"--at {m}", fill=(255, 255, 255))
    (p / "qa").mkdir(exist_ok=True)
    out = p / "qa" / "bia-ung-vien.jpg"
    sheet.save(out, quality=88)
    return out


def kiem_bia(hop, dich=0, co=1.0):
    """Kiem anh ra: dai lam mo hay phan hinh bi mat lot vao vung TikTok hien (y 240..1680), chu ngoai vung an toan
    (y 255..1665, le 40). In canh bao, khong chan."""
    cb = []
    mo = dich if co >= 1 else round(1920 * (1 - co))   # cao dai tren lam mo
    if mo > 240:
        cb.append(f"dai lam mo tren cung cao {mo} px, lot vao vung luoi ho so (tu y 240): giam --dich hoac tang --co")
    if co >= 1 and dich:
        cb.append(f"--dich {dich}: mat {dich} px duoi cua khung (chan nhan vat, mat dat); mac dinh nen de 0")
    for ten, (x0, y0, x1, y1) in hop:
        if y0 < 255 or y1 > 1665 or x0 < 40 or x1 > 1040:
            cb.append(f"{ten} ({x0:.0f},{y0:.0f},{x1:.0f},{y1:.0f}) nam ngoai vung an toan y 255..1665, le 40")
    return cb


def lop_toi(im, day, toi):
    """Chuyen sac den tu tren xuong sau vung chu: dam `toi` den het chu (y = day), nhat dan ve 0 trong 200 px."""
    if toi <= 0:
        return im
    het = min(1920, day + 200)
    mask = Image.new("L", (1, het))
    for y in range(het):
        mask.putpixel((0, y), round(255 * toi * (1 if y <= day else 1 - (y - day) / (het - day))))
    den = Image.new("RGB", (1080, het), (0, 0, 0))
    im.paste(den, (0, 0), mask.resize((1080, het)))
    return im


def dai_tren(fr, cao):
    """Dai `cao` px o tren: keo dan hang pixel tren cung cua khung roi lam mo, de tiep noi voi hinh (khong to mau don tu mot diem anh)."""
    hang = fr.crop((0, 0, 1080, 6)).filter(ImageFilter.GaussianBlur(3)).crop((0, 0, 1080, 1)).resize((1080, cao))
    return hang.filter(ImageFilter.GaussianBlur(10))


def nen(fr, co, dich=140):
    goc = fr.getpixel((5, 5))
    if co >= 1:
        im = Image.new("RGB", (1080, 1920), goc)
        if dich:
            im.paste(dai_tren(fr, dich), (0, 0))
        im.paste(fr, (0, dich))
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
    if h < 1920:
        im.paste(dai_tren(im.crop((0, 1920 - h, 1080, 1920)), 1920 - h), (0, 0))
    return im


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("--canh", default="s01")
    ap.add_argument("--tieu-de", default="")
    ap.add_argument("--phu", default="")
    ap.add_argument("--dau", default="")
    ap.add_argument("--co", type=float, default=1.0)
    ap.add_argument("--at", type=float, default=None)
    ap.add_argument("--thu", type=int, default=0, help="chi chup N khung ung vien (2 den 12) roi dung")
    ap.add_argument("--dich", type=int, default=0)
    ap.add_argument("--toi", type=float, default=0.45)
    ap.add_argument("--an", action="append", default=[])
    a = ap.parse_args()
    p = Path(a.project).expanduser().resolve()
    dong = a.tieu_de.split("|")
    if not a.thu and not a.tieu_de:
        sys.exit("[LOI] Thieu --tieu-de (chi --thu moi duoc bo)")
    if len(dong) > 2 or not 0.5 <= a.co <= 1 or not 0 <= a.toi <= 0.8 or a.dich < 0:
        sys.exit("[LOI] --tieu-de toi da 2 dong; --co tu 0.5 den 1; --toi tu 0 den 0.8; --dich >= 0")
    if a.thu:
        if not 2 <= a.thu <= 12:
            sys.exit("[LOI] --thu tu 2 den 12")
        print(to_ung_vien(p, chup(p, a.canh, a.an, None, a.thu)))
        return
    font, so = tim_font("".join(dong) + a.phu + a.dau)
    im = nen(chup(p, a.canh, a.an, a.at), a.co, a.dich)
    hop = []
    chu_lop = Image.new("RGBA", im.size, (0, 0, 0, 0))   # chu ve rieng: biet cho het chu roi moi lam toi nen
    d = ImageDraw.Draw(chu_lop)

    def vua(s, co):
        f = ImageFont.truetype(font, co, index=so)
        while d.textlength(s, font=f) > 960 and co > 30:
            co -= 4
            f = ImageFont.truetype(font, co, index=so)
        return f, d.textlength(s, font=f)

    def chu(y, s, co, mau, vien=14):
        f, _ = vua(s, co)
        d.text((540, y), s, font=f, fill=mau, stroke_width=vien, stroke_fill=MUC, anchor="ma")
        hop.append(("tieu de", d.textbbox((540, y), s, font=f, stroke_width=vien, anchor="ma")))
        return f.size

    # vi tri chu tinh theo co chu that: dong dai bi thu nho thi dong sau dich len, khong de khoang trong
    y = 372
    if a.dau:
        f, w = vua(a.dau, 54)
        day = max(348, d.textbbox((540, 268), a.dau, font=f, anchor="ma")[3] + 16)   # chua cho dau duoi (Ị, Ạ)
        d.rounded_rectangle((540 - w / 2 - 40, 262, 540 + w / 2 + 40, day), 40, fill=VANG, outline=MUC, width=7)
        d.text((540, 268), a.dau, font=f, fill=MUC, anchor="ma")
        y = max(y, day + 24)
    y += round(chu(y, dong[0], 150, TRANG) * 1.2)
    if len(dong) > 1:
        y += round(chu(y, dong[1], 170, VANG) * 1.28)
    if a.phu:
        f, w = vua(a.phu, 56)
        day = max(y + 95, d.textbbox((540, y + 8), a.phu, font=f, anchor="ma")[3] + 16)
        d.rounded_rectangle((540 - w / 2 - 30, y, 540 + w / 2 + 30, day), 24, fill=DO, outline=TRANG, width=6)
        hop.append(("cau moc", (540 - w / 2 - 30, y, 540 + w / 2 + 30, day)))
        d.text((540, y + 8), a.phu, font=f, fill=TRANG, anchor="ma")
    im = lop_toi(im, max((h[1][3] for h in hop), default=0), a.toi).convert("RGBA")
    im = Image.alpha_composite(im, chu_lop).convert("RGB")
    for c_ in kiem_bia(hop, a.dich, a.co):
        print("[CANH BAO] bia: " + c_, file=sys.stderr)
    im.save(p / "bia_9x16.png")
    (p / "qa").mkdir(exist_ok=True)
    im.crop((0, 240, 1080, 1680)).resize((540, 720)).save(p / "qa" / "bia_3x4.jpg")
    print(p / "bia_9x16.png")
    print(p / "qa" / "bia_3x4.jpg")


if __name__ == "__main__":
    main()
