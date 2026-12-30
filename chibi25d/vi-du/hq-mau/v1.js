// Mau bo dung hq (API: references/hq.md). Cach viet: moi canh 1-2 goc, doi boi canh theo y truyen,
// goc nao cung co hanh dong va may quay dang di chuyen, 3 giay dau co hanh dong lon.
const ONG = nv({ age: 'old', hairStyle: 'short', hair: '#d9d4e0', shirt: '#4c8c7a', shirtType: 'baba', pants: '#3d3550', seed: 3, mustache: '#cfc9d6' });
const BIN = nv({ age: 'kid', hairStyle: 'spiky', hair: '#3a2430', shirt: '#ff8a3d', shorts: true, pants: '#35508c', seed: 7 });

// ---------- boi canh ----------
function san(g, C, t, mua_) { // san truoc hien
  troi(g, mua_ ? ['#4a5578', '#7c86a8', '#aab0c4'] : ['#59b7ee', '#ffd9a0', '#ffb07a']);
  may(g, 240 + t * 8, 330, 1.3, 3); may(g, 860 + t * 5, 500, 1, 9);
  layer(g, C, 'doi', 2600, [-2400, -900, 2400, 200], x => { doi(x, -260, 90, '#7fb98a', '#4f8a72', 4, -2400, 2400); });
  layer(g, C, 'nha', 500, [-1100, -1100, 1100, 100], x => { nha(x, -240, 40, 640, 560); raoTre(x, 230, 1000, 20, 150); });
  dat(g, C, '#d9a06a', '#9a5f4a');
  vatSang(g, C, 0, 0, 60, [250, -640, 780, 60], x => { tanLa(x, 520, -420, 190, 150, ['#2f7a55', '#4ea56a', '#8fd07a'], 11); cayThan(x, 520, 40, 380, 46, '#7a4a3a', 5); });
}
function duong(g, C, t, chieu) { // nhin ra duong lang, hang dua; chieu = hoang hon
  troi(g, chieu ? ['#5b3f8c', '#f07a6a', '#ffc46b'] : ['#6cc4f2', '#bfe6f5', '#fff0c8']);
  if (chieu) glow(g, 780, 720 + t * 2 % 40, 420, '#ffd27a', .7);
  may(g, 700 - t * 9, 360, 1.1, 5);
  layer(g, C, 'doi2' + (chieu ? 1 : 0), 2600, [-2400, -900, 2400, 200], x => { doi(x, -230, 70, chieu ? '#7a5a80' : '#8cc79a', chieu ? '#4d3a60' : '#5a9a7a', 8, -2400, 2400); });
  layer(g, C, 'dua', 700, [-1400, -1200, 1400, 60], x => { for (const [px, h] of [[-640, 620], [-330, 520], [380, 580], [690, 660]]) cayDua(x, px, 0, h, px < 0 ? 60 : -60, 7 + px); });
  dat(g, C, chieu ? '#c9855c' : '#e0b074', chieu ? '#7a4652' : '#a96c4c');
  vatSang(g, C, -420, 0, 200, [-230, -160, 230, 20], x => raoTre(x, -200, 200, 0, 130));
  vatSang(g, C, 430, 0, 200, [-230, -160, 230, 20], x => raoTre(x, -200, 200, 0, 130, '#8a6a48', 9));
}
function xuong(g, t) { // trong nha: tuong go, cua so, den dau
  g.fillStyle = lg(g, 0, 0, 0, H, ['#3a2433', '#6e4336', '#9a6444']); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) R(g, i * 135 - 20, 0, 6, 1320, 3, rgba('#1d0f16', .35));
  cuaSo(g, 250, 560, 240, 300, true);
  R(g, 640, 430, 320, 26, 8, '#4a2c24'); for (let i = 0; i < 4; i++) R(g, 670 + i * 70, 456, 18, 120 - i * 14, 6, i % 2 ? '#9aa0b0' : '#b9773e');
  R(g, 0, 1320, W, 600, 0, '#5a3428');
  glow(g, 540, 700, 520, '#ffb45c', .3 + .06 * Math.sin(t * 6));
}
// ---------- do vat ----------
function ghe(g, C, X, s = 1, Y = 0, rot = 0) { vatSang(g, C, X, Y, 0, [-190 * s, -340 * s, 190 * s, 40], x => veGhe(x, s, rot)); }
function veGhe(x, s = 1, rot = 0) { x.save(); x.rotate(rot); x.scale(s, s); const go = '#d6803a', v = toi(go, .5);
  for (const px of [-70, 52]) { R(x, px, -120, 20, 120, 8, go); St(x, 6, v); }
  R(x, -88, -148, 180, 40, 14, sang(go, .12)); St(x, 7, v); R(x, -84, -300, 22, 160, 8, go); St(x, 6, v); R(x, -84, -300, 130, 44, 14, go); St(x, 6, v); x.restore(); }
// vat cam tren tay: ve bang `or` (bam theo ban tay) hoac `cam` (hai tay om), khong dat theo toa do canh
const KHAN = { nam: { r: { truc: Math.PI / 2 } }, or: (x, hx, hy) => { x.save(); x.translate(hx, hy + 12); R(x, -36, -16, 72, 32, 12, '#f4f0e6'); St(x, 5, '#8a7f70'); line(x, [[-20, 2], [20, 2]], 4, '#e0564a'); x.restore(); } };
const bua = goc => ({ nam: { r: { truc: goc } }, or: (x, hx, hy) => { x.save(); x.translate(hx, hy); x.rotate(goc); R(x, -6, -72, 12, 96, 4, '#b9773e'); R(x, -32, -96, 64, 30, 8, '#8e93a3'); St(x, 5, '#4a4d5a'); x.restore(); } });
const omGhe = (face, dy = 0) => ({ hl: tayToi(ONG, -1, -56, -142 + dy, face), hr: tayToi(ONG, 1, 58, -142 + dy, face), armFront: [-1, 1], cam: { l: { truc: Math.PI / 2, m: -1 }, r: { truc: Math.PI / 2 }, ve: x => { x.save(); x.translate(0, -62 + dy); veGhe(x, .62); x.restore(); } } });
function bui_(g, C, X, t, t0) { const k = seg(t, t0, t0 + .6); if (k <= 0 || k >= 1) return; for (let i = -3; i <= 3; i++) at(g, C, X + i * (30 + 90 * k), -20 - 30 * k * (3 - Math.abs(i)), -10, x => { x.globalAlpha = 1 - k; E(x, 0, 0, 26, 20, '#ecd2ac'); }); }
function sao(g, C, t, X, Y, n = 6) { for (let i = 0; i < n; i++) { const a = i * TAU / n + t * 1.4, [sx, sy] = proj(C, X + Math.cos(a) * 150, Y + Math.sin(a) * 110, 0); glow(g, sx, sy, 34 + 20 * Math.sin(t * 6 + i), '#fff1a8', .8); } }

const VIDEO = {
  title: 'CHIẾC GHẾ|ĐỂ PHẦN', accent: '#ffd84a', titleY: 300, titleSize: 108, subY: 1470, music: 'nhe-nhang', anhSangBia: 'nang',
  shots: (Q, QE, SC) => {
    const goc = (t0, cam, bg, ve, o = {}) => ({ t: t0, anhSang: bg === MUA ? 'mua' : bg === CHIEU ? 'chieu' : bg === XUONG ? 'trong-nha' : 'nang', ...o, draw(g, t, u) { const C = makeCam(cam(u)); bg(g, C, t); ve(g, C, t, u); if (o.mua) mua(g, t, 160, 5); vignette(g); } });
    const SAN = (g, C, t) => san(g, C, t), MUA = (g, C, t) => san(g, C, t, true), DUONG = (g, C, t) => duong(g, C, t), CHIEU = (g, C, t) => duong(g, C, t, true), XUONG = (g, C, t) => xuong(g, t);
    const may_ = (x0, x1, y, z0, z1) => u => ({ x: lerp(x0, x1, eio(u.k)), y, z: lerp(z0, z1, eio(u.k)) });
    const lau = t => Math.sin(t * 11);
    return [
      // 1. ong khieng ghe chay ra, dat "bich", roi lau lia lia
      goc(0, may_(130, 10, -320, 1.35, 1.75), SAN, (g, C, t) => {
        const k = eio(seg(t, 0, 1.25)), x = lerp(420, -120, k), tha = seg(t, 1.25, 1.5);
        if (t < 1.5) { ghe(g, C, lerp(x + 110, 130, tha), 1, lerp(-170, 0, ein(tha)), lerp(-.18, 0, tha)); actor(g, C, ONG, { t, x, face: -.6, walk: t * 2.4, run: true, expr: 'happy', hl: [50, -30], hr: [95, -20] }); }
        else { ghe(g, C, 130); actor(g, C, ONG, { t, x: lerp(-120, -28, sm(seg(t, 1.5, 1.8))), face: .6, expr: 'smile', lean: .3 + .04 * lau(t), crouch: .55, hr: [98 + 24 * lau(t), 82], hl: [-10, 50], ...KHAN }); }
        bui_(g, C, 130, t, 1.5);
      }),
      goc(Q(1, 'lau', 2), may_(10, -20, -260, 2.0, 2.3), DUONG, (g, C, t, u) => { ghe(g, C, lerp(-40, 90, eout(seg(u.a, 0, 1))), 1, 0, .05 * Math.sin(t * 9) * (1 - seg(u.a, 1, 1.4))); actor(g, C, ONG, { t, x: -100 + 40 * seg(u.a, 0, 1), face: .7, expr: 'det', crouch: .3, hr: [105, 10 + 10 * Math.sin(t * 8)], nod: Math.sin(t * 4) * .5 }); }, { in: 'whip' }),
      // 2. Bin tinh mo mo toi ngoi, ong gio tay chan
      goc(SC(2), may_(0, 20, -300, 1.55, 1.75), SAN, (g, C, t, u) => { ghe(g, C, 20); const b = diBo(t, u.s + .8, u.s + 3, 420, 190, 90);
        const chan = seg(u.a, 2.6, 2.9); actor(g, C, ONG, { t, x: lerp(-180, -100, eio(chan)), face: .7, expr: u.a > 2.6 ? 'det' : 'smile', hr: [lerp(50, 130, chan), lerp(60, -35, chan)], kr: 'open' });
        actor(g, C, BIN, { t, x: b.x, walk: b.walk, face: -.7, expr: u.a > 2.9 ? 'surprise' : 'awe', hl: u.a > 3 ? undefined : [-90, 0] }); }, { in: 'whip' }),
      goc(Q(2, 'Đứa'), may_(170, 190, -240, 2.5, 3.0), SAN, (g, C, t) => { ghe(g, C, 0); actor(g, C, BIN, { t, x: 190, face: -.6, expr: 'worry', tilt: .12 * Math.sin(t * 2.5), hr: [-10, -45] }); camXuc(g, ...proj(C, 260, -440, 0).slice(0, 2), '?', seg(t % 2, .1, 1.7)); }),
      // 3. mua rao: ong om ghe chay
      goc(SC(3), may_(120, -40, -340, 1.5, 1.7), MUA, (g, C, t, u) => { const x = lerp(300, -80, seg(u.a, 0, u.d)); actor(g, C, ONG, { t, x, face: -.8, walk: t * 2.6, run: true, expr: 'worry', lean: -.12, ...omGhe(-.8, 5 * Math.sin(t * 16)) }); }, { in: 'flash', mua: true }),
      goc(Q(3, 'người'), may_(-60, -90, -300, 2.2, 2.5), MUA, (g, C, t) => { actor(g, C, ONG, { t, x: -80, face: .3, expr: 'happy', ...omGhe(.3, 4 * Math.sin(t * 9)) }); }, { mua: true }),
      // 4. Bin gian doi, ong cuoi hien
      goc(SC(4), may_(110, 140, -250, 2.2, 2.7), DUONG, (g, C, t) => { ghe(g, C, -110); actor(g, C, BIN, { t, x: 140 + 10 * Math.sin(t * 13), y: -30 * Math.abs(Math.sin(t * 7)), face: -.5, expr: 'angry', talk: noi(t, 4), hl: [-70, -20 + 25 * Math.sin(t * 9)], hr: [70, -20 - 25 * Math.sin(t * 9)] }); camXuc(g, ...proj(C, 230, -450, 0).slice(0, 2), 'gian', seg(t % 1.6, .05, 1.5)); }, { in: 'whip' }),
      goc(Q(4, 'ông', 2), may_(-130, -90, -330, 1.9, 2.3), DUONG, (g, C, t, u) => { actor(g, C, ONG, { t, x: -110, face: .4, expr: 'tender', nod: Math.sin(t * 4) * .5, tilt: .06 * Math.sin(t * 2), hr: [20 + 60 * eio(seg(u.a, .4, 1.1)), 40 - 100 * eio(seg(u.a, .4, 1.1))] }); }),
      // 5. ngoi thu: cot ket, nga, lo dong chu
      goc(SC(5), may_(60, 0, -250, 1.9, 2.4), SAN, (g, C, t, u) => { const nga = seg(t, Q(5, 'nghiêng'), Q(5, 'nghiêng') + .5), r = .3 * nga + .05 * Math.sin(t * 22) * seg(t, Q(5, 'cọt'), Q(5, 'cọt') + .3);
        ghe(g, C, 0, 1, 0, r); actor(g, C, BIN, { t, x: lerp(300, 0, eio(seg(u.a, 0, 1.6))) + 70 * nga, walk: u.a < 1.6 ? t * 2 : null, face: -.4, sit: seg(u.a, 1.6, 2.1), rot: .35 * nga, expr: nga > 0 ? 'scared' : 'smug' });
        sfxChu(g, 'CỌT KẸT!', ...proj(C, -40, -380, 0).slice(0, 2), t, Q(5, 'cọt'), 1.2); }),
      goc(Q(5, 'lộ'), may_(10, 4, -150, 3.0, 3.8), SAN, (g, C, t, u) => { ghe(g, C, 0); at(g, C, 4, -128, 0, x => { R(x, -70, -16, 140, 32, 8, '#fff0d0'); chu(x, 'CHO BIN', 0, 1, 24, { fill: '#7a3b1f', lw: 0 }); }); const [sx, sy] = proj(C, 4, -128, 0); glow(g, sx, sy, 260, '#ffd84a', .35 * seg(u.a, 0, .6)); sao(g, C, t, 0, -170); }, { in: 'dissolve' }),
      // 6. hoi tuong: ong dong ghe trong nha
      goc(SC(6), may_(-60, 30, -300, 1.8, 2.15), XUONG, (g, C, t) => { ghe(g, C, 80, .9); const dap = Math.abs(Math.sin(t * 6));
        actor(g, C, ONG, { t, x: -120, face: .6, expr: 'det', crouch: .45, hr: [105, 40 - 90 * dap], hl: [50, 40], ...bua(1.7 - 1.3 * dap) });
        sfxChu(g, 'CỘC!', ...proj(C, 150, -300, 0).slice(0, 2), t, SC(6) + .5, 1); }, { in: 'fade' }),
      // 7. cho chau du lon
      goc(SC(7), may_(-30, 40, -310, 1.8, 2.2), XUONG, (g, C, t) => { actor(g, C, ONG, { t, x: -140, face: .7, expr: 'tender', hr: [110, -30 + 6 * Math.sin(t * 3)] }); actor(g, C, BIN, { t, x: 150, face: -.6, expr: 'awe', s: lerp(.72, 1, eio(seg(t, SC(7), SC(7) + 3))) }); }, { in: 'whip' }),
      goc(Q(7, 'nên'), may_(-10, 0, -260, 2.0, 2.3), DUONG, (g, C, t) => { ghe(g, C, 70); actor(g, C, ONG, { t, x: -84, face: .6, expr: 'happy', lean: .3, crouch: .55, hr: [98 + 24 * lau(t), 82], ...KHAN }); sao(g, C, t, 70, -200, 4); }),
      // 8. hai chiec ghe duoi nang chieu
      goc(SC(8), may_(200, 20, -320, 1.5, 1.7), CHIEU, (g, C, t, u) => { ghe(g, C, -130, 1.3); ghe(g, C, 130); const b = diBo(t, u.s, u.s + 2, 480, 140, 90);
        actor(g, C, ONG, { t, x: -120, face: .3, sit: 1, seat: 150, expr: 'happy', nod: Math.sin(t * 2) * .4 }); actor(g, C, BIN, { t, x: b.x, walk: b.walk, face: -.5, sit: seg(u.a, 2, 2.5), expr: 'laugh' }); }, { in: 'dissolve' }),
      goc(Q(8, 'Hai', 2), may_(0, 0, -340, 2.1, 1.3), CHIEU, (g, C, t) => { ghe(g, C, -130, 1.3); ghe(g, C, 130); actor(g, C, ONG, { t, x: -120, face: .3, sit: 1, seat: 150, expr: 'happy', nod: Math.sin(t * 2) * .5 }); actor(g, C, BIN, { t, x: 140, face: -.3, sit: 1, expr: 'laugh', tilt: .1 * Math.sin(t * 3), hr: [60, -40 + 20 * Math.sin(t * 6)] });
        camXuc(g, ...proj(C, 10, -620, 0).slice(0, 2), 'tim', seg(t, Q(8, 'Hai', 2) + 1.2, Q(8, 'Hai', 2) + 2.8)); for (let i = 0; i < 9; i++) { const k = (t * .12 + i * .37) % 1; glow(g, (i * 173 + t * 40) % W, 1300 - k * 900, 16, '#ffd27a', .7 * Math.sin(Math.PI * k)); } }),
    ];
  },
  audio: (Q, QE, SC) => ({ amb: [[0, SC(3), 'birds', .5], [SC(3), SC(4), 'rain', .7], [SC(4), SC(6), 'birds', .4], [SC(8), 999, 'crickets', .4]], sfx: [[1.5, 'thud', .6], [SC(3), 'thunder', .4], [Q(5, 'cọt'), 'squeak', .6], [Q(5, 'lộ'), 'sparkle', .5], [SC(6) + .5, 'knock', .5]], silence: [] }),
  cover(g) {
    const C = makeCam({ x: 0, y: -330, z: 2.1 }); san(g, C, 0);
    ghe(g, C, 40, 1.1); actor(g, C, BIN, { t: .4, x: 190, face: -.5, expr: 'awe' }); actor(g, C, ONG, { t: .4, x: -150, face: .5, expr: 'tender' });
    chu(g, 'ÔNG CẤM', 540, 420, 150, { fill: '#fff', lw: 30 }); chu(g, 'AI NGỒI?', 540, 600, 170, { fill: '#ffd84a', lw: 34 });
    chu(g, 'Cho tới một chiều...', 540, 1560, 70, { fill: '#fff', lw: 16 });
  },
};
