# Âm thanh cho video kinh dị, gây sợ hãi

Dùng cho thể loại kể chuyện biến thể "quy luật kỳ lạ" (quy tắc quỷ dị) và mọi kịch bản kinh dị. Rút từ video "Xóm đếm bát" (khổ dọc, chibi tay chân que, 142,8 giây). Giọng đọc chỉ nghe thử bằng đo đạc, chưa có phản hồi chấm điểm bản cuối từ người dùng.

## Vì sao cần làm riêng
Trộn mặc định (giọng sạch, nhạc nằm dưới giọng) cho điểm âm thanh thấp: giọng to và phẳng, nhạc chạy đều không ăn theo truyện. Bản đạt hơn gồm ba thứ: giọng trầm hơn kèm lớp thì thầm, nhạc có cao trào đặt đúng nhịp kịch bản, và tiếng động canh theo từng từ trong lời đọc.

## Quy trình (chạy sau khi có `timeline.json`, `moc-tu.json`, `renders/final_<khổ>.khong-nhac.mp4`)
1. `python3 SKILL/scripts/nhac_kinh_di.py PROJECT --chi-tong-hop` tạo `audio/nhac-nen.tong-hop.wav`: lớp nhấn (tim đập tăng dần, hộp nhạc lệch tông, riser, hit) theo `nhip` trong `scenes.json` (nhịp 5 leo thang, 6 cú lật, 8 chốt). Không có lớp này vẫn chạy được, bỏ bước này.
2. Nhạc nền chính: nếu người dùng cung cấp nhạc và yêu cầu rõ thì `python3 SKILL/scripts/nhac_ghep_2bai.py PROJECT NEN_DEU.mp3 NHAC_CAO_TRAO.mp3 --lech-dong GIÂY`: bài đều làm nền suốt video, bài cao trào bắt đầu ở giây `--lech-dong` để đỉnh nhạc rơi vào nhịp leo thang, im lặng 0,5 giây trước cảnh chốt (`--im-truoc s33`), ghi `audio/nhac-nen.wav`. Không có nhạc của người dùng thì dùng `nhac_nen.py --kieu` như thường lệ (nhạc tự tổng hợp) và bỏ bước này.
3. Tiếng động: viết `PROJECT/sfx-kinh-di.json` rồi `python3 SKILL/scripts/sfx_kinh_di.py PROJECT`. Mỗi dòng `[canh, cum_tu, loai, luc, dB, pan, dai]`: tiếng đặt đúng giây từ đó được đọc (cộng `luc`), `pan` từ -1 đến 1, `dai` tính bằng giây cho loại kéo dài. Danh sách loại: `sfx_kinh_di.py --danh-sach`, mô tả ở `assets/am-thanh/danh-muc.json`. Ví dụ đầy đủ 39 sự kiện: `assets/am-thanh/mau-su-kien-xom-dem-bat.json`. Gió nền và tiếng cót két thưa tự thêm.
4. Trộn và chuẩn âm: `python3 SKILL/scripts/mix_kinh_di.py PROJECT` rồi `bash SKILL/scripts/chuan_am.sh renders/final_<khổ>.mp4` và `check_output.py ... --chuan-am`. Thông số mặc định: giọng hạ khoảng 1 cung (giữ nguyên độ dài nên nhép miệng không lệch), thêm lớp thì thầm, nhạc ép theo lời đọc (ngưỡng 0,02, tỉ lệ 5), tiếng động không bị ép và +4 dB.

## Số đo trên Xóm đếm bát
Khi đọc, giọng hơn nhạc khoảng 10 dB; khi nghỉ, nhạc nổi lên còn kém giọng khoảng 5 dB. -14,1 LUFS, đỉnh -1,4 dBTP, `check_output.py` ĐẠT. Chuỗi trên chạy lại từ các script trong skill này trên bản sao dự án và ra kết quả ĐẠT.

## Lưu ý
- Hạ tông giọng quá 1,5 cung thì mất rõ chữ.
- `moc_tu` bỏ dấu khi tìm cụm, nên "Ba lật" và "Bà lật" trùng nhau: dùng `luc` thay vì cụm thứ hai.
- Nhạc người dùng cung cấp: không đóng gói và không đưa vào git. Phải ghi tên bài, tác giả, nguồn vào credits; nếu chưa xác minh giấy phép thì ghi "chưa xác minh" và nhắc người dùng kiểm tra trước khi đăng. Quy tắc mặc định ở `references/nhac-nen.md` (studio không nhận file nhạc của người dùng, không tìm nhạc trên mạng) vẫn giữ; chỉ dùng cách này khi người dùng yêu cầu rõ.
- Tiếng thật từ thư viện CC0 (tùy chọn): `python3 SKILL/scripts/lay_am_thanh.py PROJECT [--goi rpg] [--ten rpg/creak1]` tải về `audio/thu-vien/<gói>/`, kiểm sha256 từng file theo `assets/am-thanh/am-thanh-cc0.json`; tải từ GitHub Release `am-thanh-cc0-v1` của repo (riêng gói `rpg` còn đường dự phòng từ bản sao ghim commit). `--danh-sach [gói]` xem tên và thời lượng. Gói: `rpg` (kẽo kẹt, cửa, bước chân, vải, dao, nồi kim loại, sách), `ui`, `digital`, `jingles` (81 đoạn nhạc ngắn kiểu chiptune, kèn, thép, không có nhạc kinh dị), `casino` (tên file kiểu `card-fan-1`, `dice-throw-1`). Trong `sfx-kinh-di.json` dùng loại `mau:<gói>/<tên>`, ví dụ `mau:rpg/creak1`, `mau:rpg/doorOpen_1`, `mau:rpg/footstep03`, `mau:rpg/knifeSlice`; `dai` không dùng. `sfx_kinh_di.py` kiểm trước mọi sự kiện `mau:` (tên có trong danh mục, file đã tải) và in lệnh tải còn thiếu. File không nằm trong git. Phải ghi credits theo dòng "Credits:" mà `lay_am_thanh.py` in ra (Kenney, CC0, trang gốc từng gói).
- Các gói này không có nhạc nền và không có tiếng kinh dị chuyên dụng (hơi thở, ù tai, nền ambient); đó là việc của các loại tổng hợp. Chưa tìm được nhạc kinh dị CC0 đã xác minh nên chưa có thư viện nhạc kinh dị; nhạc vẫn do người dùng cung cấp hoặc `nhac_kinh_di.py` tổng hợp.
- Nguồn mới chỉ được thêm khi kiểm giấy phép từ trang gốc và ghim kích thước, sha256 từng file (xem `CLAUDE.md`).
