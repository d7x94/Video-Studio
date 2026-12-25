---
name: "hanh-trinh"
description: "Dựng video tiếng Việt kể lại một quá trình dài từ cảnh quay thật của người dùng (chơi game theo ngày, sửa nhà, trồng vườn, học một kỹ năng, chuyến đi): chọn đoạn đáng kể, cắt và tua cho vừa lời, lồng tiếng, gắn nhãn mốc ngày; khổ 9:16 và 16:9. Có chế độ ngày: mỗi ngày một clip, một video, các ngày nối nhau qua sổ so-hanh-trinh.json. Dùng khi người dùng gọi hanh-trinh, gửi bản quay màn hình game hoặc clip quá trình và nói '100 ngày...', 'từ con số 0', 'nhật ký hành trình', 'hôm nay chơi xong, làm video', 'làm tiếp ngày hôm nay', hoặc gửi kèm so-hanh-trinh.json. Không dùng khi chỉ cần thêm lời, lồng tiếng, làm mờ mà giữ nguyên hình (video-studio). Cần cài kèm skill video-studio (giọng đọc, chuẩn âm, đóng gói)."
---

# hanh-trinh

Phiên bản skill: 0.1.0 (khớp file `VERSION`; xem `CHANGELOG.md`).

Từ cảnh quay thật của một quá trình dài, dựng một video kể lại theo mốc. Cắt, chọn và tua bằng `scripts/hanh_trinh.py`; không dùng HyperFrames, không có nhân vật vẽ. Trao đổi với người dùng bằng tiếng Việt.

`SKILL` là thư mục chứa file này. **Cần cài kèm `video-studio`**: skill này gọi script của nó, không chép lại, và **không cần đọc `SKILL.md` của nó**. Mỗi lệnh Bash là một shell mới, nên đặt lại ở đầu lệnh nào dùng `$VS`:

```bash
VS=SKILL/../video-studio     # hai skill thường nằm cạnh nhau; không có thì tìm thư mục video-studio trong danh sách skill
```

Không thấy `video-studio` thì dừng và nhờ người dùng cài, không tự viết script thay.

Mỗi video một thư mục `~/studio/<slug>/` (gọi là `DU_AN`). Workspace không giữ sang chat khác. Cách kể, xương sống và tuyến truyện: đọc `references/cach-ke.md` trước khi viết lời. Số đo, giới hạn đã biết: `references/gioi-han.md`, đọc khi gặp lỗi gỡ chấm hoặc cần ước thời gian.

## Mặc định

| Mục | Video kể cả hành trình | Chế độ ngày |
|---|---|---|
| Khổ hình | 16:9; 9:16 khi người dùng yêu cầu | 9:16; thêm 16:9 khi người dùng muốn |
| Thời lượng | theo cảnh quay; bản đầu 3 đến 8 phút | 45 đến 90 giây |
| Khung kể | hoàn cảnh, mốc 1, các chặng, điểm rơi (một thất bại thật), trả tuyến, kết | câu nối hôm qua (từ câu treo trong sổ), việc của ngày, một khoảnh khắc đáng kể, câu treo cho ngày mai |
| Giọng | Hải Đăng, 1.0 | như bên |
| Tiếng gốc | có nhạc trong game thì `nhac_goc` (chạy liền, tốc độ thật, không thêm nhạc studio); không thì -20 dB | như bên |
| Nhãn tua | không ghi | như bên |
| Phụ đề | file `.srt`, không ghi cứng | như bên |

## Quy tắc

- Không bịa sự kiện, cảm xúc của người thật hay lời thoại không có trong cảnh quay hoặc lời kể của người dùng.
- Người khác xuất hiện trong chuyện đời thật: chỉ kể khi người dùng nói họ đồng ý.
- Việc đã xảy ra lấy từ cảnh quay và lời người dùng. Số liệu, khuyến cáo, quy định bên ngoài phải có nguồn đã mở đọc, ghi vào `kiem-chung.md` (cơ quan phát hành, link thẳng, ngày); không có nguồn thì bỏ câu đó. Khuyến cáo sức khỏe, thủ tục: làm theo `$VS/agents/kiem-chung.md`.
- Không dùng nhạc, hình, logo của người khác ngoài cảnh quay người dùng gửi. Watermark âm thanh của VieNeu để nguyên.
- Không tự đăng tải. Nhãn nội dung AI do người dùng quyết khi đăng; chỉ nhắc.
- Dừng ở hai cổng duyệt. Người dùng nói "chạy thẳng" thì không dừng, vẫn khóa kịch bản, và ghi ở tin nhắn cuối rằng kịch bản chưa được duyệt.

## Đầu vào và quyền

- Cảnh quay của chính người dùng. Video của người khác chỉ dùng để tham khảo cách làm.
- Cảnh game: hình, nhạc trong game thuộc nhà phát hành. Mở trang chính sách nội dung của nhà phát hành, ghi vào `credits.md`; chưa mở được thì báo rõ.
- Cảnh đời thật: che người khác, địa chỉ, biển số, thông tin cá nhân trước khi dựng (cách làm mờ ở `$VS/references/che-do-video-co-san.md`).
- Chỉ đưa vào hình của chuyện: màn hình chính, thanh thông báo, vạch vuốt, chấm AssistiveTouch của điện thoại phải cắt hoặc gỡ.
- Trước khi quay, nhắc người dùng tắt AssistiveTouch và bật Không làm phiền.
- iPhone: quay màn hình hoặc camera đều được. Video dài nên chia file theo chặng, gửi qua Google Drive nếu quá lớn.

## Quy trình

0. **Môi trường**: chạy nền `bash "$VS/scripts/setup.sh"` (cài một lần mỗi workspace) rồi làm tiếp các bước dưới. Cần `ffmpeg`; `soat`, `moc`, `khao-sat` cần Pillow, `chuan-bi --cham` cần OpenCV, `setup.sh` cài sẵn.

   **Bản quay màn hình điện thoại** thì làm bước này trước mọi bước khác:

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

   Mẫu `scenes.json` (mỗi mã cảnh có đúng một mục trong `muc`):

```json
{"title": "Tên video", "voice": "Hải Đăng", "speed": 1.0,
 "scenes": [{"id": "s01", "narration": "Ngày mười hai, tui bán được mẻ dâu đầu tiên.",
             "subtitle": "Ngày 12, tui bán được mẻ dâu đầu tiên."}]}
```

   `narration` viết theo cách đọc; có số, tên riêng phiên âm thì thêm `subtitle` viết dạng chuẩn. Cảnh nêu số liệu, khuyến cáo ngoài cảnh quay thì thêm `claims` kèm nguồn.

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

5. `hanh_trinh.py kiem DU_AN` phải 0 lỗi. Cổng duyệt 1: bảng cảnh (mốc, đoạn nguồn, lời, tuyến). Dừng chờ người dùng duyệt. Duyệt xong khóa bằng `python3 "$VS/scripts/khoa_kich_ban.py" khoa DU_AN`; sửa lời sau đó thì `khoa_kich_ban.py cap-nhat DU_AN s03 --ly-do "..."`. Cảnh có chữ số (kể cả "Ngày 12" trong `subtitle`) hoặc có `claims` thì script đòi `--da-kiem-chung`: đối chiếu lại với cảnh quay, lời người dùng hoặc nguồn, ghi vào `kiem-chung.md`, rồi mới thêm cờ này.
6. Lồng tiếng: `python3 "$VS/scripts/khoa_kich_ban.py" kiem DU_AN && python3 "$VS/scripts/tts.py" DU_AN/scenes.json DU_AN`, rồi chạy lại `hanh_trinh.py kiem DU_AN`: lúc này độ dài lấy theo giọng thật, cảnh vừa đủ lúc ước lượng có thể thành lỗi.
7. `hanh_trinh.py dung DU_AN --kho ngang --preview`, gửi bản xem trước (cổng duyệt 2), dừng chờ. Hỏi về nội dung, cách đọc tên riêng và số, hình, nhịp. TikTok dùng `--kho doc` (nền mờ, hình giữa). Duyệt xong bỏ `--preview`. Bản `--preview` nhỏ một nửa nên `check_output.py` sẽ báo sai độ phân giải. Video dài thì nén thêm để gửi qua điện thoại (`ffmpeg -i ... -vf scale=640:-2 -crf 31 -b:a 64k`; bản 31,7 phút còn khoảng 47 MB).
8. Hoàn thiện từng khổ (`final_landscape.mp4` hoặc `final_portrait.mp4`), trong thư mục dự án:

```bash
python3 "$VS/scripts/nhac_nen.py" . --kieu KIEU          # tùy chọn; bỏ khi đã có nhac_goc
bash "$VS/scripts/chuan_am.sh" renders/final_portrait.mp4
python3 "$VS/scripts/check_output.py" timeline.json renders/final_portrait.mp4 --frames qa/portrait --srt phu-de.srt --chuan-am
python3 "$VS/scripts/package.py" . --thumb-at 2.5
```

   `check_output.py` phải ĐẠT và tự xem `qa/portrait/contact_sheet.png` trước khi giao. Viết `kich-ban.md`, `metadata.md` (tiêu đề, mô tả, hashtag; giới hạn ký tự ở `$VS/references/nen-tang.md`) và `credits.md` (nguồn cảnh quay, nhà phát hành game, giọng VieNeu đã dùng, nhạc) trước khi chạy `package.py`. Gửi từng file trong `output/`.

Sửa một cảnh rồi chạy lại `dung`: chỉ cảnh đổi được dựng lại.

Sửa video đã giao ở cuộc chat mới: cần cả `du-an-nguon.zip` lẫn clip quay gốc, vì gói nguồn không chứa file video. Nói với người dùng giữ clip gốc khi giao.

## Script làm gì

- Tốc độ mỗi cảnh = dài đoạn nguồn / dài lời. Nhãn `TUA xN` mặc định tắt; bật thì hiện từ 1,5 lần (dưới 10 lần lấy một số lẻ cắt xuống, ví dụ `TUA x1,5`). Trên 8 lần cảnh báo; chậm dưới 0,75 lần là lỗi.
- Tiếng clip gốc để nhỏ (`--tieng-goc -20` dB, `-60` là tắt); tua trên 4 lần thì tắt.
- `phu-de.srt` chia từ lời đọc theo số tiếng (mốc ước lượng). Không ghi cứng phụ đề.

## Chế độ ngày

Dùng khi người dùng gửi clip từng ngày và muốn mỗi ngày một video (ví dụ chơi game rồi quay màn hình điện thoại). Các bước 0 đến 8 như trên, khác ở chỗ các ngày nối nhau qua **sổ hành trình** `so-hanh-trinh.json`. Workspace không giữ sang chat khác, nên người dùng giữ file này và gửi kèm clip mỗi ngày.

```bash
python3 SKILL/scripts/hanh_trinh.py so-moi DU_AN/so-hanh-trinh.json --ten "Tên hành trình" --nhan-moc Ngày   # ngày đầu
python3 SKILL/scripts/hanh_trinh.py so-xem DU_AN/so-hanh-trinh.json      # các ngày sau: đọc trước khi viết
python3 SKILL/scripts/hanh_trinh.py kiem DU_AN --so DU_AN/so-hanh-trinh.json
python3 SKILL/scripts/hanh_trinh.py dung DU_AN --kho doc --so DU_AN/so-hanh-trinh.json
python3 SKILL/scripts/hanh_trinh.py so-ghi DU_AN/so-hanh-trinh.json DU_AN --tom-tat "Ngày này xảy ra gì, một hai câu"
```

- `so-xem` in mốc cuối, trạng thái từng tuyến (chưa cài, đang chạy, đã trả; số lần nhắc), ba video gần nhất và câu treo của video trước. Câu mở của video mới nối từ câu treo đó; không tóm tắt lại cả hành trình.
- `kiem --so` thêm: tuyến khai ở các ngày trước dùng được trong `nhat-ky.json` mà không phải khai lại; `cai` một tuyến đã cài là LỖI (dùng `nhac`); `tra` một tuyến đã trả hoặc chưa từng cài là LỖI; mốc lùi so với mốc cuối trong sổ là CẢNH BÁO (cố ý thì `hoi_tuong`). Một video không cần đủ cài và trả, nên không báo thiếu phần cài hay trả. `dung` cũng phải kèm `--so`, không thì tuyến chỉ khai ở ngày trước bị báo sai.
- `so-ghi` chạy sau khi người dùng duyệt (cổng 2): kiểm lại, rồi ghi mốc từ đến, tóm tắt, câu treo (câu cuối lời đọc của cảnh cuối) và các bước tuyến của video này. Cùng một dự án ghi hai lần thì từ chối, trừ `--ghi-de` (giữ nguyên vị trí của ngày đó trong sổ). Mã dự án là tên thư mục: mỗi ngày một thư mục khác tên. Một ngày có nhiều video thì mỗi video là một dự án riêng, cùng mốc.
- Để file sổ trong thư mục dự án, đúng tên `so-hanh-trinh.json`, và chạy `so-ghi` trước `package.py`: `package.py` chép sổ vào `output/`. Gửi lại sổ cho người dùng ở bước 8.
- Mỗi ngày chỉ hỏi người dùng một câu (điều đáng nhớ nhất hôm nay, chỗ không được đưa vào). Chuyện xảy ra ngoài hình do họ kể, không đoán.
- Không ép ngày nào cũng có cú lật hay biến cố. Luật không lặp cú lật (`soat_canh.py loat`) không áp dụng cho chế độ này vì sự việc lấy từ cảnh quay thật. Tránh lặp bằng cách đọc `so-xem`: không dùng lại câu mở, câu chốt, câu đùa của các ngày trước.
- Tổng kết tuần hoặc tháng: gom các clip còn giữ rồi làm như một video dài; dùng tóm tắt trong sổ để biết ngày nào đáng kể.
