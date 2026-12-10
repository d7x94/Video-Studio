import * as P from "./pho.js";
P.pho(scene,{dai:40,seed:2});
const nv={};
const C=K.stage((C)=>{["tai-xe-moi","tai-xe-gia","nhan-vien-vang","ong-chu-ria"].forEach((id,i)=>{nv[id]=C.add(id,{x:200+i*230,y:1500,limbs:"que"});});
  C.at(0.3,()=>{nv["tai-xe-moi"].expr("smug");nv["tai-xe-gia"].expr("angry");nv["nhan-vien-vang"].expr("sad");nv["ong-chu-ria"].expr("happy");});});
const xs=[-1.8,-0.6,0.6,1.8];["tai-xe-moi","tai-xe-gia","nhan-vien-vang","ong-chu-ria"].forEach((id,i)=>K.ghim(()=>nv[id],[xs[i],0.12,2],{cao:1.75}));
S.run(DUR,(t)=>{camera.position.set(0,1.9,12.5-1.5*D.sm(t/DUR));camera.lookAt(0,1.1,2);C.render(t);K.ghimChay(t,camera);st.render();});
