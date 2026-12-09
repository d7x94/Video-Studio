// Mau: phan dien nhin len, may nghieng, lia vao; den bao do; mat doi tu binh thuong sang nham hiem.
import * as A from "./actor3d.js";
import * as F from "./mat3d.js";
import * as E from "./hieu_ung.js";
import * as M from "./may3d.js";
D.land(scene, 0, 0, 9, 7, -0.35, 0x8a7a68); D.house(scene, 0, -4, { s: 1.4, wall: 0x6b6070 });
const sau = D.person(scene, "ba-sau", { x: 0, z: 0, s: 1.3, ry: 0 });
const d = A.actor(sau, new A.Track({ seed: 4 }).talk(0.3, { dur: 1.4 }));
const m = F.mat(sau, [[0, "binh-thuong"], [0.6, "nham-hiem"]]);
const bao = E.denBao(st, { t0: 0.15, t1: 99 });
S.run(DUR, (t) => { d.update(t); m.update(t); bao.update(t); M.goc(camera, t, { kieu: "nhin-len", nhin: [0, 1.9, 0], dur: DUR, nghieng: 0.14, lia: true }); st.render(); });
