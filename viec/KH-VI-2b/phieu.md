# KH-VI-2b — Thanh toán + chi tiết đơn: dòng "Trả bằng Quà chào mừng −X"

<!-- Chat App KH soạn 04.12.2026 19:30. **Sonnet**, KHÔNG chờ duyệt kế hoạch (chỉ hiện số POS trả; POS tính tiền). BẮT ĐẦU SAU KH-VI-2 gộp (cùng sửa Thanh toán) — gộp T3 08 – T4 09 (POS VI-QUA-2 dự kiến T3 08).
     Nguồn: BẢN HẸN POS VI-QUA-2 `thiet_ke/trao_doi/TRA_LOI_POS_04122026.md` mục 1.1 (chưa vào hợp đồng). Đọc hợp đồng "Ghi chú v32"; `src/datDon.js`, `src/pages/ThanhToan.jsx`, `src/pages/Don.jsx`, `src/pages/TheoDoiDon.jsx`, `src/noiDung/nd/viTien.js`. -->

## Quyết định + hợp đồng
1. `POST /gio/bao-gia` → `qua_chao_mung_dung_duoc`. Ở Thanh toán: khi khách CHỌN trả bằng tài khoản (`vi` / `vi_qr`) VÀ số > 0 → thêm dòng "Trả bằng Quà chào mừng −X" ngay trên dòng tổng phải trả từ tài khoản. Chọn cách trả khác / 0 / thiếu → không vẽ.
2. `POST /don` (thành công) + `GET /don/:ma` → `tra_qua_chao_mung` > 0 → dòng "Đã trả bằng Quà chào mừng X" ở xác nhận đơn và chi tiết đơn. 0 / thiếu → không vẽ.
3. App KHÔNG tự trừ, không tính lại; không đổi `tong`. Đơn thẻ / nạp / gift card / gói: POS trả 0 → không vẽ (App không tự đoán loại đơn).
4. Chữ mới sửa được ở /admin (`nd/viTien.js` hoặc nhóm Thanh toán), gắn `manNhom.js` nếu cần.

## Nghiệm thu
- A1 `datDon.js` đọc hai trường (số nguyên ≥ 0, kiểu lạ → 0).
- A2 Thanh toán: dòng hiện / ẩn theo cách trả đang chọn (đổi cách trả → dòng đổi ngay, không gọi lại báo giá nếu không cần).
- A3 Xác nhận đơn + chi tiết đơn đúng mục 2.
- A4 `src/kiemKhop/canTuPos.js`: hai trường `co: false` (đổi khi vào hợp đồng).

## Kiểm
- K1 Bài mới `cong_cu/thu_KHVI2b.js` (cả `KHONG_TRINH_DUYET=1`): đủ ca (vi / vi_qr / qr; 0; thiếu; kiểu lạ); Chromium 390×844. Đỏ trên gốc.
- K2 `dot_bien_tay.js` ≥ 4 (hiện khi trả QR · trừ thêm vào tổng · hiện khi 0 · bỏ dòng ở chi tiết đơn), mỗi cái ĐỎ, đối chứng XANH.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay`; ảnh 390 vào `so_anh/`; `HEAD ĐÃ KIỂM`.
- K4 Thử tay (sau POS bật quà): khách mới có quà → giỏ → trả bằng tài khoản → thấy dòng quà.

## Phạm vi
- viec/KH-VI-2b/**
- src/datDon.js
- src/pages/ThanhToan.jsx
- src/pages/TheoDoiDon.jsx
- src/pages/Don.jsx
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- src/kiemKhop/canTuPos.js
- src/giaoDien/*.css
- cong_cu/thu_KHVI2b.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt
- src/pages/GioHang.jsx

## Ngân sách
~50 dòng + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `thiet_ke/**`, `CHECKLIST_CODE.md`, `tu_chay/**`, `public/**`, `index.html`; không sửa kho POS / kho iPhone. Không bịa trường ngoài bản hẹn / hợp đồng — thiếu → `## Câu hỏi`.
- Chỉ push `git push -u origin viec/KH-VI-2b`. Không đụng `main`, không merge, không tạo PR.

## Bản 2 (chat App KH, 05.12.2026 12:30) — POS VI-QUA-2 ĐÃ XONG (thư đính chính 05.12 mục 2, gộp POS từ CN 06; nhánh ghi hợp đồng v35 tạm)
- Tên trường đúng như bản 1: `POST /gio/bao-gia` `qua_chao_mung_dung_duoc`; `POST /don`, `GET /don/:ma` `tra_qua_chao_mung`.
- **Lưu ý `vi_qr`** (tài khoản + QR): lúc vừa đặt, `POST /don` trả `tra_qua_chao_mung = 0` (đơn chưa chốt); sau khi tiền QR về, `GET /don/:ma` mới có số đúng → màn xác nhận ngay sau đặt KHÔNG vẽ dòng (0 = không vẽ, đúng luật bản 1); chi tiết / theo dõi đơn đọc lại `GET /don/:ma` mới hiện. KHÔNG tự lấy `qua_chao_mung_dung_duoc` của báo giá để vẽ thay ở màn đơn.
- Đơn huỷ / hoàn vẫn có số đã trừ lúc trả → hiện như POS trả (không tự giấu).
- Thêm ca thử: `vi_qr` vừa đặt 0 → không vẽ; `GET /don/:ma` sau khi trả > 0 → vẽ; đơn huỷ có số → vẽ.
Bắt đầu SAU KH-VI-2 gộp (chat báo).

## Bản 3 (chat App KH, 05.12.2026 19:30 — trả lời Câu hỏi 1–2, chủ quán giao chat duyệt thay)
- Câu 1: dòng "Trả bằng Quà chào mừng −X" nằm TRONG bảng tiền, ngay TRÊN dòng "Tổng cộng" (cùng kiểu các dòng giảm) — đã thêm `src/pages/GioHang.jsx` vào Phạm vi: thêm tham số `dongQua` cho `BangTien` (~4 dòng). BỎ thẻ `.card.bang-tien` riêng bên dưới. "Dòng tổng phải trả từ tài khoản" = "Tổng cộng" (POS đã trừ quà trong `tong` khi trả bằng tài khoản — App KHÔNG trừ thêm).
- Câu 2: BỎ A4 (không ghi `canTuPos.js` cho hai trường này) — chat thêm khi chép hợp đồng POS có VI-QUA-2. Không sửa `thu_KHKHOP1.js`, `thu_KHMUA1b.js`.
Làm tiếp: `/lam-viec KH-VI-2b tiep`.

## Bản 4 (chat App KH, 06.12.2026 11:45 — trả lời Câu hỏi 3 của máy; chủ quán giao chat duyệt thay)
**Câu 3 — POS KHÔNG trừ quà vào `tong`.** Chat đã đọc code POS (`server/utils/donApp.js` dòng 261–264, 305: `tong: ct.total`, `qua_chao_mung_dung_duoc =
quaDungDuoc(…, ct.total)`) và hợp đồng "Ghi chú v34" (`thiet_ke/HOP_DONG_API_KH.md` bản POS dòng 138–139: quà = nhỏ hơn của quà còn hạn và PHẦN TÀI KHOẢN
SẼ GIỮ = nhỏ hơn của số dư khả dụng và `tong`). Quà là MỘT PHẦN của tiền trả bằng tài khoản, KHÔNG phải khoản giảm. Bản 3 (dòng "−X" TRÊN Tổng cộng) là sai
của chat → bảng không cộng ra.

### Sửa (thay Câu 1 của bản 3)
1. Thanh toán: dòng quà dời xuống **NGAY DƯỚI "Tổng cộng"**, là dòng THÔNG TIN: **không dấu −, không lớp `discount`**, chữ thường cỡ dòng phụ:
   "Trong đó trả bằng Quà chào mừng  20.000đ". Điều kiện hiện giữ nguyên (trả bằng tài khoản + `quaDung > 0` + `hien.don.qua`). `tong` vẫn không đổi.
2. `src/noiDung/nd/viTien.js`: `tt.qua.tra` macDinh → `Trong đó trả bằng Quà chào mừng`; tên mục → "Thanh toán, trả bằng tài khoản: dòng dưới Tổng cộng —
   phần tài khoản trả bằng quà (số tiền hiện sau chữ này)".
3. Theo dõi đơn + Chi tiết đơn ("Đã trả bằng Quà chào mừng X"): giữ như bản 3 (không dấu −). Kiểm lại cho chắc không có dấu −.
4. Bài thử + đột biến đổi theo: A2 "dòng nằm NGAY DƯỚI Tổng cộng, không dấu −"; đột biến `VS-DONG-QUA-SAU-TONG-CONG` → đảo thành dời dòng LÊN TRÊN Tổng cộng
   phải đỏ; `VS-HIEN-DAU-CONG` → thêm dấu "−" phải đỏ. Giữ ca "`tong` không đổi". Ảnh so_anh/ chụp lại 3 cỡ. Cập nhật `SỐ CA` nếu đổi số ca.

Phạm vi, Ngân sách, Cấm: như bản 3. Làm tiếp: `/lam-viec KH-VI-2b tiep`.
