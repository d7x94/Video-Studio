// Mau: anh que tu do di qua di lai, nhay, vay tay (que.js, motion.js). Thoi gian track tinh tu luc but ve xong nguoi que.
import * as Q from "./que.js";
const S1 = V.scene("s21", { start: T.s21, space: [1000, 1000], push: 0.05 });
S1.san(() => { S1.floor(40, 960, 650 + 0.85 * 90, {}); });   // chan nguoi que o y + 0,85*s (nhu S.person): san dat dung y do
Q.add(S1, { x: 300, y: 650, s: 90, track: Q.track({ s: 90, seed: 1 }).walk(0.1, { dxPx: 220, dur: 1.4 }).jump(1.8, { h: 0.45 }).wave(3, { dur: 1.2 }).walk(4.4, { dxPx: -220, dur: 1.4 }) });
Q.add(S1, { x: 700, y: 650, s: 90, color: "gray", track: Q.track({ s: 90, seed: 2 }).dance(0.3, { dur: 2 }).sit(2.6, { dur: 1.5 }) });
await K.run(V, DUR);
