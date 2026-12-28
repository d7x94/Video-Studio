# Phân tích 2 clip mẫu (giai đoạn 1)

Ngày đo: 28/12/2026. Cùng tài khoản, 576x1024, 30 khung/giây.

| | File | Nội dung | Phần nội dung (bỏ logo TikTok) |
|---|---|---|---|
| A | 69ce8d2d | Một đêm ở khu nghỉ 390 triệu mua được gì | 145,3 giây |
| B | 190e447e | Lạc trong trung tâm thương mại và hầm gửi xe | khoảng 153 giây |

**[đo]**: số từ script. **[xem]**: đọc trên bảng ảnh, sai số tới 0,2 giây. **[ước]**: nhận định.
Đã xem 1 khung mỗi 2 giây cho toàn bộ hai clip; 5 khung/giây cho 15 đoạn và 10 khung/giây cho 12 đoạn (chuyển cảnh, hành động, hiệu ứng), không phải cho mọi hành động. Tôi không nghe được âm thanh: nhận xét về chất giọng, nhạc, loại tiếng động đều là [ước]. Lời chép bằng Whisper medium, đã đối chiếu một phần với phụ đề trên hình. Số liệu trong clip chưa được kiểm chứng.

## 1. Cấu trúc truyện

| Nhịp | A | B |
|---|---|---|
| Móc | 0,0-5,7: quy một đêm ra 6 năm ăn khô gà, số nhảy tới 2.241 hũ | 0,0-6,2: hỏi người đã từng tới, cả tòa hầm xoắn hiện trọn ở khung 0 |
| Giữ | 5,7-9,9: phóng đại tiếp (con vào lớp 1 là vừa hết hũ) | 6,6-12,1: 5 nghìn so với 15 nghìn mà vẫn chọn đắt |
| Bối cảnh, số thật | 9,9-19,7 | 12,1-25,7 |
| Lật 1 | 19,7: tự đính chính "sáu sao" không có thật | 25,7-30,4: nhìn hiện đại nhưng đường xuống đáng sợ |
| Trục chính | 38,1-126,9: đi thử một ngày, đồng hồ chạy từ 5 giờ sáng tới 11 giờ khuya | 30,4-117,1: một tối thứ bảy, xuống hầm, lên lầu, lạc, xem phim, tìm xe |
| Cú lật hài | 72,6: dưới đáy biển gặp logo đội bóng đứng cuối bảng | 48,0: dưới đáy hầm còn một tầng nữa |
| Khựng nghiêm túc | 126,9: thứ được mua là sự yên tĩnh | 117,1-125,5: màn hình đen rồi "nói nghiêm túc", có người ngã xe |
| Có ích | 107-126 | 125,5-138,9: cách né, cách tìm đường |
| Kết | 135,1-138,0 cân hai bên, 142,2 dùng lại trò đùa ở giây 72 | 143,1 chọn vé nào, 147,8 mời bình luận, 150,8 dùng lại trò đùa ở giây 48 |

Công thức: **người kể tỉnh bơ đi hết một hành trình có thật; mỗi 10 đến 15 giây có một câu vặn**. Trò đùa cài giữa bài được trả ở câu cuối, cả hai clip đều vậy.

## 2. Bảng cảnh và máy quay

**Không tìm thấy cú cắt cứng nào.** `scene>0,2` của ffmpeg báo 55 (A) và 92 (B), nhưng hầu hết là máy lao nhòe. Tôi soi ở 10 khung/giây hoặc khung cặp các chỗ nghi nhất: đều là máy lao, chồng mờ, đổi đèn hoặc tối dần.

| [đo] | A | B |
|---|---|---|
| Cú cắt cứng thấy được | 0 | 0 |
| Lần máy lao | 35 | 42 |
| Một lần lao dài (trung vị) | 0,40 giây | 0,30 giây |
| Nhịp hình giữa hai lần lao (trung vị) | 2,35 giây | 1,87 giây |
| Ngắn nhất / dài nhất | 0,47 / 16,7 | 0,37 / 19,0 |
| Máy gần đứng / trôi chậm / lao | 15 / 76 / 9% | 21 / 70 / 9% |

Đoạn dài nhất là chỗ máy trôi liên tục mà không lao, có thể còn sót lần lao yếu.

| Clip, giây | Cỡ | Góc, máy | Hành động | Nối sang cảnh sau |
|---|---|---|---|---|
| A 0,0-0,6 | cận mặt | chính diện, đứng | mặt mèo cười | lùi nhanh, lộ cả quầy hàng |
| A 4,4-7,6 | toàn | cao dần | tháp hũ mọc lên rồi sụp | chồng mờ ngắn (4,4) |
| A 11,1-12,1 | toàn | ngang mặt nước | chữ nổi mọc từ nước | trôi |
| A 14,4-17,2 | toàn từ trên | đẩy chậm | biệt thự sáng trong đêm, số nhảy | đèn bật lại 17,4 |
| A 27,6-28,6 | trung | trượt xuống theo tường | chìa khóa bay vào | chồng mờ 32,5-32,8 |
| A 45,4-47,6 | cận rồi trung | lia qua chuông sang thú bông | người tập gập người | lia nhòe |
| A 49,4-49,6 | cận mặt | đẩy sát | mặt chịu trận | |
| A 72,4-72,8 | toàn | máy chìm xuống nước | từ thuyền xuống rạn san hô | chồng mờ qua mặt nước |
| A 88,8-92,4 | trung | lia ngang trong phòng gỗ | bảng gỗ rơi thêm từng tấm theo lời | lia nhòe |
| B 0,0-3,2 | toàn | hơi cao, gần đứng | cả tòa hầm xoắn, xe chạy | lao vào 0,6 giây tới sát nhân vật |
| B 27,0-29,0 | toàn rồi trung | bay từ mái xuống dốc | xe lao dốc | một mạch |
| B 44,0-49,2 | trung, cắt lớp | tụt xuống xuyên sàn | hai tầng trong một khung, lộ tầng bí mật | chồng mờ 44,0 |
| B 54,4-56,4 | từ trên | xoay và lên cao | đường đi đỏ rối thành mạng | trôi |
| B 77,7-78,3 | cận rồi trung | lùi | tên tầng bay khỏi bảng thành biển chỉ đường | một mạch |
| B 95,6 và 100,8 | trung | đứng | đổi phòng, nhân vật giữ nguyên chỗ trong khung | chồng mờ khớp vị trí |
| B 117,0-117,8 | đen | | đèn tắt lần lượt, còn màn hình điện thoại | tối 0,6 giây |

## 3. Tạo hình nhân vật
- Thú bông đứng hai chân. Đầu chiếm khoảng 43 đến 45% phần cao nhìn thấy, tức hơn 2 đầu một chút [đo tay trên hai khung B 72, B 122]. Thân hình trụ như cái ly, không cổ, chân gần như mất, tay ngắn.
- **Không có viền.** Khối tách nền bằng ánh sáng và độ nét.
- Lông ngắn dày trên đầu và tay; áo mịn có nếp, viền cổ, khóa kéo. Tương phản lông với vải là phần dễ thương nhất [ước].
- Mắt là hai hạt đen dẹt, mũi đen bóng, miệng một nét. Mặt rất ít chi tiết.
- Một khuôn nhân vật, đổi áo và phụ kiện để ra vai: áo xanh có mũ bảo hiểm (nhân vật chính), áo cam, đồ tập có băng đô, khách leo núi có nón và ba lô, quản gia, khách đội mũ len.
- Màu: lông vàng nâu, mỗi vai một áo màu đặc. Nhân vật chính luôn áo xanh nên tìm được ngay cả khi bé xíu giữa thành phố (B 132).
- Góc: chính diện, 3/4, nghiêng, sau lưng, từ trên. Là 3D thật nên quay được mọi góc.
- Clip A mở bằng ảnh mặt mèo dán lên thân bông (kiểu ảnh chế). **Không nên học**: không rõ quyền ảnh.

## 4. Chuyển động
- Thân co giãn mạnh: nhảy mừng B 45,8-46,6, cao lên rồi bẹp xuống, mỗi nhịp khoảng 0,4 giây [xem].
- Số ít tư thế rõ: giơ hai tay, ôm đồ, gập người, chỉ, xòe tay. Giữ tư thế trong lúc máy trôi.
- Quán tính nằm ở đạo cụ: hũ đổ, bảng treo đung đưa, nắp cống bay, biển xoay.
- **Đạo cụ mọc, rơi, bay vào đúng tiếng khóa**: A 28,2-28,6 chìa khóa; A 89,6-91,2 ba bảng gỗ; B 65,6 tường mọc từ sơ đồ phẳng.
- Dáng đi là lắc lư, trượt; không có bước chân chi tiết.

## 5. Biểu cảm
Người kể nói ngoài hình, **nhân vật không nhép môi** [xem]. Mặt đổi theo ý, mỗi lần một kiểu rõ:

| Giây | Mặt | Lời |
|---|---|---|
| B 28-29 | mắt lườm, miệng ngang rồi há | "da dại luôn" |
| B 44,4-46,6 | cười, mắt cong | tới được tầng cuối |
| B 47,8-48,4 | há miệng, giơ tay | ngay lúc nắp cống bật, trước "ai ngờ" khoảng 0,2 giây |
| B 72 | mắt nửa khép | đứng nhầm tòa |
| B 100,4 | mắt cong, cười | nhận băng "cỡ người lớn" |
| B 110 | mắt tròn, há miệng | mười nghìn bước, thấy xe |
| B 122 | nhắm mắt, miệng ngang | "vấn đề lớn nhất" |
| A 49,6 | sát mặt, cam chịu | "đang phản đối" |

Lông mày hầu như không có. Dáng thân và cỡ cảnh gánh phần lớn cảm xúc.

## 6. Bối cảnh
- **Sa bàn đặt trên bàn gỗ**: tòa nhà, thành phố, hầm xe là mô hình nhỏ; sau lưng là vách gỗ tối và đốm sáng. Có lúc máy lao vào trong thì thành cảnh thật cỡ.
- Ba lớp rõ: lá, mép bàn, dốc ở tiền cảnh; nhân vật; nền xa có sương hoặc mờ.
- Nguồn sáng chính luôn chỉ ra được: dãy đèn tuýp hầm xe, nắng xiên qua khe gỗ, mặt trời sát nước, đèn trong biệt thự.
- Tông theo hồi [đo, trung bình mỗi 10 giây]: A sáng 0,47, xuống 0,21 (đêm, giây 10-20), lên 0,61 (biển sáng, 30-40), xuống 0,24 (ngắm sao, 120-130). B sáng 0,37 đến 0,55, xuống 0,28 rồi 0,27 ở đoạn mệt và nghiêm túc (100-120).
- Vật Việt Nam cụ thể: phin cà phê, bánh căn đổ khuôn đất, xe số đỏ, vé gửi xe, cây đa, tiền polymer.
- Điểm không nên học: B 14-17 khay tròn có chữ Hán; logo cửa hàng, logo đội bóng, tên khu nghỉ thật.

## 7. Hiệu ứng

| Hiệu ứng | Giây | Dài | Tác dụng |
|---|---|---|---|
| Nhòe khi máy lao | 35 và 42 lần | 0,3-0,4 giây | thay cho cắt cảnh |
| Chồng mờ | A 32,5; 41,1; 72,4; 82,7; B 44,0; 95,5; 100,7; 143,2 | 0,3-0,5 | sang nơi khác |
| Số nhảy | A 2,2-3,8; A 14,2-17; B 107-110 | 1,6-3 giây | số lớn thành hồi hộp |
| Mọc lên từ mặt phẳng | A 11,1; B 65,6 | 0,4-1 giây | giải thích cấu trúc |
| Đổ, sụp hàng loạt | A 4,8-7,8 | 3 giây | cảm được số lượng |
| Dây đỏ đi theo nhân vật | B 54-143 | gần hết nửa sau | sợi chỉ xuyên suốt, thấy được sự lạc |
| Đồng hồ góc hình | A 38-133 | | mốc thời gian của hành trình |
| Cắt lớp hai tầng | B 44-49 | 5 giây | người xem biết trước nhân vật |
| Vòng sóng âm | A 45,8; 115,7 | 1-1,5 giây | nhìn thấy tiếng |
| Tắt đèn lần lượt | B 116,4-117,2 | 0,8 giây | chuyển sang nghiêm túc |
| Bụi sáng, hạt giấy, tia lửa, khói, bọt | rải đều | | khung không chết |

## 8. Âm thanh

| [đo] | A | B |
|---|---|---|
| Âm lượng | -14,1 LUFS | -14,1 LUFS |
| Dải động | 1,8 LU | 2,9 LU |
| Đỉnh | -0,3 dBFS | -0,6 dBFS |
| Tốc độ lời (Whisper, số viết bằng chữ số nên hơi thấp) | 3,5 tiếng/giây | 3,6 tiếng/giây |
| Chỗ tụt dưới -30 dB từ 0,12 giây | 30,6; 32,2; 62,2 | 61,8; 64,1; 71,2 |

- Một giọng kể liền mạch, xưng "mình", gọi "bạn", "anh em". Rất ít nghỉ.
- Khoảng nghỉ lời dài nhất trước câu chốt: B 117,1-117,6; 142,5-143,1. Ở đó nhạc hoặc tiếng nền vẫn còn, **không im hẳn**.

## 9. Phụ đề
- Tâm dòng ở 77% chiều cao, chữ hoa cao khoảng 2,1% chiều cao khung (khoảng 39 px trên 1920) [đo trên 62 và 67 khung].
- Một dòng, 2 đến 5 tiếng, viết hoa, viền tối. Cả cụm hiện cùng lúc, tiếng chưa đọc mờ xám, đọc tới đâu trắng tới đó, **tiếng khóa vàng**.
- Thỉnh thoảng dời lên khi che vật (A 138-142; B 100).
- Dòng rất nhỏ ngay dưới ghi nguồn hoặc "minh họa", "lời kể của một người": trung thực mà không ngắt mạch. Nhưng quá nhỏ để đọc trên điện thoại [ước].

## Yếu tố hiệu quả nhất (thước chấm khi nghiệm thu)

| # | Yếu tố | Cách kiểm |
|---|---|---|
| 1 | Thú bông có lông, mặc áo, mặt ít nét, một dấu nhận diện giữ suốt bài | đầu 0,40-0,48 chiều cao; thu còn 120 px vẫn ra vai; thấy lông ở mép khi cận |
| 2 | Lời kể tỉnh bơ, cứ 10-15 giây một câu vặn; trò đùa giữa bài trả ở câu cuối | bảng kịch bản ghi giây cài, giây trả; khoảng cách giữa hai câu vặn |
| 3 | Mỗi câu một hành động nhìn thấy, đạo cụ mọc, rơi, bay đúng tiếng khóa | lệch giữa cú chạm và tiếng khóa tối đa 0,1 giây |
| 4 | Máy quay một mạch: lao nhòe rồi trôi, không cắt cứng | số cắt cứng 0; nhịp hình trung vị 1,8-2,5 giây; lao 5-15% thời gian |
| 5 | Thế giới sa bàn nhiều chi tiết, ba lớp, có nguồn sáng chính | bảng cảnh ghi ba lớp và nguồn sáng; soi khung |
| 6 | Một sợi chỉ xuyên suốt (đường dây, đồng hồ) và số nhảy | có mặt từ một phần ba số cảnh |
| 7 | Tông sáng đổi theo hồi, có cú khựng nghiêm túc trước phần kết | đo sáng: đoạn khựng tối hơn trung bình từ 25%; nghỉ lời từ 0,4 giây |

## So với studio

"Đã có" lấy từ tài liệu và mã hiện tại của repo; độ khó là ước lượng.

| Clip mẫu | Studio đã làm được | Còn thiếu | Cách bù | Độ khó |
|---|---|---|---|---|
| Hình 3D nhòe, xóa phông, bóng mềm | engine `an-du-3d`, khoảng 1,2-1,7 giây/khung trên máy 4 lõi | gần đủ | gọi lại engine | thấp |
| Lông thú | không có | bộ sinh lông | **đã thử được** (`thu-long.png`): 60.000 sợi trên đầu, 1,2-1,3 giây/khung 1080x1920, không sửa engine | vừa |
| Thân bông, áo, co giãn, tư thế | `an-du-3d` có chuyển động đồ vật; nhân vật của nó không mặt | khung xương thú bông, áo có nếp, phụ kiện thay được | viết mới | cao |
| Mặt đổi theo ý | `tieu-pham-viet` có, nhưng 2D | mặt 3D 8 đến 10 kiểu | viết mới, mặt đơn giản nên vừa sức | vừa |
| Máy một mạch, không cắt | có `cam_move`, `lia`; cảnh vẫn rời nhau | nối trạng thái máy qua cảnh, chồng mờ, máy xuyên sàn | viết mới ở lớp dựng | vừa |
| Đạo cụ bay vào đúng tiếng | có mốc từng tiếng, dây, hạt, va chạm | hàm mọc, rơi, bay, sụp dùng sẵn | viết hàm ngắn | thấp |
| Đồng hồ, số nhảy | có bảng LED, lịch lật, biển | đồng hồ góc hình, sợi dây theo nhân vật | viết hàm ngắn | thấp |
| Sa bàn, bối cảnh Việt | bếp, ruộng, sân đêm, bùng binh, quán cà phê | mỗi chủ đề phải dựng mới; thành phố dày chi tiết như clip là khó nhất | thư viện nhà phố, cây, quầy hàng; lặp có biến đổi | cao |
| Giọng, mốc tiếng, chuẩn âm, đóng gói | có ở `video-studio` | không thiếu | gọi lại | thấp |
| Phụ đề sáng từng tiếng | có, cỡ và chỗ đặt chỉnh được | dòng ghi nguồn nhỏ | thêm một dòng, chữ to hơn clip mẫu | thấp |
| 9:16 và 16:9 bố cục riêng | có biến `NGANG`, hiện hai khổ dùng chung máy | bắt buộc máy riêng cho mỗi khổ | khai hai đường máy cho mỗi cảnh, thiếu thì báo lỗi | vừa |

## Đề xuất
Tạo **skill riêng**, tên đề nghị `thu-bong-3d`, dùng lại engine `an-du-3d` và giọng, chuẩn âm, đóng gói của `video-studio` (gọi, không chép).

Lý do không gộp:
- `an-du-3d` quy định nhân vật không mặt, số chỉ nằm trên vật thật, một ẩn dụ cho cả bài. Hai clip này ngược cả ba.
- `tieu-pham-viet` là 2D viền đậm, nhiều vai đối thoại.
- `chibi25d` chỉ khổ dọc và 2.5D.
Cái giá: người dùng phải cài ba skill cùng lúc, và đổi engine `an-du-3d` thì phải thử lại skill này.

Giới hạn cần biết trước:
- Sẽ không dày chi tiết bằng clip mẫu. Clip có thành phố hàng nghìn nhà, cây hàng vạn lá.
- Thời gian dựng bản cuối, suy từ số đo của `an-du-3d` (chưa đo cho skill mới): 60 giây khoảng 40-50 phút mỗi khổ, 240 giây khoảng 2,5-3,5 giờ mỗi khổ, máy 4 lõi.
- Không chép: chó vàng áo xanh, dây đỏ, đồng hồ góc hình đúng kiểu đó, tầng hầm bí mật, khô gà, đội bóng, chữ và câu của clip. Nhân vật thử trong ảnh chỉ để kiểm lông, chưa phải thiết kế.
- Không học: tiếng tục ở B 2,8 và 27,4, logo và tên thương hiệu thật, ảnh mặt mèo.
