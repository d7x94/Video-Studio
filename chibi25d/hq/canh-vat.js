// canh-vat.js - bang mau (moi video chon mot bang khac) va boi canh ba lop xa/giua/gan.
const BANG = {
  somMai:  { troi: ['#8ec9f0', '#ffd6c2', '#fff0c4'], xa: ['#9fc0c9', '#7a9fb3'], giua: ['#6fae7e', '#3f7d62'], dat: ['#c9b178', '#8a7150'], nang: '#fff2b0', nhan: '#ff7a59' },
  truaHe:  { troi: ['#2fa4e8', '#8fdcf4', '#e9fbe8'], xa: ['#7fc7a6', '#57a58c'], giua: ['#55b05a', '#2f7d45'], dat: ['#e8c27a', '#b9894f'], nang: '#ffffff', nhan: '#ffd23f' },
  hoangHon:{ troi: ['#4b2f7a', '#e86a78', '#ffc46b'], xa: ['#8a5a82', '#5d3d6a'], giua: ['#5a4a6a', '#34294a'], dat: ['#c9855c', '#7a4652'], nang: '#ffb45c', nhan: '#ffd23f' },
  demTrang:{ troi: ['#0f1440', '#28316e', '#4a5a9a'], xa: ['#2c3a6a', '#1d274c'], giua: ['#1f3a50', '#12253a'], dat: ['#38466a', '#1c2440'], nang: '#cfe0ff', nhan: '#8ff0ff' },
  sauMua:  { troi: ['#5d86ad', '#a9c9d6', '#eef3e2'], xa: ['#85a8a8', '#63868e'], giua: ['#3f8f6c', '#245e4c'], dat: ['#a8936c', '#6a5942'], nang: '#f4ffe8', nhan: '#ff9ec4' },
  chieuVang:{ troi: ['#6aa8d8', '#ffdf9a', '#ffb76a'], xa: ['#c99a78', '#a87666'], giua: ['#8a9a48', '#5a6e34'], dat: ['#e0a860', '#a8683e'], nang: '#ffd27a', nhan: '#3fd0c0' },
};
// o: { bang, id (khac nhau cho moi noi), matTroi:[x,y,r], xa(g, P), giua(g, P), gan(g, P) ve trong toa do the gioi (chan Y=0), may: so may }
function boiCanh(g, C, t, o) {
  const P_ = o.bang || BANG.truaHe, id = o.id || 'bc';
  troi(g, P_.troi);
  if (o.matTroi) { const [x, y, r] = o.matTroi; glow(g, x, y, r * 6, P_.nang, .55); E(g, x, y, r, r, P_.nang); }
  for (let i = 0; i < (o.may ?? 2); i++) may(g, (170 + i * 560 + t * (7 + i * 4)) % 1500 - 160, 270 + i * 190, 1.25 - i * .25, 3 + i * 6);
  layer(g, C, id + 'xa', 2800, [-2600, -1100, 2600, 260], x => { doi(x, -330, 150, P_.xa[0], P_.xa[1], 4, -2600, 2600); if (o.xa) o.xa(x, P_); }, { blur: 3 });
  layer(g, C, id + 'giua', 900, [-1600, -1300, 1600, 160], x => { doi(x, -90, 60, P_.giua[0], P_.giua[1], 9, -1600, 1600, .006); if (o.giua) o.giua(x, P_); });
  dat(g, C, P_.dat[0], P_.dat[1]);
  if (o.gan) o.gan(g, P_);
}
