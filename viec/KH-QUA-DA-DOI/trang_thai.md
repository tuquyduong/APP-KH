# KH-QUA-DA-DOI — trạng thái
- Nhánh viec/KH-QUA-DA-DOI từ main 5242ffd (KH-CAU-NOI-3). Máy w-dongy. Không push, không gộp.
- `KHONG_TRINH_DUYET=1 npm test`: 160 đạt · 0 hỏng. `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 163 đạt · 0 hỏng (K9 màu / phông chỉ từ demo, K10 chữ cứng không tăng).
- thu_KHQUADADOI (mới): gốc 5/13 → nhánh 18/0 (Chromium: gốc 23/23 → nhánh 52/0). Bài cũ đổi theo luật mới: thu_KHDQLOI gốc 20/1 → 21/0 (Chromium gốc 52/2 → nhánh 54/0).

## Từng mục
1. Tài khoản (src/pages/TaiKhoan.jsx): dòng "Quà đã đổi ›" bằng `DongMenu` có sẵn (huy hiệu `gift` = `#m-gift` của demo, cỡ 44, khuôn `.menu-item.acc-it`) ngay dưới
   "Điểm, ví và voucher", trên "Đơn hàng" (nhóm Của tôi). Hiện khi `hien.dq` (mặc định bật) VÀ `hien.tk.quaDaDoi` (mới, mặc định bật) — KHÔNG đọc kho quà, Tài khoản
   không gọi /qua. Chạm → /uudai/qua (App.jsx truyền `moQuaDaDoi`). Khách vãng lai: Tài khoản rút gọn (TaiKhoanVangLai) — không có dòng.
2. Danh mục (src/noiDung/nd/taiKhoan.js): `tk.quaDaDoi` "Quà đã đổi", `tk.quaDaDoi.phu` "Mã phiếu chờ nhận, voucher đã đổi", `hien.tk.quaDaDoi` — nhóm "Tài khoản"
   (manNhom: tuyến taikhoan đã gắn nhóm này; KHADMIN2 75/0).
3. Đường lùi (src/duongDan.js): tuyến quatoi `cha` /uudai/doi-qua → /taikhoan. `lui(r.cha)` có sẵn: có lịch sử trong App → history.back (vào từ Tài khoản về Tài khoản,
   vào từ Kho quà về Kho quà); mở thẳng → /taikhoan (trước: /uudai/doi-qua rồi bị đá tiếp về /uudai khi POS không quà). App.jsx: /uudai/qua và /uudai/qua/<mã> chỉ bị
   đá khi `hien.dq` tắt (đã đúng từ KH-DQ-LOI; bài mới canh: E1, E4, E4b, E4c).
4. 403 DOI_QUA_TAT (src/pages/DoiQua.jsx): `cuaKhoQua.layMoi()` + `kho.taiLai()` (danh sách màn), đóng hộp, báo bằng dải báo của App (`bao={datThongBao}`; lời POS nếu có,
   không thì `dq.loi.DOI_QUA_TAT`). POS trả rỗng → luật KH-DQ-LOI đưa về Ưu đãi, lối "Đổi quà ›" ẩn; POS vẫn còn quà → ở lại Kho quà, danh sách mới. Lỗi khác như cũ (trong hộp).
5. Quay lại App (src/duLieuKhach.js `dungCoQuaDoi(bat)`): khi bật thêm bộ nghe visibilitychange gọi `cuaKhoQua.napNeuCu()` (mặc định PHUT_CON_MOI = 5 phút — cơ chế sẵn có);
   tắt / vãng lai → không nghe, không gọi /qua. Bài E7: 2 phút → không hỏi lại; ≥ 5 phút → hỏi lại, POS rỗng → lối ẩn.
6. Sổ quyết định thiet_ke/QUYET_DINH_APPKH.md: dòng 12.12 22:53. Đối chiếu demo: doi_chieu_demo.md + so_anh/ (360 / 390 / 430; dòng demo ↔ App ↔ tô lệch; Quà đã đổi mở từ Tài khoản).

## Chromium (từng bài một, máy 2 nhân) trên nhánh
KHQUADADOI 52/0 · KHDQLOI 54/0 · KHDOI1 20/0 · KHDOI2 101/0 · KHADMIN2 75/0 · KHCHANTRANG3 123/0 · KHUUDAIGON 161/0.
Gốc 5242ffd + bài nhánh: KHQUADADOI 23/23 · KHDQLOI 52/2 (C1, D9).

## Thử tay (chủ quán, điện thoại)
1. Đăng nhập → tab Tài khoản: dưới "Điểm, ví và voucher" có "Quà đã đổi ›" — chạm → danh sách phiếu (mã chờ nhận, voucher); nút lùi về Tài khoản.
2. Ở POS tắt hết quà (hoặc công tắc Đổi quà) → mở lại App: Ưu đãi không còn "Đổi quà ›" nhưng Tài khoản › Quà đã đổi vẫn xem được phiếu cũ.
3. /admin › Chế độ sửa › Đi tới màn Tài khoản › Chữ của màn này: sửa được "Quà đã đổi" và dòng phụ; công tắc "Hiện khối: dòng Quà đã đổi".

## Phát hiện
- Màn Quà đã đổi mở từ Tài khoản vẫn sáng tab "Ưu đãi" ở thanh tab (tuyến /uudai/qua thuộc tab Ưu đãi — giữ như cũ). Muốn giữ sáng tab đang đứng thì đặt `tab: null`
  cho quatoi / phieuqua (mở thẳng sẽ sáng Trang chủ) — chờ chủ quán chọn.
- Dòng `acc-it` của App cao 67 px, demo 66 px (lệch 1 px có sẵn ở mọi dòng Tài khoản, không do việc này) — ghi để biết.
- `DOI_QUA_TAT` vẫn là mã HẸN (chưa vào thiet_ke/HOP_DONG_API_KH.md) — như KH-DQ-LOI.

## Cổng
- Cổng: clone mới /tmp/cong_qdd (npm ci thật), base 5242ffd, trên c6e48a9: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 5242ffd HEAD viec/KH-QUA-DA-DOI` → ✓ CỔNG CHẠY ĐẠT
  (không miễn, không cảnh báo; KHQUADADOI / KHDQLOI đỏ hợp lệ trên gốc, SỐ CA khớp). `cong.js tinh` → chỉ thiếu dòng HEAD ĐÃ KIỂM (A19) — ghi ở dưới.
HEAD ĐÃ KIỂM: c6e48a9
