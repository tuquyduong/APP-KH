# KH-CHAN-TRANG-4 — đối chiếu

Demo điện thoại (`thiet_ke/app_kh_demo.html`) KHÔNG có chân trang web; chân trang ≥ 1024 px theo mẫu kiểu B chủ quán đã duyệt (KH-CHAN-TRANG-3, 12.12 08:30) — lý do (d).
Việc này chỉ thêm MỘT dòng vào khối Hộ kinh doanh, dùng đúng kiểu sẵn có (`.pl-d`, nhãn `.ct-nhan` #F8D789 / 700) — không màu, phông, CSS mới (K9 xanh).

## Chân trang Trang chủ ≥ 1024 px
| Khối | Trước (99cdaec) | Sau | Khác gì, lý do |
|---|---|---|---|
| Hàng trên (logo, TỨ QUÝ ĐƯỜNG, khẩu hiệu, Zalo / App Store) | như mẫu B | không đổi | — |
| Hộ kinh doanh: tên · Địa chỉ · ĐKKD số / ngày / nơi (· MST) · Chủ hộ | như mẫu B | không đổi | — |
| Hộ kinh doanh: dòng cuối | không có (số, email chỉ trong ▾ Liên hệ) | "Điện thoại: <số> · Email: <email>" hiện sẵn | chủ quán 13.12 15:06 — NĐ 52/2013 Điều 29 (Bộ Công Thương); phần POS null → bỏ |
| 3 nút ▾ Liên hệ · Chính sách · Hỗ trợ khách hàng | như mẫu B | không đổi (Liên hệ vẫn có điện thoại, email, Zalo, giờ, Chỉ đường) | — |
| Hàng dưới © + nhãn Bộ Công Thương | như mẫu B | không đổi | — |

Ảnh: `so_anh/1280_truoc_du.png` ↔ `so_anh/1280_sau_du.png`, `so_anh/2048_truoc_posthat.png` ↔ `so_anh/2048_sau_posthat.png` (dữ liệu như POS thật 13.12 15:20: 6 ô hộ kinh doanh
null → chỉ "Địa chỉ" + dòng mới), thêm `1280_*_posthat`, `2048_*_du`. Bài thử canh thêm 1024 / 1440 (không tràn, cỡ chữ như dòng Địa chỉ).

## < 1024 px (điện thoại) — KHÔNG đổi
| Khối | Trước | Sau | Khác gì |
|---|---|---|---|
| Cuối Trang chủ | "© 2026 <tên hộ> · Thông tin quán ›" (hoặc chỉ "Thông tin quán ›" khi POS chưa có tên hộ) | y hệt | không |

Ảnh: `so_anh/390_truoc_posthat.png` ↔ `so_anh/390_sau_posthat.png`, tô lệch `so_anh/390_lech_posthat.png` — lệch > 2 chỉ ở y 0–54 (ảnh banner đang chuyển động đầu màn),
vùng chân trang trùng từng điểm ảnh. Bài thử G1 (360 / 390 / 430 / 820, đủ dữ liệu + POS thật): chỉ dòng gọn hiện, dòng mới không hiện.
