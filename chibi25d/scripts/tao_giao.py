#!/usr/bin/env python3
"""tao_giao.py DU_AN: sinh metadata.md va credits.md tu khoi "meta" trong scenes.json (khong ghi de file da co, tru khi --ghi-de).

meta (tat ca tuy chon, thieu thi dung mac dinh): {
  "tieu_de_dang": "tieu de dang TikTok", "mo_ta": "2-3 cau", "hashtag": ["tag1", "..."] hoac chuoi "#tag1 #tag2",
  "kenh": "Ten kenh (@ten.kenh)", "hu_cau": true (mac dinh: true khi moi canh co claims rong), "nguon": ["link da doi chieu", ...] }
Chu tren anh bia lay tu chay.json "bia". Khong co meta.mo_ta hay meta.hashtag thi de dong nhac dien (script khong tu bia), chay.py dung o buoc goi.
Khong ghi san ten kenh hay hashtag rieng trong script (repo cong khai): dien trong meta cua tung du an.
Credits: ban mau chibi25d (kich ban studio viet, do hoa tu ve bang Python, giong VieNeu, nhac tu tao bang code).
Khong dang tai; nhac chon nhan AI khi dang luon duoc ghi.
"""
import argparse
import json
from pathlib import Path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("du_an")
    ap.add_argument("--ghi-de", action="store_true")
    a = ap.parse_args()
    P = Path(a.du_an).expanduser()
    sc = json.loads((P / "scenes.json").read_text(encoding="utf-8"))
    cfg = json.loads((P / "chay.json").read_text(encoding="utf-8")) if (P / "chay.json").exists() else {}
    m = sc.get("meta", {})
    tl = json.loads((P / "timeline.json").read_text(encoding="utf-8")) if (P / "timeline.json").exists() else {}
    bia = cfg.get("bia", {})
    tieu = m.get("tieu_de_dang") or sc.get("title", P.name)
    tg = f"khoảng {round(tl['total'])} giây" if tl.get("total") else "khoảng 60 giây"
    ht = m.get("hashtag") or []
    ht = ht.split() if isinstance(ht, str) else ht   # chap nhan ca chuoi "#a #b" lan danh sach
    tags = " ".join("#" + h.lstrip("#") for h in ht) or "... (điền hashtag)"
    chu_bia = " / ".join(x for x in (bia.get("tieu_de", "").replace("|", " "), bia.get("phu", "")) if x)
    md = (f"# {sc.get('title', P.name)} (TikTok{' ' + m['kenh'] if m.get('kenh') else ''}, 9:16, {tg})\n\n"
          f"**Tiêu đề:** {tieu}\n\n**Mô tả:** {m.get('mo_ta') or '... (điền 2-3 câu)'}\n\n**Hashtag:** {tags}\n\n"
          f"**Chữ trên ảnh bìa:** {chu_bia or '...'}\n\n"
          "**Nhắc khi đăng:** chọn nhãn \"nội dung do AI tạo\" (giọng đọc, hình vẽ và nhạc đều do máy tạo). Studio không tự đăng.\n")
    claims = m.get("nguon") or []
    if isinstance(claims, str):   # chuoi "a ; b" tung bi in ra tung ky tu
        claims = [x.strip() for x in claims.split(" ; ") if x.strip()]
    co_claim = any(s.get("claims") for s in sc["scenes"])
    if co_claim and m.get("hu_cau"):
        print("[CANH BAO] scenes.json co claims nhung meta.hu_cau = true: credits ghi nguon, khong ghi hu cau")
    if co_claim and not claims:
        print("[CANH BAO] co claims nhung meta.nguon rong: dien link da doi chieu (kiem-chung.md) vao meta.nguon")
    ks = ("truyện hư cấu (nhân vật, địa điểm và sự việc đều không có thật), không có số liệu hay khuyến cáo cần nguồn." if not co_claim and m.get("hu_cau", True)
          else "nguồn đã đối chiếu: " + "; ".join(claims))
    cr = ("# Ghi công\n\n"
          f"- Kịch bản: do studio viết, {ks}\n"
          "- Nhân vật chibi, đồ vật và bối cảnh: đồ họa tự vẽ của studio bằng Python (SVG), dựng bằng HyperFrames.\n"
          f"- Giọng đọc: VieNeu-TTS (giọng {tl.get('voice', 'Hải Đăng')}, giữ watermark âm thanh mặc định).\n"
          "- Nhạc nền: do studio tự sáng tác bằng code (tổng hợp âm thanh), không dùng nhạc hay mẫu âm thanh bên ngoài.\n")
    for name, txt in (("metadata.md", md), ("credits.md", cr)):
        f = P / name
        if f.exists() and not a.ghi_de:
            print(f"{name}: da co, giu nguyen")
            continue
        f.write_text(txt, encoding="utf-8")
        print(f"[OK] {name}")


if __name__ == "__main__":
    main()
