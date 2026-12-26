# KH-HD73 — Hợp đồng POS v73: tin "Đăng nhập bằng mã tại quầy" (OTP-QUAY-2)
<!-- Việc thường [Th]. Thư `THONG_BAO_POS_GUI_APPKH_26122026_HD73`. -->
## Mục tiêu
1. Chép hợp đồng v73 từng byte vào `thiet_ke/HOP_DONG_API_KH.md`.
2. Hộp tin: tin `nhom: "tai_khoan"` có nhãn "Tài khoản" (trước: gộp nhầm vào "Tin quán"), có nút "Không phải bạn? Đổi mật khẩu" → `/taikhoan/matkhau` (đổi mật khẩu thì POS cho mọi phiên cũ hết hạn). Chạm thẻ: đánh dấu đã đọc, ở lại hộp tin để còn thấy nút.
3. Chạm tin đẩy `loai: "dang_nhap_quay"` (web: sw.js; iPhone: duongTuTin) → mở `/thongbao`, không rơi về Trang chủ.
4. Tin `q<số>` không gọi `/cham` (hợp đồng v73).
## Phạm vi
thiet_ke/HOP_DONG_API_KH.md
thiet_ke/trao_doi/*
src/hopTin.js
src/moTin.js
src/iphone.js
src/pages/HopTin.jsx
src/App.jsx
src/giaoDien/hop_tin.css
src/noiDung/nd/thongBao.js
public/sw.js
cong_cu/thu_KHHD73.js
cong_cu/thu_KHTOPPING1.js
viec/KH-HD73/*
viec/KH-HD73/so_anh/*
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHTOPPING1.js — C6: băm của public/sw.js theo bản mới (việc này đổi sw.js có chủ ý)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `thu_KHHD73` ĐỎ trên main, xanh sau vá (tĩnh + Chromium). `--day-du`, hai cổng xanh. KHTHONGBAO, KHTBWEB, KHTBIOS xanh.
- Chữ mới có khoá + `data-nd`, tới được ở /admin: `tin.nhom.tai_khoan`, `tin.khongPhai` (nhóm Hộp tin).
## Câu hỏi
(không)
