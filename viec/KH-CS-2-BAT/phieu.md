# KH-CS-2-BAT — lần gộp cuối 19:30 T7 12.12: bật Chính sách riêng tư bản 3 + Điều kiện giao dịch chung

## Mục tiêu
Theo quyết định chủ quán (QĐ 10.12 19:25, nhắc lại 12.12): ở lần gộp cuối chỉ đổi 2 hằng trong src/chinhSach.js —
PHIEN_BAN_CHINH_SACH 1 → 2 (Chính sách riêng tư bản 3) và BAT_DIEU_KIEN false → true (Điều kiện giao dịch chung bật cùng lúc).
Ô Email / Giới tính ở Hồ sơ tự bật theo (KH-CS-2-SAN). Sau khi App lên, chủ quán gõ 2 vào POS › Cài đặt › App khách hàng › dong_y_bat_buoc.

## Phạm vi
viec/KH-CS-2-BAT/phieu.md
viec/KH-CS-2-BAT/bang_chung_do.txt
src/chinhSach.js
cong_cu/thu_KHCS2BAT.js
cong_cu/thu_KHDONGY2.js
cong_cu/thu_KHUI3b.js

## Nghiệm thu
- A1 PHIEN_BAN_CHINH_SACH = 2.
- A2 BAT_DIEU_KIEN = true.
- A3 tệp chữ chính sách số 2 có thật.
- B1 npm test (KHONG_TRINH_DUYET=1) xanh trên bản bật — các bài KHDKGD / KHCS2SAN / KHHOSO1 / KHDONGY2 đã viết để chạy được cả hai trạng thái (thử trước 17:20 trên c6051be: 152/0).
- B2 cổng tinh + chay ĐẠT.

## Bài thử cũ sửa
- cong_cu/thu_KHDONGY2.js — ca trình duyệt ghi cứng số bản 1 (B1, B5, B8, B11, B12) → theo PHIEN_BAN_CHINH_SACH (PB); POS giả đòi bản cao hơn = PB + 1. Chỉ đổi ca Chromium; bản gốc chạy KHONG_TRINH_DUYET=1 xanh.
- cong_cu/thu_KHUI3b.js — B1 đếm nút xưng hô ở THẺ ĐẦU (thẻ Giới tính bật cùng Chính sách bản 3 cũng dùng .pf-chips). Chỉ đổi ca Chromium.

## Câu hỏi
(không)

## Phát hiện
(không)
