# Ngữ pháp hình và cách viết canh.js

`canh.js` xuất một hàm nhận `{moc, mocHet, dai}` và trả về danh sách cảnh. Đọc `vi-du/cai-lu/canh.js` trước khi viết: nó dùng gần hết những gì dưới đây.

```js
{ id: 'a1', bat: moc('Một năm') - .12, khi: 'sang', mau: 7,
  dung(S) { /* dựng vật một lần */ return t => { /* đặt vị trí tại giây t của cảnh */ }; } }
```
`bat` là giây bắt đầu (tính theo tiếng trong lời), `khi` là ánh sáng, `mau` là số mẫu tích lũy (6 bình thường, 8 đến 9 cận cảnh xóa phông). Hàm trả về phải **chỉ phụ thuộc t**, không cộng dồn, không `Math.random()`; dùng `rnd(hạt giống)`.

## Nhịp
- `moc('cụm từ', lần)` lấy giây của tiếng. Cú chạm đặt trùng tiếng khóa: `roi(t, c, h)` chạm đúng giây `c`.
- `khoa(t, [[giây, giá trị, kiểu], ...])`; kiểu: `em, ra, vao, manh` (lao máy), `qua` (vượt đích rồi về, dùng cho vật bật ra), `nay`, `deu`.
- `loxo(t - c, tần số, độ tắt)` cho rung lắc sau cú chạm.

## Luật chuyển động (áp cho mọi cảnh)
1. Cảnh nào cũng có một hành động chính trong 0,4 giây đầu, và một phản ứng của nhân vật ngay sau.
2. Rơi, chạm, bẹp, nảy, bụi, rung máy, tiếng động: cùng một giây.
3. Đổi dáng nhanh (0,3 giây, vượt đích), giữ dáng lâu. Không trượt đều.
4. Máy: lao vào 0,3 đến 0,5 giây (`manh` hoặc `ra`), rồi trôi rất chậm. Đừng đứng yên hẳn.
5. Cảnh 1,2 đến 3 giây. Đổi cỡ giữa hai cảnh liền nhau: toàn, trung, cận, từ trên xuống.
6. Hành động lớn nhất dành cho câu mở, cú lật và cao trào.

## Sân khấu S
`S.add(vật)`; `S.may([vị trí], [nhìn], tiêu cự)` gọi mỗi khung (góc đã nới cho khổ dọc: ở tiêu cự 38 nửa bề ngang thấy được khoảng 0,26 lần khoảng cách); `S.net` khoảng cách lấy nét, `S.mo` độ xóa phông (0,02 nhẹ, 0,05 cận cảnh), `S.rung` rung máy, `S.den` tối dần 0 đến 1, `S.vungBong(r)` vùng có bóng.

Ánh sáng `khi`: `sang` (giải thích), `vang` (ổn, kết bài), `am_u` (gánh nặng), `toi` (mất mát). Thêm bộ mới bằng cách truyền một object cùng dạng `KHI.sang`.

## Vật có sẵn
`bien([dòng], {rong, cao, nen, chu, vien})` biển chữ; `xo`, `gio`, `xu`; `cayTan`, `cayCau`, `cayChuoi`, `buiCo`, `soiDa`, `matDat`, `nuiXa`, `nhaTranh`, `hangRao`; `canhLang({seed})` ghép sẵn cả làng ba lớp; `tiaNuoc`, `hatBan`, `bui` cho nước, mảnh vỡ, bụi; `ongCong` cho dây, cành, đòn; `vat(kiểu, {mau, mau2})` chất liệu: dat, gom, go, tre, dan, la, vai, kim, nuoc, tron. Bối cảnh xa bọc bằng `nhe()` cho render nhanh.

Vật mới: dựng từ `LatheGeometry` (đồ gốm, chum, chuông), `ongCong`, hộp bo; thêm chi tiết nhận diện (gờ, đai, vết nứt). Vật dùng lại nhiều lần nên thêm vào `an-du.js` qua repo.

## Nhân vật không mặt
```js
const n = S.add(nguoi({ than: vậtChính, vai: [ngang, cao, trước], hong: [ngang, cao], tay: .78, chan: .42, da: vat('gom', ...) }));
n.dien(t, [[0, 'chong_hong'], [.4, 'hoang'], [1.2, 'om_dau']], { x, z, cao, ep, xoay, nghieng, di, nam: [V, V] });
```
Gốc của `than` ở đáy vật. Không vẽ mắt, miệng. Dáng theo cảm xúc:

| Cảm xúc | Dáng | Kèm |
|---|---|---|
| tự tin, bình thường | `dung`, `chong_hong` | |
| giật mình | `hoang` | `cao` nhảy 0,4, rồi `ep` |
| vui, được | `mung`, `gio_tay` | |
| không biết, kệ | `nhun_vai` | `ep` nảy nhẹ |
| lo, đau đầu | `om_dau`, `suy_nghi` | `nghieng` |
| che, vá, bịt | `bit` | |
| nặng | `nang`, hoặc `nam` tay vào vật | `ep` 0,08 đến 0,2 |
| kiệt sức | `guc` | `ep` 0,13, ánh sáng `toi` |
| chỉ | `chi_trai`, `chi_phai` | `xoay` về phía đó |

`ep` dương là bẹp xuống, âm là kéo dài. `di` là số bước (tăng đều theo t) để đi bộ. `nam` ghim hai bàn tay vào tọa độ (trong hệ của nhân vật).

## Bố cục khổ dọc
Vật chính giữa khung, 35 đến 60% chiều cao; phụ đề ở 76%: giữ vùng 72 đến 80% là đất trống, không đặt biển có chữ ở đó; mép phải dưới chừa cho nút TikTok. Biển cách mép ít nhất 5% bề ngang. Luôn chạy `chay.py thu` và nhìn ảnh trước khi render.

## Âm thanh
`tieng`: `[kiểu, "cụm từ", lệch, to, dài?]`. `vut` lao máy; `bop` rơi nặng; `cop` gỗ; `buc` bật nút, thủng; `giot`, `nuoc`; `xeng` tiền; `rac` nứt; `vong` tối, trầm; `dang` dâng trước cú lật; `rit` cọt kẹt. Mỗi cú chạm nhìn thấy phải có tiếng.
`nhac.cat`: tắt hẳn nhạc 0,4 đến 0,6 giây ngay trước cú lật; tối thiểu một lần, 60 giây nên hai đến ba lần.
