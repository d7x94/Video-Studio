#!/usr/bin/env python3
"""chibipy_bien_the.py: ve them nhan vat bien the (cung nhan vat khoa, doi tuoi va trang phuc) cho video chibipy.

Dung:  python3 chibipy_bien_the.py DU_AN            (doc DU_AN/casting.json va DU_AN/bien-the.json, ghi build/<kho>/bien-the.js)
       python3 chibipy_bien_the.py --danh-sach      (in trang phuc, bien the, muc tuoi trong thu vien)

DU_AN/bien-the.json:
{
  "trang_phuc": { "<ma>": { top, topColor, sleeve, bottom, bottomColor, shoeColor, hat, hatColor, extras, prop, propColor } },
  "bien_the":   [ { "ma": "ong-tuan-gia", "goc": "anh-tuan", "tuoi": "gia", "trang_phuc": "ao-thun-do-quan-ngan-den" } ]
}
Vai trong casting.json co truong "bien_the": {"ma", "tuoi", "trang_phuc"} (character la nhan vat goc) cung duoc ve:
casting.json la nguon chot, bien-the.json chi can khi khai trang phuc rieng cua du an hoac bien the ngoai casting.
Ma trang_phuc tim trong bien-the.json truoc, roi trong assets/chibipy/thu-vien.json. Bien the da co ten trong thu vien
(muc "bien_the") dung lai chi can liet ke {"ma": "..."}. Trong canh dung C.add("<ma>", ...) nhu nhan vat thuong.
Giu bien-the.json trong du an (du-an-nguon.zip) de video sau tai su dung; muon dung ben vung thi dua vao thu-vien.json qua PR.
"""
import json, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
import chibipy_ve as ve  # noqa: E402

LIB = SKILL / "assets" / "chibipy" / "thu-vien.json"
TOP = {"shirt", "jacket", "coat", "scrubs", "aodai", "baba", "dress", "tee"}
BOTTOM = {"trousers", "shorts", "wide", "plain"}
KHOA = {"ten", "top", "topColor", "sleeve", "bottom", "bottomColor", "shoeColor", "hat", "hatColor", "extras", "prop", "propColor"}


def kiem_trang_phuc(ma, t):
    sai = set(t) - KHOA
    if sai:
        raise SystemExit(f"[LOI] trang phuc '{ma}': truong la {sorted(sai)}")
    if "top" in t and t["top"] not in TOP:
        raise SystemExit(f"[LOI] trang phuc '{ma}': top '{t['top']}' khong co ({sorted(TOP)})")
    if "bottom" in t and t["bottom"] not in BOTTOM:
        raise SystemExit(f"[LOI] trang phuc '{ma}': bottom '{t['bottom']}' khong co ({sorted(BOTTOM)})")


def ve_bien_the(b, lib, tp_du_an, goc_ids):
    ma = b["ma"]
    if "goc" not in b and ma in lib["bien_the"]:
        b = {**lib["bien_the"][ma], **b}
    goc = b.get("goc")
    if goc not in goc_ids:
        raise SystemExit(f"[LOI] bien the '{ma}': nhan vat goc '{goc}' khong co trong dan ({', '.join(goc_ids)})")
    if ma in goc_ids:
        raise SystemExit(f"[LOI] bien the '{ma}': ma trung voi nhan vat khoa, dat ma khac")
    tpm = b.get("trang_phuc")
    tp = None
    if tpm:
        tp = tp_du_an.get(tpm) or lib["trang_phuc"].get(tpm)
        if tp is None:
            raise SystemExit(f"[LOI] bien the '{ma}': trang phuc '{tpm}' khong co (bien-the.json hoac thu-vien.json)")
        kiem_trang_phuc(tpm, tp)
    tuoi = b.get("tuoi")
    if not tp and not tuoi:
        raise SystemExit(f"[LOI] bien the '{ma}': can it nhat tuoi hoac trang_phuc")
    spec = next(s for s in ve.ROSTER if s["id"] == goc)
    try:
        s2, lk2 = ve.ap_bien_the(spec, ve.LOOKS[goc], tp, tuoi, ma)
    except ValueError as e:
        raise SystemExit(f"[LOI] bien the '{ma}': {e}")
    return ve.character(s2, lk2)


def main():
    lib = json.loads(LIB.read_text(encoding="utf-8"))
    lib.setdefault("trang_phuc", {}); lib.setdefault("bien_the", {})
    if "--danh-sach" in sys.argv:
        print("Trang phuc:", ", ".join(f"{k} ({v.get('ten', '')})" for k, v in lib["trang_phuc"].items()) or "(chua co)")
        print("Bien the:", ", ".join(lib["bien_the"]) or "(chua co)")
        print("Muc tuoi:", ", ".join(ve.TUOI))
        return
    args = [a for a in sys.argv[1:] if not a.startswith("-")]
    if not args:
        raise SystemExit(__doc__)
    du_an = Path(args[0]).expanduser()
    cfg_p, cast_p = du_an / "bien-the.json", du_an / "casting.json"
    cfg = json.loads(cfg_p.read_text(encoding="utf-8")) if cfg_p.exists() else {}
    ds = list(cfg.get("bien_the", []))
    if cast_p.exists():
        data = json.loads(cast_p.read_text(encoding="utf-8"))
        roles = data if isinstance(data, list) else data.get("roles") or data.get("vai") or []
        for r in roles:
            bt = r.get("bien_the")
            if bt and r.get("character"):
                ds.append({"goc": r["character"], **bt})
    if not ds:
        raise SystemExit(f"[LOI] khong co bien the: them vai co `bien_the` vao {cast_p.name} hoac khai trong {cfg_p.name}")
    goc_ids = [s["id"] for s in ve.ROSTER]
    out = {}
    for b in ds:
        out[b["ma"]] = ve_bien_the(b, lib, cfg.get("trang_phuc", {}), goc_ids)
    js = "window.CHIBIPY_BIEN_THE = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
    dich = [p for p in sorted((du_an / "build").glob("*")) if (p / "chibipy.js").exists()]
    if not dich:
        raise SystemExit("[LOI] chua co build/<kho>/chibipy.js: chay new_project.sh ... chibipy truoc")
    for p in dich:
        (p / "bien-the.js").write_text(js, encoding="utf-8")
        print(f"[OK] {p.name}: {len(out)} bien the ({', '.join(out) or '-'})")


if __name__ == "__main__":
    main()
