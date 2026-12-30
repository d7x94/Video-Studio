#!/usr/bin/env python3
"""Che do dich: chep lai loi goc bang tinyasr (Zipformer INT4, vi, en, zh) de doi chieu voi Whisper.

Dung:
  python3 chep_loi_tinyasr.py VIDEO PROJECT        # sau chep_loi_goc.py

Ra PROJECT/dich/chep-tinyasr.json va chep-tinyasr.md; phu_de_dich.py duyet-chep doc file json.
Can git va cargo (Rust, edition 2024). Tai dung commit ghim trong assets/tinyasr.json, chi lay mo hinh cua ngon ngu
can dung, kiem sha256, build mot lan vao $STUDIO_HOME/.tools/tinyasr.
Khong ghi de chep-goc.json: nguoi duyet quyet dinh lay ben nao.
Do 2026-12-30, 40 cau FLEURS dev moi thu tieng, WER tinyasr / Whisper medium: vi 0,063 / 0,115;
en 0,066 / 0,041; zh 0,058 / 0,054 (giong doc sach, chua do tren video co nhac nen, nhieu nguoi noi).
"""
import argparse
import ctypes as C
import gzip
import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

from chep_loi_firered import SR, co_loi_that, doc_tieng, so_ca_cum, tach

HO_TRO = ["vi", "en", "zh"]
LE = 0.4   # giay: tu lech ra ngoai doan Whisper qua muc nay moi tinh la nam trong khoang trong
SCRIPTS = Path(__file__).resolve().parent
CAU_HINH = json.loads((Path(__file__).resolve().parent.parent / "assets" / "tinyasr.json").read_text(encoding="utf-8"))
GOC = Path(os.environ.get("STUDIO_HOME", Path.home() / "studio")) / ".tools" / "tinyasr" / CAU_HINH["commit"][:7]


def lenh_he(*lenh, **kw):
    r = subprocess.run(lenh, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        sys.exit(f"[LOI] {' '.join(map(str, lenh[:4]))}: {r.stderr[-800:]}")


def lay(ma: str) -> Path:
    """Tai dung commit ghim, kiem sha256 mo hinh, build; tra ve thu muc co libtinyasr.so, <ma>.tzf, vad.onnx."""
    thieu = [c for c in ("git", "cargo") if not shutil.which(c)]
    if thieu:
        sys.exit(f"[LOI] Thieu {', '.join(thieu)}: bo qua buoc kiem cheo tinyasr, cac buoc khac chay binh thuong.")
    src, ra = GOC / "src", GOC / "ra"
    ra.mkdir(parents=True, exist_ok=True)
    muc = [CAU_HINH["vad"], CAU_HINH["mo_hinh"][ma]]
    if not (src / ".git").exists():
        lenh_he("git", "init", "-q", str(src))
        lenh_he("git", "-C", str(src), "remote", "add", "origin", CAU_HINH["repo"])
    lenh_he("git", "-C", str(src), "sparse-checkout", "set", "--no-cone", "/Cargo.toml", "/src/", "/include/")
    lenh_he("git", "-C", str(src), "fetch", "-q", "--depth", "1", "--filter=blob:none", "origin", CAU_HINH["commit"])
    lenh_he("git", "-C", str(src), "checkout", "-q", CAU_HINH["commit"])
    for m in muc:
        dich = ra / ("vad.onnx" if m is CAU_HINH["vad"] else f"{ma}.tzf")
        if dich.exists():
            continue
        lenh_he("git", "-C", str(src), "sparse-checkout", "add", "/" + m["path"])
        b = (src / m["path"]).read_bytes()
        if len(b) != m["size"] or hashlib.sha256(b).hexdigest() != m["sha256"]:
            sys.exit(f"[LOI] {m['path']} sai kich thuoc hoac sha256")
        tam = dich.with_suffix(".tam")
        tam.write_bytes(gzip.decompress(b))
        tam.replace(dich)
    so = ra / "libtinyasr.so"
    if not so.exists():
        dich_build = GOC / "target"
        lenh_he("cargo", "rustc", "-q", "--release", "--features", "c-api", "--lib", "--crate-type", "cdylib",
             cwd=src, env={**os.environ, "CARGO_TARGET_DIR": str(dich_build)})
        lib = next(p for p in (dich_build / "release").iterdir() if p.name in ("libtinyasr.so", "libtinyasr.dylib"))
        shutil.copy2(lib, so)
    return ra


def nhan_dang(thu_muc: Path, ma: str, x, luong: int) -> list:
    """Tra ve [{text, start, end}] cua ca file."""
    lib = C.CDLL(str(thu_muc / "libtinyasr.so"))
    P = C.c_void_p

    def ham(ten, ra, *vao):
        f = getattr(lib, ten)
        f.restype, f.argtypes = ra, vao
        return f

    loi = C.create_string_buffer(512)
    m = ham("tinyasr_load_file", P, C.c_char_p, C.c_char_p, C.c_char_p, C.c_size_t)(
        str(thu_muc / f"{ma}.tzf").encode(), str(thu_muc / "vad.onnx").encode(), loi, 512)
    if not m:
        sys.exit(f"[LOI] tinyasr: {loi.value.decode(errors='replace')}")
    ham("tinyasr_set_threads", None, P, C.c_uint32)(m, luong)
    f = ham("tinyasr_file_new", P, P, C.c_char_p, C.c_uint32, C.c_char_p, C.c_size_t)(m, ma.encode(), 0, loi, 512)
    if not f:
        sys.exit(f"[LOI] tinyasr: {loi.value.decode(errors='replace')}")
    ham("tinyasr_file_push", None, P, P, C.c_size_t)(f, x.ctypes.data, len(x))
    ham("tinyasr_file_finish", None, P)(f)
    tiep = ham("tinyasr_file_next", C.c_char_p, P)
    tu = []
    while (j := tiep(f)) is not None:
        tu += json.loads(j)
    ham("tinyasr_file_free", None, P)(f)
    ham("tinyasr_free", None, P)(m)
    return [t for t in tu if t["text"].strip()]


def chia(tu: list, doan: list):
    """Tach tu thanh phan nam trong doan Whisper va cac chum nam trong khoang trong."""
    trong_doan, ngoai = [], []
    truoc_ngoai = False
    for t in tu:
        giua = (t["start"] + t["end"]) / 2
        if any(d["start"] - LE <= giua <= d["end"] + LE for d in doan):
            trong_doan.append(t)
            truoc_ngoai = False
            continue
        if truoc_ngoai and t["start"] - ngoai[-1][-1]["end"] < 1.0:
            ngoai[-1].append(t)
        else:
            ngoai.append([t])
        truoc_ngoai = True
    return trong_doan, ngoai


def ghep(tu: list, ma: str) -> str:
    return ("" if ma == "zh" else " ").join(t["text"].strip() for t in tu)


def ghi_md(path: Path, kq):
    lines = [f"# Đối chiếu tinyasr: {kq['video']}", "",
             "Chỉ để đối chiếu với Whisper, không thay bản chép gốc. Cột Chỗ khác ghi `Whisper / tinyasr`.", "",
             "| Mã | Giây | Whisper | Khác | Chỗ khác |", "|---|---|---|---|---|"]
    for d in kq["doan"]:
        lines.append(f"| {d['id']} | {d['start']:.1f}-{d['end']:.1f} | {d['whisper'].replace('|', '/')} | "
                     f"{'KHÁC' if d['khac'] else ''} | {'; '.join(d['cho_khac']).replace('|', '/')} |")
    if kq["khoang_trong"]:
        lines += ["", "Lời ngoài các đoạn Whisper (nghe lại):", ""]
        lines += [f"- **{k['start']:.1f}-{k['end']:.1f}**: {k['text']}" for k in kq["khoang_trong"]]
    lines += ["", "Toàn văn tinyasr:", "", kq["toan_van"]]
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("project")
    ap.add_argument("--luong", type=int, default=2, help="so luong CPU (mac dinh 2)")
    a = ap.parse_args()
    video, proj = Path(a.video), Path(a.project)
    goc_path = proj / "dich" / "chep-goc.json"
    if not goc_path.exists():
        sys.exit(f"[LOI] Chua co {goc_path}: chay chep_loi_goc.py truoc.")
    goc = json.loads(goc_path.read_text(encoding="utf-8"))
    ma = goc["ngon_ngu"].get("chon")
    if ma not in HO_TRO:
        sys.exit(f"[LOI] Ngon ngu {ma} chua cau hinh cho tinyasr {HO_TRO}.")
    try:
        import opencc  # noqa: F401
    except ImportError:
        sys.exit("[LOI] Thieu opencc: chay bash setup.sh --dich")
    x = doc_tieng(video)
    tu = nhan_dang(lay(ma), ma, x, a.luong)
    trong_doan, ngoai = chia(tu, goc["doan"])
    ss = so_ca_cum(goc["doan"], ghep(trong_doan, ma)) if goc["doan"] else {}
    doan_kq = [{"id": d["id"], "start": d["start"], "end": d["end"], "whisper": d["goc"],
                "khac": ss[d["id"]][0], "cho_khac": ss[d["id"]][2] if ss[d["id"]][0] else []} for d in goc["doan"]]
    trong = [{"start": round(c[0]["start"], 2), "end": round(min(c[-1]["end"], len(x) / SR), 2), "text": ghep(c, ma)}
             for c in ngoai if co_loi_that(tach(ghep(c, ma)))]
    kq = {"video": video.name, "mo_hinh": f"tinyasr {ma}", "doan": doan_kq, "khoang_trong": trong,
          "toan_van": ghep(tu, ma)}
    (proj / "dich" / "chep-tinyasr.json").write_text(json.dumps(kq, ensure_ascii=False, indent=1), encoding="utf-8")
    ghi_md(proj / "dich" / "chep-tinyasr.md", kq)
    print(f"[OK] dich/chep-tinyasr.json: {sum(d['khac'] for d in doan_kq)}/{len(doan_kq)} doan khac Whisper, "
          f"{len(trong)} khoang trong co loi")
    print(f"[TIEP] Doc chu tren hinh: python3 {SCRIPTS / 'chu_tren_hinh.py'} {video} {proj}")


if __name__ == "__main__":
    main()
