# Đối chiếu demo — KH-IOS-NHO

Demo (`thiet_ke/app_kh_demo.html`) không có màn Mã thành viên đầy đủ và không có nút Ví Apple (khối của App iPhone khung v2 — xem `viec/KH-TB-IOS/doi_chieu_demo.md`)
→ không có ảnh demo để so; so ảnh trước / sau trên App thật (Chromium, Capacitor giả khung v2 + `/toi` `the_vi: true`).

## Mã thành viên (mục A — KH-VI-HUY-HIEU)
| Khối | Trước (KH-TB-IOS) | Đã làm | Khác demo / lý do |
|---|---|---|---|
| Nút "Thêm vào Ví Apple" | `.checkout-btn` (nút chính của demo, nền xanh rừng, chữ trắng) | HUY HIỆU GỐC tiếng Việt của Apple `public/huy_hieu/them_vao_vi_apple_vi.svg`, cao 44 px, rộng theo tỉ lệ (~111,8 px), nút bọc trong suốt, khoảng trống 8 px, căn giữa | (a) — demo không có khối này. Hình, màu, chữ của huy hiệu là tài sản Apple bắt buộc nguyên bản (luật huy hiệu Apple Wallet) — không phải token của demo; K9 không quét `public/`, không thêm ngoại lệ |
| Dòng báo dưới nút | `ip.vi.xong` / lỗi | + câu đang xử lý `ip.vi.dang` "Đang tải thẻ hội viên…" (huy hiệu không được làm mờ) | kiểu `.care-disclaimer.qr-chu` sẵn có (chữ demo) |

Ảnh (`so_anh/`): `ma-thanh-vien-huy-hieu_375.png`, `ma-thanh-vien-huy-hieu_390.png`, `ma-thanh-vien-huy-hieu_430.png` (thường),
`ma-thanh-vien-huy-hieu-dang_390.png` (đang chờ Ví — không mờ, có câu "Đang tải…"), `ma-thanh-vien-huy-hieu-xong_390.png` (đã thêm). Ảnh trước: `viec/KH-TB-IOS/so_anh/ma-thanh-vien-vi_390.png`.

## Mục B — KH-IOS-KEU-DOI
Không đổi giao diện (chỉ bỏ phần phát âm thanh trong trang ở khung v3 khi nhắc đã mang tiếng khách ghi; dải nhắc giữ nguyên) → không ảnh.
