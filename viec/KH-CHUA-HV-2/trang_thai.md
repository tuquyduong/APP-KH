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
