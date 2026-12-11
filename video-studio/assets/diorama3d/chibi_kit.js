import * as THREE from "three";
import * as CB from "./chibi.js";
import * as D from "./world.js";
const NS="http://www.w3.org/2000/svg";
export const svgEl=(tag,a={},p)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e;};
export const under=()=>document.getElementById("under");
export const over=()=>document.getElementById("over");
// sticker: do day vien trang quanh nhan vat (0 = khong vien, nhu cac canh cu; 7 la mac dinh cua chibi.js).
// Kieu chibi dan len nen 3D (references/chuyen-lang-nhieu-tap.md) dung vien day, vd K.stage(setup, {sticker: 9}).
export function stage(setup,{sticker=0}={}){const C=CB.createChibiStage(document.getElementById("cb"),{width:1080,height:1920,sticker});C.setup(setup);return C;}
// goi nhan vat vao nhom rieng de ep, thu nho, cho bay
export function wrap(ch){const g=document.createElementNS(NS,"g");ch.root.parentNode.insertBefore(g,ch.root);g.appendChild(ch.root);return g;}
const SH=new Map();
export function shadows(chars,scaleOf=()=>1){chars.forEach((c,i)=>{let e=SH.get(i);if(!e){e=svgEl("ellipse",{fill:"#2a1608",opacity:0.32},under());SH.set(i,e);}
  const m=/translate\(\s*([-\d.]+)[ ,]+([-\d.]+)\s*\)\s*scale\(\s*([-\d.]+)/.exec(c.root.getAttribute("transform")||"");if(!m)return;const k=scaleOf(i);
  e.setAttribute("cx",m[1]);e.setAttribute("cy",+m[2]+4);e.setAttribute("rx",70*Math.abs(m[3])*k);e.setAttribute("ry",17*Math.abs(m[3])*k);});}
export function defs(svg,id,stops,dir=[0,0,0,1]){let d=svg.querySelector("defs")||svgEl("defs",{},svg);const g=svgEl("linearGradient",{id,x1:dir[0],y1:dir[1],x2:dir[2],y2:dir[3]},d);stops.forEach(([o,c])=>svgEl("stop",{offset:o,"stop-color":c},g));return`url(#${id})`;}
// ong nhom CAM NGUOC: dau to ap vao mat, dau nho chia ra ngoai
export function binoculars(){const o=over();const body=defs(o,"bn",[[0,"#8b97a6"],[0.45,"#3c4552"],[1,"#171b22"]]);const glass=defs(o,"gl",[[0,"#e8fbff"],[0.5,"#6cc0e8"],[1,"#1d5f8c"]],[0,0,1,1]);
  const g=svgEl("g",{},o);
  [-1,1].forEach(s=>{const x=s*92;
    svgEl("circle",{cx:x,cy:-22,r:82,fill:body,stroke:"#14161c","stroke-width":8},g);
    svgEl("path",{d:`M ${x-80} -10 L ${x-44} 62 L ${x+44} 62 L ${x+80} -10 Z`,fill:body,stroke:"#14161c","stroke-width":8,"stroke-linejoin":"round"},g);
    svgEl("circle",{cx:x,cy:62,r:46,fill:"#222833",stroke:"#e9b949","stroke-width":11},g);
    svgEl("circle",{cx:x,cy:62,r:29,fill:glass},g);svgEl("ellipse",{cx:x-10,cy:52,rx:10,ry:7,fill:"#fff",opacity:0.85},g);});
  svgEl("rect",{x:-34,y:-30,width:68,height:34,rx:14,fill:body,stroke:"#14161c","stroke-width":7},g);
  const ring=svgEl("ellipse",{cx:0,cy:20,rx:235,ry:150,fill:"none",stroke:"#e0332b","stroke-width":16,"stroke-dasharray":"1400","stroke-dashoffset":"1400","stroke-linecap":"round"},g);
  return(x,y,s,rot=0,show=true,ringK=0)=>{g.setAttribute("transform",`translate(${x} ${y}) rotate(${rot}) scale(${s})`);g.style.display=show?"":"none";ring.style.display=ringK>0?"":"none";ring.setAttribute("stroke-dashoffset",1400*(1-D.sm(ringK)));};
}
export function peanut(){const o=over();const f=defs(o,"pn",[[0,"#f3d59a"],[0.6,"#d3a35c"],[1,"#8c5f2c"]],[0,0,1,1]);const g=svgEl("g",{},o);
  svgEl("path",{d:"M -34 -62 C 8 -92 54 -58 36 -22 C 22 4 44 18 40 46 C 32 92 -42 90 -48 46 C -52 18 -28 6 -38 -18 C -52 -36 -52 -50 -34 -62 Z",fill:f,stroke:"#4a2e14","stroke-width":8},g);
  [[-10,-50],[14,-38],[-14,34],[10,52],[22,28],[-26,56]].forEach(([x,y])=>svgEl("circle",{cx:x,cy:y,r:5,fill:"#8c5f2c"},g));
  return(x,y,s)=>{g.setAttribute("transform",`translate(${x} ${y}) scale(${s})`);g.style.display=s>0.02?"":"none";};
}
export function wind(){const o=over();const ps=[[0,640],[1,900],[2,1180],[3,760]].map(([i,y])=>({p:svgEl("path",{d:`M 0 0 q 90 -34 180 0 t 190 0 q 40 -8 26 -40 q -22 -26 -44 -4`,fill:"none",stroke:"#fff","stroke-width":11,"stroke-linecap":"round",opacity:0},o),i,y}));
  return(t,k)=>ps.forEach(({p,i,y})=>{const u=(t*1.1+i*0.27)%1;p.setAttribute("transform",`translate(${-420+u*1600} ${y})`);p.setAttribute("opacity",k*0.9);});}
export function cam(camera,t,DUR,k=0.8){const u=D.sm(t/DUR);camera.position.set(0,4.4,11-k*u);camera.lookAt(0,3.4,0);}
// Nen ben tau: bien, nui, hai dang, lang, san go
export function harbor(scene,{pier=true,village=true,seaOn=true}={}){
  const sea=seaOn?D.sea(scene):null;D.mountains(scene);D.lighthouse(scene,-6.2,-16,1.35);
  if(village){D.land(scene,11,-20,8,4,0.1);D.house(scene,6.5,-18,{s:1.3,y:0.4});D.house(scene,9.5,-20,{roof:0x2f7fa6,s:1.5,y:0.4,ry:-0.3});D.palm(scene,5,0.4,-17,1.5);}
  if(pier){D.pier(scene);D.barrel(scene,-2.1,0.62,-1.4,1.1);D.basket(scene,2.1,0.62,-1.2);}
  const amb=D.ambient(scene);
  return(t)=>{sea&&sea.update(t);amb(t);};
}
// Ban cong hai dang: san tron, lan can do, bien o xa phia duoi
export function balcony(scene,{drained=false}={}){
  const sea=D.sea(scene);sea.mesh.position.y=drained?-6.5:-4;D.mountains(scene);
  if(drained){const m=D.mesh(new THREE.PlaneGeometry(90,90),D.mat(0xa88a62),scene,0,-5.2,0);m.rotation.x=-Math.PI/2;}
  D.land(scene,8,-22,7,4,-3.6);D.house(scene,6,-20,{s:1.4,y:-3.3});D.house(scene,9.5,-22,{roof:0x2f7fa6,s:1.5,y:-3.3});
  D.land(scene,0,1.4,5.6,3.8,0.27,0xd9d2c4);D.railing(scene,0.62,-1.9,10);
  const amb=D.ambient(scene);return(t)=>{sea.update(t);amb(t);};
}
// Nuoc mat, mo hoi cho chibi tren nen 3D (rut tu clip tham khao 2026-12-10: references/chuyen-lang-nhieu-tap.md).
// Ve tren lop over(), bam theo toa do mat cua nhan vat: lay ma tran cua ma hong (ellipse cy=-36 rx=13 trong chibi.js,
// mat o cx +-28, cy -54 cung he toa do) nen dung khi nhan vat di, cui dau, doi co, toc dai hay buoc bim.
// Tham so dau la ham tra ve nhan vat: K.stage chi chay ham setup o lan render dau, nen luc tao hieu ung bien nhan vat chua co.
// Goi update(t) moi khung SAU C.render(t).
//   const nm = K.giot(() => nam, { kieu: "nuoc-mat", t0: 2.1, t1: 4.5 });   // hai vet nuoc mat chay dai dan, giot roi theo nhip
//   const mh = K.giot(() => nam, { kieu: "mo-hoi", t0: 0.5, t1: 2, ben: 1 }); // giot mo hoi o thai duong ben phai (ben -1: trai)
//   S.run(DUR, (t) => { ...; C.render(t); nm(t); mh(t); st.render(); });
// Mot nhan vat moi luc mot kieu giot; dat t0 dung moc tu cua loi doc (moc_tu.py). Nhan vat quay lung (look(-1)) thi dung goi.
export function giot(lay,{kieu="nuoc-mat",t0=0,t1=99,ben=1}={}){const o=over();const g=svgEl("g",{opacity:0},o);
  const ve=[];if(kieu==="nuoc-mat"){for(const sd of[-1,1]){const v=svgEl("path",{fill:"#8fd3ff",stroke:"#3a8fd0","stroke-width":2.5,opacity:0.92},g);const d=svgEl("ellipse",{fill:"#8fd3ff",stroke:"#3a8fd0","stroke-width":2},g);ve.push([sd,v,d]);}}
  else{const v=svgEl("path",{fill:"#bfe8ff",stroke:"#3a8fd0","stroke-width":3},g);const h=svgEl("ellipse",{fill:"#fff",opacity:0.9},g);ve.push([ben,v,h]);}
  return (t)=>{if(t<t0||t>t1){g.setAttribute("opacity",0);return;}
    const ch=typeof lay==="function"?lay():lay;if(!ch||!ch.root)return;
    const ma=ch.root.querySelector('ellipse[cy="-36"][rx="13"]');if(!ma)return;
    const m=ma.getScreenCTM(),mo=o.getScreenCTM();if(!m||!mo)return;const inv=mo.inverse();
    const P=(x,y)=>new DOMPoint(x,y).matrixTransform(m).matrixTransform(inv);
    const huong=Math.sign(m.a)||1,u=Math.min(1,(t-t0)/0.35);
    g.setAttribute("opacity",Math.min(1,(t-t0)/0.15,(t1-t)/0.2));
    if(kieu==="nuoc-mat"){
      for(const[sd,v,d]of ve){const a=P(sd*28,-44),b=P(sd*28,-44+34*u),l=P(sd*28-5,-44),r=P(sd*28+5,-44),bw=Math.hypot(r.x-l.x,r.y-l.y)/2;
        v.setAttribute("d",`M${l.x} ${l.y} Q${l.x-bw*0.4} ${(a.y+b.y)/2} ${b.x} ${b.y} Q${r.x+bw*0.4} ${(a.y+b.y)/2} ${r.x} ${r.y} Z`);
        const p=((t-t0)*1.6+(sd>0?0.5:0))%1,q=P(sd*28,-44+34*u+p*40);d.setAttribute("cx",q.x);d.setAttribute("cy",q.y);d.setAttribute("rx",bw*1.1);d.setAttribute("ry",bw*1.5);d.setAttribute("opacity",1-p);}}
    else{const[sd,v,h]=ve[0];const c=P(sd*huong*76,-104+16*Math.min(1,(t-t0)/1.2)),e=P(sd*huong*76+9,-104),s=Math.hypot(e.x-c.x,e.y-c.y)/2+4;
      v.setAttribute("d",`M${c.x} ${c.y-s*1.6} Q${c.x+s} ${c.y} ${c.x} ${c.y+s} Q${c.x-s} ${c.y} ${c.x} ${c.y-s*1.6} Z`);h.setAttribute("cx",c.x-s*0.3);h.setAttribute("cy",c.y+s*0.1);h.setAttribute("rx",s*0.18);h.setAttribute("ry",s*0.3);}};}

// ---- Anh sang SVG (video "Bong dai"): chum tia, chop, vet sang, den long. Moi ham nhan layer = under() (sau nhan vat) hoac over() (truoc nhan vat).
// gdef: chuyen sac co do trong suot tung diem dung (defs() o tren khong co stop-opacity). kind "linearGradient" | "radialGradient"; stops [[offset, mau, do-dac]].
export function gdef(layer,id,kind,attrs,stops){const d=layer.querySelector("defs")||svgEl("defs",{},layer),g=svgEl(kind,Object.assign({id},attrs),d);
  stops.forEach(([o,c,a])=>svgEl("stop",{offset:o,"stop-color":c,"stop-opacity":a},g));return`url(#${id})`;}
// tiaSang(layer,x1,y1,x2,y2,w1,w2,id): chum hinh thang thon dan tu (x1,y1) den (x2,y2), 3 lop long nhau cho mep mem, mo dan ve nguon, vai hat bui troi trong tia.
// Tra {g, set(k,t)}: k 0..1 la do dai da ra, t la thoi gian canh (hat bui troi, tia nhap nhay nhe). id phai duy nhat trong canh.
export function tiaSang(layer,x1,y1,x2,y2,w1,w2,id){const g=svgEl("g",{},layer),K3=[1,0.62,0.3],A3=[0.3,0.42,0.62];
  const fill=gdef(layer,id,"linearGradient",{gradientUnits:"userSpaceOnUse",x1,y1,x2,y2},[[0,"#fff8cc",0],[0.15,"#fff3a8",0.7],[0.75,"#ffe48a",0.55],[1,"#ffd75a",0.3]]);
  const L=K3.map((k,i)=>svgEl("path",{fill,opacity:A3[i]},g));
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
  const motes=Array.from({length:14},(_,i)=>svgEl("circle",{r:2+(i%3),fill:"#fffbe6"},g));
  return{g,set(k,t=0){g.style.display=k>0.01?"":"none";if(k<=0.01)return;
    const ex=x1+dx*k,ey=y1+dy*k,wa=w1/2,wb=(w1+(w2-w1)*k)/2,br=1+0.05*Math.sin(t*6);
    L.forEach((p,i)=>{const f=K3[i]*br;p.setAttribute("d",`M ${x1+nx*wa*f} ${y1+ny*wa*f} L ${ex+nx*wb*f} ${ey+ny*wb*f} L ${ex-nx*wb*f} ${ey-ny*wb*f} L ${x1-nx*wa*f} ${y1-ny*wa*f} Z`);});
    motes.forEach((m,i)=>{const u=((i*0.137+t*0.06*(1+(i%3)*0.4))%1)*k,off=Math.sin(i*2.3+t*0.9)*(wa+(wb-wa)*(u/k))*0.7;
      m.setAttribute("cx",x1+dx*u+nx*off);m.setAttribute("cy",y1+dy*u+ny*off+Math.sin(t*1.3+i)*6);m.setAttribute("opacity",0.8*Math.sin(Math.PI*(u/k)));});}};}
// choa(layer,cx,cy,id,r): chop sang 4 canh co quang (mat guong, vat bong). Tra {set(k,t)}, k 0..1 la do sang.
export function choa(layer,cx,cy,id,r=60){const g=svgEl("g",{},layer),gl=gdef(layer,id,"radialGradient",{cx:0.5,cy:0.5,r:0.5},[[0,"#ffffff",0.95],[0.4,"#fff3a8",0.5],[1,"#ffe27a",0]]);
  const halo=svgEl("circle",{cx,cy,r:r*2.2,fill:gl},g),s4=svgEl("path",{fill:"#fffdf0"},g);
  return{set(k,t=0){g.style.display=k>0.01?"":"none";const p=k*(0.85+0.15*Math.sin(t*9)),a=r*1.5*p,b=r*0.18*p;halo.setAttribute("r",r*2.2*p);
    s4.setAttribute("d",`M ${cx} ${cy-a} L ${cx+b} ${cy-b} L ${cx+a} ${cy} L ${cx+b} ${cy+b} L ${cx} ${cy+a} L ${cx-b} ${cy+b} L ${cx-a} ${cy} L ${cx-b} ${cy-b} Z`);}};}
// vetSang(layer,cx,cy,rx,ry,id): vet sang elip chuyen sac tron tren mat dat. Tra {set(k)}, k 0..1 (do dac va do rong).
export function vetSang(layer,cx,cy,rx,ry,id){const gl=gdef(layer,id,"radialGradient",{cx:0.5,cy:0.5,r:0.5},[[0,"#fffbd0",0.95],[0.5,"#ffee9a",0.5],[1,"#ffe27a",0]]);
  const e=svgEl("ellipse",{cx,cy,rx,ry,fill:gl,opacity:0},layer);return{set(k){e.setAttribute("opacity",k);e.setAttribute("rx",rx*(0.4+0.6*k));}};}
// denLong(layer,x,y,id): den long do co quang am treo tren day dai 300 diem anh tu (x,y). Tra {set(f)}, f quanh 1 la do chap chon (vd 0.9+0.1*Math.sin(t*7)).
export function denLong(layer,x,y,id){const g=svgEl("g",{},layer),gl=gdef(layer,id,"radialGradient",{cx:0.5,cy:0.5,r:0.5},[[0,"#ffe9a0",0.9],[0.45,"#ffb940",0.4],[1,"#ff9a20",0]]);
  const halo=svgEl("circle",{cx:x,cy:y,r:120,fill:gl},g);
  svgEl("line",{x1:x,y1:y-300,x2:x,y2:y-36,stroke:"#2a1a14","stroke-width":4},g);svgEl("rect",{x:x-22,y:y-40,width:44,height:10,rx:4,fill:"#6b3a1c"},g);
  svgEl("ellipse",{cx:x,cy:y,rx:30,ry:38,fill:"#e8452c",stroke:"#2a1a14","stroke-width":5},g);svgEl("ellipse",{cx:x,cy:y,rx:14,ry:30,fill:"#ffd75a",opacity:0.85},g);
  svgEl("rect",{x:x-12,y:y+34,width:24,height:8,rx:3,fill:"#6b3a1c"},g);
  return{set(f){halo.setAttribute("r",120*f);halo.setAttribute("opacity",0.8+0.2*f);}};}

// ---- Chibi 2D song trong the gioi 3D (rut tu video tham khao "xe rac", 2026-12-10) ----
// ghim: dat chan chibi vao mot diem 3D va giu dung theo may quay moi khung (vi tri man hinh + co theo khoang cach).
//   let khoa; const C = K.stage((C) => { khoa = C.add("anh-khoa", { x: 540, y: 1500, limbs: "que" }); ... });
//   K.ghim(() => khoa, xe.cho, { cao: 1.25 });   // cho: Object3D | [x,y,z] | (t)=>Vector3|[x,y,z]; cao: chieu cao nguoi (don vi 3D)
//   S.run(DUR, (t) => { /* dat may */ C.render(t); K.ghimChay(t, camera); st.render(); });
// Truyen HAM tra nhan vat (khong truyen thang bien): san khau chibi dung lai nhan vat moi khi tua lui, bien doi sang doi tuong moi.
// Goi ghimChay SAU C.render(t) (ham ghi de vi tri, co va transform cua nhan vat vua cap nhat).
// Dung ghim thi dung walkTo/runTo cho nhan vat do: muon di thi cho `cho` la ham cua t. huong: true thi tu quay mat theo chieu di
// tren man hinh. Diem ra sau may thi an nhan vat.
const GH = [];
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _up = new THREE.Vector3();
function diem3(g, t) {
  if (g.isObject3D) { g.updateWorldMatrix(true, false); return g.getWorldPosition(_v.set(0, 0, 0)).clone(); }
  if (Array.isArray(g)) return new THREE.Vector3(...g);
  if (typeof g === "function") { const r = g(t); return r.isVector3 ? r.clone() : new THREE.Vector3(...r); }
  return g.clone();
}
export function ghim(nv, cho, { cao = 1.6, huong = false } = {}) {
  const o = { lay: typeof nv === "function" ? nv : () => nv, cho, cao, huong, h1: 0, root: null, px: null };
  GH.push(o); return o;
}
export function ghimChay(t, camera) {
  camera.updateMatrixWorld();
  for (const o of GH) {
    const nv = o.lay(); if (!nv) continue;
    if (nv.root !== o.root) { o.root = nv.root; o.h1 = 0; o.px = null; }
    if (!o.h1) { const b = nv.root.getBBox(); o.h1 = b.height > 20 ? b.height : 300; }
    const p = diem3(o.cho, t), q = p.clone().project(camera), q2 = _w.copy(p).add(_up.set(0, o.cao, 0)).project(camera);
    const sx = (q.x * 0.5 + 0.5) * 1080, sy = (-q.y * 0.5 + 0.5) * 1920, hy = (-q2.y * 0.5 + 0.5) * 1920;
    const sau = q.z > 1 || q.z < -1;
    nv.root.style.opacity = sau ? 0 : 1;
    if (sau) continue;
    if (o.huong && o.px !== null && Math.abs(sx - o.px) > 0.6) nv.face(sx > o.px ? 1 : -1);
    o.px = sx; nv.x = sx; nv.y = sy; nv.scale = Math.max(0.05, Math.abs(sy - hy) / o.h1);
    nv.root.setAttribute("transform", `translate(${sx.toFixed(2)} ${sy.toFixed(2)}) scale(${nv.scale.toFixed(4)})`);
  }
}

// tienCanh: ve lai mot so vat 3D len tren lop chibi de vat do che nhan vat (vo lang, tap-lo, khung cua xe truoc nguoi lai).
//   const tc = K.tienCanh(st, [xe.truoc]);  ...  S.run(DUR, (t) => { ...; C.render(t); K.ghimChay(t, camera); st.render(); tc.render(); });
// Canvas thu hai (nen trong suot) nam giua lop chibi (#cb) va lop #over. Chi dua vao day vat that su o giua may va nhan vat.
// Bong do cua vat khac len vat tien canh khong co o lop nay; phim.js khong chinh mau lop nay.
export function tienCanh(st, objs = []) {
  const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1920; cv.className = "layer"; cv.id = "tc";
  const cb = document.getElementById("cb"); cb.parentNode.insertBefore(cv, cb.nextSibling);
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(1080, 1920, false); r.setClearColor(0x000000, 0);
  r.shadowMap.enabled = st.r.shadowMap.enabled; r.shadowMap.type = st.r.shadowMap.type;
  r.toneMapping = st.r.toneMapping; r.toneMappingExposure = st.r.toneMappingExposure; r.outputColorSpace = st.r.outputColorSpace;
  const L = 5, add = (o) => o.traverse((c) => c.layers.enable(L));
  objs.forEach(add);
  st.camera.layers.enable(L);
  return {
    add,
    render() {
      const { scene, camera } = st;
      scene.traverse((o) => { if (o.isLight) o.layers.enable(L); });
      const bg = scene.background, m = camera.layers.mask;
      scene.background = null; camera.layers.set(L); r.render(scene, camera);
      camera.layers.mask = m; scene.background = bg;
    },
  };
}
