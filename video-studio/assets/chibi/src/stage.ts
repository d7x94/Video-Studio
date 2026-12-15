// stage.ts: san khau chibi cho HyperFrames. Giong stage line-art: mo phong tien tung buoc 1/60 giay,
// tua lui thi dung lai tu dau, nen moi khung la ham thuan cua t.
//
//   const C = createChibiStage(svg, { width: 1080, height: 1920 });
//   C.setup((C) => {
//     const thu = C.add("can-bo-thu", { x: 330, y: 1700, scale: 2.6 });
//     C.at(T.s01, () => thu.say(2.4));
//   });
//   function render(t) { C.render(t); }
import type { Spec } from '../../lineart/src/cast/rig.ts';
import { byId } from '../../lineart/src/cast/roster.ts';
import { danPhuById } from './dan-phu.ts';
import { withSkin } from '../../lineart/src/cast/skins.ts';
import { applyTinhCach, type Dien } from '../../lineart/src/cast/tinh-cach.ts';
import { createChibi, type Chibi, type ChibiOptions } from './rig.ts';
import { el, fill, line, f, OUT, W } from './svg.ts';

export interface ChibiStage {
  svg: SVGSVGElement;
  back: SVGGElement; people: SVGGElement; front: SVGGElement;
  width: number; height: number;
  setup(fn: (C: ChibiStage) => void): void;
  add(who: string | Spec, opt: ChibiOptions): Chibi & Dien;
  at(t: number, fn: () => void): void;
  render(t: number): void;
  /** Lam toi canh (dem, phong toi): lop toi va vien toi phu len nen, nam sau nhan vat. */
  shade(opacity?: number, colour?: string): void;
  /** Ghe dai cho nhan vat ngoi. y: mat dat; seat: chieu cao mat ghe theo don vi hinh (que 60, chibi 30; tre em nhan 0,7). */
  bench(x: number, y: number, scale: number, width?: number, seat?: number): void;
  /**
   * Lop nen rieng cho thi sai 2.5D. k: he so theo may (0 = dung yen, 1 = di cung nhan vat, nho hon 1 = xa, truot cham;
   * lon hon 1 = gan, truot nhanh). over=true dat lop truoc nhan vat va tren C.front (tien canh). Lop tao theo thu tu goi, lop sau nam tren.
   */
  layer(k: number, over?: boolean): SVGGElement;
  /** Dua may toi tam (x, y) (toa do hinh) voi do phong zoom trong `giay` giay (mem hai dau). Goi trong C.at hoac SETUP. */
  cam(x: number, y: number, zoom?: number, giay?: number): void;
  /** Lac may khi va cham: bien do `amp` px, tat dan trong `giay` giay. Tu phong nhe de khong lo vien. */
  shake(amp?: number, giay?: number): void;
  readonly time: number;
}

const STEP = 1 / 60;

/** Am luong loi doc (0..1) tu speech.js do inject.py sinh; null neu khong co. */
export function speechAt(t: number): number | null {
  const S = (window as unknown as { SPEECH?: { fps: number; env: number[] } }).SPEECH;
  if (!S) return null;
  const i = Math.floor(t * S.fps);
  return i >= 0 && i < S.env.length ? S.env[i] : 0;
}

export function createChibiStage(svg: SVGSVGElement, opt: { width: number; height: number; sticker?: number }): ChibiStage {
  const { width, height } = opt;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  const sticker = opt.sticker ?? 7;
  const back = el('g', {}, svg), people = el('g', {}, svg), front = el('g', {}, svg);
  // Lop tien canh (C.layer(k, true)) nam rieng tren C.front, khong long trong front: front da theo may k = 1, long vao se dich hai lan.
  const fore = el('g', {}, svg);
  let setupFn: ((C: ChibiStage) => void) | null = null;
  let cast: Chibi[] = [];
  let cues: Array<{ t: number; fn: () => void; done: boolean }> = [];
  let simT = 0, built = false, n = 0;
  const windows: Array<[Chibi, number, number]> = [];
  // May: ham thuan cua t tu danh sach doan va cu lac (tao lai khi rebuild), nen tua lui van dung.
  let layers: Array<{ g: SVGGElement; k: number }> = [];
  let camSegs: Array<{ t0: number; dur: number; x: number; y: number; z: number }> = [];
  let shakes: Array<{ t0: number; amp: number; dur: number }> = [];
  let ground: SVGGElement | null = null;
  // Gio hen cua cue dang chay: C.cam, C.shake lay moc nay thay cho simT (simT phu thuoc luoi buoc khi tua).
  let cueT: number | null = null;
  const spans: Record<string, Array<[number, number, boolean]>> = {};
  function checkWindow(id: string, w0: number, w1: number, windowed: boolean) {
    if (!(w0 < w1)) throw new Error(`${id}: from (${w0}) phai nho hon until (${w1})`);
    const list = (spans[id] ??= []);
    // Chi kiem khi co ban dung from/until (video cu dat cung nhan vat hai lan khong khung hien van chay nhu truoc).
    for (const [a, b, wd] of list) if ((windowed || wd) && w0 < b - 1e-9 && a < w1 - 1e-9)
      throw new Error(`${id} da co tren san khau trong khoang ${a}..${b}: mot nhan vat chi hien mot ban cung luc (doi skin thi dat from/until noi tiep)`);
    list.push([w0, w1, windowed]);
  }

  const C: ChibiStage = {
    svg, back, people, front, width, height,
    get time() { return simT; },
    setup(fn) { setupFn = fn; built = false; },
    add(who, o) {
      const spec = withSkin(typeof who === 'string' ? (danPhuById(who) ?? byId(who)) : who, o.skin);
      const w0 = o.from ?? -Infinity, w1 = o.until ?? Infinity;
      checkWindow(spec.id, w0, w1, o.from !== undefined || o.until !== undefined);
      const c = applyTinhCach(createChibi(people, spec, o, `ch${n++}`, sticker), o.tinhCach);
      cast.push(c);
      if (o.from !== undefined || o.until !== undefined) windows.push([c, w0, w1]);
      return c;
    },
    at(t, fn) { cues.push({ t, fn, done: false }); },
    shade(opacity = 0.4, colour = '#0a0c14') {
      const defs = el('defs', {}, back);
      const rg = el('radialGradient', { id: 'cb-vig', cx: 0.5, cy: 0.55, r: 0.75 }, defs);
      el('stop', { offset: 0.35, 'stop-color': '#000', 'stop-opacity': 0 }, rg);
      el('stop', { offset: 1, 'stop-color': '#000', 'stop-opacity': Math.min(0.85, opacity * 1.9) }, rg);
      el('rect', { width, height, fill: colour, opacity }, back);
      el('rect', { width, height, fill: 'url(#cb-vig)' }, back);
    },
    layer(k, over = false) {
      const g = el('g', {}, over ? fore : back);
      layers.push({ g, k });
      return g;
    },
    cam(x, y, zoom = 1, giay = 0.8) {
      camSegs.push({ t0: cueT ?? simT, dur: Math.max(1e-6, giay), x, y, z: zoom });
    },
    shake(amp = 14, giay = 0.5) {
      shakes.push({ t0: cueT ?? simT, amp, dur: Math.max(1e-6, giay) });
    },
    bench(x, y, scale, w = 170, seat = 60) {
      ground ??= C.layer(1);
      const b = el('g', { transform: `translate(${f(x)} ${f(y)}) scale(${f(scale)})` }, ground);
      const top = -seat;
      for (const sd of [-1, 1]) line(b, `M${sd * (w / 2 - 14)} ${top} L${sd * (w / 2 - 14)} 0`, W * 1.4, OUT);
      fill(b, `M${-w / 2} ${top - 12} L${w / 2} ${top - 12} L${w / 2} ${top + 4} L${-w / 2} ${top + 4} Z`, '#8a6a4a');
      line(b, `M${-w / 2 + 6} ${top - 4} L${w / 2 - 6} ${top - 4}`, W * 0.4, '#5e4630');
    },
    render(t) {
      if (!built || t < simT - 1e-6) rebuild();
      fire(simT);
      while (simT < t - 1e-9) {
        const dt = Math.min(STEP, t - simT);
        simT += dt;
        fire(simT);
        for (const c of cast) c.update(simT, dt, speechAt);
      }
      applyCamera(simT);
      for (const [c, w0, w1] of windows) c.root.style.display = simT >= w0 - 1e-9 && simT < w1 - 1e-9 ? '' : 'none';
    },
  };
  const ease = (p: number) => p * p * (3 - 2 * p);
  /** Trang thai may tai t: moi doan di tu trang thai luc doan bat dau (dang do hay da xong) toi dich. */
  function camAt(t: number) {
    const st = (i: number, at: number): { x: number; y: number; z: number } => {
      if (i < 0) return { x: width / 2, y: height / 2, z: 1 };
      const s = camSegs[i], from = st(i - 1, s.t0);
      const p = ease(Math.max(0, Math.min(1, (at - s.t0) / s.dur)));
      return { x: from.x + (s.x - from.x) * p, y: from.y + (s.y - from.y) * p, z: from.z + (s.z - from.z) * p };
    };
    let last = -1;
    for (let i = 0; i < camSegs.length; i++) if (camSegs[i].t0 <= t + 1e-9) last = i;
    return st(last, t);
  }
  function shakeAt(t: number) {
    let x = 0, y = 0, a = 0;
    for (const s of shakes) {
      const d = t - s.t0;
      if (d < 0 || d >= s.dur) continue;
      const e = (1 - d / s.dur) ** 2 * s.amp;
      x += e * (Math.sin(d * 47) + 0.5 * Math.sin(d * 83 + 1)) / 1.5;
      y += e * (Math.sin(d * 59 + 2) + 0.5 * Math.sin(d * 97 + 3)) / 1.5;
      a += e;
    }
    return { x, y, a };
  }
  const r = (n: number, d = 2) => n.toFixed(d);
  function applyCamera(t: number) {
    const all = [{ g: people, k: 1 }, { g: front, k: 1 }, ...layers];
    if (!camSegs.length && !shakes.length) { for (const l of all) l.g.removeAttribute('transform'); return; }
    const c = camAt(t), sh = shakeAt(t);
    const over = 2 * sh.a / Math.min(width, height);
    for (const { g, k } of all) {
      if (k === 0) { g.removeAttribute('transform'); continue; }
      const z = (1 + (c.z - 1) * k) * (1 + over * k);
      const cx = width / 2 + (c.x - width / 2) * k, cy = height / 2 + (c.y - height / 2) * k;
      g.setAttribute('transform',
        `translate(${r(width / 2 + sh.x * k)} ${r(height / 2 + sh.y * k)}) scale(${r(z, 5)}) translate(${r(-cx)} ${r(-cy)})`);
    }
  }
  function fire(now: number) {
    for (const q of cues) if (!q.done && q.t <= now + 1e-9) {
      q.done = true; cueT = q.t;
      try { q.fn(); } finally { cueT = null; }
    }
  }
  function rebuild() {
    for (const layer of [back, people, front, fore]) while (layer.firstChild) layer.removeChild(layer.firstChild);
    layers = []; camSegs = []; shakes = []; ground = null;
    cast = []; cues = []; simT = 0; n = 0; windows.length = 0;
    for (const k of Object.keys(spans)) delete spans[k];
    setupFn?.(C);
    for (const c of cast) c.update(0, 0, speechAt);
    built = true;
  }
  return C;
}
