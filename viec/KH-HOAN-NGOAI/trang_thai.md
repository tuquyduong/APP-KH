# KH-HOAN-NGOAI — trạng thái
- POS chưa gộp HOAN-TIEN-2: App đọc `hoan_ngoai` KHI CÓ; POS hiện tại không gửi → App y như cũ (bài A1: thiếu / [] / null → không dòng). Khi POS gộp: chép hợp đồng (KH-HD60/61) + mục Kiểm khớp.
- Giao diện: một dòng chữ nhỏ (lớp .date có sẵn, như dòng "Đã hoàn" của đơn huỷ) — không màu / lớp mới. Ảnh 360/390/430 ở so_anh/ (ghep_390.png).
- Khoá mới: dh.hoanNgoai.tien_mat, dh.hoanNgoai.chuyen_khoan, hien.don.hoanNgoai (nhóm Đơn hàng — tới được: Đi tới màn → Đơn hàng → Chữ của màn này / Tìm chữ).
- Chỉ HIỆN số POS gửi, không tính tiền — không chạy soát độc lập riêng (soát cùng lượt KH-HD60/61 khi chép hợp đồng).

## Cổng
- `node tu_chay/cong.js chay . 60e3b3d HEAD viec/KH-HOAN-NGOAI` (bản sạch /tmp, npm ci, KHONG_TRINH_DUYET=1): CỔNG CHẠY ĐẠT.
HEAD ĐÃ KIỂM: 98328ae7ea4481401d14f198a96d97c7c30e734c
