// kiem-dang.js - do dang di nhin nghieng tren dung cac loi goi actor cua video (chay trong buoc soat).
// Truot chan khi dang chong, khop giat giua hai khung, goc goi/khuyu/co tay, noi vong chu ky.
const DANG_FPS = 30;
const DANG_NGUONG = { truot: 3, nhay: 40, vong: .5 }; // don vi nhan vat

function layDang(a, z) {
  if (!window._doDang) {
    const d = window._doDang = { log: [], so: new Map(), shot: 0, T: 0, dem: {} };
    // chi can cac loi goi actor, khong can diem anh: tat lenh to ve cho nhanh (trang nay do xong la dong)
    for (const k of ['fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'strokeText', 'drawImage', 'putImageData']) CanvasRenderingContext2D.prototype[k] = () => {};
    SHOTS.forEach((s, i) => { const v = s.draw; s.draw = function (...x) { const c = d.shot; d.shot = i; v.apply(this, x); d.shot = c; }; });
    const goc = actor;
    actor = function (g, C, ch, st, L) {
      if (st.view === 'side' && !st.nen) {
        if (!d.so.has(ch)) d.so.set(ch, d.so.size + 1);
        // cung mot nguoi ve nhieu lan trong mot khung: tach theo goc may va thu tu ve
        const k = d.shot + ':' + d.so.get(ch), m = g.getTransform();
        d.log.push({ T: d.T, k: `${k}:${d.dem[k] = (d.dem[k] || 0) + 1}`, ch, st: { ...st }, man: m.a === 1 && !m.e && !m.f ? null : { m, s: proj(C, st.x || 0, 0, st.z || 0) } });
      }
      return goc(g, C, ch, st, L);
    };
  }
  const d = window._doDang;
  for (let i = a; i < z; i++) { d.T = i / DANG_FPS; d.dem = {}; renderAt(d.T); }
}

function tongDang() {
  const d = window._doDang; if (!d) return { loi: [], tom: null };
  const xa = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const goc = (l) => { const a = [l.goi[0] - l.hong[0], l.goi[1] - l.hong[1]], c = [l.co[0] - l.goi[0], l.co[1] - l.goi[1]]; return Math.atan2(a[0] * c[1] - a[1] * c[0], a[0] * c[0] + a[1] * c[1]) * 180 / Math.PI; };
  const chuoi = {}; for (const r of d.log) (chuoi[r.k] = chuoi[r.k] || []).push({ i: Math.round(r.T * DANG_FPS), r, P: dangNghieng(r.ch, r.st) });
  const loi = [], tom = { chuoi: 0, truot: 0, nhay: 0, goiMin: 999, goiMax: -999, khuyu: 0, coTay: 0, vong: 0 };
  for (const [k, s] of Object.entries(chuoi)) {
    if (!s.some(f => f.r.st.walk != null)) continue;
    tom.chuoi++;
    const ten = s[0].r.ch.ten || s[0].r.ch.age, goc_ = +k.split(':')[0] + 1, neo = {};
    let truot = 0, nhay = 0, tTruot = 0, tNhay = 0, khop = '';
    s.forEach((f, n) => {
      const { r, P } = f, huong = (r.st.face || 0) < 0 ? -1 : 1, tru = NG[r.ch.age].tru;
      for (const l of ['gan', 'xa']) {
        const w = r.st.walk == null ? null : ((r.st.walk % 1) + 1) % 1, ph = w == null ? null : (w + (l === 'gan' ? 0 : .5)) % 1;
        // ve truc tiep vao g (khong qua at): doi ve don vi nhan vat theo ma tran dang dung
        const x0 = P.chan[l].co[0] * huong, X = r.man ? (r.man.m.a * (r.man.s[0] + x0 * r.man.s[2]) + r.man.m.e) / (r.man.m.a * r.man.s[2]) : (r.st.x || 0) + x0;
        // chi do khi ban chan nam han tren dat va da di du sai (bo luc lay da, dung lai)
        if ((w == null || (ph > tru / 6 + 1e-6 && ph < tru * 2 / 3)) && (r.st.buoc ?? 1) > .999) {
          if (neo[l] && neo[l].i === f.i - 1) { const e = Math.abs(X - neo[l].X); if (e > truot) { truot = e; tTruot = f.i / DANG_FPS; } neo[l].i = f.i; } else neo[l] = { i: f.i, X };
        } else delete neo[l];
        const g_ = goc(P.chan[l]); tom.goiMin = Math.min(tom.goiMin, g_); tom.goiMax = Math.max(tom.goiMax, g_);
        tom.khuyu = Math.max(tom.khuyu, P.tay[l].gap * 180 / Math.PI); tom.coTay = Math.max(tom.coTay, Math.abs(P.tay[l].lech) * 180 / Math.PI);
      }
      if (n && s[n - 1].i === f.i - 1) {
        const diem = Q => [['hong', Q.hip], ['vai', Q.sh], ['dau', Q.dau], ...['gan', 'xa'].flatMap(l => [['goi ' + l, Q.chan[l].goi], ['co chan ' + l, Q.chan[l].co], ['khuyu ' + l, Q.tay[l].El], ['ban tay ' + l, Q.tay[l].Hd]])];
        const A = diem(s[n - 1].P); diem(P).forEach(([ten_, b], j) => { const e = xa(A[j][1], b); if (e > nhay) { nhay = e; tNhay = f.i / DANG_FPS; khop = ten_; } });
      }
    });
    tom.truot = Math.max(tom.truot, truot); tom.nhay = Math.max(tom.nhay, nhay);
    if (truot > DANG_NGUONG.truot) loi.push({ t: tTruot, goc: goc_, loi: `TRUOT-CHAN-DO ${ten} (${truot.toFixed(1)} don vi khi ban chan dang chong)` });
    if (nhay > DANG_NGUONG.nhay) loi.push({ t: tNhay, goc: goc_, loi: `KHOP-GIAT ${ten} ${khop} (${nhay.toFixed(0)} don vi mot khung)` });
  }
  const da = new Set();
  for (const r of d.log) { const k = (r.ch.ten || r.ch.age) + ' ' + (r.st.dang || 'thuong'); if (da.has(k)) continue; da.add(k);
    const [A, B] = [1 - 1e-6, 0].map(w => dangNghieng(r.ch, { t: 0, face: 1, walk: w, dang: r.st.dang }));
    let m = xa(A.hip, B.hip); for (const l of ['gan', 'xa']) for (const [a, b] of [[A.chan[l].goi, B.chan[l].goi], [A.chan[l].co, B.chan[l].co], [A.tay[l].El, B.tay[l].El], [A.tay[l].Hd, B.tay[l].Hd]]) m = Math.max(m, xa(a, b));
    tom.vong = Math.max(tom.vong, m); if (m > DANG_NGUONG.vong) loi.push({ t: r.T, goc: 0, loi: `VONG-LECH ${k} (${m.toFixed(2)} don vi giua cuoi va dau chu ky)` });
  }
  return { loi, tom: tom.chuoi ? tom : null };
}
