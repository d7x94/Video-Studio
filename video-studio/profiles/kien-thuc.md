# Hồ sơ: Giải thích kiến thức, mẹo công nghệ

**Dùng khi**: giải thích một khái niệm, một hiện tượng, cách một thứ hoạt động; mẹo sử dụng phần mềm, ứng dụng, thiết bị.

## Mặc định

| Mục | Giá trị |
|---|---|
| Thời lượng | 75 giây (dao động 45 đến 150) |
| Giọng | Hải Đăng (nam, Bắc, tự nhiên) hoặc Trúc Ly (nữ, Bắc, tự nhiên) |
| Nhạc nền | `vui` (chủ đề nghiêm túc: `nhe-nhang`), studio tự sáng tác bằng `nhac_nen.py`; người dùng muốn thì tắt |
| Tốc độ | 1.0 |
| Kiểm chứng | **Mức vừa**: số liệu, mốc lịch sử, thông số kỹ thuật, tên tính năng và vị trí menu. Kịch bản có **khuyến cáo an toàn** (sét, thiên tai, điện, hóa chất): bắt buộc thêm một agent kiểm chứng độc lập, chưa dùng chung ngữ cảnh với điều phối, dùng sonnet, đọc lại cả bảng và nguồn trước cổng duyệt 1 (xem dưới) |

## Cấu trúc kịch bản

1. **Mở bằng câu hỏi** (1 cảnh): câu hỏi người xem thật sự thắc mắc, hoặc một vấn đề họ gặp.
2. **Ý chính trong một câu** (1 cảnh): trả lời ngắn gọn trước, giải thích sau.
3. **Giải thích** (2 đến 4 cảnh): mỗi cảnh một ý, đi từ quen thuộc đến mới. Dùng phép so sánh với đời thường.
4. **Ví dụ hoặc làm thử** (1 đến 3 cảnh): với mẹo công nghệ, mỗi thao tác một cảnh, ghi rõ đường đi menu.
5. **Tóm lại** (1 cảnh): 2 đến 3 ý cần nhớ.

## Biến thể tùy chọn: "Bạn làm ra" (thử thách công trình)

Dùng khi người dùng hoặc brief gọi tên hoặc mô tả kiểu này ("bạn làm ra", "nếu bạn phải xây...", "đâu ra cái hầm này", "làm sao người ta làm ra X", series công trình, cây cầu, đường hầm, tòa nhà, con đập, máy móc); không phải mặc định. Hợp với chủ đề là một vật thật làm ra bằng chuỗi vấn đề kỹ thuật: công trình, phương tiện, sản phẩm, quy trình sản xuất.

Rút từ phân tích 3 video TikTok cùng kiểu do người dùng gửi (2026-12-05; khoảng 95 đến 115 giây lời; một người kể đọc khoảng 3,8 đến 3,9 tiếng mỗi giây tính cả nghỉ ngắn, đo bằng faster-whisper medium, là ước lượng). Chỉ học cách dẫn dắt, không lấy chủ đề, câu chữ, nhân vật, hình của các video đó.

Cốt lõi: người xem được đặt vào ghế người làm. Không kể "người ta đã xây", mà cho người xem gặp từng vấn đề theo đúng thứ tự thật và tự tìm cách giải; tên công trình chỉ lộ ra ở cuối như phần thưởng.

### Mặc định riêng của biến thể

| Mục | Giá trị |
|---|---|
| Thời lượng | 100 giây (dao động 75 đến 125) |
| Giọng | Hải Đăng, tốc độ 1.0 |
| Ngân sách lời | Theo mục Độ dài của `agents/bien-kich.md`; 100 giây khoảng 25 đến 30 cảnh |
| Kiểm chứng | **Mức vừa**, nhưng gần như mọi câu là một khẳng định (số đo, mốc, sự cố, cách thi công): mỗi câu có số hoặc sự kiện là một `claims` |

### Khung 7 nhịp

| Nhịp | Mốc | Nội dung |
|---|---|---|
| 1. Nhu cầu | câu đầu, khoảng 5 giây | "Nếu bạn phải <việc đời thường cần làm>, mà <trở ngại vật lý>, thì bắt đầu bằng <cách ngây thơ nhất>." Chưa nói tên công trình |
| 2. Cách cũ thất bại | đến khoảng 20% | Cách ngây thơ được thử và lộ giá phải trả, bằng con số đời thường (mất bao lâu, bao nhiêu người chờ, tai nạn). Kết bằng quyết định đổi cách: "Thế là thôi, không ... nữa" |
| 3. Chuỗi vấn đề và cách giải | khoảng 20% đến 70% | 5 đến 8 mắt xích. Mỗi mắt xích: vấn đề nảy ra từ chính cách giải trước, nói bằng câu hỏi tự hỏi ("Đất mềm thế, đứng vào đâu?", "Dài thế, chở bằng gì?"), rồi cách giải mở bằng "Thì...", "Thế là...". Cách giải này lại sinh vấn đề kế tiếp |
| 4. Trục trặc thật | trong nhịp 3, 1 đến 2 lần | Sự cố đã xảy ra có nguồn (sập, nước rỉ, gió, chậm tiến độ) và cách đội thi công xử lý. Không bịa kịch tính; không có sự cố có nguồn thì bỏ nhịp này |
| 5. Con số chính xác | khoảng 75% | Một con số nhỏ đến bất ngờ hoặc lớn đến choáng, đọc chậm, có `pause_before` dài: sai số khi hai phần ghép vào nhau, khối lượng làm liền một lần không nghỉ |
| 6. Lộ tên | khoảng 80% | "Chúc mừng, bạn vừa làm ra <tên>." Ngay sau đó là một cặp trước và sau đo được (trước phải chờ nửa tiếng, giờ chạy qua trong ba phút) |
| 7. Neo về đời thường | câu cuối | "Lần tới <đi qua, nhìn thấy> <tên>, nhớ rằng <thứ ta không thấy>." Câu cuối dẫn người xem nhìn lại một trải nghiệm họ sẽ gặp |

### Lối nói của biến thể

- Ngôi thứ hai "bạn" suốt video ở nhịp 1 và 7; nhịp 3 có thể chuyển "người ta", "đội thi công" khi kể việc thật đã làm. Không gán lời nói cho người thật.
- Mỗi con số lớn đi kèm một vật đời thường để so: "dài bằng ba toa tàu", "nặng bằng hai trăm con voi", "lún như chiếc cốc đặt lên bánh bông lan". Phép so phải đúng bậc độ lớn; số gốc vẫn nằm trong `claims`.
- Câu ngắn, nối bằng "thế là", "thì", "mà", "nhưng", "rồi lại". Lặp "thế là" là chủ ý của kiểu này (nhịp đếm của chuỗi), không coi là lỗi mục 7 của "Soát giọng văn máy"; nhưng không quá ba lần liền.
- Không mở bằng lịch sử, năm khởi công, chủ đầu tư. Các mốc đó chỉ vào khi chúng là một vấn đề phải giải.
- Không có cảnh tóm tắt cuối (khác cấu trúc mặc định của hồ sơ này). Không lời kêu gọi theo dõi trong lời đọc.

### Hình của biến thể

- Một nhân vật dẫn đường suốt video (vai trong dàn đã khóa hoặc nhân vật SVG tối giản), đổi đạo cụ theo việc (mũ bảo hộ, đèn pin, ống nhòm), luôn đứng trong hình để người xem có thước đo cỡ người.
- Mặt cắt là hình chính: lòng núi, đáy sông, các lớp đất, cọc dưới móng. Máy quay đi dọc mặt cắt theo tiến độ thi công.
- Mỗi con số then chốt hiện thành vật trong bối cảnh: thước đo, đồng hồ quay, bảng đếm (`demSo` của `chu-boi-canh.js`), lịch lật. Từ khóa trong phụ đề tô màu theo `tu_khoa`.
- Khung hình đầu (giây 0): câu hỏi lớn trên hình dạng "Đâu ra <vật> <ở chỗ lạ>?" cùng hình vật cản. Đổi hình khoảng 2 đến 3 giây một lần (ngoại lệ của "Ít cảnh cắt", như biến thể "quy luật kỳ lạ" của `ke-chuyen`).
- Lộ tên ở nhịp 6 có thể hiện một ảnh thật của công trình trong khung ảnh, chỉ khi người dùng gửi ảnh hoặc ảnh có giấy phép rõ (ví dụ CC BY-SA, ghi tác giả, giấy phép, nơi lấy ngay dưới ảnh và trong credits). Không có ảnh hợp lệ thì dùng hình vẽ.
- Dòng nguồn nhỏ ở góc trên các cảnh có số liệu: chỉ là nguồn đã đối chiếu ở `kiem-chung.md`, điều phối viên điền vào `on_screen.source` như quy tắc chung.

### Bảng kiểm trước khi trình duyệt kịch bản

Biên kịch ghi bảng này vào `kich-ban.md` dưới mục "Phương án cấu trúc", mỗi dòng ghi đạt hay chưa và số cảnh.

1. Câu đầu là nhu cầu đời thường cộng trở ngại, chưa nói tên công trình.
2. Cách cũ có giá phải trả bằng số đời thường.
3. Chuỗi có 5 đến 8 mắt xích; mỗi vấn đề sinh ra từ cách giải trước, không phải liệt kê hạng mục.
4. Mỗi con số lớn có một vật đời thường để so.
5. Có một con số chính xác đọc chậm trước khi lộ tên.
6. Tên lộ ra ở khoảng 80%, kèm cặp trước và sau.
7. Câu cuối neo về một trải nghiệm người xem sẽ gặp.
8. Sự cố, độ lệch, số liệu đều có `claims`; không có tình tiết bịa.

### Trường riêng trong `scenes.json`

- Cấp đầu file: `"bien_the": "ban-lam-ra"` (ghi nhận; `soat_canh.py` chưa kiểm khung 7 nhịp).
- Mỗi cảnh: `"nhip"` (1 đến 7). Cảnh có con số then chốt thêm `"tu_khoa"`.

### Làm thành series

Người dùng muốn làm nhiều tập: cảnh cuối có thể thêm thẻ "Tập sau: <tên>" chỉ khi người dùng đã chọn chủ đề tập sau; studio không hứa nội dung chưa có. Giữ cùng nhân vật dẫn đường, câu mở, câu "Chúc mừng, bạn vừa làm ra..." và bảng màu giữa các tập. Agent ý tưởng (bước 0a) có thể đề xuất danh sách tập theo kiểu này.

## Biến thể tùy chọn: "Phá lầm tưởng" (khung 5 nhịp, 60 đến 70 giây)

Dùng khi người dùng gọi "phá lầm tưởng", "hiểu sai", "tưởng vậy mà không phải", hoặc chủ đề là một thói quen, một câu nói ai cũng nghe mà sai một phần; không phải mặc định. Rút từ quy trình Video TikTok Chibi v2.8 (Grok Bot) người dùng gửi ngày 2026-12-14: chỉ lấy khung dẫn dắt, không lấy câu chữ hay hình.

Khung (mốc theo video 60 giây):

1. **0 đến 3 giây, móc phản trực giác**: nói thẳng thói quen hoặc câu quen tai rồi lật nó trong một câu; lời vào từ giây 0 (`"pause_before": 0` ở cảnh đầu), tiêu đề lớn ở trên.
2. **Khoảng giây 5 đến 8, cầu nối 2 đến 3 chữ** ("Xem nè.", "Nhìn kỹ nè.") để vào phần giải thích.
3. **Khoảng giây 12 đến 28, "Nhưng thực tế..."**: cơ chế, thí nghiệm hoặc con số đã kiểm chứng; mỗi cảnh một ý, hình là ẩn dụ nhân hóa (vật vô tri có mặt, cái cân bập bênh, đồng hồ cát, máy đếm nhảy số).
4. **Khoảng giây 29 đến 35, cú nhấn giữa video**: một chỗ nghịch lý ("Và đây mới là chỗ trớ trêu:") kèm đúng một chữ to bật giữa màn hình, để giữ người xem ở đoạn dễ lướt qua.
5. **Khoảng giây 40 đến 60, đón phản biện rồi chốt**: trả lời một thắc mắc người xem hay hỏi ("Nhưng nếu..."), rồi chốt bằng khung chia đôi Sai (đỏ, dấu ✕) và Đúng (xanh lá, dấu ✓), hoặc 3 mẹo ngắn. Không kêu gọi theo dõi, không giảng đạo.

Mặc định riêng: khổ dọc, Hải Đăng tốc độ 1.05, `"rut_lang": 0.3`, 7 đến 9 cảnh, ngân sách lời theo `references/giong-doc.md` (mục Tốc độ đọc), đổi hình 1,5 đến 2 giây một lần. Mọi câu "Thực tế..." và chữ trong khung Đúng / Sai là claim, ghi vào `claims` và `on_screen` để kiểm chứng như mục Kiểm chứng dưới; lầm tưởng về sức khỏe thì dùng hồ sơ `suc-khoe` (kiểm chứng mức cao) với khung này. Ưu tiên nói thói quen và nguyên tắc an toàn, không nêu mức phạt tiền (dễ lỗi thời), trừ khi người dùng yêu cầu và đã đối chiếu văn bản còn hiệu lực. Khung Đúng / Sai dựng bằng hai khối HTML trong cảnh, hiện đủ từ khung đầu của cảnh để ảnh chụp QA thấy cả hai bên.

## Giọng văn

Thân thiện, tò mò, như người bạn giỏi đang giải thích. Không giả định người xem biết thuật ngữ; giải thích thuật ngữ ngay lần đầu dùng.

## Kiểm chứng

Ưu tiên tài liệu chính thức của nhà sản xuất phần mềm hay thiết bị, sách giáo khoa, nguồn học thuật. Tên menu, nút bấm phải đúng với phiên bản hiện hành; ghi phiên bản trong mô tả. Phép so sánh minh họa không cần kiểm chứng nhưng không được sai bản chất.

## Hình

- Sơ đồ, mũi tên, khối được vẽ bằng SVG, hiện từng phần theo lời đọc (chuyển động dẫn mắt).
- Mẹo công nghệ: vẽ mô phỏng giao diện đơn giản bằng khối và chữ, không chụp màn hình phần mềm của hãng (trừ khi người dùng gửi ảnh chụp trong `assets/`), không dùng logo của hãng.
- Bảng màu tươi hơn hồ sơ sức khỏe được, có thể đổi `--bg` sang tím đậm hoặc xanh lục đậm.

## Metadata

- Tiêu đề dạng câu hỏi hoặc "Cách ...".
- Chapters hữu ích với video trên 60 giây.
- Hashtag: chủ đề cụ thể, tên phần mềm (không dấu), #meo, #kienthuc.

## Cần tránh

Đơn giản hóa đến mức sai. Khen chê sản phẩm của hãng (đó là việc của hồ sơ review).

## Khuyến cáo an toàn trong video kiến thức

Video "Chớp trước, sấm sau" (khuyến cáo tránh sét) đã qua bảng kiểm chứng do điều phối viên tự lập; sau đó một agent kiểm chứng độc lập đọc lại nguồn và báo: một con số nói thấp hơn nguồn (nhiệt độ tia sét 10.000 độ C trong khi National Weather Service nêu khoảng 50.000 độ F, hơn 27.000 độ C: https://www.weather.gov/safety/lightning-temperature), hai câu trích gán cho JetStream không xác nhận lại được, "đúng một cây số" chắc hơn nguồn cho phép, và khuyến cáo "xe mui cứng" thiếu điều kiện đóng kín cửa kính. Vì vậy:

- Với khuyến cáo an toàn, giao agent kiểm chứng độc lập **trước cổng duyệt 1** (hoặc trước khi giao nếu người dùng yêu cầu sau), không để điều phối viên tự kiểm.
- Trích dẫn trong bảng phải là câu có trên trang nguồn; nguồn Việt Nam hạng 1 chưa tìm thấy thì ghi rõ trong `credits.md` rằng khuyến cáo theo cơ quan nước ngoài.
- Soát cả chữ viết cứng trong mã cảnh (xem `references/canh-3d-ba-kieu.md`), vì agent chỉ đọc `scenes.json`.
- Lời nên dùng "khoảng", "có thể" đúng như nguồn; điều kiện của khuyến cáo (cửa kính đóng, nhà có điện nước) nêu trong lời hoặc ghi vào bảng là chưa đưa vào.
