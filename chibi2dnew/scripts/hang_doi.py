#!/usr/bin/env python3
"""hang_doi.py DU_AN1 DU_AN2 ... [--tu BUOC] [--den BUOC] [--mo-khoa]: chay chay.py cho nhieu du an, khong giam sat, theo hai giai doan.

Giai doan 1 (re, tung du an noi tiep): cac buoc tu --tu den `chup`. Loi som (kich ban, bo cuc, cu phap) lo ra cho CA lo truoc khi ton thoi gian render.
Giai doan 2 (dat, noi tiep, khong bao gio hai render song song vi may 2 nhan): `render`, `am`, `bia`, `goi` chi cho du an da qua giai doan 1.
Du an loi o giai doan nao thi bo qua o giai doan sau, du an khac van chay tiep. Moi lenh ghi log DU_AN/qa/hang-doi.log; cuoi cung in bang tom tat
(buoc cuoi dat duoc, thoi gian), thoat 1 neu co du an loi.
Chua viet kich ban, canh.js, vai-moi.json: lo du an phai co san (tao_du_an.sh, scenes.json, cue.json, tools/canh_goc.js hoac canh.js, chay.json, ...).
Render mat khoang 8 giay may cho 1 giay video. Chay nen bang `nohup setsid python3 hang_doi.py ... > log 2>&1 &` roi doc log sau: thu 2026-12-18,
render chay bang `nohup ... &` (khong setsid) tu hang_doi bi huy (render_cancelled_parent_exited) ngay khi lenh shell goi no ket thuc; co setsid thi song.
"""
import argparse
import subprocess
import sys
import time
from pathlib import Path

SC = Path(__file__).resolve().parent
BUOC = ["kiem", "tts", "ve", "lap", "kiem-dung", "chup", "render", "am", "bia", "goi"]


def chay(P, tu, den, extra):
    t0 = time.time()
    log = P / "qa" / "hang-doi.log"
    log.parent.mkdir(parents=True, exist_ok=True)
    with log.open("a", encoding="utf-8") as f:
        f.write(f"\n=== {time.strftime('%F %T')} {tu} -> {den}\n")
        f.flush()
        r = subprocess.run([sys.executable, str(SC / "chay.py"), str(P), "--tu", tu, "--den", den] + extra, stdout=f, stderr=subprocess.STDOUT)
    return r.returncode, time.time() - t0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("du_an", nargs="+")
    ap.add_argument("--tu", choices=BUOC, default="kiem")
    ap.add_argument("--den", choices=BUOC, default="goi")
    ap.add_argument("--mo-khoa", action="store_true")
    a = ap.parse_args()
    ds = [Path(x).expanduser().resolve() for x in a.du_an]
    i0, i1, ic = BUOC.index(a.tu), BUOC.index(a.den), BUOC.index("chup")
    kq = {P: {"gd1": "-", "gd2": "-", "giay": 0.0, "ok": True} for P in ds}
    if i0 <= ic:
        for P in ds:
            rc, dt = chay(P, a.tu, BUOC[min(i1, ic)], ["--mo-khoa"] if a.mo_khoa else [])
            kq[P].update(gd1="DAT" if rc == 0 else f"LOI({rc})", giay=kq[P]["giay"] + dt, ok=rc == 0)
            print(f"[gd1] {P.name}: {kq[P]['gd1']} ({dt:.0f} giay)", flush=True)
    if i1 > ic:
        for P in ds:
            if not kq[P]["ok"]:
                kq[P]["gd2"] = "bo qua"
                continue
            rc, dt = chay(P, BUOC[max(i0, ic + 1)], a.den, [])
            kq[P].update(gd2="DAT" if rc == 0 else f"LOI({rc})", giay=kq[P]["giay"] + dt, ok=rc == 0)
            print(f"[gd2] {P.name}: {kq[P]['gd2']} ({dt:.0f} giay)", flush=True)
    print("\nDu an | giai doan 1 | giai doan 2 | giay | log")
    for P, k in kq.items():
        print(f"{P.name} | {k['gd1']} | {k['gd2']} | {k['giay']:.0f} | {P / 'qa/hang-doi.log'}")
    sys.exit(0 if all(k["ok"] for k in kq.values()) else 1)


if __name__ == "__main__":
    main()
