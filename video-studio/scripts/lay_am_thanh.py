#!/usr/bin/env python3
"""Tai am thanh CC0 (Kenney) da ghim, theo assets/am-thanh/am-thanh-cc0.json, vao PROJECT/audio/thu-vien/<goi>/.
Dung: python3 lay_am_thanh.py PROJECT [--goi rpg --goi ui] [--ten rpg/creak1 ...] [--danh-sach [GOI]]
Tai tu GitHub Release cua repo truoc; file co ban_sao=true that bai thi tai tu ban sao ghim commit; moi file kiem kich thuoc va sha256,
sai thi bo va bao loi (thoat ma 1). Khong tai file nao ngoai danh muc. Can truy cap github.com.
Ten file dung trong sfx-kinh-di.json la loai mau:<goi>/<ten khong duoi .ogg>, vi du mau:rpg/creak1."""
import argparse, hashlib, json, sys, urllib.parse, urllib.request
from pathlib import Path
CAT = Path(__file__).resolve().parent.parent / "assets/am-thanh/am-thanh-cc0.json"
ap = argparse.ArgumentParser(); ap.add_argument("project", nargs="?"); ap.add_argument("--goi", action="append"); ap.add_argument("--ten", action="append")
ap.add_argument("--danh-sach", nargs="?", const="*", metavar="GOI")
a = ap.parse_args()
m = json.loads(CAT.read_text(encoding="utf-8"))
key = lambda f: f["goi"] + "/" + f["path"][:-4]
by = {key(f): f for f in m["files"]}
if a.danh_sach:
    if a.danh_sach != "*" and a.danh_sach not in m["goi"]:
        sys.exit(f"[LOI] khong co goi {a.danh_sach}; cac goi: {', '.join(m['goi'])}")
    for f in m["files"]:
        if a.danh_sach in ("*", f["goi"]): print(f"{key(f):<42} {f['giay']:>6.2f}s")
    sys.exit(0)
if not a.project: ap.error("can PROJECT")
bad = [g for g in (a.goi or []) if g not in m["goi"]] + [t for t in (a.ten or []) if t not in by]
if bad: sys.exit("[LOI] khong co trong danh muc: " + ", ".join(bad))
sel = [f for f in m["files"] if (not a.goi and not a.ten) or f["goi"] in (a.goi or []) or key(f) in (a.ten or [])]
loi = 0
def tai(url):
    return urllib.request.urlopen(url, timeout=60).read()
for f in sel:
    d = Path(a.project) / "audio/thu-vien" / f["goi"] / f["path"]
    if d.exists() and hashlib.sha256(d.read_bytes()).hexdigest() == f["sha256"]: continue
    urls = [m["release_url"].replace("{tag}", m["release_tag"]).replace("{asset}", urllib.parse.quote(f["asset"]))]
    if f.get("ban_sao"):  # chi file trung tung byte voi ban sao GitHub moi tai du phong duoc
        urls.append(m["nguon"]["mau_url"].replace("{thu_muc}", urllib.parse.quote(m["goi"][f["goi"]]["thu_muc_nguon"])).replace("{path}", urllib.parse.quote(f["path"])))
    ok = False
    for u in urls:
        try: b = tai(u)
        except Exception: continue
        if len(b) == f["size"] and hashlib.sha256(b).hexdigest() == f["sha256"]:
            d.parent.mkdir(parents=True, exist_ok=True); d.write_bytes(b); ok = True; break
    if not ok: print("[LOI] khong tai duoc hoac sai sha256:", key(f)); loi += 1
print(f"Da co {len(sel) - loi}/{len(sel)} file trong {Path(a.project) / 'audio/thu-vien'}")
for g in sorted({f["goi"] for f in sel}):
    print("Credits:", m["goi"][g]["ten"], "cua", m["tac_gia"] + ",", m["license"] + ",", m["goi"][g]["trang_goc"])
sys.exit(1 if loi else 0)
