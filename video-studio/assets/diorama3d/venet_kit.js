import { hand3d } from "./tay3d.js";
const NS="http://www.w3.org/2000/svg";
export function grad(id,stops,dir=[0,0,0,1]){const svg=document.getElementById("v");let d=document.getElementById("kdefs");
  if(!d){d=document.createElementNS(NS,"defs");d.id="kdefs";svg.appendChild(d);}
  const g=document.createElementNS(NS,"linearGradient");g.id=id;["x1","y1","x2","y2"].forEach((k,i)=>g.setAttribute(k,dir[i]));
  stops.forEach(([o,c])=>{const s=document.createElementNS(NS,"stop");s.setAttribute("offset",o);s.setAttribute("stop-color",c);g.appendChild(s);});d.appendChild(g);return`url(#${id})`;}
export const sm=(p)=>{p=Math.max(0,Math.min(1,p));return p*p*(3-2*p);};
export const back=(p)=>{p=Math.max(0,Math.min(1,p));const c=1.9;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2);};
export async function run(V,DUR){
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
