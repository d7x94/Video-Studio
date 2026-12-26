#!/usr/bin/env python3
"""nhac_ngoai.py - nhac nen co san (Incompetech, CC BY 4.0: bat buoc ghi cong). Danh muc ghim sha256: nhac-nen.json.

  python3 nhac_ngoai.py tai    # tai mot lan vao ~/studio/.tools/nhac-nen/, kiem sha256
  python3 nhac_ngoai.py ds     # bai co san va bai mac dinh theo tam trang

kb.json "nhac": ten mot bai trong danh muc, hoac "tu-tao" (nhac studio tu choi); bo trong thi lay theo "music"."""
import hashlib, json, os, subprocess, sys, urllib.parse, urllib.request
from pathlib import Path
import numpy as np

SR = 48000
KHO = Path(os.environ.get("STUDIO_HOME") or Path.home() / "studio") / ".tools" / "nhac-nen"
DM = json.loads((Path(__file__).resolve().parent / "nhac-nen.json").read_text(encoding="utf-8"))


def _dung(p, e):
    return p.exists() and p.stat().st_size == e["size"] and hashlib.sha256(p.read_bytes()).hexdigest() == e["sha256"]


def tai():
    KHO.mkdir(parents=True, exist_ok=True)
    for e in DM["bai"].values():
        p = KHO / e["file"]
        if _dung(p, e):
            continue
        tam = p.with_suffix(".tmp")
        urllib.request.urlretrieve(DM["base"] + urllib.parse.quote(e["file"]), tam)
        if not _dung(tam, e):
            tam.unlink()
            sys.exit(f"[LOI] nhac nen sai kich thuoc hoac sha256: {e['file']}")
        tam.rename(p)
    print(f"Nhac nen OK ({len(DM['bai'])} bai) tai {KHO}")


def chon(music, nhac=None):
    """ten bai se dung, None neu dung nhac studio tu tao"""
    if nhac == "tu-tao":
        return None
    if nhac:
        if nhac not in DM["bai"]:
            sys.exit(f"[LOI] khong co bai '{nhac}' (co: {', '.join(DM['bai'])}, tu-tao)")
        return nhac
    return DM["tam_trang"].get(music)


def doc(ten, total):
    """(2, n) float64 tu dau bai (bo lang dau), mo vao 0,3 s, tat dan 1 s; None neu chua tai"""
    e = DM["bai"][ten]
    p = KHO / e["file"]
    if not _dung(p, e):
        return None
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
    a = sys.argv[1:] or ["tai"]
    if a[0] == "tai":
        tai()
    elif a[0] == "ds":
        for k, e in DM["bai"].items():
            print(k, "|", e["nhac_cu"], "|", "da duyet" if e["nghe_duyet"] else "CHUA nghe duyet", "|",
                  ", ".join(m for m, b in DM["tam_trang"].items() if b == k))
    else:
        sys.exit(__doc__)
