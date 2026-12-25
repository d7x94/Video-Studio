---
name: "tieu-pham-viet"
description: "Làm trọn video tiểu phẩm hài hoạt hình tiếng Việt 60 đến 90 giây cho TikTok (9:16) và YouTube (16:9): nhân vật đầu to viền đậm vẽ bằng mã, nhiều vai thoại qua lại, mặt diễn quá mức, hiệu ứng truyện tranh khớp tiếng động, bối cảnh nhà cửa hàng xóm Việt Nam, hai cú lật dùng lại đạo cụ. Từ ý tưởng, kịch bản, casting, phân cảnh, lồng tiếng nhiều giọng, dựng, đến gói giao (MP4 hai khổ, .srt, ảnh bìa, metadata, credits). Dùng khi người dùng gọi tieu-pham-viet hoặc nói 'tiểu phẩm hài', 'phim hoạt hình hài ngắn', 'kể chuyện vui gia đình', 'chuyện nhà chuyện xóm', 'làm video vui có nhiều nhân vật nói chuyện'. Không dùng cho video giải thích, hướng dẫn, tin tức (video-studio), chibi một người kể (chibi25d), kinh dị (kinh-di-pov-3d). Cần cài kèm skill video-studio (giọng đọc, chuẩn âm, kiểm tra, đóng gói)."
---

# tieu-pham-viet

Phiên bản skill: 0.1.0 (khớp file `VERSION`; xem `CHANGELOG.md`).

Hài tình huống đời thường: chuyện nhà, hàng xóm, chợ, con vật, đồ vật biết nói. Mặc định **không** làm chuyện ma quỷ, không lấy khuyết tật, vùng miền, giới tính của ai ra làm trò cười. Trao đổi với người dùng bằng tiếng Việt.

`SKILL` là thư mục chứa file này. Cần cài kèm `video-studio`; script tự tìm ở thư mục cạnh bên, không thấy thì đặt `VIDEO_STUDIO`. Không có thì dừng và nhờ người dùng cài.

```bash
T="python3 SKILL/scripts/tieu_pham.py"; DA=~/studio/<slug>      # đặt lại ở đầu mỗi lệnh Bash
```

## Mặc định

| Mục | Giá trị |
|---|---|
| Thời lượng | 60 đến 90 giây; 15 đến 20 giây khi thử |
| Lời | thưa: 60 đến 110 tiếng cho 60 giây, câu tối đa 16 tiếng, phần còn lại để diễn |
| Giọng | miền Nam, mỗi vai một giọng |
| Khổ | 9:16 (đốt phụ đề màu theo vai) và 16:9 (phụ đề ở `.srt`; `CHU_NGANG=1` để đốt) |
| Nhạc | tự sáng tác kiểu `vui`; tắt hẳn trước cú lật |

## Quy tắc

- **Hai cổng duyệt**: kịch bản (bước 2) và bản xem trước (bước 10). Chỉ bỏ qua khi người dùng nói "chạy thẳng"; khi đó vẫn khóa kịch bản và ghi rõ là chưa duyệt.
- Không chép nhân vật, cốt truyện, câu chữ, nhạc, logo của clip mẫu hay phim, truyện khác. Không dựa trên người thật khi chưa có sự đồng ý của họ, không nhân bản giọng.
- Chi tiết lịch sử, phong tục phải có nguồn mở đọc được, ghi `kiem-chung.md` (cơ quan, link thẳng, ngày); không dùng Wikipedia làm nguồn. Không có nguồn thì bỏ khỏi lời thoại. Số liệu, khuyến cáo sức khỏe: làm theo `video-studio/agents/kiem-chung.md`.
- Không trộn văn hóa nước khác: xem bảng dễ nhầm ở `references/van-hoa.md`.
- Nhân vật người dùng đã chốt thì không tự đổi mặt, tóc, đồ, màu phụ đề, giọng.
- Ảnh nền người dùng gửi chỉ dùng khi họ có quyền, khai `nguon` và `quyen` trong `anh/nguon.json`; thiếu thì `giao` chặn.
- Không tự đăng tải. Nhãn nội dung AI do người dùng quyết; chỉ nhắc.

## Quy trình

0. **Môi trường**: chạy nền `bash VIDEO_STUDIO/scripts/setup.sh` (một lần mỗi máy) rồi làm tiếp.
1. **Ý tưởng**: đưa 3 ý, mỗi ý một câu tình huống ngược đời, hai cú lật, đạo cụ được cài. Đọc `references/kich-ban.md`. Người dùng chọn một.
2. **Kịch bản**: `$T moi $DA` chép khung mẫu, rồi **thay toàn bộ nội dung** `scenes.json`. `$T loi $DA` phải qua. Đưa người dùng bảng: vai, câu, mặt diễn, cú lật. **CỔNG 1.** Duyệt xong: `python3 VIDEO_STUDIO/scripts/khoa_kich_ban.py khoa $DA`. Sửa sau khi khóa thì dùng `cap-nhat`.
3. **Casting, khóa nhân vật**: chọn trong dàn có sẵn hoặc vẽ mới (`references/ve.md`), gửi người dùng một khung có mọi vai trước khi làm tiếp.
4. **Giọng**: `$T giong $DA`. Làm trước phân cảnh, vì hình bám mốc từng tiếng của lời thật. Nghe thử, đổi `giong`, `cao_do`, `toc_do`, `nghi` nếu cần.
5. **Phân cảnh**: viết `canh` trong `phim-canh.js`; mỗi cảnh có `y`, `viec`, `co` và **máy quay riêng cho `doc` và `ngang`**; máy động thì phải ghi lý do ở `vi`. Đọc `references/dien-xuat-may-quay.md`.
6. **Chất liệu, mô hình, bối cảnh**: chọn `boi`, thêm đồ vật. Cần tiền cảnh, trung cảnh, hậu cảnh và một nguồn sáng chính.
7. **Diễn xuất, hiệu ứng, tiếng động, nhạc**: khai `dien`, `hieu`, `tieng`, `lang`, `lat`. Hiệu ứng có `tieng` thì hình và tiếng chung một mốc.
8. `$T bang $DA`: soát cả hai khổ, ghi `bang-phan-canh.md`. Sửa hết `[LOI]`, xem từng `[CANH BAO]`.
9. `$T khung $DA ca-hai 0.2,1.5,3`: chụp mỗi cảnh ít nhất hai khung (đầu và đỉnh hành động), **mở ra nhìn**. Kiểm: tay chỉ có bị khuất, mặt người nói có bị che, đạo cụ cài có thấy rõ, chữ có đè mặt.
10. `$T xem $DA`: bản xem trước nửa độ phân giải, có tiếng, cả hai khổ. Gửi người dùng. **CỔNG 2.**
11. `$T dung $DA`: render bản cuối, trộn âm, chuẩn âm -14 LUFS, `check_output.py` phải ĐẠT. `$T bia $DA`: ảnh bìa.
12. **QA**: `$T cham $DA` chấm 7 yếu tố, ghi `qa/cham.md` và `qa/bang-khung.jpg`. Mở ảnh xem lại. Yếu tố chưa đạt thì sửa rồi dựng lại, hoặc nói rõ lý do giữ.
13. **Gói giao**: viết `metadata.md`, `credits.md`, `kiem-chung.md`, rồi `$T giao $DA` (MP4 từng khổ, `.srt`, ảnh bìa, metadata, credits, bảng phân cảnh, dự án nguồn). Sửa cảnh hay giọng sau khi dựng thì `giao` chặn, phải `dung` lại. Gửi từng file.

## scenes.json

```json
{"title": "...", "vung": "nam", "rut_lang": 0.25, "duoi": 1.0,
 "vai": {"ngoai": {"ten": "Bà ngoại", "giong": "Kim Thanh", "mau": "#ffd23f", "cao_do": -1.5, "toc_do": 1.08}},
 "lat": [{"vat": "khăn rằn phồng", "cai": "c01", "tra": "sau c04"}],
 "scenes": [{"id": "c01", "vai": "ngoai", "narration": "Đứa nào ăn vụng?", "het": true, "mat": "gao",
             "nghi": 0.3, "phan_ung": {"ti": "so", "ba": {"mat": "soc", "luc": "ăn vụng"}}}]}
```

| Trường | Nghĩa |
|---|---|
| `cao_do` | nửa cung cộng vào giọng; trẻ con +3 đến +4, người già -1 đến -2 |
| `nghi` | giây nghỉ trước câu, không giới hạn: chỗ cho diễn câm và khoảng lặng |
| `het` | câu hét: giọng nén mạnh, phụ đề to 1,45 lần, viết hoa, hơi nghiêng |
| `mat` | biểu cảm người nói, tự đổi trước lời 0,2 giây |
| `phan_ung` | biểu cảm người nghe, sau đầu câu 0,3 giây hoặc đúng cụm từ `luc` |
| `cum` | tự ngắt cụm phụ đề (2 đến 5 tiếng, không cắt đôi từ ghép) |
| `subtitle` | phụ đề khác lời đọc (số, tên riêng) |
| `duoi` | giây giữ hình sau câu cuối |

## Tài liệu

- `references/kich-ban.md`: công thức tiểu phẩm, cài và trả, lời miền Nam.
- `references/dien-xuat-may-quay.md`: tư thế, nhịp, máy quay, hai bố cục, tông màu.
- `references/ve.md`: API `phim-canh.js`, dàn nhân vật, bối cảnh, hiệu ứng, tiếng động, cách thêm mới, ảnh nền.
- `references/van-hoa.md`: đồ vật, trang phục, xưng hô theo vùng, kèm nguồn; bảng dễ nhầm.
- `references/phan-tich-clip-mau.md`: số đo clip mẫu, nguồn gốc của 7 yếu tố.
- `references/gioi-han.md`: thời gian chạy, kết quả chạy thử, giới hạn đã biết.
- `vi-du/mieng-thit-kho/`: ví dụ đầy đủ 20 giây.
