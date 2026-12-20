// chung.js: ham dung chung cho canh.js (lap.py tu dan neu canh.js khong tu khai bao K). Plan: quy dao theo toc do that cua nhan vat; DBG: lech vi tri khi QA (chay.json "debug": true)
const K = CANH2D, { clamp, sm, lerp, f2, keysL, mk, grp } = K;
const M = window.MOI;
const META = (id) => window.CHIBIPY_BIEN_THE[id].meta;
// Plan(x0, v, moves): moves = [{t, to | dx | dur(+dir), run, k}]. Moi doan bat dau muc t (hoac luc doan truoc xong, neu muon hon).
function Plan(x0, v, moves) {
  const segs = []; let cx = x0, ct = 0;
  for (const m of moves) {
    const sp = (m.run ? 2.3 : 1) * v * (m.k || 1);
    const to = m.to !== undefined ? m.to : m.dx !== undefined ? cx + m.dx : cx + (m.dir || 1) * sp * m.dur;
    const t0 = Math.max(ct, m.t), dur = Math.abs(to - cx) / sp;
    segs.push({ t0, t1: t0 + dur, x0: cx, x1: to, run: !!m.run });
    cx = to; ct = t0 + dur;
  }
  return {
    segs, x0, endX: cx, endT: ct,
    x(t) { for (const s of segs) { if (t <= s.t0) return s.x0; if (t < s.t1) return lerp(s.x0, s.x1, (t - s.t0) / (s.t1 - s.t0)); } return cx; },
    go(a) { for (const s of segs) C.at(s.t0, () => (s.run ? a.runTo(s.x1) : a.walkTo(s.x1))); },
    moving(t) { return segs.some((s) => t >= s.t0 && t < s.t1); },
    dir(t) { for (const s of segs) if (t >= s.t0 && t < s.t1) return Math.sign(s.x1 - s.x0) || 1; return 0; },
  };
}
const DBG = { on: !!window.DBG_ON, rows: [], el: null };
function dbgInit() { if (!DBG.on) return; DBG.el = mk("text", { x: 20, y: 60, "font-size": 30, fill: "#f0f", "font-family": "monospace" }, C.svg); }
function dbgTrack(name, actor, plan) { DBG.rows.push([name, actor, plan]); }
function dbgDraw(t) { if (!DBG.on || !DBG.el) return; DBG.el.textContent = f2(t) + " " + DBG.rows.map(([n, a, p]) => n + ":" + Math.round(a.x - p.x(t))).join(" "); }
