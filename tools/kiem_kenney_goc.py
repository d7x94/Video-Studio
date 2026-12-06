#!/usr/bin/env python3
"""Doi chieu danh muc am thanh CC0 voi zip chinh thuc tren kenney.nl.
Moi goi trong video-studio/assets/am-thanh/am-thanh-cc0.json: doc trang goc (trang_goc), tim link .zip cua goi
tren trang, tai zip, tinh sha256 moi file .ogg trong zip (chi doc du lieu, khong giai nen ra dia, khong chay gi).
File trong danh muc ma sha256 khong co trong zip goc la file chua ro nguon: in ra va thoat ma 1.
Chay trong GitHub Actions (workflow am-thanh.yml) truoc buoc dang release. Can truy cap kenney.nl.
Dung: python3 tools/kiem_kenney_goc.py [--bao-cao FILE.md]"""
import argparse, hashlib, io, json, re, sys, urllib.parse, urllib.request, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAT = ROOT / "video-studio/assets/am-thanh/am-thanh-cc0.json"
UA = {"User-Agent": "video-studio-kiem-kenney/1.0"}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()


def link_zip(trang):
    """Tim dung mot link .zip cua goi tren trang goc; khong doan duong dan."""
    html = get(trang).decode("utf-8", "replace")
    slug = trang.rstrip("/").rsplit("/", 1)[-1]
    hrefs = {urllib.parse.urljoin(trang, h) for h in re.findall(r'href=["\']([^"\']+\.zip(?:\?[^"\']*)?)["\']', html)}
    hrefs = {h for h in hrefs if urllib.parse.urlparse(h).hostname in ("kenney.nl", "www.kenney.nl") and slug in h}
    if len(hrefs) != 1:
        goi_y = sorted({h for h in re.findall(r'(?:href|data-[a-z-]+|action)=["\']([^"\']+)["\']', html) if re.search(r"download|zip", h, re.I)})
        srcs = re.findall(r'<script[^>]+src=["\']([^"\']+)', html)
        doan = " || ".join(srcs)
        for k in re.finditer(r"function\s+initiateDownload|initiateDownload\s*=", html):
            doan += " || PAGE " + re.sub(r"\s+", " ", html[k.start():k.start() + 1500])
        for src in srcs:
            if "kenney.nl" in urllib.parse.urljoin(trang, src):
                js = get(urllib.parse.urljoin(trang, src)).decode("utf-8", "replace")
                for k in re.finditer(r"initiateDownload|download-id|downloadId", js):
                    doan += " || JS " + re.sub(r"\s+", " ", js[k.start():k.start() + 1200])
        raise RuntimeError(f"{trang}: tim thay {len(hrefs)} link zip cua goi (can dung 1): {sorted(hrefs)}; link co chu download/zip: {goi_y[:20]}; doan HTML: {doan}")
    return hrefs.pop()


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--bao-cao")
    a = ap.parse_args()
    m = json.loads(CAT.read_text(encoding="utf-8"))
    dong, loi = [], 0
    for g, info in m["goi"].items():
        try:
            url = link_zip(info["trang_goc"])
            z = zipfile.ZipFile(io.BytesIO(get(url)))
        except Exception as e:  # noqa: BLE001
            print(f"[LOI] {g}: khong lay duoc zip goc: {e}"); loi += 1; continue
        goc = {}
        for n in z.namelist():
            if n.lower().endswith(".ogg"):
                goc[hashlib.sha256(z.read(n)).hexdigest()] = n
        cua_goi = [f for f in m["files"] if f["goi"] == g]
        thua = [f for f in cua_goi if f["sha256"] not in goc]
        dong.append(f"- {g}: zip goc {len(goc)} file .ogg ({url}); danh muc {len(cua_goi)}; khong co trong zip goc: {len(thua)}")
        for f in thua:
            dong.append(f"  - {f['asset']} ({f['path']})")
        loi += bool(thua)
    print("\n".join(dong))
    if a.bao_cao:
        Path(a.bao_cao).write_text("# Doi chieu voi zip goc kenney.nl\n\n" + "\n".join(dong) + "\n", encoding="utf-8")
    if loi:
        sys.exit("[LOI] Co file chua ro nguon hoac khong tai duoc zip goc. Bo file thua khoi danh muc roi chay lai.")
    print("[OK] Moi file trong danh muc co trong zip goc cua Kenney")


main()
