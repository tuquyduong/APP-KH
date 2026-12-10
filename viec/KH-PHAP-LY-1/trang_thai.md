# KH-PHAP-LY-1 — Thông tin bắt buộc theo Luật TMĐT: chân trang web 3 tầng + trang "Về Tứ Quý Đường & chính sách" (thư POS 10.12 + 10.12b)
- Mốc trước khi đổi: nhánh `thiet-ke/truoc-menu-highlands-10122026` = `7d8c9f5` (sổ `thiet_ke/PHIEN_BAN_THIET_KE.md`, ảnh `thiet_ke/anh/thiet-ke-truoc-menu-highlands-10122026/`).
- Chân trang `src/components/PhapLy.jsx` (`ChanTrang`): mọi trang web, MỌI cỡ màn (thay chân trang màn rộng cũ `ChanTrangRong` + mục `mr.chan.*`), KHÔNG hiện trong App iPhone.
  Tầng trên: logo + tên + "Trà thảo mộc theo thể trạng — {khẩu hiệu}" · nút "Tải App trên App Store" (khi có link `cai.appStore`) · nút Zalo (khi POS có).
  Tầng giữa 4 nhóm: Hộ kinh doanh (luôn mở) · Liên hệ · Chính sách · Hỗ trợ khách hàng (điện thoại: 3 nhóm sau gập, chạm tiêu đề mở; ≥ 1024 px: 4 cột).
  Dòng cuối: © 2026 {tên HKD} · ĐKHKD số · MST · biểu tượng Bộ Công Thương (mục `ct.bct.link`, trống = ẩn tới khi có mã online.gov.vn).
- Số liệu từ POS: `/quan` + 6 trường hộ kinh doanh `ten_ho_kd, so_dkhkd, noi_cap_dkhkd, ngay_cap_dkhkd, ma_so_thue, nguoi_dai_dien` (POS QUAN-TT-2, thư 10.12 — hợp đồng
  CHƯA ghi; App đọc phòng thủ: thiếu / null → dòng ẩn; ngày `YYYY-MM-DD` hiện `DD/MM/YYYY`). Chép hợp đồng + `kiemKhop/canTuPos.js` khi POS gộp. Giờ hôm nay: `/gio-hoat-dong`.
- Điều kiện giao dịch chung chưa đăng → 5 dòng của nó ẩn (`DIEU_KIEN = null` trong PhapLy.jsx), nhóm Chính sách chỉ có Chính sách riêng tư.
- Trang `/ve-tu-quy-duong` (`pages/VeTuQuyDuong.jsx`, ai cũng xem được): 4 thẻ như chân trang + nút Gọi / Nhắn Zalo / Chỉ đường. Tài khoản: dòng "Về Tứ Quý Đường & chính sách"
  THAY dòng "Chính sách riêng tư" (chính sách một chạm trong trang này; Hỗ trợ vẫn có dòng cuối Chính sách).
- Thư 10.12b: BỎ dòng "Đặt hàng là bạn đồng ý…" ở Thanh toán (chủ quán 14:44) — không làm.
- Chính sách riêng tư bản 3 (POS): tệp `src/noiDung/coDinh/chinh_sach_v2.md` (số phiên bản đồng ý 2 — bản 2 chưa từng đăng) ĐÃ CÓ nhưng `PHIEN_BAN_CHINH_SACH` vẫn 1:
  đổi sang 2 ở lần gộp cuối 19:30 T7 12.12 (lịch khai trương 14.12, thư POS 10.12b) khi POS gộp THONG-BAO-KM-1 / SO-DIA-CHI-1 / XOA-TB-1 (chữ bản 3 tả các chức năng đó). Trình đọc hiểu thêm mục con `  - ` (li2).
- Mục mới (tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ): nhóm "Chân trang" (mọi màn — NHOM_MOI_MAN): `hien.ct`, `ct.*`, `pl.*`, khoá 🔒 `ct.pos`;
  nhóm "Về Tứ Quý Đường & chính sách" (tuyến `vetqd`, Tài khoản): `ve.*`; `tieuDe.vetqd`. Gỡ: `mr.chan.*`, `hien.mr.chan`, `tk.chinhSach(.phu)`.
- Bài cũ sửa theo: thu_KHUI4 (chân trang mới), thu_KHIOSWEB2 (A4 qua trang Về), thu_KHADMIN2 (nhóm mọi màn), thu_KHSUATONG3 (+1 tuyến), thu_KHHD43 (docQuan thêm trường),
  thu_KHMUA1b (stub `HKD`). POS giả: `/quan` thêm 6 trường thử.
- Kiểm (Chromium, máy chat): KHUI4 142/0 · KHIOSWEB2 318/0 · KHADMIN2 75/0 · KHSUATONG3 31/0 · KHHD43 68/0 · KHHD45 17/0 · KHMUA1b 261/0 · bộ kiểm 125/0 · build xanh.
- Thử tay: (1) tuquyduong.com trên điện thoại → cuộn cuối trang bất kỳ: chân trang mận, chạm "Liên hệ" mở ra · (2) máy tính: 4 cột ngang · (3) Tài khoản › "Về Tứ Quý Đường & chính sách" → bấm Chính sách riêng tư.
SỐ CA cong_cu/thu_KHADMIN2.js: 30
SỐ CA cong_cu/thu_KHHD43.js: 24
SỐ CA cong_cu/thu_KHIOSWEB2.js: 49
SỐ CA cong_cu/thu_KHMUA1b.js: 54
SỐ CA cong_cu/thu_KHSUATONG3.js: 18
SỐ CA cong_cu/thu_KHUI4.js: 23
- Sửa 10.12 15:19 (chủ quán): chân trang tầng trên chỉ còn khẩu hiệu "Đông Y Dưỡng Thể" (`ct.moTa` = `{khauHieu}`); trang Về Tứ Quý Đường làm lại theo khuôn App (thẻ thương hiệu,
  tiêu đề nhóm như Tài khoản, dòng huy hiệu + › cho Liên hệ / Chính sách / Hỗ trợ, hộ kinh doanh dạng nhãn — giá trị như Hồ sơ). Danh sách Chính sách / Hỗ trợ dùng chung với chân trang
  (`dsChinhSach`, `dsHoTro` trong PhapLy.jsx). Khoá mới: `ve.email`, `ve.gio`, `ve.gio.phu`, `ve.hkd.*`.
SỐ CA cong_cu/thu_KHPHAPLY1.js: 5
- Soát độc lập + sửa: xem viec/KH-MENU-HL/trang_thai.md mục "Soát độc lập".
