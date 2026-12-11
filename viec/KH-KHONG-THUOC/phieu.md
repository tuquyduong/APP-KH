# KH-KHONG-THUOC — Ô vàng ⓘ "không phải thuốc" ở Trang món và kết quả trắc nghiệm
<!-- Chủ quán chốt 11.12 16:11 (thư POS 11.12c; sổ thiet_ke/QUYET_DINH_APPKH.md: "Không phải là thuốc"). Việc thường [Th] — giao diện + nội dung, không đụng tiền / bảo mật. -->
<!-- ĐÂY LÀ CÂU PHÁP LÝ: Điều kiện giao dịch chung Điều 4.1. Chữ mặc định đúng từng chữ chủ quán chốt; sửa ở /admin cần giữ đúng ý điều khoản. -->

## Mục tiêu
1. Trang món: ô vàng ⓘ (nền vàng nhạt — màu khối lưu ý `.tc-note.warn` của demo) đặt NGAY DƯỚI hàng nhãn công dụng / nhu cầu (`.benefit-row`).
   Chỉ món có ít nhất một nhãn nhu cầu (`nhu_cau` của món trên `/menu`, lọc theo `nhu_cau_ds` của quán — cùng nguồn chip đang vẽ). Không "Xem thêm",
   không ẩn sau chạm; khách thấy trước nút Thêm vào giỏ. Câu: "Nhãn tham khảo theo dưỡng sinh. Không phải thuốc, không thay việc chữa bệnh."
2. Trắc nghiệm thể trạng, màn KẾT QUẢ: LUÔN có ô vàng ⓘ dưới phần gợi ý đồ uống (cả khi khách chọn Trên 80% lẫn chưa chọn / Dưới 80%).
   Câu: "Kết quả để tham khảo, không phải chẩn đoán bệnh." Màn mở đầu KHÔNG thêm.
3. Hai câu là mục danh mục sửa được ở /admin (macDinh đúng từng chữ), mỗi ô có công tắc `hien.*` mặc định BẬT.

## Phạm vi
- src/components/OLuuY.jsx
- src/components/BieuTuong.jsx
- src/giaoDien/luu_y.css
- src/main.jsx
- src/pages/TrangMon.jsx
- src/pages/TracNghiemKetQua.jsx
- src/noiDung/nd/menu.js
- src/noiDung/nd/taiKhoan.js
- cong_cu/thu_KHKHONGTHUOC.js
- viec/KH-KHONG-THUOC/**

## Cách làm
- Một ô dùng chung `src/components/OLuuY.jsx` (`<OLuuY k="…" />`): dáng `.tc-note` của demo + màu `.tc-note.warn` của demo (nền #FFF6E8, viền #F0C98A,
  biểu tượng #B06A12) chép vào `src/giaoDien/luu_y.css` dưới lớp riêng `.o-luu-y` — KHÔNG dùng lớp `.warn`: ở kết quả trắc nghiệm `.warn` là khung cảnh báo
  an toàn đã bỏ ở bản 2 (bài cũ thu_KHTN1 B1 canh), giữ nguyên nghĩa bài đó.
- Biểu tượng ⓘ: demo / App KHÔNG có `i-info` → ghép từ phần có sẵn của demo (vòng tròn của `i-help`, vạch + chấm của `i-warning`), thêm vào bộ vẽ thẳng
  `ICO_NHUNG` của BieuTuong.jsx (gọi qua `IcoVe`, như `help`). Xem `## Câu hỏi`.

## Nghiệm thu
- A1 Trang món, món CÓ nhãn nhu cầu: đúng một ô, đúng từng chữ, nằm NGAY sau hàng nhãn, trên nút Thêm vào giỏ, nền #FFF6E8, có ⓘ, thấy ngay (không chạm).
- A2 Món KHÔNG nhãn nhu cầu (kể cả món chỉ có chip thể chất "Hợp: …"): không có ô.
- A3 Kết quả trắc nghiệm: luôn có ô, đúng từng chữ, dưới phần gợi ý đồ uống (lưới "Thức uống gợi ý tại quán" + Nên chọn khi Trên 80%; khối "Món quán gợi ý" khi chưa chọn), trên "Điểm từng nhóm".
- A4 Màn mở đầu trắc nghiệm: không có ô.
- A5 Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin. Khoá mới:
  `mon.khongThuoc` (Trang món, chữ) · `hien.mon.khongThuoc` (Trang món, bật tắt, mặc định BẬT) ·
  `tnk.khongChanDoan` (Trắc nghiệm, chữ) · `hien.tnk.khongChanDoan` (Trắc nghiệm, bật tắt, mặc định BẬT). Tên mục ghi rõ "CÂU PHÁP LÝ, Điều kiện giao dịch chung Điều 4.1".
  Mục mới tới được ở /admin: Đi tới màn Trang món / Kết quả trắc nghiệm → Chữ của màn này / Tìm chữ (nhóm "Trang món", "Trắc nghiệm" đã gắn sẵn trong manNhom.js, không thêm nhóm / tuyến).
- A6 360 / 390 / 430 không tràn ngang, ô không tràn khung, không lỗi JS; ảnh ở so_anh/.
- A7 Bài thu_KHKHONGTHUOC đỏ trên gốc e4e3c47, xanh sau vá; `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` xanh; cổng ĐẠT.

## Thử tay (chủ quán, trên điện thoại)
1. Menu → chạm một món có nhãn nhu cầu (vd Ngủ ngon) → ô vàng ⓘ ngay dưới nhãn, trên nút Thêm vào giỏ.
2. Chạm một món không có nhãn nhu cầu → không có ô.
3. Tài khoản → Thể trạng của tôi (đã làm trắc nghiệm) → kéo xuống dưới phần gợi ý đồ uống → ô vàng ⓘ "Kết quả để tham khảo, không phải chẩn đoán bệnh."

## Câu hỏi
- Thư giao việc ghi "biểu tượng ⓘ có sẵn trong App/demo" — thực tế KHÔNG có (grep `ⓘ` / `i-info` trong src/ và thiet_ke/app_kh_demo.html: 0 kết quả).
  Đã ghép ⓘ từ nét có sẵn của demo (vòng `i-help` + vạch / chấm `i-warning`), cùng lớp nét tq-*. Nếu chủ quán muốn dùng nguyên `i-help` (dấu ?) thì đổi một dòng ở OLuuY.jsx.
- Công tắc `hien.*` cho phép người có quyền sửa /admin TẮT câu pháp lý. Làm theo khuôn khối mới (§11) và thư giao việc (mặc định BẬT, tên mục ghi "nên luôn BẬT").
  Nếu chủ quán muốn câu này không tắt được thì bỏ hai mục `hien.*` (khoá cứng như "App tự tính").
