#!/usr/bin/env python3
"""Chay loat clip chibi kho doc: dung va kiem tung du an, roi render tuan tu.

Dung:  python3 lam_loat.py dung PROJECT [PROJECT ...]     # khuon_canh --loat, inject, hyperframes check, kiem bo cuc, anh khung hinh
       python3 lam_loat.py render PROJECT [PROJECT ...] [--nhac vui]   # render, nhac, chuan am, srt, check_output
Can truoc: tts.py, casting.json, tools/canh.js. Moi du an in mot dong ket qua; chi tiet o PROJECT/qa/loat-*.log.
Chay render SAU khi dung xong het: render chay cung luc voi kiem bo cuc hay chup anh cham han.
Lenh dai (hon 2 du an) thi chay nen. Ma thoat 1 neu co du an khong dat.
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
    return subprocess.run(["bash", "-c", cau], cwd=cwd, stdout=log, stderr=subprocess.STDOUT).returncode == 0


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
        if not chay(log, p, *lenh):
            return ten
    shutil.copy2(p / "build/portrait/phu-de.srt", p / "phu-de.srt")
    if not chay(log, p, py, S / "check_output.py", "timeline.json", out, "--frames", "qa/portrait",
                "--srt", "phu-de.srt", "--chuan-am"):
        return "check_output.py"
    return None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("viec", choices=["dung", "render"])
    ap.add_argument("du_an", nargs="+")
    ap.add_argument("--nhac", default="vui", help="kieu nhac_nen.py, hoac 'khong'")
    a = ap.parse_args()
    hong = 0
    for d in a.du_an:
        p = Path(d).expanduser().resolve()
        (p / "qa").mkdir(parents=True, exist_ok=True)
        f = p / "qa" / f"loat-{a.viec}.log"
        with f.open("w", encoding="utf-8") as log:
            loi = dung(p, log) if a.viec == "dung" else render(p, log, a.nhac)
        hong += bool(loi)
        print(f"[{'LOI' if loi else 'DAT'}] {p.name}" + (f": {loi}, xem {f}" if loi else ""), flush=True)
    sys.exit(1 if hong else 0)


if __name__ == "__main__":
    main()
