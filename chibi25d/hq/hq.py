"""hq.py - chibi 2.5D chat luong cao. Chay trong thu muc lam viec (moi video mot thu muc vN + file vN.js).
  bat-dau | kich-ban kb.json | giong v1.. | xem v1 [t1,t2..] | xem-lo v1.. | dong v1.. | giao kb.json
  thu-nhac v1 "Ten bai,khong"  (ban nghe thu 25 s de so sanh)
  nghe v1.. [--sua]  (may chep lai loi doc, in tieng nghe lech; --sua doc lai canh yeu va tu lay ban ro nhat)
  thu-giong v1 s02,s03 [so ban] | chon-giong v1 s02 3   (lam tay khi can)
  duyet v1.. (xem + soat)   cham kb.json (goi cho nguoi cham)   bia v1.. (chi dung lai anh bia)
  api [ten..]  (chu ky ham cua bo hq; 'api tieng' liet ke tieng dong, tieng nen)
  cue v1.. (doi chieu moi Q() voi moc tieng, bao het loi mot lan)
  loi v1.. (quet khung nem loi; xuat, giao tu chay truoc khi render) | ram v1 t0,t1 (do RAM)
  (le: xuat v1.. | goi kb.json)
Bien moi truong: HQ_OUT (thu muc goi giao, mac dinh ./output), HQ_SO (so video da lam, de chong trung),
HQ_TIENG_DONG (thu muc .wav tuy chon)."""
import array, contextlib, difflib, io, json, os, re, subprocess, sys, glob, shutil, shlex, unicodedata
from pathlib import Path
L = Path(__file__).resolve().parent; SC = L.parent / "scripts"
OUT = Path(os.environ.get("HQ_OUT") or "output").resolve()
HOME = Path(os.environ.get("STUDIO_HOME") or Path.home() / "studio")
ENV = next((f for f in (HOME / "chibi25d.env", HOME / "studio.env") if f.exists()), None)
def run(*a, **k): return subprocess.run([str(x) for x in a], check=True, **k)
def node(v, mode, arg=None, **k): return run("node", L / "render.js", v, mode, *([arg] if arg else []), **k)
PY_ = sys.executable

CAM_MO_DAU = ["ở thị trấn này"]  # mo dau da nham (quy dinh du an); kb.json "cam_mo_dau" them cum khac

def chuan(x):
    """chuoi de so trung: NFC, chu thuong, bo dau cau va '|' ngat dong tieu de"""
    return " ".join(re.sub(r"[^\w]+", " ", unicodedata.normalize("NFC", x).lower()).split())

def nguon_cua(d):
    n = d.get("nguon") or []
    return [n] if isinstance(n, str) else list(n)

def kiem_nguon(d):
    """moi video phai khai ro: truyen hu cau ("hu_cau": true) hoac co link nguon da doi chieu ("nguon")"""
    n = nguon_cua(d)
    if d.get("hu_cau") is True and not n: return []
    if not n: return ['THIEU-NGUON: khai "nguon": [link da mo va doi chieu], hoac "hu_cau": true neu la truyen bia hoan toan']
    loi = [f"NGUON-KHONG-PHAI-LINK: {x}" for x in n if not re.match(r"https?://\S+\.\S+", str(x))]
    return loi + [f"NGUON-WIKIPEDIA: {x}" for x in n if "wikipedia.org" in str(x).lower()]

def kiem_thoai(d, all_):
    """truyen hu cau can thoai. Video co nguon thi khong bat buoc; moi cau trong “ ” phai khai link trong "trich": {"cau trich": "url thuoc nguon"}"""
    cau = [x.strip() for x in re.findall(r"“([^”]+)”", all_)]
    if d.get("hu_cau") is True or not nguon_cua(d): return [] if cau else ["THIEU-THOAI: can it nhat 1 cau thoai trong ngoac “ ”"]
    trich = {chuan(k): v for k, v in (d.get("trich") or {}).items()}
    return [f'TRICH-THIEU-NGUON: “{c}” khai trong kb.json "trich" kem link thuoc "nguon", hoac bo ngoac kep va noi bang loi ke' for c in cau if trich.get(chuan(c)) not in nguon_cua(d)]

def kiem_vai(d):
    """phim thoai nhieu vai: kb.json "vai": {"me": ["Ngọc Linh", 1.06]}, "thoai": ["me", ...] moi canh mot vai"""
    vai, th = d.get("vai"), d.get("thoai")
    if vai is None and th is None: return []
    if not (isinstance(vai, dict) and isinstance(th, list)): return ['VAI: khai ca "vai": {ten: [giong, toc do]} va "thoai": [ten vai tung canh]']
    loi = [f'VAI-SAI {k}: can ["ten giong", toc do 0.85..1.15]' for k, v in vai.items() if not (isinstance(v, list) and len(v) == 2 and isinstance(v[0], str) and isinstance(v[1], (int, float)) and 0.85 <= v[1] <= 1.15)]
    if len(th) != len(d["lines"]): loi.append(f"THOAI: {len(th)} vai cho {len(d['lines'])} canh")
    la = sorted({str(x) for x in th if x not in vai})
    if la: loi.append(f"THOAI-LA-VAI: {', '.join(la)} chua khai trong \"vai\"")
    return loi

def kiem_cot(d, lines):
    """cot truyen giu nguoi xem: kb.json "cot": {"mat": thu nhan vat co the mat, "hoi": dieu khan gia cho tra loi,
    "lat": canh co cu lat giua video (3..5; video dai: theo so canh), "dap": canh tra loi (ap chot hoac cuoi)}. "cot": false chi de dung lai du an cu."""
    c = d.get("cot")
    if c is False: return []
    if not isinstance(c, dict): return ['THIEU-COT: khai "cot": {"mat", "hoi", "lat", "dap"} (references/hq.md, muc Cot truyen)']
    loi = [f"COT-THIEU-{x.upper()}" for x in ("mat", "hoi") if not str(c.get(x) or "").strip()]
    # khong khai muc_tieu: 3..5 nhu cu; video dai: theo so canh (8 canh cung ra 3..5)
    lo, hi = (3, 5) if d.get("muc_tieu", 60) == 60 else (len(lines) * 3 // 8, (len(lines) * 5 + 7) // 8)
    if c.get("lat") not in range(lo, hi + 1): loi.append(f"COT-LAT: cu lat giua phai o canh {lo} den {hi}")
    if not (isinstance(c.get("dap"), int) and c["dap"] >= len(lines) - 1): loi.append("COT-DAP: loi giai giu toi canh ap chot hoac canh cuoi")
    return loi

def kiem_kich_ban(k, d):
    loi, canh = [], []
    if not 0 <= d.get("duoi", 0) <= 3: loi.append("DUOI: kb.json 'duoi' trong khoang 0..3 giay")
    lines = d["lines"]; all_ = " ".join(lines); n = len(all_.split())
    muc = d.get("muc_tieu", 60); lang = d.get("lang") or {}
    if not 60 <= muc <= 120: loi.append("MUC-TIEU: kb.json 'muc_tieu' trong khoang 60..120 giay")
    sai = [f"{c}: {s}" for c, s in lang.items() if not (c.isdigit() and 1 <= int(c) <= len(lines) and 0 < s <= 8)]
    if sai: loi.append(f"LANG: khoa la so canh 1..{len(lines)}, giay trong khoang 0..8 ({'; '.join(sai)})")
    noi = muc - (0 if sai else sum(lang.values()))  # giay danh cho loi doc
    it, nhieu = round(195 * noi / 60), round(245 * noi / 60)
    sent = [s.strip() for s in re.split(r"(?<=[.!?…])[”\"]?\s+", all_) if s.strip()]
    if not it <= n <= nhieu: loi.append(f"DO-DAI {n} tieng (can {it}..{nhieu} cho ~{muc} s" + (f", trong do {muc - noi:g} s khong loi" if lang else "") + ", toc do 0.87)")
    loi += kiem_vai(d)
    thoai = bool(d.get("thoai"))  # moi canh la loi nhan vat
    if muc == 60 and len(lines) != 8 and not thoai: canh.append(f"SO-CANH {len(lines)} (chuan 8)")
    if len(sent[0].split()) > (16 if d.get("cot") is False else 11): loi.append(f"MO-DAU cau dau {len(sent[0].split())} tieng (<=11, doc het trong khoang 3 giay): neu ngay thu sap mat hoac su viec la")
    loi += kiem_cot(d, lines)
    for s in sent:
        if len(s.split()) > 30: loi.append(f"CAU-DAI ({len(s.split())} tieng): {s[:50]}")
    if re.search(r"\bbạn\b[^“”]*\?", re.sub(r"“[^”]*”", "", all_), re.I): loi.append("HOI-NGUOI-XEM trong loi ke")
    if not (thoai and d.get("hu_cau") is True): loi += kiem_thoai(d, all_)
    nua_sau = " ".join(lines[len(lines) // 2:]).lower()
    if not re.search(r"ai dè|thì ra|hóa ra|nhưng|đâu có|ai ngờ|đúng là", nua_sau): loi.append("THIEU-CU-LAT o nua sau")
    if not re.search(r"rầm|cộc|bíp|rồ|kẹt|tách|ào|phì|lạch|rung|tối|ướt|lạnh|thơm|nóng", all_.lower()): canh.append("IT-GIAC-QUAN: them tieng/mui/nhiet cu the")
    mo = chuan(lines[0])
    for c in CAM_MO_DAU + list(d.get("cam_mo_dau") or []):
        if mo.startswith(chuan(c)): loi.append(f"MO-DAU-CAM: khong mo dau bang '{c}'")
    loi += kiem_nguon(d)
    if len(d.get("o") or []) < 2: canh.append('THIEU-CANH-O: khai "o": [2 canh gay sung sot] truoc khi viet vN.js (hq.md muc Canh "o")')
    nhac = d.get("nhac")
    if nhac not in (None, "", "khong", "tu-tao"):
        dm = json.loads((L / "nhac-nen.json").read_text(encoding="utf-8"))["bai"]
        if nhac not in dm: loi.append(f"NHAC: khong co bai '{nhac}' (python3 nhac_ngoai.py ds)")
    so = os.environ.get("HQ_SO")
    if so and Path(so).exists():  # trung y tuong cu
        old = Path(so).read_text(encoding="utf-8")
        t = chuan(d["title"])
        if d["slug"].lower() in old.lower() or any(f" {t} " in f" {chuan(dong_)} " for dong_ in old.splitlines()): loi.append(f"TRUNG-Y-TUONG voi {so}")
    for x in loi: print(f"[LOI] {k} {x}")
    for x in canh: print(f"[CANH BAO] {k} {x}")
    if not loi: print(f"{k} kich ban OK: {n} tieng")
    return not loi

def giong_canh(d, i):
    """giong rieng cua canh i (dem tu 0) khi kb.json khai vai va thoai"""
    if not d.get("thoai"): return {}
    ten = d["thoai"][i]; g, s = d["vai"][ten]
    return {"vai": ten, "voice": g, "speed": s}

def kich_ban(f):
    V = json.loads(Path(f).read_text()); ok = True
    for k, d in V.items():
        if not kiem_kich_ban(k, d): ok = False; continue
        Path(k).mkdir(exist_ok=True)
        ht = d.get("hien_thi") or {}
        def sub(x):
            for a, b in ht.items(): x = re.sub(re.escape(a), lambda m: b[0].upper() + b[1:] if m.group(0)[0].isupper() else b, x, flags=re.I)
            return x
        json.dump({"title": d["title"], "slug": d["slug"], "music": d.get("music", "vui"), "voice": d.get("voice", "Hải Đăng"), **({"nhac": d["nhac"]} if d.get("nhac") else {}), "speed": d.get("speed", 0.87), **({"duoi": d["duoi"]} if d.get("duoi") else {}), **({"lang": {f"s{int(c):02d}": s for c, s in d["lang"].items()}} if d.get("lang") else {}),
            "scenes": [{"id": f"s{i+1:02d}", "narration": x, **({"subtitle": sub(x)} if sub(x) != x else {}), "on_screen": {}, "claims": [], "pause_before": (d.get("nghi") or {}).get(str(i + 1), 0 if i == 0 else 0.35), **giong_canh(d, i)} for i, x in enumerate(d["lines"])]},
            open(f"{k}/scenes.json", "w"), ensure_ascii=False, indent=1)
    sys.exit(0 if ok else 1)

def keo_duoi(v):
    """chay ngay sau tts.py (moi lan ghi timeline.json moi): "lang" chen giay khong loi sau loi cua canh,
    "duoi" giu hinh them sau loi cuoi"""
    d = json.loads(Path(f"{v}/scenes.json").read_text()); lang, duoi = d.get("lang") or {}, d.get("duoi", 0)
    if not (lang or duoi): return
    f = Path(f"{v}/timeline.json"); t = json.loads(f.read_text()); don = 0.0
    for c in t["scenes"]:
        them = lang.get(c["id"], 0)
        c["start"] = round(c["start"] + don, 3)
        if c["visual_start"]: c["visual_start"] = c["start"]
        c["visual_duration"] = round(c["visual_duration"] + them, 3); don += them
    t["total"] = round(t["total"] + don + duoi, 3); c["visual_duration"] = round(c["visual_duration"] + duoi, 3)
    f.write_text(json.dumps(t, ensure_ascii=False, indent=2))

def bien_do(mau, nhip=1470):
    """do mo mieng 0..1 moi 1/30 giay tu mau am 16 bit 44100 Hz"""
    r = [(sum(x * x for x in mau[i:i + nhip]) / len(mau[i:i + nhip])) ** .5 for i in range(0, len(mau), nhip)]
    if not r: return []
    dinh = sorted(r)[int(len(r) * .92)] or 1
    return [round(min(1.0, max(0.0, (x / dinh - .08) * 1.1)), 2) for x in r]

def ghi_mieng(v):
    """mieng.json: moi canh mot day do mo mieng, lay tu file giong dang dung"""
    f = Path(f"{v}/scenes.json")
    if not (f.exists() and any(c.get("vai") for c in json.loads(f.read_text()).get("scenes", []))): return
    ra = []
    for s in json.loads(Path(f"{v}/timeline.json").read_text())["scenes"]:
        tho = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{v}/{s['audio']}", "-ac", "1", "-ar", "44100", "-f", "s16le", "-"], check=True, capture_output=True).stdout
        ra.append(bien_do(array.array("h", tho)))
    Path(f"{v}/mieng.json").write_text(json.dumps(ra))

def giong(vs):
    for v in vs:
        run(PY_, SC / "tts.py", f"{v}/scenes.json", v, stdout=subprocess.DEVNULL)
        keo_duoi(v)
        ghi_mieng(v)
        run(PY_, SC / "moc_tu.py", v, stdout=subprocess.DEVNULL)
        print(v, "giong", json.load(open(f"{v}/timeline.json"))["total"], "s")

def may_nghe():
    """ham chep loi (wav -> chu), hoac None neu may chua co faster-whisper hay mo hinh"""
    mh = next((m for m in (HOME / ".tools/whisper/medium", HOME / ".tools/whisper/small") if (m / "model.bin").exists()), None)
    try: import numpy as np, soundfile as sf; from scipy.signal import resample_poly; from faster_whisper import WhisperModel
    except ImportError: return None
    if not mh: return None
    w = WhisperModel(str(mh), device="cpu", compute_type="int8")
    def nghe(f):  # dua mang so vao thang: PyAV ban moi lam decode_audio loi metadata_errors
        x, sr = sf.read(f, dtype="float32")
        x = resample_poly(x if x.ndim == 1 else x.mean(1), 16000, sr).astype(np.float32)
        return " ".join(y.text.strip() for y in w.transcribe(x, language="vi", beam_size=5, condition_on_previous_text=False)[0])
    return nghe

THIEU_NGHE = "Chua co faster-whisper hoac mo hinh (bash SKILL/scripts/setup.sh --nghe)"

def so_tieng(loi, nghe):
    """(ti le tieng nghe dung theo thu tu, cac cho lech 'doc>nghe'); tieng thua hoac lap cung tru diem"""
    a = gon_so(chuan(loi).split())
    b = gon_so(doc_cac_so(chuan(re.sub(r"(?<!\d)\d{1,3}(?:[.,\u00a0 ]\d{3})+(?!\d)", lambda m: re.sub(r"\D", "", m[0]), nghe)).split(), " ".join(a)))
    m = difflib.SequenceMatcher(None, a, b, autojunk=False)
    lech = [f"{' '.join(a[i1:i2]) or '(thua)'}>{' '.join(b[j1:j2]) or '(mat)'}" for t, i1, i2, j1, j2 in m.get_opcodes() if t != "equal"]
    return sum(x.size for x in m.get_matching_blocks()) / max(1, len(a), len(b)), lech

CHU_SO = "không một hai ba bốn năm sáu bảy tám chín".split()

def _ba_so(n, day_du):
    """doc 0..999; day_du: nhom sau nghin/trieu nen doc ca hang tram"""
    t, c, d = n // 100, n // 10 % 10, n % 10; ra = [CHU_SO[t], "trăm"] if t or day_du else []
    if c > 1: ra += [CHU_SO[c], "mươi"]
    elif c == 1: ra.append("mười")
    elif d and ra: ra.append("linh")
    if d: ra.append("mốt" if d == 1 and c > 1 else "lăm" if d == 5 and c else CHU_SO[d])
    return ra

def doc_so(n):
    """doc so nguyen 0..999999999"""
    if not n: return ["không"]
    ra = []
    for he, ten in ((10**6, "triệu"), (1000, "nghìn"), (1, "")):
        nhom = n // he % 1000
        if nhom: ra += _ba_so(nhom, bool(ra)) + ([ten] if ten else [])
    return ra

def gon_so(ds):
    """hai cach doc cung mot so thanh mot (ap cho ca loi va ban nghe)"""
    return [{"ngàn": "nghìn", "lẻ": "linh", "tư": "bốn"}.get(x, x) for x in ds]

def doc_cac_so(ds, loi):
    """may nghe hay viet so bang chu so: doi ra chu; nam doc tung chu so neu loi viet vay"""
    ra = []
    for x in ds:
        if not (x.isascii() and x.isdigit() and len(x) <= 9): ra.append(x); continue
        tung = [CHU_SO[int(c)] for c in x]
        ra += tung if len(x) > 1 and f" {' '.join(tung)} " in f" {loi} " else doc_so(int(x))
    return ra

def thu_giong(v, ids, n=5, nghe=None):
    """moi lan doc ra mot ban khac: doc n ban cho tung canh; co may nghe thi tra ve {canh: (diem, k)} ban ro nhat"""
    d = json.loads(Path(f"{v}/scenes.json").read_text()); sc = {s["id"]: s for s in d["scenes"]}; ra = Path(v) / "thu-giong"
    la = [i for i in ids.split(",") if i not in sc]
    if la: sys.exit(f"[LOI] {v} khong co canh {', '.join(la)}")  # kiem truoc khi xoa ban thu cu
    ds = [dict(sc[i], id=f"{i}_{k}") for i in ids.split(",") for k in range(n)]
    shutil.rmtree(ra, ignore_errors=True); ra.mkdir()
    (ra / "scenes.json").write_text(json.dumps(dict(d, scenes=ds), ensure_ascii=False))
    run(PY_, SC / "tts.py", ra / "scenes.json", ra, stdout=subprocess.DEVNULL)
    nghe = nghe or may_nghe()
    if not nghe: print(f"{THIEU_NGHE}: nghe {ra}/audio/*.wav roi 'chon-giong'"); return {}
    tot = {}
    for s in ds:
        chu = nghe(ra / "audio" / f"{s['id']}.wav"); diem, _ = so_tieng(s["narration"], chu)
        sid, k = s["id"].rsplit("_", 1)
        if diem > tot.get(sid, (-1, 0))[0]: tot[sid] = (diem, k)
        print(s["id"], f"{diem:.2f}", chu, flush=True)
    return tot

def nghe_lai(vs, sua=False, n=4, nguong=0.85):
    """moi canh mot dong chi khi nghe lech; --sua doc lai canh duoi nguong, chi thay khi ban moi ro hon"""
    nghe = may_nghe()
    if not nghe: sys.exit(f"[LOI] {THIEU_NGHE}")
    for v in vs:
        d = json.loads(Path(f"{v}/scenes.json").read_text()); diem, yeu = {}, []
        for s in d["scenes"]:
            diem[s["id"]], lech = so_tieng(s["narration"], nghe(f"{v}/audio/{s['id']}.wav"))
            if lech: print(v, s["id"], f"{diem[s['id']]:.2f}", "; ".join(lech), flush=True)
            if diem[s["id"]] < nguong: yeu.append(s["id"])
        print(v, "nghe:", f"{len(yeu)} canh duoi {nguong}" if yeu else f"moi canh tu {nguong} tro len")
        if sua and yeu:
            with contextlib.redirect_stdout(io.StringIO()): tot = thu_giong(v, ",".join(yeu), n, nghe)
            for sid, (moi, k) in tot.items():
                if moi > diem[sid]: chon_giong(v, sid, k); print(v, sid, f"{diem[sid]:.2f} -> {moi:.2f}")
                else: print(v, sid, f"giu ban cu ({diem[sid]:.2f}), {n} ban doc lai khong ro hon: doi chu trong kb.json neu cau quan trong")

def chon_giong(v, sid, k):
    shutil.copyfile(f"{v}/thu-giong/audio/{sid}_{k}.wav", f"{v}/audio/{sid}.wav")
    # mang theo van tay cua ban thu: thieu buoc nay thi sau khi sua loi, 'giong' chay lai se doc de len ban da chon
    f = Path(f"{v}/audio/van-tay.json"); vt = json.loads(f.read_text()) if f.exists() else {}
    vt[sid] = json.loads(Path(f"{v}/thu-giong/audio/van-tay.json").read_text())[f"{sid}_{k}"]
    f.write_text(json.dumps(vt, ensure_ascii=False, indent=1, sort_keys=True))
    run(PY_, SC / "tts.py", f"{v}/scenes.json", v, "--retime", stdout=subprocess.DEVNULL); keo_duoi(v); ghi_mieng(v)
    run(PY_, SC / "moc_tu.py", v, stdout=subprocess.DEVNULL)
    print(v, sid, "dung ban", k, "- tong", json.load(open(f"{v}/timeline.json"))["total"], "s")

def run_kiem(mp4, tl):
    return subprocess.run([PY_, str(SC / "check_output.py"), str(tl), str(mp4), "--chuan-am"]).returncode == 0

def lang_im(mp4, lau=1.5):
    """cac doan gan nhu im (duoi -35 dB) tu `lau` giay: nguoi xem de luot di"""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(mp4), "-vn", "-af", f"silencedetect=noise=-35dB:d={lau}", "-f", "null", "-"], capture_output=True, text=True).stderr
    return [(float(a), float(b)) for a, b in zip(re.findall(r"silence_start: ([\d.]+)", r), re.findall(r"silence_end: ([\d.]+)", r))]

def nen_giao(f, tl, nguong=60e6):
    """hat mua lam tep crf 16 rat nang (58 s ra khoang 230 MB): tep giao lon hon nguong thi ma hoa lai;
    ban nen phai qua check_output.py moi thay ban goc"""
    if f.stat().st_size <= nguong: return
    tam = f.with_suffix(".nen.mp4")
    run("ffmpeg", "-v", "error", "-y", "-i", f, "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-tune", "animation", "-maxrate", "12M", "-bufsize", "24M", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-c:a", "copy", "-movflags", "+faststart", tam)
    if run_kiem(tam, tl): tam.replace(f)
    else: tam.unlink(); print(f"[CANH BAO] ban nen khong dat check_output.py, giu tep goc {f.stat().st_size / 1e6:.0f} MB: {f}")

def chup(v, ts):
    node(v, "kiem"); shutil.rmtree(f"{v}/stills", ignore_errors=True); node(v, "stills", ts)
    return sorted(glob.glob(f"{v}/stills/*.jpg"), key=lambda f: float(Path(f).stem[1:]))

def ghep(fs, ra, cot, w):
    from PIL import Image, ImageDraw
    h = w * 16 // 9; c = min(cot, len(fs))
    S = Image.new("RGB", (w * c, h * ((len(fs) + c - 1) // c)), "white")
    for i, f in enumerate(fs):
        im = Image.open(f).resize((w, h), Image.LANCZOS); d = ImageDraw.Draw(im)
        nhan = f"{Path(f).parts[-3]} {Path(f).stem[1:]}"; d.rectangle((0, 0, 8 + 7 * len(nhan), 20), fill="black"); d.text((4, 4), nhan, fill="white")
        S.paste(im, ((i % c) * w, (i // c) * h))
    S.save(ra, quality=90); print(ra)

def rai_goc(g):
    """[[dau, cuoi], ...] -> [(so goc, giay)]: moi goc mot moc; goc dai hon 10 s (mot cu may) thi khoang 5 s mot moc"""
    ra = []
    for i, (a, b) in enumerate(g):
        n = round((b - a) / 5) if b - a > 10 else 1
        ra += [(i, round(a + (b - a) * (k + 0.6) / n, 2)) for k in range(n)]
    return ra

def moc_goc(v):
    """moc xem cua moi goc quay, de khong phai tu tinh giay"""
    g = json.loads(node(v, "goc", stdout=subprocess.PIPE, text=True).stdout.strip().splitlines()[-1])
    return rai_goc(g)

def goc_lap(fs, nguong=0.33, it_nhat=3):
    """nhom goc trung khung hinh: ti le diem anh gan bang nhau (bo vung phu de) giua hai anh. Nguong do tren 3 video
    2026-12-27: canh tren xuong cung mot goc ra 0,33..0,57, goc khac nhau phan lon duoi 0,3"""
    import numpy as np; from PIL import Image
    A = [np.asarray(Image.open(f).convert("L").resize((108, 192), Image.BOX), float)[:138] for f in fs]
    cha = list(range(len(A)))
    def goc(i):
        while cha[i] != i: i = cha[i]
        return i
    for i in range(len(A)):
        for j in range(i + 1, len(A)):
            if (np.abs(A[i] - A[j]) < 8).mean() >= nguong: cha[goc(j)] = goc(i)
    nhom = {}
    for i in range(len(A)): nhom.setdefault(goc(i), []).append(i + 1)
    return [g for g in nhom.values() if len(g) >= it_nhat]

def xem(v, ts=None):
    moi_goc = not ts
    if moi_goc: moc = moc_goc(v); ts = ",".join(str(t) for _, t in moc)
    fs = chup(v, ts); ghep(fs, f"{v}/xem.jpg", 6, 360)
    if moi_goc:
        dau = [f for i, f in enumerate(fs) if i == 0 or moc[i][0] != moc[i - 1][0]]  # so goc voi goc: moi goc mot khung
        for g in goc_lap(dau): print(f"[CANH BAO] {v} GOC-LAP o {len(g)} goc {','.join(map(str, g))}: doi co canh, huong may hoac noi dat may")

def kiem_cue(v):
    """moi moc tieng viet thang trong vN.js (Q, QE) va vN.canh.json ("s1:tieng#2") doi chieu moc-tu.json: bao het mot lan
    tieng (cum) thieu, lap chua ghi lan. Cach khop giong W_ trong main.js"""
    n = lambda s: re.sub(r"[\W_]", "", unicodedata.normalize("NFC", s.lower()))
    canh = [[n(w["w"]) for w in c["words"]] for c in json.loads(Path(v, "moc-tu.json").read_text(encoding="utf-8"))["scenes"]]
    js, kb = Path(f"{v}.js"), Path(f"{v}.canh.json")
    if not js.exists() and not kb.exists(): sys.exit(f"[LOI] {v}: khong co {js} hay {kb}")
    goi_, loi = [], []
    if js.exists():
        ma = re.sub(r"^\s*//.*$", "", js.read_text(encoding="utf-8"), flags=re.M)
        goi_ += [(x[0], x[1], x[3], x[4]) for x in re.finditer(r"""\bQE?\(\s*(\d+)\s*,\s*(['"`])(.+?)\2\s*(?:,\s*(\d+)\s*)?\)""", ma)]
    def duyet_(o):
        if isinstance(o, str):
            x = re.match(r"s(\d+):(.+?)(?:#(\d+))?>?(?:[+-]\d*\.?\d+)?$", o)
            if x: goi_.append((x[0], x[1], x[2], x[3]))
        else:
            for y in (o.values() if isinstance(o, dict) else o if isinstance(o, list) else ()): duyet_(y)
    if kb.exists(): duyet_(json.loads(kb.read_text(encoding="utf-8")))
    for goc, c, tu, lan in goi_:
        c, k = int(c), [n(x) for x in tu.split(" ")]
        ws = canh[c - 1] if 0 < c <= len(canh) else []
        co = sum(ws[i:i + len(k)] == k for i in range(len(ws)))
        if not co: loi.append(f"THIEU {goc}: canh {c} khong co tieng nay")
        elif lan is None and co > 1: loi.append(f"NHIEU {goc}: {co} lan, ghi them so lan")
        elif lan and int(lan) > co: loi.append(f"LAN {goc}: chi co {co} lan")
    for l in loi: print(v, l)
    return loi

def soat(v):
    try: node(v, "soat")
    except subprocess.CalledProcessError as e:
        if e.returncode != 3: raise

def duyet(vs):
    for v in vs: xem(v); soat(v)

def cham(f, buoc=2.0):
    """goi cho mot nguoi cham, khong can render: loi doc kem giay, anh moi `buoc` giay, mau.md"""
    ra = Path("cham"); shutil.rmtree(ra, ignore_errors=True); ra.mkdir(); md = []
    for v, m in json.loads(Path(f).read_text()).items():
        tl = json.load(open(f"{v}/timeline.json")); md.append(f"## {v}: {m['title'].replace('|', ' ')} ({tl['total']:.0f} s)")
        dau = 0.0
        for line, sc in zip(m["lines"], tl["scenes"]):
            md.append(f"- {dau:.1f}s {line}"); dau += sc["visual_duration"]
        n = int(tl["total"] / buoc)
        fs = chup(v, ",".join(f"{buoc * (i + .5):.2f}" for i in range(n)))
        for i in range(0, len(fs), 15): ghep(fs[i:i + 15], ra / f"{v}-{i // 15 + 1}.jpg", 5, 270)
    (ra / "loi-doc.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    if Path("mau.md").exists(): shutil.copy("mau.md", ra)
    print("GOI CHAM", ra.resolve())

def bia(vs):
    """chi dung lai anh bia va ghep mot tam de xem (khong render video)"""
    from PIL import Image
    ims = []
    for v in vs:
        node(v, "cover"); ims.append(Image.open(f"{v}/cover.jpg").convert("RGB").resize((360, 640), Image.LANCZOS))
    S = Image.new("RGB", (370 * len(ims), 640), "white")
    for i, im in enumerate(ims): S.paste(im, (i * 370, 0))
    S.save("bia.jpg", quality=90); print("bia.jpg (vach cat 3:4 o 1/8 tren va duoi)")

def api(tim):
    """chu ky ham cua bo hq, loc theo ten hoac tep; thay cho viec grep hay doc hq/*.js"""
    if tim == ["tieng"]:
        s = (L / "mix.py").read_text(encoding="utf-8")
        for k in ("SYN", "AMB"):
            d = re.search(rf"^{k} = dict\((.*)\)$", s, re.M).group(1)
            print("sfx:" if k == "SYN" else "amb:", " ".join(x.split("=")[0].strip() for x in d.split(",")))
        return
    mau = re.compile(r"^(?:async )?function (\w+)\s*(\((?:[^()]|\([^()]*\))*\))|^const (\w+) = (\((?:[^()]|\([^()]*\))*\)|\w+) =>|^  (\w+): (\((?:[^()]|\([^()]*\))*\)) =>")
    n = 0
    for p in sorted(L.glob("*.js")):
        if p.name in ("render.js", "soat.js", "main.js", "kiem-dang.js", "xem_kho.js", "xem_vat.js"): continue
        if p.name == "kho-vat.js":  # rut tu nhieu lo nen chu ky lay o bang trong references/kho-vat.md
            for ten, ts, mo in re.findall(r"^\| `(VAT\.\w+)(\(.*?\))` \| (.*) \|$", (L.parent / "references/kho-vat.md").read_text(encoding="utf-8"), re.M):
                if not tim or any(t.lower() in ten.lower() or t == p.name for t in tim):
                    print(f"{p.name}: {ten}{ts}  // {mo}"); n += 1
                    if n >= 80: print("... (con nua: them ten de loc)"); return
            continue
        truoc = ""; chu_p = p.read_text(encoding="utf-8")
        ra_ngoai = None  # tran.js, kho-canh.js boc trong TR, KHO: chi liet ke ten duoc xuat
        boc = {"tran.js": "TR", "kho-canh.js": "KHO"}.get(p.name)
        if boc: ra_ngoai = set(re.search(r"^return \{ (.*) \};$", chu_p, re.M).group(1).split(", "))
        for dong_ in chu_p.splitlines():
            m = mau.match(dong_)
            if m:
                ten = m[1] or m[3] or (f"DT.{m[5]}" if p.name == "dong-tac.js" else m[5]); ts = m[2] or m[4] or m[6]
                if ra_ngoai is not None:
                    if ten not in ra_ngoai: truoc = ""; continue
                    ten = f"{boc}.{ten}"
                if not ten.startswith(("_", "DT._")) and (not tim or any(t.lower() in ten.lower() or t == p.name for t in tim)):
                    chu = f"  // {truoc[:90]}" if truoc else ""
                    print(f"{p.name}: {ten}{ts[:160]}{chu}"); n += 1
                    if n >= 80: print("... (con nua: them ten de loc)"); return
            truoc = dong_[2:].strip() if dong_.startswith("//") else ""
    if not n: print("khong thay ham nao khop:", " ".join(tim))

def xem_lo(vs):
    """mot tam cho ca lo: moi video mot hang gom 0,5 s va 4 goc trai deu"""
    fs = []
    for v in vs:
        m = [t for _, t in moc_goc(v)]; chon = [0.5] + [m[int(i * (len(m) - 1) / 4)] for i in range(1, 5)]
        fs += chup(v, ",".join(map(str, chon)))[:5]
    ghep(fs, "xem-lo.jpg", 5, 270)

def do_dong(mp4):
    """bao doan hinh gan nhu dung yen (bo qua hat mua bang cach thu rat nho)"""
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-vf", "fps=5,scale=27:48:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, 48 * 27).astype(float)
    d = np.abs(np.diff(a[:, :27 * 36], axis=0)).mean(1)  # bo vung phu de
    tinh, s = [], None
    for i, x in enumerate(list(d) + [99]):
        if x < 0.9 and s is None: s = i
        elif x >= 0.9 and s is not None:
            if i - s >= 9: tinh.append(f"{s/5:.1f}-{i/5:.1f}s")
            s = None
    print(f"CHUYEN-DONG trung vi {np.median(d):.2f}; doan dung yen >1.8s: {', '.join(tinh) or 'khong'}")

def dong(vs):
    for v in vs: node(v, "kiem"); node(v, "preview", "4"); do_dong(f"{v}/preview.mp4")

def bu_am(v):
    """so dB nhan vao audio.wav de ve muc -14 LUFS truoc limiter"""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f"{v}/audio.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, check=True).stderr
    return -14 - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])

def ghep_am(v):
    """mot he so khuech dai co dinh roi limiter (khong loudnorm mot luot: am luong se phong xep theo loi), ra khoang -14,5 LUFS"""
    run("ffmpeg", "-v", "error", "-y", "-i", f"{v}/silent.mp4", "-i", f"{v}/audio.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy",
        "-af", f"volume={bu_am(v):.2f}dB,alimiter=limit=0.75:level=false:attack=3:release=60", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", f"{v}/final.mp4")

def thu_nhac(v, ds, giay=25):
    """moi lua chon mot mp3 ngan (doan dau, da co loi doc va tieng dong) de nguoi dung nghe so sanh"""
    f = Path(f"{v}/scenes.json"); goc = f.read_text(encoding="utf-8"); ra = Path(v) / "thu-nhac"
    shutil.rmtree(ra, ignore_errors=True); ra.mkdir()
    node(v, "kiem"); node(v, "audio")
    try:
        for ten in (x.strip() for x in ds.split(",")):
            f.write_text(json.dumps(dict(json.loads(goc), nhac=ten), ensure_ascii=False), encoding="utf-8")
            run(PY_, L / "mix.py", v)
            out = ra / (re.sub(r"[^\w-]+", "_", ten) + ".mp3")
            run("ffmpeg", "-v", "error", "-y", "-i", f"{v}/audio.wav", "-t", giay, "-af", f"volume={bu_am(v):.2f}dB,alimiter=limit=0.75:level=false:attack=3:release=60", "-ar", "48000", "-b:a", "192k", out)
            print(out)
    finally:
        f.write_text(goc, encoding="utf-8")
    run(PY_, L / "mix.py", v)  # tra audio.wav, nhac.json ve lua chon cu

def xuat(vs):
    for v in vs:
        node(v, "loi")
        try: node(v, "soat")
        except subprocess.CalledProcessError as e:
            if e.returncode != 3: print(f"[CANH BAO] {v} khong soat duoc hinh: ma {e.returncode}")
            elif Path(f"{v}.canh.json").exists() and os.environ.get("HQ_BO_SOAT") != "1": sys.exit(f"[DUNG] {v}: tay chuyen dong loi (TAY-GIAT). Sua canh roi chay lai; xem khung hinh thay co chu y thi dat HQ_BO_SOAT=1.")
        node(v, "kiem"); node(v, "audio"); run(PY_, L / "mix.py", v); node(v, "video", os.environ.get("HQ_LUONG") or ("3" if (os.cpu_count() or 2) >= 4 else "2")); node(v, "cover")
        ghep_am(v)
        run(PY_, SC / "check_output.py", f"{v}/timeline.json", f"{v}/final.mp4", "--chuan-am")
        do_dong(f"{v}/final.mp4")

def ghi_cong_nhac(v):
    f = Path(f"{v}/nhac.json")
    return json.loads(f.read_text(encoding="utf-8")).get("ghi_cong") if f.exists() else None

def metadata(m, nhac=None):
    """metadata.md lay tu kb.json; 'tieu_de_dang', 'chu_bia' (tuy chon) thay cho tieu de tren hinh"""
    td = m.get("tieu_de_dang") or " ".join(x.strip() for x in m["title"].split("|") if x.strip())
    tags = m.get("tags", ""); tags = tags if isinstance(tags, str) else " ".join(tags)
    nguon = "".join(f"- {x}\n" for x in nguon_cua(m))
    return (f"# {td}\n\n{m.get('mo_ta','')}\n\n" + (f"{nhac}\n\n" if nhac else "") + f"{tags}\n\nChữ trên ảnh bìa: {m.get('chu_bia') or td}\n"
            "Khi đăng: cân nhắc bật nhãn nội dung do AI tạo (giọng đọc tổng hợp).\n" + (f"\nNguồn:\n{nguon}" if nguon else ""))

def ghi_metadata(md, moi, v):
    """ghi metadata.md; ban da sua tay (khac ban may ghi lan truoc) thi giu o metadata.cu.md, ban may tu ghi thi khong de len ban giu"""
    truoc = v / "metadata.may.md"; cu = md.read_text(encoding="utf-8") if md.exists() else moi
    if cu != moi and not (truoc.exists() and truoc.read_text(encoding="utf-8") == cu): shutil.copyfile(md, md.with_name("metadata.cu.md"))
    for f in (md, truoc): f.write_text(moi, encoding="utf-8")

def goi(f):
    for v, m in json.loads(Path(f).read_text()).items():
        if kiem_nguon(m): sys.exit(f"[LOI] {v} " + "; ".join(kiem_nguon(m)))
    sys.path.insert(0, str(L)); from PIL import Image
    def ts(x): ms = int(round(x * 1000)); return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"
    for v, m in json.loads(Path(f).read_text()).items():
        d = OUT / m["slug"]; d.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(f"{v}/final.mp4", d / f"{m['slug']}_tiktok_9x16.mp4")
        nen_giao(d / f"{m['slug']}_tiktok_9x16.mp4", f"{v}/timeline.json")
        im = Image.open(f"{v}/cover.jpg").convert("RGB"); im.save(d / "thumbnail_9x16.png"); im.crop((0, 240, 1080, 1680)).save(d / "thumbnail_3x4.png")
        srt, i = "", 0
        for sc in json.load(open(f"{v}/moc-tu.json"))["scenes"]:
            w = sc.get("sub") or sc["words"]; cur = []
            for j, x in enumerate(w):
                cur.append(x)
                if re.search(r"[,.;:!?…][\"”]?$", x["w"]) or len(cur) >= 6 or j == len(w) - 1:
                    i += 1; srt += f"{i}\n{ts(cur[0]['s'])} --> {ts(cur[-1]['e'])}\n{' '.join(y['w'] for y in cur)}\n\n"; cur = []
        (d / "phu-de.srt").write_text(srt)
        moi = metadata(m, ghi_cong_nhac(v))
        ghi_metadata(d / "metadata.md", moi, Path(v))
        nguon = nguon_cua(m)
        ks = "Kịch bản do studio viết, nguồn đã đối chiếu: " + "; ".join(nguon) if nguon else "Kịch bản hư cấu do studio viết"
        gc = ghi_cong_nhac(v)
        am = f"tiếng động tạo bằng mã hoặc thư viện của studio.\n\n{gc}" if gc else ("nhạc và tiếng động" if json.loads(Path(f"{v}/scenes.json").read_text()).get("nhac") == "tu-tao" else "tiếng động") + " tạo bằng mã hoặc thư viện của studio."
        (d / "credits.md").write_text(f"{ks}. Hình vẽ bằng mã, giọng VieNeu (giữ watermark âm thanh mặc định), {am}\n", encoding="utf-8")
        src = d / "du-an-nguon"; src.mkdir(exist_ok=True)
        for p in (f"{v}.js", f"{v}.canh.json", f"{v}/scenes.json", f"{v}/moc-tu.json", f"{v}/timeline.json", f):
            if Path(p).exists(): shutil.copy(p, src)
        for a, b in lang_im(d / f"{m['slug']}_tiktok_9x16.mp4"): print(f"[CANH BAO] {v} LANG-IM {a:.1f}..{b:.1f} s: them tieng dong, tieng nen hoac rut 'lang'/'duoi'")
        print("GIAO", m["slug"], json.load(open(f"{v}/timeline.json"))["total"], d / f"{m['slug']}_tiktok_9x16.mp4", d / "thumbnail_9x16.png")

def giao(f):
    """xuat tat ca video trong kb.json roi goi; video loi thi bo qua, cac video con lai van chay"""
    V = json.loads(Path(f).read_text()); xong, loi = {}, []
    for v, m in V.items():
        if kiem_nguon(m): loi.append(v); print(f"[LOI] {v} " + "; ".join(kiem_nguon(m))); continue  # chan truoc khi render
        try: xuat([v]); xong[v] = m
        except subprocess.CalledProcessError as e: loi.append(v); print(f"[LOI] {v} xuat: ma {e.returncode}")
        except SystemExit as e: loi.append(v); print(e)
    tam = Path(f).with_suffix(".xong.json"); tam.write_text(json.dumps(xong, ensure_ascii=False))
    goi(tam)
    print("XONG", 1 if loi else 0, "loi: " + ", ".join(loi) if loi else "")
    if loi: sys.exit(1)

if __name__ == "__main__":
    c, a = (sys.argv[1] if len(sys.argv) > 1 else "bat-dau"), sys.argv[2:]
    if c == "bat-dau": print((L.parent / "references" / "hq.md").read_text()); sys.exit(0)
    if c == "api": api(a); sys.exit(0)
    if ENV and not os.environ.get("HQ_ENV"):  # nap moi truong studio mot lan
        os.environ["HQ_ENV"] = "1"
        os.execvp("bash", ["bash", "-c", f"source {shlex.quote(str(ENV))} && exec python3 " + shlex.join([str(Path(__file__).resolve()), c, *a])])
    if c == "kich-ban": kich_ban(a[0])
    elif c == "giong": giong(a)
    elif c == "thu-giong": thu_giong(a[0], a[1], int(a[2]) if len(a) > 2 else 5)
    elif c == "chon-giong": chon_giong(a[0], a[1], a[2])
    elif c == "soat":
        for v in a: soat(v)
    elif c == "duyet": duyet(a)
    elif c == "cham": cham(a[0])
    elif c == "bia": bia(a)
    elif c == "nghe": nghe_lai([x for x in a if x != "--sua"], "--sua" in a)
    elif c == "xem": xem(a[0], a[1] if len(a) > 1 else None)
    elif c == "thu-nhac": thu_nhac(a[0], a[1])
    elif c == "xem-lo": xem_lo(a)
    elif c == "dong": dong(a)
    elif c == "cue":
        if sum([bool(kiem_cue(v)) for v in a]): sys.exit(1)
        print("cue khong loi")
    elif c == "loi":
        for v in a: node(v, "loi")
    elif c == "ram": node(a[0], "ram", a[1])
    elif c == "xuat": xuat(a)
    elif c == "goi": goi(a[0])
    elif c == "giao": giao(a[0])
    else: sys.exit(__doc__)
