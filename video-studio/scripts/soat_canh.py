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
"""
import argparse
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
    main()
