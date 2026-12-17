# KH-NHAP-MA-2 — nối màn /nhapma vào cửa POST /nhap-ma-bill (LAM-TRON-1b) — NHÁNH CHUẨN BỊ, CHỜ POS GỘP
<!-- Việc thường [Th]. Tên trường POS chốt ở TRA_LOI_POS_GUI_APPKH_17122026.md mục 2. KHÔNG GỘP trước khi POS gộp LAM-TRON-1b (gọi cửa chưa có = lỗi thật cho khách).
     Ngày POS gộp: chép hợp đồng (v60 hoặc v61) → hoàn tất các mục "Còn lại" → bài thử → cổng → gộp CÙNG NGÀY (POS tắt /nhan-ma-bill lúc đó). -->
## Đã làm trên nhánh (17.12 tối)
- api.js `nhapMaBill` (POST /nhap-ma-bill, cần đồng ý điều khoản như /nhan-diem).
- NhapMaBill.jsx: `docKetQua` (diem, he_so > 1, ly_do_diem.error, tien_thua, so_du_vi, tong_diem, da_nhan_truoc) → thẻ kết quả: +N điểm, "Điểm ×2", "+x tiền thừa vào ví",
  "Số dư ví", "Mã này bạn đã nhận rồi"; 429 → "thử lại sau {giay} giây" (thu_lai_sau_giay).
- loiQuay: MA_SAI_DANG, DON_DA_TICH_DIEM. Danh mục nhapMa: nmb.ok.heSo, nmb.ok.tienThua, nmb.ok.soDu, nmb.ok.daNhan, nmb.loiNhieuLan.
## Còn lại (ngày POS gộp)
1. Chép hợp đồng + thu_KHHD60/61; đối chiếu danh sách `ly_do_diem` + câu; sửa câu MA_SAI_DANG / DON_DA_TICH_DIEM nếu hợp đồng khác.
2. `GET /quan` `ma_bill { do_dai, nhom }` → ô mã chia nhóm theo POS (maBill.js), nút sáng khi đúng độ dài; bàn phím số khi mã cũ (6 chữ + số) hết hạn.
3. Bỏ nút "Nhận ưu đãi khách mới" (NhanMa.jsx, khoá nm.nhanMoi) CÙNG lúc; ô nhập mã cũ ở Ưu đãi → chuyển sang /nhapma; QR bill (/tai) → /nhapma.
4. Ảnh bill mẫu (POS gửi) → mục ảnh "mã ở đâu trên hoá đơn".
5. Sửa thu_KHNHAPMA A3 (đang theo /nhan-diem) — "Bài cũ đổi theo luật mới"; bài mới thu_KHNHAPMA2 (hàm docKetQua + Chromium 360/390/430); ảnh so_anh.
