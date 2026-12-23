#!/usr/bin/env python3
"""Anh bia TikTok 9:16 tu khung hinh cua chinh video (kho doc), dung duoc ca khi TikTok chi hien khung 3:4 o giua.

Dung:  python3 anh_bia.py PROJECT --canh s01 --tieu-de "ĐÔI GIÀY|XIN LỖI" [--phu "Câu móc"] [--dau "TẬP 1"]
                          [--t GIAY] [--phong 1.3 --tam-x 540 | --co 0.85] [--vi-tri tu|tren|duoi] [--day 1680] [--giu-toi]
                          [--sang 1.0] [--toi 0.45] [--an "CSS selector"] [--khung ANH.png | --video RA.mp4] [--ra THU_MUC]
       python3 anh_bia.py PROJECT --canh s10 --thu 8 [--phong 1.3 ...]   # chi chup 8 khung ung vien -> qa/bia-ung-vien.jpg

Bo cuc (references/anh-bia-tiktok.md):
- TikTok chi hien y 240..1680 (o 3:4 luoi ho so, dai xam o man sua bia). Chu nam trong y 255..1665, le ngang 40.
- --day Y: day khung video dat o y = Y (mac dinh 1680) de chan nhan vat (gan day khung chibi) khong bi dai xam che;
  khoang trong ngoai vung hien lap bang anh lat guong, khong lam mo. --dich PX cu = --day 1920+PX.
- --phong Z (1..1.8): phong quanh nhan vat cho mat ro (cat bot tren va hai ben, giu day); --tam-x: x cua nhan vat
  trong khung goc 1080. --co (0.5..1): thu nho ca khung (keo cot mep ra hai ben). Khong dung chung --phong va --co.
- --vi-tri tu (mac dinh): chup them mot lan voi dau nhan vat bi an, so hai anh ra vung mat, dat khoi chu o tren hay
  duoi tuy cho che mat it hon; canh bao khi van che, hoac mat bi cat o mep. --khung, --video khong do duoc (dat tren).
  Vung mat cung dung de tu chon --tam-x khi co --phong.
- Lop phu dem cua canh (rect fill #0a1633 hoac class "lop-toi") bi an khi chup de bia sang; --giu-toi de giu.
- Chu xep theo hop chu that (ca dau Ấ, Ỗ, Ạ); tran vung an toan thi dung, khong ghi bia.
- --toi: lop chuyen sac den sau khoi chu (0..0.8, 0 tat), chua dau nhan vat. --sang: nhan do sang khung (khung toi duoi 85/255 thi canh bao).
Nguon khung: mac dinh hyperframes snapshot ban sao build/portrait da an phu de, tieu de, nhan chu, chu bat (.pop-chu;
--an an them) tai giay --t (mac dinh 85% canh; --at la ten cu). --khung: anh sach co san. --video: lay khung tu MP4
da xuat (phu de da chay vao hinh: tang --phong hoac doi --t, xem qa/bia_kiem.jpg).
Ra (PROJECT hoac --ra): bia_9x16.png (package.py -> thumbnail_9x16.png), bia_3x4.png (1080x1440, -> thumbnail_3x4.png),
qa/bia_kiem.jpg (bia co vach cat 3:4 va vung an toan, canh ban cat 3:4).
"""
import argparse
import json
import os
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageStat

ENV = Path(os.environ.get("STUDIO_HOME", Path.home() / "studio")) / "chibi25d.env"
MUC, VANG, DO, TRANG = (59, 38, 32), (255, 225, 77), (229, 50, 45), (255, 255, 255)
UU_TIEN = "Anton,Be Vietnam Pro,Inter,Noto Sans,DejaVu Sans"   # fc-match: font du ky tu truoc, roi theo thu tu nay
W, H = 1080, 1920
CAT = (240, 1680)          # phan TikTok hien (o 3:4)
AN_TOAN = (255, 1665, 40)  # y tren, y duoi, le ngang cho chu


def tim_font(chu):
    """Font dam co du moi ky tu cua chu (dau tieng Viet). Uu tien Anton; thieu thi lay font khac du dau, khong thi dung."""
    cs = " ".join(f"{ord(c):x}" for c in sorted(set(chu)) if not c.isspace())
    du = subprocess.run(["fc-list", "--format", "%{file}\n", f":charset={cs}"], capture_output=True, text=True).stdout.split()
    r = subprocess.run(["fc-match", "-f", "%{file}|%{index}|%{family}", f"{UU_TIEN}:weight=black:charset={cs}"],
                       capture_output=True, text=True).stdout.split("|")
    if len(r) < 3 or r[0] not in du:
        sys.exit(f"[LOI] Khong co font nao du ky tu cua: {chu}")
    if "anton" not in r[2].lower():
        print(f"[CANH BAO] Khong co Anton, dung {r[2]} ({r[0]})", file=sys.stderr)
    return r[0], int(r[1] or 0)


# ------------------------------------------------------------------ nguon khung
def canh_tl(p, canh):
    tl = p / "timeline.json"
    if not tl.exists():
        sys.exit("[LOI] Khong co timeline.json: dua --t")
    s = {x["id"]: x for x in json.loads(tl.read_text(encoding="utf-8"))["scenes"]}.get(canh)
    if not s:
        sys.exit(f"[LOI] timeline.json khong co canh {canh}")
    return s["visual_start"], s["visual_duration"]


def chup(p, mocs, an, giu_toi=False):
    """hyperframes snapshot cac moc tren ban sao build/portrait da an chu; tra ve danh sach anh W x H."""
    b, ra = p / "build" / "bia", p / "qa" / "bia"
    if not (p / "build" / "portrait").exists():
        sys.exit("[LOI] Khong co build/portrait: dung --video RA.mp4 hoac --khung ANH.png")
    shutil.rmtree(b, ignore_errors=True)
    shutil.rmtree(ra, ignore_errors=True)
    try:
        shutil.copytree(p / "build" / "portrait", b)
        # pop-chu: chu bat (ÚI!, RẮC!); selector thuoc tinh cho video lam bang canh2d.js cu
        sel = ",".join([".cap", ".hd", "[data-nhan]", ".pop-chu", "text[font-weight='800']"]
                       + ([] if giu_toi else [".lop-toi", "rect[fill='#0a1633']"]) + an)
        f = b / "index.html"
        f.write_text(f.read_text(encoding="utf-8").replace(
            "</head>", f"<style>{sel}{{display:none!important;opacity:0!important}}</style></head>"), encoding="utf-8")
        lenh = shlex.join(["hyperframes", "snapshot", "--at", ",".join(map(str, mocs)), "--no-end", "-o", "../../qa/bia"])
        r = subprocess.run(["bash", "-c", f"source {shlex.quote(str(ENV))} && {lenh}"], cwd=b, capture_output=True, text=True)
        anh = sorted(ra.glob("frame-*.png"))
        if r.returncode or len(anh) != len(mocs):
            sys.exit("[LOI] hyperframes snapshot: " + (r.stdout + r.stderr)[-500:])
        return [Image.open(x).convert("RGB").resize((W, H)) for x in anh]
    finally:
        shutil.rmtree(b, ignore_errors=True)   # khong de ban sao lot vao du-an-nguon.zip


def vung_mat(p, mocs, khung, an, giu_toi):
    """Moi khung mot mat na L (255 = dau nhan vat, None = khong thay dau): chup lai cung moc voi dau bi an roi so."""
    return [tach_dau(fr, k) for fr, k in zip(khung, chup(p, mocs, an + ["[data-chibipy] [data-p='head']"], giu_toi))]


def tach_dau(fr, khong_dau):
    khac = ImageChops.difference(fr, khong_dau).convert("L").point(lambda v: 255 if v > 24 else 0)
    if not khac.getbbox():
        return None
    # lap lo (cho mat trung mau nen sau dau): noi khe, to nen tu ngoai vao, phan con lai la dau
    dac = khac.filter(ImageFilter.MaxFilter(9))
    nen = Image.new("L", (W + 2, H + 2), 0)
    nen.paste(dac, (1, 1))
    ImageDraw.floodfill(nen, (0, 0), 128)
    dac = nen.crop((1, 1, W + 1, H + 1)).point(lambda v: 0 if v == 128 else 255)
    return dac.filter(ImageFilter.MinFilter(9))


def che_mat(mat, hop):
    """Ti le diem anh mat (trong vung TikTok hien) bi hop chu de len."""
    vung = mat.crop((0, CAT[0], W, CAT[1]))
    tong = vung.histogram()[255]
    if not tong:
        return 0.0
    de = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(de)
    for _, r in hop:
        d.rectangle(r, fill=255)
    return ImageChops.multiply(vung, de.crop((0, CAT[0], W, CAT[1]))).histogram()[255] / tong


def cot_co_dau(mat):
    """Cac cot x co it nhat 80 px dau nhan vat (bo mau nho cua nhan vat ngoai khung lo vao mep)."""
    return [x for x in range(W) if mat.crop((x, 0, x + 1, H)).histogram()[255] >= 80]


def dau_con(mat, phong, tam_x, co, day):
    """Ti le vung dau (tren khung goc) con nam trong phan TikTok hien voi bo cuc nay (cung phep tinh voi bo_cuc)."""
    cot = cot_co_dau(mat)
    if not cot:
        return 1.0
    sach = Image.new("L", (W, H), 0)
    sach.paste(mat.crop((cot[0], 0, cot[-1] + 1, H)), (cot[0], 0))
    w = W / phong
    x0 = min(max(tam_x - w / 2, 0), W - w)
    y0, y1 = (H - H / phong + min(max((y - day + H * co) / co, 0), H) / phong for y in CAT)
    return sach.crop((round(x0), round(y0), round(x0 + w), round(y1))).histogram()[255] / sach.histogram()[255]


def chinh_phong(mat, bc, tam_x):
    """Bo cuc da canh giua theo dau (khi khong dat --tam-x) va giam --phong toi khi dau khong bi cat o mep tren,
    trai, phai; khong muc nao du thi lay muc giu duoc nhieu dau nhat."""
    if not mat or bc["phong"] <= 1:
        return bc
    cot = cot_co_dau(mat)
    if cot and tam_x is None:
        bc = {**bc, "tam_x": (cot[0] + cot[-1]) / 2}
    tot, z = (-1.0, bc), bc["phong"]
    while True:
        thu = {**bc, "phong": z}
        con = dau_con(mat, **thu)
        if con > tot[0]:
            tot = (con, thu)
        if con >= 0.99 or z <= 1:
            return tot[1]
        z = max(1.0, round(z - 0.05, 2))


def tu_video(mp4, mocs, tam):
    """Khung tu MP4 da xuat (ffmpeg) tai cac moc."""
    tam.mkdir(parents=True, exist_ok=True)
    kq = []
    for i, t in enumerate(mocs):
        o = tam / f"khung-video-{i:02d}.png"
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", str(mp4), "-frames:v", "1", str(o)],
                           capture_output=True, text=True)
        if r.returncode or not o.exists():
            sys.exit("[LOI] ffmpeg: " + r.stderr[-300:])
        kq.append(Image.open(o).convert("RGB").resize((W, H)))
        o.unlink()
    print("[CANH BAO] Khung lay tu MP4 co phu de chay vao hinh: xem qa/bia_kiem.jpg, tang --phong hoac doi --t",
          file=sys.stderr)
    return kq


# ------------------------------------------------------------------ bo cuc hinh
def do_sang(im):
    """Do sang trung binh 0..255 (kenh L)."""
    return ImageStat.Stat(im.convert("L")).mean[0]


def dat(src, y):
    """Dat `src` (rong W) vao bia W x H voi mep tren o `y`; khoang trong tren/duoi lap bang anh lat guong
    cua phan sat mep (lien mach voi hinh, khong lam mo, khong to mau don)."""
    h = src.height
    im = Image.new("RGB", (W, H))
    im.paste(src, (0, y))
    if y > 0:
        im.paste(src.crop((0, 0, W, min(y, h))).transpose(Image.FLIP_TOP_BOTTOM), (0, max(0, y - h)))
    duoi = H - (y + h)
    if duoi > 0:
        im.paste(src.crop((0, h - min(duoi, h), W, h)).transpose(Image.FLIP_TOP_BOTTOM), (0, y + h))
    return im


def dat_chu_the(fr, x, y, phong, cao):
    """Cat quanh chu the o (x, y) cua khung goc roi dat tam do vao (540, cao) tren bia; thieu thi lat guong.
    Dung khi chu che mat: keo nhan vat xuong duoi khoi chu (--chu-the, --cao)."""
    to = fr.resize((round(W * phong), round(H * phong)), Image.LANCZOS)
    x0 = min(max(round(x * phong - W / 2), 0), to.width - W)
    y0 = round(y * phong - cao)
    moi = Image.new("RGB", (W, H))
    giua = to.crop((x0, max(y0, 0), x0 + W, min(y0 + H, to.height)))
    top = max(-y0, 0)
    moi.paste(giua, (0, top))
    if top:
        moi.paste(giua.crop((0, 0, W, min(top, giua.height))).transpose(Image.FLIP_TOP_BOTTOM), (0, max(0, top - giua.height)))
    day = H - top - giua.height
    if day > 0:
        moi.paste(giua.crop((0, max(0, giua.height - day), W, giua.height)).transpose(Image.FLIP_TOP_BOTTOM), (0, top + giua.height))
    return moi


def bo_cuc(fr, phong=1.0, tam_x=W / 2, co=1.0, day=1680):
    """Phong quanh nhan vat (giu day khung) hoac thu nho ca khung, roi dat day khung o y = `day`."""
    if phong > 1:
        w, h = W / phong, H / phong
        x0 = min(max(tam_x - w / 2, 0), W - w)
        fr = fr.crop((round(x0), round(H - h), round(x0 + w), H)).resize((W, H), Image.LANCZOS)
    if co >= 1:
        return dat(fr, day - H)
    w, h = round(W * co), round(H * co)
    nho = fr.resize((w, h), Image.LANCZOS)
    src = Image.new("RGB", (W, h))
    x = (W - w) // 2
    if x:   # keo cot mep ra hai ben de nen va mat dat khong bi ho
        src.paste(nho.crop((0, 0, 1, h)).resize((x, h)), (0, 0))
        src.paste(nho.crop((w - 1, 0, w, h)).resize((W - w - x, h)), (x + w, 0))
    src.paste(nho, (x, 0))
    return dat(src, day - h)


def to_ung_vien(ra, mocs, khung, bc):
    """qa/bia-ung-vien.jpg (4 cot): moi o la phan TikTok hien (3:4) dung bo cuc bia (bc: moi khung mot bo cuc),
    ghi giay va do sang."""
    cot, w, h = 4, 300, 400
    sheet = Image.new("RGB", (cot * w, ((len(khung) + cot - 1) // cot) * h), (20, 20, 20))
    d = ImageDraw.Draw(sheet)
    for i, (m, im, b) in enumerate(zip(mocs, khung, bc)):
        x, y = (i % cot) * w, (i // cot) * h
        sheet.paste(bo_cuc(im, **b).crop((0, CAT[0], W, CAT[1])).resize((w, h)), (x, y))
        sg = do_sang(im)
        d.rectangle((x, y, x + 150, y + 26), fill=(0, 0, 0))
        d.text((x + 6, y + 6), f"--t {m}  sang {sg:.0f}", fill=(255, 120, 120) if sg < 85 else (255, 255, 255))
    out = ra / "qa" / "bia-ung-vien.jpg"
    sheet.save(out, quality=88)
    return out


# ------------------------------------------------------------------ chu
def ve_chu(lop, font, so, dau, dong, phu, vi_tri, ti=1.0):
    """Xep chu theo hop chu that len lop RGBA; tra ve [(ten, (x0, y0, x1, y1))] de kiem vung an toan."""
    d = ImageDraw.Draw(lop)
    rong = W - 2 * (AN_TOAN[2] + 30)

    def vua(s, co, vien):
        while True:
            f = ImageFont.truetype(font, co, index=so)
            b = d.textbbox((0, 0), s, font=f, anchor="la", stroke_width=vien)
            if b[2] - b[0] <= rong or co <= 30:
                return f, b
            co -= 4

    khoi = []   # (loai, chu, font, hop tuong doi, vien)
    if dau:
        khoi.append(("dau", dau, *vua(dau, round(54 * ti), 0), 0))
    for i, s in enumerate(dong):
        khoi.append((f"dong{i}", s, *vua(s, round((175 if i == 0 and len(dong) > 1 else 205) * ti), 16), 16))
    if phu:
        khoi.append(("phu", phu, *vua(phu, round(62 * ti), 0), 0))
    dem = {"dau": (40, 22), "phu": (32, 20)}   # dem ngang, dem doc cua ruy bang
    cao = [(b[3] - b[1]) + 2 * dem.get(k, (0, 0))[1] for k, _, _, b, _ in khoi]
    gian = 22
    tong = sum(cao) + gian * (len(khoi) - 1)
    y = AN_TOAN[0] + 40 if vi_tri == "tren" else AN_TOAN[1] - 40 - tong
    hop = []
    for (k, s, f, b, vien), c in zip(khoi, cao):
        tw = b[2] - b[0]
        if k in dem:
            dx, dy = dem[k]
            r = (W / 2 - tw / 2 - dx, y, W / 2 + tw / 2 + dx, y + c)
            d.rounded_rectangle(r, 36 if k == "dau" else 24, fill=VANG if k == "dau" else DO,
                                outline=MUC if k == "dau" else TRANG, width=6)
            d.text((W / 2 - tw / 2 - b[0], y + dy - b[1]), s, font=f, fill=MUC if k == "dau" else TRANG, anchor="la")
        else:
            r = (W / 2 - tw / 2, y, W / 2 + tw / 2, y + c)
            d.text((W / 2 - tw / 2 - b[0], y - b[1]), s, font=f, fill=TRANG if k == "dong0" and len(dong) > 1 else VANG,
                   anchor="la", stroke_width=vien, stroke_fill=MUC)
        hop.append(({"dau": "dong dau", "phu": "cau moc"}.get(k, "tieu de"), r))
        y += c + gian
    return hop


def lop_toi(im, hop, vi_tri, toi, mat=None):
    """Chuyen sac den sau khoi chu: dam `toi` trong vung chu ve phia mep, nhat dan ve 0 trong 110 px ve phia hinh
    (ngan, de khong lam toi mat nhan vat sat chu)."""
    if toi <= 0 or not hop:
        return im
    mask = Image.new("L", (1, H))
    y0, y1 = min(h[1][1] for h in hop), max(h[1][3] for h in hop)
    for y in range(H):
        k = (1 - (y - y1) / 110) if vi_tri == "tren" else (1 - (y0 - y) / 110)
        mask.putpixel((0, y), round(255 * toi * min(1, max(0, k))))
    mask = mask.resize((W, H))
    if mat:   # khong lam toi dau nhan vat
        mask = ImageChops.subtract(mask, mat)
    im.paste(Image.new("RGB", (W, H)), (0, 0), mask)
    return im


# ------------------------------------------------------------------ kiem
def kiem_bia(hop, day=1680, co=1.0, sang=None):
    """Tra ve (loi, canh_bao). Loi: chu tran vung an toan (khong ghi bia). Canh bao: chan bi TikTok che,
    dai lat guong lot vao vung hien, khung toi."""
    y0, y1, le = AN_TOAN
    loi = [f"{ten} {tuple(round(v) for v in r)} tran vung an toan (x {le}..{W - le}, y {y0}..{y1})"
           for ten, r in hop if r[0] < le or r[2] > W - le or r[1] < y0 or r[3] > y1]
    cb = []
    tren = day - round(H * co)
    if day > CAT[1]:
        cb.append(f"day khung video o y {day}: {day - CAT[1]} px duoi cung (chan nhan vat, mat dat) bi TikTok che; de --day 1680")
    if day < CAT[1] - 20:
        cb.append(f"day khung video o y {day}: dai lat guong duoi cao {CAT[1] - day} px lot vao vung TikTok hien")
    if tren > CAT[0]:
        cb.append(f"dau khung video o y {tren}: dai lat guong tren cao {tren - CAT[0]} px lot vao vung TikTok hien; tang --co")
    if sang is not None and sang < 85:
        cb.append(f"khung chup toi (do sang {sang:.0f}/255): chon khung sang hon bang --thu roi --t, hoac --sang 1.3")
    return loi, cb


def anh_kiem(im):
    """Bia 9:16 co vach cat 3:4 (do) va vung an toan (xanh), canh ban cat 3:4 dung kieu TikTok."""
    a = im.copy()
    d = ImageDraw.Draw(a)
    for y in CAT:
        d.line([(0, y), (W, y)], fill=(255, 0, 80), width=6)
    d.rectangle((AN_TOAN[2], AN_TOAN[0], W - AN_TOAN[2], AN_TOAN[1]), outline=(0, 200, 255), width=3)
    k = Image.new("RGB", (540 + 20 + 540, 960), "white")
    k.paste(a.resize((540, 960)), (0, 0))
    k.paste(im.crop((0, CAT[0], W, CAT[1])).resize((540, 720)), (560, 120))
    return k


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("--canh", default="s01")
    ap.add_argument("--tieu-de", default="")
    ap.add_argument("--phu", default="")
    ap.add_argument("--dau", default="")
    ap.add_argument("--t", "--at", dest="t", type=float, default=None,
                    help="giay chup (mac dinh 85%% canh); chon luc mat ro, khong bi tien canh che")
    ap.add_argument("--thu", type=int, default=0, help="chi chup N khung ung vien (2 den 12) roi dung")
    ap.add_argument("--phong", type=float, default=1.0)
    ap.add_argument("--tam-x", type=float, default=None, help="mac dinh: giua cac mat")
    ap.add_argument("--co", type=float, default=1.0)
    ap.add_argument("--chu-the", help="X,Y tam nhan vat trong khung goc 1080x1920: keo ve (540, --cao), dung voi --phong")
    ap.add_argument("--cao", type=int, default=1220, help="y cua tam chu the tren bia (dung voi --chu-the)")
    ap.add_argument("--vi-tri", choices=["tu", "tren", "duoi"], default="tu")
    ap.add_argument("--giu-toi", action="store_true", help="giu lop phu dem cua canh")
    ap.add_argument("--day", type=int, default=None, help="y cua day khung video tren bia (mac dinh 1680)")
    ap.add_argument("--dich", type=int, default=None, help="cu: --dich PX = --day 1920+PX")
    ap.add_argument("--sang", type=float, default=1.0)
    ap.add_argument("--toi", type=float, default=0.45)
    ap.add_argument("--an", action="append", default=[])
    nguon = ap.add_mutually_exclusive_group()
    nguon.add_argument("--khung", help="anh khung sach co san (bo qua hyperframes)")
    nguon.add_argument("--video", help="lay khung tu MP4 da xuat (co phu de chay vao hinh)")
    ap.add_argument("--ra", help="thu muc ghi (mac dinh PROJECT)")
    a = ap.parse_args()
    p = Path(a.project).expanduser().resolve()
    ra = Path(a.ra).expanduser().resolve() if a.ra else p
    dong = [s.strip() for s in a.tieu_de.split("|")]
    day = a.day if a.day is not None else (H + a.dich if a.dich is not None else CAT[1])
    if not a.thu and not a.tieu_de:
        sys.exit("[LOI] Thieu --tieu-de (chi --thu moi duoc bo)")
    if (len(dong) > 2 or not 1 <= a.phong <= 1.8 or not 0.5 <= a.co <= 1 or (a.phong > 1 and a.co < 1)
            or not 0 <= a.toi <= 0.8 or not 1440 <= day <= 2160 or not 0.5 <= a.sang <= 2):
        sys.exit("[LOI] --tieu-de toi da 2 dong; --phong 1..1.8; --co 0.5..1 (khong dung chung --phong); "
                 "--toi 0..0.8; --day 1440..2160; --sang 0.5..2")
    (ra / "qa").mkdir(parents=True, exist_ok=True)
    bc = {"phong": a.phong, "tam_x": W / 2 if a.tam_x is None else a.tam_x, "co": a.co, "day": day}

    if a.thu:
        if not 2 <= a.thu <= 12 or a.khung:
            sys.exit("[LOI] --thu tu 2 den 12, khong dung voi --khung")
        a0, d0 = canh_tl(p, a.canh)
        mocs = [round(a0 + d0 * (0.15 + 0.8 * i / (a.thu - 1)), 2) for i in range(a.thu)]   # 15% den 95% canh
        khung = tu_video(Path(a.video).expanduser().resolve(), mocs, ra / "qa") if a.video else chup(p, mocs, a.an, a.giu_toi)
        mats = [None] * len(mocs) if a.video or a.phong <= 1 else vung_mat(p, mocs, khung, a.an, a.giu_toi)
        print(to_ung_vien(ra, mocs, khung, [chinh_phong(m, bc, a.tam_x) for m in mats]))
        return

    font, so = tim_font("".join(dong) + a.phu + a.dau)
    mat = None
    if a.khung:
        fr = Image.open(a.khung).convert("RGB").resize((W, H))
    else:
        t = a.t if a.t is not None else round(sum(x * k for x, k in zip(canh_tl(p, a.canh), (1, 0.85))), 2)
        if a.video:
            fr = tu_video(Path(a.video).expanduser().resolve(), [t], ra / "qa")[0]
        else:
            fr = chup(p, [t], a.an, a.giu_toi)[0]
            mat = vung_mat(p, [t], [fr], a.an, a.giu_toi)[0]
    if a.chu_the:
        x, y = (float(v) for v in a.chu_the.split(","))
        fr = dat_chu_the(fr, x, y, a.phong, a.cao)
        if mat:
            mat = dat_chu_the(mat.convert("RGB"), x, y, a.phong, a.cao).convert("L").point(lambda v: 255 if v > 127 else 0)
        bc = {"phong": 1.0, "tam_x": W / 2, "co": 1.0, "day": H}
        day = H
    bc = chinh_phong(mat, bc, a.tam_x)
    if not a.chu_the and bc["phong"] != a.phong:
        print(f"giam --phong {a.phong} -> {bc['phong']} de khong cat dau nhan vat")
    if a.sang != 1:
        fr = ImageEnhance.Brightness(fr).enhance(a.sang)
    sang = do_sang(fr)

    mat_bia = bo_cuc(mat.convert("RGB"), **bc).convert("L").point(lambda v: 255 if v > 127 else 0) if mat else None
    im = bo_cuc(fr, **bc)

    def xep(vi_tri, ti=1.0):
        lop = Image.new("RGBA", (W, H), (0, 0, 0, 0))   # chu ve rieng: biet cho cua khoi chu roi moi lam toi nen
        return lop, ve_chu(lop, font, so, a.dau, dong, a.phu, vi_tri, ti)

    vi_tri, ti = "tren" if a.vi_tri == "tu" else a.vi_tri, 1.0
    if a.vi_tri == "tu" and mat_bia:
        diem = []   # (che mat, co chu, vi tri); lay co chu lon nhat che khong qua 2%, khong co thi che it nhat
        for k in (1.0, 0.85, 0.72):
            diem += [(che_mat(mat_bia, xep(v, k)[1]), k, v) for v in ("tren", "duoi")]
            if min(d[0] for d in diem) <= 0.02:
                break
        _, ti, vi_tri = min(diem, key=lambda d: d[0])
        print(f"vi tri chu: {vi_tri}, co chu {ti:.0%}")
    chu, hop = xep(vi_tri, ti)
    loi, cb = kiem_bia(hop, CAT[1] if a.chu_the else day, a.co, sang)   # --chu-the lap kin khung, khong bao dai day
    if mat_bia:
        che = che_mat(mat_bia, hop)
        if che > 0.10:
            cb.append(f"chu che {che:.0%} vung dau nhan vat: doi --vi-tri, --phong hoac chon khung khac (--t)")
        con = dau_con(mat, **bc)
        if con < 0.95:
            cb.append(f"dau nhan vat bi cat {1 - con:.0%} o mep phan TikTok hien: doi --tam-x, --day hoac chon khung khac (--t)")
    for c_ in cb:
        print("[CANH BAO] bia: " + c_, file=sys.stderr)
    if loi:
        for l_ in loi:
            print("[LOI] bia: " + l_, file=sys.stderr)
        sys.exit("[LOI] Bia khong ghi: rut ngan chu hoac doi --vi-tri")
    im = Image.alpha_composite(lop_toi(im, hop, vi_tri, a.toi, mat_bia).convert("RGBA"), chu).convert("RGB")
    im.save(ra / "bia_9x16.png")
    im.crop((0, CAT[0], W, CAT[1])).save(ra / "bia_3x4.png")
    anh_kiem(im).save(ra / "qa" / "bia_kiem.jpg", quality=88)
    for f in ("bia_9x16.png", "bia_3x4.png", "qa/bia_kiem.jpg"):
        print(ra / f)


if __name__ == "__main__":
    main()
