// anh_nang.js: mat troi theo gio trong ngay + dong ho tren hinh. Mot chuoi moc gio dieu khien ca hai nen bong do that tren nen
// truot dung theo gio (tuong cao nem bong dai luc sang, ngan luc trua), mau nang am luc thap, trang luc cao.
//
//   import * as N from "./anh_nang.js";
//   const ngay = N.ngay(st, [[0, "08:20"], [3.0, "13:00", { dur: 1.2 }], [8, "16:30", { dur: 0.8 }]]);
//   S.run(DUR, (t) => { ngay.update(t); ...; st.render(); });
//
// Moc [t, "HH:MM", { dur }]: tu giay t, dong ho chay (tua) toi gio do trong dur giay (mac dinh 0,8). Ngoai cac doan tua thi gio dung yen.
// Mat troi: huong ngang di tu -x (6 gio) qua +x (18 gio), do cao 8 do luc 6 va 18 gio, khoang 26 do luc 8:20, 65 do luc 11 den 13 gio, 70 do luc 12 gio (xap xi de bong dai ra ro luc sang chieu, khong theo vi do that).
// Tuy chon: dongHo (mac dinh true, dat pill o giua phia tren), tam: diem mat troi chieu vao, nhin: [x,y] vi tri dong ho (px).
import * as THREE from "three";

const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const phut = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const MAU_THAP = new THREE.Color(0xffd49c), MAU_CAO = new THREE.Color(0xfff6dc);
const AM_SANG = new THREE.Color(0xdccfff), AM_TRUA = new THREE.Color(0xe4d9ff);

function injectCss() {
  if (document.getElementById("css-anh-nang")) return;
  const s = document.createElement("style"); s.id = "css-anh-nang";
  s.textContent = ".dh{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:14px;padding:12px 30px 12px 22px;border-radius:26px;background:rgba(43,34,32,.9);color:#fff;font:800 52px 'Be Vietnam Pro',sans-serif;letter-spacing:1px;box-shadow:0 8px 0 rgba(0,0,0,.18);z-index:20}.dh svg{width:50px;height:50px}";
  document.head.appendChild(s);
}

export function gioMat(h) { // h gio dang so (6..18); tra ve {az, el} radian
  return { az: (h - 12) / 6 * 1.15, el: (8 + 62 * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(12, h - 6)) / 12), 2.2)) * Math.PI / 180 };
}

export function ngay(st, keys, { dongHo = true, tam = [0, 0, 0], nhin = [0, 170] } = {}) {
  injectCss();
  const mk = keys.map(([t, s, o = {}]) => ({ t, m: phut(s), dur: o.dur == null ? 0.8 : o.dur }));
  const gioPhut = (t) => { let cur = mk[0].m; for (let i = 1; i < mk.length; i++) { if (t < mk[i].t) break; cur = mk[i - 1].m + (mk[i].m - mk[i - 1].m) * sm((t - mk[i].t) / mk[i].dur); } return cur; };
  let el = null, txt = null;
  if (dongHo) {
    el = document.createElement("div"); el.className = "dh"; el.style.top = nhin[1] + "px";
    el.innerHTML = '<svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="9" fill="#ffd84d"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="23.5" y="3" width="3" height="9" rx="1.5" fill="#ffd84d" transform="rotate(${a} 25 25)"/>`).join("") + '</svg><span></span>';
    txt = el.querySelector("span"); (document.getElementById("fx") || document.body).appendChild(el);
  }
  const tg = new THREE.Vector3(...tam), dir = new THREE.Vector3();
  function update(t) {
    const m = gioPhut(t), h = m / 60, { az, el: e } = gioMat(h);
    dir.set(Math.sin(az) * Math.cos(e), Math.sin(e), 0.42 * Math.cos(e) * Math.cos(az)).normalize();
    st.sun.position.copy(tg).addScaledVector(dir, 16); st.sun.target.position.copy(tg); st.sun.target.updateMatrixWorld();
    const k = sm((e * 180 / Math.PI - 8) / 62);
    st.sun.color.copy(MAU_THAP).lerp(MAU_CAO, k); st.sun.intensity = 1.2 + 0.2 * k;
    if (st.amb) st.amb.color.copy(AM_SANG).lerp(AM_TRUA, k);
    if (txt) { const mm = Math.round(m), s = String(Math.floor(mm / 60)).padStart(2, "0") + ":" + String(mm % 60).padStart(2, "0"); if (txt.textContent !== s) txt.textContent = s; }
    if (el) { let a = 0; for (let i = 1; i < mk.length; i++) { const u = (t - mk[i].t) / mk[i].dur; if (u > 0 && u < 1) a = 1 - Math.abs(2 * u - 1); } el.style.transform = `translateX(-50%) scale(${1 + 0.05 * a})`; }
    return h;
  }
  return { update, gio: (t) => gioPhut(t) / 60, el };
}
