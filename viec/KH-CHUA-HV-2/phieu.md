# KH-CHUA-HV-2 — Trang chủ + Tài khoản: thẻ của khách CHƯA là hội viên mờ như Ưu đãi (một quy tắc chung)
<!-- Việc thường [Th] (giao diện). Chủ quán 19.12 18:42 (ảnh khoanh thẻ Trang chủ + Tài khoản): "Phần ưu đãi đã mờ nhưng trang chủ và tài khoản chưa mờ".
     18:43 "Làm demo trước" → demo /home/claude/demo_mo (ảnh so_trangchu / so_taikhoan); 18:45 "Ok, phần tài khoản cho chữ 'chưa là hội viên' to lên 1 chút". -->
## Mục tiêu
1. MỘT hàm `chuaHoiVien(toiDl, dsHang, bayGio)` (src/giaHang.js): /toi THẬT (không `tuMay`) + /hang đã về + trangThaiTheUuDai(...).kieu === 'chua'
   (chưa hạng / hết hạn, quán có hạng bán được). Ưu đãi (KH-UD-CHUA-HV), Trang chủ, Tài khoản cùng gọi hàm này; công tắc chung `hien.ud.the.mo`.
2. Trang chủ (thẻ nhỏ): nền nhạt + logo / tên quán xám; thêm "Chưa là hội viên" + "Xem & mua thẻ ›" dưới tên quán; số điểm GIỮ RÕ; chạm → Hạng thành viên (có hạng: như cũ → Ưu đãi).
3. Tài khoản (thẻ lớn "chưa có thẻ"): nền nhạt, logo / tên hạng / chip / giá xám; nút "Xem & mua thẻ ›" GIỮ ĐẬM; nhãn góc "Chưa là hội viên" (ud.the.chuaCo đổi mặc định), chữ to hơn (15px), màu đậm.
4. /admin (§11): chữ mới `home.the.chuaHv`, `home.the.chuaHv.p` (nhóm Trang chủ); nhãn `ud.the.chuaCo` mặc định "Chưa là hội viên"; công tắc `hien.ud.the.mo` tên ghi rõ áp dụng cả 3 màn.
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
## Nghiệm thu
- A1 hàm chung chuaHoiVien có bài thử thuần (chưa hạng, hết hạn, có hạng, quán tặng, tuMay, /hang chưa về, không hạng bán được); 3 màn gọi đúng hàm.
- A2 Trang chủ: mờ + 2 dòng chữ (data-nd) + điểm rõ, chạm → /uudai/hang; có hạng / tuMay / tắt công tắc → như cũ.
- A3 Tài khoản: nền + chữ mờ, nút mua rõ, nhãn "Chưa là hội viên" 15px; có hạng → như cũ.
- A4 mục mới tới được ở /admin (Trang chủ / Tài khoản → Chữ của màn này / Tìm chữ); K9 / K10 xanh.
- A5 Chromium 360 / 390 / 430 không tràn; ảnh so_anh/. npm test + cổng ĐẠT.
## Thao tác chủ quán thử tay
1. Tài khoản thử (chưa mua thẻ) → Trang chủ: thẻ mờ, "Chưa là hội viên"; chạm → màn Hạng thành viên.
2. Tài khoản: thẻ mờ, nút "Xem & mua thẻ" đậm, nhãn "Chưa là hội viên" to hơn.
