# KH-DOI-2 — kế hoạch (duyệt theo trang duyệt một lần 03.12 — phiếu không chờ duyệt)

## Phần 1 — ba cửa (`src/api.js`, A1)
- A (chọn): sửa tại chỗ 3 hàm: `layKhoQua` → `GET /qua`, `layQuaDaDoi` → `GET /qua-da-doi`, `doiDiemApp(id, maBam)` → `POST /qua/${id}/doi { ma_bam }` (giờ chờ như POST /don).
  Gỡ hẳn `CUA_401_GIU_PHIEN` (chỉ có `/kho-qua`; v31 cả 3 cửa CÓ token → 401 thoát phiên như mọi cửa khách). ~-6 dòng.
- B: giữ `CUA_401_GIU_PHIEN = []` — thừa, bỏ.
- Đăng nhập rồi quay lại: `duongDan.js` đã có `canDN: true` cho 3 tuyến (KH-DOI-1) → không sửa.

## Phần 2 — hàm thuần (`src/doiQua.js`, A2)
- A (chọn): viết lại 3 hàm đọc theo v31 (`docKhoQua` → `{ diem, ds }`; `docKetQuaDoi`; `docQuaDaDoi`), giữ `ngayPos`. Bỏ `conLaiSauDoi` (App không tự tính "còn lại"), bỏ
  bộ khoá "chưa rõ" `choRo` (khoa_gui hết đối tượng). `xoaChoRo` còn MỘT dòng rỗng vì `App.jsx` (NGOÀI Phạm vi) còn import + gọi lúc Đăng xuất — ghi Phát hiện. ~60 dòng.
- `nut`: `quay` (hiện vật / `doi_o: quay`) · `doi` (`du_diem === true`) · `thieu` (còn lại). App KHÔNG so điểm; `du_diem` thiếu → `thieu` (không cho đổi khi POS chưa nói đủ).

## Phần 3 — màn (`DoiQua.jsx`, `QuaCuaToi.jsx`, `PhieuQua.jsx`, A3 A4 A5)
- DoiQua A (chọn): bỏ PinSheet / khoa_gui / choRo / cuaToi / khachDangGiu; hộp xác nhận nhỏ (khuôn `.sheet .panel` của demo, như PinSheet): "Đổi X điểm lấy <tên>?",
  "Bạn đang có N điểm", Huỷ / Đổi. `ma_bam = taoKhoaGui()` tạo khi MỞ hộp (state của hộp) → mọi lần tự gửi lại (guiDonAnToan) + bấm lại trong cùng hộp dùng CÙNG mã;
  đóng hộp = bỏ mã. `DA_DOI_ROI` (409) → bộ bọc `gui` đổi thành kết quả "đã đổi" (không ném) → màn kết quả không mã + làm mới. Chặn đổi bằng phiên KHÁC (2 tab, mục 5):
  chụp token lúc bấm (`docToken()` đọc kho máy mỗi lần — tab khác đăng nhập là thấy), mỗi lần gửi so lại; khác → không gửi. Quà hiện vật: nút viền "Đổi tại quầy" → hiện
  màn Mã thành viên (`ManQR`, vẽ ngay trong DoiQua — App.jsx ngoài Phạm vi nên không có `moQR`; Phát hiện). Kết quả: `ma` voucher + "Điểm còn lại" = `diem_con` + nút
  "Xem trong Ví voucher" (= `lui` về /uudai, nơi có khối Ví voucher). ~-40 dòng.
- B: giữ PinSheet với cờ "không PIN" — thêm nhánh cho component dùng chung, nhiều dòng hơn, bỏ.
- QuaCuaToi: một danh sách đúng thứ tự POS, chip trạng thái 5 loại; `cho_nhan` → mã chữ + câu hướng dẫn, bấm → Phiếu quà; `hoan_diem` → "Đã hoàn điểm vì quá hạn".
  PhieuQua: bỏ VeQR / giữ màn sáng; tên + MÃ PHIẾU chữ to + câu hướng dẫn. `duLieuKhach.js`: `cuaQuaDaDoi` (đổi tên), bỏ `gopPhieuQua` / `khachDangGiu` (không còn ai dùng).
- Làm mới (A5): đổi xong / DA_DOI_ROI / chưa rõ → `layMoi` /diem, /voucher, /qua-da-doi (giữ từ KH-DOI-1) + `kho.taiLai()`.

## Phần 4 — kiểm khớp + bộ kiểm (A7), danh mục (A8)
- `canTuPos.js` 3 dòng → `GET /qua`, `POST /qua/:id/doi`, `GET /qua-da-doi`, `co: true`, token true, trường theo v31. `DA_HEN_POS` còn 3 cửa XOA-TK / DONG-Y.
- `nd/doiQua.js`: bỏ khoá PIN / nhắc / hết lượt / "Cần thêm"; thêm `dq.nut.quay`, `dq.hop.*`, `dq.tt.*`, `dq.qt.huongDan`, `dq.qt.hoan`, `dq.loi.*` (5 mã lỗi → `loiTheoCode`? KHÔNG —
  lời POS trả nguyên văn đã có `dq.loiPos`; 5 mục `dq.loi.<MA>` là chữ App khi POS không gửi `error`). `hien.dq` GIỮ `macDinh: false`. `manNhom.js` đã có 3 tuyến — không thêm.

## Bài thử (K1) — ánh xạ nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| A1 | KHDOI2 tĩnh: 3 hàm đúng cửa / thân `{ ma_bam }`; không còn `/kho-qua` `/doi-diem` `/qua-cua-toi` `CUA_401_GIU_PHIEN`; Chromium: chưa đăng nhập mở /uudai/doi-qua → /dangnhap?tiep=… |
| A2 | KHDOI2 hàm thuần: 3 hàm đọc, trường lạ bỏ qua, thiếu trường → bỏ; `du_diem` false + điểm cao → `thieu`; true + điểm thấp → `doi` |
| A3 | Chromium: hộp xác nhận chữ đúng, không PIN, kết quả `ma` + `diem_con` POS (cố ý ≠ phép trừ) + nút Ví voucher; bấm đôi / mất mạng → CÙNG `ma_bam`, POS trừ 1 lần, App báo đã đổi; đóng-mở hộp → mã MỚI |
| A4 | Chromium: Quà đã đổi 5 trạng thái, mã chữ, không `<canvas>/<svg>` QR, câu hướng dẫn, "Đã hoàn điểm vì quá hạn"; Phiếu quà mã chữ |
| A5 | Chromium: GET /qua-da-doi lúc mở màn chậm về sau khi đổi → không đè; sau đổi có GET /diem, /voucher, /qua-da-doi mới |
| A6 | trang_thai.md bảng 8 việc; ca (5) 2 tab: tab 2 đổi khách → tab 1 bấm Đổi không gửi |
| A7 | KHDOI1 K8: DA_HEN_POS ĐÚNG 3 cửa (đỏ trên gốc: 6); KHKHOP1 / KHDOI2: canTuPos 3 cửa co:true |
| A8 | KHDOI2: danh mục kiemDanhMuc sạch, `hien.dq` false, mọi `data-nd` trên màn có trong danh mục, khoá mới có |
| A9 | KHDOI2: không chữ "nợ"; điểm còn lại = `diem_con` |
- Đột biến tay `dot_bien_tay.js` ≥ 8 (đúng danh sách K2) + đối chứng.
- K5 (không chặn oan): voucher đủ điểm đổi được ngay lần đầu; `DA_DOI_ROI` không hiện lỗi; quà hiện vật không gọi POST.
- `thu_KHDOI1.js`: bỏ phần theo hợp đồng hẹn cũ (Chromium cũ ~100 giây — mục 7 hết vì ca trình duyệt mới ở KHDOI2, ít ca hơn), giữ ca còn đúng (công tắc, tuyến, CSS K9, layMoi, K8 chặt hơn).

## Soát kế hoạch (agent phụ chỉ đọc) — xử lý
- Bấm đôi: GIỮ `khoaGui` cấp mô-đun (một lần đổi đang chạy cho cả App) + nút Đổi tắt khi đang gửi. Ca: dblclick + POS chậm → 1 POST.
- Mất mạng → "chưa rõ": hộp GIỮ mở với CÙNG `ma_bam`, báo "chưa rõ — bấm Đổi lại để gửi lại đúng lần này" + làm mới điểm / quà đã đổi. Đóng hộp = mã mới là QUYẾT ĐỊNH
  của phiếu (A3, A6 "tải lại trang = mở hộp mới, POS chặn trùng bằng điểm thật") — không đổi; ghi rõ ở trang_thai (CHƯA KIỂM / rủi ro chấp nhận).
- Token đổi mà cùng khách (gia hạn / đổi mật khẩu ở tab khác): chuỗi dừng "chưa rõ" (an toàn, không gửi bằng phiên lạ) — ghi trang_thai.
- 5 mã lỗi: ca POS giả trả từng mã (QUA_DOI_O_QUAY, KHONG_DU_DIEM, QUA_KHONG_CO; HET_QUA không tới App — vẫn có chữ); 401 `/qua` → thoát phiên: ca.
- `dq.loi.<MA>` GIỮ (A8 đòi chữ lỗi là mục danh mục — POS không gửi `error` thì App dùng chữ này, không rơi về "lỗi chung").
- Chế độ sửa: hộp xác nhận mở được (chưa gửi); màn kết quả / Quà đã đổi tới được bằng "Đi tới màn"; chữ hiếm tới bằng "Chữ của màn này / Tìm chữ" (nhóm `man` có ở manNhom.js) — ca tĩnh: mọi khoá mới có `man` thuộc nhóm của 3 tuyến.
- K3/K4/A6: ghi ở trang_thai (lệnh + kết quả), không phải ca thử.
