# KH-DQ-LOI — đối chiếu demo (thiet_ke/app_kh_demo.html patch39) ↔ App

Ảnh ở `so_anh/` (màn đầu 844 px, tab Ưu đãi, khách Linh 120 điểm, POS giả `viec/KH-THU-TONG-1/pos_gia.js` mặc định — có 2 quà đang bật):
- `cap_uudai_<360|390|430>.png` — ba ô: demo (`dismissSplash()`, `go('rewards')`) | App sau việc | App tô đỏ chỗ lệch điểm ảnh (chênh > 40).
- `truoc_sau_uudai_<360|390|430>.png` — ba ô: App trước (main 8b74a0f) | App sau | tô đỏ chỗ lệch → CHỈ thanh Điểm đổi ("Điểm tích lũy ›" → "điểm  Đổi quà ›"); bố cục không dịch.
- `sau_uudai_820.png` — App sau ở 820; `kho_qua_390.png` — Kho quà mở ra từ lối vào (màn KH-DOI-2, không đổi).
- Công cụ nháp `/home/claude/nhap_dq/so.js` + ghép PIL (không vào kho).

Chỗ tô đỏ trong `cap_*` ngoài thanh Điểm = khác bố cục theo các quyết định 12.12 của KH-UUDAI-GON (đã đối chiếu ở `viec/KH-UUDAI-GON/doi_chieu_demo.md`) + khác dữ liệu (số mẫu demo ↔ số POS giả).

## Ưu đãi — demo `#rewards` (chỉ phần việc này đụng)
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `.wallet-row` Điểm (thành thanh Điểm từ KH-UUDAI-GON) — demo không có lối Đổi quà (Đổi điểm là màn KH-DOI-1 chủ quán duyệt 26.11) | POS có quà đang bật: thanh ghi "120 điểm" + chữ nhỏ "Đổi quà ›" ở cuối thanh thay dấu › (màu `--pink-dark` của demo — màu nút đổi quà `.dq-doi`, đậm 700, cỡ 10,5 px / 12 px ≥ 600 px, K9 xanh); chạm chữ hay cả thanh → Kho quà. Không có lối: "120 Điểm tích lũy ›" như cũ, chạm → cuộn tới Lịch sử điểm | quyết định chủ quán 12.12 21:46 (chọn kiểu A qua demo A \| B — sổ QUYET_DINH_APPKH.md thắng, CLAUDE.md §10); nhãn ngắn "điểm" để đủ chỗ cho "Đổi quà ›" (demo A chủ quán xem); chỉ hiện khi POS có quà — (a) không dữ liệu POS thì ẩn |
| mọi khối khác | không đụng | — |

## Kho quà — `/uudai/doi-qua`
Không đổi (KH-DOI-2). Mở thẳng khi POS không có quà đang bật → về /uudai (luồng, không phải giao diện).
