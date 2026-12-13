# KH-NAP-UUDAI — trạng thái
- Nhánh viec/KH-NAP-UUDAI từ main 99cdaec (KH-QUA-DA-DOI). Máy w-napud. Không push, không gộp. CHƯA ghi sổ quyết định (chủ quán chưa duyệt bố cục — chat ghi).
- `KHONG_TRINH_DUYET=1 npm test`: 161 đạt · 0 hỏng. `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 164 đạt · 0 hỏng (K9 màu / phông chỉ từ demo, K10 chữ cứng không tăng — KhoiGoiNap.jsx 0).
- thu_KHNAPUUDAI (mới): gốc 9/16 → nhánh 25/0 (Chromium: gốc 38/48 → nhánh 92/0). Bài cũ đổi theo luật mới (đỏ trên gốc, đọc nguồn): KHNAP2 21/1 → 22/0 · KHHD43 23/1 → 24/0 ·
  KHUUDAIGON 36/1 → 37/0.

## Từng mục
1. src/components/KhoiGoiNap.jsx (mới): khối Menu › "Nạp tiền vào ví" dời nguyên (thẻ `.vt-goi mn-nap-goi`, ảnh POS anhTheoMa, `vt.goi.so`, nhãn thưởng thuongGoi, nút `menu.nap.nut`,
   `vt.goi.nho`); tiêu đề truyền vào (`tieuDe`), công tắc riêng của màn (`bat`). Tự đọc `cuaGoiNap` (hỏi ngầm khi gắn) và trả null khi không gói / `hien.vt.nap` tắt / `bat` tắt.
2. src/pages/Menu.jsx: `{hienNap && <KhoiGoiNap moNapGoi={moNapGoi} tieuDe={<div className="cat-title" …menu.nap.tieuDe…>} />}` — điều kiện hienNap / ô Nạp / hien.menu.nap giữ nguyên.
   Ảnh Menu › Nạp tiền gốc ↔ nhánh: 0 điểm ảnh lệch.
3. src/pages/UuDai.jsx: cột phải `.ud-cot` = (ví voucher + lịch sử điểm | bảng các loại thẻ) rồi `<KhoiGoiNap bat={ndHien('hien.ud.nap')} … tieuDe={<div className="sec-head"><Chu k="ud.nap.tieuDe" as="h2" /></div>} />`.
4. src/App.jsx: `<UuDai … moNapGoi={(ma) => di(taoDuongDan('napvi', { goi: ma }))}>` — CÙNG lambda Menu. Chưa đăng nhập: tuyến napvi `canDN` → effect canDangNhap thay bằng
   /dangnhap?tiep=/uudai/vi/nap?goi=<mã> → đăng nhập xong dichSauDangNhap về đúng gói (bài D3 Chromium: đăng nhập mật khẩu thật với POS giả → /uudai/vi/nap?goi=1, 100.000đ).
5. src/noiDung/nd/taiKhoan.js: `hien.ud.nap` (battat, mặc định bật), `ud.nap.tieuDe` "Nạp tiền vào ví" — nhóm "Ưu đãi" (manNhom tuyến uudai có Ưu đãi + Menu + Ví của tôi; KHADMIN2 75/0).

## Chromium (từng bài một, máy 2 nhân) trên nhánh
KHNAPUUDAI 92/0 · KHNAP1 128/0 · KHNAP2 92/0 · KHUUDAIGON 161/0 · KHMENUHL 44/0 · KHMENUHL2 46/0 · KHDQLOI 54/0 · KHHD43 68/0 · KHADMIN2 75/0.
KHNAPUUDAI đo ở 360 / 390 / 430 / 820 / 1280 × (vãng lai, đã đăng nhập): khối trong cột phải, đúng chỗ, thẻ / nút không tràn, nút ≥ 44 px, trang không tràn ngang;
ẩn khi POS rỗng / lỗi 500 / tắt hien.ud.nap / tắt hien.vt.nap (cả hai trạng thái); tắt hien.ud.nap thì Menu vẫn như cũ.

## Ảnh duyệt (chủ quán xem trước khi gộp)
viec/KH-NAP-UUDAI/so_anh/ud_nap_390_vanglai.png · ud_nap_390_dangnhap.png · ud_nap_820_vanglai.png · ud_nap_820_dangnhap.png (thêm 360 / 430 / 1280: app_ud_nap_*.png).

## Thử tay (chủ quán, điện thoại)
1. Chưa đăng nhập → tab Ưu đãi, cuộn xuống dưới "Các loại thẻ hội viên": có "Nạp tiền vào ví" + các gói; bấm "Nạp" một gói → màn Đăng nhập → đăng nhập xong vào thẳng Thanh toán nạp gói đó.
2. Đã đăng nhập → Ưu đãi, dưới "Lịch sử điểm": khối nạp; bấm "Nạp" → Thanh toán nạp đúng gói; Menu › Nạp tiền vẫn như cũ.
3. /admin › Chế độ sửa › Đi tới màn Ưu đãi › Chữ của màn này: sửa "Nạp tiền vào ví"; công tắc "Hiện khối: gói nạp tiền vào ví".

## Phát hiện
- Dòng phụ "Nạp trước, trả bằng số dư…", chữ nút "Nạp", dòng nhỏ cuối DÙNG CHUNG khoá với Menu (`menu.nap.phu`, `menu.nap.nut`, `vt.goi.nho`): sửa ở /admin đổi cả hai màn.
  Chỉ tiêu đề có khoá riêng (`ud.nap.tieuDe`). Muốn tách dòng phụ riêng cho Ưu đãi thì thêm một khoá — chờ chủ quán.
- Tên công tắc `hien.vt.nap` ở /admin vẫn ghi "nút Nạp tiền (ô số dư ở Ví + nút nhỏ ở Ưu đãi)" — nay nó cũng ẩn khối nạp ở Ưu đãi và Menu (như trước với Menu). Chưa sửa
  chữ mô tả (ngoài phạm vi; bài cũ có thể canh chữ này).
- Đã đăng nhập: Ưu đãi giờ có 2 lối nạp (nút "+" trên thanh Số dư ví → Ví + bảng chọn gói, và khối gói nạp). Giữ nút "+" theo phiếu — chủ quán xem ảnh rồi chọn có bỏ "+" không.

## Cổng
- Cổng: clone mới /tmp/cong_napud_9120 (npm ci thật), base 99cdaec, trên 64279bc: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 99cdaec HEAD viec/KH-NAP-UUDAI` → ✓ CỔNG CHẠY ĐẠT
  (không miễn, không cảnh báo; KHNAPUUDAI / KHNAP2 / KHHD43 / KHUUDAIGON đỏ hợp lệ trên gốc, SỐ CA khớp).
HEAD ĐÃ KIỂM: 64279bc

## Cổng sau rebase lên main 66b9a62 + sổ quyết định 16:03
- Clone mới /tmp/cong_nap2_14167: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 66b9a62 HEAD viec/KH-NAP-UUDAI` → ✓ CỔNG CHẠY ĐẠT.
HEAD ĐÃ KIỂM: 9a2fe2f
