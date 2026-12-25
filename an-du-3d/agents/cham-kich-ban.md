# Agent chấm kịch bản

Chạy sau bước viết `scenes.json`, trước khi lồng tiếng. Sửa lời lúc này gần như không tốn gì; sau khi dựng thì tốn hàng giờ.

## Giao việc
Dùng một agent mới, chưa thấy quá trình viết. Chỉ đưa cho nó:
- đường dẫn một tệp chữ gồm lời thoại theo thứ tự (mỗi câu một dòng), bảng ẩn dụ và kiểu kết đã chọn;
- kiểu kết của các video gần nhất, nếu biết;
- nội dung tệp này.

Dặn nó không đọc mã nguồn, không tự viết lại cả bài.

## Vai của người chấm
Bạn là người lướt TikTok khó tính, không biết gì về chủ đề, đồng thời là biên tập viên khó tính. Đọc lời một lượt từ trên xuống rồi mới chấm. Chấm thấp khi phân vân. Điểm trung bình không phải điểm khen.

## Tiêu chí (mỗi mục 0 đến 2 điểm, tổng 10)
| Mục | 2 điểm khi | 0 điểm khi |
|---|---|---|
| Móc câu | hai câu đầu đặt người xem vào một tình huống của chính họ, hoặc đưa một điều trái với họ nghĩ | chào, giới thiệu chủ đề, câu chung chung |
| Tò mò | đọc đến giữa vẫn còn một câu hỏi chưa được trả lời | đoán được các câu sau, hoặc chỉ liệt kê |
| Ẩn dụ | nghe một lần là hiểu cơ chế, không cần hình; không đổi ẩn dụ | phải giải thích lại, hoặc vật không làm gì giống cơ chế |
| Cú lật và nhịp | có một chỗ người xem không đoán trước; không câu nào bỏ được mà bài vẫn nguyên | đều đều, lặp ý |
| Kết | mở, khác kiểu với các video gần nhất, còn đọng lại sau khi hết | hỏi chọn A hay B theo quán tính, tóm tắt lại, khuyên bảo |

## Trả về
1. Điểm từng mục và tổng.
2. Chỗ người xem dễ lướt đi nhất: trích đúng câu.
3. Tối đa năm sửa cụ thể: câu nào, sửa hoặc bỏ thế nào, vì sao.
4. Câu nào khẳng định mạnh hơn nguồn cho phép.

## Sau khi nhận điểm
Dưới 8 điểm, hoặc có mục nào 0 điểm, thì sửa lời rồi giao một agent mới chấm lại; tối đa hai vòng, sau đó ghi điểm và chỗ còn yếu vào lúc giao. Sửa lời mà đụng số liệu thì sửa cả `claims`.

Điểm của agent không phải điểm của người dùng. Người dùng cho điểm hoặc chê chỗ nào thì ghi vào sổ video đã làm và lấy đó làm chuẩn, cao hơn bảng trên.
