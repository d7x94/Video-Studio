# Changelog

## [0.5.0] - 2027-01-02

- `nghe` điền sẵn mốc tiếng thật vào `cau.txt`, giữ câu thêm 0,2 giây sau tiếng, tối thiểu 1,2 giây, không chồng câu sau. Mốc gốc của Whisper vẫn ở `nghe.txt`.
- `cau.txt` ghi sẵn lời gốc và số ký tự tối đa cho từng câu (dòng `#`).

## [0.4.0] - 2027-01-02

- `kiem.png` rải đều tối đa 20 câu, luôn có câu cuối. Trước đây video 11 đến 19 câu chỉ soát 10 câu đầu.
- `nghe` đo âm lượng, cảnh báo câu có mốc đầu sớm hơn tiếng thật từ 0,2 giây kèm mốc gợi ý.
- Câu hơn một dòng được ngắt ở dấu câu hoặc chia hai dòng cân nhau; ` / ` trong bản dịch là chỗ ngắt tự đặt.
- `kiemcheo.py` gộp các câu ngắn liền nhau trước khi nhận dạng.
- Cảnh báo "dài quá 2 dòng" theo số dòng thật sau khi ngắt, không tính dấu ` / `.
- `dung VIDEO`: cảnh báo và ngắt dòng tính theo đúng video đưa vào.
- `SKILL.md`: gói cần cài khi đầu vào là link, cách xử lý khi mạng chặn tên miền.

## [0.3.1] - 2027-01-02

- `nghe` xóa `tieng.wav`, `cheo.txt`, `ra.txt` của video trước: trước đây nghe video câm trong thư mục cũ thì `kiemcheo.py` chép lời của video cũ.
- Cảnh báo "dài quá 2 dòng" tính theo khổ hình: khổ dọc 9:16 chỉ chứa khoảng 20 ký tự mỗi dòng, mức 84 ký tự cũ để lọt câu 4 dòng.
- `kiem` so với đúng video đã đưa vào `dung`, không phải luôn so với video lúc `nghe`.
- Báo lỗi rõ khi thiếu file, file không có hình, chưa chạy `nghe` hoặc `dung`.

## [0.3.0] - 2027-01-02

- `kiemcheo.py` dùng FireRedASR2-AED int8 (tải qua `lay_asr.py` của `video-studio`, cùng bản với chế độ dịch) thay bản CTC. Không còn mốc từng chữ của FireRed.
- FireRed nghe theo khúc tối đa 10 giây (SenseVoice vẫn 30 giây): khúc 30 giây có khoảng lặng dài làm AED bỏ sót câu nói nhỏ phía sau.

## [0.2.0] - 2027-01-01

- Thêm `scripts/kiemcheo.py`: kiểm chéo bằng SenseVoice, FireRedASR2, tùy chọn TinyASR.
- Thêm quy tắc đối chiếu nhiều model.
- Video dài được nhận dạng theo khúc tối đa 30 giây để không hết bộ nhớ.

## [0.1.0] - 2027-01-01

- Đưa skill vào repo. Thêm `scripts/phude.py` (`nghe`, `ra`, `dung`, `kiem`).
- Lồng tiếng chuyển sang công cụ của `video-studio`.
