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

## Bài học (bước 11)
- Sự cố gom được: (1) người gác chặn lệnh ghép `heredoc > file && node file` và `node a; sed b` (B-PHANTICH) 3 lần — lệnh chạy script phải đứng một mình; (2) `npm test` và `--day-du` chạy quá 600 s nên chuyển nền (bình thường, có Chromium); (3) ca kỳ vọng "đối chứng không rỗng" tôi tự viết sai (cách cũ ra thêm Trà Phổ Nhĩ) — phát hiện nhờ chạy trên gốc trước; (4) agent soát: KHÔNG ĐẠT vòng 1 chỉ vì hồ sơ chưa ghi K3 / K4 — code đạt; 1 vòng sửa (hồ sơ).
- BỎ: (1), (2), (3) — chỉ xảy ra một lần / đã có luật trong skill.
- NGUYÊN TẮC (đề xuất, ngoài Phạm vi — chat soát duyệt, mở K4 trong `KHUON_LOI.md`): *công tắc "có dữ liệu ở BẤT KỲ bản ghi nào thì chỉ dùng dữ liệu đó" gặp nguồn nhập dần (POS gắn `the_chat` từng món)* — Đã gây: KH-TN-2 (phiếu quyết định 2) khiến lưới gợi ý rỗng khi mới gắn 1 món; Dấu hiệu: dự phòng bật / tắt theo `.some()` trên cả danh sách; Chặn: phiếu phải nêu ngưỡng chuyển (vd "≥ 1 món còn bán, không combo") và có ca "nhập dở dang". Chưa viết vào khuôn vì chủ quán chưa chốt ngưỡng (xem `## Phát hiện` 1).
- KHOÁ: ca "chỉ MỘT món gắn thể" và "một món HẾT gắn thể" ở `thu_KHTN2.js` đã khoá hành vi hiện tại; đổi ngưỡng thì sửa hai ca này.
- Dọn `KHUON_LOI.md`: không có lời dặn nào đã có phép kiểm làm thay.

## Báo cáo 7 mục
1. **VIỆC** — KH-TN-2: trắc nghiệm gợi ý món theo `the_chat[]` chủ quán gắn ở POS, không ghép theo tên.
2. **ĐÃ SỬA** — `src/tracNghiem.js` (+5 dòng code, +1 import `theChatMon`): `goiYMon` — menu có món nào có `the_chat` → món còn bán, không combo, có thể trùng một thể của `kl.picks`, giữ thứ tự menu; không món nào có → ghép tên cũ (`ghepMon`). Tiết khí Bình hòa, chữ nên / tránh, Luật 80%, `TracNghiemKetQua.jsx`, `monPos.js` không đổi (không cần). Thêm `cong_cu/thu_KHTN2.js`, `viec/KH-TN-2/dot_bien_tay.js`.
3. **BÀI THỬ** — `thu_KHTN2.js` đỏ trên gốc (17/14 · 20/16) → xanh (31/0 · 36/0); đột biến 7/7; `npm test` 103/0; `--day-du` 106/0; cổng `tinh` + `chay` ĐẠT.
4. **ĐÃ RÀ K4** — `goiYMon` chỉ gọi ở `TracNghiemKetQua.jsx:73`; `ghepMon` còn ở `KeHoach.jsx:87`, `TienIch.jsx:34` ("theo mùa", phiếu cấm đổi); `theChatMon` dùng thêm ở `TrangMon.jsx:38`.
5. **CHƯA KIỂM** — thử tay K4 với POS thật (máy không có POS; thay bằng ca Chromium POS giả); dsMenu không phải mảng / phần tử null vẫn nổ như gốc (không hồi quy); `src/api.js` có bảo đảm mảng không — chưa đọc.
6. **GIT** — nhánh `viec/KH-TN-2`; commit: 54fc7b2 (kế hoạch), 3fd21f8 (bài thử đỏ), 308fa01 (vá + đột biến), 4af0d2e (bằng chứng), 55a7718 (trạng thái); push `origin viec/KH-TN-2`; không PR, không merge.
7. **BÀI HỌC** — mục trên; đề xuất NGUYÊN TẮC "công tắc dữ liệu nhập dần" chờ chat soát.

✓ CỔNG CHẠY ĐẠT (`KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 9eee3bc^ HEAD viec/KH-TN-2`, HEAD 55a7718)

HEAD ĐÃ KIỂM: 55a7718

## Chat App KH khi gộp (06.12.2026)
- Phát hiện 1 → CHAT CHỐT: dự phòng theo KẾT QUẢ thay cho công tắc "cả menu": món còn bán, không combo, có `the_chat` hợp thể của khách → chỉ những món đó; KHÔNG món nào hợp
  (POS chưa nhập / đang nhập dần / thể đó chưa có món) → ghép tên cũ. Lý do: chủ quán đang nhập thể trạng dần cho món — công tắc "cả menu" làm khách thấy lưới rỗng.
  Sửa `src/tracNghiem.js` (goiYMon) + `cong_cu/thu_KHTN2.js`: 2 ca A2 mới (món gắn thể duy nhất đang hết; chỉ gắn thể khác), ca K5 "không món hợp thể" đổi kỳ vọng sang ghép tên.
  Đỏ trên bản máy (3 ca hỏng), xanh sau: 32 đạt · 0 hỏng (KHONG_TRINH_DUYET=1), 37 · 0 (Chromium). `SỐ CA` 31 → 32.
- Phát hiện 2 (tiết khí khi Bình hòa ghép tên): giữ như phiếu.
