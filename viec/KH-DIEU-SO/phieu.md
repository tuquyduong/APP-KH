# KH-DIEU-SO — sửa 2 chỗ dẫn sai số Điều trong Điều kiện giao dịch chung (3.3, 3.6: "Điều 8" → "Điều 9")

## Mục tiêu
Thư YEU_CAU_CONGBO_GUI_POS_APPKH_13122026 mục 2a (chat Thông báo website, 17:05; chủ quán nhờ soát trước khi nộp hồ sơ online.gov.vn):
3.3 "…hoàn tiền phần món đó theo Điều 8" và 3.6 "…quán hoàn đủ tiền theo Điều 8" dẫn sai — hoàn tiền nằm ở Điều 9 ("Huỷ đơn, hoàn tiền và xử lý sự cố");
Điều 8 là gói trả trước, gift card, điểm, voucher. Hồ sơ PDF đã ghi Điều 9.

## Cách làm (sửa lỗi đánh số, KHÔNG đổi phiên bản đồng ý)
Sửa đúng 2 chữ số ở `src/noiDung/coDinh/dieu_kien_v1.md`. Không đổi nội dung quyền / nghĩa vụ → không tăng PHIEN_BAN_DIEU_KIEN (khách không phải đồng ý lại) — cùng
ngoại lệ có ghi sổ như KH-DIA-CHI-CS (16:26). Đã rà mọi chỗ dẫn "Điều N" khác của Điều kiện và Chính sách: đúng.

## Nghiệm thu
- 3.3 và 3.6 dẫn "Điều 9"; không còn "theo Điều 8" ở 3.x; chỉ 2 dòng khác so với main.
- PHIEN_BAN_DIEU_KIEN = 1 giữ nguyên. thu_KHDKGD (mã băm bản chốt) cập nhật; trang /dieu-kien-giao-dich hiện đủ mọi dòng (Chromium).

## Phạm vi
- viec/KH-DIEU-SO/phieu.md
- viec/KH-DIEU-SO/bang_chung_do.txt
- viec/KH-DIEU-SO/trang_thai.md
- src/noiDung/coDinh/dieu_kien_v1.md
- cong_cu/thu_KHDIEUSO.js
- cong_cu/thu_KHDKGD.js
- thiet_ke/QUYET_DINH_APPKH.md

## Bài cũ đổi theo luật mới
KHÔNG miễn — bản sửa đỏ trên gốc (A1), là bài đỏ hợp lệ, có SỐ CA trong bang_chung_do.txt:
cong_cu/thu_KHDKGD.js — A1 so mã băm sha256 của dieu_kien_v1.md; 2 chữ số Điều ở 3.3 / 3.6 đổi nên cập nhật mã băm

## Ngân sách
2 chữ số + ~30 dòng thử.
