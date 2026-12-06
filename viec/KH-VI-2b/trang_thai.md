# KH-VI-2b — trạng thái

## Đồng bộ lúc mở phiên (bước 1)
- Nhánh `viec/KH-VI-2b`; HEAD = FETCH_HEAD = `5a30779` (không kéo, đã đủ commit).
- `git log --oneline -3` lúc mở:
  - `5a30779 Merge main vao viec/KH-VI-2b (co KH-VI-2)`
  - `7abd353 TIEN-DO: KH-VI-2 xong (chat gop 05.12, --day-du 95/0); KH-VI-2b mo may`
  - `532d663 Merge viec/KH-VI-2: Qua chao mung trong Vi + chi co tien qua khong bat PIN (chat tu gop 05.12)`
- Commit `PHIEU: KH-VI-2b` có (`4eda0f1` bản 1, `04f82b3` bản 2).

## Đồng bộ lúc làm tiếp (06.12, `/lam-viec KH-VI-2b tiep`)
- Nhánh `viec/KH-VI-2b`; HEAD = FETCH_HEAD = `bca2c96` (cây sạch, không kéo).
- `git log --oneline -3` lúc mở: `bca2c96 PHIEU: KH-VI-2b ban 3 - dong qua trong BangTien tren Tong cong (them GioHang.jsx); bo A4` · `2a01aa7 KH-VI-2b: ghi soat vong 2, …` · `cfdf8aa KH-VI-2b: soat vong 2 — ca to hoa don POS dung chu rieng …`.
- Phiếu bản 3 (chat App KH 05.12 19:30) TRẢ LỜI cả hai câu hỏi dưới đây → làm tiếp theo bản 3 (ghi chú ở từng câu).

## Câu hỏi
(Đã được phiếu bản 3 trả lời — giữ để tra.)
1. **[ĐÃ TRẢ LỜI bản 3 — dòng nằm TRONG `BangTien`, trên "Tổng cộng", đã làm: tham số `hienQua`, bỏ thẻ riêng; `GioHang.jsx` vào Phạm vi]** **Vị trí dòng ở Thanh toán.** Phiếu mục 1 viết "thêm dòng … ngay trên dòng tổng phải trả từ tài khoản". Bảng tiền (`BangTien`) nằm ở `src/pages/GioHang.jsx` — NGOÀI phạm vi phiếu
   (chỉ cho `ThanhToan.jsx`…). Đã làm phương án trong phạm vi: một thẻ `.card.bang-tien` ngay DƯỚI bảng tiền (một dòng "Trả bằng Quà chào mừng −X"). Nếu chủ quán muốn dòng nằm TRONG bảng,
   ngay trên "Tổng cộng": thêm tham số `dongQua` cho `BangTien` (~4 dòng, sửa `GioHang.jsx`) — cần phiếu mở rộng phạm vi. Cũng cần chốt nghĩa của "dòng tổng phải trả từ tài khoản" nếu khác "Tổng cộng".
2. **[ĐÃ TRẢ LỜI bản 3 — BỎ A4; không sửa `thu_KHKHOP1.js` / `thu_KHMUA1b.js`; chat thêm `canTuPos` khi chép hợp đồng POS VI-QUA-2]** **A4 (canTuPos) KHÔNG làm được trong phạm vi hiện tại.** Phiếu A4 muốn hai trường `co: false` (`qua_chao_mung_dung_duoc` ở `POST /gio/bao-gia`, `tra_qua_chao_mung` ở `POST /don` + `GET /don/:ma`). Hai bài cũ chặn:
   - `cong_cu/thu_KHKHOP1.js:57` (A2): mục POST/PUT BẮT BUỘC `truong` rỗng; còn `thu_KHKHOP1.js:50-52`: mục `co:false` trên cửa đã có trong hợp đồng chỉ hợp lệ khi `truong` không rỗng + `moi` → hai mục POST không thể ghi.
   - `cong_cu/thu_KHMUA1b.js:51-52` (A2): mục `moi` trên `GET /don/:ma` chỉ cho `viec_pos` HD-KH-1 / SOHD-1 / HUY-1 / TOPPING-1. Mục `GET /don/:ma` `don.tra_qua_chao_mung` (`viec_pos: 'VI-QUA-2'`) làm bài này đỏ
     (`npm test` 92 đạt · 1 hỏng, ca `don_qua_chao_mung`) → ĐÃ GỠ mục, `src/kiemKhop/canTuPos.js` về đúng bản gốc.
   Muốn làm A4: chủ quán thêm `## Bài thử cũ sửa` vào phiếu cho `thu_KHMUA1b.js` (thêm 'VI-QUA-2' vào danh sách ngoại lệ) và `thu_KHKHOP1.js` (cho phép mục POST có `truong`), hoặc bỏ A4.

3. **[ĐÃ TRẢ LỜI bản 4 (06.12): POS KHÔNG trừ quà vào `tong` — quà là MỘT PHẦN tiền trả bằng tài khoản, không phải khoản giảm; dòng dời xuống NGAY DƯỚI "Tổng cộng", không dấu −, chữ "Trong đó trả bằng Quà chào mừng"; ĐÃ LÀM, bài thử + đột biến + ảnh theo bản 4]** **`tong` của `POST /gio/bao-gia` đã trừ `qua_chao_mung_dung_duoc` hay chưa (khi trả bằng tài khoản)?** Phiếu bản 3 nói đã trừ; hợp đồng / thư POS không ghi (xem Phát hiện — dòng "Số `tong` có đã trừ quà chưa"). Việc ĐÃ làm đúng phiếu (dòng trong bảng tiền,
   kiểu dòng giảm, App không trừ). Nếu thực tế `tong` CHƯA trừ: bảng sẽ "Tiền hàng 60.000, Quà −20.000, Tổng cộng 60.000" (không cộng ra) → cần chat POS chốt: (a) POS trả thêm số phải trả sau quà, hoặc (b) đổi kiểu dòng quà thành dòng thông tin (không dấu trừ, ngoài tổng). Chủ quán / chat App KH chốt khi thử tay K4 với POS thật; máy KHÔNG đoán.

## Phát hiện (ngoài phạm vi, không sửa)
- Nút trả ở Thanh toán (`tt.nut.vi` "Trừ ví {tong}", `src/pages/ThanhToan.jsx:221`) hiện nguyên `tong`; khi POS trừ quà, số thật rút từ ví ít hơn `tong` (quà trừ trước). Dòng quà mới nói rõ phần
  quà, nhưng chữ nút có thể gây hiểu nhầm — chủ quán / POS chốt cách POS trả "số trừ ví" để App đổi chữ nút (App không tự tính, K3).
- `GET /don` (danh sách, Lịch sử đơn) chưa nằm trong bản hẹn VI-QUA-2 → không vẽ quà ở danh sách.
- **Số `tra_qua_chao_mung` của `POST /don` không màn nào vẽ** (phiếu mục 2 viết "xác nhận đơn": sau khi đặt, `ThanhToan.jsx` `xong(don)` chuyển thẳng sang Theo dõi đơn, màn này đọc `GET /don/:ma` qua `docDon`).
  `docDatDon().traQua` (`src/datDon.js:98`) chỉ có để đủ A1 và để bài thử canh "kiểu lạ → 0"; không có dòng nào của App dùng nó. Bản 2 cũng dặn vi_qr lúc đặt luôn 0 nên không mất gì.
  Chủ quán muốn bỏ trường này cùng ca thử thì gỡ ở việc sau.
- (Bản 3, soát vòng 3) Dòng quà nằm trong `BangTien`, số lấy từ `bg.quaDung` của bảng đang vẽ (kể cả báo giá cũ MỜ khi tính lại); điều kiện hiện `traBangTaiKhoan(dungVi, soDu)` KHÔNG đọc báo giá
  (bản đầu dùng `cachTra`, mà `cachTra` về 'qr' lúc `bg` = null → dòng quà biến rồi hiện lại — soát vòng 3 bắt). Hành vi "đang tính lại" không dựng được trong bản dựng thử (đổi giỏ / mã chỉ ở màn khác) → chỉ khoá bằng ca đọc nguồn + hàm thuần (CHƯA KIỂM bằng trình duyệt).
- **(Đã giải quyết bằng phiếu bản 4 — POS không trừ quà vào `tong`; đoạn dưới là lịch sử.)** **Số `tong` có đã trừ quà chưa — chưa có căn cứ trong hợp đồng:** phiếu bản 3 viết "POS đã trừ quà trong `tong` khi trả bằng tài khoản", nhưng `thiet_ke/HOP_DONG_API_KH.md:107` chỉ nói POS trừ quà TRƯỚC khi trả bằng tài khoản,
  `trao_doi/TRA_LOI_POS_04122026.md:7` + `DINH_CHINH_POS_GUI_APPKH_05122026.md:12` chỉ nói `qua_chao_mung_dung_duoc` là số quà "SẼ trừ nếu trả bằng tài khoản", và `thanBaoGia` (`src/datDon.js:40-47`) không gửi `cach_tra` nên `tong` của báo giá không thể đổi theo cách trả.
  Với POS giả (tong 60.000 = tam_tinh 60.000, quà 20.000) ảnh cho "Tiền hàng 60.000 / Trả bằng Quà −20.000 / Tổng cộng 60.000" — không cộng ra. App KHÔNG trừ (đúng phiếu, bài thử khoá `tong` không đổi) → ghi `## Câu hỏi` 3.
- Hai đoạn Phát hiện đầu của mục này (nút "Trừ ví {tong}") và đoạn trên là CÙNG một câu hỏi: nếu `tong` chưa trừ quà thì nút "Trừ ví 60.000đ" đúng là số tiền hoá đơn nhưng số rút ví thật ít hơn.
- Điều kiện vẽ dòng quà ở Thanh toán không loại `cheDoThe`: trang mua thẻ luôn `cachTra = 'qr'` (`dungViCho`) nên không vẽ; nếu POS sau này cho trả thẻ bằng tài khoản thì dòng tự hiện đúng số POS trả (đơn thẻ / nạp POS hiện hẹn trả 0 — App không tự đoán loại đơn).
- Ở Theo dõi đơn dòng quà nằm SAU nhánh chào mừng / Đã nạp / tờ hoá đơn POS: nếu POS in dòng quà ngay trong `hoa_don[]` thì App vẽ trùng — chưa có căn cứ (bản hẹn không nói); bài thử khoá cả hai cách (có / không tờ hoá đơn).

## Bảng chỗ vá → đột biến (`dot_bien_tay.js`: 32 đột biến sau bản 4 + soát bản 4 vòng 1; kết quả đủ ở `ket_qua_dot_bien.txt` (= `ket_qua_ca_hai.txt`, chạy `--ca-hai`) — 20 bắt ở CỔNG (KHONG_TRINH_DUYET=1), 12 CHỈ bắt với Chromium, 0 sót; đối chứng xanh cả hai chế độ: cổng 20 đạt · 0 hỏng, Chromium 108 đạt · 0 hỏng)
Phần vẽ màn (có / không dòng ở từng màn, đúng số, không dấu −, không lớp discount, tờ hoá đơn POS còn vẽ, dòng nằm DƯỚI Tổng cộng) chỉ thử được bằng Chromium thật → cổng GitHub KHÔNG bắt 12 đột biến đánh dấu (C) — hợp CLAUDE.md §9, ghi ở CHƯA KIỂM.
**Lưu ý trung thực (soát vòng 2 + 3):** nhiều đột biến "BẮT Ở CỔNG" thực chất do ca ĐỌC NGUỒN (regex) hoặc hàm thuần, không phải ca hành vi: `BV-BO-CONG-TAC-*` (3), `VS-HIEN-KHI-TRA-QR`, `VS-HIEN-QUA-THEO-BAO-GIA`, `BV-BO-DONG-O-CHI-TIET-DON`, `VS-CHI-TIET-CHEP-QUY-TAC`, `BV-KHONG-*`.
Để biết ca HÀNH VI có bắt không, chạy `node viec/KH-VI-2b/dot_bien_tay.js --ca-hai` (đo thêm Chromium cho đột biến đã bắt ở cổng) → `ket_qua_ca_hai.txt`: lần đo mới nhất (32 đột biến): 20 bắt ở cổng, 12 chỉ Chromium, 0 sót (`BV-KHONG-GAN-MAN-NHOM-GIOHANG` bắt ở cổng 20 đạt · 1 hỏng); số ca hỏng ≥ 2 nghĩa là ngoài ca đọc nguồn còn ca hành vi
(vd `VS-GIO-HANG-*` 106 đạt · 2 hỏng; `BV-BO-CONG-TAC-*` 106 · 2); số ca hỏng = 1 (`VS-HIEN-QUA-THEO-BAO-GIA` 107 · 1) = CHỈ ca đọc nguồn — không dựng được hành vi "đang tính lại" nên đó là mức tối đa.
| Chỗ vá | Đột biến |
|---|---|
| `ThanhToan.jsx` truyền `hienQua={traBangTaiKhoan(dungVi, soDu)}` (bản 3, vòng 3) | VS-HIEN-KHI-TRA-QR, VS-HIEN-QUA-THEO-BAO-GIA (chỉ đọc nguồn) |
| `traBangTaiKhoan` (datDon.js): ví bật + số dư > 0, không đọc báo giá | VS-TRA-BANG-TAI-KHOAN-BO-SO-DU |
| `manNhom.js` gắn nhóm "Quà chào mừng ở đơn" cho tuyến Giỏ hàng (BangTien đọc khoá; `thu_KHADMIN2` C1e bắt thật) | BV-KHONG-GAN-MAN-NHOM-GIOHANG |
| Giỏ hàng KHÔNG truyền `hienQua`, tham số không mặc định true | VS-GIO-HANG-TRUYEN-HIENQUA, VS-GIO-HANG-MAC-DINH-HIEN-QUA |
| dòng quà nằm NGAY DƯỚI "Tổng cộng" trong `BangTien` (bản 4; đột biến dời LÊN TRÊN phải đỏ) | VS-DONG-QUA-SAU-TONG-CONG (C) |
| dòng quà là dòng THÔNG TIN — không lớp `discount` (bản 4) | VS-DONG-QUA-LA-DONG-GIAM (C), VS-DONG-QUA-LA-DONG-TONG (C; soát bản 4: dòng quà mang lớp `total` = chữ đậm 15px phải đỏ) |
| không dấu − ở Theo dõi đơn / Chi tiết đơn (bản 4) | VS-DAU-TRU-O-THEO-DOI-DON (C), VS-DAU-TRU-O-CHI-TIET-DON (C) |
| `docBaoGia` không trừ vào `tong` | VS-TRU-THEM-VAO-TONG |
| `docSoQua` chỉ nhận > 0 (không vẽ khi 0) | VS-HIEN-KHI-0 |
| `docSoQua` nguyên (chuỗi / lẻ → 0) | VS-DOC-CHUOI-THANH-SO, VS-DOC-SO-LE |
| dòng ở Chi tiết đơn / Theo dõi đơn / Thanh toán | BV-BO-DONG-O-CHI-TIET-DON, BV-BO-DONG-O-THEO-DOI-DON (C), BV-BO-DONG-O-THANH-TOAN (C) |
| công tắc `hien.don.qua` ở từng màn | BV-BO-CONG-TAC-O-CHI-TIET-DON, BV-BO-CONG-TAC-O-THEO-DOI-DON, BV-BO-CONG-TAC-O-THANH-TOAN |
| tên trường POS ở 3 hàm đọc | VS-DON-DOC-TRUONG-SAI-TEN, VS-DAT-DON-DOC-TRUONG-SAI-TEN, VS-BAO-GIA-DOC-TRUONG-SAI-TEN |
| Chi tiết đơn dùng chung `docSoQua` | VS-CHI-TIET-CHEP-QUY-TAC |
| manNhom gắn màn `don` / khoá `hien.don.qua` | BV-KHONG-GAN-MAN-NHOM-DON, BV-KHONG-CO-KHOA-HIEN |
| Theo dõi đơn đọc `traQua` (không số cứng, không số tổng) / không dấu − ở Thanh toán | VS-HIEN-THEO-BAO-GIA-DON (C), VS-LAY-SO-BAO-GIA-VE-DON (C), VS-HIEN-DAU-CONG (C; thêm dấu − phải đỏ) |
| dòng quà đặt SAU tờ hoá đơn POS — tờ POS không bị mất | BV-BO-TO-HOA-DON-O-THEO-DOI-DON (C), BV-BO-TO-HOA-DON-O-CHI-TIET-DON (C) |

## Soát độc lập (`/ra-soat`)
**Vòng 1** — KHÔNG ĐẠT, 10 lỗi (đột biến chỉ bắt khi có Chromium mà không khai; thiếu ca `tong` không đổi; dấu nhận Chi tiết đơn là regex suông; thiếu ca công tắc / tờ hoá đơn POS / luồng đặt đơn `vi_qr`;
dẫn dòng sai; biến `don2` thừa; `traQua` của `docDatDon` không màn nào dùng) → đã sửa cả 10 ở commit `1657972`.

**Vòng 2** — báo cáo nguyên văn tóm tắt: KHÔNG ĐẠT (nhẹ), code `src/` không thấy lỗi; 10/10 mục vòng 1 xác nhận đã sửa, riêng mục 7 mới sửa một nửa. Nghiệm thu 8/11 (thiếu A4 có lý do; K3, K4 chưa tới bước).
- LỖI: `cong_cu/thu_KHVI2b.js:262-271` — ca "tờ hoá đơn POS" ở Theo dõi đơn vô giá trị: dấu nhận `Trà Lục Bảo ×2` trùng chuỗi của danh sách món dự phòng (`TheoDoiDon.jsx:191`), nên bỏ hẳn tờ POS (`false ?`) bài vẫn xanh; ca "quà 0" bỏ kết quả `doiChu` — khuôn K1.
  → ĐÃ SỬA (commit `cfdf8aa`): dấu nhận là `Dòng riêng của tờ POS` (không trùng), ca quà 0 khẳng định `veTo`; thêm đột biến `BV-BO-TO-HOA-DON-O-THEO-DOI-DON` / `…-CHI-TIET-DON` — cả hai CHỈ bắt ở Chromium (101 đạt · 2 hỏng).
- NGHI NGỜ đã xử lý: `VS-HIEN-KHI-0` gộp ba chỗ (ghi chú: lớp vẽ `>0` ở hai màn do ca Chromium đo — soát tự thử `>=0` ở 3 màn → 26 ca hỏng); 3 đột biến công tắc "bắt ở cổng" là regex (đã ghi lưu ý ở bảng trên);
  `dot_bien_tay.js` không dọn thư mục nháp → đã thêm `rmSync`; `ke_hoach.md` còn ghi A4 → đã sửa; `trang_thai.md` thiếu mục CHƯA KIỂM và dòng Chromium → có ở báo cáo 7 mục dưới.
- Còn lại, chấp nhận: `docDatDon().traQua` không màn dùng (phiếu A1 đòi đọc; Phát hiện).

**Vòng 3** (sau phiếu bản 3 — soát độc lập trên HEAD `f9e0e98`): KHÔNG ĐẠT; nghiệm thu 7/9 (thiếu K3 chưa chạy lúc soát, K4 thử tay chờ POS). Lỗi và cách xử lý (commit `2e55e8e`):
1. `ThanhToan.jsx:297` + `GioHang.jsx:45` — `hienQua={cachTra !== 'qr'}` mà `cachTra` về 'qr' lúc `bg` = null (`datDon.js:184-187`, `ThanhToan.jsx:126-128`) → dòng quà biến rồi hiện lại khi tính lại; khẳng định "không còn nhảy" của máy sai (K1+K3+K5).
   → ĐÃ SỬA: hàm thuần `traBangTaiKhoan(dungVi, soDu)` (`datDon.js`) không đọc báo giá; ca thuần + ca đọc nguồn khoá; hành vi "đang tính lại" không dựng được trong bản dựng thử → ghi CHƯA KIỂM.
2. Giỏ hàng chỉ có regex đọc nguồn (K3): đặt `hienQua = true` mặc định → bài vẫn xanh (SÓT). → ĐÃ SỬA: ca Chromium "Giỏ hàng: không dòng quà" + đột biến `VS-GIO-HANG-MAC-DINH-HIEN-QUA` / `VS-GIO-HANG-TRUYEN-HIENQUA` tách riêng; "BẮT Ở CỔNG" của `VS-HIEN-KHI-TRA-QR` chỉ do regex → khai ở bảng + `--ca-hai`.
3. Báo cáo 7 mục / `ke_hoach.md` còn số, dẫn dòng của bản 2 → ĐÃ viết lại cùng lúc với bản 3.
4. Hai đoạn Phát hiện về `tong` / nút "Trừ ví" mâu thuẫn → gộp, ghi `## Câu hỏi` 3 (NGHI NGỜ nặng nhất của người soát: phiếu nói `tong` đã trừ quà, hợp đồng / thư POS không ghi — máy không đoán).
5. (Máy tự bắt khi chạy `--day-du`, không phải người soát) `thu_KHADMIN2` C1(e) đỏ: `GioHang.jsx` đọc `tt.qua.tra` / `hien.don.qua` nhưng `manNhom.js` tuyến `giohang` thiếu nhóm "Quà chào mừng ở đơn" → ĐÃ gắn (`manNhom.js` dòng `giohang`), bài `thu_KHVI2b` kiểm cả `giohang`, đột biến `BV-KHONG-GAN-MAN-NHOM-GIOHANG`. Lỗi sinh ra do bản 3 đưa khoá vào `BangTien`; vòng 1–2 chạy riêng `thu_KHADMIN2` lúc còn bản 2.
- NGHI NGỜ còn lại, chấp nhận: ca "không dòng" bỏ kết quả `doiChu` (hiểm hoạ thấp: cùng mock có ca dương); bài thử dài hơn ngân sách ~150 dòng phiếu (cả bản 2 + 3 + ca hồi quy soát — ghi ở CHƯA KIỂM / ngân sách).
- Sau sửa: `thu_KHVI2b.js` cổng 20 đạt · 0 hỏng (`SỐ CA thu_KHVI2b: 20`), Chromium 108 đạt · 0 hỏng; đột biến không sót; `--day-du` 96 đạt · 0 hỏng (sau sửa vòng 3, gồm `thu_KHADMIN2` 75/0). (Số đột biến mới nhất: 32, xem bảng trên.)

## Bài học
- **KHOÁ (đề xuất — ngoài Phạm vi, máy không tự làm):** khi bài thử dùng CHỮ làm dấu nhận một nhánh vẽ, phép kiểm cần bảo đảm chữ không xuất hiện ở nhánh khác; cách thử: vô hiệu nhánh đó ở bản nháp rồi chạy lại — ca vẫn xanh là ca rỗng.
  Đề xuất `tu_chay/` thêm phép kiểm bảng đột biến tay: mỗi đột biến phải ghi chế độ bắt (cổng / chỉ Chromium) — việc này máy đã tự làm trong `dot_bien_tay.js` của việc này (làm mẫu).
- **NGUYÊN TẮC (đề xuất K-mới trong `KHUON_LOI.md`, ngoài Phạm vi):** "Đã gây: KH-VI-2b — marker regex / chữ trùng làm bài xanh dù bỏ tính năng; ca đợi rồi bỏ kết quả. Dấu hiệu: bài thử `ok = await doi(...)` không dùng `ok`; dấu nhận xuất hiện ở ≥ 2 nhánh.
  Chặn: vô hiệu nhánh ở bản nháp, ca phải đỏ; khẳng định kết quả của mọi lần chờ."
- **NGUYÊN TẮC:** đột biến `replace` một lần trên chuỗi xuất hiện hai lần cho kết quả giả (chỉ vá chỗ đầu) — `vaChay` của `dot_bien_tay.js` nay báo "KHÔNG TÌM THẤY CHỖ VÁ" khi chuỗi không có; nên kiểm thêm chuỗi xuất hiện đúng một lần.
- **BỎ:** guard chặn lệnh chứa TOKEN khi bài thử chưa commit / `sed -i` / `until` — là luật hiện có, đã làm theo (commit trước, dùng Edit); không phải lỗi mới.
- **KHOÁ (đã làm trong Phạm vi, vòng 3):** tham số điều khiển hiển thị mà màn khác không truyền (`hienQua` của Giỏ hàng) có ca HÀNH VI ở màn không truyền + đột biến "đặt mặc định true" (ca đỏ trước: SÓT 105 đạt · 0 hỏng → sau thêm ca: 106 đạt · 2 hỏng).
- **NGUYÊN TẮC (đề xuất, ngoài Phạm vi):** điều kiện hiển thị của một khối phải dựa trên nguồn CÙNG nguồn với dữ liệu khối đọc; biến suy từ dữ liệu "mới nhất" (`cachTra` ← `bg`) lệch khi khối đọc dữ liệu "cũ mờ" (`bgCu`) lúc tính lại → dùng đầu vào gốc (công tắc, số dư) và ca thử có trạng thái "đang tính lại".
- **NGUYÊN TẮC (đề xuất, ngoài Phạm vi):** khẳng định "POS đã làm X trong trường Y" (vd "`tong` đã trừ quà") phải kèm trích hợp đồng; chỉ có phiếu của chat App KH thì ghi `## Câu hỏi` (đã làm: Câu hỏi 3), không viết "với POS thật số liệu tự cộng đúng".
- **NGUYÊN TẮC (đề xuất, ngoài Phạm vi):** khi phiếu đổi bản, `trang_thai.md` (báo cáo 7 mục, bảng đột biến, dẫn dòng), `ke_hoach.md`, `doi_chieu_demo.md`, `bang_chung_do.txt` viết lại CÙNG LÚC; đề xuất phép kiểm "mọi số trong báo cáo = số trong `ket_qua_dot_bien.txt` / `bang_chung_do.txt`".
- **KHOÁ (đã làm, soát bản 4 vòng 1):** phiếu đòi đặc tả trình bày ("chữ thường cỡ dòng phụ") → ca khoá LỚP CSS ở đúng chỗ (không `total`, không `discount`) + đột biến `VS-DONG-QUA-LA-DONG-TONG` (trước: Chromium 108 · 0 hỏng = lọt; sau: 107 · 1 hỏng). Tài liệu ghi cỡ chữ mà không có ca là khẳng định không căn cứ (K1).
- **NGUYÊN TẮC (đề xuất, ngoài Phạm vi):** đổi bản phiếu thì `grep` mọi chuỗi cũ ("trên Tổng cộng", "−X", "dòng giảm", tên khối) trong CHÚ THÍCH code, bài thử, `ke_hoach.md` — lần này `ThanhToan.jsx:296`, `datDon.js:190`, `ke_hoach.md:35` sót vì chỉ viết lại bảng đột biến + báo cáo. Khoá gợi ý: `HEAD ĐÃ KIỂM` phải sau commit `src/` cuối; số `--day-du` / cổng trong báo cáo phải đi kèm commit của lần chạy (số vòng cũ không dùng cho bản mới).
- Phiếu-vs-bài-cũ: phiếu A4 mâu thuẫn `thu_KHKHOP1` / `thu_KHMUA1b` — đề xuất chat soạn phiếu chạy thử phiếu với `npm test` của bài cũ trước khi giao (ghi `## Bài thử cũ sửa` ngay trong phiếu).

## Soát độc lập — bản 4 (`/ra-soat`, agent độc lập, soát trên `9f80e41`)
Kết quả báo cáo: **KHÔNG ĐẠT (nhẹ)** — `src/` đúng bản 4, không lỗi hành vi / tiền; còn 1 ca bài thử lọt đột biến + chữ / tài liệu cũ của bản 3. Chép nguyên các lỗi + cách xử lý (vòng sửa 1 của lần chạy này, commit `123a4dc` + commit hồ sơ sau):
1. `thu_KHVI2b.js` ca A2 vi + `doi_chieu_demo.md:11` (K3): đột biến dòng quà mang lớp `total` (chữ 15px đậm) mà bài vẫn XANH (Chromium 108 · 0). ĐÃ SỬA: ca kiểm thêm "không lớp `total`" (cùng ca với `discount`); đột biến mới `VS-DONG-QUA-LA-DONG-TONG` — Chromium 107 đạt · 1 hỏng (bắt), cổng GitHub không bắt (chỉ vẽ màn, hợp §9). Số `SỐ CA` không đổi (20).
2. `ke_hoach.md:35` (K4): hàng A2 còn chữ bản 3 "Trả bằng Quà chào mừng −20.000đ" → ĐÃ viết lại theo bản 4.
3. `ThanhToan.jsx:296` (K4/K1): chú thích "trên Tổng cộng" trái code → ĐÃ sửa ("ngay DƯỚI Tổng cộng, không dấu −").
4. `datDon.js:190` (chữ cũ "Trả bằng Quà chào mừng") và `thu_KHVI2b.js:257` (chú thích "−20.000đ") → ĐÃ sửa.
5. `trang_thai.md` `HEAD ĐÃ KIỂM: d48e6c6` + mục "Cổng chay" là của bản 3 (K1): ĐÃ chạy lại `npm test`, `--day-du` và cổng `chay` trên HEAD mới, ghi kết quả + dòng `HEAD ĐÃ KIỂM` mới ở CUỐI file (dòng cũ giữ nguyên, thêm dòng mới); báo cáo mục 3 ghi số của lần chạy này.
6. `trang_thai.md:49` "19 đột biến" lỗi thời → ĐÃ viết lại: 32 đột biến, 20 cổng + 12 Chromium, 0 sót (`ket_qua_dot_bien.txt` = `ket_qua_ca_hai.txt` chép từ lần chạy `--ca-hai` mới).
7. Tham chiếu treo `## Soát độc lập — bản 4` → chính mục này.
NGHI NGỜ của người soát (giữ nguyên): ca "không dòng" bỏ kết quả chờ ở ca âm (ca dương cùng bài sẽ đỏ — đã chấp nhận ở vòng 3); `trang_thai.md` Câu hỏi 3 / Phát hiện cũ còn chữ "dòng giảm / −20.000" nhưng đã gắn nhãn "ĐÃ TRẢ LỜI bản 4 / lịch sử"; dòng quà mờ 0,45 ở `.cho-mo` (đúng ý "báo giá cũ mờ", `src/giaoDien/cho.css:8-9`); chỉ ca Chromium 390×844, 360 / 430 chỉ chụp ảnh.
CHƯA SOÁT ĐƯỢC (theo người soát): chưa chạy lại đột biến / `npm test` / cổng (đã chạy ở phiên chính, xem trên); chưa xem 6 ảnh còn lại; hành vi "đang tính lại" không dựng được; chưa thử POS thật, Zalo, cỡ chữ to.
BÀI HỌC của người soát (đã vào mục `## Bài học`): (1) đổi bản phiếu thì `grep` chuỗi cũ ("trên Tổng cộng", "−X", "dòng giảm", tên khối) cả trong chú thích code, bài thử, `ke_hoach.md` — không chỉ bảng đột biến và báo cáo; (2) `HEAD ĐÃ KIỂM` phải sau commit `src/` cuối, số `--day-du` / cổng phải đi kèm commit; (3) phiếu đòi đặc tả trình bày ("chữ thường cỡ dòng phụ") thì bài thử phải khoá lớp CSS ở đúng chỗ đó.

## Báo cáo 7 mục
1. **VIỆC:** KH-VI-2b — hiện số Quà chào mừng POS trả: Thanh toán (bản 4: POS KHÔNG trừ quà vào `tong`) dòng THÔNG TIN "Trong đó trả bằng Quà chào mừng X" ngay DƯỚI "Tổng cộng", không dấu − (`vi` / `vi_qr`, `qua_chao_mung_dung_duoc` > 0); Theo dõi đơn + Chi tiết đơn "Đã trả bằng Quà chào mừng X" (`tra_qua_chao_mung` > 0). App không tự tính; `tong` không đổi.
2. **ĐÃ SỬA:** `src/datDon.js` (`docSoQua` + 3 chỗ đọc + `traBangTaiKhoan`), `src/pages/GioHang.jsx` (`BangTien` thêm `hienQua`: dòng quà thông tin TRONG bảng, NGAY DƯỚI "Tổng cộng"), `src/pages/ThanhToan.jsx` (truyền `hienQua`, bỏ thẻ riêng), `TheoDoiDon.jsx`, `Don.jsx`,
   `src/noiDung/nd/viTien.js` (2 chữ + công tắc `hien.don.qua`), `src/noiDung/manNhom.js` (nhóm "Quà chào mừng ở đơn" gắn Giỏ hàng, Thanh toán, Theo dõi đơn, Chi tiết đơn); bài thử `cong_cu/thu_KHVI2b.js`; `viec/KH-VI-2b/` (kế hoạch, bằng chứng đỏ, đột biến, đối chiếu demo, ảnh 390/360/430). Không CSS mới, không thư viện mới.
   Nghiệm thu (phiếu bản 4): **A1 có** (`datDon.js` `docSoQua` + `docBaoGia`/`docDatDon`/`docDon`, `Don.jsx` gọi `docSoQua`, bài `thu_KHVI2b.js` Phần 1) · **A2 có** (`GioHang.jsx` BangTien `hienQua` — `.summary-row` thường NGAY DƯỚI `.summary-row.total`, không `discount`, không dấu −; `ThanhToan.jsx` `hienQua={traBangTaiKhoan(dungVi, soDu)}`;
   ca Chromium vi / vi_qr / QR / đổi cách trả không gọi lại báo giá / dòng nằm TRONG bảng dưới Tổng cộng, không dấu −, không lớp discount; Giỏ hàng không dòng) · **A3 có** (`TheoDoiDon.jsx`, `Don.jsx`: ca có quà, 0 / thiếu / lạ, huỷ, `vi_qr` 0→số, luồng đặt đơn, tờ hoá đơn POS) ·
   **A4 BỎ theo bản 3** (không ghi `canTuPos.js`; không sửa `thu_KHKHOP1.js` / `thu_KHMUA1b.js`) · **K1 có** (đỏ → xanh) · **K2 có** (32 đột biến, 0 sót) · **K3** có (xem mục 3, cổng `chay` ở cuối file) · **K4 CHƯA KIỂM** (thử tay sau khi POS bật quà).
3. **BÀI THỬ:** `thu_KHVI2b.js` — gốc (bản 2): cổng 2 đạt · 16 hỏng, Chromium 75 · 28; đỏ trên bản 2 với bài bản 3: cổng 17 · 2, Chromium 101 · 4; đỏ trên code bản 3 (`b56f92e`) với bài bản 4: cổng 19 · 1, Chromium 104 · 4; sau sửa: cổng **20 đạt · 0 hỏng** (`SỐ CA cong_cu/thu_KHVI2b.js: 20`), Chromium **108 đạt · 0 hỏng** (kết quả phần trình duyệt, CLAUDE.md §9; chạy lại sau vòng 1: vẫn 108 · 0);
   đột biến tay 32/32 bắt (20 cổng + 12 chỉ Chromium; `--ca-hai` đo thêm); sau soát bản 4 vòng 1 (src/ cuối `123a4dc`, chạy trên `4a2adce`, máy có Chromium): `npm test` **93 đạt · 0 hỏng**, `--day-du` **96 đạt · 0 hỏng** (gồm `thu_KHADMIN2`, `thu_KHMUA1b`, `thu_KHKHOP1` không đổi). Ảnh: `so_anh/` (tt_qua_vi, tt_qua_vi_qr, don_qua_theodoi, don_qua_chitiet × 390/360/430; xem tt_qua_vi.png, tt_qua_vi_qr_360.png).
4. **ĐÃ RÀ K4:** `grep` mọi chỗ đọc `tra_qua_chao_mung` / `qua_chao_mung_dung_duoc` trong `src/`: đọc ở `datDon.js` (3 hàm) và `Don.jsx` (đọc thô → cùng gọi `docSoQua`, một quy tắc một hàm; bài khoá "đúng một chỗ"). `GET /don` (Lịch sử đơn) không nằm trong bản hẹn → Phát hiện. Không còn đường song song bỏ sót đã biết.
5. **CHƯA KIỂM:** (a) hành vi với POS thật — chỉ thử với POS giả (Playwright `route`); POS chưa bật quà (K4: thử tay 1–3 thao tác sau khi bật); (b) 12/32 đột biến (vẽ màn) chỉ bắt ở Chromium, GitHub (không Chromium) không bắt — hợp §9; trạng thái "đang tính lại" (bg = null, bảng mờ) của Thanh toán KHÔNG dựng được trong bản dựng thử → dòng quà không nhảy chỉ khoá bằng ca đọc nguồn + hàm thuần `traBangTaiKhoan`, chưa thấy bằng mắt;
   (c) so ảnh với demo: demo không có màn quà → chỉ so khối lân cận (`doi_chieu_demo.md`), 360/430 chỉ chụp, không so điểm ảnh; (d) trình duyệt Zalo, cỡ chữ máy to — chưa thử thật; (e) /admin Chế độ sửa thật — chỉ kiểm danh mục + `manNhom` (`thu_KHADMIN2` 30/0);
   (f) **Câu hỏi 3 đã được bản 4 trả lời (POS không trừ quà vào `tong`)** và đã làm; còn lại: nút "Trừ ví {tong}" hiện nguyên `tong` — số rút ví thật do POS (Phát hiện); (g) soát độc lập bản 4: xem mục `## Soát độc lập — bản 4`; (h) bài thử ~300 dòng, vượt ngân sách phiếu (~150) vì ca hành vi 3 màn + hồi quy soát. Thử tay (1–3 thao tác): đăng nhập tài khoản có Quà chào mừng → Thanh toán chọn trả bằng tài khoản → thấy "Tổng cộng" rồi dòng nhỏ "Trong đó trả bằng Quà chào mừng X" bên dưới (không dấu −); đặt đơn → Theo dõi đơn thấy "Đã trả bằng Quà chào mừng X" sau khi POS trả số.
6. **GIT:** nhánh `viec/KH-VI-2b`, đã push `origin/viec/KH-VI-2b`; không merge, không PR. Commit sửa vòng 1 `1657972`, vòng 2 `cfdf8aa`, bản 3 `1beca98` / `55db813`, vòng 3 `2e55e8e` / `bdc74af`, bản 4 `286dda4` / `57aa221` / `5ce47bb` / `5b2c495`; commit cuối chỉ đổi `viec/KH-VI-2b/**` (dòng `HEAD ĐÃ KIỂM`).
7. **BÀI HỌC:** xem mục `## Bài học` trên.

## Cổng `chay` (bước 11.4)
Lệnh: `node tu_chay/cong.js chay . 5a30779 HEAD viec/KH-VI-2b` (mốc 5a30779 = HEAD lúc mở việc sau khi gộp main, để loại nhiễu A6 / A10 của các commit gộp từ main; mốc `4eda0f1^` ra hàng trăm dòng nhiễu).
- Lần 1 (máy có Chromium, KHÔNG đặt `KHONG_TRINH_DUYET`, HEAD `c6b0a9a`): `✗ [A13] npm test đỏ`, `✗ [A13] --day-du đỏ` (cổng chỉ in 20 dòng cuối, không thấy bài hỏng; `npm test` riêng và `--day-du` riêng cùng mã đều XANH 93/0 và 96/0 — chưa tìm ra nguyên nhân, nghi bài có phần Chromium chạy trong bản sao sạch của cổng quá giờ / tranh CPU),
  `✗ [A16] bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHVI2b.js: <N>"` (ghi sai tên bài — ĐÃ SỬA ở `d48e6c6`: dòng đúng khuôn `SỐ CA cong_cu/thu_KHVI2b.js: 20`).
- Lần 2 (đúng điều kiện GitHub: `KHONG_TRINH_DUYET=1`, HEAD `d48e6c6`): **`✓ CỔNG CHẠY ĐẠT`**.
- CHƯA KIỂM: cổng chạy KHÔNG đặt `KHONG_TRINH_DUYET=1` (có Chromium) vẫn đỏ A13 lần 1, chưa chạy lại; GitHub chạy không Chromium nên theo lần 2.

HEAD ĐÃ KIỂM: d48e6c6

## Cổng `chay` — bản 4 sau soát vòng 1 (bước 11.4, lần chạy mới)
Lệnh: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 5a30779 HEAD viec/KH-VI-2b`, đứng ở HEAD `d2304be`, cây sạch (đúng điều kiện GitHub, không Chromium) → **`✓ CỔNG CHẠY ĐẠT`**.
Các dòng `HEAD ĐÃ KIỂM: d48e6c6` và mục "Cổng `chay`" ở trên là của bản 3 (lịch sử); dòng cuối file là của lần chạy này. Commit đổi `src/` cuối cùng của việc: `123a4dc` (chỉ chú thích), trước `d2304be`.
CHƯA KIỂM: cổng chạy CÓ Chromium (không đặt `KHONG_TRINH_DUYET`) — lần 1 bản 3 từng đỏ A13 chưa rõ nguyên nhân, chưa chạy lại; `npm test` 93/0 và `--day-du` 96/0 riêng lẻ có Chromium đều xanh.

HEAD ĐÃ KIỂM: d2304be
