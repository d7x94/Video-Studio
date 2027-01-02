# Nhật ký thay đổi chibi25d

## [0.34.0] - 2027-01-02

- `hq/kho-vat.js` (`VAT.*`) thêm 44 hình từ lô 6 video ngày 02/01 (ốc mượn hồn, bãi biển, đầm lầy và giàn khoan, nhà thập niên 1930, ngựa, sao la, đảo Thái Bình Dương). Bảng tra `references/kho-vat.md`, xem thử `hq/xem_vat.js`.
- Lệnh `hq.py cue vN`: đối chiếu mọi `Q(...)` với mốc tiếng, báo hết một lượt.
- `references/hq.md` ghi bốn bẫy hay gặp (`TL`, `calm` nhắm mắt, `st.y`, làm mờ con vật nhiều mảnh).

## [0.33.0] - 2027-01-02

Kiểu mới "Một Cú Máy", rút từ video "Ba Tiếng Gõ", trước đó phải vá bằng script riêng.

- `kb.json` nhận `vai` và `thoai`: mỗi cảnh một vai với giọng, tốc độ riêng. Phim thoại hư cấu không đòi ngoặc “ ”, không cảnh báo số cảnh.
- `giong` ghi `mieng.json` (âm lượng giọng theo khung); `miengTo(t, cảnh)` cho nhân vật mở miệng khớp tiếng.
- `mayLien`, `veLien`: một đường máy liên tục theo mốc, tự nhòe khi đi nhanh; lúc `soat` chỉ vẽ một lần.
- `VIDEO.mauVai`: màu phụ đề theo người nói.
- `expr` sai tên báo rõ các tên có thật thay vì `reading 'look'`.
- Mẫu `vi-du/hq-thoai`; kiểm cổng vai trong `tools/kiem_hq_kich_ban.py`.
- `xem`, `duyet`, `xem-lo`: góc dài hơn 10 giây được chụp rải đều khoảng 5 giây một khung (trước đó video một cú máy chỉ ra một khung).

## [0.32.0] - 2027-01-02

- `hq/kho-vat.js` thêm 10 hình từ video "Hộp thứ mười lăm" (đồ mẹ gửi từ quê): `hopCom`, `napHop`, `bangKeoGhi`, `thungGui` (thùng carton mở, bung đáy), `benXeQue`, `gheCho`, `chauMai`, `sanTrongNha`, `tuLanhMini`, `quatCay`. `xem_vat.js` có 3 ô mới.
- Sửa 6 lỗi tay người dùng đánh dấu trên video đó: `ngonCam` vẽ một khối gọn thay cho bốn ống ngón; thêm `tayUp` (mu bàn tay úp); `references/hq.md` ghi ba lỗi tay cần tránh.
- `benXeQue`: chân đồi kéo xuống dưới mép sân, hết hở dải trời giữa đồi và sân.

## [0.31.1] - 2027-01-02

- Thêm `scripts/nghe_thu.py` (chép từ `video-studio`): `references/giong-doc.md` hướng dẫn chạy script này để kiểm cách đọc tên riêng nhưng skill thiếu file.

## [0.31.0] - 2027-01-01

- `hq/kho-vat.js` (`VAT.*`) thêm 21 hình từ hai video giao ngày 01/01 (sa mạc Ténéré: cây keo, lạc đà, người trùm khăn, xe tải cũ, lòng đất có rễ; nấm nhầy: đĩa thí nghiệm, mạng ống, sơ đồ tàu). Bảng tra `references/kho-vat.md`, xem thử `hq/xem_vat.js`.
- `VAT.tuareg` là bản đã sửa: khăn là một khối liền, không đè lên đầu nhân vật thường.
- Soát hình thêm `TAY-GAP-NGAN`: tay khai quá gần vai ở ngoài thân làm khuỷu phình ra. Không báo tư thế có chủ ý: chống nạnh `[±20, 60]`, và trẻ em (tay ngắn, khóc ăn vạ `[±50, 58]`; đã có `TAY-CUT`).

## [0.30.0] - 2027-01-01

- Kho vật `hq/kho-vat.js` thêm 25 hàm rút từ lô 6 video: cừu, vịt, gà trống, lồng liễu gai, khinh khí cầu 1783, cung điện; sên biển Elysia, tảo, lục lạp; cá lóc, ổ bánh mì; khóa điện báo, pin ướt, tia điện, cực quang, mặt trời có vết, cột điện; tàu Gemini, bánh kẹp, phi hành gia; hạt, cây, buồng, lá chà là, Masada. `xem_vat.js` có ô cho từng hàm.

## [0.29.1] - 2026-12-31

- Sửa tóc xõa `hairStyle: 'long'` và `'raincoat'` khai qua `nv()`: mảng tóc sau lưng vẽ đè lên thân nên trùm kín cổ và ngực như khăn (thấy ở mẫu `vi-du/hq-dien`). Nay vẽ sau thân khi nhìn thẳng, chếch; nhìn từ sau lưng giữ như cũ. `tools/kiem_chibi25d_hq.js` kiểm thứ tự lớp.
- Sửa ghi chú sai tên khóa cộng giá trị trong `hq/dao-dien.js` (`cong`), bỏ link tới file không có trong `references/giong-doc.md`.

## [0.29.0] - 2026-12-31

- Kho cảnh `hq/kho-canh.js` thêm đồ của video bé gái gửi bưu điện 1914: bưu điện, quầy, cân, tem, va li (ôm, xách), bì và bao thư, tàu hơi nước và toa thư, nhà ga, cầu gỗ, hẻm núi tuyết, nhà, văn phòng, mũ len.
- Sửa sàn gỗ `KHO.vanSan` trải quá chân tường, che lò sưởi và ốp chân tường ở `buuCuc`, `vanPhong`, `trongToa`, `trongNha`; tham số `xa` là chỗ sàn dừng.
- `dat(.., { kind: 'phang' })` vẽ nền phẳng cả khi góc khai `anhSang` (trước đó các cảnh tuyết, trong nhà mới báo lỗi và hỏng khung hình).
- Sửa `KHO.nhan` đo chữ bằng phông không được nạp nên khung chật; chữ RAILWAY POST OFFICE trên toa thư bị cửa che; vạch ván của `vanSan` đứt giữa sàn. `xem_kho.js` thêm ô va li, mũ len, nhãn, toa thư.

## [0.28.0] - 2026-12-31

- `hq/kho-vat.js` (`VAT.*`): 59 con vật, đồ vật, xe, cây, nền rút từ các video giao ngày 30 và 31/12; bảng tra `references/kho-vat.md`, `hq.py api kho-vat.js`, xem thử `hq/xem_vat.js`.
- Nét mặt riêng, tùy chọn: `cachMat`, `mui`, `mieng`, `tanNhang`, `notRuoi`. Không khai thì hình như cũ.
- `kich-ban` cảnh báo `THIEU-CANH-O`; `goi` cảnh báo `LANG-IM`.
- Sửa hai hình khi rút vào kho: `VAT.manSong` sóng lệch lên và bị cắt mép trên; `VAT.cayTao` thiếu màu lá sáng. `hq/xem_vat.js` có đủ 59 hàm, không còn hình che nhau.

## [0.27.1] - 2026-12-31

- Sửa bím tóc (người dùng khoanh 5 khung của video Ada Anderson): bím cũ vẽ đè lên mặt nên gốc bị cụt giữa má, che bàn tay, thẳng cứng, đuôi nhọn.
- Kiểu tóc mới `hairStyle: 'bimDoi'`: hai bím mọc từ sau hàm, vắt qua vai, đè lên tay buông, nằm dưới tay đưa vào ngực; đuôi đung đưa trễ hơn gốc; có góc nghiêng và sau lưng.
- `KHO.bimToc` vẽ lại theo cùng nét, giữ thứ tự tham số cũ: dựng lại dự án cũ là hết lỗi gốc bím.

## [0.27.0] - 2026-12-31

- `hq/nghieng.js`: pha vung của dáng đi góc nghiêng chuyển sang FK từ hông, nối với pha IK cả vị trí lẫn vận tốc; cổ chân không chui xuống đất.
- Thêm kiểu đi `thi` (thi đi bộ) và `met` (kiệt sức).
- Móc vẽ thêm: `ch.vien` (viền lông ở gấu áo dài), `ch.dauNghiengFn` (mũ, phụ kiện trên đầu ở góc nghiêng).
- `tools/kiem_chibi25d_hq.js`: kiểm liên tục vận tốc chân lúc nhấc mũi, chạm gót và cổ chân không dưới đất.
- Kho cảnh `hq/kho-canh.js` (`KHO.*`): đám đông thời xưa, hội trường, phố tuyết, cửa ra, khiêng người, đồng hồ, bảng chữ, vé, túi tiền, lịch, kính lúp, mũ, bím tóc; tra ở `references/canh-vat-hq.md`, xem thử bằng `hq/xem_kho.js`.
- Bước soát đo dáng đi trên từng khung 30 fps (`hq/kiem-dang.js`): `TRUOT-CHAN-DO`, `KHOP-GIAT`, `VONG-LECH` và dòng số đo `dang di:`.
- Video khai `nguon` không còn bắt buộc có thoại; câu trong “ ” phải khai link ở `trich`. Trước đó cổng này đẩy tới chỗ tự viết lời cho người có thật.
- `nghe`: số máy nghe viết bằng chữ số được đổi ra chữ trước khi so, không còn bị tính là sai.
- `goi`: hashtag khai dạng danh sách không còn in kiểu Python; `metadata.md` có mục nguồn; bản đã sửa tay được giữ thành `metadata.cu.md`, chạy lại nhiều lần không bị đè.
- `dong_so.py`: dự án `hq` không nhạc ghi "khong co" thay vì "tu tao".

## [0.26.1] - 2026-12-30

Sửa nhân vật mất cánh tay và bàn tay cầm đồ, theo góp ý trên video mẫu.

- `hq/chars.js`: quay quá nửa góc (`|face| > .55`) không còn giấu cánh tay phía gần người xem ra sau thân; `armFront` có tác dụng ở mọi góc. Muốn khuất thì khai `st.behind`.
- Cánh tay giữ độ dài ở mọi tư thế: đích gần thì gập khuỷu, không co ngắn thành tay cụt. Khuỷu gập mạnh không còn nét vụn; vai tay giơ nối liền với áo; chỏm vai không đè lên cổ áo, khăn.
- Tay cầm vật chỉ vẽ một bàn tay (trước đây chồng bàn tay thường lên nắm tay), cả góc thẳng và góc nghiêng.
- `CAM_DO(ch, 'bung', {...})`: hai tay ôm đúng hai thành bát. `vaoThan`: đổi điểm trên màn hình sang tọa độ thân, để thìa vẽ từ trong nắm tay tới miệng.
- `vi-du/hq-gia-dinh`: khách ăn chè có bát, cụ đưa hai tay đón bát, thìa nằm trong nắm tay ở cảnh đút, cảnh ăn chung; Na chỉ đúng vào bát, ngồi đặt tay lên đùi; cảnh ăn chung lùi máy cho đủ ba người.

## [0.26.0] - 2026-12-30

Thư viện phương tiện đợt 3.

- `hq/xe.js`: xe đạp, xe máy, xích lô, xe trâu kéo, xe đẩy hàng, xuồng, ô tô, xe khách, xe tải, có người lái và người ngồi sau. `diXe` đi trọn đoạn, bánh và bàn đạp quay theo quãng đường.
- `hq/nghieng.js`: `st.cuoi` (ngồi hoặc đứng trên xe), `st.tayDen` (tay tới đúng điểm), `st.nua` (chèn khung xe giữa chân xa và chân gần).
- `canh.json`: `{"vat": "xe", "loai": ...}`. `danh_muc.js` vẽ được xe.
- `soat` không ghi người lái hai lần; bỏ qua người trên xe hậu cảnh (`nen`).
- `references/phuong-tien.md`. `vi-du/hq-gia-dinh` thêm người đạp xe và xe trâu ở hậu cảnh.
- `tools/kiem_chibi25d_hq.js` kiểm chân tới bàn đạp, tay tới ghi đông, bánh quay.
- Rà lại trước khi gộp: người lái ở tiền cảnh không còn bị `soat` báo nhầm `TAY-CHE-MAT`; bật ánh sáng không cắt mất người ngồi xa giữa xe (xe khách, xe tải, xe trâu); `canh.json` nhận `con`, `chu`, `gio`; `diXe` thêm tham số cỡ xe để bánh và chân không trượt khi đặt `s`; mái chèo xuồng theo tay người thấp.

## [0.25.0] - 2026-12-30

Thư viện con vật đợt 2.

- `hq/con-vat.js`: chó, chó con, mèo, heo, trâu, bò, gà trống, gà mái, gà con, vịt, vịt con ở góc nghiêng; đứng, đi, ngồi, nằm, cúi ăn; cảm xúc, kêu, vẫy đuôi, vỗ cánh. `diVat` đi trọn đoạn, chân chạm đất không trượt, kể cả khi con vật vẽ to nhỏ khác 1.
- `canh.json`: `{"vat": "con-vat", "loai": ...}`. `danh_muc.js` vẽ được con vật.
- `references/con-vat.md`: cách gọi, nguồn của dáng đi, số nào chọn theo mắt.
- `vi-du/hq-gia-dinh`: chó theo Na, gà mẹ và gà con ở sân, mèo nằm cạnh chõng, trâu gặm cỏ đầu làng; bỏ hàm `ga` vẽ riêng.
- `tools/kiem_chibi25d_hq.js` kiểm mọi con vật: nét vẽ, chân chạm đất, trượt chân, thứ tự đặt chân.
- Chưa có: thư viện phương tiện; con vật chưa có góc trước, chạy, bay.

## [0.24.0] - 2026-12-30

Dáng đi góc nghiêng (`view: 'side'`) theo số đo dáng đi người thật.

- `hq/nghieng.js`: vai và hông xoay ngược pha, đầu nhấp nhô ít hơn hông, khuỷu trễ sau vai và cổ tay trễ sau khuỷu, giới hạn góc khuỷu, cổ tay, vai. Chân vung tới rồi lùi nhẹ trước khi chạm đất.
- Thông số theo tuổi (nhịp, sải, thời gian chạm đất, nghiêng thân) và kiểu đi `st.dang`: `thuong`, `tha`, `voi`, `nang`. Người già bước ngắn hơn trước (0,9 thay cho 1,1 chiều cao hông), nên `buocNghieng` của `old` đổi.
- `diNghieng` (đi trọn đoạn, lấy đà và giảm tốc, dừng không kéo lê chân), `nhipDi`, `giayDi`.
- Gậy: mũi gậy đứng yên trên đất khi chống, trước đây trôi theo người. Váy: đầu gối không thò ra trước váy.
- `soat` thêm `TRUOT-CHAN` và `NHIP-DI`. `tools/kiem_chibi25d_hq.js` kiểm trượt chân, giật khớp, nối vòng, tầm khớp, trễ pha, xoay ngược, đầu êm cho mọi tuổi và kiểu đi.
- `vi-du/hq-gia-dinh`: các cảnh đi dùng `diNghieng`, quãng đường dài hơn cho đúng nhịp (trước đó mẹ và ông cụ đi dưới 70 bước/phút, như quay chậm).
- `references/nhan-vat-hq.md`: bảng thông số dáng đi kèm nguồn, ghi rõ số nào chọn theo mắt.

## [0.23.0] - 2026-12-30

Thư viện nhân vật đợt 1 cho chuyện gia đình, miền quê.

- `hq/nhan-vat.js`: `NGUOI` (12 mẫu người theo tuổi và giới, 13 bộ đồ, phụ kiện), kiểu tóc mới, `CAM_DO` (giỏ, gậy, quạt mo, quang gánh).
- `hq/danh_muc.js`: tấm xem nhân vật và tổ hợp đồ.
- `chars.js`: thêm móc nối cho thư viện (tóc, áo, quần, dép, mặt), `st.dui` (đùi khi ngồi) và `expr: 'oa'` (khóc òa).
- Tay và dáng đứng vẽ lại cho mọi nhân vật hq: tay thon liền khối với vai, khuỷu chỉ cong nhẹ khi buông; vai ngang hơn.
- Tỷ lệ mới cho mọi nhân vật hq: đầu nhỏ hơn, chân dài hơn, thân thon hơn. Video cũ dựng lại sẽ khác dáng và đầu nằm cao hơn: cảnh đặt đạo cụ theo toạ độ cứng cần xem lại.
- `hq/nghieng.js`: góc nghiêng `view: 'side'` cho đứng và đi bộ (gập gối, chạm gót, nhấc mũi, nhấp nhô), cầm đồ và gánh. `soat` không tính tay đánh khi đi nghiêng là tay giật.
- Sau góp ý trên video: mặt nghiêng trẻ em vẽ riêng (trán tròn, mũi hạt, cằm ngắn, mắt to, mái, đuôi tóc buộc bên), sửa dáng tay kiểu chim cánh cụt, cảnh níu áo và bưng bát trong `vi-du/hq-gia-dinh`.
- `references/nhan-vat-hq.md`, ví dụ `vi-du/hq-gia-dinh`.
- `soat` thêm cảnh báo `TAY-CUT`. Biến của thư viện đặt tên dài (`BO_DO`, `PHU_KIEN`, `NGUOI_MAU`, `NGUOI_NU`) vì tên ngắn trùng với file cảnh (`vi-du/hq-tran` không dựng được); `tools/kiem_chibi25d_hq.js` kiểm tên trùng với mọi `vi-du/*/v*.js`.
- Góc nghiêng vẽ đủ mọi bộ đồ và phụ kiện của thư viện (khăn rằn đầu, khăn mỏ quạ, khăn vấn, nón bảo hiểm, nơ, khăn quàng, tạp dề, ủng, váy liền, áo mưa, tứ thân trước đó mất mà không báo), tóc `bob long pony bun granny`, mũ `hood pot`, nước mắt, và nghe theo `st.blink`. Dép khai sau thắng dép khai trước, như góc thẳng.
- `tayToi` dùng chung gốc vai với `drawBody` (bản nháp lệch theo vai cũ nên tay không tới đúng đồ vật); tóc `xoaDai` lệch theo đầu khi quay mặt.
- `vi-du/hq-mau`, `vi-du/hq-mau-canh`: hạ người ở hai cảnh lau ghế để khăn chạm mặt ghế theo tỷ lệ mới.
- `tools/kiem_chibi25d_hq.js`: kiểm góc nghiêng có vẽ từng bộ đồ, phụ kiện, và `tayToi` tới đúng điểm.
- Chưa có: thư viện con vật, phương tiện.

## [0.22.0] - 2026-12-29

Sửa lỗi người dùng chỉ ra trên một video đã giao: dáng tay, bàn tay, tia sáng.

- `anhSang` không còn tự vẽ tia (`nang`, `trong-nha`): muốn có thì khai `tia: {}`. `tiaNang` làm mờ mép.
- Bàn tay vẽ lại: găng tròn, ngón cái nhỏ ôm sát, `point` có ngón trỏ dài và ngón gập, `open` bốn ngón ngắn.
- Tay hạ thấp gần hết tầm tự thẳng, không chìa khuỷu.
- Bàn tay đưa vào vùng mặt không còn bị đầu che khi không khai `armFront` (trừ `view: 'back'` và tay phía xa khi quay đầu nhiều).
- Thêm `tayCham` (tay thò từ ngoài khung vào chạm, chỉ).

## [0.21.0] - 2026-12-28

- `TR.ngua`, `TR.hangKy`: ngựa đứng, đi, phi, chồm, ngã, kèm kỵ sĩ (cầm giáo, gươm, cung).
- `TR.voi`: voi đứng, đi, xông, rống, có quản tượng, bành, lọng và lính trên lưng. `linh` thêm kiểu `cuoi`, vũ khí `moc`.
- Ngựa ngã (`kieu: 'nga'`): `k` = 1 thì ngựa nằm sấp, kỵ sĩ văng khỏi yên, rơi vũ khí và nằm trên mặt đất.
- Tiếng `ngua_hi`, `voi_rong`, `vo_ngua`; `vi-du/hq-tran` có thêm kỵ binh và voi.
- Ngựa, voi chưa đối chiếu ảnh tham khảo (Commons, Openverse trả 429 lúc làm).

## [0.20.0] - 2026-12-28

Tách phần dựng cảnh chiến từ video lịch sử ở 0.19.0 thành bộ dùng lại được.

- `hq/tran.js` (gọi `TR.*`): lính theo phe (khai thêm được, mỗi người một khác), hàng quân, giáp lá cà có tiến triển, tướng giáp trụ viền cùng kiểu lính, thành lũy có cổng vỡ, trống, cung tên, lửa nhiều lớp; thuyền, cọc, triều rút, mặt cắt sông, bản đồ.
- Tiếng trận trong `mix.py`: `trong_tran`, `tu_va`, `ho_reo`, `guom`, `loat_ten`, `go_gay`, `va_manh`, `nuoc_lon`, `lua`.
- `references/tran-danh.md`, `vi-du/hq-tran`; `hq.py api TR. tran.js`.
- Chưa có: ngựa, voi. Kiểu giáp, mũ là hình vẽ chung, không phải phục dựng theo thời.

## [0.19.0] - 2026-12-28

Lấy từ một video lịch sử 101 giây có các đoạn đánh không lời (bộ `hq` chỉ nhận 60 giây nên phiên đó tự viết `scenes.json` và chèn khoảng lặng vào file giọng).

- `kb.json` `"muc_tieu"` (60 đến 120 giây): cổng kịch bản tính khoảng tiếng theo số giây có lời, `cot.lat` theo số cảnh. Không khai thì như cũ.
- `kb.json` `"lang"` (giây không lời sau lời từng cảnh, tối đa 8).
- `hq.md`, `hq-them.md`: tra tư liệu trang phục lịch sử và xin phép trang bị chặn trước khi vẽ.
- `tools/kiem_hq_kich_ban.py`: kiểm hai trường mới, chạy khi đóng gói.

## [0.18.0] - 2026-12-27

Giảm số lượt gọi và phần phải đọc khi làm video bằng bộ `hq`, lấy từ bản ghi một lô 2 video (139 lượt, ước tính 8,69 USD): phiên tự viết script chép lời, chọn bản đọc, ghép khung liên tiếp và `grep` mã để tra hàm.

- `hq.py nghe v1.. [--sua]`: chép lại lời đọc từng cảnh, in tiếng nghe lệch, mất, thừa (đọc lặp cũng trừ điểm); `--sua` đọc lại cảnh yếu và chỉ thay khi bản mới rõ hơn. Cài: `setup.sh --nghe` (thêm `scripts/lay_whisper.py`, `assets/whisper-models.json`).
- `hq.py duyet v1..` (xem + soát hình); `xem` báo `GOC-LAP` khi nhiều góc trùng khung hình.
- `hq.py cham kb.json` (gói cho người chấm, không cần render), `bia v1..`, `api <tên>` (chữ ký hàm, `api tieng`).
- `references/hq.md` còn 24,6 KB (từ 30,3 KB); phần ít dùng sang `references/hq-them.md`.

## [0.17.0] - 2026-12-27

Năm cách làm lấy ý từ engine game, viết bằng JS trong bộ `hq` (không dùng Godot). Chỉ chạy khi gọi tới:

- `DT.loXo`, `"lo_xo"`: tóc và đầu trễ, nảy theo thân.
- `DT.cong`, `DT.chuoi`: cộng động tác và chuyển mượt giữa hai động tác.
- `denDiem`, `vatChe`, `denVien`: đèn điểm và vật che sáng cho cảnh tối.
- `veHat`: hệ hạt dùng chung (bụi, lá, giấy vụn, tia lửa).
- `camTre`, `"may": {"tre": true}`: máy bám mượt, có vùng chết.

## [0.16.0] - 2026-12-27

Ánh sáng kiểu engine 3D trong bộ `hq` (`hq/anh-sang.js`):

- Khai `anhSang` cho góc quay (`nang`, `chieu`, `trong-nha`, `dem`, `mua`) hoặc `"anh_sang": "tu-dong"` trong `vN.canh.json`: nhân vật và đồ vật nổi khối, đầu đổ bóng lên thân, viền sáng, bóng đổ dài theo hướng nắng, nền xa nhòe và ngả màu sương, đất có vân, sỏi, cỏ, thêm tia nắng, lóa, chỉnh màu.
- `"anh_sang": null` ở một góc tắt được ánh sáng chung; `tia` ghi đè được một phần ở mọi kiểu (kiểu không có sẵn tia thì tia đến từ phía nguồn sáng). Sàn `xuong-bia`, `phong` có vân trong nhà, không mọc cỏ.
- `vatSang` đặt đồ vật có khối và bóng; `dat` nhận thêm `{kind, rai}`; `cayDua` sáng và nhiều lớp lá hơn khi có ánh sáng.
- Không khai `anhSang` thì hình không đổi: 8 mốc của mỗi mẫu `hq-mau`, `hq-dien` bản cũ ra JPEG trùng từng byte.
- Bước vẽ hình của `hq-mau` (56 giây, máy 4 nhân, đo một lần mỗi bản): không ánh sáng 106 giây, có ánh sáng 195 giây khi dựng 2 đoạn song song, 157 giây khi dựng 3 đoạn. `HQ_LUONG` mặc định thành 3 trên máy từ 4 nhân.
- `references/so-sanh-engine.md`: số đo Blender EEVEE, Cycles, three.js, Godot trên máy không GPU và lý do không chuyển engine.

## [0.15.0] - 2026-12-27

Xoay đầu 2.5D trong bộ `hq` (`hq/chars.js`):

- `face` xoay cả đầu, không chỉ trượt mặt sang bên: mắt, mày, mũi, miệng, má, râu, kính, nước mắt và mái tóc nằm trên một khối cầu ảo rồi chiếu ra 2D (`khoiDau`). Mắt bên khuất hẹp lại, viền thái dương lõm, má phình, tai gần hiện rõ, tóc sau tai và bím tóc bên gần nằm trước đầu. `face` ±1 là góc 3/4.
- `nod` ngẩng, cúi cả mặt và mái tóc, mũ sụp theo; trước đây chỉ dời mắt, mũi, miệng. Cúi sâu (`nod` 1) thì nón lá, mũ bảo hiểm, mũ lưỡi trai kéo vành xuống mà vẫn che kín chỏm tóc.
- Đủ mọi `hairStyle` và `hat`. Nhìn thẳng (`face` 0, `nod` 0) giữ nguyên hình cũ, trừ vân tóc búi được cắt gọn trong mái tóc.
- Tóc `pony`: quay phải thì đuôi tóc vòng ra sau đầu sang trái.
- Dự án cũ render lại sẽ thấy mặt quay nhiều hơn ở cùng giá trị `face`. `headFn` tự viết không đổi cách gọi.

## [0.14.0] - 2026-12-27

Bộ `hq`, thử nghiệm:

- Engine khai báo cảnh `hq/dao-dien.js` và thư viện `hq/thu-vien.js`: viết `vN.canh.json` thay cho `vN.js` (`references/dao-dien.md`). Dự án chỉ có `vN.js` chạy như cũ.
- Mẫu `vi-du/hq-mau-canh/` dựng lại `vi-du/hq-mau`: SSIM 0,9964 so với bản gốc; `xuat` 166 giây so với 157 giây (máy 2 nhân, mỗi bản đo một lần). Phần cảnh khai báo nhỏ hơn mã cũ khoảng 12% tính theo byte.
- Lớp viết theo ý định `dien` (`hq/dien.js`): đứng, nói, đi, chạy, ngồi, nhảy, ném, rượt, ôm, giơ tay, khoanh tay; máy quay toàn, vừa, cận, theo. Thêm đồ vật `dep`, `mam`, vật cầm `om-dep`. Mẫu `vi-du/hq-dien/`.
- Thư viện cảnh châu Âu thế kỷ 19: London, xưởng bia, phòng họp, ngoại ô; máy bơm, xe chở chai, bản đồ ca bệnh, cốc, ly.
- Soát hình trước khi xuất (`hq.py soat`, `hq/soat.js`): che mặt, mặt ngoài khung, chữ đè mặt, tay, đứng yên. `giao` tự chạy.
- Tay nhân vật: cử chỉ khi nói giữ yên rồi hạ (không bám nhịp miệng), nhịp bước chậm lại, biên độ vung tay nhỏ hơn, giơ tay theo cung quanh vai, khuỷu chuyển liên tục. Soát thêm `TAY-GIAT`, `TAY-NHAY`; `TAY-GIAT` làm `xuat` dừng với dự án `vN.canh.json`.
- Dáng đi: chân chạm đất đứng yên khi thân đi qua (hết cảm giác đi lùi), đi chạm đất 60% chu kỳ, chạy 35%; tay ngược chân cùng bên; sải bước theo chiều dài chân và tốc độ. `chay` chậm dưới 250 đơn vị mỗi giây thì thành đi bộ. Thay đổi về tay áp dụng cả cho dự án `vN.js`.

## [0.13.1] - 2026-12-26

Sửa bộ `hq`:

- Phụ đề không còn sáng hai tiếng cùng lúc: tiếng cũ tắt đúng lúc tiếng sau bật.
- `actor` trả đúng vị trí `hands`, `head` khi người nghiêng, xoay, nén (`lean`, `rot`, `squash`, nghiêng khi chạy) và khi `flip`; trước đây vật vẽ theo `hands` rời khỏi tay.
- Thêm `hq.py loi v1` (quét khung ném lỗi, cả ảnh bìa) và `hq.py ram v1 t0,t1`; `xuat`, `giao` tự quét trước khi render. Quét theo đoạn 8 giây, mỗi đoạn mở trình duyệt mới, để không dồn RAM ở video nặng. Trước đây tài liệu bảo gọi thẳng `node render.js`, không chạy được khi chưa nạp môi trường studio.
- Sai tên tiếng nền (`amb`) thì cảnh báo kèm danh sách tên có sẵn, không còn dừng với `KeyError`.

## [0.13.0] - 2026-12-26

Bộ `hq`:

- Trộn âm: nhạc một mức cố định, thấp hơn giọng 19 dB; bỏ giảm nhạc theo lời, bỏ khoảng nín (kể cả trong `nhac.py`); tiếng động, tiếng nền cũng giữ một mức. Âm lượng cuối: một hệ số và limiter thay cho `chuan_am.sh`.
- Mặc định **không nhạc nền**. Bước chọn nhạc mới (`nhac.md`): tìm hiểu thể loại, chọn trong kho rồi mới chèn; `kb.json` `"nhac"` là tên bài, `"tu-tao"` hoặc `"khong"`.
- Kho 18 bài Kevin MacLeod (CC BY 4.0, ghim sha256 trong `hq/nhac-nen.json`, bài nào dùng mới tải), tự ghi công vào `metadata.md`, `credits.md`. Mới có Sneaky Snitch được người dùng nghe duyệt.
- `hq.py thu-nhac v1 "Tên bài,khong"`: bản nghe thử 25 giây để so sánh.
- Hiệu ứng băng và nhịp tim trong `fx.js`; cú nhảy theo cung cho con vật, đồ vật (`DT.cung`, `veNhay`, `vuongMien`).
- Sửa: `DT.reo` làm sập dựng hình (biểu cảm `grin` không có); tay nhảy vị trí trong một khung ở `DT.nhay/giatMinh/nga/reo`; `DT.cung` nhảy thẳng đứng bị nghiêng rồi lật; `nutBang` đổi hình khi nứt dài ra; `zoomXuyen` không phủ kín vòng tròn; vật bám tay lệch khi `actor` co giãn (`sx`, `sy`).

## [0.12.0] - 2026-12-26

### Thêm
- `hq/nhac.py`, `hq/nhac-cu.json`: nhạc nền chơi bằng mẫu nhạc cụ thu âm VSCO 2 CE (CC0, ghim commit và sha256), đi theo cốt truyện (`moc.lat`, `moc.dap` trong `audio()`), thêm tiếng `riser`, `impact`, `lung_linh`, `gay_day`. Chưa tải mẫu thì quay về nhạc sóng sin và cảnh báo.
- `hq/fx.js` (`zoomXuyen`, `boTung`, `lanMau`, `rung`, `songXung`, `vetToc`), `hq/dong-tac.js` (`DT.dung/nhay/giatMinh/nga/reo/chi/di`), `hq/canh-vat.js` (`BANG`, `boiCanh`). `actor` nhận `sx`, `sy`.
- `references/hq.md`: cốt truyện, nhạc theo cốt, cảnh "ồ".

### Đổi
- `kich-ban` bắt buộc `"cot": {"mat","hoi","lat","dap"}` và câu mở không quá 11 tiếng. Dự án cũ: `"cot": false`.

### Sửa
- `hq/chars.js`: bàn tay vẽ một khối, tay cầm vật có viền liền; chân không cong thành vòng khi khuỵu gối nhìn thẳng.
- `hq/render.js`: thêm `--disable-accelerated-2d-canvas` để dựng khung nhanh hơn trên máy không GPU.

## [0.11.0] - 2026-12-26

### Thêm
- `references/hq.md`: bước tìm mẫu cho vật có thật (trang phục, con vật, đồ vật, bối cảnh, chuyển động) trước khi viết `vN.js`, ghi `mau.md` (link, đã nhìn ảnh hay chưa, đặc điểm phải có, lỗi dễ vẽ sai) rồi đối chiếu khi xem hình.

## [0.10.2] - 2026-12-26

### Đổi
- Bộ `canvas` (`-preset slow`) và `hq` (`-preset fast`) mã hóa bản cuối bằng x264 `veryfast`, giữ nguyên `-crf`. Đo trên máy 4 nhân, không GPU: `canvas` video mẫu `canvas-ai-go-cua` từ 93 đến 104 giây còn 56 đến 59 giây, PSNR so với bản không nén mất dữ liệu 51,1 xuống 49,4 dB; `hq` video mẫu `hq-mau` (chỉ bước vẽ và mã hóa hình) từ 87 đến 89 giây còn 72 đến 74 giây, 46,1 xuống 45,1 dB. Tệp nhỏ hơn một chút. Chưa đo trên máy 2 nhân.

## [0.10.1] - 2026-12-26

### Sửa
- `hq`: tiêu đề đủ cỡ từ khung đầu (trước phóng từ 55% trong khoảng 0,3 giây); bật nảy như cũ bằng `titlePop: true`. `title` rỗng thì không còn vẽ dải tối.
- `hq` `goi`: tiêu đề trong `metadata.md` không còn dấu `|`; thêm dòng chữ trên ảnh bìa và nhắc nhãn AI. `kb.json` thêm tùy chọn `tieu_de_dang`, `chu_bia`.

### Thêm
- `references/hq.md`: sáu mục soát về nền lặp, góc tĩnh, rượt đuổi, đoạn kết, đồ nền nhỏ, vùng giao diện TikTok.

## [0.10.0] - 2026-12-26

### Thêm
- `veTay`: thư viện 10 dáng bàn tay cận cảnh (bản tạm, chưa chốt) từ hình Noto Emoji (Apache 2.0), đổi màu theo da nhân vật, không tự ghép ngón bằng tọa độ.
- `hq.py thu-giong` / `chon-giong`: đọc nhiều bản cho câu khó nghe, chép lại bằng Whisper nếu máy có sẵn, ghép bản rõ nhất. Mỗi lần VieNeu đọc ra một bản khác nhau. Bản đã chọn giữ nguyên khi chạy lại `giong`, trừ khi đổi lời, giọng hay tốc độ.
- `kb.json` thêm `duoi` (0 đến 3 giây): giữ hình sau lời cuối cho cú chốt không lời, `giong` chạy lại không mất.
- `props.js`: `ngonTay` (ngón, cẳng tay thon), `xuong2`, `boTruon` (bò trườn khuỷu, gối không trượt), `chanBuoc` (cận cảnh đôi chân bước qua vật).
- `references/hq.md`: mục soát trước khi giao (cận cảnh tay, manh mối, hành động, vùng HUD).

### Đổi
- `goi` mã hóa lại tệp giao lớn hơn 60 MB (hạt mưa làm bản crf 16 rất nặng: video 58 giây khoảng 230 MB, còn 46 MB, SSIM 0,96). Bản nén phải qua `check_output.py`, không đạt thì giữ tệp gốc.

## [0.9.0] - 2026-12-25

### Đổi
- Bộ `hq/` là mặc định cho video mới; luồng SVG + HyperFrames chỉ còn cho dự án cũ, hình phẳng, nhiều giọng, series, video dài.
- Tiêu đề `hq` mờ từ giây 1,7 và tắt hẳn ở giây 2 (trước là 3).
- `kb.json` phải có `hu_cau: true` hoặc `nguon` (link, không Wikipedia). `kb.json` cũ thiếu cả hai sẽ bị báo `THIEU-NGUON`, kể cả khi chỉ chạy `goi`.
- Viết lại mẫu `vi-du/hq-mau/v1.js`: 15 góc, bốn bối cảnh, mở đầu có hành động. `dong` đo trung vị chuyển động 1,04 lên 3,5 và không còn đoạn đứng yên quá 1,8 giây.
- Mẫu `con-cho-cap-vi`: `cum_y` 0.3, phụ đề không còn che mặt.

### Sửa
- Chống trùng ý của `hq` bỏ lọt tiêu đề hai dòng (còn dấu `|`).
- `hq` không chặn mở đầu "Ở thị trấn này".
- `giao` kiểm `nguon`, `hu_cau` trước khi render: video thiếu bị bỏ qua, các video còn lại vẫn xuất và đóng gói (không thì render xong cả lô mới báo lỗi và không giao video nào).
- Mẫu `hq-mau`: ghế, khăn, búa vẽ theo bàn tay (`or`, `cam`), không còn rời tay ở cảnh lau ghế, ôm ghế chạy mưa, đóng ghế.

### Thêm
- Bài học của lô nền shader trong `references/hq.md`; ca kiểm cổng kịch bản trong `tools/kiem_chibi25d_hq.js`.

## [0.8.0] - 2026-12-25

### Thêm (bộ `hq/`)
- Tay cầm vật, chỉ bật khi `vN.js` khai: `nam` thêm ngón quấn quanh hoặc bàn tay ngửa đỡ vật vẽ bằng `ol`/`or`; `cam` vẽ theo lớp lòng bàn tay, vật, ngón tay (ôm sổ, hai tay cầm cán).
- `tayToi()` đổi một điểm trên thân sang `hl`/`hr`.

- Nền shader `gl.js` (trời mây, mặt nước, mặt đất, biển mây, vũ trụ, hành tinh), Trái Đất `trai-dat.js`, hiệu ứng `them.js`.
- Máy quay `cz`, `layer` nhận `co`, `a`; `tailFn`, `headFn`; thêm tiếng `space` và 9 `sfx`.
- `kb.json` nhận `speed`, `nghi`, `hien_thi`.

### Đổi
- Video dựng theo đoạn khoảng 8 giây, mỗi đoạn một trình duyệt; `HQ_DOAN` dựng lại riêng đoạn; `HQ_LUONG` mặc định 2 (trước là 4 đoạn song song); `vN/part*.mp4` được giữ lại.
- `render.js` thêm chế độ `loi`, `ram`.
- Phụ đề: `subY` mặc định 1470 (trước 1520), dòng hơi quá bề ngang thì thu chữ.
- `dong` ghi phần nháp ra `nhap*.mp4` và tự xóa, không đè `part*.mp4`; đoạn lỗi giữa chừng đóng hẳn ffmpeg và trình duyệt cũ trước khi dựng lại.
- Cỏ `co()`, bóng tóc mái, miệng khi có ria được vẽ lại, nên hình dự án cũ khác 0.7.4 ở các chỗ này.

## [0.7.4] - 2026-12-25

### Sửa (bộ `hq/`)
- Tay nhân vật hết cong như ống và rời vai: hai đoạn thẳng thuôn dần, bo tròn ở khuỷu; đích gần thì co đoạn tay hoặc đưa bàn tay ra xa hơn; khuỷu chuyển hướng liên tục; viền tay bắt đầu dưới vai nên liền với thân.
- Dáng buông tay hết gù: tay duỗi gần thẳng, bàn tay ngang hông ở mọi lứa tuổi (trước dài theo tay, em bé chạm gần gối), vai cao và rộng hơn chút, đầu nhấc 8 px để lộ cổ. Áp dụng cho cả đứng, đi, ngồi, quay lưng.
- Chống hông, chắp tay trước ngực: bàn tay tới đúng chỗ, khuỷu gập ra ngoài.
- `Q`/`QE`: tiếng xuất hiện nhiều lần trong cảnh mà không ghi lần thì báo lỗi. Trước đây lấy chỗ đầu tiên không phân biệt hoa thường, `Q(2,'Ba')` bắt nhầm "thứ ba" nên bảng luật sáng ô 3 khi đang đọc luật 1 và ô 2 không bao giờ sáng.
- Dự án cũ mở lại bị báo lỗi này thì thêm số lần vào lời gọi được nêu.

### Thêm
- `tools/kiem_chibi25d_hq.js` kiểm các lỗi trên, chạy cùng `tools/package_chibi25d.sh`.

## [0.7.3] - 2026-12-25

### Sửa
- `chay.py`: `kiem-dung` dừng khi `hyperframes check` không chạy hết, `chup` dừng khi `hyperframes snapshot` lỗi hoặc không ra ảnh. Trước đây HyperFrames sập (giả lập mã 7) vẫn báo "khong co loi nghiem trong" và "Anh chup 1 moc". Lỗi overlap, tương phản đã biết vẫn cho qua như cũ.
- `check_output.py`: file không giải mã được đến hết là lỗi (trước đây file cắt còn 60% vẫn ĐẠT).
- `package.py` không giao khi bản cuối cũ hơn `build/portrait`, khi báo cáo `qa/bo-cuc-*.json` không đọc được (hai trường hợp này bỏ qua được bằng `--bo-qua-kiem`), và khi `scenes.json` lệch `khoa-kich-ban.json` (không bỏ qua được).
- `nhac_nen.py`: bản có nhạc giữ giờ của bản render. Trước đây ghép lại nhạc sau khi sửa cảnh làm bản cuối trông mới hơn cảnh, nên `render.sh` bỏ qua lần render cần thiết.

### Đã thử
- Mẫu `con-cho-cap-vi` 57 giây từ zip, máy 4 nhân: `chay.py` chạy trọn `kiem` đến `goi`, `check_output.py` ĐẠT (-14,2 LUFS). Lần chạy này dùng lại bản giọng đã có; một lần đọc mới ra nhịp khác làm nhân vật bị cắt ở giây 12,84 và `kiem_bo_cuc.py` chặn đúng.
- Các ca giả lập HyperFrames sập, không ra ảnh, video cắt, bản cuối cũ, lệch khóa: nằm trong `tools/smoke_test.sh`.

## [0.7.2] - 2026-12-25

### Đổi
- Thay cho skill `chibi2dnew` (đã gỡ khỏi repo). `SKILL.md` mô tả cả hình 2.5D và hình phẳng; `references/canh-js.md` thêm mục "Hình phẳng (và dự án chibi2dnew cũ)". Không đổi cách chạy.

### Đã kiểm
- Mẫu `phu-de-roi-dau` của `chibi2dnew` 0.4.1, giữ nguyên `canh.js`, chạy trọn `kiem` đến `goi` với `CHIBI25D_KHOI=0` trên máy 4 nhân: `XONG 0`, `check_output.py` ĐẠT (-14,2 LUFS, 61,1 giây), nhân vật phẳng, không mất hình.

## [0.7.1] - 2026-12-24

### Sửa
- `hq/render.js`: ffmpeg của một phần bị lỗi thì dừng với mã 1. Trước đây lệnh vẫn báo xong: giả lập một trong bốn phần lỗi, video còn 200/240 khung mà mã thoát là 0. Sau khi nối còn đếm lại số khung.
- `hq/render.js`: xuất màu bt709 như hai bộ dựng canvas và an-du-3d (trước là bt470bg, trình phát bỏ qua nhãn sẽ lệch màu).
- `hq/hq.py`: bỏ `-shortest` khi ghép tiếng; `xuat` và `giao` chạy `check_output.py`, video không đạt thì không gói.
- `hq/mix.py`: dừng khi âm thanh có NaN, Inf hoặc câm.
- `check_output.py`: đo riêng luồng hình. Trước đây hình thiếu khung mà tiếng còn đủ thì thời lượng tệp vẫn đúng nên không bị phát hiện; nay hình lệch timeline quá 0,5 giây là lỗi. Lệch quá 2 khung, hoặc tiếng và hình lệch nhau quá 0,15 giây, là cảnh báo.

### Đã thử
- Mẫu `vi-du/hq-mau` 56 giây trên máy 4 nhân: `kich-ban`, `giong`, `giao` chạy trọn, `check_output.py` ĐẠT, đủ 1681 khung, -14,2 LUFS.
- Giả lập ffmpeg thoát mã 1 ở cuối, chết ngay từ đầu, thiếu khung mà mã 0, lời câm, lời có NaN: cả năm đều dừng với mã 1.

## [0.7.0] - 2026-12-24

### Thêm
- Bộ dựng "chất lượng cao" dùng lại được: `hq/` (máy quay phối cảnh, nhân vật, đạo cụ, đồ giải thích kiến thức, âm thanh, `hq.py`), `references/hq.md` (API và ngân sách mỗi lô), mẫu `vi-du/hq-mau/`. Trước đó mỗi lô tự viết hoặc chép thư viện riêng ngoài skill.
- `hq.py xem vN` không cần mốc giây (mỗi góc một khung), `xem-lo` (một tấm cho cả lô), `giao kb.json` (xuất mọi video rồi gói, một lệnh).

### Sửa
- SKILL.md: đường "chất lượng cao" chỉ cần `references/hq.md`; ghi số đo về agent phụ trong "Tiết kiệm chi phí".
- Rà trước khi phát hành: lệnh `giao` trong `references/hq.md` truyền được `H` vào shell con và chờ hết lô dù có video lỗi; `xem` in lỗi JS ngay thay vì đợi 120 giây rồi giấu; mũ `cap`, `helmet` có màu mặc định (`hatCol`); vị trí `head` trả về đúng khi ngồi có `seat` hoặc `crouch`; thư mục làm việc có khoảng trắng.

### Đã kiểm
- Máy 4 nhân, mẫu `vi-du/hq-mau`: `kich-ban`, `giong` (25 giây), `xem`, `xem-lo`, `dong`, `giao` (116 giây); `check_output.py` ĐẠT (-14,1 LUFS, 54,8 giây).
- Bản cài mới bằng `scripts/setup.sh` (thư mục studio trống), thư mục làm việc có khoảng trắng: chạy trọn tới `giao`; mọi hàm, kiểu nhân vật và tiếng nêu trong `references/hq.md` gọi được.
- Chưa đo: chi phí token của một lô thật dùng bản này; chất lượng hình của lô làm theo ngân sách mới chưa được người dùng chấm.

## [0.6.0] - 2026-12-24

### Thêm
- Bộ dựng canvas tùy chọn: `canvas/` (engine, `render.js`, `sfx.py`, `chay.py`, `setup.sh` ghim playwright 1.63.0 và @fontsource/baloo-2 5.3.1), `references/canvas.md`, mẫu `vi-du/canvas-ai-go-cua/`.

### Sửa
- `kiem_video.py --tai`: mốc nằm ngoài video (hay gặp khi soát nhiều video dài ngắn khác nhau) thì cảnh báo và bỏ qua, trước đó lệnh dừng giữa chừng.

### Đã kiểm
- Máy 4 nhân: `canvas/setup.sh`, mẫu chạy `canvas/chay.py` từ `tts` đến `goi`, `check_output.py` ĐẠT (-14,2 LUFS, 60,43 giây); `--tu video` mất 131 giây (đo một lần).
- Chưa thử: máy không có sẵn Chromium của playwright hay Chrome.

## [0.5.0] - 2026-12-24

### Thêm
- `chay.py --moc 12.3,14`: bước `chup` chỉ chụp các giây đã cho, dùng ở vòng sửa.
- `kiem_video.py --tai 12.3,41`: một ảnh, mỗi hàng 6 khung liên tiếp tại mốc đã cho.
- `references/canh-js.md` (cách viết `canh.js`, bảng hàm `K`) để không phải đọc mã nguồn; `references/render.md`.
- SKILL.md: mục "Soát hình một lượt"; "Tiết kiệm chi phí" thêm quy tắc giữ ngữ cảnh nhỏ (không in mã nguồn, xong từng dự án, chia phiên khi lô lớn).

### Sửa
- `render.sh`: máy từ 4 nhân chạy 2 worker (`HF_WORKERS` để ép số khác).
- SKILL.md gọn lại (23,7 KB còn khoảng 18 KB): phần hình 2.5D, `canh.js`, chi tiết render chuyển sang `references/`.

### Đã kiểm
- Video mẫu `vi-du/phu-de-roi-dau`, máy 4 nhân: `kiem` đến `chup`, `--moc 5,12.5`, `render` đến `goi` (322 giây, 1 worker), `check_output.py` ĐẠT (-14,1 LUFS), `kiem_video.py --tai 10,30`; `render.sh` 2 worker chạy lại video mẫu.
- Chưa đo: mức giảm token thực tế của một phiên dùng bản này.

## [0.4.1] - 2026-12-23

### Sửa
- SKILL.md bước 8: render chạy nền bằng `setsid` và chờ bằng `cho.py` (bản cũ ghi không chạy nền, không làm được với video dài).

### Thêm
- SKILL.md: soát tư thế tay và vật cầm trên cả video trước khi render cuối; số đo RAM khi render (không cần tự chia đoạn); lệnh nén file giao.

### Đã kiểm
- Video mẫu `vi-du/phu-de-roi-dau`: `kiem` đến `chup`, rồi `render` đến `goi` bằng đúng lệnh chạy nền mới: `XONG 0`, `check_output.py` ĐẠT (-14,1 LUFS), render 596 giây (máy 2 nhân, đo một lần; chậm hơn số 413 giây đo trước).
- Chạy lại trọn video mẫu trên máy 4 nhân, 15 GB: `XONG 0`, `check_output.py` ĐẠT (-14,2 LUFS), render 274 giây (đo một lần); `--start`/`--end` chạy được trên máy này.

## [0.4.0] - 2026-12-23

### Thêm
- `scripts/kiem_video.py`: kiểm MP4 sau render (mốc chớp hình, một tấm lưới khung).
- `scripts/cho.py`: chờ việc chạy nền trong một lượt gọi, dừng ngay khi việc báo `[LOI]`.
- `scenes.json` `hien_thi`: phụ đề (cụm ngắn và dòng đầy đủ) và srt hiện chữ đúng thay cho cách đọc TTS; chữ hiện được phép nhiều từ ("100 triệu"), cụm bị ngắt giữa hai dòng vẫn được thay.
- `DU_AN/tools/art.py`: đồ vẽ riêng của từng video.
- Ảnh bìa: `chu_the`, `cao` để đặt nhân vật dưới khối chữ.
- SKILL.md mục "Tiết kiệm chi phí".

### Sửa
- Kiểm bố cục chỉ báo mốc đầu của mỗi lỗi: nay ghi thêm các mốc khác.
- Phụ đề cụm ngắn có thể hiện hai cụm chồng nhau.
- `credits.md` tách `meta.nguon` dạng chuỗi thành từng ký tự.
- "Lỗi đã gặp" chuyển sang `references/loi-da-gap.md` cho SKILL.md ngắn lại.

### Đã kiểm
- Video mẫu `vi-du/phu-de-roi-dau` chạy `kiem` đến `goi` qua `hang_doi.py`: `hyperframes check` không có lỗi ngoài 6 `content_overlap` của chữ vẽ trong cảnh mẫu (bản 0.3.0 cũng có, `chay.py` bỏ qua loại này), `check_output.py` ĐẠT (-14,1 LUFS), video 59,8 giây; giai đoạn 1 mất 118 giây, giai đoạn 2 mất 392 giây (máy 2 nhân, đo một lần). Chạy lại sau khi sửa `hien_thi` trên máy 4 nhân: ĐẠT, 134 và 297 giây. Có thử `hien_thi`, `art.py`, `chu_the`.
- `kiem_video.py`: báo đúng một khung trắng chèn thử; không báo mốc nào trên 6 video đã giao và video mẫu.
- Chưa đo token tiết kiệm được.

## [0.3.0] - 2026-12-22

### Sửa
- `anh_bia.py`: ẩn lớp phủ đêm của cảnh (`rect #0a1633`, class `lop-toi`) khi chụp; trước đó bìa lấy từ cảnh đêm bị tối xám. `--giu-toi` để giữ.
- `anh_bia.py`: `--vi-tri tu` thành mặc định, đo vùng đầu nhân vật để chọn chỗ đặt và cỡ chữ; `--phong` tự canh giữa và giảm khi đầu bị cắt ở mép trên, trái, phải (cả `--thu`); lớp chuyển sắc đen không làm tối đầu nhân vật; cảnh báo khi chữ che trên 10% vùng đầu hoặc đầu bị cắt trên 5%.

### Đã kiểm
- Chạy lại bước `bia` trên 3 tập "Tờ Luật Ba Đêm" bằng `hyperframes snapshot`, xem ảnh ra. Không render lại video: chỉ đổi công cụ bìa.

## [0.2.0] - 2026-12-21

### Thêm
- `references/series-nhieu-tap.md`: quy trình làm series nhiều tập (kịch bản cả series duyệt một lần, sao chép vai và khuôn `canh.js` giữa các tập, bố cục đám đông, giao tập).
- `kho_ve.py`: đồ vật của series "Tờ Luật Ba Đêm": `to_luat`, `xe_xoi`, `xe_om`, `cau`, `ga`, `thung`, `bun`, `bao_cat`, `de`, `lo`, `nuoc`, `la`.
- Mục "Lỗi đã gặp" trong `SKILL.md`: hộp bao nhân vật, tốc độ vai trẻ em, lưu kịch bản đã duyệt.

### Sửa
- `anh_bia.py` viết lại, gộp ý từ bản 0.1.1 người dùng gửi (phóng quanh nhân vật, chữ đặt dưới, xếp chữ theo hộp chữ thật và dừng khi tràn, ảnh kiểm, bản cắt 3:4, lấy khung từ MP4) với các sửa sau khi người dùng gửi ảnh chụp màn sửa ảnh bìa TikTok (khung y 190..1730, ô 3:4 y 240..1680, chân nhân vật bị dải xám che, bìa tối xám):
  - Đáy khung video đặt ở y 1680 (`--day`, mặc định), khoảng trống lấp bằng ảnh lật gương. Bỏ dịch hình xuống 140 px và dải trên kéo dãn làm mờ; `--dich` cũ vẫn nhận.
  - `--phong`, `--tam-x` (phóng quanh nhân vật, giữ đáy), `--vi-tri tren|duoi`, `--co` vẫn còn (không dùng chung với `--phong`).
  - Chữ xếp theo hộp chữ thật, tràn vùng an toàn (y 255..1665, lề 40) thì dừng, không ghi bìa; lớp chuyển sắc đen `--toi` sau khối chữ.
  - Ẩn chữ bật (`K.pop`, lớp `pop-chu`; selector thuộc tính cho video dựng bằng `canh2d.js` cũ).
  - `--t GIÂY` (tên cũ `--at` vẫn nhận), `--thu N`: bảng `qa/bia-ung-vien.jpg`, mỗi ô là đúng phần TikTok hiện, ghi giây và độ sáng. Đo độ sáng khung, cảnh báo khi dưới 85/255, thêm `--sang`.
  - Ra thêm `bia_3x4.png` và `qa/bia_kiem.jpg` (vạch cắt 3:4, vùng an toàn); `--video MP4`, `--khung PNG`, `--ra`.
- `package.py` chép `bia_3x4.png` thành `thumbnail_3x4.png`. `chay.py` bước `bia` truyền `t`/`at`, `phong`, `tam_x`, `co`, `vi_tri`, `day`, `sang`, `toi`, `dau`, `video`, `khung`, `an` từ `chay.json`.

### Đã kiểm
- Ba video 60 giây (3 tập) chạy trọn `kiem`, `tts`, `ve`, `lap`, `kiem-dung`, `chup`, `render` (373 đến 380 giây mỗi tập), `am`, `bia` (bản `anh_bia.py` cũ), `goi`; `check_output.py` ĐẠT cả ba. Chưa chạy `setup.sh` trên máy sạch cho bản này.
- `anh_bia.py` bản cuối mới thử trên khung giả lập và MP4 thử (`--khung`, `--video`, `--thu`, `--phong`, `--vi-tri duoi`, `--sang`, `--at`/`--dich` cũ, kiểm chữ tràn): chưa chạy trên dự án thật với `hyperframes snapshot`.

## [0.1.0] - 2026-12-20

Bản thử nghiệm đầu tiên. Tách từ `chibi2dnew` 0.4.0 (bản chụp ngày 2026-12-20), thành skill độc lập để so sánh chất lượng hình 2.5D với bản phẳng. Không đồng bộ lại từ `video-studio`.

### Thêm
- Đổ khối nhân vật (`chibipy_ve.py`, `KHOI = 2`): gradient theo hộp bao cho đầu, tay, chân, thân, tóc, giày; viền sáng thân, nếp áo, bóng cằm, bóng đổ dưới tóc mái, điểm sáng; bóng tiếp đất hai lớp (`player.js` hạ và tắt cả hai khi ngồi, nằm). Không `filter`, không `clipPath`. `KHOI = 0` hoặc `CHIBI25D_KHOI=0` ra hình phẳng để so sánh.
- Phông 4 lớp thị sai trong `kho_ve.py` (`bgXa`, `bgGiua`, `bgGan`, `tienCanh`) và `K.nenLop` trong `canh2d.js`; `C.lop(k, vitri)` trong `player.js`; `K.camera` áp dụng cho mọi lớp và trả `c.cx(k)`.
- Nhà có mặt tối và bóng dưới mái; cửa hàng có bóng dưới mái che và lòng tiệm tối.
- `tools/build_chibi25d.py`, `tools/package_chibi25d.sh`, `tools/chibi25d/player.js`.

### Sửa (trước khi phát hành)
- `K.nenLop`: dải gạch mỗi lớp nới theo độ phóng máy quay, lùi máy tới z 0,6 không còn hở một dải ở mép trái lớp gần (k 0,75); tiền cảnh bám mép trên khung, lùi máy không còn cành lá lơ lửng giữa trời và tụt xuống dải phụ đề. Ở máy quay mặc định (z 1, y 1125) hình không đổi.

### Khác chibi2dnew
- Tệp môi trường riêng `~/studio/chibi25d.env`.
- Bỏ casting (nhân vật vẽ mới từng video, không dùng dàn khóa).

### Đã kiểm
- Video mẫu `vi-du/phu-de-roi-dau` chạy trọn `setup.sh`, `tts`, `ve`, `lap`, `kiem-dung` (`hyperframes check` không lỗi nặng, `kiem_bo_cuc.py` ĐẠT, 2 cảnh báo cắt mép ở nhân vật `di-hai`), `chup`, `render` (413 giây cho 60,5 giây video), `am`, `bia`, `goi`; `check_output.py` ĐẠT.
- Chưa kiểm: video dài hơn 60 giây, nhiều hơn 3 nhân vật; chưa so cạnh tranh hai bản trên cùng kịch bản đủ quy trình (mới so cảnh thử 10 giây).
