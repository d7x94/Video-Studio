#!/usr/bin/env python3
"""tieu_pham.py - lam video tieu pham hai nhan vat dau to. Can cai kem skill video-studio.

Dung:  python3 tieu_pham.py LENH DU_AN [...]
  moi DU_AN                tao du an moi tu khung mau (khong ghi de)
  loi DU_AN                soat kich ban scenes.json (truoc cong duyet 1)
  giong DU_AN              long tieng (tts.py), chinh cao do theo vai, tinh lai moc, bien do nhep mieng, phu de
  bang DU_AN               soat phim-canh.js ca hai kho, ghi bang-phan-canh.md (y, viec, co canh, may quay)
  khung DU_AN KHO 1,2.5    chup khung (KHO: doc | ngang | ca-hai)
  xem DU_AN [KHO]          ban xem truoc nua do phan giai, co tieng (cong duyet 2)
  dung DU_AN [KHO]         render ban cuoi, tron am, chuan am, check_output.py
  bia DU_AN                anh bia 9:16 va 16:9
  cham DU_AN               cham 7 yeu to bang so do, ghi qa/cham.md va anh chung minh
  giao DU_AN               dong goi output/ bang package.py
Bien moi truong: VIDEO_STUDIO (thu muc skill video-studio), CHU_NGANG=1 (dot phu de vao ca ban ngang).
"""
import hashlib
import json
import math
import os
import re
import shutil
import statistics
import subprocess
import sys
import unicodedata
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
VE = SKILL / "ve"
FPS = 30
TEN = {"doc": "portrait", "ngang": "landscape"}
# noi dung nguoi dung khong muon: ma quy (chi canh bao, "ma" tieng Viet nhieu nghia nen chi bat cum)
MA_QUY = r"ma quỷ|con ma|hồn ma|bóng ma|quỷ|âm hồn|cương thi|trừ tà|yêu quái|vong hồn|oan hồn"
# tu mien Bac lac vao loi thoai mien Nam (canh bao, khong phai loi)
LAC_NAM = {"bố": "ba", "mẹ": "má", "lợn": "heo", "bát": "chén", "thìa": "muỗng", "quả trứng": "hột (trứng)", "không phải": "hổng phải", "thế à": "vậy hả", "nhé": "nghen / nha", "đâu ạ": "đâu", "vâng": "dạ", "ngã": "té", "vứt": "liệng / quăng", "ô tô": "xe hơi"}


def dung(m):
    sys.exit(f"[LOI] {m}")


def tim_vs():
    for p in [os.environ.get("VIDEO_STUDIO"), SKILL.parent / "video-studio", os.environ.get("STUDIO_SKILL")]:
        if p and (Path(p) / "scripts" / "tts.py").exists():
            return Path(p).resolve()
    ds = list(SKILL.parent.parent.glob("*/video-studio/scripts/tts.py"))
    if ds:
        return ds[0].parents[1].resolve()
    dung("khong thay skill video-studio (can cai kem). Dat bien VIDEO_STUDIO=/duong/dan/video-studio")


def moi_truong():
    e = dict(os.environ)
    f = Path(os.environ.get("STUDIO_HOME") or Path.home() / "studio") / "studio.env"
    if not f.exists():
        dung(f"chua co {f}: chay bash $VIDEO_STUDIO/scripts/setup.sh truoc")
    for d in f.read_text(encoding="utf-8").splitlines():
        m = re.match(r'export (\w+)="?([^"]*)"?$', d.strip())
        if m:
            e[m[1]] = m[2].replace("$PATH", e.get("PATH", ""))
    e["VIDEO_STUDIO"] = str(tim_vs())
    return e


def chay(*a, **k):
    r = subprocess.run([str(x) for x in a], env=moi_truong(), **k)
    if r.returncode:
        if k.get("capture_output"):
            print((r.stderr or r.stdout or "")[-3000:], file=sys.stderr)
        dung(f"lenh that bai (ma {r.returncode}): {' '.join(str(x) for x in a[:4])}")
    return r


def doc(p):
    try:
        return json.loads(Path(p).read_text(encoding="utf-8"))
    except FileNotFoundError:
        dung(f"thieu {p}")
    except ValueError as e:
        dung(f"{p}: JSON hong, {e}")


def ghi(p, x):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    Path(p).write_text(json.dumps(x, ensure_ascii=False, indent=1), encoding="utf-8")


def node(da, kho, che, arg=None, **k):
    return chay("node", VE / "render.js", da, kho, che, *([arg] if arg else []), **k)


def tieng_viet(s):
    return [w for w in s.split() if re.search(r"\w", w)]


# ---------- kich ban ----------
def soat_loi(da):
    K = doc(da / "scenes.json")
    loi, cb = [], []
    vai = K.get("vai") or {}
    ds = K.get("scenes") or []
    if not ds:
        dung("scenes.json khong co cau nao")
    ids = [s.get("id") for s in ds]
    if len(set(ids)) != len(ids):
        loi.append("trung id cau")
    for s in ds:
        i, v, w = s.get("id"), s.get("vai"), tieng_viet(s.get("narration", ""))
        if not re.fullmatch(r"[a-z0-9-]+", i or ""):
            loi.append(f"id sai: {i}")
        if v not in vai:
            loi.append(f"{i}: vai '{v}' chua khai trong muc \"vai\"")
        elif not vai[v].get("giong") or not re.fullmatch(r"#[0-9a-fA-F]{6}", vai[v].get("mau", "")):
            loi.append(f"vai {v}: thieu giong hoac mau phu de (#rrggbb)")
        if not w:
            loi.append(f"{i}: khong co loi")
        if len(w) > 16:
            loi.append(f"{i}: {len(w)} tieng; thoai hai toi da 16, tach cau hoac cho nguoi khac chen vao")
        if not s.get("mat"):
            cb.append(f"{i}: chua khai \"mat\" (bieu cam nguoi noi)")
        if not s.get("phan_ung"):
            cb.append(f"{i}: chua ai phan ung (\"phan_ung\")")
        if s.get("cum") and not all(tieng_viet(c) for c in s["cum"]):
            loi.append(f"{i}: \"cum\" co cum rong")
        elif s.get("cum") and tieng_viet(" ".join(s["cum"])) != tieng_viet(s.get("subtitle") or s["narration"]):
            loi.append(f"{i}: \"cum\" khong ghep lai dung loi")
        if re.search(r"\d", s.get("narration", "")):
            cb.append(f"{i}: co chu so trong loi doc; viet thanh chu, dang so de o \"subtitle\"")
        if K.get("vung", "nam") == "nam":
            for a, b in LAC_NAM.items():
                if re.search(rf"(?<!\w){a}(?!\w)", s.get("narration", "").lower()):
                    cb.append(f"{i}: \"{a}\" la tieng mien Bac; mien Nam noi \"{b}\"")
        if unicodedata.normalize("NFC", json.dumps(s, ensure_ascii=False)) != json.dumps(s, ensure_ascii=False):
            loi.append(f"{i}: chu chua o dang NFC")
    tat = " ".join(s.get("narration", "") for s in ds)
    if m := re.search(MA_QUY, tat.lower()):
        cb.append(f"noi dung ma quy (\"{m[0]}\"): mac dinh skill nay tranh, chi giu khi nguoi dung yeu cau")
    if len(tieng_viet(ds[0].get("narration", ""))) > 12:
        loi.append("cau dau qua 12 tieng: vao thang viec dang xay ra")
    L = K.get("lat") or []
    if len(L) < 2:
        loi.append(f"can it nhat 2 cu lat trong muc \"lat\", dang co {len(L)}")
    for x in L:
        for q in ("vat", "cai", "tra"):
            if not x.get(q):
                loi.append(f"cu lat thieu \"{q}\": vat dung lai la gi, cai o dau, tra o dau")
    n = len(tieng_viet(tat))
    nghi = sum(float(s.get("nghi", .35)) for s in ds) + float(K.get("duoi", 1))
    print(f"{len(ds)} cau, {n} tieng, {len({s.get('vai') for s in ds})} vai noi; uoc {n / 3.4 + nghi:.0f} giay (3,4 tieng/giay cong {nghi:.1f} giay nghi)")
    for x in cb:
        print("[CANH BAO]", x)
    for x in loi:
        print("[LOI]", x)
    if loi:
        sys.exit(1)
    print("Kich ban qua may soat. Van phai doc thanh tieng va dua nguoi dung duyet (cong 1).")


# ---------- giong ----------
def lam_giong(da):
    import numpy as np
    import soundfile as sf
    vs = tim_vs()
    f = da / "scenes.json"
    K = doc(f)
    # ban cho tts.py ghi rieng, khong dien vao scenes.json: dien vao thi lan sau doi toc_do cua vai khong con tac dung
    # moi vai mot giong; pause_before chi de tts.py nhan, moc that tinh lai ben duoi
    for s in K["scenes"]:
        v = K["vai"][s["vai"]]
        s["voice"] = v["giong"]
        s["speed"] = float(s.get("speed", v.get("toc_do", 1.0)))
        s["pause_before"] = round(min(1.5, float(s.get("nghi", .35))), 3)
    K["voice"] = K["scenes"][0]["voice"]
    f = da / "audio" / "kich-ban-giong.json"
    ghi(f, K)
    if (da / "khoa-kich-ban.json").exists():
        chay(sys.executable, vs / "scripts/khoa_kich_ban.py", "kiem", da)
    else:
        print("[CANH BAO] kich ban chua khoa (khoa_kich_ban.py khoa) : chi nen long tieng sau cong duyet 1")
    chay(sys.executable, vs / "scripts/tts.py", f, da)
    TL = doc(da / "timeline.json")
    sr0 = 48000
    t, bien = 0.0, {}
    for i, (s, c) in enumerate(zip(K["scenes"], TL["scenes"])):
        v = K["vai"][s["vai"]]
        ban_cung = float(v.get("cao_do", 0)) + (float(v.get("het_cao", .8)) if s.get("het") else 0)
        src, dst = da / "audio" / f"{s['id']}.wav", da / "audio" / "xl" / f"{s['id']}.wav"
        dst.parent.mkdir(exist_ok=True)
        r = 2 ** (ban_cung / 12)
        loc = [f"rubberband=pitch={r:.5f}:formant={'preserved' if abs(ban_cung) < 2 else 'shifted'}"] if abs(ban_cung) > .05 else []
        if s.get("het"):  # het: nen manh, them tieng gat o 2,8 kHz, om nhe, vang phong ngan
            loc += ["acompressor=threshold=-26dB:ratio=6:attack=3:release=60:makeup=4", "equalizer=f=2800:t=q:w=1:g=3", "volume=1.6,asoftclip=type=tanh", "aecho=0.9:0.5:38|61:0.12|0.06"]
        chay("ffmpeg", "-v", "error", "-y", "-i", src, "-af", ",".join([f"aresample={sr0}"] + loc), "-ac", "1", "-ar", sr0, dst)
        x, _ = sf.read(dst, dtype="float32")
        goc = sf.info(src)
        n = int(goc.frames / goc.samplerate * sr0)
        x = np.pad(x, (0, max(0, n - len(x))))[:n]
        rms = np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)) + 1e-9
        x = x * (10 ** (-20 / 20) * 10 ** (float(v.get("muc", 0)) / 20) * (1.35 if s.get("het") else 1)) / rms
        sf.write(dst, np.clip(x, -1, 1), sr0)
        t += float(s.get("nghi", .35 if i else .4))
        c.update(start=round(t, 3), pause_before=float(s.get("nghi", .35 if i else .4)))
        t += c["duration"]
        h = sr0 // FPS
        e = np.array([np.sqrt(np.mean(x[j:j + h] ** 2)) for j in range(0, len(x), h)])
        bien[s["id"]] = [round(float(q), 3) for q in np.clip((e / (np.percentile(e, 95) + 1e-9)), 0, 1) ** .8]
    TL["total"] = round(math.ceil((t + float(K.get("duoi", 1))) * FPS) / FPS, 3)
    for i, c in enumerate(TL["scenes"]):
        c["visual_start"] = 0.0 if i == 0 else c["start"]
        c["visual_duration"] = round((TL["scenes"][i + 1]["start"] if i + 1 < len(TL["scenes"]) else TL["total"]) - c["visual_start"], 3)
    ghi(da / "timeline.json", TL)
    ghi(da / "bien-am.json", bien)
    chay(sys.executable, vs / "scripts/moc_tu.py", da, stdout=subprocess.DEVNULL)
    phu_de(da, K, TL)
    print(f"Tong {TL['total']} giay. Giong: " + ", ".join(dict.fromkeys(f"{s['vai']}={s['voice']}" for s in K["scenes"])))


def cat_cum(w):
    """w: [{w,s,e}] -> cum 2 den 5 tieng, ngat o dau cau"""
    ra, cur = [], []
    for x in w:
        cur.append(x)
        if re.search(r"[,.;:!?…][\"”]?$", x["w"]):
            ra.append(cur)
            cur = []
    if cur:
        ra.append(cur)
    out = []
    for c in ra:
        k = max(1, math.ceil(len(c) / 5))
        b = [round(len(c) * i / k) for i in range(k + 1)]
        out += [c[b[i]:b[i + 1]] for i in range(k)]
    return out


def phu_de(da, K, TL):
    M = {s["id"]: s for s in doc(da / "moc-tu.json")["scenes"]}
    cum, srt = [], []
    for s in K["scenes"]:
        w = M[s["id"]].get("sub") or M[s["id"]]["words"]
        if s.get("cum"):
            nhom, i = [], 0
            for c in s["cum"]:
                n = len(tieng_viet(c))
                nhom.append(w[i:i + n])
                i += n
        else:
            nhom = cat_cum(w)
        for c in nhom:
            cum.append({"id": s["id"], "vai": s["vai"], "s": c[0]["s"], "e": c[-1]["e"], "chu": " ".join(x["w"] for x in c), "het": bool(s.get("het"))})
        g, dai = [], 0
        for c in nhom:  # srt: gop cum den 42 ky tu
            m = sum(len(x["w"]) + 1 for x in c)
            if g and dai + m > 42:
                srt.append(g)
                g, dai = [], 0
            g = g + c
            dai += m
        srt.append(g)
    for i, c in enumerate(cum):
        sau = cum[i + 1]["s"] if i + 1 < len(cum) else TL["total"]
        c["hien"] = round(min(sau - .04, c["e"] + .2), 3)
    ghi(da / "phu-de.json", cum)

    def ts(x):
        ms = int(round(x * 1000))
        return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"
    (da / "phu-de.srt").write_text("".join(f"{i}\n{ts(g[0]['s'])} --> {ts(min(g[-1]['e'] + .25, srt[i][0]['s'] - .01 if i < len(srt) else TL['total']))}\n{' '.join(x['w'] for x in g)}\n\n" for i, g in enumerate(srt, 1)), encoding="utf-8")


# ---------- phan canh ----------
def tom_tat(da, kho):
    return json.loads(node(da, kho, "tomtat", capture_output=True, text=True).stdout)


def lam_bang(da):
    T = {k: tom_tat(da, k) for k in TEN}
    K, c0 = doc(da / "scenes.json"), T["doc"]["canh"]
    loi, cb = [], []
    P = doc(da / "phu-de.json")
    for i, c in enumerate(c0, 1):
        for q, ten in (("y", "y chinh"), ("viec", "hanh dong"), ("co", "co canh")):
            if not c.get(q):
                loi.append(f"canh {i} ({c['t']:.2f}s): thieu {q} ({ten})")
        d, n = c["may"].get("doc"), c["may"].get("ngang")
        if not d or not n:
            loi.append(f"canh {i}: phai khai may quay rieng cho doc va ngang")
        elif d == n:
            loi.append(f"canh {i}: hai kho dung chung mot bo cuc may quay")
        if (len(d or []) > 1 or len(n or []) > 1) and not c.get("vi"):
            loi.append(f"canh {i}: may quay di chuyen nhung khong ghi ly do (may.vi)")
        if i > 1 and c.get("co") == c0[i - 2].get("co") and c.get("boi") == c0[i - 2].get("boi"):
            cb.append(f"canh {i}: cung co canh voi canh truoc ({c['co']})")
        if c["het"] - c["t"] > 6:
            cb.append(f"canh {i}: dai {c['het'] - c['t']:.1f}s")
    if not T["doc"]["lang"]:
        loi.append("chua khai khoang lang truoc cu lat (lang)")
    dem = {}
    for kho, t in T.items():  # dau nhan vat bi phu de de len, hoac nguoi dang noi ra khoi khung
        W, H = (1080, 1920) if kho == "doc" else (1920, 1080)
        for tt, ds in t["dau"]:
            pd = next((p for p in P if p["s"] <= tt < p["hien"]), None)
            if not pd:
                continue
            nguoi = next((x for x in ds if x["id"] == pd["vai"]), None)
            if nguoi and (nguoi["x"] - nguoi["r"] * .6 < 0 or nguoi["x"] + nguoi["r"] * .6 > W or nguoi["y"] - nguoi["r"] * .6 < 0 or nguoi["y"] + nguoi["r"] * .5 > H):
                dem.setdefault((kho, pd["id"]), []).append(tt)
            if kho == "doc" and nguoi and nguoi["y"] + nguoi["r"] * .55 > H * .70:
                cb.append(f"{kho} {tt:.2f}s: phu de de len mieng {pd['vai']}")
    so = {pid: sum(p["s"] <= tt < p["hien"] for p in P if p["id"] == pid for tt, _ in T["doc"]["dau"]) for pid in {p["id"] for p in P}}
    for (kho, pid), ds in dem.items():  # noi tiep qua cu lia hay cat som la co y; ra ngoai qua nua cau moi bao
        if len(ds) > so[pid] / 2:
            cb.append(f"{kho} cau {pid}: nguoi noi ra ngoai khung qua nua cau ({ds[0]:.2f}s den {ds[-1]:.2f}s)")
    b = [f"# Bảng phân cảnh: {K.get('title', da.name)}", "", f"Tổng {T['doc']['total']} giây, {len(c0)} cảnh. Sinh bằng `tieu_pham.py bang`, sửa ở `phim-canh.js`.", "", "| # | Giây | Dài | Cỡ | Ý | Hành động | Máy quay | Tông |", "|---|---|---|---|---|---|---|---|"]
    for i, c in enumerate(c0, 1):
        b.append(f"| {i} | {c['t']:.2f} | {c['het'] - c['t']:.2f} | {c.get('co')} | {c.get('y')} | {c.get('viec')} | {c.get('vi') or 'đứng yên'} | {', '.join(c['tong'])} |")
    b += ["", "| Cú lật | Đạo cụ | Cài (giây) | Trả (giây) |", "|---|---|---|---|"] + [f"| {i} | {x['vat']} | {x['cai']:.2f} | {x['tra']:.2f} |" for i, x in enumerate(T["doc"]["lat"], 1)]
    b += ["", "Khoảng lặng: " + "; ".join(f"{a:.2f} đến {z:.2f}" for a, z in T["doc"]["lang"])]
    (da / "bang-phan-canh.md").write_text("\n".join(b) + "\n", encoding="utf-8")
    for x in dict.fromkeys(cb):
        print("[CANH BAO]", x)
    for x in loi:
        print("[LOI]", x)
    for k in TEN:
        node(da, k, "loi")
    if loi:
        sys.exit(1)
    print("Ghi", da / "bang-phan-canh.md")


# ---------- tron am ----------
def tron(da):
    import numpy as np
    import soundfile as sf
    sys.path[:0] = [str(tim_vs() / "scripts"), str(Path(__file__).parent)]
    import nhac_nen as NN
    import tieng as TG
    T, TL = tom_tat(da, "doc"), doc(da / "timeline.json")
    SR = 48000
    N = int(TL["total"] * SR)
    tt = np.arange(N) / SR

    def dat(buf, x, a, k=1.0):
        i = int(max(0, a) * SR)
        n = min(len(x), N - i)
        if n > 0:
            buf[i:i + n] += x[:n] * k
    giong = np.zeros(N)
    for c in TL["scenes"]:
        dat(giong, sf.read(da / "audio" / "xl" / f"{c['id']}.wav", dtype="float64")[0], c["start"])
    h = SR // 100
    noi = np.array([np.abs(giong[i:i + h]).max() for i in range(0, N, h)]) > .03
    ha = np.interp(np.arange(N), np.arange(len(noi)) * h, np.clip(np.convolve(noi, np.ones(30) / 30, "same") * 1.5, 0, 1))
    cua = np.ones(N)
    for a, z in T["lang"]:  # tat nhac va tieng nen truoc cu lat
        cua *= 1 - np.clip(np.minimum((tt - a) / .06 + 1, (z - tt) / .06 + 1), 0, 1) * ((tt > a - .06) & (tt < z + .06))
    tep = da / "audio" / "nhac.wav"
    if tep.exists():  # nhac nguoi dung cung cap, phai co quyen dung va ghi vao credits.md
        x, sr = sf.read(tep, dtype="float64", always_2d=True)
        if sr != SR:
            dung("audio/nhac.wav phai 48 kHz")
        if not len(x):
            dung("audio/nhac.wav rong")
        nhac = x[np.arange(N) % len(x)][:, [0, min(1, x.shape[1] - 1)]].T  # lap cho du dai, tung kenh rieng
    else:
        nhac, _ = NN.compose(T["nhac"], TL["total"] + 3, int(hashlib.sha256(da.name.encode()).hexdigest()[:6], 16))
        nhac = np.pad(nhac, ((0, 0), (0, max(0, N - nhac.shape[1]))))[:, :N]
    nen = np.zeros(N)
    for a, z, ten, k in T["nen"]:
        dat(nen, TG.NEN[ten](min(z, TL["total"]) - a), a, k)
    dong, mau_tieng = np.zeros(N), []
    for s in T["tieng"]:
        if s["ten"] not in TG.TIENG:
            dung(f"khong co tieng '{s['ten']}'. Co: {', '.join(TG.TIENG)}")
        x = TG.TIENG[s["ten"]]()
        dat(dong, x, s["t"], s["muc"])
        if s.get("hieu") and s["muc"] > 0:  # giu lai de cham do lech tren ban cuoi (tieng co nhieu ngau nhien nen khong tao lai duoc y het)
            mau_tieng.append((s["t"], s["ten"], x[:int(.35 * SR)].astype("float32")))
    np.savez(da / "audio" / "hieu.npz", t=[m[0] for m in mau_tieng], ten=[m[1] for m in mau_tieng], **{f"x{i}": m[2] for i, m in enumerate(mau_tieng)})
    ket = np.clip((TL["total"] - tt) / .25, 0, 1)
    out = np.stack([giong * 1.25 + (nhac[c] * .42 * (1 - .62 * ha) + nen * .5) * cua + dong * .62 * (1 - .3 * ha) for c in (0, 1)], 1) * ket[:, None]
    dinh = np.abs(out).max()
    if not np.isfinite(dinh) or dinh < 1e-3:
        dung("am thanh hong hoac cam")
    if dinh > .97:
        out *= .97 / dinh
    sf.write(da / "audio" / "tron.wav", out.astype("float32"), SR)


def ghep(da, kho, nhap):
    hinh = da / "renders" / f".hinh-{TEN[kho]}{'-xem' if nhap else ''}.mp4"
    ra = da / "renders" / f"{'preview' if nhap else 'final'}_{TEN[kho]}.mp4"
    chay("ffmpeg", "-v", "error", "-y", "-i", hinh, "-i", da / "audio" / "tron.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", ra)
    chay("bash", tim_vs() / "scripts/chuan_am.sh", ra, stdout=subprocess.DEVNULL)
    return ra


def ds_kho(a):
    if a and a not in ("doc", "ngang", "ca-hai"):
        dung("KHO la doc, ngang hoac ca-hai")
    return ["doc", "ngang"] if a in (None, "ca-hai") else [a]


def lam_video(da, kho, nhap):
    lam_bang(da)
    tron(da)
    for k in ds_kho(kho):
        node(da, k, "xem" if nhap else "cuoi")
        ra = ghep(da, k, nhap)
        if nhap:
            print("XEM TRUOC:", ra)
        else:
            chay(sys.executable, tim_vs() / "scripts/check_output.py", da / "timeline.json", ra, "--chuan-am", "--srt", da / "phu-de.srt", "--frames", da / "qa" / f"kiem-{k}")


# ---------- cham ----------
def cham(da):
    import numpy as np
    from PIL import Image, ImageDraw
    K, TL, T = doc(da / "scenes.json"), doc(da / "timeline.json"), tom_tat(da, "doc")
    v = da / "renders" / "final_portrait.mp4"
    if not v.exists():
        dung("chua co renders/final_portrait.mp4: chay dung truoc")
    kq = []

    def them(ten, dat, so):
        kq.append((ten, dat, so))
    L = T["lat"]
    ok = len(L) >= 2 and all(x["cai"] + 1 < x["tra"] for x in L)
    them("1. Tình huống ngược đời, hai cú lật dùng lại đạo cụ đã cài", ok, "; ".join(f"{x['vat']}: cài {x['cai']:.1f}s, trả {x['tra']:.1f}s" for x in L))
    truoc = []
    for s, c in zip(K["scenes"], TL["scenes"]):
        g = [c["start"] - m for m in T["matDoi"].get(s["vai"], []) if 0 <= c["start"] - m <= .6]
        truoc.append(max(g) if g else None)
    co = [x for x in truoc if x is not None]
    pu = sum(bool(s.get("phan_ung")) for s in K["scenes"])
    them("2. Mặt đổi trước lời, người nghe cũng diễn", len(co) >= .7 * len(truoc) and pu >= .7 * len(truoc), f"{len(co)}/{len(truoc)} câu mặt đổi trước lời (trung vị {statistics.median(co or [0]):.2f}s); {pu}/{len(truoc)} câu có người nghe phản ứng")
    tl = json.loads(node(da, "doc", "dau", capture_output=True, text=True).stdout)
    them("3. Nhân vật đọc ngay: đầu 0,45 đến 0,52 chiều cao", all(.45 <= x["dau"] <= .52 for x in tl if x["nguoi"]), "; ".join(f"{x['ten']} {x['dau']:.2f}" for x in tl if x["nguoi"]) + " (thu 120 px: xem ảnh, chấm bằng mắt)")
    vao = TL["scenes"][0]["start"]
    them("4. Vào thẳng hành động, tiếng nói đầu trong 1,5 giây", vao <= 1.5, f"tiếng nói đầu {vao:.2f}s; tiếng động đầu {min([x['t'] for x in T['tieng']] or [99]):.2f}s")
    d = [c["het"] - c["t"] for c in T["canh"]]
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(v), "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    h = 480
    db = 20 * np.log10(np.sqrt(np.mean(x[:len(x) // h * h].reshape(-1, h) ** 2, 1)) + 1e-9)
    lang, i = [], 0
    while i < len(db):
        if db[i] < -38:
            j = i
            while j < len(db) and db[j] < -38:
                j += 1
            if j - i >= 30 and j < len(db) - 60:
                lang.append((i / 100, j / 100))
            i = j
        i += 1
    gan = [any(a - .3 <= y["tra"] and y["tra"] - z <= 3 for a, z in lang) for y in L]
    them("5. Nhịp cắt trung vị 2 đến 3,5 giây, lặng trước cú lật", 2 <= statistics.median(d) <= 3.5 and any(gan), f"{len(d)} cảnh, trung vị {statistics.median(d):.2f}s; đoạn dưới -38 dB: " + (", ".join(f"{a:.2f} đến {z:.2f}" for a, z in lang) or "không có"))
    mau = []
    for c in T["canh"]:
        r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str((c["t"] + c["het"]) / 2), "-i", str(v), "-frames:v", "1", "-vf", "scale=90:160", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
        a = np.frombuffer(r, np.uint8).reshape(-1, 3) / 255
        mau.append((a.max(1).mean(), a[:, 0].mean() - a[:, 2].mean()))
    am = [m[1] for m in mau]
    them("6. Đổi tông ấm lạnh theo cảm xúc, đồ vật Việt Nam có nguồn", max(am) - min(am) >= .12 and (da / "kiem-chung.md").exists(), f"chỉ số ấm (đỏ trừ xanh) {min(am):.2f} đến {max(am):.2f}; sáng {min(m[0] for m in mau):.2f} đến {max(m[0] for m in mau):.2f}; nguồn: kiem-chung.md {'có' if (da / 'kiem-chung.md').exists() else 'THIẾU'}")
    lech, yeu = [], 0
    Z = np.load(da / "audio" / "hieu.npz")
    for i, t0 in enumerate(Z["t"]):  # khop dang song cua chinh tieng do tren ban cuoi, tim trong +-0,25 giay
        m = Z[f"x{i}"].astype(float)
        r = .25
        a = int((t0 - r) * 48000)
        w = np.pad(x, (24000, 48000)).astype(float)[a + 24000:a + 24000 + len(m) + int(2 * r * 48000)]
        n = 1 << (len(w) + len(m)).bit_length()
        c = np.fft.irfft(np.fft.rfft(w, n) * np.conj(np.fft.rfft(m, n)), n)[:len(w) - len(m) + 1]
        nl = np.concatenate([[0], np.cumsum(w ** 2)])
        c = np.abs(c) / np.sqrt((nl[len(m):] - nl[:-len(m)])[:len(c)] * (m ** 2).sum() + 1e-12)
        k = int(c.argmax())
        if c[k] < .3:  # bi loi thoai, nhac lan at: khong du tin de ket luan
            yeu += 1
            continue
        e = np.abs(m)
        lech.append(abs(k / 48000 - r + int(np.argmax(e > .3 * e.max())) / 48000))
    du = len(lech) >= max(3, .5 * len(Z["t"]))
    them("7. Hiệu ứng trùng tiếng động, lệch tối đa 0,1 giây", du and max(lech) <= .1, f"đo được {len(lech)}/{len(Z['t'])} cặp trên bản cuối: lệch trung vị {statistics.median(lech or [9]):.3f}s, lớn nhất {max(lech or [9]):.3f}s; {yeu} cặp bị tiếng khác lấn, không đo được (vẫn chung mốc trong mã)")
    b = [f"# Chấm bản dựng: {K.get('title', da.name)}", "", "| Yếu tố | Kết quả máy đo | Số đo |", "|---|---|---|"] + [f"| {a} | {'ĐẠT' if o else 'CHƯA ĐẠT'} | {s} |" for a, o, s in kq]
    b += ["", "Máy chỉ đo được phần có số. Độ hài, diễn xuất, giọng: người xem chấm trên video."]
    (da / "qa").mkdir(exist_ok=True)
    (da / "qa" / "cham.md").write_text("\n".join(b) + "\n", encoding="utf-8")
    print("\n".join(b))
    ims = []
    for c in T["canh"]:
        t = min(c["t"] + (c["het"] - c["t"]) * .62, c["het"] - .05)
        f = da / "qa" / ".tam.jpg"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", str(v), "-frames:v", "1", "-vf", "scale=360:-1", str(f)], check=True)
        im = Image.open(f).convert("RGB")
        ImageDraw.Draw(im).text((8, 6), f"{t:.2f}s", fill="white", stroke_width=2, stroke_fill="black")
        ims.append(im)
    f.unlink()
    n = 5
    W, H = ims[0].size
    S = Image.new("RGB", (W * n, H * math.ceil(len(ims) / n)))
    for i, im in enumerate(ims):
        S.paste(im, (i % n * W, i // n * H))
    S.save(da / "qa" / "bang-khung.jpg", quality=88)
    print("Anh:", da / "qa" / "bang-khung.jpg")
    if not all(o for _, o, _ in kq):
        sys.exit(1)


def tao_moi(da):
    if (da / "scenes.json").exists():
        dung(f"{da} da co du an")
    da.mkdir(parents=True, exist_ok=True)
    for f in (SKILL / "vi-du" / "mieng-thit-kho").iterdir():
        if f.is_file():
            shutil.copy(f, da / f.name)
    print(f"Da chep khung mau vao {da}. Thay toan bo noi dung scenes.json, phim-canh.js, kiem-chung.md bang chuyen moi.")


def giao(da):
    for f in ("metadata.md", "credits.md", "kiem-chung.md", "bang-phan-canh.md"):
        if not (da / f).exists():
            dung(f"thieu {f}")
    if (da / "anh" / "nguon.json").exists():
        for a in doc(da / "anh" / "nguon.json"):
            if not a.get("nguon") or not a.get("quyen"):
                dung(f"anh/{a.get('tep')}: thieu nguon hoac quyen su dung trong anh/nguon.json")
    for k in TEN:
        v = da / "renders" / f"final_{TEN[k]}.mp4"
        if not v.exists():
            print(f"[CANH BAO] chua co ban {k}")
            continue
        cu = [f for f in ("phim-canh.js", "timeline.json", "phu-de.json") if (da / f).stat().st_mtime > v.stat().st_mtime]
        if cu:
            dung(f"renders/{v.name} cu hon {', '.join(cu)}: chay lai dung {k} truoc khi giao")
    chay(sys.executable, tim_vs() / "scripts/package.py", da)
    if (da / "bia_16x9.png").exists():
        shutil.copy(da / "bia_16x9.png", da / "output" / "thumbnail_16x9.png")
    shutil.copy(da / "bang-phan-canh.md", da / "output")


def main():
    a = sys.argv[1:]
    if len(a) < 2:
        sys.exit(__doc__)
    lenh, da = a[0], Path(a[1]).resolve()
    if lenh != "moi" and not da.is_dir():
        dung(f"khong co du an {da}")
    them = a[2] if len(a) > 2 else None
    if lenh == "moi":
        tao_moi(da)
    elif lenh == "loi":
        soat_loi(da)
    elif lenh == "giong":
        lam_giong(da)
    elif lenh == "bang":
        lam_bang(da)
    elif lenh == "khung":
        if len(a) < 4:
            dung("khung DU_AN KHO GIAY,GIAY")
        for k in ds_kho(them):
            node(da, k, "khung", a[3])
    elif lenh in ("xem", "dung"):
        lam_video(da, them, lenh == "xem")
    elif lenh == "bia":
        for k in TEN:
            node(da, k, "bia")
    elif lenh == "cham":
        cham(da)
    elif lenh == "giao":
        giao(da)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
