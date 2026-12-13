# KH-CHAN-TRANG-4 — trạng thái
- Nhánh viec/KH-CHAN-TRANG-4 từ main 99cdaec (KH-QUA-DA-DOI). Máy w-chantrang4. Không push, không gộp.
- `KHONG_TRINH_DUYET=1 npm test`: 161 đạt · 0 hỏng. `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 164 đạt · 0 hỏng (K9 màu / phông chỉ từ demo, K10 chữ cứng không tăng).
- thu_KHCHANTRANG4 (mới): gốc 4/3 → nhánh 7/0 (Chromium: gốc 45/20 → nhánh 65/0).

## Từng mục
1. src/components/PhapLy.jsx (`dungNhomPhapLy`, mảng `hkd`): thêm phần tử cuối "Điện thoại: <số> · Email: <email>" ngay sau Chủ hộ — `nhan('ct.hkd.dienThoai')` /
   `nhan('ct.hkd.email')` (vàng đậm như ct.hkd.*), giá trị `<a … {...pos}>` (data-nd-khoa ct.pos 🔒); số → `tel:` qua hàm `telHref` (dùng chung với nút Liên hệ, chỉ giữ số và +),
   email → `mailto:`. Số / email lấy `LIEN_HE` như nhóm Liên hệ (POS `/quan` thắng; POS chưa từng trả lời → mục /admin ht.* như cũ). Phần trống bỏ; cả hai trống → không dòng.
   Nút ▾ Liên hệ giữ nguyên. Mảng `hkd` chỉ chân trang dùng (trang Về Tứ Quý Đường tự dựng khối riêng — không đổi).
2. Tên hộ: giữ quy tắc đang có — dòng tên chỉ từ `ten_ho_kd` (src/noiDung/lienHe.js `HKD.ten` = `tuPos('tenHoKd')`; `ten` của /quan App không đọc) → POS chưa có thì không dòng tên.
3. < 1024 px: không đổi — CSS sẵn có `.ctw > :not(.ctw-gon){ display:none; }` (src/giaoDien/phap_ly.css) ẩn cả khối; không sửa CSS.
4. Danh mục (src/noiDung/nd/phapLy.js, nhóm "Chân trang"): MỚI `ct.hkd.dienThoai` "Điện thoại:", `ct.hkd.email` "Email:". kiemDanhMuc sạch; nhóm "Chân trang" đã gắn trangchu
   (src/noiDung/manNhom.js) → /admin › Đi tới màn Trang chủ › Chữ của màn này / Tìm chữ "Điện thoại:" (KHADMIN2 75/0).
5. Sổ quyết định thiet_ke/QUYET_DINH_APPKH.md: mục 13.12.2026, dòng 15:06.
6. Ảnh: so_anh/ trước ↔ sau ở 1280, 2048 (đủ dữ liệu + như POS thật 15:20) và 390 (không đổi; tô lệch chỉ banner chuyển động đầu màn). Đối chiếu: doi_chieu_demo.md.

## Chromium (từng bài một, máy 2 nhân) trên nhánh
KHCHANTRANG4 65/0 · KHCHANTRANG3 123/0 (bài cũ sửa) · KHCHANTRANG2 20/0 · KHPHAPLY1 13/0 · KHADMIN2 75/0 · KHDKGD 115/0 · KHUI4 143/0.
Gốc 99cdaec + bài nhánh: KHCHANTRANG4 45/20. Bản gốc KHCHANTRANG3 trên nhánh: 111/12 (B2, D1–D3 — khối có thêm dòng; nay bỏ qua dòng mới, thử ở KHCHANTRANG4).

## Thử tay (chủ quán, máy tính)
1. Mở tuquyduong.com/trangchu trên máy tính (cửa sổ rộng ≥ 1024 px), cuộn xuống chân trang: dưới "Địa chỉ" có "Điện thoại: 024 2245 5565 · Email: lienhe@tuquyduong.com" — không phải bấm.
2. Bấm số điện thoại → mở gọi; bấm email → mở thư. Điện thoại: chân trang vẫn chỉ "Thông tin quán ›".
3. /admin › Chế độ sửa › Đi tới màn Trang chủ › Chữ của màn này (nhóm Chân trang): sửa được "Điện thoại:" và "Email:".

## Phát hiện
- POS thật 13.12 15:20: 6 ô hộ kinh doanh null → chân trang máy tính CHƯA đủ mục NĐ 52/2013 Điều 29 (tên hộ; số, ngày, nơi cấp ĐKKD) dù App đã sẵn chỗ — chủ quán cần nhập và tích
  "Hiện trên web" ở POS › Cài đặt › Thông tin quán. Khi đó dòng tên hộ, ĐKKD, Chủ hộ tự hiện.
- Số điện thoại / email hiện hai lần trên máy tính (dòng mới + trong ▾ Liên hệ) — theo phiếu (giữ nút Liên hệ). Chủ quán có thể chọn bỏ hai dòng đó trong ▾ Liên hệ sau.

## Cổng
- Cổng: clone mới /tmp/cong_ct4_23781 (npm ci thật), base 99cdaec, trên 6303f74: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 99cdaec HEAD viec/KH-CHAN-TRANG-4` → ✓ CỔNG CHẠY ĐẠT
  (miễn A11 cho thu_KHCHANTRANG3.js theo ## Bài thử cũ sửa; thu_KHCHANTRANG4 đỏ hợp lệ trên gốc, SỐ CA khớp). `cong.js tinh` → chỉ thiếu dòng HEAD ĐÃ KIỂM (A19) — ghi ở dưới.
HEAD ĐÃ KIỂM: 6303f74

## Cổng sau rebase lên main 50d1fe4 (KH-DIEM-CHO)
- Clone mới /tmp/cong_ct4b_31015: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 50d1fe4 HEAD viec/KH-CHAN-TRANG-4` → ✓ CỔNG CHẠY ĐẠT.
HEAD ĐÃ KIỂM: 08d83c6
