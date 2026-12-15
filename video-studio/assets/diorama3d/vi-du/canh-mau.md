# Cảnh mẫu diorama (9 cảnh)

Chín cảnh mẫu của `build_mau.py`, gộp chung một file để zip skill không vượt 200 file (trước đây là `vi-du/<tên>.js` riêng). Tách hết ra một thư mục rồi chép cảnh cần dùng thành `PROJECT/canh_src/<id>.js`:

    mkdir -p PROJECT/vi-du
    awk -v d=PROJECT/vi-du '/^### /{f=d"/"$2; next} /^~~~/{on=!on; next} on{print > f}' SKILL/assets/diorama3d/vi-du/canh-mau.md

Mỗi mục dưới là nguyên văn một file, giữa hai dòng `~~~`. Mẫu dùng id riêng (vd `s15`) thì đổi id khi chép sang cảnh khác.

### s06-chibi.js

~~~js
const upd=K.harbor(scene);const bk=D.basket(scene,-1.5,0.62,0.4);const bk2=D.basket(scene,1.7,0.62,0.7);
let nam;
const C=K.stage((C)=>{nam=C.add("chi-nam",{x:1400,y:1590,scale:2.35,dir:-1,limbs:"que",tinhCach:"soi-noi"});
  C.at(0,()=>nam.runTo(540));
  C.at(1.5,()=>{nam.say(2.4);nam.expr("wink",0.8);nam.act("talk",1.2);});
  C.at(2.75,()=>{nam.expr("happy",1.4);nam.act("nod",1.2);});});
const bub=S.bubble("Thật <b>trăm phần trăm</b>!",{x:540,y:450,at:2.8,w:720,size:60});
S.run(DUR,(t)=>{upd(t);bub(t);C.render(t);K.shadows([nam]);
  [bk,bk2].forEach(b=>b.fs.forEach((f,i)=>{f.rotation.z=Math.sin(t*11+i*2.1)*0.22;}));
  K.cam(camera,t,DUR,1.1);st.render();});
~~~

### s08-3d.js

~~~js
const sea=D.sea(scene);D.mountains(scene);D.lighthouse(scene,-5.4,-10,1.1);const amb=D.ambient(scene);const spl=D.splashes(scene);
const rig=new THREE.Group();scene.add(rig);rig.rotation.y=0.12;D.boat(rig);const fish=D.fish(rig);
const dock=D.dock(scene);dock.position.set(-1.75,0,3.2);dock.rotation.y=-0.1;
const nam=D.person(dock,"chi-nam",{x:0.45,y:0.62,z:1.1,ry:Math.PI-0.55,s:0.95});const bk=D.basket(dock,-0.8,0.62,2.2);
const reveal=await S.brush(0.65);
S.run(DUR,(t)=>{sea.update(t);amb(t);spl(t);fish.update(t);
  const grow=0.16+0.84*S.back((t-0.5)/0.8);const sink=D.sm((t-2.3)/1.1)*0.5;
  rig.position.y=0.38-sink+Math.sin(t*2.2)*0.07;rig.rotation.z=Math.sin(t*1.7)*0.028+sink*0.1;
  fish.g.position.set(-0.15,0.45+1.27*grow+Math.abs(Math.sin(t*2.6))*0.07,0);fish.g.rotation.z=0.05+Math.sin(t*2.6)*0.025;
  fish.g.scale.set(grow*(1+Math.sin(t*3.4)*0.008),grow*(1+Math.sin(t*3.4+1.6)*0.022),grow);
  nam.head.rotation.z=Math.sin(t*2)*0.08;nam.arms[1].rotation.z=D.sm((t-1.4)/0.4)*(1.5+Math.sin(t*7)*0.18);nam.arms[0].rotation.z=-D.sm((t-1.6)/0.4)*1.4;
  bk.fs.forEach((f,i)=>{f.rotation.z=Math.sin(t*11+i*2.1)*0.22;});
  const k=D.sm(t/DUR);camera.position.set(2.8-1.8*k,6.1-0.5*k,19.4-2.2*k);camera.lookAt(-0.25,1.55,0);st.render();reveal(t);});
~~~

### s15-venet.js

~~~js
const S1=V.scene("s15",{start:T.s15,space:[1000,1000],push:0.06});
const sky=K.grad("sk",[[0,"#6fb4ea"],[1,"#ffe6bd"]]);const sea=K.grad("se",[[0,"#46b3c9"],[1,"#125b7c"]]);const tube=K.grad("tb",[[0,"#78828f"],[0.5,"#313844"],[1,"#14171d"]]);const fb=K.grad("fb2",[[0,"#2f5f86"],[1,"#ffffff"]]);
S1.san(()=>{S1.toMau((g)=>{S1.hinh(g,"circle",{cx:500,cy:450,r:455,fill:tube,stroke:"#0d0f13","stroke-width":10});S1.hinh(g,"circle",{cx:500,cy:450,r:395,fill:"#e9b949"});
  S1.hinh(g,"circle",{cx:500,cy:450,r:370,fill:sky});S1.hinh(g,"path",{d:"M135 515 Q500 480 865 515 A370 370 0 0 1 135 515 Z",fill:sea});
  S1.hinh(g,"path",{d:"M240 505 L330 420 L420 505 Z M560 505 L680 395 L790 505 Z",fill:"#5f8f8a"});
  S1.hinh(g,"path",{d:"M250 540 L270 350 L308 350 L328 540 Z",fill:"#f6f0e4",stroke:"#2a2320","stroke-width":4});S1.hinh(g,"rect",{x:261,y:420,width:56,height:42,fill:"#d8392f"}); S1.hinh(g,"rect",{x:272,y:320,width:34,height:32,fill:"#ffd75a",stroke:"#2a2320","stroke-width":4});S1.hinh(g,"path",{d:"M262 322 L289 288 L316 322 Z",fill:"#d8392f",stroke:"#2a2320","stroke-width":4});
  S1.hinh(g,"path",{d:"M200 300 q80 -140 230 -170",fill:"none",stroke:"#fff","stroke-width":22,"stroke-linecap":"round",opacity:0.45});},{vung:[40,0,920,910],at:0,dur:0.02});});
S1.dong(()=>{S1.toMau((g)=>{S1.hinh(g,"path",{d:"M535 640 l36 -24 l-8 24 l8 24 Z",fill:"#2f86a6",stroke:"#2a2320","stroke-width":4});S1.hinh(g,"ellipse",{cx:495,cy:640,rx:48,ry:24,fill:fb,stroke:"#2a2320","stroke-width":5});S1.hinh(g,"circle",{cx:468,cy:634,r:7,fill:"#14161c"});},{vung:[440,610,140,60],at:0.25,dur:0.3});},
  (u)=>`translate(${Math.sin(u*4)*28} ${Math.sin(u*7)*12})`,{at:0.6});
S1.circle(505,640,95,{color:"red",w:12,at:0.95,dur:0.5});
S1.write("tí xíu!",690,640,{size:70,anchor:"middle",color:"red",at:1.6,dur:0.5});
S1.write("Ơ, cá cơm\nbé tẹo!",500,230,{size:96,anchor:"middle",at:2.35,dur:1.1,mark:true});
await K.run(V,DUR);
~~~

### s20-dien-vien-3d.js

~~~js
// Mau: nhan vat 3D co chan, tay, mieng cu dong va cai bong la ban den cua chinh nhan vat (actor3d.js, motion.js).
import * as A from "./actor3d.js";
const ba = D.person(scene, "ba-sau", { x: -1.2, y: 0, z: 0, s: 1.3, ry: 0.2 });
const baDien = A.actor(ba, new A.Track({ seed: 1 }).talk(0.2, { dur: 1.8 }).point(2.2, { dur: 1 }).think(3.4, { dur: 1.6 }));
// cai bong: cung nhan vat (who), co track rieng; carry:true oi tay om vat khi di; mat trang chop duoc
const bong = A.shadowOf(scene, "ba-sau", { x: -3, z: -0.4, s: 1.3, track: new A.Track({ seed: 6 }).walk(0.5, { dx: 2, dur: 2.4, carry: true }).wave(3.2, { dur: 1.4 }) });
S.run(DUR, (t) => { baDien.update(t); bong.update(t); st.render(); });
~~~

### s21-que.js

~~~js
// Mau: anh que tu do di qua di lai, nhay, vay tay (que.js, motion.js). Thoi gian track tinh tu luc but ve xong nguoi que.
import * as Q from "./que.js";
const S1 = V.scene("s21", { start: T.s21, space: [1000, 1000], push: 0.05 });
S1.san(() => { S1.floor(40, 960, 650 + 0.85 * 90, {}); });   // chan nguoi que o y + 0,85*s (nhu S.person): san dat dung y do
Q.add(S1, { x: 300, y: 650, s: 90, track: Q.track({ s: 90, seed: 1 }).walk(0.1, { dxPx: 220, dur: 1.4 }).jump(1.8, { h: 0.45 }).wave(3, { dur: 1.2 }).walk(4.4, { dxPx: -220, dur: 1.4 }) });
Q.add(S1, { x: 700, y: 650, s: 90, color: "gray", track: Q.track({ s: 90, seed: 2 }).dance(0.3, { dur: 2 }).sit(2.6, { dur: 1.5 }) });
await K.run(V, DUR);
~~~

### s22-dien-xuat.js

~~~js
// Mau: chuoi "bi day nga" co mat ve bieu cam (mat3d.js), bui va sao va (hieu_ung.js), goc may dat san va rung (may3d.js).
// Xem references/dien-xuat-3d.md. Canh 2,4 giay khoang 30 giay render (workspace 2 nhan, kho doc).
import * as A from "./actor3d.js";
import * as F from "./mat3d.js";
import * as E from "./hieu_ung.js";
import * as M from "./may3d.js";
D.land(scene, 0, 0, 9, 7, -0.35, 0xd8b98a);
D.house(scene, -3, -4, { s: 1.2 }); D.barrel(scene, 2.4, 0, -1.5, 1);
const an = D.person(scene, "be-an", { x: 0.5, z: 0, s: 1.3, ry: -0.5 });
const sau = D.person(scene, "ba-sau", { x: -1.4, z: 0.2, s: 1.3, ry: 0.7 });
const anD = A.actor(an, new A.Track({ seed: 2 }).fall(0.5, { dur: 1.6 }));
const sauD = A.actor(sau, new A.Track({ seed: 3 }).point(0.25, { dur: 0.8 }).laugh(1.0, { dur: 1 }));
const anM = F.mat(an, [[0, "binh-thuong"], [0.45, "soc"], [1.0, "so"]]);
const sauM = F.mat(sau, [[0, "gian"], [1.0, "khinh"]]);
const bui = E.bui(scene, { x: 1.4, y: 0.1, z: 0.2, t0: 0.85, co: 1.2 });
const sao = E.saoVa(scene, { x: -0.2, y: 2.0, z: 0.4, t0: 0.42 });
S.run(DUR, (t) => { anD.update(t); sauD.update(t); anM.update(t); sauM.update(t); bui.update(t); sao.update(t);
  M.goc(camera, t, { kieu: "trung", nhin: [0.4, 1.4, 0], kc: 1.35, dur: DUR, rung: [[0.85, 0.3, 0.06]] }); st.render(); });
~~~

### s23-phan-dien.js

~~~js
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
~~~

### s24-hoa-kim-cuong.js

~~~js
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
~~~

### s30-giang-sinh.js

~~~js
// Mau: canh dem Giang sinh dung bang tuyet.js (xem dau file tuyet.js): tuong bong gon nang dan, the can, vet nut lan ra, nguoi cam loa.
// Moi thoi diem la phan tram cua canh. Dung: copy thanh PROJECT/canh_src/<id>.js, scenes.json ghi "kieu": "3d".
import * as TU from "./tuyet.js";
TU.canh({ st, scene, camera, DUR }, {
  anh: "dem", cay: [-6, -3.5, 0.14],
  tuong: { x: 0, z: -1.5, s: 1, lun: [[0, 0.3], [0.8, 0.75]], nghieng: [[0, 0], [1, 0.05]], nut: [[0, 0], [0.7, 1]], nutW: 0.2 },
  the: [[0, 100], [0.7, 300]],
  nguoi: [{ id: "anh-khoa", x: 2.6, z: 2.2, huong: [0, -1.5], prop: "loa", mat: [[0, "lo"], [0.6, "so"]], tr: [["talk", 0.2, 0.5]] }],
  fx: [["bui", { x: 1.2, y: 0.1, z: 0.4, t0: 0.55, co: 1.4 }], ["sao", { x: 0, y: 0.4, z: 0.8, t0: 0.55 }]],
  may: { kieu: "toan", nhin: [0.3, 0.6, 0], kc: 1.0, rung: [[0.55, 0.3, 0.06]] },
});
~~~
