# Bộ vẽ và phim-canh.js

Sáu file trong `ve/`, nạp theo thứ tự: `loi.js` (toán, nét, máy quay), `nhan.js` (nhân vật), `vat.js` (đồ vật), `boi.js` (bối cảnh, tông), `hieu.js` (hiệu ứng), `phim.js` (nối theo giây), rồi `phim-canh.js` của dự án. Mọi thứ là hàm thuần của `t`: không dùng `Math.random`, `Date`, biến cộng dồn.

Tọa độ thế giới: sàn chỗ nhân vật đứng là `y = 0`, lên trên là âm, tường gặp sàn ở `-150`. Người cao khoảng 785, tâm đầu ở `-572`.

## Mốc

`BD('c01')` bắt đầu câu, `KT('c01')` hết câu, `Q('c01', 'cụm từ', lần)` giây cụm đó được nói (sai cụm thì báo lỗi), `TOTAL`. Dùng mốc này thay cho giây gõ tay, để đổi giọng thì hình tự khớp lại.

## dungPhim({...})

| Khóa | Nội dung |
|---|---|
| `boi`, `bo` | bối cảnh và tùy chọn: `den: [x, y, cỡ]`, `tienCanh: [[x, y, cỡ]]`, `dem`, `tuong`, `chanTuong`, `gachBong`, `ngay` |
| `vai` | `{ma: {nv: VAI.ba(), dau: {x, y, quay, mat, tayT, tayP}, dien: [[giây, tư thế, tùy chọn]]}}` |
| `vat` | `[{thu, tu, den, ve: (g, t) => ...}]`; `thu` lớn hơn vẽ sau (gần máy hơn). Nhân vật có `thu` bằng `y` |
| `canh` | `[{t, y, viec, co, may, tong, roi, hieu, vai, an, bo, phu}]` |
| `lat`, `lang` | `[{vat, cai, tra}]` theo giây; `[[từ, đến]]` |
| `nhac`, `nen`, `tieng` | kiểu của `nhac_nen.py`; `[[từ, đến, tên, mức]]`; `[[giây, tên, mức]]` |
| `bia` | `{t, canh, ve(g)}` ảnh bìa |

Máy quay: `may: {vi, doc: [[0, {x, y, z, mo}], [giây, {...}, dài, 'giat']], ngang: [...]}`. Mục đầu là chỗ đặt máy, mục sau là một lần di chuyển.

Tư thế: `x y s quay(-1..1) gat ngoeo nghieng nen nhay mat tayT tayP chanT chanP dauX`. Tùy chọn: `d` dài, `da` lấy đà, `nay` độ nảy, `em` chuyển mềm, `deu` đều, `nhay` nhảy cao bao nhiêu.
Tay đặt sẵn: `buong hong gio chiPhai chiTrai chiLen chiXuong chongCam omMa thuTruoc xoeNgang tuVe ban chamKhan`, hoặc `[x, y, 'nam|xoe|chi|cam', góc]`. `cam: {tay: 'P', ve: g => VAT.va(g)}` để cầm đồ.
Tầm tay: vai ở `(±88, -343)`, tay với tối đa 232; điểm xa hơn tự kéo về trên cùng hướng. Khuỷu tự chọn bên gập theo hướng bàn tay, cổ tay gập tối đa khoảng 55 độ. Bàn tay cao hơn `y = -365` vẽ trước đầu, nên giơ tay thì đặt `|x|` từ 200 trở lên cho khỏi che mặt. Người chỉ vào người đứng cạnh thì thêm `thu: 1` trong tư thế để tay nằm trước người kia.
Biểu cảm: `thuong vui cuoi gian gao so soc nghi khinh guong dacy buon khoc nham tinh laodao`; chỉnh riêng `{goc: 'soc', lx: 1}`.
Mèo: `tayT/tayP: [x, y, 'nam|dem']` hoặc `null`, thêm `phong` (phồng má), `tai` (cụp tai), `duoi`.

## Có sẵn

- Người: `VAI.baNgoai ba ma ti na`; mèo `VAI.muop({mau, van})`. Đổi màu áo: `VAI.ti({ao: '#2f9a8c'})`.
- Đồ vật: `VAT.noiThitKho thit hotVit va chen dua ban gheDau chaiMam hu toi ot chao gacMangRe lich denTreo quatMay chauCay`.
- Đồ vật biết nói: `nv: {ten, loai: 'vat', ve: (g, T, t) => {g.translate(T.x, T.y); VAT.quatMay(g, t); matVat(g, 0, -250, .8, T, t);}}`.
- Bối cảnh: `bep`, `hem`, `anh`.
- Hiệu ứng: `tia toc loe rung va bui chu giatMinh hoi lap giot che khepTron`. Thêm `tieng`, `muc` để phát tiếng cùng mốc.
- Tiếng: `python3 SKILL/scripts/tieng.py` in tên; `--nghe-thu OUT.wav` để nghe.

## Thêm nhân vật mới

Chép một mục trong `VAI`, đổi: `da`, `toc`, `mat` (khuôn mặt, khoảng cách mắt), `nguoi` (dáng, áo quần), và các hàm vẽ `tocTruoc`, `ao`. Mỗi người có 2 đến 3 dấu nhận diện (tóc, đồ, một vật trên mặt) để thu còn 120 px vẫn phân biệt. Đầu chiếm 0,45 đến 0,52 chiều cao (`cham` đo). Nhân vật riêng của một video đặt ngay trong `phim-canh.js`, không sửa `nhan.js`.

## Ảnh nền của người dùng

Đặt ảnh vào `anh/`, khai `anh/nguon.json`:

```json
[{"ma": "bep", "tep": "bep.jpg", "nguon": "ảnh tôi chụp", "quyen": "của tôi"}]
```

rồi dùng `boi: 'anh', bo: {lop: [{anh: 'bep', x: -1200, y: -1500, rong: 2400, p: .8}]}`. `p` là độ sâu: 0 rất xa, 1 ngang nhân vật.
