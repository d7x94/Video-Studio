#!/usr/bin/env python3
"""Ghep video dung theo tung canh (moi canh mot composition rieng) thanh ban cuoi.

Mo hinh "dung tung canh": moi canh mot thu muc PROJECT/canh/<id>/build (composition rieng, timeline mot canh),
render rieng ra PROJECT/renders/canh/<id>.mp4. Sua mot canh thi chi dung va render lai canh do, roi chay script nay.
Xem references/dung-tung-canh.md.

Dung:
  python3 ghep_tung_canh.py PROJECT [--kho portrait|landscape] [--fps 30]

Lam:
  1. Kiem so khung tung canh khop timeline.json (lech thi bao canh nao can render lai, thoat 1).
  2. ve_net_kiem_tra.sh --json tung canh, doi moc ve thoi gian ca video, ghi PROJECT/venet-report.json
     (dau vao cua tieng_but.py; canh khong dung venet.js thi bo qua).
  3. Noi cac canh bang -c:v copy (khong ma hoa lai hinh), ghep voiceover.wav -> renders/final_<kho>.mp4.
Sau do chay nhu thuong: tieng_but.py, nhac_nen.py, chuan_am.sh, inject.py --srt-only, check_output.py.
Yeu cau: ffmpeg, ffprobe; cac canh cung khung, cung fps, cung ma hoa (render.sh cung mot cau hinh).
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent


def frames(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets",
                          "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True).stdout.strip()
    return int(out)


def main():
    ap = argparse.ArgumentParser(description="Ghep cac canh da render rieng thanh ban cuoi")
    ap.add_argument("project")
    ap.add_argument("--kho", default="portrait", choices=["portrait", "landscape"])
    ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args()
    p = Path(a.project).resolve()
    tl = json.loads((p / "timeline.json").read_text(encoding="utf-8"))
    fps = a.fps
    loi = []
    for s in tl["scenes"]:
        f = p / "renders" / "canh" / f"{s['id']}.mp4"
        can = round((s["visual_start"] + s["visual_duration"]) * fps) - round(s["visual_start"] * fps)
        if not f.exists():
            loi.append(f"{s['id']}: chua render ({f})")
        elif frames(f) != can:
            loi.append(f"{s['id']}: {frames(f)} khung, timeline can {can} (dung va render lai canh nay)")
    if loi:
        print("[LOI] Canh lech timeline:\n  " + "\n  ".join(loi))
        sys.exit(1)
    scenes, lst = [], []
    for s in tl["scenes"]:
        i = s["id"]
        t0 = round(s["visual_start"] * fps) / fps
        b = p / "canh" / i / "build"
        js = p / "canh" / i / "net.json"
        r = subprocess.run(["bash", str(SKILL / "scripts" / "ve_net_kiem_tra.sh"), str(b), "--json", str(js)],
                           capture_output=True, text=True)
        if js.exists() and r.returncode in (0, 1):
            for sc in json.loads(js.read_text(encoding="utf-8")).get("scenes", []):
                sc["start"] = round(sc.get("start", 0) + t0, 3)
                sc["end"] = round(sc.get("end", 0) + t0, 3)
                for e in sc.get("ev", []):
                    e["t"] = round(float(e["t"]) + t0, 3)
                scenes.append(sc)
        lst.append(f"file '{(p / 'renders' / 'canh' / f'{i}.mp4').as_posix()}'")
    if scenes:
        (p / "venet-report.json").write_text(json.dumps({"scenes": scenes, "warnings": []}), encoding="utf-8")
        print(f"venet-report.json: {len(scenes)} canh")
    cat = p / "renders" / "concat.txt"
    cat.write_text("\n".join(lst) + "\n", encoding="utf-8")
    out = p / "renders" / f"final_{a.kho}.mp4"
    for old in (out, out.with_suffix(".khong-nhac.mp4")):
        if old.exists():
            old.unlink()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(cat),
                    "-i", str(p / "voiceover.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "apad", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", str(tl["total"]),
                    "-movflags", "+faststart", str(out)], check=True)
    print(f"Da ghep {len(lst)} canh -> {out}")


if __name__ == "__main__":
    main()
