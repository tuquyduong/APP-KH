# KH-TAI-1 — Trang `/tai`: MỘT QR thông minh trên hoá đơn (tải App + nhận điểm đơn này)

<!-- Chat App KH soạn 05.12.2026 11:45. **Sonnet**, KHÔNG chờ duyệt kế hoạch (giao diện; điểm do POS tính qua cửa nhận điểm ĐANG CÓ). Gộp T3 08 – T4 09, SAU KH-CAI-1 (nút cài Android) — chat gộp main vào nhánh khi CAI-1 vào; nếu CAI-1 chưa có trên nhánh thì máy dùng lại đúng hàm cài của CAI-1 sau khi gộp, không viết lại.
     Nguồn: thư POS `thiet_ke/trao_doi/YEU_CAU_POS_GUI_APPKH_05122026.md` (chủ quán chốt 05.12 11:18 "nếu làm được 1 QR thông minh thì quá chuẩn"). POS chỉ đổi mẫu link QR trong Cài đặt SAU KHI App báo `/tai` chạy thật.
     Đọc CLAUDE.md §4, §5, §7 (xoá `?ma=` khỏi thanh địa chỉ), §11; `src/App.jsx` (đọc `?ma=` mã hoá đơn ~dòng 66–76, `maCho`, `dichSauDangNhap`), `src/maBill.js`, `src/duongDan.js`, luồng Nhận điểm hiện có, `src/iphone.js` (nếu có: `trongAppIphone()`), nhánh/ main KH-CAI-1 (`cai.appStore` ở /admin). -->

## Vì sao
Hoá đơn chỉ in được một QR. Một link `https://tuquyduong.com/tai?ma=<mã điểm>` phải đưa mọi khách tới đúng chỗ: tải App và nhận điểm của đơn vừa mua.

## Quyết định
1. Đường `/tai` (khai `src/duongDan.js`, KHÔNG cần đăng nhập). `?ma=` đi đúng luồng mã hoá đơn ĐANG CÓ (cùng hàm, cùng nơi đọc — không viết đường thứ hai), đọc xong xoá khỏi thanh địa chỉ.
2. **Đang trong App iPhone** (hoặc PWA đã cài / Android đang chạy App đã cài): bỏ qua lời mời tải — vào thẳng luồng Nhận điểm với mã điền sẵn, như link mã hoá đơn hôm nay.
3. **Android (trình duyệt):** nút "Cài App Tứ Quý Đường" (hộp cài của Android — dùng hàm KH-CAI-1) + nút phụ "Nhận điểm ngay trên web" (vào luồng Nhận điểm, mã điền sẵn).
4. **iPhone (Safari):** khi `cai.appStore` (link App Store ở /admin, KH-CAI-1) có giá trị → hiện **mã điểm to + nút "Sao chép mã"** + câu "Mở App → Nhận điểm → dán mã" rồi nút "Tải trên App Store" (App Store không mang theo tham số). Trống (Apple chưa duyệt) → nút "Mở App bản web" vào thẳng Nhận điểm, mã điền sẵn.
5. **Máy khác / không nhận ra:** như Android nhưng không có nút cài.
6. **Không có `ma`:** chỉ lời mời tải App (như trên, bỏ phần mã). Mã sai / hết hạn: luồng Nhận điểm sẵn có báo lỗi như hôm nay; trang `/tai` vẫn hiện lời mời tải App (không kiểm mã trước — không thêm lời gọi mạng mới).
7. Universal Link (KH-AASA-1): khách đã cài App iPhone quét QR → iOS mở thẳng App với `/tai?ma=` → App làm như mục 2. Không cần thêm gì ngoài mục 2.
8. Mọi chữ / nút sửa được ở /admin, khối `hien.tai.*`, nhóm `man` mới gắn `src/noiDung/manNhom.js`. Giao diện theo kiểu App (thẻ, nút, màu demo — K9).

## Nghiệm thu
- A1 `/tai` mở thẳng, tải lại, Back đúng; `?ma=` bị xoá khỏi thanh địa chỉ trước lần vẽ đầu; mã đi đúng luồng mã hoá đơn sẵn có (bài thử chứng minh không có hàm đọc mã thứ hai).
- A2 Bốn nhánh thiết bị (App iPhone / Android / iPhone Safari có và không có link App Store / máy khác) — hàm thuần chọn nhánh, thử đủ ca bằng chuỗi `userAgent` mẫu + cờ `trongAppIphone`.
- A3 Nút Sao chép mã: `navigator.clipboard` → "Đã sao chép"; không có → ô chữ chọn sẵn.
- A4 Ảnh 390 / 360 / 430 cho từng nhánh vào `so_anh/`; mục mới tới được ở /admin (Đi tới màn → Chữ của màn này / Tìm chữ).
- A5 Ghi vào `trang_thai.md` câu để chat App KH báo POS: "`/tai` đã chạy — đổi mẫu link QR thành `https://tuquyduong.com/tai?ma={ma}`".

## Kiểm
- K1 Bài mới `cong_cu/thu_KHTAI1.js` (cả `KHONG_TRINH_DUYET=1`): hàm chọn nhánh; Chromium: `/tai?ma=ABC` → địa chỉ còn `/tai`, nhánh Android / iPhone (giả `userAgent`); `/tai` không mã. Đỏ trên gốc.
- K2 `dot_bien_tay.js` ≥ 5 (giữ `?ma=` · đọc mã bằng hàm riêng · iPhone có App Store mà không hiện mã · trong App iPhone vẫn mời tải · lưu mã vào localStorage), mỗi cái ĐỎ, đối chứng XANH.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay`; `HEAD ĐÃ KIỂM`.
- K4 Thử tay: in thử hoá đơn có QR `/tai?ma=…` → quét bằng Android và iPhone.

## Phạm vi
- viec/KH-TAI-1/**
- src/pages/TaiApp.jsx
- src/App.jsx
- src/duongDan.js
- src/caiApp.js
- src/components/*.jsx
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- src/giaoDien/*.css
- cong_cu/thu_KHTAI1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~150 dòng + ~200 dòng thử. **Phương án đơn giản nhất đã xét:** một màn + một hàm chọn nhánh, dùng lại luồng mã hoá đơn và nút cài của KH-CAI-1.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG thêm cửa POS, không kiểm mã trước bằng lời gọi mới, không sửa `src/api.js`, `public/**`, `index.html`, `thiet_ke/**`, `tu_chay/**`; không sửa kho POS / iPhone.
- Chỉ push `git push -u origin viec/KH-TAI-1`. Không đụng `main`, không merge, không tạo PR.
