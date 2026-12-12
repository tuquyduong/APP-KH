# KH-DQ-LOI — đối chiếu demo (thiet_ke/app_kh_demo.html patch39) ↔ App

Ảnh ở `so_anh/` (màn đầu 844 px, tab Ưu đãi, khách Linh 120 điểm, POS giả `viec/KH-THU-TONG-1/pos_gia.js` mặc định — có 2 quà đang bật):
- `cap_uudai_<360|390|430>.png` — ba ô: demo (`dismissSplash()`, `go('rewards')`) | App sau việc | App tô đỏ chỗ lệch điểm ảnh (chênh > 40).
- `truoc_sau_uudai_<360|390|430>.png` — ba ô: App trước (main 8b74a0f) | App sau | tô đỏ chỗ lệch → chỉ có nút "Đổi điểm lấy quà" mới và phần dưới dịch xuống.
- `sau_uudai_820.png` — App sau ở 820 (nút trải hết bề ngang khu thẻ); `kho_qua_390.png` — Kho quà mở ra từ nút (màn KH-DOI-2, không đổi).
- Công cụ nháp `/home/claude/nhap_dq/so.js` + ghép PIL (không vào kho).

Chỗ tô đỏ trong `cap_*` ngoài nút mới = khác bố cục theo các quyết định 12.12 của KH-UUDAI-GON (đã đối chiếu ở `viec/KH-UUDAI-GON/doi_chieu_demo.md`) + khác dữ liệu (số mẫu demo ↔ số POS giả).

## Ưu đãi — demo `#rewards` (chỉ phần việc này đụng)
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| — (demo không có lối Đổi quà; Đổi điểm là màn KH-DOI-1 chủ quán duyệt 26.11) | nút "Đổi điểm lấy quà" ngay dưới thẻ hội viên + 3 thanh: khuôn `.support-row` của demo (ô biểu tượng `.ic` 40 px bo 12, `.t` + `.s`, bóng demo), biểu tượng quà `Med gift`, "›" như thanh; nền + viền = thanh Điểm (`linear-gradient(160deg,#FFFBEF,#FFF3DC)`, `rgba(215,185,129,.45)` — màu demo, K9 xanh); trải hai cột lưới `.ud-dai` | quyết định chủ quán 12.12 ~21:40 (chọn kiểu B qua demo A \| B — sổ QUYET_DINH_APPKH.md thắng, CLAUDE.md §10); chỉ hiện khi POS có quà đang bật — (a) không có dữ liệu POS thì ẩn |
| `.wallet-row` Điểm (đã thành thanh Điểm từ KH-UUDAI-GON) | giữ "120 Điểm tích lũy ›"; có lối Đổi quà → chạm mở Kho quà, không có → cuộn tới Lịch sử điểm | không đổi so với KH-UUDAI-GON |
| mọi khối khác | không đụng | — |

## Kho quà — `/uudai/doi-qua`
Không đổi (KH-DOI-2). Mở thẳng khi POS không có quà đang bật → về /uudai (luồng, không phải giao diện).
