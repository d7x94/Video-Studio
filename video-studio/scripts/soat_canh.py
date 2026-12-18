#!/usr/bin/env python3
"""Soat kich ban truoc khi dung hinh: bao nhung dau hieu video se thanh "trinh chieu" (cac canh na na nhau).

Dung:  python3 soat_canh.py PROJECT/scenes.json [--kieu 2d|line-art|chibi|ve-tay|ve-net|3d] [--muc-tieu GIAY] [--toc-do TIENG_MOI_GIAY]

Chi dua tren chu trong scenes.json (truong visual, on_screen), nen chi la canh bao de bien kich xem lai,
khong thay duoc mat nguoi. Bao:
  - visual trong hoac qua ngan (duoi 8 tu): agent dung canh se phai tu doan
  - visual dung tu chung chung ("hinh minh hoa", "sinh dong", "hien dai"...): khong noi hinh gi
  - hai canh lien nhau mo ta hinh gan giong nhau (trung tu tren 60 phan tram)
  - ba canh lien nhau cung mot khuon hinh (cung tu khoa bo cuc nhu "danh sach", "bieu tuong", "so sanh")
  - qua nua so canh chi co chu (visual chi noi ve chu, tieu de)
  - ve-net: visual khong ghi thu tu but ve
  - nhip loi doc: dem tieng (am tiet) cua narration, uoc thoi luong tung canh theo toc do doc (mac dinh theo giong:
    Mai Anh 3,5, Hai Dang 4,2 tieng moi giay, so do o references/giong-doc.md va agents/bien-kich.md; giong khac
    chua do thi dung 3,5 va nhac la uoc luong tho). Canh uoc duoi 2 giay hoac tren 10 giay: GOI Y.
    Co --muc-tieu: tong thoi luong uoc (cong khoang nghi cua tts.py) lech qua 10 phan tram so voi muc tieu: NEN SUA.
    Day la uoc luong, thoi luong that do tts.py doc ra (timeline.json).
  - bien the "quy luat ky la" va "quy tac quy di" (ho so ke-chuyen, cung khung 8 nhip): bat khi scenes.json co "bien_the": "quy-luat-ky-la"
    hoac "quy-tac-quy-di", hoac --bien-the quy-luat / quy-tac-quy-di.
    Moi canh ghi "nhip" (1 den 8, theo khung 8 nhip cua ho so), canh noi luat chia khoa ghi "chia_khoa": true.
    NEN SUA: canh thieu nhip, nhip lui (thu tu sai), thieu nhip nao trong 1 den 8, khong co canh chia_khoa,
    luat chia khoa noi sau 20 phan tram thoi luong, cu lat (canh dau nhip 6) ngoai khoang 60 den 80 phan tram.
    GOI Y: cau dau dai qua khoang 3 giay, "Toi la..." (nhip 4) bat dau sau 23 phan tram, thang leo (nhip 5) duoi 3 canh,
    cau chot (nhip 8) qua 15 tieng.
Ma thoat 1 khi co muc "Nen sua"; muc "Goi y" khong lam that bai.

So loat (chong lap cu lat giua cac video cua mot loat; truyen nhieu tap, series):
  python3 soat_canh.py loat kiem SO.json DU_AN             # doi chieu video moi voi so; thoat 1 neu trung
  python3 soat_canh.py loat ghi SO.json DU_AN [--ghi-de]   # kiem roi them muc cua video vao so (sau khi nguoi dung duyet)
  python3 soat_canh.py loat xem SO.json                    # in cac muc da ghi

DU_AN/cu-lat.json (do bien kich viet cung scenes.json):
  {"loat": "ten loat", "tap": "t07", "ho_so": "ke-chuyen",
   "cu_lat": {"loai": "hieu-lam", "vat_chung": "to giay bao tu", "cum_cau": "khong phai cua no"},
   "mo_tip": ["cum lap co chu y", "..."], "nhan_vat": ["ten", "..."]}

cau mo = cau dau cua loi doc canh dau; cau chot = cau cuoi cua loi doc canh cuoi (lay tu scenes.json).

Luat:
  - cu lat da ghi thi khong dung lai: LOI khi vat_chung trung hoac cum_cau trung voi mot cu lat trong so.
    Trung = giong het sau khi bo dau cau va viet thuong (dau thanh giu nguyen), hoac mot ben nam tron trong ben kia
    tinh theo tu nguyen ("ao" khong trung "bao"), hoac (chi vat chung va cum cau lat) tu chung tren 60 phan tram
    so voi ben ngan hon. Day chi la so sanh chu; cung mot kieu lat viet bang tu khac thi may khong thay,
    bien kich va nguoi duyet tu doi chieu bang "loai" va doc so.
  - cung "loai" nhung khac vat chung va khac cau: CANH BAO, nguoi duyet quyet o cong 1.
  - cum_cau phai xuat hien trong loi doc cua mot canh (kiem tra khai bao khong lech kich ban).
  - cau mo, cau chot trung (theo cung phep so sanh) voi tap truoc: LOI, tru khi nam trong mot "mo_tip" da khai.
  - mo_tip la thu duoc lap co chu y (moi tip ghi vao so); khong khai thi khong duoc lap.
  - "loat" trong cu-lat.json khac ten loat cua so: LOI (nham so). Ma "tap" da co trong so luc kiem: CANH BAO.
Ho so "hanh-trinh" khong ap dung (su viec lay tu canh quay that, khong dung cu lat): script bo qua.
"""
import argparse
import datetime
import json
import re
import sys
import unicodedata
from pathlib import Path

GENERIC = ["hình minh họa", "hình ảnh minh họa", "sinh động", "hiện đại", "ấn tượng", "đẹp mắt", "bắt mắt",
           "chuyên nghiệp", "phù hợp", "hấp dẫn", "nổi bật", "đơn giản và rõ ràng", "phong cách tối giản"]
LAYOUT = {
    "danh sách": ["danh sách", "gạch đầu dòng", "liệt kê"],
    "biểu tượng": ["biểu tượng", "icon"],
    "so sánh": ["so sánh", "hai cột", "đối lập"],
    "số liệu": ["con số", "biểu đồ", "số liệu", "đồng hồ đếm"],
    "chữ lớn": ["chữ lớn", "tiêu đề lớn", "dòng chữ"],
    "nhân vật nói": ["nói", "giới thiệu", "giải thích"],
}
# Toc do doc do tren giong that (tieng moi giay, toc do 1.0, da gom cho nghi ngan). Giong khac chua do.
TOC_DO_GIONG = {"mai anh": 3.5, "hải đăng": 4.2}
TOC_DO_MAC_DINH = 3.5
# Khoang nghi tts.py them (giu khop scripts/tts.py)
LEAD_IN, SCENE_GAP, TAIL = 0.4, 0.35, 1.0
CANH_NGAN, CANH_DAI = 2.0, 10.0
TEXT_ONLY = ["chữ", "tiêu đề", "dòng chữ", "câu"]
PICTURE_HINT = ["biểu tượng", "icon", "người", "nhân vật", "bàn tay", "tay", "nhà", "cây", "xe", "máy bay", "tàu", "muỗi", "nước", "bản đồ",
                "mũi tên", "vòng tròn", "hình", "khung", "điện thoại", "cốc", "thuốc", "bác sĩ", "trẻ", "phòng",
                "cửa", "đường", "biểu đồ", "đồng hồ", "giấy", "tranh", "cảnh", "bối cảnh"]


def norm(s):
    return unicodedata.normalize("NFC", (s or "").lower())


def words(s):
    return [w for w in re.findall(r"\w+", norm(s)) if len(w) > 1]


def dem_tieng(s):
    """So tieng (am tiet) cua loi doc: tieng Viet viet roi tung tieng, nen dem tu co chu hoac so."""
    return len(re.findall(r"\w+", s or ""))


def has_any(text, keys):
    return any(re.search(rf"(?<!\w){re.escape(k)}(?!\w)", text) for k in keys)


def kiem_quy_luat(scenes, bat_dau, toc_canh, tong, fix, hint):
    """Khung 8 nhip cua bien the quy luat ky la (profiles/ke-chuyen.md). Moc theo uoc tinh loi doc."""
    if not scenes or tong <= 0:
        return
    pt = [round(b / tong, 2) for b in bat_dau]   # phan tram thoi luong luc canh bat dau (lam tron nhu khi in)
    nhip = []
    for sc in scenes:
        try:
            nhip.append(int(sc.get("nhip")))
        except (TypeError, ValueError):
            nhip.append(None)
    thieu = [sc["id"] for sc, n in zip(scenes, nhip) if n is None or not 1 <= n <= 8]
    if thieu:
        fix.append(f"quy luat: canh thieu truong nhip (1 den 8): {', '.join(thieu)}")
        return
    for i in range(1, len(scenes)):
        if nhip[i] < nhip[i - 1]:
            fix.append(f"quy luat: {scenes[i]['id']} nhip {nhip[i]} dung sau nhip {nhip[i - 1]} ({scenes[i - 1]['id']}): "
                       "giu thu tu 1 den 8")
    vang = [str(n) for n in range(1, 9) if n not in nhip]
    if vang:
        fix.append(f"quy luat: thieu nhip {', '.join(vang)}")
    ck = [i for i, sc in enumerate(scenes) if sc.get("chia_khoa") is True]
    if not ck:
        fix.append("quy luat: chua danh dau canh noi luat chia khoa (\"chia_khoa\": true)")
    elif pt[ck[0]] > 0.20:
        fix.append(f"quy luat: luat chia khoa ({scenes[ck[0]]['id']}) noi luc khoang {pt[ck[0]]:.0%} thoi luong, "
                   "can trong 20 phan tram dau")
    if 6 in nhip:
        i6 = nhip.index(6)
        if not 0.60 <= pt[i6] <= 0.80:
            fix.append(f"quy luat: cu lat ({scenes[i6]['id']}) bat dau khoang {pt[i6]:.0%} thoi luong, can 60 den 80 phan tram")
    if 4 in nhip:
        i4 = nhip.index(4)
        if pt[i4] > 0.23:
            hint.append(f"quy luat: 'Toi la...' ({scenes[i4]['id']}) bat dau khoang {pt[i4]:.0%}, nen truoc 23 phan tram")
    if 0 < nhip.count(5) < 3:
        hint.append(f"quy luat: thang leo (nhip 5) chi co {nhip.count(5)} canh: can du 3 nac, moi nac co dau hieu tren hinh")
    cau_dau = re.split(r"(?<=[.!?])\s+", (scenes[0].get("narration") or "").strip())[0]
    giay = dem_tieng(cau_dau) / toc_canh[0]
    if giay > 3.5:
        hint.append(f"quy luat: cau dau {dem_tieng(cau_dau)} tieng (uoc {giay:.1f}s): nen doc xong trong khoang 3 giay")
    if nhip[-1] == 8:
        n8 = dem_tieng(scenes[-1].get("narration"))
        if n8 > 15:
            hint.append(f"quy luat: cau chot ({scenes[-1]['id']}) {n8} tieng: nen toi da khoang 15 tieng")


# ---------- So loat: chong lap cu lat giua cac video cua mot loat ----------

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
    if a == b or f" {a} " in f" {b} " or f" {b} " in f" {a} ":
        return True
    if not ca_tu:
        return False
    ta, tb = set(a.split()), set(b.split())
    return len(ta & tb) / min(len(ta), len(tb)) > NGUONG_TU


def chua_cum(cum: str, loi: str) -> bool:
    """cum (da chuan) nam tron theo tu nguyen trong loi."""
    return bool(cum) and f" {cum} " in f" {chuan(loi)} "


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
    if cum and not any(chua_cum(cum, t) for t in loi_doc):
        loi.append(f"cum_cau \"{cl.get('cum_cau')}\" khong co trong loi doc cua canh nao (khai bao lech kich ban)")
    return loi


def doi_chieu(muc: dict, so: dict) -> tuple:
    loi, cb = [], []
    tips = [chuan(t) for t in muc["mo_tip"]]

    def la_tip(cau):
        return any(chua_cum(t, cau) for t in tips)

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
    if muc["loat"] and so.get("loat") and chuan(muc["loat"]) != chuan(so["loat"]):
        loi.append(f"cu-lat.json ghi loat \"{muc['loat']}\" nhung so la cua loat \"{so['loat']}\" (nham so?)")
    l2, cb = doi_chieu(muc, so)
    loi += l2
    if not ghi and muc["tap"] and any(str(m.get("tap")) == muc["tap"] for m in so["muc"]):
        cb.append(f"tap {muc['tap']} da co trong so nen khong doi chieu voi muc do; tap moi thi doi ma \"tap\"")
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


def main_loat(argv):
    ap = argparse.ArgumentParser(prog="soat_canh.py loat", description="So loat: chong lap cu lat giua cac video")
    sub = ap.add_subparsers(dest="lenh", required=True)
    for ten in ("kiem", "ghi"):
        p = sub.add_parser(ten)
        p.add_argument("so", type=Path)
        p.add_argument("du_an", type=Path)
        if ten == "ghi":
            p.add_argument("--ghi-de", action="store_true")
    x = sub.add_parser("xem")
    x.add_argument("so", type=Path)
    a = ap.parse_args(argv)
    if a.lenh == "kiem":
        cmd_kiem(a)
    elif a.lenh == "ghi":
        cmd_ghi(a)
    else:
        cmd_xem(a)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("scenes")
    ap.add_argument("--kieu", default="2d")
    ap.add_argument("--muc-tieu", type=float, help="thoi luong muc tieu (giay) de so voi uoc luong loi doc")
    ap.add_argument("--toc-do", type=float, help="tieng moi giay, ghi de bang toc do theo giong")
    ap.add_argument("--bien-the", choices=["quy-luat", "quy-tac-quy-di"], help="kiem them khung 8 nhip cua bien the quy luat ky la hoac quy tac quy di")
    a = ap.parse_args()
    data = json.loads(Path(a.scenes).read_text(encoding="utf-8"))
    scenes = data["scenes"]
    fix, hint = [], []

    layouts = []
    text_only = 0
    for sc in scenes:
        sid, vis = sc["id"], norm(sc.get("visual", ""))
        n = len(words(vis))
        if n == 0:
            fix.append(f"{sid}: visual trong")
        elif n < 8:
            fix.append(f"{sid}: visual qua ngan ({n} tu), ghi ro hinh gi, o dau, chuyen dong ra sao")
        bad = [g for g in GENERIC if g in vis]
        if bad:
            hint.append(f"{sid}: tu chung chung ({', '.join(bad)}): thay bang vat, nguoi, hanh dong cu the")
        layouts.append({k for k, keys in LAYOUT.items() if has_any(vis, keys)})
        if vis and has_any(vis, TEXT_ONLY) and not has_any(vis, PICTURE_HINT):
            text_only += 1
        if a.kieu == "ve-net":
            if n and not re.search(r"(trước|rồi|sau đó|tiếp theo|cuối cùng|đầu tiên|\d\))", vis):
                hint.append(f"{sid}: ve-net nen ghi thu tu but ve (dau tien, roi, cuoi cung) trung thu tu loi doc")

    for i in range(1, len(scenes)):
        A, B = set(words(scenes[i - 1].get("visual"))), set(words(scenes[i].get("visual")))
        if len(A) >= 5 and len(B) >= 5:
            j = len(A & B) / len(A | B)
            if j > 0.6:
                fix.append(f"{scenes[i - 1]['id']} va {scenes[i]['id']}: mo ta hinh gan giong nhau ({j:.0%} tu trung)")
    for i in range(2, len(scenes)):
        same = layouts[i - 2] & layouts[i - 1] & layouts[i]
        if same:
            hint.append(f"{scenes[i - 2]['id']} den {scenes[i]['id']}: ba canh lien cung khuon '{', '.join(sorted(same))}'")
    if scenes and text_only > len(scenes) / 2:
        fix.append(f"{text_only}/{len(scenes)} canh chi co chu: nguoi xem tat tieng can hinh de hieu, khong chi doc chu")

    # Nhip loi doc
    giong_chung = data.get("voice") or "Mai Anh"
    tong_tieng, tong_giay, co_giong_la = 0, 0.0, False
    bat_dau, toc_canh = [], []   # moc bat dau loi doc uoc tinh va toc do cua tung canh (cho kiem bien the)
    for i, sc in enumerate(scenes):
        giong = (sc.get("voice") or giong_chung).lower()
        co_giong_la = co_giong_la or (giong not in TOC_DO_GIONG)
        toc = a.toc_do or TOC_DO_GIONG.get(giong, TOC_DO_MAC_DINH)
        toc *= float(sc.get("speed", data.get("speed", 1.0)))
        n = dem_tieng(sc.get("narration"))
        doc = n / toc
        gap = float(sc.get("pause_before", LEAD_IN if i == 0 else SCENE_GAP))
        tong_tieng += n
        bat_dau.append(tong_giay + gap)
        toc_canh.append(toc)
        tong_giay += doc + gap
        if n and doc < CANH_NGAN:
            hint.append(f"{sc['id']}: loi doc ngan ({n} tieng, uoc {doc:.1f}s): chu tren hinh kho kip doc, gop voi canh ke hoac them y")
        elif doc > CANH_DAI:
            hint.append(f"{sc['id']}: loi doc dai ({n} tieng, uoc {doc:.1f}s): hinh se dung yen lau, tach thanh hai canh")
    tong_giay += TAIL
    dong_uoc = f"Loi doc: {tong_tieng} tieng, uoc tinh {tong_giay:.0f}s ca khoang nghi"
    if co_giong_la and not a.toc_do:
        dong_uoc += " (co giong chua do toc do, dung 3,5 tieng/giay)"
    if a.muc_tieu:
        lech = (tong_giay - a.muc_tieu) / a.muc_tieu
        dong_uoc += f"; muc tieu {a.muc_tieu:g}s, lech {lech:+.0%}"
        if abs(lech) > 0.10:
            fix.append(f"tong thoi luong uoc {tong_giay:.0f}s lech {lech:+.0%} so voi muc tieu {a.muc_tieu:g}s (quy tac: trong 10%): "
                       + ("cat bot loi" if lech > 0 else "them y hoac noi dai mot so canh"))

    if a.bien_the in ("quy-luat", "quy-tac-quy-di") or data.get("bien_the") in ("quy-luat-ky-la", "quy-tac-quy-di"):
        kiem_quy_luat(scenes, bat_dau, toc_canh, tong_giay, fix, hint)

    print(f"Soat {len(scenes)} canh ({a.kieu})")
    print(dong_uoc)
    for m in fix:
        print(f"[NEN SUA] {m}")
    for m in hint:
        print(f"[GOI Y] {m}")
    if not fix and not hint:
        print("Khong thay dau hieu lap canh.")
    sys.exit(1 if fix else 0)


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "loat":
        main_loat(sys.argv[2:])
    else:
        main()
