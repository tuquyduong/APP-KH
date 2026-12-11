# KH-NHAN-MON — trạng thái
- Máy làm việc của chat App KH, 11.12 tối, nhánh `viec/KH-NHAN-MON` (clone /home/claude/w-v51), rebase lên main mới nhất.
## Kiểm (máy làm việc)
- Chromium (NODE_PATH=$(npm root -g)): thu_KHNHANMON 43/0 · KHADMIN1 180/0 · KHMENUHL2 47/0 · KHND2 151/0 · KHNHUCAU2 109/0 · KHTN3 62/0 · KHMENUHL 44/0 · KHTHEMON1 32/0 · KHUI4 142/0.
- Bài dùng POS giả chung (pos_gia.js có nhan[]) — Chromium: KHCHANTRANG2 19/0 · KHDKGD 114/0 · KHDON3 12/0 · KHHD43 68/0 · KHHD45 17/0 · KHPHAPLY1 13/0 · KHSODIACHI 87/0 · KHSUATONG1 51/0 ·
  KHSUATONG4 26/0 · KHTHEANH1 40/0 · KHTHEANH2 26/0 · KHTONG1 56/0 · KHVOUCHER3 63/0.
## Thử tay (chủ quán, điện thoại — sau khi POS v52 chạy)
1. POS › Cài đặt › App khách hàng › Nhãn món: gắn "Bán chạy" + "Hot" cho một món → App Menu: hai chip màu đúng POS ngay trên tên món.
2. Trang chủ: tab "Bán chạy nhất" chỉ có món gắn nhãn Bán chạy; thêm nhãn tự đặt (vd "Món của tuần") → chỉ hiện chip, không thêm tab.
3. Món mới (POS tự gắn "Mới"): chỉ MỘT chữ "Mới" (chip), không còn nhãn "Mới" trên ảnh.
## Cổng
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` (sau rebase a2c1cd7): 142 đạt · 0 hỏng.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . a2c1cd7 HEAD viec/KH-NHAN-MON`: ✓ CỔNG CHẠY ĐẠT (miễn A11: KHMENUHL, KHTHEMON1, KHUI4 — bản gốc xanh trên code PR).
- Chưa chạy: soát độc lập `/ra-soat` (chat App KH làm khi gộp).

## Soát độc lập (chat App KH, 11.12 ~19:35) — ĐẠT, nghiệm thu 5/5
Lỗi nhỏ đã sửa (fc000e7): `home.mon` chỉ đường cũ "danh sách Bán chạy nhất ở đây" → "POS › Cài đặt › App khách hàng › Nhãn món"; chú thích `video.css` còn `.hseg .rk`.
Nghi ngờ đã xử lý: hai chip chật ở 360 → nhãn đầu giữ đủ chữ, chỉ nhãn sau "…" (`menu_deu.css`, ảnh `so_anh/nuoc-ep_360.png`); sổ quyết định ghi việc bỏ danh sách /admin + thứ tự
triển khai (POS v52 trước). Ghi nhận, không sửa: thẻ ở màn kết quả trắc nghiệm mở thẳng có thể chưa chừa dòng chip ở lần vẽ đầu (nhảy một nhịp); `monTheoNhan` không lọc nhãn thiếu tên (POS luôn gửi tên).
Sau sửa + rebase lên 0db8f27: thu_KHNHANMON 13/0 (không trình duyệt) · 43/0 (Chromium).
