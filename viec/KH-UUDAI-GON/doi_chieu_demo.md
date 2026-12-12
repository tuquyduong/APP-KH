# KH-UUDAI-GON — đối chiếu demo (thiet_ke/app_kh_demo.html patch39) ↔ App (bản chốt: quyết định 12.12 08:41 → 14:51)

Ảnh ở `so_anh/`:
- `cap_uudai_<cỡ>.png`, `cap_taikhoan_<cỡ>.png` (390 / 360 / 430, màn đầu 844 px) — ba ô: demo | App | App tô đỏ chỗ lệch điểm ảnh (chênh > 40). Demo dựng bằng Chromium mở thẳng tệp demo
  (`dismissSplash()`, `go('rewards')`, `go('account')`); App: POS giả `viec/KH-THU-TONG-1/pos_gia.js` + `ganAnhMonMau` (khách hạng Vàng −10% còn 2 ngày, món có ưu đãi, Giờ vàng
  Trà Phổ Nhĩ, ảnh mẫu trà / tàu hũ / topping). Công cụ nháp `/tmp/so_v8/so.js`, `ghep.py` (không vào kho).
- `cuoi_v8_*.png` (thu nhỏ ½) — ảnh cuối theo góp ý 14:51: 390 đang Giờ vàng, 390 chưa tới (tab Giờ vàng mở), 360, 430, 820, 1280 cả trang, 390 Chế độ sửa (bút ✎ `ud.gv.anh` trên khối).
- `truoc_*.png` — bản cũ (trước việc) để so.

**Bố cục khác demo theo QUYẾT ĐỊNH CHỦ QUÁN 12.12** (thiet_ke/QUYET_DINH_APPKH.md 08:41 → 09:36–09:45 → 11:21 → 11:41 → 12:16 → 12:39 → 14:11 → 14:33 → 14:51; CLAUDE.md §10: sổ thắng).
Mọi thành phần vẫn là lớp / màu / bóng / bo góc của demo (K9 xanh). Chỗ tô đỏ trong `cap_*` = khác bố cục theo các quyết định đó + khác dữ liệu (số mẫu demo ↔ số POS giả).

## Ưu đãi — demo `#rewards`
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `.topbar` "Ưu đãi của tôi" + `.qr-header-btn` | giữ tên màn; đã đăng nhập: nút QR nằm trên thẻ (thanh trên không nút thứ hai) | quyết định 08:41 |
| `.tier-card` thẻ hạng đầu màn | MỘT dòng: trái thẻ hội viên thật (ảnh POS, thấy trọn thẻ — KH-THE-ANH-2) + nút mã; phải 3 thanh dẹt Điểm · Voucher trong ví · Số dư ví (tổng cao = thẻ, cả thanh chạm được, "+" nạp vẽ CSS căn giữa) | 12:16 + 12:39 + 14:11 |
| `.rw-ban` banner Giờ vàng (đầu màn, không ảnh) | ngay dưới dòng thẻ; lớp ảnh món minh hoạ: cụm 3 ảnh tròn mép tan mềm, tràn từ ~40% bề ngang tới mép phải, món to 1,24 × cao khối, mặt nạ ngang 35% → 60%, mờ .65; CHỈ ảnh món nhóm trà / topping / tàu phớ (ảnh /admin `ud.gv.anh` thắng) | 12:39 + 14:33 + 14:51 |
| `.tq-collect` Sưu tập Tứ Quý | không | (a) việc sau như trước (P3b) |
| `.wallet-row` Điểm / Ví | lên dòng thẻ (3 thanh) — không khối thứ hai | 11:21 + 12:16 |
| — (không có) | hàng tab `.hseg` "Ưu đãi nhiều nhất" · "Giờ vàng" (luôn 2 tab) + lưới `.grid2 .prod-card` (2 / 3 / 4 cột); Giờ vàng chưa tới: món mờ, không bấm, "Mở lúc HH:MM", "−X% lúc HH:MM" | 12:16 + 12:39 + 14:11; dữ liệu POS mới (a) |
| — | "Chương trình đặc biệt", "Mã săn sale" — khối riêng dưới lưới | 12:16 |
| "Ví voucher" + `.voucher` | giữ; thanh Voucher cuộn tới đây | không |
| — (vãng lai) | bảng các loại thẻ (số POS GET /hang, "Đặc quyền ›") + "Xem & mua thẻ ›" | 11:41 + 12:16 |

## Tài khoản — demo `#account`
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `.acc-card` (avatar, tên, SĐT · hạng, 3 ô `.acc-q`) | thẻ tên GỌN một hàng đầu màn (avatar · tên · SĐT che · Sửa ›), bỏ hạng + 3 ô | 11:21 |
| — | thẻ hạng LỚN + chip + "Còn N ngày" + lời nhắc + "Gia hạn ngay ›" + "Xem đặc quyền ›" ngay dưới thẻ tên | 08:41 + 11:21 + 12:16 |
| `.menu-item` "Ví & Thẻ quà tặng" | dòng "Điểm, ví và voucher" (chữ phụ = số POS) → Ưu đãi | 11:21 |
| các nhóm `.acc-g` / `.menu-item`, Hỗ trợ / Chính sách | như trước | không |

## Trang chủ (PA-A 09:36–09:45 + 11:41)
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `.hb-tiles` hai ô (Giờ vàng · Trắc nghiệm) | Giờ vàng ĐANG chạy: như demo; không chạy: chỉ ô Trắc nghiệm cả hàng (`.hb-tiles.mot`) | PA-A |
| `.hseg` tab Bán chạy · Ưu đãi | chỉ "Bán chạy nhất" · "Món mới" (công tắc /admin từng tab); còn một nhóm → tiêu đề `.sec-head h2` | 11:41 + PA-A |

## Máy tính bảng / màn rộng (12:39)
≥ 1024: một khung 1100 px căn giữa — hàng trên [thẻ + 3 thanh ~40% | Giờ vàng ~60%] cùng cao, tab + lưới 4 cột cả bề rộng, dưới hai cột cân; Tài khoản hai cột (thẻ tên + thẻ hạng trái, nhóm dòng
phải). 820: thứ tự điện thoại, lưới 3 cột. Lớp ảnh Giờ vàng: cỡ ảnh lấy số lớn hơn giữa theo bề cao và bề ngang cụm → khối dẹt (820 / 1280) các món vẫn chồng thành một cụm.
