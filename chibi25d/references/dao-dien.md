# Engine khai báo cảnh (thử nghiệm)

Viết `v1.canh.json` thay cho `v1.js`. Mọi bước khác của `references/hq.md` giữ nguyên (`kich-ban`, `giong`, `xem`, `giao`). Mẫu: `vi-du/hq-mau-canh/`. Cần gì ngoài thư viện thì viết thêm `v1.js` chỉ đăng ký vào `DD` (mục cuối). Thư mục không có `v1.canh.json` thì chạy như cũ.

## Khung file

```json
{"title": "DÒNG 1|DÒNG 2", "music": "nhe-nhang",
 "nhan_vat": {"ONG": {"age": "old", "hairStyle": "short", "seed": 3}},
 "goc": [{"t": "s1", "in": "whip", "may": {"x": [130, 10], "y": -320, "z": [1.35, 1.75]}, "boi": "san", "lop": []}],
 "tieng": {"nen": [[0, "s3", "birds", 0.5]], "sfx": [["s5:cọt", "squeak", 0.6]]},
 "bia": {"may": {"x": 0, "y": -330, "z": 2.1}, "boi": "san", "lop": [], "chu": [{"chu": "CHỮ BÌA", "y": 420, "co": 150}]}}
```

`lop` vẽ theo thứ tự ghi (sau đè trước). Mỗi lớp là một trong `ai` (nhân vật), `vat` (đồ vật), `hieu` (hiệu ứng), có thể giới hạn bằng `tu`, `den` (mốc).

## Mốc

`"s3"` đầu cảnh 3. `"s1:lau#2"` tiếng "lau" lần 2 của cảnh 1 (tiếng xuất hiện nhiều lần thì bắt buộc ghi lần). Thêm `>` lấy cuối tiếng. Cộng trừ giây ở đuôi: `"s6+0.5"`. `"+1.25"` là giây tính từ đầu góc quay.

## Giá trị động

| Viết | Nghĩa |
|---|---|
| `[a, b]` | chạy đều hết góc quay, êm hai đầu |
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
