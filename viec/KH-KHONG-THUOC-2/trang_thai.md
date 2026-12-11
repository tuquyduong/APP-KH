# KH-KHONG-THUOC-2 — trạng thái

## Đã làm
- `src/pages/TrangMon.jsx`: `coNhan = nhuCau.length > 0 || hop.length > 0` (dùng cho hàng `.benefit-row` và ô); ô `mon.khongThuoc` khai một lần (`oKhongThuoc`),
  đặt `{coNhan && oKhongThuoc}` sau hàng nhãn và `{!coNhan && congDung && oKhongThuoc}` ngay trước dòng "Công dụng:" — mỗi món tối đa một ô, không ẩn được.
  Trả dấu cách `{moTa ? <div` như cũ.
- `src/noiDung/nd/menu.js`: tên mục `mon.khongThuoc` ghi điều kiện mới (macDinh không đổi). Không khoá mới.
- `thiet_ke/QUYET_DINH_APPKH.md` (11.12): thêm quyết định ~18:50 (KH-KHONG-THUOC-2) và 16:11 (KH-KHONG-THUOC, "Không được ẩn ô này" — trước chưa có trong sổ).
- Bài cũ sửa `cong_cu/thu_KHKHONGTHUOC.js`: N5 (hai chỗ đặt, một ô), N8 (dấu cách moTa), M4 / M5 (chỉ "Hợp:" → có ô; chỉ "Công dụng:" → có ô ngay trước dòng, trên nút thêm giỏ;
  không gì → không ô). POS giả trong bài: TPN bỏ nhu cầu (còn the_chat), CFM bỏ nhu cầu / thể chất và thêm cong_dung, mo_ta, thanh_phan.

## Kết quả kiểm (nhánh viec/KH-KHONG-THUOC-2 từ main 815dad3)
- thu_KHKHONGTHUOC: KHONG_TRINH_DUYET=1 16 đạt · 0 hỏng · Chromium 66 đạt · 0 hỏng (ảnh so_anh/).
- Trên gốc 815dad3: 13 đạt · 3 hỏng (Node), 60 đạt · 6 hỏng (Chromium) — bang_chung_do.txt.
- Chromium bài liên quan: KHNHUCAU2 109/0 · KHTHEMON1 32/0 · KHMUA1 130/0 · KHADMIN2 75/0.
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 140 đạt · 0 hỏng.

## Thử tay (chủ quán)
1. Món chỉ có chip "Hợp: …" → ô vàng ⓘ ngay dưới chip.
2. Món chỉ có "Công dụng:" → ô ngay trên dòng "Công dụng:".
3. Món không có nhãn / chip / công dụng → không ô.

## Cổng (mốc 815dad3)
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 815dad3 HEAD viec/KH-KHONG-THUOC-2` (head 331b3a0): ✓ CỔNG CHẠY ĐẠT.

HEAD ĐÃ KIỂM: 331b3a0
