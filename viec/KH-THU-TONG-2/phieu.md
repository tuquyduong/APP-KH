# KH-THU-TONG-2 — Thử tổng App KH với POS thật trên máy thử (26.12.2026) và vá 2 lỗi nhỏ
<!-- Việc thường [Th]. Chủ quán 26.12 12:11: "Chạy tự chạy thử xong báo cáo cho tôi". -->
## Mục tiêu
1. Đơn CHƯA huỷ được hoàn vào tài khoản: `hoan_ngoai[]` không có dòng (POS bỏ `vao_vi`) nên App không hiện gì. Nay `da_tra_sau_hoan` khác `da_tra` → vẫn hiện khối "Quán đã hoàn" với "Bạn đã trả thực". Số POS nguyên văn, App không tính.
2. Màn mở áo dịp lễ ở màn rộng ≥ 1024: hai bên cùng màu áo (trước: luôn đỏ Tết dù áo xanh đêm / hồng / xanh lá / cam).
## Phạm vi
src/pages/Don.jsx
src/giaoDien/dip_tet.css
src/noiDung/nd/donHang.js
cong_cu/thu_KHHD70.js
cong_cu/thu_KHDIPLE.js
cong_cu/thu_KHHOANNGOAI.js
viec/KH-THU-TONG-2/*
viec/KH-THU-TONG-2/so_anh/*
viec/KH-THU-TONG-2/kich_ban/*
## Bài cũ đổi theo luật mới
cong_cu/thu_KHHOANNGOAI.js — B1: khối "Quán đã hoàn" nay cũng hiện khi POS báo số đã trả sau hoàn khác số đã trả (hoàn vào tài khoản)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `thu_KHHD70` ca E7, `thu_KHDIPLE` ca J1: đỏ trên main, xanh sau vá. `--day-du` + cổng xanh.
## Câu hỏi
(không)
