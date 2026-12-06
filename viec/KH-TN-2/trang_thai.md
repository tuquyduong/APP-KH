# KH-TN-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-TN-2` · HEAD = FETCH_HEAD = `9eee3bc` (bằng nhau, không kéo gì)
- Cây sạch khi bắt đầu. Commit `PHIEU: KH-TN-2` có (đầu tiên trong lịch sử việc này).
```
9eee3bc PHIEU: KH-TN-2
575eea8 gop-7: KH-HD-35 hop dong v35 + bai KHKHOP1 nhan /gift-card, so quyet dinh, TIEN-DO v99
c599e7a KH-HD-35: chep hop dong POS v35 (v33 GIAO-MA-1, v34 VI-QUA-2, v35 QUA-TANG-1) + canTuPos co:true, go DA_HEN_POS gift card, loiQuay MA_AHA_DA_HET + GIFT_KHONG_GOP, bai cu theo v35
```

## Câu hỏi
(chưa có) — Không sửa bài thử cũ nào (bài cũ dùng menu không có `the_chat` nên rơi vào dự phòng, xanh nguyên trạng) → mục `## Bài thử cũ sửa` của phiếu giữ trống đúng.

## Phát hiện (ngoài phạm vi / cần chủ quán biết — chưa sửa)
1. **Công tắc "có the_chat ở BẤT KỲ món nào thì chỉ dùng the_chat"** (`src/tracNghiem.js:107`, đúng quyết định 2 của phiếu, khoá cứng bởi `thu_KHTN2.js` ca "một món HẾT gắn thể" và "chỉ MỘT món gắn thể"). Khi POS đang nhập dần `the_chat` — chỉ mới gắn 1 món, hoặc chỉ một combo / món hết — mọi khách làm trắc nghiệm thấy lưới rỗng ("hỏi nhân viên") thay vì món ghép tên. Đề xuất cho chủ quán / chat soát: gắn thể cho đủ món TRƯỚC khi App này lên bản thật, hoặc đổi công tắc thành "có ít nhất một món CÒN BÁN, không phải combo có the_chat". Không tự đổi vì phiếu chốt khác.
2. **Hai quy tắc va nhau ở nhánh tiết khí** (`src/tracNghiem.js:113`): khi Bình hòa, món ghép TÊN theo tiết khí hôm nay vẫn được đưa lên đầu dù món đó không gắn thể (hoặc gắn thể khác) — trái "món không gắn thể thì không gợi ý" (quyết định 2). Phiếu quyết định 1 dặn "giữ cách cũ", nên làm đúng phiếu; ca `thu_KHTN2.js` "Bình hòa + tiết khí" khoá hành vi này. Hỏi chủ quán nếu muốn tiết khí cũng chỉ lấy món có `binh_hoa`.
3. `ghepMon` / `TU_KHOA_MON` còn dùng ở `KeHoach.jsx:87`, `TienIch.jsx:34` ("Theo mùa") — phiếu cấm đổi; ghi nhận, không sửa.

## Bảng "chỗ vá → đột biến" (`viec/KH-TN-2/dot_bien_tay.js`, việc chỉ đổi `src/` nên không có `dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| `tracNghiem.js` dự phòng ghép tên khi POS chưa gắn thể | BV-BO-DU-PHONG |
| chỉ dùng the_chat khi đã có (không trộn tên) | VS-DUNG-TEN-KHI-DA-CO-THE-CHAT |
| bỏ món hết | VS-KHONG-LOC-MON-HET |
| bỏ combo | VS-KHONG-BO-COMBO |
| hợp MỌI thể của kết luận (không chỉ thể đầu) | VS-CHI-THE-DAU-TIEN |
| "có the_chat" tính trên cả menu | VS-CO-THE-CHAT-CHI-XET-MON-DAU |
| mã lạ của POS bị bỏ (`monPos.js`) | VS-MA-LA-KHONG-BO |
Kết quả: đối chứng xanh · 7/7 bị bắt.

## Kết quả kiểm (06.12.2026)
- `cong_cu/thu_KHTN2.js`: ĐỎ trên gốc (17 đạt · 14 hỏng không Chromium; 20 · 16 có Chromium) → XANH sau vá (31 · 0 không Chromium; 36 · 0 có Chromium). `SỐ CA` trong `bang_chung_do.txt` = 31.
- `npm test`: **103 đạt · 0 hỏng** (có `thu_KHTN1.js` 98/0, `thu_KHUI5a.js` 356/0, `thu_KHIOSWEB5.js` xanh, `thu_KHTN2.js` 36/0).
- `node kiem_tra_truoc_khi_giao.js --day-du`: **106 đạt · 0 hỏng** (vite build thành công, dist/index.html hợp lệ, K2d).
- `node tu_chay/cong.js tinh . 9eee3bc^ HEAD viec/KH-TN-2`: chỉ còn `✗ [A19]` thiếu dòng HEAD ĐÃ KIỂM (ghi ở cuối file, sau lần kiểm cuối).
- Giao diện: không đổi bố cục / chữ / khoá /admin (không chữ mới; `tnk.hoiNhanVien` dùng lại).

## Soát độc lập `/ra-soat` — vòng 1 (nguyên văn báo cáo)
```
KHÔNG ĐẠT (lý do là thiếu bằng chứng nghiệm thu trong hồ sơ, không phải lỗi code; code của việc đạt)
LỖI TÌM ĐƯỢC: trang_thai.md thiếu bằng chứng K3 (npm test, --day-du, cổng, HEAD ĐÃ KIỂM) và K4 (thử tay) — K1/LUAT_XAY_APP §6.3. Không có lỗi hành vi chặn nào ở src/tracNghiem.js:106-110.
K3: bài mới ĐỎ vì hành vi (13/14 ca đỏ trên gốc là hành vi; 1 ca đọc nguồn). Yếu: ca A1 mã lạ (:83) và bỏ hết/combo (:81) xanh trên gốc tầm thường (vẫn bị bắt bởi đột biến + lưới :137); ca "tiết khí chỉ áp khi Bình hòa" (:100) đỏ trên gốc vì ghép tên chứ không vì tiết khí.
K4: ghép tên còn ở KeHoach.jsx:87, TienIch.jsx:34 (phiếu cấm đổi), tracNghiem.js:110/113 (dự phòng / tiết khí). goiYMon chỉ gọi ở TracNghiemKetQua.jsx:73. Không sót chỗ trong phạm vi.
K5: tên undefined/null không nổ; menu null/rỗng ra rỗng; combo chỉ có the_chat bị bỏ; Bình hòa + tiết khí đúng. dsMenu không phải mảng / m null trong mảng thì nổ — gốc cũng nổ y hệt (ghepMon:90), không phải hồi quy.
K1: ke_hoach.md nói tách monBanDuoc nhưng code không tách (lệch kế hoạch, không phải lỗi).
NGHI NGỜ: (1) coTheChat tính trên cả menu kể cả món hết/combo — rủi ro khi POS nhập dần; (2) tiết khí vẫn unshift món ghép tên khi đã có the_chat — va quy tắc "không gắn thể thì không gợi ý".
NGHIỆM THU: 6/9 mục có bằng chứng · thiếu: K3 (trang_thai), K4 thử tay, K1 nửa (không ghi "không bài cũ nào đổi").
CHƯA SOÁT ĐƯỢC: không chạy npm test / --day-du / cổng chay; chưa chạy Chromium trên gốc; chưa đọc src/api.js xem menu.dl.data đảm bảo mảng.
BÀI HỌC: ca xanh-sau chỉ có giá trị khi đỏ-trước đo đúng điều tên ca nói; bằng chứng phải nằm trong kho; công tắc "bất kỳ món nào có the_chat" là mối nguy khi POS nhập dần.
```
Xử lý vòng 1: ghi K3 / K4 (dưới) + `## Phát hiện` 1–2 + sửa ghi chú `ke_hoach.md` (không tách `monBanDuoc`) — chỉ hồ sơ, không đổi code. Hai ca yếu (:81, :83, :100) vẫn có đột biến + ca khác bắt chắc (VS-KHONG-LOC-MON-HET 6 hỏng, VS-KHONG-BO-COMBO 5 hỏng, VS-MA-LA-KHONG-BO 1 hỏng) → giữ.

## Đối chiếu nghiệm thu (đếm từng mục)
| Mục | Bằng chứng |
|---|---|
| A1 hàm thuần | `thu_KHTN2.js` mục "A1" (một thể, nhiều thể, hết, combo, mã lạ, mã trùng, thứ tự, Bình hòa, tiết khí); 31/0 |
| A2 giống cách cũ | `thu_KHTN2.js` mục "A2": 4 biến thể menu không the_chat so với bản sao hàm cũ (Khí hư, Khí hư + Dương hư, Bình hòa, Dương hư) + Chromium dự phòng |
| A3 màn kết quả | kết xuất tĩnh (`luoi`) + Chromium 390 (`ca 'the-chat'`: "Nước Nắng Mai", "Nước Sương Sớm" có; Canh Đại Bổ, Cà phê đen… không) — 36/0 |
| K1 bài mới đỏ→xanh | `bang_chung_do.txt`; bài cũ KHÔNG sửa → `## Bài thử cũ sửa` trống đúng |
| K2 đột biến ≥ 3 | 7 đột biến, bảng trên, 7/7 bị bắt |
| K3 | `npm test` 103/0 · `--day-du` 106/0 · cổng `tinh` (chỉ A19) · cổng `chay` + HEAD ĐÃ KIỂM (cuối file) |
| K4 thử tay | máy KHÔNG thử được (không có POS thật). Bản thay thế: ca Chromium với POS giả gắn `khi_hu` cho "Nước Nắng Mai" → món có trong gợi ý. Thao tác thử tay cho chủ quán: ① POS › món › gắn thể "Khí hư" cho một món; ② App: làm trắc nghiệm ra Khí hư, chọn "Trên 80%"; ③ món đó có trong "Thức uống gợi ý tại quán", món khác không gắn Khí hư thì không |
