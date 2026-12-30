# Phương tiện (bộ hq)

`hq/xe.js` vẽ phương tiện góc nghiêng cùng người ngồi trên xe: chân đặt đúng bàn đạp hay sàn xe, tay nắm đúng ghi đông, bánh quay theo quãng đường.

## Gọi

```js
const ME = NGUOI('me'), NA = NGUOI('be-gai');                  // tạo một lần, ngoài draw
const XE_DAP = XE('xe-dap', { mau: '#3f7fc0' });
xe(g, C, XE_DAP, { t, x: -100, z: 40 }, { lai: ME, sau: [NA] }); // đứng yên; trả { dau: { lai, sau }, s, sx, sy }
xe(g, C, XE_DAP, { t, ...diXe(XE_DAP, t, 1, 5, -600, 300), z: 40 }, { lai: { ch: ME, expr: 'smile' }, sau: [NA] });
veXeNguoi(g, XE_DAP, { t }, { lai: ME });                        // vẽ tại gốc (0, 0), không cần máy quay
```

Trong `canh.json`: `{"vat": "xe", "loai": "xe-may", "z": 120, "lai": "BO", "sau": ["ME"], "di": {"tu": -700, "den": 200, "dai": 3}}`; `lai`, `sau` là tên trong `nhan_vat`; nhận thêm `mau`, `con`, `chu`, `gio`, `s`.

## Các xe

| `XE(...)` | Là gì | Người lái | Người ngồi sau |
|---|---|---|---|
| `xe-dap` | xe đạp có giỏ (`gio: false` để bỏ) | mọi tuổi, xe co theo người | 1, ở yên sau |
| `xe-may` | xe máy | từ tuổi `teen` | 1 |
| `xich-lo` | xích lô | người lớn, người già | 1 đến 2, ghế trước |
| `xe-trau` | xe trâu kéo (`con: 'bo'` để đổi sang bò) | người lớn, người già | 2, trong thùng |
| `xe-day` | xe bán hàng đẩy tay (`chu: 'BÁNH MÌ'`) | người đẩy đi bộ phía sau | không |
| `xuong` | xuồng chèo trên nước | người đứng chèo | 1 đến 2 |
| `o-to` | ô tô con | thấy qua cửa kính | 1 |
| `xe-khach` | xe khách | thấy qua cửa kính | 3 |
| `xe-tai` | xe tải chở hàng | thấy qua cửa kính | không |

Đội mũ bảo hiểm: khai ở người, `NGUOI('bo', { them: ['non-bao-hiem'] })`.

## Trạng thái (`st`)

| Khóa | Ý nghĩa |
|---|---|
| `x`, `z`, `y`, `s` | chỗ đặt như nhân vật |
| `face` | 1 hướng phải, -1 hướng trái |
| `quang` | quãng đã đi, quay bánh và bàn đạp; lấy từ `diXe` |
| `chong` | 0..1, chống chân xuống đất (xe đạp, xe máy); `diXe` tự cho khi dừng |
| `walk`, `buoc` | chân người đẩy xe (`xe-day`); `diXe(v, t, ta, tb, xa, xb, nguoi)` cho sẵn |
| `cheo` | số nhịp chèo thêm mỗi giây khi xuồng đứng yên |
| `nen` | `true` cho xe ở hậu cảnh: bộ soát hình không tính người trên xe là bị che mặt |

Xe đặt `s` khác 1: dùng `diXe(v, t, ta, tb, xa, xb, nguoi, s)` (trả sẵn `s`) để bánh và chân không trượt; `canh.json` tự lo.

`giayXe(v, quang)` cho số giây theo tốc độ mặc định.

## Cỡ và chỗ đặt

Xe máy và xe đạp dài khoảng 380, xích lô 420, ô tô 810, xe tải 970, xe trâu 850, xe khách 1330 (đơn vị cảnh; khung dọc ở `z` máy 1 rộng 1080). Xe dài đặt ở lớp xa (`z` dương). Người trên xe to bằng người đi bộ, nên hai người ngồi sát sẽ che nhau một phần.

Kích thước, tốc độ, chỗ ngồi đều chọn theo mắt, không theo số đo xe thật.

## Chưa có

Góc trước, góc sau, rẽ, lên xuống xe, người ngồi bên hông, máy bay, tàu hỏa.
