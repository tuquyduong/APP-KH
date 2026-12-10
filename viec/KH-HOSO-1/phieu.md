# KH-HOSO-1 — Hồ sơ: thêm Email + Giới tính (không bắt buộc) + câu ngày sinh mới — làm xong nhưng TẮT tới khi có Chính sách riêng tư bản 2

<!-- Chat App KH soạn 04.12.2026. **Sonnet**, KHÔNG chờ duyệt kế hoạch (chủ quán duyệt trang "duyệt một lần" 03.12, phiếu 4; "1a 2a"). Gộp T4 09.12.
     HOÀN TOÀN TẮT khi gộp: công tắc `hien.hoso.thongTinThem` mặc định TẮT; chủ quán bật khi Chính sách riêng tư bản 3 đã đăng (19:30 T7 12.12 — App đổi mặc định sang BẬT trong lần gộp đó) — chỉ khi đó App mới thu email / giới tính.
     Hợp đồng v32 "Ghi chú v30" (HO-SO-2): `khach.email` (chuỗi chữ thường | null), `khach.gioi_tinh` (`nu` | `nam` | `khac` | `khong_noi` | null); `PUT /toi` nhận `email?` (rỗng / null = xoá; sai → 400 `EMAIL_SAI`), `gioi_tinh?` (`null` = bỏ; sai → 400 `GIOI_TINH_SAI`); mọi kiểm chạy TRƯỚC khi ghi.
     `hoa_don` (thông tin xuất hoá đơn): POS làm sẵn nhưng ẨN — App KHÔNG làm phần này (khoá `hoa_don` không có trong `GET /toi` khi quán tắt).
     Đọc CLAUDE.md §4, §5, §8, §11; `src/pages/HoSo.jsx` (ô Ngày sinh nhập MỘT lần, KH-SINH-1), `src/api.js` (`suaHoSo`), `src/noiDung/nd/taiKhoan.js`, `src/luongDangNhap.js`. KH-SUA-2 (nhánh khác) cũng sửa `HoSo.jsx` (gỡ dòng "Mã PIN thanh toán") — chat gộp main vào nhánh này khi SUA-2 vào; máy chỉ THÊM ô, không dời / sửa dòng PIN. -->

## Vì sao
Quán muốn biết email (gửi hoá đơn / ưu đãi nếu khách muốn) và giới tính (xưng hô, gợi ý) — đều KHÔNG bắt buộc, khách tự nguyện, chỉ thu khi Chính sách riêng tư đã nói rõ.

## Quyết định + hợp đồng (chép; trái → dừng, ghi `## Câu hỏi`)
1. Hồ sơ thêm hai ô sau "Thông tin": **Email** (không bắt buộc, gợi ý "để quán gửi ưu đãi / hoá đơn nếu bạn muốn") và **Giới tính** (không bắt buộc): Nữ · Nam · Khác · Không muốn nói (4 lựa chọn, như mẫu đã duyệt). Có nút bỏ chọn → gửi `null`.
2. Lưu qua `PUT /toi` (`suaHoSo`). Lỗi `EMAIL_SAI` → hiện ngay dưới ô email (câu sửa được ở /admin; chữ POS ghi đè theo KH-CHU-MA-1 nếu có); `GIOI_TINH_SAI` không xảy ra với lựa chọn cố định nhưng vẫn có câu dự phòng. Một trường sai thì POS không ghi trường nào → App giữ nguyên ô đang gõ + báo lỗi.
3. Hai ô CHỈ hiện khi công tắc `hien.hoso.thongTinThem` BẬT (mặc định TẮT). TẮT → Hồ sơ y như hôm nay, App KHÔNG gửi `email` / `gioi_tinh` trong `PUT /toi`, không hiện chữ nào mới. Đọc `email` / `gioi_tinh` từ `GET /toi` thì vẫn đúng (không vỡ nếu có).
4. Câu ngày sinh MỚI (thay câu hiện có ở ô Ngày sinh; chủ quán chưa sửa, sửa được ở /admin): "Ngày sinh — để Tứ Quý Đường gửi bạn món quà sinh nhật dành riêng cho bạn. Ngày sinh chỉ nhập một lần và không thay đổi được sau đó, bạn vui lòng nhập thật chính xác. Khi nhận quà, quán sẽ nhờ bạn cho xem giấy tờ có ngày sinh — chỉ để quà đến đúng tay bạn." Câu này đổi NGAY khi gộp (không phụ thuộc công tắc) — nó không thu thêm dữ liệu.
5. KHÔNG hiện / thu thông tin xuất hoá đơn; không bắt nhập email / giới tính khi đăng ký; không lưu hai trường trên máy (chỉ trong POS).
6. Mọi chữ / nút mới sửa được ở /admin (CLAUDE.md §11) + `hien.hoso.thongTinThem` + gắn `manNhom.js` (nhóm `Hồ sơ` đã có).

## Nghiệm thu
- A1 Hàm thuần: kiểm email sơ bộ ở App (một dấu @, có chữ hai bên, ≤ 120 ký tự) CHỈ để gợi ý trước khi gửi — POS vẫn là bên quyết định; ô trống = xoá (`null`) khi khách đã có email và bấm Lưu với ô rỗng, có hỏi lại như ô Ngày sinh.
- A2 `HoSo.jsx`: hai ô + nút Lưu dùng chung cơ chế `dungLuu` đang có; trạng thái đang lưu / lỗi / đã lưu như các ô khác; 360 / 390 / 430 không tràn.
- A3 Công tắc TẮT: bài thử bắt `PUT /toi` KHÔNG chứa `email` / `gioi_tinh`; BẬT: chứa đúng khi khách đã sửa.
- A4 Câu ngày sinh mới đúng nguyên văn mục 4 (sửa được ở /admin, `macDinh` = câu mới).
- A5 `/admin`: khoá mới + `hien.hoso.thongTinThem` (mặc định false); nghiệm thu: mục mới tới được ở /admin qua Đi tới màn → Chữ của màn này / Tìm chữ.
- A6 `src/kiemKhop/canTuPos.js`: trường `khach.email`, `khach.gioi_tinh` của `/toi`, `PUT /toi` (`co: true`) theo v30.

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHHOSO1.js` (cả `KHONG_TRINH_DUYET=1`): POS giả v30 — lưu email + giới tính, `EMAIL_SAI` giữ ô, bỏ chọn giới tính → `null`, công tắc TẮT không gửi; Chromium 390×844. Đỏ trên gốc.
- K2 Đột biến `viec/KH-HOSO-1/dot_bien_tay.js` ≥ 5, mỗi cái ĐỎ, đối chứng XANH: công tắc mặc định BẬT · gửi `email` khi công tắc tắt · không bỏ qua trường rỗng khi Lưu một ô khác · mất ô khi lỗi · lưu email / giới tính vào `localStorage`.
- K3 `npm test`, `--day-du` (chỉ Hồ sơ đổi chữ ngày sinh; ảnh khác KHÔNG đổi khi công tắc tắt), cổng `tinh` + `chay` ĐẠT; ảnh 390×844: Hồ sơ TẮT, Hồ sơ BẬT (ảnh chụp bằng bật công tắc trong bản thử), lỗi email vào `viec/KH-HOSO-1/so_anh/`; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.
- K4 Thử tay (sau khi công tắc bật cùng Chính sách bản 3, tối T7 12.12): Hồ sơ nhập email sai → báo lỗi; nhập đúng + chọn Nữ → Lưu → tải lại vẫn còn; ở POS xem khách thấy đúng.

## Phạm vi
- viec/KH-HOSO-1/**
- src/pages/HoSo.jsx
- src/noiDung/nd/taiKhoan.js
- src/noiDung/nd/index.js
- src/noiDung/manNhom.js
- src/kiemKhop/canTuPos.js
- src/giaoDien/*.css
- cong_cu/thu_KHHOSO1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~180 dòng + ~220 dòng thử. **Phương án đơn giản nhất đã xét:** thêm hai ô vào cơ chế lưu của ô Ngày sinh; không màn mới. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG bật công tắc; không làm phần `hoa_don`; không thêm email / giới tính vào đăng ký; không lưu trên máy; không sửa dòng "Mã PIN thanh toán" (việc KH-SUA-2). Không sửa `thiet_ke/**`, `CHECKLIST_CODE.md`, `kiem_tra_truoc_khi_giao.js`, `tu_chay/**`, `public/**`, `index.html`, `src/api.js` (đã có `suaHoSo`); không sửa kho POS.
- Chỉ push `git push -u origin viec/KH-HOSO-1`. Không đụng `main`, không merge, không tạo PR.
