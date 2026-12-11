# KH-HD-55 — chép hợp đồng /api/kh v53–v55 (POS main d03494df, thư POS 11.12e + 11.12f)
<!-- Việc thường [Th]. Chỉ chép hợp đồng + giữ bộ kiểm xanh; phần vẽ: KH-SAN-SALE (v53), KH-GIAM-DOT (v54), KH-CO-LY (v55). -->
## Mục tiêu
thiet_ke/HOP_DONG_API_KH.md = bản POS v55, trùng từng byte bản chép viec/KH-HD-55/hop_dong_v55.md.
## Phạm vi
thiet_ke/HOP_DONG_API_KH.md
viec/KH-HD-55/hop_dong_v55.md
src/noiDung/nd/loiQuay.js
viec/KH-THU-TONG-1/pos_gia.js
cong_cu/thu_KHHD47.js
cong_cu/thu_KHSODIACHI.js
## Cách làm
Chép nguyên hợp đồng v55; loiQuay thêm ô cho mã mới CO_KHONG_BAN (v55); POS giả trả `GET /ma-san-sale` = [] (v53, quán chưa bật mã); hai ca hợp đồng đòi bản chép mới nhất v55.
## Nghiệm thu
- A1 hợp đồng v55 trùng bản chép; còn Ghi chú v46–v48 (thu_KHHD47 A1, thu_KHSODIACHI P6).
- A2 mỗi mã lỗi khách thấy có một ô ở /admin (thu_KHCHUMA1 A2); POS giả trả lời mọi cửa hợp đồng (thu_KHTONG1).
