# KH-NHAP-PHONG-2 — iPhone: chạm ô nhập KHÔNG được phóng to màn (chắc chắn), không đổi cỡ chữ demo

<!-- Chat App KH soạn 06.12.2026 13:50. **Opus**, việc giao diện thường, KHÔNG chờ duyệt kế hoạch (chủ quán 05.12 13:22: chat duyệt thay).
     Nguồn: chủ quán báo 06.12 12:24 (qua thư POS `YEU_CAU_POS_GUI_APPKH_06122026.md` mục 1): "app vẫn bị zoom lên xong rồi không quay về hiển thị full màn hình, rất khó chịu".
     Đã có: KH-GD-1 (`src/giaoDien/giaoDien.css` ~dòng 141: mọi ô nhập 16px, độ ưu tiên (1,1,1)); KH-IOS-WEB-5 + KH-NHAP-PHONG-1 (`src/khungNhin.js`: rời ô nhập / quay lại App
     → tạm `maximum-scale=1` rồi trả lại). Vẫn còn phóng → hai cách cũ chưa đủ. Chủ quán 06.12 10:00 chọn GIỮ chữ như demo — việc này KHÔNG đổi cỡ chữ nào.
     Đọc CLAUDE.md §5, `src/khungNhin.js`, `src/main.jsx`, `index.html` (thẻ meta viewport), `src/iphone.js` (`trongAppIphone`), `cong_cu/thu_KHNHAP1.js`, `cong_cu/thu_KHIOSWEB5.js`. -->

## Vì sao
Safari iPhone (và khung App iPhone) tự phóng to khi chạm ô nhập có chữ < 16px, và không tự thu lại. Cách chắc chắn được dùng rộng rãi: trên máy iOS, thẻ meta viewport
LUÔN có `maximum-scale=1` — iOS (từ iOS 10) vẫn cho khách chụm hai ngón để phóng (Apple bỏ qua maximum-scale với thao tác của người dùng) nhưng KHÔNG tự phóng khi chạm ô nhập.
Android Chrome thì tôn trọng maximum-scale (khoá chụm phóng) → KHÔNG đặt trên Android.

## Quyết định (chat chốt 06.12, chủ quán dặn "duyệt luôn")
1. **Một hàm ở `src/khungNhin.js`** (vd `laMayIOS(navigator)`: iPhone / iPad / iPod theo `userAgent`, cả iPadOS báo "Macintosh" mà có `maxTouchPoints > 1`; hoặc `trongAppIphone()`)
   và lúc mở App (`theoDoiKhungNhin` hoặc hàm gọi từ `main.jsx`) thêm `maximum-scale=1` vào thẻ meta viewport CỐ ĐỊNH trên máy iOS. Máy khác: không đổi thẻ meta.
2. `chuanLaiKhungNhin` (KH-IOS-WEB-5) hiện tạm thêm rồi TRẢ LẠI nội dung đã lọc `maximum-scale` → trên iOS sẽ xoá mất bản cố định. Sửa: trên iOS giữ `maximum-scale=1`
   (không lọc bỏ); máy khác giữ cách cũ. Giữ đường rời ô nhập (KH-NHAP-PHONG-1) làm lớp dự phòng.
3. **Rà toàn bộ ô nhập** (mọi tuyến `src/duongDan.js` + bảng nổi: tìm món, ghi chú giỏ / món, địa chỉ giao, mã giảm, mã thẻ quà, đăng nhập / mật khẩu / PIN, hồ sơ, kế hoạch /
   nhắc việc, văn khấn, trắc nghiệm, /admin bảng sửa): cỡ chữ TÍNH RA (getComputedStyle) của mọi ô gõ chữ ≥ 16px HOẶC ghi vì sao nhỏ hơn. Bảng kết quả vào `trang_thai.md`.
   Thấy ô < 16px mà không phải do demo → ghi `## Phát hiện` (KHÔNG đổi cỡ chữ — chủ quán chọn giữ demo; cách 1 đã chặn phóng).
4. Không thêm thư viện, không đổi cỡ chữ / CSS giao diện.

## Nghiệm thu
- A1 Máy iOS (giả `userAgent` iPhone, iPad, iPadOS "Macintosh"+cảm ứng, khung App iPhone): sau khi mở App thẻ meta có `maximum-scale=1`; sau `chuanLaiKhungNhin` (cả lúc đang phóng) VẪN có.
- A2 Android / máy tính: thẻ meta KHÔNG có `maximum-scale` lúc mở; `chuanLaiKhungNhin` làm như cũ (tạm thêm rồi trả lại) — bài `thu_KHIOSWEB5`, `thu_KHNHAP1` vẫn xanh (sửa bài cũ nếu khoá cứng hành vi cũ trên iOS — ghi `## Bài thử cũ sửa`).
- A3 Bảng rà ô nhập (mục 3) ở 390 px, đủ các màn liệt kê, có số px từng ô.
- A4 `index.html` không đổi (viewport gốc vẫn là `width=device-width, initial-scale=1.0, viewport-fit=cover`).

## Kiểm
- K1 Bài mới `cong_cu/thu_KHNHAP2.js` (hàm thuần với `navigator` / `document` giả + ca Chromium đặt userAgent iPhone): đỏ trên gốc, xanh sau.
- K2 `dot_bien_tay.js` ≥ 4: bỏ dòng thêm maximum-scale · đặt cả trên Android · `chuanLaiKhungNhin` lọc mất bản cố định trên iOS · nhận nhầm iPadOS.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`); `HEAD ĐÃ KIỂM`.
- K4 Thử tay trên iPhone (chủ quán, mở `tuquyduong.com`, đóng hẳn App / tải lại một lần cho bản mới): (1) Menu → chạm ô tìm món → màn KHÔNG phóng; (2) Giỏ hàng → ô ghi chú; Thanh toán →
  ô địa chỉ giao; Ví → ô nhập mã thẻ quà: KHÔNG phóng; (3) chụm hai ngón vẫn phóng to được, thả ra kéo về bình thường.

## Phạm vi
- viec/KH-NHAP-PHONG-2/**
- src/khungNhin.js
- src/main.jsx
- cong_cu/thu_KHNHAP2.js
- cong_cu/thu_KHNHAP1.js
- cong_cu/thu_KHIOSWEB5.js

## Bài thử cũ sửa
(máy ghi khi sửa bài cũ)

## Ngân sách
~40 dòng code + ~150 dòng thử. **Phương án đơn giản nhất đã xét:** một dòng thêm `maximum-scale=1` trên iOS lúc mở + không để `chuanLaiKhungNhin` gỡ nó.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG đổi cỡ chữ / CSS (`src/giaoDien/**`), KHÔNG sửa `index.html`, `src/api.js`, `public/**`, `thiet_ke/**`, `tu_chay/**`, `kiem_tra_truoc_khi_giao.js`; không sửa kho POS / iPhone.
- Chỉ push `git push -u origin viec/KH-NHAP-PHONG-2`. Không đụng `main`, không merge, không tạo PR.
