#!/usr/bin/env python3
"""Nghe thu loi doc bang Whisper: chep lai file giong (TTS) de bat loi doc ten rieng, chu viet tat.

Dung:
  python3 nghe_thu.py audio/s03.wav thu-doc/audio/*.wav            # mac dinh ban medium, tieng Viet
  python3 nghe_thu.py audio/s03.wav --ban small --them-en           # them mot luot tieng Anh de so

In moi file mot dong: ten file | chu Whisper nghe duoc. So voi narration bang mat: chu la chen vao
(vi du "circumflex", "ca", "cao") nghia la giong doc them am thua. Whisper cung nghe sai, nen day chi la
chi bao: chon cach viet cho ra chu gan dung nhat, roi van nho nguoi dung nghe lai bang tai.

Can: bash setup.sh --dich (faster-whisper, ctranslate2, av da ghim) va mo hinh tu lay_whisper.py.
Giai ma am thanh bang ffmpeg (khong qua PyAV) de khong vap loi metadata_errors cua PyAV ban moi.
"""
import argparse
import os
import subprocess
import sys
from pathlib import Path

STUDIO_HOME = Path(os.environ.get("STUDIO_HOME", Path.home() / "studio"))


def main():
    ap = argparse.ArgumentParser(description="Chep lai file giong bang Whisper de kiem loi doc")
    ap.add_argument("files", nargs="+")
    ap.add_argument("--ban", choices=["small", "medium"], default="medium")
    ap.add_argument("--them-en", action="store_true", help="them mot luot chep tieng Anh")
    a = ap.parse_args()
    try:
        import numpy as np
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("[LOI] Chua co faster-whisper: chay bash setup.sh --dich")
    mdir = STUDIO_HOME / ".tools" / "whisper" / a.ban
    if not mdir.is_dir():
        sys.exit(f"[LOI] Chua co mo hinh {a.ban}: chay python3 lay_whisper.py {a.ban}")
    model = WhisperModel(str(mdir), compute_type="int8")
    langs = ["vi", "en"] if a.them_en else ["vi"]
    for f in a.files:
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"],
                             capture_output=True, check=True).stdout
        audio = np.frombuffer(pcm, dtype=np.float32)
        for lang in langs:
            segs, _ = model.transcribe(audio, language=lang, beam_size=5)
            print(f"{f} [{lang}] | {' '.join(s.text.strip() for s in segs)}")


if __name__ == "__main__":
    main()
