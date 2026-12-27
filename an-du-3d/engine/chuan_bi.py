"""Bien dich bo dung hinh (hai ban: thuong, do tia) va tai phong chu (ghim commit, kich thuoc, sha256). Chay mot lan, lan sau dung lai."""
import fcntl, hashlib, os, platform, shutil, subprocess as sp, sys, tarfile, urllib.request
from pathlib import Path
HOME = Path(os.environ.get("STUDIO_HOME", Path.home() / "studio")) / ".tools" / "an-du-3d"
FONT_DIR = HOME / "font"
GOC = "https://raw.githubusercontent.com/google/fonts/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/bevietnampro/"
FILES = {
    "BeVietnamPro-Black.ttf": (142612, "dd0ec461782da7f4a58698b431a67c455ced7c09deb9c40d7b47e61975d3ffdb"),
    "BeVietnamPro-ExtraBold.ttf": (139680, "44dbfa01553d227bec76ba6446c5618870a76a4a3297f41630dde859d0650d02"),
    "OFL.txt": (4397, "6b7f8f73609a25ea78c891e34cf37b06f8a676b7ea986e941e43b009110f2a85"),
}
def khoa():
    """mot tien trinh chuan bi mot luc: dung 9:16 va 16:9 song song lan dau thi ca hai cung bien dich, cung tai vao mot tep tam"""
    HOME.mkdir(parents=True, exist_ok=True); f = open(HOME / "chuan-bi.khoa", "w"); fcntl.flock(f, fcntl.LOCK_EX); return f  # dong tep la nha khoa
def phong():
    FONT_DIR.mkdir(parents=True, exist_ok=True)
    for ten, (n, h) in FILES.items():
        f = FONT_DIR / ten
        if f.exists() and hashlib.sha256(f.read_bytes()).hexdigest() == h: continue
        d = urllib.request.urlopen(GOC + ten, timeout=60).read()
        if len(d) != n or hashlib.sha256(d).hexdigest() != h: sys.exit(f"[LOI] {ten}: sai kich thuoc hoac sha256")
        f.write_bytes(d)
EMBREE = ("4.4.0", 75535331, "cb3d4402537fc9165c76c3316b8953dcfea523cd1eaf588e2de7639864ee3c57")
def embree():
    """Embree (Apache 2.0) cho ban do tia: tai mot lan tu GitHub Release cua RenderKit, chi co ban Linux x86_64."""
    v, n, h = EMBREE; D = HOME / f"embree-{v}"
    if (D / "lib/libembree4.so.4").exists(): return D
    if (platform.system(), platform.machine()) != ("Linux", "x86_64"): sys.exit(f"[LOI] do_tia chi chay tren Linux x86_64, may nay la {platform.system()} {platform.machine()}: bo \"do_tia\" trong scenes.json")
    HOME.mkdir(parents=True, exist_ok=True); tep, tam = HOME / "embree.tgz.tmp", HOME / f"embree-{v}.tmp"; shutil.rmtree(tam, ignore_errors=True)
    print(f"[..] tai Embree {v} ({n // 1000000} MB)", flush=True); m = hashlib.sha256()
    with urllib.request.urlopen(f"https://github.com/RenderKit/embree/releases/download/v{v}/embree-{v}.x86_64.linux.tar.gz", timeout=120) as r, open(tep, "wb") as f:
        while b := r.read(1 << 20): f.write(b); m.update(b)
    if tep.stat().st_size != n or m.hexdigest() != h: tep.unlink(); sys.exit(f"[LOI] Embree {v}: sai kich thuoc hoac sha256")
    with tarfile.open(tep) as z: z.extractall(tam, members=[x for x in z if x.name.split("/")[0] in ("include", "lib", "doc")], filter="data")
    tep.unlink(); os.replace(tam, D); return D
def thu_vien(tia=False):
    src = Path(__file__).with_name("r.cpp")
    # -march=native: moi loai CPU mot ban, de may khac dung lai STUDIO_HOME khong bi loi lenh la
    cpu = Path("/proc/cpuinfo"); co = next((d for d in cpu.read_text().splitlines() if d.startswith(("flags", "Features"))), "") if cpu.exists() else ""
    so = HOME / f"r_{hashlib.sha256(src.read_bytes() + co.encode()).hexdigest()[:12]}{'_tia' if tia else ''}.so"
    if so.exists(): return so
    with khoa():
        if so.exists(): return so  # tien trinh kia vua bien dich xong
        them = []
        if tia: E = embree(); them = ["-DTIA", f"-I{E}/include", f"-L{E}/lib", "-lembree4", f"-Wl,-rpath,{E}/lib"]
        sp.run(["g++", "-O3", "-march=native", "-ffast-math", "-fopenmp", "-shared", "-fPIC", str(src), "-o", str(so) + ".tmp", *them], check=True)
        os.replace(str(so) + ".tmp", so)
    return so
with khoa(): phong()
