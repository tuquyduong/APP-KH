# KH-ANH-MINH-HOA-2 — điện thoại cũng hiện dòng "Hình ảnh minh hoạ" ngay dưới ảnh món
<!-- Việc thường [Th] — giao diện. Chủ quán 16.12 13:45: "Tôi muốn xem trên điện thoại cũng có dòng như vậy, sau này đến khi có ảnh thật chúng ta có thể bỏ dòng đó đi". -->
## Mục tiêu
Trang món, MỌI cỡ màn: món có ảnh POS → dòng chữ nhỏ ngay dưới ảnh (trước đây điện thoại chỉ thấy khi chạm ảnh xem to — KH-ANH-MINH-HOA).
Kiểu chữ giữ demo `#mapNote` (10.5px, --muted). Điện thoại: khung ảnh chừa thêm chỗ dưới (lớp `co-minh-hoa`) để dòng chữ không đè chip nhóm.
Chạm ảnh xem to, công tắc /admin `hien.mon.anhMinhHoa` (tắt = bỏ dòng ở mọi chỗ, khung ảnh về như cũ) giữ nguyên.
## Phạm vi
viec/KH-ANH-MINH-HOA-2/phieu.md
viec/KH-ANH-MINH-HOA-2/bang_chung_do.txt
viec/KH-ANH-MINH-HOA-2/trang_thai.md
viec/KH-ANH-MINH-HOA-2/doi_chieu_demo.md
viec/KH-ANH-MINH-HOA-2/so_anh/
src/pages/TrangMon.jsx
src/giaoDien/video.css
src/giaoDien/man_rong.css
src/noiDung/nd/menu.js
cong_cu/thu_KHANHMINHHOA.js
cong_cu/thu_KHANHMINHHOA2.js
thiet_ke/QUYET_DINH_APPKH.md
## Bài cũ đổi theo luật mới
<!-- KHÔNG miễn: bản sửa ĐỎ trên gốc, xanh trên nhánh. -->
- cong_cu/thu_KHANHMINHHOA.js — A4 / B1 "điện thoại KHÔNG hiện dòng dưới ảnh" → luật mới 16.12: điện thoại HIỆN dưới ảnh (khung chừa chỗ, không đè chip nhóm).
## Nghiệm thu
- mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: không thêm khoá mới; mô tả `mon.anhMinhHoa` sửa theo (mọi cỡ màn).
- mục tới được ở /admin: Đi tới màn → Trang món → Chữ của màn này / Tìm chữ (như cũ).
- Thử tay: điện thoại mở một món có ảnh → thấy dòng chữ nhỏ ngay dưới ảnh, không đè chữ nhóm món.
