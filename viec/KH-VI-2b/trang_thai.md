# KH-VI-2b — trạng thái

## Đồng bộ lúc mở phiên (bước 1)
- Nhánh `viec/KH-VI-2b`; HEAD = FETCH_HEAD = `5a30779` (không kéo, đã đủ commit).
- `git log --oneline -3` lúc mở:
  - `5a30779 Merge main vao viec/KH-VI-2b (co KH-VI-2)`
  - `7abd353 TIEN-DO: KH-VI-2 xong (chat gop 05.12, --day-du 95/0); KH-VI-2b mo may`
  - `532d663 Merge viec/KH-VI-2: Qua chao mung trong Vi + chi co tien qua khong bat PIN (chat tu gop 05.12)`
- Commit `PHIEU: KH-VI-2b` có (`4eda0f1` bản 1, `04f82b3` bản 2).

## Câu hỏi
1. **Vị trí dòng ở Thanh toán.** Phiếu mục 1 viết "thêm dòng … ngay trên dòng tổng phải trả từ tài khoản". Bảng tiền (`BangTien`) nằm ở `src/pages/GioHang.jsx` — NGOÀI phạm vi phiếu
   (chỉ cho `ThanhToan.jsx`…). Đã làm phương án trong phạm vi: một thẻ `.card.bang-tien` ngay DƯỚI bảng tiền (một dòng "Trả bằng Quà chào mừng −X"). Nếu chủ quán muốn dòng nằm TRONG bảng,
   ngay trên "Tổng cộng": thêm tham số `dongQua` cho `BangTien` (~4 dòng, sửa `GioHang.jsx`) — cần phiếu mở rộng phạm vi. Cũng cần chốt nghĩa của "dòng tổng phải trả từ tài khoản" nếu khác "Tổng cộng".
2. **A4 (canTuPos) KHÔNG làm được trong phạm vi hiện tại.** Phiếu A4 muốn hai trường `co: false` (`qua_chao_mung_dung_duoc` ở `POST /gio/bao-gia`, `tra_qua_chao_mung` ở `POST /don` + `GET /don/:ma`). Hai bài cũ chặn:
   - `cong_cu/thu_KHKHOP1.js:50-52` (A2): mục POST/PUT BẮT BUỘC `truong` rỗng, nhưng mục `co:false` trên cửa đã có trong hợp đồng chỉ hợp lệ khi `truong` không rỗng + `moi` → hai mục POST không thể ghi.
   - `cong_cu/thu_KHMUA1b.js:51-52` (A2): mục `moi` trên `GET /don/:ma` chỉ cho `viec_pos` HD-KH-1 / SOHD-1 / HUY-1 / TOPPING-1. Mục `GET /don/:ma` `don.tra_qua_chao_mung` (`viec_pos: 'VI-QUA-2'`) làm bài này đỏ
     (`npm test` 92 đạt · 1 hỏng, ca `don_qua_chao_mung`) → ĐÃ GỠ mục, `src/kiemKhop/canTuPos.js` về đúng bản gốc.
   Muốn làm A4: chủ quán thêm `## Bài thử cũ sửa` vào phiếu cho `thu_KHMUA1b.js` (thêm 'VI-QUA-2' vào danh sách ngoại lệ) và `thu_KHKHOP1.js` (cho phép mục POST có `truong`), hoặc bỏ A4.

## Phát hiện (ngoài phạm vi, không sửa)
- Nút trả ở Thanh toán (`tt.nut.vi` "Trừ ví {tong}", `src/pages/ThanhToan.jsx:221`) hiện nguyên `tong`; khi POS trừ quà, số thật rút từ ví ít hơn `tong` (quà trừ trước). Dòng quà mới nói rõ phần
  quà, nhưng chữ nút có thể gây hiểu nhầm — chủ quán / POS chốt cách POS trả "số trừ ví" để App đổi chữ nút (App không tự tính, K3).
- `GET /don` (danh sách, Lịch sử đơn) chưa nằm trong bản hẹn VI-QUA-2 → không vẽ quà ở danh sách.

## Bảng chỗ vá → đột biến (`dot_bien_tay.js`, 17 đột biến thường + 2 chạy kèm `--trinh-duyet`; mỗi cái làm `thu_KHVI2b.js` đỏ, đối chứng xanh)
| Chỗ vá | Đột biến |
|---|---|
| `ThanhToan.jsx` điều kiện `cachTra !== 'qr'` | VS-HIEN-KHI-TRA-QR |
| `docBaoGia` không trừ vào `tong` | VS-TRU-THEM-VAO-TONG |
| `docSoQua` chỉ nhận > 0 (không vẽ khi 0) | VS-HIEN-KHI-0, VS-DOC-AM |
| `docSoQua` nguyên (chuỗi / lẻ → 0) | VS-DOC-CHUOI-THANH-SO, VS-DOC-SO-LE |
| dòng ở Chi tiết đơn / Theo dõi đơn / Thanh toán | BV-BO-DONG-O-CHI-TIET-DON, BV-BO-DONG-O-THEO-DOI-DON, BV-BO-DONG-O-THANH-TOAN |
| tên trường POS ở 3 hàm đọc | VS-DON-DOC-TRUONG-SAI-TEN, VS-DAT-DON-DOC-TRUONG-SAI-TEN, VS-BAO-GIA-DOC-TRUONG-SAI-TEN |
| Chi tiết đơn dùng chung `docSoQua` | VS-CHI-TIET-CHEP-QUY-TAC |
| manNhom gắn màn `don` / khoá `hien.don.qua` | BV-KHONG-GAN-MAN-NHOM-DON, BV-KHONG-CO-KHOA-HIEN |
| Theo dõi đơn đọc `traQua` (không số cứng) / dấu − | VS-HIEN-THEO-BAO-GIA-DON, VS-HIEN-DAU-CONG |
