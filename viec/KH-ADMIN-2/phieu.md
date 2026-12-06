# KH-ADMIN-2 — Chế độ sửa: mọi mục danh mục đều TỚI ĐƯỢC (Chữ của màn theo màn đang đứng + ô Tìm chữ) + sửa hiển thị bảng "Chữ của màn này"

<!-- Chat App KH soạn 02.12.2026 20:00. **Sonnet**, KHÔNG chờ duyệt kế hoạch. Trước khai trương (hạn 04.12) — chủ quán cần nhập SĐT / email / Zalo Hỗ trợ ở /admin (Apple Support URL).
     Chủ quán 02.12 19:20 (ảnh chụp Chrome máy tính, /taikhoan/hotro, Chế độ sửa, bảng "Chữ của màn này"): (1) KHÔNG tìm thấy mục Hỗ trợ — bảng liệt kê chữ "Màn mở" / thương hiệu thay vì
     chữ Hỗ trợ; (2) hiển thị bảng xấu: giá trị mỗi dòng chữ TO (≈18px), đầu bảng (tiêu đề + nút Đóng) cuộn mất, bảng thấp. (3) Đưa vào luật: mọi phần mới phải sửa được ở /admin;
     rà soát còn sót đâu.
     Chat rà nhanh (tĩnh): nhóm "Hỗ trợ" (7 mục: ht.*) có 0 chỗ gắn bút — màn Hỗ trợ trống khi chưa có liên hệ, tiêu đề màn con (`DauManCon`) không có `data-nd` → không lối nào tới.
     Các nhóm khác đều có ≥ 1 bút nhưng "Chữ của màn này" chỉ lấy nhóm của BÚT ĐANG THẤY (sai khi bút của khung / màn mở lọt vào, thiếu khi mục đang ẩn).
     Đọc CLAUDE.md §11; `src/components/CheDoSua.jsx` (`moChuMan`, `quetBut`, `dsManDi`, `Tam`), `src/giaoDien/che_do_sua.css`, `src/duongDan.js` (`DS_MAN`), `src/noiDung/nd/index.js`
     (`DANH_MUC` — trường `man`), `src/noiDung/quanTri.js`, `cong_cu/thu_KHADMIN1.js`. Song song: KH-IOS-WEB-2 (duongDan.js, HoTro.jsx, TaiKhoan.jsx, App.jsx), KH-NAP-2 (Menu.jsx),
     KH-IOS-WEB-1 (QuanTri.jsx, App.jsx), KH-MUA-4 — Phạm vi dưới KHÔNG chứa tệp của các việc đó. -->

## Vì sao
Chủ quán không nhập được số điện thoại / email / Zalo Hỗ trợ: mục có trong danh mục nhưng không có đường tới ở Chế độ sửa. Luật §11 đòi "thêm gì cũng phải sửa được ở /admin" — phải
có cách chắc chắn mọi mục (kể cả mục đang ẩn vì trống) đều tìm được, và bài thử canh để việc sau không lọt nữa.

## Nghiệm thu

### A. "Chữ của màn này" theo MÀN đang đứng
- A1 Tệp MỚI `src/noiDung/manNhom.js`: bảng `trang` (tên tuyến trong `DS_MAN` của `duongDan.js`) → mảng nhóm `man` của danh mục mà màn đó dùng (vd `hotro` → `['Hỗ trợ']`,
  `taikhoan` → `['Tài khoản', 'Hỗ trợ', 'Khung chung']`…) + `NHOM_MOI_MAN` = nhóm hiện ở mọi màn (vd `Khung chung`, thương hiệu / màn mở). Viết tay một lần, đủ MỌI tuyến `DS_MAN` hôm nay;
  hàm thuần `nhomCuaTrang(trang)`.
- A2 `moChuMan` dùng `nhomCuaTrang(<tuyến đang đứng>)` HỢP với nhóm của bút đang thấy (giữ hành vi cũ khi bảng thiếu) — nhóm của màn đang đứng xếp TRƯỚC, nhóm "mọi màn" xếp CUỐI.
  Màn Hỗ trợ (kể cả khi trống) → thấy đủ 7 mục `ht.*` (gồm "số điện thoại quán", "số Zalo", "email").
- A3 Ô **"Tìm chữ"** ở đầu bảng "Chữ của màn này": gõ → lọc trong TOÀN BỘ `DANH_MUC` (không chỉ màn này) theo tên mục, tên nhóm, khoá và giá trị đang chạy (không phân biệt dấu / hoa
  thường; ≥ 2 ký tự); kết quả ghi tên nhóm nhỏ dưới tên mục; chạm → bảng sửa như hôm nay. Ô trống → danh sách theo màn (A2). Chữ ô tìm + "Không thấy chữ nào" vào `src/noiDung/quanTri.js`.

### B. Hiển thị bảng (`#sheetCms`)
- B1 Đầu bảng (tiêu đề + nút Đóng + ô Tìm) ĐỨNG YÊN khi cuộn (sticky, nền như bảng), danh sách cuộn bên dưới; bảng "Chữ của màn này" và "Đi tới màn" cao tới ~85% khung (bảng sửa một mục
  giữ như cũ).
- B2 Dòng danh sách `.cs-todo`: giá trị đang chạy CHỮ NHỎ (11,5px như thiết kế) — lỗi hôm nay: quy tắc `.cs-todo span{font-size:18px}` (dành cho mũi tên ›) đè lên `<span>` giá trị nằm trong
  `<small>` → chỉ áp cỡ 18px cho mũi tên (vd `.cs-todo > span`). Giá trị dài cắt MỘT dòng có "…".
- B3 Vừa khít 360 / 768 / 1280 (khung `.phone` trên máy tính), không tràn ngang.

### C. Canh để không sót về sau (luật §11 — chat thêm dòng vào CLAUDE.md ở commit mở việc)
- C1 Bài MỚI `cong_cu/thu_KHADMIN2.js` (chạy cả `KHONG_TRINH_DUYET=1`): (a) MỌI nhóm `man` trong `DANH_MUC` có trong `manNhom.js` (ở ≥ 1 tuyến hoặc `NHOM_MOI_MAN`) — nhóm mới chưa
  gắn → ĐỎ, nêu tên nhóm; (b) mọi tuyến `DS_MAN` có dòng trong `manNhom.js` — tuyến mới chưa gắn → ĐỎ; (c) mọi nhóm trong `manNhom.js` có thật trong danh mục (không gõ sai);
  (d) hàm tìm: "dien thoai" ra `ht.dienThoai`, "zalo" ra `ht.zalo`, khoá đúng tên ra đúng mục, chuỗi lạ → rỗng. Chromium (`/admin` vé giả như `thu_KHADMIN1`): bật sửa → Đi tới màn
  "Hỗ trợ" khi ht.* TRỐNG → "Chữ của màn này" có đủ 7 mục Hỗ trợ, đứng đầu; sửa "số điện thoại quán" → Lưu nháp → màn Hỗ trợ hiện hàng Gọi quán; ô Tìm "email" ở màn Trang chủ ra
  `ht.email`; cuộn danh sách dài → đầu bảng vẫn thấy; cỡ chữ giá trị ≤ 12px; 360 không tràn ngang. Đỏ trên gốc.
- C2 Đột biến tay `viec/KH-ADMIN-2/dot_bien_tay.js` ≥ 5, mỗi cái ĐỎ: bỏ nhóm "Hỗ trợ" khỏi `manNhom.js` · bỏ một tuyến · tìm phân biệt dấu · `moChuMan` chỉ theo bút (cách cũ) ·
  trả lại quy tắc `.cs-todo span` 18px.
- C3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT; ảnh bảng "Chữ của màn này" ở Hỗ trợ (360 + 1280) + ô Tìm có kết quả vào `viec/KH-ADMIN-2/so_anh/`; `trang_thai.md` + `HEAD ĐÃ KIỂM`.
- C4 Bài cũ chỉ đổi PHẦN TRÌNH DUYỆT (vd `thu_KHADMIN1` đếm số dòng "Chữ của màn này") → máy ghi `## Câu hỏi` xin chủ quán thêm `## Bài thử cũ sửa`.
- C5 Rà soát (ghi vào `trang_thai.md` mục "Rà soát §11"): chạy `thu_KHADMIN2` (a)–(c) trên main + liệt kê mọi nhóm / tuyến phải gắn tay; liệt kê mục danh mục KHÔNG được dùng ở đâu trong
  `src/` (khoá chết) và chữ cho khách còn viết thẳng (K10 — `no_chu_cung.txt`, 5 tệp nợ nhiều nhất). KHÔNG sửa các chỗ đó ở việc này — chỉ ghi để chat mở việc sau.

## Phạm vi
- viec/KH-ADMIN-2/**
- src/noiDung/manNhom.js
- src/components/CheDoSua.jsx
- src/giaoDien/che_do_sua.css
- src/noiDung/quanTri.js
- cong_cu/thu_KHADMIN2.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
- cong_cu/thu_KHADMIN1.js — ca D5 (phần trình duyệt): "Chữ của màn này" từ "BẰNG đúng tập nhóm của bút đang thấy" thành "CHỨA mọi mục nhóm của bút (có thể nhiều hơn: thêm nhóm của màn đang đứng)" — theo A2 phiếu này; số ca không đổi (chủ quán duyệt Câu hỏi 1, 04.12)

## Ngân sách
~120 dòng app (bảng nhóm ~60, tìm ~30, CSS ~15) + ~250 dòng thử. **Phương án đơn giản nhất đã xét:** một bảng tuyến → nhóm viết tay + một ô tìm trên danh mục có sẵn (không gắn bút cho
từng mục ẩn, không sửa từng màn). Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa: `src/duongDan.js` (đọc `DS_MAN`, không đổi — KH-IOS-WEB-2 thêm tuyến; tuyến mới sẽ được bài C1 (b) đòi gắn ở việc đó), `src/pages/**`, `src/App.jsx`, `src/components/Man.jsx`,
  `src/noiDung/nd/**` (không đổi danh mục), `src/noiDung/khoNoiDung.js`, `thiet_ke/**`, `kiem_tra_truoc_khi_giao.js`, `CHECKLIST_CODE.md`, `tu_chay/**`, `public/**`.
- Chỉ push `git push -u origin viec/KH-ADMIN-2`. Không đụng `main`, không merge, không tạo PR.
