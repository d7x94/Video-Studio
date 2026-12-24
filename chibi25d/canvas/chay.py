#!/usr/bin/env python3
"""chay.py (bo dung canvas): tu kich ban den goi giao cho du an co DU_AN/scene.js.

Dung:  python3 SKILL/canvas/chay.py DU_AN [--tu BUOC] [--den BUOC] [--moc 3,12.5]
  tts    scripts/chay.py --den tts (kiem, tts) + moc_tu.py + do to giong (audio/env.json, de nhep mieng)
  chup   anh tai --moc (mac dinh giua moi canh) -> qa/snap/ va mot anh gop qa/snap/nho.jpg
  video  tieng dong (sfx.py) + ve 30 khung/giay -> renders/final_portrait.mp4
  am     phu-de.srt, nhac_nen.py (chay.json "kieu_nhac"), chuan_am.sh, check_output.py
  bia    DU_AN/bia.json -> DU_AN/bia_9x16.png
  goi    credits.md, metadata.md, package.py -> output/
"""
import argparse
import json
import os
import shlex
import subprocess
import sys
from pathlib import Path

CV = Path(__file__).resolve().parent
SC = CV.parent / "scripts"
BUOC = ["tts", "chup", "video", "am", "bia", "goi"]
ENV = os.path.expanduser(os.environ.get("STUDIO_HOME", "~/studio")) + "/chibi25d.env"
FPS = 30


def sh(*cmd, cwd=None):
    line = " ".join(shlex.quote(str(c)) for c in cmd)
    r = subprocess.run(["bash", "-c", f"source {shlex.quote(ENV)} && {line}"], cwd=cwd)
    if r.returncode:
        sys.exit(f"[LOI] buoc that bai ({r.returncode}): {line[:160]}")


def py(script, *args, cwd=None):
    sh(sys.executable, script, *args, cwd=cwd)


def do_to(P):
    """Do to giong theo tung khung hinh (0..1) de nhan vat nhep mieng."""
    import numpy as np
    import soundfile as sf
    a, sr = sf.read(P / "voiceover.wav", dtype="float32")
    if a.ndim > 1:
        a = a.mean(axis=1)
    n = int(json.loads((P / "timeline.json").read_text(encoding="utf-8"))["total"] * FPS) + 2
    hop = sr / FPS
    e = np.array([np.sqrt(np.mean(a[int(i * hop):int((i + 1) * hop)] ** 2)) if int(i * hop) < len(a) else 0 for i in range(n)])
    e = np.clip((e - 0.008) / (np.percentile(e[e > 0.01], 92) - 0.008), 0, 1)
    (P / "audio/env.json").write_text(json.dumps([round(float(x), 3) for x in e]))


def srt(P):
    def ts(x):
        ms = int(round(x * 1000))
        h, ms = divmod(ms, 3600000)
        m, ms = divmod(ms, 60000)
        s, ms = divmod(ms, 1000)
        return f"{h:02}:{m:02}:{s:02},{ms:03}"
    cues = []
    for sc in json.loads((P / "moc-tu.json").read_text(encoding="utf-8"))["scenes"]:
        cur = []
        for i, w in enumerate(sc["sub"]):
            cur.append(w)
            if (w["w"][-1] in ".?!:," and len(cur) >= 3) or len(cur) >= 7 or i == len(sc["sub"]) - 1:
                cues.append([cur[0]["s"], cur[-1]["e"], " ".join(x["w"] for x in cur)])
                cur = []
    out = []
    for i, (a, b, t) in enumerate(cues):
        nxt = cues[i + 1][0] if i + 1 < len(cues) else b + 1
        out.append(f"{i + 1}\n{ts(a)} --> {ts(min(b + 0.3, nxt))}\n{t}\n")
    (P / "phu-de.srt").write_text("\n".join(out), encoding="utf-8")


def credits(P):
    f = P / "credits.md"
    if f.exists():
        return
    sc = json.loads((P / "scenes.json").read_text(encoding="utf-8"))
    tl = json.loads((P / "timeline.json").read_text(encoding="utf-8"))
    giong = ", ".join(tl.get("voices") or [tl["voice"]])   # canh co the co giong rieng
    nguon = sc.get("meta", {}).get("nguon") or []
    nguon = nguon if isinstance(nguon, str) else "; ".join(nguon)
    hu_cau = sc.get("meta", {}).get("hu_cau", True)
    ks = (f"nguồn đã đối chiếu: {nguon}" if nguon else "truyện hư cấu, không có số liệu cần nguồn." if hu_cau
          else "không có khẳng định cần nguồn.")
    if any(s.get("claims") for s in sc["scenes"]) and not nguon:
        sys.exit("[LOI] co claims nhung meta.nguon rong")
    f.write_text("# Ghi công\n\n"
                 f"- Kịch bản: do studio viết, {ks}\n"
                 "- Hình: tự vẽ bằng code (canvas 2D).\n"
                 f"- Giọng đọc: VieNeu-TTS (giọng {giong}, giữ watermark âm thanh mặc định).\n"
                 "- Nhạc nền và tiếng động: tổng hợp bằng code.\n"
                 "- Phông chữ: Baloo 2 (SIL Open Font License 1.1).\n", encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("du_an")
    ap.add_argument("--tu", choices=BUOC, default="tts")
    ap.add_argument("--den", choices=BUOC, default="goi")
    ap.add_argument("--moc", default="", help="buoc chup: cac giay can chup")
    a = ap.parse_args()
    P = Path(a.du_an).expanduser().resolve()
    if not (P / "scene.js").exists():
        sys.exit(f"[LOI] thieu {P / 'scene.js'}")
    cfg = json.loads((P / "chay.json").read_text(encoding="utf-8")) if (P / "chay.json").exists() else {}
    for d in ("audio", "qa", "renders"):
        (P / d).mkdir(exist_ok=True)
    node = ["node", CV / "render.js", P]
    video = P / "renders/final_portrait.mp4"
    for b in BUOC[BUOC.index(a.tu):BUOC.index(a.den) + 1]:
        print(f"== {b}", flush=True)
        if b == "tts":
            py(SC / "chay.py", P, "--den", "tts")
            py(SC / "moc_tu.py", P, cwd=P)
            do_to(P)
        elif b == "chup":
            tl = json.loads((P / "timeline.json").read_text(encoding="utf-8"))
            mocs = [float(x) for x in a.moc.split(",")] if a.moc else [round(s["visual_start"] + s["visual_duration"] * 0.6, 2) for s in tl["scenes"]]
            for f in (P / "qa/snap").glob("frame-*.png"):
                f.unlink()
            sh(*node, "snap", ",".join(map(str, mocs)), "s")
            # doi ten theo mau cua anh_nho.py
            for i, f in enumerate(sorted((P / "qa/snap").glob("s-*.png"), key=lambda x: float(x.stem[2:]))):
                f.replace(f.with_name(f"frame-{i:02d}-at-{float(f.stem[2:])}s.png"))
            py(SC / "anh_nho.py", P)
        elif b == "video":
            for f in (P / "renders").glob("final_portrait*.mp4"):
                f.unlink()
            sh(*node, "sfx")
            py(CV / "sfx.py", P)
            sh(*node, "video", video)
        elif b == "am":
            srt(P)
            py(SC / "nhac_nen.py", ".", "--kieu", cfg.get("kieu_nhac", "ke-chuyen"), "renders/final_portrait.mp4", cwd=P)
            sh("bash", SC / "chuan_am.sh", video)
            py(SC / "check_output.py", P / "timeline.json", video, "--srt", P / "phu-de.srt", "--chuan-am", "--frames", P / "qa/portrait")
        elif b == "bia":
            sh(*node, "cover")
        elif b == "goi":
            credits(P)
            py(SC / "tao_giao.py", P)
            if "... (điền" in (P / "metadata.md").read_text(encoding="utf-8"):
                sys.exit("[LOI] metadata.md con dong '... (điền': dien meta.mo_ta, meta.hashtag trong scenes.json, xoa metadata.md roi chay --tu goi")
            py(SC / "package.py", P, "--thumb-at", "1")
    print("[XONG]")


if __name__ == "__main__":
    main()
