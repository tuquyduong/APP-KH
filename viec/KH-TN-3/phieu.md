# KH-TN-3 — Gợi ý món cho khách dưới 80 % / chưa làm trắc nghiệm + khối "Gợi ý hôm nay" ở Trang chủ

<!-- Chat App KH soạn 07.12.2026 10:40. **Sonnet**, việc giao diện thường, KHÔNG chờ duyệt kế hoạch (chủ quán 05.12: chat duyệt thay).
     Chủ quán chọn 07.12 10:35 (sau khi chat tư vấn): (1) khách chọn "Dưới 80 %" hoặc bỏ qua câu % ở màn kết quả → "hiển thị các món bán chạy, món khuyến mãi nhiều,
     các món nổi bật hoặc món chúng ta muốn"; (2) Trang chủ có khối "Gợi ý hôm nay" CHUNG mọi khách (đề xuất của chat).
     Không đổi luật 80 % (KH-TN-1) và gợi ý theo thể (KH-TN-2) cho khách Trên 80 %. Không gửi gì về POS, không cửa mới (hợp đồng vẫn v39).
     Không có việc nào khác đang chạy lúc soạn. Đọc CLAUDE.md §5, §8 (kết quả trắc nghiệm chỉ trên máy, chỉ hiện khi đã đăng nhập), §10, §11. -->

## Mục tiêu
Khách nào mở App cũng có gợi ý món để chọn; khách dưới 80 % / chưa làm trắc nghiệm không gặp màn "trống", nhưng không bị gợi ý "theo thể" khi kết quả chưa chắc.

## Nghiệm thu
- A1 **Danh sách "Món quán giới thiệu"** — mục danh mục MỚI ở /admin (nhóm D §11), loại `danhsach` mã món POS theo thứ tự (cùng khuôn `home.banChay` ở `src/noiDung/nd/trangChu.js`),
  khoá đề nghị `goiY.mon`, mặc định rỗng. Mã không có trong menu → bỏ; món hết hàng → theo luật chung (thẻ mờ "Đã bán hết").
- A2 **Màn kết quả trắc nghiệm, khách "Dưới 80 %" hoặc chưa trả lời câu %** (`hienGoiYTheChat` false — `src/tracNghiemLuu.js`): thay chỗ trống bằng khối "Món quán gợi ý cho bạn" gồm, theo thứ tự,
  "Quán giới thiệu" (A1) · "Bán chạy nhất" (`home.banChay`, `dsBanChay`) · "Ưu đãi nhiều nhất" (`uuDaiNhieuNhat` — món đang Giờ vàng bỏ như Trang chủ, luật D5). Phần nào trống → ẩn phần đó;
  cả ba trống → ẩn khối. Dùng lại thẻ `MonO` + khuôn đoạn / nút chọn của Trang chủ (`home.seg.*`) — KHÔNG chữ "theo thể chất", KHÔNG "Nên chọn / hạn chế". Khách Trên 80 %: màn như cũ.
  Khi khách đổi "Dưới 80 %" ↔ "Trên 80 %" (nút Đổi) khối đổi theo ngay.
- A3 **Trang chủ — khối "Gợi ý hôm nay"** (mới, mọi khách, kể cả chưa đăng nhập), đặt sau hàng ô Giờ vàng / Trắc nghiệm, trước "Chăm sóc theo nhu cầu":
  - đã đăng nhập + có kết quả lưu + `phuHop === 'tren80'` → tiêu đề "Hợp với thể {the} của bạn" (tên thể từ `THE_CHAT`), món = `goiYMon(...).mon` (cùng nguồn màn kết quả), tối đa 4 thẻ + "Xem kết quả ›" mở màn kết quả;
  - còn lại (chưa đăng nhập, chưa làm, dưới 80 %, chưa trả lời) → tiêu đề "Quán gợi ý hôm nay", món = danh sách A1, tối đa 4 thẻ; danh sách A1 trống → ẨN khối (Trang chủ vẫn có "Bán chạy | Ưu đãi" bên dưới).
  - Kết quả trắc nghiệm chỉ đọc khi đã đăng nhập (§8 — dùng `klLuu` App truyền vào, không đọc localStorage thẳng). Khối có mục `hien.home.goiY` để ẩn / hiện ở /admin.
  - Dòng chú thích "chỉ mang tính gợi ý…" (`home.disc`) hiện dưới khối khi khối hiện (dùng lại mục có sẵn, không chép chữ).
- A4 Mọi chữ mới (tiêu đề khối, tên phần, "Xem kết quả ›" nếu chưa có) là mục danh mục sửa được ở /admin + `data-nd`; khoá mới tới được ở /admin (Trang chủ / Trắc nghiệm — `src/noiDung/manNhom.js`
  nếu cần nhóm mới). Ghi các khoá đã thêm vào `trang_thai.md`.
- A5 So ảnh 360 / 390 / 430 × 844: Trang chủ (vãng lai có A1, vãng lai A1 rỗng, đã làm Trên 80 %), màn kết quả Dưới 80 % — khuôn thẻ / khoảng cách lấy từ demo (khối `homeFeatured`, `prod-card`),
  K9 không màu mới. Khối mới là KHÁC demo vì chủ quán chọn 07.12 — ghi `doi_chieu_demo.md`.
- K5 — luồng hợp lệ không đổi: kết quả Trên 80 % (gợi ý theo thể), Bán chạy | Ưu đãi, Nhu cầu, Giờ vàng, lưu / xoá trắc nghiệm (bài KHTN1, KHTN2, KHND2, KHND3a, KHUI5* xanh).

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHTN3.js` (phần thuần `KHONG_TRINH_DUYET=1`: hàm chọn món của khối theo các trường hợp A2 / A3, mục danh mục có thật; phần Chromium 390×844: các trường hợp A2, A3,
  ẩn khối khi trống, `hien.home.goiY` tắt). Đỏ trên gốc.
- K2 `viec/KH-TN-3/dot_bien_tay.js` ≥ 1 đột biến / mục A1–A3, mỗi cái ĐỎ (vd: hiện gợi ý theo thể cho Dưới 80 %; đọc kết quả khi chưa đăng nhập; không ẩn khi trống).
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT (mốc `origin/main`); ảnh vào `viec/KH-TN-3/so_anh/`; `bang_chung_do.txt` (SỐ CA), `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.

## Phạm vi
- viec/KH-TN-3/**
- src/pages/TrangChu.jsx
- src/pages/TracNghiemKetQua.jsx
- src/components/KhoiGoiYMon.jsx
- src/monPos.js
- src/tracNghiemLuu.js
- src/noiDung/nd/trangChu.js
- src/noiDung/nd/tienIch.js
- src/noiDung/nd/taiKhoan.js
- src/noiDung/manNhom.js
- src/giaoDien/goi_y.css
- cong_cu/thu_KHTN3.js
- cong_cu/thu_KHTN1.js
- cong_cu/thu_KHTN2.js
- cong_cu/thu_KHND3a.js
- cong_cu/thu_KHADMIN2.js
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
- cong_cu/thu_KHTN1.js — nếu khoá cứng "Dưới 80 % thì màn không có khối món": đổi đúng ca đó, thêm ca ĐỎ trên gốc.
- cong_cu/thu_KHTN2.js — nếu khoá cứng như trên.
- cong_cu/thu_KHND3a.js — nếu khoá cứng thứ tự / số khối Trang chủ.
- cong_cu/thu_KHADMIN2.js — nếu cần thêm nhóm / tuyến mới.

## Ngân sách
~150 dòng code + ~350 dòng thử. Tệp khác cần sửa → `## Câu hỏi`. **Phương án đơn giản nhất:** một component `KhoiGoiYMon` dùng ở cả hai màn, chọn món bằng hàm thuần ở `monPos.js`.

## Đổi cấu trúc DB
không

## Thư viện mới
không
