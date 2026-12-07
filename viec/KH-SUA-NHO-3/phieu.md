# KH-SUA-NHO-3 — Ba lỗi nhỏ phát hiện hôm nay: thanh sửa /admin + lời báo nổi đè thanh dưới mới, 401 về muộn xoá phiên mới

<!-- Chat App KH soạn 07.12.2026 12:25. **Sonnet**, việc thường, KHÔNG chờ duyệt kế hoạch (chủ quán 05.12: chat duyệt thay).
     Nguồn: Phát hiện của KH-THANH-DUOI-1 (`viec/KH-THANH-DUOI-1/trang_thai.md`) và KH-TB-WEB (`viec/KH-TB-WEB/trang_thai.md`).
     CHẠY SONG SONG với KH-TN-3 (sửa TrangChu, TracNghiemKetQua, monPos, nd/trangChu, nd/tienIch, nd/taiKhoan, manNhom, goi_y.css) → việc này KHÔNG sửa các tệp đó. -->

## Mục tiêu
Không thứ gì đè lên thanh tab dưới (đã to hơn từ KH-THANH-DUOI-1) trên iPhone; khách đăng xuất rồi đăng nhập lại nhanh không bị mất phiên mới.

## Nghiệm thu
- A1 Thanh "Chế độ sửa" của /admin (`.cms-bar`, `src/giaoDien/che_do_sua.css` — `bottom:86px` cứng) nằm TRÊN thanh tab dưới ở mọi cỡ màn điện thoại, kể cả iPhone có vùng an toàn:
  đáy thanh sửa = chiều cao thanh tab (`var(--thanh-cao)` của `src/giaoDien/thanh_duoi.css`) + khoảng hở như cũ (86 − 52,5 ≈ 33 px → đặt tên biến). Màn rộng ≥ 1024 px không đổi.
- A2 Lời báo nổi `.toast` (`src/giaoDien/demo_tracnghiem.css` — `bottom:96px` cứng) cũng nằm trên thanh tab với khoảng hở như cũ (96 − 52,5 ≈ 43 px). Màn rộng không đổi.
  Cách làm: ghi đè ở MỘT chỗ (ưu tiên `thanh_duoi.css`, dùng `:where()` nếu bài `thu_KHSUA1` cấm định nghĩa lại lớp gốc) — KHÔNG rải số mới; không sửa `demo_1.css`.
- A3 `src/api.js` dòng ~91: trả lời 401 về MUỘN của một lệnh gửi bằng token CŨ (khách đã đăng xuất rồi đăng nhập lại / phiên đã đổi) KHÔNG được xoá token MỚI và KHÔNG gọi `khiHetPhien()`.
  Chỉ xoá khi token dùng cho lệnh đó vẫn là token hiện tại (hoặc đời phiên — biến "đời phiên" ở đầu tệp — chưa đổi). 401 của token hiện tại: như cũ.
- K5 — luồng hợp lệ không đổi: 401 thật vẫn báo hết phiên (KH-SUA-TONG-1), đăng xuất, gia hạn, /admin Chế độ sửa, lời báo nổi ở mọi màn (bài KHSUATONG1, KHADMIN1, KHADMIN2, KHTHANHDUOI1, KHSUA1, KHMK1 xanh).

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHSUANHO3.js` (phần thuần `KHONG_TRINH_DUYET=1`: A3 bằng fetch giả — lệnh token cũ trả 401 sau khi đã có token mới → token mới còn, không gọi hết phiên;
  CSS A1 / A2 dùng biến; phần Chromium 390×844 có vùng an toàn giả: đo đáy `.cms-bar` và `.toast` ≥ đỉnh `.tabbar` + khoảng hở). Đỏ trên gốc.
- K2 `viec/KH-SUA-NHO-3/dot_bien_tay.js` ≥ 1 đột biến / mục, mỗi cái ĐỎ.
- K3 `npm test`, kiểm theo phần (mỗi lệnh ≤ 9 phút), cổng `tinh` + `chay` ĐẠT (mốc `origin/main`); `bang_chung_do.txt` (SỐ CA), `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.

## Phạm vi
- viec/KH-SUA-NHO-3/**
- src/api.js
- src/giaoDien/thanh_duoi.css
- src/giaoDien/che_do_sua.css
- src/giaoDien/demo_tracnghiem.css
- cong_cu/thu_KHSUANHO3.js
- cong_cu/thu_KHTHANHDUOI1.js
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
- cong_cu/thu_KHTHANHDUOI1.js — chỉ nếu cần thêm ca cho biến mới; thêm ca ĐỎ trên gốc.

## Ngân sách
~25 dòng code + ~150 dòng thử. Tệp khác cần sửa → `## Câu hỏi`.

## Đổi cấu trúc DB
không

## Thư viện mới
không
