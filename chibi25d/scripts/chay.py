#!/usr/bin/env python3
"""chay.py: chay quy trinh chibi25d tu kich ban den goi giao, moi buoc kiem dieu kien truoc khi di tiep.

Dung:  python3 chay.py DU_AN [--tu BUOC] [--den BUOC] [--bo-qua BUOC,...] [--moc 12.3,14]
Cac buoc (theo thu tu): kiem, tts, ve, lap, kiem-dung, chup, render, am, bia, goi
  kiem       uoc_luong.py (am tiet -> thoi luong; chay.json "muc_tieu": 60 thi lech qua 10% la LOI) + kiem_trung.py (neu chay.json "so_video"
             tro toi ban sao so-video-da-lam.md) + ma_khang_dinh.py kiem + khoa_kich_ban.py kiem (chua co file khoa thi khoa luon: chay khong giam sat)
             --mo-khoa: xoa khoa-kich-ban.json de khoa lai sau khi CHU DONG sua loi doc (khong tu mo khoa)
  tts        tts.py (chi doc lai canh moi hoac doi); neu da co timeline.json va tts.py --kiem khop thi bo qua
  ve         kho_ve.py: ve nhan vat moi va do vat tu DU_AN/vai-moi.json
  lap        cue.py + lap.py: lap tools/canh.js vao index.html, inject.py, kiem cu phap JS; roi khung_phu_de.py (khung nen toi, chu thuong nho, cum tu khoa to va bat len; tat bang chay.json "khung": false)
  kiem-dung  hyperframes check (chi dung neu 0 loi, hoac chi con loi content_overlap/contrast nhu da biet) + kiem_bo_cuc.py (0 LOI)
  chup       hyperframes snapshot giua moi canh (+ cac moc them trong chay.json) -> qa/snap/contact-sheet*.jpg de XEM TRUOC khi render
  render     render.sh final (video dai: chay nen bang nohup setsid, cho bang cho.py, xem SKILL.md buoc 8). Khoang 8 giay may cho 1 giay video
  am         nhac_nen.py (nhac tu tao bang code) + chuan_am.sh (-14 LUFS) + check_output.py
  bia        anh_bia.py theo chay.json "bia"
  goi        tao_giao.py (metadata.md, credits.md tu scenes.json "meta" neu thieu) + package.py; metadata con dong "... (điền" thi dung lai
chay.json (tuy chon): {"muc_tieu": 60, "so_video": "/duong/dan/so.md", "cam_mo_dau": ["cum cam"], "debug": false, "cum_ngan": true, "cum_y": 0.5, "khung": true, "kieu_nhac": "ke-chuyen", "chup_them": {"s03": [0.3, 0.85]},
  "bia": {"canh": "s06", "tieu_de": "DONG 1|DONG 2", "phu": "cau mong", "t": 41.2, "dau": "...", "phong": 1.3, "tam_x": 540, "vi_tri": "tu", "giu_toi": false, "day": 1680, "sang": 1.0, "toi": 0.45, "an": ["CSS selector"], "chu_the": "540,900", "cao": 1220}, "thumb_at": 41}
Dung o buoc `chup` neu dung voi --den chup: dung de nguoi hoac Claude xem anh, sua tools/canh.js, roi chay lai --tu lap --den chup.
Khong tu dang tai, khong tu ghi so video (so-video-da-lam.md): viec do lam bang cong cu Projects sau khi giao.
"""
import argparse
import json
import os
import re
import shlex
import subprocess
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
SC = SKILL / "scripts"
BUOC = ["kiem", "tts", "ve", "lap", "kiem-dung", "chup", "render", "am", "bia", "goi"]
ENV = os.path.expanduser(os.environ.get("STUDIO_HOME", "~/studio")) + "/chibi25d.env"


def sh(cmd, cwd=None, check=True, quiet=False):
    """Chay lenh bash voi chibi25d.env da nap (hyperframes, node, ffmpeg nam trong do)."""
    r = subprocess.run(["bash", "-c", f"source {shlex.quote(ENV)} && {cmd}"], cwd=cwd, capture_output=True, text=True)
    out = (r.stdout or "") + (r.stderr or "")
    if not quiet:
        print(out[-1500:] if len(out) > 1500 else out, end="")
    if check and r.returncode:
        sys.exit(f"[LOI] buoc that bai ({r.returncode}): {cmd[:120]}")
    return r.returncode, out


def py(script, *args):
    return " ".join([shlex.quote(sys.executable), shlex.quote(str(SC / script))] + [shlex.quote(str(a)) for a in args])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("du_an")
    ap.add_argument("--tu", choices=BUOC, default="kiem")
    ap.add_argument("--den", choices=BUOC, default="goi")
    ap.add_argument("--bo-qua", default="")
    ap.add_argument("--moc", default="", help="buoc chup: chi chup cac giay nay (vd 12.3,14) thay vi giua moi canh")
    ap.add_argument("--mo-khoa", action="store_true", help="xoa khoa-kich-ban.json (sau khi chu dong sua loi doc) de khoa lai")
    a = ap.parse_args()
    P = Path(a.du_an).expanduser().resolve()
    cfg = json.loads((P / "chay.json").read_text(encoding="utf-8")) if (P / "chay.json").exists() else {}
    bo = set(filter(None, a.bo_qua.split(",")))
    i0, i1 = BUOC.index(a.tu), BUOC.index(a.den)
    for b in BUOC[i0:i1 + 1]:
        if b in bo:
            print(f"== {b}: bo qua")
            continue
        print(f"== {b}")
        if b == "kiem":
            if a.mo_khoa and (P / "khoa-kich-ban.json").exists():
                (P / "khoa-kich-ban.json").unlink()
                print("da xoa khoa-kich-ban.json, se khoa lai ban kich ban moi")
            sh(py("uoc_luong.py", P, *(["--muc-tieu", cfg["muc_tieu"]] if cfg.get("muc_tieu") else [])))
            so = Path(cfg["so_video"]).expanduser() if cfg.get("so_video") else None
            if so and so.exists():
                sh(py("kiem_trung.py", P, so, *sum([["--cam-mo-dau", c] for c in cfg.get("cam_mo_dau", [])], [])))
            elif so:
                print(f"[CANH BAO] chay.json so_video tro toi {so} nhung khong co file: bo qua kiem_trung.py")
            sh(py("ma_khang_dinh.py", "kiem", P))
            if (P / "khoa-kich-ban.json").exists():
                sh(py("khoa_kich_ban.py", "kiem", P))
            else:
                sh(py("khoa_kich_ban.py", "khoa", P))
        elif b == "tts":
            ok = (P / "timeline.json").exists() and sh(py("tts.py", P / "scenes.json", P, "--kiem"), cwd=P, check=False, quiet=True)[0] == 0
            if ok:
                print("tts: loi doc khop kich ban, bo qua")
            else:
                sh(py("tts.py", P / "scenes.json", P), cwd=P)
        elif b == "ve":
            sh(py("kho_ve.py", P))
        elif b == "lap":
            sh(py("lap.py", P))
            if cfg.get("khung", True) is not False:  # "khung": {} van bat (dict rong la falsy)   # lap.py sinh lai index.html: khung phu de phai ap lai moi lan
                sh(py("khung_phu_de.py", P))
        elif b == "kiem-dung":
            rc, out = sh(f"cd {shlex.quote(str(P / 'build/portrait'))} && hyperframes check", check=False, quiet=True)
            # chay het thi dong cuoi la "Check passed" hoac "Check failed"; thieu dong nay la cong cu sap, khong duoc tinh la dat
            if not re.search(r"^◇\s+Check (passed|failed)\s*$", out, re.M) or (rc and "✗" not in out):
                print(out[-1500:])
                sys.exit(f"[LOI] hyperframes check khong chay het (ma {rc})")
            nghiem = [l for l in out.splitlines() if "✗" in l and not any(k in l for k in ("content_overlap", "contrast", "need 3:1", "composition_file"))]
            print("\n".join(nghiem[:8]) or "hyperframes check: khong co loi nghiem trong (chi con overlap/tuong phan nhu da biet)")
            if nghiem:
                sys.exit("[LOI] hyperframes check con loi can sua")
            sh(py("kiem_bo_cuc.py", P / "build/portrait", "--json", P / "qa/bo-cuc-portrait.json"))
        elif b == "chup":
            tl = json.loads((P / "timeline.json").read_text(encoding="utf-8"))
            mocs = []
            for s in tl["scenes"]:
                d = s["visual_duration"]
                for f in cfg.get("chup_them", {}).get(s["id"], []) + [0.6]:
                    mocs.append(round(s["visual_start"] + d * f, 2))
            if a.moc:
                mocs = [float(x) for x in a.moc.split(",")]
            mocs = sorted(set(mocs))
            rc, out = sh(f"cd {shlex.quote(str(P / 'build/portrait'))} && rm -rf ../../qa/snap && hyperframes snapshot --at {','.join(map(str, mocs))} --no-end -o ../../qa/snap", check=False, quiet=True)
            if rc or not list((P / "qa/snap").glob("contact-sheet*.jpg")):
                print(out[-1500:])
                sys.exit(f"[LOI] hyperframes snapshot khong ra anh (ma {rc})")
            print(f"Anh chup {len(mocs)} moc: {P / 'qa/snap'}/contact-sheet*.jpg (xem truoc khi render)")
        elif b == "render":
            sh(f"bash {shlex.quote(str(SC / 'render.sh'))} {shlex.quote(str(P / 'build/portrait'))} final {shlex.quote(str(P / 'renders/final_portrait.mp4'))}", cwd=P)
        elif b == "am":
            sh(py("nhac_nen.py", P, "--kieu", cfg.get("kieu_nhac", "ke-chuyen")), cwd=P)
            sh(f"bash {shlex.quote(str(SC / 'chuan_am.sh'))} {shlex.quote(str(P / 'renders/final_portrait.mp4'))}", cwd=P)
            (P / "phu-de.srt").write_bytes((P / "build/portrait/phu-de.srt").read_bytes())
            sh(py("check_output.py", P / "timeline.json", P / "renders/final_portrait.mp4", "--frames", P / "qa/portrait", "--srt", P / "phu-de.srt", "--chuan-am"), cwd=P)
        elif b == "bia":
            c = cfg.get("bia")
            if not c:
                sys.exit("[LOI] Thieu muc bia trong chay.json (canh, tieu_de, phu)")
            args = [P, "--canh", c["canh"], "--tieu-de", c["tieu_de"]] + (["--phu", c["phu"]] if c.get("phu") else [])
            for k_, co_dong in (("dau", "--dau"), ("t", "--t"), ("at", "--t"), ("phong", "--phong"), ("tam_x", "--tam-x"), ("co", "--co"), ("vi_tri", "--vi-tri"),
                           ("toi", "--toi"), ("day", "--day"), ("sang", "--sang"), ("dich", "--dich"), ("video", "--video"), ("khung", "--khung"), ("chu_the", "--chu-the"), ("cao", "--cao")):
                if c.get(k_) is not None:
                    args += [co_dong, str(c[k_])]
            if c.get("giu_toi"):
                args.append("--giu-toi")
            for sel in c.get("an", []):
                args += ["--an", sel]
            sh(py("anh_bia.py", *args), cwd=P)
        elif b == "goi":
            sh(py("tao_giao.py", P))
            if "... (điền" in (P / "metadata.md").read_text(encoding="utf-8"):
                sys.exit("[LOI] metadata.md con dong '... (điền': viet mo ta (hoac dien meta.mo_ta trong scenes.json) roi chay lai --tu goi")
            sh(py("package.py", P, "--thumb-at", cfg.get("thumb_at", 1)), cwd=P)
            print(f"[OK] Goi giao: {P / 'output'}")
    print("[XONG]")


if __name__ == "__main__":
    main()
