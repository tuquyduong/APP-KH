# KH-HD56 — trạng thái (12.12.2026)

## Đã làm
- thiet_ke/HOP_DONG_API_KH.md = bản POS v56 (origin/main 62b965ac, PR #224 KH-CO-2) — trùng từng byte viec/KH-HD56/hop_dong_v56.md.
- src/giaHang.js: `coUuDaiCo` + giaMotLy — cỡ khác Thường có khoá `co[].uu_dai` (v56) → giá ưu đãi của khách trên giá cỡ (uuDaiChoKhach của cỡ);
  `uu_dai` null + món không khuyến mãi → bảng giá cỡ; dữ liệu lệch / sai dạng → null (ẩn số). Cỡ không có khoá (POS v55) → luật cũ.
- src/pages/TrangMon.jsx: cỡ đang chọn có ưu đãi → giá ưu đãi + giá gốc CỠ đó gạch + nhãn "−pt%"; ô cỡ khác Thường hiện giá ưu đãi (cùng kiểu ô Thường). Không chữ mới.
- src/datDon.js monDatLai + src/App.jsx datLai: "Đặt lại" mang `mon[].co` (chuỗi) → giỏ đúng cỡ; null / thiếu → Thường (giỏ cũ, đơn cũ y như trước).
- Chi tiết đơn KHÔNG thêm chữ cỡ: `mon[].ten` đã là "Trà (L)" từ v55 ("Ghi chú v55" › Tên dòng) — thêm nữa là lặp.
- CHUA_DONG_Y: App hiện nguyên câu POS (🔒 dy.pos); chữ dự phòng đã theo công tắc BAT_DIEU_KIEN — chỉ sửa chú thích src/components/ManDongY.jsx. K10 không tăng.
- POS giả: cờ `tinh.coUuDai` (mặc định tắt). Bài thử cũ sửa vì cố ý đổi hành vi: thu_KHDOTCO B3 (Đặt lại theo cỡ), thu_KHHD47 A1 / thu_KHSODIACHI P6 (bản chép v56).

## Kiểm
- Bài thử đỏ trên gốc 8e9b16f, xanh sau vá: bang_chung_do.txt (SỐ CA đếm với KHONG_TRINH_DUYET=1: thu_KHHD56 15 · thu_KHDOTCO 41 · thu_KHHD47 8 · thu_KHSODIACHI 27).
- Trình duyệt ở máy (head rebase 8e9b16f): thu_KHHD56 35 đạt · 0 hỏng (390/360/430, hạng Vàng, Giờ vàng, Đặt lại); thu_KHDOTCO 138 · 0; thu_KHMUA1 130 · 0; thu_KHUUDAIGON 168 · 0.
- npm test đủ trình duyệt (trước rebase, trên c6051be + vá): máy bận (nhiều phiên Chromium) → vài bài timeout; chạy lại từng bài: xanh hết TRỪ 4 bài cũng đỏ y hệt trên GỐC c6051be
  (không do việc này): thu_KHDOI2 (ca hai tab, 1 hỏng), thu_KHTHANHDUOI1 (A3 1280px đệm đáy, 1 hỏng), thu_KHUI3d (B4 cửa gọi, 6 hỏng), thu_KHIOSWEB5 (gốc 7 hỏng).
  thu_KHTONG1 1 ca "L2 đăng ký" timeout 15 s ở nhánh (gốc xanh) — luồng đăng ký, không chạm code việc này; nên chạy lại khi máy rảnh.
- Cổng: bản clone mới /tmp/cong_hd56 + npm ci thật, `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 8e9b16f 72b98bc viec/KH-HD56` → ✓ CỔNG CHẠY ĐẠT
  (gồm npm test + kiem_tra_truoc_khi_giao.js --day-du).

## Thử tay (điện thoại)
1. POS bật đợt giảm giá cho một món nhiều cỡ → Trang món chọn Lớn: thấy giá ưu đãi Lớn + giá gốc Lớn gạch + "−x%".
2. Tài khoản › Đơn hàng › "Đặt lại" một đơn có ly Lớn → giỏ ghi "Tên món (L)".

HEAD ĐÃ KIỂM: 72b98bc
