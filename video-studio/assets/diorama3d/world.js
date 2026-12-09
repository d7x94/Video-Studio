import * as THREE from "three";
// Cu sinh ngau nhien co hat giong: render tat dinh
export function rng(a){return()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
export const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:0.78,metalness:0,...o});
export function mesh(g,m,p,x=0,y=0,z=0){const e=new THREE.Mesh(g,m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;p&&p.add(e);return e;}
export const sm=(p)=>{p=Math.max(0,Math.min(1,p));return p*p*(3-2*p);};

export function stage(canvas){
  const r=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
  r.setSize(1080,1920,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
  r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.08;
  const scene=new THREE.Scene();
  const cv=document.createElement("canvas");cv.width=64;cv.height=512;const g=cv.getContext("2d");
  const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,"#2f7fd0");gr.addColorStop(0.42,"#9ad4f2");gr.addColorStop(0.6,"#ffe3b8");gr.addColorStop(1,"#ffd29a");
  g.fillStyle=gr;g.fillRect(0,0,64,512);
  const sky=new THREE.CanvasTexture(cv);sky.colorSpace=THREE.SRGBColorSpace;scene.background=sky;
  scene.fog=new THREE.Fog(0xc9e4f0,22,70);
  scene.add(new THREE.HemisphereLight(0xcfe8ff,0x8a6a4a,1.25));
  const sun=new THREE.DirectionalLight(0xffe2b0,2.6);sun.position.set(-9,12,7);sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:40});sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.03;
  scene.add(sun);
  const camera=new THREE.PerspectiveCamera(44,1080/1920,0.1,200);
  return{r,scene,camera,sun,render:()=>r.render(scene,camera)};
}

export function sea(scene,{color=0x1f8fb0}={}){
  const g=new THREE.PlaneGeometry(90,90,150,150);g.rotateX(-Math.PI/2);
  const m=mat(color,{roughness:0.28,metalness:0.12});
  const e=mesh(g,m,scene);e.castShadow=false;
  const base=g.attributes.position.array.slice();
  const wave=(x,z,t)=>0.09*Math.sin(x*1.1+t*2.1)+0.07*Math.sin(z*1.7-t*1.7+x*0.4)+0.035*Math.sin((x+z)*3.1+t*3.3);
  return{mesh:e,wave,update(t){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=base[i*3],z=base[i*3+2];p.array[i*3+1]=wave(x,z,t);}p.needsUpdate=true;g.computeVertexNormals();}};
}

export function mountains(scene){
  const R=rng(7);
  [[-17,-40,9,13,0x5f8f8a],[-5,-46,12,15,0x77a3a6],[14,-42,11,12,0x5f8f8a],[25,-36,8,9,0x4f7f6a],[-26,-32,7,8,0x4f7f6a]].forEach(([x,z,w,h,c])=>{
    const g=new THREE.ConeGeometry(w,h,22,8);const p=g.attributes.position;
    for(let i=0;i<p.count;i++){if(p.getY(i)<h/2-0.01){const k=1+(R()-0.5)*0.16;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}}
    g.computeVertexNormals();const mm=mesh(g,mat(c,{flatShading:true,roughness:1}),scene,x,h*0.28-1,z);mm.scale.y=0.56;mm.castShadow=false;});
}

export function lighthouse(scene,x,z,s=1){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);scene.add(g);
  const R=rng(3);for(let i=0;i<9;i++){const k=mesh(new THREE.DodecahedronGeometry(0.7+R()*0.7,0),mat(0x6d6a66,{flatShading:true}),g,(R()-0.5)*3,0.1+R()*0.3,(R()-0.5)*2);k.rotation.set(R()*3,R()*3,0);}
  const h=0.85;for(let i=0;i<5;i++){mesh(new THREE.CylinderGeometry(0.72-i*0.07-0.07,0.72-i*0.07,h,28),mat(i%2?0xd8392f:0xf6f0e4),g,0,0.9+i*h,0);}
  mesh(new THREE.CylinderGeometry(0.58,0.58,0.12,28),mat(0x333a44),g,0,5.0,0);
  mesh(new THREE.CylinderGeometry(0.34,0.34,0.55,20),mat(0xffe79a,{emissive:0xffc24d,emissiveIntensity:0.8}),g,0,5.33,0);
  mesh(new THREE.ConeGeometry(0.52,0.55,24),mat(0xd8392f),g,0,5.88,0);
  return g;
}

export function boat(scene){
  const g=new THREE.Group();scene.add(g);
  const sh=new THREE.Shape();sh.moveTo(-2.7,0.55);sh.quadraticCurveTo(-1.9,-0.55,0,-0.62);sh.quadraticCurveTo(1.9,-0.55,2.9,0.75);sh.lineTo(-2.7,0.55);
  const eg=new THREE.ExtrudeGeometry(sh,{depth:1.7,bevelEnabled:true,bevelSize:0.14,bevelThickness:0.16,bevelSegments:4,curveSegments:32});eg.translate(0,0,-0.85);
  mesh(eg,mat(0x1c6fb8,{roughness:0.55}),g);
  const rim=(y,c,r)=>{const cur=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-2.72,y,1.02),new THREE.Vector3(0,y-0.12,1.04),new THREE.Vector3(2.82,y+0.18,1.02));mesh(new THREE.TubeGeometry(cur,32,r,10),mat(c),g);};
  rim(0.62,0xd8392f,0.11);rim(0.34,0xf6f0e4,0.06);
  // mat thuyen kieu thuyen bien Viet
  const ey=new THREE.Group();ey.position.set(2.05,0.12,1.03);g.add(ey);
  const w=mesh(new THREE.SphereGeometry(0.2,24,16),mat(0xffffff),ey);w.scale.set(1.5,0.85,0.35);
  mesh(new THREE.SphereGeometry(0.1,20,14),mat(0x15151a),ey,0.04,0,0.07);
  return g;
}

export function fish(scene){
  const g=new THREE.Group();scene.add(g);
  // than: hinh cau keo dai, vuot duoi; mau lung xanh bac, bung trang, vay ca ve bang canvas
  const geo=new THREE.SphereGeometry(1,72,56);const p=geo.attributes.position;
  const col=[];const back=new THREE.Color(0x3f6f93),side=new THREE.Color(0xcfe9f6),belly=new THREE.Color(0xffffff),c=new THREE.Color();
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const tail=x<0?1-0.74*Math.pow(-x,1.7):1-0.10*Math.pow(x,3);
    p.setXYZ(i,x*2.75,y*1.32*tail*(y<0?1.06:1),z*0.98*tail);
    if(y>0.15)c.copy(side).lerp(back,sm((y-0.15)/0.6));else c.copy(belly).lerp(side,sm((y+0.5)/0.65));
    const sc=Math.abs(Math.sin(x*17+(Math.floor(y*11)%2)*1.57))*Math.abs(Math.sin(y*11*Math.PI));
    if(x<0.45)c.multiplyScalar(0.9+0.17*Math.pow(sc,0.6));
    col.push(c.r,c.g,c.b);}
  geo.setAttribute("color",new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
  const body=mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.34,metalness:0.08,emissive:0x1a2a36}),g);
  const finM=mat(0x2f86a6,{roughness:0.45,side:THREE.DoubleSide});
  const fin=(pts,parent,x,y,z,d=0.08)=>{const s=new THREE.Shape();s.moveTo(...pts[0]);for(let i=1;i<pts.length;i+=2)s.quadraticCurveTo(...pts[i],...pts[i+1]);
    const eg=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:0.05,bevelThickness:0.05,bevelSegments:2});const piv=new THREE.Group();piv.position.set(x,y,z);parent.add(piv);mesh(eg,finM,piv);return piv;};
  const tail=fin([[0,0],[-0.5,0.7],[-1.35,1.25],[-0.8,0.1],[-1.3,-1.05],[-0.45,-0.55],[0,0]],g,-2.55,0,-0.04);
  fin([[-0.9,0],[-0.5,1.0],[0.35,0.95],[0.55,0.5],[1.0,0],[0,0],[-0.9,0]],g,-0.2,1.18,-0.04);
  const pec=fin([[0,0],[-0.3,0.15],[-1.0,-0.45],[-0.5,-0.55],[0,-0.3],[0.15,-0.15],[0,0]],g,0.75,-0.35,0.98);
  const eye=new THREE.Group();eye.position.set(1.85,0.34,0.76);eye.rotation.y=0.36;g.add(eye);
  const ew=mesh(new THREE.SphereGeometry(0.34,32,24),mat(0xffffff,{roughness:0.2}),eye);ew.scale.z=0.6;
  const iris=mesh(new THREE.SphereGeometry(0.17,24,18),mat(0x10131a,{roughness:0.08}),eye,0.05,-0.02,0.17);iris.scale.z=0.6;
  mesh(new THREE.SphereGeometry(0.05,12,8),mat(0xffffff,{emissive:0xffffff}),eye,0.11,0.06,0.28);
  const lid=mesh(new THREE.SphereGeometry(0.36,32,16,0,Math.PI*2,0,Math.PI/2),mat(0x8fb4c8),eye);lid.scale.z=0.72;
  const lip=mesh(new THREE.TorusGeometry(0.24,0.09,16,32),mat(0xe9858a,{roughness:0.4}),g,2.69,-0.2,0);lip.rotation.y=Math.PI/2;
  const gill=mesh(new THREE.TorusGeometry(0.8,0.035,8,40,Math.PI*0.7),mat(0x4a7690),g,1.2,-0.05,0.84);gill.rotation.z=Math.PI*0.66;
  return{g,body,tail,pec,eye,lid,lip,update(t){
    tail.rotation.y=Math.sin(t*5.2)*0.42;tail.rotation.z=Math.sin(t*5.2+1)*0.07;
    pec.rotation.x=Math.sin(t*4.1)*0.35;
    const b=((t+0.6)%2.1);const close=b<0.22?Math.sin(b/0.22*Math.PI):0;
    lid.rotation.x=-1.35+close*2.5;
    lip.scale.setScalar(1+0.18*Math.max(0,Math.sin(t*3.4)));
  }};
}

export function woman(parent){ // chi ban ca nhin tu sau, non la
  const g=new THREE.Group();parent.add(g);
  [-0.17,0.17].forEach(x=>mesh(new THREE.CapsuleGeometry(0.11,0.45,6,12),mat(0x2e2a33),g,x,0.34,0));
  mesh(new THREE.CylinderGeometry(0.26,0.43,0.82,24),mat(0x8a4fa0),g,0,1.02,0);
  const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*0.3,1.32,0);g.add(a);mesh(new THREE.CapsuleGeometry(0.095,0.5,6,12),mat(0x8a4fa0),a,s*0.2,-0.18,0).rotation.z=s*0.85;mesh(new THREE.SphereGeometry(0.11,16,12),mat(0xe8b48c),a,s*0.43,-0.38,0);return a;});
  const head=mesh(new THREE.SphereGeometry(0.34,32,24),mat(0xe8b48c),g,0,1.72,0);
  mesh(new THREE.SphereGeometry(0.355,32,24,0,Math.PI*2,0,Math.PI*0.68),mat(0x201a1c),head,0,0.01,0.02).rotation.x=0.5;
  mesh(new THREE.ConeGeometry(0.78,0.42,48),mat(0xf0d79a),g,0,2.1,0);
  mesh(new THREE.TorusGeometry(0.5,0.014,8,48),mat(0xc9a862),g,0,2.045,0).rotation.x=Math.PI/2;
  return{g,arms,head};
}

export function dock(scene){
  const g=new THREE.Group();scene.add(g);const R=rng(11);
  for(let i=0;i<13;i++){const m=mesh(new THREE.BoxGeometry(3.4,0.16,0.46),mat(new THREE.Color(0x9a6a43).multiplyScalar(0.85+R()*0.3)),g,0,0.55+R()*0.03,i*0.52);m.rotation.y=(R()-0.5)*0.03;}
  [[-1.55,0.1],[1.55,0.1],[-1.55,3],[1.55,3],[-1.55,5.8],[1.55,5.8]].forEach(([x,z])=>mesh(new THREE.CylinderGeometry(0.17,0.2,2,14),mat(0x6b472d),g,x,0.1,z));
  return g;
}

export function basket(parent,x,y,z){
  const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
  mesh(new THREE.CylinderGeometry(0.46,0.33,0.42,24,1,true),mat(0xc69a55,{side:THREE.DoubleSide}),g,0,0.21,0);
  [0.1,0.24,0.41].forEach((h,i)=>mesh(new THREE.TorusGeometry(0.36+i*0.05,0.035,8,32),mat(0x9c743a),g,0,h,0).rotation.x=Math.PI/2);
  const fs=[];for(let i=0;i<6;i++){const f=mesh(new THREE.SphereGeometry(0.11,20,12),mat(0xaec8d8,{metalness:0.35,roughness:0.3}),g,Math.cos(i*1.9)*0.2,0.36+i*0.012,Math.sin(i*1.9)*0.2);f.scale.set(2.1,0.7,0.8);f.rotation.y=i*1.3;fs.push(f);}
  return{g,fs};
}

export function ambient(scene){
  const clouds=[[-9,10,-24,1.5],[6,12.5,-30,2],[12,8,-26,1.1]].map(([x,y,z,s])=>{const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);scene.add(g);
    [[0,0,1.2],[1.2,-0.2,0.9],[-1.2,-0.25,0.85],[0.4,0.55,0.85]].forEach(([a,b,r])=>{const m=mesh(new THREE.SphereGeometry(r,24,18),mat(0xffffff,{emissive:0x8899aa,emissiveIntensity:0.35,roughness:1}),g,a,b,0);m.castShadow=false;});return{g,x};});
  const gulls=[0,1,2].map(i=>{const g=new THREE.Group();scene.add(g);const w=[-1,1].map(s=>{const p=new THREE.Group();g.add(p);const m=mesh(new THREE.BoxGeometry(0.55,0.04,0.17),mat(0xffffff),p,s*0.28,0,0);m.castShadow=false;return{p,s};});
    mesh(new THREE.SphereGeometry(0.1,12,10),mat(0xffffff),g).scale.set(0.8,0.8,1.8);return{g,w,i};});
  return(t)=>{clouds.forEach(c=>c.g.position.x=c.x+t*0.22);
    gulls.forEach(({g,w,i})=>{g.position.set(-1+i*1.5+t*0.5,6.3+i*0.55+Math.sin(t*1.6+i)*0.25,-7-i*2);g.rotation.y=0.15;g.rotation.x=0.5;w.forEach(({p,s})=>p.rotation.z=s*Math.sin(t*8+i*2)*0.55);});};
}

export function splashes(scene){
  const R=rng(21);
  const rings=[0,1,2,3].map(i=>{const m=mesh(new THREE.TorusGeometry(1,0.045,8,80),mat(0xe8fbff,{transparent:true,roughness:0.4}),scene);m.rotation.x=Math.PI/2;m.castShadow=false;return m;});
  const drops=Array.from({length:70},()=>({m:mesh(new THREE.SphereGeometry(0.055,8,6),mat(0xeafaff,{emissive:0x6fa8c0,emissiveIntensity:0.4}),scene),a:R()*Math.PI*2,v:1.5+R()*2.4,r:2.4+R()*1,o:R()*1.1}));
  return(t)=>{rings.forEach((m,i)=>{const u=((t*0.62+i*0.25)%1);m.position.set(0,0.14,0);m.scale.set(2.9+u*2.6,1.4+u*2.2,1);m.material.opacity=(1-u)*0.75;});
    drops.forEach(d=>{const u=((t+d.o)%1.1);const y=d.v*u-3.4*u*u;d.m.visible=y>0;d.m.position.set(Math.cos(d.a)*(d.r+u*0.8),y,Math.sin(d.a)*(1.1+u*0.8));});};
}

// ---------- Nhan vat 3D kieu do choi, mau lay dung tu dan da khoa ----------
// Mau ao, quan, non: assets/lineart/src/cast/roster.ts; da, toc: assets/chibi/src/rig.ts (LOOKS).
// Doi dan nhan vat thi sua ca hai noi do truoc, roi chep lai o day.
const WHO={
  "chi-nam":{shirt:0xa9573f,pants:0x2b2b2b,skin:0xe8be9c,hair:0x2b211e,hat:0xe9d7a3},
  "ba-sau":{shirt:0x6e5a86,pants:0x2b2b2b,skin:0xefcdb2,hair:0xb8b2a6,bun:true},
  "be-an":{shirt:0xfdfdfc,pants:0x2f4466,skin:0xf6d6bf,hair:0x2b211e,scarf:true,small:true},
  "be-mai":{shirt:0xd9826e,pants:0xd9826e,skin:0xf8dccb,hair:0x3a2621,tails:true,small:true},
  "anh-khoa":{shirt:0x5f7a66,pants:0x3d4f6b,skin:0xefcfb4,hair:0x2e2420,cap:0x2b2b2b,mask:true},
};
// ten ngan dung trong cac canh cu
const ALIAS={nam:"chi-nam",sau:"ba-sau",an:"be-an",mai:"be-mai",khoa:"anh-khoa"};
export function person(parent,who,{x=0,y=0,z=0,s=1,ry=0,flat=false}={}){
  // flat: ban den phang (cai bong) dung CUNG khung xuong voi nhan vat: flat=true hoac {color,opacity}. Mat hien trang de nhin ro huong
  // (ve sau than bong nho renderOrder, van bi vat dac dung truoc che khuat).
  const c=WHO[ALIAS[who]||who];if(!c)throw new Error("person: chua co nhan vat 3D "+who+" (them vao WHO theo dan da khoa)");const g=new THREE.Group(),b=new THREE.Group();parent.add(g);g.add(b);g.position.set(x,y,z);g.rotation.y=ry;
  g.scale.setScalar(s*(c.small?0.72:1));
  const fl=flat?Object.assign({color:0x14121b,opacity:0.88},flat===true?{}:flat):null,flatMats=[];
  const M=fl?(col,o={})=>{const m=new THREE.MeshBasicMaterial({color:fl.color,transparent:true,opacity:fl.opacity,depthWrite:false,side:o.side||THREE.FrontSide});flatMats.push(m);return m;}:mat;
  const whiteMats=[],WHITE=()=>{const m=new THREE.MeshBasicMaterial({color:0xffffff,depthWrite:false,transparent:true});whiteMats.push(m);return m;};
  const skin=M(c.skin,{roughness:0.65});
  // chan: hong (0.7) -> goi (0.36 duoi hong) -> mat ca; moi chan la nhom xoay quanh hong, ong chan co goi gap
  const legs=[-1,1].map(d=>{const px=d*0.17,l=new THREE.Group();l.position.set(px,0.7,0);b.add(l);
    mesh(new THREE.CapsuleGeometry(0.11,0.14,6,14),M(c.pants),l,0,-0.18,0);
    mesh(new THREE.SphereGeometry(0.105,14,10),M(c.pants),l,0,-0.36,0);const sh=new THREE.Group();sh.position.set(0,-0.36,0);l.add(sh);
    mesh(new THREE.CapsuleGeometry(0.1,0.14,6,14),M(c.pants),sh,0,-0.17,0);
    mesh(new THREE.SphereGeometry(0.13,16,12),M(0x2a1d1a),sh,0,-0.28,0.05).scale.set(1,0.7,1.4);
    l.userData.shin=sh;return l;});
  mesh(new THREE.CylinderGeometry(0.25,c.tails?0.52:0.42,0.82,28),M(c.shirt),b,0,1.02,0);
  if(c.scarf){const k=mesh(new THREE.ConeGeometry(0.17,0.3,4),M(0xd8392f),b,0,1.27,0.27);k.rotation.x=Math.PI+0.25;}
  // tay: vai -> khuyu -> ban tay; arms[i] van la nhom o vai nhu cu (rotation.z, rotation.x), them elbows[i] gap khuyu
  const elbows=[];
  const arms=[-1,1].map(d=>{const a=new THREE.Group();a.position.set(d*0.3,1.32,0);b.add(a);
    const ua=new THREE.Group();ua.rotation.z=d*0.7;a.add(ua);
    mesh(new THREE.CapsuleGeometry(0.095,0.16,6,12),M(c.shirt),ua,0,-0.175,0);
    mesh(new THREE.SphereGeometry(0.092,14,10),M(c.shirt),ua,0,-0.35,0);const fa=new THREE.Group();fa.position.set(0,-0.35,0);ua.add(fa);
    mesh(new THREE.CapsuleGeometry(0.088,0.16,6,12),M(c.shirt),fa,0,-0.17,0);
    mesh(new THREE.SphereGeometry(0.11,16,12),skin,fa,0,-0.36,0);
    elbows.push(fa);return a;});
  const head=new THREE.Group();head.position.set(0,1.82,0);b.add(head);
  mesh(new THREE.SphereGeometry(0.44,40,30),skin,head);
  const hm=M(c.hair,{roughness:0.55});
  mesh(new THREE.SphereGeometry(0.465,40,30,0,Math.PI*2,0,Math.PI*0.56),hm,head,0,0.02,-0.02).rotation.x=-0.45;
  const eyes=[-0.16,0.16].map(px=>{const e=mesh(new THREE.SphereGeometry(0.062,16,12),fl?WHITE():mat(0x241512,{roughness:0.15}),head,px,-0.02,0.4);
    if(fl)e.renderOrder=999;else mesh(new THREE.SphereGeometry(0.018,8,6),mat(0xffffff,{emissive:0xffffff}),head,px+0.02,0.005,0.458);
    if(!fl)mesh(new THREE.SphereGeometry(0.08,14,10),mat(0xf0948a),head,px*1.65,-0.14,0.355).scale.set(1,0.6,0.35);return e;});
  const mouth=mesh(new THREE.SphereGeometry(0.07,16,12),fl?WHITE():mat(0x7a2c26),head,0,-0.18,0.41);mouth.scale.set(1.2,0.35,0.4);if(fl)mouth.renderOrder=999;
  if(c.bun)mesh(new THREE.SphereGeometry(0.19,24,18),hm,head,0,0.47,-0.16);
  if(c.tails)[-1,1].forEach(d=>mesh(new THREE.CapsuleGeometry(0.13,0.24,8,14),hm,head,d*0.52,-0.1,-0.05).rotation.z=d*0.35);
  let hat=null;
  if(c.hat){hat=new THREE.Group();hat.position.y=0.5;head.add(hat);mesh(new THREE.ConeGeometry(0.9,0.46,56),M(c.hat),hat);[0.34,0.64].forEach((r,i)=>mesh(new THREE.TorusGeometry(r,0.013,8,56),M(0xc9a862),hat,0,0.06-i*0.14,0).rotation.x=Math.PI/2);}
  if(c.cap){hat=new THREE.Group();hat.position.y=0.12;head.add(hat);const cm=M(c.cap,{roughness:0.7});
    mesh(new THREE.SphereGeometry(0.475,40,20,0,Math.PI*2,0,Math.PI*0.45),cm,hat);const br=mesh(new THREE.CylinderGeometry(0.3,0.3,0.04,32,1,false,-Math.PI/2,Math.PI),cm,hat,0,0.06,0.36);br.scale.z=1.1;}
  if(c.mask){mesh(new THREE.SphereGeometry(0.458,40,16,Math.PI*0.12,Math.PI*0.76,Math.PI*0.54,Math.PI*0.25),M(0xf2f4f6,{roughness:0.9,side:THREE.DoubleSide}),head);mouth.visible=false;}
  if(fl)g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=false;});
  // mat, mieng trang mo cung ti le voi than bong (setOpacity(0) thi an het)
  const setOpacity=(v)=>{flatMats.forEach(m=>{m.opacity=v;});whiteMats.forEach(m=>{m.opacity=fl?Math.min(1,v/fl.opacity):v;});};
  return{g,b,head,arms,elbows,legs,eyes,mouth,hat,who:ALIAS[who]||who,flat:!!fl,setOpacity,s0:g.scale.x};
}

export function house(parent,x,z,{wall=0xf3e3c2,roof=0xc05a3c,s=1,ry=0,y=0}={}){
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);parent.add(g);
  mesh(new THREE.BoxGeometry(2.2,1.5,1.8),mat(wall),g,0,0.75,0);
  const sh=new THREE.Shape();sh.moveTo(-1.4,0);sh.lineTo(0,0.95);sh.lineTo(1.4,0);sh.lineTo(-1.4,0);
  const rg=new THREE.ExtrudeGeometry(sh,{depth:2.1,bevelEnabled:true,bevelSize:0.06,bevelThickness:0.05});rg.translate(0,0,-1.05);
  mesh(rg,mat(roof),g,0,1.5,0);
  mesh(new THREE.BoxGeometry(0.48,0.85,0.08),mat(0x6b472d),g,-0.45,0.43,0.92);
  mesh(new THREE.BoxGeometry(0.56,0.46,0.08),mat(0x7fc4e0,{roughness:0.2,metalness:0.2}),g,0.5,0.85,0.92);
  return g;
}
export function land(parent,x,z,rx,rz,y=0,color=0xe2c48f){const m=mesh(new THREE.CylinderGeometry(1,1.12,0.7,48),mat(color),parent,x,y,z);m.scale.set(rx,1,rz);return m;}
export function palm(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
  const cur=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,0,0),new THREE.Vector3(0.1,1.4,0),new THREE.Vector3(0.55,2.7,0));mesh(new THREE.TubeGeometry(cur,20,0.11,10),mat(0x8a6038),g);
  const top=new THREE.Group();top.position.set(0.55,2.7,0);g.add(top);
  for(let i=0;i<7;i++){const l=new THREE.Group();l.rotation.y=i*Math.PI*2/7;top.add(l);const m=mesh(new THREE.SphereGeometry(0.7,20,10),mat(0x3f8f52),l,0.62,-0.1,0);m.scale.set(1,0.09,0.27);m.rotation.z=-0.35;}
  return{g,top};}

// quan ao phoi tren day: tra ve cac manh de cho bay
export function clothes(parent,x,y,z,n=6,s=1){
  const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
  [-2.6,2.6].forEach(px=>mesh(new THREE.CylinderGeometry(0.07,0.09,2,10),mat(0x7a5230),g,px,0,0));
  mesh(new THREE.CylinderGeometry(0.018,0.018,5.2,6),mat(0x4a3a2a),g,0,0.95,0).rotation.z=Math.PI/2;
  const cols=[0xd8392f,0x3b82c4,0xf2b632,0x5aa66a,0xfdfdf8,0xa8573e,0x8a4fa0];
  const items=[];for(let i=0;i<n;i++){const c=new THREE.Group();const px=-2.1+i*(4.2/(n-1));c.position.set(px,0.9,0);g.add(c);
    const sh=new THREE.Shape();sh.moveTo(-0.18,0);sh.lineTo(-0.42,-0.2);sh.lineTo(-0.3,-0.36);sh.lineTo(-0.2,-0.28);sh.lineTo(-0.24,-0.82);sh.lineTo(0.24,-0.82);sh.lineTo(0.2,-0.28);sh.lineTo(0.3,-0.36);sh.lineTo(0.42,-0.2);sh.lineTo(0.18,0);sh.lineTo(-0.18,0);
    mesh(new THREE.ExtrudeGeometry(sh,{depth:0.05,bevelEnabled:true,bevelSize:0.025,bevelThickness:0.03}),mat(cols[i%cols.length]),c);items.push({c,px});}
  return{g,items};
}
export function rack(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);const R=rng(5);
  [-1.5,1.5].forEach(px=>mesh(new THREE.CylinderGeometry(0.08,0.08,1.6,10),mat(0x7a5230),g,px,0.8,0));
  const t=mesh(new THREE.BoxGeometry(3.3,0.12,1.1),mat(0xb88a55),g,0,1.6,0);t.rotation.x=0.22;
  for(let i=0;i<14;i++){const f=mesh(new THREE.SphereGeometry(0.15,18,10),mat(0xc9d6de,{metalness:0.4,roughness:0.35}),g,-1.3+(i%7)*0.43,1.72+(i<7?0.08:-0.08),(i<7?-0.25:0.25));f.scale.set(0.75,0.35,2);f.rotation.y=(R()-0.5)*0.5;}
  return g;}
export function barrel(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
  const pts=[[0.34,0],[0.46,0.2],[0.5,0.5],[0.44,0.82],[0.34,0.95]].map(p=>new THREE.Vector2(...p));mesh(new THREE.LatheGeometry(pts,28),mat(0x9a5a32,{roughness:0.4,side:THREE.DoubleSide}),g);
  mesh(new THREE.TorusGeometry(0.35,0.05,10,32),mat(0x7a4424),g,0,0.95,0).rotation.x=Math.PI/2;return g;}
export function railing(parent,y,z,w=9){const g=new THREE.Group();g.position.set(0,y,z);parent.add(g);
  mesh(new THREE.CylinderGeometry(0.11,0.11,w,16),mat(0x8d2a24,{metalness:0.3,roughness:0.4}),g,0,1.15,0).rotation.z=Math.PI/2;
  for(let x=-w/2;x<=w/2;x+=0.9)mesh(new THREE.CylinderGeometry(0.06,0.06,1.15,10),mat(0x8d2a24,{metalness:0.3,roughness:0.4}),g,x,0.57,0);return g;}
export function sunBall(parent,x,y,z,r=1.5){const m=new THREE.Mesh(new THREE.SphereGeometry(r,32,24),new THREE.MeshBasicMaterial({color:0xffd75a,fog:false}));m.position.set(x,y,z);parent.add(m);
  const h=new THREE.Mesh(new THREE.SphereGeometry(r*1.45,32,24),new THREE.MeshBasicMaterial({color:0xffe9a0,transparent:true,opacity:0.35,fog:false,depthWrite:false}));m.add(h);return m;}
export function wings(fishObj){ // vay nguc thanh canh lon
  const mk=(z,dir)=>{const piv=new THREE.Group();piv.position.set(0.2,0.2,z);fishObj.g.add(piv);
    const s=new THREE.Shape();s.moveTo(0.7,0);s.quadraticCurveTo(0.2,1.7,-1.6,2.5);s.quadraticCurveTo(-1.1,1.6,-1.5,1.3);s.quadraticCurveTo(-0.7,1.0,-0.9,0.55);s.quadraticCurveTo(-0.4,0.3,-0.6,0);s.lineTo(0.7,0);
    const m=mesh(new THREE.ExtrudeGeometry(s,{depth:0.08,bevelEnabled:true,bevelSize:0.05,bevelThickness:0.04}),mat(0x2f86a6,{side:THREE.DoubleSide,roughness:0.45}),piv);m.rotation.x=dir*Math.PI/2;return piv;};
  const a=mk(0.8,1),b=mk(-0.8,-1);return(t,k=1)=>{const f=Math.sin(t*9)*0.55*k;a.rotation.x=-0.35-f;b.rotation.x=0.35+f;a.scale.setScalar(k);b.scale.setScalar(k);a.visible=b.visible=k>0.02;};
}
export function crab(parent,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);const m=mat(0xe0582f,{roughness:0.4});
  mesh(new THREE.SphereGeometry(0.25,24,16),m,g,0,0.18,0).scale.set(1.3,0.6,1);
  [-1,1].forEach(d=>{mesh(new THREE.SphereGeometry(0.12,16,12),m,g,d*0.42,0.3,0.12);for(let i=0;i<3;i++){const l=mesh(new THREE.CapsuleGeometry(0.025,0.24,4,8),m,g,d*0.37,0.09,-0.14+i*0.12);l.rotation.z=d*1.0;}mesh(new THREE.SphereGeometry(0.045,10,8),mat(0x111111),g,d*0.1,0.37,0.18);});
  return g;}
export function starfish(parent,x,y,z,s=1,color=0xf29a3a){const sh=new THREE.Shape();for(let i=0;i<=10;i++){const a=i*Math.PI/5,r=i%2?0.17:0.42;i?sh.lineTo(Math.sin(a)*r,Math.cos(a)*r):sh.moveTo(0,r);}
  const m=mesh(new THREE.ExtrudeGeometry(sh,{depth:0.06,bevelEnabled:true,bevelSize:0.07,bevelThickness:0.07}),mat(color),parent,x,y,z);m.rotation.x=-Math.PI/2;m.scale.setScalar(s);return m;}
export function rainbow(parent,x,y,z,r){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
  const mats=[0xe8483c,0xf59a2e,0xf6d93f,0x55b866,0x3f8fd6,0x7a5ac2].map((c,i)=>{const mm=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,fog:false});const m=new THREE.Mesh(new THREE.TorusGeometry(r-i*0.42,0.21,10,90,Math.PI),mm);g.add(m);return mm;});
  return k=>mats.forEach(m=>m.opacity=0.75*k);}
// dong giot nuoc doc theo duong cong: voi dir=1 tu dau den cuoi
export function stream(parent,curve,{n=260,r=0.16,spread=0.35,color=0x9fe0f7,seed=9,core=true}={}){
  const R=rng(seed);const g=new THREE.Group();parent.add(g);
  const im=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),mat(color,{emissive:0x1d6f94,emissiveIntensity:0.45,roughness:0.15}),n);g.add(im);
  // loi nuoc: ong trong mo, doi be rong theo wide(u)
  const SEG=48,RAD=20;const tg=new THREE.TubeGeometry(curve,SEG,1,RAD);const base=tg.attributes.position.array.slice();
  const tube=new THREE.Mesh(tg,mat(0x2aa6d4,{transparent:true,opacity:0.78,roughness:0.12,metalness:0.15,emissive:0x0e4a66,emissiveIntensity:0.5}));if(core)g.add(tube);
  const P=Array.from({length:n},()=>({o:R(),a:R()*6.283,d:0.75+R()*0.45,s:0.5+R()*0.8}));const d=new THREE.Object3D();
  return{mesh:g,update(t,k=1,speed=1.3,wide=(u)=>1){g.visible=k>0.001;const p3=tg.attributes.position;
    for(let i=0;i<=SEG;i++){const u=i/SEG,c=curve.getPointAt(u),w=spread*wide(u)*0.8*Math.min(1,k);for(let j=0;j<=RAD;j++){const x=i*(RAD+1)+j,q=w*(1+0.16*Math.sin(j*1.9+u*22-t*14));
      p3.array[x*3]=c.x+(base[x*3]-c.x)*q;p3.array[x*3+1]=c.y+(base[x*3+1]-c.y)*q;p3.array[x*3+2]=c.z+(base[x*3+2]-c.z)*q;}}
    p3.needsUpdate=true;tg.computeVertexNormals();
    for(let i=0;i<n;i++){const p=P[i],u=(p.o+t*speed)%1,pt=curve.getPoint(u),w=spread*wide(u),a=p.a+t*5+u*9;
      d.position.set(pt.x+Math.cos(a)*p.d*w,pt.y,pt.z+Math.sin(a)*p.d*w);const s=k>0?r*p.s*Math.min(1,k):0;d.scale.set(s,s*2,s);d.updateMatrix();im.setMatrixAt(i,d.matrix);}im.instanceMatrix.needsUpdate=true;}};
}
export function pier(parent,{y=0.62,w=12,z0=-2.2,z1=6}={}){const g=new THREE.Group();parent.add(g);const R=rng(17);
  const n=Math.round((z1-z0)/0.5);for(let i=0;i<n;i++){mesh(new THREE.BoxGeometry(w,0.16,0.47),mat(new THREE.Color(0xa87448).multiplyScalar(0.84+R()*0.3)),g,0,y-0.08,z0+i*0.5+0.25);}
  for(let x=-w/2+0.4;x<=w/2;x+=2.2)mesh(new THREE.CylinderGeometry(0.2,0.22,2,14),mat(0x6b472d),g,x,y-0.7,z0);
  return g;}
