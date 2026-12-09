// Phan dung chung moi canh: vet co lo tranh + ban tay 3D, bong noi, bien
import * as D from "./world.js";
import { hand3d } from "./tay3d.js";
export async function brush(rev=0.9){
  const veil=document.getElementById("veil").getContext("2d");const hand=await hand3d(document.getElementById("hand"));
  const P=[];for(let i=0;i<=12;i++)P.push([i%2?1160:-80,60+i*160+(i%2?60:0)]);
  const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  return(t)=>{const u=Math.min(1,t/rev);veil.globalCompositeOperation="source-over";veil.clearRect(0,0,1080,1920);
    const d=u*L[L.length-1];let tip=P[0];const path=[P[0]];
    for(let i=1;i<P.length;i++){if(L[i]<=d){path.push(P[i]);tip=P[i];}else{const k=(d-L[i-1])/(L[i]-L[i-1]);tip=[P[i-1][0]+(P[i][0]-P[i-1][0])*k,P[i-1][1]+(P[i][1]-P[i-1][1])*k];path.push(tip);break;}}
    if(u<1){veil.fillStyle="#f6ecd8";veil.fillRect(0,0,1080,1920);veil.globalCompositeOperation="destination-out";veil.lineWidth=330;veil.lineCap=veil.lineJoin="round";
      veil.beginPath();path.forEach((p,i)=>i?veil.lineTo(...p):veil.moveTo(...p));veil.stroke();}
    const o=D.sm((t-rev)/0.45);const tx=Math.max(40,Math.min(900,tip[0]));
    hand.draw(tx+o*900,tip[1]+o*900,{tilt:(tx-540)/540*0.12+Math.sin(t*14)*0.025*(1-o),lift:o*1.5,show:o<1});};
}
export const back=(p)=>{p=Math.max(0,Math.min(1,p));const c=1.9;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2);};
// bong noi: x,y la tam; tail: [dx,dy] huong duoi
export function bubble(text,{x,y,at,end=99,size=60,w=640,tail="down",tx=0}){
  const e=document.createElement("div");e.className="bub "+tail;e.innerHTML=text;e.style.cssText=`left:${x-w/2}px;top:${y}px;width:${w}px;font-size:${size}px;--tx:${tx}px`;
  document.getElementById("fx").appendChild(e);
  return(t)=>{const k=t<at||t>end?0:back((t-at)/0.3);e.style.transform=`scale(${k})`;e.style.opacity=k>0.02?1:0;};
}
export function label(text,{x,y,at,size=90,color="#e0332b",rot=-6}){
  const e=document.createElement("div");e.textContent=text;e.style.cssText=`position:absolute;left:${x-500}px;width:1000px;top:${y}px;text-align:center;font-weight:800;font-size:${size}px;color:${color};-webkit-text-stroke:14px #fff;paint-order:stroke fill;filter:drop-shadow(0 8px 0 rgba(0,0,0,.25))`;
  document.getElementById("fx").appendChild(e);
  return(t)=>{const k=t<at?0:back((t-at)/0.35);e.style.transform=`rotate(${rot}deg) scale(${k})`;e.style.opacity=k>0.02?1:0;};
}
export function run(DUR,render){
  const tl=gsap.timeline({paused:true});const state={t:0};
  tl.to(state,{t:DUR,duration:DUR,ease:"none",onUpdate:()=>render(state.t)},0);render(0);
  window.__timelines=window.__timelines||{};window.__timelines["main"]=tl;return tl;
}
