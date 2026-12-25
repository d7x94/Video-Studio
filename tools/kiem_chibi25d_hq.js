// Kiem hai loi da gap o bo hq: (1) Q() bat nham tieng lap, (2) khuyu tay chia ra hoac giat.
// Chay: node tools/kiem_chibi25d_hq.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const HQ = path.join(__dirname, '..', 'chibi25d', 'hq');
const lay = (file, ten) => { const s = fs.readFileSync(path.join(HQ, file), 'utf8'); const i = s.indexOf(ten); assert(i >= 0, `${file} thieu ${ten}`);
  let j = s.indexOf('{', i), sau = 0; for (; j < s.length; j++) { if (s[j] === '{') sau++; else if (s[j] === '}' && !--sau) break; } return s.slice(i, j + 1); };
const dong = (file, dau) => { const l = fs.readFileSync(path.join(HQ, file), 'utf8').split('\n').find(x => x.startsWith(dau)); assert(l, `${file} thieu dong ${dau}`); return l; };
const ctx = { MOC: [{ words: [{ w: 'thứ', s: 1 }, { w: 'ba', s: 2 }, { w: 'thì', s: 3 }, { w: 'Ba,', s: 9 }] }] };
vm.createContext(ctx);
vm.runInContext([dong('main.js', 'const nz = '), lay('main.js', 'function W_('), dong('e.js', 'const clamp = '), dong('e.js', 'const sm = '), lay('chars.js', 'function khopTay('), 'this.W_ = W_; this.khopTay = khopTay;'].join('\n'), ctx);

assert.throws(() => ctx.W_(1, 'Ba'), /co 2 cho/);
assert.strictEqual(ctx.W_(1, 'Ba', 2)[0].s, 9);
assert.strictEqual(ctx.W_(1, 'thì')[0].s, 3);
assert.throws(() => ctx.W_(1, 'Ba', 3), /khong thay tu/);

// co tay di tung 1 don vi khap vung voi: ban tay va khuyu khong duoc nhay, doan tay khong dai qua xuong
const a = 56, b = 54, S0 = [0, 0];
for (const side of [-1, 1]) for (let y = -130; y <= 130; y += 7) {
  let truoc = null;
  for (let x = -130; x <= 130; x += 1) {
    const [El, Hd] = ctx.khopTay(S0, [x, y], a, b, side, {});
    assert([...El, ...Hd].every(Number.isFinite), `NaN tai ${x},${y}`);
    assert(Math.hypot(...El) <= a + .5 && Math.hypot(Hd[0] - El[0], Hd[1] - El[1]) <= b + .5, `tay dai qua xuong tai ${x},${y}`);
    // gan sat vai (< 40) khuyu duoc quay nhanh
    if (truoc && Math.hypot(x, y) > 40) assert(Math.hypot(El[0] - truoc[0], El[1] - truoc[1]) < 12, `khuyu giat tai ${x},${y} side ${side}`);
    truoc = El;
  }
}
console.log('kiem chibi25d hq: DAT');
