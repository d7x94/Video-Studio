#!/usr/bin/env python3
"""Tai mot bai don tu TikTok, Instagram, Facebook, Threads, Kuaishou, Douyin.
Dung: python3 tai.py URL [-o OUT] [--cookies FILE]
Chon cong cu theo nen tang, thu du phong, in "FILE <duong dan>" cho moi file moi."""
import argparse, re, subprocess, sys
from pathlib import Path
from urllib.parse import urlparse

HERE = Path(__file__).resolve().parent
DOMAINS = {"tiktok": ("tiktok.com",), "instagram": ("instagram.com",),
           "facebook": ("facebook.com", "fb.watch"), "threads": ("threads.net", "threads.com"),
           "kuaishou": ("kuaishou.com", "kwai.com", "chenzhongtech.com"),
           "douyin": ("douyin.com", "iesdouyin.com")}
ACC = {"tiktok": "uploader,channel,uploader_id", "instagram": "channel,uploader_id",
       "facebook": "uploader,uploader_id", "douyin": "uploader,channel,uploader_id"}
G_NAME = {"tiktok": "tiktok_@{author[uniqueId]|user|'unknown'}_{date:O+07:00/%Y-%m-%d}_{id}_{num:>02}.{extension}",
          "instagram": "instagram_@{username|'unknown'}_{date:O+07:00/%Y-%m-%d}_{post_shortcode}_{num:>02}.{extension}",
          "facebook": "facebook_@{username|user_id|'unknown'}_{date:O+07:00/%Y-%m-%d}_{id}.{extension}"}


def platform_of(url):
    host = (urlparse(url).hostname or "").lower()
    for name, doms in DOMAINS.items():
        if any(host == d or host.endswith("." + d) for d in doms):
            return name
    return None


def la_trang(url, plat):
    """Link trang ca nhan hoac danh sach: yt-dlp, gallery-dl se tai ca trang, nen phai chan."""
    u = urlparse(url)
    s = [x for x in u.path.split("/") if x]
    if plat == "tiktok":
        return bool(s) and s[0].startswith("@") and not (len(s) > 2 and s[1] in ("video", "photo"))
    if plat == "instagram":
        if s and s[0] in ("stories", "share", "s"):
            return len(s) < 2
        bai = ("p", "reel", "reels", "tv")
        return not (len(s) > 1 and s[0] in bai or len(s) > 2 and s[1] in bai)
    if plat == "facebook" and u.hostname != "fb.watch":
        if len(s) < 2:
            return not s or s[0] not in ("watch", "photo", "photo.php", "video.php", "story.php", "permalink.php")
        return s[0] == "people" or len(s) == 2 and (s[0] == "groups" or s[1] in (
            "photos", "photos_by", "photos_albums", "videos", "reels", "posts"))
    return False


def plan(url, plat, out, cookies):
    """Danh sach nhom lenh. Moi nhom la cac lenh du phong; dung o lenh dau tien thanh cong."""
    ck = ["--cookies", str(cookies)] if cookies else []
    py = sys.executable
    script = lambda n, extra=(): [py, str(HERE / n), url, "-o", str(out), *extra]
    web = script("grab_web.py", ck)
    if plat == "kuaishou":
        return [[script("kuaishou_share.py"), web]]
    if plat == "threads":
        return [[web]]
    y = [py, "-m", "yt_dlp", "--no-playlist", *ck, "-P", str(out), "-o",
         f"{plat}_@%({ACC[plat]}|unknown).40B_%(timestamp+25200>%Y-%m-%d,upload_date>%Y-%m-%d|unknown-date)s_%(id)s.%(ext)s", url]
    if plat == "douyin":
        return [[script("douyin_share.py"), y, web]]
    g = [py, "-m", "gallery_dl", *ck, "-D", str(out), "-f", G_NAME[plat], url]
    path = urlparse(url).path
    if plat == "tiktok":
        if "/photo/" in path:
            return [[g]]
        return [[y, y[:3] + ["--impersonate", "safari"] + y[3:], g]]
    if plat == "instagram":
        if "/p/" in path:  # ca dang /USER/p/CODE/
            img = g[:3] + ["--filter", "extension in ('jpg','jpeg','png','gif','webp','avif','heic')"] + g[3:]
            return [[img], [y]]  # anh va video la hai phan cua cung mot bai
        if path.startswith("/stories/"):
            return [[g]]
        return [[y, g]]
    is_video = urlparse(url).hostname == "fb.watch" or any(k in path for k in ("/videos/", "/reel/", "/watch", "/share/v/", "/share/r/"))
    return [[y]] if is_video else [[g]]


def snapshot(d):
    return {p: p.stat().st_mtime_ns for p in d.rglob("*") if p.is_file() and p.suffix not in (".part", ".ytdl")}


def chay(cmd, chan):
    """Chay lenh, van hien loi ra man hinh, gom ten mien bi mang chan vao tap chan."""
    with subprocess.Popen(cmd, stderr=subprocess.PIPE, text=True, errors="replace") as p:
        for line in p.stderr:
            sys.stderr.write(line)
            sys.stderr.flush()
            chan.update(re.findall(r"\[CHAN MANG\] ([\w.-]+)", line))
    return p.returncode


def download(url, out, cookies=None):
    plat = platform_of(url)
    if not plat:
        sys.exit("[LOI] link khong thuoc nen tang ho tro")
    path = urlparse(url).path.strip("/")
    if path.endswith("/live") or urlparse(url).hostname == "live.douyin.com":
        sys.exit("[LOI] livestream: ghi theo muc 5 cua SKILL.md")
    if la_trang(url, plat):
        sys.exit("[LOI] link trang ca nhan hoac danh sach: xem che do gioi han o muc 4 cua SKILL.md")
    out = Path(out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    before, chan = snapshot(out), set()
    for group in plan(url, plat, out, cookies):
        for cmd in group:
            if chay(cmd, chan) == 0:
                break
            print("[CHU Y] lenh loi, thu cach tiep theo", file=sys.stderr)
    files = sorted(p for p, t in snapshot(out).items() if before.get(p) != t)
    if chan and not files:
        print("[LOI] mang cua may chan ten mien: " + ", ".join(sorted(chan)) + ". Mo cac ten mien nay roi chay lai.",
              file=sys.stderr)
    return files


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("url"); ap.add_argument("-o", "--out", default="downloads"); ap.add_argument("--cookies")
    a = ap.parse_args()
    files = download(a.url, a.out, a.cookies)
    for f in files:
        print("FILE", f)
    sys.exit(0 if files else 1)
