---
name: "phu-de-video"
description: "Làm phụ đề hoặc lồng tiếng cho video có sẵn hay link video, mốc khớp giọng nói. Dùng khi người dùng xin phụ đề, dịch video, thuyết minh, lồng tiếng."
---

# Phụ đề và lồng tiếng

Phiên bản skill: 0.5.0 (xem CHANGELOG.md).

Dùng cho phụ đề nhanh. Video cần kiểm dịch kỹ (sức khỏe, thủ tục) dùng chế độ dịch của skill video-studio.

Công cụ: `scripts/phude.py` trong thư mục skill này (`python3 -I SKILL/scripts/phude.py`). Cần FFmpeg, `faster-whisper`, numpy, Pillow (`pip install faster-whisper pillow`); kiểm chéo cần thêm `sherpa-onnx==2.0.4` (TinyASR: `tinyasr==0.3.0`). Đầu vào là link: cài thêm các gói ở mục 3 của skill tai-media-mxh. Model large-v3 tải qua `lay_asr.py` của skill video-studio (khoảng 3,1 GB, lần đầu).

## Quy trình
1. `phude.py nghe VIDEO_HOẶC_LINK`. Video dài: chạy nền (nohup) rồi chờ. Nhiều video: đặt `PHUDE_W` riêng cho mỗi video. Link được tải bằng `tai.py` của skill tai-media-mxh; báo `mang cua may chan ten mien` thì xin người dùng mở đúng tên miền đó rồi chạy lại (máy chủ video đổi theo từng bài, có thể phải mở thêm lần nữa), không lách.
2. Đọc `nghe.txt` (lời kèm mốc từng từ). Câu có `[CHU Y] moc dau som`: Whisper đặt mốc đầu vào khoảng lặng; mốc đo theo âm lượng đã điền sẵn vào `cau.txt`, đối chiếu thêm với mốc SenseVoice nếu có kiểm chéo, lệch nhiều thì nghe lại. Video có chữ sẵn trên hình: đọc `chu*.png` (số đỏ = 1/100 giây, mỗi khung cách khoảng 1 giây), lấy chữ và mốc theo đó.
3. Kiểm chéo: bắt buộc khi video tiếng Trung có đoạn p thấp, tiếng cười, nhạc nền, hoặc người dùng xin; không chạy cho video nghe rõ. `python3 -I SKILL/scripts/kiemcheo.py --lang zh` (cùng thư mục làm việc và `PHUDE_W` như `phude.py`; SenseVoice, FireRedASR2-AED; tải lần đầu khoảng 1,05 GB cho SenseVoice và 1,2 GB cho FireRed, FireRed dùng chung với chế độ dịch của video-studio; chỉ SenseVoice cho mốc từng chữ). Thêm `--tiny` chỉ khi người dùng xin TinyASR. Đọc `cheo.txt` theo mục Kiểm chéo.
4. Điền bản dịch vào `cau.txt` (`bắt đầu|kết thúc|bản dịch|1 có người nói, 0 chữ trên hình`). Mốc đã điền sẵn (giữ thêm 0,2 giây sau tiếng, tối thiểu 1,2 giây nếu không chạm câu sau). Dòng `#` phía trên ghi lời gốc của Whisper và số ký tự tối đa: dịch vừa giới hạn ngay từ đầu; đổi mốc thì giới hạn là 20 ký tự mỗi giây. Mỗi dòng đúng một câu nói, không gộp; câu dài thì tách theo mốc từng từ. Câu hơn một dòng được tự ngắt ở dấu câu hoặc giữa câu; chỗ ngắt cắt đôi từ ghép thì tự đặt bằng ` / ` trong bản dịch. Đoạn hát chỉ ghi `♪ nhạc ♪`, không chép hay dịch lời. Nghe không ra thì bỏ trống, không bịa.
5. `phude.py ra`, rà sai nghĩa, ngôi xưng, tên; sửa theo cảnh báo.
6. `phude.py dung` (`--le`: khoảng cách phụ đề tới đáy, tính theo tỷ lệ chiều cao, mặc định 0.14; đổi khi đè chữ gốc).
7. `phude.py kiem`, xem `kiem.png` (tối đa 20 câu, rải đều từ câu đầu đến câu cuối).
8. Gửi file kèm vài dòng, nêu mốc giây chưa chắc. Người dùng xin cả tải video: giao 2 file, bản gốc và bản `_phude-vi`, giữ nguyên tên gốc (nền tảng, tài khoản, ngày đăng).

## Kiểm chéo
- Giữ câu khi ít nhất 2 model độc lập nghe ra cùng ý; chữ đồng âm khác nhau vẫn tính là khớp. Câu chỉ một model nghe được: không đưa vào, nêu trong báo cáo kèm mốc.
- Đọc cả lượt toàn bài lẫn lượt cắt từng đoạn (câu ngắn liền nhau được gộp thành một đoạn). Hai lượt của một model khác nhau: độ chắc chắn thấp, nói rõ.
- Whisper hay bịa câu quảng cáo kênh ở đoạn không có lời (明镜, 订阅, 独播剧场): bỏ.
- Đoạn `nghe.txt` không có câu vẫn có thể có lời: xem các khoảng trống trong `cheo.txt`.
- TinyASR yếu hơn trên đoạn nhiều tiếng cười (mới thử một video); không dùng làm căn cứ duy nhất. Gói `tinyasr` trên PyPI do bên thứ ba đóng gói (yshalsager/tinyasr-python).

## Lồng tiếng
`phude.py` không lồng tiếng. Dùng `tts.py` và `ghep_loi_video_co_san.py` của skill video-studio, mốc `cue` lấy theo `cau.txt`.

## Quy tắc
- Ưu tiên chính xác hơn tốc độ.
- Giữ độ phân giải gốc, H.264 để xem trên iPhone cũ.
- Người dùng báo lệch: nghe lại từng câu, không chỉnh mốc bằng cách đoán.
