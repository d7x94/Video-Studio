# Thư viện nhân vật (bộ hq)

Dùng cho chuyện gia đình, miền quê: chọn mẫu người có sẵn rồi đổi màu, bộ đồ, phụ kiện theo truyện. Chỉ khai `nv()` mới khi thư viện không có người cần. Mới có đợt 1 là người; chưa có thư viện con vật, phương tiện.

```js
const BA = NGUOI('ba');
const ME = NGUOI('me', { them: ['non-la'] });
const NA = NGUOI('be-gai', { mau: { shirt: '#f2748c' } });
const CU = NGUOI('ong', { do: 'ba-ba', pk: ['tai-beo', 'dep-le'], mau: { shirt: '#8d8676', seed: 41 } });
actor(g, C, BA, { t, x: 0, expr: 'happy', ...CAM_DO(BA, 'quat', { t }) });
```

`NGUOI(tên, { do, pk, them, mau })`: `do` đổi bộ đồ, `pk` thay hẳn danh sách phụ kiện, `them` thêm vào phụ kiện gốc, `mau` ghi đè bất kỳ khóa nào của `nv()` (`shirt`, `pants`, `hair`, `skin`, `hairStyle`, `seed`...). Tên sai thì báo lỗi kèm danh sách tên có sẵn.

## Mẫu người

| Tên | Là ai | Bộ đồ gốc |
|---|---|---|
| `be-trai`, `be-gai` | trẻ nhỏ | `thun-dui`, `ao-vay` |
| `cau-be`, `co-be` | thiếu niên | `dong-phuc` |
| `anh`, `chi` | thanh niên | `so-mi`, `ao-dai` |
| `bo`, `me` | cha mẹ | xem `NGUOI_MAU` trong `hq/nhan-vat.js` |
| `chu`, `co` | trung niên | `ba-lo`, xem `NGUOI_MAU` |
| `ong`, `ba` | người già | xem `NGUOI_MAU` |

Xem hình thật thay vì đọc bảng: `source ~/studio/chibi25d.env; node SKILL/hq/danh_muc.js danh-muc.jpg` rồi Read ảnh. Tệp cấu hình `{cot, ow, oh, o: [{ten, nhan, o, st, cam, camO, s}]}` cho phép xem thử một tổ hợp trước khi viết cảnh.

## Bộ đồ (`do`)

`ba-ba`, `do-bo`, `thun-dui`, `so-mi`, `dong-phuc`, `ao-dai`, `tu-than`, `ao-len`, `ba-lo`, `khoac`, `vay`, `ao-vay`, `ao-mua`.

## Phụ kiện (`pk`, `them`)

Đội đầu: `non-la`, `non-luoi-trai`, `non-bao-hiem`, `khan-ran-dau`, `khan-mo-qua`, `khan-van`, `tai-beo` (màu `beoMau`), `no-toc`. Người: `kinh`, `khan-ran`, `khan-quang`, `ba-lo`, `tap-de`. Chân: `dep-le` (màu `depMau`), `dep-to-ong`, `chan-dat`, `ung`.

## Đồ cầm (`CAM_DO(ch, loại, o)`)

Trả về các khóa `st` cho `actor`. `gio` (giỏ rau), `gay` (gậy), `quat` (quạt mo, truyền `t` để phe phẩy), `ganh` (quang gánh; truyền `walk` để thúng nhún theo bước, `hang`: `'qua'` mặc định, `'che'` là nồi và chồng bát, `false` là thúng trống).

## Ngồi

`st.sit: 1, seat` là độ cao mặt ghế so với chân; dùng ghế thấp (`seat` khoảng 34 đến 66), cao hơn thì trông như đứng. Thêm `dui: true` để vẽ đùi và đầu gối khi nhìn từ trước. Ghế, chõng vẽ trước người ngồi.

## Khóc òa

`expr: 'oa'`: mắt nhắm chặt hình `> <`, miệng mếu. `cry` cũ là miệng há, dễ đọc thành cười khi quay cận.

## Đút, múc, ăn

`actor` trả `head` và `s` theo màn hình; miệng xấp xỉ `[head[0] + face * 60 * s, head[1] + 76 * s]` (đầu nghiêng hay cúi thì xem khung hình rồi chỉnh). Vẽ thìa từ `hands.r` tới điểm đó sau cả hai nhân vật (xem cảnh 7 và `anChung` trong ví dụ).

### Đặt tay

Đừng đặt bàn tay sát vai (ví dụ `hr: [44, 16]` với trẻ em): cả cánh tay bị thân che, chỉ còn hai bàn tay thò ra như chim cánh cụt. Cho tay đi ra ngoài thân để thấy khuỷu và cẳng tay: khóc ăn vạ `[±50, 58]`, giật mình `[±86, 6]` với bàn tay `open`, vẫy `[82, -30]`, bưng bát `[±24, 72]`. Muốn níu áo người khác thì đứng đủ gần và vẽ nếp áo bị kéo từ bàn tay tới thân người kia (xem cảnh 1 của ví dụ).

### Góc nghiêng: đi và đứng (`view: 'side'`)

Dùng cho cảnh đi bộ ngang khung. `face >= 0` nhìn sang phải, `face < 0` sang trái. Một chu kỳ (2 bước) dài `buocNghieng(ch)` đơn vị (nhân thêm `s` nếu phóng), nên `walk = quãng đường / buocNghieng(ch)` thì chân không trượt. `buoc` từ 0 đến 1 trộn dáng đứng và dáng đi: giảm về 0 trong khoảng 0,3 giây trước khi dừng để không giật.

```js
const diN = (ch, t, ta, tb, xa, xb) => { const b = diBo(t, ta, tb, xa, xb, buocNghieng(ch));
  return { view: 'side', x: b.x, walk: t < tb ? b.walk : null, buoc: sm(clamp((tb - t) / .28)), face: xb >= xa ? 1 : -1 }; };
```

Cầm đồ dùng được `CAM_DO` (giỏ, gậy, quạt, gánh) và đích tay `hl`, `hr` như góc thẳng (`x` tính theo màn hình). Gánh ở góc nghiêng có một thúng trước, một thúng sau. Chưa có ở góc nghiêng: ngồi (`sit`), quay lưng, chuyển mượt sang góc thẳng (đổi góc nên đặt ở chỗ cắt cảnh hoặc che bằng một cú nhảy, cúi).

## Ví dụ

`vi-du/hq-gia-dinh/` (truyện mẹ bán chè): luỹ tre, cau, chuối, nhà lá, sân gạch, ruộng lúa, bếp, vẽ ngay trong `v1.js`, chép hàm cảnh sang dự án mới khi cần.
