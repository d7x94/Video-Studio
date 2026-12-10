import * as W from "./canh_cho.js";
import * as M from "./may3d.js";
import * as L from "./nhan_vang.js";

// s04: luoi che nang cang ra tren dau cho, cho ve nam duoi luoi, net gio
const w = W.dung(st, { gio: [[0, "13:00"]], luoiTheo: (t) => (t - 0.3) / 1.3, luoi: 0 });
w.cho.keys([[0, "ruon", { x: -0.35, z: 0.0, ry: Math.PI }], [1.0, "dung", { x: 0.5, z: 0.1, ry: 0, walk: true, dur: 1.0 }], [2.3, "nam", { dur: 0.8 }]]);
L.nhan("lưới che nắng", { gan: [0.3, 1.8, 0.0], at: 0.6, dy: -140 });
L.gioThoi({ x: 220, y: 1180, at: 2.2, end: 3.7 });
L.nhan("thoáng gió", { x: 300, y: 1330, at: 2.4, end: 3.8 });
S.run(DUR, (t) => {
  M.goc(camera, t, { kieu: "toan", nhin: [0.15, 0.7, 0.0], kc: 0.62, dur: DUR, day: 0.06 });
  w.update(t, camera); st.render();
});
