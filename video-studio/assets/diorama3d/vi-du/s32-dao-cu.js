import * as P from "./pho.js";
P.pho(scene,{dai:40,seed:2});
const bang=P.bangBanDo(scene,{x:-3.9,z:4,ry:Math.PI+0.25,tieuDe:"100 THÙNG"});
const xe=P.xeTai(scene,{x:0.9,z:0,ry:0});
P.duoiXe(xe);const tay=P.tayGap(xe,{});
const dh=P.dongHo(scene,{x:-1.7,y:0.6,z:-4.2,ry:Math.PI,s:1.5});dh.set(98,3);
P.hopThu(scene,-4.3,3,{ry:1.2});P.hangRao(scene,-4.9,-2,8);P.cotDen(scene,-3.9,-3,{ry:0});P.thungRac(scene,-4.2,1.2);
S.run(DUR,(t)=>{tay.set(Math.min(1,t/3.4));camera.position.set(3.4-1.0*D.sm(t/DUR),3.6,-17);camera.lookAt(-0.6,1.9,1.5);st.render();});
