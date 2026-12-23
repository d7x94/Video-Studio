#!/usr/bin/env python3
"""cho.py LOG [--dau XONG] [--toi-da 590] [--loc REGEX]: cho viec chay nen ghi dong --dau vao LOG roi in tom tat.

Thay cho chuoi "sleep roi cat log" (moi lan la mot luot goi, ton token). Chan toi da --toi-da giay (duoi han 600 giay cua mot lenh),
in cac dong khop --loc. Thoat 0 khi thay --dau, 2 neu het gio (goi lai mot lan nua). LOG co the chua co luc bat dau.
Thoat 0 chi nghia la viec da dung: doc cac dong in ra de biet DAT hay [LOI]."""
import argparse
import re
import sys
import time
from pathlib import Path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("log")
    ap.add_argument("--dau", default=r"XONG|^Du an \||^\[LOI\]|^Traceback", help="regex bao da dung (mac dinh: XONG, bang tom tat cua hang_doi.py, hoac loi lam dung)")
    ap.add_argument("--toi-da", type=int, default=590)
    ap.add_argument("--loc", default=r"XONG|\[LOI\]|^Traceback|^\w*Error|\[gd\d\]| \| |^==")
    a = ap.parse_args()
    f = Path(a.log).expanduser()
    het = time.time() + a.toi_da
    while True:
        chu = f.read_text(encoding="utf-8", errors="replace") if f.exists() else ""
        xong = re.search(a.dau, chu, re.M) is not None
        if xong or time.time() >= het:
            break
        time.sleep(5)
    time.sleep(2 if xong else 0)   # cho bang tom tat ghi het
    chu = f.read_text(encoding="utf-8", errors="replace") if f.exists() else ""
    print("\n".join([d for d in chu.splitlines() if re.search(a.loc, d)][-20:]))
    if not xong:
        print(f"[CHUA XONG] sau {a.toi_da} giay: goi lai cho.py")
    sys.exit(0 if xong else 2)


if __name__ == "__main__":
    main()
