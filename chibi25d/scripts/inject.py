#!/usr/bin/env python3
"""Ghep tieng doc va phu de vao composition, xuat file .srt.

Dung:
  python3 inject.py PROJECT/timeline.json PROJECT/build/portrait/index.html [--no-burn]
  python3 inject.py PROJECT/timeline.json --srt-only PROJECT/phu-de.srt

Viec script lam (de agent dung hinh khong phai tu tinh moc thoi gian):
  - dong bo data-start/data-duration cua moi <section id="sc-<id>"> theo timeline
  - thay khoi // TIMES:BEGIN ... // TIMES:END bang `const T = {"s01": 0.0, ...}` de
    tween viet dang `T.s01 + 0.3`; doc lai mot canh thi chi can chay lai script nay
  - thay khoi <!-- AUDIO:BEGIN --> ... <!-- AUDIO:END --> bang cac the <audio>
  - thay khoi <!-- CAPTIONS:BEGIN --> ... <!-- CAPTIONS:END --> bang phu de dot chu
    (bo qua neu --no-burn, vd ban YouTube da co file .srt rieng)
  - dat data-duration cua #root bang tong thoi luong
  - ghi phu-de.srt canh index.html (hoac vao duong dan --srt-only)
  - chuan hoa Unicode NFC cho phu de, .srt va toan bo index.html (dau tieng Viet dung san)

Phu de duoc chia theo cau va dau phay, toi da --max-chars ky tu mot dong.
Dong hien duoi 1,2 giay duoc gop voi dong ke ben.
Thoi gian moi dong chia theo ty le so ky tu trong do dai tieng doc cua canh;
du chinh xac cho cau doc deu, co the lech vai tram ms o cau dai.

Voi --cum-ngan (can moc_tu, khong dung chung kieu doi mau --tung-tu): phu de cum 1-3 tu (--max-tu), mot dong, hien dung luc tieng dau cum bat dau va cat cung sang cum ke, chu trang dam bong mem, cum co tu khoa to do, chan chu o --cum-y (mac dinh 0.74 chieu cao khung doc). File .srt van la dong day du nhu thuong.
Voi --tung-tu: moc cua moi dong phu de lay tu moc tung tieng (moc_tu.py, tu tinh lai khi timeline doi)
thay vi chia theo so ky tu, va tu dang doc doi sang mau nhan (bien CSS --cap-hi, mac dinh #ffd166)
dung luc tieng do bat dau. Khong co --tung-tu thi giu nguyen cach cu.

Phu de lay truong "subtitle" cua canh trong PROJECT/scenes.json neu co (chu viet
dang chuan: "iOS 27.2.1", "iPhone 11"), khong thi lay "narration" (viet theo cach
doc cho TTS). "Wi-Fi" trong phu de dot chu duoc giu khong ngat dong.

Tu khoa: truong "tu_khoa" cua canh trong scenes.json (danh sach cum chu, viet dung nhu trong phu de,
vd ["ghét thật", "100 triệu"]) duoc to mau tu khoa co dinh (bien CSS --cap-key, mac dinh #ff4b3e, do) suot
dong phu de, de len mau tu dang doc. So khop khong phan biet hoa thuong, bo dau cau o hai dau moi chu.
Cum khong tim thay trong phu de cua canh thi in [CANH BAO]. Khong anh huong file .srt.
"""
import argparse
import html
import json
import re
import unicodedata
import shutil
import sys
from pathlib import Path


def balanced_wrap(text: str, max_chars: int):
    """Chia cum dai thanh cac dong dai gan bang nhau, tranh mot chu mo coi o dong cuoi."""
    words = text.split()
    n = -(-len(text) // max_chars)
    while True:
        target = len(text) / n
        lines, buf = [], ""
        for w in words:
            cand = f"{buf} {w}".strip()
            if buf and len(cand) > target and len(lines) < n - 1:
                lines.append(buf)
                buf = w
            else:
                buf = cand
        lines.append(buf)
        if all(len(l) <= max_chars for l in lines) or n >= len(words):
            return lines
        n += 1


def split_text(text: str, max_chars: int):
    sentences = [s.strip() for s in re.split(r"(?<=[.!?;:])\s+", text) if s.strip()]
    chunks = []
    for s in sentences:
        if len(s) <= max_chars:
            chunks.append(s)
            continue
        parts = [p.strip() for p in re.split(r"(?<=,)\s+", s) if p.strip()]
        buf = ""
        for p in parts:
            cand = f"{buf} {p}".strip()
            if len(cand) <= max_chars:
                buf = cand
                continue
            if buf:
                chunks.append(buf)
                buf = ""
            if len(p) <= max_chars:
                buf = p
            else:
                chunks.extend(balanced_wrap(p, max_chars))
        if buf:
            chunks.append(buf)
    return chunks


MIN_SHOW = 1.2   # giay: dong phu de hien ngan hon muc nay thi gop voi dong ke ben


def read_floor(text):
    """Thoi gian toi thieu mot dong phu de nen hien.

    Phu de chay theo loi doc (tieng Viet khoang 3,5 tieng moi giay). Khong dung nguong
    0,5 + 0,3 giay moi tu cua HyperFrames check (tinh cho tieng Anh): voi tieng Viet nguong
    do luon bi vuot, lam moi dong bi gop roi cat lai theo so ky tu, ngat giua cum tu
    (vd "sau khi di / ve sinh") thay vi ngat o dau cau va dau phay.
    """
    return MIN_SHOW


def merge_short(chunks, scene_dur, max_chars):
    """Gop dong hien qua nhanh voi dong ke ben neu tong do dai van trong gioi han."""
    changed = True
    while changed and len(chunks) > 1:
        changed = False
        total = sum(len(c) for c in chunks)
        for i, c in enumerate(chunks):
            if scene_dur * len(c) / total >= read_floor(c):
                continue
            j = i + 1 if i + 1 < len(chunks) else i - 1
            a, b = sorted((i, j))
            merged = f"{chunks[a]} {chunks[b]}"
            if len(merged) <= max_chars:
                chunks[a:b + 1] = [merged]
                changed = True
                break
            # Gop qua dai: chia lai cap dong cho can (tranh mot cum chu mo coi)
            parts = balanced_wrap(merged, max_chars)
            if len(parts) == 2 and parts != [chunks[a], chunks[b]]:
                chunks[a:b + 1] = parts
                changed = True
                break
    return chunks


def build_captions(timeline, max_chars):
    caps = []
    try:
        _sub = {x["id"]: x["subtitle"] for x in json.load(open(Path(timeline.get("_project", ".")) / "scenes.json"))["scenes"] if x.get("subtitle")}
        for _sc in timeline["scenes"]:
            if _sc["id"] in _sub: _sc["subtitle"] = _sub[_sc["id"]]
    except Exception:
        pass
    for sc in timeline["scenes"]:
        chunks = merge_short(split_text(sc.get("subtitle") or sc["narration"], max_chars), sc["duration"], max_chars)
        weights = [max(len(c), 1) for c in chunks]
        total_w = sum(weights)
        t = sc["start"]
        for c, w in zip(chunks, weights):
            d = sc["duration"] * w / total_w
            caps.append({"start": round(t, 3), "end": round(t + d, 3), "text": c.rstrip("."), "sid": sc["id"]})
            t += d
    return caps


def word_captions(timeline, max_chars, moc):
    """Nhu build_captions nhung moc dong va moc tung tu lay tu moc_tu (tung tieng)."""
    by_id = {x["id"]: x for x in moc["scenes"]}
    caps = []
    for sc in timeline["scenes"]:
        text = sc.get("subtitle") or sc["narration"]
        chunks = merge_short(split_text(text, max_chars), sc["duration"], max_chars)
        ws = list(by_id.get(sc["id"], {}).get("sub") or [])
        a_end = sc["start"] + sc["duration"]
        k, rows = 0, []
        for c in chunks:
            words = []
            for tok in c.rstrip(".").split():
                if re.search(r"\w", tok) and k < len(ws):
                    t = ws[k]["s"]
                    k += 1
                else:
                    t = words[-1][1] if words else None
                words.append([tok, t])
            rows.append(words)
        if not ws or k != len(ws):
            print(f"[CANH BAO] {sc['id']}: moc tung tu khong khop phu de ({k}/{len(ws)}), dung moc theo ky tu", file=sys.stderr)
            caps += [dict(c, words=None) for c in build_captions({"scenes": [sc], "_project": timeline.get("_project", ".")}, max_chars)]
            continue
        gon = []   # dong chi co dau cau (khong co tieng nao): noi vao dong truoc, khong co dong truoc thi bo
        for w in rows:
            if any(t is not None for _, t in w):
                gon.append(w)
            elif gon:
                gon[-1] += [[tok, gon[-1][-1][1]] for tok, _ in w]
        rows = gon
        for i, words in enumerate(rows):
            first = next(t for _, t in words if t is not None)
            start = max(sc["start"], first - 0.1) if i == 0 else first - 0.05
            words = [[w, t if t is not None else first] for w, t in words]
            caps.append({"start": round(start, 3), "end": None, "text": " ".join(w for w, _ in words), "words": words,
                         "sid": sc["id"]})
        for j in range(len(caps) - len(rows), len(caps)):
            caps[j]["end"] = round(caps[j + 1]["start"] if j + 1 < len(caps) else a_end, 3)
        caps[-1]["end"] = round(max(a_end, caps[-1]["start"] + 0.3), 3)
    return caps


WORD_CSS = ('      <style>.cap b.w{font-weight:inherit;white-space:nowrap;transition:none}'
            '.cap b.w[data-on="1"]{color:var(--cap-hi,#ffd166)}</style>')
# Tu khoa: do de len ca mau tu dang doc (do uu tien cao hon .cap b.w[data-on="1"])
KEY_CSS = ('      <style>.cap b.k{font-weight:inherit;white-space:nowrap}'
           '.cap b.k,.cap b.w.k[data-on]{color:var(--cap-key,#ff4b3e)}</style>')


CUM_NGAN_CSS = ('      <style>.cap{padding:0 50px var(--cum-pad,480px) 50px!important}'
                '.cap span{font-size:80px!important;font-weight:800!important;line-height:1.1!important;max-width:980px!important;'
                'white-space:nowrap;-webkit-text-stroke:0!important;letter-spacing:0!important;color:#fff;'
                'text-shadow:0 3px 3px rgba(0,0,0,.95),0 0 10px rgba(0,0,0,.9),0 6px 22px rgba(0,0,0,.75)}'
                '.cap b.k{font-weight:inherit;white-space:nowrap;color:var(--cap-key,#ff3b2f)}</style>')
_DAU_CAU = re.compile(r"[,.;:!?\u2026]$")


def cum_ngan_captions(timeline, moc, tu_khoa, max_tu=3, bang=()):
    """Phu de kieu cum ngan: moi cum 1-max_tu tu, hien dung luc tieng dau cum bat dau, cat cung sang cum ke.
    Ngat sau dau cau, khi vao/ra cum tu khoa, hoac du max_tu tu; cum 1 tu khong dau cau gop vao cum ke. Gan san c["k"]."""
    by_id = {x["id"]: x for x in moc["scenes"]}
    caps = []
    for sc in timeline["scenes"]:
        text = sc.get("subtitle") or sc["narration"]
        toks = text.split()
        ws = list(by_id.get(sc["id"], {}).get("sub") or [])
        idx = [i for i, t in enumerate(toks) if re.search(r"\w", t)]
        a_end = sc["start"] + sc["duration"]
        if len(idx) != len(ws):
            print(f"[CANH BAO] {sc['id']}: moc tung tu khong khop phu de ({len(idx)}/{len(ws)}), chia deu theo thoi luong", file=sys.stderr)
            ws = [{"s": sc["start"] + sc["duration"] * n / max(len(idx), 1)} for n in range(len(idx))]
        tm = {i: ws[n]["s"] for n, i in enumerate(idx)}
        # gop tu theo cach doc thanh mot o hien thi (co the gom vai chu), giu moc cua tieng dau
        nhom = gop_hien_thi(toks, bang)
        toks = [chu for chu, _, _ in nhom]
        tm = {n: tm[i] for n, (_, i, _) in enumerate(nhom) if i in tm}
        phang = [(n, chuan_tu(w)) for n, t in enumerate(toks) for w in t.split()]
        km = [False] * len(toks)
        for kw in tu_khoa.get(sc["id"], []):
            k = [chuan_tu(x) for x in kw.split() if chuan_tu(x)]
            thay = False
            for i in range(len(phang) - len(k) + 1):
                if k and [w for _, w in phang[i:i + len(k)]] == k:
                    thay = True
                    for n, _ in phang[i:i + len(k)]:
                        km[n] = True
            if not thay:
                print(f"[CANH BAO] {sc['id']}: tu khoa '{kw}' khong co trong phu de cua canh", file=sys.stderr)
        ph, cur = [], []
        for i, t in enumerate(toks):
            if cur and (len(cur) >= max_tu or km[i] != km[cur[0]]):
                ph.append(cur)
                cur = []
            cur.append(i)
            if _DAU_CAU.search(t):
                ph.append(cur)
                cur = []
        if cur:
            ph.append(cur)
        out = []
        for p in ph:
            if (out and not _DAU_CAU.search(toks[out[-1][-1]]) and km[p[0]] == km[out[-1][0]]
                    and ((len(p) == 1 and len(out[-1]) < max_tu) or (len(out[-1]) == 1 and len(p) < max_tu))):
                out[-1] += p
            else:
                out.append(p)
        rows = [(p, next((tm[i] for i in p if i in tm), None)) for p in out]
        rows = [(p, t) for p, t in rows if t is not None]
        for n, (p, st) in enumerate(rows):
            s0 = max(sc["start"], st - 0.05)
            e0 = rows[n + 1][1] - 0.05 if n + 1 < len(rows) else min(a_end, (ws[-1].get("e") or st) + 0.4)
            e0 = max(e0, s0 + 0.25)
            if n + 1 < len(rows):   # khong chong len cum ke (truoc day hien hai cum cung luc)
                e0 = min(e0, max(s0 + 0.04, rows[n + 1][1] - 0.052))
            caps.append({"start": round(s0, 3), "end": round(e0, 3), "sid": sc["id"], "words": None,
                         "text": " ".join(toks[i].rstrip(".,;:") for i in p), "k": [km[i] for i in p for _ in toks[i].split()]})   # mot co cho moi chu
    return caps


def chuan_tu(w):
    """Chu de so khop tu khoa: NFC, chu thuong, bo dau cau o hai dau."""
    return re.sub(r"^\W+|\W+$", "", unicodedata.normalize("NFC", w).lower())


def doc_tu_khoa(project):
    """{id canh: [cum tu khoa]} tu truong tu_khoa cua scenes.json; khong co file hay truong thi rong."""
    try:
        data = json.loads((Path(project) / "scenes.json").read_text(encoding="utf-8"))
    except Exception:
        return {}
    out = {}
    for x in data.get("scenes", []):
        tk = x.get("tu_khoa") or []
        if isinstance(tk, str):
            tk = [tk]
        tk = [str(c).strip() for c in tk if str(c).strip()]
        if tk:
            out[x["id"]] = tk
    return out


def danh_dau_tu_khoa(caps, tu_khoa):
    """Gan c["k"] (danh sach True/False theo tung chu cua dong) cho cac dong phu de co tu khoa.
    So khop tren ca canh (cum tu khoa duoc phep vat qua hai dong). Tra ve so chu duoc to."""
    tong = 0
    theo_canh = {}
    for c in caps:
        theo_canh.setdefault(c.get("sid"), []).append(c)
    for sid, ds in theo_canh.items():
        cum = [[chuan_tu(w) for w in p.split() if chuan_tu(w)] for p in tu_khoa.get(sid, [])]
        cum = [x for x in cum if x]
        if not cum:
            continue
        toks = []   # (dong, vi tri trong dong, chu da chuan)
        for c in ds:
            ws = [w for w, *_ in c["words"]] if c.get("words") else c["text"].split()
            c["k"] = [False] * len(ws)
            toks += [(c, i, chuan_tu(w)) for i, w in enumerate(ws)]
        chuoi = [t for _, _, t in toks]
        for x in cum:
            thay = False
            for i in range(len(chuoi) - len(x) + 1):
                if chuoi[i:i + len(x)] == x:
                    thay = True
                    for c, j, _ in toks[i:i + len(x)]:
                        if not c["k"][j]:
                            c["k"][j] = True
                            tong += 1
            if not thay:
                print(f"[CANH BAO] {sid}: tu khoa '{' '.join(x)}' khong co trong phu de cua canh", file=sys.stderr)
    return tong
WORD_JS = ('// TUNG-TU:BEGIN (inject.py --tung-tu sinh; tu dang doc doi mau dung luc tieng bat dau)\n'
           '      document.querySelectorAll(".cap b.w").forEach((el) => tl.set(el, { attr: { "data-on": "1" } }, +el.dataset.t));\n'
           '      // TUNG-TU:END\n      ')
TL_REG = re.compile(r'window\.__timelines\["main"\]\s*=\s*tl;')


def set_word_js(src, on):
    """Dat (hoac go) khoi to mau tung tu ngay truoc dong dang ky timeline, sau moi tween."""
    src = re.sub(r"// TUNG-TU:BEGIN.*?// TUNG-TU:END\n\s*", "", src, flags=re.S)
    if not on:
        return src
    m = TL_REG.search(src)
    if not m:
        raise SystemExit('Thieu dong window.__timelines["main"] = tl; trong composition')
    return src[:m.start()] + WORD_JS + src[m.start():]


def nfc(s):
    return unicodedata.normalize("NFC", s)


def gop_hien_thi(toks, bang):
    """Doi cach doc TTS thanh chu hien thi tren danh sach chu. Tra ve [(chu, vi tri dau, so chu goc)].
    Khong khop qua dau cau o giua cum; giu dau cau, ngoac o hai dau cum."""
    toks = [nfc(t) for t in toks]
    chuan = [chuan_tu(t) for t in toks]
    khoa = [([chuan_tu(x) for x in cu.split()], moi) for cu, moi in bang]
    kq, i = [], 0
    while i < len(toks):
        for k, moi in khoa:
            n = len(k)
            if any(k) and chuan[i:i + n] == k and not any(re.search(r"\W$", t) for t in toks[i:i + n - 1]):
                dau = re.match(r"^\W*", toks[i]).group(0)
                duoi = re.search(r"\W*$", toks[i + n - 1]).group(0)
                kq.append((dau + moi + duoi, i, n))
                i += n
                break
        else:
            kq.append((toks[i], i, 1))
            i += 1
    return kq


def thay_chu(chu, bang):
    """Doi cach doc TTS thanh chu hien thi (vd "pét ri co" -> "petrichor"), khong doi ben trong tu khac."""
    return " ".join(c for c, _, _ in gop_hien_thi(chu.split(), bang))


def hien_thi_dong(caps, bang):
    """Ap bang hien_thi cho cac dong phu de day du, ke ca cum bi ngat giua hai dong: chu hien nam o dong co tieng dau."""
    if not bang:
        return caps
    theo_canh = {}
    for c in caps:
        theo_canh.setdefault(c.get("sid"), []).append(c)
    ra = []
    for ds in theo_canh.values():
        goc = [(n, w, t) for n, c in enumerate(ds) for w, t in (c.get("words") or [[w, None] for w in c["text"].split()])]
        moi = [[] for _ in ds]
        for chu, i, _ in gop_hien_thi([w for _, w, _ in goc], bang):
            moi[goc[i][0]] += [[w, goc[i][2]] for w in chu.split()]
        giu = []
        for c, ws in zip(ds, moi):
            if ws:
                giu.append({**c, "text": " ".join(w for w, _ in ws), "words": ws if c.get("words") else None})
            elif giu:   # ca dong da don len dong truoc
                giu[-1]["end"] = c["end"]
        ra += giu
    return ra


def doc_hien_thi(timeline_path):
    """Bang "hien_thi" trong scenes.json canh timeline.json: {"cach doc": "chu hien"}; khong co thi rong."""
    f = Path(timeline_path).parent / "scenes.json"
    if not f.exists():
        return []
    m = json.loads(f.read_text(encoding="utf-8")).get("hien_thi") or {}
    cap = [(nfc(str(k)).strip(), nfc(str(v)).strip()) for k, v in m.items()]
    return sorted(((k, v) for k, v in cap if k and v), key=lambda kv: -len(kv[0].split()))   # cum nhieu tieng thay truoc


def srt_time(s):
    ms = int(round(s * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    sec, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{sec:02d},{ms:03d}"


def write_srt(caps, path: Path):
    lines = []
    for i, c in enumerate(caps, 1):
        lines += [str(i), f"{srt_time(c['start'])} --> {srt_time(c['end'])}", c["text"], ""]
    path.write_text("\n".join(lines), encoding="utf-8")


def write_speech_env(voiceover: Path, out: Path, fps=30):
    """Am luong loi doc (0..1) moi khung hinh. voiceover.wav da canh theo moc timeline
    (tts.py ghep dung khoang nghi pause_before cua tung canh), nen chi so khung = giay * fps."""
    import numpy as np
    import soundfile as sf
    a, sr = sf.read(str(voiceover))
    if a.ndim > 1:
        a = a.mean(axis=1)
    hop = sr // fps
    n = len(a) // hop + 1
    env = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2)) if len(a[i * hop:(i + 1) * hop]) else 0.0
                    for i in range(n)])
    env = np.clip(env / (np.percentile(env[env > 0], 95) if (env > 0).any() else 1.0), 0, 1)
    env = np.convolve(env, [0.25, 0.5, 0.25], mode="same")
    out.write_text("window.SPEECH = " + json.dumps({"fps": fps, "env": [round(float(x), 3) for x in env]}) + ";\n",
                   encoding="utf-8")


def replace_block(src, name, body):
    pat = re.compile(rf"(<!-- {name}:BEGIN -->)(.*?)(<!-- {name}:END -->)", re.S)
    if not pat.search(src):
        raise SystemExit(f"Thieu cap danh dau <!-- {name}:BEGIN/END --> trong composition")
    return pat.sub(lambda m: m.group(1) + "\n" + body + "\n      " + m.group(3), src)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("timeline")
    ap.add_argument("index", nargs="?")
    ap.add_argument("--no-burn", action="store_true", help="Khong dot phu de vao hinh")
    ap.add_argument("--max-chars", type=int, help="Mac dinh: 56 cho doc (toi da 2 dong), 48 cho ngang va cho --srt-only")
    ap.add_argument("--srt-only", help="Chi ghi file .srt toi duong dan nay")
    ap.add_argument("--cum-ngan", action="store_true",
                    help="Phu de cum 1-3 tu, mot dong, cat cung theo tieng doc, chu trang bong mem, tu khoa do (can moc_tu; .srt van la dong day du)")
    ap.add_argument("--max-tu", type=int, default=3, help="So tu toi da mot cum (--cum-ngan)")
    ap.add_argument("--cum-y", type=float, default=0.74, help="Vi tri chan cum theo ti le chieu cao khung doc (--cum-ngan, mac dinh 0.74)")
    ap.add_argument("--tung-tu", action="store_true",
                    help="Moc phu de theo tung tieng (moc_tu.py) va to mau tu dang doc")
    a = ap.parse_args()

    tl_path = Path(a.timeline)
    timeline = json.loads(tl_path.read_text(encoding="utf-8"))
    project = tl_path.parent
    bang = doc_hien_thi(a.timeline)
    timeline["_project"] = str(project)  # de build_captions tim scenes.json (truong subtitle)

    tu_khoa = {k: [thay_chu(x, bang) for x in v] for k, v in doc_tu_khoa(project).items()}
    moc = None
    if a.tung_tu or a.cum_ngan:
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import moc_tu
        moc = moc_tu.load_or_build(project)
        try:   # word_captions can truong subtitle (build_captions tu nap khi chay)
            _sub = {x["id"]: x["subtitle"] for x in json.loads((project / "scenes.json").read_text(encoding="utf-8"))["scenes"] if x.get("subtitle")}
            for _sc in timeline["scenes"]:
                if _sc["id"] in _sub: _sc["subtitle"] = _sub[_sc["id"]]
        except Exception:
            pass

    def captions(mc):
        caps = word_captions(timeline, mc, moc) if moc else build_captions(timeline, mc)
        for c in caps:   # dau tieng Viet dang dung san (NFC): dau to hop roi (NFD) de lech hay roi khoi chu
            c["text"] = nfc(c["text"])
            if c.get("words"):
                c["words"] = [[nfc(w), t] for w, t in c["words"]]
        caps = hien_thi_dong(caps, bang)
        danh_dau_tu_khoa(caps, tu_khoa)
        return caps

    if a.srt_only:
        write_srt(captions(a.max_chars or 48), Path(a.srt_only))   # nhu khung ngang (ban YouTube), khop phu de dot chu
        return
    if not a.index:
        ap.error("can duong dan index.html")

    index = Path(a.index)
    src = index.read_text(encoding="utf-8")
    portrait = 'data-resolution="portrait"' in src

    # Dong bo khung thoi gian cua cac canh
    # Bo qua the nam trong chu thich HTML: template co dong vi du `<section id="sc-s01" ...>`
    # trong chu thich, khong duoc bat nham va khong duoc ghi de len do.
    for sc in timeline["scenes"]:
        pat = re.compile(rf'<section\b[^>]*\bid="sc-{re.escape(sc["id"])}"[^>]*>')
        comments = [mm.span() for mm in re.finditer(r"<!--.*?-->", src, re.S)]
        m = next((mm for mm in pat.finditer(src)
                  if not any(a <= mm.start() < b for a, b in comments)), None)
        if not m:
            raise SystemExit(f'Thieu <section id="sc-{sc["id"]}"> trong {index}')
        tag = m.group(0)
        if 'data-start="' not in tag or 'data-duration="' not in tag:
            raise SystemExit(f'<section id="sc-{sc["id"]}"> thieu data-start hoac data-duration trong {index}')
        new = re.sub(r'data-start="[^"]*"', f'data-start="{sc["visual_start"]}"', tag)
        new = re.sub(r'data-duration="[^"]*"', f'data-duration="{sc["visual_duration"]}"', new)
        src = src[:m.start()] + new + src[m.end():]

    times = json.dumps({sc["id"]: sc["visual_start"] for sc in timeline["scenes"]})
    pat = re.compile(r"(// TIMES:BEGIN).*?(// TIMES:END)", re.S)
    if not pat.search(src):
        raise SystemExit("Thieu cap danh dau // TIMES:BEGIN/END trong composition")
    src = pat.sub(lambda m: f"{m.group(1)}\n      const T = {times};\n      {m.group(2)}", src)
    src = set_word_js(src, bool(moc) and not a.no_burn and not a.cum_ngan)
    caps = captions(a.max_chars or (56 if portrait else 48))
    caps_srt = caps
    if a.cum_ngan:
        caps = cum_ngan_captions(timeline, moc, tu_khoa, a.max_tu, bang)

    # Chep audio vao du an composition de duong dan tuong doi dung khi render
    (index.parent / "audio").mkdir(exist_ok=True)
    audio_tags = []
    for sc in timeline["scenes"]:
        shutil.copy2(project / sc["audio"], index.parent / sc["audio"])
        audio_tags.append(
            f'      <audio id="vo-{sc["id"]}" src="{sc["audio"]}" data-start="{sc["start"]}" '
            f'data-duration="{sc["duration"]}" data-volume="1"></audio>')
    src = replace_block(src, "AUDIO", "\n".join(audio_tags))

    wifi = '<i style="font-style:normal;white-space:nowrap">Wi-Fi</i>'
    def cap_body(c):
        k = c.get("k")
        if not c.get("words"):
            if not k:
                return html.escape(c["text"]).replace("Wi-Fi", wifi)
            return " ".join((f'<b class="k">{html.escape(w)}</b>' if kk else html.escape(w).replace("Wi-Fi", wifi))
                            for w, kk in zip(c["text"].split(), k))
        k = k or [False] * len(c["words"])
        return " ".join(f'<b class="w{" k" if kk else ""}" data-t="{t}" data-on="0">{html.escape(w)}</b>'
                        for (w, t), kk in zip(c["words"], k))
    cap_tags = [] if a.no_burn else [
        f'      <div id="cap-{i:03d}" class="cap clip" data-start="{c["start"]}" '
        f'data-duration="{round(c["end"] - c["start"], 3)}"><span>{cap_body(c)}</span></div>'
        for i, c in enumerate(caps, 1)]
    if a.cum_ngan and cap_tags:
        pad = round(1920 * (1 - a.cum_y) - 48) if portrait else 90
        cap_tags.insert(0, CUM_NGAN_CSS.replace("var(--cum-pad,480px)", f"{pad}px"))
    elif moc and cap_tags:
        cap_tags.insert(0, WORD_CSS)
    n_key = sum(sum(c.get("k") or []) for c in caps)
    if n_key and cap_tags and not a.cum_ngan:
        cap_tags.insert(1 if moc else 0, KEY_CSS)
    src = replace_block(src, "CAPTIONS", "\n".join(cap_tags))

    total = timeline["total"]
    src, n = re.subn(r'(id="root"[^>]*?data-duration=")[^"]*(")', rf"\g<1>{total}\g<2>", src, flags=re.S)
    if n != 1:
        raise SystemExit('Khong tim thay data-duration tren phan tu id="root"')

    # Phan tu keo dai ca video (vd san khau 3D): data-span="full"
    def full_span(m):
        tag = re.sub(r'data-start="[^"]*"', 'data-start="0"', m.group(0))
        return re.sub(r'data-duration="[^"]*"', f'data-duration="{total}"', tag)
    src = re.sub(r'<[^>]*\bdata-span="full"[^>]*>', full_span, src)

    # Canh 3D: am luong loi doc theo tung khung hinh, dung cho gat dau va cu chi khi noi
    if 'src="speech.js"' in src:
        write_speech_env(project / "voiceover.wav", index.parent / "speech.js")
    if 'src="tinh-cach.js"' in src:
        # tinh cach (cach dien) cua vai: thu vien SKILL/tinh-cach/ + PROJECT/tinh-cach/
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import vai
        tcs, err = vai.read_tc(project)
        if err:
            sys.exit("Loi tinh cach: " + "; ".join(err))
        (index.parent / "tinh-cach.js").write_text(
            "window.TINH_CACH = " + json.dumps({k: t for k, (_, t) in tcs.items()}, ensure_ascii=False) + ";\n",
            encoding="utf-8")

    src = nfc(src)   # chu dung canh go tay trong index.html cung ve NFC
    index.write_text(src, encoding="utf-8")
    write_srt(caps_srt, index.parent / "phu-de.srt")
    n_cap = sum(1 for c in cap_tags if "class=\"cap" in c)
    them = f", {n_key} chu to mau tu khoa" if n_key and cap_tags else ""
    try:
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import trang_thai as TT
        TT.ghi_tu_dong(index.resolve().parent.parent.parent, "5", "dang-lam", f"inject {index.parent.name}{' cum-ngan' if a.cum_ngan else ''}")
    except Exception:
        pass
    print(f"{index}: {len(audio_tags)} doan tieng, {n_cap} dong phu de dot{' (cum ngan)' if a.cum_ngan else ' (tung tu)' if moc else ''}{them}, tong {total}s")


if __name__ == "__main__":
    main()
