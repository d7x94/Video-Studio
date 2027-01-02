#!/usr/bin/env python3
"""Tai video/anh Kuaishou khong dang nhap qua trang chia se (y tuong tu kuaishou_maxres.py).
Dung: python kuaishou_share.py URL -o OUT
Can: curl, ffmpeg. Chi thu vien chuan.
Ten file: kuaishou_@taiKhoan_ngayDang_ID[_so].duoi (ngay theo gio Viet Nam)."""
import argparse, json, re, shutil, subprocess, sys, tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlparse, parse_qs

UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 18_4 like Mac OS X) AppleWebKit/605.1.15 "
      "(KHTML, like Gecko) Version/18.4 Mobile/15E148 Safari/604.1")
VN = timezone(timedelta(hours=7))
# Trang chia se cung noi dung tren nhieu ten mien; thu lan luot.
PAGE_HOSTS = ("m.kuaishou.com", "v.kuaishou.com", "v.m.chenzhongtech.com", "m.gifshow.com")
ID_RE = re.compile(r"/(?:fw/photo|short-video|photo)/([\w-]+)")
IMG_EXT = (".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic")


def curl(url, *, out=None, max_time=60):
    cmd = ["curl", "-sS", "--connect-timeout", "20", "--max-time", str(max_time), "-A", UA,
           "-H", "Referer: https://www.kuaishou.com/", "-w", "\n@@%{http_code}@@%{redirect_url}"]
    cmd += ["-o", str(out)] if out else []
    p = subprocess.run(cmd + [url], capture_output=True, text=not out)
    if p.returncode:
        err = p.stderr if isinstance(p.stderr, str) else p.stderr.decode(errors="replace")
        err = err.strip()
        if "CONNECT tunnel failed" in err:  # tai.py doc dong nay
            err += f" [CHAN MANG] {urlparse(url).hostname}"
        raise RuntimeError(f"curl {p.returncode}: {err[:300]}")
    so = p.stdout if isinstance(p.stdout, str) else p.stdout.decode(errors="replace")
    body, _, tail = so.rpartition("\n@@")
    code, _, loc = tail.partition("@@")
    return int(code), loc, body


def photo_id(url):
    """Lay ma bai; link rut gon chi doc header Location, khong theo sang ten mien khac."""
    m = ID_RE.search(urlparse(url).path)
    if m:
        return m.group(1)
    for _ in range(5):
        _, loc, _ = curl(url)
        if not loc:
            break
        q = parse_qs(urlparse(loc).query).get("photoId")
        m = ID_RE.search(urlparse(loc).path)
        if m or q:
            return m.group(1) if m else q[0]
        url = loc
    raise RuntimeError("khong lay duoc ma bai tu link")


def init_state(html):
    m = re.search(r"INIT_STATE\s*=\s*\{", html)
    if not m:
        return None
    start = html.find("{", m.start())
    try:
        obj, _ = json.JSONDecoder().raw_decode(html[start:])
        return obj
    except ValueError:
        return None


def walk(o):
    stack = [o]
    while stack:
        x = stack.pop()
        if isinstance(x, dict):
            yield x
            stack.extend(x.values())
        elif isinstance(x, list):
            stack.extend(x)


def find_photo(state):
    best = {}
    for d in walk(state):
        if isinstance(d.get("manifest"), dict) and d["manifest"].get("adaptationSet"):
            return d
        if (d.get("mainMvUrls") or d.get("atlas")) and len(d) > len(best):
            best = d
    return best


def urls_of(node):
    if isinstance(node, str):
        return [node] if node.startswith("http") else []
    if isinstance(node, list):
        return [u for x in node for u in urls_of(x)]
    if isinstance(node, dict):
        return [u for k in ("url", "backupUrl", "backupUrls") if k in node for u in urls_of(node[k])]
    return []


def watermarked(url, note=""):
    s = f"{url} {note}".lower()
    return any(t in s for t in ("playwm", "watermark", "shuiyin", "水印"))


def variants(photo):
    out = []
    sets = (photo.get("manifest") or {}).get("adaptationSet") or []
    for aset in [sets] if isinstance(sets, dict) else sets:
        for rep in (aset or {}).get("representation") or []:
            note = str(rep.get("comment") or rep.get("qualityLabel") or "")
            urls = [u for u in urls_of(rep) if not watermarked(u, note)]
            if not urls:
                continue
            w, h = int(rep.get("width") or 0), int(rep.get("height") or 0)
            out.append({"urls": urls, "w": w, "h": h, "fps": float(rep.get("frameRate") or 0),
                        "br": int(rep.get("avgBitrate") or rep.get("maxBitrate") or 0),
                        "codec": str(rep.get("videoCodec") or "")})
    mv = [u for u in urls_of(photo.get("mainMvUrls")) if not watermarked(u)]
    if mv:
        out.append({"urls": mv, "w": int(photo.get("width") or 0), "h": int(photo.get("height") or 0),
                    "fps": 0.0, "br": 0, "codec": ""})
    out.sort(key=lambda v: (v["w"] * v["h"], v["fps"], v["br"]), reverse=True)
    return out


def images(photo):
    atlas = photo.get("atlas")
    if isinstance(atlas, dict) and atlas.get("cdn") and atlas.get("list"):
        cdn = atlas["cdn"][0] if isinstance(atlas["cdn"], list) else atlas["cdn"]
        return [f"https://{cdn}{p}" for p in atlas["list"]]
    return [u for u in urls_of(photo.get("atlas") or [])
            if urlparse(u).path.lower().endswith(IMG_EXT)]


def clean(s):
    return re.sub(r'[<>:"/\\|?*\x00-\x1f\s]+', "_", str(s or "")).strip("._@")[:40] or "unknown"


def post_day(photo):
    try:
        ts = int(photo.get("timestamp") or 0)
    except (TypeError, ValueError):
        return None
    if ts > 10_000_000_000:
        ts //= 1000
    return datetime.fromtimestamp(ts, VN).strftime("%Y-%m-%d") if ts > 0 else None


def fetch(url, dest):
    try:
        code, _, _ = curl(url, out=dest, max_time=600)
    except RuntimeError:
        dest.unlink(missing_ok=True)
        raise
    if code >= 400 or not dest.exists() or dest.stat().st_size < 10_000:
        dest.unlink(missing_ok=True)
        raise RuntimeError(f"HTTP {code}")


def tag(src, dest, comment, day, artist):
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", str(src), "-map", "0", "-c", "copy",
           "-metadata", f"comment={comment}", "-metadata", f"date={day or ''}",
           "-metadata", f"artist={artist}", "-metadata", f"author={artist}",
           "-movflags", "+faststart+use_metadata_tags", str(dest)]
    if subprocess.run(cmd).returncode:
        shutil.copyfile(src, dest)


def free(path):
    n, p = 1, path
    while p.exists():
        n += 1
        p = path.with_name(f"{path.stem}-{n}{path.suffix}")
    return p


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("url")
    ap.add_argument("-o", "--out", type=Path, default=Path("downloads"))
    a = ap.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    pid = photo_id(a.url)
    photo, errors = {}, []
    for host in PAGE_HOSTS:
        try:
            code, _, html = curl(f"https://{host}/fw/photo/{pid}")
        except RuntimeError as e:
            errors.append(f"{host}: {e}"); continue
        state = init_state(html) if code == 200 else None
        photo = find_photo(state) if state else {}
        if photo:
            break
        errors.append(f"{host}: HTTP {code}, khong co du lieu bai")
    if not photo:
        sys.exit("Khong doc duoc trang chia se:\n  " + "\n  ".join(errors))
    account = photo.get("kwaiId") or photo.get("userEid") or photo.get("userId")
    artist = photo.get("userName") or account
    day = post_day(photo)
    stem = f"kuaishou_@{clean(account)}_{day or 'unknown-date'}_{clean(pid)}"
    link = f"https://www.kuaishou.com/short-video/{pid}"
    print(f"tai khoan={account} ten={artist} ngay={day} id={pid}", file=sys.stderr)
    vids, imgs = variants(photo), images(photo)
    for i, v in enumerate(vids):
        print(f"  ban {i}: {v['w']}x{v['h']} {v['codec']} {v['fps']:.0f}fps {v['br']}kbps", file=sys.stderr)
    work = Path(tempfile.mkdtemp(prefix="ks_", dir=a.out))
    try:
        if vids:
            raw = work / "v.mp4"
            for v in vids:
                for u in v["urls"]:
                    try:
                        fetch(u, raw); break
                    except RuntimeError as e:
                        print("link loi:", e, file=sys.stderr)
                if raw.exists():
                    break
            if not raw.exists():
                sys.exit("Khong tai duoc video")
            dest = free(a.out / f"{stem}.mp4")
            tag(raw, dest, link, day, artist)
            print("OK", dest, f"{dest.stat().st_size:,} byte")
        elif imgs:
            for i, u in enumerate(imgs, 1):
                ext = Path(urlparse(u).path).suffix.lower().replace(".jpeg", ".jpg") or ".jpg"
                tmp = work / f"{i}{ext}"
                fetch(u, tmp)
                dest = free(a.out / f"{stem}_{i:02d}{ext}")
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
