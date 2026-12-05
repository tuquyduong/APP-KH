# KH-CHU-MA-1 — Câu báo lỗi quầy trả về cho khách sửa được ở /admin (theo từng mã lỗi; trống = dùng lời của quầy)

<!-- Chat App KH soạn 03.12.2026 14:30. **Sonnet**, KHÔNG chờ duyệt kế hoạch. Chủ quán 03.12 13:02 mở làn A. Chat POS (thư `YEU_CAU_POS_GUI_APPKH_03122026.md`) dặn kiểm ranh giới:
     chat App KH ĐÃ KIỂM — việc này CHỈ là chữ App hiện cho từng MÃ LỖI POS trả về (`{ error, code }` của /api/kh). Chữ POS GỬI tới khách trong dữ liệu (`thong_bao_tien_ve`, `ly_do_huy`,
     `thong_bao` lúc quán nghỉ, tin báo đơn / thông báo đẩy) thuộc Cài đặt POS — CHU-KHACH-1 (POS làm T6 11.12, sổ quyết định 11.11) → KHÔNG làm ở đây, không làm trùng ở /admin.
     Sổ cũ ghi "POS trả MÃ, App lấy chữ" — POS ĐÃ trả `code` cho mọi lỗi, nên KHÔNG cần POS làm gì thêm.
     Đọc CLAUDE.md §11, `src/dinhDang.js` (`loiTheoCode`, `LOI_DU_PHONG`), `src/api.js` (`loiApi` — CHỈ đọc, xem Phạm vi), `src/noiDung/nd.js`, `src/noiDung/nd/khungChung.js` (nhóm `loi.*`),
     `thiet_ke/HOP_DONG_API_KH.md` (mọi mã lỗi theo cửa). Song song: KH-IOS-WEB-2 (sửa `api.js`, `dinhDang.js`, `nd/khungChung.js`, `nd/index.js`), KH-ADMIN-2, KH-SUA-2. -->

## Mục tiêu
Khi quầy (POS) từ chối một việc (ví không đủ, mã giảm hết hạn, ngoài giờ…), App đang hiện NGUYÊN câu quầy viết. Chủ quán muốn sửa được câu khách thấy ở /admin. Mỗi mã lỗi khách có
thể gặp có MỘT ô chữ ở /admin: để trống → App dùng lời của quầy như hôm nay; chủ quán gõ chữ → App dùng chữ đó. Không đổi gì khi chủ quán chưa gõ.

## Nghiệm thu
- A1 Danh sách mã: máy đọc `thiet_ke/HOP_DONG_API_KH.md` + mọi `e.code ===` / `code ===` trong `src/` → bảng trong `trang_thai.md`: mã · cửa · nghĩa (lời thường) · khách có thấy chữ không
  (mã App tự xử lý không hiện chữ — vd `CHUA_MO`, `CO_BAN_MOI_HON`, `KH_TOKEN_SAI` đưa về đăng nhập — đánh dấu "không hiện", không làm ô).
- A2 Nhóm danh mục MỚI `man: 'Báo lỗi từ quầy'` ở tệp mới `src/noiDung/nd/loiQuay.js`: mỗi mã khách thấy chữ một mục `chu('loiQuay.<MÃ>', '<nghĩa lời thường> (<MÃ>) — trống = dùng lời của quầy', '')`
  (`toiDa` 200). Tên mục bắt đầu bằng nghĩa (chủ quán tìm "ví", "mã giảm"… ở ô Tìm chữ). Không mục cho mã "không hiện".
- A3 `loiTheoCode(code, error)` thứ tự MỚI: (1) không `code` → `loi.LOI_MAY_CHU` (như cũ); (2) `loiQuay.<code>` có chữ (sau trim) → chữ đó; (3) `error` của POS có chữ → `error` (như cũ);
  (4) `loi.<code>` nếu trong `LOI_DU_PHONG` (như cũ); (5) `loi.chung`. Mục `loiQuay.*` KHÔNG có chỗ điền `{bien}` (lời quầy có thể kèm số — chủ quán tự chọn bỏ số khi gõ đè).
  Mọi nơi đang gọi `loiTheoCode` qua `loiApi` tự hưởng — KHÔNG sửa `api.js`.
- A4 Chế độ sửa: ô `loiQuay.*` sửa / lưu nháp / cập nhật toàn bộ như mọi mục (tên mục đã ghi "trống = dùng lời của quầy" — KHÔNG sửa bảng sửa). **Mục mới tới được ở /admin:**
  `src/noiDung/manNhom.js` CHƯA có ở main (KH-ADMIN-2 chưa gộp) → ghi vào `trang_thai.md` mục "Gắn manNhom khi gộp": nhóm `Báo lỗi từ quầy` thuộc MỌI tuyến khách (hiện ở
  "Chữ của màn này" mọi màn) + tìm được ở "Tìm chữ"; chat gắn lúc gộp.
- A5 K5 — luồng hợp lệ KHÔNG đổi: mọi ô trống (mặc định) → mọi câu lỗi khách thấy GIỐNG HỆT hôm nay (bài cũ xanh, ảnh bài cũ không đổi). Lỗi không có `code` → như cũ.
  Câu `thong_bao_tien_ve`, `ly_do_huy`, `thong_bao` (đọc ở `hoaDon.js`, `datDon.js`…) KHÔNG đổi.

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHCHUMA1.js` (thuần + Chromium). Thuần: `loiTheoCode` đủ 5 nhánh A3 (ô trống, ô chỉ dấu cách, ô có chữ, không code, mã lạ không có ô, mã trong LOI_DU_PHONG
  có / không `error`); `kiemDanhMuc` xanh; mọi mã khách-thấy ở bảng A1 có đúng một mục `loiQuay.<MÃ>`, không mục thừa. Chromium 390×844: POS giả trả 4xx `{ code: 'VI_KHONG_DU', error: 'X' }`
  ở một luồng có sẵn (vd thanh toán ví) → khách thấy "X"; đặt nháp `loiQuay.VI_KHONG_DU` = "Ví chưa đủ, mời nạp thêm" (cách các bài /admin cũ làm) → khách thấy chữ mới. Đỏ trên gốc.
- K2 Đột biến tay `viec/KH-CHU-MA-1/dot_bien_tay.js` ≥ 3, mỗi cái ĐỎ: đổi thứ tự (2)↔(3) · không trim ô · bỏ nhánh không-code.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT; ảnh 390 của bảng sửa /admin nhóm "Báo lỗi từ quầy" + một câu lỗi trước / sau khi gõ đè vào `viec/KH-CHU-MA-1/so_anh/`;
  `bang_chung_do.txt` (SỐ CA), `dot_bien.py` nếu cổng đòi, `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.

## Phạm vi
- viec/KH-CHU-MA-1/**
- src/dinhDang.js
- src/noiDung/nd/loiQuay.js
- src/noiDung/nd/index.js
- cong_cu/thu_KHCHUMA1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~40 dòng code + danh mục (~1 dòng / mã) + ~200 dòng thử. `dinhDang.js` CHỈ đổi thân `loiTheoCode` (+ dòng nhập); `nd/index.js` CHỈ thêm nhập + nối mảng.
**Phương án đơn giản nhất đã xét:** ô trống mặc định = không đổi gì; không cần POS làm thêm. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## KHÔNG làm
- Không sửa chữ POS gửi trong dữ liệu (`thong_bao_tien_ve`, `ly_do_huy`, `thong_bao`, tin báo đơn, thông báo đẩy) — CHU-KHACH-1 ở Cài đặt POS.
- Không đổi câu `loi.*` đang có, không đổi `LOI_DU_PHONG`, không đổi cách App xử lý từng mã (chuyển màn, đăng nhập lại…).
- Không sửa `src/api.js`, `src/noiDung/nd/khungChung.js` (việc song song đang sửa).

## Cấm
- KHÔNG sửa: `src/api.js`, `src/components/CheDoSua*.jsx`, `src/noiDung/quanTri.js`, `src/noiDung/nd/khungChung.js`, `src/App.jsx`, `index.html`, `thiet_ke/**`, `kiem_tra_truoc_khi_giao.js`,
  `CHECKLIST_CODE.md`, `tu_chay/**`.
- Chỉ push `git push -u origin viec/KH-CHU-MA-1`. Không đụng `main`, không merge, không tạo PR.
