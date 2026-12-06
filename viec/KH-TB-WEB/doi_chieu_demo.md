# KH-TB-WEB — đối chiếu demo

Demo (`thiet_ke/app_kh_demo.html`, patch39) CÓ khuôn thông báo (PATCH28): dòng Tài khoản "Thông báo & âm thanh" (`.menu-item.acc-it` + huy hiệu `m-bell`, dòng 2241),
màn "Thông báo & âm thanh" (`.nt-state` "Thông báo đang tắt … [Bật]" + các `.notif-row` có `.switch`, dòng 4118–4122), bảng xin quyền `softAsk` (`.nt-prev`, `.nt-ul`, "Để sau").
App dựng hai khối mới CHỈ bằng lớp / giá trị của các khuôn đó (K9 xanh — không màu, phông mới). CSS riêng `src/giaoDien/thong_bao.css` chỉ chép 2 luật demo
(`.notif-row.dim .switch{opacity:.55}` → `.tb-dong.dim .switch`; `.hq-b.ghost`) + căn công tắc sang phải, cho hai nút xuống dòng khi chật.

Công cụ so ảnh (nháp, không vào kho): `/tmp/may_tbweb_tool/so_anh.js` — Chromium chụp đúng khối của demo và của App (POS giả + trình duyệt đẩy giả) ở 360 / 390 / 430,
ghép cạnh nhau (`*_cap.png`: trái demo, phải App) và tô đỏ chỗ lệch (`*_lech.png`). Tỉ lệ điểm ảnh lệch: dòng Tài khoản 17,0 / 15,7 / 14,0 %; thẻ mời 27,6 / 26,0 / 23,6 %
— toàn bộ phần lệch là CHỮ khác và phần cấu trúc ghi ở bảng dưới (màu nền, viền, bo góc, cỡ chữ, nút trùng demo).

## Màn Tài khoản (`#account`) — `so_anh/tk-dong_{360,390,430}_{cap,lech}.png`, toàn màn `so_anh/tk-tat_390.png`, `so_anh/tk-bat_390.png`, `so_anh/tk-them-app_390.png`, `so_anh/tk-chan_390.png`
| Khối trong demo | Đã làm | Khác gì, vì sao |
|---|---|---|
| Dòng "Thông báo & âm thanh" (`.menu-item.acc-it`, huy hiệu `m-bell`, chữ phụ trạng thái, `›` mở màn riêng) | Dòng "Thông báo đơn sẵn sàng", cùng `.menu-item.acc-it`, cùng huy hiệu `m-bell` (vẽ thẳng từ `<symbol>` của demo — index.html cấm sửa), chữ phụ = câu lợi ích | Thay `›` bằng `.switch` của màn Thông báo (demo dòng 4120): POS hiện CHỈ có MỘT loại tin (đơn sẵn sàng) → không cần màn riêng — theo phiếu (Quyết định 3: "Tài khoản có mục … (công tắc)"). Chữ khác (b) — demo hứa nhắc việc / Giờ vàng, App web chưa gửi được (chủ quán 06.12). Câu hỏi Q1. |
| (không có) | Quyền bị chặn: chữ phụ = câu hướng dẫn mở cài đặt, công tắc mờ (`.dim` như demo) | Trạng thái demo không vẽ — theo phiếu (Quyết định 3) |
| (không có) | Trình duyệt không nhận được Web Push (iPhone Safari chưa thêm App): chỉ chữ phụ "Thêm App ra màn hình chính để nhận thông báo", không công tắc | Theo phiếu (Quyết định 3, A5); câu demo "Trên iPhone cần thêm app ra màn hình chính trước" (dòng 4109) cùng ý |
| Quán chưa bật (POS 404) / khung App iPhone | Không vẽ dòng → màn giống hệt trước việc này | (a) dữ liệu POS chưa có |

## Màn Theo dõi đơn (`#tracking`) — `so_anh/the-moi_{360,390,430}_{cap,lech}.png`, toàn màn `so_anh/moi_390.png`, `so_anh/moi-da-bat_390.png`
| Khối trong demo | Đã làm | Khác gì, vì sao |
|---|---|---|
| `.nt-state` "Thông báo đang tắt" + chuông `i-bell` 16 + `small` + nút `.hq-b` "Bật" (màn Thông báo) | Thẻ mời `.nt-state.tb-moi` cùng màu / viền / chữ / chuông; tiêu đề "Báo bạn khi đồ uống xong?", câu lợi ích ở `small`; nút `.hq-b` "Bật thông báo" + `.hq-b.ghost` "Để sau" trong `.hq-btns` (khuôn hai nút của demo dòng 3537) | Thêm "Để sau" + hai nút xuống dưới câu: phiếu bổ sung 06.12 ("Để sau" → ẩn 7 ngày, tối đa 3 lần). Chữ khác (b) — không hứa nhắc lịch. Câu hỏi Q1. |
| Bật xong: `.nt-state.on` + dấu ✓ "Thông báo đang bật trên máy này" | Thẻ đổi thành `.nt-state.on` + ✓ "Đã bật — App sẽ báo khi đồ uống xong" | Chỉ chữ (b) |
| Bảng `softAsk` (`.nt-prev` tin mẫu, `.nt-ul`, "Để sau") | KHÔNG dựng bảng: bấm "Bật thông báo" hỏi quyền ngay | Ít thao tác (CLAUDE.md §5 "ít nút"): thẻ mời đã nói lợi ích; thêm bảng = thêm một chạm. Câu hỏi Q1. |
| Thứ tự khối Theo dõi đơn | Thẻ mời ngay dưới dòng "Giữ App mở để được báo khi đồ uống xong", trên các bước | Chỉ đơn NHẬN TẠI QUÁN đã trả (`da_tra` câu dài / `dang_lam` câu ngắn); đơn chờ trả QR, đơn giao, đơn một dòng (thẻ / nạp / thẻ quà): không có thẻ → màn như cũ |

Không tràn ngang ở 360 / 390 / 430 (bài thử `thu_KHTBWEB.js` ca `[rong] … không tràn ngang`). Chat App KH so lại lần cuối trước khi gộp.
