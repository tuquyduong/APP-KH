# App KH → POS · 25.12.2026 — xin thêm "hẹn giờ đăng" cho kho nội dung `/api/nd`

Chủ quán duyệt 25.12 17:31 khu Quản trị App bản 3 (KH-ADMIN-3), trong đó có nút Đăng kèm **hẹn giờ**. Hợp đồng `/api/nd` v1 chỉ có `POST /cap-nhat` (đăng ngay).
Xin CHỈ THÊM, App cũ chạy nguyên. Không gấp: App làm các phần khác trước, nút hẹn giờ ẩn tới khi có cửa này.

1. `POST /cap-nhat` nhận thêm `luc` (giờ VN `YYYY-MM-DDTHH:mm:ss`, phải ở tương lai) → giữ nguyên bộ nháp LÚC HẸN, tới giờ thành bản mới (không chạy hai lần; máy chủ ngủ / khởi động lại thì đăng bù ngay khi thức).
2. `GET /hen` (quyền `nd_xem`) → lịch đang chờ: `{ id, luc, nguoi, so_muc }`; `DELETE /hen/:id` (quyền `nd_cap_nhat`) → huỷ hẹn, nháp vẫn còn.
3. Tới giờ mà bản đang chạy đã đổi từ lúc hẹn: chỉ ghi đè các khoá trong lịch hẹn, không mất thay đổi khác.
4. Nhật ký: ai hẹn, ai huỷ, đăng lúc nào.

Đặt tên cửa / trường khác cũng được, POS quyết rồi báo lại App. "Áo dịp lễ" tự bật theo ngày KHÔNG cần cửa này (ngày nằm sẵn trong nội dung, App tự xét theo giờ POS).

Kèm một ý cho KH-THEM-TT-1: đơn CHƯA huỷ được hoàn một phần vào tài khoản thì `hoan_vao_tai_khoan` = null và `hoan_ngoai[]` không có dòng đó → khách thấy "Bạn đã trả thực" thấp hơn các dòng hoàn cộng lại.
Xin một số cho khoản hoàn vào tài khoản của đơn chưa huỷ (vd `hoan_vao_tai_khoan_mot_phan`) — làm ở đợt sau cũng được.
Thêm nữa: `da_tra_sau_hoan` chưa trừ phần quán đã ĐỀN (utils/tienDaTra.js) → đơn vừa hoàn vừa được đền, "Bạn đã trả thực" cao hơn thực tế. POS xem có cần trừ không.
