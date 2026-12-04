# KH-VI-2 — đối chiếu demo

Demo `thiet_ke/app_kh_demo.html` KHÔNG có Quà chào mừng (grep "chào mừng" trong demo: 0 dòng). Mọi khối dưới đây là khối MỚI do phiếu KH-VI-2
(chủ quán duyệt trang "duyệt một lần" 03.12, phiếu 2; hợp đồng POS v32) — không có bản demo để chép. Chỉ dùng lớp / màu ĐÃ CÓ (không CSS mới → K9 không đổi):
`.vt-cong-nhan` (viên trắng mờ trong ô số dư — sẵn có ở "Đã nạp"), `.vt-luat` (dòng nhắc xám dưới ô số dư), `BangNoi` (`.sheet` / `.panel` của demo),
`.checkout-btn` / `.ghost-btn` (nút của demo). Ảnh ở `so_anh/` (390 × 844, thêm `_360`, `_430`).

## Ví của tôi (/uudai/vi) — `vi_co_qua.png`, `vi_het_qua.png`
| Khối | Đã làm | Khác demo / lý do |
|---|---|---|
| Ô số dư | `so_du_vi` NGUYÊN (không đổi) | như KH-NAP-1 |
| Dòng "Trong đó Quà chào mừng … — còn …" | viên `.vt-cong-nhan` dưới số dư, chỉ khi còn quà | khối mới (phiếu KH-VI-2); không quà → ẩn (CLAUDE.md §5 "dữ liệu POS chưa trả → ẩn") |
| Dòng nhắc quà | `.vt-luat` trên dòng nhắc luật cũ, chỉ khi còn quà | khối mới (phiếu mục 4) |
| Lịch sử ví | 2 loại mới dùng đúng khuôn dòng sẵn có (+ / −) | như KH-NAP-1 |

## Bảng báo lần đầu (mọi màn) — `bang_qua.png`
| Khối | Đã làm | Khác demo / lý do |
|---|---|---|
| Bảng nổi | khuôn `BangNoi` (`.sheet` demo), tiêu đề + dòng phụ + "Xem ví" (`.checkout-btn`) + "Để sau" (`.ghost-btn`) | khối mới (phiếu mục 5) |

## Thanh toán nạp / thẻ — `tt_nap_qua.png`
| Khối | Đã làm | Khác demo / lý do |
|---|---|---|
| Dòng nhắc quà trước nút trả | `.vt-luat`, chỉ khi giỏ có thẻ / nạp VÀ khách còn quà | khối mới (phiếu mục 4); cách trả, nút, bảng tiền không đổi |

Không so pixel demo ↔ app cho các khối này (demo không có). Các phần còn lại của Ví / Thanh toán không đổi code giao diện.
