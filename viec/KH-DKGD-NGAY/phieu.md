# KH-DKGD-NGAY — Điều kiện giao dịch chung bản 2 áp dụng NGAY 24.12.2026

## Mục tiêu
Chủ quán 24.12 09:24: "Áp dụng ngay hôm nay vì vẫn chưa khai trương, chưa có khách." Bản 2 (KH-HD64) đang ghi "hiệu lực 31.12, đăng 24.12, bản 1 áp dụng
đến hết 30.12" (chờ 7 ngày theo Điều 13). Đổi dòng hiệu lực thành 24.12.2026, bỏ câu bản 1 còn áp dụng. Nội dung 8 điều khác GIỮ NGUYÊN.
Bản 2 chưa có khách nào đồng ý (chưa khai trương) → sửa thẳng tệp `dieu_kien_v2.md`, không ra bản 3; PHIEN_BAN_DIEU_KIEN giữ 2.

## Nghiệm thu
- Dòng cuối `dieu_kien_v2.md`: "**Ngày có hiệu lực: 24 tháng 12 năm 2026 (bản 2).**" + tóm tắt thay đổi (giữ); không còn "31 tháng 12", "30 tháng 12".
- So với bản 1 vẫn đúng 6 dòng đổi (2.3, 5.4, 7.3, 8.3, 8.4, dòng hiệu lực); không chữ "flash".
- thu_KHHD64 J5 + thu_KHDKGD B1 (Chromium: trang /dieu-kien-giao-dich hiện dòng hiệu lực mới).
- Sổ quyết định + thư POS / Thông báo website ghi ngày mới.

## Phạm vi
- viec/KH-DKGD-NGAY/phieu.md
- viec/KH-DKGD-NGAY/bang_chung_do.txt
- viec/KH-DKGD-NGAY/trang_thai.md
- src/noiDung/coDinh/dieu_kien_v2.md
- src/chinhSach.js
- cong_cu/thu_KHHD64.js
- cong_cu/thu_KHDKGD.js
- thiet_ke/QUYET_DINH_APPKH.md
- thiet_ke/trao_doi/THONG_BAO_APPKH_GUI_POS_CONGBO_24122026.md
- thiet_ke/trao_doi/TRA_LOI_APPKH_GUI_POS_20122026.md

## Bài cũ đổi theo luật mới
KHÔNG miễn — bản sửa đỏ trên gốc, có SỐ CA trong bang_chung_do.txt:
cong_cu/thu_KHHD64.js — J5 dòng hiệu lực "31 tháng 12 … bản 1 áp dụng đến hết 30.12" → "24 tháng 12 năm 2026 (bản 2)" (chủ quán 24.12 09:24)

## Bài thử cũ sửa
- cong_cu/thu_KHDKGD.js — ca B1 (phần trình duyệt): dòng hiệu lực bản 2 đổi thành "24 tháng 12 năm 2026 (bản 2)." (chủ quán 24.12 09:24); phần tĩnh không đổi. Nhánh Chromium 115/0.

## Ngân sách
1 dòng văn bản + ~10 dòng thử + sổ.
