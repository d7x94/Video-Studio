#!/usr/bin/env python3
"""Doi chieu danh muc am thanh CC0 voi zip chinh thuc cua Kenney.
Trang kenney.nl bat nguoi bam "Download" (hop moi ung ho) va chan tai tu dong (HTTP 403), nen zip goc
do nguoi tai tay tu trang goc tung goi roi dua vao day. Script chi doc du lieu trong zip, khong giai nen, khong chay gi.

Hai cach chay:
1) Doi chieu (may nguoi soat):  python3 tools/kiem_kenney_goc.py --zip rpg=kenney_rpg-audio.zip --zip ui=... [--ghi]
   In file trong danh muc ma sha256 khong co trong zip goc (file chua ro nguon).
   --ghi: bo cac file do khoi danh muc va ghi vao goi[...]["zip_goc"] ten, kich thuoc, sha256 cua zip, ngay doi chieu,
   so file .ogg trong zip, sha256 cac file da khop.
2) Kiem (CI, khong can mang):  python3 tools/kiem_kenney_goc.py [--bao-cao FILE.md]
   Moi goi phai co zip_goc, va moi file cua goi phai co sha256 trong zip_goc["ogg_sha256"]; khong thi thoat ma 1."""
import argparse, datetime, hashlib, json, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAT = ROOT / "video-studio/assets/am-thanh/am-thanh-cc0.json"


def sha_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def doi_chieu(m, cap, ghi):
    dong, thua_all = [], 0
    for g, duong in cap:
        if g not in m["goi"]:
            sys.exit(f"[LOI] khong co goi {g}; cac goi: {', '.join(m['goi'])}")
        z = zipfile.ZipFile(duong)
        goc = {hashlib.sha256(z.read(n)).hexdigest(): n for n in z.namelist() if n.lower().endswith(".ogg")}
        cua_goi = [f for f in m["files"] if f["goi"] == g]
        thua = [f for f in cua_goi if f["sha256"] not in goc]
        dong.append(f"- {g}: zip goc {len(goc)} file .ogg; danh muc {len(cua_goi)}; khong co trong zip goc: {len(thua)}")
        dong += [f"  - {f['asset']} ({f['path']})" for f in thua]
        thua_all += len(thua)
        if ghi:
            bo = {f["asset"] for f in thua}
            m["files"] = [f for f in m["files"] if f["asset"] not in bo]
            con = [f for f in m["files"] if f["goi"] == g]
            m["goi"][g]["so_file_ban_sao"] = len(con)
            m["goi"][g]["zip_goc"] = {"ten": Path(duong).name, "size": Path(duong).stat().st_size, "sha256": sha_file(duong),
                                     "ngay_doi_chieu": datetime.date.today().isoformat(), "so_ogg": len(goc),
                                     "ogg_sha256": sorted(f["sha256"] for f in con)}
    print("\n".join(dong))
    if ghi:
        CAT.write_text(json.dumps(m, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"[GHI] cap nhat {CAT.relative_to(ROOT)}; release da dang file thua thi dat release_tag moi")
    return thua_all


def kiem(m):
    dong, loi = [], 0
    for g, info in m["goi"].items():
        zg = info.get("zip_goc")
        cua_goi = [f for f in m["files"] if f["goi"] == g]
        if not zg:
            dong.append(f"- {g}: CHUA doi chieu voi zip goc ({info['trang_goc']})"); loi += 1; continue
        ok = set(zg.get("ogg_sha256", []))
        sai = [f["asset"] for f in cua_goi if f["sha256"] not in ok]
        dong.append(f"- {g}: da doi chieu {zg['ngay_doi_chieu']} voi {zg['ten']}; {len(cua_goi)} file; sai: {len(sai)}")
        dong += [f"  - {x}" for x in sai]
        loi += bool(sai)
    return dong, loi


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--zip", action="append", default=[], metavar="GOI=FILE.zip")
    ap.add_argument("--ghi", action="store_true"); ap.add_argument("--bao-cao")
    a = ap.parse_args()
    m = json.loads(CAT.read_text(encoding="utf-8"))
    if a.zip:
        cap = [tuple(x.split("=", 1)) for x in a.zip]
        if any(len(c) != 2 for c in cap):
            sys.exit("[LOI] --zip can dang GOI=FILE.zip")
        thua = doi_chieu(m, cap, a.ghi)
        sys.exit(1 if thua and not a.ghi else 0)
    dong, loi = kiem(m)
    print("\n".join(dong))
    if a.bao_cao:
        Path(a.bao_cao).write_text("# Doi chieu am thanh CC0 voi zip goc Kenney\n\n" + "\n".join(dong) + "\n", encoding="utf-8")
    if loi:
        sys.exit("[LOI] Co goi chua doi chieu voi zip goc hoac co file khong co trong zip goc. "
                 "Tai zip tu trang goc tung goi, chay: python3 tools/kiem_kenney_goc.py --zip GOI=FILE.zip --ghi")
    print("[OK] Moi file da doi chieu voi zip goc cua Kenney")


main()
