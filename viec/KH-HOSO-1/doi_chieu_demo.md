# KH-HOSO-1 — đối chiếu demo (`thiet_ke/app_kh_demo.html` patch39, hàm `renderProfile` dòng 3931–3945)

Ảnh App ở `so_anh/` (360 / 390 / 430; POS giả theo hợp đồng v30; do `cong_cu/thu_KHHOSO1.js` chụp khi đặt `LUU_ANH_DIR`):
`hoso_tat_*` (công tắc TẮT — như hôm nay, chỉ câu ngày sinh đổi), `hoso_bat_*` (BẬT), `hoso_loi-email_390`, `hoso_hoi-xoa-email_390`.
Ảnh demo ↔ app cạnh nhau chưa chụp (demo không có khách mẫu / POS giả cho các ô mới); chat App KH so lại lần cuối trước khi gộp.
Khối MỚI không CSS mới: dùng lại lớp có sẵn của demo (`card pf-card`, `.tt`, `.pf-row label`, `small`, `.pf-chips`, `.hq-b`, `.hq-b.ghost`, `.pf-note`, `.pf-xn`, `.nt-state`).

## Thông tin cá nhân (profile) — `hoso_*`
| Khối trong demo | Đã làm | Khác gì · lý do |
|---|---|---|
| Hàng "Email" TRONG thẻ "Thông tin" (`<input placeholder="Không bắt buộc">`, dòng 3939) | Thẻ RIÊNG "Thông tin thêm" ngay sau thẻ "Thông tin", ô `type=email`, nhãn "Email (không bắt buộc)", gợi ý nhỏ, báo lỗi dưới ô | Phiếu KH-HOSO-1 mục 1 (chủ quán duyệt 03.12): thẻ riêng, tắt / bật bằng công tắc nên KHÔNG chèn vào thẻ "Thông tin" (công tắc TẮT = Hồ sơ y như hôm nay). Không thuộc (a)–(e) của CLAUDE.md §5 — ghi `## Phát hiện` 5 để chat App KH xác nhận |
| Hàng "Giới tính" với `.pf-chips.sm`, chỉ Nữ · Nam (dòng 3940) | `.pf-chips` cỡ thường, 4 lựa chọn Nữ · Nam · Khác · Không muốn nói + nút "Bỏ chọn" (`.hq-b.ghost`) | Phiếu mục 1 ("như mẫu đã duyệt", 4 lựa chọn theo hợp đồng v30, bỏ chọn → `null`); App bỏ `.sm` như đã làm ở ô xưng hô (giao diện KH-UI-3b). Chữ phụ demo "Điền sẵn cho bài trắc nghiệm thể trạng" KHÔNG làm — chưa có yêu cầu nối với trắc nghiệm (lý do (a)) |
| Lưu: demo tự lưu khi `onchange` | Một nút "Lưu" `.hq-b` cho cả thẻ, báo "Đã lưu thông tin thêm" (`.save-ok`) | Hồ sơ App lưu qua POS (PUT /toi) theo từng thẻ có nút Lưu, như các thẻ Tên / Địa chỉ — cùng khuôn đã chốt ở KH-UI-3b |
| `.pf-row small` ghi chú dưới ô | "Để quán gửi ưu đãi / hoá đơn nếu bạn muốn. Để trống rồi lưu là xoá email." | Chữ theo phiếu, không phải chữ mẫu demo (lý do (b)) |
| (không có trong demo) hộp hỏi lại | "Xoá email … khỏi hồ sơ?" + "Xoá email" / "Giữ lại" (`.pf-xn`, `.hq-b`, `.hq-b.ghost`) | Mới theo phiếu A1; dùng lại khuôn hộp hỏi lại của ô Ngày sinh (KH-SINH-1) |
| Ô Ngày sinh (demo: "Quà sinh nhật", dòng 3947+) | Thẻ "Ngày sinh" giữ như KH-SINH-1; CHỈ đổi câu `small` dưới ô sang câu mới (phiếu mục 4) | Chữ theo phiếu (lý do (b)); câu dài hơn → xuống 4–5 dòng ở 360 px, không tràn (ảnh `hoso_tat_360`) |
| Thẻ "Bảo mật" (dòng Mã PIN thanh toán…) | Không chạm | KH-SUA-2 sửa dòng này ở nhánh khác |
