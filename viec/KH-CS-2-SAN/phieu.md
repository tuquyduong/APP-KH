# KH-CS-2-SAN — chuẩn bị lần gộp cuối Chính sách bản 3 (19:30 T7 12.12): chỉ còn đổi 2 hằng
<!-- Việc thường [Th]. Chat App KH 11.12 19:30. -->
## Mục tiêu
Lần gộp cuối KH-CS-2 chỉ đổi `src/chinhSach.js`: `PHIEN_BAN_CHINH_SACH = 2`, `BAT_DIEU_KIEN = true`. Ô Email / Giới tính ở Hồ sơ tự bật theo số chính sách.
## Phạm vi
cong_cu/thu_KHCS2SAN.js (mới), src/noiDung/nd/taiKhoan.js (`hien.hoso.thongTinThem` macDinh = PHIEN_BAN_CHINH_SACH >= 2), cong_cu/thu_KHHOSO1.js (đọc số từ mã; ca TẮT đặt công tắc tắt rõ),
cong_cu/thu_KHCHUMA1.js (CHUA_DONG_Y theo BAT_DIEU_KIEN — câu loi.CHUA_DONG_Y_DK).
## Bài thử cũ sửa
- cong_cu/thu_KHHOSO1.js — A5 đọc số chính sách từ mã (bản 1 → TẮT như cũ, bản 2 → BẬT); phần Chromium ca TẮT đặt bản nội dung tắt rõ ràng; số ca không đổi
- cong_cu/thu_KHCHUMA1.js — A5/K5: CHUA_DONG_Y khi bật Điều kiện dùng câu loi.CHUA_DONG_Y_DK (hành vi KH-DKGD); số ca không đổi
## Nghiệm thu
- A1 trạng thái hiện tại (bản 1, tắt): mọi bài xanh như trước.
- A2 tạm đổi 2 hằng (bản 2, bật): `KHONG_TRINH_DUYET=1 kiem_tra_truoc_khi_giao.js` 138/0; Chromium KHHOSO1 78/0 (cả hai trạng thái).
