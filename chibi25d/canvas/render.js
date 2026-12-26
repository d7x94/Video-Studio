// render.js: ve phim canvas bang Chromium.
//   node render.js DU_AN snap 0,3.2,10 [ten]      -> DU_AN/qa/snap/<ten>-*.png
//   node render.js DU_AN video RA.mp4 [workers]   -> video khong tieng + giong doc
//   node render.js DU_AN sfx                      -> DU_AN/audio/sfx.json
//   node render.js DU_AN cover [RA.png]           -> anh bia theo DU_AN/bia.json (mac dinh DU_AN/bia_9x16.png)
// DU_AN/scene.js dat window.FILM. Can playwright va @fontsource/baloo-2 (setup.sh cung thu muc) trong $STUDIO_TOOLS.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const TOOLS = process.env.STUDIO_TOOLS || path.join(require("os").homedir(), "studio/.tools");
const { chromium } = require(path.join(TOOLS, "node_modules/playwright"));
const ROOT = __dirname;
const FPS = 30;

function dataFor(proj) {
  const tl = JSON.parse(fs.readFileSync(path.join(proj, "timeline.json")));
  const moc = JSON.parse(fs.readFileSync(path.join(proj, "moc-tu.json")));
  const env = JSON.parse(fs.readFileSync(path.join(proj, "audio/env.json")));
  const scenes = tl.scenes.map((s) => ({ id: s.id, start: s.start, dur: s.duration, vstart: s.visual_start, vend: s.visual_start + s.visual_duration, words: moc.scenes.find((m) => m.id === s.id).sub }));
  return { total: tl.total, scenes, env };
}

async function open(proj) {
  const opt = { args: ["--font-render-hinting=none"] };
  const exe = process.env.HYPERFRAMES_BROWSER_PATH;
  // Chromium cua playwright neu co, khong thi trinh duyet ma HyperFrames dang dung
  const browser = await chromium.launch(opt).catch((e) => { if (!exe) throw e; return chromium.launch({ ...opt, executablePath: exe }); });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on("pageerror", (e) => { console.error("[page]", e.stack || e.message); process.exitCode = 1; });
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.error("[console]", m.text()); });
  const fontDir = path.join(TOOLS, "node_modules/@fontsource/baloo-2/files");
  const faces = ["latin", "latin-ext", "vietnamese"].flatMap((sub) => [600, 800].map((w) => {
    const range = { latin: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD", "latin-ext": "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF", vietnamese: "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB" }[sub];
    const b64 = fs.readFileSync(path.join(fontDir, `baloo-2-${sub}-${w}-normal.woff2`)).toString("base64");
    return `@font-face{font-family:Baloo;font-weight:${w};src:url(data:font/woff2;base64,${b64}) format('woff2');unicode-range:${range}}`;
  }));
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${faces.join("")}html,body{margin:0;padding:0;background:#000}canvas{display:block}</style></head><body><canvas id="c" width="1080" height="1920"></canvas></body></html>`);
  await page.evaluate(async () => { await document.fonts.load("800 60px Baloo", "Ấp ừ ỗ Đ abc"); await document.fonts.load("600 60px Baloo", "Ấp ừ ỗ Đ abc"); });
  await page.addScriptTag({ content: "window.DATA = " + JSON.stringify(dataFor(proj)) + ";" });
  for (const f of [...["core", "chibi", "props", "common", "film"].map((n) => path.join(ROOT, "engine", n + ".js")), path.join(proj, "scene.js")]) {
    await page.addScriptTag({ content: fs.readFileSync(f, "utf8") + `\n//# sourceURL=${path.basename(f)}` });
  }
  if (process.exitCode) { await browser.close(); throw new Error("scene.js loi, xem dong [page] o tren"); }
  await page.evaluate(() => { window.__g = document.getElementById("c").getContext("2d", { alpha: false }); window.__frame = (t, q) => { renderAt(window.__g, window.FILM, t); return document.getElementById("c").toDataURL(q ? "image/jpeg" : "image/png", q); }; });
  return { browser, page };
}

const buf = (url) => Buffer.from(url.slice(url.indexOf(",") + 1), "base64");

async function snap(proj, times, name) {
  const { browser, page } = await open(proj);
  const dir = path.join(proj, "qa/snap"); fs.mkdirSync(dir, { recursive: true });
  for (const t of times) {
    const url = await page.evaluate((t) => window.__frame(t), t);
    fs.writeFileSync(path.join(dir, `${name}-${t.toFixed(2).padStart(6, "0")}.png`), buf(url));
  }
  await browser.close();
}

async function segment(proj, out, from, to) {
  const { browser, page } = await open(proj);
  const ff = cp.spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-threads", "2", out], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((res, rej) => ff.on("close", (c) => (c ? rej(new Error("ffmpeg " + c)) : res())));
  for (let n = from; n < to; n++) {
    const url = await page.evaluate((t) => window.__frame(t, 0.97), n / FPS);
    if (!ff.stdin.write(buf(url))) await new Promise((r) => ff.stdin.once("drain", r));
    if ((n - from) % 150 === 0) console.log(`${path.basename(out)} ${n - from}/${to - from}`);
  }
  ff.stdin.end(); await done; await browser.close();
}

async function video(proj, out, workers) {
  const total = dataFor(proj).total, frames = Math.round(total * FPS), tmp = path.join(proj, "renders/seg"); fs.mkdirSync(tmp, { recursive: true });
  const per = Math.ceil(frames / workers), jobs = [], segs = [];
  for (let i = 0; i < workers; i++) {
    const f = path.join(tmp, `seg${i}.mp4`); segs.push(f);
    jobs.push(new Promise((res, rej) => cp.fork(__filename, [proj, "seg", f, String(i * per), String(Math.min(frames, (i + 1) * per))]).on("exit", (c) => (c ? rej(new Error("seg " + i + " loi " + c)) : res()))));
  }
  await Promise.all(jobs);
  const list = path.join(tmp, "list.txt"); fs.writeFileSync(list, segs.map((s) => `file '${path.resolve(s)}'`).join("\n"));
  cp.execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-i", path.join(proj, "voiceover.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "apad", "-t", (frames / FPS).toFixed(3), "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", out]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("OK", out);
}

(async () => {
  const [proj0, mode, a, b, c] = process.argv.slice(2);
  const proj = path.resolve(proj0);
  if (mode === "snap") await snap(proj, a.split(",").map(Number), b || "f");
  else if (mode === "video") await video(proj, path.resolve(a), Number(b || Math.min(4, require("os").cpus().length)));
  else if (mode === "seg") await segment(proj, a, Number(b), Number(c));
  else if (mode === "cover") {
    const { browser, page } = await open(proj);
    await page.addScriptTag({ content: fs.readFileSync(path.join(ROOT, "engine/bia.js"), "utf8") });
    await page.addScriptTag({ content: "window.FILM.cover = makeCover(" + fs.readFileSync(path.join(proj, "bia.json"), "utf8") + ");" });
    const url = await page.evaluate(() => { window.FILM.cover(window.__g); return document.getElementById("c").toDataURL("image/png"); });
    fs.writeFileSync(a ? path.resolve(a) : path.join(proj, "bia_9x16.png"), buf(url)); await browser.close();
  } else if (mode === "sfx") {
    const { browser, page } = await open(proj);
    const s = await page.evaluate(() => ({ sfx: window.FILM.sfx || [], shots: window.FILM.shots.map((s) => [s.t0, s.trans || "cut"]) }));
    fs.writeFileSync(path.join(proj, "audio/sfx.json"), JSON.stringify(s)); await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
