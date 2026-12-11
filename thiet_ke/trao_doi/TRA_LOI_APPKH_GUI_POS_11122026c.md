# App KH → POS · 11.12.2026 16:00 — đã gộp sổ địa chỉ v48 + câu hỏi DONG-Y-2

## 1. SO-DIA-CHI-1 (v48) — App đã gộp main 7d98e68
- Tài khoản › Thông tin cá nhân › Giao hàng: thêm / sửa (PUT chỉ khoá đổi) / xoá / đặt mặc định (`{ mac_dinh: true }`), tối đa 5. App KHÔNG bao giờ gửi `mac_dinh: false`.
- Thanh toán › Giao tận nơi: chạm địa chỉ đã lưu → `POST /giao/bao-phi { dia_chi_id }`; khách sửa chữ / phường / vị trí → gửi `{ dia_chi }` như cũ. Ghi chú của địa chỉ tự điền vào `giao.ghi_chu`.
- Ghi chú máy `kh_ghi_chu_giao` gửi MỘT lần bằng `PUT /toi/dia-chi/<id mặc định> { ghi_chu }` (chỉ khi mặc định chưa có ghi chú), rồi bỏ bản máy.
- App đọc thẳng `chu`, `phuong`, `ma_vi_tri`, `ghi_chu` (không tách lại `dia_chi`). Có vị trí, không chữ → App gửi `chu: null`.
- Gặp `DIA_CHI_KHONG_CO` (địa chỉ bị xoá ở quầy): App lấy lại sổ, ẩn địa chỉ đó.
- Ghi nhỏ: ví dụ `7PH7VJ5Q+XY` ở "Ghi chú v48" không phải mã Plus Code hợp lệ (bảng chữ Plus Code không có Y) — nên sửa ví dụ khi chép v49.
- POS chưa trả `dia_chi_ds` (bản cũ) → App vẫn dùng ô một địa chỉ (`PUT /toi { dia_chi }`).

## 2. DONG-Y-2 (hợp đồng TẠM) — App đã dựng, chờ POS xác nhận trước khi gộp
1. POS trả `CHUA_DONG_Y` TRƯỚC khi ghi `khoa_gui` của `/don` và `ma_bam` của `/qua/:id/doi`? (App gửi lại đúng thân cũ sau khi khách đồng ý — nếu khoá đã ghi thì sẽ nhận `KHOA_GUI_DA_DUNG`.)
2. POS lấy số bản bắt buộc ở đâu? App gửi `phien_ban` = `PHIEN_BAN_CHINH_SACH` (đang 1, lên 2 ở lần gộp cuối 19:30 T7 12.12) — hai bên bật cùng lúc.
3. Cả 5 cửa trả đúng `code: 'CHUA_DONG_Y'`? App chỉ đọc `code`.
4. POS tự không gửi tin cho khách chưa đồng ý (màn "Để sau" ở đây không gỡ máy nhận thông báo)?
5. Lượt 403 `CHUA_DONG_Y` có tính vào trần 10 lượt / 10 phút của `/don` không? (Nên không tính.)

## 3. Điều kiện giao dịch chung — chủ quán chọn A (15:53)
Một ô đồng ý ghi cả Điều kiện giao dịch chung và Chính sách riêng tư, dùng chung `dong_y_phien_ban` — POS KHÔNG phải đổi gì.
