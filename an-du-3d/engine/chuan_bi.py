"""Bien dich bo dung hinh va tai phong chu (ghim commit, kich thuoc, sha256). Chay mot lan, lan sau dung lai."""
import hashlib, os, subprocess as sp, sys, urllib.request
from pathlib import Path
HOME = Path(os.environ.get("STUDIO_HOME", Path.home() / "studio")) / ".tools" / "an-du-3d"
FONT_DIR = HOME / "font"
GOC = "https://raw.githubusercontent.com/google/fonts/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/bevietnampro/"
FILES = {
    "BeVietnamPro-Black.ttf": (142612, "dd0ec461782da7f4a58698b431a67c455ced7c09deb9c40d7b47e61975d3ffdb"),
    "BeVietnamPro-ExtraBold.ttf": (139680, "44dbfa01553d227bec76ba6446c5618870a76a4a3297f41630dde859d0650d02"),
    "OFL.txt": (4397, "6b7f8f73609a25ea78c891e34cf37b06f8a676b7ea986e941e43b009110f2a85"),
}
def phong():
    FONT_DIR.mkdir(parents=True, exist_ok=True)
    for ten, (n, h) in FILES.items():
        f = FONT_DIR / ten
        if f.exists() and hashlib.sha256(f.read_bytes()).hexdigest() == h: continue
        d = urllib.request.urlopen(GOC + ten, timeout=60).read()
        if len(d) != n or hashlib.sha256(d).hexdigest() != h: sys.exit(f"[LOI] {ten}: sai kich thuoc hoac sha256")
        f.write_bytes(d)
def thu_vien():
    src = Path(__file__).with_name("r.cpp")
    # -march=native: moi loai CPU mot ban, de may khac dung lai STUDIO_HOME khong bi loi lenh la
    cpu = Path("/proc/cpuinfo"); co = next((d for d in cpu.read_text().splitlines() if d.startswith(("flags", "Features"))), "") if cpu.exists() else ""
    so = HOME / f"r_{hashlib.sha256(src.read_bytes() + co.encode()).hexdigest()[:12]}.so"
    if not so.exists():
        HOME.mkdir(parents=True, exist_ok=True)
        sp.run(["g++", "-O3", "-march=native", "-ffast-math", "-fopenmp", "-shared", "-fPIC", str(src), "-o", str(so) + ".tmp"], check=True)
        os.replace(str(so) + ".tmp", so)
    return so
phong()
