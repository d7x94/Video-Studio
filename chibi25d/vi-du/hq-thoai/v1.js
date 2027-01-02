// Mau phim thoai nhieu vai, mot cu may (kb.json "vai", "thoai"; mayLien/veLien, miengTo, mauVai). API: references/hq.md.
const ME = nv({ age: 'adult', hairStyle: 'bun', hair: '#3a2430', shirt: '#d9637a', shirtType: 'baba', pants: '#3d3550', seed: 4 });
const TI = nv({ age: 'kid', hairStyle: 'spiky', hair: '#2e1f2a', shirt: '#ffb03a', shorts: true, pants: '#35508c', seed: 9 });
const BANG_TU = '#cfe3ea';

function bep(g, C, t) {
  troi(g, ['#8a5a55', '#c98f6a', '#e8c090']);
  layer(g, C, 'tuong', 260, [-1100, -1300, 1100, 120], x => {
    R(x, -1100, -1300, 2200, 1420, 0, '#e4b583'); R(x, -1100, -260, 2200, 380, 0, '#7fa38c'); R(x, -1100, -272, 2200, 16, 4, '#5a7a68');
    R(x, -520, -760, 300, 300, 14, '#8fd0f0'); St(x, 14, '#7a4a3a'); line(x, [[-370, -760], [-370, -460]], 10, '#7a4a3a');
    R(x, 390, -640, 240, 660, 26, BANG_TU); St(x, 8, '#6a8a96'); R(x, 590, -500, 16, 130, 8, '#6a8a96');
    R(x, -60, -700, 260, 22, 8, '#8a5a3a'); for (let i = 0; i < 4; i++) R(x, -36 + i * 60, -760, 34, 60, 10, i % 2 ? '#c9605a' : '#4f8a9a');
  });
  dat(g, C, '#b9774f', '#8a5240', undefined, 0, { kind: 'gach', rai: false });
}
function banAn(g, C, coBanh) {
  vatSang(g, C, -10, 0, -40, [-190, -200, 190, 20], x => {
    for (const px of [-140, 120]) { R(x, px, -150, 20, 150, 6, '#8a5a3a'); }
    R(x, -165, -172, 330, 30, 12, '#b9773e'); St(x, 6, '#6a3f22');
    E(x, -30, -178, 66, 14, '#f4f0e6'); if (coBanh) { R(x, -64, -214, 68, 34, 8, '#fbe6c0'); St(x, 5, '#a9743c'); } else for (const [a, b] of [[-50, -180], [-22, -176], [-6, -182]]) E(x, a, b, 5, 3, '#e2b878');
  });
}
const VIDEO = {
  title: 'MIẾNG BÁNH|CUỐI CÙNG', accent: '#ffd84a', mauVai: { me: '#ff9db0', ti: '#9cf0b8' }, titleY: 300, titleSize: 110, subY: 1480, music: 'nhe-nhang', anhSang: 'trong-nha',
  shots: (Q, QE, SC) => {
    // [giay, x, y, z]: mot duong may lien, moc theo loi doc
    const K = [
      [0, -50, -215, 2.7], [1.0, -45, -215, 2.7], [QE(1, 'rồi'), 40, -250, 1.75],
      [SC(2) + .6, -150, -215, 2.4], [QE(2, 'dậy'), -150, -215, 2.55],
      [SC(3) + .6, -20, -240, 1.9], [QE(3, 'kia'), -135, -200, 2.9],
      [SC(4) + .8, -150, -225, 2.3], [SC(5) + .6, 60, -270, 1.9], [QE(5, 'nào'), 30, -260, 2.0],
      [SC(6) + .6, -140, -215, 2.5], [QE(6, 'ạ'), -140, -210, 2.6],
      [SC(7) + .6, 20, -245, 1.7], [SC(8) + .4, -20, -260, 1.6], [QE(8, 'mẹ'), 240, -300, 1.6],
      [SC(9) + .8, 390, -330, 2.2], [QE(9, 'ăn'), 400, -335, 2.3],
      [SC(10) + .8, 290, -290, 1.85], [QE(10, 'mẹ', 2), 295, -290, 1.9], [TL.total, 60, -320, 1.25],
    ];
    const chay = SC(8) + .3;
    return [{ t: 0, draw(g, t) {
      veLien(g, t, K, (g, C) => {
        bep(g, C, t);
        if (t > SC(9)) at(g, C, 500, -400, 255, x => { x.rotate(-.06); R(x, -90, -66, 180, 132, 10, '#fff6d8'); St(x, 6, '#8a7a50'); chu(x, 'Phần mẹ', 0, -18, 40, { fill: '#5a3a2a', lw: 0 }); E(x, 0, 30, 34, 18, '#fbe6c0'); });
        const meX = lerp(190, 300, sm(seg(t, SC(9) - .6, SC(9) + .8)));
        actor(g, C, ME, { t, x: meX, z: 40, face: -.7, expr: t > SC(9) + 1.5 ? 'happy' : t > SC(7) ? 'surprise' : 'det', talk: miengTo(t, 1) + miengTo(t, 3) + miengTo(t, 5) + miengTo(t, 7) + miengTo(t, 9), ...(t < SC(3) ? { hl: [-20, 60], hr: [20, 60] } : {}), lean: .05 * Math.sin(t * 2) });
        actor(g, C, TI, { t, x: -170, z: 0, ...DT.di(t, chay, chay + 2.4, -170, 150), hl: [-22, 74], hr: [22, 74], face: .7, expr: t < SC(6) ? 'smile' : t < SC(8) ? 'sad' : 'happy', talk: miengTo(t, 2) + miengTo(t, 4) + miengTo(t, 6) + miengTo(t, 8) + miengTo(t, 10) });
        banAn(g, C, false);
      });
      vignette(g, .4);
    } }];
  },
  audio: (Q, QE, SC) => ({ amb: [[0, 999, 'room', .35], [0, 999, 'birds', .5]], sfx: [[SC(8) + .3, 'whoosh', .4], [SC(9), 'pop', .5], [SC(10) + .2, 'sparkle', .4]] }),
  cover(g) { const C = makeCam({ x: -20, y: -260, z: 2.3, eye: -260 }); bep(g, C, 0); actor(g, C, ME, { t: 1, x: 130, z: 40, face: -.7, expr: 'det', hl: [-20, 60], hr: [20, 60] }); actor(g, C, TI, { t: 1, x: -150, face: .7, expr: 'smile' }); banAn(g, C, true); chu(g, 'Miếng bánh cuối', W / 2, 420, 110, { fill: '#ffd84a', lw: 26 }); },
};
