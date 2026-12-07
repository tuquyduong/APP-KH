# KH-THANH-DUOI-1 — đối chiếu demo (`thiet_ke/app_kh_demo.html` patch39)

Ảnh trước / sau (Chromium, 360 / 390 / 430 × 844, chữ 100 % và 130 %; 3 màn: trangchu, menu, taikhoan): `so_anh/truoc_<màn>_<rộng>_<chữ>.png` (code gốc 03a8495) · `so_anh/sau_<màn>_<rộng>_<chữ>.png` (sau sửa).
"Chữ 130 %" = cỡ chữ tính ra của mọi phần tử × 1,3 (cùng cách `thu_KHIOSWEB5.js`). Công cụ đo: `cong_cu/thu_KHTHANHDUOI1.js`.

## Thanh tab dưới (Trang chủ · Menu · Giỏ hàng · Ưu đãi · Tài khoản)
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `.tabbar` (đệm 6 / 4 / 5 px + vùng an toàn), `.tab` (chữ 10 px, khe 2 px), `.tabmed` 28 px, vòng sáng 42 px dưới tab chọn, dấu ◆ 5 px | Giữ nguyên nền lụa, viền vàng, vòng sáng, dấu ◆, số món; chỉ đổi cỡ: biểu tượng 33 px (+18 %), chữ 11 px (+1), đệm trên 7 px / dưới 6 px, đệm ngang 0, vòng sáng 49,5 px | KHÁC DEMO vì chủ quán yêu cầu 07.12.2026 ("Thanh ở dưới cho to lên 1 chút") — không thuộc 5 lý do (a)–(e) nhưng là quyết định của chủ quán, chat App KH ghi vào `thiet_ke/QUYET_DINH_APPKH.md` khi gộp. Số đặt một chỗ: biến CSS ở đầu `src/giaoDien/thanh_duoi.css`. |
| Số liệu gốc | Phiếu ghi biểu tượng "hiện 32 px"; code thật `demo_1.css` dòng 300-305 đặt 28 px (đè bằng `!important`) | Đọc code thật (K1): tăng +15–20 % tính từ 28 px → 33 px. |
| Chiều cao thanh | 52,5 → 60,65 px (+ vùng an toàn iPhone) | Đệm đáy `.screen` tính theo `--thanh-cao` + 26 px (như cũ: 78 − 52,5), nội dung cuối màn không bị che. |
| Chữ 130 % ở 360 px | Đệm ngang 4 → 0 px, chữ 11 px (không 11,5) | "Trang chủ" ở 130 % rộng 71 px, vừa tab 72 px; 11,5 px thì 74 px > 70 px (bài thử bắt được, đã chỉnh). |
| Thanh trên màn rộng ≥ 1024 px (mẫu màn to) | Không đổi | Luật `.tab-so` mới chỉ trong `.tabbar`; bài thử đo ở 1280 px. |
