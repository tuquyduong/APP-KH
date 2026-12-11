# Đối chiếu demo — KH-KHONG-THUOC

Demo (patch39) KHÔNG có ô "không phải thuốc" ở Trang món / kết quả trắc nghiệm — khối MỚI theo quyết định chủ quán 11.12 16:11 (câu pháp lý, Điều kiện giao dịch chung Điều 4.1;
sổ thiet_ke/QUYET_DINH_APPKH.md). Ô dùng lại đúng khối lưu ý vàng có sẵn của demo: `.tc-note` + màu `.tc-note.warn` (demo dòng 1016–1018, khung cảnh báo ở renderTcResult).

## Ô lưu ý (dùng chung hai màn)
| Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|
| `.tc-note.warn` — nền #FFF6E8, viền `0 0 0 1px #F0C98A`, bo 14px, đệm 12px, chữ 12px / 1.55, màu `var(--ink)`, biểu tượng 16px màu #B06A12 | `OLuuY.jsx` — lớp `.tc-note.o-luu-y`, màu chép nguyên vào `giaoDien/luu_y.css` | Đo bằng Chromium (getComputedStyle) demo ↔ App: nền, viền, bo góc, đệm, cỡ chữ, dòng, màu chữ, màu biểu tượng TRÙNG KHÍT 8/8. Lớp riêng thay `.warn`: `.warn` ở kết quả trắc nghiệm là khung cảnh báo an toàn đã bỏ (bài thu_KHTN1 B1) |
| Biểu tượng trong ô: `ICO('warning')` / `ICO('help')` | ⓘ (`IcoVe ten="info"`) ghép từ vòng `i-help` + vạch / chấm `i-warning` của demo | Chủ quán đòi ⓘ (11.12); demo không có `i-info` — xem phiếu `## Câu hỏi`. Nét biểu tượng vẽ thẳng (như `help` App đang dùng ở ô "Đã để riêng") nên màu nét theo #B06A12 của CSS demo; ở demo `<use>` của sprite vẽ nét nhạt hơn |
| Chữ mẫu | `mon.khongThuoc` / `tnk.khongChanDoan` — đúng từng chữ chủ quán chốt | (khối mới) |

Ảnh: `so_anh/so_demo_o_390.png` (khối `.tc-note.warn` CỦA DEMO, dựng trong chính demo với câu mới) ↔ `so_anh/so_app_o_390.png` (ô của App) · `so_anh/so_lech_o_390.png` (tô đỏ chỗ lệch > 24/255):
lệch ở biểu tượng (? ↔ ⓘ), mép nền trang quanh khung và khử răng cưa dòng chữ đầu; dòng hai trùng điểm ảnh.

## Trang món (`#detail`)
| Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|
| ảnh · nhóm · tên · giá · `.benefit-row` · mô tả · thành phần · công dụng · topping · ghi chú · số lượng · nút thêm giỏ | giữ nguyên thứ tự | thêm ô ⓘ NGAY sau `.benefit-row`, chỉ khi món có ≥ 1 nhãn nhu cầu (chủ quán 11.12) |

Ảnh: `mon_co_nhan_360/390/430.png`, `mon_co_nhan_1440.png` (màn rộng: ô ở cột phải, dưới nhãn), `mon_khong_nhan_390.png` (không ô).

## Kết quả trắc nghiệm (`#tcr`)
| Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|
| … gợi ý thức uống (lưới món + Nên chọn / hạn chế + lưu ý thường) · Điểm từng nhóm … | giữ nguyên thứ tự | thêm ô ⓘ giữa phần gợi ý đồ uống và "Điểm từng nhóm", luôn hiện (chủ quán 11.12). Màn mở đầu không đổi |

Ảnh: `tracnghiem_ketqua_360/390/430.png` (Trên 80%), `tracnghiem_ketqua_chua_chon_390.png` (chưa chọn % — dưới khối "Món quán gợi ý").
Chỉ màu có trong demo (K9 xanh).
