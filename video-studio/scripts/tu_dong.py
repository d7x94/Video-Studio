#!/usr/bin/env python3
"""Chay ca quy trinh cua mot du an chibi kho doc bang mot lenh, dung o dung cho can nguoi xem.

Dung:  python3 tu_dong.py KICH_BAN.txt|PROJECT [--goc ~/studio] [--ghi-de]      # den anh xem truoc
       python3 tu_dong.py PROJECT --xuat [--nhac nhe-nhang] [--giao THU_MUC]    # sau khi xem anh: render, bia, goi
       them --chay-thang de lam ca hai chang mot lan (khi nguoi dung cho phep bo cong duyet)

KICH_BAN.txt theo dinh dang cua tao_du_an.py (mot video). Chang 1: tao du an, soat, kiem chung, khoa kich ban,
long tieng, dung, kiem bo cuc, anh khung hinh. Chang 2: render, nhac, chuan am, check_output, bia, goi (lam_loat.py tron).

Chi chay sau khi nguoi dung da duyet kich ban va casting (cong duyet cua che do nhanh): chang 1 tu khoa kich ban.
Script KHONG thay viec kiem chung: du an co claim thi kiem-chung.md phai dat (ma_khang_dinh.py kiem) moi long tieng.
Chay lai dung lenh cu sau khi sua du an: buoc nao khong doi thi nhanh (tts.py, render chi lam lai phan doi).
Kich ban da khoa ma da doi thi dung lai; duyet lai roi dung khoa_kich_ban.py cap-nhat hoac khoa --ghi-de.
"""
import argparse
import os
import subprocess
import sys
from pathlib import Path

S = Path(__file__).resolve().parent
py = sys.executable


def chay(ten, *lenh, thoat=True):
    print(f"== {ten}", flush=True)
    ma = subprocess.run([str(x) for x in lenh]).returncode
    if ma and thoat:
        sys.exit(f"[DUNG] loi o buoc: {ten}. Sua roi chay lai dung lenh cu.")
    return ma


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("dau_vao")
    ap.add_argument("--goc", default=os.environ.get("STUDIO_HOME", str(Path.home() / "studio")))
    ap.add_argument("--ghi-de", action="store_true", help="viet lai du an tu file kich ban")
    ap.add_argument("--xuat", action="store_true", help="chang 2")
    ap.add_argument("--chay-thang", action="store_true", help="chang 1 va 2 lien")
    ap.add_argument("--nhac", default="nhe-nhang")
    ap.add_argument("--giao")
    a = ap.parse_args()
    vao = Path(a.dau_vao).expanduser().resolve()
    if vao.is_file():
        sys.path.insert(0, str(S))
        import tao_du_an as T
        ds = T.doc(vao.read_text(encoding="utf-8"))
        if len(ds) != 1:
            sys.exit("[LOI] moi lan mot video; nhieu video thi dung tao_du_an.py va lam_loat.py")
        p = Path(a.goc).expanduser().resolve() / (ds[0].get("slug") or T.slug(ds[0]["ten"]))
        sj = p / "scenes.json"
        if sj.exists() and not a.ghi_de and vao.stat().st_mtime > sj.stat().st_mtime:
            sys.exit(f"[DUNG] {vao.name} moi hon {sj}: them --ghi-de de viet lai du an tu file kich ban "
                     "(mat chinh sua tay), hoac sua thang trong du an")
        if a.ghi_de or not sj.exists():
            chay("tao du an", py, S / "tao_du_an.py", vao, "--goc", a.goc, *(["--ghi-de"] if a.ghi_de else []))
    else:
        p = vao
    if not (p / "scenes.json").exists():
        sys.exit(f"[LOI] khong thay {p / 'scenes.json'}")

    if not a.xuat:
        chay("soat canh", py, S / "lam_loat.py", "soat", p)
        chay("gan ma khang dinh", py, S / "ma_khang_dinh.py", "gan", p)
        import json
        co_claim = any(s.get("claims") for s in json.loads((p / "scenes.json").read_text(encoding="utf-8"))["scenes"])
        if co_claim:
            if not (p / "kiem-chung.md").exists():
                chay("danh sach khang dinh can kiem chung", py, S / "ma_khang_dinh.py", "liet-ke", p)
                sys.exit(f"[DUNG] can kiem chung: ghi {p / 'kiem-chung.md'} (agents/kiem-chung.md) roi chay lai")
            chay("doi chieu kiem chung", py, S / "ma_khang_dinh.py", "kiem", p)
        if (p / "casting.json").exists():
            chay("kiem casting", py, S / "vai.py", "kiem-casting", p / "casting.json")
        if (p / "khoa-kich-ban.json").exists():
            chay("kich ban khop ban khoa", py, S / "khoa_kich_ban.py", "kiem", p)
        else:
            chay("khoa kich ban", py, S / "khoa_kich_ban.py", "khoa", p)
        chay("long tieng", py, S / "tts.py", p / "scenes.json", p)
        chay("dung va kiem", py, S / "lam_loat.py", "dung", p)
        print(f"[XEM] anh khung hinh: {p / 'qa' / 'snap'} (trang ghep: {p.parent / '_xem'})")
        if not a.chay_thang:
            print(f"Xem on thi chay: python3 {Path(__file__).name} {p} --xuat")
            return
    chay("kich ban khop ban khoa", py, S / "khoa_kich_ban.py", "kiem", p)
    chay("tieng khop kich ban", py, S / "tts.py", p / "scenes.json", p, "--kiem")
    chay("render, bia, goi", py, S / "lam_loat.py", "tron", p, "--nhac", a.nhac, *(["--giao", a.giao] if a.giao else []))


if __name__ == "__main__":
    main()
