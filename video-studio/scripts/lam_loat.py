#!/usr/bin/env python3
"""Chay loat clip chibi kho doc: dung va kiem tung du an, roi render tuan tu.

Dung:  python3 lam_loat.py dung PROJECT [PROJECT ...]     # khuon_canh --loat, inject, hyperframes check, kiem bo cuc, anh khung hinh
       python3 lam_loat.py render PROJECT [PROJECT ...] [--nhac vui]   # render, nhac, chuan am, srt, check_output
Can truoc: tts.py, casting.json, tools/canh.js. Moi du an in mot dong ket qua; chi tiet o PROJECT/qa/loat-*.log.
       python3 lam_loat.py goi PROJECT [PROJECT ...]                   # credits.md (neu chua co) + package.py; viet metadata.md vao PROJECT truoc khi goi
render bi ngat (may khoi dong lai) thi chay lai dung lenh cu: du an da DAT va build khong doi duoc bo qua.
Chay render SAU khi dung xong het: render chay cung luc voi kiem bo cuc hay chup anh cham han.
Lenh dai (hon 2 du an) thi chay nen. Ma thoat 1 neu co du an khong dat.
Chay nen bang `setsid nohup ... &`: neu shell goi lenh thoat som, render.sh bi huy (`render_cancelled_parent_exited`);
render() tu thu lai mot lan khi gap loi nay. Moi lenh con chay trong phien rieng nen Ctrl+C hay kill lam_loat.py KHONG dung
lenh con dang chay: dung han thi `pkill -f "hyperframes render"`.
"""
import argparse
import hashlib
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


def dau_van(p, nhac):
    """Dau cua dau vao render: moi file trong build/portrait va kieu nhac. Khop thi ban render cu con dung."""
    h = hashlib.sha256(nhac.encode())
    b = p / "build" / "portrait"
    for f in sorted(b.rglob("*")):
        if f.is_file() and not any(x.startswith(".") or x == "snapshots" for x in f.relative_to(b).parts):
            h.update(str(f.relative_to(b)).encode() + b"\0" + f.read_bytes())
    return h.hexdigest()


def render(p, log, nhac, lai=False):
    out = "renders/final_portrait.mp4"
    xong = p / "qa" / "loat-render.ok"
    dau = dau_van(p, nhac)
    if not lai and (p / out).exists() and xong.exists() and xong.read_text() == dau:
        log.write("[BO QUA] da render va dat voi dung dau vao nay (--lai de render lai)\n")
        return None
    xong.unlink(missing_ok=True)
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
    xong.write_text(dau)
    return None


def goi(p, log):
    """Viet PROJECT/credits.md (neu chua co) tu casting.json/timeline.json, roi package.py chep no vao output/.
    Chi dung cho loat lam bang lam_loat.py render (nhac do nhac_nen.py sang tac); dung nhac nguoi dung thi tu viet credits.md."""
    cr = p / "credits.md"
    if not cr.exists():
        cj = json.loads((p / "casting.json").read_text(encoding="utf-8"))
        vai = cj if isinstance(cj, list) else (cj.get("vai") or cj.get("roles") or [])
        nv = ", ".join(sorted({v["character"] for v in vai if v.get("character")}))
        tl = json.loads((p / "timeline.json").read_text(encoding="utf-8"))
        giong = ", ".join(tl.get("voices") or [tl["voice"]])
        nhac = ("do studio tự sáng tác bằng code (nhac_nen.py)" if (p / "audio" / "nhac-nen.wav").exists() else "không có")
        cr.write_text(f"# Credits: {p.name}\n\n"
                      f"- Giọng đọc: VieNeu, giọng {giong}; giữ nguyên watermark âm thanh mặc định.\n"
                      f"- Nhân vật chibi ({nv}): đồ họa tự vẽ của studio (SVG).\n"
                      "- Bối cảnh và đạo cụ: đồ họa tự vẽ của studio (SVG).\n"
                      f"- Nhạc nền: {nhac}.\n"
                      "- Dựng hình: HyperFrames.\n", encoding="utf-8")
    if not chay(log, p, py, S / "package.py", p):
        return "package.py"
    return None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("viec", choices=["dung", "render", "goi"])
    ap.add_argument("du_an", nargs="+")
    ap.add_argument("--nhac", default="vui", help="kieu nhac_nen.py, hoac 'khong'")
    ap.add_argument("--lai", action="store_true", help="render lai ca du an da dat")
    a = ap.parse_args()
    hong = 0
    for d in a.du_an:
        p = Path(d).expanduser().resolve()
        (p / "qa").mkdir(parents=True, exist_ok=True)
        f = p / "qa" / f"loat-{a.viec}.log"
        with f.open("w", encoding="utf-8") as log:
            loi = {"dung": lambda: dung(p, log), "render": lambda: render(p, log, a.nhac, a.lai), "goi": lambda: goi(p, log)}[a.viec]()
        hong += bool(loi)
        print(f"[{'LOI' if loi else 'DAT'}] {p.name}" + (f": {loi}, xem {f}" if loi else ""), flush=True)
    sys.exit(1 if hong else 0)


if __name__ == "__main__":
    main()
