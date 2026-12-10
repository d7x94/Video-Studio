// phim.js: pass chinh mau kieu phim cho canh 3D (tuy chon, bat theo tung canh).
// Vung sang am, vung toi lanh, nang day den, duong cong S, tang bao hoa, toi goc, hat phim.
// Mot pass toan man hinh sau khi dung canh, khong doc khung truoc: moi khung la ham cua (canh, t), render song song van dung.
//
//   import * as P from "./phim.js";
//   const st = D.stage(document.getElementById("c")); const { scene, camera } = st;
//   P.phim(st, { muc: 0.6 });                  // thay st.render bang ban co pass chinh mau
//   S.run(DUR, (t) => { ...; st.render(t); }); // truyen t de hat phim doi theo khung (24 khung mot giay)
//
// Tuy chon: muc 0..1 (do manh chinh mau, mac dinh 0,6), hat (bien do hat, mac dinh 0,03), goc (toi goc, mac dinh 0,25).
// Khong goi P.phim thi canh render nhu cu. Chi ap len canvas 3D cua stage; ban tay 3D (canvas #hand) va chibi (SVG) nam
// tren lop khac, khong bi chinh mau.
// Y tuong chinh mau (vung sang am, vung toi lanh, duong cong S) va so goc chinh mau lay tu references/post-chain.md cua
// michaelheina/threejs-cinematic-skill-for-agents (MIT, Copyright (c) 2026 Michael Heina, commit
// 036ee2a878f27991a8a3116c3a365f62e2813811). Ma shader viet lai cho diorama (khong co chuoi hau ky day du cua ho).
import * as THREE from "three";

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FRAG = `
varying vec2 vUv;
uniform sampler2D tDiffuse;
uniform float uMuc, uHat, uGoc, uK;
uniform vec2 uRes;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){
  gl_FragColor = vec4(texture2D(tDiffuse, vUv).rgb, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 col = clamp(gl_FragColor.rgb, 0.0, 1.0);
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  vec3 g = col;
  g *= mix(vec3(0.98, 1.0, 1.03), vec3(1.045, 1.0, 0.91), smoothstep(0.12, 0.70, l));
  g = mix(g, g * vec3(0.90, 0.985, 1.10), (1.0 - smoothstep(0.0, 0.38, l)) * 0.65);
  g = clamp(g * (1.0 - 0.012) + vec3(0.009, 0.010, 0.012), 0.0, 1.0);
  g = mix(g, g * g * (3.0 - 2.0 * g), 0.5);
  float gl = dot(g, vec3(0.2126, 0.7152, 0.0722));
  g = mix(vec3(gl), g, 1.10);
  vec2 d = vUv - 0.5; d.x *= uRes.x / uRes.y;
  g *= 1.0 - uGoc * smoothstep(0.25, 0.95, length(d));
  g = mix(col, g, uMuc);
  float n = hash(floor(vUv * uRes / 1.35) + uK * vec2(17.0, 31.0)) - 0.5;
  g += n * uHat * (1.0 - 0.6 * gl);
  gl_FragColor = vec4(clamp(g, 0.0, 1.0), 1.0);
}`;

export function phim(st, o = {}) {
  const { r, scene, camera } = st;
  const sz = r.getSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, samples: 4 });
  const u = {
    tDiffuse: { value: rt.texture }, uMuc: { value: o.muc == null ? 0.6 : o.muc }, uHat: { value: o.hat == null ? 0.03 : o.hat },
    uGoc: { value: o.goc == null ? 0.25 : o.goc }, uK: { value: 0 }, uRes: { value: sz },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
  const sc = new THREE.Scene(); sc.add(quad);
  const cam = new THREE.Camera();
  st.render = (t = 0) => {
    u.uK.value = Math.floor(t * 24) % 997;
    r.setRenderTarget(rt); r.render(scene, camera);
    r.setRenderTarget(null); r.render(sc, cam);
  };
  return u;
}
