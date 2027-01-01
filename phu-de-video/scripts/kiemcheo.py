#!/usr/bin/env python3
"""Kiem cheo loi da chep: SenseVoice, FireRedASR2, (tuy chon) TinyASR.
Dung sau `phude.py nghe`:  python3 -I kiemcheo.py [THU_MUC_PHUDE] [--lang zh] [--tiny]
Thu muc mac dinh: $PHUDE_W, hoac ./phude-w. Ghi THU_MUC_PHUDE/cheo.txt. Can: pip install sherpa-onnx==2.0.4 numpy (TinyASR: tinyasr==0.3.0, Python 3.12+)."""
import argparse, hashlib, json, os, subprocess, sys, tarfile, tempfile, urllib.request, wave
from pathlib import Path
import numpy as np

BASE = "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/"
MODELS = {
    "sensevoice": ("sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17", 1047870769, "f6b2a72ebcb1ac7a764d4cfccd886e6bcb2a95c4657c2199d0ba95ed4b9ea71a", {"zh", "en", "ja", "ko", "yue"}),
    "firered2": ("sherpa-onnx-fire-red-asr2-ctc-zh_en-int8-2026-02-25", 520516278, "1da8b737ecc5e29f36759a4460c754863e7c919a4ba325aea187331fbfc83274", {"zh", "en"}),
}
CACHE = Path.home() / ".cache" / "phude-asr"
TOI_DA = 30  # giay moi lan nhan dang: bo nho tang theo binh phuong do dai, doan dai lam script dung giua chung

def lay(name, size, sha):
    d = CACHE / name
    if d.is_dir():  # chi co ten nay khi da giai nen xong
        return d
    CACHE.mkdir(parents=True, exist_ok=True)
    f = CACHE / (name + ".tar.bz2")
    if not f.is_file():
        print("Tai", name, flush=True)
        tmp = f.with_suffix(".part")
        urllib.request.urlretrieve(BASE + f.name, tmp)
        tmp.rename(f)
    h = hashlib.sha256()
    with f.open("rb") as r:
        while chunk := r.read(1 << 20):
            h.update(chunk)
    if f.stat().st_size != size or h.hexdigest() != sha:
        f.unlink()
        sys.exit(f"Sai kich thuoc hoac ma bam {name}, da xoa. Chay lai.")
    # Giai nen vao thu muc tam roi moi doi ten: bi ngat giua chung khong de lai model cut
    with tempfile.TemporaryDirectory(dir=CACHE) as tam:
        with tarfile.open(f) as t:
            t.extractall(tam, filter="data")
        (Path(tam) / name).rename(d)
    f.unlink()
    return d

def doan(work, dai):
    """Toan bo, tung cau trong cau.txt, va cac khoang trong >= 1,5 giay."""
    cau = []
    p = work / "cau.txt"
    if p.is_file():
        for line in p.read_text(encoding="utf-8").splitlines():
            x = line.split("|")
            try:
                cau.append((float(x[0]), float(x[1])))
            except (ValueError, IndexError):
                pass
    trong, truoc = [], 0.0
    for s, e in sorted(cau) + [(dai, dai)]:
        if s - truoc >= 1.5:
            trong.append((truoc, s))
        truoc = max(truoc, e)
    return [(0.0, dai)] + sorted(cau + trong)

def cat(am, s, e):
    """Chia [s, e] thanh cac khuc <= TOI_DA giay, cat o cho nho tieng nhat trong 5 giay cuoi moi khuc."""
    i, het = int(max(s, 0) * 16000), min(int(e * 16000), len(am))
    while het - i > TOI_DA * 16000:
        j = i + (TOI_DA - 5) * 16000
        o = (am[j:j + 5 * 16000].reshape(-1, 1600) ** 2).mean(axis=1)
        j += int(o.argmin()) * 1600 + 800
        yield i, j
        i = j
    if het > i:
        yield i, het

def nhan(r, am, s, e):
    """Tra loi va moc tung chu (giay tinh tu dau video)."""
    loi, moc = [], []
    for i, j in cat(am, s, e):
        st = r.create_stream()
        st.accept_waveform(16000, am[i:j])
        r.decode_stream(st)
        x = st.result
        loi.append(x.text.strip())
        moc += [f"{t}@{i / 16000 + m:.2f}" for t, m in zip(x.tokens, x.timestamps)]
    return " ".join(filter(None, loi)), moc

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("work", type=Path, nargs="?", default=Path(os.environ.get("PHUDE_W", "phude-w")))
    ap.add_argument("--lang", default="zh")
    ap.add_argument("--tiny", action="store_true", help="chay them TinyASR")
    a = ap.parse_args()
    wav = a.work / "tieng.wav"
    if not wav.is_file():
        sys.exit(f"[LOI] khong co {wav}: chay 'phude.py nghe' truoc (video khong tieng thi khong can kiem cheo)")
    with wave.open(str(wav)) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (16000, 1, 2), "can WAV 16 kHz mono 16 bit"
        am = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    dai = len(am) / 16000
    ra = []
    import sherpa_onnx
    for ten, (name, size, sha, langs) in MODELS.items():
        if a.lang not in langs:
            ra.append(f"# {ten}: khong ho tro '{a.lang}', bo qua")
            continue
        d = lay(name, size, sha)
        kw = dict(model=str(d / "model.int8.onnx"), tokens=str(d / "tokens.txt"))
        if ten == "sensevoice":
            r = sherpa_onnx.OfflineRecognizer.from_sense_voice(language=a.lang, use_itn=False, **kw)
        else:
            r = sherpa_onnx.OfflineRecognizer.from_fire_red_asr_ctc(**kw)
        ra.append(f"# {ten}")
        for i, (s, e) in enumerate(doan(a.work, dai)):
            loi, moc = nhan(r, am, s - 0.1, e + 0.1)
            ra.append(f"{s:.2f}|{e:.2f}|{loi}")
            if i == 0:
                ra.append("  moc: " + " ".join(moc))
    if a.tiny:
        ra.append("# tinyasr (toan bo)")
        try:
            p = subprocess.run([sys.executable, "-I", "-m", "tinyasr.cli", "transcribe", str(wav.resolve()),
                                "--model", a.lang, "--json"], capture_output=True, text=True, timeout=900)
            loi = p.stderr.strip()[-300:] if p.returncode else ""
        except subprocess.TimeoutExpired:
            p, loi = None, "qua 900 giay"
        if p is None or p.returncode:
            ra.append("LOI: " + loi)
        else:
            j = json.loads(p.stdout)
            ra.append(j["text"])
            ra.append("  moc: " + " ".join(f"{w['text']}@{w['start']:.2f}" for q in j["pieces"] for w in q["words"]))
    (a.work / "cheo.txt").write_text("\n".join(ra) + "\n", encoding="utf-8")
    print("\n".join(ra))

if __name__ == "__main__":
    main()
