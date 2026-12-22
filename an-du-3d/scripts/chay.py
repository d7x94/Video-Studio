#!/usr/bin/env python3
"""Mot lenh tu kich ban den goi giao cho kieu an-du-3d.

Dung:
  python3 chay.py DU_AN tieng              # long tieng (VieNeu cua video-studio), tinh moc tung tieng, ghi nhip.json
  python3 chay.py DU_AN moc                # tinh lai moc tu tieng da co (sau giong.py hoac sua scenes.json phan phu de, am thanh)
  python3 chay.py DU_AN thu [1.2,3.4]      # khong tham so: build/thu.jpg hai khung moi canh; co giay: PNG co that
  python3 chay.py DU_AN nhap               # ban xem truoc ve 360x640, 15 khung/giay, co tieng
  python3 chay.py DU_AN cuoi [s01,s07]     # ban cuoi 1080x1920, 30 khung/giay; chi dung lai canh da doi. Co ma canh thi ep dung lai
  python3 chay.py DU_AN tron               # chi tron lai nhac, tieng dong (khong dung hinh)
  python3 chay.py DU_AN kiem               # soat kich ban, phu de, nguon, bien cat mep, do dai canh, chop hinh
  python3 chay.py DU_AN giao               # output/: mp4, srt, bia, nguon

DU_AN gom scenes.json va canh.py (xem vi-du/bao-gao). Can cai kem skill video-studio va da chay setup.sh cua no.
"""
import json, re, shutil, subprocess as sp, sys, unicodedata, zipfile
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
    kq = {"dai": dai, "tu": tu, "cum": cum, "seed": D.get("seed", 8), "coChu": D.get("co_chu", .052), "caoChu": D.get("cao_chu", .76), "nhac": D.get("nhac", {}), "cat": [[t(c) + a, t(c) + a + b] for c, a, b in D.get("nhac", {}).get("cat", [])],
          "tieng": [{"k": x[0], "t": round(t(x[1]) + x[2], 3), "g": x[3], **({"d": x[4]} if len(x) > 4 else {})} for x in D.get("tieng", [])]}
    (P / "nhip.json").write_text(json.dumps(kq, ensure_ascii=False, indent=0), encoding="utf-8"); return kq
def srt(P, N):
    f = lambda t: f"{int(t // 3600):02}:{int(t // 60 % 60):02}:{int(t % 60):02},{int(t * 1000 % 1000):03}"; C = N["cum"]
    (P / "phu-de.srt").write_text("\n".join(f"{i + 1}\n{f(c['s'])} --> {f(min(c['e'] + .25, C[i + 1]['s'] if i + 1 < len(C) else 1e9))}\n{' '.join(w['w'] for w in c['tu'])}\n" for i, c in enumerate(C)), encoding="utf-8")
def render(P, *a):
    chay("python3", SK / "engine/render.py", P, *a)
def ghep(P, hinh, ra):
    chay("python3", SK / "scripts/am_thanh.py", P); (P / "renders").mkdir(exist_ok=True); chay("ffmpeg", "-v", "error", "-y", "-i", P / "build" / hinh, "-i", P / "build/am.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", P / "renders" / ra); chay("bash", vs() / "scripts/chuan_am.sh", P / "renders" / ra); print("[OK]", P / "renders" / ra)
def kiem(P):
    N = nhip(P); D = json.loads((P / "scenes.json").read_text(encoding="utf-8")); loi = 0; n = len(N["tu"]); noi = N["tu"][-1]["e"] - N["tu"][0]["s"]
    def b(ok, s): print("[DAT] " if ok else "[XEM] ", s); return 0 if ok else 1
    loi += b(3.0 <= n / noi <= 4.6, f"toc do {n / noi:.2f} tieng/giay (mau 3,2; khoang hop ly 3,0 den 4,6)"); loi += b(N["tu"][0]["s"] <= .35, f"loi bat dau o {N['tu'][0]['s']:.2f} giay"); d = [len(c["tu"]) for c in N["cum"]]; loi += b(max(d) <= 7, f"cum phu de dai nhat {max(d)} tieng, trung binh {sum(d) / len(d):.1f} (mau 3,7)")
    loi += b(len(N["cat"]) >= 1, f"{len(N['cat'])} khoang tat nhac truoc cu lat")
    thieu = thieu_nguon(D); loi += b(not thieu, "moi khang dinh co so lieu deu ghi nguon" + ("" if not thieu else ": THIEU " + "; ".join(thieu)))
    f = P / "renders/final_portrait.mp4"
    loi += 1 if sp.run(["python3", str(SK / "scripts/soi.py"), str(P), *(["video"] if f.exists() else [])]).returncode else 0
    if f.exists(): sp.run(["python3", str(SK / "scripts/do_clip.py"), str(f)])
    return loi
def main():
    if len(sys.argv) < 3: sys.exit(__doc__)
    P, v, x = Path(sys.argv[1]).resolve(), sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None
    if v == "tieng": tieng(P)
    elif v == "moc": chay("python3", vs() / "scripts/moc_tu.py", P, stdout=sp.DEVNULL); nhip(P)
    elif v == "thu": nhip(P); render(P, "thu", *([x] if x else []))
    elif v == "nhap": nhip(P); render(P, "video", "360", "640", "15", "10", "nhap"); ghep(P, "nhap.mp4", "nhap.mp4")
    elif v == "cuoi": srt(P, nhip(P)); render(P, "video", "1080", "1920", "30", "15", "cuoi", *(x.split(",") if x else [])); ghep(P, "cuoi.mp4", "final_portrait.mp4")
    elif v == "tron": nhip(P); ghep(P, "cuoi.mp4", "final_portrait.mp4")
    elif v == "kiem": sys.exit(1 if kiem(P) else 0)
    elif v == "giao":
        O = P / "output"; shutil.rmtree(O, ignore_errors=True); O.mkdir(); s = P.name; shutil.copy(P / "renders/final_portrait.mp4", O / f"{s}_9x16.mp4"); t = json.loads((P / "scenes.json").read_text()).get("bia", 1.0); chay("ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", O / f"{s}_9x16.mp4", "-frames:v", "1", O / "bia_9x16.png")
        for f in ("phu-de.srt", "metadata.md", "kiem-chung.md", "credits.md"): (P / f).exists() and shutil.copy(P / f, O)
        with zipfile.ZipFile(O / "du-an-nguon.zip", "w", zipfile.ZIP_DEFLATED) as z: [z.write(f, f.relative_to(P)) for f in P.rglob("*") if f.is_file() and f.suffix != ".mp4" and not {"output", "renders", "thu"} & set(f.relative_to(P).parts)]
        print("[OK]", *[f.name for f in sorted(O.iterdir())])
    else: sys.exit(__doc__)
main()
