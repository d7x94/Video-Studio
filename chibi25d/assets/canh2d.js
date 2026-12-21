// canh2d.js: thu vien dung canh cho chibi25d (2.5D) (kieu chibipy). lap.py dan file nay vao dau khoi SETUP cua index.html,
// truoc canh.js cua video. Moi ham o day la ham THUAN cua t (khong Math.random, khong Date.now): stage chibipy dung lai tu dau khi tua.
// Dung:  const K = CANH2D;  K.keysL(...), K.ball.pos(...), K.camera(C, {...}), K.autoCam(tracks, opts) (may quay tu canh khung), K.tiles(...), K.pop(...), K.dust(...), K.ui(C), K.dog(...), K.khoi/K.roi/K.yTheo/K.trongKhung (chu thanh vat the)
var CANH2D = (function () {
  const NSV = "http://www.w3.org/2000/svg";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sm = (u) => u * u * (3 - 2 * u);
  const lerp = (a, b, u) => a + (b - a) * u;
  const f2 = (v) => (Math.round(v * 100) / 100).toString();
  // noi suy tuyen tinh qua cac moc [[t, gia tri], ...]
  const keysL = (ks, t) => {
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], (t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]));
    return ks[ks.length - 1][1];
  };
  const mk = (tag, attrs, parent) => { const e = document.createElementNS(NSV, tag); for (const k in attrs || {}) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const grp = (html, parent, attrs) => { const g = mk("g", attrs, parent); g.innerHTML = html; return g; };

  // ---- vat bay: parabol co nay va lan. it = {t0, x0, h0 (cao tren dat), vx, vy, spin}; tra {x, h, a} hoac null truoc t0
  const ball = {
    pos(it, t) {
      const tau = t - it.t0; if (tau < 0) return null;
      const g = 1900, e = 0.42; let x = it.x0, h = it.h0, vx = it.vx, vy = it.vy, rem = tau;
      for (let b = 0; b < 5; b++) {
        const t1 = (vy + Math.sqrt(vy * vy + 2 * g * h)) / g;
        if (rem < t1) return { x: x + vx * rem, h: Math.max(0, h + vy * rem - 0.5 * g * rem * rem), a: it.spin * tau };
        x += vx * t1; rem -= t1; vy = -(vy - g * t1) * e; h = 0;
        if (vy < 60) break;
      }
      const dec = 700, tr = Math.min(rem, Math.abs(vx) / dec);
      return { x: x + Math.sign(vx) * (Math.abs(vx) * tr - 0.5 * dec * tr * tr), h: 0, a: it.spin * tau };
    },
    // chon vx de vat dung lai o toa do tx (chia doi)
    solveVx(it, tx) {
      let lo = 50, hi = 2200;
      for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; it.vx = mid; const r = ball.pos(it, it.t0 + 6); if (r.x < tx) lo = mid; else hi = mid; }
      it.vx = (lo + hi) / 2; return it;
    },
    // tao cac vat bay: dom = lop svg (thuong C.front); it co them svg (chuoi), sc (ti le), xoay (true: xoay theo a)
    them(list, dom, svg, n, base, vxs, vys, sc, kind) {
      for (let i = 0; i < n; i++) list.push({ kind, t0: base.t0, x0: base.x0, h0: base.h0, vx: vxs[i], vy: vys[i], spin: (i % 2 ? 5 : -4) * (1 + i * 0.3), el: grp(svg, dom), sc });
    },
    ve(list, t, groundY) {
      for (const it of list) {
        const r = ball.pos(it, t);
        if (!r || t > it.t0 + 40) { it.el.style.display = "none"; continue; }
        it.el.style.display = "";
        it.el.setAttribute("transform", `translate(${f2(r.x)},${f2(groundY + 22 - r.h)}) rotate(${f2(it.xoay === false || it.kind === "orange" ? 0 : r.a * 0.2)}) scale(${it.sc})`);
      }
    },
  };

  // ---- may quay tu viet: F(u) -> {x, y, z} tai thoi diem u; segs = cac doan khong lam muot qua ranh gioi (cat canh).
  // lop people/front chay k=1, lop back (nen xa) k=0.5. shakes = [[t0, bien do px, giay]]. Tra ham ap(t) -> {x, y, z, cxb}.
  function camera(C, o) {
    const W = o.W || 1080, H = o.H || 1920, segs = o.segs, F = o.F, SHK = o.shakes || [];
    const camAt = (t) => {
      const sg = segs.find(([a, b]) => t >= a && t < b) || segs[segs.length - 1];
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (let s = -0.45; s <= 0.451; s += 0.075) { const r = F(clamp(t + s, sg[0], sg[1] - 1e-3)); sx += r.x; sy += r.y; sz += r.z; n++; }
      return { x: sx / n, y: sy / n, z: sz / n };
    };
    return function ap(t) {
      let shx = 0, shy = 0, sha = 0;
      for (const [t0, amp, dur] of SHK) {
        const d = t - t0; if (d < 0 || d >= dur) continue;
        const e = (1 - d / dur) ** 2 * amp;
        shx += e * (Math.sin(d * 47) + 0.5 * Math.sin(d * 83 + 1)) / 1.5;
        shy += e * (Math.sin(d * 59 + 2) + 0.5 * Math.sin(d * 97 + 3)) / 1.5;
        sha += e;
      }
      const c = camAt(t), over = 2 * sha / Math.min(W, H);
      for (const [g, k] of [[C.people, 1], [C.front, 1], [C.back, 0.5], ...(C.lopList || []).map((l) => [l.g, l.k])]) {
        const z = (1 + (c.z - 1) * k) * (1 + over * k), cx = W / 2 + (c.x - W / 2) * k, cy = H / 2 + (c.y - H / 2) * k;
        g.setAttribute("transform", `translate(${f2(W / 2 + shx * k)} ${f2(H / 2 + shy * k)}) scale(${z.toFixed(5)}) translate(${f2(-cx)} ${f2(-cy)})`);
      }
      return { x: c.x, y: c.y, z: c.z, cxb: W / 2 + (c.x - W / 2) * 0.5, cx: (k) => W / 2 + (c.x - W / 2) * k };
    };
  }


  // ---- may quay tu canh khung (thay cho tinh tay x, z): keo moi nguoi dang hien vao khung, cach mep >= margin (don vi the gioi)
  // F = K.autoCam(tracks, {y, zmin, zmax, margin, w, smooth, T, zfix, bias}); dung: K.camera(C, { F, segs: [[0, 99]], shakes })
  //   tracks = [{ x: (t) => toa do x, on?: (t) => co dang trong canh khong (mac dinh luon), w?: nua be rong than (mac dinh o.w = 110) }]
  //   zfix(t) -> z hoac null: ep do phong (vd can canh); bias(t) -> lech x them. Ham thuan cua t: lay mau 0.1 giay roi lam muot.
  const autoCam = (tracks, o) => {
    o = o || {};
    const dt = 0.1, T = o.T || 99, n = Math.ceil(T / dt) + 1, zmin = o.zmin || 0.6, zmax = o.zmax || 1.0, mg = o.margin === undefined ? 150 : o.margin;
    const sm0 = Math.max(1, Math.round((o.smooth || 0.8) / dt)), X = [], Z = [];
    for (let i = 0; i < n; i++) {
      const t = i * dt; let lo = 1e9, hi = -1e9;
      for (const k of tracks) { if (k.on && !k.on(t)) continue; const x = k.x(t), w = k.w || o.w || 110; lo = Math.min(lo, x - w); hi = Math.max(hi, x + w); }
      if (lo > hi) { lo = hi = (X.length ? X[X.length - 1] : 540); }
      const half = (hi - lo) / 2 + mg;
      X.push((lo + hi) / 2 + (o.bias ? o.bias(t) : 0)); Z.push(clamp(540 / half, zmin, zmax));
    }
    const minZ = Z.map((_, i) => { let m = 9; for (let j = Math.max(0, i - sm0); j <= Math.min(n - 1, i + sm0); j++) m = Math.min(m, Z[j]); return m; });
    const box = (A) => A.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - sm0); j <= Math.min(n - 1, i + sm0); j++) { s += A[j]; c++; } return s / c; });
    const XS = box(X), ZS = box(minZ);
    return (u) => {
      const f = clamp(u / dt, 0, n - 1.001), i = Math.floor(f), a = f - i;
      const z = o.zfix && o.zfix(u) != null ? o.zfix(u) : lerp(ZS[i], ZS[i + 1], a);
      return { x: lerp(XS[i], XS[i + 1], a), y: o.y || 1125, z };
    };
  };

  // ---- nen cuon vo han: n gach rong w trai quanh toa do may quay (x), moi gach = chuoi svg
  const tiles = (parent, svg, n) => Array.from({ length: n }, () => grp(svg, parent));
  const placeTiles = (list, w, x, margin, y) => {
    const i0 = Math.floor((x - margin) / w);
    list.forEach((g, i) => g.setAttribute("transform", `translate(${(i0 + i) * w},${y || 0})`));
  };

  // ---- phong nhieu lop 2.5D (dung bgXa, bgGiua, bgGan, tienCanh cua kho_ve.py): xa k=0.2, giua k=0.5, gan k=0.75, tien canh k=1.35 (dung truoc nhan vat).
  // const nen = K.nenLop(C, M, { tienCanh: true, tienCanhTu: 2.5 }); trong __POST: nen.ve(ap(t), t) voi ap = K.camera(...) (tienCanh: false de tat; tienCanhTu: giay bat dau hien). Thay cho K.tiles(C.back, M.bg, 3) + K.placeTiles(..., c.cxb, 700).
  const nenLop = (C, M, o) => {
    o = o || {};
    const kx = o.kXa === undefined ? 0.2 : o.kXa, kg = o.kGan === undefined ? 0.75 : o.kGan, kt = o.kTruoc === undefined ? 1.35 : o.kTruoc;
    const xa = tiles(C.lop(kx, "xa"), M.bgXa, 3), giua = tiles(C.back, M.bgGiua, 3), gan = tiles(C.lop(kg, "gan"), M.bgGan, 3);
    const gT = o.tienCanh === false ? null : C.lop(kt, "truoc"), truoc = gT ? tiles(gT, M.tienCanh, 3) : [];
    const tu = o.tienCanhTu === undefined ? 2.5 : o.tienCanhTu;   // tien canh chi hien tu giay nay (tieu de hien khoang 2 giay dau, khong de la che chu)
    const W = C.width || 1080, H = C.height || 1920;
    const zk = (c, k) => Math.max(0.05, 1 + (c.z - 1) * k);
    // le trai cua day gach = nua be rong khung nhin cua lop (theo do phong) + 60, toi thieu 700: may quay lui xa (z 0.6) thi lop gan khong ho mep trai
    const le = (c, k) => Math.max(700, W / 2 / zk(c, k) + 60);
    return {
      ve(c, t) {
        if (gT && t !== undefined) gT.style.display = t < tu ? "none" : "";
        placeTiles(xa, M.bgW, c.cx(kx), le(c, kx)); placeTiles(giua, M.bgW, c.cx(0.5), le(c, 0.5)); placeTiles(gan, M.bgW, c.cx(kg), le(c, kg));
        if (truoc.length) {
          // tien canh bam mep tren khung: o may quay mac dinh (y 1125, z 1) dung nhu ve; lui xa hay ha may thi canh la van ru tu mep tren, khong lo lung giua troi, khong tut xuong dai phu de
          const dy = (c.y - 1125) * kt + H / 2 * (1 - 1 / zk(c, kt));
          placeTiles(truoc, M.tienCanhW, c.cx(kt), Math.min(M.tienCanhW, W / 2 / zk(c, kt) + 60), dy);
        }
      },
    };
  };

  // ---- chu bat (ÁI!, UỲNH!): pops = [{t0, t1, el, at(t) -> {x,y}}]; pop() tao phan tu chu, popVe() ve moi khung
  const pop = (parent, txt, size, fill) => {
    const t = mk("text", { class: "pop-chu", "text-anchor": "middle", "font-family": "Be Vietnam Pro, sans-serif", "font-weight": 800, "font-size": size, fill, stroke: "#4a2c22", "stroke-width": Math.round(size / 6), "paint-order": "stroke", "stroke-linejoin": "round" }, parent);
    t.textContent = txt; return t;
  };
  const popVe = (pops, t) => {
    for (const p of pops) {
      if (t < p.t0 || t > p.t1) { p.el.style.display = "none"; continue; }
      const a = p.at(t), u = clamp((t - p.t0) / 0.18, 0, 1), s = 0.6 + 0.4 * sm(u) + 0.06 * Math.sin((t - p.t0) * 14), fade = clamp((p.t1 - t) / 0.2, 0, 1);
      p.el.style.display = ""; p.el.setAttribute("opacity", fade.toFixed(2));
      p.el.setAttribute("transform", `translate(${f2(a.x)},${f2(a.y)}) rotate(${f2(-4 + 5 * Math.sin(t * 9))}) scale(${s.toFixed(3)})`);
    }
  };

  // ---- bui duoi chan / khoi: moi tia sinh moi `pace` giay tai (x(ts), y(ts)) khi on(ts); song `life` giay, to dan tu r0 den r1 (px), troi len `rise` px/s
  const dust = (parent, svg, n) => Array.from({ length: n }, (_, k) => ({ k, el: grp(svg, parent) }));
  const dustVe = (list, t, o) => {
    const pace = o.pace || 0.09, life = o.life || 0.7;
    for (const p of list) {
      const ts = (Math.floor(t / pace) - p.k) * pace, age = t - ts;
      if (ts < (o.t0 || 0) || ts > (o.t1 === undefined ? 1e9 : o.t1) || age > life || age < 0 || !o.on(ts)) { p.el.style.display = "none"; continue; }
      const q = o.pos(ts), rr = ((o.r0 || 8) + age * (o.r1 === undefined ? 46 : o.r1)) / 22, op = (o.op || 0.65) * (1 - age / life);
      p.el.style.display = ""; p.el.setAttribute("opacity", op.toFixed(2));
      p.el.setAttribute("transform", `translate(${f2(q.x)},${f2(q.y - age * (o.rise === undefined ? 70 : o.rise))}) scale(${rr.toFixed(3)})`);
    }
  };

  // ---- lop giao dien dung yen theo man hinh (khong theo may quay): sepia hoi tuong, vang toi, nang am, vach tua lai, nhan "TUA LAI"
  function ui(C, W, H) {
    W = W || 1080; H = H || 1920;
    let g = C.svg.querySelector("#ui-moi"); if (g) g.remove();
    g = mk("g", { id: "ui-moi", "pointer-events": "none" }, C.svg);
    g.innerHTML = '<defs><radialGradient id="vg2" cx=".5" cy=".5" r=".75"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1608" stop-opacity=".62"/></radialGradient></defs>';
    const sepia = mk("rect", { width: W, height: H, fill: "#c9964f", opacity: 0, style: "mix-blend-mode:multiply" }, g);
    const vig = mk("rect", { width: W, height: H, fill: "url(#vg2)", opacity: 0 }, g);
    const warm = mk("rect", { width: W, height: H, fill: "#ffcf8a", opacity: 0 }, g);
    const bars = [0, 1, 2, 3, 4].map(() => mk("rect", { x: 0, width: W, height: 28, fill: "#fff", opacity: 0 }, g));
    const tag = mk("g", { opacity: 0 }, g);
    tag.innerHTML = '<path d="M 70 330 L 120 296 V 364 Z M 118 330 L 168 296 V 364 Z" fill="#fff" stroke="#4a2c22" stroke-width="7" stroke-linejoin="round"/><text x="198" y="352" font-family="Be Vietnam Pro, sans-serif" font-weight="800" font-size="76" fill="#fff" stroke="#4a2c22" stroke-width="12" paint-order="stroke" stroke-linejoin="round">TUA LẠI</text>';
    return {
      // hoiTuong = [t0, t1]; tuaLai = [t0, t1] (vach chay + nhan); nangSom: t bat dau am dan
      ve(t, o) {
        const rep = o.hoiTuong && t >= o.hoiTuong[0] && t < o.hoiTuong[1];
        sepia.setAttribute("opacity", rep ? 0.42 : 0); vig.setAttribute("opacity", rep ? 1 : 0);
        warm.setAttribute("opacity", o.amTu !== undefined && t >= o.amTu ? Math.min(0.14, (t - o.amTu) * 0.2) : 0);
        const rw = o.tuaLai && t >= o.tuaLai[0] && t < o.tuaLai[0] + 1.1;
        bars.forEach((b, i) => { if (!rw) { b.setAttribute("opacity", 0); return; } b.setAttribute("opacity", (0.34 * (1 - (t - o.tuaLai[0]) / 1.2)).toFixed(2)); b.setAttribute("y", f2(((t - o.tuaLai[0]) * 2100 + i * 420) % 1990 - 40)); });
        const tt = o.tuaLai ? o.tuaLai[1] : 0;
        tag.setAttribute("opacity", rep && o.tuaLai && t < tt ? (t < tt - 0.4 ? 1 : (tt - t) / 0.4) : 0);
      },
    };
  }

  // ---- con cho (hoac con vat bon chan co cung cau truc data-d): nhan M.dog = {run, sit}. d = {x, y, scale, dir, mode: idle|trot|run|sit, jump, carry, t, miengMo}
  function dog(M, parent) {
    const root = mk("g", {}, parent), tr = mk("g", {}, root);
    const run = grp(M.dog.run, tr), sit = grp(M.dog.sit, tr);
    const sr = sit.querySelector("[data-d=sitroot]"); if (sr) sr.style.display = "";
    const q = (r, n) => r.querySelector('[data-d="' + n + '"]');
    const rot = (r, n, deg) => { const p = q(r, n); if (!p) return; const e = p.querySelector(":scope > .r"); if (e) e.setAttribute("transform", `rotate(${deg.toFixed(2)})`); };
    return {
      root,
      ve(d) {
        const sitK = d.mode === "sit", t = d.t;
        run.style.display = sitK ? "none" : ""; sit.style.display = sitK ? "" : "none";
        tr.setAttribute("transform", `translate(${f2(d.x)},${f2(d.y - (d.jump || 0))}) scale(${f2(d.dir * d.scale)},${f2(d.scale)})`);
        root.querySelectorAll('[data-d="wl"]').forEach((e) => (e.style.display = d.carry ? "" : "none"));
        if (!sitK) {
          const gRun = d.mode === "run", gTrot = d.mode === "trot", jp = d.jump > 1 ? 1 : 0;
          const ph = (d.x / (gRun ? 170 : 120)) * Math.PI * 2, A = gRun ? 40 : gTrot ? 22 : 0;
          const lg = (n, off) => rot(run, n, jp ? (n[3] === "F" ? -38 : 38) : A * Math.sin(ph + off));
          lg("legFF", 0); lg("legFN", 0.5); lg("legBF", Math.PI); lg("legBN", Math.PI + 0.5);
          const bob = gRun ? -Math.abs(Math.sin(ph)) * 10 : gTrot ? -Math.abs(Math.sin(ph)) * 4 : Math.sin(t * 2.4) * 1.2;
          q(run, "body").setAttribute("transform", `translate(0,${f2(bob)}) rotate(${jp ? -10 : gRun ? -3 : 0} 0 -60)`);
          rot(run, "head", jp ? -10 : gRun ? -5 + 4 * Math.sin(ph * 2) : 2 * Math.sin(t * 1.7));
          rot(run, "ear", 16 + (gRun || jp ? 20 + 12 * Math.sin(ph * 2) : 4 * Math.sin(t * 2)));
          rot(run, "tail", gRun ? 14 + 10 * Math.sin(ph * 3) : 10 + 22 * Math.sin(t * 17));
          const open = d.miengMo === undefined ? (gRun || (d.mode === "idle" && !d.carry)) : d.miengMo;
          q(run, "mc").style.display = open ? "none" : ""; q(run, "mo").style.display = open ? "" : "none";
        } else {
          rot(sit, "stail", 10 + 26 * Math.sin(t * 19)); rot(sit, "shead", 3 * Math.sin(t * 1.9)); rot(sit, "sear", 10 + 4 * Math.sin(t * 2.3));
          const open = d.miengMo === undefined ? true : d.miengMo;
          q(sit, "smc").style.display = open ? "none" : ""; q(sit, "smo").style.display = open ? "" : "none";
        }
      },
    };
  }

  // ---- vat the chu (phu de thanh khoi): khoi, roi tu tren xuong, ep toa do y cua nhan vat, kiem tra nam tron trong khung
  // khoi(parent, "chu", w, h, size, fill, tcol) -> { g, tx }: khoi bo tron co chu; goc toa do o giua canh DUOI (dat bang translate(x, y_mat_dat)).
  const khoi = (parent, txt, w, h, size, fill, tcol) => {
    const g = mk("g", {}, parent);
    mk("rect", { x: -w / 2, y: -h, width: w, height: h, rx: 14, fill: fill || "#3a2a1e", stroke: "#4a2c22", "stroke-width": 5 }, g);
    const tx = mk("text", { x: 0, y: -h / 2 + size * 0.36, "text-anchor": "middle", "font-family": "Be Vietnam Pro, sans-serif", "font-weight": 800, "font-size": size, fill: tcol || "#fff" }, g);
    tx.textContent = txt;
    return { g, tx };
  };
  // roi(t, tl, H0): do cao them (px, duong = cao hon mat dat) cua vat roi xuong cham dat dung luc tl (nay nhe sau do); null truoc luc tha (tl - 0.45)
  const roi = (t, tl, H0) => {
    const tau = t - tl;
    if (tau < -0.45) return null;
    if (tau < 0) return H0 * (1 - ((tau + 0.45) / 0.45) ** 2);
    return tau < 0.14 ? 14 * Math.sin(Math.PI * tau / 0.14) : 0;
  };
  // yTheo(actor, fn): ep toa do y cua nhan vat theo ham thuan fn(t) (thay cho y co dinh): nhan vat "leo" bac thang, dung tren vat di dong.
  // chibipy chua co cu chi leo: cho nhan vat walkTo tren truc x (nen dung Plan) va de fn tra y theo x du doan Plan.x(t) va t.
  const yTheo = (actor, fn, C) => Object.defineProperty(actor, "y", { get() { return fn(C.time); }, set() {}, configurable: true });
  // trongKhung(c, xa, xb, ya, yb): hop (the gioi) nam tron trong khung may quay c = {x, y, z}; dung de tat chu khi bi mep khung cat (tranh text_box_overflow)
  const trongKhung = (c, xa, xb, ya, yb, W, H) => {
    W = W || 1080; H = H || 1920;
    return xa > c.x - (W / 2) / c.z + 6 && xb < c.x + (W / 2) / c.z - 6 && ya > c.y - (H / 2) / c.z + 6 && yb < c.y + (H / 2) / c.z - 6;
  };

  return { NSV, clamp, sm, lerp, f2, keysL, mk, grp, ball, camera, tiles, placeTiles, nenLop, autoCam, pop, popVe, dust, dustVe, ui, dog, khoi, roi, yTheo, trongKhung };
})();
