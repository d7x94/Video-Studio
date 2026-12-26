#!/usr/bin/env python3
"""nhac_ngoai.py - kho nhac nen co san (Incompetech, CC BY 4.0: bat buoc ghi cong). Danh muc ghim sha256: nhac-nen.json.
MAC DINH VIDEO KHONG CO NHAC: chi chen khi da tim hieu va thay video can (references/hq.md, muc Nhac nen).

  python3 nhac_ngoai.py ds [tam]     # bai co san (tam: vui|hoi-hop|cam-dong|nhe-nhang)
  python3 nhac_ngoai.py tai "Ten"..  # tai truoc; khong goi cung duoc, bai nao dung moi tai

kb.json "nhac": bo trong hoac "khong" (khong nhac), ten mot bai trong kho, hoac "tu-tao" (studio tu choi)."""
import hashlib, json, os, subprocess, sys, urllib.parse, urllib.request
from pathlib import Path
import numpy as np

SR = 48000
KHO = Path(os.environ.get("STUDIO_HOME") or Path.home() / "studio") / ".tools" / "nhac-nen"
DM = json.loads((Path(__file__).resolve().parent / "nhac-nen.json").read_text(encoding="utf-8"))


def _dung(p, e):
    return p.exists() and p.stat().st_size == e["size"] and hashlib.sha256(p.read_bytes()).hexdigest() == e["sha256"]


def tai_bai(ten):
    """duong dan tep da kiem sha256; chua co thi tai"""
    e = DM["bai"][ten]
    p = KHO / e["file"]
    if _dung(p, e):
        return p
    KHO.mkdir(parents=True, exist_ok=True)
    tam = p.with_suffix(".tmp")
    try:
        with urllib.request.urlopen(DM["base"] + urllib.parse.quote(e["file"]), timeout=120) as r:
            tam.write_bytes(r.read())
    except OSError as x:
        sys.exit(f"[LOI] khong tai duoc '{ten}' tu incompetech.com ({x}); doi bai, hoac bo 'nhac'")
    if not _dung(tam, e):
        tam.unlink()
        sys.exit(f"[LOI] nhac nen sai kich thuoc hoac sha256: {e['file']}")
    tam.rename(p)
    return p


def chon(nhac=None):
    """"khong" (mac dinh), "tu-tao" hoac ten bai; ten la thi dung"""
    nhac = nhac or "khong"
    if nhac not in ("khong", "tu-tao") and nhac not in DM["bai"]:
        sys.exit(f"[LOI] khong co bai '{nhac}' (xem: python3 hq/nhac_ngoai.py ds; hoac khong, tu-tao)")
    return nhac


def doc(ten, total):
    """(2, n) float64 tu dau bai (bo lang dau), mo vao 0,3 s, tat dan 1 s"""
    p = tai_bai(ten)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    m = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64).T
    m = m[:, int(np.argmax(np.abs(m).max(0) > 0.02)):]
    n = int(total * SR)
    if m.shape[1] < n:
        m = np.tile(m, (1, n // m.shape[1] + 1))
    m = m[:, :n].copy()
    t = np.arange(n) / SR
    return m * np.clip(t / 0.3, 0, 1) * np.clip((total - t) / 1.0, 0, 1)


def ghi_cong(ten):
    return (f'Nhạc: "{ten}" Kevin MacLeod (incompetech.com), Licensed under CC BY 4.0 '
            "(https://creativecommons.org/licenses/by/4.0/). Đã cắt ngắn và chỉnh âm.")


if __name__ == "__main__":
    a = sys.argv[1:] or ["ds"]
    if a[0] == "ds":
        for k, e in DM["bai"].items():
            if len(a) < 2 or e["tam"] == a[1]:
                print(f'{e["tam"]} | {k} | {e["dai"]} | nhip {e["nhip"]} | {e["nhac_cu"]} | {"da duyet" if e["nghe_duyet"] else "CHUA nghe duyet"} | {e["mo_ta"]}')
    elif a[0] == "tai" and len(a) > 1:
        for t in a[1:]:
            print("OK", tai_bai(chon(t)))
    else:
        sys.exit(__doc__)
