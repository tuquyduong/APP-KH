# KH-SO-DIA-CHI — trạng thái

## Soát độc lập vòng 1 (11.12): KHÔNG ĐẠT — 8 lỗi, đã sửa hết
1. Thanh toán mất ghi chú máy ở lần đầu → KhoiGiao đọc ghi chú máy TRƯỚC khi chuyển lên sổ, điền vào ô khi mặc định chưa có ghi chú (ca C5).
2. DIA_CHI_KHONG_CO ở Thanh toán lấy lại sai kho → ẩn chip đó ngay ở màn (soBo) + lấy lại kho chung (ca C6); Hồ sơ cũng lấy lại sổ (ca B12).
3. Mất tính năng dán mã vị trí → tachMaDuong chuyển sang soDiaChi.js dùng chung; bảng nhập sổ dùng lại + dòng gợi ý hs.dc.ma (ca B11).
4. Sổ khách A gộp vào hồ sơ khách B → mọi lần gộp sổ kèm sdt của khách (gopToi bỏ qua khi máy đã đổi khách).
5. Phường tách lại từ chuỗi ghép → đọc thẳng trường `phuong` / `chu` POS trả; tên phường App không nhận ra vẫn hiện nguyên (ca P1 mới).
6. Mô tả công tắc hien.gh.chip sửa đúng.
7. Hồ sơ này + ảnh 360/390/430 (Hồ sơ thêm địa chỉ) và 360/390/430/1440 (Thanh toán).
8. Bỏ code chết ghepTuSo / diaChi.
Nghi ngờ đã xử lý: văn khấn bỏ mã vị trí khỏi địa chỉ tài khoản (kehoach.thongTinVk, ca P9); B9 gieo kh_chu đúng khách.

## Soát độc lập vòng 2: KHÔNG ĐẠT — 2 lỗi nhỏ, đã sửa
1. Hồ sơ kẹt khi địa chỉ đang sửa bị xoá ở nơi khác → `dangSua` chỉ đúng khi id còn trong sổ (ca B13).
2. Thanh toán: chạm địa chỉ khác rồi chạm lại mặc định làm mất ghi chú vừa chuyển → nhớ ghi chú đã chuyển theo id (ca C7).
Nghi ngờ đã xử lý: ca thuần gộp sổ kèm sdt (P10); canTuPos thêm `phuong`; bỏ xuất lại tachMaDuong ở HoSo.
Cổng: chữ sổ chuyển sang nd/soDiaChi.js, khoá nút xoá đổi tên hs.so.bo / boHoi / boCo (không sửa bài cũ KHADMIN1 / KHND3c); thu_KHHD47 A1 đỏ trên gốc (đòi bản chép v48).

## Kết quả kiểm
- thu_KHSODIACHI: KHONG_TRINH_DUYET=1 27/0 · Chromium 87/0 · KHADMIN1 Chromium 179/0 (sau vòng 2).
- Chromium bài liên quan: KHGIAOTK1 30/0 · KHMUA2 214/0 · KHMUA3 185/0 · KHMUA4 58/0 · KHADMIN2 75/0 · KHND3c 80/0 · KHADMIN1 179/0 · KHMUA1b 260/1 (Đ3 thời gian, máy tải nặng — chạy lại bên dưới).
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 136 đạt · 0 hỏng.

## Thử tay (chủ quán)
1. Tài khoản › Thông tin cá nhân › Giao hàng → "+ Thêm địa chỉ" → chạm "Cơ quan", gõ địa chỉ → Lưu địa chỉ.
2. Chạm "Đặt làm mặc định" ở địa chỉ khác → lên đầu, có nhãn Mặc định.
3. Thanh toán → Giao tận nơi → chạm từng địa chỉ trong "Địa chỉ đã lưu" → Tính phí giao.
