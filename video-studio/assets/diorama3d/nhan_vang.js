// nhan_vang.js: lop chu va ky hieu tren hinh cho canh 3D to manh: nhan vang chi vao vat (co duong dan + cham tron bam theo vat 3D),
// thanh do, vong tam voi net dut ve dan tren nen, dau X do, con dau SAI, hang bieu tuong ban chan to dan, the so lieu, net gio,
// so nhay (dem 1 2 3), bo dem tien do (097 -> 100), dau ? va ! bat len tren dau nhan vat.
// Moi lop la HTML/SVG dat trong #fx (canh dung cua build_mau.py co san), chi la ham cua t nen tua lui, render song song deu dung.
//
//   import * as L from "./nhan_vang.js";
//   L.nhan("mat ca ngay", { gan: cho.co, at: 2.0, end: 5, dx: 0, dy: -150 });     // gan: Object3D | [x,y,z] | (t)=>Vector3
//   L.nhan("nang · day rong", { x: 540, y: 1300, at: 3 });                          // khong gan: dat theo diem anh (x, y)
//   L.vongDut(scene, { x: 1.2, z: -0.6, r: 1.9, at: 2, dur: 1.2 });
//   L.thanhDo(A, B, "50 cm", { at: 1 });
//   L.conDau("SAI", { x: 540, y: 700, at: 6 }); L.dauX({ gan: [0, 1, 0], at: 6 });
//   L.hangChan(8, 1, { x: 540, y: 420, at: 7, the: "12,9 %", phu: "ghi chu nho" });
//   L.gioThoi({ x: 300, y: 900, at: 4, end: 7 });
//   S.run(DUR, (t) => { ...; L.chay(t, camera); st.render(); });     // goi MOT lan moi khung, sau khi dat may
//
// Chu so tren hinh: dua vao on_screen cua scenes.json de kiem chung nhan ghi dung (xem canh-3d-ba-kieu.md muc chu viet cung).
import * as THREE from "three";

const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const back = (p) => { p = cl(p); const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
const MAU = { vang: "#ffd84d", toi: "#2b1b14", do: "#e0332b", trang: "#ffffff" };
const reg = []; let svg = null, fx = null;
const W = 1080, H = 1920;

function goc() {
  if (svg) return;
  fx = document.getElementById("fx") || document.body;
  const s = document.createElement("style");
  s.textContent = ".nv{position:absolute;left:0;top:0;transform-origin:center;white-space:nowrap;text-align:center;font-family:'Be Vietnam Pro',sans-serif;color:" + MAU.toi + ";opacity:0;pointer-events:none}"
    + ".nv.v{background:" + MAU.vang + ";border:5px solid " + MAU.toi + ";border-radius:20px;padding:8px 24px 10px;box-shadow:0 7px 0 rgba(0,0,0,.2);font-weight:800;line-height:1.1}"
    + ".nv.v i{display:block;font-style:normal;font-weight:600;opacity:.82;margin-top:3px}";
  document.head.appendChild(s);
  svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.style.cssText = "position:absolute;left:0;top:0;pointer-events:none"; fx.appendChild(svg);
}
const _p = new THREE.Vector3();
function pos(g, t) {
  if (g.isObject3D) { g.updateWorldMatrix(true, false); return g.getWorldPosition(_p).clone(); }
  if (Array.isArray(g)) return new THREE.Vector3(...g);
  if (typeof g === "function") { const r = g(t); return r.isVector3 ? r.clone() : new THREE.Vector3(...r); }
  return g.clone();
}
function toScreen(v, cam) { const q = v.clone().project(cam); return [(q.x * 0.5 + 0.5) * W, (-q.y * 0.5 + 0.5) * H, q.z]; }
function svgEl(tag, a) { const e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; }
function div(cls, html, css) { const e = document.createElement("div"); e.className = "nv " + cls; e.innerHTML = html; e.style.cssText = css || ""; fx.appendChild(e); return e; }
function anim(t, at, end) { // he so hien 0..1 (vao nay len, ra thu lai)
  if (t < at) return 0; const a = back((t - at) / 0.3);
  return end != null && t > end ? Math.max(0, 1 - (t - end) / 0.18) * a : a;
}
function dat(e, x, y, k, rot = 0) { e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${rot}deg) scale(${Math.max(0, k)})`; e.style.opacity = k > 0.02 ? 1 : 0; }

// ---- nhan vang chi vao vat ----
export function nhan(text, { gan = null, x = W / 2, y = 600, at = 0, end = null, phu = "", dx = 0, dy = -150, size = 52, cham = true } = {}) {
  goc();
  const line = gan ? svgEl("line", { stroke: MAU.toi, "stroke-width": 5, "stroke-linecap": "round" }) : null;
  const dot = gan && cham ? svgEl("circle", { r: 11, fill: MAU.vang, stroke: MAU.toi, "stroke-width": 5 }) : null;
  const el = div("v", text + (phu ? `<i style="font-size:${Math.round(size * 0.58)}px">${phu}</i>` : ""), `font-size:${size}px`);
  reg.push({
    update(t, cam) {
      const k = anim(t, at, end); let cx = x, cy = y, sx, sy;
      if (gan) { [sx, sy] = toScreen(pos(gan, t), cam); cx = sx + dx; cy = sy + dy; }
      cx = cl(cx, 160, W - 160); cy = cl(cy, 90, H - 90);
      dat(el, cx, cy, k);
      if (line) {
        const L = Math.hypot(sx - cx, sy - cy) || 1, h = el.offsetHeight / 2 * Math.min(1, k), ux = (sx - cx) / L, uy = (sy - cy) / L;
        const e0 = Math.abs(uy) > 0.001 ? Math.min(h / Math.abs(uy), L * 0.9) : 0;
        line.setAttribute("x1", cx + ux * e0); line.setAttribute("y1", cy + uy * e0);
        line.setAttribute("x2", cx + ux * e0 + (sx - cx - ux * e0) * Math.min(1, k)); line.setAttribute("y2", cy + uy * e0 + (sy - cy - uy * e0) * Math.min(1, k));
        line.style.opacity = k > 0.02 ? 1 : 0; if (dot) { dot.setAttribute("cx", sx); dot.setAttribute("cy", sy); dot.setAttribute("r", 11 * cl(k)); dot.style.opacity = k > 0.02 ? 1 : 0; }
      }
    },
  });
}

// ---- thanh do giua hai diem 3D ----
export function thanhDo(a, b, text, { at = 0, end = null, size = 46, nghieng = true } = {}) {
  goc();
  const dua = svgEl("line", { stroke: MAU.toi, "stroke-width": 11, "stroke-linecap": "round" });
  const nen = svgEl("line", { stroke: MAU.vang, "stroke-width": 5, "stroke-linecap": "round", "stroke-dasharray": "14 12" });
  const c1 = svgEl("line", { stroke: MAU.toi, "stroke-width": 7, "stroke-linecap": "round" }), c2 = svgEl("line", { stroke: MAU.toi, "stroke-width": 7, "stroke-linecap": "round" });
  const el = div("v", text, `font-size:${size}px;padding:4px 18px 6px`);
  reg.push({
    update(t, cam) {
      const k = anim(t, at, end), g = cl((t - at) / 0.5);
      const [x1, y1] = toScreen(pos(a, t), cam), [x2, y2] = toScreen(pos(b, t), cam);
      const ex = x1 + (x2 - x1) * g, ey = y1 + (y2 - y1) * g, L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L * 18, ny = (x2 - x1) / L * 18;
      for (const l of [dua, nen]) { l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", ex); l.setAttribute("y2", ey); }
      c1.setAttribute("x1", x1 - nx); c1.setAttribute("y1", y1 - ny); c1.setAttribute("x2", x1 + nx); c1.setAttribute("y2", y1 + ny);
      c2.setAttribute("x1", ex - nx); c2.setAttribute("y1", ey - ny); c2.setAttribute("x2", ex + nx); c2.setAttribute("y2", ey + ny);
      const o = k > 0.02 ? Math.min(1, k) : 0; for (const l of [dua, nen, c1, c2]) l.style.opacity = o;
      let ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
      dat(el, (x1 + x2) / 2, (y1 + y2) / 2 - 46, k * cl((t - at - 0.25) / 0.2), nghieng ? ang * 0.35 : 0);
    },
  });
}

// ---- vong tam voi net dut tren nen (3D) ----
export function vongDut(scene, { x = 0, z = 0, r = 1.5, y = 0.014, at = 0, dur = 1.2, so = 30, mau = 0xffc93c, end = null } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const m1 = new THREE.MeshBasicMaterial({ color: mau, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const m0 = new THREE.MeshBasicMaterial({ color: 0x2b1b14, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const ds = [];
  for (let i = 0; i < so; i++) {
    const a0 = i / so * Math.PI * 2, da = Math.PI * 2 / so * 0.55;
    const d0 = new THREE.Mesh(new THREE.RingGeometry(r - 0.05, r + 0.05, 4, 1, a0 - 0.014, da + 0.028), m0), d1 = new THREE.Mesh(new THREE.RingGeometry(r - 0.034, r + 0.034, 4, 1, a0, da), m1);
    for (const d of [d0, d1]) { d.rotation.x = -Math.PI / 2; g.add(d); } ds.push([d0, d1]);
  }
  reg.push({
    update(t) {
      const p = cl((t - at) / dur), gone = end != null && t > end; g.visible = t >= at && !gone;
      ds.forEach((d, i) => { const v = i / so < p; d[0].visible = d[1].visible = v; });
    },
  });
  return g;
}

// ---- dau X do va con dau SAI ----
const X_SVG = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M18 18L82 82M82 18L18 82" stroke="#fff" stroke-width="30" stroke-linecap="round"/><path d="M18 18L82 82M82 18L18 82" stroke="${MAU.do}" stroke-width="18" stroke-linecap="round"/></svg>`;
export function dauX({ gan = null, x = W / 2, y = 600, at = 0, end = null, size = 130, dx = 0, dy = 0 } = {}) {
  goc(); const el = div("", X_SVG(size));
  reg.push({ update(t, cam) { let cx = x, cy = y; if (gan) { const [sx, sy] = toScreen(pos(gan, t), cam); cx = sx + dx; cy = sy + dy; } dat(el, cx, cy, anim(t, at, end)); } });
}
export function conDau(text = "SAI", { x = W / 2, y = 700, at = 0, end = null, rot = -7, size = 74 } = {}) {
  goc();
  const el = div("", `<div style="display:flex;align-items:center;gap:14px;background:${MAU.do};color:#fff;border:7px solid #fff;border-radius:22px;padding:6px 30px 8px 18px;font-weight:800;font-size:${size}px;box-shadow:0 8px 0 rgba(0,0,0,.28);outline:5px solid ${MAU.do}">${X_SVG(Math.round(size * 0.7)).replace(MAU.do, "#fff").replace('stroke="#fff" stroke-width="30"', 'stroke="' + MAU.do + '" stroke-width="30"')}<span>${text}</span></div>`);
  reg.push({
    update(t) {
      const u = cl((t - at) / 0.22), v = end != null && t > end ? Math.max(0, 1 - (t - end) / 0.18) : 1;
      const s = u < 1 ? 2.6 - 1.6 * u * u : 1 + 0.06 * Math.max(0, 1 - (t - at - 0.22) / 0.2) * Math.sin((t - at) * 60);
      dat(el, x, y, t < at ? 0 : s * v, rot);
    },
  });
}

// ---- hang bieu tuong ban chan: n bieu tuong, k cai to vang ----
const CHAN_SVG = (fill) => `<svg width="86" height="86" viewBox="0 0 100 100"><g fill="${fill}" stroke="${MAU.toi}" stroke-width="5"><ellipse cx="50" cy="66" rx="25" ry="20"/><ellipse cx="20" cy="42" rx="10" ry="13"/><ellipse cx="40" cy="26" rx="10" ry="14"/><ellipse cx="60" cy="26" rx="10" ry="14"/><ellipse cx="80" cy="42" rx="10" ry="13"/></g></svg>`;
export function hangChan(n, k, { x = W / 2, y = 420, at = 0, end = null, the = "", phu = "" } = {}) {
  goc();
  const hang = div("", Array.from({ length: n }, (_, i) => `<span class="c" style="display:inline-block;margin:0 3px">${CHAN_SVG(i < k ? MAU.vang : "#fff")}</span>`).join(""));
  const cs = [...hang.querySelectorAll(".c")]; const card = the ? div("v", the, "font-size:58px;padding:6px 26px 10px") : null;
  if (card && phu) card.insertAdjacentHTML("beforeend", `<i style="font-size:30px">${phu}</i>`);
  reg.push({
    update(t) {
      const o = end != null && t > end ? Math.max(0, 1 - (t - end) / 0.18) : 1;
      dat(hang, x, y, t < at ? 0 : o);
      cs.forEach((c, i) => { const base = back((t - at - i * 0.05) / 0.25), pop = i < k ? 1 + 0.35 * Math.max(0, Math.sin(cl((t - at - 0.55) / 0.35) * Math.PI)) : 1; c.style.transform = `scale(${Math.max(0, base) * pop})`; });
      if (card) dat(card, x, y + 108, o * anim(t, at + 0.7, null));
    },
  });
}

// ---- net gio: cac duong luon song trang troi ngang ----
export function gioThoi({ x = 300, y = 900, at = 0, end = null, so = 3, dai = 230, mau = "#fff" } = {}) {
  goc(); const ps = [];
  for (let i = 0; i < so; i++) {
    const oy = y + (i - (so - 1) / 2) * 46, ox = x + (i % 2) * 40;
    ps.push(svgEl("path", { d: `M${ox} ${oy} q ${dai / 8} -26 ${dai / 4} 0 t ${dai / 4} 0 t ${dai / 4} 0 t ${dai / 4} 0`, fill: "none", stroke: mau, "stroke-width": 8, "stroke-linecap": "round", "stroke-dasharray": `${dai * 0.5} ${dai * 0.9}` }));
  }
  reg.push({ update(t) { const a = t < at ? 0 : end != null && t > end ? Math.max(0, 1 - (t - end) / 0.25) : cl((t - at) / 0.25); ps.forEach((p, i) => { p.style.opacity = a; p.setAttribute("stroke-dashoffset", String(-((t * 520 + i * 90) % (dai * 1.4)))); }); } });
}

// ---- so nhay, bo dem, dau ? ! (rut tu video tham khao "xe rac", 2026-12-10) ----
// Chu so vang vien toi, nay vao bang duong cong back roi dung yen; dung de dem "1, 2, 3" theo loi doc, hien chi so tien do.
//   L.soNhay("1", { x: 200, y: 300, at: 4.6 }); L.soNhay("2", { x: 360, y: 300, at: 5.0, size: 190 });
//   L.boDem(97, 100, { gan: xe.noc, moc: [2.0, 5.1, 7.4], at: 1.5, end: 9 });     // 097 -> 098 -> 099 -> 100, moi moc nhay mot nac
//   L.dauHieu("?", { gan: () => [nv.x, nv.y - 330 * nv.scale], at: 3, end: 4.2 }); // gan la toa do man hinh: dung ham tra [x, y]
// gan: nhu nhan() (Object3D | [x,y,z] | ham tra Vector3) thi bam theo vat 3D; ham tra mang 2 so thi la diem man hinh (bam chibi).
const SO_CSS = (size, mau) => `font-size:${size}px;font-weight:800;line-height:1;color:${mau};-webkit-text-stroke:${Math.round(size * 0.075)}px ${MAU.toi};paint-order:stroke fill;text-shadow:0 ${Math.round(size * 0.05)}px 0 rgba(0,0,0,.35)`;
function viTri(gan, t, cam, x, y) {
  if (!gan) return [x, y];
  if (typeof gan === "function") { const r = gan(t); if (Array.isArray(r) && r.length === 2) return r; }
  const [sx, sy] = toScreen(pos(gan, t), cam); return [sx, sy];
}
export function soNhay(text, { gan = null, x = W / 2, y = 420, dx = 0, dy = 0, at = 0, end = null, size = 170, mau = MAU.vang, rot = 0 } = {}) {
  goc(); const el = div("", String(text), SO_CSS(size, mau));
  reg.push({ update(t, cam) { const [cx, cy] = viTri(gan, t, cam, x, y); dat(el, cx + dx, cy + dy, anim(t, at, end), rot); } });
}
export function boDem(tu, den, { gan = null, x = W / 2, y = 300, dx = 0, dy = -120, at = 0, end = null, moc = [], chu = 3, size = 120, mau = MAU.vang } = {}) {
  goc(); const el = div("", "", SO_CSS(size, mau));
  const buoc = den >= tu ? 1 : -1, n = Math.abs(den - tu);
  reg.push({
    update(t, cam) {
      let k = 0; while (k < Math.min(n, moc.length) && t >= moc[k]) k++;
      el.textContent = String(tu + buoc * k).padStart(chu, "0");
      const last = k > 0 ? moc[k - 1] : -9, bump = 1 + 0.28 * Math.max(0, Math.sin(cl((t - last) / 0.3) * Math.PI));
      const [cx, cy] = viTri(gan, t, cam, x, y); dat(el, cx + dx, cy + dy, anim(t, at, end) * bump);
    },
  });
}
export function dauHieu(kieu = "!", { gan = null, x = W / 2, y = 500, dx = 0, dy = -40, at = 0, end = null, size = 150 } = {}) {
  goc(); const el = div("", kieu, SO_CSS(size, kieu === "!" ? MAU.do : MAU.vang));
  reg.push({ update(t, cam) { const [cx, cy] = viTri(gan, t, cam, x, y); const lac = t >= at ? Math.sin((t - at) * 9) * 8 * Math.max(0, 1 - (t - at) / 0.8) : 0; dat(el, cx + dx, cy + dy, anim(t, at, end), lac); } });
}

// Goi mot lan moi khung (sau khi dat may): cap nhat moi lop.
export function chay(t, camera) { camera.updateMatrixWorld(); for (const r of reg) r.update(t, camera); }
