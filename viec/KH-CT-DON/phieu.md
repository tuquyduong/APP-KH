# KH-CT-DON — màn "Chi tiết đơn" GỌN (thư POS 20.12, chủ quán duyệt thiết kế 3 màn; chủ quán 24.12 09:24 "Làm tiếp chi tiết đơn gọn")
<!-- Việc thường [Th] (chỉ hiện — App không tính tiền / điểm). POS không đổi gì (hợp đồng như cũ). Model: Opus (chat làm thẳng). -->
## Mục tiêu
1. Chi tiết đơn (đơn đã xong / đã hoàn / đã huỷ — đơn chưa trả, đang làm vẫn mở Theo dõi đơn) KHÔNG còn chép nguyên tờ giấy. Từ trên xuống:
   - Tên màn "Đơn <so_hd | #ma>"; dòng dưới (mỗi phần gắn khoá): dd/mm/yyyy · HH:mm · Tại quầy / Đặt trên App (kênh lạ: chữ POS) · Giao hàng (đơn giao).
   - Nhãn trạng thái: Đã huỷ > Đã hoàn tiền (có `hoan_ngoai`) > Đã giao · HH:mm (giờ POS ghi bước giao xong) > nhãn như Lịch sử đơn.
   - Hộp đơn huỷ (như cũ), câu tiền về (như cũ), dòng cảnh báo của POS.
   - Khối "Món đã mua", "Thanh toán", "Điểm đơn này" = các dòng tờ POS chia theo khối (`chiaDonGon`, hoaDon.js), BỎ phần chỉ dành cho giấy: tên / địa chỉ quán,
     số bill, giờ + nhân viên, khách, tiêu đề in hoa, chân hoá đơn (cảm ơn, "Cần in lại hoá đơn? Báo quầy…"), Mã GD, khách đưa, số dư sau đơn, điểm trước / hiện có.
     Bỏ cả dòng "THANH TOÁN" (phai_tra — tổng thứ hai; thiết kế một Tổng). GIỮ (danh sách trắng có bài thử): tiền thừa của khách vãng lai, dòng thẻ, điểm đổi, mọi dòng giảm,
     làm tròn (thư POS nêu `lam_tron`). Dòng loại lạ vẫn vẽ (hợp đồng v6). Khối không có dòng nào → không vẽ. Đơn không có dòng tiền: phí giao + Đã giảm (`giam`) + Tổng + từng cách trả `tra[]`; không dòng món: món từ `mon[]`.
   - Thứ tự khối THEO THIẾT KẾ duyệt: Món · Thanh toán · Quán đã hoàn · Điểm · Giao tới; mọi giờ trên màn dạng "dd/mm/yyyy · HH:mm".
   - Khối "Quán đã hoàn" (có `hoan_ngoai`): mỗi lần hoàn — cách · giờ POS · −số tiền. KHÔNG "Bạn đã trả thực" / "Thu lại khi hoàn" (POS chưa có số — App không tự trừ).
   - Khối "Giao tới": địa chỉ giao của POS (`giao.dia_chi`, bỏ mã vị trí như cũ). Người nhận / SĐT: POS chưa trả ở `/don/:ma` → chưa hiện (xin POS ở thư trả lời).
2. Không tự cộng trừ, không đọc chữ `trai` / `phai` để đoán số (luật tiền ở POS).
3. Ghi quyết định 20.12 vào sổ `thiet_ke/QUYET_DINH_APPKH.md`.
## Phạm vi
viec/KH-CT-DON/phieu.md
viec/KH-CT-DON/bang_chung_do.txt
viec/KH-CT-DON/trang_thai.md
viec/KH-CT-DON/doi_chieu_demo.md
viec/KH-CT-DON/so_anh/*
viec/KH-CT-DON/thiet_ke/*
viec/KH-CT-DON/chup_doi_chieu.js
viec/KH-CT-DON/ghep_doi_chieu.py
src/hoaDon.js
src/pages/Don.jsx
src/components/HoaDonKhach.jsx
src/giaoDien/chi_tiet_don.css
src/noiDung/nd/donHang.js
thiet_ke/QUYET_DINH_APPKH.md
thiet_ke/trao_doi/TRA_LOI_APPKH_GUI_POS_24122026_CTDON.md
cong_cu/thu_KHCTDON.js
cong_cu/thu_KHHOANNGOAI.js
cong_cu/thu_KHHD1.js
cong_cu/thu_KHSOHD1.js
cong_cu/thu_KHMUA2.js
cong_cu/thu_KHMUA4.js
## Bài cũ đổi theo luật mới
<!-- KHÔNG miễn: bản sửa ĐỎ trên gốc, xanh trên nhánh. -->
- cong_cu/thu_KHHOANNGOAI.js — B1/B2 (nguồn) "Chi tiết đơn vẽ <DongHoanNgoai don={don} gio />" → luật 20.12: khối "Quán đã hoàn"; DongHoanNgoai chỉ còn ở Lịch sử đơn. C2 (trình duyệt) theo khối mới.
- cong_cu/thu_KHHD1.js — B1 (nguồn) "ChiTietDon dùng HoaDonKhach" → luật 20.12: màn gọn chiaDonGon, không vẽ nguyên tờ. Phần trình duyệt: không số bill / giờ tờ giấy / tên quán / tiêu đề in hoa / cảm ơn / điểm trước – hiện có / khách đưa; thứ tự giữ trong khối; nạp CSS màn gọn.
## Bài thử cũ sửa
- cong_cu/thu_KHSOHD1.js — ca B1 (trình duyệt): số đơn đọc ở tên màn "Đơn 012" (màn gọn không còn ô mã trong thẻ); điều kiện "không lộ mã App TQD60" giữ.
- cong_cu/thu_KHMUA2.js — ca C3 (trình duyệt, 2 ca): địa chỉ giao đọc ở khối "Giao tới" thay dòng "Giao tận nơi · …"; điều kiện phí giao giữ nguyên.
- cong_cu/thu_KHMUA4.js — ca A1 (trình duyệt, 2 ca): địa chỉ đã làm sạch đọc ở khối "Giao tới" (dh.diaChi); điều kiện không mã / không ", Hà Nội" giữ nguyên.
## Nghiệm thu
- `node cong_cu/thu_KHCTDON.js` xanh (tĩnh + Chromium 360 / 390 / 430, dữ liệu mẫu): 3 màn như thiết kế (đơn quầy tiền mặt · đơn App giao hàng · đơn có hoàn tiền) + đơn không có tờ.
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin (nhóm "Đơn hàng"): dh.ct.giam, dh.kenh, dh.ngayHoan, dh.ct.kenh.app / quay / giao, dh.nhan.daGiao, dh.nhan.hoan, dh.ct.mon, dh.ct.thanhToan, dh.ct.diem, dh.ct.hoan,
  dh.ct.hoan.tien_mat / chuyen_khoan / so, dh.ct.giaoToi, dh.ct.tra.tai_khoan / tai_khoan_me / chuyen_khoan / tien_mat; công tắc hien.don.ct.mon / thanhToan / diem / giao (khối hoàn dùng
  hien.don.hoanNgoai có sẵn); khoá POS dh.diaChi. Mục mới tới được ở /admin: Đi tới màn Chi tiết đơn → Chữ của màn này / Tìm chữ.
- Thử tay (điện thoại, sau khi gộp): Tài khoản › Lịch sử đơn → chạm một đơn đã xong: thấy các khối gọn, KHÔNG còn tên quán / "Cảm ơn" / "Cần in lại…"; đơn có hoàn tiền thấy khối "Quán đã hoàn".
## Câu hỏi
1. Theo dõi đơn (đơn vừa xong, mở từ thông báo / ngay sau khi đặt) vẫn vẽ NGUYÊN tờ POS (có tên quán, "Cảm ơn", "Cần in lại hoá đơn? Báo quầy…" nếu POS in). Thư POS 20.12 chỉ nói màn
   Chi tiết đơn. Có dùng khối gọn ở Theo dõi đơn cho đồng bộ không? (chờ chủ quán — không tự làm)
2. Xem cặp ảnh `so_anh/cap_*.png` — chủ quán xác nhận được không: (a) khung / màu theo demo App thay nền đỏ đậm của thiết kế; (b) chữ từng dòng là chữ POS in trên tờ
   ("Tổng tiền hàng", "TỔNG CỘNG", "1 x …"); (c) giữ dòng "Làm tròn (tiền mặt)" (thư POS nêu `lam_tron`); (d) giữ hộp cảnh báo đỏ của POS ("ĐƠN ĐÃ HUỶ" / "ĐƠN ĐÃ HOÀN MỘT PHẦN")
   — thiết kế không có hộp này nhưng đó là chỗ DUY NHẤT nói "một phần". Chưa trả lời: App giữ như ảnh.
3. (hỏi POS, trong thư) nhóm `chan` gồm "lời cảm ơn, chính sách, ghi chú" — nếu ghi chú CỦA ĐƠN (khách dặn) nằm ở đây thì màn gọn đang bỏ mất; xin POS tách `loai` riêng.
