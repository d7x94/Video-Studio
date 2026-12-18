#!/usr/bin/env python3
"""Thu vien ho so vai va tinh cach: vai, tinh cach da dung o video truoc, luu de video sau dung lai.

Ba lop: nhan vat (dien vien co dinh trong dan: mat, dang, giong), skin (trang phuc), tinh cach
(cach dien: loi thoai, nhip doc, bieu cam, cu chi). Ho so vai (SKILL/vai/<ma-vai>.json, xem
SKILL/vai/README.md) ghep danh tinh (ho ten, chuc vu, tuoi) voi nhan vat, cac bo do va mot tinh cach.
Tinh cach co san gom trong SKILL/tinh-cach/thu-vien.json (mot mang, de zip skill it file), them duoc
file rieng SKILL/tinh-cach/<ma>.json (xem SKILL/tinh-cach/README.md); tinh cach moi cua mot video de o
PROJECT/tinh-cach/<ma>.json.

Dung:
  python3 vai.py danh-sach [--kieu line-art|chibi|3d]   # in bang ho so vai
  python3 vai.py tinh-cach [PROJECT]                      # in bang tinh cach (thu vien + cua du an)
  python3 vai.py kiem [FILE ...]                          # kiem ho so vai va tinh cach (mac dinh: ca thu vien)
  python3 vai.py kiem-casting PROJECT/casting.json        # kiem casting.json, in khung hien khi doi skin theo canh;
                                                          # vai chibipy co the co `bien_the` (tuoi, trang phuc), xem references/nhan-vat-chibi-py.md
  python3 vai.py ap-giong PROJECT/casting.json PROJECT/scenes.json
                                                          # dat speed theo tinh cach cho canh cua tung vai (canh chua co speed)
  python3 vai.py tinh-cach-js PROJECT OUT.js              # gom tinh cach thanh tinh-cach.js (inject.py goi)
  python3 vai.py xuat PROJECT/casting.json THU_MUC --video SLUG [--ngay YYYY-MM-DD]
                                                          # ghi ho so vai va tinh cach moi tu casting da chot

Dan nhan vat, skin, cu chi doc tu assets/lineart/lineart.js va assets/chibi/chibi.js bang node,
nen luon khop ban build. Thoat ma 1 neu co loi.
"""
import argparse
import datetime as dt
import json
import re
import subprocess
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
LIB = SKILL / "vai"
TC_LIB = SKILL / "tinh-cach"
TC_GOP = "thu-vien.json"  # file gop nhieu tinh cach (mang), chi doc trong TC_LIB
TC_DAC_BIET = {"cu_chi": ("khi-noi", "khi-nghe"), "bieu_cam": ("binh-thuong", "nghe")}
KIEU = ("line-art", "chibi", "3d")
GOC = "goc"  # skin dac biet: bo do khoa trong roster cua nhan vat
TUOI = {"child": (3, 15), "adult": (18, 59), "elder": (60, 100)}
MA = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
CANH = re.compile(r"^s(\d+)$")


def load_cast():
    """Doc roster, skin, cu chi tu ban build (khong doc nguon TS de chay duoc trong skill da cai)."""
    js = (
        "const L = await import(process.argv[1]); const C = await import(process.argv[2]);"
        "console.log(JSON.stringify({"
        "roster: L.ROSTER.map(r => ({id: r.id, name: r.name, role: r.role, build: r.build, sex: r.sex})),"
        "skins: Object.values(L.SKINS).map(s => ({id: s.id, label: s.label})),"
        "gestures: [...L.GESTURES], exprs: [...C.EXPRS], clips: Object.keys(C.MOCAP)}))"
    )
    out = subprocess.run(
        ["node", "--input-type=module", "-e", js,
         (SKILL / "assets/lineart/lineart.js").as_uri(), (SKILL / "assets/chibi/chibi.js").as_uri()],
        capture_output=True, text=True, check=True).stdout
    d = json.loads(out)
    d["roster"] = {r["id"]: r for r in d["roster"]}
    d["skins"] = {s["id"]: s for s in d["skins"]}
    actors = json.loads((SKILL / "assets/sim3d/cast.json").read_text(encoding="utf-8"))["actors"]
    d["actors"] = set(actors)
    d["voices"] = load_voices()
    return d


def load_voices():
    voices = set()
    for line in (SKILL / "references/giong-doc.md").read_text(encoding="utf-8").splitlines():
        m = re.match(r"^\|\s*([^|]+?)\s*\|\s*(Nam|Nữ)\s*\|", line)
        if m:
            voices.add(m.group(1))
    return voices


def read_cards(paths=None):
    files = paths or sorted(p for p in LIB.glob("*.json") if not p.name.startswith("_"))
    cards = {}
    for p in files:
        p = Path(p)
        try:
            cards[p] = json.loads(p.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            cards[p] = {"_loi": f"JSON sai: {e}"}
    return cards


def read_tc(project=None):
    """Tinh cach: thu vien + PROJECT/tinh-cach/. Tra ve {id: (duong dan, du lieu)}; trung id thi bao loi."""
    out, err = {}, []
    dirs = [TC_LIB] + ([Path(project) / "tinh-cach"] if project else [])
    for d in dirs:
        for p in sorted(d.glob("*.json")) if d.is_dir() else []:
            if p.name.startswith("_"):
                continue
            try:
                ds = tc_entries(p)
            except ValueError as e:
                err.append(f"{p}: {e}"); continue
            for t in ds:
                tid = t.get("id")
                if tid in out:
                    err.append(f"{p}: trung id `{tid}` voi {out[tid][0]} (tinh cach moi phai dat ma khac)")
                    continue
                out[tid] = (p, t)
    return out, err


def tc_entries(p):
    """Cac tinh cach trong mot file: file gop thu-vien.json o thu vien la mang, file khac la mot doi tuong."""
    p = Path(p)
    try:
        d = json.loads(p.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        raise ValueError(f"JSON sai: {e}")
    if p.name == TC_GOP and p.resolve().parent == TC_LIB.resolve():
        if not isinstance(d, list) or not all(isinstance(t, dict) for t in d):
            raise ValueError("file gop phai la mang cac tinh cach")
        return d
    if not isinstance(d, dict):
        raise ValueError("moi file tinh cach la mot doi tuong JSON")
    return [d]


def check_tc(t, cast, name="?"):
    err = []
    for k in ("id", "ten", "cu_chi"):
        if not t.get(k):
            err.append(f"thieu `{k}`")
    if t.get("id") and not MA.match(t["id"]):
        err.append(f"id `{t['id']}` chi dung chu thuong khong dau, so, gach noi")
    if t.get("id") and not name.startswith("_") and name not in ("?", TC_GOP, f"{t['id']}.json"):
        err.append(f"ten file phai la {t['id']}.json")
    for k, v in (t.get("cu_chi") or {}).items():
        if not MA.match(k):
            err.append(f"cu_chi: ten `{k}` chi dung chu thuong khong dau, gach noi")
        if v not in cast["gestures"]:
            err.append(f"cu_chi.{k}: `{v}` khong phai cu chi co san ({', '.join(cast['gestures'])})")
    for k, v in (t.get("bieu_cam") or {}).items():
        if not MA.match(k):
            err.append(f"bieu_cam: ten `{k}` chi dung chu thuong khong dau, gach noi")
        if v not in cast["exprs"]:
            err.append(f"bieu_cam.{k}: `{v}` khong phai net mat co san ({', '.join(cast['exprs'])})")
    gi = t.get("giong") or {}
    if "speed" in gi and not (isinstance(gi["speed"], (int, float)) and 0.85 <= gi["speed"] <= 1.15):
        err.append("giong.speed phai trong khoang 0.85 den 1.15")
    if "pause_before" in gi and not (isinstance(gi["pause_before"], (int, float)) and 0 <= gi["pause_before"] <= 1.5):
        err.append("giong.pause_before phai trong khoang 0 den 1.5")
    for c in t.get("dong_tac") or []:
        if c not in cast["clips"]:
            err.append(f"dong_tac `{c}` khong co trong clip chibi ({', '.join(cast['clips'])})")
    return err


def check_card(c, cast, name="?", tcs=None):
    """Tra ve danh sach loi cua mot ho so vai."""
    err = []
    if "_loi" in c:
        return [c["_loi"]]
    for k in ("id", "ho_ten", "chuc_vu", "kieu_hinh", "trang_phuc"):
        if not c.get(k):
            err.append(f"thieu `{k}`")
    if c.get("id") and not MA.match(c["id"]):
        err.append(f"id `{c['id']}` chi dung chu thuong khong dau, so, gach noi")
    if c.get("id") and not name.startswith("_") and name not in ("?", f"{c['id']}.json"):
        err.append(f"ten file phai la {c['id']}.json")
    kieu = c.get("kieu_hinh") or []
    for k in kieu:
        if k not in KIEU:
            err.append(f"kieu_hinh `{k}` khong co (co: {', '.join(KIEU)})")
    hai_d = any(k in ("line-art", "chibi") for k in kieu)
    nv = c.get("nhan_vat")
    if hai_d:
        if nv not in cast["roster"]:
            err.append(f"nhan_vat `{nv}` khong co trong dan line-art/chibi")
        elif c.get("tuoi") is not None:
            lo, hi = TUOI[cast["roster"][nv]["build"]]
            if not (isinstance(c["tuoi"], int) and lo <= c["tuoi"] <= hi):
                err.append(f"tuoi {c['tuoi']} khong hop dang `{cast['roster'][nv]['build']}` cua {nv} ({lo}-{hi})")
    if "3d" in kieu and c.get("dien_vien_3d") not in cast["actors"]:
        err.append(f"dien_vien_3d `{c.get('dien_vien_3d')}` khong co trong assets/sim3d/cast.json")
    if c.get("giong") and c["giong"] not in cast["voices"]:
        err.append(f"giong `{c['giong']}` khong co trong references/giong-doc.md")
    tp = c.get("trang_phuc") or {}
    if hai_d and not isinstance(tp, dict):
        err.append("trang_phuc phai la bang ten-bo-do -> ma skin")
        tp = {}
    for ten, sk in tp.items():
        if not MA.match(ten):
            err.append(f"ten bo do `{ten}` chi dung chu thuong khong dau, gach noi")
        if sk != GOC and sk not in cast["skins"]:
            err.append(f"trang_phuc.{ten}: skin `{sk}` khong co (co: {GOC}, {', '.join(cast['skins'])})")
    if hai_d and "mac-dinh" not in tp:
        err.append("trang_phuc can bo `mac-dinh`")
    tcs = tcs if tcs is not None else read_tc()[0]
    ok = set(cast["gestures"])
    if c.get("tinh_cach"):
        if c["tinh_cach"] not in tcs:
            err.append(f"tinh_cach `{c['tinh_cach']}` khong co trong thu vien SKILL/tinh-cach/")
        else:
            ok |= set(tcs[c["tinh_cach"]][1].get("cu_chi") or {})
    if "chibi" in kieu:
        ok |= {"sweep"} | set(cast["clips"])
    for g in c.get("cu_chi") or []:
        if g not in ok:
            err.append(f"cu_chi `{g}` khong co trong rig hay tinh cach cua vai (dong tac moi phai lam vao rig truoc)")
    for v in c.get("da_dong") or []:
        if not isinstance(v, dict) or not v.get("video"):
            err.append("da_dong: moi muc can `video`")
    return err


def check_library(cards, cast):
    """Loi giua cac ho so: trung id; cung mot nhan vat thi cung mot giong."""
    err = []
    ids, giong = {}, {}
    for p, c in cards.items():
        if "_loi" in c:
            continue
        if c.get("id") in ids:
            err.append(f"{p.name}: trung id voi {ids[c['id']].name}")
        ids[c.get("id")] = p
        nv, g = c.get("nhan_vat"), c.get("giong")
        if nv and g:
            if nv in giong and giong[nv][0] != g:
                err.append(f"{p.name}: {nv} da dung giong `{giong[nv][0]}` o {giong[nv][1]}; mot nhan vat mot giong")
            giong.setdefault(nv, (g, p.name))
    return err


def cmd_danh_sach(a):
    cast = load_cast()
    cards = [c for c in read_cards().values() if "_loi" not in c]
    if a.kieu:
        cards = [c for c in cards if a.kieu in (c.get("kieu_hinh") or [])]
    if not cards:
        print("(thu vien ho so vai chua co vai nao" + (f" cho kieu {a.kieu}" if a.kieu else "") + ")")
        return 0
    print("| Ma vai | Ho ten | Chuc vu | Tuoi | Nhan vat | Giong | Bo do | Kieu hinh | So video |")
    print("|---|---|---|---|---|---|---|---|---|")
    for c in sorted(cards, key=lambda c: c["id"]):
        nv = c.get("nhan_vat") or c.get("dien_vien_3d") or ""
        if nv in cast["roster"]:
            nv = f"{nv} ({cast['roster'][nv]['name']})"
        tp = ", ".join(f"{k}={v}" for k, v in (c.get("trang_phuc") or {}).items())
        print(f"| {c['id']} | {c.get('ho_ten', '')} | {c.get('chuc_vu', '')} | {c.get('tuoi', '')} | {nv} | "
              f"{c.get('giong', '')} | {tp} | {', '.join(c.get('kieu_hinh', []))} | {len(c.get('da_dong') or [])} |")
    return 0


def cmd_kiem(a):
    cast = load_cast()
    tcs, tc_err = read_tc()
    n = 0
    for e in tc_err:
        print(f"[LOI] {e}"); n += 1
    files = [Path(p) for p in a.files]
    tc_files = [p for p in files if p.resolve().parent == TC_LIB.resolve()] if files else sorted({p for p, _ in tcs.values()})
    n_tc = 0
    for p in tc_files:
        try:
            ds = tc_entries(p)
        except ValueError as e:
            print(f"[LOI] tinh-cach/{p.name}: {e}"); n += 1; continue
        for t in ds:
            n_tc += 1
            for e in check_tc(t, cast, p.name):
                print(f"[LOI] tinh-cach/{p.name} ({t.get('id', '?')}): {e}"); n += 1
    files = [p for p in files if p not in tc_files]
    cards = read_cards(files or None) if (files or not a.files) else {}
    for p, c in cards.items():
        for e in check_card(c, cast, p.name):
            print(f"[LOI] {p.name}: {e}"); n += 1
    for e in check_library(read_cards() if a.files else cards, cast):
        print(f"[LOI] {e}"); n += 1
    print(f"{len(cards)} ho so vai, {n_tc} tinh cach, {n} loi" if n
          else f"[OK] {len(cards)} ho so vai, {n_tc} tinh cach hop le")
    return 1 if n else 0


def scene_key(s):
    m = CANH.match(s)
    return int(m.group(1)) if m else 10 ** 6


def check_bien_the(ten, char, bt, project, cast):
    """Vai chibipy dung bien the (cung nhan vat khoa, doi tuoi/trang phuc): bien_the = {ma, tuoi?, trang_phuc?}."""
    err = []
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import chibipy_ve as ve
    lib = json.loads((SKILL / "assets/chibipy/thu-vien.json").read_text(encoding="utf-8"))
    pj = project / "bien-the.json"
    tp_du_an = (json.loads(pj.read_text(encoding="utf-8")).get("trang_phuc") or {}) if pj.exists() else {}
    if not isinstance(bt, dict) or not MA.match(str(bt.get("ma", ""))):
        return [f"{ten}: bien_the can `ma` (chu thuong khong dau, gach noi)"]
    if bt["ma"] in cast["roster"]:
        err.append(f"{ten}: bien_the.ma `{bt['ma']}` trung ma nhan vat khoa")
    if "tuoi" not in bt and "trang_phuc" not in bt:
        if bt["ma"] not in lib.get("bien_the", {}):
            err.append(f"{ten}: bien_the `{bt['ma']}` can tuoi hoac trang_phuc (hoac la ma co trong assets/chibipy/thu-vien.json)")
        return err
    if bt.get("tuoi") and bt["tuoi"] not in ve.TUOI:
        err.append(f"{ten}: bien_the.tuoi `{bt['tuoi']}` khong co ({', '.join(ve.TUOI)})")
    if bt.get("tuoi") not in (None, "tre") and cast["roster"].get(char, {}).get("build") == "child":
        err.append(f"{ten}: {char} la tre em, khong co lop tuoi {bt['tuoi']}")
    tpm = bt.get("trang_phuc")
    if tpm and tpm not in tp_du_an and tpm not in lib.get("trang_phuc", {}):
        err.append(f"{ten}: bien_the.trang_phuc `{tpm}` khong co (bien-the.json cua du an hoac assets/chibipy/thu-vien.json)")
    return err


def check_theo_canh(ten, char, r, project, cast, plan, warn):
    """Vai chibipy doi trang phuc/tuoi theo canh: bien_the_theo_canh {canh: bien the | ma}; moi canh cua vai phai co bien the."""
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import chibipy_ve as ve
    try:
        per, defs = ve.bien_the_theo_canh(r["bien_the_theo_canh"])
    except ValueError as e:
        return [f"{ten}: {e}"]
    err = []
    if r.get("bien_the"):
        err.append(f"{ten}: chon mot trong bien_the va bien_the_theo_canh")
    scenes = sorted(r.get("scenes") or [], key=scene_key)
    if not scenes:
        return err + [f"{ten}: bien_the_theo_canh can danh sach `scenes`"]
    for sc in per:
        if sc not in scenes:
            err.append(f"{ten}: bien_the_theo_canh co canh `{sc}` khong nam trong scenes cua vai")
    for sc in scenes:
        if sc not in per:
            err.append(f"{ten}: canh {sc} chua chot bien the (bien_the_theo_canh phai ghi du moi canh cua vai)")
    for d in defs.values():
        err += check_bien_the(ten, char, d, project, cast)
    if len(defs) > 3:
        warn.append(f"{ten}: hon 3 bien the trong mot video, nguoi xem de nham nguoi")
    runs, cur = [], None
    for sc in scenes:
        ma = per.get(sc)
        if ma is None:
            continue
        if cur and cur[0] == ma:
            cur[1].append(sc)
        else:
            cur = [ma, [sc]]; runs.append(cur)
    if len(runs) > 1 and not err:
        for i, (ma, ss) in enumerate(runs):
            frm = "" if i == 0 else f"from: T.{ss[0]}"
            unt = "" if i == len(runs) - 1 else f"until: T.{runs[i + 1][1][0]}"
            opt = ", ".join(x for x in (frm, unt) if x)
            plan.append(f'{char} [{ss[0]}..{ss[-1]}]: C.add("{ma}", {{ x, y, scale, dir{", " + opt if opt else ""} }})  (cung x, y, dir o hai ban; doi o ranh gioi hai canh luc dung yen)')
    return err


def cmd_kiem_casting(a):
    cast = load_cast()
    data = json.loads(Path(a.casting).read_text(encoding="utf-8"))
    roles = data if isinstance(data, list) else data.get("roles") or data.get("vai") or []
    cards = {c.get("id"): c for c in read_cards().values() if "_loi" not in c}
    project = Path(a.casting).resolve().parent
    tcs, tc_err = read_tc(project)
    err, warn, plan = list(tc_err), [], []
    for tid, (p, t) in tcs.items():
        if p.resolve().parent != TC_LIB.resolve():
            err += [f"tinh-cach/{p.name}: {e}" for e in check_tc(t, cast, p.name)]
    seen_char, seen_voice = {}, {}
    for r in roles:
        ten = r.get("role") or r.get("vai_id") or "?"
        char = r.get("character")
        is3d = "model" in r
        tc = r.get("tinh_cach")
        if tc and tc not in tcs:
            err.append(f"{ten}: tinh_cach `{tc}` khong co (thu vien SKILL/tinh-cach/ hoac {project}/tinh-cach/)")
        if char and not tc:
            warn.append(f"{ten}: chua chot tinh_cach (nhan vat se dien kieu mac dinh)")
        if r.get("bien_the"):
            err += check_bien_the(ten, char, r["bien_the"], project, cast)
        if r.get("bien_the_theo_canh"):
            err += check_theo_canh(ten, char, r, project, cast, plan, warn)
        if char:
            if char not in cast["roster"]:
                err.append(f"{ten}: character `{char}` khong co trong dan")
            if char in seen_char:
                err.append(f"{ten}: {char} da dong vai `{seen_char[char]}`; mot nhan vat mot vai trong mot video")
            seen_char.setdefault(char, ten)
        v = r.get("voice")
        if v:
            if v not in cast["voices"]:
                err.append(f"{ten}: voice `{v}` khong co trong references/giong-doc.md")
            if v in seen_voice:
                err.append(f"{ten}: giong `{v}` trung vai `{seen_voice[v]}`")
            seen_voice.setdefault(v, ten)
        card = None
        if r.get("vai_id"):
            card = cards.get(r["vai_id"])
            if not card:
                err.append(f"{ten}: vai_id `{r['vai_id']}` khong co trong thu vien SKILL/vai/")
            else:
                if char and card.get("nhan_vat") != char:
                    err.append(f"{ten}: ho so vai ghi nhan_vat `{card.get('nhan_vat')}`, casting ghi `{char}`")
                if v and card.get("giong") and card["giong"] != v:
                    err.append(f"{ten}: ho so vai ghi giong `{card['giong']}`, casting ghi `{v}`")
                if card.get("tinh_cach") and tc != card["tinh_cach"]:
                    err.append(f"{ten}: ho so vai ghi tinh_cach `{card['tinh_cach']}`, casting ghi `{tc}`")
        stc = r.get("skin_theo_canh")
        if not stc:
            if card and not is3d and r.get("skin") not in (None, GOC, *card.get("trang_phuc", {}).values()):
                err.append(f"{ten}: skin `{r.get('skin')}` khong nam trong trang_phuc cua ho so vai")
            continue
        if is3d:
            err.append(f"{ten}: nhan vat 3D chua ho tro skin_theo_canh (skin o 3D la mau da)")
            continue
        scenes = sorted(r.get("scenes") or [], key=scene_key)
        if not scenes:
            err.append(f"{ten}: skin_theo_canh can danh sach `scenes`")
            continue
        for s in stc:
            if s not in scenes:
                err.append(f"{ten}: skin_theo_canh co canh `{s}` khong nam trong scenes cua vai")
        allowed = set(card.get("trang_phuc", {}).values()) if card else None
        runs, cur = [], None
        for s in scenes:
            sk = stc.get(s)
            if sk is None:
                err.append(f"{ten}: canh {s} chua chot skin (skin_theo_canh phai ghi du moi canh cua vai)")
                continue
            if sk != GOC and sk not in cast["skins"]:
                err.append(f"{ten}: canh {s} skin `{sk}` khong co")
            if allowed is not None and sk not in allowed:
                err.append(f"{ten}: canh {s} skin `{sk}` khong nam trong trang_phuc cua ho so vai")
            if cur and cur[0] == sk:
                cur[1].append(s)
            else:
                cur = [sk, [s]]; runs.append(cur)
        if len({sk for sk, _ in runs}) > 3:
            warn.append(f"{ten}: hon 3 bo do trong mot video, nguoi xem de nham nguoi")
        if len(runs) > 1:
            for i, (sk, ss) in enumerate(runs):
                frm = "" if i == 0 else f"from: T.{ss[0]}"
                unt = "" if i == len(runs) - 1 else f"until: T.{runs[i + 1][1][0]}"
                opt = ", ".join(x for x in (f'skin: "{sk}"' if sk != GOC else "", f'tinhCach: "{tc}"' if tc else "", frm, unt) if x)
                plan.append(f'{char} [{ss[0]}..{ss[-1]}]: add("{char}", {{ x, y, scale, {opt} }})')
    for w in warn:
        print(f"[CANH BAO] {w}")
    for e in err:
        print(f"[LOI] {e}")
    if plan and not err:
        print("Khung hien (doi skin theo canh; moi dong la mot ban cua nhan vat, them bang C.add hoac L.add):")
        for p in plan:
            print("  " + p)
    print(f"{len(roles)} vai, {len(err)} loi" if err else f"[OK] casting hop le ({len(roles)} vai)")
    return 1 if err else 0


def cmd_tinh_cach(a):
    tcs, err = read_tc(a.project)
    for e in err:
        print(f"[LOI] {e}")
    print("| Ma | Ten | Mo ta | Nhip doc | Cu chi theo tinh huong | Bieu cam (chibi) | Nguon |")
    print("|---|---|---|---|---|---|---|")
    for tid, (p, t) in sorted(tcs.items()):
        cc = ", ".join(f"{k}={v}" for k, v in (t.get("cu_chi") or {}).items())
        bc = ", ".join(f"{k}={v}" for k, v in (t.get("bieu_cam") or {}).items())
        src = "thu vien" if p.resolve().parent == TC_LIB.resolve() else "du an"
        print(f"| {tid} | {t.get('ten', '')} | {t.get('mo_ta', '')} | {(t.get('giong') or {}).get('speed', 1.0)} | {cc} | {bc} | {src} |")
    return 1 if err else 0


def cmd_ap_giong(a):
    """Dat speed (va pause_before) theo tinh cach cho cac canh co giong cua vai; khong ghi de canh da co."""
    project = Path(a.casting).resolve().parent
    tcs, err = read_tc(project)
    if err:
        for e in err:
            print(f"[LOI] {e}")
        return 1
    data = json.loads(Path(a.casting).read_text(encoding="utf-8"))
    roles = data if isinstance(data, list) else data.get("roles") or data.get("vai") or []
    sp = Path(a.scenes); scenes = json.loads(sp.read_text(encoding="utf-8"))
    n = 0
    for r in roles:
        if not (r.get("voice") and r.get("tinh_cach") in tcs):
            continue
        gi = tcs[r["tinh_cach"]][1].get("giong") or {}
        for sc in scenes["scenes"]:
            if sc.get("voice") != r["voice"]:
                continue
            for k in ("speed", "pause_before"):
                if k in gi and k not in sc:
                    sc[k] = gi[k]; n += 1
                    print(f"{sc['id']}: {k} = {gi[k]} ({r.get('role')}, {r['tinh_cach']})")
    sp.write_text(json.dumps(scenes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Da dat {n} gia tri; canh da doi speed thi doc lai bang tts.py --only <canh>" if n else "Khong co gi de dat")
    return 0


def cmd_tinh_cach_js(a):
    tcs, err = read_tc(a.project)
    for e in err:
        print(f"[LOI] {e}", file=sys.stderr)
    data = {tid: t for tid, (_, t) in tcs.items()}
    Path(a.out).write_text("window.TINH_CACH = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
    return 1 if err else 0


def slug(s):
    import unicodedata
    s = unicodedata.normalize("NFD", s.replace("đ", "d").replace("Đ", "D"))
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def cmd_xuat(a):
    cast = load_cast()
    data = json.loads(Path(a.casting).read_text(encoding="utf-8"))
    roles = data if isinstance(data, list) else data.get("roles") or data.get("vai") or []
    out = Path(a.thu_muc); out.mkdir(parents=True, exist_ok=True)
    lib = {c.get("id"): c for c in read_cards().values() if "_loi" not in c}
    ngay = a.ngay or dt.date.today().isoformat()
    n, bad = 0, 0
    for r in roles:
        if not (r.get("character") or r.get("model")):
            continue  # nguoi dan chuyen: chi co giong, khong luu ho so vai
        hs = r.get("ho_so") or {}
        vid = r.get("vai_id") or hs.get("id") or slug(hs.get("ho_ten") or r.get("role") or "")
        card = json.loads(json.dumps(lib.get(vid) or {}))
        moi = not card
        if moi:
            card = {"id": vid}
            for k in ("ho_ten", "cach_goi", "chuc_vu", "noi_lam", "tuoi", "tinh_cach", "xung_ho", "ghi_chu"):
                if k in hs:
                    card[k] = hs[k]
            card.setdefault("ho_ten", r.get("role", vid))
            card.setdefault("chuc_vu", r.get("role", ""))
            if r.get("character"):
                card["nhan_vat"] = r["character"]
            if r.get("model"):
                card["dien_vien_3d"] = hs.get("dien_vien_3d") or r.get("actor")
            if r.get("voice"):
                card["giong"] = r["voice"]
            card["kieu_hinh"] = [a.kieu] if a.kieu else hs.get("kieu_hinh", [])
            tp = dict(hs.get("trang_phuc") or {})
            if not tp and r.get("character"):
                skins = [r.get("skin") or GOC] + list((r.get("skin_theo_canh") or {}).values())
                for sk in dict.fromkeys(skins):
                    tp["mac-dinh" if not tp else sk] = sk
            card["trang_phuc"] = tp
            if hs.get("cu_chi"):
                card["cu_chi"] = hs["cu_chi"]
            if r.get("tinh_cach"):
                card["tinh_cach"] = r["tinh_cach"]
        else:
            if a.kieu and a.kieu not in card.get("kieu_hinh", []):
                card.setdefault("kieu_hinh", []).append(a.kieu)
            for sk in [r.get("skin")] + list((r.get("skin_theo_canh") or {}).values()):
                if sk and sk not in card.get("trang_phuc", {}).values():
                    card.setdefault("trang_phuc", {})[sk] = sk
        dd = card.setdefault("da_dong", [])
        if not any(x.get("video") == a.video for x in dd):
            dd.append({"video": a.video, "ngay": ngay})
        p = out / f"{vid}.json"
        p.write_text(json.dumps(card, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        errs = check_card(card, cast, p.name, read_tc(Path(a.casting).resolve().parent)[0])
        print(f"{'[MOI]' if moi else '[CAP NHAT]'} {p}" + ("" if not errs else "  LOI: " + "; ".join(errs)))
        n += 1; bad += bool(errs)
    # Tinh cach moi cua du an (chua co trong thu vien) xuat kem de them vao repo cung ho so vai
    project = Path(a.casting).resolve().parent
    tcs, _ = read_tc(project)
    for tid, (p, t) in tcs.items():
        if p.resolve().parent != TC_LIB.resolve() and any(r.get("tinh_cach") == tid for r in roles):
            (out / "tinh-cach").mkdir(exist_ok=True)
            (out / "tinh-cach" / p.name).write_text(p.read_text(encoding="utf-8"), encoding="utf-8")
            print(f"[TINH CACH MOI] {out / 'tinh-cach' / p.name}")
    print(f"Da ghi {n} ho so vai vao {out}" + (f", {bad} ho so con loi: sua truoc khi them vao repo" if bad else ""))
    return 1 if bad else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("danh-sach"); s.add_argument("--kieu", choices=KIEU); s.set_defaults(fn=cmd_danh_sach)
    s = sub.add_parser("tinh-cach"); s.add_argument("project", nargs="?"); s.set_defaults(fn=cmd_tinh_cach)
    s = sub.add_parser("kiem"); s.add_argument("files", nargs="*"); s.set_defaults(fn=cmd_kiem)
    s = sub.add_parser("ap-giong"); s.add_argument("casting"); s.add_argument("scenes"); s.set_defaults(fn=cmd_ap_giong)
    s = sub.add_parser("tinh-cach-js"); s.add_argument("project"); s.add_argument("out"); s.set_defaults(fn=cmd_tinh_cach_js)
    s = sub.add_parser("kiem-casting"); s.add_argument("casting"); s.set_defaults(fn=cmd_kiem_casting)
    s = sub.add_parser("xuat"); s.add_argument("casting"); s.add_argument("thu_muc")
    s.add_argument("--video", required=True); s.add_argument("--ngay"); s.add_argument("--kieu", choices=KIEU)
    s.set_defaults(fn=cmd_xuat)
    a = ap.parse_args()
    sys.exit(a.fn(a))


if __name__ == "__main__":
    main()
