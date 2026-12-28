---
name: thu-bong-3d
description: "Làm trọn video tiếng Việt kể chuyện vui có số liệu thật bằng thế giới thú bông 3D: trâu, vịt, heo lông mềm mặc áo bà ba, quấn khăn rằn; máy quay một mạch không cắt, đạo cụ nảy đúng tiếng nói, trò đùa cài sớm trả ở câu cuối, cú khựng tối trước kết. Khổ 9:16 (TikTok) và 16:9 (YouTube) bố cục riêng, giao cả hai hoặc một khổ, 60 đến 240 giây, kèm bước chấm 7 yếu tố điện ảnh và gói giao (MP4, .srt, ảnh bìa, metadata, credits). Dùng khi người dùng gọi thu-bong-3d, nói 'thú bông kể chuyện', 'nhân vật lông mềm 3D', 'kể chuyện trải nghiệm có số liệu', 'giống clip chú chó bông kể chuyện', 'chuyện miền Tây hoạt hình 3D'. Không dùng cho ẩn dụ đồ vật không mặt (an-du-3d), nhiều vai thoại qua lại (tieu-pham-viet), kinh dị (kinh-di-pov-3d), hướng dẫn thao tác (video-studio). Cần cài kèm hai skill video-studio (giọng đọc, chuẩn âm, kiểm chứng, đóng gói) và an-du-3d (bộ dựng hình)."
---

# thu-bong-3d

Phiên bản skill: 0.3.0 (khớp file `VERSION`; xem `CHANGELOG.md`). `SKILL` là thư mục chứa file này.

Một con thú bông tỉnh bơ tự kể chuyện nó đi đâu, làm gì, bị gì; số liệu thật nằm trong đạo cụ. Hình dựng bằng bộ render CPU của `an-du-3d`, giọng và đóng gói của `video-studio`: **gọi, không chép**. Skill này thêm: thú bông có lông và mặt (`bong.py`), máy một mạch phải khai lý do (`may.py`), đạo cụ khóa vào tiếng (`hieu_ung.py`), chợ nổi (`song_nuoc.py`), làng Bắc Bộ (`lang_bac.py`), dòng nguồn (`hau_ky.py`), soát kịch bản và chấm 7 yếu tố (`scripts/thu_bong.py`).

Mặc định: người kể miền Nam (Thái Sơn), nhân vật chính là trâu con mặc áo bà ba, khăn rằn trắng đen. Đổi khi chuyện ở vùng khác.

## Bảy yếu tố (thước chấm)
1. Thú bông đầu to 0,40 đến 0,48 chiều cao, có sợi lông khi cận, mặt ít nét, một dấu nhận diện.
2. Lời tỉnh, mỗi 10 đến 15 giây một câu vặn; trò đùa cài ở đầu, trả ở cuối.
3. Mỗi câu một hành động, đạo cụ chạm đúng tiếng khóa (lệch tối đa 0,1 giây) cùng tiếng động.
4. Máy một mạch, không cắt cứng, lao 0,3 đến 0,4 giây có nhòe, nhịp trung vị khoảng 2 giây.
5. Sa bàn có tiền, trung, hậu cảnh và một nguồn sáng chính nhìn thấy trong cảnh.
6. Một vật xuyên suốt ít nhất 1/3 số cảnh; số liệu nhảy trên vật đó.
7. Tông sáng đổi theo hồi; ngay trước cú lật khung tối đi ít nhất 25%, tắt nhạc, nghỉ lời ít nhất 0,4 giây.

Rút ra từ đâu: `references/phan-tich-clip-mau.md`. Chỉ học cách làm, không lấy nhân vật, cốt truyện, câu chữ, nhạc, logo của clip.

## Quy trình

Dự án ở `~/studio/<slug>/`. `TB` = `python3 SKILL/scripts/thu_bong.py`. Lệnh dài chạy nền.

0. **Môi trường.** `bash video-studio/scripts/setup.sh` nếu chưa có giọng; cần `g++`. `TB moi DU_AN` chép mẫu chợ nổi, rồi thay toàn bộ nội dung.
1. **Ý tưởng.** Đưa 3 ý, mỗi ý một câu móc, một số liệu có nguồn, một trò đùa hai đầu. Người dùng chọn.
2. **Kịch bản.** Đọc `references/kich-ban.md`. Viết `scenes.json`, chạy `TB loi DU_AN` tới khi qua. Mỗi thông tin vào `claims`, gán mã và lập `kiem-chung.md` theo `video-studio/agents/kiem-chung.md`, kiểm bằng `video-studio/scripts/ma_khang_dinh.py kiem DU_AN`.
   **CỔNG 1: đưa nguyên văn lời đọc và nguồn, dừng chờ người dùng duyệt.** Duyệt xong: `video-studio/scripts/khoa_kich_ban.py khoa DU_AN`.
3. **Casting, khóa nhân vật.** Chọn loài, áo, khăn, nón trong `references/nhan-vat-boi-canh.md`. Khai báo một lần ở đầu `canh.py`, cả video không đổi.
4. **Phân cảnh.** Điền `y`, `viec` từng cảnh và `thu_bong.lop` (tiền, trung, hậu, sáng). Kiểm chi tiết văn hóa theo `references/van-hoa.md`.
5. **Chất liệu, mô hình, bối cảnh.** Có sẵn: chợ nổi (`song_nuoc.py`), làng Bắc Bộ (`lang_bac.py`). Nơi khác thì viết `DU_AN/thuvien/<noi>.py`, không sửa `SKILL/`.
6. **Giọng đọc.** `TB tieng DU_AN`: lồng tiếng, mốc từng tiếng. Chỉ chạy khi kịch bản đã khóa.
7. **Diễn xuất và máy.** Viết `canh.py` theo `references/dien-xuat-may-quay.md`. `TB bang DU_AN` soát cả hai khổ và ghi `bang-phan-canh.md`; `TB khung DU_AN [s03] [ngang]` xem khung thật.
8. **Nhạc, tiếng động, phụ đề.** Khai trong `scenes.json` (`nhac`, `tieng`, `cum`); `TB moc DU_AN` tính lại khi chỉ sửa ba mục này.
Từ bước 9, người dùng chỉ cần một khổ thì thêm `doc` (9:16) hoặc `ngang` (16:9) sau `DU_AN` ở `bang`, `xem`, `dung`, `tron`, `bia`, `cham`, `giao`; không ghi là cả hai. Khổ không chọn không bị chấm và không vào gói giao. `canh.py` vẫn khai máy quay cho cả hai khổ.

9. **Bản xem trước.** `TB xem DU_AN` ra file có tiếng, chạy `TB cham DU_AN`, tự xem `qa/bang-khung-*.jpg`, sửa trước. Có cảnh báo khung tối thì xem đúng giây đó.
   **CỔNG 2: gửi bản xem trước và bảng chấm, dừng chờ người dùng duyệt.**
10. **Render.** Khai tiêu đề ảnh bìa ở `thu_bong.bia_chu` (trước khi `dung`), rồi `TB dung DU_AN` và `TB bia DU_AN`. Nhìn ảnh bìa: chữ đè mặt nhân vật thì chỉnh `y`, `y_ngang`.
11. **QA.** `TB cham DU_AN` trên bản cuối. Nhìn bảng khung, nghe lại hết bài. Script không chấm được độ vui và chất hình: nói rõ phần nào do máy đo, phần nào do mắt.
12. **Gói giao.** Viết `metadata.md`, `credits.md`, chạy `TB giao DU_AN`, kiểm `output/`. Không tự đăng tải; nhãn AI do người dùng quyết.

Người dùng nói "chạy thẳng" thì bỏ dừng ở hai cổng, nhưng vẫn khóa kịch bản và báo điều chưa chắc.

## Luật không nới
- Số liệu, lịch sử, phong tục phải mở được trang nguồn và chép trích đoạn. Không có thì bỏ khỏi lời. Chi tiết bịa để cười phải ghi là hư cấu trong `kiem-chung.md`.
- Mỗi đoạn máy phải có `vi=`: không nghĩ ra lý do thì đứng yên.
- Hai khổ hai bộ thế máy, không cắt khổ này từ khổ kia.
- Không dựng người thật, không nhân bản giọng, không dùng mô hình hay nhạc tải về chưa rõ giấy phép.

## Tài liệu
| File | Đọc khi |
|---|---|
| `references/kich-ban.md` | viết lời, `scenes.json` |
| `references/nhan-vat-boi-canh.md` | casting, dựng cảnh, API thư viện |
| `references/dien-xuat-may-quay.md` | viết `canh.py`, sửa khung |
| `references/van-hoa.md` | chọn đồ vật, trang phục, xưng hô |
| `references/gioi-han.md` | trước khi hứa với người dùng |
| `vi-du/cho-noi/` | mẫu đủ file của đoạn thử |
