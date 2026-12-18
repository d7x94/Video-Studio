#!/usr/bin/env python3
"""So loat: chong lap cu lat, cau mo, cau chot giua cac video cua mot loat (truyen nhieu tap, series).

Dung:
  python3 so_loat.py kiem SO.json DU_AN        # doi chieu video moi voi so; thoat 1 neu trung
  python3 so_loat.py ghi SO.json DU_AN [--ghi-de]   # kiem roi them muc cua video vao so (sau khi nguoi dung duyet)
  python3 so_loat.py xem SO.json               # in cac muc da ghi

DU_AN/cu-lat.json (do bien kich viet cung scenes.json):
  {"loat": "ten loat", "tap": "t07", "ho_so": "ke-chuyen",
   "cu_lat": {"loai": "hieu-lam", "vat_chung": "to giay bao tu", "cum_cau": "khong phai cua no"},
   "mo_tip": ["cum lap co chu y", "..."], "nhan_vat": ["ten", "..."]}

cau mo = cau dau cua loi doc canh dau; cau chot = cau cuoi cua loi doc canh cuoi (lay tu scenes.json).

Luat:
  - cu lat da ghi thi khong dung lai: LOI khi vat_chung trung hoac cum_cau trung voi mot cu lat trong so.
    Trung = giong het sau khi bo dau, hoac mot ben nam tron trong ben kia, hoac (chi vat chung va cum cau lat)
    tu chung tren 60 phan tram so voi ben ngan hon. Day chi la so sanh chu; cung mot kieu lat viet bang tu khac thi may khong thay,
    bien kich va nguoi duyet tu doi chieu bang "loai" va doc so.
  - cung "loai" nhung khac vat chung va khac cau: CANH BAO, nguoi duyet quyet o cong 1.
  - cum_cau phai xuat hien trong loi doc cua mot canh (kiem tra khai bao khong lech kich ban).
  - cau mo, cau chot trung (theo cung phep so sanh) voi tap truoc: LOI, tru khi nam trong mot "mo_tip" da khai.
  - mo_tip la thu duoc lap co chu y (moi tip ghi vao so); khong khai thi khong duoc lap.
Ho so "hanh-trinh" khong ap dung (su viec lay tu canh quay that, khong dung cu lat): script bo qua.
"""
import argparse
import datetime
import json
import re
import sys
import unicodedata
from pathlib import Path

VER = 1
NGUONG_TU = 0.6
FILE_CU_LAT = "cu-lat.json"
BO_QUA = {"hanh-trinh"}


def chuan(s: str) -> str:
    s = unicodedata.normalize("NFC", str(s or "")).lower()
    s = re.sub(r"[^\w\s]", " ", s, flags=re.UNICODE)
    return re.sub(r"\s+", " ", s).strip()


def giong(a: str, b: str, ca_tu: bool = True) -> bool:
    """ca_tu=False: chi giong het hoac chua tron (cau mo, cau chot: cung mot mau cau mo la dung phong cach cua loat)."""
    a, b = chuan(a), chuan(b)
    if not a or not b:
        return False
    if a == b or a in b or b in a:
        return True
    if not ca_tu:
        return False
    ta, tb = set(a.split()), set(b.split())
    return len(ta & tb) / min(len(ta), len(tb)) > NGUONG_TU


def doc_json(p: Path, ten: str):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except FileNotFoundError:
        sys.exit(f"[LOI] Khong thay {ten}: {p}")
    except ValueError as e:
        sys.exit(f"[LOI] {ten} hong: {e}")


def tach_cau(loi: str) -> list:
    return [c.strip() for c in re.split(r"(?<=[.!?…])\s+", (loi or "").strip()) if c.strip()]


def doc_video(du: Path):
    """Tra ve (muc cua video moi, danh sach loi doc)."""
    cl = doc_json(du / FILE_CU_LAT, FILE_CU_LAT)
    sc = doc_json(du / "scenes.json", "scenes.json").get("scenes") or []
    if not sc:
        sys.exit("[LOI] scenes.json khong co canh")
    loi_doc = [s.get("narration") or "" for s in sc]
    cau_dau = tach_cau(loi_doc[0])
    cau_cuoi = tach_cau(loi_doc[-1])
    muc = {
        "tap": str(cl.get("tap") or "").strip(),
        "ho_so": str(cl.get("ho_so") or "").strip(),
        "cau_mo": cau_dau[0] if cau_dau else "",
        "cau_chot": cau_cuoi[-1] if cau_cuoi else "",
        "cu_lat": cl.get("cu_lat") or {},
        "mo_tip": [str(x) for x in cl.get("mo_tip") or []],
        "nhan_vat": [str(x) for x in cl.get("nhan_vat") or []],
        "loat": str(cl.get("loat") or "").strip(),
    }
    return muc, loi_doc


def kiem_khai_bao(muc: dict, loi_doc: list) -> list:
    loi = []
    if not muc["tap"]:
        loi.append("cu-lat.json: thieu \"tap\"")
    cl = muc["cu_lat"]
    for k in ("loai", "vat_chung", "cum_cau"):
        if not str(cl.get(k) or "").strip():
            loi.append(f"cu-lat.json: cu_lat thieu \"{k}\"")
    cum = chuan(cl.get("cum_cau"))
    if cum and not any(cum in chuan(t) for t in loi_doc):
        loi.append(f"cum_cau \"{cl.get('cum_cau')}\" khong co trong loi doc cua canh nao (khai bao lech kich ban)")
    return loi


def doi_chieu(muc: dict, so: dict) -> tuple:
    loi, cb = [], []
    tips = [chuan(t) for t in muc["mo_tip"]]

    def la_tip(cau):
        c = chuan(cau)
        return bool(c) and any(t and t in c for t in tips)

    for m in so.get("muc", []):
        if m.get("tap") == muc["tap"]:
            continue  # chinh no (ghi de); trung tap xu ly rieng o cmd_ghi
        t = m.get("tap")
        cu, mo = m.get("cu_lat", {}), muc["cu_lat"]
        if giong(mo.get("vat_chung"), cu.get("vat_chung")):
            loi.append(f"vat chung \"{mo.get('vat_chung')}\" trung cu lat tap {t} (\"{cu.get('vat_chung')}\")")
        if giong(mo.get("cum_cau"), cu.get("cum_cau")):
            loi.append(f"cum cau lat \"{mo.get('cum_cau')}\" trung tap {t} (\"{cu.get('cum_cau')}\")")
        if (chuan(mo.get("loai")) == chuan(cu.get("loai")) and chuan(mo.get("loai"))
                and not giong(mo.get("vat_chung"), cu.get("vat_chung"))
                and not giong(mo.get("cum_cau"), cu.get("cum_cau"))):
            cb.append(f"cung loai cu lat \"{mo.get('loai')}\" voi tap {t}: nguoi duyet xem co phai cung mot kieu lat khong")
        if giong(muc["cau_mo"], m.get("cau_mo"), False) and not la_tip(muc["cau_mo"]):
            loi.append(f"cau mo trung tap {t}: \"{m.get('cau_mo')}\" (neu co y lap, khai trong mo_tip)")
        if giong(muc["cau_chot"], m.get("cau_chot"), False) and not la_tip(muc["cau_chot"]):
            loi.append(f"cau chot trung tap {t}: \"{m.get('cau_chot')}\" (neu co y lap, khai trong mo_tip)")
    return loi, cb


def mo_so(p: Path, ten_loat: str) -> dict:
    if p.exists():
        so = doc_json(p, "so loat")
        if so.get("ver") != VER or not isinstance(so.get("muc"), list):
            sys.exit(f"[LOI] {p}: khong phai so loat (ver {VER})")
        return so
    return {"ver": VER, "loat": ten_loat, "muc": []}


def cmd_kiem(a, ghi=False):
    muc, loi_doc = doc_video(a.du_an)
    if muc["ho_so"] in BO_QUA:
        print(f"Ho so '{muc['ho_so']}' khong ap dung luat khong lap cu lat: bo qua.")
        return None
    so = mo_so(a.so, muc["loat"])
    loi = kiem_khai_bao(muc, loi_doc)
    l2, cb = doi_chieu(muc, so)
    loi += l2
    for x in loi:
        print("[LOI]", x)
    for x in cb:
        print("[CANH BAO]", x)
    print(f"Doi chieu tap {muc['tap'] or '?'} voi {len(so['muc'])} muc trong so: {len(loi)} loi, {len(cb)} canh bao")
    if loi:
        sys.exit(1)
    return muc, so


def cmd_ghi(a):
    r = cmd_kiem(a, ghi=True)
    if r is None:
        return
    muc, so = r
    cu = [m for m in so["muc"] if m.get("tap") == muc["tap"]]
    if cu and not a.ghi_de:
        sys.exit(f"[LOI] Tap {muc['tap']} da co trong so; --ghi-de chi khi duyet lai ban cua chinh tap do")
    so["muc"] = [m for m in so["muc"] if m.get("tap") != muc["tap"]]
    if muc["loat"] and not so.get("loat"):
        so["loat"] = muc["loat"]
    muc["ghi_luc"] = datetime.datetime.now().astimezone().isoformat(timespec="seconds")
    muc.pop("loat", None)
    so["muc"].append(muc)
    a.so.write_text(json.dumps(so, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Da ghi tap {muc['tap']} vao {a.so} ({len(so['muc'])} muc). Gui file nay cho nguoi dung giu cho tap sau.")


def cmd_xem(a):
    so = mo_so(a.so, "")
    print(f"Loat: {so.get('loat') or '-'}; {len(so['muc'])} muc")
    for m in so["muc"]:
        cl = m.get("cu_lat", {})
        print(f"  {m.get('tap')} [{m.get('ho_so')}] lat: {cl.get('loai')} | {cl.get('vat_chung')} | \"{cl.get('cum_cau')}\"")
        print(f"      mo: {m.get('cau_mo')}  chot: {m.get('cau_chot')}"
              + (f"  mo_tip: {', '.join(m.get('mo_tip', []))}" if m.get("mo_tip") else ""))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="lenh", required=True)
    for ten in ("kiem", "ghi"):
        p = sub.add_parser(ten)
        p.add_argument("so", type=Path)
        p.add_argument("du_an", type=Path)
        if ten == "ghi":
            p.add_argument("--ghi-de", action="store_true")
    x = sub.add_parser("xem")
    x.add_argument("so", type=Path)
    a = ap.parse_args()
    if a.lenh == "kiem":
        cmd_kiem(a)
    elif a.lenh == "ghi":
        cmd_ghi(a)
    else:
        cmd_xem(a)


if __name__ == "__main__":
    main()
