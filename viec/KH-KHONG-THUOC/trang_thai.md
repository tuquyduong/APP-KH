# KH-KHONG-THUOC — trạng thái

## Đã làm
- `src/components/OLuuY.jsx` (mới): ô lưu ý vàng ⓘ dùng chung; `src/giaoDien/luu_y.css` (mới, màu `.tc-note.warn` của demo) nạp ở `src/main.jsx`.
- `src/components/BieuTuong.jsx`: thêm biểu tượng `info` (ⓘ) vào ICO_NHUNG, ghép từ nét `i-help` + `i-warning` của demo.
- `src/pages/TrangMon.jsx`: ô `mon.khongThuoc` ngay sau `.benefit-row`, chỉ khi `nhuCau.length > 0` (nhãn nhu cầu theo `nhu_cau_ds` của quán). Không ẩn được.
- `src/pages/TracNghiemKetQua.jsx`: ô `tnk.khongChanDoan` sau phần gợi ý đồ uống (cả hai nhánh coGoiY), trước "Điểm từng nhóm", không điều kiện. Không ẩn được.
- Danh mục: `src/noiDung/nd/menu.js` (+ mon.khongThuoc), `src/noiDung/nd/taiKhoan.js` (+ tnk.khongChanDoan). Không thêm nhóm / tuyến (manNhom.js đã có).
- Quyết định 11.12 (chat App KH, theo thư POS 11.12c "Không được ẩn ô này"): giữ ⓘ ghép từ nét demo; BỎ hai công tắc `hien.mon.khongThuoc` / `hien.tnk.khongChanDoan`
  đã làm ở bản đầu (commit bcdd050). Phiếu: commit 9379314 lỡ cắt mất Nghiệm thu / Thử tay → commit PHIEU kế tiếp khôi phục.
- Bài `cong_cu/thu_KHKHONGTHUOC.js` (mới).
- Nhánh rebase lên main 3b45ee7 (theo điều phối, sau khi main gộp KH-THONG-BAO) — không xung đột; bằng chứng đỏ chạy lại trên 3b45ee7.

## Bài cũ
- Không sửa bài cũ nào. Hai bài cũ đỏ ở bản nháp đầu đã tránh bằng cách sửa CODE, không sửa bài:
  thu_KHUI2 (biểu tượng `<Ico>` phải có trong sprite → ⓘ gọi qua `IcoVe` như `help`) · thu_KHTN1 B1 (cấm lớp `tc-note warn` ở kết quả — khung cảnh báo an toàn đã bỏ → ô dùng lớp riêng `o-luu-y`).

## Kết quả kiểm (trên nhánh đã rebase 3b45ee7, chạy lại sau khi bỏ công tắc)
- thu_KHKHONGTHUOC: KHONG_TRINH_DUYET=1 14 đạt · 0 hỏng · Chromium 62 đạt · 0 hỏng (Trang món 360/390/430: có nhãn / không nhãn / chỉ chip "Hợp:" / chuyển món; kết quả trắc nghiệm 360/390/430 Trên 80% + 390 chưa chọn; màn mở đầu không ô; không tràn, không lỗi JS).
- Trên gốc 3b45ee7: 3 đạt · 11 hỏng (Node), 17 đạt · 45 hỏng (Chromium) — bang_chung_do.txt.
- Sau khi bỏ công tắc: thu_KHKHONGTHUOC 14/0 + Chromium 62/0 (ảnh chụp lại), KHADMIN2 Chromium 75/0, màn rộng 1440 không lỗi; trên gốc vẫn 11 / 45 hỏng.
- Chromium bài liên quan (bản đầu, chạy lần lượt, máy 2 lõi): KHTN1 98/0 · KHTN2 37/0 · KHTN3 61/0 · KHNHUCAU2 109/0 · KHUI5a 356/0 · KHTHEMON1 32/0 · KHMUA1 130/0 · KHADMIN2 75/0 · KHADMIN1 179/0.
- Màn rộng 1440 (kịch bản nháp): ô ở cột phải dưới nhãn, không tràn, không lỗi JS.
- So demo: getComputedStyle khối `.tc-note.warn` của demo ↔ `.o-luu-y` của App trùng 8/8 thuộc tính (doi_chieu_demo.md).
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 139 đạt · 0 hỏng.

## Thử tay (chủ quán)
1. Menu → chạm món có nhãn nhu cầu → ô vàng ⓘ ngay dưới nhãn, trên nút Thêm vào giỏ.
2. Chạm món không có nhãn nhu cầu → không có ô.
3. Tài khoản → Thể trạng của tôi → dưới phần gợi ý đồ uống có ô "Kết quả để tham khảo, không phải chẩn đoán bệnh."


## Cổng (mốc 3b45ee7 — main chưa đổi)
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 3b45ee7 HEAD viec/KH-KHONG-THUOC` (head 35f7116, sau khi bỏ công tắc): ✓ CỔNG CHẠY ĐẠT.
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 139 đạt · 0 hỏng.

HEAD ĐÃ KIỂM: 35f7116
