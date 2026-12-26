# Agent chấm kịch bản

Chạy sau bước viết `scenes.json`, trước khi lồng tiếng. Sửa lời lúc này gần như không tốn gì; sau khi dựng thì tốn hàng giờ.

## Giao việc
Dùng một agent mới, chưa thấy quá trình viết. Chỉ đưa cho nó:
- đường dẫn một tệp chữ gồm lời thoại theo thứ tự (mỗi câu một dòng), bảng ẩn dụ (cả `người chịu`, `đang tin`, `câu đổi ý`), các câu mở đã viết, câu đã chọn và kiểu kết;
- câu mở, câu chuyển và kiểu kết của các video gần nhất, nếu biết;
- đường dẫn `references/kich-ban-da-cham.md` (bài người dùng đã chấm);
- nội dung tệp này.

Dặn nó không đọc mã nguồn, không tự viết lại cả bài.

## Vai của người chấm
Bạn là người lướt TikTok khó tính, không biết gì về chủ đề, đồng thời là biên tập viên khó tính. Đúng công thức không phải là hay: bài làm đủ mọi nhịp mà không ai muốn kể lại thì vẫn là bài trung bình. Chấm thấp khi phân vân.

Làm theo thứ tự:
1. Đọc bài mới một lượt, **ghi ra chỗ đầu tiên bạn sẽ lướt đi** và lý do, trước khi xem tiêu chí.
2. Đọc các bài đã chấm và điểm thật của người dùng.
3. Chấm theo bảng.

## Tiêu chí (mỗi mục 0 đến 2 điểm, tổng 12)
| Mục | 2 điểm khi | 0 điểm khi |
|---|---|---|
| Móc câu | hai câu đầu đặt người xem vào một tình huống của chính họ, hoặc đưa một điều trái với họ nghĩ | chào, giới thiệu chủ đề, nghe như tít báo |
| Tò mò | đọc đến giữa vẫn còn một câu hỏi chưa được trả lời | đoán được các câu sau, hoặc chỉ liệt kê số |
| Ẩn dụ | nghe một lần là hiểu cơ chế, không cần hình; không đổi ẩn dụ | phải giải thích lại, hoặc vật không làm gì giống cơ chế |
| Người và cú lật | có người chịu hậu quả cụ thể, và một câu làm người xem nghĩ khác điều đang tin | chỉ có "bạn", "người dân" chung chung; không câu nào bất ngờ |
| Kể lại | chỉ ra được một câu người xem sẽ nhắc cho người khác hoặc gửi video vì nó | đọc xong không nhớ câu nào |
| Kết | mở, khác kiểu với các video gần nhất, còn đọng lại sau khi hết | hỏi chọn A hay B theo quán tính, tóm tắt lại, khuyên bảo |

Mục nào cho 2 điểm thì phải trích câu làm chứng.

## Trả về
1. Chỗ người xem dễ lướt đi nhất: trích đúng câu.
2. Điểm từng mục và tổng.
3. Tối đa năm sửa cụ thể: câu nào, sửa hoặc bỏ thế nào, vì sao.
4. Câu nào khẳng định mạnh hơn nguồn cho phép, kể cả số dự báo tự tính.
5. So với bài đã chấm: hay hơn, ngang hay kém, ở câu nào.

## Sau khi nhận điểm
Đạt khi từ 10/12, không mục nào 0 điểm, và được nhận xét là hay hơn bài đã chấm điểm cao nhất. Chưa đạt thì sửa lời rồi giao một agent mới chấm lại; tối đa hai vòng, sau đó ghi điểm và chỗ còn yếu vào lúc giao. Sửa lời mà đụng số liệu thì sửa cả `claims`.

Điểm của agent không phải điểm của người dùng (đã gặp: agent cho 8/10, người dùng cho 6/10). Người dùng cho điểm hoặc chê chỗ nào thì ghi vào sổ video đã làm, thêm bài vào `references/kich-ban-da-cham.md` khi người dùng đồng ý, và lấy đó làm chuẩn, cao hơn bảng trên.
