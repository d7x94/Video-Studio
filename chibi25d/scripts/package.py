#!/usr/bin/env python3
"""Dong goi thanh pham vao PROJECT/output/.

Dung:  python3 package.py PROJECT --thumb-at 2.5

Lay tu PROJECT:
  renders/final_landscape.mp4  -> <slug>_youtube_16x9.mp4
  renders/final_portrait.mp4   -> <slug>_tiktok_9x16.mp4
  phu-de.srt, metadata.md, kich-ban.md, kiem-chung.md, credits.md, so-loat.json, so-hanh-trinh.json (file nao co thi chep)
Tao thumbnail:
  thumbnail_16x9.png (1280x720) tu ban ngang, hoac thumbnail_9x16.png tu ban doc neu chi co ban doc
  PROJECT/bia_9x16.png (anh_bia.py) neu co thi lam thumbnail_9x16.png; bia_3x4.png lam thumbnail_3x4.png
Nguon du an (mac dinh, tat bang --khong-nguon): du-an-nguon.zip gom kich ban, khoa, casting, timeline, moc tu,
giong doc tung canh (audio/), script sinh canh (tools/), composition tung kho va tung canh (build/, canh/) kem thu vien
da chep vao do, tranh cua ve-tay. Bo: output/, renders/, qa/, node_modules, file video (mp4, mov, mkv, webm) va file
tren 50 MB. Workspace bi xoa khi het cuoc chat; co goi nay thi cuoc chat sau sua tiep duoc ma khong long tieng va
viet lai canh (xem SKILL.md, muc "Sua video da giao o cuoc chat moi").
Chan giao khi qa/bo-cuc-*.json (kiem_bo_cuc.py --json) con muc LOI; co y bo qua: --bo-qua-kiem.
In danh sach file de goi SendUserFile tung file.
"""
import argparse
import shutil
import json
import os
import subprocess
import sys
import zipfile
from pathlib import Path

BO_THU_MUC = {"output", "renders", "qa", "node_modules", ".git", "__pycache__", ".cache", ".hyperframes"}
BO_DUOI = {".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi"}
TRAN_FILE = 50 * 1024 * 1024


def tao_lai_duoc(p: Path, fp: Path):
    """Tieng chep hay sinh lai duoc khi sua o cuoc chat sau: ban chep trong build/<kho>/audio (inject.py chep lai)
    va nhac do nhac_nen.py tu sang tac (co nhac-nen.json va moi hon hoac bang file wav; tat dinh theo ten du an).
    Nhac cua nguoi dung (--nhac-san) khong co dau nay hoac wav moi hon json, nen van duoc giu."""
    rel = fp.relative_to(p).parts
    if len(rel) == 4 and rel[0] == "build" and rel[2] == "audio":
        return True
    if rel == ("audio", "nhac-nen.wav"):
        meta = fp.with_suffix(".json")
        return meta.exists() and meta.stat().st_mtime >= fp.stat().st_mtime - 1
    return False


def dong_goi_nguon(p: Path, dich: Path):
    """Ghi du-an-nguon.zip; tra (so file, so byte goc)."""
    n = tong = 0
    tmp = dich.with_suffix(".part")
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as z:
        for goc, dirs, files in os.walk(p):
            rel = Path(goc).relative_to(p)
            dirs[:] = sorted(d for d in dirs if d not in BO_THU_MUC)
            for f in sorted(files):
                fp = Path(goc) / f
                if (fp.suffix.lower() in BO_DUOI or f.startswith("__bocuc") or fp.is_symlink()
                        or fp.stat().st_size > TRAN_FILE or f.endswith((".part", ".lock")) or tao_lai_duoc(p, fp)):
                    continue
                z.write(fp, str(Path(p.resolve().name) / rel / f))
                n += 1
                tong += fp.stat().st_size
    tmp.rename(dich)
    return n, tong


def loi_bo_cuc(p: Path):
    """Cac muc LOI con lai trong qa/bo-cuc-*.json."""
    out = []
    for f in sorted((p / "qa").glob("bo-cuc-*.json")):
        try:
            items = json.loads(f.read_text(encoding="utf-8")).get("items", [])
        except (OSError, ValueError):
            continue
        out += [f"{f.name}: {it.get('t', 0):.2f}s {it.get('code')}" for it in items if it.get("level") == "LOI"]
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--thumb-at", type=float, default=1.5, help="Giay lay khung hinh lam thumbnail")
    ap.add_argument("--khong-nguon", action="store_true", help="Khong ghi du-an-nguon.zip")
    ap.add_argument("--bo-qua-kiem", action="store_true", help="Van giao khi qa/bo-cuc-*.json con LOI (co y)")
    a = ap.parse_args()

    p = Path(a.project)
    slug = p.resolve().name   # goi voi "." thi p.name rong
    con = loi_bo_cuc(p)
    if con and not a.bo_qua_kiem:
        sys.exit("[LOI] CHAN-GIAO: kiem_bo_cuc con LOI (sua, chay lai kiem_bo_cuc.py --json, hoac --bo-qua-kiem neu co y):\n  "
                 + "\n  ".join(con[:20]))
    out = p / "output"
    out.mkdir(exist_ok=True)
    made = []

    videos = {"landscape": (p / "renders/final_landscape.mp4", f"{slug}_youtube_16x9.mp4"),
              "portrait": (p / "renders/final_portrait.mp4", f"{slug}_tiktok_9x16.mp4")}
    for src, name in videos.values():
        if src.exists():
            shutil.copy2(src, out / name)
            made.append(out / name)
    if not made:
        sys.exit("Chua co renders/final_*.mp4")

    for name in ["phu-de.srt", "metadata.md", "kich-ban.md", "kiem-chung.md", "credits.md",
                 "so-loat.json", "so-hanh-trinh.json"]:
        if (p / name).exists():
            shutil.copy2(p / name, out / name)
            made.append(out / name)

    land = videos["landscape"][0]
    if land.exists():
        thumb, vf, src = out / "thumbnail_16x9.png", "scale=1280:720", land
    else:
        thumb, vf, src = out / "thumbnail_9x16.png", "scale=1080:1920", videos["portrait"][0]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a.thumb_at), "-i", str(src), "-frames:v", "1",
                    "-vf", vf, str(thumb)], check=True)
    made.append(thumb)
    bia = p / "bia_9x16.png"   # anh bia tu lam (anh_bia.py) thay khung hinh tren ban doc
    if bia.exists():
        doc = out / "thumbnail_9x16.png"
        shutil.copy2(bia, doc)
        moi = max((x.stat().st_mtime for x in (p / "build" / "portrait").glob("*.html")), default=0)
        if bia.stat().st_mtime < moi:
            print("[CANH BAO] bia_9x16.png cu hon build/portrait: canh da sua sau khi lam bia, chay lai anh_bia.py neu bia doi")
        if doc not in made:
            made.append(doc)
        if (p / "bia_3x4.png").exists():   # ban cat 3:4 (phan TikTok hien o luoi ho so)
            shutil.copy2(p / "bia_3x4.png", out / "thumbnail_3x4.png")
            made.append(out / "thumbnail_3x4.png")

    if not a.khong_nguon:
        zf = out / "du-an-nguon.zip"
        n, tong = dong_goi_nguon(p, zf)
        made.append(zf)
        print(f"[OK] du-an-nguon.zip: {n} file, {tong / 1e6:.1f} MB goc, {zf.stat().st_size / 1e6:.1f} MB nen", file=sys.stderr)

    for f in made:
        print(f)
    try:
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import trang_thai as TT
        TT.ghi_tu_dong(p, "8", "xong", f"{len(made)} tep", [str(f.relative_to(p)) for f in made])
    except Exception:
        pass


if __name__ == "__main__":
    main()
