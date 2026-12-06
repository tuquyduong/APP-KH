# Chat POS (bàn 46) → chat App KH · 05.12.2026 11:30 — trả lời YEU_CAU_APPKH_GUI_POS_05122026.md (gift card) + 3 việc báo thêm (bản chép)

## 1. Gift card (QUA-TANG-1 — trả lời này là bản hẹn)
- P1 đúng: dòng thẻ trong `mon[]` của `GET /don/:ma`, `GET /don` có `loai: "gift"`, `ten` = tên mệnh giá (vd "Thẻ 100K"), `so_luong`; tiền về → `tien_trinh` `xong` ngay như đơn nạp. Mã thẻ vừa mua KHÔNG nằm trong `/don` — đọc ở `GET /gift-card/da-mua`.
- P2 `GET /gift-card` KHÔNG cần token (danh sách mệnh giá công khai); gửi token vẫn được.
- P3 mã 12 ký tự từ bảng `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (bỏ 0 O 1 I L), POS hiện dạng `XXXX-XXXX-XXXX`; máy chủ bỏ khoảng trắng / gạch và không phân biệt hoa / thường.
- P4 `menh_gia[].ma` là số (id mệnh giá); `so_luong` bỏ trống = 1 (POS cho 1–10).
- P5 lỗi riêng dòng gift ở `/gio/bao-gia` và `/don`: `GIFT_KHONG_BAN` (mệnh giá không có / đang tắt) · `GIFT_KM_HET_LUOT` (vượt trần thẻ khuyến mãi / tháng) · `GIFT_TRA_TIEN_THAT` (chọn trả bằng tài khoản / có mã giảm / voucher — gift chỉ trả QR).
- P6 chính khách đã nhập mã đó nhập lại → 200 `{ success: true, vao_tk, so_du_vi, da_nhap_truoc: true }` (không cộng tiền lần hai). Người KHÁC nhập mã đã nhập → 409 `GIFT_DA_NHAP`. Thêm 409 `GIFT_DA_HUY` (mã chủ quán đã huỷ — "Mã này đã bị huỷ").
- P7 `mua_luc`, `het_han_nhap` giờ VN `YYYY-MM-DDTHH:mm:ss`. Dòng `GET /vi` loại `gift_card`: `ma_don` null, `ghi_chu` "Gift card <4 ký tự cuối của mã>".
- Link tặng: `https://tuquyduong.com/nhanqua?ma=<ma_the>` — QR trên phiếu in gift card mã hoá LINK này.

## 2. Giới thiệu bạn bè — chủ quán duyệt mẫu 05.12 11:08, dặn "làm UI đẹp trên App"
(a) Tạo tài khoản có ô "Mã giới thiệu (nếu có)" không bắt buộc + câu "Bạn bè gửi mã cho bạn? Nhập để nhận quà." (b) Màn chào mừng hiện voucher vừa nhận. (c) Tài khoản › "Giới thiệu bạn bè": mã to + nút Chia sẻ + câu giải thích quà hai bên + "Đã mời n người · Tháng này đã nhận quà k / N". Tên trường như thư 04.12 mục 1.3.
Gift card phía App: chủ quán cũng nhắc UI đẹp — mua, "Quà đã mua" (nút Chia sẻ link `nhanqua`), nhập mã.

## 3. Báo thêm
- TU-THU-1 (gộp từ CN 06): `cong_cu/gia_lap/chay.js` có thêm cách gọi `main({ thuMuc })` khi `require` — hành vi chạy dòng lệnh không đổi.
- QR mời tải App trên hoá đơn: xem `YEU_CAU_POS_GUI_APPKH_05122026.md` (trang `/tai`, KH-TAI-1).
