#!/usr/bin/env python3
"""Doi chieu danh muc am thanh CC0 voi zip chinh thuc cua Kenney.
Trang kenney.nl bat nguoi bam "Download" (hop moi ung ho) va chan tai tu dong (HTTP 403), nen zip goc
do nguoi tai tay tu trang goc tung goi roi dua vao day. Script chi doc du lieu trong zip, khong giai nen, khong chay gi.

Hai cach chay:
1) Doi chieu (may nguoi soat):  python3 tools/kiem_kenney_goc.py --zip rpg=kenney_rpg-audio.zip --zip ui=... [--ghi]
   In file trong danh muc ma sha256 khong co trong zip goc (file chua ro nguon).
   --ghi: lap lai danh sach file cua goi theo zip goc (Audio/*.ogg, bo Preview.ogg), danh dau ban_sao=true cho file
   trung sha256 voi ban sao GitHub, ghi goi[...]["zip_goc"] (ten, kich thuoc, sha256 zip, ngay, sha256 tung file).
   Zip phai co License.txt ghi CC0.
2) Kiem (CI, khong can mang):  python3 tools/kiem_kenney_goc.py [--bao-cao FILE.md]
   Moi goi phai co zip_goc, va moi file cua goi phai co sha256 trong zip_goc["ogg_sha256"]; khong thi thoat ma 1."""
import argparse, datetime, hashlib, io, json, struct, sys, zipfile, zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAT = ROOT / "video-studio/assets/am-thanh/am-thanh-cc0.json"


def sha_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def giay(b):
    try:
        import soundfile as sf
        i = sf.info(io.BytesIO(b)); return round(i.frames / i.samplerate, 3)
    except Exception:  # noqa: BLE001
        return None


def doc_zip(duong):
    """Tra ve ({ten: bytes}, cut). Zip hong thu muc trung tam (tai ve bi cut) thi doc lan luot tung local header,
    chi giu file giai nen du va CRC32 khop (CRC do Kenney ghi trong zip), cut=True."""
    try:
        z = zipfile.ZipFile(duong)
        return {n: z.read(n) for n in z.namelist() if not n.endswith("/")}, False
    except zipfile.BadZipFile:
        pass
    d = Path(duong).read_bytes(); i = 0; ra = {}
    while (i := d.find(b"PK\x03\x04", i)) >= 0:
        _, flag, meth, _, _, crc, csz, usz, nl, el = struct.unpack("<HHHHHIIIHH", d[i + 4:i + 30])
        ten = d[i + 30:i + 30 + nl].decode("utf-8", "replace"); s = i + 30 + nl + el
        raw = None
        if not flag & 8 and meth in (0, 8) and s + csz <= len(d):
            try:
                raw = zlib.decompress(d[s:s + csz], -15) if meth == 8 else d[s:s + csz]
            except zlib.error:
                raw = None
        if raw is not None and len(raw) == usz and zlib.crc32(raw) & 0xffffffff == crc and not ten.endswith("/"):
            ra[ten] = raw
        i = s + csz if csz else i + 4
    return ra, True


def doi_chieu(m, cap, ghi):
    """So danh muc voi zip goc. ghi=True: lap lai danh sach file cua goi theo zip goc (Audio/*.ogg, bo Preview.ogg),
    giu co ban_sao=true cho file trung sha256 voi ban sao GitHub (tai du phong duoc)."""
    dong, thua_all = [], 0
    for g, duong in cap:
        if g not in m["goi"]:
            sys.exit(f"[LOI] khong co goi {g}; cac goi: {', '.join(m['goi'])}")
        tep, cut = doc_zip(duong)
        lic = next((n for n in tep if n.lower().endswith("license.txt")), None)
        co_lic = bool(lic) and "CC0" in tep[lic].decode("utf-8", "replace")
        if lic and not co_lic:
            sys.exit(f"[LOI] {g}: License.txt trong zip khong ghi CC0")
        if not lic and not cut:
            sys.exit(f"[LOI] {g}: zip khong co License.txt")
        # zip bi cut ma mat License.txt: dua vao giay phep kiem tren trang goc (kiem_giay_phep), ghi ro license_trong_zip=false
        oggs = sorted(n for n in tep if n.lower().endswith(".ogg") and Path(n).name != "Preview.ogg")
        goc = {hashlib.sha256(tep[n]).hexdigest(): n for n in oggs}
        cua_goi = [f for f in m["files"] if f["goi"] == g]
        thua = [f for f in cua_goi if f["sha256"] not in goc]
        dong.append(f"- {g}: zip goc {len(goc)} file .ogg (khong ke Preview.ogg){' (ZIP BI CUT, chi tinh file CRC khop)' if cut else ''}; danh muc {len(cua_goi)}; khong co trong zip goc: {len(thua)}")
        dong += [f"  - {f['asset']} ({f['path']})" for f in thua]
        thua_all += len(thua)
        if ghi:
            cu = {f["sha256"]: f for f in cua_goi}
            moi = []
            for n in oggs:
                b = tep[n]; h = hashlib.sha256(b).hexdigest()
                if h in cu:  # trung ban sao: giu ten cu (path theo thu muc ban sao) de khong doi ten mau:
                    path = cu[h]["path"]
                else:
                    path = n.split("Audio/", 1)[-1] if "Audio/" in n else Path(n).name
                asset = g + "--" + path.replace("/", "--").replace(" ", "_")
                e = {"goi": g, "path": path, "asset": asset, "size": len(b), "sha256": h, "giay": giay(b)}
                if h in cu:
                    e["ban_sao"] = True
                moi.append(e)
            vt = next((i for i, f in enumerate(m["files"]) if f["goi"] == g), len(m["files"]))
            m["files"] = [f for f in m["files"] if f["goi"] != g]
            m["files"][vt:vt] = moi
            info = m["goi"][g]
            info["so_file_zip_goc"] = len(moi)
            info["zip_goc"] = {"ten": Path(duong).name,
                               "size": Path(duong).stat().st_size, "sha256": sha_file(duong),
                               "ngay_doi_chieu": datetime.date.today().isoformat(), "so_ogg": len(moi), "zip_bi_cut": cut, "license_trong_zip": co_lic,
                               "ogg_sha256": sorted(e["sha256"] for e in moi)}
    print("\n".join(dong))
    if ghi:
        CAT.write_text(json.dumps(m, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"[GHI] cap nhat {CAT.relative_to(ROOT)} theo zip goc")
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


if __name__ == "__main__":
    main()
