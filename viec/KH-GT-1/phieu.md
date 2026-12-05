# KH-GT-1 — Giới thiệu bạn bè: ô "Mã giới thiệu" khi tạo tài khoản + mục "Mời bạn bè" (mã + Chia sẻ link)

<!-- Chat App KH soạn 04.12.2026 19:30. **Sonnet**, KHÔNG chờ duyệt kế hoạch (App chỉ gửi mã + hiện số POS trả; thưởng do POS tính). Gộp T4 09 (POS GIOI-THIEU-1 dự kiến T3 08 – T4 09).
     ĐỤNG `src/pages/DangNhap.jsx` — KH-IOS-WEB-2 (ô đồng ý chính sách) gộp tối CN 06 cũng sửa màn đăng ký: máy làm TRÊN main đã có WEB-2 (chat gộp main vào nhánh trước khi máy làm; nếu chưa có thì ghi `trang_thai.md` và chỉ thêm, không dời phần khác).
     Nguồn: BẢN HẸN POS `thiet_ke/trao_doi/TRA_LOI_POS_04122026.md` mục 1.3b; quyết định `thiet_ke/QUYET_DINH_APPKH.md` "Giới thiệu bạn bè" (10.11). Giao diện CHÉP demo khối "GIỚI THIỆU BẠN BÈ" (CSS ~dòng 342, HTML ~dòng 2687) + thẻ "Mời bạn bè" ở Trang chủ (`home.ref`, `.ref-mini`). -->

## Quyết định + hợp đồng (chép; trái → dừng, ghi `## Câu hỏi`)
1. Bước "Thông tin của bạn" (khách MỚI): ô **Mã giới thiệu (không bắt buộc)**; điền sẵn khi khách mở link `https://tuquyduong.com/moi?ma=<mã>` (đọc xong xoá `?ma=` khỏi thanh địa chỉ; giữ trong bộ nhớ phiên tới khi đăng ký xong, KHÔNG localStorage). Gửi `ma_gioi_thieu` (cắt khoảng trắng, in hoa, ≤ 16) trong `POST /dang-nhap/xac-minh` chỉ khi có chữ. POS không báo lỗi mã sai → App KHÔNG báo gì.
2. Mục **"Mời bạn bè"** (Tài khoản + thẻ nhỏ ở Trang chủ theo demo) CHỈ khi `khach.gioi_thieu.bat` = true: hiện mã của khách, số bạn đã mời (`da_moi`), thưởng tháng này `da_thuong_thang` / `tran_thang` (nếu số), nút **Chia sẻ** (cầu nối iPhone / `navigator.share` / Sao chép) với câu + link mục 1. Không có `gioi_thieu` / `bat` false / chưa đăng nhập → ẩn hẳn (Trang chủ chưa đăng nhập: thẻ hiện mờ "Đăng nhập để mở khoá" theo `KhoaTienIch` CHỈ nếu demo đặt thẻ ở khối tiện ích — không thì ẩn).
3. Thưởng hiện trong ví voucher như mọi voucher — App KHÔNG làm màn thưởng riêng, không tự tính.
4. Chữ demo "Mời bạn bè, cùng nhận 20.000đ" là số MẪU → không dùng số; câu sửa được ở /admin, mặc định không có số tiền.
5. Mọi chữ / nút mới sửa được ở /admin + `hien.<khối>`; nhóm / tuyến mới gắn `manNhom.js`; đường dẫn `/moi` khai ở `src/duongDan.js`.

## Nghiệm thu
- A1 `src/luongDangNhap.js` / `DangNhap.jsx`: trường `ma_gioi_thieu` gửi đúng điều kiện mục 1; khách cũ (không qua bước thông tin) không thấy ô.
- A2 Link `/moi?ma=` → mở thẳng Đăng ký với ô đã điền; khách đã đăng nhập mở link → về Trang chủ, không làm gì.
- A3 Mục "Mời bạn bè" + Chia sẻ đúng mục 2; ẩn khi `bat` false.
- A4 `src/kiemKhop/canTuPos.js`: `khach.gioi_thieu` + `ma_gioi_thieu` `co: false`.
- A5 Ảnh demo ↔ App 390 / 360 / 430 + `doi_chieu_demo.md`.

## Kiểm
- K1 Bài mới `cong_cu/thu_KHGT1.js` (cả `KHONG_TRINH_DUYET=1`): thân xac-minh có / không mã; link xoá `?ma=`; `bat` false ẩn; Chromium 390×844. Đỏ trên gốc.
- K2 `dot_bien_tay.js` ≥ 5 (gửi mã rỗng · giữ `?ma=` · lưu localStorage · hiện mục khi `bat` false · báo lỗi mã sai), mỗi cái ĐỎ, đối chứng XANH.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay`; `so_anh/`; `HEAD ĐÃ KIỂM`.
- K4 Thử tay (sau POS gộp + bật): Tài khoản → Mời bạn bè → Chia sẻ → máy khác mở link, đăng ký → POS thấy người giới thiệu.

## Phạm vi
- viec/KH-GT-1/**
- src/luongDangNhap.js
- src/pages/DangNhap.jsx
- src/pages/TaiKhoan.jsx
- src/pages/TrangChu.jsx
- src/duongDan.js
- src/App.jsx
- src/components/*.jsx
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- src/kiemKhop/canTuPos.js
- src/giaoDien/*.css
- cong_cu/thu_KHGT1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~200 dòng + ~250 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `thiet_ke/**`, `CHECKLIST_CODE.md`, `tu_chay/**`, `public/**`, `index.html`; không sửa kho POS / kho iPhone. Không bịa trường ngoài bản hẹn / hợp đồng — thiếu → `## Câu hỏi`.
- Không sửa `src/api.js` (`xacMinh` đã nhận `them`). Chỉ push `git push -u origin viec/KH-GT-1`. Không đụng `main`, không merge, không tạo PR.

## Bản 2 (chat App KH, 05.12.2026 11:45) — chủ quán duyệt mẫu 05.12 11:08, dặn "làm UI đẹp trên App" (thư POS `thiet_ke/trao_doi/TRA_LOI_POS_05122026.md` mục 2)
Mẫu chủ quán duyệt (artifact "Mẫu màn mới đợt B", tab ②, chat chép ý — dựng đẹp theo phong cách App, không cần giống từng pixel):
- (a) **Tạo tài khoản:** ô "Mã giới thiệu (nếu có)" không bắt buộc + câu nhỏ dưới ô "Bạn bè gửi mã cho bạn? Nhập để nhận quà." (sửa được ở /admin).
- (b) **Ngay sau khi đăng ký** (khách mới, có gửi mã): màn / bảng chào mừng "Chào mừng {xưng hô} {tên}" + thẻ voucher vừa nhận (viền vàng chấm, tên voucher, mô tả giảm, "Hạn … · nằm trong Ví voucher") + câu "Voucher dùng khi đặt món trên App hoặc đọc số điện thoại ở quầy." + nút "Xem Ví voucher". Lấy voucher từ cửa ĐANG CÓ `GET /voucher` (không thêm cửa): hiện voucher mới nhất của khách; không có voucher nào → chỉ lời chào + nút (không bịa). Nếu App đã có màn chào mừng sau đăng ký thì thêm khối vào đó, không làm màn thứ hai.
- (c) **Tài khoản › "Giới thiệu bạn bè":** "Mã của bạn" + mã TO (chữ lớn, giãn chữ, nền hồng nhạt theo màu demo) + nút "Chia sẻ mã" + ô giải thích "Bạn bè nhận quà khi tạo tài khoản. Bạn nhận quà khi bạn bè mua đơn đầu." (chữ chung, KHÔNG ghi số tiền — tên / mức quà ở POS) + "Đã mời: {n} người · Tháng này đã nhận quà: {k} / {N}" (từ `gioi_thieu.da_moi`, `da_thuong_thang`, `tran_thang`; thiếu số nào → bỏ phần đó).
- Câu chia sẻ: "{tên} mời bạn dùng App Tứ Quý Đường — nhập mã {ma} khi tạo tài khoản để nhận quà: https://tuquyduong.com/moi?ma={ma}" (sửa được ở /admin).
- Mọi chữ mới khai danh mục; ảnh 390 / 360 / 430 cả ba màn vào `so_anh/` (chat so ảnh lần cuối).
Làm tiếp: `/lam-viec KH-GT-1 tiep` (máy đã xong bản 1 → thêm phần (b) và làm đẹp (a), (c) theo mẫu; chạy lại kiểm).
