# KH-GD-1 — kế hoạch (Sonnet; phiếu không chờ duyệt kế hoạch)

## Phương án (A = chọn, B = bỏ)
| Phần | A (chọn) | B (bỏ) |
|---|---|---|
| A thẻ mời / ô khoá | CHỈ CSS ở `giaoDien.css` (~12 dòng), không đụng `TheMoi.jsx`/`KhoaTienIch.jsx` | thêm lớp mới trong JSX — tốn file, trái phiếu |
| B thẻ Menu | thêm prop `ban` cho `TheHoiVienChung` (~20 dòng) + Menu một cột (~6 dòng); gỡ `TheHoiVien` thẻ `pc-mini` (hết người dùng) | làm component thẻ mới — trùng thẻ KH-THE-3 |
| C chữ khắc chìm | chép nguyên `mau_chu_hang.css` → `src/giaoDien/chu_hang.css`, nhập sau `the_hoi_vien.css` (1 dòng) | sửa `the_hoi_vien.css` — cấm (bài `thu_KHTHE3` A1) |
| D nhập lại mật khẩu | hàm thuần `soMatKhau` ở `luongDangNhap.js` (~7 dòng) + một khối nhỏ `NhapLaiMatKhau` export từ `DangNhap.jsx` dùng cho cả hai màn (~25 dòng) | chép ô + dòng báo ở hai màn (trùng) |
| E cỡ chữ ô nhập | MỘT quy tắc `:is(#root,body) :is(input…,textarea,select){16px}` (độ ưu tiên (1,1,1) thắng mọi tệp css con, không sửa `demo_1.css`); trừ `.otp-in` (26px, ô mã) | sửa từng tệp — nằm ngoài Phạm vi một nửa |

## Chữ mới (danh mục — CLAUDE.md §11)
- `mk.lai` (nhãn "Nhập lại mật khẩu", dùng chung hai màn: cùng nghĩa, một chỗ sửa), `mk.lech`, `mk.khop` — `src/noiDung/nd/taiKhoan.js`.
- `menu.the.nhanGia` "Giá thẻ", `menu.the.gia` "Từ {gia} {donVi}", `menu.the.xem` "Xem chi tiết ›", `menu.the.aria` — `src/noiDung/nd/menu.js`; gỡ `menu.the.tu`.

## Ca thử ↔ nghiệm thu (`cong_cu/thu_KHGD1.js`)
A1 (đo `.phu` ≥ 80% bề ngang trong thẻ, ≤ 3 dòng, nút ≥ 44px, thẻ ≤ ô Kế hoạch + 40px) · A2 (nhãn ở nửa dưới, blur, chạm mở đăng nhập) ·
B1/B2/B3 (một cột, thẻ `.thv.vang` có "Giá thẻ" + "Xem chi tiết ›", role=button, chạm / Enter / Space → màn hạng, không còn `.pc-mini` ở Menu) ·
C1/C2 (chữ trong suốt + background-clip, thẻ hồng không đổi, giảm chuyển động → animation none, `chu_hang.css` nhập sau) ·
D1 (hàm thuần 6 ca) D2/D3 (hai ô, sai/khớp, Lưu khoá/mở, thân PUT chỉ có mật khẩu một lần — Tạo lẫn Đổi) · E1/E2/E3 (computed font-size ≥ 16 mọi ô nhìn thấy; nhãn 13, small 12) · F3 đột biến tay.
Luồng hợp lệ (K5): Enter ở ô 2 khi khớp lưu được; mật khẩu khớp nhưng yếu vẫn bị kiểm luật cũ (POS/App quyết); thẻ Menu không `ban` giữ role="img" ở nơi khác.
Bài cũ đổi: `thu_KHTHE1.js` E1 (`#catGrid .pc-mini`) → `.thv`; kiểm các bài đọc `menu.the.tu`, ô nhập dòng đơn (bấm Lưu sau một ô).
