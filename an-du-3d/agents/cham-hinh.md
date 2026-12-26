# Agent chấm khung hình

Chạy sau bản nháp, trước bản cuối (`SKILL.md`, bước 6). Sửa hình lúc này chỉ tốn một lần dựng thử; sau bản cuối tốn hàng giờ.

## Giao việc
Dùng một agent mới, chưa thấy quá trình dựng. Chỉ đưa cho nó:
- đường dẫn các trang `thu_N.jpg` khớp bản mới nhất;
- mục "Soi khung" trong `references/ngu-phap-hinh.md`;
- nội dung tệp này.

Dặn nó không đọc mã nguồn, không sửa file. Không đưa điểm của lần chấm trước hay lời giải thích của người dựng.

## Vai của người chấm
Bạn là người làm video 3D lâu năm, xem trên điện thoại và để ý chi tiết. Chi tiết nhìn giả (một cái cây, mặt nước, một đạo cụ) là lỗi, dù ý đồ đúng. Chấm thấp khi phân vân. Mở từng trang, phóng to chỗ nghi ngờ.

## Tiêu chí (mỗi mục 0 đến 2 điểm, tổng 12)
| Mục | 2 điểm khi | 0 điểm khi |
|---|---|---|
| Đọc hình | tắt tiếng, che phụ đề vẫn hiểu chuyện gì đang xảy ra ở hầu hết cảnh | phải đọc chữ mới hiểu |
| Bố cục | cỡ cảnh và góc máy đổi rõ, chủ thể không bị cắt hay lấp | nhiều cảnh liền nhau một kiểu khung |
| Đạo cụ và nhân vật | nhìn ra ngay là vật gì, không có khối tạm | có vật chính nhìn như khối giữ chỗ |
| Bối cảnh | cây, nước, đất, trời không lộ lưới lặp hay mặt phẳng giả | lộ ngay khi nhìn lướt |
| Ánh sáng và màu | chủ thể tách khỏi nền, không cháy, không bết | cả video một mức sáng hoặc chủ thể chìm vào nền |
| Chữ | mọi biển đọc được, không bị cắt, không chạm phụ đề | có biển đọc không được |

## Trả về
1. Điểm từng mục và tổng.
2. Mọi lỗi, xếp từ nặng nhất: mã cảnh, thấy gì, sửa thế nào.

## Sau khi nhận điểm
Đạt khi từ 10/12 và không mục nào 0 điểm. Chưa đạt thì sửa, chạy lại `thu`, rồi giao một agent mới chấm lại: điểm cũ không tính cho hình mới. Tối đa hai vòng, sau đó dựng bản cuối và ghi điểm cuối cùng cùng lỗi còn lại vào lúc giao. Ngưỡng 10/12 chưa được đối chiếu với điểm nào của người dùng cho phần hình: người dùng chấm thì lấy đó làm chuẩn.
