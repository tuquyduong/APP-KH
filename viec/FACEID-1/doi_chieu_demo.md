# KH-FACEID-1 — đối chiếu demo "Demo Face ID van tay.jpg" (7 màn, chủ quán duyệt 25.12)
Ảnh: so_anh/ — App dựng thật + POS thật cục bộ, khách thử.
| Màn | Đã làm | Khác demo / lý do |
|---|---|---|
| 1. Mật khẩu & mã PIN, đang tắt (`1_tai_khoan_tat`) | mục "Đăng nhập nhanh" trên cùng, nút gạt tắt, phụ đề "Không phải gõ mật khẩu mỗi lần vào App" | — |
| 2. Hộp xác nhận của máy | của Apple / Google, App không vẽ | — |
| Hỏi mật khẩu khi gạt bật (`2_hoi_mat_khau`) | ô "Nhập mật khẩu để bật" + nút "Bật" dưới nút gạt; bật từ bảng mời thì không hỏi (vừa gõ) | KHÔNG có trong demo — thêm theo soát bảo mật 25.12, chờ chủ quán xem |
| 3. Đã bật (`3_da_bat`) | nút gạt sáng, "Đang bật trên máy này", "✓ Đã bật" | — |
| 4. Đăng nhập khi máy đã bật (`4_dang_nhap`, `_375`, `_430`) | nút lớn ở trên, "hoặc dùng mật khẩu", form cũ, Đăng nhập thành nút viền | — |
| 5. Máy không dùng được (`5_*`) | ẩn hết, như hôm nay | — |
| 6. Android (`6_android_dang_nhap`) | cùng một chữ, cùng biểu tượng | — |
| 7. Mời bật sau khi đăng nhập bằng mật khẩu (`7_moi_bat`) | bảng dưới lên, "Bật Face ID / vân tay" / "Để sau"; một lần / máy | công tắc riêng `hien.faceid.moi` |
| Nhường bảng khác (`8_qua_chao`, `9_vi_dat_pin`) | đang báo quà / bắt đặt PIN → không mời, lần sau mời | — |
| Quán đã gỡ máy (`loi_da_go`) | câu của POS hiện ở ô lỗi có sẵn, nút biến mất | demo không vẽ trạng thái này (a) |
Màu, cỡ chữ, bo góc: biến của demo App; CSS riêng `src/giaoDien/face_id.css`, tiền tố `fd-`.
