#!/usr/bin/env python3
"""Tu mot file kich ban gon, sinh scenes.json, casting.json, casting.md, kich-ban.md cho mot hoac nhieu du an.

Dung:  python3 tao_du_an.py KICH_BAN.txt [--goc ~/studio] [--ghi-de]

Moi video bat dau bang "# Tieu de". Cac dong khai bao, roi moi dong mot canh:

    # Bậc Thang Trễ Hẹn
    slug: bac-thang-tre-hen            (bo duoc: lay tu tieu de, bo dau)
    giong: Hải Đăng
    toc-do: 1.02
    rut-lang: 0.3                      (lon hon 0 thi canh dau vao ngay giay 0)
    bien-the: quy-luat-ky-la
    nhan: Quy luật kỳ lạ               (eyebrow cua canh dau)
    vai: chu-tam = chú Tám, người kể   (vai co "người kể" duoc gan giong)
    vai: ba-tu = bà Tư @ s03, s05      (khong ghi @ thi co o moi canh)
    1|Lời đọc cảnh một.                (so dau dong la nhip, bo duoc)
    2*|Lời đọc cảnh chìa khóa.         (* = chia_khoa)
      phu-de: Phụ đề dạng chuẩn        (dong thut le bo nghia cho canh ngay truoc)
      hinh: Mô tả hình
      claim: Một khẳng định cần kiểm chứng   (lap lai duoc)

Them cac dong duoi day thi file con sinh luon tools/canh.js (chibi kho doc, khong viet tay JS) va bia.json:

    bia: DÒNG 1|DÒNG 2 ; Câu móc          (dong khai bao)
    vai: anh-duc = người hỏi | Thanh Bình ; than-thien      (giong sau '|', tinh cach sau ';', bo duoc)
    Lời đọc.
      ai: anh-duc                      (nguoi noi: canh doc bang giong cua vai do)
      nen: pho                         (nen cua canh-loat.js; bo trong thi 'pho')
      nguoi: anh-duc happy present     (ma [bieu cam] [cu chi], nhieu nguoi cach bang ','; bo trong = nguoi o 'ai', cu chi talk)
      bang: 7.000 bước / đã có lợi | xanh @ 7.000    (bang chu: '/' xuong dong, mau vang|xanh|do|lam|trang, '@' tu moc trong phu de)
      chu: TIÊU ĐỀ NGẮN                (on_screen.title, hien 2 giay dau)
      khoa: 7.000 bước                 (tu khoa to do trong phu de cum ngan, lap lai duoc)
      nghi: 0.7                        (pause_before)
      toc-do: 0.95                     (toc do rieng cua canh)

Bang chu tu xep chong tu tren xuong, co chu tu thu nho de khong che mat; qua nhieu chu thi dung va bao canh.
tools/canh.js da co ma khong phai do script sinh thi giu nguyen.

Du an nao da co scenes.json thi dung ca lenh, khong ghi gi; them --ghi-de de viet lai (mat cac chinh sua tay trong bon file tren).
"""
import argparse
import html
import json
import re
import sys
import unicodedata
from pathlib import Path

KHOA = ("slug", "giong", "toc-do", "rut-lang", "bien-the", "nhan", "vai", "bia")
PHU = ("phu-de", "hinh", "claim", "ai", "nen", "nguoi", "bang", "chu", "khoa", "nghi", "toc-do")
MAU = {"vang": "#ffe14d", "xanh": "#b8f0c2", "do": "#ff8a80", "lam": "#cfe6ff", "trang": "#fff"}
# vung dat bang chu o kho 1080x1920: duoi tieu de 2 giay dau, tren dau nhan vat
BANG_TREN, BANG_DUOI, BANG_CACH = 340, 930, 30
BIEU_CAM = ("neutral", "happy", "wink", "deadpan", "surprised", "worried", "smug", "angry", "sad")
CU_CHI = ("talk", "wave", "point", "present", "bow", "nod")
DAU_JS = "// sinh boi tao_du_an.py (xoa dong nay neu sua tay, de script khong ghi de)"


def slug(s):
    s = unicodedata.normalize("NFD", s.lower().replace("đ", "d"))
    return re.sub(r"[^a-z0-9]+", "-", "".join(c for c in s if not unicodedata.combining(c))).strip("-")


def doc(van_ban):
    """Tra danh sach video; loi cu phap thi dung va ghi so dong."""
    ds, v = [], None
    for so, dong in enumerate(unicodedata.normalize("NFC", van_ban).splitlines(), 1):
        t = dong.strip()
        if not t or t.startswith("//"):
            continue

        def loi(ly_do):
            sys.exit(f"[LOI] dong {so}: {ly_do}: {t}")

        if t.startswith("# "):
            v = {"ten": t[2:].strip(), "vai": [], "canh": []}
            ds.append(v)
            continue
        if v is None:
            loi("phai co dong '# Tieu de' truoc")
        k, co, gt = t.partition(":")
        if dong[0] in " \t":
            if not v["canh"] or k not in PHU or not gt.strip():
                loi("dong thut le phai la " + ", ".join(PHU) + " (kem dau :) ngay sau mot canh")
            c, gt = v["canh"][-1], gt.strip()
            if k == "claim":
                c["claims"].append(gt)
            elif k == "bang":
                chu, _, moc = gt.partition("@")
                chu, _, mau = chu.partition("|")
                if mau.strip() and mau.strip() not in MAU:
                    loi("mau bang phai la " + ", ".join(MAU))
                c.setdefault("_bang", []).append(
                    ([x.strip() for x in chu.split(" / ")], MAU[mau.strip() or "vang"], moc.strip()))
            elif k == "khoa":
                c.setdefault("tu_khoa", []).append(gt)
            elif k in ("nghi", "toc-do"):
                try:
                    c["pause_before" if k == "nghi" else "speed"] = float(gt)
                except ValueError:
                    loi("phai la so")
            elif k in ("ai", "nen", "nguoi"):
                c["_" + k] = gt
            elif k == "chu":
                c["on_screen"] = {"title": gt}
            else:
                c["subtitle" if k == "phu-de" else "visual"] = gt
        elif co and k in KHOA:
            if v["canh"]:
                loi("dong khai bao phai dung truoc canh dau tien")
            if k == "vai":
                ma, bang, phan = gt.partition("=")
                ten, a, canh = phan.partition("@")
                ten, _, tinh = ten.partition(";")
                ten, _, giong = ten.partition("|")
                if not bang or not ma.strip() or not ten.strip():
                    loi("dang dung: vai: ma-nhan-vat = ten vai [@ s01, s02]")
                v["vai"].append((ma.strip(), ten.strip(), [x.strip() for x in canh.split(",") if x.strip()] if a else None))
                v.setdefault("them_vai", {})[ma.strip()] = {k2: x.strip() for k2, x in (("voice", giong), ("tinh_cach", tinh)) if x.strip()}
            else:
                v[k] = gt.strip()
        else:
            m = re.match(r"(?:(\d)(\*?)\|)?\s*(.+)$", t)
            if "|" in t and not m.group(1):
                loi("nhip phai la mot chu so, them * neu la canh chia khoa")
            c = {"narration": m.group(3).strip(), "claims": []}
            if m.group(1):
                c["nhip"] = int(m.group(1))
            if m.group(2):
                c["chia_khoa"] = True
            v["canh"].append(c)
    if not ds:
        sys.exit("[LOI] file khong co video nao")
    return ds


def dung_du_lieu(v):
    if not v["canh"]:
        sys.exit(f"[LOI] {v['ten']}: chua co canh nao")
    try:
        rut = float(v.get("rut-lang") or 0)
    except ValueError:
        sys.exit(f"[LOI] {v['ten']}: rut-lang phai la so: {v['rut-lang']}")
    them = v.get("them_vai", {})
    co_hinh = any(k in c for c in v["canh"] for k in ("_bang", "_nen", "_nguoi", "_ai"))
    canh, hinh = [], []
    for i, c in enumerate(v["canh"], 1):
        sid = f"s{i:02d}"
        ai, nen, nguoi, bang = (c.pop(k, None) for k in ("_ai", "_nen", "_nguoi", "_bang"))
        s = {"id": sid, "narration": c.pop("narration"), "visual": c.pop("visual", f"canh {i}: theo tools/canh.js"),
             "on_screen": c.pop("on_screen", {}), **c}
        if ai:
            if ai not in {m for m, _, _ in v["vai"]}:
                sys.exit(f"[LOI] {v['ten']} {sid}: 'ai: {ai}' khong co dong vai:")
            if them.get(ai, {}).get("voice"):
                s["voice"] = them[ai]["voice"]
        if i == 1:
            s["on_screen"] = {"title": s["on_screen"].get("title") or v["ten"],
                              **({"eyebrow": v["nhan"]} if v.get("nhan") else {})}
            if rut > 0:
                s.setdefault("pause_before", 0)
        canh.append(s)
        if co_hinh:
            hinh.append((sid, nen or "pho", ds_nguoi(v, sid, nguoi, ai), bang or []))
    d = {"title": v["ten"], "voice": v.get("giong", "Hải Đăng")}
    for k, ten in (("toc-do", "speed"), ("rut-lang", "rut_lang")):
        if v.get(k):
            try:
                d[ten] = float(v[k])
            except ValueError:
                sys.exit(f"[LOI] {v['ten']}: {k} phai la so: {v[k]}")
    if v.get("bien-the"):
        d["bien_the"] = v["bien-the"]
    d["scenes"] = canh
    ids = [s["id"] for s in canh]
    vai = []
    for ma, ten, o in v["vai"]:
        sai = sorted(set(o or []) - set(ids))
        if sai:
            sys.exit(f"[LOI] {v['ten']}: vai {ma} co canh khong ton tai: {', '.join(sai)}")
        if co_hinh:
            o = [sid for sid, _, ng, _ in hinh if ma in [x[0] for x in ng]]
        vai.append({"role": ten, "character": ma, "scenes": o if co_hinh else (o or ids),
                    **({"voice": d["voice"]} if "người kể" in ten else {}), **them.get(ma, {})})
    js = "\n".join([DAU_JS] + [canh_js(v["ten"], *h) for h in hinh]) + "\n" if co_hinh else None
    bia = None
    if v.get("bia"):
        tieu, _, phu = v["bia"].partition(";")
        bia = {"canh": "s01", "tieu_de": tieu.strip(), "an": ".scene .fr > div",
               **({"phu": phu.strip()} if phu.strip() else {})}
    return d, {"vai": vai}, js, bia


def ds_nguoi(v, sid, khai, ai):
    """[(ma, bieu cam, cu chi)] cua mot canh; khong khai thi lay nguoi noi, roi den vai dau tien."""
    co = [m for m, _, _ in v["vai"]]
    if not co:
        sys.exit(f"[LOI] {v['ten']} {sid}: co nen:/bang:/nguoi: nhung chua khai dong vai: nao")
    if not khai:
        return [(m, "", "talk") for m in ([ai] if ai else co[:1])]
    out = []
    for x in khai.split(","):
        p = x.split()
        if not p or p[0] not in co:
            sys.exit(f"[LOI] {v['ten']} {sid}: nguoi '{x.strip()}' khong co dong vai:")
        for gt, ds_ten in zip(p[1:3], (BIEU_CAM, CU_CHI)):
            if gt not in ds_ten:
                sys.exit(f"[LOI] {v['ten']} {sid}: '{gt}' khong co (co: {', '.join(ds_ten)})")
        out.append((p[0], p[1] if len(p) > 1 else "", p[2] if len(p) > 2 else ""))
    return out


def co_chu(dong, co):
    """Co chu lon nhat (toi da `co`) de dong dai nhat vua be ngang bang 860 px (uoc 0,62 em moi ky tu)."""
    dai = max(len(x) for x in dong)
    return min(co, int(860 / (0.62 * max(1, dai))))


def xep_bang(ten, sid, bang):
    """[(y, co)] cho cac bang cua mot canh; thu nho dan cho vua vung BANG_TREN..BANG_DUOI."""
    for co in range(80, 43, -4):
        cos = [co_chu(b[0], co) for b in bang]
        cao = [int(len(b[0]) * c * 1.2) + 50 for b, c in zip(bang, cos)]
        if sum(cao) + BANG_CACH * (len(bang) - 1) <= BANG_DUOI - BANG_TREN:
            out, y = [], BANG_TREN
            for h, c in zip(cao, cos):
                out.append((y, c))
                y += h + BANG_CACH
            return out
    sys.exit(f"[LOI] {ten} {sid}: qua nhieu chu tren bang, bot dong hoac tach canh")


def canh_js(ten, sid, nen, nguoi, bang):
    j = lambda x: json.dumps(x, ensure_ascii=False)
    cho = {1: [540], 2: [350, 760], 3: [270, 540, 810]}.get(len(nguoi))
    if not cho:
        sys.exit(f"[LOI] {ten} {sid}: moi canh toi da 3 nguoi")
    ds = []
    for (ma, bc, cc), x in zip(nguoi, cho):
        q = {k: y for k, y in (("expr", bc), ("act", cc)) if y}
        ds.append(f"[{j(ma)},{x},{j(q)}]")
    ve = []
    for (dong, mau, moc), (y, co) in zip(bang, xep_bang(ten, sid, bang) if bang else []):
        luc = f"t({j(moc)})" if moc else "at(id,0.15)"
        ve.append(f"{{ const e=box(fr,90,{y},900,null,{{textAlign:'center',fontSize:'{co}px',fontWeight:800,color:'#1b1b1b',"
                  f"background:'{mau}',border:'7px solid #3b2620',borderRadius:'28px',padding:'14px 12px',lineHeight:1.2}},"
                  f"{j('<br>'.join(html.escape(x) for x in dong))}); e.setAttribute('data-giu',''); hien(e,{luc}); }}")
    than = ("\n    " + "\n    ".join(ve)) if ve else ""
    return (f"canh({j(sid)},{{ nen:{j(nen)},\n  nguoi:[{','.join(ds)}],\n"
            f"  ve:({{fr,t,id}})=>{{{than} }},\n  cam:[1.0,1.05,540,1050] }});")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("kich_ban")
    ap.add_argument("--goc", default=str(Path.home() / "studio"))
    ap.add_argument("--ghi-de", action="store_true")
    a = ap.parse_args()
    # dung het du lieu cua moi video truoc khi ghi: loi o video sau khong de lai loat lam do
    ds = []
    for v in doc(Path(a.kich_ban).read_text(encoding="utf-8")):
        ten = v.get("slug") or slug(v["ten"])
        if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", ten):
            sys.exit(f"[LOI] slug khong hop le: '{ten}'")
        ds.append((ten, v["ten"], *dung_du_lieu(v)))
    if len({x[0] for x in ds}) != len(ds):
        sys.exit("[LOI] hai video trung slug")
    goc = Path(a.goc).expanduser()
    co = [x[0] for x in ds if (goc / x[0] / "scenes.json").exists()]
    if co and not a.ghi_de:
        sys.exit(f"[LOI] da co du an: {', '.join(co)} (them --ghi-de neu muon viet lai)")
    for ten, tieu_de, d, cast, js, bia in ds:
        p = goc / ten
        (p / "tools").mkdir(parents=True, exist_ok=True)
        ghi = lambda f, o: (p / f).write_text(json.dumps(o, ensure_ascii=False, indent=1), encoding="utf-8")
        ghi("scenes.json", d)
        if bia:
            ghi("bia.json", bia)
        if js:
            f = p / "tools" / "canh.js"
            if f.exists() and not f.read_text(encoding="utf-8").startswith(DAU_JS):
                print(f"[CHU Y] giu {f} vi da sua tay")
            else:
                f.write_text(js, encoding="utf-8")
        if cast["vai"]:
            ghi("casting.json", cast)
            (p / "casting.md").write_text("| Vai | Nhân vật |\n|---|---|\n"
                                          + "".join(f"| {r['role']} | {r['character']} |\n" for r in cast["vai"]), encoding="utf-8")
        (p / "kich-ban.md").write_text(f"# {tieu_de}\n\n" + "".join(
            f"- {s['id']}" + (f" (nhịp {s['nhip']})" if "nhip" in s else "") + f": {s['narration']}\n" for s in d["scenes"]),
            encoding="utf-8")
        print(f"{p}: {len(d['scenes'])} canh, {sum(len(s['narration'].split()) for s in d['scenes'])} tu, {len(cast['vai'])} vai" + (", sinh tools/canh.js" if js else ""))


if __name__ == "__main__":
    main()
