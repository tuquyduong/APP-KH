# KH-TN-2 — Trắc nghiệm gợi ý món theo thể trạng chủ quán gắn ở POS (`the_chat[]`), không ghép theo tên món

<!-- Chat App KH soạn 06.12.2026 13:50. **Sonnet**, việc thường, KHÔNG chờ duyệt kế hoạch (chủ quán 05.12 13:22: chat duyệt thay).
     Nguồn: Phát hiện của KH-ND-2 (trắc nghiệm còn ghép món theo TÊN — `TU_KHOA_MON` ở `src/noiDung/theChat.js`); chủ quán chốt 03.12: POS giữ tên, giá, GẮN THỂ TRẠNG cho món.
     Hợp đồng v4: `GET /menu` → `data[].the_chat[]` (mã chung: binh_hoa, khi_hu, duong_hu, am_hu, dam_thap, thap_nhiet, huyet_u, khi_uat, dac_bam); App đổi mã ở MỘT chỗ
     `src/monPos.js` (`THE_CHAT_POS`, `theChatMon`). Đọc `src/tracNghiem.js` (`ghepMon`, `goiYMon`), `src/pages/TracNghiemKetQua.jsx`, `cong_cu/thu_KHTN1.js` và bài trắc nghiệm cũ. -->

## Vì sao
Ghép theo tên món sai khi quán đổi tên / thêm món mới. Chủ quán tự gắn thể trạng cho từng món ở POS — App phải dùng đúng dữ liệu đó.

## Quyết định (chat chốt 06.12)
1. `goiYMon` (màn kết quả trắc nghiệm): món gợi ý = món POS đang bán (`con_hang !== false`, bỏ combo như cũ) có `theChatMon(mon)` chứa MỘT trong các thể của kết luận (`kl.picks`),
   giữ thứ tự menu POS. Món hợp tiết khí hôm nay khi Bình hòa: giữ cách cũ (đưa lên đầu nếu khớp).
2. **Dự phòng:** khi KHÔNG món nào trên menu có `the_chat[]` (POS chưa nhập) → dùng cách ghép tên cũ (`ghepMon` + `TU_KHOA_MON`) để màn không trống. Có ít nhất một món có `the_chat` →
   chỉ dùng `the_chat` (món không gắn thể thì không gợi ý).
3. Luật 80% (KH-TN-1) và chữ "nên / tránh" không đổi. "Theo mùa" ở Tiện ích KHÔNG đổi (ngoài phạm vi).
4. Không chữ mới cho khách (nếu cần thì khoá + `data-nd` như §11).

## Nghiệm thu
- A1 Hàm thuần: menu có `the_chat` → gợi ý đúng món theo thể (nhiều thể → hợp các thể, không trùng), bỏ món hết, bỏ combo, giữ thứ tự; mã lạ trong `the_chat` bỏ qua.
- A2 Menu không món nào có `the_chat` → kết quả GIỐNG cách cũ (so với hàm cũ trên cùng dữ liệu).
- A3 Màn kết quả (Chromium, POS giả có `the_chat`) hiện đúng món; tên món đổi khác hẳn từ khoá cũ vẫn được gợi ý.

## Kiểm
- K1 Bài mới `cong_cu/thu_KHTN2.js`: đỏ trên gốc, xanh sau. Bài trắc nghiệm cũ khoá cứng cách ghép tên → sửa, ghi `## Bài thử cũ sửa`.
- K2 `dot_bien_tay.js` ≥ 3 (bỏ dự phòng · dùng tên khi đã có the_chat · không lọc món hết).
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`); `HEAD ĐÃ KIỂM`.
- K4 Thử tay: POS gắn "Khí hư" cho một món → App làm trắc nghiệm ra Khí hư (phù hợp > 80%) → món đó có trong gợi ý.

## Phạm vi
- viec/KH-TN-2/**
- src/tracNghiem.js
- src/pages/TracNghiemKetQua.jsx
- src/monPos.js
- cong_cu/thu_KHTN2.js
- cong_cu/thu_*.js

## Bài thử cũ sửa
(máy ghi khi sửa bài cũ)

## Ngân sách
~30 dòng + ~120 dòng thử. **Phương án đơn giản nhất đã xét:** một nhánh trong `goiYMon` dùng `theChatMon`, giữ hàm cũ làm dự phòng.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa nội dung chuyên môn trắc nghiệm (`src/noiDung/theChat.js` dữ liệu 9 thể, câu hỏi, cách chấm), `src/api.js`, `index.html`, `public/**`, `thiet_ke/**`, `tu_chay/**`,
  `kiem_tra_truoc_khi_giao.js`; không sửa kho POS / iPhone.
- Chỉ push `git push -u origin viec/KH-TN-2`. Không đụng `main`, không merge, không tạo PR.
