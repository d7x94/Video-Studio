#!/usr/bin/env python3
"""Chay loat clip chibi kho doc: dung va kiem tung du an, roi render tuan tu.

Dung:  python3 lam_loat.py dung PROJECT [PROJECT ...]     # khuon_canh --loat, inject, hyperframes check, kiem bo cuc, anh khung hinh
       python3 lam_loat.py render PROJECT [PROJECT ...] [--nhac vui]   # render, nhac, chuan am, srt, check_output
Can truoc: tts.py, casting.json, tools/canh.js. Moi du an in mot dong ket qua; chi tiet o PROJECT/qa/loat-*.log.
Chay render SAU khi dung xong het: render chay cung luc voi kiem bo cuc hay chup anh cham han.
       python3 lam_loat.py goi PROJECT [PROJECT ...]                   # credits.md (neu chua co) + package.py; viet metadata.md vao PROJECT truoc khi goi
Lenh dai (hon 2 du an) thi chay nen. Ma thoat 1 neu co du an khong dat.
Chay nen bang `setsid nohup ... &` (hoac de lenh tu tach phien): neu shell goi lenh thoat som, render.sh bi huy
(`render_cancelled_parent_exited`); render() tu thu lai mot lan khi gap loi nay, nhung du an dau loat van nen tach phien tu dau.
"""
import argparse
import json
import os
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

S = Path(__file__).resolve().parent
ENV = Path(os.environ.get("STUDIO_HOME", Path.home() / "studio")) / "studio.env"
py = sys.executable


def chay(log, cwd, *lenh):
    """Chay mot lenh (co studio.env), ghi vao log; tra True neu thoat 0."""
    cau = f"source {shlex.quote(str(ENV))} && " + shlex.join(map(str, lenh))
    log.write(f"\n$ {shlex.join(map(str, lenh))}\n")
    log.flush()
    return subprocess.run(["bash", "-c", cau], cwd=cwd, stdout=log, stderr=subprocess.STDOUT,
                          start_new_session=True).returncode == 0


def dung(p, log):
    b = p / "build" / "portrait"
    if not b.is_dir() and not chay(log, p, "bash", S / "new_project.sh", p, "portrait", "chibi"):
        return "new_project.sh"
    for ten, cwd, lenh in (
            ("khuon_canh.py", p, (py, S / "khuon_canh.py", p, "--que", "--loat")),
            ("inject.py", p, (py, S / "inject.py", "timeline.json", "build/portrait/index.html", "--cum-ngan")),
            ("hyperframes check", b, ("hyperframes", "check")),
            ("kiem_bo_cuc.py", p, (py, S / "kiem_bo_cuc.py", "build/portrait", "--json", "qa/bo-cuc-portrait.json"))):
        if not chay(log, cwd, *lenh):
            return ten
    tl = json.loads((p / "timeline.json").read_text(encoding="utf-8"))["scenes"]
    moc = ",".join(str(round(s["visual_start"] + s["visual_duration"] * 0.82, 2)) for s in tl)
    shutil.rmtree(p / "qa" / "snap", ignore_errors=True)
    if not chay(log, b, "hyperframes", "snapshot", "--at", moc, "--no-end", "-o", "../../qa/snap"):
        return "hyperframes snapshot"
    return None


def render(p, log, nhac):
    out = "renders/final_portrait.mp4"
    buoc = [("render.sh", ("bash", S / "render.sh", "build/portrait", "final", out))]
    if nhac != "khong":
        buoc.append(("nhac_nen.py", (py, S / "nhac_nen.py", p, "--kieu", nhac)))
    buoc.append(("chuan_am.sh", ("bash", S / "chuan_am.sh", out)))
    for ten, lenh in buoc:
        ok = chay(log, p, *lenh)
        if not ok and ten == "render.sh" and "render_cancelled" in (p / "qa" / "loat-render.log").read_text(encoding="utf-8", errors="ignore"):
            log.write("\n[THU LAI] render bi huy (render_cancelled), chay lai mot lan\n")
            ok = chay(log, p, *lenh)
        if not ok:
            return ten
    shutil.copy2(p / "build/portrait/phu-de.srt", p / "phu-de.srt")
    if not chay(log, p, py, S / "check_output.py", "timeline.json", out, "--frames", "qa/portrait",
                "--srt", "phu-de.srt", "--chuan-am"):
        return "check_output.py"
    return None


def goi(p, log):
    """Viet PROJECT/credits.md (neu chua co) tu casting.json/scenes.json, roi package.py chep no vao output/."""
    cr = p / "credits.md"
    if not cr.exists():
        vai = json.loads((p / "casting.json").read_text(encoding="utf-8"))["vai"]
        nv = ", ".join(sorted({v["character"] for v in vai}))
        sc = json.loads((p / "scenes.json").read_text(encoding="utf-8"))
        giong = sc.get("voice") or sc.get("scenes", [{}])[0].get("voice", "VieNeu")
        cr.write_text(f"# Credits: {p.name}\n\n- Giong doc: VieNeu, giong {giong} (giu nguyen watermark am thanh).\n"
                      f"- Nhan vat chibi ({nv}) va boi canh: studio tu ve bang ma, dan nhan vat da khoa cua du an.\n"
                      "- Nhac nen: nhac tu tao bang ma cua studio (nhac_nen.py); neu dung nhac nguoi dung gui thi ghi them nguon.\n"
                      "- Dung hinh: HyperFrames.\n", encoding="utf-8")
    if not chay(log, p, py, S / "package.py", p):
        return "package.py"
    return None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("viec", choices=["dung", "render", "goi"])
    ap.add_argument("du_an", nargs="+")
    ap.add_argument("--nhac", default="vui", help="kieu nhac_nen.py, hoac 'khong'")
    a = ap.parse_args()
    hong = 0
    for d in a.du_an:
        p = Path(d).expanduser().resolve()
        (p / "qa").mkdir(parents=True, exist_ok=True)
        f = p / "qa" / f"loat-{a.viec}.log"
        with f.open("w", encoding="utf-8") as log:
            loi = {"dung": lambda: dung(p, log), "render": lambda: render(p, log, a.nhac), "goi": lambda: goi(p, log)}[a.viec]()
        hong += bool(loi)
        print(f"[{'LOI' if loi else 'DAT'}] {p.name}" + (f": {loi}, xem {f}" if loi else ""), flush=True)
    sys.exit(1 if hong else 0)


if __name__ == "__main__":
    main()
