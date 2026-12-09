// night.js: canh dem diorama + tia chop 3D (nhieu lop cong them, nhanh re, 3 dang, anh sang mat dat). Rut tu video "Chop truoc, sam sau".
// Dung trong canh 3d va chibi: import * as N from "./night.js";
import * as THREE from "three";
import * as D from "./world.js";

// Doi bau troi, suong va den cua D.stage thanh ban dem. Tra ve {flash(k)}: k 0..1 la do chop.
export function night(st){
  const {scene,r}=st;
  const cv=document.createElement("canvas");cv.width=64;cv.height=512;const g=cv.getContext("2d");
  const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,"#070c22");gr.addColorStop(0.5,"#1b2450");gr.addColorStop(0.62,"#3a3f78");gr.addColorStop(1,"#2a2e5c");
  g.fillStyle=gr;g.fillRect(0,0,64,512);
  const sky=new THREE.CanvasTexture(cv);sky.colorSpace=THREE.SRGBColorSpace;scene.background=sky;
  scene.fog=new THREE.Fog(0x232a5a,20,62);
  let hemi=null;scene.traverse(o=>{if(o.isHemisphereLight)hemi=o;});
  if(hemi){hemi.color.set(0x7f93d8);hemi.groundColor.set(0x2a2f4a);hemi.intensity=0.9;}
  st.sun.color.set(0x9fb2ff);st.sun.intensity=0.9;
  const lamp=new THREE.PointLight(0xdfe8ff,0,60,1.4);lamp.position.set(-3,9,-8);scene.add(lamp);
  const base=0.9;
  const cv0=r.domElement;return{flash:(k)=>{try{if(cv0&&cv0.style){const a=k*k;cv0.style.transform=a>0.02?`translate(${(Math.sin(k*173)*18*a).toFixed(1)}px,${(Math.cos(k*131)*14*a).toFixed(1)}px) scale(1.03)`:'';}}catch(e){}lamp.intensity=k*220;st.sun.intensity=base+k*2.2;if(hemi)hemi.intensity=0.9+k*1.4;r.toneMappingExposure=1.0+k*0.5;}};
}

// Sao tren troi (diem sang nho), nhap nhay nhe
export function stars(scene,n=90,seed=3){
  const R=D.rng(seed),pos=[];for(let i=0;i<n;i++){pos.push((R()-0.5)*60,6+R()*18,-30-R()*10);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:0.22,fog:false}));scene.add(m);return m;
}

// Canh dong dem: nen co, vai nha, vai cay, doi xa. Tra ve group goc.
export function field(scene,{houses=true}={}){
  const g=new THREE.Group();scene.add(g);
  D.land(g,0,0,16,16,-0.38,0x3d6b4a);D.land(g,-8,-14,12,6,-0.3,0x34593f);D.land(g,10,-16,13,6,-0.3,0x2f5238);
  if(houses){D.house(g,-6,-10,{s:1.0,wall:0xd9c9a3,roof:0x7a3b2c,ry:0.3});D.house(g,6.5,-13,{s:1.2,wall:0xcdbb95,roof:0x2f5f7a,ry:-0.25});D.house(g,-11,-17,{s:1.1,wall:0xd3c29b,roof:0x7a3b2c,ry:0.1});}
  D.palm(g,-4,0,-6,1.1);D.palm(g,8,0,-8,1.3);D.palm(g,-9,0,-12,1.2);
  return g;
}

// Dam may toi (cum cau xam). emissive tang khi chop (cloud.flash(k))
export function cloud(scene,x,y,z,s=1){
  const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);scene.add(g);
  const m=new THREE.MeshStandardMaterial({color:0x3a3f66,roughness:1,emissive:0x8aa0ff,emissiveIntensity:0});
  [[0,0,0,2.6],[2.4,-0.3,0.4,2.1],[-2.5,-0.2,0.2,2.2],[1.1,0.8,-0.3,2.0],[-1.2,0.7,0.2,1.9],[4.2,-0.5,0,1.5],[-4.3,-0.5,0,1.5]].forEach(([a,b,c,r])=>{
    const e=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),m);e.position.set(a,b,c);e.scale.y=0.7;g.add(e);});
  return{g,flash:(k)=>{m.emissiveIntensity=k*0.9;}};
}

// Tia chop 3D: duong gap khuc bang chia doi diem giua (rat nhieu doan nho), loi trang + quang + vang sang, cum nhanh phu,
// 3 bien the hinh dang doi qua tung nhip nhap nhay. update(u,alive,t,t0): u 0..1 tia bo xuong, t thoi gian canh, t0 luc danh.
export function bolt(scene,{x=-3,z=-14,top=11,seed=5,width=0.11}={}){
  const g=new THREE.Group();scene.add(g);const V3=THREE.Vector3;
  const mk=(color,op)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity:op,fog:false,depthWrite:false,blending:THREE.AdditiveBlending});
  const mats={core:mk(0xffffff,1),mid:mk(0xd7e0ff,0.6),halo:mk(0x7d8cff,0.2),wide:mk(0x5566ff,0.08)};
  const zero=new V3(0,1,0);
  const zig=(R,a,b,rough,depth)=>{let pts=[a,b];let amp=a.distanceTo(b)*rough;
    for(let d=0;d<depth;d++){const out=[pts[0]];for(let i=0;i<pts.length-1;i++){const p=pts[i],q=pts[i+1];const m=p.clone().add(q).multiplyScalar(0.5);
        m.x+=(R()-0.5)*2*amp;m.z+=(R()-0.5)*amp*0.4;out.push(m,q);}pts=out;amp*=0.55;}return pts;};
  const variants=[];
  const build=(sd)=>{
    const R=D.rng(sd),grp=new THREE.Group();grp.visible=false;g.add(grp);const meshes=[];
    const addPath=(pts,w,o0,o1)=>{const n=pts.length-1;
      for(let i=0;i<n;i++){const a=pts[i],b=pts[i+1],d=new V3().subVectors(b,a),L=d.length();if(L<1e-4)continue;
        const f=1-0.45*(i/n);
        [["core",w*0.6],["mid",w*1.3],["halo",w*3.2],["wide",w*7]].forEach(([k,r])=>{
          const c=new THREE.Mesh(new THREE.CylinderGeometry(r*f*0.9,r*f,L*1.06,5,1,true),mats[k]);
          c.position.copy(a).addScaledVector(d,0.5);c.quaternion.setFromUnitVectors(zero,d.clone().normalize());c.renderOrder=5;
          c.userData.o=o0+(o1-o0)*(i/n);grp.add(c);meshes.push(c);});}};
    const end=new V3(x+(R()-0.5)*1.6,0.05,z);
    const main=zig(R,new V3(x,top,z),end,0.2,5);
    addPath(main,width,0,1);
    const nb=5+Math.floor(R()*2);
    for(let j=0;j<nb;j++){const idx=Math.floor(main.length*(0.18+R()*0.6)),p=main[idx];
      const dir=(R()<0.5?-1:1),len=2.2+R()*3;const q=new V3(p.x+dir*(1.2+R()*2.2),Math.max(0.3,p.y-len),p.z+(R()-0.5));
      const br=zig(R,p.clone(),q,0.25,4);addPath(br,width*0.5,idx/main.length,Math.min(1,idx/main.length+0.25));
      if(R()<0.6){const k=Math.floor(br.length*0.55),p2=br[k];const q2=new V3(p2.x+dir*(0.6+R()*1.2),p2.y-(1+R()*1.4),p2.z);
        addPath(zig(R,p2.clone(),q2,0.25,3),width*0.28,idx/main.length+0.1,Math.min(1,idx/main.length+0.3));}}
    return {grp,meshes,end};};
  [seed,seed+17,seed+41].forEach(s=>variants.push(build(s)));
  // dau tiep dat: dia sang + den diem
  const rc=document.createElement('canvas');rc.width=rc.height=128;{const c2=rc.getContext('2d'),gr=c2.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.25,'rgba(190,205,255,0.55)');gr.addColorStop(1,'rgba(120,140,255,0)');c2.fillStyle=gr;c2.fillRect(0,0,128,128);}
  const gm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(rc),transparent:true,opacity:0,fog:false,depthWrite:false,blending:THREE.AdditiveBlending}));
  gm.rotation.x=-Math.PI/2;gm.position.set(variants[0].end.x,0.06,z);g.add(gm);
  const tl=new THREE.PointLight(0xb4c2ff,0,28,1.5);tl.position.set(variants[0].end.x,1.5,z+1.5);g.add(tl);
  const tip=variants[0].end.clone();
  const PU=[[0,1.0],[0.1,0.55],[0.22,0.95],[0.4,0.5]];
  const pulse=(lt)=>{let k=0;PU.forEach(([a,amp])=>{const u=(lt-a)/0.16;if(u>=0&&u<=1)k=Math.max(k,amp*(u<0.15?u/0.15:Math.pow(1-(u-0.15)/0.85,1.6)));});return k;};
  return{g,tip,update:(u,alive=true,t=null,t0=0)=>{
    const lt=t==null?0.05:t-t0;
    let ib=t==null?0:(lt<0.1?0:lt<0.22?1:lt<0.4?2:Math.floor(lt*24)%3);
    let bright=t==null?1:Math.max(pulse(lt),lt<3.5?0.2+0.08*Math.sin(lt*47):0);
    if(t!=null&&lt>0.5)ib=Math.floor(lt*18)%3;
    const on=alive&&u>0&&bright>0.02;g.visible=on;
    variants.forEach((v,i)=>{v.grp.visible=on&&i===ib;});
    if(!on){gm.material.opacity=0;tl.intensity=0;return;}
    const v=variants[ib];v.meshes.forEach(m=>{m.visible=m.userData.o<=u*1.02;});
    mats.core.opacity=Math.min(1,0.5+bright);mats.mid.opacity=0.6*bright;mats.halo.opacity=0.22*bright;mats.wide.opacity=0.1*bright;
    const reach=u>=0.98;gm.material.opacity=reach?0.9*bright:0;gm.scale.setScalar(1.6+2.4*bright);tl.intensity=reach?bright*90:0;}};
}

// Hang tieu chuan: lap lap flash theo cac moc thoi gian [{at,dur}] tra ve do chop 0..1; moi lan danh nhap nhay 4 nhip
export function flashAt(t,list){let k=0;
  const pl=(a,amp,dur)=>{const u=(t-a)/dur;if(u<0||u>1)return 0;return amp*(u<0.1?u/0.1:Math.pow(1-(u-0.1)/0.9,2));};
  for(const {at,dur=0.5} of list){
    k=Math.max(k,pl(at,1,0.16),pl(at+0.1,0.5,0.14),pl(at+0.21,0.9,0.18),pl(at+0.38,0.42,0.16),pl(at,0.3,dur*1.6));}
  return Math.max(0,Math.min(1,k));}
