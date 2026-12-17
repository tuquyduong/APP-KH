# KH-HOAN-NGOAI — hiện khoản quán hoàn NGOÀI tài khoản (tiền mặt / chuyển khoản) ở đơn
<!-- Việc thường [Th]. Tên trường POS chốt ở thư TRA_LOI_POS_GUI_APPKH_17122026.md mục 3 (HOAN-TIEN-2, đang soát vòng cuối, chưa gộp — sẽ là v60 hoặc v61).
     Như KH-ANH-NHAN (13.12): App đọc trường KHI CÓ, thiếu / sai kiểu thì không hiện gì → gộp trước an toàn, App cũ / POS cũ không đổi gì. Khi POS gộp: chép hợp đồng (KH-HD60/61) + kiểm khớp. -->
## Mục tiêu
1. `src/hoaDon.js` `hoanNgoai(don)`: đọc `don.hoan_ngoai` (mảng `{ so_tien, cach, luc }`; `cach` tien_mat | chuyen_khoan) → chỉ giữ khoản hợp lệ (số nguyên > 0, cach đúng một trong hai); thiếu / sai → [].
2. Chi tiết đơn + Lịch sử đơn: mỗi khoản một dòng "Quán đã hoàn 25.000 đ tiền mặt" / "… chuyển khoản" (App ghép từ `cach` + `so_tien` — POS dặn), Chi tiết đơn kèm giờ `luc`.
   Hiện ở MỌI trạng thái đơn (hoàn một phần thì đơn vẫn xong). Khoản hoàn vào tài khoản vẫn là dòng ví `hoan_don` như cũ — không đổi.
3. Chữ sửa được ở /admin (nhóm Đơn hàng): `dh.hoanNgoai.tien_mat`, `dh.hoanNgoai.chuyen_khoan`; ẩn / hiện `hien.don.hoanNgoai`.
## Phạm vi
viec/KH-HOAN-NGOAI/phieu.md
viec/KH-HOAN-NGOAI/bang_chung_do.txt
viec/KH-HOAN-NGOAI/trang_thai.md
src/hoaDon.js
src/pages/Don.jsx
src/noiDung/nd/donHang.js
cong_cu/thu_KHHOANNGOAI.js
cong_cu/no_chu_cung.txt
## Nghiệm thu
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: dh.hoanNgoai.tien_mat, dh.hoanNgoai.chuyen_khoan, hien.don.hoanNgoai — mục mới tới được ở /admin: Đi tới màn → Đơn hàng → Chữ của màn này / Tìm chữ.
- Thử tay (sau khi POS gộp HOAN-TIEN-2 và quán hoàn một đơn bằng tiền mặt): Tài khoản → Lịch sử đơn → thấy "Quán đã hoàn … tiền mặt"; mở đơn thấy cùng dòng kèm giờ.
