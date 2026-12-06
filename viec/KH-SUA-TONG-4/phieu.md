# KH-SUA-TONG-4 — Lỗi lặt vặt từ đợt rà toàn App (T-06, T-08, T-09, T-11, T-12)

<!-- Chat App KH soạn 07.12.2026 07:05. **Sonnet**, việc giao diện thường, KHÔNG chờ duyệt kế hoạch (chủ quán 05.12: chat duyệt thay).
     Nguồn: `viec/KH-THU-TONG-1/bao_cao_loi.md` (bảng lỗi, ảnh `so_anh/T-xx.png`). Chủ quán 07.12 06:49: "triển khai khoa học, không chồng chéo".
     CHẠY SONG SONG với KH-TB-WEB (đụng App.jsx, api.js, BieuTuong.jsx, TaiKhoan.jsx, TheoDoiDon.jsx, manNhom.js, nd/index.js, luuMay.js, sw.js, canTuPos.js, KiemKhop.jsx)
     → việc này KHÔNG sửa các tệp đó. Sau việc này: KH-SUA-TONG-1 (TheoDoiDon, ThanhToan, App.jsx, nd/donHang.js, thu_KHTONG1.js) — nên chỉ đổi ĐÚNG dòng cần ở nd/donHang.js.
     Đọc CLAUDE.md §1, §5, §6, §11 trước. Mỗi mục: đọc code thật trên main mới nhất — mục nào đã hết lỗi (việc khác sửa rồi) thì ghi "đã xong ở <việc / commit>" + ca thử chứng minh. -->

## Mục tiêu
Dọn 5 lỗi nhỏ máy rà toàn App tìm thấy, mỗi lỗi một ca thử. Không đổi tính năng.

## Nghiệm thu
- T-06 Biểu tượng `i-store` (`src/noiDung/bieuTuongMua.js`): `<path d>` hỏng (cung cuối thiếu toạ độ) → console báo lỗi mỗi lần vẽ, nửa dưới biểu tượng mất. Sửa đường vẽ cho hợp lệ,
  hình giống ý demo (cửa hàng mái + thân). Demo `thiet_ke/app_kh_demo.html` cùng lỗi → ghi vào `doi_chieu_demo.md` lý do khác demo: "demo hỏng đường vẽ (chat App KH duyệt 07.12)".
  Ca thử: mọi `d=` trong `bieuTuongMua.js` phân tích hợp lệ (số đủ cặp cho mỗi lệnh A/a); Chromium: không có lỗi console `attribute d` ở màn có biểu tượng này.
- T-08 Chính tả: nhãn danh sách đơn `dh.nhan.huy` "Đã hủy" → "Đã huỷ" (cùng kiểu "Huỷ đơn", "Đã huỷ" ở chỗ khác). Rà K4: mọi `macDinh` trong `src/noiDung/**` có "hủy" → "huỷ"
  (chỉ đổi chữ mặc định, không đổi khoá).
- T-09 Màn Hỗ trợ (`/taikhoan/hotro`) mở thẳng khi CHƯA có dòng liên hệ nào hiện được → không để màn trắng: hiện một câu ngắn (mục danh mục mới, sửa được ở /admin) và vẫn có nút quay lại.
  Đọc code trước: sau KH-IOS-WEB-2 màn đã có thêm dòng địa chỉ / Chính sách — nếu màn không còn trắng ở mọi trường hợp thì ghi "đã xong ở KH-IOS-WEB-2" + ca thử. Không sửa `App.jsx`.
- T-11 Máy tính: Tài khoản › Mật khẩu & mã PIN › Đặt mã PIN → gõ 4 số + Enter phải "Xác nhận" như chạm nút (hiện chấm đủ mà Enter không làm gì: `bam()` chặn Enter nổi lên `window`,
  `PinSheet` nghe ở `window`). Sửa nhỏ nhất ở `PinSheet.jsx` hoặc `bam.js`; mọi chỗ khác dùng `bam()` KHÔNG đổi hành vi (Enter trên dòng menu vẫn mở như cũ). Ca Chromium: gõ 1234 Enter
  → sang bước nhập lại; gõ lại 1234 Enter → xong.
- T-12 Giỏ hàng ở 360 × 844: nút "Tiếp tục · chọn cách nhận hàng …đ →" không xuống 2 dòng; chữ gợi ý ô mã khuyến mãi không bị cắt giữa chữ. So ảnh demo ↔ app ở 360 / 390 / 430 (CLAUDE.md §5);
  chỉ dùng giá trị CSS có trong demo (K9). Không đổi chữ mặc định nếu sửa được bằng bố cục; nếu chỉ còn cách rút chữ thì ghi `## Câu hỏi`, không tự đổi.
- K5 — luồng hợp lệ không đổi: giỏ, thanh toán, đặt PIN bằng chạm số, Hỗ trợ khi có liên hệ, /admin chạy như cũ (bài cũ xanh). Ảnh bài cũ chỉ đổi ở đúng chỗ mục sửa.
- Mọi thứ mới khách thấy có khoá danh mục + `data-nd`, sửa được ở /admin, tới được ở /admin (Đi tới màn → Chữ của màn này / Tìm chữ) — ghi các khoá đã thêm vào `trang_thai.md`.

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHSUATONG4.js` (phần thuần chạy được `KHONG_TRINH_DUYET=1`; phần Chromium cho T-06, T-09, T-11, T-12). Ca đặt tên theo mục (`T-06 …`). Đỏ trên gốc.
- K2 `viec/KH-SUA-TONG-4/dot_bien_tay.js` ≥ 1 đột biến / mục có code đổi, mỗi cái ĐỎ.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT (mốc `origin/main`); ảnh trước / sau vào `viec/KH-SUA-TONG-4/so_anh/`, `doi_chieu_demo.md`; `bang_chung_do.txt` (SỐ CA), `trang_thai.md`
  + `HEAD ĐÃ KIỂM: <SHA>`.

## Phạm vi
- viec/KH-SUA-TONG-4/**
- src/noiDung/bieuTuongMua.js
- src/noiDung/nd/donHang.js
- src/noiDung/nd/taiKhoan.js
- src/noiDung/nd/*.js
- src/pages/HoTro.jsx
- src/pages/GioHang.jsx
- src/components/PinSheet.jsx
- src/components/bam.js
- src/giaoDien/*.css
- cong_cu/thu_KHSUATONG4.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
- cong_cu/thu_*.js — bài cũ khoá cứng chữ "Đã hủy" hoặc ảnh giỏ 360 px (nếu có): chỉ đổi đúng ca đó, ghi tên bài + ca vào `trang_thai.md`.

## Ngân sách
~80 dòng code + ~250 dòng thử. Tệp cần sửa không có trong Phạm vi → `## Câu hỏi` (không tự thêm). **Phương án đơn giản nhất:** mỗi mục sửa tại chỗ, nhỏ nhất có thể.

## Đổi cấu trúc DB
không

## Thư viện mới
không
