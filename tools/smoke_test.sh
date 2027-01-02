#!/usr/bin/env bash
# Thu nhanh cac script khong can mo hinh giong doc, trinh duyet hay mang (chay trong CI va tren may).
# Dung:  bash tools/smoke_test.sh
# Can: python3 (numpy, soundfile), node (vai.py doc dan nhan vat); khong can ffmpeg. Khong thay the buoc chay thu tron mot video mau (xem CLAUDE.md).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
S="$ROOT/video-studio/scripts"
SH="$ROOT/hanh-trinh/scripts"
SC="$ROOT/chibi25d/scripts"
T="$ROOT/video-studio/templates"
P="$(mktemp -d)"; trap 'rm -rf "$P"' EXIT
pass() { echo "[DAT] $*"; }
loi()  { echo "[LOI] $*"; exit 1; }
# Khong viet "lenh | grep -q": grep thoat som lam lenh gap ong dong, pipefail bao loi gia (chap chon). Gan vao RA roi grep.
expect_fail() { if "$@" >/dev/null 2>&1; then loi "le ra phai that bai: $*"; fi; }

# 1. Du an mau: 2 canh, co claim, co subtitle khac narration; tieng gia (sine) thay cho VieNeu
mkdir -p "$P/audio"
cat > "$P/scenes.json" <<'EOF'
{"voice": "Mai Anh", "scenes": [
 {"id": "s01", "narration": "Xin chào các bạn, hôm nay mình nói về muỗi vằn và cách phòng bệnh sốt xuất huyết.",
  "visual": "Chị cán bộ đứng cạnh chậu nước đọng, chỉ tay vào bọ gậy đang bơi", "claims": []},
 {"id": "s02", "narration": "Muỗi vằn đẻ trứng trong nước đọng sạch, như lu, chậu, lốp xe cũ.",
  "subtitle": "Muỗi vằn đẻ trứng trong nước đọng sạch, như lu, chậu, lốp xe cũ.",
  "visual": "Ba hình lu, chậu, lốp xe hiện lần lượt, mỗi hình có giọt nước rơi xuống",
  "claims": ["Muỗi vằn đẻ trứng trong nước đọng sạch"]}]}
EOF
python3 -I - "$P" <<'PY'
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
p = Path(sys.argv[1]); sr = 24000
sc = json.loads((p / "scenes.json").read_text(encoding="utf-8"))["scenes"]
t, out = 0.0, []
for i, s in enumerate(sc):
    gap = 0.4 if i == 0 else 0.35
    t += gap
    n = len(s["narration"].split())
    # tieng gia: moi tieng 0,22 s am, 0,06 s lang, de moc_tu tach duoc
    seg = np.concatenate([np.concatenate([0.3 * np.sin(2 * np.pi * 220 * np.arange(int(0.22 * sr)) / sr),
                                          np.zeros(int(0.06 * sr))]) for _ in range(n)]).astype(np.float32)
    sf.write(p / "audio" / f"{s['id']}.wav", seg, sr)
    d = round(len(seg) / sr, 3)
    out.append({"id": s["id"], "start": round(t, 3), "duration": d, "audio": f"audio/{s['id']}.wav",
                "narration": s["narration"], "voice": "Mai Anh", "speed": 1.0, "pause_before": gap})
    t += d
total = round(t + 1.0, 3)
for i, s in enumerate(out):
    s["visual_start"] = 0.0 if i == 0 else s["start"]
    s["visual_duration"] = round((out[i + 1]["start"] if i + 1 < len(out) else total) - s["visual_start"], 3)
(p / "timeline.json").write_text(json.dumps({"voice": "Mai Anh", "voices": ["Mai Anh"], "speed": 1.0,
    "lead_in": 0.4, "total": total, "scenes": out}, ensure_ascii=False, indent=2), encoding="utf-8")
PY
cp "$P/audio/s01.wav" "$P/voiceover.wav"

# 1b. moc_tu.py --tim: khop dung dau truoc, lan thu n, chi trong mot canh, giay ket thuc; tts.rut_lang; package.py nguon
[ "$(python3 "$S/moc_tu.py" "$P" --tim "muỗi vằn#2" 2>/dev/null)" = "$(python3 "$S/moc_tu.py" "$P" --tim "muỗi vằn" --canh s02 2>/dev/null)" ] \
  || loi "moc_tu --tim lan thu 2 phai la lan dau trong s02"
{ RA="$(python3 "$S/moc_tu.py" "$P" --tim "muoi van" 2>&1 >/dev/null)" && grep -q "chi khop khi bo dau" <<<"$RA"; } || loi "moc_tu go thieu dau phai canh bao"
python3 -I - "$S" "$P" <<'PY' || loi "moc_tu cu phap \$ va +giay"
import subprocess, sys
S, P = sys.argv[1], sys.argv[2]
g = lambda q: float(subprocess.run([sys.executable, f"{S}/moc_tu.py", P, "--tim", q, "--canh", "s01"], capture_output=True, text=True).stdout)
assert g("vằn$") > g("vằn") and abs(g("vằn +0.5") - g("vằn") - 0.5) < 1e-6
PY
expect_fail python3 "$S/moc_tu.py" "$P" --tim "muỗi" --canh s09
python3 -I - "$S" <<'PY' || loi "moc_tu #n khong duoc roi sang tieng khac dau"
import sys; sys.path.insert(0, sys.argv[1]); import moc_tu
w = lambda t, s: {"w": t, "s": s, "e": s + 0.3}
d = {"scenes": [{"id": "s01", "words": [w("trời", 0), w("mát", 1), w("rồi", 2), w("mất", 3), w("điện", 4)]}]}
assert moc_tu.tim_chi_tiet(d, "mát#2") is None and moc_tu.find(d, "mát#2") is None
assert moc_tu.tim_chi_tiet(d, "mat#2") == (3.0, "s01", "bo-dau")
PY
# tts.py --rut-lang ghi vao scenes.json (goi ham truc tiep: khong can mo hinh giong doc, khong can ffprobe)
python3 -I - "$S" "$P" <<'PY' || loi "tts.py --rut-lang phai ghi vao scenes.json"
import json, sys
from pathlib import Path
sys.path.insert(0, sys.argv[1]); import tts
f = Path(sys.argv[2]) / "rl.json"
d = json.loads((Path(sys.argv[2]) / "scenes.json").read_text(encoding="utf-8")); d["scenes"][1]["rut_lang"] = 0.5
tts.dat_rut_lang(d, 0.3, f)
g = json.loads(f.read_text(encoding="utf-8"))
assert g["rut_lang"] == 0.3 and all("rut_lang" not in s for s in g["scenes"]), g
f.unlink()
try:
    tts.dat_rut_lang(d, 0.1, None); raise AssertionError("0.1 phai bi tu choi")
except SystemExit:
    pass
PY
pass "moc_tu.py --tim (dung dau, #n, \$, +giay, --canh)"
python3 -I - "$S" "$P" <<'PY' || loi "tts.rut_lang hoac package.py nguon"
import json, sys, zipfile
from pathlib import Path
sys.path.insert(0, sys.argv[1]); P = Path(sys.argv[2])
import numpy as np, soundfile as sf
import tts, package
sr = 24000; tone = lambda d: 0.3 * np.sin(2 * np.pi * 220 * np.arange(int(d * sr)) / sr); z = lambda d: np.zeros(int(d * sr))
f = P / "rut.wav"
sf.write(f, np.concatenate([z(0.5), tone(1), z(0.8), tone(0.5), z(0.2), tone(0.7), z(0.6)]).astype(np.float32), sr, subtype="PCM_16")
bot = tts.rut_lang(f, 0.3); d = sf.info(str(f)).duration
assert abs(d - 2.8) < 0.05 and abs(bot - 1.5) < 0.05, (d, bot)          # 0,02 + 1 + 0,3 + 0,5 + 0,2 + 0,7 + 0,08
assert tts.van_tay("a", "b", 1.0) == tts.van_tay("a", "b", 1.0, 0) != tts.van_tay("a", "b", 1.0, 0.3)
f.unlink()
(P / "renders").mkdir(exist_ok=True); (P / "renders/x.mp4").write_bytes(b"0")
(P / "qa").mkdir(exist_ok=True)
(P / "qa/bo-cuc-portrait.json").write_text(json.dumps({"items": [{"level": "LOI", "t": 1.0, "code": "CHU-RA-NGOAI"}]}))
assert package.loi_bo_cuc(P) == ["bo-cuc-portrait.json: 1.00s CHU-RA-NGOAI"]
(P / "qa/bo-cuc-portrait.json").write_text('{"items": [{"lev')   # bao cao ghi do dang: khong duoc tinh la dat
assert len(package.loi_bo_cuc(P)) == 1 and "khong doc duoc" in package.loi_bo_cuc(P)[0]
(P / "qa/bo-cuc-portrait.json").unlink()
out = P.parent / "nguon-thu.zip"
n, _ = package.dong_goi_nguon(P, out)
names = zipfile.ZipFile(out).namelist(); out.unlink()
assert any(x.endswith("/scenes.json") for x in names) and any("/audio/s01.wav" in x for x in names)
assert not any("/renders/" in x or "/qa/" in x for x in names), names
(P / "renders/x.mp4").unlink()
PY
pass "tts.rut_lang, package.py (nguon du an, chan giao khi kiem_bo_cuc con LOI)"

# 2. inject.py tren template doc va ngang (them hai section canh, chu go dang NFD)
for f in portrait landscape; do
  mkdir -p "$P/build/$f"
  python3 -I - "$T/$f.html" "$P/build/$f/index.html" <<'PY'
import sys, unicodedata
s = open(sys.argv[1], encoding="utf-8").read()
sec = ('<section id="sc-s01" class="clip scene" data-start="0" data-duration="1"><h1>'
       + unicodedata.normalize("NFD", "Muỗi vằn") + '</h1></section>\n'
       '<section id="sc-s02" class="clip scene" data-start="0" data-duration="1"><h1>Nước đọng</h1></section>\n')
s = s.replace("<!-- SCENES:END -->", sec + "<!-- SCENES:END -->", 1)
open(sys.argv[2], "w", encoding="utf-8").write(s)
PY
  python3 "$S/inject.py" "$P/timeline.json" "$P/build/$f/index.html" >/dev/null
  python3 -I - "$P/build/$f" <<'PY'
import sys, unicodedata
from pathlib import Path
d = Path(sys.argv[1]); h = (d / "index.html").read_text(encoding="utf-8"); srt = (d / "phu-de.srt").read_text(encoding="utf-8")
assert unicodedata.is_normalized("NFC", h), "index.html chua NFC"
assert 'id="sc-s02" class="clip scene" data-start="' in h and 'data-start="0" data-duration="1"' not in h, "chua dong bo moc canh"
assert "const T = {" in h and h.count('<audio id="vo-') == 2 and 'class="cap clip"' in h, "thieu T, audio hoac phu de"
assert "00:00:00,400 --> " in srt and "Muỗi vằn đẻ trứng" in srt, "phu-de.srt sai"
PY
done
pass "inject.py khung doc va ngang (moc canh, audio, phu de, NFC)"

python3 "$S/inject.py" "$P/timeline.json" "$P/build/portrait/index.html" --tung-tu >/dev/null 2>"$P/tung-tu.err"
grep -q "TUNG-TU:BEGIN" "$P/build/portrait/index.html" || loi "--tung-tu khong them khoi to mau tu"
grep -q 'class="w" data-t=' "$P/build/portrait/index.html" || { cat "$P/tung-tu.err"; loi "--tung-tu khong sinh moc tung tu"; }
python3 "$S/inject.py" "$P/timeline.json" "$P/build/portrait/index.html" >/dev/null
grep -q "TUNG-TU:BEGIN" "$P/build/portrait/index.html" && loi "chay lai khong --tung-tu khong go khoi to mau"
pass "inject.py --tung-tu them va go khoi to mau"

python3 "$S/inject.py" "$P/timeline.json" --srt-only "$P/a.srt"
cmp -s "$P/a.srt" "$P/build/landscape/phu-de.srt" || loi "--srt-only khac phu de khung ngang"
pass "inject.py --srt-only khop phu de khung ngang"

# Dong phu de chi co dau cau khong lam --tung-tu vo (truoc 1.12.1: StopIteration)
python3 -I - "$S" <<'PY'
import sys; sys.path.insert(0, sys.argv[1])
import inject
inject.merge_short = lambda chunks, dur, mc: chunks
inject.split_text = lambda text, mc: ["...", "Rửa tay.", "—", "Xong."]
tl = {"scenes": [{"id": "s01", "start": 0.4, "duration": 3.0, "narration": "x"}]}
moc = {"scenes": [{"id": "s01", "sub": [{"s": 0.5}, {"s": 0.9}, {"s": 1.6}]}]}
caps = inject.word_captions(tl, 48, moc)
assert [c["text"] for c in caps] == ["Rửa tay —", "Xong"], caps
PY
pass "inject.py --tung-tu voi dong chi co dau cau"

# Phu de cum ngan (--cum-ngan): cat sau dau cau, toi da 3 tu, cum tu khoa tach rieng va gan co do
python3 -I - "$S" <<'PY'
import sys; sys.path.insert(0, sys.argv[1])
import inject
tl = {"scenes": [{"id": "s01", "start": 0.4, "duration": 4.0, "narration": "Ở tiệm tóc này, sau 12 giờ đêm, gương không soi mình."}]}
sub = [{"s": 0.5 + 0.3 * i, "e": 0.75 + 0.3 * i} for i in range(12)]
moc = {"scenes": [{"id": "s01", "sub": sub}]}
caps = inject.cum_ngan_captions(tl, moc, {"s01": ["gương không soi mình"]}, 3)
assert [c["text"] for c in caps] == ["Ở tiệm tóc", "này", "sau 12 giờ", "đêm", "gương không soi", "mình"], [c["text"] for c in caps]
assert all(len(c["text"].split()) <= 3 for c in caps), caps
assert [any(c["k"]) for c in caps] == [False, False, False, False, True, True], [c["k"] for c in caps]
assert all(b["start"] >= a["start"] for a, b in zip(caps, caps[1:])) and all(c["end"] > c["start"] for c in caps), caps
PY
pass "inject.py --cum-ngan cat cum va to tu khoa"

# Tu khoa (truong tu_khoa): to do co dinh, cum vat qua hai dong, khong phan biet hoa thuong, bo dau cau; cum khong co thi canh bao
python3 -I - "$S" <<'PY'
import sys, io, contextlib; sys.path.insert(0, sys.argv[1])
import inject
caps = [{"sid": "s01", "text": "Giá vọt lên", "words": [["Giá", 1.0], ["vọt", 1.2], ["lên", 1.4]]},
        {"sid": "s01", "text": "100 triệu.", "words": [["100", 1.6], ["triệu.", 1.8]]},
        {"sid": "s02", "text": "Cấm đổ rác", "words": None}]
err = io.StringIO()
with contextlib.redirect_stderr(err):
    n = inject.danh_dau_tu_khoa(caps, {"s01": ["lên 100 Triệu", "không có"], "s02": ["RÁC"]})
assert n == 4, n
assert caps[0]["k"] == [False, False, True] and caps[1]["k"] == [True, True] and caps[2]["k"] == [False, False, True], caps
assert "khong co" in err.getvalue() and "s01" in err.getvalue(), err.getvalue()
assert inject.doc_tu_khoa("/khong/co") == {}
PY
PK="$(mktemp -d)"; trap 'rm -rf "$P" "$PK"' EXIT; cp -r "$P"/. "$PK"/
python3 -I - "$PK/scenes.json" <<'PY'
import json, sys
d = json.load(open(sys.argv[1], encoding="utf-8")); d["scenes"][1]["tu_khoa"] = ["nước đọng sạch"]
json.dump(d, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False)
PY
python3 "$S/inject.py" "$PK/timeline.json" "$PK/build/portrait/index.html" >/dev/null
grep -q '<b class="k">đọng</b>' "$PK/build/portrait/index.html" || loi "tu khoa khong duoc to (phu de thuong)"
grep -q -- '--cap-key' "$PK/build/portrait/index.html" || loi "thieu CSS tu khoa"
python3 "$S/inject.py" "$PK/timeline.json" "$PK/build/portrait/index.html" --tung-tu >/dev/null 2>/dev/null
grep -q 'class="w k" data-t=' "$PK/build/portrait/index.html" || loi "tu khoa khong duoc to (--tung-tu)"
grep -q 'class="k"' "$P/build/portrait/index.html" && loi "du an khong co tu_khoa ma van to"
pass "inject.py tu khoa (to do, vat dong, phu de thuong va --tung-tu)"

# 2b. Khuon canh (khuon_canh.py, khuon-canh.js): sinh composition chibi tu tools/canh.js
node --check "$ROOT/video-studio/assets/boi-canh/khuon-canh.js" || loi "khuon-canh.js loi cu phap"
node --check "$ROOT/video-studio/assets/boi-canh/chu-boi-canh.js" || loi "chu-boi-canh.js loi cu phap"
KC="$P/kc"; mkdir -p "$KC/tools" "$KC/build/portrait"
cp -r "$P/audio" "$P/scenes.json" "$P/timeline.json" "$P/voiceover.wav" "$KC/"
echo '{"vai": [{"role": "Thu", "character": "can-bo-thu", "tinh_cach": "tan-tam", "skin_theo_canh": {"s01": "goc", "s02": "can-bo-kiem-dich"}}]}' > "$KC/casting.json"
cat > "$KC/tools/canh.js" <<'JS'
{ const id = "s01"; const { bk, fr } = lop(id);
  const v = vatLuat(bk, { x: 300, y: 600, rong: 480, so: 100 });
  v.dem(at(id, 0.5), 200, 0.4);
  hien(nhan(fr, 540, 1100, "THỬ", { co: 50 }), at(id, 0.3));
  nv(id, "can-bo-thu", 540, 1690, 1.8, 1).luc(0.2, (c) => c.walkTo(600));
  cam(id, [[0, 1.0], [0.6, 1.6, 300, 500]]); }
JS
expect_fail python3 -I "$S/khuon_canh.py" "$P/khong-co"
python3 -I "$S/khuon_canh.py" "$KC" --que >/dev/null || loi "khuon_canh.py that bai"
grep -q 'id="sc-s02" class="clip scene"' "$KC/build/portrait/index.html" || loi "khuon_canh.py thieu section canh"
grep -q 'K.dungNhanVat(C);' "$KC/build/portrait/index.html" || loi "khuon_canh.py thieu dungNhanVat trong SETUP"
grep -q 'sticker: 0' "$KC/build/portrait/index.html" || loi "khuon_canh.py --que khong tat vien sticker"
grep -q '"skinTheoCanh": {"s01": "goc"' "$KC/build/portrait/index.html" || loi "khuon_canh.py thieu casting"
[ -f "$KC/build/portrait/khuon-canh.js" ] || loi "khuon_canh.py khong chep khuon-canh.js"
python3 -I "$S/inject.py" "$KC/timeline.json" "$KC/build/portrait/index.html" --tung-tu >/dev/null || loi "inject.py tren composition khuon canh"
pass "khuon_canh.py sinh composition chibi, inject.py chay duoc"

# 2c. Kieu hinh chibipy (nhan vat ve bang Python): chibipy.js phai khop nguon, du 12 nhan vat, cu phap hop le
python3 "$ROOT/tools/build_chibipy.py" --check >/dev/null || loi "chibipy.js khong khop nguon (python3 tools/build_chibipy.py)"
cp "$ROOT/video-studio/assets/chibipy/chibipy.js" "$P/chibipy.mjs"
node --check "$P/chibipy.mjs" || loi "chibipy.js loi cu phap"
python3 -I - "$ROOT/video-studio/assets/chibipy/chibipy.js" <<'PY' || loi "chibipy.js thieu nhan vat hoac boi canh"
import json, re, sys
t = open(sys.argv[1], encoding="utf-8").read()
art = json.loads(re.search(r"const ART = (\{.*\});\n", t).group(1))
assert len(art["chars"]) == 12, len(art["chars"])
assert {"phong-kiem-dich", "pho"} <= set(art["bgs"]), list(art["bgs"])
for k, v in art["chars"].items():
    assert 'data-nhan-vat="%s"' % k in v["svg"] and 'data-dau' in v["svg"], k
PY
for F in portrait landscape; do
  grep -q 'import \* as CB from "./chibipy.js"' "$T/$F-chibipy.html" || loi "$F-chibipy.html khong nap chibipy.js"
done
grep -q "fall(side" "$ROOT/video-studio/assets/chibipy/chibipy.js" && grep -q "  sit(d" "$ROOT/video-studio/assets/chibipy/chibipy.js" || loi "chibipy.js thieu tu the sit/fall"
pass "chibipy (build khop nguon, 12 nhan vat, template, tu the)"

# 2d. Bien the chibipy (doi tuoi, trang phuc): script ve duoc, ghi bien-the.js, tu choi ma trung nhan vat khoa
mkdir -p "$P/bt/build/portrait"; : > "$P/bt/build/portrait/chibipy.js"
echo '{"bien_the":[{"ma":"tuan-gia","goc":"anh-tuan","tuoi":"gia","trang_phuc":"ao-thun-do-quan-ngan-den"}]}' > "$P/bt/bien-the.json"
python3 "$S/chibipy_ve.py" "$P/bt" >/dev/null || loi "chibipy_ve.py khong ve duoc bien the"
grep -q 'data-nhan-vat=\\"tuan-gia\\"' "$P/bt/build/portrait/bien-the.js" || loi "bien-the.js thieu tuan-gia"
echo '{"bien_the":[{"ma":"anh-tuan","goc":"anh-tuan","tuoi":"gia"}]}' > "$P/bt/bien-the.json"
python3 "$S/chibipy_ve.py" "$P/bt" >/dev/null 2>&1 && loi "chibipy_ve.py phai tu choi ma trung nhan vat khoa"
echo '[{"role":"ong","character":"anh-tuan","bien_the":{"ma":"tuan-gia","tuoi":"gia","trang_phuc":"ao-thun-do-quan-ngan-den"},"voice":"Hải Đăng","tinh_cach":null}]' > "$P/bt/casting.json"
rm "$P/bt/bien-the.json"
python3 "$S/chibipy_ve.py" "$P/bt" >/dev/null || loi "chibipy_ve.py khong doc bien_the tu casting.json"
KC=$(python3 "$S/vai.py" kiem-casting "$P/bt/casting.json" 2>&1 || true)
case "$KC" in *"[LOI]"*) loi "kiem-casting bao loi bien_the hop le: $KC";; esac
echo '[{"role":"ong","character":"anh-tuan","bien_the":{"ma":"be-an","tuoi":"gia"}}]' > "$P/bt/casting.json"
KC=$(python3 "$S/vai.py" kiem-casting "$P/bt/casting.json" 2>&1 || true)
case "$KC" in *"trung ma nhan vat khoa"*) ;; *) loi "kiem-casting phai bat bien_the trung ma nhan vat khoa";; esac
echo '[{"role":"ong","character":"anh-tuan","tinh_cach":"hien-hau"}]' > "$P/bt/casting.json"
python3 "$S/chibipy_ve.py" "$P/bt" >/dev/null || loi "chibipy_ve.py khong ghi tinh cach mac dinh tu casting.json"
grep -q 'CHIBIPY_TINH_CACH = {"anh-tuan":"hien-hau"}' "$P/bt/build/portrait/bien-the.js" || loi "bien-the.js thieu CHIBIPY_TINH_CACH"
grep -q 'nghe(d)' "$ROOT/video-studio/assets/chibipy/chibipy.js" || loi "chibipy.js thieu tinh cach noi/nghe"
cat > "$P/bt/casting.json" <<'JSON'
[{"role":"bac","character":"anh-tuan","scenes":["s01","s02","s03"],"tinh_cach":"hien-hau",
  "bien_the_theo_canh":{"s01":{"ma":"bac-sang","tuoi":"gia","trang_phuc":"ao-thun-do-quan-ngan-den"},"s02":"bac-sang",
                        "s03":{"ma":"bac-chieu","tuoi":"gia","trang_phuc":"ao-thun-xanh-quan-dai-xam"}}}]
JSON
python3 "$S/chibipy_ve.py" "$P/bt" >/dev/null || loi "chibipy_ve.py khong doc bien_the_theo_canh"
grep -q 'data-nhan-vat=\\"bac-chieu\\"' "$P/bt/build/portrait/bien-the.js" || loi "bien-the.js thieu bac-chieu"
KC=$(python3 "$S/vai.py" kiem-casting "$P/bt/casting.json" 2>&1 || true)
case "$KC" in *"[LOI]"*) loi "kiem-casting bao loi bien_the_theo_canh hop le: $KC";; esac
case "$KC" in *'C.add("bac-chieu"'*) ;; *) loi "kiem-casting thieu dong goi y doi do theo canh";; esac
python3 - "$P/bt/casting.json" <<'PY'
import json,sys; p=sys.argv[1]; d=json.load(open(p)); d[0]["scenes"].append("s04"); json.dump(d,open(p,"w"))
PY
KC=$(python3 "$S/vai.py" kiem-casting "$P/bt/casting.json" 2>&1 || true)
case "$KC" in *"s04 chua chot bien the"*) ;; *) loi "kiem-casting phai bat canh thieu bien the";; esac
pass "chibipy bien the (tuoi, trang phuc, doi do theo canh)"

# lam_loat soat_js: bat ve() quen khai bao bien va ten trung template
python3 -I - "$S" <<'PY' || loi "lam_loat.soat_js"
import sys; sys.path.insert(0, sys.argv[1]); import lam_loat as L
tot = 'canh("s01", { ve:({bk,fr,t})=>{ hien(em(fr,"?",1,2,3), t("tu")); g(bk); } });'
assert L.soat_js(tot, "", "const R = 1;") == []
sai = 'const K=1;\ncanh("s01", { ve:({fr,t})=>{ g(bk); } });'
r = L.soat_js(sai, "", "")
assert len(r) == 2 and "'K'" in r[0] and "'bk'" in r[1], r
PY
pass "lam_loat.py soat_js (quen khai bao, trung ten)"

# tao_du_an, kiem_giong.so_loi, do_chi_phi
printf '# Thử Nhanh\nrut-lang: 0.3\nvai: ong-bay = ông Bảy, người kể\n1|Câu một.\n2*|Câu hai.\n  claim: điều cần kiểm\n' > "$P/kb.txt"
python3 "$S/tao_du_an.py" "$P/kb.txt" --goc "$P/gen" >/dev/null || loi "tao_du_an.py that bai"
python3 "$S/tao_du_an.py" "$P/kb.txt" --goc "$P/gen" >/dev/null 2>&1 && loi "tao_du_an.py ghi de khi chua --ghi-de"
python3 -I - "$S" "$P" <<'PY' || loi "tao_du_an hoac kiem_giong"
import json, sys
sys.path.insert(0, sys.argv[1]); import kiem_giong as G
d = json.load(open(sys.argv[2] + "/gen/thu-nhanh/scenes.json", encoding="utf-8"))
s = d["scenes"]
assert s[0]["pause_before"] == 0 and s[1]["chia_khoa"] and s[1]["claims"] == ["điều cần kiểm"], s
assert G.doc_so(305) == "ba trăm lẻ năm" and G.doc_so(21) == "hai mươi mốt" and G.doc_so(15) == "mười lăm"
assert G.so_loi("Ba trăm bậc.", "300 bậc", 0.85)[2] is False
assert G.doc_so(2026) == "hai nghìn không trăm hai mươi sáu" and G.doc_so(2005) == "hai nghìn không trăm lẻ năm"
assert G.so_loi("Năm hai nghìn không trăm hai mươi sáu, hai mươi tư giờ", "Năm 2026, 24h", 0.85) == (1.0, [], False)
assert G.so_loi("Cô Út hẹn khách", "bậc mọc ngay chỗ đang đứng", 0.85)[2] is True
PY
echo '{"requests":2,"tokens":{"input":10,"cacheWrite":20,"cacheRead":30,"output":4}}' > "$P/u.json"
{ RA="$(python3 "$S/do_chi_phi.py" "$P/u.json" --ten thu --video 1 --so "$P/so.json")" && grep -q "| 10 | 20 | 30 | 4 | 64 | 64 | 47% *$" <<<"$RA"; } || loi "do_chi_phi.py cong sai so token"
pass "tao_du_an.py, kiem_giong.so_loi, do_chi_phi.py"

# 3. Ma khang dinh va bang kiem chung
python3 "$S/ma_khang_dinh.py" gan "$P" >/dev/null
python3 "$S/ma_khang_dinh.py" gan "$P" >/dev/null   # chay lai khong doi gi
OUT=$(python3 "$S/ma_khang_dinh.py" liet-ke "$P" || true)
grep -q "k01" <<<"$OUT" || loi "liet-ke thieu k01"
cat > "$P/kiem-chung.md" <<'EOF'
| Mã | Cảnh | Thông tin | Kết luận | Nguồn | Trích đoạn | Đề xuất |
|---|---|---|---|---|---|---|
| k01 | s02 | Muỗi vằn đẻ trứng trong nước đọng sạch | Cần sửa | Nguồn mẫu | trích đoạn mẫu | |
EOF
expect_fail python3 "$S/ma_khang_dinh.py" kiem "$P"
sed -i 's/| Cần sửa |/| Đúng |/' "$P/kiem-chung.md"
python3 "$S/ma_khang_dinh.py" kiem "$P" >/dev/null || loi "ma_khang_dinh kiem le ra khop"
pass "ma_khang_dinh.py gan, liet-ke, kiem (chan Can sua, khop khi Dung)"

# 4. Khoa kich ban
expect_fail python3 "$S/khoa_kich_ban.py" kiem "$P"
python3 "$S/khoa_kich_ban.py" khoa "$P" >/dev/null
python3 "$S/khoa_kich_ban.py" kiem "$P" >/dev/null || loi "khoa_kich_ban kiem le ra khop"
sed -i 's/lốp xe cũ/lốp xe hỏng/g' "$P/scenes.json"
expect_fail python3 "$S/khoa_kich_ban.py" kiem "$P"
pass "khoa_kich_ban.py khoa, kiem (bat canh doi loi)"

# 5. Soat canh, trang thai, ho so vai
python3 "$S/soat_canh.py" "$P/scenes.json" --kieu line-art --muc-tieu 12 >/dev/null
python3 "$S/trang_thai.py" ghi "$P" 2 xong --tep scenes.json >/dev/null
python3 "$S/trang_thai.py" xem "$P" --json | python3 -c "import json,sys; json.load(sys.stdin)"
python3 "$S/vai.py" kiem >/dev/null
pass "soat_canh.py, trang_thai.py, vai.py kiem"

# Soat canh bien the quy luat ky la: khung dung khong co NEN SUA quy luat; thieu chia khoa, nhip lui, cu lat som thi NEN SUA
python3 -I - "$S" "$P" <<'PY'
import json, subprocess, sys
from pathlib import Path
S, d = sys.argv[1], Path(sys.argv[2])
loi = "Mot hai ba bon nam sau bay tam chin muoi mot hai ba bon nam sau bay tam chin muoi."   # 20 tieng
def canh(i, nhip, **k):
    return dict({"id": f"s{i:02d}", "nhip": nhip, "narration": loi, "claims": [],
                 "visual": f"Canh so {i}: nhan vat dung giua khung, man hinh so chay len khi doc tu mot"}, **k)
def chay(scenes):
    f = d / "ql.json"
    f.write_text(json.dumps({"voice": "Hải Đăng", "bien_the": "quy-luat-ky-la", "scenes": scenes}, ensure_ascii=False), encoding="utf-8")
    r = subprocess.run([sys.executable, f"{S}/soat_canh.py", str(f), "--toc-do", "4"], capture_output=True, text=True)
    return [l for l in r.stdout.splitlines() if "quy luat" in l]
# 20 canh bang nhau: canh i bat dau o khoang i/20 thoi luong
nhip = [1, 2, 2, 3, 4, 5, 5, 5, 5, 5, 5, 5, 6, 6, 7, 7, 7, 7, 7, 8]
tot = [canh(i + 1, n, **({"chia_khoa": True} if i == 1 else {})) for i, n in enumerate(nhip)]
tot[0]["narration"] = "Ở thị trấn này, khen thật lòng rơi ra xu."
tot[-1]["narration"] = "Còn tôi được đúng một xu."
r = chay(tot)
assert not [l for l in r if "NEN SUA" in l], r
assert not any("Toi la" in l for l in r), r   # nhip 4 o canh 5, bat dau khoang 21 phan tram
muon = [dict(c) for c in tot]; muon[4]["nhip"] = 3; muon[5]["nhip"] = 4
assert any("Toi la" in l and "GOI Y" in l for l in chay(muon))
khong_ck = [dict(c) for c in tot]; khong_ck[1].pop("chia_khoa")
assert any("chia khoa" in l and "NEN SUA" in l for l in chay(khong_ck))
lui = [dict(c) for c in tot]; lui[3]["nhip"] = 1
assert any("dung sau nhip" in l for l in chay(lui))
som = [dict(c) for c in tot]; som[8]["nhip"] = 6
for c in som[9:12]: c["nhip"] = 6
assert any("cu lat" in l and "NEN SUA" in l for l in chay(som))
thieu = [{k: v for k, v in c.items() if k != "nhip"} for c in tot]
assert any("thieu truong nhip" in l for l in chay(thieu))
PY
pass "soat_canh.py bien the quy luat ky la"

# 5b. Che do dich: ban dich, kiem, srt (khong can Whisper hay video)
D="$P/dich-thu"; mkdir -p "$D/dich"
cat > "$D/dich/chep-goc.json" <<'EOF'
{"phien_ban": 1, "ngon_ngu": {"chon": "en"}, "doan": [
 {"id": "d001", "start": 0.5, "end": 3.0, "goc": "I studied for 12 hours today.", "co": []},
 {"id": "d002", "start": 3.2, "end": 5.0, "goc": "Thanks for watching!", "co": ["nghi-bia"]}]}
EOF
python3 "$S/phu_de_dich.py" khoi "$D" >/dev/null
expect_fail python3 "$S/phu_de_dich.py" kiem "$D"
python3 -I - "$D" <<'PY'
import json, sys
from pathlib import Path
p = Path(sys.argv[1]) / "dich/ban-dich.json"; bd = json.loads(p.read_text(encoding="utf-8"))
bd["doan"][0]["dich"] = "Hôm nay mình học mười hai tiếng."
bd["doan"][1]["bo"] = True
p.write_text(json.dumps(bd, ensure_ascii=False), encoding="utf-8")
PY
expect_fail python3 "$S/phu_de_dich.py" kiem "$D"
sed -i 's/mười hai/12/' "$D/dich/ban-dich.json"
python3 "$S/phu_de_dich.py" srt "$D" >/dev/null || loi "phu_de_dich srt le ra dat"
grep -q "^Hôm nay mình học 12 tiếng.$" "$D/output/phu-de-vi.srt" || loi "phu-de-vi.srt sai noi dung"
[ "$(grep -c -- '-->' "$D/output/phu-de-vi.srt")" = 1 ] || loi "doan bo van con trong srt"
pass "phu_de_dich.py khoi, kiem (chan thieu dich, mat so), srt (bo doan danh dau bo)"

# 5b. phu_de_dich: so thap phan viet kieu Viet, ky tu dac biet cua libass, dong goc song ngu dai
python3 -I - "$S/phu_de_dich.py" "$P" <<'PY'
import importlib.util, sys
from pathlib import Path
spec = importlib.util.spec_from_file_location("pdd", sys.argv[1]); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
assert m.so_thieu("Up 3.5 percent from 1,000 to 2.500", "Tăng 3,5% từ 1.000 lên 2,500") == [], "so kieu Viet bi chan"
assert m.so_thieu("Up 3.5 percent", "Tăng 35%") == ["3.5"], "mat so khong bi bat"
assert m.so_thieu("In 2024 it was 10", "Năm 2024") == ["10"], "mat so nguyen khong bi bat"
proj = Path(sys.argv[2]) / "ass"; (proj / "dich").mkdir(parents=True, exist_ok=True)
goc = "So what we are really trying to say is that the whole thing is much more complicated than anyone admitted at the time."
doan = [{"start": 0.0, "end": 3.0, "dich": "Chọn {mục 2} rồi bấm \\N tiếp", "goc": goc}]
txt = m.ghi_ass(doan, proj, 720, 1280, "Inter", True).read_text(encoding="utf-8")
ev = [l for l in txt.splitlines() if l.startswith("Dialogue")]
assert len(ev) == 2 and "{" not in ev[0].split(",,", 1)[1] and "(mục 2)" in ev[0], "ky tu dac biet khong duoc thoat"
assert "/N" in ev[0], "dau gach nguoc cua nguoi dich khong duoc doi"
assert ev[1].count("\\N") >= 2, "dong goc dai khong duoc ngat dong"
PY
pass "phu_de_dich.py so thap phan kieu Viet, thoat ky tu libass, ngat dong goc song ngu"

# 5b. phu_de_dich: goi y gop doan ngan sat doan sau, canh bao gan nguoi_noi mot phan
python3 -I - "$S/phu_de_dich.py" "$P" <<'PY'
import importlib.util, json, sys
from pathlib import Path
spec = importlib.util.spec_from_file_location("pdd", sys.argv[1]); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
proj = Path(sys.argv[2]) / "gop"; (proj / "dich").mkdir(parents=True, exist_ok=True)
doan = [{"id": "d001", "start": 0.0, "end": 2.0, "goc": "你知道吗", "dich": "Em biết không?", "nguoi_noi": "chi"},
        {"id": "d002", "start": 2.0, "end": 2.5, "goc": "不知道", "dich": "Không biết.", "nguoi_noi": ""},
        {"id": "d003", "start": 2.5, "end": 4.5, "goc": "现在知道了", "dich": "Giờ biết rồi đó.", "nguoi_noi": "chi"}]
(proj / "dich" / "ban-dich.json").write_text(json.dumps({"phien_ban": 1, "doan": doan}, ensure_ascii=False), encoding="utf-8")
loi, canh, _ = m.kiem(proj, 15.0)
assert not loi, loi
assert any("gop PROJECT d002 d003" in c for c in canh), "thieu goi y gop doan ngan"
assert any("thieu nguoi_noi o d002" in c for c in canh), "thieu canh bao nguoi_noi gan mot phan"
assert not any(c.startswith("d001") and "goi y gop" in c for c in canh), "goi y gop cho doan khong ngan"
PY
pass "phu_de_dich.py goi y gop doan ngan, canh bao nguoi_noi"

# 5b. phu_de_dich: bang duyet chep, sua goc, them doan, gan nguoi noi, goi y gop va gop (khong gop khac nguoi noi), nhap, bang
D="$P/dich-quy-trinh"; mkdir -p "$D/dich"
cat > "$D/dich/chep-goc.json" <<'EOF2'
{"phien_ban": 1, "video": "v.mp4", "ban": "medium", "ngon_ngu": {"chon": "en"}, "khoang_trong": [[9.0, 14.0]], "doan": [
 {"id": "d001", "start": 0.0, "end": 2.0, "goc": "Bend the day at the library with me.", "co": []},
 {"id": "d002", "start": 3.0, "end": 4.0, "goc": "Before going there,", "co": []},
 {"id": "d003", "start": 4.1, "end": 6.0, "goc": "my friend ordered a port panini.", "co": []},
 {"id": "d004", "start": 6.1, "end": 6.8, "goc": "Really?", "co": []},
 {"id": "d005", "start": 6.9, "end": 8.0, "goc": "Yes.", "co": []}]}
EOF2
cat > "$D/dich/chep-firered.json" <<'EOF2'
{"doan": [{"id": "d001", "khac": true, "cho_khac": ["bend / spend"]}], "khoang_trong": [{"start": 9.0, "end": 11.0, "text": "ASMR TYPING"}]}
EOF2
cat > "$D/dich/chu-tren-hinh.json" <<'EOF2'
{"co_chu": true, "doan": [{"id": "d003", "cho_khac": [["port", "pork"]]}], "chu": [{"t": 1.0, "text": "Pork Panini"}, {"t": 2.0, "text": "猪肉帕尼尼"}]}
EOF2
X="python3 $S/phu_de_dich.py"
$X duyet-chep "$D" >/dev/null || loi "duyet-chep le ra dat"
[ -f "$D/dich/ban-dich.json" ] || loi "duyet-chep khong tao ban-dich.json"
grep -q 'sua d001 --thay "bend=spend"' "$D/dich/duyet-chep.md" || loi "duyet-chep thieu lenh sua theo FireRed"
grep -q 'sua d003 --thay "port=pork"' "$D/dich/duyet-chep.md" || loi "duyet-chep thieu lenh sua theo chu tren hinh"
grep -q 'them 9.0 11.0' "$D/dich/duyet-chep.md" || loi "duyet-chep thieu lenh them khoang trong"
grep -q '猪肉' "$D/dich/duyet-chep.md" && loi "duyet-chep giu phu de chu Han khi loi goc tieng Anh"
$X sua "$D" d001 --thay "bend=spend" >/dev/null
$X sua "$D" d003 --thay "port=pork" >/dev/null
expect_fail $X sua "$D" d003 --thay "beef=pork"
$X them "$D" 9.0 11.0 "Here's some ASMR typing." >/dev/null
expect_fail $X them "$D" 5.0 7.0 "chong"
$X nguoi "$D" d001-d004=a d005=b >/dev/null
OUT=$($X goi-y-gop "$D" || true)      # lay het dau ra roi moi grep: grep -q thoat som lam Python bao BrokenPipeError
grep -q "gop .* d002 d003 d004" <<<"$OUT" || loi "goi-y-gop khong goi y gop manh cau cung nguoi noi"
! grep -q "d005" <<<"$OUT" || loi "goi-y-gop gop sang nguoi noi khac"
expect_fail $X gop "$D" d004 d005
$X gop "$D" d002 d003 >/dev/null
printf 'd001\tCùng mình dành cả ngày ở thư viện nhé.\nd002 | Trước khi đến đó, bạn mình gọi panini thịt heo.\nd004\tThật á?\nd005\tỪ.\nd006\tCòn đây là âm thanh gõ phím ASMR.\n' > "$D/dich.tsv"
$X nhap "$D" "$D/dich.tsv" >/dev/null || loi "nhap le ra dat"
printf 'd003\tx\n' > "$D/sai.tsv"; expect_fail $X nhap "$D" "$D/sai.tsv"
$X kiem "$D" >/dev/null || loi "kiem sau quy trinh le ra dat"
$X bang "$D" >/dev/null
python3 -I - "$D" <<'PY'
import json, sys
from pathlib import Path
d = Path(sys.argv[1]) / "dich"
bd = {x["id"]: x for x in json.loads((d / "ban-dich.json").read_text(encoding="utf-8"))["doan"]}
assert bd["d001"]["goc"] == "Spend the day at the library with me." and bd["d001"]["goc_whisper"].startswith("Bend"), bd["d001"]
assert bd["d002"]["goc"] == "Before going there, my friend ordered a pork panini." and bd["d002"]["end"] == 6.0, bd["d002"]
assert bd["d003"]["bo"] and bd["d003"]["gop_vao"] == "d002" and bd["d002"]["gop_tu"] == ["d002", "d003"]
assert bd["d006"]["them"] and bd["d006"]["goc"] == "Here's some ASMR typing."
assert list(bd) == ["d001", "d002", "d003", "d004", "d005", "d006"]
md = (d / "ban-dich.md").read_text(encoding="utf-8")
assert "Whisper: Bend the day" in md and "gộp d002, d003" in md and "đoạn thêm tay" in md and "| d003 |" not in md
PY
python3 -I - "$S/phu_de_dich.py" <<'PY'
import importlib.util, sys
spec = importlib.util.spec_from_file_location("pdd", sys.argv[1]); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
assert m.thay_tu("Bend the day", "bend", "spend") == "Spend the day"
assert m.thay_tu("a portable port", "port", "pork") == "a portable pork"
assert m.thay_tu("美女也吹个兜巴吧", "兜巴", "头发") == "美女也吹个头发吧"
assert m.noi_loi("你回家了", "你要") == "你回家了你要" and m.noi_loi("Before,", "my") == "Before, my"
# kiem: goi y gop co lenh, khong goi y gop sang nguoi noi khac
PY
pass "phu_de_dich.py duyet-chep, sua, them, nguoi, goi-y-gop, gop (chan khac nguoi noi), nhap, bang"

# 5b. chep_loi_firered: doan chi khac tro tu cuoi cau khong bao KHAC (can opencc; khong co thi bo qua)
if python3 -c "import opencc, numpy" 2>/dev/null; then
python3 -I - "$S/chep_loi_firered.py" <<'PY'
import importlib.util, sys
spec = importlib.util.spec_from_file_location("clf", sys.argv[1]); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
cum = "你再叫一声呀姐姐我去你长得好帅呀你长得可像胡一天你知道吗"
assert m.so_cum("你再叫一声啊", cum) == (False, True), "chi khac tro tu van bao KHAC"
assert m.so_cum("姐姐", cum) == (False, False), "doan trung bi danh dau"
assert m.so_cum("你长得可像胡二天", cum) == (True, False), "doan khac that khong bao KHAC"
assert m.so_cum("哈哈", "我们") == (True, False), "chuoi chi co tro tu bi coi la khop"
# tieng Anh so theo tu: "bend" nam trong chuoi "spend" nhung la tu khac
c = "HEY GUYS WELCOME BACK TO ANOTHER ENGLISH BLOG SPEND THE DAY AT THE LIBRARY WITH ME"
assert m.so_cum("Bend the day at the library with me.", c) == (True, False), "bend/spend khong bao KHAC"
assert m.so_cum("Spend the day at the library with me.", c) == (False, False)
assert m.so_cum("The beef balls literally", "THE BEEFBALLS LITERALLY JUST") == (False, False), "chi khac tach tu van bao KHAC"
# ca cum: cho khac vat qua ranh gioi doan duoc tach dung doan, ghi chu tung ben
d = [{"id": "a", "goc": "Hey guys, welcome back to another English vlog."},
     {"id": "b", "goc": "Bend the day at the library with me."}]
assert m.so_ca_cum(d, c) == {"a": (True, False, ["vlog / blog"]), "b": (True, False, ["bend / spend"])}, m.so_ca_cum(d, c)
d = [{"id": "a", "goc": "你再叫一声啊"}, {"id": "b", "goc": "姐姐"}, {"id": "c", "goc": "走"}]
r = m.so_ca_cum(d, "你再叫一声呀姐姐走嗯")
assert r["a"][:2] == (False, True) and r["b"] == (False, False, []) and r["c"] == (True, False, ["(trống) / 嗯"]), r
# khoang trong: bo tieng dem, lap chu
assert m.co_loi_that(m.tach("HERE'S SOME ASMR TYPING")) and not m.co_loi_that(m.tach("嗯嗯嗯"))
assert not m.co_loi_that(m.tach("LA LA LA LA LA LA LA")) and not m.co_loi_that(m.tach(""))
PY
pass "chep_loi_firered.py nhan tro tu cuoi cau, so theo tu tieng Anh, tach cho khac theo doan, loc khoang trong"
python3 -I - "$S/chu_tren_hinh.py" <<'PY'
import importlib.util, sys
spec = importlib.util.spec_from_file_location("cth", sys.argv[1]); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
t = m.tach
w = t("so I'll grab something. And my friend ordered a port panini. The beef balls")
assert m.so_dong(w, t("anà my friend ordered a pork panini"), False) == (True, [(9, 10, "port", "pork")])
assert m.so_dong(w, t("Beef Meatballs & Pork Panini"), False)[0] is False      # thuc don: trung it, khong coi la phu de
assert m.so_dong(w, t("my friend ordered a port panini"), False) == (True, [])
assert m.so_dong(t("美女吹个兜巴吧"), t("美女吹个头发吧"), True) == (True, [(4, 6, "兜巴", "头发")])
assert m.so_dong(t("你好"), t("你好"), True)[0] is False                         # tieng Trung can it nhat 4 chu trung
assert m.moc_doc({"start": 0, "end": 2}) == [1.0] and len(m.moc_doc({"start": 0, "end": 8})) == 3
PY
pass "chu_tren_hinh.py (so dong chu voi loi Whisper, bo thuc don trung it, nguong tieng Trung, khung doc)"
else
echo "[BO QUA] chep_loi_firered.py, chu_tren_hinh.py: thieu opencc hoac numpy"
fi

# 5c. phu_de_tung_tu.py (khong can ffmpeg khi khong --ghi), ap_sua_srt.py, canh bao timeline_ghep.json cu cua kiem_loi_doc.py
V="$P/vct"; mkdir -p "$V"
cat > "$V/scenes.json" <<'EOF'
{"voice": "Hải Đăng", "scenes": [
 {"id": "s01", "narration": "Hôm nay hàng về rồi, khui ngay thôi.", "visual": "x", "on_screen": {}},
 {"id": "s02", "narration": "Mặt trước ghi chữ Bel-kin, cáp hát đê em ai.", "subtitle": "Mặt trước ghi chữ Belkin, cáp HDMI.", "visual": "x", "on_screen": {}}]}
EOF
cat > "$V/timeline.json" <<'EOF'
{"total": 6.0, "scenes": [{"id": "s01", "start": 0.4, "duration": 2.0}, {"id": "s02", "start": 3.0, "duration": 3.0}]}
EOF
cat > "$V/timeline_ghep.json" <<'EOF'
{"start": {"s01": 0.4, "s02": 10.0}, "tong_giay": 14.0}
EOF
cat > "$V/moc-tu.json" <<'EOF'
{"scenes": [
 {"id": "s01", "sub": [{"w": "Hôm", "s": 0.45, "e": 0.6}, {"w": "nay", "s": 0.6, "e": 0.9}, {"w": "hàng", "s": 0.9, "e": 1.2}]},
 {"id": "s02", "sub": [{"w": "Mặt", "s": 3.05, "e": 3.3}, {"w": "trước", "s": 3.3, "e": 3.8}]}]}
EOF
python3 "$S/phu_de_tung_tu.py" "$V" --font Inter >/dev/null || loi "phu_de_tung_tu.py le ra dat"
D5="$(grep -c '^Dialogue' "$V/phu-de-tung-tu.ass")"; [ "$D5" = 5 ] || loi "phu_de_tung_tu: $D5 su kien, can 5"
grep -qF '0:00:10.00,0:00:10.30,Cap,,,{\c&H0066D1FF&}Mặt{\c&H00FFFFFF&} trước' "$V/phu-de-tung-tu.ass" || loi "phu_de_tung_tu: moc canh s02 khong dich sang moc ghep"
grep -q "^Dialogue" "$V/phu-de-tung-tu.ass" && ! grep -q "^Dialogue: 0,[^,]*,[^,]*,Cap,,0,0,0,," "$V/phu-de-tung-tu.ass" || loi "phu_de_tung_tu: dong Dialogue thua truong"
python3 -I - "$S/phu_de_tung_tu.py" <<'PY'
import importlib.util, sys
spec = importlib.util.spec_from_file_location("pdt", sys.argv[1]); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
assert m.kiem_dinh_dang("Dialogue: 0,0:00:01.00,0:00:02.00,Cap,,,Xin chào") == [], "dong dung bi bao loi"
assert m.kiem_dinh_dang("Dialogue: 0,0:00:01.00,0:00:02.00,Cap,,0,0,0,,Xin chào"), "dong thua truong khong bi bat"
assert m.kiem_dinh_dang("Dialogue: 0,0:00:01.00,0:00:02.00,Cap,,,2,5 mét dây cáp") == [], "so thap phan kieu Viet dau cau bi bao nham"
PY
# hai loi cach nhau 0,2 giay: su kien khong duoc chong (tu cuoi s01 keo dai 0,25 giay, tu dau s02 hien som 0,05 giay)
V2="$P/vct2"; mkdir -p "$V2"
echo '{"total": 3.0, "scenes": [{"id": "s01", "start": 0.0, "duration": 1.0}, {"id": "s02", "start": 1.2, "duration": 1.0}]}' > "$V2/timeline.json"
echo '{"start": {"s01": 0.0, "s02": 1.2}, "tong_giay": 3.0}' > "$V2/timeline_ghep.json"
echo '{"scenes": [{"id": "s01", "sub": [{"w": "Một", "s": 0.1, "e": 0.5}, {"w": "hai", "s": 0.5, "e": 1.0}]}, {"id": "s02", "sub": [{"w": "Ba", "s": 1.2, "e": 2.0}]}]}' > "$V2/moc-tu.json"
python3 "$S/phu_de_tung_tu.py" "$V2" --font Inter >/dev/null || loi "phu_de_tung_tu.py (vct2) le ra dat"
python3 -I - "$V2/phu-de-tung-tu.ass" <<'PY'
import sys
def g(x):
    h, m, s = x.split(":"); return int(h) * 3600 + int(m) * 60 + float(s)
ev = sorted((g(d.split(",")[1]), g(d.split(",")[2])) for d in open(sys.argv[1], encoding="utf-8") if d.startswith("Dialogue:"))
assert len(ev) == 3, ev
assert all(e1 <= s2 + 1e-6 for (_, e1), (s2, _) in zip(ev, ev[1:])), f"su kien phu de chong nhau: {ev}"
PY
cat > "$V/sua.srt" <<'EOF'
1
00:00:00,400 --> 00:00:02,000
Hôm nay hàng về, khui ngay!
2
00:00:10,000 --> 00:00:13,000
Mặt trước ghi chữ Belkin, cáp HDMI, dài 2 mét.
EOF
cat > "$V/khang-dinh.json" <<'EOF'
{"khang_dinh": [
 {"canh": "s01", "cau": "Hôm nay hàng về rồi, khui ngay thôi.", "loai": "khong-khang-dinh"},
 {"canh": "s02", "cau": "Mặt trước ghi chữ Belkin, cáp HDMI.", "loai": "nhan", "moc_giay": 43.1, "nhan_doc": "belkin"}]}
EOF
python3 "$S/ap_sua_srt.py" "$V" "$V/sua.srt" >/dev/null || loi "ap_sua_srt xem truoc le ra dat"
grep -q "hàng về rồi" "$V/scenes.json" || loi "ap_sua_srt xem truoc khong duoc ghi"
python3 "$S/ap_sua_srt.py" "$V" "$V/sua.srt" --ap >/dev/null || loi "ap_sua_srt --ap le ra dat"
python3 -I - "$V" <<'PY'
import json, sys
from pathlib import Path
p = Path(sys.argv[1]); sc = json.loads((p / "scenes.json").read_text(encoding="utf-8"))["scenes"]
assert sc[0]["narration"] == "Hôm nay hàng về, khui ngay!" and "subtitle" not in sc[0]
assert sc[1]["subtitle"].endswith("dài 2 mét.") and sc[1]["narration"].startswith("Mặt trước ghi chữ Bel-kin"), "narration cach doc phai giu nguyen"
kd = json.loads((p / "khang-dinh.json").read_text(encoding="utf-8"))["khang_dinh"]
assert kd[0]["loai"] == "chua-phan-loai" and kd[0].get("loai_cu") == "khong-khang-dinh", "cau khong-khang-dinh doi chu phai ve chua-phan-loai"
assert kd[1]["loai"] == "chua-phan-loai" and kd[1].get("nhan_doc") == "belkin", "canh nhan doi chu phai ve chua-phan-loai, giu goi y"
assert (p / "scenes.truoc-sua.json").exists()
PY
expect_fail python3 "$S/so_khang_dinh.py" kiem "$V"
printf '1\n00:00:09,000 --> 00:00:10,000\nSai moc\n' > "$V/lech.srt"
OUT=$(python3 "$S/ap_sua_srt.py" "$V" "$V/lech.srt" 2>&1 || true)
grep -q "lech moc canh" <<<"$OUT" || loi "ap_sua_srt khong bao srt lech moc"
touch -d "2000-01-01" "$V/timeline_ghep.json"
OUT=$(python3 "$S/kiem_loi_doc.py" "$V" 2>&1 || true)
grep -q "timeline_ghep.json cu hon" <<<"$OUT" || loi "kiem_loi_doc khong bao timeline_ghep.json cu"
# scenes.json khac thu tu thoi gian: khoi srt ghep theo moc; cau giu nguyen chu giu muc; canh chua co trong so duoc them muc
V3="$P/vct3"; mkdir -p "$V3"
cat > "$V3/scenes.json" <<'EOF'
{"voice": "Hải Đăng", "scenes": [
 {"id": "s02", "narration": "Cáp dài hai mét. Màu đen.", "visual": "x", "on_screen": {}},
 {"id": "s01", "narration": "Mở hộp ra.", "visual": "x", "on_screen": {}}]}
EOF
echo '{"start": {"s01": 1.0, "s02": 5.0}, "tong_giay": 8.0}' > "$V3/timeline_ghep.json"
cat > "$V3/khang-dinh.json" <<'EOF'
{"khang_dinh": [
 {"canh": "s02", "cau": "Cáp dài hai mét.", "loai": "nhan", "moc_giay": 5.2, "nhan_doc": "2m"},
 {"canh": "s02", "cau": "Màu đen.", "loai": "quan-sat", "moc_giay": 5.5, "xac_nhan": "co"}]}
EOF
printf '1\n00:00:01,000 --> 00:00:02,000\nMở hộp ra, dài 3 mét.\n\n2\n00:00:05,000 --> 00:00:07,000\nCáp dài hai mét. Màu đen nhám.\n' > "$V3/sua.srt"
python3 "$S/ap_sua_srt.py" "$V3" "$V3/sua.srt" --ap >/dev/null 2>&1 || loi "ap_sua_srt (vct3) le ra dat"
python3 -I - "$V3" <<'PY'
import json, sys
from pathlib import Path
p = Path(sys.argv[1]); sc = {s["id"]: s for s in json.loads((p / "scenes.json").read_text(encoding="utf-8"))["scenes"]}
assert sc["s01"]["narration"] == "Mở hộp ra, dài 3 mét.", "khoi 1 phai vao canh som nhat (s01), khong phai canh dau scenes.json"
assert sc["s02"]["narration"] == "Cáp dài hai mét. Màu đen nhám."
kd = json.loads((p / "khang-dinh.json").read_text(encoding="utf-8"))["khang_dinh"]
s02 = [e for e in kd if e["canh"] == "s02"]
assert s02[0]["loai"] == "nhan" and s02[0]["cau"] == "Cáp dài hai mét.", "cau giu nguyen chu phai giu muc cu"
assert s02[1]["loai"] == "chua-phan-loai" and "xac_nhan" not in s02[1] and s02[1]["loai_cu"] == "quan-sat"
s01 = [e for e in kd if e["canh"] == "s01"]
assert len(s01) == 1 and s01[0]["loai"] == "chua-phan-loai", "canh doi chua co trong so phai duoc them muc"
PY
# kiem_loi_doc truoc khi ghep: hai canh giu hinh lien tiep, canh sau bi day lui boi phan keo dai cua canh truoc (khong bao chong gia)
V4="$P/vct4"; mkdir -p "$V4/audio"
cat > "$V4/scenes.json" <<'EOF'
{"voice": "Hải Đăng", "scenes": [
 {"id": "s05", "narration": "Ảnh thứ nhất.", "visual": "x", "on_screen": {}},
 {"id": "s06", "narration": "Ảnh thứ hai.", "visual": "x", "on_screen": {}}]}
EOF
echo '{"canh": {"s05": {"giu_hinh": {"hien_ro": 41.87, "dong_bang": 44.3}}, "s06": {"giu_hinh": {"hien_ro": 45.05, "dong_bang": 47.3}}}}' > "$V4/job.json"
python3 -I - "$V4" <<'PY'
import sys, numpy as np, soundfile as sf
for k, d in (("s05", 3.7), ("s06", 2.0)):
    sf.write(f"{sys.argv[1]}/audio/{k}.wav", np.zeros(int(d * 48000), np.float32), 48000)
PY
# ffprobe gia (chi cho ca kiem nay, smoke test khong can ffmpeg): in do dai file wav tu header
mkdir -p "$V4/bin"
printf '#!/usr/bin/env python3\nimport sys, wave\nw = wave.open(sys.argv[-1]); print(w.getnframes() / w.getframerate())\n' > "$V4/bin/ffprobe"
chmod +x "$V4/bin/ffprobe"
PATH="$V4/bin:$PATH" python3 "$S/kiem_loi_doc.py" "$V4" > "$V4/kq.txt" 2>&1 || { cat "$V4/kq.txt"; loi "kiem_loi_doc bao chong gia giua hai canh giu hinh lien tiep (chua co timeline_ghep.json)"; }
# kiem_loi_doc: cue tinh tren video goc phai cong phan keo dai cua giu_hinh dung truoc no; loi vuot cuoi video bi chan
V5="$P/vct5"; mkdir -p "$V5/audio" "$V5/bin"
cat > "$V5/scenes.json" <<'EOF'
{"voice": "Hải Đăng", "scenes": [
 {"id": "s01", "narration": "Ảnh giữ hình.", "visual": "x", "on_screen": {}},
 {"id": "s02", "narration": "Cảnh cue sau.", "visual": "x", "on_screen": {}}]}
EOF
echo '{"video_goc": "v.mp4", "canh": {"s01": {"giu_hinh": {"hien_ro": 0.5, "dong_bang": 1.0}}, "s02": {"cue": 2.0}}}' > "$V5/job.json"
: > "$V5/v.mp4"
# ffprobe gia: wav in do dai tu header, file khac (video) in 5.0
printf '#!/usr/bin/env python3\nimport sys, wave\nf = sys.argv[-1]\nif f.endswith(".wav"):\n    w = wave.open(f); print(w.getnframes() / w.getframerate())\nelse:\n    print(5.0)\n' > "$V5/bin/ffprobe"
chmod +x "$V5/bin/ffprobe"
vct5_audio() { python3 -I - "$V5" "$1" <<'PY'
import sys, numpy as np, soundfile as sf
for k, d in (("s01", 2.0), ("s02", float(sys.argv[2]))):
    sf.write(f"{sys.argv[1]}/audio/{k}.wav", np.zeros(int(d * 48000), np.float32), 48000)
PY
}
vct5_audio 1.0
# s01 keo dai 2,0 s (ket thuc 2,65 s); neu cue s02 khong duoc dich thi s02 bat dau 2,0 s va bi bao chong gia
PATH="$V5/bin:$PATH" python3 "$S/kiem_loi_doc.py" "$V5" > "$V5/kq.txt" 2>&1 || { cat "$V5/kq.txt"; loi "kiem_loi_doc khong dich cue theo phan keo dai giu_hinh (bao chong gia)"; }
# video 5 s + keo dai 2 s = 7 s; s02 bat dau 4 s, dai 4 s thi ket thuc 8 s, vuot cuoi video
vct5_audio 4.0
if PATH="$V5/bin:$PATH" python3 "$S/kiem_loi_doc.py" "$V5" > "$V5/kq.txt" 2>&1; then loi "kiem_loi_doc khong chan loi vuot cuoi video"; fi
grep -q "sau cuoi video" "$V5/kq.txt" || loi "kiem_loi_doc thieu thong bao loi vuot cuoi video"
# kiem_loi_doc: anh_tinh_khong_loi canh bao loi tran vao doan anh tinh; check_output --co-san ha loi do phan giai thanh canh bao
V6="$P/vct6"; mkdir -p "$V6/audio" "$V6/bin"
cat > "$V6/scenes.json" <<'EOF'
{"voice": "Hải Đăng", "scenes": [
 {"id": "s01", "narration": "Lời tràn vào ảnh tĩnh.", "visual": "x", "on_screen": {}}]}
EOF
echo '{"video_goc": "v.mp4", "anh_tinh": [{"tu": 5.0, "den": 9.0}], "canh": {"s01": {"cue": 3.0}}}' > "$V6/job.json"
: > "$V6/v.mp4"
printf '#!/usr/bin/env python3\nimport sys, wave\nf = sys.argv[-1]\nif f.endswith(".wav"):\n    w = wave.open(f); print(w.getnframes() / w.getframerate())\nelse:\n    print(20.0)\n' > "$V6/bin/ffprobe"
chmod +x "$V6/bin/ffprobe"
python3 -I - "$V6" <<'PY'
import sys, numpy as np, soundfile as sf
sf.write(f"{sys.argv[1]}/audio/s01.wav", np.zeros(int(3.0 * 48000), np.float32), 48000)
PY
PATH="$V6/bin:$PATH" python3 "$S/kiem_loi_doc.py" "$V6" > "$V6/kq.txt" 2>&1 || { cat "$V6/kq.txt"; loi "kiem_loi_doc loi bat ngo o ca anh_tinh_khong_loi"; }
if grep -q "anh_tinh_khong_loi" "$V6/kq.txt"; then loi "kiem_loi_doc canh bao anh_tinh_khong_loi khi chua bat"; fi
echo '{"video_goc": "v.mp4", "anh_tinh": [{"tu": 5.0, "den": 9.0}], "anh_tinh_khong_loi": true, "canh": {"s01": {"cue": 3.0}}}' > "$V6/job.json"
PATH="$V6/bin:$PATH" python3 "$S/kiem_loi_doc.py" "$V6" > "$V6/kq.txt" 2>&1 || { cat "$V6/kq.txt"; loi "kiem_loi_doc loi bat ngo khi bat anh_tinh_khong_loi"; }
grep -q "anh_tinh_khong_loi" "$V6/kq.txt" || { cat "$V6/kq.txt"; loi "kiem_loi_doc khong canh bao loi tran vao doan anh tinh"; }
# loi ket thuc truoc doan anh tinh (cue 0,5, dai 3 s -> den 3,5 s) thi khong canh bao
echo '{"video_goc": "v.mp4", "anh_tinh": [{"tu": 5.0, "den": 9.0}], "anh_tinh_khong_loi": true, "canh": {"s01": {"cue": 0.5}}}' > "$V6/job.json"
PATH="$V6/bin:$PATH" python3 "$S/kiem_loi_doc.py" "$V6" > "$V6/kq.txt" 2>&1 || { cat "$V6/kq.txt"; loi "kiem_loi_doc loi bat ngo (loi truoc anh tinh)"; }
if grep -q "anh_tinh_khong_loi" "$V6/kq.txt"; then loi "kiem_loi_doc canh bao nham loi ket thuc truoc doan anh tinh"; fi
OUT=$(python3 "$S/check_output.py" --help || true)
grep -q -- "--co-san" <<<"$OUT" || loi "check_output thieu --co-san"
pass "phu_de_tung_tu.py (moc ghep, kiem dinh dang), ap_sua_srt.py (xem truoc, ap, dong bo so khang dinh, srt lech, thu tu theo moc, cau doi chu), phu de khong chong, kiem_loi_doc timeline cu, giu hinh lien tiep, cue sau giu_hinh va loi vuot cuoi video, anh_tinh_khong_loi"

# so_khang_dinh.py dong-bo: sua loi thi giu muc cu cua cau khong doi, cau doi chu ve chua-phan-loai, ban sao truoc khi dong bo
V7="$P/vct7"; mkdir -p "$V7"
cat > "$V7/scenes.json" <<'EOF'
{"voice": "Hải Đăng", "scenes": [
 {"id": "s01", "narration": "Hàng đã về. Túi nguyên vẹn.", "visual": "x", "on_screen": {}},
 {"id": "s02", "narration": "Dây chỉnh được bằng khóa.", "visual": "x", "on_screen": {}}]}
EOF
python3 "$S/so_khang_dinh.py" khoi "$V7" > /dev/null
python3 -I - "$V7" <<'PY'
import json, sys
p = sys.argv[1] + "/khang-dinh.json"
d = json.load(open(p, encoding="utf-8"))
for e in d["khang_dinh"]:
    if e["cau"].startswith("Hàng"):
        e["loai"] = "khong-khang-dinh"
    elif e["cau"].startswith("Túi"):
        e.update({"loai": "quan-sat", "moc_giay": 4.5, "xac_nhan": "co"})
    else:
        e.update({"loai": "quan-sat", "moc_giay": 50.0, "xac_nhan": "co"})
json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False)
sc = json.load(open(sys.argv[1] + "/scenes.json", encoding="utf-8"))
sc["scenes"][0]["narration"] = "Hàng đã về. Túi nguyên vẹn, không móp."
sc["scenes"][1]["narration"] = "Dây chỉnh được bằng khóa."
json.dump(sc, open(sys.argv[1] + "/scenes.json", "w", encoding="utf-8"), ensure_ascii=False)
PY
python3 "$S/so_khang_dinh.py" dong-bo "$V7" > "$V7/kq.txt" || { cat "$V7/kq.txt"; loi "so_khang_dinh dong-bo loi"; }
python3 -I - "$V7" <<'PY' || loi "so_khang_dinh dong-bo: ket qua sai"
import json, sys
d = json.load(open(sys.argv[1] + "/khang-dinh.json", encoding="utf-8"))["khang_dinh"]
by = {e["cau"]: e for e in d}
assert by["Hàng đã về."]["loai"] == "khong-khang-dinh", by
assert by["Dây chỉnh được bằng khóa."]["xac_nhan"] == "co" and by["Dây chỉnh được bằng khóa."]["moc_giay"] == 50.0, by
moi = by["Túi nguyên vẹn, không móp."]
assert moi["loai"] == "chua-phan-loai" and moi.get("loai_cu") == "quan-sat" and "xac_nhan" not in moi, moi
assert len(d) == 3, d
PY
[ -f "$V7/khang-dinh.truoc-dong-bo.json" ] || loi "so_khang_dinh dong-bo khong giu ban sao"
grep -q "CAN PHAN LOAI" "$V7/kq.txt" || loi "so_khang_dinh dong-bo khong liet ke cau can phan loai"
expect_fail python3 "$S/so_khang_dinh.py" kiem "$V7"
pass "so_khang_dinh.py dong-bo (giu muc cu cua cau khong doi, cau doi chu ve chua-phan-loai, ban sao, kiem chan)"

# giao_co_san.py: gom thanh pham video co san, credits sinh tu job.json, thieu kiem-chung.md thi chan
V9="$P/vct9"; mkdir -p "$V9/output"
echo '{"ten": "demo", "giong": "Hải Đăng", "nhac": {"kieu": "nhe-nhang"}, "lam_mo": [{"cach": "tay"}]}' > "$V9/job.json"
for f in demo.mp4 demo-phu-de-tung-tu.mp4; do echo x > "$V9/output/$f"; done
echo 1 > "$V9/output/phu-de.srt"; echo 1 > "$V9/output/loi-doc.md"
printf 'Style: Cap,Inter,64,&H00FFFFFF\n' > "$V9/phu-de-tung-tu.ass"
expect_fail python3 "$S/giao_co_san.py" "$V9"
echo kc > "$V9/kiem-chung.md"
python3 "$S/giao_co_san.py" "$V9" > "$V9/kq.txt" || { cat "$V9/kq.txt"; loi "giao_co_san loi bat ngo"; }
for f in demo_khong-phu-de.mp4 demo_phu-de-tung-tu.mp4 phu-de.srt loi-doc.md kiem-chung.md credits.md; do
  [ -s "$V9/giao/$f" ] || loi "giao_co_san thieu $f"
done
[ ! -e "$V9/giao/demo_chu.mp4" ] || loi "giao_co_san chep file khong co"
grep -q "Hải Đăng" "$V9/giao/credits.md" && grep -q "nhe-nhang" "$V9/giao/credits.md" && grep -q "font Inter" "$V9/giao/credits.md" || loi "giao_co_san: credits thieu giong, nhac hoac font"
grep -q "metadata.md" "$V9/kq.txt" || loi "giao_co_san khong canh bao thieu metadata.md"
pass "giao_co_san.py (gom file, credits tu job.json, chan thieu kiem-chung.md, canh bao thieu metadata.md)"

# nhac_nen.py --doan: nhac chi nghe trong doan chi dinh (can ffmpeg that; bo qua khi may khong co ffmpeg)
if command -v ffmpeg >/dev/null 2>&1; then
  V8="$P/vct8"; mkdir -p "$V8/renders"
  echo '{"total": 10.0, "scenes": []}' > "$V8/timeline.json"
  ffmpeg -v error -y -f lavfi -i testsrc=size=160x90:rate=10:duration=10 -f lavfi -i anullsrc=r=48000:cl=stereo -t 10 \
    -c:v libx264 -pix_fmt yuv420p -c:a aac "$V8/renders/final_t.mp4"
  python3 "$S/nhac_nen.py" "$V8" --kieu nhe-nhang --doan 6,9 "$V8/renders/final_t.mp4" > /dev/null || loi "nhac_nen --doan that bai"
  expect_fail python3 "$S/nhac_nen.py" "$V8" --kieu nhe-nhang --doan 9,6 "$V8/renders/final_t.mp4"
  # ghep nhac khong lam ban render cu thanh moi; chay lai van ghep tu ban khong nhac
  touch -d "2 hours ago" "$V8/gio" "$V8/renders/final_t.mp4" "$V8/renders/final_t.khong-nhac.mp4"
  for s in "$S" "$SC"; do
    python3 "$s/nhac_nen.py" "$V8" --kieu nhe-nhang --doan 6,9 "$V8/renders/final_t.mp4" > /dev/null || loi "nhac_nen chay lai: $s"
    python3 -I -c 'import os,sys; a,b=(os.stat(x).st_mtime for x in sys.argv[1:]); assert abs(a-b) < 2, (a, b)' \
      "$V8/gio" "$V8/renders/final_t.mp4" || loi "nhac_nen doi moc gio ban render: $s"
  done
  ffmpeg -v error -y -i "$V8/renders/final_t.mp4" -f f32le -ac 1 -ar 8000 "$V8/a.f32"
  python3 -I - "$V8/a.f32" <<'PY' || loi "nhac_nen --doan: nhac nghe ngoai doan hoac khong nghe trong doan"
import sys, numpy as np
x = np.fromfile(sys.argv[1], dtype=np.float32)
def db(a, b):
    seg = x[int(a * 8000):int(b * 8000)]
    return 20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9)
assert db(0, 5) < -60 and db(9.2, 10) < -60, (db(0, 5), db(9.2, 10))
assert db(6.5, 8.5) > -45, db(6.5, 8.5)
PY
  pass "nhac_nen.py --doan (nhac chi nghe trong doan, loi tham so)"
else
  echo "[BO QUA] nhac_nen.py --doan: may khong co ffmpeg"
fi

# V10. kiem_khung_lam_mo: diem chu (giay trang co chu in giam manh sau khi mo)
if python3 -I -c 'import cv2' 2>/dev/null; then
python3 -I - "$S" <<'PY'
import sys
import cv2
import numpy as np
sys.path.insert(0, sys.argv[1])
import kiem_khung_lam_mo as k
img = np.full((300, 400, 3), 235, np.uint8)
for y in range(20, 280, 14):
    for x in range(20, 380, 10):
        if (x * 7 + y * 3) % 5 < 3:
            cv2.rectangle(img, (x, y), (x + 5, y + 8), (20, 20, 20), -1)
mo = cv2.GaussianBlur(img, (0, 0), 12)
d0, d1 = k.diem_chu(img), k.diem_chu(mo)
assert d0 >= 12 and d1 < 12, (d0, d1)
assert k.diem_chu(np.full((300, 400, 3), 235, np.uint8)) == 0
PY
  pass "kiem_khung_lam_mo diem_chu (chu ro cao, sau khi mo thap, giay tron bang 0)"
else
  echo "[BO QUA] kiem_khung_lam_mo diem_chu: may khong co opencv"
fi

# may_tinh_tien.py: kiem cau hinh va xuat khung lop phu (can ffmpeg, ffprobe, fc-match, Pillow; render day du da thu tay, xem CHANGELOG)
if command -v ffmpeg >/dev/null 2>&1 && command -v fc-match >/dev/null 2>&1 && python3 -c "import PIL" 2>/dev/null; then
  V10="$P/vct10"; mkdir -p "$V10/src"
  ffmpeg -v error -y -f lavfi -i testsrc=size=160x284:rate=10:duration=30 -c:v libx264 -pix_fmt yuv420p "$V10/src/v.mp4"
  cat > "$V10/tien-bay.json" <<'EOF2'
{"video": "src/v.mp4", "ngay": "01/01/2026", "tong_hoa_don": 150000,
 "mo_dau": {"tu": 1.0, "dai": 3.0}, "ket": {"nen_tu": 2.0, "dai": 9.0},
 "mon": [
  {"ten": "Mon dat", "so_luong": 2, "gia": 100000, "nhom": "A", "chia": {"so": 8, "don_vi": "cai"}, "anh": {"tu": 5.0, "dai": 4.0}},
  {"ten": "Mon re", "so_luong": 1, "gia": 50000, "nhom": "B", "mo": {"tu": 10.0, "dai": 2.0}, "anh": {"tu": 13.0, "dai": 3.2}}]}
EOF2
  python3 "$S/may_tinh_tien.py" "$V10" kiem > "$V10/kq.txt" || loi "may_tinh_tien kiem that bai tren cau hinh dung"
  python3 "$S/may_tinh_tien.py" "$V10" khung > /dev/null || loi "may_tinh_tien khung that bai"
  [ "$(ls "$V10"/qa/tien-bay/khung_*.png | wc -l)" -ge 5 ] || loi "may_tinh_tien khung: thieu anh"
  sed 's/"tong_hoa_don": 150000/"tong_hoa_don": 140000/' "$V10/tien-bay.json" > "$V10/x.json"
  cp "$V10/tien-bay.json" "$V10/ok.json"; cp "$V10/x.json" "$V10/tien-bay.json"
  expect_fail python3 "$S/may_tinh_tien.py" "$V10" kiem
  sed 's/"tu": 13.0, "dai": 3.2/"tu": 29.0, "dai": 3.2/' "$V10/ok.json" > "$V10/tien-bay.json"
  expect_fail python3 "$S/may_tinh_tien.py" "$V10" kiem
  sed 's/"dai": 4.0}/"dai": 2.0}/' "$V10/ok.json" > "$V10/tien-bay.json"
  expect_fail python3 "$S/may_tinh_tien.py" "$V10" kiem
  sed 's/"nen_tu": 2.0/"nen_tu": 45.0/' "$V10/ok.json" > "$V10/tien-bay.json"
  expect_fail python3 "$S/may_tinh_tien.py" "$V10" kiem
  sed 's/"tu": 1.0, "dai": 3.0/"tu": -1.0, "dai": 3.0/' "$V10/ok.json" > "$V10/tien-bay.json"
  expect_fail python3 "$S/may_tinh_tien.py" "$V10" kiem
  pass "may_tinh_tien.py (kiem dung, xuat khung, chan tong lech, doan cat vuot video, the gia qua ngan, nen ket ngoai video, tu am)"
else
  echo "[BO QUA] may_tinh_tien.py: may thieu ffmpeg, fc-match hoac Pillow"
fi

# 5d. Danh muc mo hinh ASR bo sung (asr-models.json) va nhan dang ngon ngu (lid-models.json): kich thuoc, sha256,
#     parts, tep giay phep, ten ban khong trung giua hai danh muc (khong can mang)
for DM in asr-models.json lid-models.json; do
python3 -I - "$ROOT" "$DM" <<'PY'
import json, re, sys
from pathlib import Path
root = Path(sys.argv[1]); m = json.load(open(root / "video-studio/assets" / sys.argv[2]))
bans = {s["dir"] for s in m["sources"].values()}
assert m["release_tag"] and "{tag}" in m["release_url"] and "{asset}" in m["release_url"]
for s in m["sources"].values():
    assert re.fullmatch(r"[0-9a-f]{40}", s["revision"]), s
    assert (root / "video-studio/references" / s["license_file"]).exists(), s["license_file"]
for f in m["files"]:
    assert f["path"].split("/")[0] in bans and f["repo"] in m["sources"], f["path"]
    assert re.fullmatch(r"[0-9a-f]{64}", f["sha256"]) and f["size"] > 0, f["path"]
    if f["size"] >= 2 << 30:
        assert f.get("parts"), f["path"] + ": file tu 2 GiB tro len phai chia parts"
    if f.get("parts"):
        assert sum(p["size"] for p in f["parts"]) == f["size"], f["path"]
        assert all(p["size"] < 2 << 30 and re.fullmatch(r"[0-9a-f]{64}", p["sha256"]) for p in f["parts"]), f["path"]
assert len({f["asset"] for f in m["files"]}) == len(m["files"])
PY
pass "$DM (kich thuoc, sha256, parts duoi 2 GiB, revision 40 ky tu, tep giay phep)"
done
python3 -I - "$ROOT" <<'PY'
import json, sys
from pathlib import Path
a = Path(sys.argv[1]) / "video-studio/assets"
ban = [{s["dir"] for s in json.load(open(a / t))["sources"].values()} for t in ("asr-models.json", "lid-models.json")]
tag = [json.load(open(a / t))["release_tag"] for t in ("asr-models.json", "lid-models.json")]
assert not (ban[0] & ban[1]) and tag[0] != tag[1], (ban, tag)
PY
pass "asr-models.json va lid-models.json khong trung ban, khong trung release"

# 5e. nhan_dang_lid.py: cat khuc va bau ngon ngu (khong can torch, mo hinh)
python3 -I - "$S" <<'PY'
import sys
sys.path.insert(0, sys.argv[1])
from nhan_dang_lid import bau, chia_khuc
assert chia_khuc([(0, 0.5), (1, 71)]) == [(1, 31), (31, 61), (61, 71)]
assert chia_khuc([(0, 30.5)]) == [(0, 30.0)]          # phan du duoi 1 giay bi bo
k = [{"tu": 0, "den": 10, "ngon_ngu": "zh", "tin": 0.95}, {"tu": 10, "den": 12, "ngon_ngu": "en", "tin": 0.2},
     {"tu": 12, "den": 15, "ngon_ngu": "en", "tin": 0.9}]
r = bau(k)
assert r["chon"] == "zh" and r["giay_tin_cay"] == 13 and r["tong"] == {"zh": 10, "en": 3}, r
assert bau([{"tu": 0, "den": 5, "ngon_ngu": "ja", "tin": 0.3}])["chon"] is None
PY
pass "nhan_dang_lid.py (cat khuc toi da 30 giay, bo khuc do tin thap khi bau)"

# 5d. doc_van_ban.py tach: muc luc bi bo, ***, ky hieu, doan van, cach doc, canh, doc thieu nguon
python3 -I - "$S/doc_van_ban.py" "$P" <<'PY'
import json, subprocess, sys
from pathlib import Path
script, p = sys.argv[1], Path(sys.argv[2]) / "dv"
p.mkdir()
body1 = ("Y mở mắt ra, thấy trần nhà trắng.\nMột mình y nằm đó.\n“Ngươi là ai?”\nY hỏi nhỏ.\n"
         "Đồ *** này, ta ★ tới đây.\n" + "Câu dài để đủ nội dung cho chương một. " * 8)
body2 = "Sáng hôm sau, VieNeu lên đường.\n" + "Chương hai có đủ chữ để không bị coi là mục lục. " * 8
(p / "n.txt").write_text(
    "TRUYỆN THỬ\nDTV-EBOOK.COM\nMục Lục\nChương 1: Mở đầu\nChương 2: Lên đường\n\n\fChương 1: Mở đầu\n" + body1 +
    "\n\fChương 2: Lên đường\n" + body2 + "\n", encoding="utf-8")
(p / "cd.txt").write_text("VieNeu => viu niu\n", encoding="utf-8")
out = p / "du-an"
subprocess.run([sys.executable, script, "tach", str(p / "n.txt"), str(out), "--cach-doc", str(p / "cd.txt"),
                "--giong", "Mai Anh"], check=True, capture_output=True)
muc = json.loads((out / "muc-luc.json").read_text(encoding="utf-8"))
assert [m["so"] for m in muc] == [1, 2], muc                     # muc luc khong thanh chuong
sc = json.loads((out / "chuong-0001" / "scenes.json").read_text(encoding="utf-8"))
assert sc["voice"] == "Mai Anh" and sc["scenes"][0]["narration"] == "Chương 1. Mở đầu."
n1 = sc["scenes"][1]["narration"]
assert "***" not in n1 and "★" not in n1, n1
assert "\n\n“Ngươi là ai?”" in n1 or n1.startswith("Y mở mắt"), n1     # doan van duoc dung lai
assert "Một mình y nằm đó." in n1.replace("\n", " ")
sc2 = json.loads((out / "chuong-0002" / "scenes.json").read_text(encoding="utf-8"))
assert "viu niu" in sc2["scenes"][1]["narration"] and "VieNeu" not in sc2["scenes"][1]["narration"]
assert "VieNeu" in (out / "chuong-0002" / "van-ban.txt").read_text(encoding="utf-8")    # van ban goc giu nguyen
bc = (out / "cach-doc.md").read_text(encoding="utf-8")
assert "DTV-EBOOK.COM" in bc and "***" in bc, bc                  # da bo gi duoc ghi lai
r = subprocess.run([sys.executable, script, "tach", str(p / "khong-co.txt"), str(out)], capture_output=True)
assert r.returncode != 0
r = subprocess.run([sys.executable, script, "doc", str(p / "chua-tach")], capture_output=True)
assert r.returncode != 0
PY
pass "doc_van_ban.py tach (muc luc, ***, ky hieu, doan van, cach doc chi ap vao scenes.json, bao cao, thieu nguon)"

# 5e. doc_van_ban.py: so chuong trung (moi quyen dem lai) va La Ma, tach theo dot giu muc luc, doc bao chuong chua tach, srt chu goc
python3 -I - "$S/doc_van_ban.py" "$P" <<'PY'
import importlib.util, json, subprocess, sys
from pathlib import Path
script, p = sys.argv[1], Path(sys.argv[2]) / "dv2"
p.mkdir()
body = "Nội dung đủ dài để không bị coi là mục lục của truyện. " * 6
(p / "q.txt").write_text("".join(f"Chương {c}: Q{q} C{c}\n{body}\n" for q in (1, 2) for c in (1, 2)), encoding="utf-8")
run = lambda *a: subprocess.run([sys.executable, script, *a], capture_output=True, text=True)
out = p / "du-an"
assert run("tach", str(p / "q.txt"), str(out), "--chuong", "1").returncode == 0
assert run("tach", str(p / "q.txt"), str(out), "--chuong", "3").returncode == 0
muc = json.loads((out / "muc-luc.json").read_text(encoding="utf-8"))
assert [(m["so"], m["so_goc"], m["da_tach"]) for m in muc] == [(1, "1", True), (2, "2", False), (3, "1", True), (4, "2", False)], muc
assert (out / "chuong-0001").exists() and (out / "chuong-0003").exists() and not (out / "chuong-0002").exists()
r = run("doc", str(out), "--chuong", "2")
assert r.returncode != 0 and "chua tach" in r.stderr, r.stderr
r = run("doc", str(out), "--chuong", "9")
assert r.returncode != 0 and "khong co chuong" in r.stderr, r.stderr
(p / "r.txt").write_text(f"Chương I: A\n{body}\nChương XIV: B\n{body}\n", encoding="utf-8")
assert run("tach", str(p / "r.txt"), str(p / "rr")).returncode == 0
assert [m["so"] for m in json.loads((p / "rr" / "muc-luc.json").read_text(encoding="utf-8"))] == [1, 14]
spec = importlib.util.spec_from_file_location("dvb", script); d = importlib.util.module_from_spec(spec); spec.loader.exec_module(d)
assert d.ts(5.9996) == "00:00:06,000" and d.ts(3725.5) == "01:02:05,500"
d.ghi_srt({"scenes": [{"id": "s1", "start": 0, "duration": 2, "narration": "viu niu đi."}]}, p / "x.srt", {"s1": "VieNeu đi."})
assert "VieNeu đi." in (p / "x.srt").read_text(encoding="utf-8")
PY
pass "doc_van_ban.py (so chuong trung va La Ma, tach theo dot, doc bao chuong chua tach, moc srt, srt chu goc)"

# 5b. Bi nhac: doc diem, tu soan, dung duong bi khong cham ong ngoai moc (bo qua neu thieu cv2)
if python3 -c "import cv2" 2>/dev/null; then
  BN="$(mktemp -d)"
  echo '{"bpm":120,"seed":3,"diem":"C4 E4:.5 G4:.5 x -  C4+E4:2 A4"}' > "$BN/bi-nhac.json"
  python3 "$S/bi_nhac.py" "$BN" kiem > /dev/null
  echo '{"vat_lieu":"dan-da","bpm":92,"seed":1,"tu_soan":{"giay":20}}' > "$BN/bi-nhac.json"
  python3 "$S/bi_nhac.py" "$BN" kiem > /dev/null
  echo '{"bpm":160,"seed":1,"tu_soan":{"giay":30}}' > "$BN/bi-nhac.json"
  python3 "$S/bi_nhac.py" "$BN" kiem > /dev/null
  echo '{"diem":"C4:.2 C4:.2 C4 C4","bpm":200}' > "$BN/bi-nhac.json"
  if python3 "$S/bi_nhac.py" "$BN" kiem > /dev/null 2>&1; then echo "bi_nhac.py phai tu choi not qua sat"; exit 1; fi
  rm -rf "$BN"
  pass "bi_nhac.py (diem, tu soan, tu choi not qua sat)"
else
  echo "[BO QUA] bi_nhac.py: may khong co cv2"
fi

# 5c. Ve theo net: tach net "tranh" va "anh", ghi net.js; canh khong co "net" thi bo qua (bo qua neu thieu cv2)
if python3 -c "import cv2" 2>/dev/null; then
  VN="$(mktemp -d)"
  mkdir -p "$VN/tranh" "$VN/build/landscape/img" "$VN/build/portrait/img"
  : > "$VN/build/landscape/index.html"; : > "$VN/build/portrait/index.html"
  echo '{"scenes":[{"id":"s01","net":"tranh"},{"id":"s02","net":"anh","net_khung":[0.3,0.15,0.7,0.85]},{"id":"s03"}]}' > "$VN/scenes.json"
  python3 - "$VN" <<'PY'
import sys, cv2, numpy as np
p = sys.argv[1]
img = np.full((1080, 1920, 3), 235, np.uint8)
cv2.rectangle(img, (700, 250), (1220, 830), (90, 160, 90), -1)
cv2.rectangle(img, (700, 250), (1220, 830), (30, 30, 30), 5)
cv2.circle(img, (960, 540), 150, (30, 30, 30), 5)
for sid in ("s01", "s02"):
    cv2.imwrite(f"{p}/tranh/{sid}.jpg", img)
    cv2.imwrite(f"{p}/build/landscape/img/{sid}.jpg", img)
    cv2.imwrite(f"{p}/build/portrait/img/{sid}.jpg", cv2.resize(img[:, 656:1264], (1080, 1920)))
PY
  python3 "$S/ve_theo_net.py" "$VN" > /dev/null
  python3 "$S/ve_theo_net.py" "$VN" --only s02 > /dev/null
  python3 -I - "$VN" <<'PY'
import json, sys
from pathlib import Path
p = Path(sys.argv[1])
for f, w, h in (("landscape", 1920, 1080), ("portrait", 1080, 1920)):
    n = json.loads((p / "build" / f / "net.js").read_text().split("=", 1)[1].strip().rstrip(";"))
    assert sorted(n) == ["s01", "s02"], (f, sorted(n))
    assert all(0 <= x < w and 0 <= y < h for s in n.values() for st in s for x, y in st), f
    assert (p / "net-xem" / f"s02-{f}.png").exists()
PY
  rm -rf "$VN"
  pass "ve_theo_net.py (tranh, anh, hai kho, chay lai mot canh)"
else
  echo "[BO QUA] ve_theo_net.py: may khong co cv2"
fi

# Dung tung canh: tach timeline tron khung, canh nao chua render hoac doi noi dung thi bao can render
DT="$(mktemp -d)"; cp -r "$P/audio" "$P/scenes.json" "$P/timeline.json" "$DT/"
for i in s01 s02; do
  mkdir -p "$DT/canh/$i/build"
  sed "s/<!-- SCENES:BEGIN -->/<!-- SCENES:BEGIN -->\n<section id=\"sc-$i\" class=\"clip scene\" data-start=\"0\" data-duration=\"1\"><\/section>/" "$T/portrait.html" > "$DT/canh/$i/build/index.html"
done
python3 "$S/dung_tung_canh.py" tach "$DT" >/dev/null
# voiceover.wav tung canh (inject.py can khi composition co speech.js): loi doc cua canh, truoc do "start" giay im lang
python3 - "$DT" <<'PY'
import json, sys
from pathlib import Path
import soundfile as sf
p = Path(sys.argv[1])
for i in ("s01", "s02"):
    s = json.loads((p / "canh" / i / "timeline.json").read_text())["scenes"][0]
    a = sf.info(str(p / s["audio"])); v = sf.info(str(p / "canh" / i / "voiceover.wav"))
    assert v.samplerate == a.samplerate and abs(v.duration - (a.duration + s["start"])) < 0.002, (i, v.duration, a.duration, s["start"])
PY
[ "$(python3 "$S/dung_tung_canh.py" can-render "$DT")" = "s01 s02" ]
python3 - "$S" "$DT" <<'PY'
import json, sys
from pathlib import Path
sys.path.insert(0, sys.argv[1]); from dung_tung_canh import van_tay_canh
p = Path(sys.argv[2]); (p / "renders" / "canh").mkdir(parents=True)
for i in ("s01", "s02"):
    t = json.loads((p / "canh" / i / "timeline.json").read_text())
    assert t["scenes"][0]["visual_start"] == 0 and abs(t["total"] * 30 - round(t["total"] * 30)) < 0.01
    (p / "renders" / "canh" / f"{i}.mp4").write_bytes(b"")
    (p / "canh" / i / "da-render.sha256").write_text(van_tay_canh(p / "canh" / i))
PY
[ -z "$(python3 "$S/dung_tung_canh.py" can-render "$DT")" ]
echo "<!-- sua -->" >> "$DT/canh/s02/build/index.html"
[ "$(python3 "$S/dung_tung_canh.py" can-render "$DT")" = "s02" ]
# doc lai loi (file giong doi, build khong doi) cung phai bi nhan ra
python3 - "$S" "$DT" <<'PY'
import json, sys
from pathlib import Path
sys.path.insert(0, sys.argv[1]); from dung_tung_canh import van_tay_canh
r = Path(sys.argv[2]) / "canh" / "s01"
(r / "da-render.sha256").write_text(van_tay_canh(r))
a = r / json.loads((r / "timeline.json").read_text())["scenes"][0]["audio"]
a.write_bytes(a.read_bytes() + b"\0")
PY
[ "$(python3 "$S/dung_tung_canh.py" can-render "$DT")" = "s01 s02" ]
rm -rf "$DT"
pass "dung_tung_canh.py (tach, can-render)"

python3 - "$S" <<'PY'
import sys
sys.path.insert(0, sys.argv[1]); from chu_ky import lich, bieu_thuc, CHO
canh = [{"id": "s01", "visual_start": 0.0}, {"id": "s02", "visual_start": 2.0}]
moc, het = lich(canh, {"s02": (0.1, 0.2)}, ("s02", 1.5))
assert moc == [(0.0, *CHO[0]), (2.0, 0.1, 0.2)] and het == 3.5
assert lich(canh, {}, None)[1] is None
assert bieu_thuc([(0.0, 5), (2.0, 7)]) == "if(gte(t,1.990),7,5)"
PY
pass "chu_ky.py (lich vi tri)"

# 6. Script shell: cu phap
for f in "$S"/*.sh "$ROOT"/tools/*.sh; do bash -n "$f"; done
pass "cu phap script shell"
# 7. Thu vien canh 3D diorama: cu phap js va python (khong chay trinh duyet)
D="$ROOT/video-studio/assets/diorama3d"
for f in "$D"/*.js; do cp "$f" "$P/chk.mjs"; node --check "$P/chk.mjs"; done
# 9 canh mau gop trong vi-du/canh-mau.md: tach bang dung lenh trong file roi kiem tung canh
mkdir -p "$P/vd"
awk -v d="$P/vd" '/^### /{f=d"/"$2; next} /^~~~/{on=!on; next} on{print > f}' "$D/vi-du/canh-mau.md"
[ "$(ls "$P/vd"/*.js | wc -l)" -eq 9 ] || { echo "vi-du/canh-mau.md: khong tach du 9 canh"; exit 1; }
for f in "$P/vd"/*.js; do cp "$f" "$P/chk.mjs"; node --check "$P/chk.mjs"; done
# mau to-manh gop mot file .md: tach bang dung lenh trong file roi kiem tung canh
mkdir -p "$P/tm/canh_src"
awk -v d="$P/tm" '/^### /{f=d"/"$2; next} /^~~~/{on=!on; next} on{print > f}' "$D/vi-du/to-manh.md"
python3 -I -c 'import json,sys; s=json.load(open(sys.argv[1])); assert len(s["scenes"]) == 8' "$P/tm/scenes.json"
[ "$(ls "$P/tm/canh_src"/*.js | wc -l)" -eq 8 ] || { echo "vi-du/to-manh.md: khong tach du 8 canh"; exit 1; }
for f in "$P/tm/canh_src"/*.js; do cp "$f" "$P/chk.mjs"; node --check "$P/chk.mjs"; done
python3 -I -m py_compile "$D/build_mau.py" "$D/sheet.py" "$ROOT/tools/tay3d.py"
bash -n "$D/snap.sh"
pass "assets/diorama3d (cu phap)"
# lam loat: kiem truoc tu moc va nhan vat; goi nguon bo tieng sinh lai duoc
python3 -B - "$S" "$P" <<'PY'
import os, sys
from pathlib import Path
sys.path.insert(0, sys.argv[1])
from khuon_canh import kiem_loat
from package import tao_lai_duoc
W = {"s01": [["Xin", 0, 1], ["ch\u00e0o,", 1, 2], ["b\u1ea1n.", 2, 3]]}
dung = 'const BA="anh-duc";\ncanh("s01",{nguoi:[[BA,300]],ve:({t})=>t("Xin ch\u00e0o"),nhan:[["A",430,"b\u1ea1n"]]});'
assert kiem_loat(dung, W, ["anh-duc"]) == []
sai = dung.replace('t("Xin ch\u00e0o")', 't("kh\u00f4ng")').replace('430,"b\u1ea1n"', '430,"b\u1ea1n#2"')
assert len(kiem_loat(sai, W, [])) == 3
p = Path(sys.argv[2]) / "goi"; (p / "audio").mkdir(parents=True)
wav, js = p / "audio/nhac-nen.wav", p / "audio/nhac-nen.json"
wav.write_bytes(b"x")
assert not tao_lai_duoc(p, wav)                        # nhac nguoi dung: giu
js.write_text("{}")
assert tao_lai_duoc(p, wav)
os.utime(js, (1, 1))
assert not tao_lai_duoc(p, wav)                        # wav ghi sau json: nhac thay the, giu
assert tao_lai_duoc(p, p / "build/portrait/audio/s01.wav") and not tao_lai_duoc(p, p / "audio/s01.wav")
PY
pass "lam loat (kiem tu moc, nhan vat) va goi nguon"
python3 -I -m py_compile "$S/lam_loat.py"
node --check "$ROOT/video-studio/assets/boi-canh/canh-loat.js"

# hanh_trinh: xoay + go cham, nhac goc lien mach (can ffmpeg; CI khong co font chu Viet thi bo nhan moc)
if command -v ffmpeg >/dev/null; then
  H="$P/ht"; mkdir -p "$H"
  ffmpeg -v error -y -f lavfi -i testsrc=s=360x640:r=30:d=12 -f lavfi -i sine=f=330:d=12 -shortest -c:v libx264 -pix_fmt yuv420p -c:a aac "$H/quay.mp4"
  python3 -I "$SH/hanh_trinh.py" chuan-bi "$H" "$H/quay.mp4" --xoay trai --cham 1:5:80:180 >/dev/null || loi "hanh_trinh chuan-bi"
  expect_fail python3 -I "$SH/hanh_trinh.py" chuan-bi "$H" "$H/quay.mp4" --cham 1:5:2:2
  # clip co the xoay: ffmpeg tu xoay, kich thuoc khung phai theo chieu da xoay (truoc day ra hinh nhieu)
  ffmpeg -v error -y -display_rotation 90 -i "$H/quay.mp4" -c copy "$H/the.mp4"
  python3 -I "$SH/hanh_trinh.py" chuan-bi "$P/ht2" "$H/the.mp4" --cham 1:5:80:180 >/dev/null || loi "hanh_trinh chuan-bi clip co the xoay"
  [ "$(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0 "$P/ht2/nguon/the-cb.mp4")" = "640,360" ] \
    || loi "hanh_trinh chuan-bi: kich thuoc sai voi clip co the xoay"
  python3 -I - "$H" <<'PY' || loi "hanh_trinh: viet du an thu"
import json, sys, wave
from pathlib import Path
d = Path(sys.argv[1])
(d / "scenes.json").write_text(json.dumps({"scenes": [{"id": "s01", "narration": "Xin chào bạn."}, {"id": "s02", "narration": "Tạm biệt nhé."}]}))
(d / "nhat-ky.json").write_text(json.dumps({"nguon": {"a": "nguon/quay-cb.mp4"}, "nhac_goc": [{"nguon": "a", "tu": 0, "den": 4}, {"nguon": "a", "tu": 6, "den": 12}],
    "muc": [{"canh": "s01", "nguon": "a", "vao": 0, "ra": 4}, {"canh": "s02", "nguon": "a", "vao": 4, "ra": 8}]}))
(d / "timeline.json").write_text(json.dumps({"scenes": [{"id": f"s0{i + 1}", "start": 3 * i, "duration": 3, "visual_start": 3 * i, "visual_duration": 3} for i in range(2)]}))
with wave.open(str(d / "voiceover.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes(bytes(48000 * 2 * 6))
PY
  # nhac_goc ngan hon video: kiem phai bao loi truoc khi dung
  cp "$H/nhat-ky.json" "$H/nk-du.json"
  python3 -I - "$H/nhat-ky.json" <<'PY'
import json, sys
nk = json.load(open(sys.argv[1])); nk["nhac_goc"] = nk["nhac_goc"][:1]; json.dump(nk, open(sys.argv[1], "w"))
PY
  expect_fail python3 -I "$SH/hanh_trinh.py" kiem "$H"
  mv "$H/nk-du.json" "$H/nhat-ky.json"
  python3 -I "$SH/hanh_trinh.py" dung "$H" --preview >/dev/null || loi "hanh_trinh dung voi nhac_goc"
  [ -s "$H/renders/preview_landscape.mp4" ] || loi "hanh_trinh khong ra video"
  pass "hanh trinh: chuan-bi, nhac goc"
fi

# so loat (soat_canh.py loat): chong lap cu lat giua cac video cua loat; ho so hanh-trinh duoc bo qua
python3 -I - "$P" <<'PY' || loi "so loat: viet du an thu"
import json, sys
from pathlib import Path
P = Path(sys.argv[1])
def mk(ten, tap, loai, vat, cum, mo, chot, hs="ke-chuyen", loat="lang"):
    d = P / ten; d.mkdir()
    (d / "scenes.json").write_text(json.dumps({"scenes": [{"id": "s01", "narration": mo + " Tiep."}, {"id": "s02", "narration": "Giua " + cum + " roi. " + chot}]}))
    (d / "cu-lat.json").write_text(json.dumps({"loat": loat, "tap": tap, "ho_so": hs, "cu_lat": {"loai": loai, "vat_chung": vat, "cum_cau": cum}}))
mk("sl1", "t01", "hieu-lam", "to giay bao tu", "khong phai cua no", "O cai lang nay co mot le.", "Du roi.")
mk("sl2", "t02", "hieu-lam", "chiec ao cu", "ai cung tuong vay", "O cai lang kia co mot luat.", "Xong chuyen.")
mk("sl3", "t03", "bat-ngo", "to giay bao tu cu", "khong phai cua no dau", "O cai lang nay co mot le.", "Du roi.")
mk("sl4", "t04", "hieu-lam", "to giay bao tu", "khong phai cua no", "x.", "y.", "hanh-trinh")
# chi trung mot phan tu ("ao" nam trong "bao", "no" trong "noi") thi khong phai trung cu lat
mk("sl5", "t05", "doi-vai", "ao", "khong noi", "Sang som o cho.", "Het chuyen.")
mk("sl6", "t06", "doi-vai", "chiec non", "ai ngo", "Chieu muon.", "Thoi.", loat="pho")
PY
SL=(python3 -I "$S/soat_canh.py" loat)
"${SL[@]}" ghi "$P/so-loat.json" "$P/sl1" >/dev/null || loi "so loat ghi tap dau"
"${SL[@]}" kiem "$P/so-loat.json" "$P/sl2" >/dev/null || loi "so loat: tap khac cu lat phai dat"
expect_fail "${SL[@]}" kiem "$P/so-loat.json" "$P/sl3"
expect_fail "${SL[@]}" ghi "$P/so-loat.json" "$P/sl1"
"${SL[@]}" kiem "$P/so-loat.json" "$P/sl4" >/dev/null || loi "so loat: ho so hanh-trinh phai duoc bo qua"
"${SL[@]}" kiem "$P/so-loat.json" "$P/sl5" >/dev/null || loi "so loat: trung mot phan tu khong phai trung"
expect_fail "${SL[@]}" kiem "$P/so-loat.json" "$P/sl6"
{ RA="$("${SL[@]}" kiem "$P/so-loat.json" "$P/sl1")" && grep -q "da co trong so" <<<"$RA"; } || loi "so loat: kiem tap da ghi phai canh bao"
{ RA="$("${SL[@]}" xem "$P/so-loat.json")" && grep -q "t01" <<<"$RA"; } || loi "so loat xem"
pass "so loat: bat trung cu lat, cau mo, cau chot theo tu nguyen, nham so; bo qua hanh-trinh"

# hanh_trinh che do ngay: so hanh trinh noi cac ngay (can ffmpeg de tao clip thu)
if command -v ffmpeg >/dev/null; then
  D="$P/ngay"; mkdir -p "$D/n1" "$D/n2" "$D/n3"
  ffmpeg -v error -y -f lavfi -i testsrc=s=320x180:r=30:d=12 -f lavfi -i sine=f=330:d=12 -shortest -c:v libx264 -pix_fmt yuv420p -c:a aac "$D/clip.mp4"
  python3 -I - "$D" <<'PY' || loi "hanh_trinh ngay: viet du an thu"
import json, sys, wave
from pathlib import Path
D = Path(sys.argv[1])
def mk(ten, scenes, tuyen, muc):
    d = D / ten
    (d / "scenes.json").write_text(json.dumps({"scenes": scenes}))
    (d / "nhat-ky.json").write_text(json.dumps({"nguon": {"a": "../clip.mp4"}, "tuyen": tuyen, "muc": muc}))
    (d / "timeline.json").write_text(json.dumps({"scenes": [{"id": s["id"], "start": 3 * i, "duration": 3, "visual_start": 3 * i, "visual_duration": 3} for i, s in enumerate(scenes)]}))
    with wave.open(str(d / "voiceover.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes(bytes(48000 * 2 * 3 * len(scenes)))
def m(c, moc, vao, ra, t):
    return {"canh": c, "moc": moc, "nguon": "a", "vao": vao, "ra": ra, "tuyen": t}
sc2 = [{"id": "s01", "narration": "Ngay mot tui trong cay."}, {"id": "s02", "narration": "Mai tui se do tien mua hat."}]
tv = [{"id": "vuon", "ten": "vuon"}, {"id": "tien", "ten": "tien"}]
mk("n1", sc2, tv, [m("s01", 1, 0, 4, ["vuon:cai"]), m("s02", 1, 4, 8, ["tien:cai"])])
sc3 = [{"id": "s01", "narration": "Ngay hai thu hoach."}, {"id": "s02", "narration": "Vuon xong roi."}]
mk("n2", sc3, [], [m("s01", 2, 0, 4, ["tien:nhac"]), m("s02", 2, 4, 8, ["vuon:tra"])])
mk("n3", sc3, [], [m("s01", 3, 0, 4, ["vuon:tra"]), m("s02", 3, 4, 8, ["tien:cai"])])
PY
  HT="$SH/hanh_trinh.py"
  python3 -I "$HT" so-moi "$D/so.json" --ten thu >/dev/null || loi "hanh_trinh so-moi"
  expect_fail python3 -I "$HT" so-moi "$D/so.json" --ten thu
  python3 -I "$HT" so-moi "$D/chua-co/so.json" --ten thu >/dev/null || loi "hanh_trinh so-moi khi chua co thu muc du an"
  expect_fail python3 -I "$HT" kiem "$D/n2" --so "$D/so.json"
  python3 -I "$HT" kiem "$D/n1" --so "$D/so.json" >/dev/null || loi "hanh_trinh kiem --so ngay dau"
  expect_fail python3 -I "$HT" so-ghi "$D/so.json" "$D/n1"
  python3 -I "$HT" so-ghi "$D/so.json" "$D/n1" --tom-tat "ngay dau don vuon" >/dev/null || loi "hanh_trinh so-ghi ngay dau"
  expect_fail python3 -I "$HT" so-ghi "$D/so.json" "$D/n1" --tom-tat "ngay dau don vuon"
  python3 -I "$HT" kiem "$D/n2" --so "$D/so.json" >/dev/null || loi "hanh_trinh kiem --so ngay hai"
  # ngay hai chi gan nhan tuyen khai o ngay truoc: dung phai co --so moi dat
  expect_fail python3 -I "$HT" dung "$D/n2" --kho doc --preview
  expect_fail python3 -I "$HT" soat "$D/n2" --canh s99
  expect_fail python3 -I "$HT" moc "$D/n2" "$D/khong-co.mp4" 0:4:2
  # nhan moc can Pillow va font du dau tieng Viet; CI khong co thi bo qua phan dung that
  if python3 -I -c 'import sys; sys.path.insert(0, sys.argv[1]); import hanh_trinh; hanh_trinh.font(10)' "$SH" 2>/dev/null; then
    python3 -I "$HT" dung "$D/n2" --kho doc --preview --so "$D/so.json" >/dev/null || loi "hanh_trinh dung --so ngay hai"
    [ -s "$D/n2/renders/preview_portrait.mp4" ] || loi "hanh_trinh dung --so khong ra video"
    python3 -I "$HT" soat "$D/n2" >/dev/null || loi "hanh_trinh soat"
    [ -s "$D/n2/qa/soat/01.jpg" ] || loi "hanh_trinh soat khong ra trang"
    python3 -I "$HT" moc "$D/n2" "$D/clip.mp4" 0:4:2 >/dev/null || loi "hanh_trinh moc"
    expect_fail python3 -I "$HT" moc "$D/n2" "$D/clip.mp4" 30:32:1   # ngoai clip: khong duoc bao dat
  else
    echo "[BO QUA] hanh_trinh dung --so: may thieu Pillow hoac font tieng Viet"
  fi
  expect_fail python3 -I "$HT" kiem "$D/n3" --so "$D/so.json"
  python3 -I "$HT" so-ghi "$D/so.json" "$D/n2" --tom-tat "ngay hai thu hoach xong vuon" >/dev/null || loi "hanh_trinh so-ghi ngay hai"
  expect_fail python3 -I "$HT" kiem "$D/n3" --so "$D/so.json"
  { RA="$(python3 -I "$HT" so-xem "$D/so.json")" && grep -q "da tra" <<<"$RA"; } || loi "hanh_trinh so-xem khong bao tuyen da tra"
  # ghi de ngay mot: giu vi tri dau so, cau treo gan nhat van la cua ngay hai
  python3 -I "$HT" so-ghi "$D/so.json" "$D/n1" --tom-tat "ngay dau don vuon, ghi lai" --ghi-de >/dev/null || loi "hanh_trinh so-ghi --ghi-de"
  python3 -I -c 'import json,sys; n=json.load(open(sys.argv[1]))["ngay"]; assert [e["id"] for e in n] == ["n1", "n2"], n' "$D/so.json" \
    || loi "hanh_trinh so-ghi --ghi-de doi thu tu ngay"
  pass "hanh trinh che do ngay: so, cai/nhac/tra qua cac ngay, dung --so, ghi de giu thu tu"
fi

# check_output.py bat luong hinh thieu khung du tieng con du; ghep_loi_video_co_san.py giu du khung, khong cat tieng, dung khi ffmpeg loi
if command -v ffmpeg >/dev/null; then
  K="$P/khung"; mkdir -p "$K/audio" "$K/bin"
  echo '{"total": 4.0, "scenes": [{"id": "s01", "start": 0.0, "end": 4.0}]}' > "$K/timeline.json"
  tao() { ffmpeg -v error -y -f lavfi -i "testsrc=s=1080x1920:r=30:d=$1" -f lavfi -i sine=f=330:d=4 -c:v libx264 -preset ultrafast -pix_fmt yuv420p -c:a aac "$2"; }
  tao 4 "$K/du.mp4"; tao 3 "$K/thieu.mp4"; tao 3.8 "$K/hoi.mp4"
  RA="$(python3 -I "$S/check_output.py" "$K/timeline.json" "$K/du.mp4")" || loi "check_output bao loi video du khung"
  if grep -Eq "So khung|Tieng dai" <<<"$RA"; then loi "check_output canh bao nham video du khung"; fi
  RA="$(python3 -I "$S/check_output.py" "$K/timeline.json" "$K/thieu.mp4" || true)"
  grep -q "Luong hinh dai 3.00s" <<<"$RA" || loi "check_output bo lot luong hinh thieu 1 giay"
  RA="$(python3 -I "$S/check_output.py" "$K/timeline.json" "$K/hoi.mp4")" || loi "check_output coi lech 6 khung la loi"
  grep -q "So khung 114, timeline can 120" <<<"$RA" || loi "check_output khong canh bao lech 6 khung"
  echo '{"scenes": [{"id": "s01", "narration": "Xin chào."}]}' > "$K/scenes.json"
  echo '{"video": "du.mp4", "cue": {"s01": 0.5}}' > "$K/ch.json"
  python3 -I -c 'import sys, numpy as np, soundfile as sf; sf.write(sys.argv[1], np.full(48000, .1, np.float32), 48000)' "$K/audio/s01.wav"
  python3 -I "$S/ghep_loi_video_co_san.py" "$K" "$K/ch.json" --ra "$K/ra.mp4" >/dev/null || loi "ghep_loi_video_co_san"
  RA="$(python3 -I "$S/check_output.py" "$K/timeline.json" "$K/ra.mp4" --co-san)" || loi "ban ghep loi khong dat"
  if grep -Eq "So khung|Tieng dai" <<<"$RA"; then loi "ban ghep loi lech khung hoac lech tieng"; fi
  # ffmpeg gia: ma hoa xong nhung thoat ma 1 khi ghi video_giu_hinh.mp4
  printf '#!/usr/bin/env bash\n"%s" "$@"; r=$?\ncase "${@: -1}" in *video_giu_hinh.mp4) exit 1;; esac\nexit $r\n' "$(command -v ffmpeg)" > "$K/bin/ffmpeg"; chmod +x "$K/bin/ffmpeg"
  RA="$(PATH="$K/bin:$PATH" python3 -I "$S/ghep_loi_video_co_san.py" "$K" "$K/ch.json" --ra "$K/hong.mp4" 2>&1 || true)"
  { grep -q "ffmpeg loi" <<<"$RA" && [ ! -e "$K/hong.mp4" ]; } || loi "ghep_loi_video_co_san nuot loi ffmpeg"
  pass "check_output bat hinh thieu khung, ghep loi du khung va bao loi ffmpeg"
fi

# Video quay doc (the xoay) va video hong giua chung: doc dung khung da xoay; hong thi dung, khong de lai file ra
if command -v ffmpeg >/dev/null && python3 -I -c 'import cv2' 2>/dev/null; then
  D="$P/vao"; mkdir -p "$D/pj/audio"
  # nua trai do, nua phai xanh la, luu khung ngang 640x360; the xoay 90 do: hien thi 360x640, hai mau nam tren va duoi
  ffmpeg -v error -y -f lavfi -i color=red:s=320x360:r=30:d=3 -f lavfi -i color=green:s=320x360:r=30:d=3 -f lavfi -i sine=f=330:d=3 \
    -filter_complex "[0][1]hstack,noise=alls=12:allf=t[v]" -map "[v]" -map 2:a -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart "$D/ngang.mp4"
  ffmpeg -v error -y -display_rotation 90 -i "$D/ngang.mp4" -c copy -movflags +faststart "$D/doc.mp4"
  head -c "$(($(stat -c %s "$D/ngang.mp4") / 2))" "$D/ngang.mp4" > "$D/cut.mp4"
  echo '[[0, 10, 10, 60, 60], [1, 10, 10, 60, 60]]' > "$D/k.json"
  echo '{"scenes": [{"id": "s01", "narration": "Xin chào."}]}' > "$D/pj/scenes.json"
  python3 -I -c 'import sys, numpy as np, soundfile as sf; sf.write(sys.argv[1], np.full(24000, .1, np.float32), 48000)' "$D/pj/audio/s01.wav"
  for v in doc cut; do echo "{\"video\": \"../$v.mp4\", \"cue\": {\"s01\": 0.2}}" > "$D/pj/$v.json"; done
  lam() {   # lam SCRIPT VAO RA
    case "$1" in
      tay)   python3 -I "$S/lam_mo_tay.py" "$D/$2.mp4" "$3" --khung "$D/k.json" ;;
      trang) python3 -I "$S/lam_mo_vung_trang.py" "$D/$2.mp4" "$3" --den 1 ;;
      phieu) python3 -I "$S/lam_mo_phieu_chat.py" "$D/$2.mp4" "$3" --den 1 ;;
      ghep)  python3 -I "$S/ghep_loi_video_co_san.py" "$D/pj" "$D/pj/$2.json" --ra "$3" ;;
    esac
  }
  for x in tay trang phieu ghep; do
    lam $x doc "$D/$x.mp4" >/dev/null || loi "$x: video co the xoay"
    python3 -I - "$D/$x.mp4" "$D/doc.mp4" <<'PY' || loi "$x: video co the xoay ra sai kho hoac vo hinh"
import sys, cv2, numpy as np
a, b = (cv2.VideoCapture(f).read()[1] for f in sys.argv[1:])
assert a.shape == b.shape == (640, 360, 3), (a.shape, b.shape)
assert np.abs(a[100:].astype(int) - b[100:]).mean() < 8, "hinh khac ban goc"
PY
    RA="$(lam $x cut "$D/$x-cut.mp4" 2>&1)" && loi "$x: video hong giua chung van bao xong"
    { grep -q "hong giua chung" <<<"$RA" && [ ! -e "$D/$x-cut.mp4" ]; } || loi "$x: video hong khong bao ro hoac con file ra: $RA"
  done
  [ -z "$(find "$D" -name '.dang-ghi-*')" ] || loi "lam mo: con file tam"
  python3 -I "$S/kiem_khung_lam_mo.py" "$D/doc.mp4" "$D/tay.mp4" "$D/kiem" --den 1 >/dev/null || loi "kiem_khung_lam_mo: video co the xoay"
  expect_fail python3 -I "$S/kiem_khung_lam_mo.py" "$D/cut.mp4" "$D/ngang.mp4" "$D/kiem2"
  python3 -I - "$S" "$D/doc.mp4" <<'PY' || loi "phan_tich_dau_vao, phu_de_dich: kich thuoc video co the xoay"
import sys
sys.path.insert(0, sys.argv[1])
import phan_tich_dau_vao, phu_de_dich
i = phan_tich_dau_vao.probe(sys.argv[2])
assert (i["w"], i["h"]) == phu_de_dich.kich_thuoc(sys.argv[2])[:2] == (360, 640)
PY
  pass "video co the xoay doc dung khung, video hong giua chung thi dung va khong de lai file ra"
else
  echo "[BO QUA] video co the xoay, video hong: may khong co ffmpeg hoac opencv"
fi

# check_output.py (ca hai skill) bat file cut giua chung: muc luc faststart van ghi du thoi luong va so khung
if command -v ffmpeg >/dev/null; then
  ffmpeg -v error -y -i "$K/du.mp4" -c copy -movflags +faststart "$K/fs.mp4"
  head -c "$(($(stat -c %s "$K/fs.mp4") * 6 / 10))" "$K/fs.mp4" > "$K/cut.mp4"
  for s in "$S" "$SC"; do
    RA="$(python3 -I "$s/check_output.py" "$K/timeline.json" "$K/cut.mp4")" && loi "check_output bo lot file cut giua chung: $s"
    grep -q "Luong hinh hong giua chung" <<<"$RA" || loi "check_output khong noi ro file hong: $s"
  done
  pass "check_output bat file cut giua chung (video-studio, chibi25d)"

  # lam_loat.py: dung lai ma noi dung khong doi thi giu ban render cu, package.py khong duoc chan nham; noi dung doi thi van chan
  L="$P/loat-cu"; mkdir -p "$L/build/portrait" "$L/renders" "$L/qa"; echo x > "$L/build/portrait/index.html"
  for f in final_portrait.mp4 final_portrait.khong-nhac.mp4; do cp "$K/du.mp4" "$L/renders/$f"; touch -d "2 hours ago" "$L/renders/$f"; done
  python3 -I - "$S" "$L" <<'PY' || loi "lam_loat giu ban render cu"
import io, sys
from pathlib import Path
sys.path.insert(0, sys.argv[1]); p = Path(sys.argv[2])
import lam_loat, package
(p / "qa/loat-render.ok").write_text(lam_loat.dau_van(p, "vui"))
assert package.video_cu(p)
assert lam_loat.render(p, io.StringIO(), "vui") is None and not package.video_cu(p)
a, b = ((p / "renders" / f).stat().st_mtime for f in ("final_portrait.mp4", "final_portrait.khong-nhac.mp4"))
assert a == b, "nhac_nen.py se coi ban co nhac la ban moi render"
(p / "build/portrait/index.html").write_text("y")
assert not lam_loat.con_dung(p, lam_loat.dau_van(p, "vui"))
PY

  # package.py (ca hai skill): khong giao ban cu hon composition, kich ban lech khoa
  for s in "$S" "$SC"; do
    G="$P/giao"; rm -rf "$G"; mkdir -p "$G/build/portrait/.hyperframes" "$G/renders"
    cp "$K/scenes.json" "$G/"; cp "$K/du.mp4" "$G/renders/final_portrait.mp4"; echo x > "$G/build/portrait/index.html"
    python3 -I "$s/khoa_kich_ban.py" khoa "$G" >/dev/null || loi "khoa_kich_ban cho du an giao: $s"
    touch -d "2 hours ago" "$G/build/portrait/index.html" "$G/renders/final_portrait.mp4"
    touch "$G/build/portrait/.hyperframes/x"   # file phu cua HyperFrames sinh sau render: khong tinh la composition moi
    python3 -I "$s/package.py" "$G" --khong-nguon >/dev/null || loi "package.py chan nham du an hop le: $s"
    touch "$G/build/portrait/index.html"
    RA="$(python3 -I "$s/package.py" "$G" --khong-nguon 2>&1)" && loi "package.py giao ban cu hon composition: $s"
    grep -q "CHAN-GIAO: ban cuoi cu hon" <<<"$RA" || loi "package.py khong noi ro ban cuoi cu: $s"
    python3 -I "$s/package.py" "$G" --khong-nguon --bo-qua-kiem >/dev/null || loi "package.py --bo-qua-kiem: $s"
    echo '{"scenes": [{"id": "s01", "narration": "Lời khác."}]}' > "$G/scenes.json"
    RA="$(python3 -I "$s/package.py" "$G" --khong-nguon --bo-qua-kiem 2>&1)" && loi "package.py giao kich ban lech khoa: $s"
    grep -q "canh s01" <<<"$RA" || loi "package.py khong noi canh lech khoa: $s"
  done
  pass "package.py chan ban cuoi cu, kich ban lech khoa (video-studio, chibi25d)"
fi

# chibi25d chay.py: HyperFrames sap thi dung; loi overlap, tuong phan da biet van cho qua
H="$P/hf"; mkdir -p "$H/bin" "$H/du-an/build/portrait" "$H/du-an/qa"
echo "export PATH=\"$H/bin:\$PATH\"" > "$H/chibi25d.env"
echo '{"total": 2.0, "scenes": [{"id": "s01", "start": 0.0, "end": 2.0, "visual_start": 0.0, "visual_duration": 2.0}]}' > "$H/du-an/timeline.json"
echo '{"scenes": [{"id": "s01", "narration": "Xin chào."}]}' > "$H/du-an/scenes.json"
gia() { printf '#!/usr/bin/env bash\n%s\n' "$1" > "$H/bin/hyperframes"; chmod +x "$H/bin/hyperframes"; }
buoc() { STUDIO_HOME="$H" python3 -I "$SC/chay.py" "$H/du-an" --tu "$1" --den "$1" 2>&1; }
gia 'echo "Error: browser khong mo duoc"; exit 7'
RA="$(buoc kiem-dung)" && loi "chay.py kiem-dung: HyperFrames sap ma van qua"
{ grep -q "khong chay het (ma 7)" <<<"$RA" && ! grep -q "khong co loi nghiem trong" <<<"$RA"; } || loi "chay.py kiem-dung khong bao ro HyperFrames sap: $RA"
RA="$(buoc chup)" && loi "chay.py chup: HyperFrames sap ma van qua"
grep -q "khong ra anh (ma 7)" <<<"$RA" || loi "chay.py chup khong bao ro: $RA"
gia 'exit 0'
expect_fail buoc chup    # ma 0 nhung khong co anh
gia 'printf "  ✗ t=0.3s content_overlap #a\n◇  Check failed\n"; exit 1'
RA="$(buoc kiem-dung || true)"   # buoc kiem_bo_cuc sau do can trinh duyet, khong xet o day
grep -q "khong co loi nghiem trong" <<<"$RA" || loi "chay.py kiem-dung chan nham loi overlap da biet: $RA"
gia 'printf "  ✗ page_error: a is not defined\n◇  Check failed\n"; exit 1'
RA="$(buoc kiem-dung)" && loi "chay.py kiem-dung bo lot page_error"
gia 'while [ $# -gt 0 ]; do [ "$1" = -o ] && O="$2"; shift; done; mkdir -p "$O"; echo x > "$O/contact-sheet.jpg"'
buoc chup >/dev/null || loi "chay.py chup chan nham khi co anh"
pass "chibi25d chay.py dung khi HyperFrames sap, khong chan nham loi da biet"

# tieu-pham-viet: soat kich ban mau, bat loi khi thieu cu lat, cau qua dai, vai chua khai; cat cum, srt, tieng dong (khong can mo hinh, trinh duyet)
TP="$ROOT/tieu-pham-viet"
mkdir -p "$P/tp"; cp "$TP"/vi-du/mieng-thit-kho/* "$P/tp/"
python3 -I "$TP/scripts/tieu_pham.py" loi "$P/tp" >/dev/null || loi "tieu_pham loi: kich ban mau khong qua"
expect_fail python3 -I "$TP/scripts/tieu_pham.py" moi "$P/tp"   # khong ghi de du an da co
python3 -I - "$TP" "$P/tp" <<'PY' || loi "tieu_pham: ham cat cum, tieng dong"
import copy, json, subprocess, sys
from pathlib import Path
sk, da = Path(sys.argv[1]), Path(sys.argv[2])
sys.path.insert(0, str(sk / "scripts"))
import tieng, tieu_pham as TP
import numpy as np
w = [{"w": x, "s": i, "e": i + 1} for i, x in enumerate("Ủa, còn hai cái hột vịt đâu mất tiêu rồi ta?".split())]
c = TP.cat_cum(w)
assert sum(c, []) == w and all(1 <= len(x) <= 5 for x in c), c
for f in tieng.TIENG.values():
    x = f()
    assert np.isfinite(x).all() and .1 < np.abs(x).max() <= 1, f.__name__
goc = json.loads((da / "scenes.json").read_text(encoding="utf-8"))
def hong(sua):
    k = copy.deepcopy(goc); sua(k)
    (da / "scenes.json").write_text(json.dumps(k, ensure_ascii=False), encoding="utf-8")
    r = subprocess.run([sys.executable, "-I", str(sk / "scripts/tieu_pham.py"), "loi", str(da)], capture_output=True, text=True)
    assert r.returncode == 1 and "[LOI]" in r.stdout, (r.returncode, r.stdout, r.stderr)
hong(lambda k: k["lat"].pop())
hong(lambda k: k["scenes"][1].update(narration="tiếng " * 17))
hong(lambda k: k["scenes"][1].update(vai="la"))
hong(lambda k: k["scenes"][0].update(cum=["Mất một"]))
hong(lambda k: k["scenes"][1].update(cum=["Thằng Tí đó má!", "..."]))
# dau gach dung rieng trong "cum" khong duoc tinh la mot tieng (moc_tu.py bo no)
k = {"scenes": [{"id": "a", "vai": "x", "narration": "Ủa - gì vậy?", "cum": ["Ủa -", "gì vậy?"]}]}
ws = [{"w": x, "s": i, "e": i + 1} for i, x in enumerate(["Ủa", "gì", "vậy?"])]
(da / "moc-tu.json").write_text(json.dumps({"scenes": [{"id": "a", "words": ws}]}), encoding="utf-8")
TP.phu_de(da, k, {"total": 4})
assert [c["chu"] for c in json.loads((da / "phu-de.json").read_text(encoding="utf-8"))] == ["Ủa", "gì vậy?"]
PY
pass "tieu-pham-viet: soat kich ban, cat cum phu de, tieng dong"

# thu-bong-3d: soat kich ban mau, bat loi khi thieu tro dua, khoang lang, nguon, lop; nguon khop ma khang dinh (khong can mo hinh, bo dung)
TB="$ROOT/thu-bong-3d"
python3 -I "$TB/scripts/thu_bong.py" moi "$P/tb" >/dev/null || loi "thu_bong moi"
python3 -I "$TB/scripts/thu_bong.py" loi "$P/tb" >/dev/null || loi "thu_bong loi: kich ban mau khong qua"
expect_fail python3 -I "$TB/scripts/thu_bong.py" moi "$P/tb"      # khong ghi de du an da co
expect_fail python3 -I "$TB/scripts/thu_bong.py" tieng "$P/tb"    # chua khoa kich ban thi khong long tieng
python3 -I "$ROOT/video-studio/scripts/ma_khang_dinh.py" kiem "$P/tb" >/dev/null || loi "thu-bong-3d: kiem-chung.md lech scenes.json"
python3 -I - "$TB" "$P/tb" <<'PY' || loi "thu_bong: khong bat duoc kich ban hong"
import copy, json, subprocess, sys
from pathlib import Path
sk, da = Path(sys.argv[1]), Path(sys.argv[2])
goc = json.loads((da / "scenes.json").read_text(encoding="utf-8"))
def hong(sua, chu):
    k = copy.deepcopy(goc); sua(k)
    (da / "scenes.json").write_text(json.dumps(k, ensure_ascii=False), encoding="utf-8")
    r = subprocess.run([sys.executable, "-I", str(sk / "scripts/thu_bong.py"), "loi", str(da)], capture_output=True, text=True)
    assert r.returncode == 1 and any(d.startswith("[LOI]") and chu in d for d in r.stdout.splitlines()), (chu, r.returncode, r.stdout, r.stderr)
hong(lambda k: k["thu_bong"].update(tro_dua=[]), "tro_dua")
hong(lambda k: k["thu_bong"].update(van=[]), "van")
hong(lambda k: k["scenes"][5].update(pause_before=0), "khung.den")
hong(lambda k: k["scenes"][3]["claims"][0].update(nguon=""), "thieu nguon")
hong(lambda k: k["scenes"][3].update(claims=[]), "thieu nguon")                         # loi co so ma khong khai claim
hong(lambda k: k["scenes"][3].update(claims=["Khoảng 500 ghe năm 2016"]), "thieu nguon")   # claims dang chuoi cua bien kich
hong(lambda k: k["thu_bong"]["lop"]["s04"].pop("hau"), "lop thieu")
hong(lambda k: k["scenes"][3].update(narration="Năm 2016, năm trăm ghe."), "so bang chu")
hong(lambda k: k["thu_bong"].pop("thu"), "uoc")
PY
python3 -I - "$TB" "$P/tb" <<'PY' || loi "thu_bong: chon sai ban video khi co ban cu"
import os, sys
from pathlib import Path
sys.path.insert(0, sys.argv[1] + "/scripts"); da = Path(sys.argv[2])
import thu_bong as tb
(da / "renders").mkdir(); (da / "thuvien").mkdir(exist_ok=True)
def dat(ten, gio): f = da / ten; f.touch(); os.utime(f, (gio, gio))
CU, XEM = "renders/final_portrait.mp4", "renders/nhap.mp4"
for f in ("canh.py", "scenes.json", "voiceover.wav", "thuvien/ban_thu_vien.py"): dat(f, 100)
dat(CU, 200); dat(XEM, 150); assert tb.video(da, "doc")[1] == "ban cuoi"
for f in ("canh.py", "scenes.json", "voiceover.wav", "thuvien/ban_thu_vien.py"):   # sua bat ky file nao thi ban cuoi thanh cu
    dat(f, 300); dat(XEM, 150); assert tb.cu(da, tb.video(da, "doc")[0]), f
    dat(XEM, 400); assert tb.video(da, "doc")[1] == "ban xem truoc", f
    dat(f, 100)
PY
pass "thu-bong-3d: soat kich ban, bat loi, nguon, ban video cu"

node "$ROOT/tools/kiem_dao_dien.js" || loi "kiem_dao_dien"
pass "chibi25d dao-dien: moc, gia tri dong, file canh mau"

python3 -I - "$ROOT" <<'PY' || loi "phu-de-video, tai-media-mxh"
import sys
from pathlib import Path
root = Path(sys.argv[1])
sys.path[:0] = [str(root / "tai-media-mxh" / "scripts"), str(root / "phu-de-video" / "scripts")]
import phude, tai
assert tai.platform_of("https://v.kuaishou.com/x") == "kuaishou"
assert tai.platform_of("https://kuaishou.com.example.org/x") is None
def lenh(url):
    return [[" ".join(c) for c in g] for g in tai.plan(url, tai.platform_of(url), Path("o"), None)]
assert "kuaishou_share.py" in lenh("https://v.kuaishou.com/x")[0][0]
assert "douyin_share.py" in lenh("https://v.douyin.com/x")[0][0]
assert "gallery_dl" in lenh("https://www.tiktok.com/@a/photo/1")[0][0]
assert "yt_dlp" in lenh("https://www.tiktok.com/@a/video/1")[0][0]
assert len(lenh("https://www.instagram.com/p/x/")) == 2
assert len(lenh("https://www.instagram.com/a/p/x/")) == 2
for u in ("instagram.com/a/", "instagram.com/a/reels/", "facebook.com/a", "facebook.com/profile.php?id=1",
          "facebook.com/a/photos", "tiktok.com/@a", "tiktok.com/@a/posts"):
    u = "https://www." + u
    assert tai.la_trang(u, tai.platform_of(u)), u
for u in ("www.instagram.com/p/x/", "www.instagram.com/a/reel/x/", "www.instagram.com/stories/a/1/",
          "www.facebook.com/photo/?fbid=1", "www.facebook.com/a/posts/1", "www.facebook.com/watch/?v=1",
          "www.facebook.com/reel/1", "www.facebook.com/share/p/x/", "fb.watch/x/", "www.tiktok.com/@a/video/1",
          "vt.tiktok.com/x/", "www.tiktok.com/t/x/", "v.douyin.com/x/"):
    u = "https://" + u
    assert not tai.la_trang(u, tai.platform_of(u)), u
assert phude.ts(3661.5) == "01:01:01,500"
ngang, doc = {"w": 1280, "h": 720, "dur": 5}, {"w": 720, "h": 1280, "dur": 5}
assert phude.warnings([(0, 1, "a"), (1, 2, "b")], ngang) == []
assert len(phude.warnings([(0, 2, "a"), (1, 1.5, "x" * 90)], ngang)) == 3
assert not phude.warnings([(0, 5, "x" * 60)], ngang)
assert len(phude.warnings([(0, 5, "x" * 60)], doc)) == 1
assert phude.ngat_dong("Năm mới bình an, thuận lợi!", phude.moi_dong(doc)) == "Năm mới bình an,\nthuận lợi!"
assert phude.ngat_dong("Năm mới / bình an", phude.moi_dong(doc)) == "Năm mới\nbình an"
# Moc dien san: keo dai cau ngan, khong chong cau sau, khong qua het video
moc = phude.dien_moc([(1.0, 1.3), (2.0, 2.3), (2.6, 4.0), (9.5, 9.8)], 10.0)
assert moc == [(1.0, 1.96), (2.0, 2.56), (2.6, 4.2), (9.5, 10.0)], moc
assert phude.toi_da(0, 1, 20) == 20 and phude.toi_da(0, 9, 20) == 40
for s, e in moc:  # dich dung bang gioi han thi khong bi canh bao
    assert not phude.warnings([(s, e, "x" * phude.toi_da(s, e, phude.moi_dong(ngang)))], {**ngang, "dur": 10})
# Do tieng that: im lang 1 giay, tieng 1 giay tu giay 1,0; Whisper dat moc dau som hoac dung
import numpy as np
tieng = np.sin(np.arange(16000) * 0.1).astype(np.float32) * 0.3
au = np.concatenate([np.full(16000, 1e-4, np.float32), tieng, np.full(16000, 1e-4, np.float32)])
assert abs(phude.tieng_that(au, 0.4, 1.3, 2.0) - 0.9) < 0.06
assert phude.tieng_that(au, 1.0, 1.4, 2.0) is None
assert phude.tieng_that(au, 2.9, 3.5, 3.5) is None
import tempfile
import kiemcheo
with tempfile.TemporaryDirectory() as tam:
    (Path(tam) / "cau.txt").write_text("# toi da 9 ky tu: 1|2\n2|2.5||1\n2.6|3||1\n3.1|8||1\n12|13||1\n", encoding="utf-8")
    assert kiemcheo.doan(Path(tam), 15.0) == [(0.0, 15.0), (0.0, 2.0), (2.0, 8.0), (8.0, 12.0), (12.0, 13.0), (13.0, 15.0)]
phude.tieng_that(np.zeros(16000 * 8, np.float32), 5.18, 6.88, 7.41)  # so mau le, truoc day reshape loi
# Hai dong vua du 20 ky tu thi khong bao; 39 ky tu nhung khong chia duoc hai dong thi phai bao
for noi in (" ", " / "):
    assert not phude.warnings([(0, 5, "a" * 20 + noi + "b" * 20)], doc)
assert len(phude.warnings([(0, 5, "a" * 12 + " " + "b" * 13 + " " + "c" * 12)], doc)) == 1
PY
pass "phu-de-video, tai-media-mxh: chon cong cu theo link, moc srt, canh bao phu de"

echo "Tat ca dat."
