# KH-SUA-TONG-3 — Trang quản trị gọn: "Đi tới màn" báo màn cần đăng nhập, giờ dễ đọc, tên màn không trùng (T-05, T-07, T-10)

<!-- Chat App KH soạn 07.12.2026 07:20. **Sonnet**, việc giao diện /admin thường, KHÔNG chờ duyệt kế hoạch (chủ quán 05.12: chat duyệt thay).
     Nguồn: `viec/KH-THU-TONG-1/bao_cao_loi.md` (T-05, T-07, T-10, ảnh `so_anh/T-05.png`, `T-07.png`, `T-10.png`).
     **Chủ quán chọn 07.12 07:15 cho T-05: phương án (a)** — đánh dấu 🔒 "cần đăng nhập khách" trong danh sách "Đi tới màn" (KHÔNG làm dữ liệu khách mẫu — vẫn hoãn như QĐ 14.11).
     KHÔNG chồng tệp: KH-TB-WEB (App.jsx, api.js, manNhom.js, nd/index.js…), KH-SUA-TONG-4 (nd/*.js, HoTro, PinSheet, bam.js, CSS giỏ), KH-SUA-TONG-1 (TheoDoiDon, ThanhToan, App.jsx)
     → việc này KHÔNG sửa `src/noiDung/manNhom.js`, `src/noiDung/nd/*.js`, `src/App.jsx`, `src/duongDan.js`. Đọc CLAUDE.md §1, §6, §11 trước. -->

## Mục tiêu
Người sửa nội dung ở /admin không bị bất ngờ khi "Đi tới màn", đọc giờ như người thường, và phân biệt được các màn trùng tên.

## Nghiệm thu
- T-05 (a) Danh sách "Đi tới màn" (`src/components/CheDoSua.jsx`): mục có `dn` (màn cần đăng nhập khách — cờ đã tính sẵn mà chưa dùng) hiện dấu 🔒 + chữ ngắn "cần đăng nhập khách"
  (chữ là mục danh mục của /admin ở `src/noiDung/quanTri.js`, sửa được). Khi người sửa CHƯA đăng nhập khách mà bấm mục 🔒: vẫn đi tới (màn Đăng nhập) như nay, KHÔNG chặn. Không đổi thứ tự / số mục.
  Ca Chromium: Bật Chế độ sửa → Đi tới màn → mục "Tài khoản" có 🔒, mục "Trang chủ" không có.
- T-07 Giờ hiện kiểu máy "2026-12-09T10:38:00" ở /admin → hiện bằng `dinhDangNgay` (CLAUDE.md §6: không `new Date(chuỗi giờ POS)`), ở MỌI chỗ cùng khuôn:
  `src/pages/QuanTri.jsx` (lịch sử phiên bản, "Phiên quản trị hết hạn lúc {luc}"), `src/components/CheDoSua.jsx` ("Người khác vừa lưu … lúc {luc}"),
  `src/components/CheDoSuaBang.jsx` ("Có nháp chưa cập nhật · … · {luc}"). `grep` K4 mọi `{luc}` / giờ thô khác trong /admin.
- T-10 Tên trong "Đi tới màn" không trùng, không lộ mã thô: hai "Thanh toán" (đơn / thẻ hạng), hai "Trắc nghiệm" (giới thiệu / đang làm), "Kế hoạch và nhắc việc · theomua",
  "Văn khấn và lễ cúng · vankhan" → tên phân biệt được bằng chữ người đọc (vd "Thanh toán (thẻ hạng)", "Trắc nghiệm (đang làm)", "Kế hoạch · Theo mùa"). Chỉ sửa ở `CheDoSua.jsx`
  (cách ghép tên) + mục chữ ở `src/noiDung/quanTri.js`; KHÔNG đổi `tieuDe` của màn khách / danh mục `nd/*.js`.
- K5 — luồng hợp lệ không đổi: Chế độ sửa, bút ✎, Lưu nháp, Cập nhật toàn bộ, Lịch sử / Quay lại, Tìm chữ chạy như cũ (bài KH-ADMIN-1, KH-ADMIN-2 xanh).
- Chữ mới thuộc /admin (không phải chữ khách) → đặt ở `src/noiDung/quanTri.js` như các chữ /admin hiện có; ghi các khoá đã thêm vào `trang_thai.md`.

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHSUATONG3.js` (phần thuần `KHONG_TRINH_DUYET=1`: hàm dựng danh sách màn — tên không trùng, có cờ 🔒 đúng mục; định dạng giờ; phần Chromium 390×844 cho T-05, T-07). Đỏ trên gốc.
- K2 `viec/KH-SUA-TONG-3/dot_bien_tay.js` ≥ 1 đột biến / mục, mỗi cái ĐỎ.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT (mốc `origin/main`); ảnh trước / sau vào `viec/KH-SUA-TONG-3/so_anh/`; `bang_chung_do.txt` (SỐ CA), `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.

## Phạm vi
- viec/KH-SUA-TONG-3/**
- src/components/CheDoSua.jsx
- src/components/CheDoSuaBang.jsx
- src/pages/QuanTri.jsx
- src/noiDung/quanTri.js
- src/giaoDien/che_do_sua*.css
- src/giaoDien/quan_tri*.css
- cong_cu/thu_KHSUATONG3.js
- cong_cu/thu_KHADMIN1.js
- cong_cu/thu_KHADMIN2.js
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
- cong_cu/thu_KHADMIN1.js, cong_cu/thu_KHADMIN2.js — nếu khoá cứng tên màn trùng / chuỗi giờ thô: chỉ đổi đúng ca đó, thêm ca ĐỎ trên gốc, ghi vào `trang_thai.md`.

## Ngân sách
~60 dòng code + ~200 dòng thử. Tệp CSS không có tên như trên mà cần sửa → `## Câu hỏi` (ghi rõ tên tệp, chat duyệt khi gộp). Tệp khác ngoài Phạm vi → `## Câu hỏi`.

## Đổi cấu trúc DB
không

## Thư viện mới
không
