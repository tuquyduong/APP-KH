# KH-HD69 — Nối hợp đồng POS v67 + v68 + v69 (giá gốc trong đơn, khoá tài khoản khách, chương trình có ảnh / hạn)
<!-- Việc thường [Th] — App chỉ hiển thị / đăng xuất theo câu trả lời của POS; mọi chặn ở máy chủ POS (chủ quán duyệt kế hoạch KHOA-KH-1 24.12, CT-1b 23.12). Chủ quán 25.12: "Hãy làm tất cả những việc bạn có thể luôn". -->
## Mục tiêu
Thư `THONG_BAO_POS_GUI_APPKH_25122026_CT1b` (POS main PHIEN_BAN 69):
1. Chép hợp đồng v69 vào `thiet_ke/HOP_DONG_API_KH.md` (bản chép từng byte ở `viec/KH-HD69/hop_dong_v69.md`).
2. v68 KHOA-KH-1: gặp 403 `TK_BI_KHOA` ở cửa có token → xoá token (như hết phiên 401, KHÔNG xoá dữ liệu máy §8), về /dangnhap, hiện NGUYÊN `error` + "Mở lại lúc <ngày giờ>." khi `khoa_den` ≠ null.
   Hai cửa đăng nhập trả 403 (không token) → màn đăng nhập hiện cùng câu. `VOUCHER_TK_KHOA` (voucher người khác) KHÔNG đăng xuất.
3. v69 CT-1b: `hoa_don[]` dòng `ct_giam` (dòng giảm, khối Thanh toán) và `ct_khong_diem` (khối Điểm, một dòng chữ đậm, không số).
   `/chuong-trinh`: ảnh chương trình (thay biểu tượng, vuông, giữ tỉ lệ), "Đến dd/mm/yyyy" khi có `ket_thuc`; `kenh` app → không hiện nhãn "Áp dụng tại quán".
4. v67 SUA-TIEN-1: App không đọc `don_gia` ở đâu (grep) → không đổi; `diem_du_kien` App hiện số POS — không đổi.
## Phạm vi
thiet_ke/HOP_DONG_API_KH.md
src/api.js
src/App.jsx
src/dinhDang.js
src/noiDung/nd/khungChung.js
src/noiDung/nd/taiKhoan.js
src/noiDung/nd/loiQuay.js
src/hoaDon.js
src/pages/Don.jsx
src/pages/DangNhap.jsx
thiet_ke/trao_doi/TRA_LOI_APPKH_GUI_POS_25122026_HD69.md
viec/KH-HD69/doi_chieu_demo.md
src/chuongTrinh.js
src/pages/UuDai.jsx
src/giaoDien/chuong_trinh.css
src/kiemKhop/canTuPos.js
cong_cu/thu_KHHD69.js
cong_cu/no_chu_cung.txt
viec/KH-HD69/phieu.md
viec/KH-HD69/hop_dong_v69.md
viec/KH-HD69/bang_chung_do.txt
viec/KH-HD69/trang_thai.md
viec/KH-HD69/so_anh/*
## Bài cũ đổi theo luật mới
(không)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `node cong_cu/thu_KHHD69.js` xanh (chỉ phần tĩnh — nạp thẳng api.js / hoaDon.js / chuongTrinh.js); ĐỎ trên main. Phần màn hình: ảnh Chromium ở so_anh/ (390 / 360 / 430, có ca khoá lúc màn mở đang hiện).
- Mọi chữ mới có khoá + `data-nd`, sửa được ở /admin (khoá `loi.TK_BI_KHOA`, `loi.tkKhoaDen`, `ud.ct.den`); tới được ở /admin: Chữ của màn này / Tìm chữ.
- `npm test`, `--day-du`, cổng xanh.
- Thử tay (khi có khách bị khoá ở POS): mở App đang đăng nhập → về màn Đăng nhập, thấy câu của quán (+ "tới …").
## Câu hỏi
(không)
