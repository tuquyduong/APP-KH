# KH-CHUA-HV-2 — trạng thái
- Hàm chung `chuaHoiVien(toiDl, dsHang, bayGio)` (giaHang.js): /toi thật (không tuMay) + /hang về + trangThaiTheUuDai kieu 'chua'. Ưu đãi, Trang chủ (DauHoiVien), Tài khoản (TheHangToi → TheHang chuaHv) cùng gọi; công tắc chung hien.ud.the.mo (danh mục Trang chủ).
- Trang chủ: thẻ mờ + "Chưa là hội viên / Xem & mua thẻ ›", điểm rõ, chạm → /uudai/hang. Tài khoản: thẻ mờ, nút mua rõ, nhãn "Chưa là hội viên" 15px.
- Nhãn góc Tài khoản: "Chưa là hội viên" (ud.the.chuaHvNhan) CHỈ khi biết chắc; còn lại ud.the.chuaCo "Chưa có thẻ" như cũ.
- Khoá mới: home.the.chuaHv, home.the.chuaHv.p (Trang chủ). Tới được ở /admin: Đi tới màn → Trang chủ / Tài khoản / Ưu đãi → Chữ của màn này / Tìm chữ.
- KHND3c E1 (Chromium) đỏ sẵn trên main từ KH-NHAP-MA-2 / KH-UD-CHUA-HV (Ưu đãi không còn tiêu đề + nút Nhập mã) — sửa ở việc này.

## Soát độc lập vòng 1 (agent riêng, 19.12) — KHÔNG ĐẠT (tóm ý)
LỖI: (1) đổi mặc định ud.the.chuaCo làm KHTHE3 B1 / KHTHE2 E2 (Chromium) đỏ — ngoài phạm vi, không trong bằng chứng; (2) Trang chủ hạng quá hạn: vừa "Chưa là hội viên" vừa "Hạng Vàng".
NGHI: Tài khoản chỉ có tóm tắt / tắt công tắc vẫn ghi "Chưa là hội viên"; hoa văn ::after không mờ (như demo đã duyệt — giữ); CSS lặp demo_1.css; ca B3 regex nhánh thừa.
Ngoài việc: KHNHANH1 nhan-ma-an-hien-* đỏ cả gốc lẫn nhánh.
NGHIỆM THU 4/5.
## Sửa sau soát vòng 1
- ud.the.chuaCo giữ "Chưa có thẻ"; khoá mới ud.the.chuaHvNhan "Chưa là hội viên" chỉ khi chuaHv (ca D4 tóm tắt + D5 tắt công tắc → "Chưa có thẻ"). KHTHE2 / KHTHE3 sửa phần Chromium (khách biết chắc chưa hạng → "Chưa là hội viên"), xanh.
- Trang chủ: nhãn "Hạng …" chỉ khi trangThaiTheUuDai không 'chua' (ca D3b hạng quá hạn).
- Bỏ 2 luật CSS lặp demo_1.css; ca B3 gọn.

## Soát độc lập vòng 2 (cùng agent, 19.12) — ĐẠT
- Hai lỗi vòng 1 hết; ca mới đỏ trên mã vòng 1; K5 (quá hạn, chi_cap, tóm tắt, 1280) đúng. NGHIỆM THU 5/5.
- Theo gợi ý: hienHang = trangThaiTheUuDai(hangCoGiam(dsHang), …) không 'chua' (khớp hẳn Ưu đãi, cả /hang lỗi); KHCHUAHV2 Chromium 53/0 sau khi đổi.
- Ghi lại: so_anh có thêm ảnh do KHTHE2 / KHTHE3 chụp (LUU_ANH_DIR) — lệnh xoá bị chặn bởi kiểm an toàn tự động, giữ nguyên (không ảnh hưởng App).
## Rà Chromium mọi bài đụng Trang chủ / Ưu đãi / Tài khoản (89 bài)
- 84 xanh; 5 đỏ GIỐNG HỆT trên main ccdb7af (có sẵn, không do việc này): KHCT1 (K5/B2 chờ tiêu đề "Nhập mã trên hoá đơn" ở Ưu đãi), KHIOSWEB5 A1 (thiếu trang nhapma),
  KHNHANH1 nhan-ma-an-hien-*, KHUI4 A3 [1024/1440 /uudai], KHVC2 nhan-ma — mở việc riêng KH-THU-NHAPMA để sửa.
## Cổng
- `node tu_chay/cong.js chay . ccdb7af HEAD viec/KH-CHUA-HV-2` (git clone riêng, npm ci, KHONG_TRINH_DUYET=1): CỔNG CHẠY ĐẠT · `--day-du` 185 đạt · 0 hỏng.
