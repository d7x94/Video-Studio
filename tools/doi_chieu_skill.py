#!/usr/bin/env python3
"""Doi chieu tai lieu skill truoc va sau khi tach: cau nao cua ban cu khong con nguyen van o dau thi bao.

Dung:  python3 tools/doi_chieu_skill.py [GOC] [--bo-qua TEP]
  GOC     commit hoac nhanh lam moc (mac dinh origin/main)
  TEP     moi dong mot cau co y bo hoac sua (chep dung nhu script in ra); dong bat dau bang # la ly do
So SKILL.md, agents/, profiles/, references/ cua video-studio. Chi so chu, khong biet cau da chuyen co con dung cho hay khong:
nguoi sua van phai doc lai loi tro trong SKILL.md. Thoat ma 1 khi con cau mat chua khai.
"""
import argparse
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHUNG = ("video-studio/SKILL.md", "video-studio/agents", "video-studio/profiles", "video-studio/references")


def gon(s):
    return re.sub(r"\s+", " ", s).strip()


def cau(t):
    """Tach thanh cau: tung dong, roi tai dau ket cau dung truoc chu hoa, dau ` hay *."""
    for d in t.splitlines():
        d = re.sub(r"^\s*(?:[-*]|\d+[a-z]?\.|#+)\s+", "", d)
        vt = [0]   # cat truoc chu hoa; hoi isupper() vi khoang a-ỹ cua regex lan ca chu hoa co dau
        vt += [m.end() for m in re.finditer(r"[.!?:;]\*{0,2}\s+(?=[`*\"(]*(\w))", d) if m.group(1).isupper()]
        for i, j in zip(vt, vt[1:] + [len(d)]):
            c = gon(d[i:j])
            if len(c) >= 12 and not re.fullmatch(r"[|\-\s:]+", c):
                yield c


def git(*a):
    return subprocess.run(["git", "-C", str(ROOT), *a], capture_output=True, text=True, check=True).stdout


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("goc", nargs="?", default="origin/main")
    ap.add_argument("--bo-qua")
    a = ap.parse_args()
    cu = [f for f in git("ls-tree", "-r", "--name-only", a.goc, "--", *CHUNG).splitlines() if f.endswith(".md")]
    if not cu:
        sys.exit(f"[LOI] {a.goc} khong co tai lieu nao de so")
    moi = "\n".join(gon(f.read_text(encoding="utf-8")) for g in CHUNG for f in
                    ([ROOT / g] if g.endswith(".md") else sorted((ROOT / g).rglob("*.md"))))
    bo = {gon(x) for x in Path(a.bo_qua).read_text(encoding="utf-8").splitlines() if x.strip() and not x.startswith("#")} if a.bo_qua else set()
    n, mat, khai = 0, [], set()
    for f in cu:
        for c in cau(git("show", f"{a.goc}:{f}")):
            n += 1
            if c not in moi:
                khai.add(c) if c in bo else mat.append((f, c))
    for f, c in mat:
        print(f"[MAT] {f}: {c}")
    for c in sorted(bo - khai):
        print(f"[CANH BAO] khai bo ma khong thay mat: {c[:100]}")
    print(f"{n} cau cua {a.goc}: {len(khai)} da khai bo, {len(mat)} mat chua khai")
    sys.exit(1 if mat else 0)


if __name__ == "__main__":
    main()
