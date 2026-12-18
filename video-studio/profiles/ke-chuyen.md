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
| Phụ đề (khổ dọc) | cụm ngắn một dòng (`inject.py --cum-ngan`), từ khóa tô đỏ cả cụm; thay cho `--tung-tu`. Áp cho cả kiểu quy tắc quỷ dị (kinh dị) |
| Ngân sách lời | Hải Đăng tốc độ 1.05 đọc khoảng 4,3 tiếng mỗi giây lời (đo trên video mẫu 10 cảnh: 113 tiếng trong 26,1 giây tiếng của các cảnh), cộng khoảng nghỉ 0,35 giây giữa cảnh. Video 150 giây chia khoảng 35 cảnh thì khoảng 590 tiếng lời. Kiểm bằng `soat_canh.py --muc-tieu` (đã tính khoảng nghỉ), ±10% |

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
- Soát luật ở bước kịch bản, trước khi lồng tiếng: đọc từng cảnh và đối chiếu mọi câu nói, hành động với chính quy luật đã đặt (ai còn được làm, ai đã hết, ai chưa thể biết hay chưa thức). Sửa trên giấy rẻ hơn nhiều so với sửa sau khi đã lồng tiếng và dựng hình.
- Phụ đề cụm ngắn là mặc định (khổ dọc): chạy `inject.py timeline.json build/portrait/index.html --cum-ngan` thay cho `--tung-tu` (hai kiểu không dùng chung; chi tiết ở `references/chi-tiet-buoc.md` mục Bước 5, phụ đề cụm ngắn và từng từ). Mỗi cụm 1 đến 3 từ, một dòng, cắt cứng theo tiếng đọc. Từ khóa của cảnh (số tiền, con số của thang leo, tên phản diện, cụm then chốt của luật) ghi vào trường `tu_khoa` và hiện đỏ cả cụm; mỗi cảnh tối đa một hai cụm, tô đỏ nhiều thì mất tác dụng. `tu_khoa` phải khớp đúng chữ trong phụ đề (cảnh có `subtitle` thì theo `subtitle`). Chạy lại `kiem_bo_cuc.py` vì chữ nằm ở 74% chiều cao: đồ vật rơi hay trượt xuống đáy cảnh (tờ giấy nhét qua khe cửa) dễ đè phụ đề, nên dừng cao hơn. Brief ghi "phụ đề từng từ" thì dùng `--tung-tu` như trước (từ đang đọc giữ màu nhấn vàng).

### Kiểu "luật có lý do" (rút từ 3 video chibi người dùng gửi ngày 2026-12-16)

Một kiểu kể của biến thể này, nhẹ và ấm thay cho hài rượt đuổi; khung 8 nhịp và bảng kiểm giữ nguyên. Dùng khi brief muốn chuyện lắng, "chữa lành", hoặc xen kẽ sau vài video hài.
- Một nơi nhỏ, cố định (tiệm, hẻm) treo 3 điều nội quy nghe vô lý. Câu đầu nêu nơi và tấm bảng.
- Người mới đến thắc mắc hoặc lỡ phạm; hàng xóm đoán già đoán non (đoán sai).
- Người kể tận mắt thấy một chi tiết nhỏ (tổ chim, người đang nghỉ) rồi hiểu: mỗi điều luật che chở một ai đó. Khung giải thích ghép từng điều với lý do.
- Kết bằng người kể tự làm theo luật, hoặc bảng thêm một dòng mới.
- Lý do phải được cài trước bằng tiếng động hay đồ vật đã lên hình. Không lấy tiền đề, nhân vật, câu chữ của video mẫu.

Hình cho kiểu này (cũng dùng được cho kiểu khác): một đến hai địa điểm quay đi quay lại với phông giàu chi tiết, thẻ nơi và giờ, bảng nội quy sáng từng dòng, cận đồ vật then chốt trên phông mờ, hồi tưởng tông nâu. Cách viết ở mục "Khuôn cảnh" của `agents/dung-canh.md`.

### Đặt ở làng, người kể là đứa trẻ (rút từ 2 clip ngày 2026-12-10)

Một kiểu bối cảnh của biến thể này, không phải khung mới; khung 8 nhịp và bảng kiểm giữ nguyên. Số đo và cách dựng ở `references/chuyen-lang-nhieu-tap.md` mục "Hai clip dọc cùng kênh".
- Luật là một lệ làng hay một vật đời thường mang nghĩa khác (đồng xu là tuổi, gạch tự đóng là lời hứa); câu đầu "Ở cái làng này, ..." đọc xong trong khoảng 3 giây.
- Người kể là đứa trẻ trong nhà, luật đụng tới người thân (mẹ, bố, bà); người kể hỏi người lớn để nghe chuyện cũ (hồi tưởng tông nâu).
- Luật hiện thành dấu trên người hay vật: tóc bạc từng sợi, nếp nhăn, viên gạch hằn ngón tay, bảng đen có phép tính.
- Cú lật bằng lòng tốt và mẹo lấy chính câu chữ của luật (ai đóng gạch, ai tự tay nhặt), không thắng bằng lừa.
- Kết bằng cảnh lặp lại hành động then chốt ở thế hệ sau, rồi một câu ngắn lật nghĩa.

### Cài manh mối (rút từ 3 video mẫu ngày 2026-12-09)

Ba cách cài cho cú lật bất ngờ mà công bằng, dùng một hai cách mỗi video, không chép tình tiết của clip:
- **Chuyện lạ kể như chuyện tầm phào** ở nhịp 4 hoặc 5: người kể nhắc "hai chuyện khá lạ" về một nhân vật (luôn trùm kín người, con chim đậu nửa tiếng không nhúc nhích). Người xem nghe như chi tiết màu mè; cú lật giải thích đúng hai chuyện đó.
- **Dấu vết trên người**: một vết riêng trên tay, áo, giày của một vai (đã nói ở nhịp 4 hoặc 5) lộ ra ở cảnh cận lúc lật và cho biết người đó là ai. Hợp với cú lật danh tính: kẻ bám theo, người đeo mặt nạ hóa ra là người quen.
- **Điều ai cũng mong là cái bẫy**: luật thưởng cho thứ mọi người ao ước (lên ngôi, điểm cao nhất), cú lật cho thấy cái giá thật của nó. Câu chốt nói lại điều ước đó theo nghĩa ngược.
- **Luật có con số cộng dồn** (thẻ cân, bộ đếm): lập bảng số theo cảnh trước khi viết, tính cả lúc số về 0 và xuống âm; cho người xem thấy luật chìa khóa ở quy mô nhỏ trước cú lật (video "Thị trấn Tuyết Rơi": em bé thì thầm làm thẻ cân tụt 2 ký ở nấc 2, cú lật làm tụt 300 ký). Thẻ cân dựng bằng `assets/diorama3d/tuyet.js` (`references/canh-3d-ba-kieu.md`).

- **Luật có ngoại lệ gieo trước** (video "Bóng dài", 2026-12-10): luật "nói dối một câu thì bóng dài thêm một gang"; nhân vật bị luật nhắm tránh nó bằng cách núp dưới ô nên không có bóng; ở nhịp 2 (cảnh có `chia_khoa`) người kể, một thợ gương, nói thoáng "nắng hắt từ gương cũng tính". Cú lật ở nhịp 6 dùng đúng câu đó: người kể vác gương hắt nắng vào chỗ núp, bóng hiện ra dài thêm theo số lời dối. Câu ngoại lệ nằm trong lời giải thích luật nên người xem nghe như chi tiết phụ. Chưa có phản hồi người xem về cú lật này.

Mỗi manh mối ghi vào `visual` ở cả cảnh cài và cảnh trả, kèm cỡ máy cận cho cảnh trả. Dựng 3D theo `references/dien-xuat-3d.md`.

### Trường riêng trong `scenes.json`

- Cấp đầu file: `"bien_the": "quy-luat-ky-la"` (để `soat_canh.py` kiểm khung 8 nhịp).
- Mỗi cảnh: `"nhip"` (số 1 đến 8 theo khung), cảnh nói luật chìa khóa thêm `"chia_khoa": true`, cảnh có từ khóa thêm `"tu_khoa": ["cụm chữ đúng như trong phụ đề"]` (cảnh có `subtitle` thì viết theo `subtitle`, vd "500" chứ không "năm trăm").
- Viết xong chạy `python3 <SKILL>/scripts/soat_canh.py <PROJECT>/scenes.json --kieu <kiểu hình> --muc-tieu <giây>`; sửa hết dòng `[NEN SUA]` trước khi trình duyệt. Mốc phần trăm là ước tính theo lời đọc, thời lượng thật do `tts.py` đo.

### Chữ trong bối cảnh

Dùng thư viện `chu-boi-canh.js` (`new_project.sh` chép sẵn vào thư mục build ở mọi kiểu hình): biển cấm hay bảng hiệu (`bien`, làm rơi từng chữ bằng `roiChu`), màn hình số chạy (`manHinh`, `demSo`, `rung`), tít báo (`titBao`), nảy vào (`hien`). Cách dùng ở mục "Chữ trong bối cảnh" của `agents/dung-canh.md`.

Nét đỏ vẽ tay (`khoanh`, `gachChan`, `khoanhQuanh`, `gachChanQuanh`, `ve`) và cảnh chèn tay hộp cầm điện thoại hay hộp hàng (`tayHop`, `len`, `bam`) có thêm từ 1.37.0; hợp với tờ nội quy hay biển luật (gạch chân điều luật chìa khóa, khoanh con số của thang leo) và cảnh quy tắc quỷ dị (điện thoại, tờ giấy trong bóng tối). Cách dùng trong `canh.js` ở mục "Khuôn cảnh" của `agents/dung-canh.md`. Chữ trên vật phải đúng với `visual` và đã qua soát luật.

Kiểu chibi dựng bằng khuôn cảnh (`scripts/khuon_canh.py`, `assets/boi-canh/khuon-canh.js`): vật mang luật kèm bảng số, nhãn, nhân vật theo casting, máy quay tự giữ vật trong vùng an toàn. Cách dùng ở mục "Khuôn cảnh" của `agents/dung-canh.md`.

## Biến thể tùy chọn: quy tắc quỷ dị

Chỉ dùng khi người dùng hoặc brief gọi tên hoặc mô tả kiểu này ("quy tắc quỷ dị", "nội quy", "đừng thưa", "kinh dị nhẹ kiểu luật", "chung cư/tòa nhà có luật lạ"); không phải mặc định. Truyện hư cấu, một người kể ngôi thứ nhất ("tôi"), giọng sợ hãi thay cho hài. Dùng chung khung 8 nhịp, `scenes.json` (`"nhip"`, `"chia_khoa"`, `"tu_khoa"`), khuôn cảnh chibi và `soat_canh.py` với "quy luật kỳ lạ"; khác ở tông, mặc định và âm thanh.

Cốt lõi: một tờ nội quy, mỗi điều cấm một việc bình thường (đừng thưa khi bị gọi tên, đừng mở cửa, đừng đếm), và một thực thể chỉ làm được vài việc. Người kể sống sót nhờ chính điều thực thể không làm được (luật chìa khóa) cộng với điểm yếu đã cài, rồi cú lật để lại một hậu quả rợn.

### Mặc định riêng của biến thể (thay cho bảng Mặc định ở trên)

| Mục | Giá trị |
|---|---|
| Thời lượng | 120 giây (dao động 90 đến 150) |
| Giọng người kể | Mai Anh, tốc độ 0,92 (người dùng chọn ngày 06/12/2026 sau khi nghe thử 25 giọng của VieNeu, bản xử lý chuẩn: hạ khoảng 1 cung kèm lớp thì thầm của `mix_kinh_di.py`, không dùng bản "ma mị hơn"). Khoảng 3,2 tiếng mỗi giây (đo trên hai đoạn mẫu 33 tiếng, đã gồm chỗ nghỉ trong đoạn, chưa gồm khoảng nghỉ giữa cảnh); kiểm bằng `soat_canh.py --toc-do 3.2`. Người dùng muốn giọng khác hay tốc độ khác thì theo người dùng; không bắt nghe thử lại |
| Giọng thực thể | Một giọng khác người kể (Mai Anh) và không trùng giọng nhân vật nào (đã dùng: Quỳnh Anh); xử lý riêng (hạ cao độ, rung, vang) theo `references/am-thanh-kinh-di.md`. Thực thể không là nhân vật casting |
| Hình | chibi tay chân que, cảnh tối, khuôn cảnh (xem `agents/dung-canh.md`) |
| Âm thanh | chuỗi kinh dị của `references/am-thanh-kinh-di.md` (giọng hạ cao độ kèm lớp thì thầm, nhạc ép theo lời, tiếng động đặt đúng từ), thay cho nhạc nhẹ |
| Phụ đề (khổ dọc) | cụm ngắn (`inject.py --cum-ngan`), từ khóa tô đỏ |
| Ngân sách lời | theo tốc độ của giọng đã chọn: kiểm bằng `soat_canh.py --muc-tieu`, ±10% |

Người dùng chọn giọng hay thời lượng khác thì theo người dùng.

### Khung 8 nhịp (kinh dị)

Mốc phần trăm giống "quy luật kỳ lạ" (cú lật 60 đến 80%, luật chìa khóa trong 20% đầu), trừ nhịp 4: nội quy dài hơn nên "Tôi là..." được phép đến khoảng 30%. `soat_canh.py` chỉ gợi ý (không bắt sửa) khi "Tôi là..." sau 23% hoặc câu đầu dài quá 3 giây; bỏ qua hai gợi ý này nếu nằm trong giới hạn nói ở đây (video "Chung cư Hoa Sữa": "Tôi là..." ở khoảng 29%, câu đầu 15 tiếng).

| Nhịp | Nội dung |
|---|---|
| 1. Nội quy mở | Câu đầu nêu điều cấm chính, đọc xong trong khoảng 3 giây ("Ở <nơi> này, nửa đêm ai gọi tên bạn cũng đừng thưa."). Tờ nội quy hiện thành chữ trên hình |
| 2. Các điều còn lại | 3 đến 5 điều nữa lên tờ nội quy từng điều một; một điều là **luật chìa khóa**: thực thể không làm được việc gì ("nó chỉ biết gọi, không biết viết") |
| 3. Điềm báo | Thay cho ví dụ hài: 1 đến 2 chi tiết kỳ quặc cho thấy luật có thật (người hàng xóm nhét bông vào tai, con vẹt thưa hộ). Rợn nhẹ, không hài |
| 4. "Tôi là..." | Trước khoảng 30%. Người kể giới thiệu vị trí và điểm yếu (nghề, thói quen, đồ nghề) sẽ dùng ở cú lật |
| 5. Thang leo 3 nấc | Thực thể tiến lại gần theo mốc hiện được trên hình (giờ, số, khoảng cách), âm thanh dày dần |
| 6. Cú lật | Người kể bẻ thế bằng luật chìa khóa và điểm yếu đã cài. Không thêm luật mới |
| 7. Cắn ngược | Cú lật để lại hậu quả rợn: thực thể học được điều người kể vừa làm |
| 8. Câu chốt | Một câu ngắn (tối đa khoảng 15 tiếng), lạnh, nên đọc lại được thành hai nghĩa. Video dừng ngay sau câu này, không kêu gọi theo dõi |

### Bảng kiểm trước khi trình duyệt kịch bản

Dùng bảng 9 điểm của "quy luật kỳ lạ" với các đổi sau: điểm 3 thành "có 1 đến 2 điềm báo trước nhịp 4" (không đòi ví dụ hài); điểm 7 thành "hậu quả cắn ngược làm thực thể mạnh lên hoặc lộ thêm, không khép lại hẳn"; điểm 8 thành "câu chốt lạnh, không giải thích". Thêm:

10. Thực thể chỉ làm các việc luật đã nói; mọi cảnh thực thể xuất hiện đối chiếu với luật (soát luật như trên).
11. Không máu, không mô tả cái chết hay bạo lực; sợ bằng thứ vắng mặt và thứ nghe thấy. Không cảnh dành cho trẻ em xem một mình.
12. Nhân vật chính thoát bằng trí khôn hoặc sự thật, không bằng lừa người khác hay hại người khác.

### Quy tắc riêng

- Một người kể ngôi thứ nhất; thực thể có giọng riêng (khác "một người kể" của quy luật kỳ lạ), chỉ nói lời của nó, tách đoạn riêng trong `scenes.json` với `voice` riêng.
- Trong `scenes.json` đặt `"bien_the": "quy-tac-quy-di"`; `soat_canh.py` kiểm khung 8 nhịp như "quy luật kỳ lạ".
- Nhạc và tiếng động do người dùng cung cấp: dùng `nhac_lap_nguoi_dung.py` và `doi_chieu_nhip.py` (xem `references/am-thanh-kinh-di.md`), ghi vào `credits.md` là của người dùng, bản quyền người dùng chịu.
- Phụ đề cụm ngắn với chibi tay chân que: chọn `--cum-y` và dải đặt vật ngay từ lúc dựng cảnh (xem "Đặt phụ đề cụm ngắn với chibi tay chân que" trong `references/phu-de-tieng-dong-bo-cuc.md`). Cảnh báo `PHU-DE-CHE-MAT` thấy trước khi render thì sửa, kể cả khi chạy không giám sát; bản "Xe buýt đêm tuyến 07" bỏ qua cảnh báo này và phải render lại hai lần sau khi người dùng chấm chữ phụ đề 5/10.
- Thời gian render đo ở video chibi tay chân que khổ dọc 114 giây: 661 đến 685 giây ba lần (khoảng 5,8 đến 6,0 giây máy cho 1 giây video, cao hơn con số 4,5 của kiểu hình chibi; chưa rõ cấu hình máy lúc đo). Hẹn người dùng theo khoảng đó khi chạy nền.
- Không nghe được âm thanh trong lúc làm (chạy không giám sát) thì nói rõ ở tin nhắn cuối: chỉ đã đo, chưa nghe.

## Biến thể tùy chọn: chuyện phát minh bị chê

Dùng khi người dùng hoặc brief gọi tên hoặc mô tả kiểu này ("bị chê rồi thắng", "chuyện phát minh", "học từ thiên nhiên", "ý tưởng kỳ quặc hóa ra đúng"); không phải mặc định. Chuyện có thật: kiểm chứng **mức vừa**, mọi chi tiết đời thực (người, nơi, năm, số đo, kết quả) là `claims`.

Rút từ một video TikTok do người dùng gửi (2026-12-05, khoảng 100 giây, một người kể, khoảng 3,5 tiếng mỗi giây tính cả nghỉ; đo bằng faster-whisper medium, là ước lượng). Chỉ học cách dựng truyện.

### Khung 6 nhịp

| Nhịp | Mốc | Nội dung |
|---|---|---|
| 1. Vật lạ | câu đầu | Mở ngay trên vật bị chê, đặt cạnh vật "đẹp" của đối thủ. Không giới thiệu tiểu sử |
| 2. Bị chê | đến khoảng 25% | Cái giá thấy được của ý tưởng (tốn chỗ, xấu, đắt) và lời chê. Cài **một thói quen lạ** của nhân vật (đồ nghề, sở thích) mà người xem tưởng là chi tiết vui |
| 3. Đối thủ thắng trước | khoảng 25% đến 45% | Cách thông thường chạy tốt trong điều kiện thường; con số hiện lên |
| 4. Điều kiện khắc nghiệt | khoảng 45% đến 60% | Môi trường thật lộ ra điểm yếu của cách thông thường; giải thích cơ chế bằng một phép so đời thường |
| 5. Lật | khoảng 60% đến 80% | Vật bị chê vượt qua đúng chỗ đó. Lộ nguồn cảm hứng: chính thói quen đã cài ở nhịp 2 |
| 6. Kết quả đo được | phần còn lại | Một hai con số trước và sau có nguồn, rồi một câu về vật bị chê trở thành gì |

### Quy tắc riêng

- Xung đột, lời chê, đối thủ chỉ dùng khi có nguồn. Nguồn chỉ nói chung (ví dụ thiết kế mới gặp nghi ngờ) thì kể chung, gán cho nhân vật không tên ("có người bảo..."), không dựng thành lời thoại của người thật có tên và không thêm hình phạt, mâu thuẫn không có nguồn. Ghi các câu minh họa này vào `kich-ban.md` mục "Tình tiết minh họa" để người duyệt thấy.
- Lời chê nên là một câu ngắn, cụ thể, buồn cười, tách thành cảnh riêng; một người kể đọc (kể lại lời) hay giọng riêng theo mục Giọng văn dưới đây.
- Thói quen cài ở nhịp 2 phải hiện lên hình ít nhất một lần trước nhịp 5.
- Hình: cơ chế khoa học vẽ thành sơ đồ ngay trong cảnh (luồng khí, sóng, lực), con số hiện thành bảng đo trong bối cảnh (`chu-boi-canh.js`), cảnh lật có một khoảnh khắc đứng hình.
- Không tôn sùng hay bôi xấu doanh nghiệp, quốc gia của đối thủ.

## Biến thể tùy chọn: hiểu lầm rồi lật

Dùng khi người dùng hoặc brief gọi tên hoặc mô tả kiểu này ("hiểu lầm", "tưởng xấu hóa ra tốt", "truyện đời thường có cú lật", "chuyện cảm động ngắn"); không phải mặc định. Truyện hư cấu đời thường, một người kể ở ngôi thứ ba, giọng đều, không nhạc và không tiếng động theo mặc định riêng bên dưới.

Rút từ một video TikTok do người dùng gửi (2026-12-06, khoảng 159 giây, một người kể, khoảng 3,3 tiếng mỗi giây tính cả nghỉ; đo bằng faster-whisper medium và ffmpeg, là ước lượng; phân tích đầy đủ ở tài liệu dự án `claude/phan-tich-mau-hieu-lam.md`). Chỉ học cách dựng truyện; không dùng nhân vật, tiền đề, câu chữ của clip.

Cốt lõi: một người làm điều trông như xấu (bỏ rơi, lạnh lùng, nói dối), người xem bị dẫn tới chỗ ghét họ, rồi một vật chứng hiện trên hình cho thấy đó là cách họ che chở người kia. Câu cuối dùng lại cụm từ của câu mở với nghĩa mới.

### Mặc định riêng của biến thể

| Mục | Giá trị |
|---|---|
| Thời lượng | 150 giây (dao động 120 đến 165) |
| Giọng | một giọng nam kể truyện, theo quyết định giọng của người dùng (Hải Đăng nếu chưa chọn khác); lời nhân vật được kể lại trong lời dẫn |
| Nhạc nền, tiếng động | tắt: ghi "nhạc nền: không" vào brief, không đặt `sfx`. Cảm xúc nằm ở lời, hình, ánh sáng. Người dùng muốn nhạc thì bật |
| Phụ đề | cụm ngắn một dòng (`inject.py --cum-ngan`), không tô từ khóa |
| Kiểm chứng | mức thấp với phần hư cấu; nếu truyện cảnh báo một thủ đoạn lừa đảo, một quy định hay con số có thật (mệnh giá, tên dịch vụ, quy trình) thì mỗi thứ phải có mã và nguồn |

### Khung 7 nhịp

Mốc tính theo phần trăm thời lượng (số giây ứng với video 150 giây).

| Nhịp | Mốc | Nội dung |
|---|---|---|
| 1. Nghi vấn | câu đầu, 4 đến 7 giây | Hành động trông như xấu của nhân vật chính, nêu bằng một cụm ngắn (cụm chốt). Không giải thích |
| 2. Người bị thiệt | đến khoảng 22% | Người bị ảnh hưởng: hoàn cảnh cụ thể, thương được (già, một mình, đợi chờ). Cài **vật chứng** ở nền (màn hình, hộp, tên trên phiếu) mà người xem chưa hiểu |
| 3. Kẻ bị ghét | khoảng 22% đến 45% | Nhân vật chính bị ghét: người xung quanh lắc đầu, có chuyện cũ nghe như thù hằn. Giữ đúng một hiểu lầm, không thêm tình tiết lạc |
| 4. Bùng nổ | khoảng 45% đến 60% | Người bị thiệt hoặc người xung quanh đi tìm công lý: khiếu nại, quát, ghi sổ phạt. Nhân vật chính chịu, không cãi |
| 5. Vật chứng (lật) | khoảng 60% đến 75% | Nhân vật chính chỉ hoặc đặt vật chứng ra: người xem tự đọc được từ hình (giấy tờ, bảng, màn hình); một hai con số đời thường (số tiền, số lần) |
| 6. Chưa tin rồi tin | khoảng 75% đến 92% | Người bị thiệt vẫn chưa tin cho đến khi sự việc đã cảnh báo xảy ra ngay trước mắt (cuộc gọi, tin nhắn); hồi tưởng ngắn cho thấy nhân vật chính đã can từ trước; người bị thiệt chủ động làm điều chứng tỏ họ tin |
| 7. Câu chốt | 2 đến 4 giây cuối | Cụm chốt của nhịp 1 trở lại, nghĩa đã đổi (ví dụ lời nói dối trở thành lời tử tế). Hết, không kêu gọi theo dõi |

### Bảng kiểm trước khi trình duyệt kịch bản

Ghi vào `kich-ban.md`, dưới mục "Phương án cấu trúc", mỗi dòng ghi đạt hay chưa và số cảnh tương ứng.

1. Câu đầu nêu hành động trông như xấu bằng một cụm ngắn, đọc xong trong 7 giây.
2. Cụm chốt xuất hiện ít nhất hai lần ở giữa truyện (nhịp 2 và 4 hoặc 3 và 4).
3. Vật chứng đã hiện trên hình (dù thoáng) ít nhất một lần trước nhịp 5, và `visual` ghi rõ chữ, số trên vật chứng, tiếng Việt có dấu.
4. Có đúng một hiểu lầm; người xem có đủ lý do để ghét nhân vật chính trước nhịp 5.
5. Nhịp 5 giải quyết chỉ bằng vật chứng và con số đã cài, không thêm lời kể mới.
6. Người bị thiệt có chi tiết thương được và cũng có chỗ sai (quát, không tin) để kết không sến.
7. Câu chốt dùng lại cụm chốt với nghĩa đổi, là câu cuối cùng của video.
8. Nhân vật chính không thắng bằng lừa gạt hay hại người khác; nếu có nói dối thì chỉ để che chở, và truyện không cổ vũ lừa người.

### Quy tắc riêng

- Mỗi video nghĩ hiểu lầm và vật chứng mới. Không lấy lại tiền đề, tên, câu chữ của clip tham khảo hay video đã làm (xem `claude/so-video-da-lam.md` của dự án).
- Nhân vật chính không giải thích mình; người xem tự kết luận từ vật chứng. Người kể chỉ tả điều nhìn thấy.
- Câu ngắn 3 đến 8 tiếng, mỗi câu một ý, ngắt đúng chỗ hình đổi; lời nhân vật tách thành câu riêng trong lời dẫn.
- Hình dựng theo `references/ngon-ngu-hinh-canh-doi-thuong.md`.

## Biến thể tùy chọn: chuyện làng nhiều tập

Dùng khi người dùng hoặc brief gọi tên hoặc mô tả kiểu này ("chuyện làng", "truyện nhiều tập", "phần tiếp", "tập 2", "kể chuyện tuổi thơ cảm động", "chibi trên nền 3D"); không phải mặc định. Truyện hư cấu, một người kể ngôi thứ nhất là người trong cuộc (thường là một đứa trẻ), cảm động có hài nhẹ, một nơi chốn chung cho cả loạt.

Rút từ một clip TikTok người dùng gửi (2026-12-10, 200,5 giây, khoảng 93 cảnh, khoảng 3,7 tiếng mỗi giây tính cả nghỉ; đo bằng `phan_tich_clip.py` và faster-whisper medium, là ước lượng). Số đo, tạo hình, dàn ý và cách dựng bằng thư viện studio ở `references/chuyen-lang-nhieu-tap.md`; **đọc trước khi viết kịch bản**. Chỉ học cách làm; không dùng nhân vật, tiền đề, câu chữ của clip.

| Mục | Giá trị |
|---|---|
| Thời lượng | 150 giây một tập (dao động 120 đến 190) |
| Hình | `dio` khổ dọc, cảnh `chibi` dán trên nền 3D, viền sticker (`K.stage(setup, {sticker: 9})`); hình đổi khoảng 2 giây một lần |
| Phụ đề | cụm ngắn một dòng (`inject.py --cum-ngan`), lời nhân vật để trong ngoặc kép |
| Giọng | một người kể theo bảng Mặc định ở trên; lời nhân vật kể lại trong lời dẫn |

Khung kể (phần trăm lời đọc): nối tập trước bằng một hành động (câu đầu) → đến nơi xảy ra chuyện, lộ vật lạ có con số (đến khoảng 17%) → thang leo 3 nấc có hài nhẹ (đến khoảng 40%) → cài câu chê của người ngoài (khoảng 45%) → bí mật hai người, cao trào cảm xúc 1 (khoảng 50%) → người lớn quyền lực, cử chỉ thay lời, cao trào 2 (đến khoảng 77%) → hậu truyện ngày thường, môtip quay lại (đến khoảng 95%) → câu chê lật nghĩa, rồi một câu gợi tập sau.

Bảng kiểm trước khi trình duyệt kịch bản (ghi vào `kich-ban.md` dưới "Phương án cấu trúc", mỗi dòng đạt hay chưa và số cảnh):

1. Câu đầu là hành động nối tập trước, không tóm tắt, không chào; tập đầu loạt thì mở bằng hành động giữa chuyện.
2. Có ba môtip (một chữ viết trên vật, một nghi thức có tiếng, một con số), mỗi môtip xuất hiện ít nhất hai lần và lần cuối đổi nghĩa; `visual` ghi rõ chữ, số đó ở cảnh nào.
3. Một câu chê của người ngoài nói ở giữa truyện và được câu chốt nhắc lại với nghĩa ngược.
4. Người kể biết chuyện riêng của người khác thì lời kể nói rõ vì sao biết ("chỉ tôi nghe thấy").
5. Cao trào giải quyết bằng lòng tốt và cử chỉ, không bằng lừa dối hay làm nhục ai.
6. Câu cuối gợi tập sau bằng nơi chốn chung của loạt, không kêu gọi theo dõi.
7. Nội dung hợp trẻ em; không dựa vào người thật, trường thật có thể nhận ra.

Truyện nhiều tập: ghi tên nhân vật, môtip và chuyện đã kể vào `kich-ban.md` của từng tập; cú lật, câu mở, câu chốt và môtip lặp có chủ ý ghi vào sổ loạt (`soat_canh.py loat`, xem `SKILL.md` mục "Sổ loạt"). Nhắc người dùng giữ file `so-loat.json` và gửi lại ở tập sau (workspace không giữ sang chat khác), để tập sau giữ đúng vai và không lặp tình tiết.

## Biến thể tùy chọn: cuộc đua có số đếm

Dùng khi người dùng hoặc brief mô tả kiểu này ("cuộc thi giữa hai đội", "đua về đích", "ai xong trước", "cược thua thì..."), hoặc gửi clip kiểu đó nhờ làm tương tự; không phải mặc định. Truyện hư cấu: kiểm chứng mức nhẹ, nhưng nghề, quy trình, luật giao thông nhắc trong truyện vẫn không được sai. Hình theo `references/canh-3d-ba-kieu.md` (mục "Hoạt hình người que 2D sống trong thế giới 3D") (chibi tay chân que sống trong thế giới 3D, máy bay liên tục).

Rút từ một clip TikTok người dùng gửi (2026-12-10, 78,7 giây, một giọng kể ngôi thứ ba, không nhạc nền). Chỉ học cách dựng truyện.

### Khung 6 nhịp

| Nhịp | Mốc | Nội dung |
|---|---|---|
| 1. Nhân vật và nét tính cách | đến khoảng 10% | Người chính (thường là người mới, bị coi thường) và một nét dễ nhớ (tự tin, có mẹo riêng) thể hiện bằng nét mặt |
| 2. Luật và cái giá | khoảng 10% đến 25% | Luật thi có **con số** (bao nhiêu việc, hạn mấy giờ) và cái giá khi thua; dựng thành đạo cụ trên hình (bảng, đồng hồ, bộ đếm) |
| 3. Hai bên tăng tốc | khoảng 25% đến 60% | Mỗi bên một cách làm; tiến độ chạy số trên hình (`L.boDem`), đối thủ dẫn trước |
| 4. Trở ngại sát đích | khoảng 60% đến 80% | Còn thiếu rất ít (một, ba việc) thì gặp trở ngại đời thường (xe đỗ chắn, giờ tan tầm); dấu "!" và nét mặt cáu |
| 5. Lật | khoảng 80% đến 95% | Mẹo hay nét tính cách cài ở nhịp 1 gỡ được trở ngại, hoặc đối thủ tự vấp vì chính sự ỷ thế của mình |
| 6. Khung kết | phần còn lại | Một hình yên: các nhân vật đi về, số cuối cùng trên hình |

### Quy tắc riêng

- Mỗi câu lời có một hành động hay một con số đi kèm trên hình; đếm trong lời ("một, hai, ba") thì số bật lên đúng từng tiếng (`L.soNhay` với mốc từ `moc_tu.py --tim`). Bảng số theo cảnh lập trước khi viết mã, như bảng "trạng thái vật mang luật".
- Lời kể dày, gần như không nghỉ (clip mẫu có tiếng 95% thời lượng): giữ `pause_before` ngắn, chỉ một lần đứng hình trước cú lật. Không nhạc nền (`nhac_nen.py --chi-hieu-ung`), tiếng động theo hành động.
- Không có khung tiêu đề cảnh (`on_screen.title` rỗng); phụ đề `--cum-ngan`.
- Không bêu xấu một nghề, một nhóm người; người thua không bị hạ nhục, cái giá chỉ là trong truyện.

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
