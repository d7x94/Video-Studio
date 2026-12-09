import * as THREE from "three";
// Ban tay 3D cam but, ve tren canvas rieng trong suot; dau but bam theo toa do man hinh.
export async function hand3d(canvas,{k=82}={}){
  const D=await (await fetch("tay.json")).json();
  const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
  r.setSize(1080,1920,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.setClearColor(0,0);
  const scene=new THREE.Scene();
  const cam=new THREE.OrthographicCamera(-540/k,540/k,960/k,-960/k,0.1,200);cam.position.set(0,0,50);
  scene.add(new THREE.HemisphereLight(0xfff4ea,0x7a5a50,1.5));
  const sun=new THREE.DirectionalLight(0xffe6c4,2.2);sun.position.set(-9,11,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-16,right:16,top:20,bottom:-20,near:1,far:60});sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.04;sun.shadow.radius=4;scene.add(sun);scene.add(sun.target);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(60,90),new THREE.ShadowMaterial({opacity:0.24}));floor.position.z=-2.6;floor.receiveShadow=true;scene.add(floor);
  const g=new THREE.Group();scene.add(g);
  const add=(geo,m,p=g)=>{const e=new THREE.Mesh(geo,m);e.castShadow=e.receiveShadow=true;p.add(e);return e;};
  const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:0.6,...o});
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(D.v,3));
  const col=new Float32Array(D.c.length);const c=new THREE.Color();
  for(let i=0;i<D.c.length;i+=3){c.setRGB(D.c[i],D.c[i+1],D.c[i+2],THREE.SRGBColorSpace);col.set([c.r,c.g,c.b],i);}
  geo.setAttribute("color",new THREE.BufferAttribute(col,3));geo.setIndex(D.f);geo.computeVertexNormals();
  add(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.55,emissive:0x3a1a12,side:THREE.DoubleSide}));
  const V=a=>new THREE.Vector3(...a);
  for(const n of D.nails){const e=add(new THREE.SphereGeometry(1,32,20),M(0xf6b6ab,{roughness:0.22}));
    const y=V(n.axis).normalize(),z=V(n.out).normalize(),x=new THREE.Vector3().crossVectors(y,z);
    e.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));e.position.copy(V(n.c));e.scale.set(n.r*0.68,n.r*1.05,n.r*0.22);}
  // but
  const d=V(D.d).normalize(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d);
  const seg=(s0,s1,r0,r1,m)=>{const e=add(new THREE.CylinderGeometry(r1,r0,s1-s0,36),m);e.quaternion.copy(q);e.position.copy(d).multiplyScalar((s0+s1)/2);return e;};
  seg(0,0.28,0.012,0.07,M(0x2a2a30));seg(0.28,0.95,0.07,0.24,M(0xd9dee6,{metalness:0.75,roughness:0.28}));
  seg(0.95,2.7,0.27,0.27,M(0x1d3f8f,{roughness:0.7}));seg(2.7,5.9,0.25,0.25,M(0x2f6fe0,{roughness:0.25,metalness:0.15}));
  seg(4.5,4.66,0.265,0.265,M(0xd9dee6,{metalness:0.8,roughness:0.25}));
  const end=add(new THREE.SphereGeometry(0.25,24,16),M(0x1d3f8f));end.position.copy(d).multiplyScalar(5.9);
  // tay ao
  const a=V(D.W).lerp(V(D.E),0.62),b=V(D.E2),u=b.clone().sub(a),L=u.length();u.normalize();
  const qa=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),u);
  const sl=add(new THREE.CylinderGeometry(2.3,1.24,L,48),M(0x5b8fd6,{roughness:0.85}));sl.quaternion.copy(qa);sl.position.copy(a).addScaledVector(u,L/2);
  const cuff=add(new THREE.TorusGeometry(1.25,0.17,16,56),M(0xf2ede4,{roughness:0.8}));cuff.quaternion.copy(qa);cuff.rotateX(Math.PI/2);cuff.position.copy(a);
  return{draw(sx,sy,{tilt=0,lift=0,show=true}={}){
    canvas.style.display=show?"block":"none";if(!show)return;
    g.position.set((sx-540)/k,(960-sy)/k,lift);g.rotation.set(0,0,tilt);g.scale.setScalar(1+lift*0.03);
    sun.target.position.set(g.position.x+3,g.position.y-3,0);sun.position.set(g.position.x-6,g.position.y+8,14);
    r.render(scene,cam);}};
}
