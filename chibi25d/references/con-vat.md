# Con vật (bộ hq)

`hq/con-vat.js` vẽ con vật góc nghiêng cùng nét với nhân vật. Dùng cái này trước khi tự vẽ con vật trong `vN.js`.

## Gọi

```js
const VANG = CON_VAT('cho', { seed: 7 });                      // tạo một lần, ngoài draw
conVat(g, C, VANG, { t, x: -200, z: -90, face: 1 });            // đặt vào cảnh, có bóng; trả { head, s, sx, sy }
conVat(g, C, VANG, { t, ...diVat(VANG, t, 1, 4, -500, -100) }); // đi từ x -500 tới -100 trong giây 1..4
conVat(g, C, VANG, { t, ...diVat(VANG, t, 1, 4, -500, -100, .7) }); // cỡ 0,7: truyền vào diVat, đừng ghi s riêng (chân sẽ trượt)
veConVat(g, VANG, { t });                                       // vẽ tại gốc (0, 0) = mặt đất, khi đã tự translate
```

Trong `canh.json`: `{"vat": "con-vat", "loai": "cho", "z": -100, "di": {"tu": -500, "den": -100}, "mood": "vui"}`; `s` là cỡ (mặc định 1); đã có `di` thì `x` cộng thêm vào cả đoạn đường; `di.dai` bỏ trống thì theo nhịp của con vật.

## Các con

`cho`, `cho-con`, `meo`, `heo`, `trau`, `bo`, `ga-trong`, `ga-mai`, `ga-con`, `vit`, `vit-con`.

Đổi màu khi tạo: `CON_VAT('meo', { mau: '#9a9aa8', bung: '#ecebf0', soc: '#5f5f70' })`; chim có thêm `canh`, `duoi`. `seed` khác nhau để chớp mắt, vẫy đuôi không trùng nhịp.

## Trạng thái (`st`)

| Khóa | Giá trị |
|---|---|
| `face` | 1 hướng phải, -1 hướng trái |
| `walk`, `buoc` | pha bước (chu kỳ) và độ nhấc chân; lấy từ `diVat` |
| `pose` | `dung`, `ngoi`, `nam`, `an` (cúi ăn, gặm cỏ) |
| `cui` | 0..1, cúi đầu dần (mổ thóc từng nhịp) |
| `mood` | `n`, `vui`, `ngu`, `so`, `gian`, `buon` |
| `talk` | 0..1, há mỏ hoặc mõm khi kêu |
| `vay`, `vo` | 0..1, vẫy đuôi (thú), vỗ cánh (chim) |
| `nod`, `tilt`, `blink` | gật, nghiêng đầu, nhắm mắt |

`ngoi` dành cho chó, mèo; con khác dùng `nam`. Chim ở `ngoi` và `nam` đều là ấp xuống.

## Cỡ và chỗ đặt

Gốc là mặt đất giữa thân. Đỉnh đầu cao khoảng (đơn vị cảnh; người lớn hơn 500): gà con và vịt con 80, gà mái 140, mèo 160, gà trống 150, heo 180, chó 190, trâu và bò 300 (chưa kể sừng). Trâu, bò dài cả đầu đuôi khoảng 450: đặt ở lớp xa (`z` dương) và chừa đủ chỗ, không thì mép khung chỉ thấy đầu hoặc đuôi. `diVat` quãng ngắn vẫn nên dài hơn một sải (`VAT_MAU[ten].sai`).

## Dáng đi

- Thú bốn chân đi theo thứ tự bên: sau trái, trước trái, sau phải, trước phải, lệch nhau 1/4 chu kỳ. Trình tự này là kiểu đi thường gặp của ngựa (Usherwood và Smith 2018, [doi](https://doi.org/10.1098/rsbl.2018.0137), bài nói về ngựa, bò, cừu và linh trưởng); áp cho chó, mèo, heo là chọn theo mắt.
- Gà khi đi có pha giữ đầu yên và pha phóng đầu tới (Pratt 1982, [doi](https://doi.org/10.1242/jeb.97.1.217)). Tỷ lệ hai pha, biên độ, và việc áp cho vịt là chọn theo mắt.
- Sải, nhịp, thời gian chạm đất, độ nhấc chân: chọn theo mắt, không phải số đo.
- Chân đang chạm đất không trượt: `diVat` cho pha theo quãng đường đã đi. Tự đặt `walk` thì phải cho thân đi đúng `sai` nhân `s` mỗi chu kỳ.

## Chưa có

Góc trước mặt, góc ba phần tư, chạy, nhảy, bay. Con ngoài danh sách vẫn tự vẽ trong `vN.js`.
