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

## Làng Bắc Bộ (`lang_bac.py`)
`from lang_bac import *` sau `from kit import *`. Không dùng chung trời với chợ nổi: ở đây gọi `troi_lang`, không gọi `troi`.

| Hàm | Dùng |
|---|---|
| `troi_lang(F, g, ten, ten2=None, u=0., water=None)` | `ten`: `sang`, `chieu`, `toi`; trộn sang `ten2` theo `u` 0..1; bến sông thì `water=-.12` |
| `san(F)`, `nha(F, m=None, cua_sang=0.)` | sân gạch ở gốc tọa độ, nhà ngói ba gian hiên ở z = -1,8 |
| `cong_lang(F, X, z, g, chu='LÀNG', den=0.)` | cổng làng, chữ trên biển do dự án đặt |
| `dinh(F, X, g, den=True)` | đình có đèn lồng, cây đa, tre; tự có sân |
| `ben_song(F, g, X, cau=False)` | bờ đất, mặt sông, bờ bên kia; tự có nền |
| `lang_xa(F, X, z=0., n_tat=0)` | nhà xa lên đèn, tắt dần; dùng với `toi` |
| `day_phoi(F, g, x0, x1, y, z, [(vị trí, ảnh, rộng)])`, `to_treo` | tờ giấy kẹp dây; ảnh PIL 4:3 do dự án vẽ, `None` là giấy trơn |
| `cay, cay_hoe, cay_da, cay_dao, bui, khom_cham, dai_xanh, ray_rom` | cây cỏ |
| `chieu, bat, ghe_don, ganh, den_long, den_dau` | đồ vật; `ganh` trả ma trận hai mẹt để chất hàng |

Ngoài rìa sân là đất phẳng: máy lùi xa hay nhìn ngang thì che bằng `cay`, `dai_xanh`. Đêm `toi` rất tối ở tiền cảnh, đặt `den_dau` hoặc đèn phụ cạnh mặt. Giọng mặc định của skill là miền Nam, chuyện ở làng Bắc thì đổi giọng và xưng hô (`van-hoa.md`).

## Nơi khác
Viết `DU_AN/thuvien/<noi>.py` cùng kiểu: vài lưới dựng một lần lúc nạp, hàm đặt vào khung, bản giản lược cho vật xa. Phải có vật làm nguồn sáng nhìn thấy được và một vật treo được số.
