# KH-GD-1 — Sửa giao diện: thẻ mời Trang chủ, ô bị khoá, thẻ hội viên ở Menu, chữ hạng khắc chìm, nhập lại mật khẩu, cỡ chữ ô nhập

<!-- Chat App KH soạn 01.12.2026. **Sonnet**, KHÔNG chờ duyệt kế hoạch (thiết kế chủ quán đã duyệt). Hạn 03.12 (khai trương T7 05.12). Không đụng tiền.
     Mở trên main sau `xong_MK1_MUA2.py` (sổ v73) + commit sổ v74 của chat: thêm vào `kiem_tra_truoc_khi_giao.js` các màu ĐÃ DUYỆT của chữ khắc chìm (DUYET_NGOAI_DEMO,
     CHỈ cho tệp `src/giaoDien/chu_hang.css`). Máy KHÔNG sửa `kiem_tra_truoc_khi_giao.js`.
     THIẾT KẾ ĐÃ DUYỆT (chủ quán 01.12): trang https://claude.ai/artifact/Fz1UarCXqv2NnoAXnSSzk8 "Giao diện: 1a 2a 3a 4a 5a" + trang https://claude.ai/artifact/QMiec8JkQhP4L7FsPbUGnp
     "Vàng chìm · Kim Cương chìm". Ảnh: `viec/KH-GD-1/anh/` (hien_* = hiện tại, de_* = đề xuất đã duyệt; chụp App thật main 9e085cc + POS giả, CSS tiêm).
     CSS mẫu chữ khắc chìm: `viec/KH-GD-1/mau_chu_hang.css` (chép NGUYÊN thành `src/giaoDien/chu_hang.css` — màu đã duyệt đúng từng giá trị).
     Đọc CLAUDE.md §4, §5, §9, §11; `src/components/TheHoiVien.jsx`, `src/components/TheMoi.jsx`, `src/components/KhoaTienIch.jsx`, `src/pages/DangNhap.jsx` (bước 'tao'),
     `src/pages/MatKhauPin.jsx` (đổi mật khẩu), `src/pages/Menu.jsx` (nhóm Thẻ thành viên). -->

## Vì sao
Chủ quán thấy trên điện thoại 01.12: thẻ mời ở Trang chủ chữ một chữ một dòng; ô Kế hoạch bị khoá lộ chữ mờ chồng lên nhãn; thẻ ở Menu chữ "Thẻ Vàng — từ 100.000đ" to,
mảnh, xuống dòng lung tung (khuôn `pc-mini` cũ, `.tier` không có kiểu); muốn chữ tên hạng đúng chất liệu (vàng / kim cương) và khắc vào thẻ; tạo mật khẩu chỉ một ô dễ gõ nhầm;
ô nhập chữ 13,5px làm iPhone tự phóng to màn khi chạm.

## Quyết định chủ quán (01.12)
- **1a** Thẻ mời (chưa đăng nhập) ở Trang chủ: xếp DỌC — tên, lời mời, nút "Đăng nhập" rộng hết thẻ (ảnh `de_trang_chu.webp`, ô trái).
- **2a** Ô bị khoá (`KhoaTienIch`, hôm nay chỉ ô Kế hoạch): nội dung phía sau NHOÈ hẳn, nhãn "Đăng nhập để mở khoá chức năng" nằm ở ĐÁY ô (ảnh `de_trang_chu.webp`, ô phải).
- **3a** Menu › Thẻ thành viên: MỘT cột, mỗi hạng bán được là MỘT thẻ LỚN dùng chung `TheHoiVienChung` (thẻ KH-THE-3: đúng màu hạng, tên hạng to, `−X%` góc phải);
  dòng dưới thẻ: trái nhãn nhỏ "Giá thẻ" + "Từ 100.000đ / tháng", phải "Xem chi tiết ›"; chạm thẻ → màn Hạng thành viên của hạng đó (như hôm nay). Bỏ kiểu "Thẻ Vàng — từ …".
- **Vàng chìm · Kim Cương chìm** Chữ tên hạng trên thẻ Vàng và Kim Cương KHẮC CHÌM vào mặt thẻ (mặt chữ cùng chất thẻ, tối mép trên + sáng mép dưới, vệt sáng lướt chậm;
  tắt chuyển động khi "giảm chuyển động") — áp cho `TheHoiVienChung` Ở MỌI NƠI (Menu, Ưu đãi, Chào mừng, Hạng thành viên). Thẻ hồng (hạng khác) giữ nguyên.
- **4a** Thêm ô "Nhập lại mật khẩu" ở Tạo mật khẩu (Đăng nhập bước 'tao') VÀ Đổi mật khẩu (Tài khoản › Mật khẩu & mã PIN).
- **5a** Cỡ chữ MỌI ô nhập trong App (input / textarea / select) = 16px; nhãn ô `.pf-row label` 13px; dòng nhắc dưới ô `.pf-row small` 12px. Phông giữ Inter.

## Nghiệm thu

### A. Thẻ mời + ô khoá (Trang chủ, 1a 2a — CHỈ CSS, `src/giaoDien/giaoDien.css`)
- A1 `.the-moi`: `.card-bottom` xếp dọc (`flex-direction:column; align-items:stretch; gap:10px`); `.phu` hết bề ngang, 12px, line-height 1.45; `.nut` rộng 100%, chữ giữa,
  vẫn ≥ 44px cao; `.brand` 12.5px, `text-wrap:balance` (ngắt "Thành viên / Tứ Quý Đường"). Ở 360 · 390 · 430: lời mời ≤ 3 dòng, không chữ nào đứng một mình một dòng
  (đo: chiều rộng hộp `.phu` ≥ 80% bề ngang trong của thẻ), thẻ không cao hơn ô Kế hoạch quá 40px.
- A2 `.khoa-tien-ich .khoa-ben-trong`: `opacity:.45; filter:blur(2.5px)`; `.khoa-nhan` nằm ĐÁY ô (`top:auto; bottom:12px; transform:translateX(-50%)`), padding 7px 12px,
  11.5px. Chạm cả ô vẫn mở đăng nhập (như hôm nay). Không đổi `KhoaTienIch.jsx`.

### B. Thẻ hội viên ở Menu (3a)
- B1 `TheHoiVienChung` thêm cách dùng "thẻ bán" — prop `ban={{ gia, donVi, mo }}` (tên tuỳ máy, gọn): dòng chân trái `<small>` "Giá thẻ" + `<b>` "Từ {gia}{donVi}", phải
  `<b>` "Xem chi tiết ›"; cả thẻ là NÚT (role="button", tabIndex 0, Enter / Space mở, aria-label đọc "Thẻ <hạng>, giảm X%, từ <giá> / tháng, xem chi tiết"). Không `ban` → y như hôm nay
  (role="img", khách + hạn). Giá + đơn vị lấy từ hàm có sẵn (`giaRe` / dòng 70 `giaHang.js` → `tier.cmp.moiThang` / `tier.cmp.moiNThang`) — KHÔNG tính mới.
- B2 `Menu.jsx` nhóm Thẻ thành viên: một cột (`grid` 1 cột, gap 14px), mỗi `hangBanDuoc` một `TheHoiVienChung co="lon" ban=…`; bỏ `TheHoiVien` (thẻ `pc-mini`) nếu không còn ai dùng
  (xoá component + CSS thừa; Trang chủ thẻ của khách đang đăng nhập KHÔNG dùng `TheHoiVien` — kiểm). Ảnh `de_menu_the.webp` (thẻ hồng trong ảnh chỉ là hạng thử).
- B3 Chữ mới vào danh mục (`src/noiDung/nd/menu.js`): "Giá thẻ", "Từ {gia}" (hoặc dùng lại khoá đang có nếu cùng nghĩa), "Xem chi tiết ›". Khoá cũ `menu.the.tu` hết chỗ dùng →
  gỡ khỏi danh mục (nội dung đã lưu ở kho cho khoá đó bị bỏ qua — ghi vào `trang_thai.md`).

### C. Chữ tên hạng khắc chìm (Vàng chìm · Kim Cương chìm)
- C1 Chép NGUYÊN `viec/KH-GD-1/mau_chu_hang.css` thành `src/giaoDien/chu_hang.css`, nhập trong `TheHoiVien.jsx` NGAY SAU `the_hoi_vien.css` (để đè đúng). Không thêm màu nào khác
  vào tệp này; không sửa `the_hoi_vien.css` (bài `thu_KHTHE3` A1 giữ 0 màu ngoài demo). Màu của tệp mới đã được chủ quán duyệt trong `DUYET_NGOAI_DEMO` (K9 xanh).
- C2 Thẻ hồng (hạng khác), thẻ nhỏ (`co="nho"` / `"vua"`) không đổi. `prefers-reduced-motion: reduce` → chữ đứng yên (vẫn khắc chìm).
- C3 Ảnh đối chiếu `de_vang.webp`, `de_kc.webp` (một khung hình đứng yên; chữ có vệt sáng lướt nên ảnh chụp lúc khác sẽ sáng khác chỗ).

### D. Nhập lại mật khẩu (4a — `DangNhap.jsx` bước 'tao' + `MatKhauPin.jsx` khối đổi mật khẩu)
- D1 Hàm thuần MỘT chỗ (vd `soMatKhau(mk, lai)` ở `src/luongDangNhap.js` hoặc tệp nhỏ mới): `'trong'` khi ô 2 rỗng; `'khop'` khi bằng nhau và ô 1 khác rỗng; `'sai'` khi khác nhau VÀ
  (độ dài ô 2 ≥ độ dài ô 1, HOẶC ô 2 đã rời tiêu điểm) — không báo đỏ khi khách mới gõ dở.
- D2 Màn: dưới ô "Mật khẩu" (giữ dòng luật) thêm `pf-row` "Nhập lại mật khẩu" (`OMatKhau` thứ hai, `autocomplete="new-password"`, id riêng, nút Hiện riêng); dưới ô 2:
  `'sai'` → chữ `--pink-dark`, biểu tượng cảnh báo của App + "Hai mật khẩu chưa giống nhau"; `'khop'` → chữ `--mint-dark`, biểu tượng ✓ của App + "Đã khớp" (ảnh `de_mk_sai.webp`,
  `de_mk_khop.webp`). Nút Lưu chỉ bấm được khi `'khop'` (cộng điều kiện cũ). Enter ở ô 1 → chuyển xuống ô 2; Enter ở ô 2 khi khớp → lưu.
- D3 Gửi POS y như hôm nay (CHỈ mật khẩu một lần, `PUT /toi/mat-khau`); không gửi ô 2, không lưu ô 2 ở đâu. Đổi mật khẩu: ô "Mật khẩu hiện tại" giữ nguyên, ô nhập lại ngay dưới
  "Mật khẩu mới". Back / rời màn xoá cả hai ô (như ô 1 hôm nay). Chế độ sửa (/admin) như hôm nay.
- D4 Chữ mới vào danh mục (`src/noiDung/nd/taiKhoan.js`): nhãn "Nhập lại mật khẩu" (dùng cho cả hai màn hoặc hai khoá — máy chọn, ghi lý do), "Hai mật khẩu chưa giống nhau",
  "Đã khớp". iPhone gợi ý "mật khẩu mạnh" tự điền cả hai ô → `'khop'` ngay.

### E. Cỡ chữ ô nhập (5a)
- E1 MỘT quy tắc chung ở `src/giaoDien/giaoDien.css` (sau các tệp demo) cho mọi `input` (trừ checkbox / radio / range / ẩn), `textarea`, `select` của App: `font-size:16px`
  (khung `.mk-an` ẩn không tính). Gỡ / sửa các chỗ đặt cỡ < 16px riêng nếu chúng thắng quy tắc chung (đã thấy: `demo_1.css` .search-box / .promo-box / .sheet / .pf-card,
  `bang_ngay.css`, `tien_ich.css` .vk-ii, `che_do_sua.css` .cs-feat) — sửa ở `giaoDien.css` bằng bộ chọn đủ mạnh, KHÔNG sửa `demo_1.css` nếu tránh được.
  `.car-km input` (đã 15px, rộng 92px) → 16px, nới rộng nếu số bị cắt.
- E2 `.pf-row label` 13px, `.pf-row small` 12px (line-height 1.45). Không đổi phông (Inter), không đổi màu.
- E3 Kiểm bằng Chromium: mọi ô nhập nhìn thấy ở các màn có ô (Đăng nhập, Tạo / Đổi mật khẩu, Hồ sơ, Menu tìm món, Giỏ mã giảm + ghi chú, Trang món ghi chú, Giao tận nơi,
  Kế hoạch / bảng ngày, Tiện ích Văn khấn / Xe cộ / Uống thuốc / Người thân, /admin) có `getComputedStyle(...).fontSize` ≥ 16px. Bố cục không vỡ ở 360 (không thanh cuộn ngang).

### F. Kiểm
- F1 Bài MỚI `cong_cu/thu_KHGD1.js` (chạy cả `KHONG_TRINH_DUYET=1`; khuôn `thu_KHTOPPING1.js`, POS giả): ca thuần `soMatKhau` (trong / khớp / sai khi đủ dài / không sai khi gõ dở /
  sai sau rời ô); ca thuần đọc CSS (`.the-moi .card-bottom` cột; `.khoa-nhan` bottom; `chu_hang.css` được nhập sau `the_hoi_vien.css`; quy tắc 16px chung có trong `giaoDien.css`);
  Chromium 360 · 390 · 430: A1 (đo bề ngang `.phu`), A2 (nhãn ở nửa dưới ô), B (Menu: 1 cột, thẻ `.thv.vang` có "Giá thẻ" + "Xem chi tiết", chạm → màn hạng; bàn phím Enter),
  C (thẻ Vàng / Kim Cương: chữ `color: transparent` + `background-clip:text`; thẻ hồng không đổi; giảm chuyển động → không animation), D (hai ô, sai / khớp, nút khoá / mở, thân
  `PUT /toi/mat-khau` chỉ có mật khẩu một lần — cả Tạo lẫn Đổi), E3. Đỏ trên gốc.
- F2 Bài CŨ đổi có chủ đích (vd bài đọc thẻ `pc-mini` ở Menu, bài đăng nhập bấm Lưu ngay sau một ô, ca đo cỡ chữ) → sửa thẳng đúng ca, ghi rõ trong `trang_thai.md`.
  **Sửa 01.12 (chủ quán trả lời câu hỏi A11 của máy, chọn 1):** bài cũ chỉ đổi PHẦN TRÌNH DUYỆT (bản gốc vẫn XANH trên code PR khi `KHONG_TRINH_DUYET=1` — chat đã chạy
  thử 7 bài: đều xanh) → ghi ở `## Bài thử cũ sửa` dưới. Bài cũ đổi ca thuần (đỏ trên gốc) thì KHÔNG ghi ở đó. KHÔNG thêm ca chỉ để cổng đổi màu.
- F3 Đột biến tay (`viec/KH-GD-1/dot_bien_tay.js`) ≥ 6, mỗi cái ĐỎ: báo sai khi gõ dở · nút Lưu mở khi chưa khớp · gửi ô 2 lên POS · thẻ Menu mất `role="button"` ·
  `chu_hang.css` nhập TRƯỚC `the_hoi_vien.css` · bỏ quy tắc 16px · nhãn khoá về giữa ô.
- F4 Ảnh 390 trước / sau → `viec/KH-GD-1/so_anh/` (Trang chủ chưa đăng nhập, Menu Thẻ thành viên, Ưu đãi có thẻ Vàng, Tạo mật khẩu sai / khớp, Đổi mật khẩu) đặt cạnh ảnh `anh/de_*`.
  Soát cuối so ảnh `LUU_ANH_DIR` gốc ↔ nhánh: chỉ đổi ở các màn trên + cỡ chữ ô nhập (màn khác không đổi).
- F5 `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`) ĐẠT; K9 / K10 không tăng; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>` (đầu dòng) TRƯỚC `/ra-soat`.
- F6 Chủ quán thử tay sau gộp (iPhone): Trang chủ chưa đăng nhập; Menu › Thẻ thành viên; chạm ô nhập không bị phóng to màn; tạo mật khẩu gõ sai ô 2 → chữ đỏ, gõ đúng → "Đã khớp".

## Bài thử cũ sửa
<!-- Chủ quán thêm 01.12 (câu hỏi A11 của máy, chọn 1). Cổng chạy BẢN GỐC từng bài trên code PR và đòi XANH. -->
- cong_cu/thu_KHDOI1.js — Tạo mật khẩu thêm ô "Nhập lại mật khẩu" (D2), nút Lưu chỉ mở khi khớp → bước đăng nhập của bài điền thêm `#mat-khau-lai`; chỉ phần trình duyệt đổi
- cong_cu/thu_KHLUU1.js — như trên — bước tạo mật khẩu điền thêm `#mat-khau-lai`; chỉ phần trình duyệt đổi
- cong_cu/thu_KHMK1.js — như trên — 3 ca tạo mật khẩu (ngắn, trùng số điện thoại, đúng) điền thêm ô nhập lại cùng giá trị; chỉ phần trình duyệt đổi
- cong_cu/thu_KHNHANH1.js — như trên — bước tạo mật khẩu điền thêm `#mat-khau-lai`; chỉ phần trình duyệt đổi
- cong_cu/thu_KHTHE1.js — Menu › Thẻ thành viên đổi sang thẻ lớn `.thv` "Từ X / tháng" (B2) → ca E1 tìm chữ / thẻ mới thay "Thẻ Vàng — từ"; chỉ phần trình duyệt đổi
- cong_cu/thu_KHUI3b.js — như thu_KHDOI1 — 2 bước tạo mật khẩu điền thêm `#mat-khau-lai`; chỉ phần trình duyệt đổi
- cong_cu/thu_KHUI3d.js — như trên — bước tạo mật khẩu điền thêm `#mat-khau-lai`; chỉ phần trình duyệt đổi

## Phạm vi
- viec/KH-GD-1/**
- src/giaoDien/giaoDien.css
- src/giaoDien/chu_hang.css
- src/giaoDien/mat_khau.css
- src/giaoDien/demo_1.css
- src/components/TheHoiVien.jsx
- src/pages/Menu.jsx
- src/pages/DangNhap.jsx
- src/pages/MatKhauPin.jsx
- src/luongDangNhap.js
- src/giaHang.js
- src/noiDung/nd/menu.js
- src/noiDung/nd/taiKhoan.js
- src/noiDung/nd/theHang.js
- src/main.jsx
- cong_cu/thu_KHGD1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~120 dòng app (TheHoiVienChung `ban` ~25, Menu ~10, hai ô mật khẩu + hàm ~45, CSS ~40) + ~300 dòng thử.
**Phương án đơn giản nhất đã xét:** thẻ mời / ô khoá / cỡ chữ chỉ CSS; thẻ Menu dùng lại `TheHoiVienChung` (không làm thẻ mới); chữ khắc chìm là MỘT tệp CSS chép nguyên;
nhập lại mật khẩu là một hàm thuần + một ô `OMatKhau` có sẵn. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `src/api.js`, `src/datDon.js`, `src/giaoDien/the_hoi_vien.css`, `src/components/KhoaTienIch.jsx`, `src/components/TheMoi.jsx` (chỉ CSS), `public/**`, `thiet_ke/**`,
  `tu_chay/`, `.claude/`, `.github/`, `cong_cu/ha_no_chu.js`, `kiem_tra_truoc_khi_giao.js`, `TIEN_DO_APPKH.json`, `LUAT_XAY_APP.md`, `CLAUDE.md`. Không thêm màu ngoài bảng demo
  trừ đúng các màu của `mau_chu_hang.css` ở `src/giaoDien/chu_hang.css` (K9).
- KHÔNG làm: địa chỉ giao (KH-MUA-3), Face ID / passkey (KH-MK-2), KH-SUA-2, đổi phông, đổi màu thẻ, đổi chữ khách / hạn trên thẻ ở Ưu đãi / Chào mừng.
- KHÔNG gửi ô "Nhập lại mật khẩu" lên POS, không lưu mật khẩu ở đâu.
- Chỉ push `git push -u origin viec/KH-GD-1`. Không đụng `main`, không merge, không tạo PR.
