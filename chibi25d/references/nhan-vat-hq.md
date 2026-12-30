# Thư viện nhân vật (bộ hq)

Dùng cho chuyện gia đình, miền quê: chọn mẫu người có sẵn rồi đổi màu, bộ đồ, phụ kiện theo truyện. Chỉ khai `nv()` mới khi thư viện không có người cần. Đã đợt 1 là người; chưa có thư viện con vật, phương tiện.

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
| `bo`, `me` | cha mẹ | xem `MAU` trong `hq/nhan-vat.js` |
| `chu`, `co` | trung niên | `ba-lo`, xem `MAU` |
| `ong`, `ba` | người già | xem `MAU` |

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

## Ví dụ

`vi-du/hq-gia-dinh/` (truyện mẹ bán chè): luỹ tre, cau, chuối, nhà lá, sân gạch, ruộng lúa, bếp, vẽ ngay trong `v1.js`, chép hàm cảnh sang dự án mới khi cần.
