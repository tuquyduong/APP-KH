# KH-HANG-AN — hạng POS không mở (không chỉ cấp, không gói đang bán — vd TEST) ẨN ở mọi chỗ khách thấy; khách đang giữ vẫn thấy hạng mình

## Mục tiêu
Chủ quán báo 13.12 15:06 (có ảnh): đã "tắt" hạng TEST ở POS nhưng App vẫn hiện — cột TEST ("Chưa mở bán") ở bảng So sánh nhanh (Hạng thành viên), hàng giá theo hạng
"THƯỜNG · TEST · VÀNG · KIM CƯƠNG" trên thẻ món (Menu / Trang chủ, máy tính). Yêu cầu: "lấy thông tin chuẩn từ POS, cái gì hiển thị cái gì không khi POS đã tắt — rà soát kỹ,
giải quyết triệt để".
Sự thật (13.12 15:20, POS thật): GET /api/kh/hang vẫn trả TEST `{id:7, phan_tram:0.1, chi_cap:false, goi:[]}`, Vàng (2 gói), Kim Cương (`chi_cap:true`, `goi:[]`); /menu có
`gia_hang` cho 7, 6, 3. POS (server/routes/tiers.js) KHÔNG có công tắc tắt hạng — chỉ xoá mềm (409 HANG_CON_KHACH khi còn khách giữ hạng còn hạn). "Tắt" = tắt hết gói bán.
Quyết định (chat App KH chốt): hạng App hiện cho khách = hạng /hang VÀ (`chi_cap === true` HOẶC có ≥ 1 gói đang bán theo `goiBan()`) — "hạng mở". Hạng không mở ẨN ở mọi chỗ
khách thấy; NGOẠI LỆ khách đang GIỮ hạng đó (/toi.khach.hang) vẫn thấy hạng của mình. Không đổi cách tính giá — chỉ lọc hiển thị (tiền do POS quyết).

## Nghiệm thu
- A Hàm thuần MỘT chỗ `hangMo(ds, hangToiId)` ở src/giaHang.js: giữ hạng `chi_cap === true` hoặc `goiBan(h).length > 0` hoặc `id === hangToiId`; giữ thứ tự POS; không sửa mảng
  POS; /hang chưa về (null / undefined) → trả nguyên (các màn vẫn "chưa biết").
- A Áp MỘT chỗ: src/heThong.js `dungNguCanhGia` — `dsHang` của ngữ cảnh giá = `hangMo(/hang, id hạng khách)` → mọi màn đọc `dungGia().dsHang` tự theo; `khoHang` chỉ đọc ở
  heThong.js; không rải lọc ở từng màn.
- B Hạng thành viên (/uudai/hang): So sánh nhanh không cột TEST, không "Chưa mở bán" cho hạng đã tắt; mở thẳng `?h=7` → về hạng bán được (không chọn TEST).
- B Ưu đãi › Các loại thẻ hội viên (BangLoaiThe), Menu › Thẻ thành viên: không TEST (đã đúng nhờ hangMenuThe — nay thêm lớp chung).
- B Thẻ món (Menu, Trang chủ — cả màn rộng) và Trang món: bậc giá theo hạng không TEST.
- C Khách ĐANG GIỮ TEST: So sánh nhanh có cột TEST (đang chọn), thẻ món sáng ô TEST (giá của khách) — như cũ. Khách giữ Vàng / chưa hạng / vãng lai: không TEST.
- C K5: POS không có hạng tắt → mọi màn như cũ (Bạc · Vàng · Kim cương). Kim Cương (chỉ cấp, không gói) vẫn hiện "Quán tặng".
- Không thêm chữ / ảnh / khối mới cho khách (không khoá danh mục mới); K9 màu / phông chỉ của demo; K10 chữ cứng không tăng.
- Sổ quyết định thiet_ke/QUYET_DINH_APPKH.md: dòng 13.12 15:06.

## Phạm vi
- viec/KH-HANG-AN/phieu.md
- viec/KH-HANG-AN/bang_chung_do.txt
- viec/KH-HANG-AN/trang_thai.md
- viec/KH-HANG-AN/doi_chieu_demo.md
- viec/KH-HANG-AN/so_anh/*.png
- src/giaHang.js
- src/heThong.js
- cong_cu/thu_KHHANGAN.js
- cong_cu/thu_KHUI3a.js
- cong_cu/thu_KHUI3b.js
- thiet_ke/QUYET_DINH_APPKH.md

## Bài thử cũ sửa
- cong_cu/thu_KHUI3a.js — POS giả trước v10 (/hang không `chi_cap`, `goi`): Vàng, Kim cương nay bị coi là hạng không gói bán (đã tắt) → ẩn, phần Chromium D2 / D4 đỏ; chỉ thêm `chi_cap: false, goi: [{ so_thang: 12, gia: gia_the }]` cho đúng hợp đồng v10, không đổi ca nào
- cong_cu/thu_KHUI3b.js — cùng lý do (Vàng không `goi` → ẩn, phần Chromium E3 đỏ); chỉ thêm `chi_cap: false, goi` cho đúng hợp đồng v10, không đổi ca nào

## Ngân sách
~8 dòng src + ~230 dòng thử.
**Phương án đơn giản nhất đã xét:** một hàm thuần dùng lại `goiBan` sẵn có + một `useMemo` ở chỗ duy nhất danh sách hạng đi vào App (heThong.dungNguCanhGia) — không đổi màn nào,
không gọi POS thêm, không trường mới. Lọc từng màn (HangThanhVien, MonO, TrangMon, BangLoaiThe…) bị loại: rải luật nhiều chỗ, màn sau dễ quên.
