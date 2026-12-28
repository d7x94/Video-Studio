#!/usr/bin/env python3
"""Mot lenh cho skill thu-bong-3d. Bo dung hinh cua an-du-3d; giong doc, khoa kich ban, chuan am cua video-studio (goi, khong chep).

Dung:  python3 thu_bong.py LENH DU_AN [...]
  moi DU_AN             tao du an tu mau vi-du/cho-noi (khong ghi de)
  loi DU_AN             soat kich ban: do dai, tro dua cai va tra, cau van, nguon, khoang lang, so chi (khong can giong)
  tieng DU_AN           long tieng, moc tung tieng (kich ban phai da khoa)
  moc DU_AN             tinh lai moc sau khi sua cum, tieng, nhac trong scenes.json
  bang DU_AN [doc|ngang]              soat phan canh, ghi bang-phan-canh.md, mac dinh ca hai kho
  khung DU_AN [1.2,3|s03] [ngang]     chup khung co that, hoac hai khung moi canh
  xem DU_AN [doc|ngang]               ban xem truoc co tieng, mac dinh ca hai kho
  dung DU_AN [doc|ngang]              ban cuoi 1080p, mac dinh ca hai kho lan luot
  tron DU_AN [doc|ngang]              chi tron lai am
  bia DU_AN [doc|ngang]               anh bia tu ham bia(t, g, F), chen tieu de thu_bong.bia_chu neu co
  cham DU_AN [doc|ngang]              cham 7 yeu to tren ban cuoi (hoac ban xem truoc), ghi qa/cham.md, qa/bang-khung-*.jpg
  giao DU_AN [doc|ngang]              kiem roi gom goi giao vao output/, chi kho duoc chon
"""
import hashlib, json, os, re, shutil, subprocess as sp, sys, unicodedata
from pathlib import Path
SK = Path(__file__).resolve().parent.parent
def tim(ten, bien, moc):
    for g in [os.environ.get(bien, "")] + [str(p) for r in (SK.parent, Path.home() / ".claude/skills", Path("/mnt/skills")) if r.exists() for p in r.glob(f"**/{ten}")]:
        if g and (Path(g) / moc).exists(): return Path(g)
    sys.exit(f"[LOI] Khong thay skill {ten}. Cai kem skill do, hoac dat bien {bien}.")
def AD(): return tim("an-du-3d", "AN_DU_3D", "scripts/chay.py")
def VS(): return tim("video-studio", "VIDEO_STUDIO", "scripts/tts.py")
def doc(f): return json.loads(Path(f).read_text(encoding="utf-8"))
def goc(s): return re.sub(r"[^\w ]", "", unicodedata.normalize("NFC", s).lower()).split()
def moi_truong(P):
    """thu vien cua skill nam tren PYTHONPATH; ghi ma bam cua no vao du an de cache cua an-du-3d biet khi thu vien doi"""
    h = hashlib.sha256()
    for f in sorted((SK / "thuvien").glob("*.py")): h.update(f.read_bytes())
    t = P / "thuvien"; t.mkdir(exist_ok=True); b = t / "ban_thu_vien.py"; s = f'BAN = "{(SK / "VERSION").read_text().strip()} {h.hexdigest()[:16]}"\n'
    if not b.exists() or b.read_text() != s: b.write_text(s)
    return {**os.environ, "PYTHONPATH": os.pathsep.join([str(SK / "thuvien"), os.environ.get("PYTHONPATH", "")]).rstrip(os.pathsep), "VIDEO_STUDIO": str(VS()), "AN_DU_NHAP": os.environ.get("AN_DU_NHAP", "720x1280x20")}   # ban nhap nho hon hoac khong khu rang cua thi long vo thanh hat
def ad(P, *a, dung=True):
    r = sp.run([sys.executable, str(AD() / "scripts/chay.py"), str(P), *map(str, a)], env=moi_truong(P)).returncode
    if r and dung: sys.exit(r)
    return r
def khos(a):
    la = [x for x in a if x not in ("doc", "ngang")]   # go sai ten kho ma im lang lam ca hai thi giao nham
    if la: sys.exit(f"[LOI] khong hieu {' '.join(la)}: kho chi nhan doc, ngang")
    return [k for k in ("doc", "ngang") if k in a] or ["doc", "ngang"]
def khoa(P, bat_buoc=True):
    if not (P / "khoa-kich-ban.json").exists():
        if bat_buoc: sys.exit(f"[LOI] kich ban chua khoa. Nguoi dung duyet xong (cong 1) thi chay: python3 {VS()}/scripts/khoa_kich_ban.py khoa {P}")
        return
    if sp.run([sys.executable, str(VS() / "scripts/khoa_kich_ban.py"), "kiem", str(P)]).returncode: sys.exit(1)

# ---------- soat kich ban ----------
VAN_SAT = 13.5   # uoc cau van lech toi +1,0 giay so voi giong that (do tren hai du an): tren muc nay thi bao truoc khi khoa loi
DICH = ("một cách", "bởi vì đó", "được thực hiện bởi", "điều này", "chúng ta hãy", "trong khi đó thì", "vô cùng tuyệt vời", "không chỉ", "hơn bao giờ hết", "hãy cùng")
def loi(P, im=False):
    D = doc(P / "scenes.json"); B = D.get("thu_bong") or {}; S = D["scenes"]; L, C = [], []; tu = []; dau = {}; lang = []   # lang[i]: khoang nghi truoc tieng i
    for s in S:
        n = goc(s["narration"]); dau[s["id"]] = len(tu); tu += n; lang += [float(s.get("pause_before", 0))] + [0.] * (len(n) - 1) if n else []
        for cau in re.split(r"[.?!]+", s["narration"]):
            if len(goc(cau)) > 16: L.append(f"{s['id']}: cau {len(goc(cau))} tieng, toi da 16")
        for x in DICH:
            if x in s["narration"].lower(): C.append(f"{s['id']}: '{x}' nghe nhu van dich")
        if re.search(r"\d", s["narration"]): L.append(f"{s['id']}: viet so bang chu trong loi doc")
    sys.path.append(str(AD() / "scripts")); from chay import thieu_nguon   # ca claims dang chuoi lan loi co so ma claims trong
    L += [f"thieu nguon: {x}" for x in thieu_nguon(D)]
    def vt(cum, ten):
        k = goc(cum); v = [i for i in range(len(tu)) if tu[i:i + len(k)] == k]
        if not v: L.append(f"{ten}: khong thay cum '{cum}' trong loi doc"); return None
        return v[0]
    toc = float(B.get("tieng_giay", 3.4)); nghi = sum(float(s.get("pause_before", 0)) for s in S); dai = len(tu) / toc + nghi + float(D.get("giu_cuoi", 1.3))
    lo, hi = (12, 22) if B.get("thu") else (55, 250)
    if not lo <= dai <= hi: L.append(f"uoc {dai:.0f} giay, can {lo} den {hi} ('thu': true cho doan thu 15 den 20 giay)")
    T = B.get("tro_dua") or []
    if not T: L.append("thu_bong.tro_dua trong: can it nhat mot tro dua cai som, tra o cuoi")
    for x in T:
        a, b = vt(x["cai"], "tro_dua.cai"), vt(x["tra"], "tro_dua.tra")
        if a is not None and b is not None:
            if b <= a: L.append(f"tro dua '{x['gi']}': tra truoc khi cai")
            elif b < len(tu) * .72: C.append(f"tro dua '{x['gi']}': tra o {b / len(tu):.0%} bai, nen o 1/4 cuoi")
    v = [q for q in (vt(c, "van") for c in B.get("van") or []) if q is not None]
    if not v: L.append("thu_bong.van trong: cau van phai co moi 10 den 15 giay")
    else:
        m = [0] + v + [len(tu)]; k, a = max(((b - a) / toc + sum(lang[a + 1 if a else 0:b + 1]) + (float(D.get("giu_cuoi", 1.3)) if b == len(tu) else 0), a) for a, b in zip(m, m[1:]))
        o = f"co doan khoang {k:.1f} giay (uoc ca khoang nghi) khong cau van nao, tu '{' '.join(tu[a:a + 4])}'"
        if k > 15: L.append(f"{o} (toi da 15)")
        elif k > VAN_SAT: C.append(f"{o}: sat tran 15, thu xong de vuot")
    if not B.get("khung"): L.append("thu_bong.khung trong: can mot doan khung nghiem tuc truoc cu lat, {'tu': cum, 'den': cum}")
    else:
        vt(B["khung"]["tu"], "khung.tu"); i = vt(B["khung"]["den"], "khung.den"); s = next((s for s in S if i is not None and dau[s["id"]] == i), None)
        if i is not None and (s is None or float(s.get("pause_before", 0)) < .4): L.append("khung.den phai la dau mot canh co pause_before tu 0.4 giay (khoang lang truoc cu lat)")
    c = (B.get("soi_chi") or {}).get("canh") or []
    if len(c) * 3 < len(S): L.append(f"soi_chi co o {len(c)}/{len(S)} canh, can tu 1/3")
    for s in S:
        l = (B.get("lop") or {}).get(s["id"]) or {}
        t = [k for k in ("tien", "trung", "hau", "sang") if not l.get(k)]
        if t: L.append(f"{s['id']}: lop thieu {', '.join(t)}")
        if not s.get("y") or not s.get("viec"): L.append(f"{s['id']}: thieu y (mot y) hoac viec (mot hanh dong)")
    b = B.get("bia_chu")
    o = b if isinstance(b, dict) else {"chu": b}
    if b is not None and not (isinstance(o.get("chu"), str) and o["chu"].strip(" |") and all(o.get(q) is None or isinstance(o[q], (int, float)) and 0 <= o[q] < 1 for q in ("y", "y_ngang"))): L.append("thu_bong.bia_chu: chuoi tieu de, hoac {'chu': ..., 'y': ..., 'y_ngang': ...}")
    if not (D.get("nhac") or {}).get("cat"): L.append("nhac.cat trong: tat nhac truoc cu lat")
    print(f"{len(S)} canh, {len(tu)} tieng, uoc {dai:.1f} giay o {toc} tieng/giay")
    for x in L: print("[LOI]", x)
    for x in C: print("[CANH BAO]", x)
    if not L: print("[OK] kich ban qua")
    if L and not im: sys.exit(1)
    return L

# ---------- phan canh ----------
TI_LE = {"doc": "9:16", "ngang": "16:9"}
def so(P, kho):
    e = moi_truong(P); e["AN_DU_KHO"] = kho; (P / "build").mkdir(exist_ok=True)
    if sp.run([sys.executable, str(SK / "scripts/xuat_so.py"), str(P), str(AD())], env=e).returncode: sys.exit(1)
    return doc(P / f"build/so-{kho}.json")
def soat_may(X, kho, PD={}):
    L, C = [], []; m = X["may"]
    for a, b in zip(m, m[1:]):
        if a["co"] == b["co"]: C.append(f"{kho}: hai doan may lien nhau deu la '{a['co']}' ({a['t']:.1f} va {b['t']:.1f} giay)")
    n = [b - a for a, b in zip([0] + [d["t"] for d in m[1:]], [d["t"] for d in m[1:]] + [X["dai"]])]; tv = sorted(n)[len(n) // 2]; lao = sum(d["lao"] for d in m[1:]) / X["dai"]
    if not 1.4 <= tv <= 3.2: L.append(f"{kho}: nhip hinh trung vi {tv:.2f} giay (mau 1,8 den 2,5)")
    if not .05 <= lao <= .20: L.append(f"{kho}: may lao {lao:.0%} thoi gian (mau 9%, khoang 5 den 20)")
    for c in X["canh"]:
        x = [q for q in c["nv"]]
        if not x: C.append(f"{kho} {c['id']}: khong co nhan vat nao duoc danh dau (ten=)")
        for g, ten, u, v, w in x:
            y = PD.get(kho, .765 if kho == "doc" else .885); nua = w * .45 + (.03 if kho == "doc" else .045)
            if abs(v - y) < nua and abs(u - .5) < .42: C.append(f"{kho} {c['id']}: mat '{ten}' o {v:.0%} chieu cao luc {g} giay, phu de ({y:.0%}) de len")
    return L, C, tv, lao
def bang(P, ks=("doc", "ngang")):
    D = doc(P / "scenes.json"); B = D["thu_bong"]; ra = ["# Bảng phân cảnh", ""]; het = []
    X = {k: so(P, k) for k in ks}; PD = {k: float(D[q]["y"]) for k, q in (("doc", "phu_de"), ("ngang", "phu_de_ngang")) if "y" in (D.get(q) or {})}
    for k in X:
        L, C, tv, lao = soat_may(X[k], k, PD); het += L; print(f"{k}: {len(X[k]['may'])} doan may, nhip trung vi {tv:.2f} giay, lao {lao:.0%}")
        for x in L: print("[LOI]", x)
        for x in C: print("[CANH BAO]", x)
    ids = [s["id"] for s in D["scenes"]]; kc = X[ks[0]]["canh"]
    if [c["id"] for c in kc] != ids: sys.exit(f"[LOI] ham canh trong canh.py {[c['id'] for c in kc]} phai cung ten, cung thu tu voi scenes.json {ids}")
    ra += ["| Cảnh | Giây | Lời | Ý | Hành động | Tiền cảnh / trung / hậu | Nguồn sáng chính |", "|---|---|---|---|---|---|---|"]
    for s, c in zip(D["scenes"], kc): l = B["lop"][s["id"]]; ra.append(f"| {s['id']} | {c['st']:.1f}-{c['en']:.1f} | {s['narration']} | {s['y']} | {s['viec']} | {l['tien']} / {l['trung']} / {l['hau']} | {l['sang']} |")
    for k, t in ((k, TI_LE[k]) for k in ks): ra += ["", f"## Máy quay {t}", "", "| Giây | Cỡ | Góc nhìn (fov) | Lý do |", "|---|---|---|---|"] + [f"| {d['t']:.2f} | {d['co']} | {d['fov']:.0f} | {d['vi']} |" for d in X[k]["may"]]
    ra += ["", "## Đạo cụ vào đúng tiếng", "", "| Giây | Tiếng khóa | Việc |", "|---|---|---|"] + [f"| {e['giay']:.2f} | {e['cum']} | {e['mota']} |" for e in X[ks[0]]["su_kien"]]
    (P / "bang-phan-canh.md").write_text("\n".join(ra) + "\n", encoding="utf-8"); print("[OK]", P / "bang-phan-canh.md")
    if het: sys.exit(1)
    return X

# ---------- cham ----------
def cu(P, f):
    """video dung truoc lan sua cuoi cua hinh, loi, phu de, am thanh"""
    return f.stat().st_mtime < max(q.stat().st_mtime for q in (P / "canh.py", P / "scenes.json", P / "voiceover.wav", *(P / "thuvien").glob("*.py")))
def video(P, kho):
    """ban cuoi neu con moi, khong thi ban xem truoc con moi, khong nua thi ban cu (noi goi tu bao loi)"""
    co = [(P / f, la) for f, la in ((("renders/final_portrait.mp4", "renders/final_landscape.mp4")[kho == "ngang"], "ban cuoi"), (f"renders/nhap{'_ngang' if kho == 'ngang' else ''}.mp4", "ban xem truoc")) if (P / f).exists()]
    return next((x for x in co if not cu(P, x[0])), co[0] if co else (None, None))
def do_hinh(f):
    """do bang diem anh: giay lao (luong quang hoc, phan tram canh ngan moi giay de hai kho cung mot thuoc), cu cat cung, do sang tung khung"""
    import cv2, numpy as np
    c = cv2.VideoCapture(str(f)); fps = c.get(cv2.CAP_PROP_FPS); p = None; V, sang, lech = [], [], []; W = 192 if c.get(3) > c.get(4) else 108; H = 300 - W
    if W == 192: H = 108
    while True:
        ok, a = c.read()
        if not ok: break
        g = cv2.cvtColor(cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY); sang.append(g.mean() / 255)
        if p is not None: v = cv2.calcOpticalFlowFarneback(p, g, None, .5, 4, 21, 2, 5, 1.1, 0); V.append(float(np.median(np.hypot(v[..., 0], v[..., 1]))) / min(W, H) * 100 * fps); lech.append(float(np.abs(g.astype(int) - p).mean()))
        p = g
    V, lech = np.array(V), np.array(lech); s = np.convolve(V, np.ones(3) / 3, "same")
    cat = [i / fps for i in range(2, len(lech) - 2) if lech[i] > 14 and lech[i] > 3.2 * max(lech[i - 1], lech[i + 1], lech[i - 2], lech[i + 2])]   # nhay mot khung, hai ben yen: cat cung
    return fps, np.array(sang), cat, float((s > 25).mean())
TOI_TUONG_DOI, TOI_TUYET_DOI = .6, .22   # khung bi coi la toi bat thuong khi duoi ca hai muc nay
def toi_bat_thuong(sang, fps, chua=()):
    """cac doan (tu giay, den giay, sang thap nhat) toi hon han ca hai phia: trung vi tu 0,5 den 2 giay truoc va sau.
    Canh dem toi deu va chuyen ngay sang dem khong dinh; chua: cac khoang toi co y"""
    import numpy as np
    s = np.asarray(sang); a, b = int(.5 * fps), int(2 * fps); o = []
    for i in range(len(s)):
        g = i / fps; hai = [x for x in (s[max(0, i - b):max(0, i - a)], s[i + a:i + b]) if len(x)]
        if not hai or any(u <= g <= v for u, v in chua): continue
        if s[i] < TOI_TUYET_DOI and s[i] < TOI_TUONG_DOI * min(np.median(x) for x in hai):
            if o and g - o[-1][1] <= .2: o[-1] = (o[-1][0], g, min(o[-1][2], float(s[i])))
            else: o.append((g, g, float(s[i])))
    return o
def cham(P, ks=("doc", "ngang")):
    import cv2, numpy as np
    D = doc(P / "scenes.json"); B = D["thu_bong"]; X = {k: so(P, k) for k in ks}; S = X[ks[0]]; (P / "qa").mkdir(exist_ok=True); K = {}; toi = []
    G = lambda cum: next(S["tu"][i]["s"] for i in range(len(S["tu"])) if [goc(w["w"])[0] for w in S["tu"][i:i + len(goc(cum))]] == goc(cum))
    def dat(i, ok, s): K.setdefault(i, []).append((ok, s))
    dat(1, .40 <= S["dau"] <= .48, f"đầu chiếm {S['dau']:.2f} chiều cao nhân vật (cần 0,40 đến 0,48)")
    co = max((q[4] for c in S["canh"] for q in c["nv"] if q[1] == "chinh"), default=0); dat(1, co >= .22, f"cận nhất: đầu cao {co:.0%} khung (từ 22% mới thấy sợi lông)")
    T = [(x["gi"], G(x["cai"]), G(x["tra"])) for x in B["tro_dua"]]; dat(2, all(b > a for _, a, b in T) and max(b for *_, b in T) > S["dai"] * .66, "; ".join(f"“{g}” cài {a:.1f}, trả {b:.1f} giây" for g, a, b in T))
    v = [0] + [G(c) for c in B["van"]] + [S["dai"]]; k = max(b - a for a, b in zip(v, v[1:])); dat(2, k <= 15, f"khoảng dài nhất không có câu vặn: {k:.1f} giây (tối đa 15)")
    E = S["su_kien"]; xa = []
    for e in E: q = min((abs(t["t"] - e["giay"]) for t in S["tieng"]), default=9); xa.append(max(abs(e["giay"] - e["moc"]), q))
    dat(3, bool(E) and max(xa) <= .101, f"{len(E)} sự kiện, lệch lớn nhất giữa hình, tiếng khóa và tiếng động: {max(xa, default=0):.2f} giây (tối đa 0,10)")
    thieu = [c["id"] for c in S["canh"] if not any(c["st"] - .15 <= e["giay"] < c["en"] for e in E)]; dat(3, not thieu, "mỗi cảnh có ít nhất một sự kiện" + (f": thiếu {', '.join(thieu)}" if thieu else ""))
    for kho in ks:
        f, la = video(P, kho)
        if not f: dat(4, False, f"{kho}: chưa có video để đo"); continue
        if cu(P, f): sys.exit(f"[LOI] {f.name} cu hon canh.py, scenes.json, thuvien/ hoac giong doc: chay lai xem hoac dung roi moi cham")
        fps, sang, cat, lao = do_hinh(f); L, _, tv, _ = soat_may(X[kho], kho)
        dat(4, not cat, f"{kho} ({la}): {len(cat)} cú cắt cứng" + (f" ở {', '.join('%.2f' % c for c in cat)}" if cat else "")); dat(4, 1.4 <= tv <= 3.2 and .03 <= lao <= .20, f"{kho}: nhịp hình trung vị {tv:.2f} giây, đo được máy lao {lao:.0%} thời gian")
        b = G(B["khung"]["den"])
        for a, z, m in toi_bat_thuong(sang, fps, [(G(B["khung"]["tu"]) - .5, b + .3)]):
            toi.append(f"{kho}: khung toi bat thuong {a:.2f} den {z:.2f} giay (sang {m:.2f}, xung quanh sang hon nhieu); xem may co chui vao vat khong")
        tb = float(np.mean(sang)); lang = float(np.mean(sang[int((b - .6) * fps):int(b * fps)])); dat(7, lang <= tb * .75, f"{kho}: ngay trước cú lật sáng {lang:.2f}, trung bình {tb:.2f} ({lang / tb - 1:+.0%}, cần từ -25%)")
        c = cv2.VideoCapture(str(f)); o = []
        for g in [x for q in X[kho]["canh"] for x in (q["st"] + min(.15, (q["en"] - q["st"]) * .1), q["st"] + (q["en"] - q["st"]) * .55)]:
            c.set(cv2.CAP_PROP_POS_FRAMES, int(g * fps)); ok, im = c.read()
            if ok: w = 270 if kho == "doc" else 480; im = cv2.resize(im, (w, w * im.shape[0] // im.shape[1]), interpolation=cv2.INTER_AREA); cv2.putText(im, f"{g:.1f}", (6, 20), 0, .55, (0, 0, 0), 4); cv2.putText(im, f"{g:.1f}", (6, 20), 0, .55, (255, 255, 255), 1); o.append(im)
        n = 8 if kho == "doc" else 4; o += [np.zeros_like(o[0])] * (-len(o) % n); cv2.imwrite(str(P / f"qa/bang-khung-{kho}.jpg"), np.vstack([np.hstack(o[i:i + n]) for i in range(0, len(o), n)]))
    i = next(j for j, w in enumerate(S["tu"]) if abs(w["s"] - G(B["khung"]["den"])) < .01); nghi = S["tu"][i]["s"] - S["tu"][i - 1]["e"]; dat(7, nghi >= .4, f"nghỉ lời {nghi:.2f} giây trước cú lật (cần từ 0,4)")
    dat(5, all(all(B["lop"][s["id"]].get(q) for q in ("tien", "trung", "hau", "sang")) for s in D["scenes"]), "mọi cảnh khai đủ ba lớp và nguồn sáng chính (bang-phan-canh.md); phải nhìn khung hình để xác nhận")
    c = B["soi_chi"]; dat(6, len(c["canh"]) * 3 >= len(D["scenes"]), f"sợi chỉ “{c['gi']}” có ở {len(c['canh'])}/{len(D['scenes'])} cảnh"); src = (P / "canh.py").read_text(encoding="utf-8"); dat(6, "so_nhay(" in src, "có số nhảy" if "so_nhay(" in src else "chưa có số nhảy")
    TEN = ["Thú bông có lông, mặt ít nét, dấu nhận diện", "Lời tỉnh, câu vặn đều, trò đùa trả ở cuối", "Mỗi câu một hành động, đúng tiếng khóa", "Máy một mạch, không cắt cứng", "Sa bàn ba lớp, một nguồn sáng chính", "Sợi chỉ xuyên suốt và số nhảy", "Tông sáng theo hồi, cú khựng trước kết"]
    ra = ["# Chấm 7 yếu tố", "", "Cột “Đo” do script tính. Yếu tố 1, 5 và độ vui của lời vẫn phải nhìn, nghe rồi mới kết luận.", "", "| # | Yếu tố | Đo | Kết quả |", "|---|---|---|---|"]; hong = 0
    for i, t in enumerate(TEN, 1): ok = all(a for a, _ in K[i]); hong += not ok; ra.append(f"| {i} | {t} | {'<br>'.join(('' if a else '**CHƯA:** ') + s for a, s in K[i])} | {'đạt' if ok else 'chưa đạt'} |"); print("[DAT] " if ok else "[CHUA]", i, "; ".join(s for _, s in K[i]))
    for x in toi: print("[CANH BAO]", x)
    if toi: ra += ["", "## Cảnh báo khung tối", ""] + [f"- {x}" for x in toi]
    ra += ["", f"Khổ đã chấm: {', '.join(TI_LE[k] for k in ks)}. Khung hình: " + ", ".join(f"`qa/bang-khung-{k}.jpg`" for k in ks) + " (mỗi cảnh hai khung: ngay đầu và giữa)."]; (P / "qa/cham.md").write_text("\n".join(ra) + "\n", encoding="utf-8"); print("[OK]", P / "qa/cham.md"); return hong

def chen_bia(f, b, kho):
    """ve tieu de len anh bia da dung. Mac dinh chu nam duoi (nhan vat thuong o nua tren), day chu o 86% (9:16, luoi trang ca nhan cat 3:4) hoac 90% (16:9, goc duoi co nhan thoi luong);
    y, y_ngang: mep tren cua chu theo chieu cao khung"""
    from PIL import Image, ImageDraw, ImageFont
    sys.path.append(str(AD() / "engine")); import chuan_bi; chuan_bi.phong()
    o = b if isinstance(b, dict) else {"chu": b}; dung = kho == "doc"; im = Image.open(f).convert("RGB"); W, H = im.size; d = ImageDraw.Draw(im)
    y = o.get("y" if dung else "y_ngang"); rong, hang = W * (.80 if dung else .86), 3 if dung else 2; px = int(W * (.105 if dung else .068))
    while True:
        ch = ImageFont.truetype(str(chuan_bi.FONT_DIR / "BeVietnamPro-Black.ttf"), px); vien = max(3, px // 9)
        def xep(r):
            ds = []
            for doan in unicodedata.normalize("NFC", o["chu"]).upper().split("|"):   # | ep xuong dong
                dong = ""
                for w in doan.split():
                    thu = f"{dong} {w}".strip()
                    if dong and d.textlength(thu, font=ch) + 2 * vien > r: ds.append(dong); dong = w
                    else: dong = thu
                if dong: ds.append(dong)
            return ds
        ds = xep(rong)
        if len(ds) <= hang and all(d.textlength(x, font=ch) + 2 * vien <= rong for x in ds):
            r = rong
            while r > W * .2 and len(xep(r * .97)) == len(ds) and all(d.textlength(x, font=ch) + 2 * vien <= r * .97 for x in xep(r * .97)): r *= .97   # cac dong dai gan bang nhau
            ds = xep(r); break
        px -= 4
        if px < W * .04: sys.exit(f"[LOI] thu_bong.bia_chu dai qua, rut ngan: {o['chu']}")
    tren = H * float(y) if y is not None else H * (.86 if dung else .90) - len(ds) * px * 1.3
    for i, x in enumerate(ds): d.text((W / 2, tren + i * px * 1.3), x, font=ch, fill=(255, 224, 110), anchor="ma", stroke_width=vien, stroke_fill=(34, 18, 10))
    im.save(f); print("[OK] tieu de:", f)
def bia(P, ks):
    b = (doc(P / "scenes.json").get("thu_bong") or {}).get("bia_chu")
    for k in ks:
        ad(P, "bia", k)
        if b: chen_bia(P / ("bia_ngang.png" if k == "ngang" else "bia.png"), b, k)

def giao(P, ks=("doc", "ngang")):
    khoa(P)
    for f in ("metadata.md", "credits.md", "kiem-chung.md", "bang-phan-canh.md"):
        if not (P / f).exists(): sys.exit(f"[LOI] thieu {f}")
    b = (P / "bang-phan-canh.md").read_text(encoding="utf-8"); t = [k for k in ks if f"## Máy quay {TI_LE[k]}" not in b]   # xem, bang mot kho ghi de bang cua ca hai
    if t: sys.exit(f"[LOI] bang-phan-canh.md thieu kho {', '.join(t)}: chay bang cho du kho se giao")
    for k in ks:
        f, la = video(P, k)
        if la != "ban cuoi" or cu(P, f): sys.exit(f"[LOI] ban cuoi {k} chua co hoac cu hon canh.py, scenes.json, thuvien/, giong doc: chay dung")
        ad(P, "kiem", k, dung=False)
    if (doc(P / "scenes.json").get("thu_bong") or {}).get("bia_chu"): bia(P, ks)   # anh bia trong goi phai co tieu de hien tai
    ad(P, "giao"); O = P / "output"
    for k, t in (("doc", "9x16"), ("ngang", "16x9")):   # an-du-3d giao moi kho da dung; bo kho khong chon (chua kiem)
        if k not in ks: (O / f"{P.name}_{t}.mp4").unlink(missing_ok=True); (O / f"bia_{t}.png").unlink(missing_ok=True)
    shutil.copy(P / "bang-phan-canh.md", O)
    if (P / "qa/cham.md").exists():
        c = re.search(r"Khổ đã chấm: ([^.]*)\.", (P / "qa/cham.md").read_text(encoding="utf-8")); t = [k for k in ks if not c or TI_LE[k] not in c[1]]
        if t: print(f"[CANH BAO] qa/cham.md chua cham kho {', '.join(t)}: khong dua vao goi, chay cham cho du kho roi giao lai")
        else: shutil.copy(P / "qa/cham.md", O)
    print("[OK] goi giao:", *sorted(f.name for f in O.iterdir()))

def main():
    if len(sys.argv) < 3 or sys.argv[1] in ("-h", "--help"): sys.exit(__doc__)
    v, P, a = sys.argv[1], Path(sys.argv[2]).expanduser().resolve(), sys.argv[3:]
    if v == "moi":
        if P.exists() and any(P.iterdir()): sys.exit(f"[LOI] {P} da co, khong ghi de")
        shutil.copytree(SK / "vi-du/cho-noi", P, dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__")); print("[OK]", P, ": thay toan bo scenes.json va canh.py bang noi dung cua ban"); return
    if not (P / "scenes.json").exists(): sys.exit(f"[LOI] khong thay {P / 'scenes.json'}")
    if v == "loi": loi(P)
    elif v == "tieng": loi(P); khoa(P); ad(P, "tieng")
    elif v == "moc": khoa(P); ad(P, "moc")
    elif v == "bang": bang(P, khos(a))
    elif v == "khung": ad(P, "thu", *a)
    elif v == "xem": bang(P, khos(a)); [ad(P, "nhap", k) for k in khos(a)]
    elif v == "dung": khoa(P); [ad(P, "cuoi", k) for k in khos(a)]
    elif v == "tron": khoa(P); [ad(P, "tron", k) for k in khos(a)]
    elif v == "bia": bia(P, khos(a))
    elif v == "cham": sys.exit(1 if cham(P, khos(a)) else 0)
    elif v == "giao": giao(P, khos(a))
    else: sys.exit(__doc__)
if __name__ == "__main__": main()
