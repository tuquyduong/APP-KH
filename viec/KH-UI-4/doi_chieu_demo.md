# KH-UI-4 — đối chiếu MẪU MÀN TO (thiet_ke/mau_man_to/) ↔ App

Ảnh: `so_anh/mau/` (ảnh mẫu chủ quán duyệt) · `so_anh/app/` (App 1440 + 1024, cả trang) · `so_anh/app_man_mo/` (màn mở 1440 + 1024) · `so_anh/app_a4/` (màn ngoài mẫu, 1440) ·
`so_anh/duoi_1024/` (so điểm ảnh gốc c34d103 ↔ mới dưới 1024 px). Dữ liệu: POS giả của bài thử (`cong_cu/thu_KHUI4.js` → `dungMayRong`): menu mã thật của
`src/noiDung/mon.js`, khách Linh hạng Vàng 1.250 điểm, giờ VN 29.10 19:30.
Lý do khác (CLAUDE.md §5): (a) dữ liệu POS chưa có / việc sau · (b) chữ / số mẫu không dùng · (c) chưa có giỏ / đặt đơn · (d) màn rộng theo mẫu màn to · (e) khẩu hiệu B2.3.

## Dưới 1024 px — KHÔNG đổi điểm ảnh nào
Công cụ nháp `sohep.js`: dựng gốc c34d103 và bản mới, chụp cùng dữ liệu ở 360 / 390 / 430 / 768 / 1023 (đăng nhập + chưa), 9 màn → 90 cặp: 80 giống hệt từng điểm;
mỗi cặp lệch, chụp gốc ↔ gốc cũng lệch đúng số điểm đó (nhiễu hoạt hình: gạch dưới mục tab y≈896) — trừ 1 cặp chạy lại thì giống hệt. Nguyên kết quả:
`so_anh/duoi_1024/ket_qua_so_diem_anh.txt`. Cặp ảnh mẫu ở `so_anh/duoi_1024/` (`_cu` = gốc, `_moi` = bản mới; lượt chụp trước, khi bài còn bản đầu). Lý do chắc chắn: mọi luật mới trong `@media (min-width:1024px)`; thanh trên / chân trang mang `hidden`.

## Khung chung (mọi màn ≥ 1024)
| Khối mẫu | App | Khác / lý do |
|---|---|---|
| Thanh trên `.dau-to`: logo, 5 mục, nút "Mã thành viên" | `ThanhTrenRong` (`.mr-tren`), cùng `CAC_TAB` / `tab.*` / số món giỏ / `mqr.tieuDe` | thanh đứng yên trên khung cuộn (mẫu: dính đầu trang) — App giữ `.screens` là khung cuộn để không đổi logic nhớ cuộn |
| Thanh tab dưới ẩn | `.mr-tren ~ .tabbar{display:none}` (bộ chọn anh em, không `:has`) | tắt `hien.mr.tren` → thanh tab dưới, thanh sửa về như điện thoại; chân trang (`.mr-tren ~ .screens .mr-chan`) ẩn theo |
| Chân trang mận `.chan-to`: tên, mô tả, địa chỉ, giờ, liên hệ | `.mr-chan`: tên quán, "Trà thảo mộc · Đông Y Dưỡng Thể", giờ hôm nay (POS `/gio-hoat-dong`), "Cài app" | (a) địa chỉ: hợp đồng `/api/kh` không có → mục `mr.chan.diaChi` sửa ở /admin, mặc định trống = ẩn; (b) hotline / email mẫu không dùng |
| Nội dung ≤ 1200 px giữa | `:is(#home,#catalog,#detail,#rewards,#account) > .trong-man{max-width:1200px}` | — |
| Bảng nổi | `.sheet .panel` ≤ 560 giữa màn, bo 4 góc | mẫu không vẽ bảng nổi — phiếu A4 |

## Màn mở (0_may_tinh_man_mo.jpg ↔ app_man_mo/_trangchu_1440.png; 0b ↔ _trangchu_1024.png)
| Khối mẫu | App | Khác / lý do |
|---|---|---|
| Nền đỏ phủ kín + quầng sáng giữa | nền `.mo-nen` của mẫu đặt trên `.splash-screen.e3s` | — |
| Cổng tỉ lệ điện thoại giữa màn (min(W, 56vh)) | cổng = hộp nội dung (đệm `--mr-le`); mái, cột, khung, nút Bỏ qua / âm thanh dời theo | không thêm phần tử bọc như mẫu — kết quả đo bằng bài thử (504 px ở 1440×900) |
| Thanh trên bị che khi màn mở chạy | màn mở phủ trên thanh trên | — |

## Trang chủ (1_may_tinh_trang_chu.jpg / 6_may_tinh_bang_trang_chu.jpg ↔ app/_trangchu_1440.png, _1024.png)
| Khối mẫu | App | Khác / lý do |
|---|---|---|
| Lời chào | có | — |
| Hai cột: thẻ hội viên + Kế hoạch (trái) · khối Hôm nay (phải) | lưới 5fr 7fr | — |
| 6 ô nhu cầu một hàng | 6 cột | — |
| Món nổi bật 4 cột | 4 cột | — |
| Mẹo video | không có | (a) thẻ video hướng dẫn ẩn tới khi có video (sổ `TIEN_DO_APPKH.json` dòng 89, việc Kế hoạch) |
| Mời bạn bè | không có | (a) việc sau KH-GT-1 (sổ dòng 846, chờ POS GIOI-THIEU-1) |
| Tab Bán chạy / Ưu đãi, combo | không có | (a) hợp đồng `/api/kh` (`thiet_ke/HOP_DONG_API_KH.md`) chưa có số bán chạy / combo; App điện thoại cũng chưa có khối này — phiếu cấm thêm khối |

## Menu (2_may_tinh_menu.jpg ↔ app/_menu_1440.png, _1024.png)
| Khối mẫu | App | Khác / lý do |
|---|---|---|
| Ô nhóm một hàng (9 ô) | một hàng, số ô theo dữ liệu (6 ở dữ liệu thử) | (a) ô Giờ vàng / Thẻ / Nạp hiện theo POS |
| Ô tìm | ≤ 520 px | — |
| Món 4 cột | 4 cột | — |
| Combo 2 cột | thẻ hạng 3 cột | (a) App chưa có combo — chỗ đó là thẻ hạng của App |

## Trang món (3_may_tinh_trang_mon.jpg ↔ app/_mon_tra_an_mi_lo_1440.png, _1024.png)
| Khối mẫu | App | Khác / lý do |
|---|---|---|
| Ảnh trái, dính khi cuộn (460 px) | `.detail-hero` cột 1, sticky | — |
| Tên, giá, size, topping, nút thêm giỏ — cột phải | cột 2 | — |

## Ưu đãi (4_may_tinh_uu_dai.jpg ↔ app/_uudai_1440.png, _1024.png)
| Khối mẫu | App | Khác / lý do |
|---|---|---|
| Thẻ hạng trái (dính) | `.ud-the` / `.tier-card` cột 1, sticky | — |
| Ví, voucher, chương trình — cột phải | cột 2 | mẫu dời bằng JS vào 2 khối; App dùng lưới, không đổi JSX → banner Giờ vàng / Chương trình cũng ở cột phải |
| Thẻ hạng (grid2) | 3 cột | — |

## Tài khoản (5_may_tinh_tai_khoan.jpg ↔ app/_taikhoan_1440.png, _1024.png)
| Khối mẫu | App | Khác / lý do |
|---|---|---|
| Thẻ khách trái (dính) | `.acc-card` cột 1 (5fr) | — |
| Các dòng menu phải | cột 2 (7fr) | — |

## Màn ngoài mẫu (A4) — app_a4/*.png
Giỏ, Thanh toán, Kế hoạch, Mã thành viên, Hồ sơ, Trắc nghiệm, Ví, Hạng, Lịch sử đơn (+ trong bài thử: Văn khấn, Mật khẩu, Hỗ trợ, Đăng nhập): cột 760 px giữa màn,
thanh trên + chân trang như mọi màn. Thanh Chế độ sửa: đáy màn, giữa, ≤ 760. /admin: không thanh trên (khu riêng), form giữa màn.
