// Mau: nguoi hoa kim cuong tu chan len dau (E.chatLieu), lap lanh, mua; mat soc roi chet lang.
import * as A from "./actor3d.js";
import * as F from "./mat3d.js";
import * as E from "./hieu_ung.js";
import * as M from "./may3d.js";
D.land(scene, 0, 0, 9, 7, -0.35, 0xd8b98a);
const sau = D.person(scene, "ba-sau", { x: 0, z: 0, s: 1.3, ry: 0 });
const d = A.actor(sau, new A.Track({ seed: 5 }));
const m = F.mat(sau, [[0, "soc"], [1.2, "chet-lang"]]);
const cl = E.chatLieu(sau.g, "kim-cuong", { t0: 0.2, dur: 0.9 });
const lap = E.lapLanh(scene, { x: 0, y: 1.9, z: 0.4, r: 0.8, t0: 1.0 });
const mua = E.mua(scene, { vung: [-4, 4, -3, 3], cao: 7 });
S.run(DUR, (t) => { d.update(t); m.update(t); cl.update(t); lap.update(t); mua.update(t); M.goc(camera, t, { kieu: "can", nhin: [0, 2.3, 0], dur: DUR }); st.render(); });
