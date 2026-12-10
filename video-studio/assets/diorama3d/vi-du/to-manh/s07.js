import * as W from "./canh_cho.js";
import * as M from "./may3d.js";
import * as L from "./nhan_vang.js";

// s07: lap lai khung s01 luc 13:00: luoi, hai chen, cho ngu; hang ba ban chan
const w = W.dung(st, { gio: [[0, "13:00"]], luoi: 1, chen: "ca-hai", choX: 0.5, choZ: 0.05 });
w.cho.keys([[0, "nam", { x: 0.5, z: 0.05 }], [3.6, "ngu", { dur: 0.9 }]]);
L.nhan("lưới che nắng", { gan: [0.3, 1.8, 0.0], at: 1.75, end: 3.4, dy: 230 });
L.nhan("2 chén nước", { gan: [-0.25, 0.1, 0.95], at: 2.5, end: 4.2, dy: -280 });
L.hangChan(3, 3, { x: 540, y: 400, at: 3.9, the: "3 việc", phu: "lưới · chén nặng · xích đủ dài" });
S.run(DUR, (t) => {
  M.goc(camera, t, { kieu: "trung", nhin: [0.35, 0.4, 0.3], kc: 0.78, dur: DUR, day: 0.1 });
  w.update(t, camera); st.render();
});
