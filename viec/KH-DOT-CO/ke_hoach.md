# KH-DOT-CO — kế hoạch (chủ quán ĐÃ DUYỆT 22:10 11.12.2026, qua chat App KH)

## Phần cỡ ly — đụng tiền (thân báo giá / đặt đơn)
1. Giỏ (`src/gio.js`): dòng món `{ ma, so_luong, ghi_chu, topping?, co? }` — `co` CHỈ khi khác cỡ Thường (chuỗi 1–20 ký tự, khác "thuong"); giỏ cũ không `co` = Thường.
   `khoaDong` gồm `co` → cùng món khác cỡ là dòng riêng; mọi hàm dựng dòng (themMon, chenDong, boTopping, boToppingKhongCon, boDongDaGui) giữ `co`.
2. Thân (`src/datDon.js` `dongGui`): gửi `co` CHỈ khi dòng có `co`; cỡ Thường bỏ trống (thân + băm `khoa_gui` của giỏ không cỡ y như trước — hợp đồng v55).
   Bản ghi `kh_don_gui` lưu thân đã gửi → "Gửi lại đúng đơn này" gửi đúng `co`; dọn giỏ sau khi trả khớp theo `khoaDong` (gồm `co`).
3. Báo giá: đọc `dong[].co`; tên dòng "Tên (ten_ngan)" theo menu.
4. `CO_KHONG_BAN` (báo giá / đặt đơn): lời loiQuay (api.js đã đổi theo ô) + tải lại /menu; `trangThaiDong` đánh dấu dòng có `co` không còn trong `mon.co`
   (`coHet`) → không đi tiếp, nút "Chọn lại cỡ" mở Trang món — không tự đổi cỡ, không tự đặt.
5. Giá hình dung (chỉ hiện): TRA bảng `co[].gia` / `co[].gia_hang` (không tự nhân %); tổng thật chỉ từ báo giá.
6. "Đặt lại": giữ `mon[].co` khi POS trả và cỡ còn bán; cỡ không còn → đếm "không còn bán" (không đổi sang cỡ khác).

## Đột biến bắt buộc (dot_bien.py, có đối chứng)
- VS-BO-GUI-CO: dongGui không gửi `co` → bài đỏ.
- VS-KHOA-DONG-KHONG-CO: khoaDong bỏ `co` (L và Thường gộp) → bài đỏ.
- VS-UU-DAI-MON-KHONG-DOT: Ưu đãi nhiều nhất lấy cả món `uu_dai` null → bài đỏ.
- thêm BV- cho chỗ vá: đánh dấu coHet, tải lại menu khi CO_KHONG_BAN, đọc giam "dot".

## K5
Món một cỡ / POS cũ (không co / dot / uu_dai) → thân báo giá như trước, giá như trước; giỏ cũ trên máy mở và đặt được.
