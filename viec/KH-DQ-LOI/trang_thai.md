# KH-DQ-LOI — trạng thái
- Nhánh viec/KH-DQ-LOI từ đỉnh KH-DON-4, rebase lên main 8b74a0f (gộp KH-DON-4). Máy w-ghiam. Không push, không gộp.
- Bước 1 (demo A | B, ảnh ở /home/claude/demo_dq/) → chủ quán chọn B ~21:40 rồi ĐỔI Ý 21:46 chọn **A**: chữ "Đổi quà ›" trên thanh Điểm, không nút riêng. Nhánh giữ A; B gỡ hết.
- `KHONG_TRINH_DUYET=1 npm test`: 158 đạt · 0 hỏng. `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 161 đạt · 0 hỏng (K9 màu / phông chỉ từ demo, K10 chữ cứng không tăng).
- thu_KHDQLOI (mới): gốc 8/13 → nhánh 21/0 (Chromium 54/0). Bài cũ đổi theo luật mới: KHDOI1 gốc 19/1 → 20/0 · KHDOI2 gốc 35/1 → 36/0. Bài thử cũ sửa (chỉ Chromium): KHUUDAIGON, KHUI3d.

## Từng mục
1. Lối vào (src/pages/UuDai.jsx DaiHang): có lối Đổi quà → thanh Điểm "120 điểm" + chữ nhỏ "Đổi quà ›" (`<Chu k="dq.ud.nut" className="ud-thanh-dq">`) thay dấu ›; chạm chữ
   hay cả thanh → Kho quà. Không có lối → "120 Điểm tích lũy ›", chạm → cuộn tới Lịch sử điểm (như KH-UUDAI-GON). CSS `.ud-thanh-dq` (uu_dai_gon.css): `--pink-dark`, đậm 700, 10,5 / 12 px.
2. Điều kiện hiện (MỘT chỗ — src/duLieuKhach.js `dungCoQuaDoi(bat)`): POS có ≥ 1 quà đang bật (GET /qua `data[]` không rỗng; lỗi / chưa về / rỗng → không) VÀ `hien.dq`
   (mặc định BẬT) VÀ `hien.ud.dai`. `bat` false → chỉ đọc kho, KHÔNG gọi /qua. Kho `cuaKhoQua` ngoài CUA_KHACH (không làm mới ngầm 5 phút), xoá khi đăng xuất / đổi khách.
   Khách vãng lai không có khu thẻ → không gọi /qua.
3. App.jsx: mở thẳng /uudai/doi-qua khi POS không có quà đang bật → về /uudai (cùng chỗ với luật công tắc tắt). Quà đã đổi / Phiếu quà giữ (khách xem phiếu cũ).
4. Danh mục (src/noiDung/nd/doiQua.js): `hien.dq` macDinh true (tên mục ghi rõ "lối vào tự hiện khi POS có quà; tắt để ẩn khẩn cấp"); MỚI `dq.ud.diem` "điểm",
   `dq.loi.DOI_QUA_TAT` "Quán đang tạm dừng đổi quà."; `dq.ud.nut` "Đổi quà ›" dùng lại. Nhóm "Ưu đãi" / "Kho quà (Đổi quà bằng điểm)" đã gắn ở manNhom (bài KHADMIN2 75/0).
5. DoiQua.jsx: `DOI_QUA_TAT` vào LOI_APP — POS tắt Đổi quà lúc khách đang ở Kho quà, POST đổi 403 không kèm lời → hộp báo chữ danh mục; POS gửi lời → lời POS nguyên văn.
6. Sổ quyết định thiet_ke/QUYET_DINH_APPKH.md: dòng 12.12 21:46 (thay dòng ~21:40 kiểu B). Đối chiếu demo: doi_chieu_demo.md + so_anh/ (demo | App | tô lệch ở 360 / 390 / 430; trước | sau; 820; Kho quà).

## Chromium (NODE_PATH=$(npm root -g), từng bài một, máy 2 nhân) trên nhánh
KHDQLOI 54/0 · KHUUDAIGON 161/0 · KHDOI2 101/0 · KHDOI1 20/0 · KHADMIN2 75/0 · KHHD43 68/0 · KHDONGY2 98/0 · KHTONG1 58/0 · KHNHANH1 231/0 · KHSUATONG1 53/0 · KHUI3d 178/0 ·
KHTHE1 91/0 · KHTHE3 105/0 · KHNAP1 128/0 · KHVC2 103/0 · KHVI2 100/0 · KHCT1 89/0 · KHSANSALE 57/0 · KHPHIENTAB 55/0 · KHADMIN1 182/0 · KHIOSWEB2 337/0 · KHQUA1 186/0 ·
KHGT1 120/0 · KHHANG2 68/0 · KHTHEANH1 40/0 · KHDOTCO 138/0 · KHGVANHMON 71/0 · KHUI4 143/0 · KHIOSWEB5 373/0.
Bản gốc của bài trên code nhánh: KHUI3d 172/6 (B4: Ưu đãi gọi thêm /qua) · KHDOI2 97/4 (ca "công tắc TẮT (mặc định)") → sửa bài (Bài thử cũ sửa / Bài cũ đổi theo luật mới).

## Thử tay (chủ quán, điện thoại)
1. Đăng nhập, mở tab Ưu đãi (POS đang có ≥ 1 quà bật): thanh Điểm ghi "… điểm  Đổi quà ›" — chạm → màn "Đổi quà bằng điểm".
2. Ở POS tắt hết quà (hoặc công tắc Đổi quà khi POS có) rồi mở lại Ưu đãi: không còn "Đổi quà ›", thanh Điểm về "Điểm tích lũy ›".
3. /admin › Chế độ sửa › Đi tới màn Ưu đãi › Chữ của màn này: sửa được "Đổi quà ›" và "điểm"; công tắc "Hiện khối: Đổi điểm lấy quà" (đang bật) để ẩn khẩn cấp.

## Phát hiện
- Máy MỚI chưa giữ bản nội dung (kh_nd_ban) mà /admin đã tắt `hien.dq`: lần mở đầu App vẽ theo mặc định (bật) trước khi bản về → có thể gọi GET /qua một lần; chữ "Đổi quà ›"
  vẫn ẩn khi bản về (thu_KHDQLOI D4b). Máy đã giữ bản → không gọi (D4). Vô hại (cửa chỉ đọc, của chính khách) — ghi để biết.
- `DOI_QUA_TAT` là mã HẸN (thư POS 12.12, chưa vào thiet_ke/HOP_DONG_API_KH.md): App chỉ thêm chữ dự phòng khi POS không gửi lời; POS chốt tên khác → đổi một chỗ (LOI_APP + mục danh mục).
  Khi POS tắt, GET /qua `data: []` → App tự ẩn lối vào, không đọc trường mới (đúng thư điều phối gửi POS).
- Tắt `hien.ud.dai` (khu thẻ + 3 thanh) cũng ẩn lối Đổi quà (lối nằm trên thanh Điểm) và không gọi /qua.

## Cổng
- Cổng lần cuối: clone mới /tmp/cong_dq (npm ci thật), base 8b74a0f, trên 048d260: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 8b74a0f HEAD viec/KH-DQ-LOI` → ✓ CỔNG CHẠY ĐẠT
  (KHUUDAIGON / KHUI3d miễn A11 — bài thử cũ sửa; KHDQLOI / KHDOI1 / KHDOI2 đỏ hợp lệ trên gốc, SỐ CA khớp). `cong.js tinh` → chỉ thiếu dòng HEAD ĐÃ KIỂM (A19) — ghi ở dưới.
HEAD ĐÃ KIỂM: 048d260
