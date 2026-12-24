# Chế độ "nhật ký hành trình"

## Tóm tắt

Dùng khi người dùng gửi cảnh quay dài của một quá trình (chơi game theo ngày, sửa nhà, trồng vườn) và muốn video kể lại theo mốc. Có **chế độ ngày**: mỗi ngày một clip, mỗi ngày một video, các ngày nối nhau qua `so-hanh-trinh.json` người dùng giữ và gửi lại (`hanh_trinh.py so-moi`, `so-xem`, `kiem --so`, `dung --so`, `so-ghi`). Hồ sơ `profiles/hanh-trinh.md`. Không HyperFrames; `scripts/hanh_trinh.py` (`chuan-bi`, `khao-sat`, `kiem`, `dung`) đọc `nhat-ky.json`, cắt và tua đoạn cho vừa lời, gắn nhãn mốc. Bản quay màn hình điện thoại: chạy `chuan-bi` trước (xoay, gỡ chấm AssistiveTouch, soi đầu cuối). Giữ cổng duyệt kịch bản và bản xem trước.

Dùng khi người dùng có nhiều cảnh quay thật của một quá trình dài (chơi game theo ngày, sửa nhà, trồng vườn, học một kỹ năng, chuyến đi) và muốn một video kể lại: chọn đoạn đáng kể, tua cho vừa lời, gắn mốc ngày hoặc chặng.

Khác "video có sẵn": chế độ đó giữ nguyên hình và chỉ thêm lời. Chế độ này cắt, chọn và tua.

## Rút từ đâu

Phân tích một video kể lại một năm chơi game mô phỏng nông trại (hai phần, 70 phút, khổ ngang 854x480) người dùng gửi ngày 17/12/2026. Số đo:

| Mục | Số đo |
|---|---|
| Lời | khoảng 14.900 tiếng; 4,1 đến 4,2 tiếng/giây khi đang nói, khoảng 3,55 tính cả video (Whisper small, ước lượng) |
| Khoảng lặng trên 3 giây giữa hai câu | 2 chỗ trong 70 phút |
| Hình đổi (ffmpeg scene > 0,3, gồm cả chuyển màn trong game) | trung vị 3,2 giây, 90% dưới 8,8 giây |
| Mốc | ngày 1 đến hơn 100; phần một (35 phút) đi hết khoảng 50 ngày đầu, tức khoảng 40 giây một ngày |
| Âm lượng | khoảng -16 LUFS |

Chưa đánh giá được: nhạc nền dưới lời, hiệu quả giữ người xem.

Chỉ học cách làm. Không dùng lời, câu đùa, cốt truyện, hình hay chữ ký kênh của video mẫu.

## Cách kể (làm theo)

1. **Mở bằng hoàn cảnh trước mốc 1** (khoảng 20 đến 40 giây): đời cũ, biến cố, lý do bắt đầu. Người xem có lý do theo đến cuối.
2. **Mốc luôn trên hình**: nhãn "Ngày N" (hoặc "Tuần", "Chặng") góc trên trái suốt video.
3. **Xương sống là việc lặp, thịt là thứ thay đổi**: không kể lại việc lặp mỗi ngày; chỉ nói khi nó đổi (công cụ mới, cách mới, hỏng).
4. **Ba loại tuyến chạy song song**, mỗi tuyến cài sớm, nhắc lại, trả muộn:
   - mục tiêu có số đo tăng dần (tiền, diện tích, cấp);
   - việc lớn mở khóa từng phần (công trình, bộ sưu tập);
   - quan hệ hoặc đối thủ (người thương, kẻ phá).
5. **Mỗi đoạn là nguyên nhân rồi hệ quả**: cần gì, thử gì, được hay hỏng, vì thế làm gì tiếp.
6. **Giọng ngôi thứ nhất, tự giễu nhẹ**; câu ngắn nối bằng "hôm sau", "thế là", "nhưng mà". Đùa đặt ở chỗ thất bại.
7. **Kết trả tuyến cảm xúc**, rồi mới đến lời cảm ơn, ngắn.

Không ghi nhãn tua lên hình (người dùng yêu cầu ngày 17/12/2026). Video mẫu có đoạn gắn nhãn tua nhanh, nhưng phần lớn là cắt nhảy. Ưu tiên chọn đoạn ngắn đúng việc; tua là để nén đoạn đi lại, lặp tay.

## Đầu vào và quyền

- Cảnh quay của chính người dùng. Video của người khác chỉ dùng để tham khảo cách làm.
- Cảnh game: hình, nhạc trong game thuộc nhà phát hành. Mở trang chính sách nội dung của nhà phát hành, ghi vào `credits.md`; chưa mở được thì báo rõ.
- Cảnh đời thật: che người khác, địa chỉ, biển số, thông tin cá nhân trước khi dựng (cách làm mờ ở `che-do-video-co-san.md`).
- Chỉ đưa vào hình của chuyện: màn hình chính, thanh thông báo, vạch vuốt, chấm AssistiveTouch của điện thoại phải cắt hoặc gỡ.
- Trước khi quay, nhắc người dùng tắt AssistiveTouch và bật Không làm phiền.
- iPhone: quay màn hình hoặc camera đều được. Video dài nên chia file theo chặng, gửi qua Google Drive nếu quá lớn.

## Quy trình

0. Bản quay màn hình điện thoại: làm bước này trước mọi bước khác.

```bash
python3 SKILL/scripts/hanh_trinh.py chuan-bi DU_AN CLIP --xoay trai --cham 0:340:55:252
```

   - `--xoay trai|phai|khong`: game khổ ngang quay trên máy cầm dọc thì xoay. Nhìn một khung hình để chọn chiều.
   - `--cham TU:DEN:X:Y`: gỡ chấm AssistiveTouch, mỗi vị trí một lần khai. `X`, `Y` là tâm chấm (pixel sau khi xoay), `TU`, `DEN` là giây chấm nằm ở đó. Tìm vị trí trên một khung hình gốc; xem lại cả cột chứa chấm sau khi chạy. Lúc chấm bị chạm (trắng đặc) script dán ô sạch lấy trước đó, không có thì vá mờ.
   - Mở `qa/chuan-bi-dau.jpg`, `qa/chuan-bi-cuoi.jpg` và chọn `vao`, `ra`, `nhac_goc` né màn hình điện thoại. Giữa clip có thể còn thông báo: xem trên trang khảo sát.

1. `python3 SKILL/scripts/hanh_trinh.py khao-sat DU_AN CLIP... --moi 10`: trang ảnh có nhãn `mã clip, giây` ở `qa/khao-sat/`. Clip trên 30 phút dùng `--moi 30` cho lượt đầu, rồi xem kỹ đoạn cần.
2. Hỏi người dùng (một lần): mốc tính theo gì, 2 đến 3 sự kiện họ thấy đáng nhất, chỗ không được đưa vào, thời lượng đích. Chuyện gì xảy ra ngoài hình thì phải do họ kể, không đoán.
3. Lập `nhat-ky.json` và viết `scenes.json` cùng mã cảnh:

```json
{"nhan_moc": "Ngày",
 "nguon": {"a": "/mnt/user-data/uploads/phan1.mp4"},
 "tuyen": [{"id": "vuon", "ten": "mảnh vườn hoang"}],
 "muc": [{"canh": "s01", "moc": 1, "nguon": "a", "vao": 24, "ra": 45, "tuyen": ["vuon:cai"]}]}
```

| Trường | Nghĩa |
|---|---|
| `vao`, `ra` | giây trong clip nguồn |
| `moc` | số mốc, hiện thành `nhan_moc` + số; `nhan` thay cả chuỗi; bỏ cả hai thì không hiện |
| `tuyen` | `<id>:cai`, `<id>:nhac`, `<id>:tra` |
| `hoi_tuong` | `true` khi cố ý quay về mốc cũ |

   Cảnh game có nhạc riêng: thêm `nhac_goc`, không thì tiếng bị tua theo hình và nghe méo.

```json
"nhac_goc": [{"nguon": "a", "tu": 6, "den": 46}, {"nguon": "a", "tu": 171.5, "den": 272},
             {"nguon": "a", "tu": 616, "den": 681}]
```

   Các đoạn phát nối tiếp ở tốc độ thật, cross-fade 1,5 giây, mỗi đoạn đưa về -32 LUFS; đoạn cuối tự cắt, thiếu thì báo lỗi. Chọn đoạn dài có nhạc, ít tiếng thao tác (đoạn cắt cảnh, đối thoại), không lấy đoạn có màn hình điện thoại. Có `nhac_goc` thì tiếng riêng từng đoạn tắt. Dùng `nhac_goc` thì không chạy `nhac_nen.py`, trừ khi người dùng muốn thêm nhạc studio.

   `"nhan_tua": true` chỉ khi người dùng muốn thấy nhãn tua.

   Mỗi cảnh một ý, lời khoảng 2 đến 8 giây (10 đến 30 tiếng). Ngân sách lời: giây đích x 3,5.
4. **Soát lời khớp hình** (bắt buộc, trước cổng 1; `kiem` chỉ bắt độ dài, không biết hình có đúng lời không):

```bash
python3 SKILL/scripts/hanh_trinh.py soat DU_AN                       # mọi cảnh, tối đa 24 cảnh một trang (clip dọc ít hơn)
python3 SKILL/scripts/hanh_trinh.py moc DU_AN CLIP 64:80:4 1290:1330:5   # tìm mốc đúng cho cảnh lệch
python3 SKILL/scripts/hanh_trinh.py soat DU_AN --canh s006,s007      # soát lại riêng cảnh đã sửa
```

   - Xem đủ mọi trang `qa/soat/`. Sự kiện lời nêu đích danh (thư, hội thoại, menu, nhặt đồ, giờ giấc) phải thấy trong 3 khung. Không thấy thì dùng `moc` lấy giây đúng; hình không có thì đổi lời.
   - Mốc `vao`, `ra` không đoán theo trang khảo sát thưa: khảo sát cách 10 giây có thể lệch cả chục giây so với sự kiện ngắn.
   - Lỗi "đoạn ngắn hơn lời đọc" (`kiem` ở bước 5) thì nới đúng cảnh đó rồi `soat --canh` lại; không chia lại mốc hàng loạt theo tỉ lệ.
   - Tiết kiệm: xem khảo sát một lượt, `moc` chỉ quanh sự kiện, soát lại chỉ cảnh đã đổi; không viết script tạm cho các việc này.

5. `hanh_trinh.py kiem DU_AN` phải 0 lỗi. Cổng duyệt 1: bảng cảnh (mốc, đoạn nguồn, lời, tuyến). Duyệt xong khóa bằng `khoa_kich_ban.py khoa`.
6. `tts.py scenes.json DU_AN`.
7. `hanh_trinh.py dung DU_AN --kho ngang --preview`, gửi duyệt (cổng 2); duyệt xong bỏ `--preview`. TikTok dùng `--kho doc` (nền mờ, hình giữa).
8. Như bước 7, 8 của `SKILL.md`: `nhac_nen.py` (tùy chọn), `chuan_am.sh`, `check_output.py ... --chuan-am`, `package.py`. Bản `--preview` nhỏ một nửa nên `check_output.py` sẽ báo sai độ phân giải. Video dài: bản xem trước gửi qua điện thoại nên nén thêm (`ffmpeg -i ... -vf scale=640:-2 -crf 31 -b:a 64k`; bản 31,7 phút còn khoảng 47 MB).

Sửa một cảnh rồi chạy lại `dung`: chỉ cảnh đổi được dựng lại.

## Script làm gì

- Tốc độ mỗi cảnh = dài đoạn nguồn / dài lời. Nhãn `TUA xN` mặc định tắt; bật thì hiện từ 1,5 lần (dưới 10 lần lấy một số lẻ cắt xuống, ví dụ `TUA x1,5`). Trên 8 lần cảnh báo; chậm dưới 0,75 lần là lỗi.
- Tiếng clip gốc để nhỏ (`--tieng-goc -20` dB, `-60` là tắt); tua trên 4 lần thì tắt.
- `phu-de.srt` chia từ lời đọc theo số tiếng (mốc ước lượng). Không ghi cứng phụ đề.

## Chế độ ngày

Dùng khi người dùng gửi clip từng ngày và muốn mỗi ngày một video (ví dụ chơi game rồi quay màn hình điện thoại). Các bước 0 đến 8 như trên, khác ở chỗ các ngày nối nhau qua **sổ hành trình** `so-hanh-trinh.json`. Workspace không giữ sang chat khác, nên người dùng giữ file này và gửi kèm clip mỗi ngày.

```bash
python3 SKILL/scripts/hanh_trinh.py so-moi so-hanh-trinh.json --ten "Tên hành trình" --nhan-moc Ngày   # ngày đầu
python3 SKILL/scripts/hanh_trinh.py so-xem so-hanh-trinh.json      # các ngày sau: đọc trước khi viết
python3 SKILL/scripts/hanh_trinh.py kiem DU_AN --so so-hanh-trinh.json
python3 SKILL/scripts/hanh_trinh.py dung DU_AN --kho doc --so so-hanh-trinh.json
python3 SKILL/scripts/hanh_trinh.py so-ghi so-hanh-trinh.json DU_AN --tom-tat "Ngày này xảy ra gì, một hai câu"
```

- `so-xem` in mốc cuối, trạng thái từng tuyến (chưa cài, đang chạy, đã trả; số lần nhắc), ba video gần nhất và câu treo của video trước. Câu mở của video mới nối từ câu treo đó; không tóm tắt lại cả hành trình.
- `kiem --so` thêm: tuyến khai ở các ngày trước dùng được trong `nhat-ky.json` mà không phải khai lại; `cai` một tuyến đã cài là LỖI (dùng `nhac`); `tra` một tuyến đã trả hoặc chưa từng cài là LỖI; mốc lùi so với mốc cuối trong sổ là CẢNH BÁO (cố ý thì `hoi_tuong`). Một video không cần đủ cài và trả, nên không báo thiếu phần cài hay trả. `dung` cũng phải kèm `--so`, không thì tuyến chỉ khai ở ngày trước bị báo sai.
- `so-ghi` chạy sau khi người dùng duyệt (cổng 2): kiểm lại, rồi ghi mốc từ đến, tóm tắt, câu treo (câu cuối lời đọc của cảnh cuối) và các bước tuyến của video này. Cùng một dự án ghi hai lần thì từ chối, trừ `--ghi-de` (giữ nguyên vị trí của ngày đó trong sổ). Mã dự án là tên thư mục: mỗi ngày một thư mục khác tên. Một ngày có nhiều video thì mỗi video là một dự án riêng, cùng mốc.
- Gửi lại file sổ ở bước 8 (`package.py` chép vào `output/` nếu sổ nằm trong thư mục dự án).
- Mỗi ngày chỉ hỏi người dùng một câu (điều đáng nhớ nhất hôm nay, chỗ không được đưa vào). Chuyện xảy ra ngoài hình do họ kể, không đoán.
- Không ép ngày nào cũng có cú lật hay biến cố. Luật không lặp cú lật (`soat_canh.py loat`) không áp dụng cho chế độ này vì sự việc lấy từ cảnh quay thật. Tránh lặp bằng cách đọc `so-xem`: không dùng lại câu mở, câu chốt, câu đùa của các ngày trước.
- Tổng kết tuần hoặc tháng: gom các clip còn giữ như chế độ mẻ ở trên; dùng tóm tắt trong sổ để biết ngày nào đáng kể.

## Giới hạn

- Gỡ chấm: thông số lớp phủ đo trên một bản quay iPhone (592x1280, xoay trái). Vẫn còn vệt tròn rất mờ; máy, phiên bản iOS hay độ mờ khác thì chưa thử. Không tự tìm vị trí chấm.
- Gỡ chấm nhận lúc chấm bị chạm khi giữa chấm trắng đặc; game có nền trắng ở chỗ chấm thì bị coi là đang chạm và vá mờ cả vùng. Đặt chấm vào chỗ nền tối hoặc gỡ bằng tay đoạn đó.
- Không tự nhận ra màn hình điện thoại: người làm xem hai trang ảnh đầu, cuối và trang khảo sát.
- Script không tự biết đoạn nào hay: người làm chọn trên trang ảnh, người dùng duyệt.
- Trang ảnh cách nhau vài giây nên có thể bỏ sót khoảnh khắc ngắn; xem dày hơn quanh đoạn chọn.
- Chế độ ngày: sổ chỉ nhớ những gì `so-ghi` ghi; không tự biết nội dung clip. `kiem --so` bắt lệch mốc và tuyến, không bắt câu đùa hay câu mở lặp ý. Đã thử với clip và giọng đọc tổng hợp: hai ngày liên tiếp (cài, nhắc, trả tuyến qua sổ), một video ngày 2 cảnh 6 giây khổ dọc dựng 3,6 giây trên máy này, `check_output.py` ĐẠT, `package.py` chép sổ vào `output/`. Chưa thử với clip thật của game và giọng `tts.py`, chưa đo thời gian dựng video ngày dài 45 đến 90 giây.
- Đã thử: 5 cảnh, 22,5 giây, từ hai clip dài 35 phút, khổ ngang và dọc đều ĐẠT `check_output.py`, mỗi khổ dựng khoảng 18 giây trên máy 2 nhân. Bản 1.85.0: 48 cảnh khổ ngang 1080p từ bản quay màn hình iPhone (có `chuan-bi` và `nhac_goc`) ĐẠT `check_output.py --chuan-am`; chưa đo thời gian dựng. Chưa thử khổ dọc với `nhac_goc`.
