# KH-HD72 — Chép hợp đồng POS v72 (TIEN-THUA-2: quầy không đủ tiền trả lại, khách để lại vào ví)
<!-- Việc thường [Th]. Thư `THONG_BAO_POS_GUI_APPKH_26122026_HD72`. App chỉ hiển thị chữ / số POS, không tính. -->
## Mục tiêu
1. Chép hợp đồng v72 từng byte vào `thiet_ke/HOP_DONG_API_KH.md`.
2. Chi tiết đơn: hai dòng `tien_thoi_vi`, `tien_thoi` vào nhóm "trả", chữ nhỏ như "Tiền lẻ cộng vào tài khoản"; chữ POS nguyên văn.
3. Kiểm `index.html` không khai `black-translucent` (vệt mờ đầu màn iPhone, iOS 26): App không khai → không đổi, thêm ca canh.
## Phạm vi
thiet_ke/HOP_DONG_API_KH.md
thiet_ke/trao_doi/*
src/hoaDon.js
src/pages/Don.jsx
cong_cu/thu_KHHD72.js
viec/KH-HD72/*
viec/KH-HD72/so_anh/*
## Bài cũ đổi theo luật mới
(không)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `node cong_cu/thu_KHHD72.js` xanh, ĐỎ trên main. `--day-du`, hai cổng xanh.
- Không thêm chữ mới của App (chữ do POS gửi, khoá `hd.dong`).
## Câu hỏi
(không)
