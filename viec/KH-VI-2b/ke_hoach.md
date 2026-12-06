# KH-VI-2b — kế hoạch

Đã đọc (code thật): `src/datDon.js:63-123` (docBaoGia / docDatDon / docDon), `src/pages/ThanhToan.jsx:126-128,296` (`cachTra` tính từ `dungVi` + số dư; `<BangTien>`),
`src/pages/GioHang.jsx:29-52` (BangTien — tệp NGOÀI phạm vi), `src/pages/TheoDoiDon.jsx:196-205` (khối tổng + hoá đơn POS), `src/pages/Don.jsx:51-85` (ChiTietDon đọc `layChiTietDon`
THẲNG, không qua `docDon`), `src/dungDatDon.js:41` (Theo dõi đơn = `GET /don/:ma` qua `docDon`; sau `POST /don` App chuyển thẳng sang màn này — `xong(don)` không vẽ số nào từ thân `POST /don`),
`src/kiemKhop/canTuPos.js`, `cong_cu/thu_KHKHOP1.js:46-55` (luật hai chiều của bảng "cần từ POS"), `src/noiDung/manNhom.js`, `viec/KH-VI-2/` (khuôn bài thử + đột biến tay),
`thiet_ke/trao_doi/TRA_LOI_POS_04122026.md` mục 1.1 + `DINH_CHINH_POS_GUI_APPKH_05122026.md` (tên trường; chưa vào hợp đồng).

## Phần 1 — đọc hai trường (A1)
- A: `datDon.js` thêm MỘT hàm `docSoQua(x)` (số nguyên ≥ 0; kiểu lạ / âm / lẻ / chuỗi → 0) + 3 dòng: `docBaoGia` → `quaDung`, `docDatDon` → `traQua`, `docDon` → `traQua`.
  `Don.jsx` đọc thô `layChiTietDon` nên gọi cùng `docSoQua(don.tra_qua_chao_mung)` (MỘT quy tắc — một hàm). ~8 dòng.
- B: chuyển `Don.jsx` sang `docDon` — đổi cả kiểu dữ liệu của màn (m.so_luong → soLuong…), nhiều dòng hơn, rủi ro hồi quy. Chọn A.

## Phần 2 — Thanh toán (A2)
- Điều kiện vẽ (bản 3 + soát vòng 3): `traBangTaiKhoan(dungVi, soDu)` (ví bật + số dư > 0; không đọc báo giá) VÀ `bg.quaDung > 0` — đổi công tắc → vẽ lại, KHÔNG gọi lại báo giá. Không tự đoán loại đơn (thẻ / nạp POS trả 0).
- A (bản 2, ĐÃ BỎ): vẽ trong `ThanhToan.jsx`, thẻ `.card.bang-tien` riêng ngay dưới `BangTien`. ~3 dòng.
- B (phiếu bản 3 chọn, đã làm): tham số `hienQua` cho `BangTien` (`GioHang.jsx`) — dòng TRONG bảng; `ThanhToan.jsx` truyền `hienQua={traBangTaiKhoan(dungVi, soDu)}`; Giỏ hàng không truyền.
  Số lấy từ `bg.quaDung` của chính bảng (cả báo giá cũ mờ khi đang tính lại). ~4 dòng.
- **Bản 4 (06.12, thay vị trí / kiểu của bản 3):** POS KHÔNG trừ quà vào `tong` → dòng quà là dòng THÔNG TIN `.summary-row` thường, không dấu −, không lớp `discount`, NGAY DƯỚI "Tổng cộng", chữ "Trong đó trả bằng Quà chào mừng". Chỉ đổi 1 dòng JSX + 1 chữ mặc định + bài thử / đột biến.

## Phần 3 — Xác nhận đơn + chi tiết đơn (A3)
- `TheoDoiDon.jsx` (màn sau khi đặt, đọc `GET /don/:ma` mỗi 3 giây khi chờ trả → `vi_qr` có số khi tiền QR về) và `Don.jsx` (Chi tiết đơn): `traQua > 0` → `.summary-row` "Đã trả bằng Quà chào mừng X"
  dưới tổng (đơn huỷ / hoàn cũng hiện — POS trả sao hiện vậy). Số `POST /don` đọc vào `docDatDon` (A1) nhưng KHÔNG dùng để vẽ (bản 2: vi_qr lúc đặt luôn 0; không lấy số báo giá vẽ thay).
- Chữ: một nhóm mới "Quà chào mừng ở đơn" (`manNhom.js` gắn vào `thanhtoan`, `theodoi`, `don`): `tt.qua.tra`, `vt.qua.daTra` (dùng chung hai màn đơn), `hien.don.qua` (ẩn / hiện cả ba dòng). Số tiền dùng khoá chỗ POS sẵn có (`gio.tien`, `td.tien`, `dh.tien`).

## Phần 4 — canTuPos (A4)
- **KẾT QUẢ (đã đổi so với kế hoạch đầu): KHÔNG làm A4.** Kế hoạch đầu định thêm dòng `GET /don/:ma` (`co: false, moi: true, viec_pos: 'VI-QUA-2'`), nhưng khi chạy `npm test` bài cũ
  `thu_KHMUA1b.js:51-52` đỏ (mục `moi` trên `GET /don/:ma` chỉ cho 4 việc POS cũ) → đã GỠ dòng, `canTuPos.js` về bản gốc. Hai dòng POST (`/gio/bao-gia`, `/don`) cũng không thêm được:
  `thu_KHKHOP1.js:57` (POST/PUT phải `truong` rỗng) + `:50-52` (`co:false` chỉ hợp lệ khi `truong` không rỗng). Sửa bài cũ cần `## Bài thử cũ sửa` do chủ quán thêm vào phiếu → `trang_thai.md › Câu hỏi 2`.

## Ca thử ↔ nghiệm thu (`cong_cu/thu_KHVI2b.js`; Phần 1 luôn chạy, Phần 2 Chromium 390×844)
| Nghiệm thu | Ca |
|---|---|
| A1 | P1: `docBaoGia` / `docDatDon` / `docDon` với 20000, 0, thiếu, null, '20000', -5, 2000.5, NaN, {}, [] → 20000 hoặc 0; `Don.jsx` gọi `docSoQua` (đọc nguồn) |
| A2 | Chromium /thanhtoan: `vi` (số dư đủ) + 20000 → dòng thông tin "Trong đó trả bằng Quà chào mừng 20.000đ" ngay dưới Tổng cộng (bản 4: không dấu −, không lớp discount / total); `vi_qr` (số dư thiếu) → hiện; tắt công tắc ví (`qr`) → mất ngay, số lần gọi `/gio/bao-gia` KHÔNG tăng; bật lại → hiện lại; 0 / thiếu / kiểu lạ → không; không số dư (qr cố định) → không |
| A3 | Chromium /don/:ma (Theo dõi) + /taikhoan/donhang/:ma (Chi tiết): >0 → "Đã trả bằng Quà chào mừng 20.000đ"; 0 / thiếu / lạ → không; đơn huỷ có số → hiện; `vi_qr` cho_tra số 0 rồi POS đổi 20000 → hiện sau lần hỏi lại; `tong` không đổi |
| A4 | KHÔNG LÀM (xem Phần 4 — chờ chủ quán thêm `## Bài thử cũ sửa`); `canTuPos.js` giữ nguyên, `thu_KHKHOP1` + `thu_KHMUA1b` vẫn xanh |
| A5 (§11) | mọi `data-nd` trong danh mục; khoá mới có trong danh mục + gắn `manNhom` (`thu_KHADMIN2`); `hien.don.qua` tắt → cả ba dòng ẩn |
| §5 | không chữ "nợ" |

Đường song song cần canh: `Don.jsx` (đọc thô) vs `docDon` (K4) — cùng gọi `docSoQua`; `TheoDoiDon` nhánh hoá đơn POS và nhánh danh sách món — dòng đặt SAU cả hai nhánh nên hiện ở cả hai.
Luồng hợp lệ không được chặn: đơn thường không quà (trường thiếu) vẽ y như cũ; cách trả QR không đổi.
