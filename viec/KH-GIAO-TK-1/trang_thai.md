# KH-GIAO-TK-1 — nút lấy vị trí ở Tài khoản › Thông tin cá nhân › Giao hàng (chat App KH tự làm, 08.12.2026)
Nguồn: thư POS `YEU_CAU_POS_GUI_APPKH_08122026.md` (chủ quán báo 06:23).
- `src/pages/HoSo.jsx` (thẻ Giao hàng): nút "Lấy địa chỉ giao hàng bằng vị trí của tôi" TRÊN ô địa chỉ — dùng lại `layViTriGiao` (viTri.js) + `dinhVi` (diaChiGiao.js), biểu tượng `NgamGps` (xuất từ KhoiGiao.jsx), cùng chữ gh.gps / gh.gps.dang / gh.viTri.tuChoi / gh.viTri.loi, cùng công tắc `hien.gh.gps`.
- Lấy được → mã vị trí vào ĐẦU ô (bỏ mã cũ, giữ chữ) — KHÔNG tự lưu: khách thêm số nhà rồi bấm "Lưu địa chỉ" (tránh lưu hồ sơ chỉ có mã). POS tự xếp mã lên đầu khi hỏi Ahamove (GIAO-MA-DAU-1).
- Mục mới `hs.dc.ma` (dòng nhỏ dưới ô, chữ POS đề xuất); tuyến `thongtin` gắn thêm nhóm "Thanh toán" ở manNhom.js để chữ gh.* tới được ở /admin › Chữ của màn này.
- Mục mới tới được ở /admin: Đi tới màn Thông tin cá nhân → Chữ của màn này / Tìm chữ "mã vị trí".
- Không đổi hợp đồng (v44).
- Kiểm: bài mới `cong_cu/thu_KHGIAOTK1.js` 6 ca không trình duyệt / 16 ca Chromium (ảnh `so_anh/`) · kiem_tra 120/0 · build ✓ · KHHOSO1 78/0, KHADMIN2 75/0, KHMUA3 185/0.
SỐ CA cong_cu/thu_KHGIAOTK1.js: 6
Thử tay (điện thoại): Tài khoản › Thông tin cá nhân › kéo xuống Giao hàng → bấm nút vị trí → cho phép → ô hiện mã; gõ thêm số nhà → Lưu địa chỉ.
