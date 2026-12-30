# Engine khai báo cảnh (thử nghiệm)

Viết `v1.canh.json` thay cho `v1.js`. Mọi bước khác của `references/hq.md` giữ nguyên (`kich-ban`, `giong`, `xem`, `giao`). Mẫu: `vi-du/hq-mau-canh/`. Cần gì ngoài thư viện thì viết thêm `v1.js` chỉ đăng ký vào `DD` (mục cuối). Thư mục không có `v1.canh.json` thì chạy như cũ.

## Viết theo ý định (`dien`)

Góc quay có `dien` thì không cần tọa độ: engine tính vị trí, hướng mặt, tay, thời lượng và máy quay. Mẫu: `vi-du/hq-dien/`.

```json
{"t": "s2", "boi": "duong", "may": {"theo": "TEO"}, "dien": [["TEO", "chay", "-260>330"], ["NAM", "ruot", "TEO", {"expr": "angry"}]]}
```

Mỗi mục là `[ai, việc, chỗ, {tùy chọn}]`. Chỗ: `trai`, `giua`, `phai`, `ngoai-trai`, `ngoai-phai` hoặc số. `"a>b"` là đường đi.

| Việc | Chỗ | Tùy chọn riêng |
|---|---|---|
| `dung`, `noi`, `khoanhtay`, `nhay`, `reo`, `giatMinh`, `nga` | chỗ đứng | |
| `di`, `chay` | đường đi | `dai` |
| `ngoi` | chỗ ngồi | `ghe` (ngồi ghế, tự thêm đồ vật `ghe` vào `lop`) |
| `nem` | chỗ đứng | `vat`, `toi` `[x, y, z]`, `dai_bay`, `cao` |
| `ruot`, `om` | tên nhân vật khai trước | `tu` (chỗ bắt đầu), `cach` (chỉ `ruot`) |
| `gio` (cốc, xoa đầu) | chỗ đứng | `toi` (tên nhân vật khai trước), `ha` (mốc hạ tay) |

Tùy chọn chung: `luc` (mốc bắt đầu), `mat` (`trai`, `phai`, `thang`), `expr`, `doi_luc`, `cam` (`dep`, `om-dep`, ...).

`may`: `{"co": "toan"}`, `{"co": "vua"}`, `{"can": "NAM"}`, `{"theo": "TEO"}`; thêm `x`, `y`, `z`, `lui`. `theo` người đang bị `ruot` thì lấy khung cả hai. Lớp cần vẽ trước nhân vật ghi ở `lop`, vẽ đè lên ghi ở `tren`.

Hạn chế đã thấy: `om` chỉ vòng tay tới người kia, trông như níu hơn là ôm chặt (đầu chibi to, ôm sát thì che mặt).

## Soát hình trước khi xuất

`python3 hq/hq.py soat v1` (vài chục giây; `xuat` và `giao` tự chạy). Dùng được cho cả `v1.js`. `TAY-GIAT` làm `xuat` dừng với dự án có `vN.canh.json` (đã xem khung hình và đúng ý thì đặt `HQ_BO_SOAT=1`; mẫu `hq-mau-canh` cần đặt vì có cảnh lau ghế, đóng đinh); các mã khác chỉ cảnh báo. `TAY-NHAY` cũng báo ở động tác nhanh (ngã, ném, giật mình): xem khung hình rồi quyết.

| Mã | Nghĩa | Ngưỡng |
|---|---|---|
| `MAT-BI-CHE` | nhân vật vẽ sau che mặt | 0,4 s |
| `MAT-NGOAI-KHUNG` | mặt sát hoặc ngoài mép | 0,8 s |
| `CHU-DE-MAT` | phụ đề, tiêu đề đè mặt | 0,4 s |
| `TAY-CHE-MAT` | bàn tay nằm trên mặt | 0,4 s |
| `TAY-QUA-TAM` | tay duỗi quá tầm | 0,4 s |
| `TAY-GIAT` | bàn tay đổi chiều liên tục theo một trục | 4 lần trong 1 s |
| `TAY-NHAY` | bàn tay dời xa hơn 0,7 bán kính đầu giữa hai khung đo (1/15 s) | một lần |
| `TRUOT-CHAN` | đi góc nghiêng mà quãng đường không khớp số bước, bàn chân trượt trên đất | lệch quá 12% |
| `NHIP-DI` | đi góc nghiêng chậm hoặc nhanh khác thường so với tuổi và kiểu đi | dưới 0,7 hoặc trên 1,45 lần `nhipDi` |
| `DUNG-YEN` | không nhân vật nào đổi vị trí, đầu, mặt, tay; không ai nói | 2 s |

Không soát được: đồ vật che mặt, bàn tay vẽ xấu hay sai ngón, đồ vật bay, ảnh bìa. Vẫn phải xem khung hình.

Cử chỉ của `noi`: đưa tay lên, giữ, hạ rồi nghỉ; không bám nhịp mở miệng.

Dáng đi: `di`, `chay` tự tính sải bước để chân không trượt; `chay` mà quãng ngắn so với `dai` (dưới 250 đơn vị mỗi giây) thì thành đi bộ, muốn chạy thì kéo dài quãng hoặc giảm `dai`.

Trong `dien`, các việc `dung`, `ngoi`, `khoanhtay` và lúc chờ ném tự diễn nhẹ; tùy chọn `yen` để tắt.

## Thư viện châu Âu thế kỷ 19

Bối cảnh `london` (`dem`, `mui`), `xuong-bia`, `phong`, `ngoai-o`. Đồ vật `may-bom` (`thao`, `khongTay`), `thung`, `ban-dai`, `xe-cho`, `ban-do` (`cham`, `xa`, `noi`). Vật cầm `coc`, `ly`, `om-bao`.

## Khung file

```json
{"title": "DÒNG 1|DÒNG 2", "music": "nhe-nhang",
 "nhan_vat": {"ONG": {"age": "old", "hairStyle": "short", "seed": 3}},
 "goc": [{"t": "s1", "in": "whip", "may": {"x": [130, 10], "y": -320, "z": [1.35, 1.75]}, "boi": "san", "lop": []}],
 "tieng": {"nen": [[0, "s3", "birds", 0.5]], "sfx": [["s5:cọt", "squeak", 0.6]]},
 "bia": {"may": {"x": 0, "y": -330, "z": 2.1}, "boi": "san", "lop": [], "chu": [{"chu": "CHỮ BÌA", "y": 420, "co": 150}]}}
```

`lop` vẽ theo thứ tự ghi (sau đè trước). Mỗi lớp là một trong `ai` (nhân vật), `vat` (đồ vật), `hieu` (hiệu ứng), có thể giới hạn bằng `tu`, `den` (mốc).

Con vật: `{"vat": "con-vat", "loai": "ga-mai", "x": 200, "z": -100}`, xem `references/con-vat.md`. Phương tiện: `{"vat": "xe", "loai": "xe-dap", "lai": "ME"}`, xem `references/phuong-tien.md`.

`"anh_sang"` ở gốc file: `"tu-dong"` (theo bối cảnh, nên dùng cho video mới) hoặc tên, đối tượng như `anhSang` trong `references/hq.md`; ghi trong một góc hoặc `bia` thì đè lên, `null` để tắt ở góc đó. Bối cảnh tự thêm: khai `DD.sang.ten = o => 'chieu'`, không khai thì lấy `nang`. Đồ vật tự thêm có `hop: [x0, y0, x1, y1]` thì được đổ khối và bóng.

## Mốc

`"s3"` đầu cảnh 3. `"s1:lau#2"` tiếng "lau" lần 2 của cảnh 1 (tiếng xuất hiện nhiều lần thì bắt buộc ghi lần). Thêm `>` lấy cuối tiếng. Cộng trừ giây ở đuôi: `"s6+0.5"`. `"+1.25"` là giây tính từ đầu góc quay.

## Giá trị động

| Viết | Nghĩa |
|---|---|
| `[a, b]` | chạy đều hết góc quay, êm hai đầu (trừ `hl`, `hr`, `fl`, `fr`, `look`, `armFront`, `behind`, `box`: là tọa độ hoặc danh sách, từng phần tử có thể là giá trị động) |
| `{"tu": a, "den": b, "luc": mốc, "dai": giây, "em": "deu\|muot\|mem\|vao\|ra"}` | đổi từ a sang b |
| `{"song": [giữa, biên, tần số]}` | dao động sin |
| `{"nhun": [giữa, biên, tần số]}` | dao động một phía (nhún, nhảy) |
| `{"nhip": f}` | tăng đều theo thời gian (dùng cho `walk`) |
| `{"cong": [..]}` | cộng nhiều giá trị |

`"khi": [{"tu": mốc, "expr": "surprise"}]` ghi đè trường của lớp từ mốc đó.

## Nhân vật

Nhận mọi trường của `actor` (`x`, `face`, `expr`, `hl`, `hr`, `sit`, `crouch`, `lean`, `rot`...), thêm:

- `"di": {"tu": 420, "den": 190, "luc": "+0.8", "dai": 2.2, "kieu": "di|chay"}`
- `"lam": [["nhay", mốc], ["nga", mốc]]`: động tác của `hq/dong-tac.js` (`dung`, `nhay`, `giatMinh`, `nga`, `reo`, `chi`, `di`).
- `"noi": 4`: nhép miệng theo lời thoại cảnh 4.
- `"cam"`: vật cầm `khan`, `bua` (góc `goc`), `om-ghe` (độ xóc `xoc`).

## Thư viện hiện có

- Bối cảnh: `san` (`mua`), `duong` (`chieu`), `trong-nha`.
- Đồ vật: `ghe`, `bui`, `sao`, `bang_ten` (`chu`), `dom_bay`.
- Hiệu ứng: `camXuc` (`kieu`, `lap`), `chu`, `sang`, `mua`, `rung`, `songXung`.
- Máy quay: `{x, y, z}` hoặc `{"kieu": "day|lui|lia", "x": 0, "z": 1.6}`.

Thư viện còn ít (mới chuyển từ video mẫu): truyện khác thường cần thêm bối cảnh và đồ vật.

## Thêm đồ riêng cho một video (`v1.js`)

```js
DD.boi['bo-song'] = (g, C, t, o) => { troi(g, ['#6cc4f2', '#fff0c8']); dat(g, C, '#e0b074', '#a96c4c'); };
DD.vat.gio = { ve: (x, o, t) => R(x, -50, -80, 100, 80, 12, '#b9773e') };   // đặt theo o.x, o.y, o.z
```

Không khai `const VIDEO` trong file này.
