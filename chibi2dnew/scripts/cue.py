#!/usr/bin/env python3
"""cue.py: doi cum tu trong loi doc thanh giay tuyet doi cho canh.js (CUE.ten).

Dung:  python3 cue.py DU_AN            doc DU_AN/cue.json, ghi DU_AN/build/portrait/cue.js va in bang ten -> giay
       python3 cue.py DU_AN --lap      chi ghi cue.js (im lang khi dung)
cue.json: {"ten_hop_le_js": "cum tu", ...}. Moi gia tri la:
  - chuoi theo cu phap cua moc_tu.py --tim: "cum", "cum$" (giay ket thuc), "cum#2" (lan thu 2), "cum +0.3" (cong tru giay)
  - "@s07": giay bat dau cua canh s07 (visual_start trong timeline.json)
  - {"cum": "...", "canh": "s02"}: chi tim trong canh do (khi cum lap o nhieu canh)
  - so (giay co dinh, hiem khi can)
Cum khong thay hoac chi khop khi bo dau thi script bao loi/canh bao: go dung dau nhu trong loi doc.
Khong doi `narration` roi quen chay lai: cue.js la ban sinh tu moc-tu.json, tts.py doi loi thi chay lai cue.py.
"""
import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import moc_tu  # noqa: E402


def giai(project: Path):
    cj = project / "cue.json"
    if not cj.exists():
        sys.exit(f"[LOI] Thieu {cj}")
    spec = json.loads(cj.read_text(encoding="utf-8"))
    data = moc_tu.load_or_build(project)
    tl = json.loads((project / "timeline.json").read_text(encoding="utf-8"))
    bat_dau = {s["id"]: float(s["visual_start"]) for s in tl["scenes"]}
    out, loi, canh_bao = {}, [], []
    for ten, v in spec.items():
        if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", ten):
            loi.append(f"ten `{ten}` khong phai ten bien JS hop le")
            continue
        if isinstance(v, (int, float)):
            out[ten] = float(v)
        elif isinstance(v, str) and v.startswith("@"):
            if v[1:] not in bat_dau:
                loi.append(f"{ten}: canh `{v[1:]}` khong co trong timeline.json")
            else:
                out[ten] = round(bat_dau[v[1:]], 3)
        else:
            cum, canh = (v["cum"], v.get("canh")) if isinstance(v, dict) else (v, None)
            r = moc_tu.tim_chi_tiet(data, cum, canh)
            if r is None:
                loi.append(f"{ten}: khong thay \"{cum}\" trong loi doc" + (f" cua {canh}" if canh else ""))
                continue
            if r[2] == "bo-dau":
                canh_bao.append(f"{ten}: \"{cum}\" chi khop khi bo dau (o {r[1]})")
            out[ten] = r[0]
    return out, loi, canh_bao


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--lap", action="store_true", help="chi ghi cue.js")
    a = ap.parse_args()
    project = Path(a.project).expanduser()
    out, loi, canh_bao = giai(project)
    for m in loi:
        print("[LOI]", m, file=sys.stderr)
    for m in canh_bao:
        print("[CANH BAO]", m, file=sys.stderr)
    if loi:
        sys.exit(1)
    dest = project / "build" / "portrait" / "cue.js"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text("window.CUE = " + json.dumps(out, ensure_ascii=False) + ";\n", encoding="utf-8")
    if not a.lap:
        for k, v in sorted(out.items(), key=lambda kv: kv[1]):
            print(f"{v:8.3f}  {k}")
    print(f"[OK] cue.js: {len(out)} moc")


if __name__ == "__main__":
    main()
