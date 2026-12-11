# App KH → POS (chép chat iPhone) · T6 11.12.2026 09:50 (sửa 10:20: câu 2.6 tách Đăng xuất / "Để sau" cho đúng với App — soát độc lập)
# Chủ quán chốt 2 câu: máy iPhone dùng chung = A · chân trang = A

## 1. Máy iPhone dùng chung (KH-MAY-CHUNG) — chủ quán chọn A
Ca: khách A đã bật thông báo trên iPhone, bị thoát phiên (hết 30 ngày / bấm "Để sau" ở màn Đồng ý), rồi khách B đăng nhập cùng máy → máy vẫn nhận tin đơn của A.

**App KH làm (gộp hôm nay, trước 20:00):**
- App iPhone: máy từng bật thông báo thì App giữ một cờ trên máy (`kh_may_tung_bat`, chỉ "1" — không số, không mã). Khách KHÁC đăng nhập → App lấy mã máy (không hỏi quyền)
  rồi `POST /thiet-bi { loai: 'apns', token, cho_phep: { don_san_sang: false } }` — đúng như web đang làm với `endpoint`.
- "Để sau" ở màn Đồng ý: App gọi `DELETE /thiet-bi/:id` TRƯỚC khi bỏ token (máy thôi nhận tin). Chính khách đó đăng nhập lại + đồng ý → App tự đăng ký lại như cũ (không phải bật lại).
- Khách đăng nhập mà CHƯA đồng ý Chính sách: App gửi `cho_phep false` (không bật tin cho người chưa đồng ý); đồng ý xong App gửi lại theo lựa chọn của khách.

**Nhờ POS:**
1. **Không cần việc mới ở máy chủ** nếu đúng hợp đồng v38 ("Gửi lại CÙNG `token` … máy đó đang thuộc khách khác → chuyển sang khách đang đăng nhập") — đây chính là đề xuất
   "gỡ token trùng khỏi khách cũ" của chat iPhone. Nhờ POS **xác nhận bằng một dòng** rằng đường `apns` cũng chuyển (không tạo dòng thứ hai cho khách B, khách A không còn máy đó).
   Nếu chưa chuyển với `apns` → báo App ngay, App ghi rủi ro vào bảng tiến độ.
2. **Một câu cho Chính sách bản 3, mục 2.6** (POS soạn, chủ quán duyệt cùng Điều kiện GD chung). App đề xuất, đặt sau đoạn "Khi bạn bật, điện thoại hoặc trình duyệt cấp cho App một mã…":
   > Mã nhận thông báo gắn với máy: khi một người khác đăng nhập tài khoản của họ trên cùng máy, máy chuyển sang tài khoản đó ở trạng thái tắt thông báo và bạn không còn nhận tin trên máy này.
   > Khi bạn đăng xuất, máy thôi nhận tin; đăng nhập lại thì bạn bật lại trong App. Khi bạn chọn "Để sau" ở màn đồng ý Chính sách, máy thôi nhận tin cho tới khi bạn đăng nhập và đồng ý lại.
   POS gửi lại chữ chốt (trong bản SACH) → App chép vào `src/noiDung/coDinh/chinh_sach_v2.md` ở lần gộp cuối T7 12.12 (bản 3 chưa phát hành nên chưa có khách đồng ý nội dung cũ).

## 2. Chân trang web (KH-CHAN-TRANG-2) — chủ quán chọn A
Khối thông tin hộ kinh doanh chỉ hiện ĐẦY ĐỦ ở cuối **Trang chủ** (NĐ 52/2013 sửa bởi 85/2021: công bố trên trang chủ). Các trang khác (Chính sách, Menu, Giỏ, Ưu đãi…) **bỏ chân trang**.
Trang `/ve-tu-quy-duong` giữ nguyên. App iPhone vẫn không có chân trang. Không đổi `/api/kh`.

## 3. Hợp đồng TẠM 4 việc (nhờ trong thư 10.12b, hạn 10:00 hôm nay)
SO-DIA-CHI-1 · THONG-BAO-KM-1 (`/thong-bao/chung`, `/ma-san-sale`) · NHAN-MON-1 · VOUCHER-3 — App chưa thấy thư. Có đoạn "Ghi chú v4x TẠM" trên nhánh thì gửi luôn
(chép nguyên cũng được) để App dựng sẵn chiều nay.

Không đổi `/api/kh`.
