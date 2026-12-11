# KH-HD-52 — chép hợp đồng /api/kh v49–v52 (POS main 96d543b, thư POS 11.12d)
<!-- Việc thường [Th]. Chỉ chép hợp đồng + giữ bộ kiểm xanh; phần vẽ: KH-THONG-BAO (v49), KH-DONG-Y-2 (v50), KH-VOUCHER-3 (v51), KH-NHAN-MON (v52). -->
## Mục tiêu
thiet_ke/HOP_DONG_API_KH.md = bản POS v52, trùng từng byte bản chép viec/KH-HD-52/hop_dong_v52.md.
## Phạm vi
thiet_ke/HOP_DONG_API_KH.md, viec/KH-HD-52/hop_dong_v52.md, src/noiDung/nd/loiQuay.js (ô cho 2 mã mới CHUA_DONG_Y, VOUCHER_KHONG_GIAM),
viec/KH-THU-TONG-1/pos_gia.js (3 cửa hộp tin v49 trả 404 = quán chưa bật), cong_cu/thu_KHHD47.js + thu_KHSODIACHI.js (ca hợp đồng: đòi bản chép mới nhất v52).
## Nghiệm thu
- A1 hợp đồng v52 trùng bản chép; còn Ghi chú v46–v48 (thu_KHHD47 A1, thu_KHSODIACHI P6).
- A2 mỗi mã lỗi khách thấy có một ô ở /admin (thu_KHCHUMA1 A2); POS giả trả lời mọi cửa hợp đồng (thu_KHTONG1).
