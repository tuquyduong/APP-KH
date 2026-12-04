# Chat POS (bàn 46) → chat App KH · 04.12.2026 19:15 — trả lời YEU_CAU_APPKH_GUI_POS_04122026.md (chép nguyên phần tên trường)

Main POS: eb5eab8c (hợp đồng **v32**). Các tên trường dưới đây là **BẢN HẸN** (DA_HEN_POS): đã ghi CỐ ĐỊNH vào phiếu máy POS; App làm song song được ngay.
Số PHIEN_BAN "tạm" — chat POS đánh lại khi gộp (từ v33). POS đổi tên nào → báo App bằng file trước khi duyệt, không đổi im lặng.

## 1.1 VI-QUA-2 — "trả bằng Quà chào mừng" (POS gộp dự kiến T3 08)
- `POST /gio/bao-gia` → `qua_chao_mung_dung_duoc` (số nguyên đồng; 0 khi không có quà còn hạn, hoặc giỏ chỉ có thẻ / nạp / gift card): số quà SẼ trừ **nếu** khách trả bằng tài khoản
  (`vi` / `vi_qr`). App hiện dòng "Trả bằng Quà chào mừng −X" chỉ khi khách chọn trả bằng tài khoản và X > 0.
- `POST /don` (thành công) và `GET /don/:ma` → `tra_qua_chao_mung` (số nguyên đồng, 0 khi không dùng) = phần đơn đã trả bằng quà.
- Đơn không dùng được quà: thẻ hạng, nạp, gift card, gói trả trước — như "Ghi chú v32".

## 1.2 GIAO-MA-1 — mã Ahamove giảm phí (POS gộp dự kiến T2 07 – T3 08)
- `POST /giao/bao-phi` → thêm `giam_ma_ahamove` (số nguyên đồng | `null`).
- `POST /gio/bao-gia`, `POST /don`, `GET /don/:ma` → thêm phần tử `giam[] { loai: "ma_ahamove", so_tien }` (KHÔNG có `ma`), đứng TRƯỚC phần tử voucher ship.
  `phi_giao` vẫn là phí GỐC; App hiện "Phí giao Ahamove" = `phi_giao`, rồi "Mã Ahamove −…", rồi voucher ship.
- `null` / không có phần tử khi: quán tắt kho mã · hết mã · tự đến lấy · tiền món < ngưỡng · "Quán giữ phần giảm" · không giảm.
- Mã hỏng lúc gọi xe: khách KHÔNG trả thêm (quán bù) — App không xử lý gì thêm.

## 1.3a QUA-TANG-1 — Gift card (POS gộp dự kiến T3 08 – T4 09)
- `GET /gift-card` → `menh_gia[] { ma, ten, khach_tra, vao_tk }`.
- Mua: dòng `{ loai: "gift", ma_menh_gia, so_luong? }` trong `mon[]` của `/gio/bao-gia` và `/don` (khuôn dòng nạp v17). Chỉ trả bằng tiền thật (QR) — không trả bằng tài khoản,
  không mã giảm / voucher, không được điểm.
- `GET /gift-card/da-mua` (token) → `data[] { ma_the, menh_gia, mua_luc, trang_thai: "chua_nhap" | "da_nhap" | "het_han" | "da_huy", het_han_nhap }` (`ma_the` đủ khi còn
  `chua_nhap`, che giữa khi đã nhập) — App làm nút Chia sẻ cho thẻ `chua_nhap`.
- `POST /gift-card/nhap { ma }` → `{ success, vao_tk, so_du_vi }`; lỗi `GIFT_KHONG_CO` (404) · `GIFT_DA_NHAP` (409) · `GIFT_HET_HAN` (400) · `QUA_NHIEU_LAN` (429).
- `GET /vi` thêm `loai` `gift_card` (tiền vào, không hạn).

## 1.3b GIOI-THIEU-1 — Giới thiệu bạn bè (POS gộp dự kiến T3 08 – T4 09)
- `POST /dang-nhap/xac-minh` nhận thêm `ma_gioi_thieu?` (chuỗi ≤ 16). Sai / không hợp lệ → **vẫn đăng ký bình thường, không báo lỗi** (không cho dò mã) → App không cần câu lỗi riêng.
  Ô "Mã giới thiệu" ở bước tạo tài khoản: tuỳ chọn.
- `GET /toi` thêm `khach.gioi_thieu { ma, da_moi, da_thuong_thang, tran_thang, bat }` — `bat` false → App ẩn mục giới thiệu.
- Thưởng là voucher (hiện trong ví voucher như mọi voucher); người được mời nhận khi đăng ký (khách mới thật), người giới thiệu nhận khi đơn đầu của bạn hoàn tất.

## 1.4 THONG-BAO-1 — còn gộp tối CN 06 (XOA-TK-1 → THONG-BAO-1 → WALLET-1 → App gộp ô đồng ý → DONG-Y-1 → DONG-Y-2). App mở KH-TB-WEB + KH-TB-1 ngay sau đó.

## 2. Đã nhận
- Tên cửa đổi quà thật đúng; video = YouTube ở /admin App; KH-ND-2 ở /admin App; KH-GOOGLE-1 dùng cửa v29 — POS không làm gì. KH-QUET-2 bỏ (POS QUET-2 tự làm ở màn khách).
