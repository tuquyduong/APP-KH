# KH-KHONG-THUOC-2 — Ô vàng ⓘ "không phải thuốc" ở Trang món: mọi món có thông tin công dụng
<!-- Chủ quán chốt thêm 11.12 (~18:50, qua chat App KH), sau khi KH-KHONG-THUOC gộp main 815dad3. Việc thường [Th] — giao diện, không đụng tiền / bảo mật. -->
<!-- Câu pháp lý: Điều kiện giao dịch chung Điều 4.1; ô KHÔNG ẩn được (quyết định KH-KHONG-THUOC). -->

## Mục tiêu
1. Trang món: ô vàng ⓘ (`mon.khongThuoc`, đã có) hiện khi món có BẤT KỲ thông tin công dụng — nhãn nhu cầu, HOẶC chip "Hợp: thể…" (`the_chat`),
   HOẶC dòng "Công dụng: …" (`cong_dung`). Món không có cả ba → không ô.
2. Vị trí: NGAY TRƯỚC khối công dụng đầu tiên khách thấy — có hàng nhãn / chip thì ngay dưới hàng đó (như hiện nay); không có hàng nhãn mà chỉ có "Công dụng"
   thì ngay trước dòng "Công dụng:" (dưới mô tả / Thành phần). Luôn trên nút Thêm vào giỏ. Mỗi món tối đa một ô.
3. Sửa kèm: TrangMon.jsx dòng `{moTa ?<div` trả lại dấu cách như cũ (`{moTa ? <div`).
4. Ghi quyết định vào thiet_ke/QUYET_DINH_APPKH.md (11.12) — cả quyết định 16:11 của KH-KHONG-THUOC (chưa có trong sổ).

## Phạm vi
- src/pages/TrangMon.jsx
- src/noiDung/nd/menu.js
- cong_cu/thu_KHKHONGTHUOC.js
- thiet_ke/QUYET_DINH_APPKH.md
- viec/KH-KHONG-THUOC-2/**

## Cách làm
- `coNhan = nhuCau.length > 0 || hop.length > 0` (đúng điều kiện hàng `.benefit-row` đang có). Ô khai MỘT lần (`oKhongThuoc`), đặt ở hai chỗ loại trừ nhau:
  `{coNhan && oKhongThuoc}` ngay sau hàng nhãn · `{!coNhan && congDung && oKhongThuoc}` ngay trước dòng "Công dụng:". Không thêm khoá danh mục mới
  (chỉ sửa tên mục `mon.khongThuoc` cho đúng điều kiện mới); không thêm CSS.

## Nghiệm thu
- A1 Món có nhãn nhu cầu (Trà Lục Bảo — có cả chip "Hợp:" và "Công dụng:"): đúng MỘT ô, ngay sau hàng nhãn, trên nút thêm giỏ (360 / 390 / 430).
- A2 Món chỉ có chip "Hợp: …" (Trà Phổ Nhĩ Táo Đỏ, bỏ nhu cầu): CÓ ô, ngay sau hàng nhãn.
- A3 Món chỉ có "Công dụng:" (Cà phê Muối giả: không nhu cầu, không thể chất): CÓ đúng một ô, là phần tử ngay trước dòng "Công dụng:", dưới Thành phần, trên nút thêm giỏ.
- A4 Món không có cả ba (Nước ép): không ô.
- A5 Kết quả trắc nghiệm không đổi (luôn có ô; màn mở đầu không). Không thêm khoá: mục `mon.khongThuoc` vẫn sửa được ở /admin, tới được qua Đi tới màn Trang món → Chữ của màn này / Tìm chữ.
- A6 Không tràn ngang, không lỗi JS. Ảnh ở so_anh/ (thêm mon_chi_hop_390, mon_chi_cong_dung_390).
- A7 thu_KHKHONGTHUOC (bài cũ sửa) đỏ trên gốc 815dad3, xanh sau vá; `--day-du` xanh; cổng mốc 815dad3 ĐẠT.

## Thử tay (chủ quán, trên điện thoại)
1. Mở một món chỉ có chip "Hợp: …" (không nhãn nhu cầu) → có ô vàng ⓘ ngay dưới chip.
2. Mở một món chỉ có dòng "Công dụng:" → ô vàng ⓘ ngay trên dòng "Công dụng:".
3. Mở một món không có nhãn, chip, công dụng → không có ô.
