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

Du an nao da co scenes.json thi dung ca lenh, khong ghi gi; them --ghi-de de viet lai (mat cac chinh sua tay trong bon file tren).
"""
import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path

KHOA = ("slug", "giong", "toc-do", "rut-lang", "bien-the", "nhan", "vai")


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
            if not v["canh"] or k not in ("phu-de", "hinh", "claim") or not gt.strip():
                loi("dong thut le phai la phu-de:, hinh: hoac claim: ngay sau mot canh")
            c = v["canh"][-1]
            if k == "claim":
                c["claims"].append(gt.strip())
            else:
                c["subtitle" if k == "phu-de" else "visual"] = gt.strip()
        elif co and k in KHOA:
            if v["canh"]:
                loi("dong khai bao phai dung truoc canh dau tien")
            if k == "vai":
                ma, bang, phan = gt.partition("=")
                ten, a, canh = phan.partition("@")
                if not bang or not ma.strip() or not ten.strip():
                    loi("dang dung: vai: ma-nhan-vat = ten vai [@ s01, s02]")
                v["vai"].append((ma.strip(), ten.strip(), [x.strip() for x in canh.split(",") if x.strip()] if a else None))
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
    canh = []
    for i, c in enumerate(v["canh"], 1):
        s = {"id": f"s{i:02d}", "narration": c.pop("narration"), "visual": c.pop("visual", f"canh {i}: theo tools/canh.js"),
             "on_screen": {}, **c}
        if i == 1:
            s["on_screen"] = {"title": v["ten"], **({"eyebrow": v["nhan"]} if v.get("nhan") else {})}
            if rut > 0:
                s["pause_before"] = 0
        canh.append(s)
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
        vai.append({"role": ten, "character": ma, "scenes": o or ids,
                    **({"voice": d["voice"]} if "người kể" in ten else {})})
    return d, {"vai": vai}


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
    for ten, tieu_de, d, cast in ds:
        p = goc / ten
        (p / "tools").mkdir(parents=True, exist_ok=True)
        ghi = lambda f, o: (p / f).write_text(json.dumps(o, ensure_ascii=False, indent=1), encoding="utf-8")
        ghi("scenes.json", d)
        if cast["vai"]:
            ghi("casting.json", cast)
            (p / "casting.md").write_text("| Vai | Nhân vật |\n|---|---|\n"
                                          + "".join(f"| {r['role']} | {r['character']} |\n" for r in cast["vai"]), encoding="utf-8")
        (p / "kich-ban.md").write_text(f"# {tieu_de}\n\n" + "".join(
            f"- {s['id']}" + (f" (nhịp {s['nhip']})" if "nhip" in s else "") + f": {s['narration']}\n" for s in d["scenes"]),
            encoding="utf-8")
        print(f"{p}: {len(d['scenes'])} canh, {sum(len(s['narration'].split()) for s in d['scenes'])} tu, {len(cast['vai'])} vai")


if __name__ == "__main__":
    main()
