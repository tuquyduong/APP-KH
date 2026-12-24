# KH-AMTHANH-2 — Màn mở: bỏ nút âm thanh, chạm màn chỉ để phát tiếng (chủ quán 25.12 03:23)
<!-- Việc thường [Th] (giao diện). Tiếp KH-AMTHANH-1. Model: Opus (chat làm thẳng). -->
## Mục tiêu
Chủ quán 25.12 03:23: "Giữ nút "Bỏ qua", chỉ có tiếng là chạm vào là phát tiếng thôi".
1. Màn mở chỉ còn nút "Bỏ qua" (bỏ nút "Bật âm thanh" của demo — khác demo theo quyết định chủ quán, ghi sổ quyết định).
2. Chạm bất kỳ chỗ nào trên màn mở = phát tiếng (đang phát thì thôi); chạm KHÔNG bao giờ vào App.
3. Vào App: "Bỏ qua" hoặc tự vào sau ~6 giây (giữ nguyên). Tiếng vẫn mặc định tắt (trình duyệt không cho tự phát), nhớ trong phiên.
4. Bỏ 2 khoá danh mục không còn dùng: splash.am, splash.batAm.
## Phạm vi
src/components/ManDau.jsx
src/noiDung/nd/khungChung.js
cong_cu/thu_KHAMTHANH1.js
thiet_ke/QUYET_DINH_APPKH.md
viec/KH-AMTHANH-2/phieu.md
viec/KH-AMTHANH-2/bang_chung_do.txt
viec/KH-AMTHANH-2/trang_thai.md
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHAMTHANH1.js — luật mới chủ quán 25.12: chạm chỉ phát tiếng (bỏ "chạm lần sau vào App"), không còn nút âm thanh. Bản sửa đỏ trên main (tĩnh 3/2, Chromium 10/6), xanh trên nhánh.
## Bài thử cũ sửa
- (không) — các bài khác không đụng nút âm thanh (KHIOSWEB4 chỉ đếm CSS .e3-snd của demo_1.css, CSS giữ nguyên).
## Nghiệm thu
- `node cong_cu/thu_KHAMTHANH1.js` xanh (tĩnh + Chromium): không còn nút âm thanh; chạm → phát tiếng, màn mở còn; chạm lần nữa không vào App, không phát chồng; "Bỏ qua" → vào App; máy không phát được → vẫn tự vào sau vài giây.
- Không thêm chữ mới; 2 khoá bỏ khỏi danh mục (không còn ở /admin).
- Thử tay (điện thoại, mở App lần đầu trong ngày): chạm màn → nghe nhạc, màn mở vẫn ở đó; bấm "Bỏ qua" → vào Trang chủ.
## Câu hỏi
(không)
