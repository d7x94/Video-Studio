// bia.js: anh bia 9:16 = mot khung cua phim (khong phu de) + tieu de lon. spec lay tu DU_AN/bia.json:
//   { t, z=1, fx=540, fy=960, dy=0, ty=430, lh=1.26, lines: [[chu, co, mau], ...] }
"use strict";
window.makeCover = (spec) => (g) => {
  let i = 0; while (i + 1 < FILM.shots.length && spec.t >= FILM.shots[i + 1].t0 - 1e-6) i++;
  window.__cover = true;
  g.save();
  const z = spec.z || 1, fx = spec.fx ?? 540, fy = spec.fy ?? 960, dy = spec.dy || 0;
  g.translate(540, 960 + dy); g.scale(z, z); g.translate(-fx, -fy);
  drawShot(g, FILM, i, spec.t);
  g.restore();
  if (!spec.lines) return;
  const top = spec.ty || 430;
  g.fillStyle = lin(g, 0, 0, 0, top + 380, [[0, "rgba(10,4,26,.62)"], [0.65, "rgba(10,4,26,.34)"], [1, "rgba(10,4,26,0)"]]); g.fillRect(0, 0, 1080, top + 380);
  let y = top;
  spec.lines.forEach(([str, size, col], k) => {
    g.font = `800 ${size}px ${TEXT_FONT}`; const w = g.measureText(str).width, s = Math.min(size, size * 960 / w);
    at(g, 540, y, k % 2 ? 0.02 : -0.025, 1, 1, () => text(g, str, 0, 0, s, col, { stroke: "#1c0d20", sw: s * 0.24, shadow: true }));
    y += s * (spec.lh || 1.26);
  });
};
