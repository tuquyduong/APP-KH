# KH-CT-DON-2 — Chi tiết đơn đúng thiết kế đã duyệt (chủ quán trả lời demo 24.12 13:20)
<!-- Việc thường [Th] (chỉ hiện — App không tính tiền / điểm). Tiếp KH-CT-DON. Model: Opus (chat làm thẳng). -->
## Mục tiêu
Chủ quán 24.12 13:20 (trang demo "Chi tiết đơn gọn — xem và chọn"): "1. Theo dõi đơn: A. Giữ như bây giờ" · "Còn lại tất cả Giữ như thiết kế đã duyệt".
1. Theo dõi đơn GIỮ nguyên tờ quầy (không đổi code).
2. Màn Chi tiết đơn theo đúng thiết kế 20.12 (viec/KH-CT-DON/thiet_ke/*.html):
   - Khung / màu của thiết kế: đầu màn dải đỏ đậm chữ trắng, nền kem, thẻ trắng bo 14, tiêu đề khối xám nâu; nhãn trạng thái xanh / cam; ô cách trả nền be; khối hoàn viền vàng nhạt.
     Màu ngoài demo → danh sách DUYET_NGOAI_DEMO (K9), chỉ ở src/giaoDien/chi_tiet_don.css. Phông giữ phông App (không thêm phông).
   - Món: chữ POS NGUYÊN VĂN ("1 x Tên" — hợp đồng v65 nhãn hệ số trong `trai`, thẻ "Hạn mới" ở `ghi_chu`, gift "3 x"), trình bày như thiết kế (tên đậm, dòng phụ, giá phải,
     gạch dưới giá); dòng topping của tờ thành dòng phụ dưới ly khi ghép được theo cấu trúc `mon[]`. Thứ tự "Tên × SL" của thiết kế cần POS đổi chữ in → thư POS (soát vòng 1).
     Không có tờ: từ `mon[]` ("Tên × SL"; nạp / gift bỏ biểu tượng, gift > 1 cái ghi "× SL");
     Thanh toán: "Tiền món" (gia_goc) · "Phí giao" · dòng giảm (chữ POS, màu xanh) · "Tổng" · ô "Tiền mặt" / "Trừ tài khoản" / "Trừ tài khoản gia đình" / "Chuyển khoản (QR)" ·
     "Tiền lẻ cộng vào tài khoản" (chữ nhỏ). Mỗi nhãn là khoá /admin; số là chữ POS nguyên văn.
   - BỎ dòng "Làm tròn (tiền mặt)" và hộp đỏ cảnh báo của POS (thiết kế không có).
   - Điểm: một dòng "Điểm đơn này" — "<số POS> điểm". POS không in dòng điểm khi 0 điểm → không dòng (lý do 0 điểm: xin POS).
3. Không tự cộng trừ; không đọc chữ trai / phai để đoán số.
4. Chủ quán 19:10 ("Tôi muốn làm như thiết kế đã duyệt"): món "Tên × SL" từ `mon[]` + tên gốc / tên cỡ từ `/menu` (không cắt chữ POS); dòng nhỏ "Cỡ Lớn · ghi chú" / "Ghi chú: …";
   thẻ giữ "Hạn mới" (ghi_chu của tờ, ghép theo cấu trúc); gift "× SL"; "Món được nhân 1,5 lần điểm" khi POS gửi `mon[].he_so_diem`; topping "+ tên" (tiền topping bên phải tới khi POS gửi giá ly gồm topping).
## Phạm vi
src/App.jsx
thiet_ke/trao_doi/YEU_CAU_APPKH_GUI_POS_24122026_PHIEU_CT.md
viec/KH-CT-DON-2/phieu.md
viec/KH-CT-DON-2/bang_chung_do.txt
viec/KH-CT-DON-2/trang_thai.md
viec/KH-CT-DON-2/doi_chieu_demo.md
viec/KH-CT-DON-2/so_anh/*
viec/KH-CT-DON/thiet_ke/*
viec/KH-CT-DON/chup_doi_chieu.js
viec/KH-CT-DON/ghep_doi_chieu.py
src/hoaDon.js
src/pages/Don.jsx
src/giaoDien/chi_tiet_don.css
src/noiDung/nd/donHang.js
kiem_tra_truoc_khi_giao.js
thiet_ke/QUYET_DINH_APPKH.md
cong_cu/thu_KHCTDON.js
cong_cu/thu_KHHD1.js
cong_cu/thu_KHHOANNGOAI.js
cong_cu/thu_KHSOHD1.js
cong_cu/thu_KHMUA2.js
cong_cu/thu_KHMUA4.js
cong_cu/thu_KHGIAO2.js
CLAUDE.md
cong_cu/thu_KHDOTCO.js
cong_cu/thu_KHNAP1.js
cong_cu/thu_KHQUA1.js
cong_cu/thu_KHVI2b.js
cong_cu/thu_KHHUY1.js
## Bài cũ đổi theo luật mới
<!-- KHÔNG miễn: bản sửa ĐỎ trên gốc, xanh trên nhánh. -->
- cong_cu/thu_KHCTDON.js — A1/A2/A3/A4/A7 (bỏ dòng làm tròn + hộp cảnh báo), B4 (màu ngoài demo phải có trong DUYET_NGOAI_DEMO + đầu màn đỏ đậm), phần trình duyệt theo thiết kế (luật chủ quán 24.12 13:20). Gốc 36/7 đỏ.
## Bài thử cũ sửa
- cong_cu/thu_KHHD1.js — phần trình duyệt: lớp mới của màn (.ct-khoi / .ct-tong / .ct-giam / .ct-gach / .ct-phu), chữ thiết kế ("Tổng", "Trừ tài khoản", "Điểm đơn này", "Tên × SL"), đơn huỷ không hộp cảnh báo. Phần tĩnh giữ nguyên.
- cong_cu/thu_KHGIAO2.js — ca A2 Chi tiết đơn (trình duyệt): đọc dòng tiền .ct-dong, dòng giảm .ct-giam; điều kiện thứ tự Phí giao → Mã Ahamove → Giảm phí giao giữ nguyên.
- cong_cu/thu_KHNAP1.js — ca B5 (trình duyệt): đọc cả màn (màn không còn .order-card); điều kiện dòng nạp giữ nguyên.
- cong_cu/thu_KHQUA1.js — ca 2.7 (trình duyệt): đọc cả màn (màn bỏ .order-card — bài cũ thành luôn đạt); thêm điều kiện có "Thẻ 200K"; quà 1 cái không " × 1".
- cong_cu/thu_KHDOTCO.js — ca A4 (trình duyệt): dòng giảm đợt đọc ở .ct-giam; điều kiện giữ nguyên.
## Nghiệm thu
- `node cong_cu/thu_KHCTDON.js` xanh (tĩnh + Chromium 360 / 390 / 430); cặp ảnh thiết kế ↔ App + ảnh tô lệch trong so_anh/.
- Nhãn mới có khoá + `data-nd`, sửa được ở /admin; tới được: Đi tới màn Chi tiết đơn → Chữ của màn này / Tìm chữ.
- Thử tay (điện thoại): Tài khoản › Lịch sử đơn → chạm đơn đã xong: đầu màn đỏ đậm, các khối như thiết kế; Theo dõi đơn không đổi.
## Câu hỏi
- (không chặn — chủ quán đã chọn bỏ dòng "Làm tròn") Bill vãng lai làm tròn XUỐNG rồi nhận về tài khoản: "Tổng 47.400đ" mà "Tiền mặt 47.000đ", không dòng giải thích −400đ.
  Đơn có tài khoản luôn tròn LÊN (có dòng "Tiền lẻ cộng vào tài khoản"). Muốn giữ dòng làm tròn riêng khi tròn xuống thì chủ quán nói.
- (không chặn) Dòng topping thiết kế không ghi tiền; App ghi tiền topping bên phải dòng phụ vì POS tính riêng — để khách thấy đủ tiền. Muốn bỏ thì chủ quán nói.
- (đã xử lý 19:10) Món nay "Tên × SL" như thiết kế (từ mon[] + /menu). Nhãn hệ số v65 trong chữ POS không còn hiện cho tới khi POS gửi `mon[].he_so_diem` (phiếu POS chủ quán đã duyệt).
