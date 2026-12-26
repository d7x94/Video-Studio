# Bộ dựng canvas (tùy chọn)

Vẽ cả phim bằng canvas 2D, chụp bằng Chromium, không dùng HyperFrames. So với đường mặc định: diễn xuất tự do hơn (tay, mắt, miệng, đạo cụ, máy quay, chuyển cảnh, phụ đề sáng từng tiếng), đổi lại phải viết tay `scene.js` (video mẫu: 369 dòng), tốn token hơn nhiều so với `canh.js`. Dùng khi người dùng cần chất lượng diễn xuất cao; còn lại dùng đường mặc định.

## Cài và chạy

```bash
bash SKILL/scripts/setup.sh && bash SKILL/canvas/setup.sh   # cài một lần
python3 SKILL/canvas/chay.py DU_AN --den chup               # lồng tiếng, chụp mỗi cảnh một ảnh
python3 SKILL/canvas/chay.py DU_AN --tu chup --den chup --moc 3,12.5   # vòng sửa: chỉ chụp mốc cần xem
python3 SKILL/canvas/chay.py DU_AN --tu video               # video, âm thanh, bìa, gói giao (DU_AN/output/)
python3 SKILL/scripts/kiem_video.py DU_AN/output/*.mp4 --ra DU_AN/qa/kv --tai 12.3,41
```

Thời gian đo trên video mẫu 60 giây, máy 4 nhân, một lần: `--tu video` đến hết là 81 giây từ 0.10.2 (trước là 131 giây; chưa tính lồng tiếng).

## Thư mục dự án

`scenes.json` (như đường mặc định, có `meta.mo_ta`, `meta.hashtag`), `scene.js`, `bia.json`, `chay.json` tùy chọn (`muc_tieu`, `kieu_nhac`). Mẫu đủ bộ: `vi-du/canvas-ai-go-cua/`. Đọc `scene.js` mẫu một lần trước khi viết; không đọc `canvas/engine/*.js`, cần thì `grep` đúng tên hàm.

`bia.json`: `{ "t": giây lấy khung, "z": phóng, "fx": 540, "fy": 960, "dy": 0, "ty": y dòng chữ đầu, "lh": 1.26, "lines": [["CHỮ", cỡ, "màu"]] }`.

## scene.js

```js
window.FILM = {
  shots: [ { t0, trans, cam: (t, lt, dur) => ({ x, y, z, rot }), draw(g, t, lt, cam) {} } ],
  title: { lines: [{ t, size, fill }], y, lh, t1 },   // tiêu đề mở đầu
  keys: ["cụm từ khóa"], capY: 1500, capYAt: (t) => y, keyColor,
  shakes: [[t0, biên_px, giây]],
  sfx: [[giây, "tên", âm lượng, độ dài]],             // tên tiếng: hàm make() trong canvas/sfx.py
};
```

`trans`: `cut`, `fade`, `flash`, `whip`, `iris` (thêm `ix, iy, ox, oy`), `dissolve`. Khổ 1080x1920, 30 khung/giây. Mọi thứ là hàm thuần của `t` (không `Math.random`, không `Date.now`): mỗi worker vẽ một đoạn riêng.

Mốc theo lời (không gõ tay giây): `S(cảnh)` đầu hình, `A(cảnh)` đầu tiếng, `E(cảnh)` hết tiếng, `WT(cảnh, "tiếng", lần=1, cuối=false)`, `talk(t, a, b)` độ mở miệng theo giọng.

## Hàm vẽ

| Nhóm | Hàm |
|---|---|
| Toán, nhịp | `clamp lerp prog sm eOut eIn eIO eBack eElastic seg(t,a,b,e) pulse(t,a,dur) kf(t,[[t,v,ease]]) hash(n) rng(seed)` |
| Màu | `mix shade lite rgba` |
| Hình | `shape(g,path,fill,stroke,lw) ell circ rrect poly line at(g,x,y,rot,sx,sy,fn) lin rad glow text(g,str,x,y,cỡ,màu,o) onoma(g,str,x,y,cỡ,t,t0,dur,o)` |
| Lớp, máy quay | `makeLayer(k,draw,{mx,myT,myB,res,blur}) drawLayer(g,L,cam) world(g,cam,fn,k) lazySet(build)` |
| `FX.` | `rain splashes motes fireflies sparkle stars burst puff speed steam vignette tint shafts` |
| Cảnh (`props.js`) | `cloud moon ridge foliage trunk grass flower woodFloor wall windowFrame cityView curtain picture shelf lampTable plantPot door cat speckle softBlob` |
| Đồ (`common.js`) | `bowl chopsticks tableTop bulb heartPath bubble`, ánh sáng `LT.warm day night rain dim moon` |

## Nhân vật

`chibi(g, C, P)`; `walkPose(pha, chạy)` trả tư thế đi (trộn vào `P`); `limb`, `hand(g,x,y,góc,da,kiểu)` cho tay rời.

- `C` (ngoại hình): `hair, hairStyle, skin (SKINS.a..d), top, topColor, sleeve, bottom, bottomColor, shoes, pattern, stubble, blush, k` (tỉ lệ người), `headK`. Giá trị hợp lệ xem các `const` nhân vật trong `scene.js` mẫu và `grep` trong `engine/chibi.js`.
- `P` (diễn xuất): `x, y, s, t, flip, tilt, light (LT.*)`, `eyes, look, mouth, talk, brows`, `hl, hr` (vị trí bàn tay so với vai), `bl, br` (độ cong khuỷu), `handL, handR, propL, propR, frontProp, onTorso, behind`, `fl, fr, sit, lean, bob, headRot, headY, noLegs, shadow, ground`, `hat`.

## Lỗi đã gặp ở bộ này

- Nhân vật hay đồ bị mép khung cắt khi máy quay phóng: chụp mốc đầu và cuối mỗi cú máy.
- Vật cầm đọc thành vật khác (chảo thành kính lúp): vẽ thành bên, cán, bỏ vệt sáng kiểu mặt kính.
- Đổi ngày đêm hoặc đèn nhấp nháy đọc thành lỗi flicker: đổi sáng chậm.
- Bàn tay ôm vật vẽ rời (hai hình bầu dục) lộ ngay: vẽ cả cánh tay bằng `limb` nối từ vai.
