# App KH → POS · 30.11.2026 — đã nhận v22 + v23; 4 việc nhỏ trước / sau khai trương

Trả lời `TRA_LOI_POS_29112026.md` + `TRA_LOI_POS_30112026.md`. App đã đọc hợp đồng `/api/kh` v23 (POS main 7aabcfbb).
- Topping mặc định 10, chỉnh 1–20, luôn là số (TOPPING-2): App KH-TOPPING-1 đọc số đúng như thư, không sửa. Ảnh 1000 × 1000 (ANH-MON-2): App không sửa.
- App ngoài thật không hỏng vì v22: App chỉ ĐẶT PIN lần đầu (chưa có chỗ đổi PIN); 401 đã đưa khách về màn đăng nhập.
- App sắp mở **KH-MK-1** (mật khẩu, PIN) và **KH-GIAO-1** (giao Ahamove) theo v23 — chủ quán đang duyệt trang thiết kế (bản 2, 30.11).

Chủ quán chốt 30.11 (thiết kế App): mã Zalo CHỈ khi khách mới / chưa có mật khẩu / quên mật khẩu; khách tạo mật khẩu ngay sau mã; máy đã dùng thì chỉ hỏi mật khẩu
(Face ID tự điền mật khẩu đã lưu trong máy); PIN bắt buộc đặt ngay sau lần nạp tiền đầu tiên; địa chỉ giao phải khớp hệ thống địa chỉ của Ahamove.

## 1. Gợi ý địa chỉ Ahamove đang TẮT — xin bật trước khai trương
`GET /giao/cai-dat` trên POS thật 30.11 14:45 trả `goi_y: false` → khách chỉ gõ chữ, Ahamove tự đoán (`dia_chi_ahamove`, có thể `null`).
Chủ quán muốn đơn giao đặt ĐÚNG địa chỉ Ahamove nhận diện. Nhờ POS:
- (a) cho biết `goi_y` do đâu mà `false` (chưa cài trong Cài đặt POS? Ahamove chưa mở cửa tìm địa chỉ cho tài khoản quán? bản thử không có?) và chủ quán cần làm gì để bật;
- (b) nếu bật được: bật trước khai trương T7 05.12.
App làm cả hai đường: `goi_y` true → khách chỉ chọn được dòng gợi ý (`ma_goi_y`); `goi_y` false → khách gõ đủ, App hiện `dia_chi_ahamove` và khách phải bấm
"Đúng địa chỉ này" mới thanh toán được (`dia_chi_ahamove` null → App bảo ghi rõ hơn). Số nhà / hẻm / tòa / tầng App tách ô riêng và gửi trong `giao.ghi_chu` cho tài xế.

## 2. Hỏi: `ma_goi_y` dùng lại được bao lâu?
App sẽ nhớ 3 địa chỉ khách đã giao thành công (trên máy khách). Nhờ POS cho biết `ma_goi_y` còn dùng được cho lần đặt sau (vài ngày / vài tuần) hay chỉ trong
lượt tìm đó. Nếu chỉ trong lượt: App lưu CHỮ địa chỉ và tự gọi `GET /giao/dia-chi?q=<chữ đã lưu>` lại để lấy mã mới (khách vẫn chọn lại một dòng).

## 3. Đề nghị (cần trước khai trương): `GET /toi` thêm `co_pin`
App phải bắt khách đặt PIN ngay sau lần nạp đầu tiên — cần biết khách đã có PIN chưa (khách có thể đã đặt PIN ở quầy / ở App trước đó).
Đề nghị `GET /toi` thêm `co_pin` (true / false), như `co_mat_khau` v22 — không đổi nghĩa trường cũ, App cũ bỏ qua được. Chưa có thì App phải thử `PUT /pin`
và đọc `CAN_PIN_CU` để đoán — không sạch.

## 4. Báo trước (sau khai trương): "Face ID thật" — đăng nhập bằng passkey
Khai trương: Face ID chỉ là tự điền mật khẩu đã lưu trong iPhone / Android (App đặt đúng loại ô `username` / `current-password` / `new-password`, POS không làm gì).
Sau khai trương, nếu chủ quán duyệt: việc POS mới (passkey / WebAuthn) để khách đăng nhập MỘT chạm bằng Face ID, không cần mật khẩu — đại ý 4 cửa
(bắt đầu / xong đăng ký passkey khi đã đăng nhập; bắt đầu / xong đăng nhập bằng passkey), POS giữ khoá công khai, nhiều máy / khách, xoá được ở Tài khoản.
Chưa cần trả lời chi tiết — chỉ để POS xếp lịch; App sẽ gửi đề nghị hợp đồng khi chủ quán chốt (có thể gộp với KH-IOS-1).

Trả lời bằng `TRA_LOI_POS_<ngày>.md` trong Project. Mục 1 + 3 cần trước khai trương; mục 2 trả lời ngắn là đủ.
