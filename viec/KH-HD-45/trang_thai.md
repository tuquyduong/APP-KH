# KH-HD-45 — Chép hợp đồng v45 (QUAN-TT-1): Thông tin quán từ POS + nút Chỉ đường
- Xem NGUON.md. DA_HEN_POS vẫn `[]` (không cửa mới).
- Quyết định kèm (theo hợp đồng v45 "null = không hiện"): POS đã trả /quan → POS là NGUỒN DUY NHẤT của SĐT / Zalo / email / địa chỉ; /admin chỉ dùng khi POS chưa từng trả.
- Bài cũ sửa: thu_KHHD43 (A5 docQuan có banDo; A5 LIEN_HE POS nguồn duy nhất; A7 chỉ đường ht.pos; K5 macdinh: POS null → không hiện), thu_KHDON3 B1 (khoá cả 4 mục khi POS trả),
  thu_KHADMIN2 (POS giả /quan 404 = POS chưa có; nhóm Hỗ trợ 12 mục có ht.chiDuong), thu_KHHOSO1 A1 (chữ Email mới của KH-EMAIL-CHU-1 — lỗi chỉ hiện khi có trình duyệt).
- Kiểm (Chromium): thu_KHHD45 17/0 (gốc 1 đạt · 8 hỏng) · KHHD43 68/0 · KHADMIN2 75/0 · KHDON3 12/0 · KHHOSO1 78/0 · KHKHOP1 90/0 · KHIOSWEB2 317/0 · KHTHEANH1 40/0 · bộ kiểm 124/0 · build xanh.
- Thử tay: POS › Cài đặt › Thông tin quán: nhập link chỉ đường + Zalo / email, tích "Hiện trên web" → App › Tài khoản › Hỗ trợ: hàng địa chỉ có "Chỉ đường ›" mở Google Maps; bỏ tích ô nào thì hàng đó ẩn.
SỐ CA cong_cu/thu_KHHD45.js: 9
SỐ CA cong_cu/thu_KHHD43.js: 24
SỐ CA cong_cu/thu_KHADMIN2.js: 30
SỐ CA cong_cu/thu_KHDON3.js: 6
SỐ CA cong_cu/thu_KHHOSO1.js: 22
