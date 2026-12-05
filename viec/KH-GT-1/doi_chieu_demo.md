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


---

# BẢN 2 (phiếu bản 2, 05.12) — ba màn theo MẪU chủ quán duyệt ("Mẫu màn mới đợt B", tab ②)
Mẫu là artifact của chat App KH — máy này KHÔNG mở được (K1: không có tệp mẫu trong kho; `thiet_ke/trao_doi/TRA_LOI_POS_05122026.md` mà phiếu dẫn cũng chưa có trong kho). Dựng theo CHỮ trong phiếu bản 2 + phong cách App (màu / bo góc / bóng của demo — K9 xanh), "không cần giống từng pixel"; chat so ảnh lần cuối.
Ảnh mới (360 · 390 · 430): `gt-dang-ky_*` (a) · `gt-chao-mung_*` (b) · `gt-man_*` (c) · `gt-the-trangchu_*` (thẻ Trang chủ, không đổi). Các `cap_man_*` / `lech_*` / `demo_man_*` là bản 1 (màn so với demo cũ có khối hero) — KHÔNG còn đúng với màn hiện tại.

## (a) Tạo tài khoản — ô Mã giới thiệu (`gt-dang-ky_*`)
| Khối trong mẫu | Đã làm | Khác gì, lý do |
|---|---|---|
| Ô "Mã giới thiệu (nếu có)" không bắt buộc | Nhãn `dn.tt.gt` = "Mã giới thiệu (nếu có)" | Giống. |
| Câu nhỏ dưới ô | `dn.tt.gtGhiChu` = "Bạn bè gửi mã cho bạn? Nhập để nhận quà." (sửa được ở /admin) | Giống. Điền sẵn mã khi vào từ link `/moi?ma=`. |

## (b) Chào mừng sau đăng ký (`gt-chao-mung_*`) — bước `chaomung` trong `DangNhap.jsx` (KHÔNG màn thứ hai: App chưa có màn chào mừng cho luồng đăng ký)
| Khối trong mẫu | Đã làm | Khác gì, lý do |
|---|---|---|
| "Chào mừng {xưng hô} {tên}" | `dn.cm.t` — "Chào mừng anh Linh" (xưng hô + chữ cuối của tên, như lời chào Trang chủ) | Giống. |
| Thẻ voucher vừa nhận, viền vàng chấm, tên voucher, mô tả giảm | Thẻ `.voucher` của demo (có sọc màu bên trái), viền vàng nét đứt `#D7B981` (màu có sẵn trong demo), câu tả = `mo_ta` của POS NGUYÊN VĂN | **(a)** POS chưa có tên riêng cho voucher chào mừng: hiện `mo_ta` (không có thì `reward_name`, không có nữa thì tên chung). Voucher "mới nhất": ưu tiên dòng `nguon: "gioi_thieu"` (có trong hợp đồng), rồi `id` số lớn nhất, rồi dòng đầu (hợp đồng không nói thứ tự / `id` — `## Câu hỏi`). Voucher tải NGẦM sau khi vào màn: khách không phải đợi, chưa về thì chỉ lời chào + nút. |
| "Hạn … · nằm trong Ví voucher" | `dn.cm.han` (hạn lấy từ `expires_at`, dạng ngày); không có hạn → `dn.cm.hanKhong` | Giống. |
| "Voucher dùng khi đặt món trên App hoặc đọc số điện thoại ở quầy." | `dn.cm.cau` — chỉ hiện khi CÓ voucher | Ví trống / POS lỗi → chỉ lời chào + nút (không bịa). |
| Nút "Xem Ví voucher" | `dn.cm.nut` → vào `/uudai` (Ví voucher) | Giống. |
| (không có trong mẫu) liên kết "Để sau" | `dn.cm.sau` → Trang chủ | THÊM một liên kết nhỏ để khách không bị buộc vào Ví; chủ quán sửa chữ ở /admin được. |
Phiên đăng nhập (token) chỉ được LƯU vào máy khi khách rời màn Chào mừng: bấm nút / "Để sau", hoặc chạm thanh tab dưới / Back (lưu + đăng nhập luôn — vòng soát 2, ca B9); trong lúc xem màn này token chỉ ở bộ nhớ nên tải lại giữa chừng không để lại phiên nửa vời (khách vào lại bằng mật khẩu vừa tạo).
Khi hiện: khách MỚI + đã điền mã (thân `xac-minh` thật có `ma_gioi_thieu`) + công tắc `hien.dn.cm` bật. Khách không điền mã → như bản 1 (về Trang chủ).

## (c) Tài khoản › Giới thiệu bạn bè (`gt-man_*`) — `src/components/MoiBanBe.jsx`
| Khối trong mẫu | Đã làm | Khác gì, lý do |
|---|---|---|
| "Mã của bạn" + mã TO (chữ lớn, giãn chữ, nền hồng nhạt) | `.ref-code-box`: nền `#FFF0F3` (màu demo dòng 1176), viền nét đứt hồng, mã 34px, giãn chữ .14em | Bỏ khối hero (`.ref-hero`) của bản 1 vì mẫu không có. |
| Nút "Chia sẻ mã" | Một nút hồng đậm, rộng hết hàng | Giống phiếu. |
| Ô giải thích (chữ chung, không số tiền) | `.ref-note` — `gt.giaiThich` | Giống. |
| "Đã mời: {n} người · Tháng này đã nhận quà: {k} / {N}" | `.ref-line` — `gt.daMoi` + `gt.thuong`; thiếu số nào bỏ phần đó, không có số nào bỏ cả dòng | Thay hai hộp số của bản 1. |
| Câu chia sẻ có {tên} | `gt.chiaSe` ({ten} = tên khách từ `/toi`); chưa có tên → `gt.chiaSeKhongTen` | Phiếu không nói trường hợp thiếu tên — thêm bản không tên để câu không vỡ. |

## Khoá mới / đổi ở bản 2 (đều ở `src/noiDung/nd/gioiThieu.js`, sửa được ở /admin; nhóm "Đăng nhập" và "Mời bạn bè" gắn ở `manNhom.js`)
Mới: `dn.cm.t` · `dn.cm.cau` · `dn.cm.han` · `dn.cm.hanKhong` · `dn.cm.nut` · `dn.cm.sau` · `hien.dn.cm` · `gt.giaiThich` · `gt.chiaSeKhongTen`. Đổi mặc định: `dn.tt.gt`, `dn.tt.gtGhiChu`, `gt.ma.nhan`, `gt.chia`, `gt.chiaSe` (+ biến `ten`), `gt.daMoi` / `gt.thuong` (thành cả dòng, biến `so`). Bỏ: `rf.h`, `rf.s`. Mục mới tới được ở /admin: Đi tới màn → "Đăng nhập" / "Giới thiệu bạn bè" → Chữ của màn này; ô "Tìm chữ".
