#!/usr/bin/env python3
"""Cho Whisper chep lai giong doc tung canh, so voi loi goc, chi bao canh nghi doc sai.

Do ngay 16/12/2026, giong Hai Dang, may 2 nhan: ban small bao 94/144 canh (qua nhieu, khong dung de loc);
ban medium bao 3/23 canh cua mot clip 75 giay, mat khoang 2,6 phut. Nen mac dinh medium.

Dung:  python3 kiem_giong.py PROJECT [PROJECT ...] [--ban small|medium] [--nguong 0.85] [--lai]

Can: bash setup.sh --dich, python3 lay_whisper.py <ban>, va da chay tts.py.
Canh bi bao khi ti le tu khop (so ca dau) duoi --nguong, hoac Whisper nghe them tu 3 tu lien nhau tro len.
Ket qua o PROJECT/qa/kiem-giong.json; file tieng khong doi thi dung lai ket qua cu (--lai de nghe lai).
Day chi la chi bao: Whisper cung nghe sai (ten rieng, tu dia phuong), va canh khong bi bao van co the doc sai
thanh dieu hay ngat nhip. Nguoi van phai nghe lai truoc khi dang. Ma thoat 1 khi co canh nghi ngo.
"""
import argparse
import difflib
import hashlib
import json
import os
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

STUDIO_HOME = Path(os.environ.get("STUDIO_HOME", Path.home() / "studio"))
SO = "không một hai ba bốn năm sáu bảy tám chín".split()


def _ba(n, day):
    """0 den 999. day=True (nhom sau 'nghìn', 'triệu'): đọc đủ 'không trăm', 'lẻ' (2026 = hai nghìn không trăm hai mươi sáu)."""
    tram, du = divmod(n, 100)
    chuc, dv = divmod(du, 10)
    ra = [SO[tram], "trăm"] if tram or day else []
    if (tram or day) and du and not chuc:
        ra.append("lẻ")
    if chuc:
        ra += ["mười"] if chuc == 1 else [SO[chuc], "mươi"]
    if dv:
        ra.append("lăm" if dv == 5 and chuc else "mốt" if dv == 1 and chuc > 1 else SO[dv])
    return ra


def doc_so(n):
    """So nguyen thanh chu, de '2026' cua Whisper khop 'hai nghìn không trăm hai mươi sáu' trong loi goc."""
    if n == 0:
        return SO[0]
    nhom = []
    while n:
        n, du = divmod(n, 1000)
        nhom.append(du)
    ra = []
    for i in reversed(range(len(nhom))):
        if nhom[i] == 0:
            continue
        ra += _ba(nhom[i], bool(ra))
        if i:
            ra.append(["nghìn", "triệu", "tỷ"][i - 1])
    return " ".join(ra)


# cach doc tuong duong: doi ca hai ben ve mot dang ("bà Tư" thanh "bà bốn" o ca hai ben nen van khop)
DONG_NGHIA = {"tư": "bốn", "ngàn": "nghìn", "linh": "lẻ", "lăm": "năm", "nhăm": "năm", "mốt": "một", "tỉ": "tỷ"}


def tach(s):
    s = unicodedata.normalize("NFC", s).lower()
    s = re.sub(r"\d{1,3}(?:\.\d{3})+(?!\d)", lambda m: m.group().replace(".", ""), s)    # 1.000.000
    s = re.sub(r"(\d+)[.,](\d+)", lambda m: f" {m.group(1)} phẩy {m.group(2)} ", s)        # 2,5
    s = s.replace("%", " phần trăm ")
    s = re.sub(r"(\d)h\b", r"\1 giờ", s)                                                  # 24h
    s = re.sub(r"\d+", lambda m: f" {doc_so(int(m.group()))} " if len(m.group()) <= 12 else m.group(), s)
    return [DONG_NGHIA.get(w, w) for w in re.findall(r"\w+", s)]


def so_loi(goc, nghe, nguong):
    """Tra (ti le khop, danh sach cho khac, co nghi ngo)."""
    a, b = tach(goc), tach(nghe)
    op = difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes()
    khop = sum(i2 - i1 for t, i1, i2, _, _ in op if t == "equal")
    khac = [f"{' '.join(a[i1:i2]) or '(thêm)'} -> {' '.join(b[j1:j2]) or '(mất)'}" for t, i1, i2, j1, j2 in op if t != "equal"]
    ti = khop / len(a) if a else 1.0
    them = any(t != "equal" and (j2 - j1) - (i2 - i1) >= 3 for t, i1, i2, j1, j2 in op)
    return round(ti, 3), khac, ti < nguong or them


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("du_an", nargs="+")
    ap.add_argument("--ban", choices=["small", "medium"], default="medium")
    ap.add_argument("--nguong", type=float, default=0.85)
    ap.add_argument("--lai", action="store_true")
    a = ap.parse_args()
    mo_hinh = None

    def nghe(f):
        nonlocal mo_hinh
        try:
            import numpy as np
            from faster_whisper import WhisperModel
        except ImportError:
            sys.exit("[LOI] Chua co faster-whisper: chay bash setup.sh --dich")
        if mo_hinh is None:
            d = STUDIO_HOME / ".tools" / "whisper" / a.ban
            if not d.is_dir():
                sys.exit(f"[LOI] Chua co mo hinh {a.ban}: chay python3 lay_whisper.py {a.ban}")
            mo_hinh = WhisperModel(str(d), compute_type="int8")
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"],
                             capture_output=True, check=True).stdout
        # khong noi ngu canh giua cac doan: tranh Whisper tu bia tiep cau truoc
        segs, _ = mo_hinh.transcribe(np.frombuffer(pcm, dtype=np.float32), language="vi", beam_size=5,
                                     condition_on_previous_text=False)
        return " ".join(s.text.strip() for s in segs)

    tong = 0
    for d in a.du_an:
        p = Path(d).expanduser().resolve()
        canh = json.loads((p / "scenes.json").read_text(encoding="utf-8"))["scenes"]
        kq = p / "qa" / "kiem-giong.json"
        cu = json.loads(kq.read_text(encoding="utf-8")) if kq.exists() and not a.lai else {}
        moi, nghi = {}, []
        for s in canh:
            f = p / "audio" / f"{s['id']}.wav"
            if not f.exists():
                sys.exit(f"[LOI] {p.name}: thieu {f}, chay tts.py truoc")
            dau = f"{a.ban}:{hashlib.sha256(f.read_bytes()).hexdigest()}"
            x = cu.get(s["id"])
            chu = x["nghe"] if x and x["dau"] == dau else nghe(f)
            moi[s["id"]] = {"dau": dau, "nghe": chu}
            # doi chieu voi ca loi doc (viet theo cach doc) lan phu de (dang chuan), lay ban khop hon
            ung = [so_loi(t, chu, a.nguong) for t in (s["narration"], s.get("subtitle")) if t]
            ti, khac, ngo = max(ung, key=lambda u: (not u[2], u[0]))
            if ngo:
                nghi.append((ti, s["id"], khac))
        kq.parent.mkdir(exist_ok=True)
        kq.write_text(json.dumps(moi, ensure_ascii=False, indent=1), encoding="utf-8")
        tong += len(nghi)
        print(f"{p.name}: {len(nghi)}/{len(canh)} canh nghi doc sai")
        for ti, i, khac in sorted(nghi):
            print(f"  {i} khop {ti:.0%}: {'; '.join(khac[:4])}")
    sys.exit(1 if tong else 0)


if __name__ == "__main__":
    main()
