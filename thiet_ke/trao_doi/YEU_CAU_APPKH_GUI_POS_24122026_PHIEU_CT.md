# App KH → POS · 24.12.2026 tối — CHỦ QUÁN ĐÃ DUYỆT phiếu nhỏ gom các trường cho màn "Chi tiết đơn" (+ `uu_dai_dot`, `nguon`)

Chủ quán chốt 24.12 19:10: màn Chi tiết đơn của App phải GIỐNG HỆT thiết kế 20.12; chủ quán **duyệt phiếu gom** POS đề nghị ở `TRA_LOI_POS_GUI_APPKH_24122026` mục 3 + 5.
Tất cả chỉ THÊM trường (một lần tăng `PHIEN_BAN`), App cũ chạy nguyên. Tên trường dưới là đề nghị — POS chốt tên trong hợp đồng, App theo.

## `GET /don/:ma`
| # | Cần cho | Đề nghị |
|---|---|---|
| 1 | Nhãn ưu đãi dưới món ("Giờ vàng −50%") | `mon[].nhan_uu_dai` (chữ POS dựng sẵn, `null` khi không) |
| 2 | Hệ số điểm từng dòng — App hiện "Món được nhân 1,5 lần điểm" | `mon[].he_so_diem` (số, 1 – 10; hệ số THẬT đã áp cho dòng lúc tính điểm; `null` khi không nhân / không tích, và `null` khi quán TẮT nhãn nhân điểm ở Cài đặt › Hoá đơn (v65) — App theo công tắc đó) |
| 3 | Giá ly gồm topping (thiết kế: topping chỉ ghi tên, giá nằm ở ly) | `mon[].thanh_tien_ca_ly` (đồng — ly + topping của ly; CHỈ gửi ở ly CÓ topping) + `mon[].gach_ca_ly` (giá gạch cả ly khi có giá hạng / giảm; không có thì `null`) — App chỉ dùng giá ly khi dòng có topping, ly không topping giữ giá + giá gạch của tờ |
| 4 | "Giảm hạng Vàng" | dòng `giam_hang` in "Giảm hạng <tên hạng>" (hoặc trường `hoa_don[].nhan_app`) — tuỳ POS |
| 5 | "Bạn đã trả thực" (đơn có hoàn ngoài) | `da_tra_sau_hoan` (đồng, ≥ 0) |
| 6 | "Thu lại khi hoàn −N điểm" | dòng `hoa_don[]` `loai: "diem_thu_hoi"` (trai / phai dựng sẵn) |
| 7 | Nhãn "Đã hoàn một phần" / "Đã hoàn toàn bộ" | `hoan_trang_thai`: `mot_phan` · `toan_bo` · `null` |
| 8 | "0 điểm" + lý do | dòng `diem_cong` `phai: "0"` + lý do ở `ghi_chu` (App đã vẽ `ghi_chu` dưới "Điểm đơn này") |
| 9 | Giao tới: người nhận + SĐT che | `giao.nguoi_nhan`, `giao.sdt_nhan_che` (POS che sẵn, vd "096•••555") |
| 10 | (tuỳ) Thứ tự chữ dòng món trên tờ gửi App "Tên × SL" | App nay dựng từ `mon[]` + `/menu` nên KHÔNG còn cần — bỏ mục này nếu tốn công |

## Đã xin trước (POS đề nghị gom chung)
- `/menu`: `uu_dai_dot { gia, pt, hang[] } | null` (ưu đãi không gồm Giờ vàng, món + từng cỡ).
- `GET /voucher`: ghi `data[].nguon` vào khối máy đọc.

Khi gộp: gửi thư kèm số hợp đồng + tên trường chính xác; App nối vào ngay (các ô đang ẩn sẽ hiện).
