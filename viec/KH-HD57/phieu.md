# KH-HD57 — chép hợp đồng /api/kh v57 (POS main 2556278, PR #229 DOI-QUA-TAT-1 — công tắc đổi quà)
<!-- Việc thường [Th]: chỉ chép hợp đồng + chữ chú thích; App đã xử lý DOI_QUA_TAT từ KH-DQ-LOI (12.12). Thư POS 13.12 18:30. -->
## Mục tiêu
thiet_ke/HOP_DONG_API_KH.md = bản POS v57 (trùng từng byte bản chép viec/KH-HD57/hop_dong_v57.md). "Ghi chú v57": quán TẮT đổi quà → `GET /qua` `data: []`,
`POST /qua/:id/doi` 403 `DOI_QUA_TAT` "Quán đang tạm dừng đổi quà." — App đã có (DoiQua.jsx: hiện câu POS, tải lại kho; Ưu đãi ẩn "Đổi quà ›" khi kho rỗng;
"Quà đã đổi ›" ở Tài khoản đọc `GET /qua-da-doi` không đổi). Chỉ sửa chú thích "mã hẹn, chưa vào hợp đồng" → v57.
Kho rỗng: giữ câu `dq.kho.rong` "Quán chưa có quà để đổi. Hẹn bạn lần sau nhé." — đúng cho cả hai trường hợp (POS không gửi cờ tắt nên App không phân biệt được).
Bài cũ so hợp đồng từng byte với bản chép v56 → đổi thành "PHIEN_BAN ≥ 57 + còn Ghi chú cũ" để lần chép sau không phải sửa lại.
## Phạm vi
viec/KH-HD57/phieu.md
viec/KH-HD57/hop_dong_v57.md
viec/KH-HD57/bang_chung_do.txt
viec/KH-HD57/trang_thai.md
thiet_ke/HOP_DONG_API_KH.md
src/pages/DoiQua.jsx
src/noiDung/nd/doiQua.js
src/noiDung/nd/loiQuay.js
cong_cu/thu_KHHD57.js
cong_cu/thu_KHHD56.js
cong_cu/thu_KHHD47.js
cong_cu/thu_KHSODIACHI.js
cong_cu/thu_KHANHNHAN.js
## Bài cũ đổi theo luật mới
<!-- KHÔNG miễn: bản sửa ĐỎ trên gốc (hợp đồng v56), xanh trên nhánh. -->
- cong_cu/thu_KHHD56.js — A1 so từng byte bản chép v56 → PHIEN_BAN ≥ 57 + còn "Ghi chú v56" (hợp đồng đã lên v57; luật mới thu_KHHD57 giữ phần so từng byte)
- cong_cu/thu_KHHD47.js — A1 như trên (PHIEN_BAN ≥ 57, còn Ghi chú v46 + v47)
- cong_cu/thu_KHSODIACHI.js — P6 như trên (PHIEN_BAN ≥ 57, còn Ghi chú v48)
- cong_cu/thu_KHANHNHAN.js — C2 PHIEN_BAN 56 → PHIEN_BAN ≥ 57 (khớp khối máy đọc), vẫn chưa có 5 khoá hẹn ANH-O-2
## Nghiệm thu
- A1 hợp đồng = bản chép v57 từng byte, PHIEN_BAN 57, có "Ghi chú v57", khối máy đọc `phien_ban: 57` có mã `DOI_QUA_TAT`.
- A2 DoiQua.jsx: `DOI_QUA_TAT` trong LOI_APP, nhánh 403 tải lại kho + hiện lời; chú thích ghi v57, không còn "chưa vào hợp đồng"; mục `dq.loi.DOI_QUA_TAT` ghi v57.
- A2 mã mới của hợp đồng có ô sửa lời quầy `loiQuay.DOI_QUA_TAT` (luật KH-CHU-MA-1: mỗi mã khách thấy có đúng một ô; bài thu_KHCHUMA1 A2).
- A3 không chữ mới viết thẳng (K10 không tăng); không đổi giao diện.
