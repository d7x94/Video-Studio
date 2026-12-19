#!/usr/bin/env python3
"""mau_giong.py: tao file nghe thu giong doc (mp3) de nguoi dung chon giong, khong phai viet tay scenes.json moi lan.

Dung:
  python3 mau_giong.py --cau "Cau doc thu." --giong "Hải Đăng,Thái Sơn,Adam bựa" --ra /tmp/mau
      moi giong mot file <ra>/<ten-giong>.mp3 (cung mot cau, speed mac dinh 1.0, doi bang --speed)
  python3 mau_giong.py --doan DOAN.json --ra /tmp/mau --ten doan-thu
      DOAN.json = [{"giong": "Thái Sơn", "cau": "Loi ke.", "speed": 1.1}, {"giong": "Hải Đăng", "cau": "Loi nhan vat."}, ...]
      ghep cac cau theo thu tu thanh MOT file <ra>/<ten>.mp3 de nghe phan vai (nghe thu ke + nhan vat cung luc)
  python3 mau_giong.py --list     liet ke giong co san (giong tts.py --list-voices)
Dung lai tts.py (mo hinh, van tay, ONNX/CPU), nen cung giong va toc do cho ket qua nhu luc long tieng that. Khong tao du an trong studio.
Chot giong xong thi doc scenes.json that va chay uoc_luong.py de ra toc do noi (moi giong mot toc do).
"""
import argparse
import json
import re
import subprocess
import sys
import tempfile
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent


def slug(ten):
    s = unicodedata.normalize("NFD", ten.replace("đ", "d").replace("Đ", "D"))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-").lower() or "giong"


def doc(canh, thu_muc):
    """canh = [(id, giong, cau, speed)] -> chay tts.py trong thu_muc, tra duong dan voiceover.wav"""
    sc = [{"id": i, "voice": g, "speed": sp, "narration": c, "on_screen": {}, "claims": [], "pause_before": 0.2 if k else 0}
          for k, (i, g, c, sp) in enumerate(canh)]
    (thu_muc / "scenes.json").write_text(json.dumps({"title": "mau", "voice": canh[0][1], "speed": canh[0][3], "scenes": sc}, ensure_ascii=False), encoding="utf-8")
    r = subprocess.run([sys.executable, str(HERE / "tts.py"), str(thu_muc / "scenes.json"), str(thu_muc)], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"[LOI] tts.py: {(r.stdout + r.stderr)[-600:]}")
    return thu_muc / "voiceover.wav"


def mp3(wav, out):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-ar", "44100", "-b:a", "96k", str(out)], check=True)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cau", help="cau doc thu (dung voi --giong)")
    ap.add_argument("--giong", help="cac giong cach nhau dau phay")
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--doan", help="file JSON phan vai (xem tren)")
    ap.add_argument("--ten", default="doan-thu", help="ten file khi dung --doan")
    ap.add_argument("--ra", default="mau-giong", help="thu muc ghi mp3")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    if a.list:
        sys.exit(subprocess.run([sys.executable, str(HERE / "tts.py"), "--list-voices"]).returncode)
    ra = Path(a.ra).expanduser(); ra.mkdir(parents=True, exist_ok=True)
    kq = []
    with tempfile.TemporaryDirectory() as tmp:
        if a.doan:
            d = json.loads(Path(a.doan).expanduser().read_text(encoding="utf-8"))
            canh = [(f"s{i + 1:02d}", x["giong"], x["cau"], x.get("speed", 1.0)) for i, x in enumerate(d)]
            tm = Path(tmp) / "doan"; tm.mkdir()
            kq.append(mp3(doc(canh, tm), ra / (slug(a.ten) + ".mp3")))
        elif a.cau and a.giong:
            for g in [x.strip() for x in a.giong.split(",") if x.strip()]:
                tm = Path(tmp) / slug(g); tm.mkdir()
                kq.append(mp3(doc([("s01", g, a.cau, a.speed)], tm), ra / (slug(g) + ".mp3")))
        else:
            ap.error("can --cau va --giong, hoac --doan, hoac --list")
    for k in kq:
        print(k)


if __name__ == "__main__":
    main()
