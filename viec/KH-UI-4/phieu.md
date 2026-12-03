# KH-UI-4 — App đẹp trên màn hình máy tính (≥ 1024 px, kiểu A — website thương hiệu) theo MẪU MÀN TO chủ quán đã duyệt

<!-- Chat App KH soạn 03.12.2026 14:30. **Opus** (việc chạm mọi màn, phải tự so ảnh mẫu ↔ App từng màn), KHÔNG chờ duyệt kế hoạch. Chủ quán 03.12 13:02 mở làn A.
     MẪU: `thiet_ke/mau_man_to/mau_man_to.html` (chủ quán DUYỆT 29.10: "cơ bản là được, cần thì bố trí lại sau") + `GHI_CHU.md` + ảnh `0_…`–`6_…`. Lớp phủ của mẫu: tìm
     `LỚP PHỦ MÀN RỘNG` (dòng ~1838) và phần JS cuối tệp. Từ 29.10 App đã thêm / đổi màn (GD-1 Trang chủ, MUA-2/3 Thanh toán giao hàng, Kế hoạch, Văn khấn, Đổi quà, Ví, Mật khẩu…)
     → màn có trong mẫu: theo mẫu; màn KHÔNG có trong mẫu: luật chung A4.
     GỘP: SAU lô tối CN 06.12 (đụng `App.jsx` cùng KH-IOS-WEB-1/-2). Song song: KH-IOS-WEB-4 (`giaoDien.css`), KH-CAI-1, KH-SUA-2, KH-ADMIN-2… → mọi luật mới ở TỆP CSS MỚI.
     Đọc CLAUDE.md §5 (lý do (d) màn rộng), §9, §11; `src/App.jsx` (khung `.phone` › `.screens` › `.screen`), `src/components/ThanhTab.jsx`, `src/components/ManDau.jsx`, `src/main.jsx`. -->

## Mục tiêu
Khách mở tuquyduong.com trên máy tính / máy tính bảng ngang (≥ 1024 px) thấy một website thương hiệu đẹp như mẫu đã duyệt — không phải một điện thoại hẹp giữa màn hình.
Điện thoại và máy tính bảng dọc (< 1024 px) GIỮ NGUYÊN từng điểm ảnh.

## Nghiệm thu
- A1 MỌI luật màn rộng nằm trong `src/giaoDien/man_rong.css` (mới, nhập ở `main.jsx`), bọc trong `@media (min-width: 1024px)`; tiền tố lớp mới `mr-`. < 1024 px: KHÔNG một điểm ảnh
  đổi (mọi ảnh bài cũ ở 360 / 390 / 430 / 768 giữ nguyên — so bằng `--day-du`).
- A2 Thanh trên cùng (`src/components/ThanhTrenRong.jsx`, chỉ hiện ≥ 1024 px): logo + 5 mục có biểu tượng tab (Trang chủ · Menu · Giỏ hàng (số món) · Ưu đãi · Tài khoản — cùng đích,
  cùng trạng thái đang chọn, cùng chữ `tab.*` với thanh tab dưới) + nút "Mã thành viên" (như mẫu). Thanh tab dưới ẩn ≥ 1024 px. Màn mở chưa xong → thanh trên ẩn (như mẫu).
- A3 Màn có trong mẫu theo ĐÚNG mẫu: nội dung rộng tối đa 1200 px giữa; Trang chủ 2 cột [thẻ hội viên + Kế hoạch | khối Hôm nay], 6 ô nhu cầu một hàng, món 4 cột; Menu ô nhóm một
  hàng, combo 2 cột, món 4 cột; Trang món 2 cột (ảnh trái dính, chi tiết phải); Ưu đãi 2 cột; Tài khoản 2 cột; chân trang màu mận; Màn mở: nền đỏ demo phủ kín, "cổng" Mái đình giữ
  ĐÚNG tỉ lệ điện thoại ở giữa. Khối nào App chưa có / đã khác từ 29.10 (vd Trang chủ sau GD-1) → giữ thành phần App hiện nay, chỉ SẮP XẾP theo lưới mẫu; ghi khác biệt vào `trang_thai.md`.
- A4 Màn KHÔNG có trong mẫu (Giỏ, Thanh toán, Theo dõi đơn, Lịch sử đơn, Kế hoạch, Tiện ích, Văn khấn, Đổi quà, Ví, Hồ sơ, Mật khẩu, Hỗ trợ, Đăng nhập, Trắc nghiệm, Mã QR…):
  cột nội dung giữa rộng tối đa 760 px, bố cục điện thoại giữ nguyên bên trong; bảng nổi (`BangNoi`) rộng tối đa 560 px giữa màn (không dính hai mép); lớp phủ toàn trang phủ kín.
- A5 Chỉ dùng thành phần, màu, hoạ tiết, biểu tượng có sẵn (demo + App) — K9 không màu / phông mới. Biểu tượng mẫu cần mà App chưa có → chép đúng symbol từ `thiet_ke/app_kh_demo.html`
  vào chỗ App đang để sprite (đọc `BieuTuong.jsx`), không vẽ mới.
- A6 Chữ mới (nếu có, vd "Mã thành viên" trên thanh trên nếu chưa có khoá) là mục danh mục `src/noiDung/nd/manRong.js` (`man: 'Màn rộng'`) + `data-nd`; dùng lại khoá có sẵn khi
  cùng chữ. Khối mới có `hien.mr.<khối>`. Nhóm mới ghi vào `trang_thai.md` mục "Gắn manNhom khi gộp" (`src/noiDung/manNhom.js` chưa có ở main — KH-ADMIN-2).
- A7 K5 — chạy đúng như cũ: cuộn từng màn, nút ←, giữ Menu trong cây, bảng nổi, Chế độ sửa /admin (thanh sửa vẫn dùng được ≥ 1024 px), dải báo đơn, dải quảng cáo, đổi cỡ cửa sổ
  qua lại 1023 ↔ 1024 không mất trạng thái (giỏ, ô tìm, cuộn).

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHUI4.js` (Chromium): 1440×900 và 1024×768 — mỗi màn A3: đo bố cục (số cột lưới món = 4, Trang chủ 2 cột, chiều rộng nội dung ≤ 1200, thanh trên hiện, thanh tab
  dưới ẩn, chân trang có); màn A4: cột ≤ 760 giữa; bảng nổi ≤ 560; 1023 px: thanh trên ẩn, thanh tab dưới hiện, bố cục điện thoại; đổi cỡ 1440 → 390 → 1440 giữ giỏ + ô tìm Menu.
  Phần đọc nguồn (`KHONG_TRINH_DUYET=1`): mọi luật trong `man_rong.css` nằm trong `@media (min-width: 1024px)`; `App.jsx` chỉ thêm dòng gắn. Đỏ trên gốc.
- K2 `viec/KH-UI-4/dot_bien_tay.js` ≥ 4, mỗi cái ĐỎ: bỏ `@media` một luật · món 3 cột · không ẩn thanh tab dưới · thanh trên hiện ở 1023.
- K3 So ảnh mẫu ↔ App: ảnh 1440 + 1024 mỗi màn A3 đặt cạnh ảnh mẫu (`thiet_ke/mau_man_to/*.jpg`) vào `viec/KH-UI-4/so_anh/`, cộng 1440 các màn A4; `npm test`, `--day-du` (ảnh < 1024
  KHÔNG đổi), cổng `tinh` + `chay` ĐẠT; `bang_chung_do.txt` (SỐ CA), `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.

## Phạm vi
- viec/KH-UI-4/**
- src/giaoDien/man_rong.css
- src/components/ThanhTrenRong.jsx
- src/components/BieuTuong.jsx
- src/noiDung/nd/manRong.js
- src/noiDung/nd/index.js
- src/main.jsx
- src/App.jsx
- src/pages/*.jsx
- src/components/*.jsx
- cong_cu/thu_KHUI4.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~500 dòng CSS + ~120 dòng JSX + ~400 dòng thử. `App.jsx`, `main.jsx`, `nd/index.js`: CHỈ thêm dòng nhập + dòng gắn. `src/pages/*.jsx`, `src/components/*.jsx`: CHỈ thêm tên lớp `mr-*`
vào phần tử có sẵn khi CSS không bám được bằng lớp sẵn có (ghi từng chỗ vào `trang_thai.md`) — không đổi cấu trúc, không đổi logic.
**Phương án đơn giản nhất đã xét:** một tệp CSS media query + một thanh trên; không viết lại màn. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## KHÔNG làm
- Không đổi giao diện < 1024 px. Không đổi chữ, luồng, dữ liệu. Không làm khối mới ngoài mẫu (chân trang, thanh trên theo mẫu là đủ).
- Không sửa `src/giaoDien/giaoDien.css` (KH-IOS-WEB-4 đang sửa) và `src/giaoDien/demo_*.css` (chép demo).

## Cấm
- KHÔNG sửa: `src/giaoDien/giaoDien.css`, `src/giaoDien/demo_*.css`, `src/api.js`, `src/iphone.js`, `src/components/CheDoSua*.jsx`, `src/noiDung/quanTri.js`, `index.html`, `public/**`,
  `thiet_ke/**`, `kiem_tra_truoc_khi_giao.js`, `CHECKLIST_CODE.md`, `tu_chay/**`.
- Chỉ push `git push -u origin viec/KH-UI-4`. Không đụng `main`, không merge, không tạo PR.
