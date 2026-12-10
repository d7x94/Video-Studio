import * as W from "./canh_cho.js";
import * as M from "./may3d.js";
import * as L from "./nhan_vang.js";

// s08: meo (CV.meo) nam duoi luoi luc 13:00, vuon minh, duoi ve van
const w = W.dung(st, { gio: [[0, "13:00"]], luoi: 1, chen: "inox", con: "meo", choX: 0.75, choZ: 0.2 });
w.cho.keys([[0, "nam", { x: 0.75, z: 0.2, ry: 0.4 }], [1.6, "ngoi", { dur: 0.7 }], [2.6, "vuon", { dur: 0.8 }]]);
L.nhan("chỗ mát", { gan: [0.75, 0.05, 0.2], at: 2.15, dy: -330, dx: 30 });
S.run(DUR, (t) => {
  M.goc(camera, t, { kieu: "trung", nhin: [0.5, 0.3, 0.2], kc: 0.62, dur: DUR, day: 0.1, huong: -0.15 });
  w.update(t, camera); st.render();
});
