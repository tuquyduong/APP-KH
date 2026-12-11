# KH-KHONG-THUOC — Ô vàng ⓘ "không phải thuốc" ở Trang món và kết quả trắc nghiệm
<!-- Chủ quán chốt 11.12 16:11 (thư POS 11.12c; sổ thiet_ke/QUYET_DINH_APPKH.md: "Không phải là thuốc"). Việc thường [Th] — giao diện + nội dung, không đụng tiền / bảo mật. -->
<!-- ĐÂY LÀ CÂU PHÁP LÝ: Điều kiện giao dịch chung Điều 4.1. Chữ mặc định đúng từng chữ chủ quán chốt; sửa ở /admin cần giữ đúng ý điều khoản. -->

## Mục tiêu
1. Trang món: ô vàng ⓘ (nền vàng nhạt — màu khối lưu ý `.tc-note.warn` của demo) đặt NGAY DƯỚI hàng nhãn công dụng / nhu cầu (`.benefit-row`).
   Chỉ món có ít nhất một nhãn nhu cầu (`nhu_cau` của món trên `/menu`, lọc theo `nhu_cau_ds` của quán — cùng nguồn chip đang vẽ). Không "Xem thêm",
   không ẩn sau chạm; khách thấy trước nút Thêm vào giỏ. Câu: "Nhãn tham khảo theo dưỡng sinh. Không phải thuốc, không thay việc chữa bệnh."
2. Trắc nghiệm thể trạng, màn KẾT QUẢ: LUÔN có ô vàng ⓘ dưới phần gợi ý đồ uống (cả khi khách chọn Trên 80% lẫn chưa chọn / Dưới 80%).
   Câu: "Kết quả để tham khảo, không phải chẩn đoán bệnh." Màn mở đầu KHÔNG thêm.
3. Hai câu là mục danh mục sửa được ở /admin (macDinh đúng từng chữ). KHÔNG có công tắc `hien.*` — ô không ẩn được (xem `## Quyết định`).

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
  `ICO_NHUNG` của BieuTuong.jsx (gọi qua `IcoVe`, như `help`). Xem `## Quyết định (chat App KH 11.12, theo thư POS 11.12c — "Không được ẩn ô này")
- Biểu tượng ⓘ ghép từ nét demo (vòng `i-help` + vạch / chấm `i-warning`): GIỮ.
- Câu pháp lý KHÔNG được tắt: bỏ hai mục `hien.mon.khongThuoc`, `hien.tnk.khongChanDoan` và chỗ dùng `ndHien` của chúng. Chữ vẫn sửa được ở /admin.
  Trang món: ô hiện mọi lúc món có nhãn nhu cầu; kết quả trắc nghiệm: ô hiện mọi lúc.
