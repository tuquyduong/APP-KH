# KH-DIEM-CHO — trạng thái
- Nhánh viec/KH-DIEM-CHO từ main 99cdaec (KH-QUA-DA-DOI). Làm ở /home/claude/app-kh (chat).
- `KHONG_TRINH_DUYET=1 npm test`: 161 đạt · 0 hỏng. `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: xanh (K9, K10 không tăng).
- thu_KHDIEMCHO (mới): gốc 5/2 → nhánh 7/0 (Chromium gốc 15/6 → nhánh 21/0).

## Từng mục
1. src/duLieuKhach.js: `dungChoKhoQua(bat)` — cùng kho `cuaKhoQua`; true khi công tắc bật, chưa dữ liệu, chưa lỗi. `dungCoQuaDoi` không đổi (App.jsx `=== false` giữ nguyên).
2. src/pages/UuDai.jsx: `Thanh` nhận `cho` → lớp `cho-an` ở khối chữ + dấu ›; DaiHang truyền `cho={choQua}` cho thanh Điểm.
3. src/giaoDien/uu_dai_gon.css: `.ud-thanh-chu.cho-an .l, .ud-thanh-chev.cho-an { visibility:hidden }` — giữ chỗ, không màu / phông mới.
4. Sổ quyết định 13.12 (đợt 2 duyệt; Menu giữ "Nhiều ưu đãi nhất").

## Chromium (từng bài một) trên nhánh
KHDIEMCHO 21/0 · KHDQLOI 54/0 · KHUUDAIGON 161/0.

## Thử tay (chủ quán, điện thoại)
1. Đăng nhập → tab Ưu đãi: thanh Điểm hiện số trước, rồi "điểm · Đổi quà ›" — không còn thấy "Điểm tích lũy" nháy rồi đổi.
