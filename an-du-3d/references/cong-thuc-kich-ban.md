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
4. Kết bài thuộc kiểu nào (bảng ở mục "Kiểu kết"), và trên hình còn lại vật gì?

Trước khi viết lời, ghi thêm ba điều vào `an_du` trong `scenes.json`, mỗi điều một câu:
- `người chịu`: ai chịu hậu quả, người đó làm gì hằng ngày. "Bạn", "người dân" chung chung là chưa đạt. Không dựng người thật hay câu chuyện có thật khi chưa có nguồn và sự đồng ý; người minh họa thì không gán tên, nơi, số như thật.
- `đang tin`: người xem đang tin hoặc đoán gì về chuyện này.
- `câu đổi ý`: câu nào trong lời làm họ nghĩ khác. Không chỉ ra được câu đó thì bài chưa có cú lật.

Một ẩn dụ cho cả bài. Không đổi ẩn dụ giữa chừng, không thêm vật mà bảng không có. Video dài được đổi bối cảnh theo hồi (văn phòng, thang máy, phòng khách), miễn là mọi bối cảnh dùng chung một hệ quy ước vật đã định nghĩa. Không dùng vườn cây, bầu ươm, đòn gánh dân số của clip mẫu. Đối chiếu `claude/so-video-da-lam.md` của dự án.

## Bước 2. Khung nhịp

| Nhịp | 20 giây | 60 giây | 120 giây | Việc |
|---|---|---|---|---|
| Móc câu | 0 đến 3 | 0 đến 3 | 0 đến 4 | kiểu mở đã chọn ở Bước 2a, vật rơi mạnh trùng tiếng khóa |
| Đụng tới bạn | gộp | 3 đến 7 | 4 đến 8 | gấp mấy, mất bao nhiêu |
| Câu hỏi cơ chế | có | có | có | tắt nhạc, máy lao vào trong vật |
| Đặt ẩn dụ | 4 đến 7 | 8 đến 18 | 9 đến 25 | mỗi vật một câu định nghĩa |
| Đang ổn rồi trở ngại | bỏ | 18 đến 28 | 25 đến 45 | lên cao rồi hạ |
| Phá lầm tưởng | bỏ | 28 đến 32 | 45 đến 50 | im lặng trước câu phủ nhận, nhân vật phụ lạ |
| Hệ quả tăng dần | 7 đến 14 | 32 đến 45 | 50 đến 78 | ba cỡ: chung, một người, một nhà |
| Đối chiếu, công bằng | bỏ | 45 đến 50 | 78 đến 112 | nơi khác, phía đang làm |
| Khép vòng | 14 đến 16 | 50 đến 55 | 112 đến 118 | nhắc câu mở |
| Kết mở | 16 đến 20 | 55 đến 60 | 118 đến 122 | chọn một kiểu ở mục "Kiểu kết" |

## Bước 2a. Móc câu và câu chuyển
Viết 3 đến 5 câu mở khác kiểu rồi mới chọn, và đưa cả các câu đó cho người chấm:

| Kiểu mở | Làm gì |
|---|---|
| Khoảnh khắc của người xem | một việc họ làm, giờ và cảm giác cụ thể |
| Điều trái ý | nói ngược lại điều ghi ở `đang tin` |
| Kết luận có số | nói thẳng kết quả; chỉ chọn khi con số tự nó gây bất ngờ |
| Cảnh đang xảy ra | một vật đang bị làm sao, chưa giải thích |

Câu nghe như tít báo (nơi chốn cộng việc đang diễn ra, không dính gì tới người xem) thì chưa đạt.

Bảng nhịp nói **việc** của từng nhịp, không cho sẵn câu. Không lặp câu mở, câu chuyển vào ẩn dụ, câu phủ nhận, câu bớt hù của hai video gần nhất (đã gặp lặp thành khuôn: "Hình dung X là Y", "Vì sao?", "Nói vậy không phải hết đường"). Ghi các câu đó vào sổ video đã làm.

### Kiểu kết
Đổi kiểu giữa các video: không dùng lại kiểu của hai video gần nhất. Người xem đã gặp "A hay B?" liên tiếp thì mất hứng (phản hồi của người dùng, ngày 25/12/2026).

| Kiểu | Cách làm | Hợp khi |
|---|---|---|
| Khép vòng không hỏi | về đúng bố cục khung đầu nhưng một thứ đã khác; câu cuối là một câu kể ngắn | có nhân vật mang theo cả bài |
| Để lửng | một chi tiết nhỏ chưa được giải quyết trên hình (một ngọn đèn chưa tắt), lời dừng trước đó | cơ chế đã rõ, không cần tổng kết |
| Lật góc cuối | một sự thật nhỏ làm đổi cách hiểu câu mở; là số liệu thì phải có nguồn | còn một chi tiết đáng bất ngờ chưa dùng |
| Hỏi chuyện của bạn | một câu hỏi về trải nghiệm riêng, không có phe ("Ly cuối của bạn lúc mấy giờ?") | chủ đề là thói quen |
| Tự soi | "Thử tự hỏi xem: ..." và máy về vật khung đầu (clip mẫu hai) | lựa chọn cá nhân |
| A hay B | hai vế cân bằng, hai vật trong hình | hai phe có thật và đều có lý; nhiều nhất một trong bốn video |

Ghi kiểu kết vào `an_du` trong `scenes.json` (khóa `kiểu kết`) và vào sổ video đã làm. Không có sổ thì hỏi người dùng, không hỏi được thì tránh "A hay B". Không kiểu nào được thành lời khuyên tài chính, y tế cá nhân. Không hứa phần sau khi chưa định làm.

## Chủ đề cơ thể và thói quen
Người xem đang sống trong chủ đề, nên mở bằng khoảnh khắc của họ rồi mới đến cơ chế.

| Nhịp | Việc | Ví dụ (video cà phê) |
|---|---|---|
| Khoảnh khắc | giờ cụ thể, cảm giác cụ thể, một điều vô lý | mười một giờ đêm, người mệt mà mắt cứ mở |
| Thủ phạm bất ngờ | một việc đã làm từ nhiều giờ trước | ly cà phê ba giờ chiều vẫn chưa về |
| Vào trong người | "Hình dung trong đó...", ba vật trở xuống | ghế, đèn, gối |
| Kẻ chen ngang | nó làm gì và **không** làm gì | ngồi vừa ghế nhưng không tắt đèn |
| Đếm ngược | cùng một đám vật vơi dần theo giờ | tám hạt, bốn, gần ba, hai |
| Người hoài nghi | nói hộ câu cãi rồi trả lời bằng nghiên cứu | "tôi uống buổi tối vẫn ngủ ngon" |
| Bớt hù | khác nhau giữa người với người, một mốc đơn giản | có người hai tiếng, có người tám |
| Kết mở | theo bảng trên | |

Cơ chế trong người diễn bằng hành động của vật: ngồi vào chỗ, chen, quét, xếp hàng. Số chính nên đọc được từ **số lượng vật** trước khi đọc biển.

## Bước 2b. Video 3 đến 4 phút
Clip mẫu hai (215 giây) chia bảy hồi; mỗi hồi một bối cảnh và một ánh sáng, nối bằng lia nhòe:

| Hồi | Giây (mẫu) | Việc |
|---|---|---|
| Nghịch lý có số | 0 đến 10 | ba vế liền nhau rồi một câu hỏi, ngừng gần 1 giây |
| Bằng chứng hai phía | 10 đến 42 | "Nghe tưởng nói quá", số phía này, "Nhưng phía kia lại khác", số phía kia |
| Đổi vai | 42 đến 89 | câu thắc mắc của người xem, rồi "đứng ở góc nhìn của X mà tính": phép tính đơn giản trên vật, câu hỏi của X, "Câu trả lời là không" |
| Phía thứ ba | 89 đến 118 | "Nghe thì thấy ức. Nhưng phía Y cũng...", rồi câu chốt cú kẹt và nhân vật phụ gây cười |
| Hệ quả lên một nhà | 118 đến 158 | các vế chồng lên nhau, mỗi vế thêm một vật lên nhân vật |
| Bớt hù, phá lầm tưởng | 158 đến 200 | "Nói vậy không phải...", niềm tin cũ dựng thành vật cũ rồi đổ, "chia làm hai nhóm", ba thứ khó thay |
| Khép vòng, tự soi | 200 đến 214 | nhắc hai đầu kẹp, câu hỏi cuối, hình về vật khung đầu |

Khoảng 2,5 giây một cảnh, cảnh dài chỉ khi máy có hành trình. Clip mẫu hai đọc hơn 30 con số (tuổi, năm, phần trăm, tiền); dễ ngợp. Ở đây giữ tỷ lệ 4 số chính mỗi 60 giây (khoảng 12 cho 3,5 phút), mỗi số chính một kiểu diễn khác nhau (`chay.py kiem` đếm và báo khi vượt); tuổi và năm lặp lại làm mốc thì không tính. Một khoảng tắt nhạc mỗi 25 đến 30 giây.

## Bước 3. Luật viết câu
- 3 đến 9 tiếng một câu, mỗi câu một hình, 3,0 đến 4,6 tiếng/giây. 60 giây khoảng 190 đến 230 tiếng.
- Số viết bằng chữ trong `narration` ("ba mươi nghìn"), viết bằng số trên biển.
- Đánh dấu phụ đề trong `cum`: `|` ngắt cụm, `*từ khóa*` vàng (được, cần), `!từ khóa!` đỏ (mất, nặng). Tối đa 6 đến 7 tiếng một cụm, nhiều nhất một cụm từ khóa.
- Không mở bằng "Ở thị trấn này". Không hù dọa: có số xấu thì phải có bối cảnh và nguồn.

## Bước 4. Nội dung giữ người xem
- **Nhân vật phản diện có mục đích** (mọt, lỗ thủng, dây leo): có trên hình trong 3 giây đầu và được lời nhắc tới trong khoảng 10 giây đầu, trở lại ít nhất ba lần, mỗi lần làm một việc khác.
- **Giữa bài có một cú lật** người xem không đoán trước, đặt sau khoảng lặng.
- **Tối đa 4 con số chính mỗi 60 giây.** Mỗi số diễn một kiểu khác nhau. Cảnh đếm lưới (100 ô nhìn từ trên) dùng nhiều nhất hai lần. Một đại lượng giữ một đơn vị cả bài (đừng lẫn phân, ly, tấc).
- **Một chi tiết đời thường** người Việt nhận ra (tô phở, tiền chợ, học phí), có nguồn nếu kèm số.
- **Câu kết** mở, theo mục "Kiểu kết"; không tóm tắt lại bài.
- **Nói hộ người hoài nghi** trước khi đưa số, rồi đưa số có nơi và kỳ báo cáo ngay trong lời.
- **Đổi vai**: cho người xem đứng ở chỗ của phía đối diện và tự làm phép tính. Phép tính phải đơn giản (cộng, nhân với một tỷ lệ) và hiện trên vật (cuộn giấy máy tính tiền, cân).
- **Công bằng cho phía thứ ba** trước khi kết luận, để bài không thành đổ lỗi một phía.
- **Niềm tin cũ là một vật cũ** (tranh cổ động, bằng khen, khẩu hiệu) để có thể cho nó đổ hoặc phai.
- **Bớt hù trước phần hữu ích**: một câu nói rõ chuyện gì còn làm được. Phần hữu ích là ba ý ngắn, không phải chỉ định cho từng người.

## Rút gọn không được đổi nghĩa
Kết luận ở giây 0 và chữ trên biển phải giữ điều kiện mà bỏ đi thì người xem hiểu sai. Đã gặp: biển "ĐỌC 1 LẦN" trong khi nhóm đó còn tự nhớ lại 3 lần; bản sửa ghi đủ trên biển của cảnh thí nghiệm, và câu mở vẫn là rút gọn nên phải nói rõ cho người dùng. Ghi đúng đối tượng đo (sinh viên, một người, giá trị trung bình), không biến thành "ai cũng vậy".

## Bước 5. Câu dễ đọc sai
Giọng máy hay đọc lơ lớ cụm số dài và tiếng gần âm đứng cạnh nhau (đã gặp: "tám mươi lăm lon", "Đẻ chậm hơn"). Viết câu ngắn, tách số ra khỏi từ láy âm, và luôn chạy `scripts/giong.py`.

## Bước 6. Số liệu
Mỗi con số thật ghi vào `claims` của cảnh kèm `nguon` là link cụ thể tới trang uy tín (không Wikipedia); phép tính tự làm thì ghi phép tính. `chay.py kiem` báo `claims` thiếu nguồn và cảnh có số trong lời (chữ số, mươi, trăm, nghìn, triệu, gấp mấy) mà `claims` trống; số nhỏ như "ba lần" không tự nhận ra, phải tự ghi. Số dự báo về hiện tượng tự nhiên hay xã hội (đất lún, biển dâng, dân số) chỉ dùng dự báo đã công bố, có link; không tự lấy tốc độ đo được kéo ra tương lai, không có dự báo thì bỏ câu đó. Phép tính minh họa trên lựa chọn của người xem (tiền, giờ, thói quen) thì được, với giả định nói ngay trong lời. Số không phải số liệu thì ghi `nguon` là "không phải số liệu". Chủ đề sức khỏe, thủ tục, chính sách: kiểm chứng theo `video-studio` (`agents/kiem-chung.md`, mức cao).
