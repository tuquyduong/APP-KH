# KH-GIAO-2 — Giao hàng: báo lỗi `AHAMOVE_KHOA_SAI` dễ hiểu + dòng "Mã Ahamove −…" (giảm phí giao bằng mã của quán)

<!-- Chat App KH soạn 04.12.2026 19:30. **Sonnet**, KHÔNG chờ duyệt kế hoạch (hiển thị; tiền do POS tính). Gộp T3 08 SAU KH-VI-2 (cùng sửa Thanh toán — chat gộp main vào nhánh).
     Nguồn: hợp đồng v28 (`AHAMOVE_KHOA_SAI` 502 ở `POST /giao/bao-phi`, đã có); BẢN HẸN POS GIAO-MA-1 `thiet_ke/trao_doi/TRA_LOI_POS_04122026.md` mục 1.2 (chưa vào hợp đồng).
     Đọc CLAUDE.md §4–§6, §11; `src/datDon.js` (`giam[]`, `tenGiam`, `phiGiao`), `src/pages/ThanhToan.jsx`, `src/pages/TheoDoiDon.jsx` / `Don.jsx`, `src/noiDung/nd/loiQuay.js` (nếu KH-CHU-MA-1 đã vào main). -->

## Vì sao
Quán có kho mã giảm phí Ahamove; khách phải thấy phí gốc, phần giảm và số phải trả rõ ràng. Khi khoá Ahamove của quán sai, khách cần biết quán đang xử lý và có lối thay (Lấy tại quầy).

## Quyết định + hợp đồng (chép; trái → dừng, ghi `## Câu hỏi`)
1. `AHAMOVE_KHOA_SAI` (502) ở báo phí → câu "Giao hàng đang tạm ngưng, quán đang xử lý — bạn có thể chọn Lấy tại quầy" + nút chuyển sang Lấy tại quầy (dùng lại nút / luồng sẵn có). Câu sửa được ở /admin (nếu `loiQuay.AHAMOVE_KHOA_SAI` đã có ở main thì dùng mục đó, không khai trùng).
2. `AHAMOVE_LOI` giữ như hôm nay.
3. Dòng tiền ở Thanh toán, báo giá, chi tiết đơn: "Phí giao Ahamove" = `phi_giao` (phí GỐC) → "Mã Ahamove −X" (phần tử `giam[]` `loai: "ma_ahamove"`) → voucher ship như hôm nay. Không có phần tử → không vẽ dòng. App KHÔNG tự trừ, không tính lại `tong`; KHÔNG hiện mã.
4. Báo phí (`POST /giao/bao-phi`) có `giam_ma_ahamove` số > 0 → ở chỗ hiện phí giao trước khi đặt, thêm dòng nhỏ "Mã Ahamove của quán giảm X" (sửa được ở /admin); `null`/0 → không hiện.
5. Mọi chữ mới khai ở `src/noiDung/nd/*` (giam.maAhamove, …) + gắn `manNhom.js` nếu nhóm mới.

## Nghiệm thu
- A1 `tenGiam` nhận `ma_ahamove`; thứ tự dòng đúng mục 3 (POS đã xếp — App giữ thứ tự mảng, không tự sắp).
- A2 Ba nơi (Thanh toán, theo dõi đơn, đơn cũ) hiện đúng; đơn cũ không có phần tử vẫn hiện như cũ.
- A3 `AHAMOVE_KHOA_SAI`: câu + nút Lấy tại quầy; bấm → giỏ chuyển sang lấy tại quầy, báo giá lại.
- A4 `src/kiemKhop/canTuPos.js`: thêm trường `giam_ma_ahamove` (`co: false` — chưa vào hợp đồng; đổi `true` khi chat chép hợp đồng mới).
- A5 Ghi khoá mới vào `trang_thai.md`; mục mới tới được ở /admin (Đi tới màn → Chữ của màn này / Tìm chữ).

## Kiểm
- K1 Bài mới `cong_cu/thu_KHGIAO2.js` (cả `KHONG_TRINH_DUYET=1`): `tenGiam`/thứ tự; POS giả trả `giam` có `ma_ahamove` + `voucher_ship`; `AHAMOVE_KHOA_SAI` → câu + nút; Chromium 390×844. Đỏ trên gốc.
- K2 `dot_bien_tay.js` ≥ 4 (đảo thứ tự dòng · hiện mã · trừ hai lần vào tổng · không có nút Lấy tại quầy), mỗi cái ĐỎ, đối chứng XANH.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay`; ảnh 390 Thanh toán có / không mã, lỗi khoá sai vào `so_anh/`; `HEAD ĐÃ KIỂM`.
- K4 Thử tay (sau khi POS GIAO-MA-1 gộp + bật kho mã): giỏ giao hàng → thấy "Mã Ahamove −…".

## Phạm vi
- viec/KH-GIAO-2/**
- src/datDon.js
- src/pages/ThanhToan.jsx
- src/pages/GioHang.jsx
- src/pages/TheoDoiDon.jsx
- src/pages/Don.jsx
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- src/kiemKhop/canTuPos.js
- src/giaoDien/*.css
- cong_cu/thu_KHGIAO2.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt
- src/hoaDon.js
- src/components/HoaDonKhach.jsx
- src/giaoHang.js
- src/components/KhoiGiao.jsx

## Bài thử cũ sửa
- cong_cu/thu_KHKHOP1.js — thêm `GIAO-MA-1` vào danh sách việc POS được phép có mục `moi` trên cửa `/don/:ma` (một dòng, theo bản 2 — `hoa_don[]` loại `ma_ahamove`).
- cong_cu/thu_KHMUA1b.js — nới một dòng như máy đã làm (dòng `ma_ahamove` thuộc nhóm giảm phí giao).

## Ngân sách
~80 dòng + ~200 dòng thử. **Phương án đơn giản nhất đã xét:** thêm một loại vào `tenGiam` + một nhánh lỗi; không màn mới.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `thiet_ke/**`, `CHECKLIST_CODE.md`, `tu_chay/**`, `public/**`, `index.html`; không sửa kho POS / kho iPhone. Không bịa trường ngoài bản hẹn / hợp đồng — thiếu → `## Câu hỏi`.
- Chỉ push `git push -u origin viec/KH-GIAO-2`. Không đụng `main`, không merge, không tạo PR.

## Bản 2 (chat App KH, 05.12.2026 12:30) — POS ĐÍNH CHÍNH tên trường GIAO-MA-1 (`thiet_ke/trao_doi/DINH_CHINH_POS_GUI_APPKH_05122026.md`)
Thư 04.12 mục 1.2 ghi `giam[]` ở `POST /don` và `GET /don/:ma` — SAI. Đúng:
- `POST /giao/bao-phi` → `giam_ma_ahamove` (không đổi) · `POST /gio/bao-gia` → `giam[] { loai: "ma_ahamove", so_tien }` trước voucher ship (không đổi — phần Giỏ / Thanh toán máy làm GIỮ).
- `POST /don` → KHÔNG thêm gì. `GET /don/:ma` → KHÔNG có mảng `giam[]` (`giam` là MỘT con số tổng); phần mã Ahamove là một dòng trong tờ hoá đơn `hoa_don[]` với `loai: "ma_ahamove"` (tên dòng + số âm như các dòng giảm khác).
Việc phải sửa:
1. BỎ đường đọc `giam[]` của đơn: `tienGiaoDon` và chỗ dùng ở `Don.jsx`, `TheoDoiDon.jsx` (đọc sai trường — với dữ liệu thật luôn ra `null`, thành code chết). Khôi phục hai màn như main nếu không còn gì khác cần đổi.
2. Chi tiết / theo dõi đơn: dòng "Mã Ahamove" đến từ tờ hoá đơn POS — `src/hoaDon.js`: xếp `ma_ahamove` vào nhóm dòng GIẢM (vẽ như các dòng giảm, chữ / số NGUYÊN POS). Không tự dựng dòng.
3. `canTuPos.js`: ghi đúng: `POST /gio/bao-gia` `giam[].loai "ma_ahamove"`, `GET /don/:ma` `hoa_don[].loai "ma_ahamove"` (`co: false` tới khi vào hợp đồng).
4. Bài thử / đột biến: bỏ ca `giam[]` trên `/don`; thêm ca `hoa_don[]` có dòng `ma_ahamove` vẽ ở nhóm giảm; đột biến "đọc `giam[]` của GET /don" phải ĐỎ.
Làm tiếp: `/lam-viec KH-GIAO-2 tiep`.

## Bản 3 (chat App KH, 05.12.2026 15:40 — trả lời C1–C3 của máy, chủ quán giao chat duyệt thay)
- C1: ĐỒNG Ý — thêm `src/giaoHang.js`, `src/components/KhoiGiao.jsx` vào Phạm vi. Làm nốt mục 1 (`AHAMOVE_KHOA_SAI` → câu + nút chuyển sang nhận tại quầy), mục 4 (dòng nhỏ "Mã Ahamove của quán giảm X" ở báo phí khi `giam_ma_ahamove` > 0) và A3. Chữ nút: DÙNG nút có sẵn **"Nhận tại quầy"** (không đặt chữ mới "Lấy tại quầy" — một tên cho một việc); câu báo lỗi sửa được ở /admin.
- C2: ĐỒNG Ý — đã thêm `## Bài thử cũ sửa` cho `thu_KHKHOP1.js`, `thu_KHMUA1b.js`.
- C3: ĐỒNG Ý thứ tự mới: Phí giao (gốc) → Mã Ahamove → voucher ship (khớp demo, khớp thư POS).
- A13 (cổng quá 900 giây trên máy mây): ghi nhận, chat chạy lại khi gộp — máy không phải xử lý.
Làm tiếp: `/lam-viec KH-GIAO-2 tiep`.
