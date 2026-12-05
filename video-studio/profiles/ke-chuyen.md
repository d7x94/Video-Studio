# Hồ sơ: Kể chuyện, hoạt hình đồ họa

**Dùng khi**: câu chuyện có nhân vật, truyện ngụ ngôn, kể lại sự kiện, tình huống giả định, hoạt hình giải thích bằng nhân vật.

## Mặc định

| Mục | Giá trị |
|---|---|
| Thời lượng | 90 giây (dao động 60 đến 180) |
| Giọng | Thiện Minh (nam, Bắc, kể chuyện) hoặc Ngọc Linh (nữ, Bắc, kể chuyện). Phía Nam: Thái Sơn, Thục Đoan |
| Nhạc nền | `ke-chuyen` (chuyện hồi hộp, cảnh báo: `hoi-hop`), studio tự sáng tác bằng `nhac_nen.py`; người dùng muốn thì tắt |
| Tốc độ | 0.95 |
| Kiểm chứng | **Mức thấp** với chuyện hư cấu; **mức vừa** với chuyện có thật hay sự kiện lịch sử |

## Cấu trúc kịch bản

1. **Bối cảnh** (1 cảnh): ai, ở đâu, khi nào, trong vài câu.
2. **Biến cố** (1 đến 2 cảnh): điều gì thay đổi, nhân vật muốn gì.
3. **Diễn biến** (2 đến 4 cảnh): thử thách, lựa chọn.
4. **Cao trào và kết** (1 đến 2 cảnh).
5. **Thông điệp** (1 cảnh, nếu có): một câu, không giảng giải.

Chuyện dùng để truyền thông (ví dụ chuyện một gia đình phòng bệnh) thì nội dung khuyến cáo trong chuyện vẫn theo quy tắc kiểm chứng của hồ sơ sức khỏe.

## Biến thể tùy chọn: quy luật kỳ lạ

Chỉ dùng khi người dùng hoặc brief gọi tên hoặc mô tả kiểu này ("quy luật kỳ lạ", "thị trấn có điều kỳ lạ", "thị trấn luật lạ", "luật lạ", "Ở thị trấn này..."); không phải mặc định. Truyện hư cấu, một người kể ở ngôi thứ nhất ("tôi").

Cốt lõi: lấy một chuyện xã hội (cảm xúc, lời nói, tin đồn, lời hứa...) biến thành luật vật lý của một nơi, rồi để chính luật đó gây rắc rối và cũng chính nó giải quyết.

### Mặc định riêng của biến thể (thay cho bảng Mặc định ở trên)

| Mục | Giá trị |
|---|---|
| Thời lượng | 150 giây (dao động 120 đến 165) |
| Giọng | Hải Đăng (quyết định giọng mặc định của người dùng, 2026-11-14) |
| Tốc độ | 1.05 |
| Ngân sách lời | Thời lượng x khoảng 4,4 tiếng mỗi giây (150 giây là khoảng 650 tiếng), ±10%. Đây là ước tính từ số đo Hải Đăng tốc độ 1.0 (khoảng 4,2 tiếng mỗi giây, `references/giong-doc.md`); đo lại sau video đầu tiên làm theo biến thể này và sửa con số ở đây |

Tốc độ 1.05 nằm trong khoảng 0.85 đến 1.15 mà `tts.py` cho phép. Người dùng chọn giọng hay thời lượng khác thì theo người dùng.

### Khung 8 nhịp

Mốc tính theo phần trăm thời lượng (số giây trong ngoặc ứng với video 150 giây).

| Nhịp | Mốc | Nội dung |
|---|---|---|
| 1. Luật chính | câu đầu, đọc xong trong 3 giây | Mở bằng "Ở <nơi> này, ..." và nêu luật. Luật phải vẽ ra được (một vật hay con số hiện lên được) |
| 2. Luật phụ | đến khoảng 10% (15 giây) | 3 đến 4 điều: luật hoạt động ở đâu, có ngoại lệ gì, đổi hay phá bằng cách nào. Đánh dấu một điều là **luật chìa khóa** của nhịp 6 |
| 3. Ví dụ hài | khoảng 8% đến 20% (12 đến 30 giây) | 2 đến 3 hệ quả buồn cười theo đúng nghĩa đen của luật, mỗi ví dụ một hai câu |
| 4. "Tôi là..." | trước 23% (35 giây) | Người kể giới thiệu mình bằng vị trí đối với luật (nghề, vai trò, điểm yếu). Điểm yếu, đồ nghề hay thói quen đó phải được dùng ở nhịp 6 |
| 5. Thang leo 3 nấc | khoảng 30% đến 65% | Ba lần tăng dần, mỗi nấc có dấu hiệu hiện lên màn hình (con số, chữ trên biển, cửa khóa thêm một chỗ) |
| 6. Cú lật | khoảng 65% đến 75% | Người kể giải quyết chỉ bằng luật chìa khóa và đồ vật, điểm yếu đã cài ở nhịp 2 và 4. Không thêm luật mới ở đây |
| 7. Luật cắn ngược | phần còn lại | Chính luật vừa cứu nguy gây hậu quả hài, hoặc làm lộ phản diện; sau đó được sửa hay khép lại |
| 8. Câu chốt | 2 đến 3 giây cuối | Một câu ngắn (tối đa khoảng 15 tiếng), ấm hoặc bất ngờ. Video kết thúc ngay sau câu này, không thêm lời kêu gọi theo dõi |

### Bảng kiểm trước khi trình duyệt kịch bản

Biên kịch ghi bảng này vào `kich-ban.md`, dưới mục "Phương án cấu trúc", mỗi dòng ghi đạt hay chưa và số cảnh tương ứng.

1. Câu đầu nêu luật, bắt đầu bằng "Ở <nơi> này", đọc xong trong khoảng 3 giây.
2. Có 3 đến 4 luật phụ; luật chìa khóa được nói trong 20% đầu.
3. Có 2 đến 3 ví dụ hài theo nghĩa đen trước nhịp 4.
4. "Tôi là..." xuất hiện trước 23% thời lượng; điểm yếu hoặc đồ nghề của nhân vật được dùng ở cú lật.
5. Thang leo có đủ 3 nấc, mỗi nấc có thứ hiện lên màn hình được.
6. Cú lật nằm trong khoảng 60% đến 80% thời lượng và chỉ dùng luật, đồ vật đã cài trước.
7. Có hậu quả cắn ngược hoặc phản diện tự lộ sau cú lật.
8. Câu chốt ngắn, là câu cuối cùng của video.
9. Nhân vật chính giải quyết bằng sự thật, trí khôn hoặc lòng tốt; không thắng bằng lừa dối, bịa tin hay hại người khác.

Ba phương án cấu trúc (`agents/bien-kich.md`) giữ nguyên khung 8 nhịp, chỉ khác ở câu luật mở đầu, ví dụ hài và cách đặt thang leo.

### Quy tắc chung của biến thể

- Mỗi video nghĩ quy luật mới. Không lấy tiền đề, nhân vật, câu chữ của clip tham khảo hay của video đã làm.
- Một người kể suốt video, không tách thoại giọng khác. Lời nhân vật được kể lại trong lời dẫn ("anh ta bảo...").
- Khung hình đầu tiên (giây 0) là hình mạnh nhất của luật: con số đang nhảy, chữ đang rơi, vật đang đổi. Không mở bằng cảnh toàn chung chung rồi mới vào luật.
- Luật phải hiện thành chữ hoặc số trong bối cảnh khi có thể (biển, màn hình, tít báo, bảng hiệu), viết tiếng Việt có dấu; `visual` ghi rõ chữ, số đó ở cảnh nào.
- Hình đổi (cỡ khung, cận vật, bố cục) khoảng 1,6 đến 2 giây một lần. Đây là ngoại lệ của mục "Ít cảnh cắt" trong `references/phu-de-tieng-dong-bo-cuc.md`. `visual` ghi từng nhịp và từ được đọc.
- Soát trạng thái: lập bảng theo cảnh cho vật mang quy luật (ai đang có, cỡ nào) và thời điểm trong ngày; hình mọi cảnh phải khớp, kể cả cận cảnh và hồi tưởng.
- Phụ đề `--tung-tu` cỡ lớn, giữ màu nhấn mặc định (vàng). Từ đã đọc giữ màu nhấn đến hết dòng nên màu nhấn đỏ dễ chìm vào nền.

## Giọng văn

Văn kể, có nhịp, hình ảnh cụ thể. Lời thoại nhân vật được. Mỗi cảnh chỉ một giọng, nên khi nhân vật nói thì tách lời của nhân vật đó thành cảnh riêng và ghi `"voice": "<tên giọng>"` trong cảnh đó của `scenes.json`; `tts.py` tự dùng giọng riêng của cảnh. Giữ một nhân vật một giọng suốt video.

## Kiểm chứng

Chuyện hư cấu: chỉ kiểm chi tiết đời thực được nhắc tới (tên địa danh, sự kiện). Chuyện có thật hay lịch sử: kiểm mốc thời gian, tên người, số liệu như hồ sơ kiến thức. Không gán lời nói hư cấu cho người thật.

## Hình

- Hồ sơ này hợp nhất với **nhân vật 3D** (xem `references/nhan-vat-3d.md`): nhân vật chibi có sẵn hoạt ảnh đi, ngồi, nhặt đồ, ăn mừng. Nếu brief không chọn 3D thì dùng nhân vật SVG như dưới đây.
- Nhân vật vẽ bằng SVG dạng phẳng, tối giản (hình khối, không chi tiết khuôn mặt phức tạp), mỗi nhân vật một màu nhận diện, giữ nhất quán suốt video.
- Không vẽ nhân vật có bản quyền hay nhân vật dễ nhận ra của phim, truyện, thương hiệu.
- Chuyển động kể chuyện: nhân vật vào cảnh, cảnh nền trượt chậm (parallax nhẹ), chuyển cảnh mờ dần.
- Bảng màu ấm hơn: có thể đổi `--bg` sang nâu đất, xanh đêm, tùy không khí chuyện.

## Metadata

- Tiêu đề gợi tò mò nhưng không đánh lừa.
- Hashtag: chủ đề chuyện, #kechuyen, #hoathinh.

## Cần tránh

Bạo lực, nội dung không hợp trẻ em (trừ khi brief nói rõ khán giả người lớn). Nhân vật dựa trên người thật có thể nhận ra.
