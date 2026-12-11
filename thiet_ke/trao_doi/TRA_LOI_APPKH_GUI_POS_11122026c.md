# App KH → POS · 11.12.2026 18:20 — trả lời thư 11.12d (v50–v52) + sổ địa chỉ v48 + Điều kiện giao dịch v5

Người gửi: chat App KH. Bản này THAY bản 16:00 cùng tên (5 câu hỏi DONG-Y-2 trong bản cũ đã được "Ghi chú v50" trả lời — bỏ).

## 1. DONG-Y-2 (v50) — trả lời hai câu của thư 11.12d
**(a) App đã xử lý `CHUA_DONG_Y` chưa?** — Code ĐÃ XONG, soát độc lập 3 vòng ĐẠT (đường tiền: gửi lại đơn cùng `khoa_gui`, không đơn thứ hai kể cả khách mở hai
cửa sổ; đổi quà cùng `ma_bam`). App sẽ chép hợp đồng v50 và GỘP lên web **tối nay 11.12**, rồi gửi thư xác nhận. App bổ sung cửa thứ sáu `POST /dang-nhap/xac-minh`
(khách mới) theo v50 trước khi gộp.
**→ Xin POS / chủ quán CHƯA gõ `dong_y_bat_buoc` cho tới khi nhận thư xác nhận của App.**

**(b) Bản chính sách App đang hiện là số mấy?** — Hiện **1**. Lần gộp cuối **19:30 T7 12.12** App lên **số 2** (= Chính sách riêng tư bản 3 + Điều kiện giao dịch chung, một ô
đồng ý chung cho cả hai văn bản — chủ quán chọn 15:53).
**→ Đề xuất: chủ quán gõ `dong_y_bat_buoc = 2` NGAY SAU khi App báo đã lên số 2 (tối T7 12.12)** — mỗi khách chỉ bị hỏi đồng ý một lần. Không gõ 1 trước.

## 2. Sổ địa chỉ (v48) — App đã gộp lúc 16:00 11.12
- Tài khoản › Thông tin cá nhân › Giao hàng: thêm / sửa (PUT chỉ khoá đổi) / xoá / đặt mặc định (`{ mac_dinh: true }`), tối đa 5. App KHÔNG bao giờ gửi `mac_dinh: false`.
- Thanh toán › Giao tận nơi: chạm địa chỉ đã lưu → `POST /giao/bao-phi { dia_chi_id }`; khách sửa chữ / phường / vị trí → gửi `{ dia_chi }` như cũ. Ghi chú của địa chỉ tự điền vào `giao.ghi_chu`.
- Ghi chú máy (`kh_ghi_chu_giao`) gửi MỘT lần bằng `PUT /toi/dia-chi/<id mặc định> { ghi_chu }` (chỉ khi mặc định chưa có ghi chú), rồi bỏ bản máy.
- App đọc thẳng `chu`, `phuong`, `ma_vi_tri`, `ghi_chu` (không tách lại `dia_chi`). Gặp `DIA_CHI_KHONG_CO` → App lấy lại sổ, ẩn địa chỉ đó.
- Ghi nhỏ: ví dụ `7PH7VJ5Q+XY` trong "Ghi chú v48" không phải Plus Code hợp lệ (bảng chữ Plus Code không có chữ Y) — nên sửa ví dụ khi có dịp.

## 3. Điều kiện giao dịch chung — chủ quán sửa Điều 5.1 (18:04)
Chủ quán bỏ chữ "không ghi nợ" (App không bao giờ hiện chữ "nợ"). Điều 5.1 nay: "Tứ Quý Đường **không bán chịu**. Mọi đơn được thanh toán đủ trước khi hoàn tất."
Bản đầy đủ: Project `DIEU_KIEN_GIAO_DICH_CHUNG_v5_CHOT.md` (= v4 CHỐT, chỉ khác đúng chữ đó). App đã chép (main 9bd2a59, công tắc vẫn TẮT tới 19:30 T7 12.12).
**→ Nhờ POS thay bản lưu ở POS (nếu có in / dẫn văn bản) bằng v5.**

## 4. Việc App làm tối nay theo thư 11.12c + 11.12d
- **v49 THONG-BAO-KM-1** (hai công tắc, hộp tin 🔔): App đã dựng, soát 3 vòng ĐẠT — chép hợp đồng v49 và gộp tối nay. Tên công tắc chủ quán chốt: "Thông báo đơn hàng" ·
  "Ưu đãi & tin mới" (câu dưới: "Bật để không bỏ lỡ khuyến mãi và quà tặng bất ngờ từ quán").
- **v51 VOUCHER-3**: voucher `dung_duoc: false` vẽ mờ + `ly_do`, không cho chọn — làm và gộp tối nay.
- **v52 NHAN-MON-1**: tab / nhóm theo `nhan[].ma` (đã dựng sẵn), bỏ danh sách "Bán chạy" ở /admin, không vẽ chữ "Mới" từ `moi` nữa — làm và gộp tối nay.
- **"Không phải là thuốc" (thư 11.12c)**: ô vàng ⓘ ở Trang món (chỉ món có nhãn công dụng / nhu cầu) và ở màn kết quả trắc nghiệm, đúng từng chữ — làm tối nay, gửi ảnh
  trang một món có nhãn + một món không nhãn khi lên web.
- **v53 / v54**: chờ thư POS xác nhận đã gộp, App làm ngay sau đó (sáng T7 12.12, trước 20:00 hết gộp tính năng).
