import { hand3d } from "./tay3d.js";
const NS="http://www.w3.org/2000/svg";
export function grad(id,stops,dir=[0,0,0,1]){const svg=document.getElementById("v");let d=document.getElementById("kdefs");
  if(!d){d=document.createElementNS(NS,"defs");d.id="kdefs";svg.appendChild(d);}
  const g=document.createElementNS(NS,"linearGradient");g.id=id;["x1","y1","x2","y2"].forEach((k,i)=>g.setAttribute(k,dir[i]));
  stops.forEach(([o,c])=>{const s=document.createElementNS(NS,"stop");s.setAttribute("offset",o);s.setAttribute("stop-color",c);g.appendChild(s);});d.appendChild(g);return`url(#${id})`;}
export const sm=(p)=>{p=Math.max(0,Math.min(1,p));return p*p*(3-2*p);};
export const back=(p)=>{p=Math.max(0,Math.min(1,p));const c=1.9;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2);};
// run(V,DUR,{but:true}): canh dung V.scene(id,{hand:"but"}) chi con cay but SVG cua venet.js; khong dung ban tay 3D.
export async function run(V,DUR,{but=false}={}){
  if(but){const tl=gsap.timeline({paused:true}),state={t:0};tl.to(state,{t:DUR,duration:DUR,ease:"none",onUpdate:()=>V.render(state.t)},0);V.render(0);
    window.__timelines=window.__timelines||{};window.__timelines["main"]=tl;return;}
  let hand={draw(){}};try{hand=await hand3d(document.getElementById("hand"));}catch(e){console.warn("khong co WebGL, bo ban tay",e);}
  const img=document.querySelector('#v image[href="assets/hand.png"]');
  if(!img)throw new Error("venet_kit.run: khong thay anh ban tay cua venet.js (assets/hand.png); goi sau khi da tao canh V.scene");
  const hg=img.parentNode.parentNode,top=hg.parentNode;top.style.display="none";
  const render=(t)=>{V.render(t);const m=/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/.exec(hg.getAttribute("transform")||"");const on=+top.getAttribute("opacity")>0.05&&m;
    if(on)hand.draw(+m[1],+m[2],{tilt:+m[3]*Math.PI/180*0.6,lift:0,show:true});else hand.draw(0,0,{show:false});};
  const tl=gsap.timeline({paused:true});const state={t:0};
  tl.to(state,{t:DUR,duration:DUR,ease:"none",onUpdate:()=>render(state.t)},0);render(0);
  window.__timelines=window.__timelines||{};window.__timelines["main"]=tl;
}

// ---- Anh sang cho canh ve-net (video "Bong dai"). S1 la V.scene(...); g la nhom trong S1.toMau((g)=>{...}). id duy nhat trong canh.
// gdef: chuyen sac co do trong suot tung diem dung (grad o tren khong co stop-opacity). stops [[offset, mau, do-dac]].
export function gdef(id,kind,attrs,stops){let d=document.getElementById("kdefs");if(!d){d=document.createElementNS(NS,"defs");d.id="kdefs";document.getElementById("v").appendChild(d);}
  const g=document.createElementNS(NS,kind);g.id=id;for(const k in attrs)g.setAttribute(k,attrs[k]);
  stops.forEach(([o,c,a])=>{const e=document.createElementNS(NS,"stop");e.setAttribute("offset",o);e.setAttribute("stop-color",c);e.setAttribute("stop-opacity",a);g.appendChild(e);});d.appendChild(g);return`url(#${id})`;}
// rays: n tia mat troi (tam giac thon, vang dam o goc, trong suot o dau) quanh tam (cx,cy), ban kinh qua cau r. Muon xoay: dat trong S1.dong rieng, transform rotate(...).
export function rays(S1,g,cx,cy,r,n,id){for(let i=0;i<n;i++){const a=i*2*Math.PI/n,w=0.1,r0=r*1.22,r1=r*(i%2?1.85:2.45);
  const f=gdef(id+i,"linearGradient",{gradientUnits:"userSpaceOnUse",x1:cx+r0*Math.cos(a),y1:cy+r0*Math.sin(a),x2:cx+r1*Math.cos(a),y2:cy+r1*Math.sin(a)},[[0,"#ffc233",0.95],[1,"#ffe27a",0]]);
  S1.hinh(g,"path",{d:`M ${cx+r0*Math.cos(a-w)} ${cy+r0*Math.sin(a-w)} L ${cx+r1*Math.cos(a)} ${cy+r1*Math.sin(a)} L ${cx+r0*Math.cos(a+w)} ${cy+r0*Math.sin(a+w)} Z`,fill:f});}}
// tiaVe: chum sang tu (x1,y1) den (x2,y2), 3 lop long nhau cho mep mem, rong w1 o nguon va w2 o dich, mo dan ve nguon.
export function tiaVe(S1,g,x1,y1,x2,y2,w1,w2,id){const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
  const f=gdef(id,"linearGradient",{gradientUnits:"userSpaceOnUse",x1,y1,x2,y2},[[0,"#fff2a0",0.2],[0.25,"#ffe27a",0.85],[1,"#ffc233",0.6]]);
  [[1,0.35],[0.62,0.5],[0.3,0.8]].forEach(([k,a])=>{const wa=w1/2*k,wb=w2/2*k;
    S1.hinh(g,"path",{d:`M ${x1+nx*wa} ${y1+ny*wa} L ${x2+nx*wb} ${y2+ny*wb} L ${x2-nx*wb} ${y2-ny*wb} L ${x1-nx*wa} ${y1-ny*wa} Z`,fill:f,opacity:a});});}
// sao4: chop sang 4 canh co vien muc, canh dai a.
export function sao4(S1,g,cx,cy,a){const b=a*0.2;S1.hinh(g,"path",{d:`M ${cx} ${cy-a} L ${cx+b} ${cy-b} L ${cx+a} ${cy} L ${cx+b} ${cy+b} L ${cx} ${cy+a} L ${cx-b} ${cy+b} L ${cx-a} ${cy} L ${cx-b} ${cy-b} Z`,fill:"#fffdf0",stroke:"#2a2320","stroke-width":4,"stroke-linejoin":"round"});}
