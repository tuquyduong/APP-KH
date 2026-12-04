# KH-IOS-WEB-5 — Bảng rà soát tràn ngang (A1)

**Máy đo:** Chromium (Playwright có sẵn; máy KHÔNG có WebKit — `/opt/pw-browsers` chỉ có chromium) · `isMobile + hasTouch`, cao 844 · giờ 04.12.2026 20:30 · POS giả (bài `cong_cu/thu_KHIOSWEB5.js`).
**Chữ 130 %:** cỡ chữ gốc của trang (`html{font-size:130%}`) — phần dùng rem / em phóng theo; cỡ viết bằng px giữ nguyên (Chromium không giả được "chữ to" của iOS).
**Đo:** `document.documentElement.scrollWidth` vs `innerWidth`, và MỌI phần tử nhìn thấy có `getBoundingClientRect().right > innerWidth` (kể cả phần bị `.phone{overflow:hidden}` cắt mất — loại tràn này KHÔNG làm `scrollWidth` lớn hơn nên phải đo từng phần tử).
**Được miễn:** (1) phần tử trong vùng cuộn ngang khai trong CSS (`overflow-x:auto|scroll`: `.filter-row` ke_hoach.css:4, `.ss-khung` the_hang.css:20); (2) mây nền trang trí của demo
`.aurora-bg` (demo_1.css:111 `overflow:hidden; pointer-events:none`, `.a2 right:-60px`, `.a4 right:-30px` cố ý lấn mép, tự cắt trong màn); (3) phần tử nằm hẳn ngoài màn (`left ≥ innerWidth`).
**Tự kiểm bộ đo:** ở Trang chủ mỗi cỡ chèn một thẻ rộng hơn màn 60px vào màn → bộ đo PHẢI bắt (6/6 bắt). Đột biến `.pf-card{min-width:420px}` → 30 ca đỏ; `.sheet{width:110vw}` → 12 ca đỏ.

Ô = `rộng/chữ: scrollWidth≤innerWidth, số phần tử vượt mép phải`. Ảnh mọi ô chụp ở máy (LUU_ANH), lưu mẫu ở `so_anh/quet_360_chu130_*.png` (cỡ khó nhất 360 + chữ 130 %).

**Kết quả: 43 màn × 6 cỡ = 258 ô — 0 ô tràn.** Không sửa CSS màn nào (phiếu Cấm: không dịch bố cục màn đang đúng).

| Màn | Đường dẫn | 360/100 · 360/130 · 390/100 · 390/130 · 430/100 · 430/130 |
|---|---|---|
258 43
| trangchu | `/trangchu` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| trangchu-khach | `/trangchu` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| menu | `/menu` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| menu-nhom | `/menu/tra-dong-y` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| mon | `/mon/tra-luc-bao` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| mon-dai | `/mon/che-duong-nhan-tuyet-yen-nhua-dao-hat-sen-long-nhan` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| giohang | `/giohang` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| thanhtoan | `/thanhtoan` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| thanhtoan-pin | `/thanhtoan` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| theodoi | `/don/TQD41` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| uudai | `/uudai` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| uudai-khach | `/uudai` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| hang | `/uudai/hang?h=1` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| thanhtoanthe | `/uudai/hang/thanhtoan?h=1&thang=12` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| vi | `/uudai/vi` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| vi-bang-nap | `/uudai/vi?nap=1` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| napvi | `/uudai/vi/nap?goi=1` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| doiqua | `/uudai/doi-qua` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| quatoi | `/uudai/qua` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| phieuqua | `/uudai/qua/Q1` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| taikhoan | `/taikhoan` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| thongtin | `/taikhoan/thongtin` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| matkhau | `/taikhoan/matkhau` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| donhang | `/taikhoan/donhang` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| don | `/taikhoan/donhang/TQD41` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| hotro | `/taikhoan/hotro` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| qr | `/mathanhvien` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| dangnhap | `/dangnhap` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| dangky-ma | `/dangnhap` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| dangky-thongtin | `/dangnhap` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| tracnghiem | `/tracnghiem` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| tracnghiemlam | `/tracnghiem/lam` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| tracnghiemketqua | `/tracnghiem/ketqua` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| kehoach | `/kehoach` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| tienich-theomua | `/kehoach/theomua` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| tienich-ngayle | `/kehoach/ngayle` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| tienich-saptoi | `/kehoach/saptoi` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| tienich-ngaycannho | `/kehoach/ngaycannho` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| tienich-vankhan | `/kehoach/vankhan` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| tienich-xeco | `/kehoach/xeco` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| tienich-uongthuoc | `/kehoach/uongthuoc` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| tienich-chuky | `/kehoach/chuky` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |
| vankhan-dip | `/kehoach/vankhan/r` | 360/100: 360≤360, 0 · 360/130: 360≤360, 0 · 390/100: 390≤390, 0 · 390/130: 390≤390, 0 · 430/100: 430≤430, 0 · 430/130: 430≤430, 0 |

(`thanhtoan-pin` = Thanh toán + bảng PIN mở; `vi-bang-nap` = bảng chọn gói nạp; `dangnhap` / `dangky-ma` / `dangky-thongtin` = Đăng ký 3 bước: SĐT → mã → "Thông tin của bạn".)

## Ba nghi vấn của phiếu — kết luận ở web
| Nghi vấn | Kết luận | Làm gì |
|---|---|---|
| (1) Trang rộng hơn màn làm iOS thu / phóng | **Loại ở Chromium:** 0/258 ô tràn. WebKit thật chưa đo (máy không có). | Bài quét giữ làm hồi quy. |
| (2) Chạm đúp / chụm vô tình, trạng thái phóng giữ khi mở lại | **Có thể** — App web chưa có `touch-action`. | `html{touch-action:manipulation}` (chặn chạm đúp phóng; chụm vẫn được) + chuẩn lại khi quay lại. |
| (3) Mở lại từ nền, khung nhìn sai kích thước | **Chưa dựng lại được** (cần WKWebView). | `src/khungNhin.js`: quay lại (visibilitychange / pageshow) mà `scrollX ≠ 0` hoặc `visualViewport.scale ≠ 1` → cuộn ngang về 0 + bỏ phóng. |

## Không sửa được ở web (A4 — cần Swift, kho App iPhone)
- `WKWebView.scrollView.pinchGestureRecognizer` / `minimumZoomScale = maximumZoomScale = 1` / `bouncesZoom` — chỉ khung đặt được; web chỉ "tạm" bỏ phóng được bằng thẻ meta.
- `scrollView.contentInsetAdjustmentBehavior = .never` + bố cục web phủ cả tai thỏ (`viewport-fit=cover`): nếu khung để `.automatic`, khi App quay lại có thể đổi inset → khung nhìn lệch (đúng dáng ảnh IMG_7729: logo dưới đồng hồ, thanh dưới bị cắt).
- Khung chạy `window.dispatchEvent(new Event('pageshow'))` (evaluateJavaScript — `src/khungNhin.js` nghe sự kiện này) trong `sceneWillEnterForeground` nếu iOS không phát `visibilitychange` cho WKWebView.
- Cách dựng lại: TestFlight → màn Đăng nhập → vuốt về màn hình chính → mở lại (5 lần); thử cả: chụm phóng rồi về nền rồi mở lại; xoay máy khi App ở nền.
