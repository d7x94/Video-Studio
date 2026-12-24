# Chế độ "bi nhạc"

## Tóm tắt

Dùng khi người dùng muốn video bi nảy theo nhạc ("bi nhạc", "marble music") hoặc gửi clip kiểu đó nhờ làm tương tự. Hồ sơ `profiles/bi-nhac.md`. Không lời đọc, không HyperFrames; `scripts/bi_nhac.py` (`kiem`, `khung`, `dung`) đọc `bi-nhac.json`, dựng đường bi theo mốc nốt, tự tổng hợp tiếng gõ và vẽ hình. Giai điệu mặc định do studio soạn; không chép giai điệu của clip tham khảo hay bài còn bản quyền. Giữ cổng duyệt bản xem trước.

Nguyên tắc: **nhạc trước, hình sau**. Mốc từng nốt có trước; script cho bi bay theo parabol giữa hai mốc, đặt ống đúng dưới điểm chạm theo pháp tuyến suy từ đổi vận tốc, ống nào chắn đường thì lùi lại chọn cú nảy khác. Vì vậy hình khớp tiếng theo cách dựng, không phải canh tay.

## Đầu vào: `PROJECT/bi-nhac.json`

```json
{"kho": "portrait", "bang_mau": "den-neon", "tieng": "marimba", "bpm": 92, "seed": 7,
 "tu_soan": {"giay": 24, "giong": "C"}}
```

| Trường | Giá trị |
|---|---|
| `kho` | `portrait` (mặc định), `landscape` |
| `bang_mau` | `den-neon` (mặc định), `dem-xanh`, `giay-am` |
| `vat_lieu` | `ong` (mặc định), `dan-da` (phiến đá đẽo, nốt trầm phiến dài hơn) |
| `tieng` | `marimba` (mặc định), `chuong`, `da` (mặc định khi `vat_lieu` là `dan-da`) |
| `bpm` | 50 đến 200, mặc định 100 (hồ sơ dùng 92) |
| `seed` | đổi để ra đường bi khác (và giai điệu khác khi tự soạn) |
| `tu_soan` | `giay` 8 đến 180, `giong` là tên chủ âm (`C`, `G`, `Bb`); giai điệu ngũ cung |
| `diem` | thay `tu_soan`: chuỗi `nốt:số_phách`, vd `"C4:1 G4:.5 x:1 -:1 C4+E4:2"`; `x` là gõ thanh gỗ, `-` là lặng, `+` là hợp âm (một cú chạm), `\|` bỏ qua; bản quyền xem hồ sơ |
| `tieu_de` | tùy chọn, hiện 3 giây đầu, chỉ chữ không dấu |

Giới hạn: tối đa 400 nốt, 180 giây, hai cú chạm cách nhau ít nhất 0,14 giây.

## Quy trình

```bash
python3 SKILL/scripts/bi_nhac.py PROJECT kiem      # đọc cấu hình, dựng đường bi
python3 SKILL/scripts/bi_nhac.py PROJECT khung     # ảnh mẫu qa/bi-nhac/ (--t 1,5,9 để chọn mốc)
python3 SKILL/scripts/bi_nhac.py PROJECT dung --nhap --ra PROJECT/renders/preview_portrait.mp4
python3 SKILL/scripts/bi_nhac.py PROJECT dung      # renders/final_portrait.mp4
bash SKILL/scripts/chuan_am.sh PROJECT/renders/final_portrait.mp4
python3 SKILL/scripts/check_output.py PROJECT/timeline.json PROJECT/renders/final_portrait.mp4 --frames PROJECT/qa/final --chuan-am
```

1. Brief: thời lượng, nhịp, bảng màu, giai điệu (mặc định tự soạn).
2. `kiem`, `khung`, xem ảnh, rồi bản nháp. **Dừng chờ duyệt** (nghe giai điệu, nhịp, màu). Giai điệu chưa hay: đổi `seed`, hoặc tự viết `diem` mới.
3. Render bản cuối, chuẩn âm, kiểm. Không ghép `nhac_nen.py`.
4. Giao MP4, `metadata.md`, `credits.md`, thumbnail (xuất bằng `khung --t`). Không có `.srt`.

Báo `khong dat duoc ong`: đổi `seed` hoặc giảm `bpm`.

Đàn đá: hình và tiếng là mô phỏng bằng code, không phải bản ghi hay bản sao một bộ đàn đá có thật, thang âm không theo bộ đàn nào. Video và chú thích không gọi đây là tiếng đàn đá thật, không gắn địa danh, niên đại, dân tộc khi chưa kiểm chứng.

## Số đo (2026-12-06, 2 lõi CPU)

- Khổ 1080x1920, 16 giây: render khoảng 37 giây (khoảng 2,3 giây máy cho 1 giây video).
- Tiếng so với mốc nốt (video mẫu, đo trên MP4): lệch trung vị 3,5 ms, lớn nhất 20,2 ms. Hình đổi ở khung đầu tiên sau mốc (trễ tối đa 1 khung, 33 ms).
- Đường bi: nhạc tự soạn 30 và 60 giây, 60 đến 160 bpm, 6 seed mỗi mức: dựng được 84/84 (vật liệu `ong`, đo trước khi thêm `dan-da`). `dan-da`, 60 giây, 6 seed mỗi mức: 60, 92, 120 bpm dựng được hết; 160 bpm chỉ 3/6.

## Giới hạn

- Hình 2,5D vẽ bằng OpenCV, không phải render 3D: không có đổ bóng, phản chiếu vật lý.
- Chưa có: nhập MIDI, bắt nhịp từ file nhạc người dùng, máng trượt, vật gõ khác ngoài ống và thanh gỗ.
- Chưa nghe bằng tai người; âm sắc và độ hay của giai điệu tự soạn cần người dùng duyệt.
