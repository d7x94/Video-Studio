#!/usr/bin/env python3
"""Chay loat clip chibi kho doc: dung va kiem tung du an, roi render tuan tu.

Dung:  python3 lam_loat.py soat PROJECT [PROJECT ...] [--giay 60]   # TRUOC tts.py: tu moc, nhan vat, con vat, uoc thoi luong
       python3 lam_loat.py dung PROJECT [PROJECT ...]     # khuon_canh --loat, inject, hyperframes check, kiem bo cuc, anh khung hinh
       python3 lam_loat.py render PROJECT [PROJECT ...] [--nhac vui]   # render, nhac, chuan am, srt, check_output
Can truoc: tts.py, casting.json, tools/canh.js. Moi du an in mot dong ket qua; chi tiet o PROJECT/qa/loat-*.log.
       python3 lam_loat.py tron PROJECT [...] [--giao THU_MUC]   # render + bia (bia.json) + goi + bang tong ket, mot lenh
       (goi, tron them --so-lieu SO_LIEU.json [--ten X] de ghi chi phi dot nay, xem do_chi_phi.py)
       python3 lam_loat.py bao PROJECT [...]              # bang tong ket: thoi luong, render, bo cuc, bia
       python3 lam_loat.py goi PROJECT [PROJECT ...] [--giao THU_MUC]  # credits.md (neu chua co) + package.py; viet metadata.md vao PROJECT truoc khi goi
render bi ngat (may khoi dong lai) thi chay lai dung lenh cu: du an da DAT va build khong doi duoc bo qua.
Chay render SAU khi dung xong het: render chay cung luc voi kiem bo cuc hay chup anh cham han.
Lenh dai (hon 2 du an) thi chay nen. Ma thoat 1 neu co du an khong dat.
Chay nen bang `setsid nohup ... &`: neu shell goi lenh thoat som, render.sh bi huy (`render_cancelled_parent_exited`);
render() tu thu lai mot lan khi gap loi nay. Moi lenh con chay trong phien rieng nen Ctrl+C hay kill lam_loat.py KHONG dung
lenh con dang chay: dung han thi `pkill -f "hyperframes render"`.
"""
import argparse
from datetime import date
import hashlib
import json
import os
import re
import shlex
import shutil
import subprocess
import sys
import time
from pathlib import Path

S = Path(__file__).resolve().parent
ENV = Path(os.environ.get("STUDIO_HOME", Path.home() / "studio")) / "studio.env"
py = sys.executable


def chay(log, cwd, *lenh):
    """Chay mot lenh (co studio.env), ghi vao log; tra True neu thoat 0."""
    cau = f"source {shlex.quote(str(ENV))} && " + shlex.join(map(str, lenh))
    log.write(f"\n$ {shlex.join(map(str, lenh))}\n")
    log.flush()
    return subprocess.run(["bash", "-c", cau], cwd=cwd, stdout=log, stderr=subprocess.STDOUT,
                          start_new_session=True).returncode == 0


# So tu moi giay do tu timeline.json cua 11 du an chibi ngay 16/12/2026 (giong Hai Dang, rut_lang 0.3, toc do 0.97-1.05):
# 3,85 den 4,2 khi quy ve toc do 1.0; lay 4,05. Giong khac chua do nen khong uoc.
TU_MOI_GIAY = {"Hải Đăng": 4.05}


def soat_js(js, do_hoa, thu_vien):
    """Hai loi JS hay gap ma khong soat thi phai dung ca composition moi biet: ve() dung bk, fr... ma quen khai bao trong
    ({...}), va canh.js/do-hoa.js khai bao trung ten voi template hay canh-loat.js."""
    loi = []
    cam_ten = {"DUR", "T", "C", "K", "tl", "state"} | set(re.findall(r"^(?:const|let|function)\s+([A-Za-z_]\w*)", thu_vien, re.M))
    for ten, ma in (("canh.js", js), ("do-hoa.js", do_hoa)):
        for x in sorted(set(re.findall(r"^(?:const|let|class)\s+([A-Za-z_]\w*)", ma, re.M)) & cam_ten):
            loi.append(f"{ten}: '{x}' trung ten da co trong template hoac canh-loat.js, doi ten")
    dung_cach = {"bk": r"\(\s*bk\b", "fr": r"\(\s*fr\b", "ppl": r"\bppl\[", "M": r"\bM\(", "t": r"(?<![.\w])t\(\s*[\"']"}
    for k in re.split(r'(?=\bcanh\(\s*")', js)[1:]:
        sid = re.match(r'canh\(\s*"([^"]+)"', k).group(1)
        m = re.search(r"\bve:\s*\(\s*\{([^}]*)\}\s*\)\s*=>", k)
        if not m:
            continue
        co = {x.split(":")[0].strip() for x in m.group(1).split(",")}
        than = k[m.end():]
        for x, mau in dung_cach.items():
            if x not in co and re.search(mau, than) and not re.search(r"\b(?:const|let)\s+" + x + r"\b", than):
                loi.append(f"{sid}: ve() dung '{x}' nhung khong khai bao trong ({{...}})")
    return loi


def soat(p, log, giay=None):
    """Soat truoc khi long tieng (vai giay, khong can timeline.json): loi nao o day thi khoi mat cong tts roi moi biet."""
    sys.path.insert(0, str(S))
    import khuon_canh as K
    from tts import DEFAULT_VOICE
    d = json.loads((p / "scenes.json").read_text(encoding="utf-8"))
    js = (p / "tools" / "canh.js").read_text(encoding="utf-8")
    hinh = p / "tools" / "do-hoa.js"
    # moc t("...") khop voi chu phu de (so viet dang chuan) sau khi long tieng, nen soat theo phu-de neu co
    W = {s["id"]: [[w] for w in K.nfc(s.get("subtitle") or s["narration"]).split()] for s in d["scenes"]}
    loi = K.kiem_loat(K.nfc(js), W, set(K.casting_js(p)))
    loi += [f"{i}: chua co canh() trong tools/canh.js" for i in W if not re.search(r'\bcanh\(\s*"' + i + '"', js)]
    thu_vien = (S.parent / "assets" / "boi-canh" / "canh-loat.js").read_text(encoding="utf-8")
    bon = thu_vien.split("const THU = {", 1)[1].split("\n};", 1)[0]
    loai = set(re.findall(r'(\w+):\{m:', bon)) | set(re.findall(r'k===?"(\w+)"', thu_vien.split("function thuKhac", 1)[1].split("const THU_CO")[0]))
    do_hoa = hinh.read_text(encoding="utf-8") if hinh.exists() else ""
    loi += soat_js(js, do_hoa, thu_vien)
    tat = js + do_hoa
    dung_thu = re.findall(r'\bh_thu\(\s*\w+\s*,\s*"(\w+)"', tat) + re.findall(r'\bV_THU\(\s*"(\w+)"', tat)
    loi += [f"khong co con vat '{x}' (co: {', '.join(sorted(loai))})" for x in sorted(set(dung_thu) - loai)]
    so_tu = sum(len(K.nfc(s["narration"]).split()) for s in d["scenes"])
    uoc = f"{so_tu} tu"
    # moi canh theo giong, toc do, rut_lang cua chinh no (mac dinh lay o dau file, giong nhu tts.py)
    giong = d.get("voice") or DEFAULT_VOICE
    t, khong = 0.0, set()
    for s in d["scenes"]:
        g = s.get("voice") or giong
        if g not in TU_MOI_GIAY or not s.get("rut_lang", d.get("rut_lang")):
            khong.add(g if g not in TU_MOI_GIAY else "khong co rut_lang")
            continue
        t += len(K.nfc(s["narration"]).split()) / TU_MOI_GIAY[g] / float(s.get("speed", d.get("speed", 1.0)))
    if khong:
        uoc += f", khong uoc duoc thoi luong ({', '.join(sorted(khong))}; chi do cho {', '.join(TU_MOI_GIAY)} co rut_lang)"
        if giay:
            print(f"  [CHU Y] --giay {giay:.0f} khong kiem duoc, doi chieu thoi luong sau khi long tieng")
    else:
        toc = so_tu / t if t else 0
        uoc += f", uoc khoang {t:.0f} giay"
        if giay and abs(t - giay) > 0.08 * giay:
            loi.append(f"uoc {t:.0f} giay, muc tieu {giay:.0f}: {'them' if t < giay else 'bot'} khoang {abs(giay - t) * toc:.0f} tu")
    for x in loi:
        log.write(x + "\n")
        print("  " + x)
    print(f"  {p.name}: {uoc}")
    return "soat (sua roi chay lai)" if loi else None


def giao(p, dich):
    """Chep video va anh bia sang thu muc giao voi ten doc duoc, lay tu "title" trong scenes.json."""
    ten = json.loads((p / "scenes.json").read_text(encoding="utf-8")).get("title") or p.name
    ten = " ".join(re.sub(r"[^\w .-]", " ", ten).split()).title()
    dich.mkdir(parents=True, exist_ok=True)
    for nguon, moi in ((p / "renders" / "final_portrait.mp4", f"{ten} 9x16.mp4"), (p / "bia_9x16.png", f"{ten} bia.png")):
        if nguon.exists():
            shutil.copy2(nguon, dich / moi)
            print(f"  {dich / moi}")
        else:
            print(f"  [THIEU] {nguon}")


def dung(p, log):
    b = p / "build" / "portrait"
    if not b.is_dir() and not chay(log, p, "bash", S / "new_project.sh", p, "portrait", "chibi"):
        return "new_project.sh"
    for ten, cwd, lenh in (
            ("khuon_canh.py", p, (py, S / "khuon_canh.py", p, "--que", "--loat")),
            ("inject.py", p, (py, S / "inject.py", "timeline.json", "build/portrait/index.html", "--cum-ngan", "--cum-y", "0.78")),
            ("hyperframes check", b, ("hyperframes", "check")),
            ("kiem_bo_cuc.py", p, (py, S / "kiem_bo_cuc.py", "build/portrait", "--json", "qa/bo-cuc-portrait.json"))):
        if not chay(log, cwd, *lenh):
            return ten
    tl = json.loads((p / "timeline.json").read_text(encoding="utf-8"))["scenes"]
    moc = ",".join(str(round(s["visual_start"] + s["visual_duration"] * 0.82, 2)) for s in tl)
    shutil.rmtree(p / "qa" / "snap", ignore_errors=True)
    if not chay(log, b, "hyperframes", "snapshot", "--at", moc, "--no-end", "-o", "../../qa/snap"):
        return "hyperframes snapshot"
    return None


def dau_van(p, nhac):
    """Dau cua dau vao render: moi file trong build/portrait va kieu nhac. Khop thi ban render cu con dung."""
    h = hashlib.sha256(nhac.encode())
    b = p / "build" / "portrait"
    for f in sorted(b.rglob("*")):
        if f.is_file() and not any(x.startswith(".") or x == "snapshots" for x in f.relative_to(b).parts):
            h.update(str(f.relative_to(b)).encode() + b"\0" + f.read_bytes())
    return h.hexdigest()


def con_dung(p, dau):
    """True neu ban cuoi dang co ung voi dau van nay. Buoc dung ghi lai build/ voi gio moi du noi dung khong doi, nen dat lai gio ban
    cuoi (va ban khong nhac, phai cung gio: xem nhac_nen.py) de package.py khong coi la ban cu."""
    v, xong = p / "renders" / "final_portrait.mp4", p / "qa" / "loat-render.ok"
    if not (v.exists() and xong.exists() and xong.read_text() == dau):
        return False
    gio = time.time()
    for f in (v, v.with_name(v.stem + ".khong-nhac.mp4")):
        if f.exists():
            os.utime(f, (gio, gio))
    return True


def render(p, log, nhac, lai=False):
    out = "renders/final_portrait.mp4"
    xong = p / "qa" / "loat-render.ok"
    dau = dau_van(p, nhac)
    if not lai and con_dung(p, dau):
        log.write("[BO QUA] da render va dat voi dung dau vao nay (--lai de render lai)\n")
        return None
    xong.unlink(missing_ok=True)
    buoc = [("render.sh", ("bash", S / "render.sh", "build/portrait", "final", out))]
    if nhac != "khong":
        buoc.append(("nhac_nen.py", (py, S / "nhac_nen.py", p, "--kieu", nhac)))
    buoc.append(("chuan_am.sh", ("bash", S / "chuan_am.sh", out)))
    for ten, lenh in buoc:
        ok = chay(log, p, *lenh)
        if not ok and ten == "render.sh" and "render_cancelled" in (p / "qa" / "loat-render.log").read_text(encoding="utf-8", errors="ignore"):
            log.write("\n[THU LAI] render bi huy (render_cancelled), chay lai mot lan\n")
            ok = chay(log, p, *lenh)
        if not ok:
            return ten
    shutil.copy2(p / "build/portrait/phu-de.srt", p / "phu-de.srt")
    if not chay(log, p, py, S / "check_output.py", "timeline.json", out, "--frames", "qa/portrait",
                "--srt", "phu-de.srt", "--chuan-am"):
        return "check_output.py"
    xong.write_text(dau)
    (p / "qa" / "loat-render.nhac").write_text(nhac)
    return None


def ok_nhac(p):
    f = p / "qa" / "loat-render.nhac"
    return f.read_text() if f.exists() else "vui"


def goi(p, log):
    """Viet PROJECT/credits.md (neu chua co) tu casting.json/timeline.json, roi package.py chep no vao output/.
    Chi dung cho loat lam bang lam_loat.py render (nhac do nhac_nen.py sang tac); dung nhac nguoi dung thi tu viet credits.md."""
    cr = p / "credits.md"
    if not cr.exists():
        cj = json.loads((p / "casting.json").read_text(encoding="utf-8"))
        vai = cj if isinstance(cj, list) else (cj.get("vai") or cj.get("roles") or [])
        nv = ", ".join(sorted({v["character"] for v in vai if v.get("character")}))
        tl = json.loads((p / "timeline.json").read_text(encoding="utf-8"))
        giong = ", ".join(tl.get("voices") or [tl["voice"]])
        nhac = ("do studio tự sáng tác bằng code (nhac_nen.py)" if (p / "audio" / "nhac-nen.wav").exists() else "không có")
        cr.write_text(f"# Credits: {p.name}\n\n"
                      f"- Giọng đọc: VieNeu, giọng {giong}; giữ nguyên watermark âm thanh mặc định.\n"
                      f"- Nhân vật chibi ({nv}): đồ họa tự vẽ của studio (SVG).\n"
                      "- Bối cảnh và đạo cụ: đồ họa tự vẽ của studio (SVG).\n"
                      f"- Nhạc nền: {nhac}.\n"
                      "- Dựng hình: HyperFrames.\n", encoding="utf-8")
    con_dung(p, dau_van(p, ok_nhac(p)))
    if not chay(log, p, py, S / "package.py", p):
        return "package.py"
    return None


def bia(p, log):
    """Lam bia tu PROJECT/bia.json: {"canh": "s01", "tieu_de": "DONG 1|DONG 2", "phu": "...", "dau": "...", "co": 0.85}.
    Khong co bia.json thi giu bia dang co."""
    f = p / "bia.json"
    if not f.exists():
        return None
    d = json.loads(f.read_text(encoding="utf-8"))
    lenh = [py, S / "anh_bia.py", p, "--canh", d.get("canh", "s01"), "--tieu-de", d["tieu_de"]]
    for k in ("phu", "dau", "co", "an"):
        if d.get(k):
            lenh += [f"--{k}", str(d[k])]
    return None if chay(log, p, *lenh) else "anh_bia.py"


def tron(p, log, nhac, lai=False):
    """render, bia, goi trong mot lan chay, khong can AI chen giua cac buoc."""
    return render(p, log, nhac, lai) or bia(p, log) or goi(p, log)


def bao(ds):
    """Mot bang chu cho ca loat: thay cho viec mo tung log."""
    print("du an | giay | render | loi bo cuc | canh bao bo cuc | bia")
    for p in ds:
        tl = p / "timeline.json"
        giay = f"{json.loads(tl.read_text(encoding='utf-8'))['total']:.0f}" if tl.exists() else "-"
        ok = p / "qa" / "loat-render.ok"
        dat = ("DAT" if ok.read_text() == dau_van(p, ok_nhac(p)) else "CU") if ok.exists() else "CHUA"
        bc = p / "qa" / "bo-cuc-portrait.json"
        muc = [i.get("level") for i in json.loads(bc.read_text(encoding="utf-8")).get("items", [])] if bc.exists() else None
        n_loi = "-" if muc is None else muc.count("LOI")
        print(f"{p.name} | {giay} | {dat} | {n_loi} | {'-' if muc is None else len(muc) - n_loi} | "
              f"{'co' if (p / 'bia_9x16.png').exists() else 'THIEU'}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("viec", choices=["soat", "dung", "render", "goi", "tron", "bao"])
    ap.add_argument("du_an", nargs="+")
    ap.add_argument("--nhac", default="vui", help="kieu nhac_nen.py, hoac 'khong'")
    ap.add_argument("--lai", action="store_true", help="render lai ca du an da dat")
    ap.add_argument("--giay", type=float, help="soat: thoi luong muc tieu")
    ap.add_argument("--giao", help="goi: chep video va anh bia sang thu muc nay")
    ap.add_argument("--so-lieu", help="goi, tron: file so lieu token cua phien, ghi vao so chi phi (do_chi_phi.py)")
    ap.add_argument("--ten", help="ten dot trong so chi phi, mac dinh <ngay>-<du an dau>")
    a = ap.parse_args()
    if a.so_lieu:
        if a.viec not in ("goi", "tron"):
            ap.error("--so-lieu chi dung voi goi hoac tron")
        if not Path(a.so_lieu).expanduser().is_file():     # bao truoc khi render lau
            ap.error(f"khong thay file so lieu: {a.so_lieu}")
    if a.viec == "bao":
        bao([Path(d).expanduser().resolve() for d in a.du_an])
        return
    hong, dat = 0, []
    for d in a.du_an:
        p = Path(d).expanduser().resolve()
        (p / "qa").mkdir(parents=True, exist_ok=True)
        f = p / "qa" / f"loat-{a.viec}.log"
        with f.open("w", encoding="utf-8") as log:
            loi = {"soat": lambda: soat(p, log, a.giay), "dung": lambda: dung(p, log), "render": lambda: render(p, log, a.nhac, a.lai), "goi": lambda: goi(p, log), "tron": lambda: tron(p, log, a.nhac, a.lai)}[a.viec]()
        if a.viec in ("goi", "tron") and a.giao and not loi:
            giao(p, Path(a.giao).expanduser().resolve())
        hong += bool(loi)
        if not loi:
            dat.append(p)
        print(f"[{'LOI' if loi else 'DAT'}] {p.name}" + (f": {loi}, xem {f}" if loi else ""), flush=True)
    if a.viec == "dung" and dat:      # mot lan ghep cho ca loat, chi canh da doi so voi lan xem truoc
        if subprocess.run([py, str(S / "xem_nhanh.py"), *map(str, dat), "--doi", "-o", str(dat[0].parent / "_xem")]).returncode:
            print("[LOI] xem_nhanh.py khong ghep duoc anh (xem dong [LOI] o tren)", flush=True)
            hong += 1
    if a.viec == "tron":
        bao([Path(d).expanduser().resolve() for d in a.du_an])
    if a.so_lieu and dat:      # so video = so du an goi xong
        ten = a.ten or f"{date.today().isoformat()}-{dat[0].name}"
        hong += subprocess.run([py, str(S / "do_chi_phi.py"), str(Path(a.so_lieu).expanduser()),
                                "--ten", ten, "--video", str(len(dat))]).returncode != 0
    sys.exit(1 if hong else 0)


if __name__ == "__main__":
    main()
