// player.js: san khau cho nhan vat chibi ve bang Python (chibipy). Cung cach goi voi chibi.js:
//   const C = createStage(svg, { width: 1080, height: 1920 });
//   C.setup((C) => { C.bg("phong-kiem-dich"); const thu = C.add("can-bo-thu", { x: 300, y: 1650, scale: 2.4, dir: 1 });
//                    C.at(T.s01, () => { thu.say(2.4); thu.act("wave", 2); thu.expr("happy", 2); }); });
//   function render(t) { C.render(t); }
// San khau mo phong tien tung buoc 1/60 giay, tua lui thi dung lai tu dau, nen moi khung la ham thuan cua t.
const NS = "http://www.w3.org/2000/svg";
const STEP = 1 / 60;
const sm = (u) => u * u * (3 - 2 * u);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const f2 = (v) => (Math.round(v * 100) / 100).toString();

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

/** Am luong loi doc (0..1) tu speech.js do inject.py sinh; null neu khong co. */
export function speechAt(t) {
  const S = window.SPEECH;
  if (!S || !S.env || !S.env.length) return null;
  const i = Math.floor(t * S.fps);
  return i >= 0 && i < S.env.length ? S.env[i] : 0;
}

export const CAST = Object.keys(ART.chars);
export const BACKGROUNDS = Object.keys(ART.bgs);

const EYE = { neutral: "open", happy: "happy", wink: "wink", deadpan: "flat", surprised: "wide", worried: "open", smug: "flat", angry: "open", sad: "open" };
const MOUTH = { neutral: "closed", happy: "smile", wink: "smile", deadpan: "closed", surprised: "O", worried: "sad", smug: "smirk", angry: "sad", sad: "sad" };
// [dy mat, goc may trai, goc may phai]
const BROW = { neutral: [0, 0, 0], happy: [-5, -3, 3], wink: [-4, 0, 3], deadpan: [4, 0, 0], surprised: [-12, 0, 0], worried: [-3, 14, -14], smug: [-2, 8, -4], angry: [4, -16, 16], sad: [2, 16, -16] };
const BLINKS = new Set(["neutral", "worried", "surprised", "sad"]);
const GESTURES = new Set(["wave", "point", "present", "talk", "bow", "nod"]);

class Actor {
  constructor(layer, id, o, idx, stage) {
    const A = ART.chars[id] || (window.CHIBIPY_BIEN_THE || {})[id];   // bien the: scripts/chibipy_bien_the.py ghi bien-the.js
    if (!A) throw new Error(`chibipy: chua ve nhan vat "${id}" (co: ${CAST.concat(Object.keys(window.CHIBIPY_BIEN_THE || {})).join(", ")})`);
    this.id = id; this.meta = A.meta; this.stage = stage;
    this.x = o.x; this.y = o.y; this.scale = o.scale ?? 2.4; this.dir = o.dir ?? 1; this.fx = this.dir;
    this.from = o.from ?? -Infinity; this.until = o.until ?? Infinity;
    this.tx = null; this.run = false; this.dist = 0; this.w = 0;
    this.sayA = 0; this.sayB = 0; this.ex = "neutral"; this.exUntil = Infinity; this.gest = null; this.phase = idx * 1.1;
    this.root = el("g", { "data-chibipy": id }, layer);
    this.pos = el("g", {}, this.root);
    this.body = el("g", {}, this.pos);
    this.body.innerHTML = A.svg;
    this.P = {};
    this.body.querySelectorAll("[data-p]").forEach((e) => { this.P[e.dataset.p] = e; });
    this.eyes = [...this.body.querySelectorAll("[data-e]")];
    this.mouths = [...this.body.querySelectorAll("[data-m]")];
    this.R = {};
    for (const nm of ["legL", "legR", "armF", "armB", "head", "lean", "case"]) {
      const p = this.P[nm]; if (p) this.R[nm] = p.querySelector(":scope > .r");
    }
  }
  // --- lenh cho kich ban
  say(d) { this.sayA = this.stage.time; this.sayB = this.stage.time + d; }
  noi(d) { this.say(d); }
  expr(name, d) { if (!BROW[name]) throw new Error(`chibipy: bieu cam "${name}" khong co (${Object.keys(BROW).join(", ")})`); this.ex = name; this.exUntil = d ? this.stage.time + d : Infinity; }
  act(name, d) { if (!GESTURES.has(name)) throw new Error(`chibipy: cu chi "${name}" khong co (${[...GESTURES].join(", ")})`); this.gest = { n: name, t0: this.stage.time, d }; }
  walkTo(x) { this.tx = x; this.run = false; }
  runTo(x) { this.tx = x; this.run = true; }
  face(d) { this.dir = d; }
  // --- cap nhat theo thoi gian
  update(now, dt, speech) {
    const m = this.meta, S = this.scale;
    let moving = false;
    if (this.tx !== null) {
      const d = this.tx - this.x;
      const step = Math.min(Math.abs(d), (this.run ? 2.3 : 1) * m.speed * S * dt);
      if (Math.abs(d) > 1e-6) { this.dir = Math.sign(d); this.x += Math.sign(d) * step; this.dist += step; moving = step > 1e-9; }
      if (Math.abs(this.tx - this.x) < 1e-6) { this.tx = null; }
    }
    this.w += ((moving ? 1 : 0) - this.w) * Math.min(1, dt * 14);
    this.fx += clamp(this.dir - this.fx, -dt / 0.16 * 2, dt / 0.16 * 2);
    const standing = 1 - clamp(this.w * 2, 0, 1);
    const ph = this.dist / (m.stride * S) * Math.PI * (this.run ? 0.8 : 1);
    const sw = Math.sin(ph) * this.w * (this.run ? 1.3 : 1);
    const bob = Math.abs(Math.sin(ph)) * (this.run ? 11 : 6) * this.w;
    const breath = 1 + 0.012 * Math.sin(now * 2.6 + this.phase);
    this.pos.setAttribute("transform", `translate(${f2(this.x)},${f2(this.y)}) scale(${f2(this.fx * S)},${f2(S)})`);
    this.body.setAttribute("transform", `translate(0,${f2(-bob)}) scale(1,${breath.toFixed(4)})`);
    // cu chi
    let aF = m.restF, hd = 0, lean = m.stoop;
    let g = this.gest;
    if (g && now - g.t0 >= g.d) { this.gest = g = null; }
    if (g) {
      const u = now - g.t0;
      const e = sm(clamp(Math.min(u / 0.3, (g.d - u) / 0.3), 0, 1)) * standing;
      if (g.n === "wave") aF = m.restF + (-150 + 16 * Math.sin(u * 16.3) - m.restF) * e;
      else if (g.n === "point") aF = m.restF + (-90 - m.restF) * e;
      else if (g.n === "present") aF = m.restF + (-65 + 6 * Math.sin(u * 6) - m.restF) * e;
      else if (g.n === "talk") aF = m.restF + (-38 + 12 * Math.sin(u * 7.5) - m.restF) * e;
      else if (g.n === "bow") lean += 24 * e;
      else if (g.n === "nod") hd += 9 * Math.sin(clamp(u / g.d, 0, 1) * Math.PI * 2) * standing;
    }
    // vung tay khi di (tay cam do thi giu nguyen)
    if (!g || g.n === "bow" || g.n === "nod") aF += -sw * 20;
    let aB = m.restB + (m.holdsLow || m.restB < 0 ? 0 : sw * 20);
    // bieu cam, mat, mieng
    if (now >= this.exUntil) { this.ex = "neutral"; this.exUntil = Infinity; }
    const ex = this.ex;
    const sp = speech(now);
    const saying = now >= this.sayA && now < this.sayB;
    let o = 0, shape = MOUTH[ex];
    if (saying) {
      o = sp !== null ? clamp(sp * 1.15, 0, 1)
        : Math.abs(Math.sin(now * 9.7 + 0.6 * Math.sin(now * 3.1))) * (0.55 + 0.45 * (0.5 + 0.5 * Math.sin(now * 2.3)));
      shape = o < 0.12 ? "closed" : o < 0.36 ? "E" : o < 0.7 ? "A" : "O";
    }
    const bl = (now + this.phase * 0.9) % 3.2;
    const blink = bl > 3.05 && BLINKS.has(ex);
    const eyeK = blink ? "closed" : EYE[ex];
    for (const e of this.eyes) e.style.display = e.dataset.e === eyeK ? "" : "none";
    for (const e of this.mouths) e.style.display = !m.mask && e.dataset.m === shape ? "" : "none";
    const br = BROW[ex];
    if (this.P.brL) this.P.brL.setAttribute("transform", `translate(-31,-214) rotate(${br[1]}) translate(31,214) translate(0,${br[0]})`);
    if (this.P.brR) this.P.brR.setAttribute("transform", `translate(31,-214) rotate(${br[2]}) translate(-31,214) translate(0,${br[0]})`);
    if (this.P.mask) this.P.mask.setAttribute("transform", `translate(0,-140) scale(1,${(1 + 0.07 * o).toFixed(3)}) translate(0,140)`);
    hd += saying ? Math.sin(now * 5.1) * 2.2 : Math.sin(now * 1.3 + this.phase) * 0.8;
    const rot = (nm, deg, extra) => { if (this.R[nm]) this.R[nm].setAttribute("transform", `${extra || ""}rotate(${deg.toFixed(2)})`); };
    rot("legL", sw * 26); rot("legR", -sw * 26);
    rot("armF", aF); rot("armB", aB); rot("head", hd); rot("lean", lean);
    if (this.R.case) rot("case", sw * 1.5, `translate(0,${f2(-Math.abs(Math.sin(ph * 2)) * 3 * this.w)}) `);
    this.root.style.display = now >= this.from - 1e-9 && now < this.until - 1e-9 ? "" : "none";
  }
}

export function createStage(svg, opt) {
  const { width, height } = opt;
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  const orient = width > height ? "landscape" : "portrait";
  const back = el("g", {}, svg), people = el("g", {}, svg), front = el("g", {}, svg);
  let setupFn = null, cast = [], cues = [], simT = 0, built = false, camSegs = [], shakes = [], cueT = null, clocks = [];
  const C = {
    svg, back, people, front, width, height,
    get time() { return simT; },
    setup(fn) { setupFn = fn; built = false; },
    bg(name) {
      const b = ART.bgs[name];
      if (!b) throw new Error(`chibipy: boi canh "${name}" khong co (${BACKGROUNDS.join(", ")})`);
      const g = el("g", { "data-boi-canh": name }, back);
      g.innerHTML = b[orient];
      g.querySelectorAll("[data-bg]").forEach((e) => clocks.push(e));
    },
    add(id, o) {
      const a = new Actor(people, id, o, cast.length, C);
      cast.push(a); return a;
    },
    at(t, fn) { cues.push({ t, fn, done: false }); },
    shade(opacity = 0.4, colour = "#0a0c14") {
      const defs = el("defs", {}, back);
      const rg = el("radialGradient", { id: "cp-vig", cx: 0.5, cy: 0.55, r: 0.75 }, defs);
      el("stop", { offset: 0.35, "stop-color": "#000", "stop-opacity": 0 }, rg);
      el("stop", { offset: 1, "stop-color": "#000", "stop-opacity": Math.min(0.85, opacity * 1.9) }, rg);
      el("rect", { width, height, fill: colour, opacity }, back);
      el("rect", { width, height, fill: "url(#cp-vig)" }, back);
    },
    cam(x, y, zoom = 1, giay = 0.8) { camSegs.push({ t0: cueT ?? simT, dur: Math.max(1e-6, giay), x, y, z: zoom }); },
    shake(amp = 14, giay = 0.5) { shakes.push({ t0: cueT ?? simT, amp, dur: Math.max(1e-6, giay) }); },
    render(t) {
      if (!built || t < simT - 1e-6) rebuild();
      fire(simT);
      while (simT < t - 1e-9) {
        const dt = Math.min(STEP, t - simT);
        simT += dt; fire(simT);
        for (const a of cast) a.update(simT, dt, speechAt);
      }
      applyCamera(simT);
      for (const e of clocks) {
        const cx = +e.dataset.cx, cy = +e.dataset.cy, r = e.dataset.bg === "clk-m" ? simT * 36 : simT * 3;
        e.setAttribute("transform", `rotate(${r.toFixed(2)} ${cx} ${cy})`);
      }
    },
  };
  const ease = (p) => p * p * (3 - 2 * p);
  function camAt(t) {
    const st = (i, at) => {
      if (i < 0) return { x: width / 2, y: height / 2, z: 1 };
      const s = camSegs[i], from = st(i - 1, s.t0), p = ease(clamp((at - s.t0) / s.dur, 0, 1));
      return { x: from.x + (s.x - from.x) * p, y: from.y + (s.y - from.y) * p, z: from.z + (s.z - from.z) * p };
    };
    let last = -1;
    for (let i = 0; i < camSegs.length; i++) if (camSegs[i].t0 <= t + 1e-9) last = i;
    return st(last, t);
  }
  function shakeAt(t) {
    let x = 0, y = 0, a = 0;
    for (const s of shakes) {
      const d = t - s.t0; if (d < 0 || d >= s.dur) continue;
      const e = (1 - d / s.dur) ** 2 * s.amp;
      x += e * (Math.sin(d * 47) + 0.5 * Math.sin(d * 83 + 1)) / 1.5; y += e * (Math.sin(d * 59 + 2) + 0.5 * Math.sin(d * 97 + 3)) / 1.5; a += e;
    }
    return { x, y, a };
  }
  function applyCamera(t) {
    const all = [{ g: people, k: 1 }, { g: front, k: 1 }, { g: back, k: 0.5 }];
    if (!camSegs.length && !shakes.length) { for (const l of all) l.g.removeAttribute("transform"); return; }
    const c = camAt(t), sh = shakeAt(t), over = 2 * sh.a / Math.min(width, height);
    for (const { g, k } of all) {
      const z = (1 + (c.z - 1) * k) * (1 + over * k);
      const cx = width / 2 + (c.x - width / 2) * k, cy = height / 2 + (c.y - height / 2) * k;
      g.setAttribute("transform", `translate(${f2(width / 2 + sh.x * k)} ${f2(height / 2 + sh.y * k)}) scale(${z.toFixed(5)}) translate(${f2(-cx)} ${f2(-cy)})`);
    }
  }
  function fire(now) {
    for (const q of cues) if (!q.done && q.t <= now + 1e-9) { q.done = true; cueT = q.t; try { q.fn(); } finally { cueT = null; } }
  }
  function rebuild() {
    for (const l of [back, people, front]) while (l.firstChild) l.removeChild(l.firstChild);
    camSegs = []; shakes = []; cast = []; cues = []; clocks = []; simT = 0;
    setupFn && setupFn(C);
    for (const a of cast) a.update(0, 0, speechAt);
    built = true;
  }
  return C;
}
