# KH-ANH-MINH-HOA — dòng "Hình ảnh minh hoạ" dưới ảnh món khi xem cỡ lớn
<!-- Việc thường [Th] — giao diện. Chủ quán 14.12 10:42: "ảnh trên web đang là demo, muốn có một chữ nhỏ kiểu (hình ảnh minh hoạ, sản phẩm thật có thể khác với ảnh), nhỏ thôi
     — khi xem bằng máy tính full size hoặc bấm vào hình full size sẽ thấy dòng ở dưới; làm để sau này bỏ chữ đó đi được; áp dụng cho tất cả các món (trừ thẻ thành viên,
     thẻ nạp tiền và voucher)". -->
## Mục tiêu
1. Trang món, màn rộng ≥ 1024 px: dòng chữ nhỏ ngay dưới ảnh món (kiểu chữ demo `#mapNote` "Hình minh hoạ —…": 10.5px, màu --muted).
2. Trang món, mọi cỡ màn: chạm ảnh món → xem ảnh to toàn màn (lớp phủ nền đen như lớp phủ video `.vp`), dưới ảnh: tên món + dòng chữ nhỏ. Đóng bằng ✕ / Esc / Back.
3. Chỉ món có ảnh POS thật (ảnh tải được). Món chỉ có biểu tượng thì không chữ, không mở. Thẻ hạng, gói nạp, voucher / quà, thẻ quà, topping không áp dụng (không đi Trang món).
4. Bỏ được: công tắc `/admin` "hien.mon.anhMinhHoa" (tắt = không hiện dòng chữ ở cả hai chỗ; chạm ảnh vẫn xem ảnh to). Chữ sửa được ở `mon.anhMinhHoa`.
## Phạm vi
viec/KH-ANH-MINH-HOA/phieu.md
viec/KH-ANH-MINH-HOA/bang_chung_do.txt
viec/KH-ANH-MINH-HOA/trang_thai.md
viec/KH-ANH-MINH-HOA/doi_chieu_demo.md
viec/KH-ANH-MINH-HOA/so_anh/
src/pages/TrangMon.jsx
src/components/XemAnhMon.jsx
src/components/MonO.jsx
src/giaoDien/video.css
src/giaoDien/man_rong.css
src/noiDung/nd/menu.js
cong_cu/thu_KHANHMINHHOA.js
thiet_ke/QUYET_DINH_APPKH.md
## Nghiệm thu
- mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: `mon.anhMinhHoa` (chữ), `hien.mon.anhMinhHoa` (bật/tắt), `mon.anhTo.dong` (✕ đọc màn hình).
- mục mới tới được ở /admin: Đi tới màn → Trang món → Chữ của màn này / Tìm chữ (nhóm `man: 'Trang món'` đã gắn sẵn).
- K9 chỉ màu / cỡ chữ có trong demo; K10 không tăng chữ viết thẳng.
- Thử tay: (1) điện thoại mở một món có ảnh → chạm ảnh → thấy ảnh to + dòng chữ nhỏ, ✕ đóng; (2) máy tính mở Trang món → dòng chữ ngay dưới ảnh.
