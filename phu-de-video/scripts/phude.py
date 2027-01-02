#!/usr/bin/env python3
"""Phu de tieng Viet cho video co san. Thu muc lam viec: $PHUDE_W (mac dinh ./phude-w).

  python3 phude.py nghe VIDEO_HOAC_LINK [--model large-v3]  # ra nghe.txt, cau.txt (mau), chu*.png
  python3 phude.py ra                                       # cau.txt -> phude.srt, in canh bao
  python3 phude.py dung [VIDEO] [--le 0.14] [--ra OUT.mp4]  # ghi phu de cung vao hinh
  python3 phude.py kiem                                     # kiem video ra, xuat kiem.png de soat

cau.txt: dong # la ghi chu (loi goc, so ky tu toi da); bat dau|ket thuc|ban dich|1 co nguoi noi, 0 chu tren hinh; " / " trong ban dich la cho ngat dong tu dat
Can: ffmpeg, faster-whisper, numpy, Pillow; model tai qua lay_asr.py cua skill video-studio."""
import argparse, json, os, re, subprocess, sys, tempfile, textwrap, wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
W = Path(os.environ.get("PHUDE_W", "phude-w")).resolve()
TOC_DO = 20  # ky tu moi giay, doc nhanh hon la khong kip


def sibling(skill, rel):
    p = HERE.parent.parent / skill / rel
    return p if p.exists() else None


def run(*cmd, **kw):
    return subprocess.run([str(c) for c in cmd], check=True, **kw)


def goi(*cmd):
    """Chay script cua skill khac, tra stdout; loi cua no hien thang ra man hinh."""
    try:
        return run(*cmd, stdout=subprocess.PIPE, text=True).stdout
    except subprocess.CalledProcessError as e:
        sys.exit(f"[LOI] {Path(str(cmd[1])).name} that bai (ma {e.returncode}), xem loi o tren")


def probe(video):
    if not Path(video).is_file():
        sys.exit(f"[LOI] khong thay file {video}")
    out = run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", video,
              capture_output=True, text=True).stdout
    d = json.loads(out)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None)
    if not v:
        sys.exit(f"[LOI] {video} khong co hinh")
    rot = next((x["rotation"] for x in v.get("side_data_list", []) if "rotation" in x), 0)
    w, h = v["width"], v["height"]
    if round(float(rot)) % 180 == 90:
        w, h = h, w
    return {"w": w, "h": h, "codec": v["codec_name"], "dur": float(d["format"]["duration"]),
            "audio": any(s["codec_type"] == "audio" for s in d["streams"])}


def source():
    f = W / "nguon.txt"
    if not f.exists():
        sys.exit(f"[LOI] chua chay 'nghe' trong {W}")
    return Path(f.read_text().strip())


def sheets(video, dur):
    """Anh ghep 1 khung/giay, so do = 1/100 giay, de doc chu co san tren hinh."""
    from PIL import Image, ImageDraw, ImageFont
    fr = W / "khung"
    fr.mkdir(exist_ok=True)
    for old in list(fr.glob("*.jpg")) + list(W.glob("chu*.png")):
        old.unlink()
    step = max(1.0, dur / 120)
    run("ffmpeg", "-v", "error", "-y", "-i", video, "-vf", f"fps=1/{step},scale=360:-2", fr / "%04d.jpg")
    files = sorted(fr.glob("*.jpg"))
    font = ImageFont.load_default(size=28)
    for n in range(0, len(files), 12):
        imgs = [Image.open(f).convert("RGB") for f in files[n:n + 12]]
        w, h = imgs[0].size
        page = Image.new("RGB", (w * 4, h * ((len(imgs) + 3) // 4)))
        draw = ImageDraw.Draw(page)
        for i, im in enumerate(imgs):
            x, y = i % 4 * w, i // 4 * h
            page.paste(im, (x, y))
            # fps filter lay khung giua moi khoang: khung k nam o giay (k + 0.5) * step
            draw.text((x + 6, y + 4), str(round(min((n + i + 0.5) * step, dur) * 100)), fill="red", font=font,
                      stroke_width=2, stroke_fill="white")
        page.save(W / f"chu{n // 12 + 1:02d}.png")


def model_dir(name):
    lay = sibling("video-studio", "scripts/lay_asr.py")
    if name == "large-v3" and lay:
        out = goi(sys.executable, lay, name)
        return out.strip().splitlines()[-1]
    return name  # faster-whisper tu tai


def tieng_that(au, s, e, het):
    """Giay tieng that bat dau trong tu dau [s, e] cua cau ket thuc o het; None neu moc dung hoac khong do duoc.

    Whisper hay keo tu dau lui ve khoang lang truoc cau. Tim quang lang cuoi cung (thap hon dinh cau 15 dB)
    nam o dau tu hoac dai tu 0,1 giay."""
    import numpy as np
    k = 800  # 50 ms

    def muc(a, b):
        x = au[int(a * 16000):int(b * 16000)]
        # dem theo so mau that: tinh tu (b - a) co luc du mot mau vi sai so lam tron, reshape se loi
        return 10 * np.log10((x[:len(x) // k * k].reshape(-1, k) ** 2).mean(axis=1) + 1e-10)

    het = min(het, len(au) / 16000)
    e = min(e + 0.1, het)
    if e - s < 0.3:
        return None
    lang = muc(s, e) < muc(s, het).max() - 15
    dai, that = 0, None
    for i, x in enumerate([*lang, False]):
        if x:
            dai += 1
        else:
            if dai and (dai == i or dai >= 2):
                that = i
            dai = 0
    if that is None or that >= len(lang):
        return None
    that = s + that * 0.05 - 0.1  # chua 0,1 giay cho phu am dau nho tieng
    return that if that - s >= 0.2 else None


def dien_moc(cau, het):
    """Moc hien phu de tu [(bat dau, ket thuc)] da xep: giu them 0,2 giay sau tieng, toi thieu 1,2 giay cho kip doc,
    khong lan sang cau sau, khong qua het video."""
    ra = []
    for i, (s, e) in enumerate(cau):
        cuoi = min(max(e + 0.2, s + 1.2), het)
        if i + 1 < len(cau):
            cuoi = min(cuoi, cau[i + 1][0] - 0.04)
        ra.append((round(s, 2), round(max(cuoi, s + 0.1), 2)))
    return ra


def toi_da(s, e, dai):
    """So ky tu ban dich vua doc kip (TOC_DO) vua nam gon 2 dong."""
    return min(int(TOC_DO * (e - s) + 1e-6), 2 * dai)


def nghe(a):
    W.mkdir(parents=True, exist_ok=True)
    if re.match(r"https?://", a.video):
        tai = sibling("tai-media-mxh", "scripts/tai.py")
        if not tai:
            sys.exit("[LOI] khong thay tai.py cua skill tai-media-mxh: tai video truoc roi dua duong dan file")
        # thu muc moi moi lan: tai lai cung link vao cho cu thi tai.py khong bao file moi
        out = goi(sys.executable, tai, a.video, "-o", tempfile.mkdtemp(prefix="nguon-", dir=W))
        vids = [l[5:] for l in out.splitlines() if l.startswith("FILE ") and l.endswith((".mp4", ".mkv", ".mov", ".webm"))]
        if len(vids) != 1:
            sys.exit(f"[LOI] link cho {len(vids)} video: {vids}")
        video = Path(vids[0])
    else:
        video = Path(a.video).resolve()
    info = probe(video)
    for cu in ("tieng.wav", "cheo.txt", "ra.txt"):  # cua video truoc: de lai thi kiemcheo.py, kiem dung nham
        (W / cu).unlink(missing_ok=True)
    (W / "nguon.txt").write_text(str(video))
    sheets(video, info["dur"])
    lines, cau_nghe = [f"# {video.name} {info['w']}x{info['h']} {info['dur']:.2f}s"], []
    if info["audio"]:
        run("ffmpeg", "-v", "error", "-y", "-i", video, "-vn", "-ac", "1", "-ar", "16000", W / "tieng.wav")
        import numpy as np
        from faster_whisper import WhisperModel
        # Nap WAV bang wave: ham doc file cua faster-whisper loi voi mot so ban PyAV
        with wave.open(str(W / "tieng.wav")) as f:
            au = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768
        m = WhisperModel(model_dir(a.model), device="cpu", compute_type="int8")
        segs, inf = m.transcribe(au, word_timestamps=True, vad_filter=True, condition_on_previous_text=False)
        lines.append(f"# ngon ngu {inf.language} {inf.language_probability:.2f}")
        for s in segs:
            lines.append(f"{s.start:.2f}|{s.end:.2f}|{s.text.strip()}|p={s.avg_logprob:.2f}")
            lines.append("    " + " ".join(f"{w.word.strip()}[{w.start:.2f}-{w.end:.2f} {w.probability:.1f}]" for w in s.words))
            that = s.words and tieng_that(au, s.words[0].start, s.words[0].end, s.end)
            if that:
                lines.append(f"    [CHU Y] moc dau som: tieng that tu khoang {that:.2f} (da dien vao cau.txt)")
            cau_nghe.append((that or s.start, s.end, s.text.strip()))
    else:
        lines.append("# video khong co tieng")
    (W / "nghe.txt").write_text("\n".join(lines) + "\n")
    cau = W / "cau.txt"
    if cau.exists():
        cau.rename(W / "cau.txt.cu")
    dai, rows = moi_dong(info), []
    for (s, e), (_, _, loi) in zip(dien_moc([c[:2] for c in cau_nghe], info["dur"]), cau_nghe):
        rows += [f"# toi da {toi_da(s, e, dai)} ky tu: {loi}", f"{s:.2f}|{e:.2f}||1"]
    cau.write_text("\n".join(rows) + "\n")
    print("\n".join(lines))
    print(f"XONG: dien {cau}; xem {W}/chu*.png neu video co chu san")


def read_cau():
    rows = []
    if not (W / "cau.txt").exists():
        sys.exit(f"[LOI] khong co {W / 'cau.txt'}: chay 'nghe' truoc")
    for n, line in enumerate((W / "cau.txt").read_text().splitlines(), 1):
        if not line.strip() or line.startswith("#"):
            continue
        p = line.split("|")
        if len(p) != 4:
            sys.exit(f"[LOI] cau.txt dong {n}: can 4 cot")
        try:
            s, e = float(p[0]), float(p[1])
        except ValueError:
            sys.exit(f"[LOI] cau.txt dong {n}: moc khong phai so")
        if e <= s:
            sys.exit(f"[LOI] cau.txt dong {n}: ket thuc phai sau bat dau")
        if p[2].strip():
            rows.append((s, e, p[2].strip()))
        else:
            print(f"[CHU Y] dong {n} ({s:.2f}s) de trong, khong hien phu de")
    return sorted(rows)


def ts(t):
    ms = round(t * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def co_chu(w, h):
    """Co chu theo khung cao 288 cua libass."""
    return 14 if h >= w else 18


def moi_dong(info):
    """So ky tu moi dong: do tren hinh, khung 9:16 chua khoang 20; khung ngang giu muc 42."""
    return min(42, int(522 * info["w"] / info["h"] / co_chu(info["w"], info["h"])))


def ngat_dong(t, dai):
    """Cau dai hon mot dong: ngat o dau cau neu co, khong thi chia hai dong can nhau. " / " la cho ngat tu dat."""
    if " / " in t:
        return "\n".join(x.strip() for x in t.split(" / "))
    cho = [i for i, c in enumerate(t) if c == " " and i <= dai and len(t) - i - 1 <= dai]
    if len(t) <= dai or not cho:
        return t
    i = min(cho, key=lambda i: abs(len(t) - 1 - 2 * i) - (12 if t[i - 1] in ",.;:!?" else 0))
    return t[:i] + "\n" + t[i + 1:]


def warnings(rows, info):
    out, dur = [], info["dur"]
    dai = moi_dong(info)
    for i, (s, e, t) in enumerate(rows):
        if i + 1 < len(rows) and e > rows[i + 1][0] + 0.005:
            out.append(f"{s:.2f}s chong moc voi cau sau")
        dong = ngat_dong(t, dai).split("\n")
        so = len(" ".join(dong))  # khong tinh dau " / "
        if so > TOC_DO * (e - s) + 1e-6:
            out.append(f"{s:.2f}s doc khong kip ({so / (e - s):.0f} ky tu/giay)")
        # con mot dong: khong chia duoc thanh hai, libass tu xuong dong theo tu
        if len(dong) > 2 or len(dong) == 1 and len(textwrap.wrap(t, dai)) > 2:
            out.append(f"{s:.2f}s dai qua 2 dong ({so} ky tu)")
        elif len(dong) == 2 and max(map(len, dong)) > dai:
            out.append(f"{s:.2f}s dong tu ngat dai qua {dai} ky tu")
        if s >= dur:
            out.append(f"{s:.2f}s bat dau sau khi video het")
    return out


def ra(a=None, video=None):
    rows = read_cau()
    if not rows:
        sys.exit("[LOI] cau.txt chua co ban dich")
    info = probe(video or source())
    dai = moi_dong(info)
    (W / "phude.srt").write_text("".join(f"{i}\n{ts(s)} --> {ts(e)}\n{ngat_dong(t, dai)}\n\n"
                                         for i, (s, e, t) in enumerate(rows, 1)))
    for w in warnings(rows, info):
        print("[CHU Y]", w)
    print(f"XONG {len(rows)} cau: {W / 'phude.srt'}")


def dung(a):
    video = Path(a.video).resolve() if a.video else source()
    ra(video=video)
    out = Path(a.ra).resolve() if a.ra else W / f"{video.stem}_phude-vi.mp4"
    if out == video:
        sys.exit("[LOI] khong ghi de video nguon")
    info = probe(video)
    # libass doi srt sang khung 384x288: MarginV tinh theo chieu cao 288
    size = co_chu(info["w"], info["h"])
    style = (f"FontName=DejaVu Sans,Bold=1,FontSize={size},Outline=2,Shadow=0,"
             f"MarginV={round(a.le * 288)},MarginL=20,MarginR=20")
    # cwd=W de duong dan srt khong can escape trong bo loc
    run("ffmpeg", "-v", "error", "-y", "-i", video, "-vf", f"subtitles=phude.srt:force_style='{style}'",
        "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
        "-movflags", "+faststart", out, cwd=W)
    (W / "ra.txt").write_text(f"{out}\n{video}\n")
    print("XONG", out)


def kiem(a):
    if not (W / "ra.txt").exists():
        sys.exit("[LOI] chua co video ra: chay 'dung' truoc")
    out, src = map(Path, (W / "ra.txt").read_text().splitlines())
    rows = read_cau()
    i, o = probe(src), probe(out)
    bad = warnings(rows, o)
    if (i["w"], i["h"]) != (o["w"], o["h"]):
        bad.append(f"doi do phan giai {i['w']}x{i['h']} -> {o['w']}x{o['h']}")
    if o["codec"] != "h264":
        bad.append(f"ma video {o['codec']}, can h264")
    if abs(i["dur"] - o["dur"]) > 0.5:
        bad.append("thoi luong lech qua 0,5 giay")
    if i["audio"] != o["audio"]:
        bad.append("mat tieng")
    from PIL import Image
    if not rows:
        sys.exit("[LOI] cau.txt chua co ban dich")
    so = min(len(rows), 20)  # rai deu, luon co cau dau va cau cuoi
    pick = [rows[round(i * (len(rows) - 1) / max(1, so - 1))] for i in range(so)]
    imgs = []
    for n, (s, e, _) in enumerate(pick):
        f = W / f"k{n}.jpg"
        run("ffmpeg", "-v", "error", "-y", "-ss", f"{(s + e) / 2:.3f}", "-i", out, "-frames:v", "1",
            "-vf", "scale=360:-2", f)
        if not f.exists():  # moc nam sau khi video het
            bad.append(f"{s:.2f}s khong co khung hinh giua cau")
            continue
        imgs.append(Image.open(f).convert("RGB"))
        f.unlink()
    (W / "kiem.png").unlink(missing_ok=True)
    if imgs:
        w, h = imgs[0].size
        page = Image.new("RGB", (w * min(5, len(imgs)), h * ((len(imgs) + 4) // 5)))
        for n, im in enumerate(imgs):
            page.paste(im, (n % 5 * w, n // 5 * h))
        page.save(W / "kiem.png")
    for b in bad:
        print("[CHU Y]", b)
    print(f"{'DAT' if not bad else 'CAN XEM'}; xem {W / 'kiem.png'}")
    sys.exit(1 if bad else 0)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("nghe"); p.add_argument("video"); p.add_argument("--model", default="large-v3")
    sub.add_parser("ra")
    p = sub.add_parser("dung"); p.add_argument("video", nargs="?"); p.add_argument("--le", type=float, default=0.14); p.add_argument("--ra")
    sub.add_parser("kiem")
    a = ap.parse_args()
    {"nghe": nghe, "ra": ra, "dung": dung, "kiem": kiem}[a.cmd](a)


if __name__ == "__main__":
    main()
