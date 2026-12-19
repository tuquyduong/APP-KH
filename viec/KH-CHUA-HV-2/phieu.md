# KH-CHUA-HV-2 — Trang chủ + Tài khoản: thẻ của khách CHƯA là hội viên mờ như Ưu đãi (một quy tắc chung)
<!-- Việc thường [Th] (giao diện). Chủ quán 19.12 18:42 (ảnh khoanh thẻ Trang chủ + Tài khoản): "Phần ưu đãi đã mờ nhưng trang chủ và tài khoản chưa mờ".
     18:43 "Làm demo trước" → demo /home/claude/demo_mo (ảnh so_trangchu / so_taikhoan); 18:45 "Ok, phần tài khoản cho chữ 'chưa là hội viên' to lên 1 chút". -->
## Mục tiêu
1. MỘT hàm `chuaHoiVien(toiDl, dsHang, bayGio)` (src/giaHang.js): /toi THẬT (không `tuMay`) + /hang đã về + trangThaiTheUuDai(...).kieu === 'chua'
   (chưa hạng / hết hạn, quán có hạng bán được). Ưu đãi (KH-UD-CHUA-HV), Trang chủ, Tài khoản cùng gọi hàm này; công tắc chung `hien.ud.the.mo`.
2. Trang chủ (thẻ nhỏ): nền nhạt + logo / tên quán xám; thêm "Chưa là hội viên" + "Xem & mua thẻ ›" dưới tên quán; số điểm GIỮ RÕ; chạm → Hạng thành viên (có hạng: như cũ → Ưu đãi).
3. Tài khoản (thẻ lớn "chưa có thẻ"): nền nhạt, logo / tên hạng / chip / giá xám; nút "Xem & mua thẻ ›" GIỮ ĐẬM; nhãn góc "Chưa là hội viên" (khoá mới ud.the.chuaHvNhan, CHỈ khi biết chắc;
   chưa biết chắc / tắt công tắc → ud.the.chuaCo "Chưa có thẻ" như cũ), chữ to hơn (15px), màu đậm. Trang chủ: nhãn "Hạng …" chỉ khi hạng còn hạn (soát vòng 1).
4. /admin (§11): chữ mới `home.the.chuaHv`, `home.the.chuaHv.p` (nhóm Trang chủ); nhãn mới `ud.the.chuaHvNhan` "Chưa là hội viên" (ud.the.chuaCo giữ nguyên); công tắc `hien.ud.the.mo` chuyển sang danh mục
   Trang chủ (dùng ở 3 màn; tuyến trangchu / uudai / taikhoan đều gắn nhóm Trang chủ — KHADMIN2 C1(e)), tên ghi rõ áp dụng cả 3 màn.
5. Sửa bài KHND3c phần Chromium E1 đỏ sẵn trên main (Ưu đãi không còn tiêu đề / nút Nhập mã từ KH-NHAP-MA-2 / KH-UD-CHUA-HV).
## Phạm vi
viec/KH-CHUA-HV-2/phieu.md
viec/KH-CHUA-HV-2/bang_chung_do.txt
viec/KH-CHUA-HV-2/trang_thai.md
viec/KH-CHUA-HV-2/doi_chieu_demo.md
viec/KH-CHUA-HV-2/so_anh/
src/giaHang.js
src/pages/UuDai.jsx
src/pages/TrangChu.jsx
src/components/TheHangLon.jsx
src/giaoDien/the_hang.css
src/noiDung/nd/taiKhoan.js
src/noiDung/nd/trangChu.js
cong_cu/thu_KHCHUAHV2.js
cong_cu/thu_KHUDCHUAHV.js
cong_cu/thu_KHND3c.js
cong_cu/thu_KHTHE2.js
cong_cu/thu_KHTHE3.js
## Bài cũ đổi theo luật mới
<!-- KHÔNG miễn: mỗi bản sửa ĐỎ trên gốc ccdb7af, xanh trên nhánh. -->
- cong_cu/thu_KHUDCHUAHV.js — A1 điều kiện mờ = hàm chung chuaHoiVien; B1 công tắc hien.ud.the.mo nhóm Trang chủ.
- cong_cu/thu_KHND3c.js — KHONG_GAN bỏ hien.ud.the.mo (khoá chuyển sang danh mục Trang chủ); E1 Chromium: Ưu đãi 2 tiêu đề, bỏ nút Nhận điểm.
## Bài thử cũ sửa
<!-- Sửa CHỈ ở phần Chromium (cổng chạy KHONG_TRINH_DUYET=1 → bản gốc vẫn xanh trên mã nhánh); phần trình duyệt chạy thật ở máy làm việc, ghi trong trang_thai.md. -->
- cong_cu/thu_KHTHE2.js — E2 Chromium: khách biết chắc chưa hạng → nhãn "Chưa là hội viên" (luật KH-CHUA-HV-2).
- cong_cu/thu_KHTHE3.js — B1 [chua] Chromium: như trên.
## Nghiệm thu
- A1 hàm chung chuaHoiVien có bài thử thuần (chưa hạng, hết hạn, có hạng, quán tặng, tuMay, /hang chưa về, không hạng bán được); 3 màn gọi đúng hàm.
- A2 Trang chủ: mờ + 2 dòng chữ (data-nd) + điểm rõ, chạm → /uudai/hang; có hạng / tuMay / tắt công tắc → như cũ.
- A3 Tài khoản: nền + chữ mờ, nút mua rõ, nhãn "Chưa là hội viên" 15px; có hạng → như cũ.
- A4 mục mới tới được ở /admin (Trang chủ / Tài khoản → Chữ của màn này / Tìm chữ); K9 / K10 xanh.
- A5 Chromium 360 / 390 / 430 không tràn; ảnh so_anh/. npm test + cổng ĐẠT.
## Thao tác chủ quán thử tay
1. Tài khoản thử (chưa mua thẻ) → Trang chủ: thẻ mờ, "Chưa là hội viên"; chạm → màn Hạng thành viên.
2. Tài khoản: thẻ mờ, nút "Xem & mua thẻ" đậm, nhãn "Chưa là hội viên" to hơn.
