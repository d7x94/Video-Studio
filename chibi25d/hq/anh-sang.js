// anh-sang.js - anh sang kieu engine 3D cho hinh 2.5D: khoi noi, dau do bong len than, vien sang, bong do theo huong nang,
// phoi canh khong khi, nha net theo do sau, van mat dat, chinh mau. Chi chay khi goc quay (hoac VIDEO) khai `anhSang`; khong khai thi hinh nhu cu.
// Moi thu la ham thuan cua t. Tai lieu: references/hq.md, muc Anh sang.
// huong: huong TOI nguon sang (x phai, y xuong, z ve phia nguoi xem). khoi/loe/vien: do manh phan toi, phan sang, vien.
// bong: {x, y} moi don vi cao do bong dai bay nhieu sang phai va len phia sau (y am: do ve phia nguoi xem), a do dam.
const ANH_SANG = {
  nang: { huong: [-.62, -.62, .48], sang: '#fff1cc', toi: '#7c3560', khoi: .36, loe: .30, vien: .55, mauVien: '#fff8e0', bong: { x: .62, y: .20, a: .36 }, mauBong: '#3b1d4e', suong: '#d8ecf2', kSuong: .30, mo: 5, bloom: .16, mau: ['#ffe9c0', '#6a3a60', .22] },
  chieu: { huong: [.70, -.34, .10], sang: '#ffc98a', toi: '#43265f', khoi: .46, loe: .34, vien: .95, mauVien: '#ffd9a0', bong: { x: -.80, y: -.30, a: .42 }, mauBong: '#2c1240', suong: '#f79a78', kSuong: .40, mo: 5, bloom: .30, mau: ['#ffb27a', '#43206a', .24] },
  'trong-nha': { huong: [-.55, -.45, .55], sang: '#ffdca0', toi: '#2c1436', khoi: .48, loe: .30, vien: .60, mauVien: '#ffe2ae', bong: { x: .55, y: .16, a: .40 }, mauBong: '#160a1c', suong: '#6e4336', kSuong: .15, mo: 3, bloom: .26, mau: ['#ffcf8a', '#2a1240', .22] },
  dem: { huong: [.50, -.70, .35], sang: '#cfe0ff', toi: '#141a48', khoi: .54, loe: .20, vien: .85, mauVien: '#bcd4ff', nhuom: ['#8c9ce0', .42], bong: { x: -.50, y: .18, a: .34 }, mauBong: '#0a0c26', suong: '#31407a', kSuong: .45, mo: 5, bloom: .30, mau: ['#9ab6ff', '#0e1038', .24] },
  mua: { huong: [-.15, -.85, .50], sang: '#e4ecff', toi: '#39406c', khoi: .36, loe: .10, vien: .32, mauVien: '#e8f0ff', nhuom: ['#aab4dc', .30], bong: { x: .06, y: .12, a: .22 }, mauBong: '#20233f', suong: '#9aa6c4', kSuong: .60, mo: 6, uot: .55, bloom: .12, mau: ['#b8c6ee', '#2c3260', .20] },
};
// 'ten' | {ten, ...ghi de} | null/false. Doi tuong tra ve dung lai giua cac khung (khoa lop nen theo .ma)
// tia sang cung: ve theo toa do man hinh, khong di ra tu den hay cua so nao, nen khong bat san. Chi ve khi canh khai `tia`
const TIA_MAC = { nang: { x: -120, y: -160, goc: .95, xoe: .75, dai: 1900, a: .09, col: '#fff0c4' }, 'trong-nha': { x: 330, y: 640, goc: 1.0, xoe: .5, dai: 1250, a: .11, col: '#ffd690' } };
const _asDm = new Map();
function docAnhSang(x) {
  if (!x) return null; const k = JSON.stringify(x); let r = _asDm.get(k); if (r) return r;
  const o = typeof x === 'string' ? { ten: x } : x, goc = ANH_SANG[o.ten || 'nang'];
  if (!goc) throw new Error(`khong co anh sang "${o.ten}": ${Object.keys(ANH_SANG).join(', ')}`);
  r = { ...goc, ...o, bong: o.bong === false ? null : { ...goc.bong, ...o.bong } }; if (o.tia) { const n = TIA_MAC.nang, phai = r.huong[0] > 0; r.tia = { ...(TIA_MAC[o.ten || 'nang'] || { ...n, x: phai ? 1080 - n.x : n.x, goc: phai ? Math.PI - n.goc : n.goc, col: goc.sang }), ...o.tia }; } // chieu, dem, mua khong co tia san: lay tia cua nang, dat cung phia nguon sang
  const l = Math.hypot(...r.huong) || 1; r.huong = r.huong.map(v => v / l);
  r.ma = [r.suong, r.kSuong, r.mo].join(); _asDm.set(k, r); return r;
}

// ---------- khoi noi va vien sang ----------
// ref: hinh nho lam mo rong (khoi than), re2: lam mo hep (mep). Tra ve lop mau phu len hinh bang source-atop.
const F_KHOI = `uniform sampler2D ref,re2; uniform vec3 L,cS,cT,cV; uniform vec4 dau; uniform vec4 k; uniform vec2 tx; uniform float uB;
void main(){ vec2 uv=gl_FragCoord.xy/uR; uv.y=1.-uv.y; vec2 p=uv*uR;
 vec2 e=tx*uB; float a=texture(ref,uv+vec2(e.x,0.)).a-texture(ref,uv-vec2(e.x,0.)).a, b=texture(ref,uv+vec2(0.,e.y)).a-texture(ref,uv-vec2(0.,e.y)).a;
 vec3 n=normalize(vec3(-vec2(a,b)*1.55,1.)); float bo=0.;
 if(dau.z>0.){ vec2 q=(p-dau.xy)/dau.zw; float r=dot(q,q); float w=1.-smoothstep(.80,1.12,r); vec3 m=normalize(vec3(q*.92,sqrt(max(.10,1.-r*.85)))); n=normalize(mix(n,m,w));
  vec2 s=q-vec2(-L.x*.22,-L.y*.30+.10); bo=(1.-smoothstep(.62,1.10,dot(s,s)))*(1.-w)*step(0.,q.y); }
 float d=dot(n,L)-L.z*.82; float toi=smoothstep(.10,-.62,d), sg=smoothstep(.10,.62,d);
 toi=max(toi,bo*.95);
 vec2 e2=tx*1.6; float c=texture(re2,uv+vec2(e2.x,0.)).a-texture(re2,uv-vec2(e2.x,0.)).a, f=texture(re2,uv+vec2(0.,e2.y)).a-texture(re2,uv-vec2(0.,e2.y)).a; vec2 g=-vec2(c,f); float mep=1.-texture(re2,uv).a;
 float vi=smoothstep(.10,.46,mep)*smoothstep(.15,.85,dot(normalize(g+1e-5),normalize(L.xy+1e-5)))*smoothstep(.05,.30,length(g));
 vec4 o=vec4(cT*toi*k.x,toi*k.x); vec4 mu=texture(re2,uv); float lum=dot(mu.rgb,vec3(.3,.59,.11))/max(.05,mu.a); float h=sg*k.y*(1.-toi)*smoothstep(.12,.62,lum); o=vec4(cS*h,h)+o*(1.-h); float v=vi*k.z; o=vec4(cV*v,v)+o*(1.-v); O=o; }`;
const _nho = [];
function _anhNho(i, c, w, h, q, mo) { // ban thu nho 1/q cua hinh c (w x h), lam mo mo px
  const nw = Math.max(2, Math.ceil(w / q)), nh = Math.max(2, Math.ceil(h / q)); let o = _nho[i]; if (!o) o = _nho[i] = cv(nw, nh);
  if (o.width !== nw || o.height !== nh) { o.width = nw; o.height = nh; } const x = o.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, nw, nh); if (mo) x.filter = `blur(${mo}px)`; x.drawImage(c, 0, 0, w, h, 0, 0, nw, nh); x.filter = 'none'; return o;
}
// c: canvas chua hinh (vung w x h), x: context cua no; s: ti le man hinh; dau: [x, y, rx, ry] tren c hoac null; datY: y mat dat tren c
// g: canvas dich, x0, y0: goc cua c tren g (de do bong)
function chieuSang(g, c, x, w, h, s, dau, chanX, datY, x0, y0) {
  const A = ASANG, q = 4, rong = clamp(26 * s / q, 1.2, 26), hep = clamp(5 * s / q, .7, 4);
  const n0 = _anhNho(2, c, w, h, q, 0), n1 = _anhNho(0, n0, n0.width, n0.height, 1, rong), n2 = _anhNho(1, n0, n0.width, n0.height, 1, hep); // thu nho mot lan roi moi lam mo: nhanh hon lam mo tu hinh lon
  if (A.nhuom) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = rgba(A.nhuom[0], A.nhuom[1] * .55); x.fillRect(0, 0, w, h); }
  const m = shade('khoi', F_KHOI, 0, 0, n1.width, n1.height, 1, { L: A.huong, cS: A.sang, cT: A.toi, cV: A.mauVien, k: [A.khoi, A.loe, A.vien, 0], dau: dau ? dau.map(v => v / q) : [0, 0, 0, 0], tx: [1 / n1.width, 1 / n1.height], uB: Math.max(1, rong * .9) }, { ref: n1, re2: n2 });
  x.globalCompositeOperation = 'source-atop'; x.drawImage(m, 0, 0, n1.width * q, n1.height * q); x.globalCompositeOperation = 'source-over';
  if (A.bong && g && datY != null) { // bong do: hinh nho nhuom toi, de nam xuong mat dat quanh chan
    const z = n2.getContext('2d'); z.globalCompositeOperation = 'source-in'; z.fillStyle = A.mauBong; z.fillRect(0, 0, n2.width, n2.height);
    const gx = x0 + chanX, gy = y0 + datY, B = A.bong; g.save(); g.globalAlpha *= B.a; g.transform(1, 0, -B.x, B.y, gx + B.x * datY - chanX, gy - B.y * datY); g.drawImage(n2, 0, 0, n2.width * q, n2.height * q); g.restore();
  }
}
// do vat dung tren dat: nhu at(), them khoi va bong do. box: [x0, y0, x1, y1] theo toa do cua vat (goc o mat dat khi Y = 0)
function vatSang(g, C, X, Y, Z, box, ve) {
  if (!ASANG) return at(g, C, X, Y, Z, ve); if (F + Z - C.cz < 60) return;
  const [sx, sy, s] = proj(C, X, Y, Z); lit(g, sx, sy, s, box, null, x => ve(x, s), { dat: proj(C, X, 0, Z)[1] });
}

// ---------- lop xa: suong va nha net ----------
const asMo = Z => !ASANG ? 0 : Z > 0 ? ASANG.mo * clamp((Z - 350) / 2200) : Z < -120 ? ASANG.mo * 1.4 * clamp((-Z - 120) / 400) : 0;
function asSuong(x, w, h, Z) { const a = ASANG.kSuong * clamp(Z / 3200); if (a <= .01) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = rgba(ASANG.suong, a); x.fillRect(0, 0, w, h); x.restore(); }

// ---------- mat dat ----------
// thay cho mang mau phang cua dat(): van dat bang shader, soi va co nho theo phoi canh, dai suong o chan troi
function matDatSang(g, C, c0, c1, o) {
  const A = ASANG, kind = o.kind || 'dat', top = Math.max(proj(C, 0, o.y, o.xa)[1], 0); if (top >= H) return; matDat(g, C, 0, { kind, a: mix(c0, c1, .18), b: mix(c0, c1, .62), d: o.d || sang(c0, .30), hz: mix(c0, A.suong, .25), wet: A.uot || 0, sd: 3, y: o.y, y0: top, K: .36 });
  if (o.rai !== false && kind === 'dat') rai(g, C, 'as-rai', 90, -1900, 1900, -420, 2600, (x, i, r1, r2) => {
    if (r1 < .6) { const r = 5 + r2 * 9; E(x, r * .5, r * .2, r * 1.2, r * .42, rgba(A.mauBong, .30)); E(x, 0, -r * .3, r, r * .62, mix(c0, c1, .75)); E(x, -r * .2, -r * .5, r * .55, r * .28, rgba(A.sang, .45)); }
    else co(x, 0, 0, .55 + r2 * .5, mix('#7f9a4a', c1, .38), 0, i); });
  const cao = 130, m = mix(c0, A.suong, .6); if (top > 0) { g.fillStyle = lg(g, 0, top, 0, top + cao, [rgba(m, A.kSuong * 1.1), rgba(m, 0)]); g.fillRect(0, top, W, cao); }
}

// ---------- hau ky cua goc ----------
function hauKySang(g, t) {
  const A = ASANG; if (!A) return;
  if (A.tia) tiaNang(g, A.tia.x, A.tia.y, A.tia.goc, A.tia.xoe, A.tia.dai, A.tia.col, A.tia.a, t);
  if (A.bloom) bloom(g, A.bloom); if (A.mau) grade(g, A.mau[1], A.mau[0], A.mau[2]);
}
