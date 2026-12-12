# KH-CAU-NOI-3 — đổi số cầu nối App iPhone 2 → 3 (chat iPhone đã gộp IOS-9, khung v3)

## Mục tiêu
Thư chat iPhone `THONG_BAO_IOS_GUI_APPKH_12122026` (18:45): IOS-9 gộp main kho iPhone (PR #7, c268436), `goi.yml` KHUNG_CAU_NOI = 3.
Theo HOP_DONG_CAU_NOI_IOS.md mục 1: commit gộp đổi CẢ BỐN chỗ 2 → 3 (public/cau_noi.json, CAU_NOI_PHIEN_BAN, PHIEN_BAN dòng đầu, "phien_ban" khối máy đọc)
+ thêm dòng mục 2c về hành vi thôi phát tiếng trong trang khi nhắc đã đặt có tiếng trên máy (KH-IOS-NHO). Không đổi hàm, không đổi hành vi App (App vẫn hỏi khung `cau_noi >= 3`).

## Phạm vi
viec/KH-CAU-NOI-3/phieu.md
viec/KH-CAU-NOI-3/bang_chung_do.txt
public/cau_noi.json
src/iphone.js
thiet_ke/HOP_DONG_CAU_NOI_IOS.md
cong_cu/thu_KHCAUNOI3.js

## Nghiệm thu
- A1 ba số = 3 (K12b xanh).
- A2 hợp đồng: mục 1 ghi đã tăng; mục 2c có dòng thôi phát trong trang; nhật ký v3 ghi ngày gộp.
- B1 npm test + --day-du xanh; bài thử cầu nối cũ (KHIOSGHIAM, KHIOSWEB1, KHTBIOS, KHIOSKEUDOI) xanh — đọc số từ mã.
- B2 cổng tinh + chay ĐẠT.

## Câu hỏi
(không)

## Phát hiện
(không)
