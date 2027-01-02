#!/usr/bin/env python3
"""Tai Douyin khong dang nhap qua trang chia se iesdouyin.com (y tuong tu ThuNghiem).
Dung: python douyin_share.py URL -o OUT [--account TEN] [--date YYYY-MM-DD]
Can: curl, ffmpeg. Chi thu vien chuan. Ten file: douyin_@taiKhoan_ngayDang_ID[_so].duoi"""
import argparse, json, os, re, shutil, subprocess, sys, tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode, urlparse

UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 18_4 like Mac OS X) AppleWebKit/605.1.15 "
      "(KHTML, like Gecko) Version/18.4 Mobile/15E148 Safari/604.1")
ID_RE = re.compile(r"(?:iesdouyin\.com/share/(?:video|note)/|douyin\.com/(?:video|note|slides)/)(\d+)")
VN = timezone(timedelta(hours=7))


EXT = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif",
       "image/heic": "heic", "image/avif": "avif", "video/mp4": "mp4"}


def curl(url, *, data=None, headers=(), out=None, want_headers=False, timeout=30):
    """timeout=None: khong gioi han tong thoi gian, chi dung khi duong truyen treo 60 giay."""
    cmd = ["curl", "-sS", "-L", "--max-redirs", "8", "-A", UA]
    if timeout:
        cmd += ["--max-time", str(timeout)]
    else:
        cmd += ["--connect-timeout", "30", "--speed-limit", "1024", "--speed-time", "60"]
    for h in headers:
        cmd += ["-H", h]
    if data is not None:
        cmd += ["-X", "POST", "--data-binary", "@-"]
    cmd += ["-D", "-"] if want_headers else []
    cmd += ["-o", str(out or "-"), "-w", "\n@@%{http_code}@@%{content_type}@@%{url_effective}", url]
    try:
        p = subprocess.run(cmd, input=data, capture_output=True, timeout=timeout + 10 if timeout else None)
    except subprocess.TimeoutExpired:
        raise RuntimeError(f"curl qua thoi gian: {url[:80]}")
    if p.returncode:
        err = p.stderr.decode(errors="replace").strip()
        if "CONNECT tunnel failed" in err:  # tai.py doc dong nay; url cuoi vi curl co the da theo chuyen huong
            cuoi = p.stdout.decode(errors="replace").rpartition("@@")[2].strip()
            err += f" [CHAN MANG] {urlparse(cuoi or url).hostname}"
        raise RuntimeError(f"curl {p.returncode}: {err[:300]}")
    body, _, tail = p.stdout.rpartition(b"\n@@")
    code, ctype, _ = tail.decode().split("@@", 2)
    if int(code) >= 400:
        raise RuntimeError(f"HTTP {code} {url[:80]}")
    return body.decode("utf-8", "replace") if out is None or want_headers else "", ctype.lower()


def aweme_id(url):
    m = ID_RE.search(url)
    if m:
        return m.group(1)
    text, _ = curl(url, want_headers=True, out=os.devnull)
    for loc in re.findall(r"(?im)^location:\s*(\S+)", text):
        m = ID_RE.search(loc)
        if m:
            return m.group(1)
    raise RuntimeError("khong lay duoc ma bai tu link")


def ttwid():
    body = json.dumps({"region": "cn", "aid": 1768, "needFid": False, "service": "www.ixigua.com",
                       "migrate_info": {"ticket": "", "source": "node"}, "cbUrlProtocol": "https",
                       "union": True}).encode()
    text, _ = curl("https://ttwid.bytedance.com/ttwid/union/register/", data=body, out=os.devnull,
                   want_headers=True, headers=["Content-Type: application/json"])
    m = re.search(r"(?im)^set-cookie:\s*ttwid=([^;]+)", text)
    if not m:
        raise RuntimeError("khong lay duoc cookie tam ttwid")
    return m.group(1)


def share_item(vid, tw):
    html, _ = curl(f"https://www.iesdouyin.com/share/video/{vid}/", headers=[f"Cookie: ttwid={tw}"])
    m = re.search(r"window\._ROUTER_DATA\s*=\s*(\{.*?)\s*</script>", html, re.S)
    if not m:
        raise RuntimeError("trang chia se khong co _ROUTER_DATA")
    try:
        stack = [json.loads(m.group(1).rstrip().rstrip(";"))]
    except ValueError as e:
        raise RuntimeError(f"_ROUTER_DATA khong doc duoc: {e}")
    while stack:
        o = stack.pop()
        if isinstance(o, dict):
            if isinstance(o.get("item_list"), list) and o["item_list"]:
                return o["item_list"][0]
            stack.extend(o.values())
        elif isinstance(o, list):
            stack.extend(o)
    raise RuntimeError("trang chia se khong co item_list (bai rieng tu hoac bi xoa?)")


def urls_of(node):
    u = node.get("url_list") if isinstance(node, dict) else node
    return [x for x in (u or []) if isinstance(x, str) and x.startswith("http")]


def video_urls(item):
    v = item.get("video") or {}
    play = v.get("play_addr") or {}
    out = []
    if play.get("uri"):
        # "default" thuong la ban goc (co the 1080p HEVC); "1080p"/"2k" co khi tra ve 720p
        for r in ("default", "2k", "1080p", "720p"):
            out.append("https://aweme.snssdk.com/aweme/v1/play/?" +
                       urlencode({"video_id": play["uri"], "ratio": r, "line": "0"}))
    out += [u.replace("/playwm/", "/play/") for u in urls_of(play)]
    return list(dict.fromkeys(out))


def image_urls(item):
    """Anh va clip cua anh live, theo thu tu trong bai."""
    imgs = item.get("images") or (item.get("image_post_info") or {}).get("images") or []
    out = []
    for im in imgs:
        u = urls_of(im.get("download_image_list") or im.get("display_image") or im)
        if u:
            out.append(u[0])
        clip = urls_of((im.get("video") or {}).get("play_addr"))
        if clip:
            out.append(clip[0].replace("/playwm/", "/play/"))
    return out


def clean(s):
    return re.sub(r'[<>:"/\\|?*\x00-\x1f\s]+', "_", str(s or "")).strip("._@")[:40] or "unknown"


def fetch(url, dest, tw):
    _, ctype = curl(url, out=dest, timeout=None, headers=["Referer: https://www.iesdouyin.com/", f"Cookie: ttwid={tw}"])
    if not dest.exists() or dest.stat().st_size == 0 or ctype.startswith(("text/", "application/json")):
        dest.unlink(missing_ok=True)
        raise RuntimeError(f"khong phai media ({ctype})")
    return ctype.split(";")[0].strip()


def pixels(path):
    p = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height", "-of", "csv=p=0", str(path)], capture_output=True, text=True)
    try:
        w, h = p.stdout.strip().split(",")[:2]
        return int(w) * int(h)
    except ValueError:
        return 0


def tag(src, dest, comment, day, artist):
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", str(src), "-map", "0", "-c", "copy",
           "-metadata", f"comment={comment}", "-metadata", f"date={day or ''}",
           "-metadata", f"artist={artist}", "-metadata", f"author={artist}",
           "-movflags", "+faststart+use_metadata_tags", str(dest)]
    if subprocess.run(cmd).returncode:
        shutil.copyfile(src, dest)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("url"); ap.add_argument("-o", "--out", type=Path, default=Path("downloads"))
    ap.add_argument("--account"); ap.add_argument("--date")
    a = ap.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    vid = aweme_id(a.url)
    item = None
    for attempt in range(2):
        try:
            tw = ttwid()
            item = share_item(vid, tw); break
        except RuntimeError as e:
            print("thu lai:", e, file=sys.stderr)
    if item is None:
        sys.exit("Khong doc duoc trang chia se")
    au = item.get("author") or {}
    short = au.get("short_id")
    account = a.account or au.get("unique_id") or (short if short != "0" else None) or au.get("nickname")
    ts = item.get("create_time") or 0
    day = a.date or (datetime.fromtimestamp(int(ts), VN).strftime("%Y-%m-%d") if int(ts) > 0 else None)
    stem = f"douyin_@{clean(account)}_{day or 'unknown-date'}_{vid}"
    imgs, vids = image_urls(item), video_urls(item)
    work = Path(tempfile.mkdtemp(prefix="dy_", dir=a.out))
    try:
        if vids and not imgs:
            best = None
            for i, u in enumerate(vids[:6]):
                f = work / f"v{i}.mp4"
                try:
                    fetch(u, f, tw)
                except RuntimeError as e:
                    print("link phat loi:", e, file=sys.stderr); continue
                score = (pixels(f), f.stat().st_size)
                print("ban", i, f"{score[0]} px", f"{score[1]:,} byte", file=sys.stderr)
                if best is None or score > best[0]:
                    best = (score, f)
            if best is None:
                sys.exit("Khong tai duoc video")
            dest = a.out / f"{stem}.mp4"
            tag(best[1], dest, f"https://www.douyin.com/video/{vid}", day, au.get("nickname") or account)
            print("OK", dest, f"{dest.stat().st_size:,} byte")
        elif imgs:
            for i, u in enumerate(imgs, 1):
                tmp = work / f"m{i}"
                ext = EXT.get(fetch(u, tmp, tw), "jpg")
                dest = a.out / f"{stem}_{i:02d}.{ext}"
                shutil.move(str(tmp), str(dest)); print("OK", dest)
        else:
            sys.exit("Bai khong co video hay anh")
    finally:
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    try:
        main()
    except RuntimeError as e:
        sys.exit(f"Loi: {e}")
