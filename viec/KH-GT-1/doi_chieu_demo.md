# KH-GT-1 — đối chiếu demo (patch39)

Ảnh trong `so_anh/`: `demo_*` (demo) · `gt-*` (App) · `cap_<màn>_<rộng>.png` (demo | App cạnh nhau) · `lech_<màn>_<rộng>.png` (ảnh App, tô ĐỎ chỗ khác > 40/255).
Cùng cỡ 360 · 390 · 430 × 844, dữ liệu mẫu cùng mã `TQD-LINH88`, 7 bạn đã mời. Chụp bằng Chromium + Playwright có sẵn (công cụ chụp / so ở thư mục nháp, không vào `package.json`).
Số điểm lệch (so chồng pixel): màn 360 · 390 · 430 = 10,9 % · 5,1 % · 4,8 % (phần lớn là chữ khác — xem bảng); thẻ Trang chủ 4–16 % (chữ + biểu tượng hai người đúng demo).
Lý do khác (a)–(e) của CLAUDE.md §5: (a) dữ liệu POS chưa có / khối việc sau · (b) chữ / số mẫu của demo không dùng · (c) giỏ / đặt đơn · (d) màn rộng · (e) token khẩu hiệu.

## Màn "Giới thiệu bạn bè" (`#referral`) → `src/components/MoiBanBe.jsx`, CSS `src/giaoDien/gioi_thieu.css` (chép nguyên luật demo dòng 342–354)
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| Thanh đầu: nút quay lại tròn + tiêu đề "Giới thiệu bạn bè" (lệch phải, như demo) | `DauManCon` (cùng khuôn các màn con) | Giống. Chữ sửa được `gt.tieuDe`. |
| `.ref-hero`: "Tặng nhau 20.000đ" + câu giải thích | Cùng khối, cùng CSS | **(b)** "20.000đ" là số MẪU (phiếu mục 4) → "Tặng nhau voucher" (`rf.h`, khoá theo demo) và câu giải thích không số tiền (`rf.s`); chủ quán sửa ở /admin. |
| `.ref-code-box`: "Mã giới thiệu của bạn" + mã | Cùng khối; mã lấy `khach.gioi_thieu.ma` | Mã POS → mục khoá 🔒 `gt.ma` (`data-nd-khoa="pos"`). Mã dài hơn khung → xuống dòng (`overflow-wrap`), không tràn. |
| `.ref-share`: 3 nút Chia sẻ Zalo / Gửi SMS / Copy link | MỘT nút "Chia sẻ" (hộp chia sẻ của máy → Sao chép) | Phiếu KH-GT-1 mục 2 chốt MỘT nút (ít nút, ít thao tác); ba nút của demo chỉ đổi chữ giả. Màu nút = `--pink-dark` của demo. |
| `.ref-stats`: Đã mời · Đã đặt đơn đầu · Đã nhận thưởng (7 · 4 · 80.000đ) | Hai hộp: "Đã mời" (`da_moi`) và "Thưởng tháng này" (`da_thuong_thang / tran_thang`) | **(a)** POS không có trường "đã đặt đơn đầu" / số tiền đã nhận (bản hẹn 1.3b) → bỏ hai hộp đó; hộp không có số (không phải số) → ẨN, không hiện 0. |
| Thanh tab dưới | Tab Tài khoản sáng (màn thuộc Tài khoản) | Demo giữ tab Trang chủ vì không đổi tab; App theo đường dẫn thật `/taikhoan/moiban`. |

## Thẻ "Mời bạn bè" cuối Trang chủ (`.ref-mini`) → `TheMoiBan` (cùng tệp), CSS dòng 927–930 + 1175–1180
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| Biểu tượng `#i-invite` trắng trong vòng tròn hồng | Cùng nét vẽ (`IcoVe` › `invite`, chép `<symbol>` của demo) | `index.html` cấm sửa → đặt ở `BieuTuong.jsx` như các biểu tượng nhúng khác. |
| "Mời bạn bè, cùng nhận 20.000đ" / "Cộng vào Ví khi bạn bè đặt đơn đầu" | "Mời bạn bè, cùng nhận quà" / "Voucher khi bạn bè mua đơn đầu" | **(b)** số mẫu; thưởng là voucher (bản hẹn POS). Sửa được `home.refb` / `home.refs`. |
| Nút "Mời ›" | Cùng | `home.refn`. |
| Vị trí: sau "Xem tất cả" | Cuối Trang chủ | Giống. CHỈ khi đã đăng nhập và `gioi_thieu.bat` = true. Chưa đăng nhập → ẨN hẳn (demo đặt thẻ ngoài khối tiện ích, không phải ô cần khoá → không dùng `KhoaTienIch`). |

## Dòng "Mời bạn bè" ở Tài khoản (demo không có) — dựng bằng khối `menu-item acc-it` sẵn có
Cùng khuôn các dòng khác, biểu tượng huy hiệu `gift` có sẵn; CHỈ khi `bat` = true; sửa được `tk.moi`, `tk.moi.phu`, `hien.tk.moi`.

## Ô "Mã giới thiệu" ở bước "Thông tin của bạn" (demo không có màn này) — khối `pf-row` như ô Địa chỉ
Nhãn `dn.tt.gt`, ghi chú `dn.tt.gtGhiChu`, ẩn / hiện `hien.dn.gt`. Chỉ khách MỚI thấy. Không bắt buộc. Ảnh: `gt-dang-ky_360/390/430.png` (chụp lúc chạy bài thử có `LUU_ANH_DIR`).

## Mọi thứ mới sửa được ở /admin — các khoá đã thêm (`src/noiDung/nd/gioiThieu.js`, `tieuDe.moibanbe` ở `khungChung.js`)
`dn.tt.gt` · `dn.tt.gtGhiChu` · `hien.dn.gt` · `tk.moi` · `tk.moi.phu` · `hien.tk.moi` · `home.refb` · `home.refs` · `home.refn` · `hien.home.ref` · `gt.tieuDe` · `rf.h` · `rf.s` · `gt.ma.nhan` · `gt.chia` · `gt.chiaSe` · `gt.daMoi` · `gt.thuong` · `gt.daSaoChep` · `gt.khongSaoChep` · `tieuDe.moibanbe`; khoá 🔒 `gt.ma`, `gt.so` ("Lấy từ POS — sửa ở POS › Cài đặt (giới thiệu bạn bè)").
Mục mới tới được ở /admin: ô "Tìm chữ" (tìm toàn danh mục) và nhóm "Mời bạn bè" gắn ở `manNhom.js` (khi POS đã bật `gioi_thieu.bat`, "Đi tới màn" → "Giới thiệu bạn bè" → Chữ của màn này; khi chưa bật, màn tự về Tài khoản nên chỉ còn đường "Tìm chữ"); chữ ở Tài khoản / Trang chủ / Đăng nhập nằm trong nhóm sẵn có của các màn đó; ô "Tìm chữ" tìm toàn danh mục.
