#!/usr/bin/env python3
"""Mot lenh tu kich ban den goi giao cho kieu an-du-3d.

Dung:
  python3 chay.py DU_AN tieng              # long tieng (VieNeu cua video-studio), tinh moc tung tieng, ghi nhip.json
  python3 chay.py DU_AN moc                # tinh lai moc tu tieng da co (sau giong.py hoac sua scenes.json phan phu de, am thanh)
  python3 chay.py DU_AN thu [1.2,3.4|s03]  # khong tham so: build/thu_N.jpg hai khung moi canh (co cache); giay: PNG co that; ma canh: chi canh do
  python3 chay.py DU_AN uoc                # do giay/khung co va khong do tia, uoc gio dung ban cuoi
  python3 chay.py DU_AN nhap               # ban xem truoc ve 360x640, 15 khung/giay, co tieng (bien AN_DU_NHAP=720x1280x20 de ve net hon)
  python3 chay.py DU_AN cuoi [s01,s07]     # ban cuoi 1080x1920, 30 khung/giay; chi dung lai canh da doi. Co ma canh thi ep dung lai
  python3 chay.py DU_AN tron               # chi tron lai nhac, tieng dong (khong dung hinh)
  python3 chay.py DU_AN kiem               # soat kich ban, phu de, nguon, bien cat mep, do dai canh, chop hinh, thong so tep cuoi
  python3 chay.py DU_AN giao               # output/: mp4, srt, bia, nguon
  python3 chay.py DU_AN api [mo_dun ...]   # bang ham, chat lieu cua thu vien: doc cai nay thay vi doc ma nguon
  python3 chay.py DU_AN bia                # bia.png 1080x1920 tu ham bia(t, g, F) trong canh.py; giao se lay anh nay
  python3 chay.py DU_AN xem 0,0.9,s07:.5   # build/xem.jpg: moi moc mot khung, lay tu video da dung (ma canh: ca khi cuoi dang chay)
  python3 chay.py DU_AN lien 4.97,s07:.5   # build/lien.jpg: 10 khung lien tiep quanh moi moc
  python3 chay.py DU_AN dai [s01,s07]      # build/dai_N.jpg: moi canh mot hang 7 khung, xem ca video trong vai trang
  python3 chay.py DU_AN nhay [s01,s07]     # build/nhay.jpg: 8 cho khung lech manh nhat, moi cho 10 khung lien tiep

Them chu ngang vao cuoi lenh thu, uoc, nhap, cuoi, tron, bia, xem, lien, dai, nhay, kiem de lam ban 16:9 (1920x1080): cung canh.py, cung tieng, tep rieng
(build/cuoi_ngang, renders/final_landscape.mp4). Vi du: chay.py DU_AN cuoi s03 ngang. "kho": "ngang" trong scenes.json: mac dinh 16:9, go them doc de lam 9:16.
DU_AN gom scenes.json va canh.py (xem vi-du/bao-gao). Can cai kem skill video-studio va da chay setup.sh cua no.
"""
import json, os, re, shutil, subprocess as sp, sys, unicodedata, zipfile
from pathlib import Path
SK = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(SK / "scripts"))
from timvs import video_studio as vs
def chay(*c, **k):
    if sp.run([str(x) for x in c], **k).returncode: sys.exit(f"[LOI] {Path(str(c[1])).name} dung lai")
goc = lambda s: re.sub(r"[^\w]", "", unicodedata.normalize("NFC", s).lower())
def tim(tu, cum, lan=1):
    k = [goc(x) for x in cum.split() if goc(x)]; w = [goc(x["w"]) for x in tu]; d = 0
    for i in range(len(w) - len(k) + 1):
        if w[i:i + len(k)] == k:
            d += 1
            if d == lan: return tu[i]["s"], tu[i + len(k) - 1]["e"]
    sys.exit(f"[LOI] Khong thay cum '{cum}' trong loi doc")
# Dau hieu loi co so lieu: chu so, hang tram nghin trieu, "gap may". Bo qua "ti le", "trieu chung", "gap rut".
CO_SO = re.compile(r"\d|%|\b(?:mươi|mười|trăm|nghìn|ngàn|phần trăm|triệu(?! chứng| tập)|t[ỷỉ](?! lệ| mỉ| số| giá)|gấp (?:đôi|rưỡi|mấy|hai|ba|bốn|năm|sáu|bảy|tám|chín))\b")
def thieu_nguon(D):
    kq = []
    for s in D["scenes"]:
        C = s.get("claims") or []; kq += [f"{s['id']}: {k}" for k in C if not (isinstance(k, dict) and str(k.get("nguon") or "").strip())]
        m = CO_SO.search(unicodedata.normalize("NFC", s["narration"]).lower())
        if m and not C: kq.append(f"{s['id']}: loi co so ('{m.group()}') ma claims trong")
    return kq
# Dem so chinh trong loi doc (viet bang chu hoac chu so): cum so co hang (muoi, tram...), hoac dung truoc don vi, hoac sau "gap".
CHU_SO = set("một mốt hai ba bốn tư sáu bảy tám chín lăm".split()); HANG = set("mười mươi chục trăm nghìn ngàn vạn triệu tỷ tỉ rưỡi".split())
DAI_DO = set("phân ly tấc mét".split()); DON_VI = DAI_DO | set("năm tháng tuần ngày giờ tiếng phút giây lần tuổi đồng khối lon hạt người độ cân ký lít hecta".split())
def so_chinh(D):
    """tra (cac cum so khac nhau, cac don vi do dai da dung). "mot nam", "mot lan" khong tinh: "mot" o do la mao tu"""
    so, dai = {}, {}
    for s in D["scenes"]:
        for ve in re.split(r"[.,;:!?…]+(?!\d)", unicodedata.normalize("NFC", s["narration"]).lower()):
            w = re.findall(r"\d+(?:[.,]\d+)*%?|\w+", ve); w += ["", ""]; i = 0
            def la_so(j):
                if w[j] in CHU_SO or w[j] in HANG or w[j][:1].isdigit(): return True
                if w[j] == "năm": return w[j + 1] in HANG or w[j + 1] in DON_VI or w[j + 1:j + 3] == ["phần", "trăm"]  # "nam tieng" la so, "moi nam" khong
                return w[j] == "phần" and (w[j + 1] in CHU_SO or w[j + 1] == "trăm" or w[j + 1] == "năm")
            while i < len(w) - 2:
                if not la_so(i): i += 1; continue
                j = i
                while j < len(w) - 2:
                    if la_so(j): j += 1
                    elif (w[j] in ("linh", "lẻ", "phẩy") or w[j:j + 2] == ["không", "trăm"]) and (w[j + 1] == "năm" or la_so(j + 1)): j += 2  # "mot tram linh nam", "hai phay nam" la mot so
                    else: break
                cum, sau = w[i:j], w[j]; i = j
                if sau == "ly" and w[j + 1] not in ("", "rưỡi", "mỗi", "một"): sau = ""  # ly ca phe, ly nuoc
                if sau == "cây" and w[j + 1] == "số": sau = "cây số"
                don = sau if sau in DON_VI or sau == "cây số" else ""
                truoc = w[i - len(cum) - 1] if i > len(cum) else ""
                if (truoc == "tháng" and sau == "năm") or (truoc == "năm" and re.fullmatch(r"(?:19|20)\d\d", cum[0])): continue  # "thang bay nam ...", "nam 2026"
                manh = any(x in HANG or x == "phần" or x.endswith("%") or (x[:1].isdigit() and len(x) > 1) for x in cum) or truoc == "gấp"
                if cum == ["một"] and don not in DAI_DO | {"đồng", "khối", "cây số"}: continue
                if not (manh or don): continue
                duoi = [don] if don else []
                if don and w[j + 1] == "rưỡi": duoi.append("rưỡi"); i = j + 2  # "ba ly ruoi" la mot so
                so.setdefault(" ".join(cum + duoi), s["id"])
                if don in DAI_DO | {"cây số"}: dai.setdefault(don, s["id"])
    return so, dai
def tieng(P):
    V = vs(); chay("python3", V / "scripts/tts.py", P / "scenes.json", P); chay("python3", V / "scripts/moc_tu.py", P, stdout=sp.DEVNULL); nhip(P)
def nhip(P):
    D = json.loads((P / "scenes.json").read_text(encoding="utf-8")); M = {s["id"]: s["words"] for s in json.loads((P / "moc-tu.json").read_text(encoding="utf-8"))["scenes"]}; tu = [w for s in D["scenes"] for w in M[s["id"]]]
    (P / "build").mkdir(exist_ok=True)
    cum, i = [], 0
    for s in D["scenes"]:
        for c in (s.get("cum") or s["narration"]).split("|"):
            m, kq = "", []
            for x in c.split():
                if x[0] in "*!" and not m: m = {"*": "v", "!": "d"}[x[0]]; x = x[1:]
                dau = {"v": "*", "d": "!"}.get(m); het = bool(dau and dau in x); x = x.replace(dau, "") if het else x
                if not goc(x): continue
                if i >= len(tu) or goc(x) != goc(tu[i]["w"]): sys.exit(f"[LOI] {s['id']}: phu de '{x}' lech loi doc '{tu[i]['w'] if i < len(tu) else '(het)'}'")
                kq.append({"w": re.sub(r"[.,;:!?…\"]", "", x), "s": tu[i]["s"], "e": tu[i]["e"], "k": m}); i += 1; m = "" if het else m
            if kq: cum.append({"s": kq[0]["s"], "e": kq[-1]["e"], "tu": kq})
    dai = round(tu[-1]["e"] + float(D.get("giu_cuoi", 1.3)), 3); t = lambda c: tim(tu, *(c if isinstance(c, list) else [c]))[0] if c else 0
    kq = {"dai": dai, "tu": tu, "cum": cum, "seed": D.get("seed", 8), "nhac": D.get("nhac", {}), "phu_de": D.get("phu_de", {}), "cat": [[t(c) + a, t(c) + a + b] for c, a, b in D.get("nhac", {}).get("cat", [])],
          "tieng": [{"k": x[0], "t": round(t(x[1]) + x[2], 3), "g": x[3], **({"d": x[4]} if len(x) > 4 else {})} for x in D.get("tieng", [])]}
    if (P / "am-them.json").exists():  # tieng sinh bang script cua du an (theo giay): {"tieng": [{"k","t","g","pan","d"}], "cat": [[tu, den]]}
        them = json.loads((P / "am-them.json").read_text(encoding="utf-8")); kq["tieng"] += them.get("tieng", []); kq["cat"] += them.get("cat", [])
        if "het" in them: kq["nhac"] = {**kq["nhac"], "het": them["het"]}
    else: them = {}
    doan = [[max(0., t(c) - .1) if isinstance(c, (str, list)) and c else float(c or 0), k] for c, k in [*D.get("nhac", {}).get("doan", []), *them.get("doan", [])]]
    if doan:
        doan.sort(key=lambda x: x[0]); doan[0][0] = 0.; kq["nhac"] = {**kq["nhac"], "doan": doan}; la = {k for _, k in kq["nhac"]["doan"]} - {"tuoi", "len", "cang", "am", "nghi"}
        if la: sys.exit(f"[LOI] nhac.doan: khong co kieu {sorted(la)} (co: tuoi, len, cang, am, nghi)")
    if D.get("do_tia"): kq["do_tia"] = True
    for k in ("bao_hoa", "mau_phim", "phu_de_ngang"):
        if k in D: kq[k] = D[k]
    mp = kq.get("mau_phim", 0)
    if mp != "agx" and not (isinstance(mp, (int, float)) and 0 <= mp <= 1): sys.exit(f'[LOI] mau_phim chi nhan "agx" hoac so tu 0 den 1, dang la {mp!r}')
    (P / "nhip.json").write_text(json.dumps(kq, ensure_ascii=False, indent=0), encoding="utf-8"); return kq
def srt(P, N):
    f = lambda t: f"{int(t // 3600):02}:{int(t // 60 % 60):02}:{int(t % 60):02},{int(t * 1000 % 1000):03}"; C = N["cum"]
    (P / "phu-de.srt").write_text("\n".join(f"{i + 1}\n{f(c['s'])} --> {f(min(c['e'] + .25, C[i + 1]['s'] if i + 1 < len(C) else 1e9))}\n{' '.join(w['w'] for w in c['tu'])}\n" for i, c in enumerate(C)), encoding="utf-8")
def render(P, *a):
    chay("python3", SK / "engine/render.py", P, *a)
def ghep(P, hinh, ra):
    # hinh phai du khung theo loi doc: khong dung -shortest vi no cat tieng de che hinh thieu
    st = json.loads(sp.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets,r_frame_rate", "-of", "json", str(P / "build" / hinh)], capture_output=True, text=True, check=True).stdout)["streams"][0]
    a, b = map(int, st["r_frame_rate"].split("/")); co, can = int(st["nb_read_packets"]), round(nhip(P)["dai"] * a / b)
    if co != can: sys.exit(f"[LOI] {hinh} co {co} khung, loi doc can {can}: chay lai {hinh[:4]} de dung lai hinh")
    chay("python3", SK / "scripts/am_thanh.py", P); (P / "renders").mkdir(exist_ok=True); chay("ffmpeg", "-v", "error", "-y", "-i", P / "build" / hinh, "-i", P / "build/am.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", P / "renders" / ra); chay("bash", vs() / "scripts/chuan_am.sh", P / "renders" / ra); print("[OK]", P / "renders" / ra)
def gon(f, ra, tran=12):
    """ban giao: nen lai khi tep qua nang (moi truong ep ffmpeg sang veryfast crf thap, 97 giay ra hon 200 MB). -maxrate giu nguyen lenh nen"""
    br = float(sp.run(["ffprobe", "-v", "error", "-show_entries", "format=bit_rate", "-of", "csv=p=0", str(f)], capture_output=True, text=True, check=True).stdout)
    if br <= (tran + 2) * 1e6: shutil.copy(f, ra); return
    chay("ffmpeg", "-v", "error", "-y", "-i", f, "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-maxrate", f"{tran}M", "-bufsize", f"{2 * tran}M", "-pix_fmt", "yuv420p",
         "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "copy", "-movflags", "+faststart", ra)
    print(f"[OK] nen lai ban giao: {f.stat().st_size / 1e6:.0f} MB -> {ra.stat().st_size / 1e6:.0f} MB")
def uoc(P):
    """dung thu vai khung co that, khong do tia va co do tia, de bao gio du kien truoc khi chon"""
    khung = round(nhip(P)["dai"] * 30); da = bool(nhip(P).get("do_tia"))
    for tia, ten in (("0", "khong do tia"), ("1", "do tia")):
        r = sp.run(["python3", str(SK / "engine/render.py"), str(P), "uoc", tia], capture_output=True, text=True)
        m = re.search(r"UOC ([\d.]+)", r.stdout)
        if not m: print(f"[XEM] {ten}: khong do duoc ({(r.stderr.strip().splitlines() or ['?'])[-1][:200]})"); continue
        s = float(m[1]); g = s * khung / 3600
        print(f"[OK] {ten}: {s:.1f} giay/khung, ban cuoi {khung} khung khoang {g:.1f} gio" + (" (dang chon)" if (tia == "1") == da else ""))
def thong_so(f, dai, b, kho=(1080, 1920)):
    """thong so tep cuoi: khung hinh, do dai, do to, dinh am"""
    j = json.loads(sp.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration", "-of", "json", str(f)], capture_output=True, text=True, check=True).stdout)
    v = next(s for s in j["streams"] if s["codec_type"] == "video"); d = float(j["format"]["duration"]); am = any(s["codec_type"] == "audio" for s in j["streams"])
    loi = b((v["width"], v["height"], v["r_frame_rate"]) == (*kho, "30/1") and am, f"tep cuoi {v['width']}x{v['height']} {v['r_frame_rate']}, {'co' if am else 'THIEU'} tieng")
    loi += b(abs(d - dai) <= .2, f"do dai tep {d:.2f} giay, theo loi doc {dai:.2f}")
    e = sp.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Summary:")[-1]
    L, TP = re.search(r"I:\s+(-?[\d.]+) LUFS", e), re.search(r"Peak:\s+(-?[\d.]+) dBFS", e)
    if not (L and TP): return loi + b(False, "khong do duoc do to")
    return loi + b(-15 <= float(L[1]) <= -13 and float(TP[1]) <= -1, f"do to {L[1]} LUFS, dinh {TP[1]} dBTP (can -15 den -13, dinh khong qua -1)")
def do_sang(f):
    """do sang, bao hoa ngay o ban nhap (lech ban cuoi khoang 0,01) de sua truoc khi dung ban cuoi"""
    r = sp.run(["python3", str(SK / "scripts/do_clip.py"), str(f)], capture_output=True, text=True)
    print("\n".join(x for x in r.stdout.splitlines() if "do_sang" in x or "bao_hoa" in x) or f"[XEM] khong do duoc do sang: {r.stderr.strip()[-200:]}")
def kiem(P, ngang=False):
    N = nhip(P); D = json.loads((P / "scenes.json").read_text(encoding="utf-8")); loi = 0; n = len(N["tu"]); noi = N["tu"][-1]["e"] - N["tu"][0]["s"]
    def b(ok, s): print("[DAT] " if ok else "[XEM] ", s); return 0 if ok else 1
    loi += b(3.0 <= n / noi <= 4.6, f"toc do {n / noi:.2f} tieng/giay (mau 3,2; khoang hop ly 3,0 den 4,6)"); loi += b(N["tu"][0]["s"] <= .35, f"loi bat dau o {N['tu'][0]['s']:.2f} giay"); d = [len(c["tu"]) for c in N["cum"]]; loi += b(max(d) <= 7, f"cum phu de dai nhat {max(d)} tieng, trung binh {sum(d) / len(d):.1f} (mau 3,7)")
    so, do_dai = so_chinh(D); tran = max(4, round(4 * N["dai"] / 60))
    loi += b(len(so) <= tran, f"{len(so)} so chinh trong loi (toi da khoang {tran}, 4 so moi 60 giay; may dem gan dung): " + "; ".join(f"{v} {k}" for k, v in so.items()))
    loi += b(len(do_dai) <= 1, "don vi do dai trong loi: " + (", ".join(f"{k} ({v})" for k, v in do_dai.items()) or "khong co") + ("" if len(do_dai) <= 1 else "; giu mot don vi cho cung mot dai luong"))
    loi += b(len(N["cat"]) >= 1, f"{len(N['cat'])} khoang tat nhac truoc cu lat")
    thieu = thieu_nguon(D); loi += b(not thieu, "moi khang dinh co so lieu deu ghi nguon" + ("" if not thieu else ": THIEU " + "; ".join(thieu)))
    f = P / FINAL[ngang]
    loi += 1 if sp.run(["python3", str(SK / "scripts/soi.py"), str(P), *(["video"] if f.exists() else [])]).returncode else 0
    if f.exists(): loi += thong_so(f, N["dai"], b, (1920, 1080) if ngang else (1080, 1920)); sp.run(["python3", str(SK / "scripts/do_clip.py"), str(f)])
    else: print("[XEM]  chua co ban cuoi: chua do duoc thong so tep, chua so voi clip mau")
    return loi
def nguon(P, ra):
    """goi nguon gon: bo video, ban dung tam; giu build/audio_goc (tieng goc truoc khi giong.py ghep) va ghi phien ban skill"""
    with zipfile.ZipFile(ra, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(P.rglob("*")):
            p = f.relative_to(P).parts
            if not f.is_file() or f.suffix == ".mp4" or p == ("phien-ban-an-du-3d.txt",) or {"output", "renders", "takes", "__pycache__"} & set(p): continue
            if p[0] == "build" and p[1] != "audio_goc": continue
            z.write(f, f.relative_to(P))
        z.writestr("phien-ban-an-du-3d.txt", (SK / "VERSION").read_text())
NHAP = [int(x) for x in os.environ.get("AN_DU_NHAP", "360x640x10").split("x")]  # rong, cao (kho doc), khu rang cua (ss) cua ban nhap; skill khac goi thi doi duoc
FINAL = ("renders/final_portrait.mp4", "renders/final_landscape.mp4")
def main():
    if len(sys.argv) < 3: sys.exit(__doc__)
    P, v = Path(sys.argv[1]).resolve(), sys.argv[2]
    a = sys.argv[3:]; f = P / "scenes.json"; kho = json.loads(f.read_text(encoding="utf-8")).get("kho", "doc") if v != "api" and f.exists() else "doc"
    if v != "api":
        for k in ("doc", "ngang"):
            if k in a: a = [y for y in a if y != k]; kho = k
    if kho not in ("doc", "ngang"): sys.exit(f'[LOI] scenes.json "kho" phai la "doc" hoac "ngang", dang la {kho!r}')
    ngang = kho == "ngang"; os.environ["AN_DU_KHO"] = kho; d = "_ngang" if ngang else ""; WH = lambda a, b: (str(b), str(a)) if ngang else (str(a), str(b))
    x = ",".join(re.findall(r"[^,\s]+", " ".join(a))) or None  # nhan ca "a,b", "a b", "a, b"
    if v == "api": chay("python3", SK / "scripts/api.py", P, *sys.argv[3:])
    elif v in ("xem", "lien", "dai", "nhay"): chay("python3", SK / "scripts/xem.py", P, v, *([x] if x else []))
    elif v == "bia": nhip(P); render(P, "bia", P / f"bia{d}.png")
    elif v == "tieng": tieng(P)
    elif v == "moc": chay("python3", vs() / "scripts/moc_tu.py", P, stdout=sp.DEVNULL); nhip(P)
    elif v == "thu": nhip(P); render(P, "thu", *([x] if x else []))
    elif v == "nhap": nhip(P); render(P, "video", *WH(*NHAP[:2]), "15", str(NHAP[2]), "nhap" + d); ghep(P, f"nhap{d}.mp4", f"nhap{d}.mp4"); do_sang(P / f"renders/nhap{d}.mp4")
    elif v == "cuoi": srt(P, nhip(P)); render(P, "video", *WH(1080, 1920), "30", "20", "cuoi" + d, *(x.split(",") if x else [])); ghep(P, f"cuoi{d}.mp4", Path(FINAL[ngang]).name)
    elif v == "tron": nhip(P); ghep(P, f"cuoi{d}.mp4", Path(FINAL[ngang]).name)
    elif v == "uoc": nhip(P); uoc(P)
    elif v == "kiem": sys.exit(1 if kiem(P, ngang) else 0)
    elif v == "giao":
        O = P / "output"; shutil.rmtree(O, ignore_errors=True); O.mkdir(); s = P.name; t = json.loads((P / "scenes.json").read_text(encoding="utf-8")).get("bia", 1.0)
        dai = nhip(P)["dai"]; co = 0
        for f, k, b in ((P / FINAL[0], "9x16", P / "bia.png"), (P / FINAL[1], "16x9", P / "bia_ngang.png")):  # giao moi kho da dung
            if not f.exists(): continue
            lau = float(sp.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)], capture_output=True, text=True, check=True).stdout)
            if abs(lau - dai) > .2: print(f"[XEM] bo qua {f.name}: dai {lau:.2f} giay, loi doc {dai:.2f} (ban cu, chay lai cuoi)"); continue
            co += 1; gon(f, O / f"{s}_{k}.mp4")
            if b.exists(): shutil.copy(b, O / f"bia_{k}.png")
            else: chay("ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", O / f"{s}_{k}.mp4", "-frames:v", "1", O / f"bia_{k}.png")
        if not co: sys.exit("[LOI] chua co ban cuoi nao khop loi doc: chay cuoi truoc")
        for f in ("phu-de.srt", "metadata.md", "kiem-chung.md", "credits.md"): (P / f).exists() and shutil.copy(P / f, O)
        nguon(P, O / "du-an-nguon.zip")
        print("[OK]", *[f.name for f in sorted(O.iterdir())])
    else: sys.exit(__doc__)
if __name__ == "__main__": main()   # thu-bong-3d nap thieu_nguon tu day
