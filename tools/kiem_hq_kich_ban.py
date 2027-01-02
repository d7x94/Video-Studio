"""Kiem cong kich ban va khoang khong loi cua bo hq (chibi25d). Chay: python3 tools/kiem_hq_kich_ban.py"""
import contextlib, io, json, sys, tempfile
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "chibi25d" / "hq"))
import hq

def loi(d):
    r = io.StringIO()
    with contextlib.redirect_stdout(r): hq.kiem_kich_ban("v1", d)
    return r.getvalue()

def kb(so_canh, tieng, lat, **them):
    lines = [" ".join(["tiếng"] * (tieng // so_canh)) + "." for _ in range(so_canh)]
    return dict({"lines": lines, "title": "t", "slug": "s", "hu_cau": True, "cot": {"mat": "a", "hoi": "b", "lat": lat, "dap": so_canh}}, **them)

# video 60 s giu nguyen nguong cu: 195..245 tieng, cu lat o canh 3..5
assert "DO-DAI" not in loi(kb(8, 200, 3)) and "COT-LAT" not in loi(kb(8, 200, 5))
assert "can 195..245" in loi(kb(8, 260, 4)) and "COT-LAT" in loi(kb(8, 200, 2)) and "COT-LAT" in loi(kb(8, 200, 6))
# khong khai muc_tieu thi so canh khac 8 van giu 3..5
assert "COT-LAT" not in loi(kb(6, 200, 5)) and "COT-LAT" in loi(kb(6, 200, 2))
assert "COT-LAT" not in loi(kb(11, 200, 3)) and "COT-LAT" in loi(kb(11, 200, 7))
# video dai: nguong theo so giay co loi
dai = dict(muc_tieu=100, lang={"4": 8, "8": 8, "9": 8, "10": 8})
assert "DO-DAI" not in loi(kb(11, 253, 7, **dai)) and "SO-CANH" not in loi(kb(11, 253, 7, **dai))
assert "can 221..278" in loi(kb(11, 330, 4, **dai))
assert "MUC-TIEU" in loi(kb(8, 200, 4, muc_tieu=200))
assert "LANG" in loi(kb(8, 200, 4, lang={"9": 2})) and "LANG" in loi(kb(8, 200, 4, lang={"1": 9}))

# lang: day canh sau, keo hinh canh truoc; duoi: keo canh cuoi
with tempfile.TemporaryDirectory() as v:
    Path(v, "scenes.json").write_text(json.dumps({"lang": {"s01": 2, "s02": 3}, "duoi": 1}))
    canh = lambda i, s, vs, vd: {"id": i, "start": s, "visual_start": vs, "visual_duration": vd}
    Path(v, "timeline.json").write_text(json.dumps({"total": 12, "scenes": [canh("s01", 0.2, 0.0, 4), canh("s02", 4, 4, 4), canh("s03", 8, 8, 4)]}))
    hq.keo_duoi(v)
    t = json.loads(Path(v, "timeline.json").read_text())
    assert t["total"] == 18
    assert [(c["start"], c["visual_start"], c["visual_duration"]) for c in t["scenes"]] == [(0.2, 0.0, 6), (6, 6, 7), (13, 13, 5)], t

# cue: khop nhu W_ trong main.js (cum nhieu tieng, moi kieu viet), doc ca canh.json
with tempfile.TemporaryDirectory() as d:
    v = f"{d}/v1"; Path(v).mkdir()
    def cue():
        with contextlib.redirect_stdout(io.StringIO()): return [x.split()[0] for x in hq.kiem_cue(v)]
    Path(v, "moc-tu.json").write_text(json.dumps({"scenes": [{"words": [{"w": w} for w in "Cái nhà, cái cây.".split()]}]}))
    Path(v + ".js").write_text("Q(1, 'cái nhà'); QE(1,\"cây\"); Q(1, 'cái', 2)\n// Q(1, 'bỏ')", encoding="utf-8")
    assert cue() == []
    Path(v + ".js").write_text("Q(1,'cái'); Q(1, 'nhà cây'); Q(2, 'cây'); Q(1, 'cái', 3)", encoding="utf-8")
    assert cue() == ["NHIEU", "THIEU", "THIEU", "LAN"]
    Path(v + ".js").unlink()
    Path(v + ".canh.json").write_text(json.dumps({"goc": [{"t": "s1:cái#2>+0.5"}, {"t": "s1"}, {"t": "s1:mèo-0.2"}]}), encoding="utf-8")
    assert cue() == ["THIEU"]

# thoai: hu cau can thoai; co nguon thi khong bat buoc, cau trich phai kem link
u = "https://a.example/bai"
co = dict(hu_cau=False, nguon=[u])
assert "THIEU-THOAI" in loi(kb(8, 200, 3)) and "THIEU-THOAI" not in loi(kb(8, 200, 3, **co))
q = kb(8, 200, 3, **co); q["lines"][1] = "Báo gọi là “khó nhất”."
assert "TRICH-THIEU-NGUON" in loi(q) and "TRICH-THIEU-NGUON" not in loi(dict(q, trich={"Khó nhất": u}))
assert "TRICH-THIEU-NGUON" in loi(dict(q, trich={"khó nhất": "https://khac.example/x"}))
# phim thoai nhieu vai: giong theo canh, khong doi ngoac kep, khong canh bao so canh
v = dict(vai={"me": ["Ngọc Linh", 1.06], "bo": ["Hải Đăng", 1.1]}, thoai=["me", "bo"] * 6)
assert "VAI" not in loi(kb(12, 200, 4, **v)) and "THIEU-THOAI" not in loi(kb(12, 200, 4, **v)) and "SO-CANH" not in loi(kb(12, 200, 4, **v))
assert "THOAI: 12 vai cho 8 canh" in loi(kb(8, 200, 4, **v))
assert "THOAI-LA-VAI: ong" in loi(kb(8, 200, 4, vai=v["vai"], thoai=["ong"] * 8))
assert "VAI-SAI me" in loi(kb(8, 200, 4, vai={"me": ["x", 1.5]}, thoai=["me"] * 8))
assert "VAI: khai ca" in loi(kb(8, 200, 4, thoai=["me"] * 8))
assert hq.giong_canh(v, 1) == {"vai": "bo", "voice": "Hải Đăng", "speed": 1.1} and hq.giong_canh({}, 0) == {}
assert hq.bien_do([0] * 1470 + [9000] * 2940) == [0.0, 1.0, 1.0] and hq.bien_do([]) == []
# goc dai (mot cu may) phai ra nhieu khung xem, goc ngan giu mot khung
assert hq.rai_goc([[0, 5], [5, 10]]) == [(0, 3.0), (1, 8.0)] and len(hq.rai_goc([[0, 58.7]])) == 12
# so may nghe viet bang chu so khong bi tinh la sai; sai that van bi bat
for doc, nghe in [("hai nghìn bảy trăm chặng", "2.700 chặng"), ("tám nghìn đô", "8 000 đô"), ("cuối năm một tám bảy tám", "cuối năm 1878"),
                  ("mười lăm phút", "15 phút"), ("hai mươi mốt, một trăm linh năm", "21, 105"), ("hai mươi tư ngàn", "24.000"),
                  ("năm một chín bảy tám ba trăm người", "năm 1978 300 người")]:
    assert hq.so_tieng(doc, nghe)[0] == 1, (doc, nghe, hq.so_tieng(doc, nghe))
assert hq.so_tieng("mười lăm phút", "50 phút")[0] < 1
# metadata: hashtag dang danh sach, co nguon
md = hq.metadata({"title": "A|B", "tags": ["#a", "#b"], "nguon": [u]})
assert "#a #b" in md and "['" not in md and f"- {u}" in md
# ban sua tay con nguyen o metadata.cu.md ca khi kb.json doi them nhieu lan
with tempfile.TemporaryDirectory() as td:
    f, cu = Path(td, "metadata.md"), Path(td, "metadata.cu.md")
    hq.ghi_metadata(f, "may 1", Path(td)); hq.ghi_metadata(f, "may 2", Path(td)); assert not cu.exists()
    f.write_text("sua tay", encoding="utf-8")
    for x in ("may 2", "may 3", "may 4"): hq.ghi_metadata(f, x, Path(td)); assert f.read_text() == x and cu.read_text() == "sua tay"
print("[OK] kiem hq kich ban")
