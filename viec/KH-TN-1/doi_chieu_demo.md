# KH-TN-1 — đối chiếu demo (CLAUDE.md §5)

Màn đụng tới: **Kết quả trắc nghiệm thể trạng** (demo `tcr`, `thiet_ke/app_kh_demo.html` patch39). Ảnh 390×844 (chuẩn) + 360 + 430 trong `so_anh/` (`chup_anh.js`, App thật trong Chromium, POS giả, dữ liệu mẫu cố định: nữ, Khí hư 62 + Dương hư 45, menu 4 món).
Chữ / số / kiểu của màn KHÔNG đổi, trừ các dòng ở bảng dưới. Mọi lớp CSS dùng lại của demo (`.card.tcr-sec`, `.tt`, `.tx`, `.hq-btns`, `.hq-b`, `.care-disclaimer`, `.tc-link`) — không thêm màu / phông mới (K9).

| Khối trong demo | Đã làm | Khác gì · lý do |
|---|---|---|
| Hero kết quả (huy hiệu, tiêu đề, mức, dòng phụ) | giữ nguyên | không khác |
| Ghi chú (xung đột, nhiều thể) | giữ nguyên, LUÔN hiện | không khác |
| Ghi chú an toàn — khung vàng "Bạn đã chọn: … tránh sơn tra, hoa hồng, quế… Hỏi ý kiến bác sĩ" (`tcrNotes`) | **BỎ** (bản 2) | khác demo vì quyết định chủ quán 05.12 (phiếu bản 2): "bỏ qua các cảnh báo về mang thai và dị ứng vì chúng ta là đồ ăn" — sổ quyết định thắng demo (CLAUDE.md §10). Ảnh `5_ban_cu_dau_ket_qua*.png`: bản lưu cũ có "Đang mang thai" mở lại không còn khung |
| Kết luận tổng thể | giữ nguyên | không khác |
| Khối thể chính / phụ (`tcBlock`): Đặc điểm thường gặp · Gợi ý chăm sóc · Thức uống gợi ý | **Đặc điểm** luôn hiện; **Gợi ý chăm sóc** + **Thức uống gợi ý** CHỈ khi khách chọn "Trên 80%" | khác demo vì quyết định chủ quán 03.12 (phiếu KH-TN-1): "Dưới 80% → KHÔNG hiện gợi ý theo thể chất ở đâu cả". Lý do (khác (a)–(e) nhưng là chốt của chủ quán, có trong phiếu) — `## Câu hỏi` 1 ở `trang_thai.md` cho chủ quán đảo lại nếu muốn giữ "Gợi ý chăm sóc" |
| **Câu hỏi "Bạn cảm thấy kết quả phù hợp với bạn bao nhiêu %?" + hai nút Trên 80% / Dưới 80% + dòng "Bạn đã chọn: … · Đổi"** | MỚI, đặt sau khối thể, ngay trước phần gợi ý | demo không có — khối mới do chủ quán chốt 03.12 (phiếu KH-TN-1). Dùng thẻ `.card.tcr-sec` + `.hq-b` có sẵn của demo |
| Thức uống gợi ý tại quán (lưới món) | giữ, CHỈ khi Trên 80% | như trên |
| Nên chọn / Nên hạn chế + lưu ý | giữ, CHỈ khi Trên 80% | như trên. Bản 2: KHÔNG còn nhánh "tình trạng đặc biệt" (danh sách món tính bình, "cà phê, rượu bia", lưu ý "Vì bạn đang có tình trạng đặc biệt…") — mọi khách nhận gợi ý như nhau; chỉ còn lưu ý thường (`tnk.luuYThuong`). Ảnh `6_ban_cu_goi_y*.png` |
| Màn câu hỏi, trang cuối (`tcq` "Hai câu cuối": nóng / lạnh + "Câu an toàn" với danh sách ô tình trạng đặc biệt) | còn MỘT câu: nóng / lạnh; tên màn "Câu cuối"; nút Xem kết quả | khác demo vì quyết định chủ quán 05.12 (bản 2) — câu tình trạng đặc biệt không còn dùng vào việc gì nên bỏ cho khách bớt một bước. Ảnh `4_cau_cuoi*.png` |
| Nhãn khối khi chưa thấy xu hướng rõ (kind `none`): demo "Gợi ý tạm thời" | "Thể tham khảo" | chỉ đổi chữ (sửa được ở /admin, khoá `tnk.goiYTam`): nội dung khối khi chưa Trên 80% chỉ còn "Đặc điểm thường gặp", không còn gợi ý nên nhãn "Gợi ý tạm thời" nói ngược |
| "Sao chép kết quả và góp ý" (`tcCopy`) | giữ, bỏ dòng "Tình trạng đặc biệt: …" | cùng quyết định 05.12 |
| Điểm từng nhóm · Xem lại từng câu · Góp ý (sao chép) · Lưu / Xoá · Làm lại · Nguồn | giữ nguyên | không khác |

Cỡ 360 / 430: câu hỏi xuống dòng gọn, hai nút cùng hàng, không tràn ngang (ảnh `*_360.png`, `*_430.png`). Không có ảnh Menu: Menu / Trang chủ của App không có khối gợi ý theo thể chất (`trang_thai.md` › Phát hiện 1).
Chat App KH so ảnh lần cuối trước khi gộp.
