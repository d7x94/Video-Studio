# Nhân vật và bối cảnh

Đơn vị: thú cao 1, chân ở y = 0, mặt nhìn +z. Mặt nước y = 0, sàn ghe `SAN`.

## Thú bông (`bong.py`)
`Bong(loai, ao, khan, non, rong)`: loài `trau`, `vit`, `heo`; áo `gach tim nau nghe la`; khăn `den do xanh` hoặc `None`; `non=True` đội nón lá.

`X.ve(F, m, mat=, tay=, dau=(quay, gật, nghiêng), sq=, nga=, chan=, t=g, co=, ten=)`, trả dict điểm neo (`dau dinh tay nguc md than`) để treo vật vào người.
- Mặt: `tron tinh cuoi ha nham buon luom khep meo mung chum ngo`; đổi theo giây bằng `doi_mat(g, [(giây, tên), ...])`.
- Tay: `xuoi gio om chong xoe dua chi_p chi_t vay ma bam buong`, hoặc hai điểm tay (trái, phải); đổi bằng `doi_tay`.
- `ten='chinh'` cho nhân vật chính, tên khác cho vai phụ: `bang` và `cham` đo theo tên này.
- `dau` gật âm là ngước lên.

Khóa nhân vật: tạo đúng một lần ở đầu `canh.py`, không đổi áo khăn giữa bài. Tối đa 3 thú trong khung.

## Chợ nổi (`song_nuoc.py`)
| Hàm | Dùng |
|---|---|
| `troi(F, g, k, tram)` | trời và nắng: k 0 đêm, 1 rạng tím, 2 mặt trời lên, 3 nắng sớm; `tram` 0..1 làm tối, nhạt màu cho đoạn khựng |
| `song`, `dua` | nước, bờ, nhà sàn, dừa |
| `ghe`, `xuong`, `cheo`, `may_ghe` | ghe mui, xuồng, mái chèo, độ dập dềnh |
| `cay_beo`, `treo`, `hang`, `dong` | sào, hàng treo, một trái, một đống (`khom bi bap chuoi dua`) |
| `the_go(F, p, goc, khoa, [dòng], weights=)` | thẻ gỗ có chữ; đổi chữ thì đổi `khoa`; `weights` cộng lại bằng 1 |
| `vi_tri_xa`, `ghe_xa` | đàn ghe nền, `tat(i)` làm ghe thứ i tắt đèn rồi chìm |

## Nơi khác
Viết `DU_AN/thuvien/<noi>.py` cùng kiểu: vài lưới dựng một lần lúc nạp, hàm đặt vào khung, bản giản lược cho vật xa. Phải có vật làm nguồn sáng nhìn thấy được và một vật treo được số.
