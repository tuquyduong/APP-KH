# KH-TN-1 — Trắc nghiệm thể trạng: hỏi "kết quả phù hợp với bạn bao nhiêu %?" → trên 80% mới hiện "Gợi ý theo thể chất" (KHÔNG gửi gì về quán)

<!-- Chat App KH soạn 04.12.2026. **Sonnet**, KHÔNG chờ duyệt kế hoạch (chủ quán duyệt 03.12 15:57, phiếu 3; chốt thêm 16:40: KHÔNG gửi kết quả về quán, kể cả ẩn danh).
     Thay hẳn nội dung cũ của KH-TN-1 trong sổ ("gửi kết quả rút gọn về POS khi khách đồng ý") — HUỶ: không màn hỏi gửi, không cửa POS, không đổi Chính sách riêng tư → bật được ngay 10.12.
     Gộp T4 09.12 (hoặc sớm hơn nếu máy xong). Đọc CLAUDE.md §4, §8 (dữ liệu trên máy), §11; `src/pages/TracNghiemKetQua.jsx`, `src/tracNghiem.js` (`goiYMon`), `src/tracNghiemLuu.js`,
     `src/pages/Menu.jsx` + chỗ Menu đang dùng thể chất của khách (grep `klLuu` / `goiYMon` / `theChat`), `src/components/OTracNghiem.jsx`, `src/luuMay.js`. -->

## Vì sao
Kết quả trắc nghiệm chỉ là gợi ý dưỡng sinh. Nếu khách thấy kết quả KHÔNG đúng với mình thì App không nên cứ đẩy món theo thể đó. Câu hỏi "phù hợp bao nhiêu %" quyết định có hiện mục "Gợi ý theo thể chất" hay không. Mọi thứ nằm trên máy khách (CLAUDE.md §8: sức khoẻ không gửi về POS).

## Quyết định chủ quán (chép; trái → dừng, ghi `## Câu hỏi`)
1. Sau khi khách xem kết quả, hỏi một câu: "Bạn cảm thấy kết quả phù hợp với bạn bao nhiêu %?" — hai lựa chọn: **"Trên 80%"** / **"Dưới 80%"** (chữ sửa được ở /admin).
2. "Trên 80%" → hiện mục **"Gợi ý theo thể chất"** (món gợi ý theo thể chính / phụ, đúng như hiện có ở kết quả, và ở Menu nếu Menu đang có phần theo thể chất). "Dưới 80%" → KHÔNG hiện gợi ý theo thể chất ở đâu cả; Menu bình thường. Kết quả (mô tả thể chất, lời nhắc an toàn) vẫn xem được đầy đủ dù chọn gì.
3. Câu trả lời lưu TRÊN MÁY cùng bản kết quả (`kh_tracnghiem`, thêm một trường `phuHop`: `tren80` | `duoi80`; không có = chưa trả lời → chưa hiện gợi ý ở Menu, nhưng vẫn cho trả lời được ở kết quả). Làm lại trắc nghiệm → hỏi lại. Xoá kết quả → xoá luôn. KHÔNG gửi gì đi đâu, KHÔNG cửa POS mới, KHÔNG tự bật gợi ý khi chưa trả lời.
4. Chưa đăng nhập: giữ như hiện nay (trắc nghiệm cần đăng nhập — CLAUDE.md §10); không đổi.
5. Màn mới / ô mới phải sửa được ở /admin (CLAUDE.md §11) + gắn `manNhom.js` nếu thêm nhóm.

## Nghiệm thu
- A1 `src/tracNghiemLuu.js`: `ghiKetQua` / `docKetQua` mang thêm `phuHop` (chỉ nhận đúng 2 giá trị; sai / thiếu → coi như chưa trả lời; bản cũ không có trường vẫn đọc được).
- A2 `TracNghiemKetQua.jsx`: khối câu hỏi hai nút ở vị trí hợp lý (máy đề xuất trong `ke_hoach.md`, mẫu ảnh trước khi chốt); chọn xong ghi ngay, khối đổi thành dòng "Bạn đã chọn: Trên 80% · Đổi".
- A3 Gợi ý theo thể chất chỉ hiện khi `phuHop = tren80` — ở màn kết quả VÀ ở mọi chỗ khác App đang dùng thể chất khách để gợi ý (liệt kê bằng grep vào `trang_thai.md`: chỗ đã chặn / chỗ giữ vì sao).
- A4 `luuMay.js` / Đăng xuất / khách khác: dữ liệu `phuHop` đi cùng khoá `kh_tracnghiem` (không thêm khoá mới).
- A5 /admin: chữ câu hỏi + 2 nút + dòng "đã chọn" là mục `src/noiDung/nd/tienIch.js` hoặc nhóm trắc nghiệm đang có; "mục mới tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ".
- A6 Không thêm cửa mạng; `src/api.js` KHÔNG đổi (bộ kiểm K1 giữ xanh).

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHTN1.js` (cả `KHONG_TRINH_DUYET=1`): đọc / ghi `phuHop`, bản cũ không trường, giá trị lạ; Chromium: làm bài → kết quả → chọn "Dưới 80%" → Menu KHÔNG có gợi ý theo thể chất; chọn "Trên 80%" → có; làm lại bài → hỏi lại; đăng xuất → xoá. Đỏ trên gốc. Bài `thu_KH…` đang ghim `kh_tracnghiem` sửa theo nếu cần (nêu trong `## Bài thử cũ sửa` nếu bản gốc vẫn xanh trên code mới).
- K2 Đột biến `viec/KH-TN-1/dot_bien_tay.js` ≥ 5, mỗi cái ĐỎ, đối chứng XANH: gợi ý hiện khi `duoi80` · hiện khi chưa trả lời · không xoá `phuHop` khi xoá kết quả · gửi mạng · hỏi một lần rồi không hỏi lại khi làm lại.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT; ảnh 390×844: kết quả có câu hỏi, sau khi chọn Trên / Dưới 80%, Menu có / không có gợi ý vào `viec/KH-TN-1/so_anh/`; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.
- K4 Thử tay (2 thao tác): làm trắc nghiệm → chọn "Dưới 80%" → vào Menu không thấy gợi ý; làm lại → "Trên 80%" → thấy.

## Phạm vi
- viec/KH-TN-1/**
- src/tracNghiemLuu.js
- src/tracNghiem.js
- src/dungTracNghiem.js
- src/pages/TracNghiemKetQua.jsx
- src/pages/TracNghiem.jsx
- src/pages/Menu.jsx
- src/components/OTracNghiem.jsx
- src/components/KhoiTheChat.jsx
- src/noiDung/nd/tienIch.js
- src/noiDung/nd/menu.js
- src/noiDung/nd/index.js
- src/noiDung/manNhom.js
- src/giaoDien/*.css
- cong_cu/thu_KHTN1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt
- src/pages/TracNghiemLam.jsx
- src/noiDung/nd/taiKhoan.js
- src/noiDung/tracNghiemMenu.json

## Ngân sách
~150 dòng + ~200 dòng thử. **Phương án đơn giản nhất đã xét:** thêm một trường vào bản lưu đã có + một khối hai nút + một điều kiện ở nơi gợi ý. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG gửi bất cứ dữ liệu trắc nghiệm nào ra mạng; không thêm cửa POS; không lưu thêm câu trả lời từng câu. Không sửa `thiet_ke/**`, `CHECKLIST_CODE.md`, `kiem_tra_truoc_khi_giao.js`, `tu_chay/**`, `public/**`, `index.html`, `src/api.js`; không sửa kho POS.
- Chỉ push `git push -u origin viec/KH-TN-1`. Không đụng `main`, không merge, không tạo PR.

## Bản 2 (chat App KH, 05.12.2026 11:45 — chủ quán chốt 05.12 11:15)
**Quyết định chủ quán:** "bỏ qua các cảnh báo về mang thai và dị ứng vì chúng ta là đồ ăn — không phải hỏi nhân viên hay thử gì hết". Lượng dược liệu trong đồ uống rất nhỏ (vd linh chi 5 g / 2.000 ml) → App KHÔNG cảnh báo.
1. BỎ khung vàng "Bạn đã chọn: … tránh sơn tra, hoa hồng, quế, cam thảo, ý dĩ, linh chi… Hỏi ý kiến bác sĩ…" (`tnk.anToanTruoc`, `tnk.anToanSau`) — không còn hiện ở đâu.
2. BỎ nhánh "tình trạng đặc biệt" của gợi ý: `goiYMon` không còn đổi sang danh sách an toàn (`safeSolution`, `MENU.anToan`), không còn "Nên hạn chế: … cà phê, rượu bia", không còn `tnk.luuYAnToan`. Khách nào cũng nhận gợi ý theo thể như nhau (vẫn chỉ khi "Trên 80%").
3. BỎ câu hỏi "tình trạng đặc biệt" (danh sách chọn `anToan` ở `TracNghiemLam.jsx`) — không còn dùng vào việc gì → bớt một bước cho khách. Giữ câu chịu nóng / lạnh (`khiHau`).
4. Bản lưu `kh_tracnghiem`: không ghi `anToan` nữa; bản cũ có `anToan` → bỏ qua trường đó (không vỡ, không hiện). "Sao chép kết quả và góp ý": bỏ dòng "Tình trạng đặc biệt".
5. Dị ứng (thể Đặc bẩm): KHÔNG thêm lời nhắc nào; khối thể giữ như bản 1 (đặc điểm luôn hiện; gợi ý chăm sóc + thức uống chỉ khi "Trên 80%").
6. Mục danh mục bỏ dùng (`tnk.anToanTruoc`, `tnk.anToanSau`, `tnk.luuYAnToan`, `tnk.nenHanChe` nếu không còn chỗ dùng, mục chữ câu hỏi tình trạng) → XOÁ khỏi danh mục (không để khoá chết); hạ số K10 nếu giảm.
7. Trả lời Câu hỏi bản 1: (1) giữ chặn "Gợi ý chăm sóc" cùng thức uống khi chưa "Trên 80%" — đúng; (3) hết đối tượng (bỏ hẳn phần an toàn); (4) đổi chữ mặc định nhãn `tnk.goiYTam` cho khớp nội dung khi chỉ còn "Đặc điểm thường gặp" — máy chọn chữ ngắn, ghi vào `trang_thai.md`; (5) công tắc `hien.tnk.phuHop` TẮT = ẩn khối hỏi VÀ không gợi ý — đúng như máy làm.
8. CLAUDE.md §8 câu "bản lưu giữ `anToan` … lời nhắc an toàn" HẾT HIỆU LỰC theo quyết định này (sổ quyết định thắng); máy KHÔNG sửa CLAUDE.md.

## Bài thử cũ sửa
- cong_cu/thu_KHUI5a.js — các ca đổi theo KH-TN-1 bản 1 (máy đã ghi ở `trang_thai.md`) + ca liên quan khung an toàn / câu hỏi tình trạng đặc biệt bỏ theo bản 2.
- cong_cu/thu_KHUI5f.js — như trên (cổng A11).
- cong_cu/thu_*.js khác đang kiểm khung an toàn / `safeSolution` / câu hỏi tình trạng (máy grep, liệt kê từng ca ở `trang_thai.md`) — sửa ca theo bản 2, số ca ghi đúng.

Làm tiếp: `/lam-viec KH-TN-1 tiep` — sửa theo bản 2, chạy lại đột biến (bỏ đột biến của phần đã bỏ, thêm ≥ 3: khung vàng còn hiện · gợi ý đổi theo tình trạng · câu hỏi tình trạng còn), ảnh 390 / 360 / 430, `--day-du`, cổng.
