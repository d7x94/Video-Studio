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
