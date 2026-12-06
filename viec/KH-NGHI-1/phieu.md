# KH-NGHI-1 — Báo trước kỳ nghỉ lễ: một dòng chữ nhỏ dưới lời chào ở Trang chủ (`bao_nghi` của POS)

<!-- Chat App KH soạn 04.12.2026. **Sonnet**, KHÔNG chờ duyệt kế hoạch (việc thường, không tiền; chủ quán duyệt trang "duyệt một lần" 03.12, phiếu 4). Gộp T2 07.12.
     Chốt cách hiện 04.12 (bàn giao chat): MỘT dòng CHỮ NHỎ dưới lời chào, CHỈ Trang chủ (bản mẫu "dải vàng + Giỏ hàng" trên trang duyệt KHÔNG dùng).
     Hợp đồng `thiet_ke/HOP_DONG_API_KH.md` v32, mục "Giờ hoạt động" (v27 NGHI-LE-1): `GET /gio-hoat-dong` thêm `bao_nghi` (chuỗi; `''` = không báo).
     Đọc CLAUDE.md §4, §5, §6, §11; `src/gioHoatDong.js`, `src/pages/TrangChu.jsx` (`DauChung`, lời chào `chao.dau`), `src/bayGio.js`, `src/noiDung/nd/trangChu.js`. -->

## Vì sao
Quán nghỉ lễ nhiều ngày; khách cần biết TRƯỚC khi tới. POS đã dựng sẵn câu báo ("Quán nghỉ Tết từ 28/01 đến 03/02 — hẹn gặp lại!") và tự tính quán đang mở hay nghỉ (kể cả kỳ nghỉ "từ – đến", ngày mở muộn / đóng sớm). App chỉ HIỆN.

## Quyết định + hợp đồng (chép; trái → dừng, ghi `## Câu hỏi`)
1. `bao_nghi` khác `''` → hiện NGUYÊN VĂN một dòng chữ nhỏ ngay dưới lời chào ở Trang chủ (cỡ / màu theo biến sẵn có của demo — K9 cấm màu mới). `''` hoặc thiếu trường → KHÔNG vẽ gì (không chỗ trống).
2. App KHÔNG tự tính / ghép / sắp xếp ngày nghỉ, KHÔNG đọc `ngay_nghi[]` để dựng câu; chữ do POS dựng (N ngày báo trước, tắt / bật ở Cài đặt POS).
3. Không đổi: dải "quán đang nghỉ" hiện có (từ `thong_bao`, `dang_mo`), giỏ hàng / thanh toán (đã dùng `nhan_don` của POS — POS đã tính giờ đặc biệt).
4. Chỉ Trang chủ. Không thêm ở Giỏ hàng / Thanh toán / Menu.
5. Sửa được ở /admin: dòng này là nội dung từ POS (khoá 🔒 "Lấy từ POS — sửa ở POS › Giờ mở cửa") + công tắc ẩn / hiện `hien.home.baoNghi` (mặc định BẬT); gắn `data-nd-khoa` (CLAUDE.md §11 nhóm A) và `manNhom.js` nếu thêm nhóm.

## Nghiệm thu
- A1 `src/gioHoatDong.js`: hàm thuần `baoNghi(gh)` → chuỗi đã cắt khoảng trắng hoặc `''`; kiểu lạ (số, object, null) → `''`; chuỗi dài > 200 ký tự → cắt hiển thị gọn (không vỡ bố cục) nhưng KHÔNG sửa chữ.
- A2 `TrangChu.jsx`: dòng nhỏ dưới `chao.dau`, đọc từ kho giờ hoạt động đã có (không thêm lời gọi mạng); làm mới theo nhịp App đang dùng cho `gio-hoat-dong`.
- A3 360 / 390 / 430 px: dòng dài xuống hàng, không tràn; chữ to theo cài đặt máy không tràn; màn rộng ≥ 1024 (KH-UI-4) vẫn đúng chỗ (nếu nhánh UI-4 chưa gộp: ghi vào `trang_thai.md`, không sửa CSS màn rộng).
- A4 Chưa đăng nhập: vẫn hiện (cửa `gio-hoat-dong` không token) — Trang chủ chưa đăng nhập hiện đầy đủ như đã đăng nhập (CLAUDE.md §5).
- A5 /admin: khoá + công tắc như mục 5; dòng nghiệm thu "mục mới tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ".
- A6 `src/kiemKhop/canTuPos.js`: nếu có mục `gio_hoat_dong` thì thêm trường `bao_nghi` (`co: true`); bài `thu_KHKHOP1` giữ xanh.

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHNGHI1.js` (cả `KHONG_TRINH_DUYET=1`): `baoNghi()` đủ ca (rỗng, thiếu, kiểu lạ, dài, có khoảng trắng); Chromium: POS giả trả `bao_nghi` có chữ → dòng hiện dưới lời chào đúng chữ; trả `''` → không có phần tử; công tắc tắt → ẩn. Đỏ trên gốc.
- K2 Đột biến `viec/KH-NGHI-1/dot_bien_tay.js` ≥ 4, mỗi cái ĐỎ, đối chứng XANH: hiện khi `''` · đổi chữ POS · hiện ở Giỏ hàng · tự dựng câu từ `ngay_nghi`.
- K3 `npm test`, `--day-du` (chỉ Trang chủ có đổi, ảnh khác KHÔNG đổi), cổng `tinh` + `chay` ĐẠT; ảnh 360 / 390 / 430: có và không có `bao_nghi` vào `viec/KH-NGHI-1/so_anh/`; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.
- K4 Thử tay (1 thao tác): ở POS đặt kỳ nghỉ bắt đầu trong vài ngày tới → mở App thấy dòng báo dưới lời chào.

## Phạm vi
- viec/KH-NGHI-1/**
- src/gioHoatDong.js
- src/pages/TrangChu.jsx
- src/noiDung/nd/trangChu.js
- src/noiDung/nd/index.js
- src/noiDung/manNhom.js
- src/kiemKhop/canTuPos.js
- src/giaoDien/*.css
- cong_cu/thu_KHNGHI1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~60 dòng + ~120 dòng thử. **Phương án đơn giản nhất đã xét:** một hàm thuần + một dòng chữ; không CSS mới ngoài lớp có tiền tố riêng. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG tự tính lịch nghỉ; không đổi chữ POS; không thêm màu (K9); không sửa `thiet_ke/**`, `CHECKLIST_CODE.md`, `kiem_tra_truoc_khi_giao.js`, `tu_chay/**`, `public/**`, `index.html`, `src/api.js`; không sửa kho POS.
- Chỉ push `git push -u origin viec/KH-NGHI-1`. Không đụng `main`, không merge, không tạo PR.
