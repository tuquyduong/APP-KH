# KH-DIA-CHI-CS — sửa địa chỉ trong Chính sách riêng tư và Điều kiện giao dịch chung theo đúng giấy chứng nhận ATTP

## Mục tiêu
Chủ quán 13.12 16:26 (gửi ảnh giấy chứng nhận cơ sở đủ điều kiện ATTP): sửa địa chỉ trong Chính sách và Điều kiện giao dịch chung cho đúng giấy.
Địa chỉ đúng: "Nhà liền kề 4, ngõ 129D đường Trương Định, phường Tương Mai, thành phố Hà Nội" (cũ: "Liền kề 4 - 129 Trương Định, phường Tương Mai, Hà Nội").

## Cách làm (sửa lỗi chữ, KHÔNG đổi phiên bản đồng ý)
Sửa đúng một dòng "Địa chỉ:" ở Điều 1 của `chinh_sach_v2.md` (bản đang dùng, PHIEN_BAN_CHINH_SACH = 2) và `dieu_kien_v1.md` (PHIEN_BAN_DIEU_KIEN = 1).
Đây là sửa lỗi thông tin người bán, không đổi quyền / nghĩa vụ / mục đích xử lý → theo chính hai văn bản (Điều 13 Chính sách, điều cập nhật của Điều kiện) KHÔNG cần khách đồng ý lại,
nên KHÔNG tăng số phiên bản (tăng số sẽ bắt mọi khách đồng ý lại sáng khai trương). Ngoại lệ có ghi sổ của luật "không sửa đè bản đã phát hành" (src/chinhSach.js):
nguyên văn cũ còn trong git (main 148b8f4) làm bằng chứng. `chinh_sach_v1.md` (bản cũ, không dùng) giữ nguyên.

## Nghiệm thu
- Hai tệp đang dùng có đúng địa chỉ mới ở dòng "Địa chỉ:" Điều 1; không còn "Liền kề 4 - 129 Trương Định" trong hai tệp đó; mọi dòng khác không đổi (so với main, chỉ 1 dòng khác mỗi tệp).
- PHIEN_BAN_CHINH_SACH = 2, PHIEN_BAN_DIEU_KIEN = 1 giữ nguyên (khách đã đồng ý không bị hỏi lại).
- Bài cũ xanh (thu_KHDKGD A4 "không mất chữ khi trình bày", thu_KHCS2BAT, thu_KHIOSWEB2).

## Phạm vi
- viec/KH-DIA-CHI-CS/phieu.md
- viec/KH-DIA-CHI-CS/bang_chung_do.txt
- viec/KH-DIA-CHI-CS/trang_thai.md
- src/noiDung/coDinh/chinh_sach_v2.md
- src/noiDung/coDinh/dieu_kien_v1.md
- cong_cu/thu_KHDIACHICS.js
- cong_cu/thu_KHDKGD.js
- thiet_ke/QUYET_DINH_APPKH.md

## Bài cũ đổi theo luật mới
KHÔNG miễn — bản sửa đỏ trên gốc (A1), là bài đỏ hợp lệ, có SỐ CA trong bang_chung_do.txt:
cong_cu/thu_KHDKGD.js — A1 so mã băm sha256 của dieu_kien_v1.md với bản CHỐT v5; dòng địa chỉ Điều 1 đổi theo giấy ATTP nên cập nhật mã băm (chỉ dòng đó khác)

## Ngân sách
2 dòng chữ + ~40 dòng thử. **Phương án đơn giản nhất đã xét:** sửa tại chỗ 2 dòng (không tệp phiên bản mới, không đổi số đồng ý).
