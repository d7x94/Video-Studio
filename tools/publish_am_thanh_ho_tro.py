#!/usr/bin/env python3
"""Phan Python cua tools/publish_am_thanh.sh (tach ra cho de doc va de kiem).
Dung:
  publish_am_thanh_ho_tro.py tag   MANIFEST                 in release_tag
  publish_am_thanh_ho_tro.py notes MANIFEST                 in ghi chu release
  publish_am_thanh_ho_tro.py zips  MANIFEST                 in "goi<TAB>ten zip goc" moi goi da doi chieu
  publish_am_thanh_ho_tro.py gom   MANIFEST OUT CHI_TAI [GOI=FILE.zip ...]
      gom file release chua co (bien moi truong HAVE) vao OUT tu zip goc (tim theo sha256) hoac ban sao (ban_sao=true),
      kiem kich thuoc va sha256, ghi OUT/SHA256SUMS va OUT/.can-tai-len; thieu nguon thi thoat ma 1."""
import hashlib, json, os, subprocess, sys, urllib.parse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kiem_kenney_goc import doc_zip  # noqa: E402  doc ca zip bi cut (chi file CRC khop)


def sha(b):
    return hashlib.sha256(b).hexdigest()


def notes(m):
    print("Am thanh CC0 cua Kenney (www.kenney.nl) cho skill video-studio, chep nguyen ban (khong sua) tu zip chinh thuc tren trang goc moi goi.\n")
    for g in m["goi"].values():
        z = g.get("zip_goc")
        print(f"- {g['ten']}: {g['trang_goc']}" + (f" (zip {z['ten']}, sha256 {z['sha256']}, doi chieu {z['ngay_doi_chieu']})" if z else ""))
    print(f"\nGiay phep: Creative Commons CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/), kiem tren trang goc moi goi ngay {m['checked']} va trong License.txt cua zip.")
    print("Zip goc dinh kem trong release nay la nguon cua cac file le. Ten file le: <goi>--<ten goc>, \"/\" thay bang \"--\". "
          "Ma kiem tra trong SHA256SUMS, khop video-studio/assets/am-thanh/am-thanh-cc0.json.")
    print("Khong xoa hay tao lai release nay: lay_am_thanh.py tro thang vao ten tag.")


def gom(m, out, chi_tai, zip_args):
    zips = {}
    for x in zip_args:
        g, _, p = x.partition("=")
        if g not in m["goi"] or not p:
            sys.exit(f"[LOI] --zip {x}: can GOI=FILE.zip, GOI thuoc {', '.join(m['goi'])}")
        zips[g] = {sha(b): b for b in doc_zip(p)[0].values()}
    have = set(os.environ.get("HAVE", "").split())
    can, thieu = [], []
    for f in m["files"]:
        if not chi_tai and f["asset"] in have:
            continue
        dest = out / f["asset"]
        b = dest.read_bytes() if dest.exists() else b""
        if not (len(b) == f["size"] and sha(b) == f["sha256"]):
            b = zips.get(f["goi"], {}).get(f["sha256"], b"")
            if not b and f.get("ban_sao"):
                url = (m["nguon"]["mau_url"].replace("{thu_muc}", urllib.parse.quote(m["goi"][f["goi"]]["thu_muc_nguon"]))
                       .replace("{path}", urllib.parse.quote(f["path"])))
                b = subprocess.run(["curl", "-fsSL", "--retry", "3", url], check=True, capture_output=True).stdout
            if not b:
                thieu.append(f["asset"]); continue
            if len(b) != f["size"] or sha(b) != f["sha256"]:
                sys.exit(f"[LOI] {f['asset']}: kich thuoc hoac sha256 khong khop danh muc")
            dest.write_bytes(b)
        can.append(f["asset"])
    if thieu:
        goi = sorted({a.split("--", 1)[0] for a in thieu})
        ten = [m["goi"][g].get("zip_goc", {}).get("ten", g) for g in goi]
        sys.exit(f"[LOI] {len(thieu)} file chua co tren release va khong co nguon (goi: {', '.join(goi)}). "
                 f"Dinh kem zip goc ({', '.join(ten)}) vao release roi chay lai, hoac chay tren may voi --zip GOI=FILE.zip")
    (out / "SHA256SUMS").write_text("".join(f"{f['sha256']}  {f['asset']}\n" for f in m["files"]))
    (out / ".can-tai-len").write_text("".join(a + "\n" for a in can))
    print(f"[OK] {len(can)} file can tai len khop danh muc; {len(m['files']) - len(can)} file release da co")


def main():
    lenh, man = sys.argv[1], sys.argv[2]
    m = json.loads(Path(man).read_text(encoding="utf-8"))
    if lenh == "tag":
        print(m["release_tag"])
    elif lenh == "notes":
        notes(m)
    elif lenh == "zips":
        for g, i in m["goi"].items():
            if i.get("zip_goc"):
                print(g + "\t" + i["zip_goc"]["ten"])
    elif lenh == "gom":
        gom(m, Path(sys.argv[3]), sys.argv[4] == "1", sys.argv[5:])
    else:
        sys.exit(f"[LOI] lenh khong ro: {lenh}")


if __name__ == "__main__":
    main()
