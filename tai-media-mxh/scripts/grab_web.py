#!/usr/bin/env python3
"""Bu cho yt-dlp/gallery-dl/streamlink: bat media qua trinh duyet, goi engine OmniDL."""

import argparse
import os
import re
import shutil
import subprocess
import sys
import threading
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlparse

DOMAINS = {
    "tiktok": ("tiktok.com",),
    "instagram": ("instagram.com",),
    "facebook": ("facebook.com", "fb.watch"),
    "threads": ("threads.net", "threads.com"),
    "kuaishou": ("kuaishou.com", "kwai.com", "chenzhongtech.com"),
    "douyin": ("douyin.com", "iesdouyin.com"),
}


def platform_of(url):
    host = (urlparse(url).hostname or "").lower()
    for name, domains in DOMAINS.items():
        if any(host == d or host.endswith("." + d) for d in domains):
            return name
    return None


VN = timezone(timedelta(hours=7))


def clean(name):
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f\s]+', "_", str(name or "")).strip("._@")
    return name[:40] or "unknown"


def day_of(ts):
    try:
        return datetime.fromtimestamp(int(ts), VN).strftime("%Y-%m-%d") if int(ts) > 0 else None
    except (TypeError, ValueError, OverflowError, OSError):
        return None


def file_stem(plat, account, day, mid):
    return f"{plat}_@{clean(account)}_{day or 'unknown-date'}_{mid}"


def live_stem(plat, account):
    return f"{plat}_@{clean(account)}_live_{datetime.now(VN):%Y-%m-%d_%H%M%S}"


def douyin_id(url):
    u = urlparse(url)
    m = re.search(r"/(?:video|note|slides)/(\d+)", u.path)
    return m.group(1) if m else parse_qs(u.query).get("modal_id", [None])[0]


# ---------- Trich media tu JSON cua trang ----------


def walk(obj):
    stack = [obj]
    while stack:
        o = stack.pop()
        if isinstance(o, dict):
            yield o
            stack.extend(reversed(list(o.values())))
        elif isinstance(o, list):
            stack.extend(reversed(o))


def _first(d, *path):
    for key in path:
        d = d.get(key) if isinstance(d, dict) else None
    return d[0] if isinstance(d, list) and d else None


def threads_media(blobs, code):
    keys = ("image_versions2", "video_versions", "carousel_media")
    for d in walk(blobs):
        if d.get("code") != code or not any(d.get(k) for k in keys):
            continue
        out = []
        for m in d.get("carousel_media") or [d]:
            video = _first(m, "video_versions")
            images = (m.get("image_versions2") or {}).get("candidates") or []
            if video:
                out.append((video["url"], "mp4"))
            elif images:
                best = max(images, key=lambda c: c.get("width") or 0)
                out.append((best["url"], "jpg"))
        if out:
            return out, (d.get("user") or {}).get("username"), d.get("taken_at")
    return [], None, None


def douyin_media(blobs, vid):
    for d in walk(blobs):
        if not vid or str(d.get("aweme_id")) != vid:
            continue
        images = d.get("images") or (d.get("image_post_info") or {}).get("images")
        out = []
        for im in images or []:
            src = (
                _first(im, "watermark_free_download_url_list")
                or _first(im, "url_list")
                or _first(im, "display_image", "url_list")
            )
            if src:
                out.append((src, "jpg"))
            clip = _first(im, "video", "play_addr", "url_list")  # live photo
            if clip:
                out.append((clip, "mp4"))
        if not images:
            video = _first(d, "video", "play_addr", "url_list")
            if video:
                out.append((video, "mp4"))
        if out:
            author = d.get("author") or {}
            short = author.get("short_id")
            account = author.get("unique_id") or (short if short != "0" else None)
            return out, account or author.get("nickname"), d.get("create_time")
    return [], None, None


def kuaishou_atlas(blobs):
    found = set()
    for d in walk(blobs):
        a = d.get("atlas")
        if isinstance(a, dict) and a.get("cdn") and a.get("list"):
            found.add(tuple(f"https://{a['cdn'][0]}{p}" for p in a["list"]))
    if len(found) > 1:
        print("Trang co nhieu bo anh, khong xac dinh duoc bo nao; khong tai.")
    return [(u, "jpg") for u in found.pop()] if len(found) == 1 else []


def page_media(plat, final_url, url, blobs):
    """Tra ve (media, tai khoan, timestamp). Link rut gon chi co ma bai sau khi
    chuyen huong, nen thu ca hai URL."""
    if plat == "threads":
        m = re.search(r"/(?:post|t)/([\w-]+)", url) or re.search(r"/(?:post|t)/([\w-]+)", final_url)
        return threads_media(blobs, m.group(1)) if m else ([], None, None)
    if plat == "douyin":
        return douyin_media(blobs, douyin_id(final_url) or douyin_id(url))
    if plat == "kuaishou":
        return kuaishou_atlas(blobs), None, None
    return [], None, None


# ---------- Ghi file ----------


def fetch(url, dest, referer):
    from curl_cffi import requests

    part = dest.with_name(dest.name + ".part")
    r = requests.get(
        url, headers={"Referer": referer}, impersonate="chrome", stream=True, timeout=60
    )
    try:
        r.raise_for_status()
        if "text/html" in r.headers.get("content-type", ""):
            raise RuntimeError("May chu tra ve HTML thay vi media (link het han?)")
        with part.open("wb") as f:
            for chunk in r.iter_content():
                f.write(chunk)
    finally:
        r.close()
    part.replace(dest)


def record(inputs, a, headers, plat):
    """Ghi luong HLS/FLV/DASH bang FFmpeg vao .mkv (van mo duoc neu bi ngat)."""
    out = a.out / f"{live_stem(plat, a.account)}.mkv"
    cmd = ["ffmpeg", "-hide_banner", "-loglevel", "warning", "-n"]
    hdr = "".join(
        f"{k}: {v}\r\n"
        for k, v in headers.items()
        if k.lower() in ("referer", "user-agent", "cookie", "origin")
    )
    for src in inputs:
        if src.startswith("http"):
            cmd += ["-rw_timeout", "20000000"]
            if hdr:
                cmd += ["-headers", hdr]
        cmd += ["-i", src]
    for i in range(len(inputs)):
        cmd += ["-map", str(i)]
    cmd += ["-c", "copy"]
    if a.seconds:
        cmd += ["-t", str(a.seconds)]
    try:
        subprocess.run(cmd + [str(out)], check=False)
    except KeyboardInterrupt:
        print("Da dung ghi.")


def engine_omnidl(url, a, plat):
    if plat not in ("kuaishou", "instagram", "facebook") or (a.live and plat != "instagram"):
        raise SystemExit("--omnidl chi dung cho Kuaishou video, Instagram live, Facebook story")
    sys.path.insert(0, str(a.omnidl))
    from domain.models.download_task import DownloadTask
    from infrastructure.config.config_manager import ConfigManager

    home = a.profile.parent / "omnidl"
    home.mkdir(parents=True, exist_ok=True)
    cfg = ConfigManager(home / "config.json")
    cfg.set("download_dir", str(a.out))
    cfg.set("cookies_browser", a.cdp_browser)
    copy = home / f"{plat}.txt"
    cfg.set_cookie_for_platform(plat, "")
    try:
        if a.cookies:
            shutil.copyfile(a.cookies, copy)
            copy.chmod(0o600)
            cfg.set_cookie_for_platform(plat, str(copy))
        task = DownloadTask(url=url, output_dir=str(a.out))
        if a.seconds:
            timer = threading.Timer(a.seconds, task.cancel)
            timer.daemon = True
            timer.start()
        if plat == "kuaishou":
            from infrastructure.downloader.kuaishou_engine import KuaishouEngine

            engine = KuaishouEngine(cfg)
            task.media_info = engine.extract_info(url)
            engine.download(task)
        elif plat == "instagram":
            from infrastructure.downloader.instagram_live_engine import InstagramLiveEngine

            InstagramLiveEngine(cfg).download(task)
            m = re.match(r"/(?!live/)([\w.]+)/live", urlparse(url).path)
            return {"account": m.group(1) if m else None, "live": True}
        else:
            from infrastructure.downloader.facebook_story_engine import download_story

            download_story(url, cfg, browser=a.cdp_browser, output_dir=a.out)
            return {"mid": "story"}
        info = task.media_info
        return {"account": info.uploader, "mid": info.video_id}
    finally:
        copy.unlink(missing_ok=True)


def rename_new(paths, a, plat, meta):
    """Doi ten file do engine OmniDL tao ra theo mau chung."""
    account = a.account or meta.get("account")
    if meta.get("live"):
        base = live_stem(plat, account)
    else:
        mid = clean(meta.get("mid") or "post")
        base = file_stem(plat, account, a.date, mid)
    out = []
    for i, p in enumerate(paths, 1):
        stem = f"{base}_{i:02d}" if len(paths) > 1 else base
        dest, n = p.with_name(stem + p.suffix), 1
        while dest.exists():
            n += 1
            dest = p.with_name(f"{stem}-{n}{p.suffix}")
        p.rename(dest)
        out.append(dest)
    return out


def read_cookies(path):
    cookies = []
    for line in Path(path).read_text(encoding="utf-8", errors="replace").splitlines():
        http_only = line.startswith("#HttpOnly_")
        f = line.removeprefix("#HttpOnly_").split("\t")
        if len(f) != 7 or f[0].startswith("#"):
            continue
        c = dict(domain=f[0], path=f[2], secure=f[3] == "TRUE", name=f[5], value=f[6])
        c["httpOnly"] = http_only
        if f[4].isdigit() and int(f[4]) > 0:
            c["expires"] = int(f[4])
        cookies.append(c)
    return cookies


def snapshot(folder):
    return {
        p: p.stat().st_mtime_ns for p in folder.rglob("*") if p.is_file() and p.suffix != ".part"
    }


def engine_browser(url, a, plat):
    try:
        from playwright.sync_api import sync_playwright
    except ModuleNotFoundError:
        sys.exit("[LOI] chua cai playwright: xem muc 3 cua SKILL.md")

    responses, streams, blobs, media = [], [], [], []
    account = ts = None

    def on_response(r):
        if re.search(r"\.(m3u8|flv|mpd)(\?|$)", r.url):
            streams.append((r.url, r.request.headers))
        elif "json" in r.headers.get("content-type", ""):
            responses.append(r)

    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            str(a.profile), channel=a.channel, headless=a.headless
        )
        try:
            if a.cookies:
                ctx.add_cookies(read_cookies(a.cookies))
            ctx.on("response", on_response)
            page = ctx.new_page()
            page.goto(url, wait_until="domcontentloaded", timeout=60000)
            if a.login:
                print(f"Hay dang nhap trong cua so vua mo ({a.wait} giay)...")
                page.wait_for_timeout(a.wait * 1000)
                return
            deadline = time.time() + a.wait
            while time.time() < deadline:
                page.wait_for_timeout(1500)
                while responses:
                    try:
                        blobs.append(responses.pop().json())
                    except Exception:
                        pass
                try:
                    embedded = page.evaluate(
                        """() => {
                        const out = [...document.querySelectorAll(
                          'script[type="application/json"]')].map(s => {
                          try { return JSON.parse(s.textContent) } catch { return null } });
                        for (const k of ['__APOLLO_STATE__', '__INITIAL_STATE__', 'INIT_STATE'])
                          try { out.push(JSON.parse(JSON.stringify(window[k] ?? null))) } catch {}
                        return out }"""
                    )
                except Exception:
                    embedded = []  # trang dang chuyen huong
                media, account, ts = page_media(plat, page.url, url, blobs + embedded)
                if media or (a.live and streams):
                    break
            final_url = page.url
            if a.live and streams:
                src, headers = streams[0]
                jar = "; ".join(f"{c['name']}={c['value']}" for c in ctx.cookies(src))
                streams[0] = (src, {**headers, "cookie": jar} if jar else headers)
        finally:
            ctx.close()

    if a.live:
        if streams:
            record([streams[0][0]], a, streams[0][1], plat)
        return
    mid = clean(urlparse(final_url).path.rstrip("/").rsplit("/", 1)[-1])
    if plat == "douyin":
        mid = douyin_id(final_url) or douyin_id(url) or mid
    stem = file_stem(plat, a.account or account, a.date or day_of(ts), mid)
    for i, (src, ext) in enumerate(media, 1):
        suffix = f"_{i:02d}" if len(media) > 1 else ""
        dest = a.out / f"{stem}{suffix}.{ext}"
        if not dest.exists():
            fetch(src, dest, f"https://{urlparse(final_url).hostname}/")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("url")
    ap.add_argument("-o", "--out", type=Path, default=Path("downloads"))
    ap.add_argument("--cookies", type=Path, help="cookie dang Netscape .txt")
    ap.add_argument("--omnidl", type=Path, help="repo OmniDL: Kuaishou video, IG live, FB story")
    ap.add_argument("--live", action="store_true", help="ghi livestream")
    ap.add_argument("--seconds", type=int, help="gioi han thoi gian ghi live")
    ap.add_argument("--wait", type=int, default=60, help="giay cho trinh duyet")
    ap.add_argument("--login", action="store_true", help="mo trinh duyet de dang nhap")
    ap.add_argument("--headless", action="store_true")
    ap.add_argument("--channel", default="chrome", help="chrome | msedge | chromium")
    ap.add_argument("--cdp-browser", default="chrome", choices=["chrome", "brave"])
    ap.add_argument("--profile", type=Path, default=Path.home() / ".media-grab" / "profile")
    ap.add_argument("--account", help="ten tai khoan, khi trang khong cho biet")
    ap.add_argument("--date", type=date.fromisoformat, help="ngay dang YYYY-MM-DD")
    a = ap.parse_args(argv)

    plat = platform_of(a.url)
    if not plat:
        ap.error("URL khong thuoc nen tang duoc ho tro")
    a.out = a.out.resolve()
    a.out.mkdir(parents=True, exist_ok=True)
    no_display = sys.platform.startswith("linux") and not (
        os.environ.get("DISPLAY") or os.environ.get("WAYLAND_DISPLAY")
    )
    if a.login:
        if no_display:
            ap.error("--login can man hinh: chay tren may nguoi dung")
        a.headless = False
    elif no_display:
        a.headless = True
    before = snapshot(a.out)
    use_omnidl = bool(a.omnidl) and not a.login
    meta = (engine_omnidl if use_omnidl else engine_browser)(a.url, a, plat)
    if a.login:
        return 0
    new = sorted(p for p, t in snapshot(a.out).items() if before.get(p) != t)
    if use_omnidl:
        new = rename_new([p for p in new if p not in before], a, plat, meta or {})
    for p in new:
        print(f"OK {p} ({p.stat().st_size:,} byte)")
    if not new:
        print("Khong co file moi.")
    return 0 if new else 1


if __name__ == "__main__":
    sys.exit(main())
