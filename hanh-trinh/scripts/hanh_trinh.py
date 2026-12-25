#!/usr/bin/env python3
"""Che do "nhat ky hanh trinh": tu canh quay dai cua nguoi dung dung thanh video ke lai theo moc.

  python3 hanh_trinh.py chuan-bi DU_AN CLIP [--xoay trai|phai|khong] [--cham TU:DEN:X:Y ...]
  python3 hanh_trinh.py khao-sat DU_AN CLIP [CLIP ...] [--moi 10]
  python3 hanh_trinh.py kiem DU_AN [--so SO.json]
  python3 hanh_trinh.py soat DU_AN [--canh s006,s007]   # 3 khung moi canh dat canh loi doc
  python3 hanh_trinh.py moc DU_AN CLIP TU:DEN:BUOC ...   # xem day quanh su kien de lay moc chinh xac
  python3 hanh_trinh.py dung DU_AN [--kho ngang|doc] [--preview] [--tieng-goc -20] [--so SO.json]
  python3 hanh_trinh.py so-moi SO.json --ten TEN [--nhan-moc Ngay]     # che do ngay: tao so hanh trinh
  python3 hanh_trinh.py so-xem SO.json                                 # trang thai de viet ngay tiep theo
  python3 hanh_trinh.py so-ghi SO.json DU_AN --tom-tat "..." [--ghi-de]  # sau khi duyet, them ngay nay vao so

Doc DU_AN/nhat-ky.json, scenes.json va (khi dung) timeline.json, voiceover.wav cua tts.py.
Moi muc nhat ky ung mot canh: lay doan [vao, ra] cua clip nguon, tua cho vua loi doc,
ghi nhan moc (vd "Ngay 3"); nhan "TUA xN" chi khi nhat ky co "nhan_tua": true. Co "nhac_goc" thi
nhac nen lay tu clip goc o toc do that, chay suot video. Xem SKILL.md.
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

TUA_NHAN = 1.5     # tu toc do nay thi hien nhan TUA
TUA_TOI_DA = 8.0   # tren muc nay nguoi xem khong theo kip: canh bao
CHAM_NHAT = 0.75   # cham hon muc nay thi giu khung cuoi thay vi keo cham
CAT_DAI = 12.0     # mot canh dai hon muc nay (giay loi doc) thi nen tach
AM_TIET = 4.1      # tieng/giay khi doc (uoc luong khi chua co timeline)
KHO = {"ngang": (1920, 1080), "doc": (1080, 1920)}
FPS = 30
NEN_LUFS = -32.0   # do to nhac goc lam nen
NOI = 1.5          # giay cross-fade giua cac doan nhac
# Cham AssistiveTouch cua iPhone: la phu mo co dinh, obs = G*nen + C theo ban kinh (px o anh cao 592),
# kenh BGR, G nhan 1000. Do tu mot ban quay man hinh that ngay 17/12/2026; may khac chua thu.
CHAM_CAO = 592
CHAM_G = ("404,404,424 " * 19 + "406,419,440 527,503,506 505,494,504 497,495,505 470,497,516 460,494,514 545,533,545 "
          "548,539,553 525,539,556 505,536,558 490,537,559 580,562,578 611,581,604 553,573,602 560,571,605 549,571,608 "
          "515,571,609 515,571,611 515,571,613 505,565,613 505,571,617 631,601,646 777,721,736 971,955,942").split()
CHAM_C = [97] * 19 + [86, 54, 52, 53, 54, 52, 41, 36, 35, 36, 36, 24] + [14] * 7 + [15, 15, 14, 14, 1]
CHAM_VIEN = (19.5, 30.5, 43.5)   # mep cac vong tron, va lai 2 px cho het vet
# doi script (vi tri nhan, bo loc) thi dung lai het canh
MA = hashlib.sha256(Path(__file__).read_bytes()).hexdigest()[:8]


def run(*cmd):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"[LOI] {cmd[0]}: {r.stderr.strip()[-600:]}")
    return r


def thong_tin(p):
    d = json.loads(run("ffprobe", "-v", "error", "-show_entries",
                       "format=duration:stream=codec_type,width,height:stream_side_data=rotation:stream_tags=rotate",
                       "-of", "json", p).stdout)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None)
    if not v:
        sys.exit(f"[LOI] {p}: khong co luong hinh")
    # ffmpeg tu xoay theo the (display matrix) truoc moi bo loc: tra ve kich thuoc da xoay
    goc = next((x["rotation"] for x in v.get("side_data_list", []) if "rotation" in x), None)
    goc = goc if goc is not None else v.get("tags", {}).get("rotate", 0)
    rong, cao = (v["height"], v["width"]) if round(float(goc)) % 180 == 90 else (v["width"], v["height"])
    return {"dai": float(d["format"]["duration"]), "rong": rong, "cao": cao,
            "co_tieng": any(s["codec_type"] == "audio" for s in d["streams"])}


def hms(t):
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:04.1f}"


def font(co):
    from PIL import ImageFont
    # fontsource tach dau tieng Viet thanh tap con rieng ma Pillow khong tu ghep, nen dung font day du.
    for ten in ("BeVietnamPro-ExtraBold.ttf", "NotoSans-Bold.ttf", "DejaVuSans-Bold.ttf"):
        try:
            return ImageFont.truetype(ten, co)
        except OSError:
            pass
    sys.exit("[LOI] khong co font du dau tieng Viet (da thu BeVietnamPro, NotoSans, DejaVuSans)")


def the_chu(chu, co, ra):
    from PIL import Image, ImageDraw
    f = font(co)
    l, t, r, b = f.getbbox(chu)
    pad = co // 3
    im = Image.new("RGBA", (r - l + 2 * pad, b - t + 2 * pad), (0, 0, 0, 150))
    ImageDraw.Draw(im).text((pad - l, pad - t), chu, font=f, fill=(255, 255, 255, 255))
    im.save(ra)


def doc_du_an(du):
    nk = json.loads((du / "nhat-ky.json").read_text(encoding="utf-8"))
    sc = json.loads((du / "scenes.json").read_text(encoding="utf-8"))["scenes"]
    tl = None
    if (du / "timeline.json").exists():
        tl = {s["id"]: s for s in json.loads((du / "timeline.json").read_text(encoding="utf-8"))["scenes"]}
    return nk, sc, tl


def duong(du, p):
    p = Path(p)
    return p if p.is_absolute() else du / p


def xoa_cham(khung, ds, t, mau):
    """Go cham tren mot khung BGR. ds: (tu, den, x, y). mau: {(x, y): o anh sach lay luc cham o cho khac}."""
    import cv2
    import numpy as np
    cao, rong = khung.shape[:2]
    k = cao / CHAM_CAO
    r = int(round(50 * k))
    yy, xx = np.mgrid[-r:r, -r:r]
    d = np.hypot(xx, yy) / k
    for tu, den, x, y in ds:
        o_cu = (slice(y - r, y + r), slice(x - r, x + r))
        if not tu <= t < den:
            # giu o sach moi nhat truoc khi cham toi cho nay (khung dau co the la man hinh dien thoai)
            if t < tu and all(not (a <= t < b) or np.hypot(x - c, y - e) > 2 * r for a, b, c, e in ds):
                mau[(x, y)] = khung[o_cu].copy()
            continue
        o = khung[o_cu]
        giua = o[r - r // 5:r + r // 5, r - r // 5:r + r // 5]
        dia = (d <= 47).astype(np.uint8) * 255
        if giua.mean() > 225:  # dang bi cham: cham trang dac, khong giai nguoc duoc
            if (x, y) in mau:
                m = cv2.GaussianBlur(dia, (5, 5), 1).astype(np.float32)[..., None] / 255
                khung[o_cu] = (o * (1 - m) + mau[(x, y)] * m).astype(np.uint8)
            else:
                khung[o_cu] = cv2.inpaint(o, dia, 5, cv2.INPAINT_TELEA)
            continue
        ban_kinh = np.arange(len(CHAM_C) + 1)
        g = np.array([[int(v) / 1000 for v in b.split(",")] for b in CHAM_G] + [[1, 1, 1]])
        c = np.array(CHAM_C + [0], dtype=float)
        G = np.dstack([np.interp(d, ban_kinh, g[:, i]) for i in range(3)])
        C = np.interp(d, ban_kinh, c)[..., None]
        v = np.clip((o - C) / G, 0, 255).astype(np.uint8)
        vien = np.any([np.abs(d - b) < 1.7 for b in CHAM_VIEN], axis=0).astype(np.uint8) * 255
        khung[o_cu] = cv2.inpaint(v, vien, 2, cv2.INPAINT_TELEA)


def doc_cham(ds, rong, cao):
    ra = []
    r = int(round(50 * cao / CHAM_CAO))
    for x in ds:
        try:
            tu, den, cx, cy = (float(v) for v in x.split(":"))
        except ValueError:
            sys.exit(f"[LOI] --cham '{x}': dang TU:DEN:X:Y (giay, giay, pixel tam cham sau khi xoay)")
        if not (r <= cx <= rong - r and r <= cy <= cao - r and tu < den):
            sys.exit(f"[LOI] --cham '{x}': tam phai cach mep it nhat {r} px (khung {rong}x{cao}) va TU < DEN")
        ra.append((tu, den, int(cx), int(cy)))
    return ra


def chuan_bi(du, clip, xoay, cham):
    """Xoay ban quay man hinh, go cham AssistiveTouch, xuat trang anh dau va cuoi de tim man hinh dien thoai."""
    du.mkdir(parents=True, exist_ok=True)
    (du / "nguon").mkdir(exist_ok=True)
    (du / "qa").mkdir(exist_ok=True)
    tt = thong_tin(clip)
    loc = {"trai": "transpose=2,", "phai": "transpose=1,", "khong": ""}[xoay] + "scale=trunc(iw/2)*2:trunc(ih/2)*2,"
    ra = du / "nguon" / f"{Path(clip).stem}-cb.mp4"
    ma_hoa = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-g", "60", "-pix_fmt", "yuv420p"]
    tieng = ["-c:a", "aac", "-b:a", "160k"]
    xoayd = xoay != "khong"
    rong, cao = (tt["cao"], tt["rong"]) if xoayd else (tt["rong"], tt["cao"])
    rong, cao = rong // 2 * 2, cao // 2 * 2
    ds = doc_cham(cham, rong, cao)
    if not ds:
        run("ffmpeg", "-v", "error", "-y", "-i", clip, "-vf", f"{loc}fps={FPS}", *ma_hoa, *tieng, ra)
    else:
        import numpy as np
        vao = subprocess.Popen(["ffmpeg", "-v", "error", "-i", str(clip), "-vf", f"{loc}fps={FPS}",
                                "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
        lenh = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{rong}x{cao}",
                "-r", str(FPS), "-i", "-", "-i", str(clip), "-map", "0:v", "-map", "1:a?", *ma_hoa, *tieng, str(ra)]
        ghi = subprocess.Popen(lenh, stdin=subprocess.PIPE)
        mau, i = {}, 0
        while True:
            b = vao.stdout.read(rong * cao * 3)
            if len(b) < rong * cao * 3:
                break
            khung = np.frombuffer(b, np.uint8).reshape(cao, rong, 3).copy()
            xoa_cham(khung, ds, i / FPS, mau)
            try:
                ghi.stdin.write(khung.tobytes())
            except BrokenPipeError:
                vao.kill()
                break
            i += 1
        try:
            ghi.stdin.close()
        except BrokenPipeError:
            pass
        if vao.wait() or ghi.wait() or not i:
            sys.exit("[LOI] ffmpeg loi khi go cham")
    dai = thong_tin(ra)["dai"]
    for ten, tu in (("dau", 0.0), ("cuoi", max(0.0, dai - 8))):
        run("ffmpeg", "-v", "error", "-y", "-ss", f"{tu:.2f}", "-t", "8", "-i", ra, "-vf",
            "fps=4,scale=256:-2,tile=8x4", "-frames:v", "1", du / "qa" / f"chuan-bi-{ten}.jpg")
    print(f"{ra} ({rong}x{cao}, {hms(dai)})")
    print(f"Xem qa/chuan-bi-dau.jpg (tu 0 s) va qa/chuan-bi-cuoi.jpg (tu {max(0.0, dai - 8):.2f} s), moi o 0,25 s: "
          "man hinh chinh, vach vuot o day, thong bao thi de ngoai \"vao\"/\"ra\" va \"nhac_goc\".")


def dung_nen(du, nk, dai, ra):
    """Ghep cac doan "nhac_goc" o toc do that thanh mot lop nen dai dung bang video."""
    vao, fc, co = [], [], 0.0
    ds = nk["nhac_goc"]
    for k, x in enumerate(ds):
        nguon = duong(du, nk["nguon"][x["nguon"]])
        tu, den = float(x["tu"]), float(x["den"])
        con = dai - co + (NOI if k else 0)
        lay = min(den - tu, con + 0.1)
        r = subprocess.run(["ffmpeg", "-hide_banner", "-ss", str(tu), "-t", f"{lay:.3f}", "-i", str(nguon), "-vn",
                            "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
        do = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
        if not do or float(do[-1]) < -65:
            sys.exit(f"[LOI] nhac_goc {tu}-{den}: khong do duoc do to (doan im lang hoac clip khong co tieng)")
        vao += ["-ss", str(tu), "-t", f"{lay:.3f}", "-i", nguon]
        fc.append(f"[{k}:a]volume={NEN_LUFS - float(do[-1]):.1f}dB,aresample=48000,aformat=channel_layouts=stereo[a{k}]")
        co += lay - (NOI if k else 0)
        if co >= dai:
            break
    if co < dai - 0.05:
        sys.exit(f"[LOI] \"nhac_goc\" moi duoc {co:.1f}s, video dai {dai:.1f}s: them doan")
    cuoi = "a0"
    for k in range(1, len(fc)):
        fc.append(f"[{cuoi}][a{k}]acrossfade=d={NOI}[n{k}]")
        cuoi = f"n{k}"
    fc.append(f"[{cuoi}]afade=t=in:d=0.5,afade=t=out:st={max(0.0, dai - 2.5):.2f}:d=2.5,apad,atrim=0:{dai:.3f}[nen]")
    run("ffmpeg", "-v", "error", "-y", *vao, "-filter_complex", ";".join(fc), "-map", "[nen]", ra)


def khao_sat(du, clips, moi):
    qa = du / "qa" / "khao-sat"
    qa.mkdir(parents=True, exist_ok=True)
    kq = {}
    for i, c in enumerate(clips):
        ma = chr(ord("a") + i)
        tt = thong_tin(c)
        for cu in qa.glob(f"{ma}-*.jpg"):
            cu.unlink()
        # moi anh ghi ma clip va moc giay de dien thang vao "vao"/"ra"
        tam = qa / f".{ma}"
        tam.mkdir(exist_ok=True)
        run("ffmpeg", "-v", "error", "-y", "-i", c, "-vf", f"fps=1/{moi}:round=up,scale=320:-2",
            "-q:v", "4", tam / "%05d.jpg")
        from PIL import Image, ImageDraw
        anh = sorted(tam.glob("*.jpg"))
        f = font(16)
        for k in range(0, len(anh), 30):
            nhom = [Image.open(a).convert("RGB") for a in anh[k:k + 30]]
            w, h = nhom[0].size
            trang = Image.new("RGB", (w * 5, h * ((len(nhom) + 4) // 5)))
            for j, im in enumerate(nhom):
                d = ImageDraw.Draw(im)
                nhan = f"{ma} {(k + j) * moi:g}s"
                d.rectangle(d.textbbox((4, 4), nhan, font=f), fill=(0, 0, 0))
                d.text((4, 4), nhan, font=f, fill=(255, 255, 0))
                trang.paste(im, (w * (j % 5), h * (j // 5)))
            trang.save(qa / f"{ma}-{k // 30 + 1:02d}.jpg", quality=80)
        for a in anh:
            a.unlink()
        tam.rmdir()
        kq[ma] = {"duong_dan": str(Path(c).resolve()), **tt}
        print(f"{ma}: {hms(tt['dai'])} {tt['rong']}x{tt['cao']}, {len(anh)} anh -> {qa}/{ma}-*.jpg")
    (du / "khao-sat.json").write_text(json.dumps(kq, ensure_ascii=False, indent=1), encoding="utf-8")


def tach_cau(loi):
    return [c.strip() for c in re.split(r"(?<=[.!?\u2026])\s+", (loi or "").strip()) if c.strip()]


def doc_so(p, tru=None):
    """So hanh trinh (che do ngay). tru: ma du an cua chinh video dang kiem, bo muc cu cua no."""
    p = Path(p)
    if not p.exists():
        sys.exit(f"[LOI] Khong thay so hanh trinh: {p} (tao bang: hanh_trinh.py so-moi)")
    try:
        so = json.loads(p.read_text(encoding="utf-8"))
        assert so.get("ver") == 1 and isinstance(so.get("ngay"), list)
    except (ValueError, AssertionError):
        sys.exit(f"[LOI] {p}: khong phai so hanh trinh (ver 1)")
    tt, moc_cuoi = {}, None
    for e in so["ngay"]:
        if tru and e.get("id") == tru:
            continue
        if isinstance(e.get("moc_den"), (int, float)):
            moc_cuoi = e["moc_den"] if moc_cuoi is None else max(moc_cuoi, e["moc_den"])
        for x in e.get("tuyen", []):
            r = tt.setdefault(x["id"], {"cai": False, "tra": False, "nhac": 0})
            if x["buoc"] == "nhac":
                r["nhac"] += 1
            elif x["buoc"] in ("cai", "tra"):
                r[x["buoc"]] = True
    return {"so": so, "ten": so.get("tuyen", {}), "tt": tt, "moc_cuoi": moc_cuoi, "duong": p}


def so_moi(p, ten, nhan_moc):
    p = Path(p)
    if p.exists():
        sys.exit(f"[LOI] {p} da co; khong ghi de so cu")
    p.parent.mkdir(parents=True, exist_ok=True)  # ngay dau: thu muc du an co the chua co
    p.write_text(json.dumps({"ver": 1, "ten": ten, "nhan_moc": nhan_moc, "tuyen": {}, "ngay": []},
                            ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Da tao {p}. Giu file nay, gui kem clip moi moi ngay.")


def so_xem(p):
    d = doc_so(p)
    so = d["so"]
    print(f"{so.get('ten')}: {len(so['ngay'])} video, {so.get('nhan_moc', 'Ngay')} cuoi: "
          f"{d['moc_cuoi'] if d['moc_cuoi'] is not None else '-'}")
    for t, ten in d["ten"].items():
        r = d["tt"].get(t, {"cai": False, "tra": False, "nhac": 0})
        print(f"  tuyen {t} ({ten}): " + ("da tra" if r["tra"] else "dang chay" if r["cai"] else "chua cai")
              + f", nhac {r['nhac']} lan")
    for e in so["ngay"][-3:]:
        print(f"  [{e.get('moc_tu')}-{e.get('moc_den')}] {e.get('tom_tat')}")
    if so["ngay"]:
        print(f"Cau treo gan nhat: {so['ngay'][-1].get('cau_treo')}")


def so_ghi(p, du, tom_tat, ghi_de):
    if len((tom_tat or "").strip()) < 5:
        sys.exit("[LOI] Can --tom-tat (mot hai cau: ngay nay xay ra gi), de ngay sau noi tiep")
    if kiem(du, in_ra=False, so=p):
        kiem(du, so=p)
        sys.exit("[LOI] Kiem chua dat; sua truoc khi ghi so")
    nk, sc, _ = doc_du_an(du)
    ma = du.resolve().name
    d = doc_so(p)
    so = d["so"]
    if any(e.get("id") == ma for e in so["ngay"]) and not ghi_de:
        sys.exit(f"[LOI] Du an '{ma}' da co trong so; --ghi-de chi khi ghi lai chinh video nay")
    vt = next((k for k, e in enumerate(so["ngay"]) if e.get("id") == ma), None)  # ghi de: giu dung cho cu
    so["ngay"] = [e for e in so["ngay"] if e.get("id") != ma]
    mocs = [m["moc"] for m in nk.get("muc", []) if isinstance(m.get("moc"), (int, float))]
    sk = []
    for m in nk.get("muc", []):
        for nhan in m.get("tuyen", []):
            t, _, b = nhan.partition(":")
            sk.append({"id": t, "buoc": b, "canh": m.get("canh")})
    for t in nk.get("tuyen", []):
        so.setdefault("tuyen", {}).setdefault(t["id"], t.get("ten", t["id"]))
    cau = tach_cau(sc[-1].get("narration", "")) if sc else []
    so["ngay"].insert(len(so["ngay"]) if vt is None else vt,
                      {"id": ma, "moc_tu": min(mocs) if mocs else None, "moc_den": max(mocs) if mocs else None,
                       "tom_tat": tom_tat.strip(), "cau_treo": cau[-1] if cau else "", "tuyen": sk})
    Path(p).write_text(json.dumps(so, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Da ghi '{ma}' vao {p} ({len(so['ngay'])} video). Gui file so cho nguoi dung giu cho ngay sau.")


def kiem(du, in_ra=True, so=None):
    nk, sc, tl = doc_du_an(du)
    ds = doc_so(so, du.resolve().name) if so else None
    loi, cb = [], []
    nguon = {}
    for k, p in nk.get("nguon", {}).items():
        if not duong(du, p).exists():
            loi.append(f"nguon '{k}': khong thay file {p}")
        else:
            nguon[k] = thong_tin(duong(du, p))
    muc = {}
    for m in nk.get("muc", []):
        if m.get("canh") in muc:
            loi.append(f"{m.get('canh')}: hai muc nhat ky cung mot canh")
        muc[m.get("canh")] = m
    ids = [s["id"] for s in sc]
    for i in ids:
        if i not in muc:
            loi.append(f"{i}: canh co loi doc nhung khong co muc nhat ky")
    for i in muc:
        if i not in ids:
            loi.append(f"{i}: muc nhat ky khong co canh trong scenes.json")
    ten_tuyen = {t["id"]: t.get("ten", t["id"]) for t in nk.get("tuyen", [])}
    if ds:
        for t, ten in ds["ten"].items():
            ten_tuyen.setdefault(t, ten)
    buoc = {t: [] for t in ten_tuyen}
    tong_nen = 0.0
    for k, x in enumerate(nk.get("nhac_goc", [])):
        tt = nguon.get(x.get("nguon"))
        try:
            tu, den = float(x.get("tu", -1)), float(x.get("den", -1))
        except (TypeError, ValueError):
            loi.append(f"nhac_goc {x}: \"tu\", \"den\" phai la so giay")
            continue
        tong_nen += den - tu - (NOI if k else 0)
        if tt is None or not 0 <= tu < den <= tt["dai"] + 0.05 or den - tu <= 2 * NOI:
            loi.append(f"nhac_goc {x}: can \"nguon\" da khai, \"tu\" < \"den\" trong clip, doan dai hon {2 * NOI:g}s")
        elif not tt["co_tieng"]:
            loi.append(f"nhac_goc {x}: clip khong co tieng")
    moc_truoc, tong_goc, tong_ra = None, 0.0, 0.0
    for s in sc:
        m = muc.get(s["id"])
        if not m:
            continue
        i = s["id"]
        try:
            vao, ra = float(m.get("vao", -1)), float(m.get("ra", -1))
        except (TypeError, ValueError):
            loi.append(f"{i}: \"vao\", \"ra\" phai la so giay")
            continue
        tt = nguon.get(m.get("nguon"))
        if tt is None:
            loi.append(f"{i}: nguon '{m.get('nguon')}' khong co")
            continue
        if not 0 <= vao < ra <= tt["dai"] + 0.05:
            loi.append(f"{i}: doan {vao}-{ra} khong nam trong clip (0-{tt['dai']:.1f})")
            continue
        dai = (tl[i]["visual_duration"] if tl and i in tl
               else max(1.0, len(s["narration"].split()) / AM_TIET))
        v = (ra - vao) / dai
        tong_goc += ra - vao
        tong_ra += dai
        if v > TUA_TOI_DA:
            cb.append(f"{i}: tua x{v:.1f} (tren x{TUA_TOI_DA:g}), rut doan hoac tach canh")
        if v < CHAM_NHAT:
            loi.append(f"{i}: doan {ra - vao:.1f}s ngan hon loi doc {dai:.1f}s qua nhieu (se dung hinh)")
        if dai > CAT_DAI:
            cb.append(f"{i}: {dai:.0f}s cho mot doan, nen tach de hinh doi theo loi")
        moc = m.get("moc")
        if (isinstance(moc, (int, float)) and moc_truoc is None and ds and ds["moc_cuoi"] is not None
                and moc < ds["moc_cuoi"] and not m.get("hoi_tuong")):
            cb.append(f"{i}: moc {moc} lui so voi {ds['moc_cuoi']} trong so (co y thi them \"hoi_tuong\": true)")
        if isinstance(moc, (int, float)) and moc_truoc is not None and moc < moc_truoc and not m.get("hoi_tuong"):
            cb.append(f"{i}: moc {moc} lui so voi {moc_truoc} (co y thi them \"hoi_tuong\": true)")
        if isinstance(moc, (int, float)):
            moc_truoc = moc
        for nhan in m.get("tuyen", []):
            t, _, b = nhan.partition(":")
            if t not in buoc or b not in ("cai", "nhac", "tra"):
                loi.append(f"{i}: the tuyen '{nhan}' sai (dang <id>:cai|nhac|tra, id khai o \"tuyen\""
                           + (")" if so else "; che do ngay thi them --so SO.json)"))
            else:
                buoc[t].append((b, i))
    for t, dsb in buoc.items():
        cac = [b for b, _ in dsb]
        if ds and t in ds["tt"]:
            # che do ngay: tuyen da co trong so; chi cai, nhac, tra mot lan moi phan
            cu = ds["tt"][t]
            if "cai" in cac and cu["cai"]:
                loi.append(f"tuyen '{ten_tuyen[t]}': da cai o ngay truoc trong so, khong cai lai (dung \"nhac\")")
            if "tra" in cac and cu["tra"]:
                loi.append(f"tuyen '{ten_tuyen[t]}': da tra o ngay truoc trong so")
            if "tra" in cac and not cu["cai"] and "cai" not in cac:
                loi.append(f"tuyen '{ten_tuyen[t]}': tra khi chua cai (so khong co phan cai)")
            if "cai" in cac and "tra" in cac and cac.index("cai") > cac.index("tra"):
                loi.append(f"tuyen '{ten_tuyen[t]}': tra truoc khi cai")
            continue
        if ds and "cai" not in cac and "tra" in cac:
            loi.append(f"tuyen '{ten_tuyen[t]}': tra khi chua cai (so khong co phan cai)")
            continue
        if ds:
            # che do ngay: mot video khong can du cai va tra
            if "cai" in cac and "tra" in cac and cac.index("cai") > cac.index("tra"):
                loi.append(f"tuyen '{ten_tuyen[t]}': tra truoc khi cai")
            continue
        if "cai" not in cac or "tra" not in cac:
            cb.append(f"tuyen '{ten_tuyen[t]}': thieu " + ("phan cai" if "cai" not in cac else "phan tra"))
        elif cac.index("cai") > cac.index("tra"):
            loi.append(f"tuyen '{ten_tuyen[t]}': tra truoc khi cai")
    if nk.get("nhac_goc") and tong_ra and tong_nen < tong_ra - 0.05:
        # dung_nen cung bao loi nay, nhung chi sau khi da dung het canh
        (loi if tl else cb).append(f"\"nhac_goc\" ghep duoc {tong_nen:.1f}s (tru {NOI:g}s noi moi doan), video "
                                   f"{'dai' if tl else 'uoc'} {tong_ra:.1f}s: them doan")
    if in_ra:
        for x in loi:
            print("[LOI]", x)
        for x in cb:
            print("[CANH BAO]", x)
        if tong_ra:
            print(f"{len(sc)} canh, lay {tong_goc / 60:.1f} phut goc, ra khoang {tong_ra / 60:.1f} phut "
                  f"({'theo timeline' if tl else 'uoc luong theo so tieng'}); {len(loi)} loi, {len(cb)} canh bao")
    return loi


def trang_khung(hang, ra, cot, moi_trang):
    """Ghep trang anh. hang: [(danh sach (nguon, giay), chu)]; chu la chuoi (toi da 4 dong duoi hang)
    hoac danh sach nhan, moi khung mot nhan. Khung khong doc duoc thi bao loi, khong de trang trang."""
    import io
    import textwrap
    from concurrent.futures import ThreadPoolExecutor

    from PIL import Image, ImageDraw

    def lay(x):
        r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{x[1]:.3f}", "-i", str(x[0]), "-frames:v", "1",
                            "-vf", f"scale={rong}:-2", "-f", "image2pipe", "-c:v", "mjpeg", "-"],
                           capture_output=True)
        return Image.open(io.BytesIO(r.stdout)).convert("RGB") if r.stdout else None

    # clip doc: khung hep hon; gioi han trang khoang 1600x2550 de xem con doc duoc chu
    ti_le = max(t["cao"] / t["rong"] for t in map(thong_tin, {x[0] for h in hang for x in h[0]}))
    rong = 260 if ti_le <= 1 else 160
    so_cot = max(1, 1600 // (rong * cot + 10))
    moi_trang = min(moi_trang, so_cot * max(1, int(2550 // (rong * ti_le + 64))))
    f = font(13)
    ra.mkdir(parents=True, exist_ok=True)
    for cu in ra.glob("*.jpg"):
        cu.unlink()
    hong = []
    with ThreadPoolExecutor(2) as nhom:
        for k in range(0, len(hang), moi_trang):
            khoi = hang[k:k + moi_trang]
            anh = [list(nhom.map(lay, h[0])) for h in khoi]
            hong += [f"{Path(x[0]).name} {x[1]:g}s" for h, ds in zip(khoi, anh) for x, a in zip(h[0], ds) if not a]
            cao = max((a.height for ds in anh for a in ds if a), default=rong * 9 // 16)
            o_rong, o_cao = rong * cot + 10, cao + 64
            so_hang = (len(khoi) + so_cot - 1) // so_cot
            trang = Image.new("RGB", (o_rong * so_cot, o_cao * so_hang), "white")
            d = ImageDraw.Draw(trang)
            for j, (h, ds) in enumerate(zip(khoi, anh)):
                x, y = (j // so_hang) * o_rong, (j % so_hang) * o_cao
                for c, a in enumerate(ds):
                    if a:
                        trang.paste(a, (x + c * rong, y))
                if not isinstance(h[1], str):
                    for c, nhan in enumerate(h[1]):
                        d.text((x + c * rong + 3, y + cao), nhan, font=f, fill="black")
                    continue
                # so chu moi dong theo be rong that cua chu, de khong tran sang cot ben
                so_chu = int(cot * rong / (1.08 * f.getlength(h[1]) / len(h[1])))
                for n, dong in enumerate(textwrap.wrap(h[1], so_chu, max_lines=4, placeholder=" ...")):
                    d.text((x + 3, y + cao + n * 15), dong, font=f, fill="black")
            trang.save(ra / f"{k // moi_trang + 1:02d}.jpg", quality=80)
    if hong:
        sys.exit(f"[LOI] {len(hong)} khung khong doc duoc (ngoai clip hoac file hong): {', '.join(hong[:8])}")
    return len(list(ra.glob("*.jpg")))


def soat(du, canh):
    """Moi canh: 3 khung nguon (15, 50, 85%) canh loi doc, de bat loi noi mot dang hinh mot neo."""
    nk, sc, _ = doc_du_an(du)
    muc = {m.get("canh"): m for m in nk.get("muc", [])}
    chon = {x.strip() for x in canh.split(",") if x.strip()} if canh else None
    la = chon - (set(muc) & {s["id"] for s in sc}) if chon else None
    if la:
        sys.exit(f"[LOI] --canh: khong co canh {', '.join(sorted(la))}")
    hang = []
    for s in sc:
        i = s["id"]
        if chon and i not in chon:
            continue
        if i not in muc:
            print(f"[CANH BAO] {i}: chua co muc nhat ky, khong soat")
            continue
        m = muc[i]
        # soat chay truoc kiem nen nhat ky co the con sai: bao ro canh nao
        try:
            vao, ra = float(m["vao"]), float(m["ra"])
            nguon = duong(du, nk["nguon"][m["nguon"]])
        except (KeyError, TypeError, ValueError):
            sys.exit(f"[LOI] {i}: \"nguon\", \"vao\" hoac \"ra\" thieu hay sai (chay kiem de xem du loi)")
        hang.append(([(nguon, vao + p * (ra - vao)) for p in (.15, .5, .85)],
                     f"{i} [{vao:g}-{ra:g}] {s['narration']}"))
    if not hang:
        sys.exit("[LOI] khong co canh nao de soat")
    so = trang_khung(hang, du / "qa" / "soat", 3, 24)
    print(f"{len(hang)} canh -> {so} trang o qa/soat/")


def moc(du, clip, khoang):
    """Xem day quanh mot su kien: moi khung mot nhan giay."""
    hang = []
    for x in khoang:
        try:
            tu, den, buoc = (float(v) for v in x.split(":"))
            assert buoc > 0 and 0 <= tu <= den
        except (ValueError, AssertionError):
            sys.exit(f"[LOI] '{x}': dang TU:DEN:BUOC (giay)")
        k = 0
        while tu + k * buoc <= den + 1e-6:
            t = tu + k * buoc
            hang.append(((clip, t), f"{t:g}s"))
            k += 1
    gom = [([h[0] for h in hang[i:i + 6]], [h[1] for h in hang[i:i + 6]])
           for i in range(0, len(hang), 6)]
    so = trang_khung(gom, du / "qa" / "moc", 6, 16)
    print(f"{len(hang)} khung -> {so} trang o qa/moc/ (moc giay ghi duoi tung khung)")


def atempo(v):
    ds = []
    while v > 2.0:
        ds.append(2.0)
        v /= 2.0
    while v < 0.5:
        ds.append(0.5)
        v /= 0.5
    return ",".join(f"atempo={x:.5f}" for x in ds + [v])


def dung(du, kho, preview, db_goc, so=None):
    if kiem(du, in_ra=False, so=so):
        kiem(du, so=so)
        sys.exit("[LOI] sua nhat ky truoc khi dung")
    nk, sc, tl = doc_du_an(du)
    if not tl or not (du / "voiceover.wav").exists():
        sys.exit("[LOI] chua co timeline.json / voiceover.wav: chay tts.py truoc")
    muc = {m["canh"]: m for m in nk["muc"]}
    W, H = KHO[kho]
    if preview:
        W, H = W // 2, H // 2
    tam = du / "build" / f"hanh-trinh-{kho}{'-xt' if preview else ''}"
    tam.mkdir(parents=True, exist_ok=True)
    nhan_moc = nk.get("nhan_moc", "Ngày")
    ds, moi = [], 0
    if nk.get("nhac_goc"):
        db_goc = -60.0  # da co nhac nen lien mach: tat tieng rieng tung doan (tua nhanh nghe meo)
    for s in sc:
        i, m, t = s["id"], muc[s["id"]], tl[s["id"]]
        nguon = duong(du, nk["nguon"][m["nguon"]])
        tt = thong_tin(nguon)
        # so khung tinh tu moc cong don de khong troi tieng so voi hinh
        dau = round(t["visual_start"] * FPS)
        n = round((t["visual_start"] + t["visual_duration"]) * FPS) - dau
        dai = n / FPS
        lay = float(m["ra"]) - float(m["vao"])
        v = max(CHAM_NHAT, lay / dai)
        chu_moc = m.get("nhan") or (f"{nhan_moc} {m['moc']}" if m.get("moc") is not None else "")
        # mot so le duoi x10 (x1,5 khong lam tron thanh x2), tu x10 lay so nguyen lam tron xuong
        chu_tua = (f"TUA x{int(v)}" if v >= 10 else f"TUA x{int(v * 10) / 10:g}".replace(".", ",")) if v >= TUA_NHAN and nk.get("nhan_tua") else ""
        st = nguon.stat()
        ky = hashlib.sha256(json.dumps([str(nguon), st.st_size, st.st_mtime, m["vao"], m["ra"], n, chu_moc,
                                        chu_tua, W, H, db_goc, MA]).encode()).hexdigest()[:16]
        ra = tam / f"{i}-{ky}.mkv"
        ds.append(ra)
        if ra.exists():
            continue
        for cu in tam.glob(f"{i}-*"):
            cu.unlink()
        vao = ["-ss", m["vao"], "-t", f"{lay:.3f}", "-i", nguon]
        goc = f"[0:v]setpts=(PTS-STARTPTS)/{v:.5f},fps={FPS}"
        if W / H < tt["rong"] / tt["cao"] - 0.05:  # nguon rong hon khung: nen mo + hinh giua
            fc = (f"{goc},split[x][y];[x]scale={W // 4}:{H // 4}:force_original_aspect_ratio=increase,"
                  f"crop={W // 4}:{H // 4},boxblur=6,scale={W}:{H},eq=brightness=-0.15[nen];"
                  f"[y]scale={W}:-2[giua];[nen][giua]overlay=0:(H-h)/2[v0]")
        else:
            fc = (f"{goc},scale={W}:{H}:force_original_aspect_ratio=decrease,"
                  f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2[v0]")
        cuoi, k = "v0", 1
        le = min(W, H) // 30
        tren = le if kho == "ngang" else H // 9  # 9:16: tranh vung giao dien cua nen tang
        for chu, co, xy in ((chu_moc, min(W, H) // 16, f"{le}:{tren}"),
                            (chu_tua, min(W, H) // 20, f"{le}:{tren + min(W, H) // 9}")):
            if not chu:
                continue
            png = tam / f"{i}-{k}.png"
            the_chu(chu, co, png)
            vao += ["-i", png]
            fc += f";[{cuoi}][{k}:v]overlay={xy}[v{k}]"
            cuoi = f"v{k}"
            k += 1
        fc += f";[{cuoi}]tpad=stop_mode=clone:stop_duration={dai:.3f},format=yuv420p[v]"
        if tt["co_tieng"] and v <= 4 and db_goc > -60:
            fc += f";[0:a]{atempo(v)},volume={db_goc}dB,aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:{dai:.5f}[a]"
        else:
            fc += f";anullsrc=r=48000:cl=stereo,atrim=0:{dai:.5f}[a]"
        run("ffmpeg", "-v", "error", "-y", *vao, "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
            "-frames:v", n, "-c:v", "libx264", "-preset", "veryfast" if preview else "medium",
            "-crf", 28 if preview else 20, "-c:a", "pcm_s16le", ra)
        moi += 1
        print(f"{i}: {lay:.1f}s -> {dai:.1f}s (x{v:.2f})", flush=True)
    (tam / "ds.txt").write_text("".join(f"file '{p.name}'\n" for p in ds))
    renders = du / "renders"
    renders.mkdir(exist_ok=True)
    ten = "landscape" if kho == "ngang" else "portrait"
    ra = renders / f"{'preview' if preview else 'final'}_{ten}.mp4"
    them, tron = [], "[1:a]aresample=48000,aformat=channel_layouts=stereo,apad[l];[0:a][l]amix=inputs=2:duration=first:normalize=0[a]"
    if nk.get("nhac_goc"):
        nen = tam / "nen-goc.wav"
        dung_nen(du, nk, sum(round((tl[s["id"]]["visual_start"] + tl[s["id"]]["visual_duration"]) * FPS)
                             - round(tl[s["id"]]["visual_start"] * FPS) for s in sc) / FPS, nen)
        them = ["-i", nen]
        tron = "[1:a]aresample=48000,aformat=channel_layouts=stereo,apad[l];[0:a][l][2:a]amix=inputs=3:duration=first:normalize=0[a]"
    run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", tam / "ds.txt",
        "-i", du / "voiceover.wav", *them, "-filter_complex", tron,
        "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", ra)
    ghi_srt(du, sc, tl)
    print(f"Dung lai {moi}/{len(ds)} canh -> {ra} va phu-de.srt")


def ghi_srt(du, sc, tl):
    def moc(t):
        ms = round(t * 1000)
        return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
    ra, k = [], 0
    for s in sc:
        t = tl[s["id"]]
        cau = []
        for c in re.split(r"(?<=[.!?…])\s+", (s.get("subtitle") or s["narration"]).strip()):
            tu = c.split()
            buoc = -(-len(tu) // max(1, -(-len(tu) // 12)))  # moi dong toi da 12 tu, chia deu
            cau += [" ".join(tu[j:j + buoc]) for j in range(0, len(tu), buoc or 1)]
        tong = sum(len(c.split()) for c in cau) or 1
        x = t["start"]
        for c in cau:
            d = t["duration"] * len(c.split()) / tong
            k += 1
            ra.append(f"{k}\n{moc(x)} --> {moc(x + d)}\n{c}\n")
            x += d
    (du / "phu-de.srt").write_text("\n".join(ra), encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="lenh", required=True)
    a0 = sub.add_parser("chuan-bi")
    a0.add_argument("du_an", type=Path)
    a0.add_argument("clip", type=Path)
    a0.add_argument("--xoay", choices=["trai", "phai", "khong"], default="khong",
                    help="trai: xoay nguoc chieu kim dong ho 90 do")
    a0.add_argument("--cham", action="append", default=[], help="TU:DEN:X:Y, lap lai cho moi vi tri")
    a1 = sub.add_parser("khao-sat")
    a1.add_argument("du_an", type=Path)
    a1.add_argument("clip", nargs="+")
    a1.add_argument("--moi", type=float, default=10)
    a2 = sub.add_parser("kiem")
    a2.add_argument("du_an", type=Path)
    a2.add_argument("--so", type=Path, help="so hanh trinh (che do ngay): doi chieu moc va tuyen voi cac ngay truoc")
    c1 = sub.add_parser("soat")
    c1.add_argument("du_an", type=Path)
    c1.add_argument("--canh", help="chi soat cac canh nay, vd s006,s007")
    c2 = sub.add_parser("moc")
    c2.add_argument("du_an", type=Path)
    c2.add_argument("clip", type=Path)
    c2.add_argument("khoang", nargs="+", help="TU:DEN:BUOC (giay)")
    b1 = sub.add_parser("so-moi")
    b1.add_argument("so", type=Path)
    b1.add_argument("--ten", required=True)
    b1.add_argument("--nhan-moc", default="Ngay")
    b2 = sub.add_parser("so-xem")
    b2.add_argument("so", type=Path)
    b3 = sub.add_parser("so-ghi")
    b3.add_argument("so", type=Path)
    b3.add_argument("du_an", type=Path)
    b3.add_argument("--tom-tat", default="")
    b3.add_argument("--ghi-de", action="store_true")
    a3 = sub.add_parser("dung")
    a3.add_argument("du_an", type=Path)
    a3.add_argument("--kho", choices=list(KHO), default="ngang")
    a3.add_argument("--preview", action="store_true")
    a3.add_argument("--tieng-goc", type=float, default=-20, help="dB cua tieng clip goc; -60 la tat")
    a3.add_argument("--so", type=Path, help="so hanh trinh (che do ngay): tuyen khai o ngay truoc dung duoc")
    a = ap.parse_args()
    if a.lenh == "chuan-bi":
        chuan_bi(a.du_an, a.clip, a.xoay, a.cham)
    elif a.lenh == "khao-sat":
        khao_sat(a.du_an, a.clip, a.moi)
    elif a.lenh == "kiem":
        sys.exit(1 if kiem(a.du_an, so=a.so) else 0)
    elif a.lenh == "soat":
        soat(a.du_an, a.canh)
    elif a.lenh == "moc":
        moc(a.du_an, a.clip, a.khoang)
    elif a.lenh == "so-moi":
        so_moi(a.so, a.ten, a.nhan_moc)
    elif a.lenh == "so-xem":
        so_xem(a.so)
    elif a.lenh == "so-ghi":
        so_ghi(a.so, a.du_an, a.tom_tat, a.ghi_de)
    else:
        dung(a.du_an, a.kho, a.preview, a.tieng_goc, a.so)


if __name__ == "__main__":
    main()
