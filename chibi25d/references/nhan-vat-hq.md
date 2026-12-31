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

Trả về các khóa `st` cho `actor`. `gio` (giỏ rau), `gay` (gậy), `quat` (quạt mo, truyền `t` để phe phẩy), `ganh` (quang gánh; truyền `walk` để thúng nhún theo bước, `hang`: `'qua'` mặc định, `'che'` là nồi và chồng bát, `false` là thúng trống), `bung` (hai tay ôm bát, tô: `{ face, x, y, rong, ve: (g, x, y) => ... }`; `rong` là nửa bề ngang vật, `ve` vẽ vật quanh điểm giữa hai bàn tay, `y` tính từ vai xuống; `face` truyền đúng `face` của người).

## Ngồi

`st.sit: 1, seat` là độ cao mặt ghế so với chân; dùng ghế thấp (`seat` khoảng 34 đến 66), cao hơn thì trông như đứng. Thêm `dui: true` để vẽ đùi và đầu gối khi nhìn từ trước. Ghế, chõng vẽ trước người ngồi.

## Khóc òa

`expr: 'oa'`: mắt nhắm chặt hình `> <`, miệng mếu. `cry` cũ là miệng há, dễ đọc thành cười khi quay cận.

## Đút, múc, ăn

`actor` trả `head` và `s` theo màn hình; miệng xấp xỉ `[head[0] + face * 60 * s, head[1] + 76 * s]` (đầu nghiêng hay cúi thì xem khung hình rồi chỉnh). Vẽ thìa trong `or` để cán nằm trong nắm tay: `const d = vaoThan(C, NA, st, ...mieng); st.or = (g, hx, hy) => thia(g, hx, hy, d[0], d[1])`, kèm `nam: { r: { truc, m } }` (xem cảnh 7 và `anChung` trong ví dụ). Đừng vẽ thìa đè lên bàn tay sau khi gọi `actor`.

### Đặt tay

Đừng đặt bàn tay sát vai (ví dụ `hr: [44, 16]` với trẻ em): cả cánh tay bị thân che, chỉ còn hai bàn tay thò ra như chim cánh cụt. Cho tay đi ra ngoài thân để thấy khuỷu và cẳng tay: khóc ăn vạ `[±50, 58]`, giật mình `[±86, 6]` với bàn tay `open`, vẫy `[82, -30]`, bưng bát dùng `CAM_DO(ch, 'bung', ...)`. Tay không làm gì thì để trống `hl`, `hr`; ngồi đặt tay lên đùi `[±6..22, 118]`. Tay giữ nguyên độ dài nên đích gần vai thì khuỷu chìa ra ngoài: `[±20, 60]` là chống nạnh, không phải tay nghỉ. Chỉ, đưa đồ thì cho đích xa (`|x|` từ 110) để tay duỗi về phía vật. Ăn bằng thìa: để nắm tay cạnh cằm (`[74, 8]`), đầu thìa mới tới miệng. Muốn níu áo người khác thì đứng đủ gần và vẽ nếp áo bị kéo từ bàn tay tới thân người kia (xem cảnh 1 của ví dụ).

### Góc nghiêng: đi và đứng (`view: 'side'`)

Dùng cho cảnh đi bộ ngang khung. `face >= 0` nhìn sang phải, `face < 0` sang trái. Gọi `diNghieng`, đừng tự tính `walk`:

```js
const b = diNghieng(ME, t, ta, tb, xa, xb, 'nang');   // kiểu đi: thuong (mặc định), tha, voi, nang
actor(g, C, ME, { t, ...b, expr: 'smile' });            // trải hết các trường, không chép lẻ: thiếu `sai` là chân trượt
```

`diNghieng` lấy đà, giảm tốc ở hai đầu và chỉnh sải (0,68 đến 1,15) để lúc bắt đầu và lúc dừng chân không bị kéo lê. Chọn quãng đường theo nhịp thật: `giayDi(ch, quãng, kiểu)` là số giây nên dùng, `nhipDi(ch, kiểu)` là số bước mỗi phút. Quãng ngắn mà thời gian dài thì nhân vật đi như quay chậm: đi quãng dài hơn và cho máy trôi theo, hoặc dùng `tha`. `soat` báo `NHIP-DI`, `TRUOT-CHAN`. Tự tính thì `walk = quãng đường / (buocNghieng(ch, kiểu) * sai)`; `buoc` từ 0 đến 1 trộn dáng đứng và dáng đi.

Gậy (`CAM_DO(ch, 'gay')`) khi đi: mũi gậy chạm đất cùng lúc với chân bên kia và đứng yên trên mặt đất lúc chống.

Cầm đồ dùng được `CAM_DO` (giỏ, gậy, quạt, gánh) và đích tay `hl`, `hr` như góc thẳng (`x` tính theo màn hình). Gánh ở góc nghiêng có một thúng trước, một thúng sau. Chưa có ở góc nghiêng: ngồi (`sit`), quay lưng, chuyển mượt sang góc thẳng (đổi góc nên đặt ở chỗ cắt cảnh hoặc che bằng một cú nhảy, cúi).

### Thông số dáng đi

Bảng `NG` (theo tuổi) và `DANG_DI` (theo kiểu đi, nhân lên) ở đầu `hq/nghieng.js`. Mọi khớp tính ở `dangNghieng`; hình vẽ và `tools/kiem_chibi25d_hq.js` dùng chung hàm này.

| Tuổi | Nhịp (bước/phút) | Một chu kỳ / chiều cao hông | Chân chạm đất | Căn cứ |
|---|---|---|---|---|
| `kid` | 126 | 1,1 | 60% | chọn theo mắt: chưa có số đo cho tuổi này, đặt nhanh hơn nhóm 10-19 tuổi |
| `teen` | 112 | 1,1 | 60% | nhịp nhóm 10-19 tuổi: 111,9 [1] |
| `adult` | 108 | 1,1 | 60% | nhịp nhóm 30-39 tuổi: 107,9 [1] |
| `old` | 102 | 0,9 | 64% | nhịp từ 70 tuổi: 102,0; sải 1,05 m so với 1,29 m ở nhóm 30-39 tuổi, tỷ lệ 0,81 [1]; chân chạm đất 63,9% [2] |

- Pha chân chạm đất: IK ghim bàn chân. Pha vung: FK từ hông (đùi rồi cẳng chân), góc và vận tốc góc ở lúc nhấc mũi và chạm gót lấy từ pha IK nên nối liền. Gập gối đỉnh `GOI_VUNG` 1,08 rad là số chọn; hệ số `goi` trong `DANG_DI` giảm cho dáng mệt. Vận tốc gập gối lúc nhấc mũi quyết định đỉnh gập khi vung [8].
- Kiểu `thi` (thi đi bộ kiểu thế kỷ 19, gót chạm trước mũi) và `met` (kiệt sức) chọn theo mắt. Người đi bộ thi đấu hiện nay có sải dài hơn đi nhanh [9]; số đó chỉ để định hướng `thi`.
- Xoay ngược pha: biên độ xoay thân 14 đến 17 độ, xoay chậu 10 đến 13 độ [1]; trong mã nhân 1,6 để thấy được ở hình nhỏ. Vai và hông ngược pha là dáng đi bình thường, người đau lưng mất dần độ lệch pha này [3].
- Đầu êm hơn hông: người khỏe giảm dao động từ chậu lên đầu, ở người trẻ [4] và trẻ 8-11 tuổi [5]. Mức 55% là chọn theo mắt.
- Trễ pha vai, khuỷu, cổ tay (7% và 9% chu kỳ), hệ số của `tha`, `voi`, `nang`, độ nhấc chân: chọn theo mắt. Căn cứ duy nhất là khuỷu gập nhiều hơn khi đi nhanh [6]. Người gánh có đổi nhịp bước theo đòn và tải [7] nhưng tóm tắt bài không cho con số.
- Giới hạn khớp (`TAM_KHOP`): khuỷu 0 đến 145 độ, cổ tay lệch 20 độ, vai đưa ra sau 50 độ. Lấy theo trích đoạn tìm kiếm của bảng tầm khớp thông dụng (chưa mở trang gốc), đặt ở mức thận trọng.

Nguồn (tra qua PubMed): [1] người khỏe 10 tuổi trở lên, đo bằng Kinect v2, [10.1186/s12984-019-0568-y](https://doi.org/10.1186/s12984-019-0568-y), bảng 2. [2] [10.1016/j.gaitpost.2011.03.024](https://doi.org/10.1016/j.gaitpost.2011.03.024). [3] [10.1007/s00586-010-1639-8](https://doi.org/10.1007/s00586-010-1639-8). [4] [10.1186/1743-0003-5-30](https://doi.org/10.1186/1743-0003-5-30). [5] [10.1016/j.gaitpost.2010.01.012](https://doi.org/10.1016/j.gaitpost.2010.01.012). [6] [10.1016/j.gaitpost.2023.04.016](https://doi.org/10.1016/j.gaitpost.2023.04.016). [7] [10.1242/jeb.203760](https://doi.org/10.1242/jeb.203760). [8] [10.1016/j.jbiomech.2003.09.018](https://doi.org/10.1016/j.jbiomech.2003.09.018). [9] [10.1177/036354658301100204](https://doi.org/10.1177/036354658301100204).

## Ví dụ

`vi-du/hq-gia-dinh/` (truyện mẹ bán chè): luỹ tre, cau, chuối, nhà lá, sân gạch, ruộng lúa, bếp, vẽ ngay trong `v1.js`, chép hàm cảnh sang dự án mới khi cần.
