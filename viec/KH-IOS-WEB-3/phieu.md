# KH-IOS-WEB-3 — Chuyển dữ liệu trên máy bằng TỆP: "Lưu dữ liệu ra tệp" (web) · "Nhập dữ liệu từ tệp" (web + App iPhone)

<!-- Chat App KH soạn 01.12.2026 tối. **Sonnet**, KHÔNG chờ duyệt kế hoạch. Máy làm 02–04.12 trên nhánh; **gộp SAU khi nộp Apple (≥ 08.12)** — không cần cho người duyệt,
     ra bằng gói web tự cập nhật. Chủ quán chốt "1a 2a 3a" thư `thiet_ke/trao_doi/TRA_LOI_APPKH_IOS_01122026.md` mục 3 (cách TỆP, không mã / không mã hoá / không `atob`).
     CLAUDE.md §8 đã ghi ngoại lệ (commit chat mở việc). Đọc CLAUDE.md §8 + `src/luuMay.js` (danh sách khoá dữ liệu máy, dấu vết khách) trước khi làm. -->

## Vì sao
App iPhone (khung WKWebView) có kho riêng, không đọc được dữ liệu khách đã nhập trên Safari (Kế hoạch, Uống thuốc, Xe cộ, Người thân, Văn khấn, kết quả trắc nghiệm…). Khách cài
App sẽ thấy trống. Cách gọn, không qua mạng: Safari lưu dữ liệu ra một tệp trên máy → App mở tệp đó. Cũng dùng được khi khách đổi điện thoại.

## Nghiệm thu
### A. Hàm thuần (tệp mới `src/chuyenDuLieu.js`; `src/luuMay.js` chỉ thêm `export` cho danh sách khoá / hàm dấu vết nếu cần — KHÔNG đổi luật xoá)
- A1 `taoTepDuLieu(kho, sdt, bayGio)` → chuỗi JSON `{ "loai": "TQD-du-lieu", "phien_ban": 1, "ngay": "<ISO>", "dau_vet": <dauVet(sdt) của luuMay.js>, "du_lieu": { <khoá>: <chuỗi đúng
  như máy lưu> } }`. Chỉ các khoá trong MỘT hằng `KHOA_CHUYEN` (đề xuất: Kế hoạch `kh_kehoach`, trắc nghiệm, địa chỉ giao đã nhớ — máy đọc `luuMay.js` xác định khoá nào là dữ liệu
  KHÁCH TỰ NHẬP, ghi lý do từng khoá ở `trang_thai.md`). KHÔNG BAO GIỜ: token / phiên, `kh_sdt_may`, giỏ hàng, đơn đang gửi, dấu vết `kh_chu`, mật khẩu, PIN, số điện thoại thô.
- A2 `docTepDuLieu(chuoi, sdtDangNhap)` → `{ ok, du_lieu }` hoặc `{ loi }`: không phải JSON / `loai` sai → `TEP_LA`; `phien_ban` > 1 → `TEP_MOI_HON`; `dau_vet` ≠ dấu vết khách đang đăng nhập →
  `KHAC_KHACH`; tệp > 2 MB → `TEP_LON`; khoá ngoài `KHOA_CHUYEN` → bỏ qua (không lỗi); giá trị không phải chuỗi JSON hợp lệ → bỏ khoá đó.
- A3 `ghiDuLieu(kho, du_lieu)` ghi đè đúng các khoá nhận được (qua cách ghi của `luuMay.js` nếu có), trả số khoá đã ghi.

### B. Màn (Tài khoản › mục mới "Dữ liệu trên máy" — `src/pages/TaiKhoan.jsx` + component mới nếu cần)
- B1 Chỉ hiện khi ĐÃ đăng nhập. Hai nút: "Lưu dữ liệu ra tệp" (ẨN khi `trongAppIphone()` — v1 cầu nối chưa có hàm lưu tệp; chưa có `src/iphone.js` trên nhánh thì kiểm
  `window.Capacitor?.isNativePlatform?.()` qua MỘT hàm nhỏ trong `chuyenDuLieu.js` và ghi `## Câu hỏi` để chat nối vào `iphone.js` khi gộp — K12 chỉ cho chữ khung ở `iphone.js`, nên
  hỏi trước khi viết) và "Nhập dữ liệu từ tệp".
- B2 Lưu: tên tệp `TQD-du-lieu-<YYYY-MM-DD>.json`; có `navigator.canShare({ files })` → bảng Chia sẻ của máy (Lưu vào Tệp / AirDrop); không thì tải về (`Blob` + `<a download>`).
  Trước khi lưu: một bảng xác nhận "Tệp có dữ liệu sức khoẻ của bạn (Kế hoạch, Uống thuốc…). Chỉ giữ cho mình, đừng gửi cho người khác." + nút "Lưu tệp".
- B3 Nhập: `<input type="file" accept=".json,application/json">` → đọc tệp trên máy (không mạng) → lỗi A2 → câu dễ hiểu tương ứng (tệp không đúng / tệp của tài khoản khác / bản App cũ
  hơn tệp / tệp quá lớn) → hợp lệ: "Thay dữ liệu trên máy này bằng dữ liệu trong tệp (ngày <ngay>)?" → Đồng ý → ghi → tải lại App (đơn giản, chắc chắn mọi màn đọc lại).
- B4 Chữ mới vào danh mục RIÊNG `src/noiDung/nd/duLieuMay.js` (+ khai ở `src/noiDung/nd/index.js`); §11 sửa được ở /admin.

### C. Kiểm
- C1 Bài MỚI `cong_cu/thu_KHIOSWEB3.js` (chạy cả `KHONG_TRINH_DUYET=1`): ca thuần A1–A3 (khoá cấm không bao giờ có trong tệp; dấu vết khác khách → `KHAC_KHACH`; tệp > 2 MB; phiên bản
  2; khoá lạ bỏ qua; vòng tròn lưu → xoá máy → nhập → dữ liệu như cũ, từng byte); Chromium: chưa đăng nhập không thấy mục; đăng nhập → lưu tệp (bắt sự kiện tải) → nội dung đúng →
  đăng xuất (dữ liệu bị xoá theo §8) → đăng nhập lại cùng khách → nhập tệp → Kế hoạch hiện lại; khách KHÁC nhập tệp → từ chối, không ghi gì. Đỏ trên gốc.
- C2 Không cửa mạng mới (K1 / K2 xanh), không `atob` / `btoa` / `eval` (K2c), không thư viện (K6), không chữ khung ngoài `iphone.js` (K12).
- C3 Đột biến tay ≥ 6: đưa token vào tệp · bỏ kiểm dấu vết · nhập khi chưa đăng nhập · ghi khoá lạ · bỏ bảng xác nhận lưu · bỏ giới hạn 2 MB.
- C4 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>` trước `/ra-soat`. Bài cũ chỉ đổi phần trình duyệt → `## Câu hỏi` (chủ quán thêm
  `## Bài thử cũ sửa`), không tự thêm ca để cổng đổi màu.

## Phạm vi
- viec/KH-IOS-WEB-3/**
- src/chuyenDuLieu.js
- src/luuMay.js
- src/pages/TaiKhoan.jsx
- src/components/DuLieuMay.jsx
- src/noiDung/nd/duLieuMay.js
- src/noiDung/nd/index.js
- cong_cu/thu_KHIOSWEB3.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~150 dòng app (hàm thuần ~70, màn ~70) + ~300 dòng thử. **Phương án đơn giản nhất đã xét:** một tệp JSON trên máy khách, không mã hoá (khoá nằm trong mã không bảo vệ gì), không
mạng, không thư viện; nhập xong tải lại App. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG gửi dữ liệu đi đâu (không `fetch`, không POS, không kho nội dung). KHÔNG đổi luật xoá / dấu vết trong `luuMay.js` (chỉ thêm `export`).
- KHÔNG sửa `src/api.js`, `src/main.jsx`, `src/App.jsx`, `src/giaoDien/**` (dùng lớp CSS có sẵn), `src/noiDung/nd/taiKhoan.js`, tệp của KH-GD-1 / KH-MUA-3 / KH-IOS-WEB-1
  (`src/iphone.js` chưa có trên nhánh này — B1), `thiet_ke/**`, `kiem_tra_truoc_khi_giao.js`, `tu_chay/**`, `public/**`.
- Chỉ push `git push -u origin viec/KH-IOS-WEB-3`. Không đụng `main`, không merge, không tạo PR.
