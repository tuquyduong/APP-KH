# KH-QUA-DA-DOI — đối chiếu demo (thiet_ke/app_kh_demo.html, patch39)

Ảnh: Chromium + Playwright có sẵn, 360 / 390 / 430 × 844, tỉ lệ điểm ảnh 2, POS giả (viec/KH-THU-TONG-1/pos_gia.js) với GET /qua `data: []` (POS tắt hết quà) và
GET /qua-da-doi 3 phiếu mẫu. Công cụ chụp ở nháp (/tmp/chup_qdd/chup.js — không thuộc kho).
- `so_anh/taikhoan_<w>.png` — Tài khoản App, cuộn tới nhóm "Của tôi" có dòng mới.
- `so_anh/doi_chieu_taikhoan_<w>.png` — demo màn account (trái) | App (phải), cùng chỗ cuộn.
- `so_anh/doi_chieu_dong_<w>.png` — dòng demo "Thẻ quà tặng" (`#wallet`, cùng khuôn `.menu-item.acc-it` + `#m-gift` 44) / dòng App "Quà đã đổi" / ảnh tô chỗ lệch (đỏ).
- `so_anh/quadadoi_tu_taikhoan_390.png` — màn Quà đã đổi mở từ dòng mới ở Tài khoản (POS không có quà — không bị đá về).

## Màn Tài khoản (account)
| Khối trong demo | Đã làm | Khác gì · lý do |
|---|---|---|
| Nhóm "Của tôi" (`.acc-g`) | giữ | — |
| Dòng `.menu-item.acc-it` (huy hiệu `.med` 44 + `.t` chữ đậm 600 + `small` 11px muted + `.chev ›`) | dòng MỚI "Quà đã đổi ›" dùng ĐÚNG khuôn này qua `DongMenu` có sẵn; huy hiệu `#m-gift` (demo dùng ở dòng "Thẻ quà tặng" màn Ví) | Chữ khác demo: demo không có dòng Quà đã đổi (chủ quán đồng ý 22:53 12.12 — dòng mới theo quyết định chủ quán, ghi ở sổ QUYET_DINH_APPKH.md); ảnh tô lệch chỉ ở chữ + lệch 1 px chiều cao dòng (67 so với 66 px của demo) — lệch 1 px này CÓ SẴN ở mọi dòng `acc-it` của App (dòng "Điểm, ví và voucher", "Đơn hàng"… cùng 67 px — bài E1 đo dòng mới cao bằng dòng trên), không do việc này |
| Thứ tự dòng nhóm Của tôi: Đơn hàng · Ví & Thẻ quà tặng · Gia đình | App (đã có từ KH-UUDAI-GON): Điểm, ví và voucher · **Quà đã đổi** · Đơn hàng · Mời bạn bè | Dòng mới đặt ngay dưới dòng điểm / ưu đãi (gần việc đổi điểm, ít thao tác); Ví & Thẻ quà tặng / Gia đình bỏ từ trước (a: việc sau KH-MUA-1 / sau khai trương) |
| Màu, phông, bóng, bo góc | chỉ của demo (không thêm CSS) | — (K9 xanh) |

## Màn Quà đã đổi (mở từ Tài khoản)
| Khối | Đã làm | Khác gì · lý do |
|---|---|---|
| Màn Quà đã đổi (KH-DOI-2) | không đổi giao diện | Chỉ thêm lối vào; POS không có quà vẫn mở được; nút lùi về Tài khoản (lịch sử trong App). Thanh tab vẫn sáng "Ưu đãi" (tuyến /uudai/qua thuộc tab Ưu đãi — giữ như cũ, ghi Phát hiện) |

## Nghiệm thu /admin
Khoá mới: `tk.quaDaDoi` "Quà đã đổi", `tk.quaDaDoi.phu` "Mã phiếu chờ nhận, voucher đã đổi" (`data-nd` qua `<Chu>`), `hien.tk.quaDaDoi` (battat, mặc định bật) — nhóm "Tài khoản"
(manNhom: tuyến taikhoan đã có nhóm này). Mục mới tới được ở /admin: Đi tới màn Tài khoản → Chữ của màn này / Tìm chữ "Quà đã đổi".
