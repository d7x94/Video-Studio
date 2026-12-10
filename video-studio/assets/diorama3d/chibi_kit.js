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
