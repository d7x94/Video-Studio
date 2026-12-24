// Mau bo dung hq: ngan, chi de xem cach viet (API: references/hq.md)
const ONG = nv({ age: 'old', hairStyle: 'short', hair: '#d9d4e0', shirt: '#4c8c7a', shirtType: 'baba', pants: '#3d3550', seed: 3, mustache: '#cfc9d6' });
const BIN = nv({ age: 'kid', hairStyle: 'spiky', hair: '#3a2430', shirt: '#ff8a3d', shorts: true, pants: '#35508c', seed: 7 });

// san truoc hien: troi, doi, nha, san
function san(g, C, t, toiTroi) {
  troi(g, toiTroi ? ['#4a5578', '#7c86a8', '#aab0c4'] : ['#59b7ee', '#ffd9a0', '#ffb07a']);
  may(g, 240 + t * 8, 330, 1.3, 3); may(g, 860 + t * 5, 500, 1, 9);
  layer(g, C, 'doi', 2600, [-2400, -900, 2400, 200], x => { doi(x, -260, 90, '#7fb98a', '#4f8a72', 4, -2400, 2400); });
  layer(g, C, 'nha', 500, [-1100, -1100, 1100, 100], x => { nha(x, -240, 40, 640, 560); raoTre(x, 230, 1000, 20, 150); });
  dat(g, C, '#d9a06a', '#9a5f4a');
  at(g, C, 0, 0, 60, x => { tanLa(x, 520, -420, 190, 150, ['#2f7a55', '#4ea56a', '#8fd07a'], 11); cayThan(x, 520, 40, 380, 46, '#7a4a3a', 5); });
}
function ghe(g, C, X, s = 1) { at(g, C, X, 0, 0, x => { x.scale(s, s); const go = '#d6803a', v = toi(go, .5);
  for (const px of [-70, 52]) { R(x, px, -120, 20, 120, 8, go); St(x, 6, v); }
  R(x, -88, -148, 180, 40, 14, sang(go, .12)); St(x, 7, v); R(x, -84, -300, 22, 160, 8, go); St(x, 6, v); R(x, -84, -300, 130, 44, 14, go); St(x, 6, v); }); }
function mua2(g, t) { mua(g, t, 160, 5); }

const VIDEO = {
  title: 'CHIẾC GHẾ|ĐỂ PHẦN', accent: '#ffd84a', titleY: 300, titleSize: 108, subY: 1520, music: 'nhe-nhang',
  shots: (Q, QE, SC) => {
    const goc = (t0, cam, ve, o = {}) => ({ t: t0, ...o, draw(g, t, u) { const C = makeCam(cam(u)); san(g, C, t, o.mua); ve(g, C, t, u); if (o.mua) mua2(g, t); vignette(g); } });
    const toanOng = u => ({ x: 0, y: -330, z: lerp(1.5, 1.7, eio(u.k)) });
    return [
      goc(0, toanOng, (g, C, t) => { ghe(g, C, 130); actor(g, C, ONG, { t, x: -110, face: .5, expr: 'smile', lean: .12, hr: [120 + Math.sin(t * 7) * 30, 40], kr: 'open' }); }),
      goc(SC(2), u => ({ x: 40, y: -300, z: lerp(1.8, 2.0, u.k) }), (g, C, t) => { ghe(g, C, 40); actor(g, C, ONG, { t, x: -190, face: .4, expr: 'det', hr: [90, -30] }); actor(g, C, BIN, { t, x: 230, face: -.6, expr: 'surprise' }); }, { in: 'whip' }),
      goc(SC(3), u => ({ x: 0, y: -340, z: lerp(1.55, 1.75, u.k) }), (g, C, t, u) => { const x = lerp(220, -220, eio(seg(u.a, .6, u.d))); ghe(g, C, x + 90, .8); actor(g, C, ONG, { t, x, face: -.8, walk: t * 1.6, run: true, expr: 'worry', hr: [80, 20], hl: [-20, 20] }); }, { in: 'flash', mua: true }),
      goc(SC(4), u => ({ x: 120, y: -250, z: lerp(2.3, 2.5, u.k) }), (g, C, t) => { ghe(g, C, -60); actor(g, C, BIN, { t, x: 140, face: -.5, expr: 'grumpy', talk: noi(t, 4), hl: [-30, 40], hr: [30, 40] }); }, { in: 'whip' }),
      goc(Q(4, 'ông', 2), u => ({ x: -100, y: -330, z: lerp(2.0, 2.15, u.k) }), (g, C, t) => { actor(g, C, ONG, { t, x: -110, face: .3, expr: 'tender', nod: Math.sin(t * 3) * .4 }); }),
      goc(SC(5), u => ({ x: 0, y: -260, z: lerp(1.9, 2.3, eio(u.k)) }), (g, C, t, u) => { ghe(g, C, 0); actor(g, C, BIN, { t, x: lerp(260, 0, eio(seg(u.a, 0, 1.2))), face: -.3, sit: seg(u.a, 1.1, 1.6), expr: u.a > 2 ? 'surprise' : 'smug' });
        const [sx, sy] = proj(C, 0, -330, 0); sfxChu(g, 'CỌT KẸT!', sx, sy, t, Q(5, 'cọt'), 1.2); }),
      goc(Q(5, 'lộ'), u => ({ x: 0, y: -150, z: lerp(3.2, 3.6, u.k) }), (g, C, t, u) => { ghe(g, C, 0); at(g, C, 4, -128, 0, x => { R(x, -70, -16, 140, 32, 8, '#fff0d0'); chu(x, 'CHO BIN', 0, 1, 24, { fill: '#7a3b1f', lw: 0 }); }); const [sx, sy] = proj(C, 4, -128, 0); glow(g, sx, sy, 260, '#ffd84a', .35 * seg(u.a, 0, .6)); }, { in: 'dissolve' }),
      goc(SC(6), u => ({ x: -40, y: -320, z: lerp(1.9, 2.1, u.k) }), (g, C, t) => { ghe(g, C, 70, .9); actor(g, C, ONG, { t, x: -130, face: .5, expr: 'tender', crouch: .5, hr: [110 + Math.sin(t * 9) * 25, 30] }); }, { in: 'fade' }),
      goc(SC(7), u => ({ x: 20, y: -310, z: lerp(2.0, 2.3, u.k) }), (g, C, t) => { actor(g, C, ONG, { t, x: -130, face: .6, expr: 'happy', hr: [100, 0] }); actor(g, C, BIN, { t, x: 140, face: -.6, expr: 'awe' }); }, { in: 'whip' }),
      goc(SC(8), u => ({ x: 0, y: -340, z: lerp(1.8, 1.45, eio(u.k)) }), (g, C, t) => { ghe(g, C, -120, 1.3); ghe(g, C, 130); actor(g, C, ONG, { t, x: -120, face: .3, sit: 1, seat: 150, expr: 'happy' }); actor(g, C, BIN, { t, x: 140, face: -.3, sit: 1, expr: 'laugh' });
        const [sx, sy] = proj(C, 10, -620, 0); camXuc(g, sx, sy, 'tim', seg(t, SC(8) + 1.2, SC(8) + 2.8)); }, { in: 'dissolve' }),
    ];
  },
  audio: (Q, QE, SC) => ({ amb: [[0, SC(3), 'birds', .5], [SC(3), SC(4), 'rain', .7], [SC(4), 999, 'birds', .4]], sfx: [[SC(3), 'thunder', .4], [Q(5, 'cọt'), 'squeak', .6], [Q(5, 'lộ'), 'sparkle', .5]], silence: [] }),
  cover(g) {
    const C = makeCam({ x: 0, y: -330, z: 2.1 }); san(g, C, 0);
    ghe(g, C, 40, 1.1); actor(g, C, BIN, { t: .4, x: 190, face: -.5, expr: 'awe' }); actor(g, C, ONG, { t: .4, x: -150, face: .5, expr: 'tender' });
    chu(g, 'ÔNG CẤM', 540, 420, 150, { fill: '#fff', lw: 30 }); chu(g, 'AI NGỒI?', 540, 600, 170, { fill: '#ffd84a', lw: 34 });
    chu(g, 'Cho tới một chiều...', 540, 1560, 70, { fill: '#fff', lw: 16 });
  },
};
