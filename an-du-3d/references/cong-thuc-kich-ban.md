# Công thức kịch bản ẩn dụ

## Bước 1. Bảng ẩn dụ (làm trước khi viết lời)
Chọn một thế giới quen với người Việt, nhìn là hiểu, và có **chuyển động tự nhiên trùng với cơ chế** cần giải thích.

| Cần diễn | Thế giới gợi ý |
|---|---|
| dòng tiền, rò rỉ | lu nước, ống tre, ruộng bậc thang |
| tích lũy, lãi kép | tổ ong, hạt giống, đắp đê |
| tắc nghẽn, xếp hàng | bến phà, cổng làng, dây phơi |
| niềm tin, tin đồn | trống làng, diều, đèn lồng |
| cung và cầu | gánh hàng, cái cân |

Đạt khi trả lời được cả bốn câu:
1. Vật chính là gì, có tay chân thì trông ra sao?
2. Khi vấn đề nặng lên, vật chính *bị làm sao* nhìn thấy được?
3. Mỗi số liệu diễn bằng hành động nào?
4. Hai lựa chọn cuối bài là hai vật gì?

Một ẩn dụ cho cả bài. Không đổi ẩn dụ giữa chừng, không thêm vật mà bảng không có. Không dùng vườn cây, bầu ươm, đòn gánh dân số của clip mẫu. Đối chiếu `claude/so-video-da-lam.md` của dự án.

## Bước 2. Khung nhịp

| Nhịp | 20 giây | 60 giây | 120 giây | Việc |
|---|---|---|---|---|
| Kết luận sốc có số | 0 đến 3 | 0 đến 3 | 0 đến 4 | nói thẳng kết quả, vật rơi mạnh trùng số |
| Đụng tới bạn | gộp | 3 đến 7 | 4 đến 8 | gấp mấy, mất bao nhiêu |
| "Vì sao?" | có | có | có | tắt nhạc, máy lao vào trong vật |
| "Hình dung X là Y" | 4 đến 7 | 8 đến 18 | 9 đến 25 | mỗi vật một câu định nghĩa |
| Đang ổn rồi "Nhưng" | bỏ | 18 đến 28 | 25 đến 45 | lên cao rồi hạ |
| Lầm tưởng, "Không." | bỏ | 28 đến 32 | 45 đến 50 | im lặng trước chữ "Không", nhân vật phụ lạ |
| Hệ quả tăng dần | 7 đến 14 | 32 đến 45 | 50 đến 78 | ba cỡ: chung, một người, một nhà |
| Đối chiếu, công bằng | bỏ | 45 đến 50 | 78 đến 112 | nơi khác, phía đang làm |
| Khép vòng | 14 đến 16 | 50 đến 55 | 112 đến 118 | nhắc câu mở |
| Chọn A hay B | 16 đến 20 | 55 đến 60 | 118 đến 122 | hai vế cân bằng, không gài sẵn đáp án |

## Bước 3. Luật viết câu
- 3 đến 9 tiếng một câu, mỗi câu một hình, 3,0 đến 4,6 tiếng/giây. 60 giây khoảng 190 đến 230 tiếng.
- Số viết bằng chữ trong `narration` ("ba mươi nghìn"), viết bằng số trên biển.
- Đánh dấu phụ đề trong `cum`: `|` ngắt cụm, `*từ khóa*` vàng (được, cần), `!từ khóa!` đỏ (mất, nặng). Tối đa 6 đến 7 tiếng một cụm, nhiều nhất một cụm từ khóa.
- Không mở bằng "Ở thị trấn này". Không hù dọa: có số xấu thì phải có bối cảnh và nguồn.

## Bước 4. Nội dung giữ người xem
- **Nhân vật phản diện có mục đích** (mọt, lỗ thủng, dây leo): xuất hiện trong 3 giây đầu hoặc ngay sau đó, trở lại ít nhất ba lần, mỗi lần làm một việc khác.
- **Giữa bài có một cú lật** người xem không đoán trước, đặt sau khoảng lặng.
- **Tối đa 4 con số chính mỗi 60 giây.** Mỗi số diễn một kiểu khác nhau. Cảnh đếm lưới (100 ô nhìn từ trên) dùng nhiều nhất hai lần.
- **Một chi tiết đời thường** người Việt nhận ra (tô phở, tiền chợ, học phí), có nguồn nếu kèm số.
- **Câu kết** mời bình luận: hai vế đều có lý.

## Rút gọn không được đổi nghĩa
Kết luận ở giây 0 và chữ trên biển phải giữ điều kiện mà bỏ đi thì người xem hiểu sai. Đã gặp: biển "ĐỌC 1 LẦN" trong khi nhóm đó còn tự nhớ lại 3 lần; bản sửa ghi đủ trên biển của cảnh thí nghiệm, và câu mở vẫn là rút gọn nên phải nói rõ cho người dùng. Ghi đúng đối tượng đo (sinh viên, một người, giá trị trung bình), không biến thành "ai cũng vậy".

## Bước 5. Câu dễ đọc sai
Giọng máy hay đọc lơ lớ cụm số dài và tiếng gần âm đứng cạnh nhau (đã gặp: "tám mươi lăm lon", "Đẻ chậm hơn"). Viết câu ngắn, tách số ra khỏi từ láy âm, và luôn chạy `scripts/giong.py`.

## Bước 6. Số liệu
Mỗi con số thật ghi vào `claims` của cảnh kèm `nguon` là link cụ thể tới trang uy tín (không Wikipedia); phép tính tự làm thì ghi phép tính. `chay.py kiem` báo `claims` thiếu nguồn và cảnh có số trong lời (chữ số, mươi, trăm, nghìn, triệu, gấp mấy) mà `claims` trống; số nhỏ như "ba lần" không tự nhận ra, phải tự ghi. Số không phải số liệu thì ghi `nguon` là "không phải số liệu". Chủ đề sức khỏe, thủ tục, chính sách: kiểm chứng theo `video-studio` (`agents/kiem-chung.md`, mức cao).
