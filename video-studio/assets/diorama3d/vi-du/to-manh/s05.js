import * as W from "./canh_cho.js";
import * as M from "./may3d.js";
import * as L from "./nhan_vang.js";

// s05: chen nhua bi gat do, chen inox dung yen
const w = W.dung(st, { gio: [[0, "13:00"]], luoi: 1, chen: "ca-hai", chenLat: 1.55, choX: 0.5, choZ: 0.7 });
w.cho.keys([[0, "dung", { x: 0.55, z: 0.7, ry: Math.PI }], [0.8, "cui", { x: 0.2, z: 0.72, ry: Math.PI, walk: true, dur: 0.6 }], [3.2, "dung", { dur: 0.7 }]]);
L.nhan("chén nhựa nhẹ", { gan: w.chenNhua.g, at: 0.25, end: 2.2, dy: -230, dx: -40 });
L.dauX({ gan: w.chenNhua.g, at: 1.85, end: 3.1, dy: -60, size: 120 });
L.nhan("chén nặng", { gan: w.chenInox.g, at: 2.7, phu: "đáy rộng", dy: 150, dx: 70 });
S.run(DUR, (t) => {
  M.goc(camera, t, { kieu: "trung", nhin: [0.0, 0.2, 0.85], kc: 0.82, dur: DUR, day: 0.08, huong: -0.1 });
  w.update(t, camera); st.render();
});
