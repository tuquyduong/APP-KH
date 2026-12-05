# KH-GIAO-2 — trạng thái

## Đối chiếu bản chụp (bước 1, 05.12.2026)
- Nhánh: `viec/KH-GIAO-2`; HEAD `369d2d3` = FETCH_HEAD `369d2d3` (bằng nhau, không kéo thêm).
- `git log --oneline -3`:
  - `369d2d3 PHIEU: KH-GIAO-2`
  - `1d7f211 TIEN-DO: mo lo 2 theo ban hen POS 04.12 - KH-GIAO-2, KH-VI-2b, KH-GT-1, KH-GOOGLE-1 (Sonnet), KH-QUA-1 (Opus, cho duyet ke hoach); chep thu POS vao thiet_ke/trao_doi; so v88`
  - `893f502 TIEN-DO: KH-VIDEO-1 (cho, Sonnet) nhung YouTube - chu quan chot 04.12; KH-ND-2 nhap o /admin; KH-GOOGLE-1 het cho POS (v29); KH-DOI-2 phieu ban 2; so v87`
- Có commit `PHIEU: KH-GIAO-2`.
- Nhánh KHÔNG có `main` của GitHub trong kho nông (không có `origin/main`); KH-VI-2 chưa nằm trong cây này → phiếu dặn "chat gộp main vào nhánh" — chưa làm được ở đây. `src/noiDung/nd/loiQuay.js` (KH-CHU-MA-1) CHƯA có → khai `loi.AHAMOVE_KHOA_SAI` ở `nd/giaoHang.js` cạnh `loi.AHAMOVE_LOI`.
- **Lần `tiep` (05.12, làm BẢN 2 của phiếu — POS đính chính):** phiếu có thêm mục "Bản 2" (commit `b0334ab`); thư đính chính `thiet_ke/trao_doi/DINH_CHINH_POS_GUI_APPKH_05122026.md` KHÔNG có trong cây (máy làm theo đoạn trích trong phiếu). Đã bỏ đường đọc `giam[]` của đơn, chuyển dòng "Mã Ahamove" của đơn sang tờ hoá đơn `hoa_don[]`.
- Ghi chú người gác: lệnh có `sed -i`, `cd` giữa lệnh, ghi file qua bash bị chặn → dùng Edit / Write; file script có chữ `TOKEN` / `process.env` mới sửa phải commit trước khi chạy (đã làm).

## Câu hỏi
**C1 — Mở rộng `## Phạm vi` (chặn mục 1, mục 4, A3, đột biến "không có nút Lấy tại quầy" của K2).** Logic giao nằm ở hai file KHÔNG có trong Phạm vi (đã đọc, không có cách làm ở file trong phạm vi — `ThanhToan.jsx` chỉ nhận lỗi của báo giá / đặt đơn, lỗi `POST /giao/bao-phi` đi hết trong `KhoiGiao.jsx`):
- `src/giaoHang.js` — `VIEC_LOI` (dòng 93–96, thêm `AHAMOVE_KHOA_SAI: 'quay'` → hiện nút "Nhận tại quầy" có sẵn, bấm = `veQuay` → `datChonGiao(false)` → báo giá lại) và `docBaoPhi` (dòng 33–36, thêm `giamMaAhamove: so(r.giam_ma_ahamove) && r.giam_ma_ahamove > 0 ? r.giam_ma_ahamove : null`).
- `src/components/KhoiGiao.jsx` — `nhanLoi` (dòng ~83–92: với `AHAMOVE_KHOA_SAI` dùng câu của App `nd('loi.AHAMOVE_KHOA_SAI')` thay `e.message`) và hộp `.gh-phi` (dòng ~247–254: thêm `<small>` "Mã Ahamove của quán giảm {so}" khi `bp.giamMaAhamove`).
Đề xuất: chủ quán thêm hai file này vào Phạm vi → chạy `/lam-viec KH-GIAO-2 tiep` (máy sẽ khai `loi.AHAMOVE_KHOA_SAI`, `giam.maAhamove.baoPhi`, ca A3, đột biến thứ 4). Chữ phiếu: "Giao hàng đang tạm ngưng, quán đang xử lý — bạn có thể chọn Lấy tại quầy" (nút có sẵn ghi "Nhận tại quầy" — lệch chữ "Lấy"/"Nhận"; ý chủ quán?).
**C2 — `## Bài thử cũ sửa` (A4, cổng A11) — HAI bài cũ, xin thêm MỘT lần vào phiếu.**
- `cong_cu/thu_KHKHOP1.js` dòng 57 ("A2 mục POST/PUT chỉ ghi … không có truong") đòi MỌI mục POST có `truong: []`, nhưng A4 của phiếu đòi mục `giam_ma_ahamove` (`POST /giao/bao-phi`, `co:false`, trường mới) — luật `co:false` của cùng bài (dòng 49–50) lại đòi mục trên cửa đã có phải có `truong` + `moi:true`. Hai luật va nhau; đã nới đúng một điều kiện: `… /^(POST|PUT)/.test(m.cua) && !(m.moi && !m.co) …`.
- `cong_cu/thu_KHMUA1b.js` dòng 51–52 ("A2 mục của /don, /don/:ma, /menu không còn moi") liệt kê các `viec_pos` được phép còn `moi:true`; mục `giao_ma_ahamove_hd` (`GET /don/:ma`, `co:false`, `moi:true`, `viec_pos:'GIAO-MA-1'` — bản 2 mục 3 dặn ghi `co:false`, mà luật của `thu_KHKHOP1.js` đòi `moi:true` kèm) làm bài này ĐỎ (1 hỏng) → thêm `'GIAO-MA-1'` vào danh sách (như TOPPING-1, HUY-1 trước đó).
Cả hai bài XANH trên code gốc (nới, không siết) → cổng A11 đòi mục `## Bài thử cũ sửa` trong phiếu: xin chủ quán thêm `cong_cu/thu_KHKHOP1.js` và `cong_cu/thu_KHMUA1b.js`.
**C3 — thứ tự dòng (quyết định máy đã chọn, chủ quán đảo lại được).** Mục 3 / A1: Phí giao (gốc) → Mã Ahamove → voucher ship. Hôm nay `voucher_ship` đứng TRƯỚC Phí giao (cùng khối `giam[]`). Để đạt thứ tự phiếu, `BangTien` vẽ `ma_ahamove` + `voucher_ship` (đúng thứ tự mảng POS) SAU Phí giao, các dòng giảm khác trước (khớp demo `thiet_ke/app_kh_demo.html:2085-2087`, soát vòng 2). Nếu chủ quán muốn voucher ship giữ chỗ cũ thì thứ tự phiếu không đạt được → báo lại.
**C4 — ĐÃ ĐÓNG bởi Bản 2.** Câu hỏi bản 1 (`GET /don/:ma` có `phi_giao` gốc cùng `giam[]` không) hết nghĩa: POS đã trả lời — đơn KHÔNG có `giam[]` (`giam` là một số), mã Ahamove là dòng `hoa_don[]` `loai "ma_ahamove"`. App không còn đọc `giam[]` / `phi_giao` của đơn.

## Phát hiện (ngoài phạm vi, không sửa)
- `voucher_ship` âm vẫn vẽ "−−5" (vốn có từ trước, ngoài việc này; POS không trả số âm).
- (soát vòng 2) `canTuPos.js` mục `giao_ma_ahamove_bg` / `_hd`: `truong` ghi dạng `giam[].loai=ma_ahamove` / `don.hoa_don[].loai=ma_ahamove` (nhãn loại dòng, không phải đường dẫn trường). `kiemTruong` (`src/kiemKhop/kiemKhop.js:9-23`) sẽ đọc thành khoá `loai=ma_ahamove` và báo "thiếu" — vô hại khi `co:false` (trả sớm, `kiemKhop.js:30`). Người lật `co:true` khi hợp đồng ghi dòng này phải đổi `truong` cho đúng khuôn (hoặc bỏ mục, vì dòng nằm trong mảng đã có) — nhắc chat POS / App KH lúc ghi hợp đồng.
- (soát vòng 2) `docGiam` bỏ `ma_ahamove` ≤ 0 là luật máy tự chọn (bản hẹn chỉ nói "không có phần tử → không vẽ"); vô hại với số dương của POS.
- Bản 2 mục 2 dặn xếp `ma_ahamove` vào nhóm GIẢM của `hoaDon.js`: làm bằng `laDongGiam` (tác dụng thật: tô `.discount`); thêm `ma_ahamove` vào `NHOM.tien` không đổi hành vi vẽ (nhóm `tien` và `la` đi chung nhánh ở `HoaDonKhach.jsx`) nhưng giữ để `nhomHoaDon` trả nhóm đúng — một dòng, bài thử có ca.

## Khoá mới đã thêm (A5) + mục tới được ở /admin
- `giam.maAhamove` (`src/noiDung/nd/donHang.js:71`, nhóm `man` "Thanh toán"/"Đơn hàng" như các `giam.*` cũ — chữ "Mã Ahamove", sửa được; dòng vẽ ở Thanh toán / Giỏ có `data-nd="giam.maAhamove"` (`DongGiam`, `src/pages/GioHang.jsx`)). Ở Theo dõi / Chi tiết đơn, dòng "Mã Ahamove" là CHỮ CỦA POS (dòng `hoa_don[]`) — không sửa ở /admin (nhóm A: lấy từ POS), như mọi dòng khác của tờ hoá đơn. Tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ (`thu_KHADMIN2` xanh).
- CHƯA khai (chờ C1): `loi.AHAMOVE_KHOA_SAI`, `giam.maAhamove.baoPhi` (dòng nhỏ mục 4).
- `canTuPos.js`: 3 mục `co:false`, `moi:true`, `viec_pos:'GIAO-MA-1'`: `giao_ma_ahamove` (`POST /giao/bao-phi`, `giam_ma_ahamove`), `giao_ma_ahamove_bg` (`POST /gio/bao-gia`, `giam[].loai=ma_ahamove`), `giao_ma_ahamove_hd` (`GET /don/:ma`, `don.hoa_don[].loai=ma_ahamove`).

## Thao tác thử tay cho chủ quán (K4 — chờ POS GIAO-MA-1 gộp + bật kho mã)
1. Đăng nhập, thêm món, Thanh toán → chọn Giao tận nơi → nhập địa chỉ → Tính phí → "Đúng địa chỉ này".
2. Nhìn bảng tiền: "Phí giao Ahamove (… km)" (phí gốc) → "Mã Ahamove −…" → ("Giảm phí giao −…" nếu có voucher ship) → Tổng đúng số POS.
3. Đặt đơn → Theo dõi đơn / Chi tiết đơn: tờ hoá đơn của POS có dòng "Mã Ahamove" màu giảm (cùng màu "Giảm phí giao"), chữ / số do POS dựng. Khi quán tắt kho mã / hết mã → không có dòng Mã Ahamove.

## Nghiệm thu — từng mục, bằng chứng (bản 2)
- A1 ✓ `cong_cu/thu_KHGIAO2.js` ca "A1 tenGiam", "A1 docBaoGia", "A1 laGiamPhiGiao", "A1 K5", "A1 BangTien thứ tự nguồn" + Chromium 360/390/430 "A1/A2 Thanh toán giao" + "K5 không có phần tử ma_ahamove".
- A2 ✓ (bản 2) ca "A2 hoaDon nhomHoaDon/laDongGiam", "A2 docHoaDon", "A2 App KHÔNG đọc giam[] của GET /don/:ma"; Chromium: Theo dõi đơn + Chi tiết đơn có `hoa_don[]` `ma_ahamove` (kiểu `.discount`, đúng thứ tự POS), đơn mang `giam[]` + `phi_giao` mà không có tờ → KHÔNG dòng Mã Ahamove, đơn cũ như cũ. `git diff 369d2d3 -- src/pages/Don.jsx src/pages/TheoDoiDon.jsx` rỗng.
- A3 ✗ THIẾU — chờ C1 (file ngoài Phạm vi).
- A4 ✓ ca "A4 canTuPos" (×2: bao-phi, bản 2 báo giá + hoa_don, không mục `giam[]` ở `/don`) + `thu_KHKHOP1.js` 53 đạt + `thu_KHMUA1b.js` 260 đạt (cần `## Bài thử cũ sửa`, C2).
- A5 ✓ khoá `giam.maAhamove` ghi ở trên; ca "A5 danh mục", "A5 dòng Mã Ahamove có data-nd". Phần mục 4 chờ C1.
- Bản 2 mục 1 ✓ `tienGiaoDon` / `tienGiao` không còn trong `src/` (grep rỗng); Don.jsx, TheoDoiDon.jsx = bản gốc. Mục 2 ✓ `hoaDon.js` `laDongGiam` + `HoaDonKhach.jsx`. Mục 3 ✓ `canTuPos.js`. Mục 4 ✓ ca `hoa_don[]` + đột biến VS-DOC-GIAM-CUA-DON.
- K1 ◐ bài mới đỏ trên gốc (`bang_chung_do.txt`: 6·9 / 39·18); thiếu ca `AHAMOVE_KHOA_SAI` (C1).
- K2 ◐ 13 đột biến (11 hàm thuần + 2 Chromium), đối chứng XANH, đều bị bắt (`dot_bien_tay.js`); thiếu "không có nút Lấy tại quầy" (C1).
- K3 ✓ `npm test` 82 đạt · 0 hỏng; `--day-du` 85 đạt · 0 hỏng (HEAD `e19111a`; lần chạy đầu có 1 ca hỏng do tải máy — `thu_KHDOI1.js` 118 s sát ngưỡng 120 s khi bản soát cũng chạy bài thử; chạy riêng 182·0, chạy lại một mình xanh); ảnh `so_anh/` (Thanh toán 360/390/430 có mã, 390 không mã, Theo dõi đơn có mã, Chi tiết đơn có mã); ảnh "lỗi khoá sai" chờ C1; cổng: xem cuối file.
- K4 — chờ POS (thao tác thử tay ở trên).

## Báo cáo soát độc lập (`/ra-soat`)
**Vòng 1 (bản 1)** — KHÔNG ĐẠT; 7 lỗi (marker suông ở ca đọc nguồn; thiếu khoá / kết quả K3 trong trạng thái; `tienGiaoDon` nhận `phi_giao` 0 / âm; JSDoc lạc; `thu_KHKHOP1.js` nới quá rộng…) — đã sửa hết; riêng `tienGiaoDon` nay đã bị BỎ theo bản 2.
**Vòng 2 (bản 2, HEAD `5e6e5c4`)** — chép nguyên phần kết luận: ĐẠT (phần code trong Phạm vi; không tìm ra lỗi chặn; mục 1, mục 4, A3 chưa làm vì chờ C1 nên việc CHƯA xong). LỖI TÌM ĐƯỢC: không có lỗi hành vi. NGHI NGỜ: (1) `hoaDon.js:6` thêm `ma_ahamove` vào `NHOM.tien` không đổi hành vi, bài thử `thu_KHGIAO2.js:68` + đột biến BV-HOADON-KHONG-NHOM-TIEN chỉ giữ đúng dòng đó (marker nhỏ / code thừa); (2) JSDoc `datDon.js:62` ghi "/ đơn" sai (K1 nhẹ); (3) `canTuPos.js:55-56` `truong` không phải đường dẫn trường — bẫy khi lật `co:true`; (4) `BangTien` chia `giam[]` làm hai nhóm (quyết định C3); (5) `docGiam` bỏ `ma_ahamove` ≤ 0 là suy đoán; (6) cổng GitHub không Chromium không giữ `.discount` / `data-nd` / thứ tự hiển thị (chấp nhận theo CLAUDE.md §9). NGHIỆM THU: 8/13 mục có bằng chứng · mục thiếu: A3, K1 (ca `AHAMOVE_KHOA_SAI`), K2 (đột biến thứ 4), K3 (kết quả `npm test` / `--day-du` / cổng / `HEAD ĐÃ KIỂM` bản 2 + ảnh "lỗi khoá sai" + số ca 14 → 15), K4 (chờ POS). CHƯA SOÁT ĐƯỢC: `npm test` đầy đủ, `--day-du`, cổng `chay`, 2 đột biến Chromium, 5/6 ảnh, hợp đồng POS thật. BÀI HỌC: kiểm lại từng dòng bản 1 còn tác dụng thật không khi đổi thiết kế giữa việc; ca thử neo vào hành vi, không vào giá trị phân nhóm; chuỗi `truong` không phải đường dẫn cần chú thích chỗ lật `co:true`.
Xử lý vòng 2: (2) sửa chú thích (`999172f`); (1)(3)(5) ghi `## Phát hiện`; (4) đã ở C3; mục K3 thiếu → mục này + cuối file. Soát vòng 2 chạy `npm test` KHÔNG đủ → phiên chính chạy: lộ thêm `thu_KHMUA1b.js` đỏ 1 ca (mục `moi` GIAO-MA-1 ở `GET /don/:ma`) → đã sửa (C2). Vòng sửa dùng: 1 / 3 (cho bản 2).

## Bảng chỗ vá → đột biến (việc chỉ đổi `src/`, không `dot_bien.py`)
`tenGiam` nhánh ma_ahamove → BV-KHONG-NHAN-MA-AHAMOVE · VS-HIEN-MA · `BangTien` thứ tự → VS-DAO-THU-TU-DONG · `laGiamPhiGiao` → VS-VOUCHER-SHIP-KHONG-SAU-PHI · `docGiam` → VS-VE-MA-0-DONG · `docBaoGia.tong` → VS-TRU-LAI-TONG · `docDon` (không đọc `giam[]`) → VS-DOC-GIAM-CUA-DON · `hoaDon.js` `NHOM.tien` → BV-HOADON-KHONG-NHOM-TIEN · `laDongGiam` → VS-LA-DONG-GIAM-THIEU-MA-AHAMOVE · VS-LA-DONG-GIAM-CA-PHI-GIAO · `HoaDonKhach.jsx` → BV-HOADON-KHACH-KHONG-GOI-LA-DONG-GIAM · BV-HOADON-KHACH-KHONG-TO-DISCOUNT · `data-nd` ở `DongGiam` → BV-MA-AHAMOVE-KHONG-SUA-DUOC. (Đột biến `tienGiaoDon` của bản 1 đã bỏ cùng code.)

## Báo cáo 7 mục
1. **VIỆC**: KH-GIAO-2 (bản 2) — dòng "Mã Ahamove −X" ở Thanh toán / báo giá, và ở Theo dõi / Chi tiết đơn qua tờ hoá đơn POS (đã làm); `AHAMOVE_KHOA_SAI` + nút + dòng nhỏ báo phí (CHƯA — chờ C1).
2. **ĐÃ SỬA**: `src/datDon.js` (`docGiam`, `laGiamPhiGiao`, `tenGiam`), `src/pages/GioHang.jsx` (`DongGiam`, thứ tự `BangTien`), `src/hoaDon.js` + `src/components/HoaDonKhach.jsx` (`laDongGiam`, nhóm tiền), `nd/donHang.js` (khoá mới), `canTuPos.js` (3 mục), `thu_KHKHOP1.js` + `thu_KHMUA1b.js` (mỗi bài nới 1 chỗ), `cong_cu/thu_KHGIAO2.js` (mới). `Don.jsx`, `TheoDoiDon.jsx` = bản gốc. ~35 dòng code + ~190 dòng thử.
3. **BÀI THỬ**: gốc 6·9 / 39·18; nhánh 15·0 (SỐ CA 15) / 57·0; đột biến 13/13 bị bắt, đối chứng xanh; `npm test` 82·0; `--day-du` 85·0.
4. **ĐÃ RÀ K4**: grep `giam` / `phiGiao` / `giao.phi` / `tenGiam` / `startsWith('giam_')` trong `src/` — nơi vẽ: Giỏ hàng + Thanh toán chung `BangTien` (`laGiamPhiGiao` / `DongGiam`), Theo dõi + Chi tiết đơn qua `HoaDonKhach` (`laDongGiam`), nhánh không có tờ hoá đơn (`giao.phi` như cũ); lịch sử đơn không vẽ phí.
5. **CHƯA KIỂM**: hành vi POS thật (đơn có `hoa_don[]` `ma_ahamove` thật hay chưa); ảnh so với demo (demo không có dòng này); cổng GitHub thật; A3 / mục 1 / mục 4 (C1).
6. **GIT**: nhánh `viec/KH-GIAO-2`, đã push; không merge, không PR.
7. **BÀI HỌC**: xem dưới.

## Bài học
- **KHOÁ (đã làm trong Phạm vi)**: (a) ca đọc nguồn `thu_KHGIAO2.js` neo vào biểu thức thật (`const giam = laDongGiam(d.loai);`) + đột biến riêng cho mỗi chỗ — marker suông từ regex khớp dòng import (soát vòng 1); (b) ca ÂM "đơn mang `giam[]` + `phi_giao` → không vẽ dòng Mã Ahamove" + đột biến VS-DOC-GIAM-CUA-DON chặn App đọc lại trường POS đã đính chính là KHÔNG có.
- **NGUYÊN TẮC (đề xuất, ngoài Phạm vi — `KHUON_LOI.md`, K4 trở đi)**: "Đọc trường POS ở cửa mới: đối chiếu hợp đồng hiện hành về CẢ tên VÀ kiểu (`giam` là số ở v12, bản hẹn nói mảng) rồi mới viết code — bản hẹn sai đã làm bản 1 của việc này thành code chết" · "Phiếu ghi tên file theo trí nhớ: kiểm `grep` file thật chứa logic TRƯỚC khi chốt `## Phạm vi` (phiếu ghi `ThanhToan.jsx` nhưng logic ở `KhoiGiao.jsx` / `giaoHang.js` → chặn mục 1, 4)" · "Thêm mục `co:false, moi:true` vào `canTuPos.js` kéo theo các bài cũ liệt kê `viec_pos` được phép (`thu_KHKHOP1.js`, `thu_KHMUA1b.js`) — chạy `npm test` ĐỦ trước khi báo xong, không chỉ 8 bài liên quan" (soát vòng 2 chạy 8 bài nên sót `thu_KHMUA1b.js`).
- **ĐỀ XUẤT KHOÁ (ngoài Phạm vi)**: `canTuPos.js` cho phép ghi `truong` dạng nhãn (`giam[].loai=…`) nhưng `kiemTruong` đọc như đường dẫn → `thu_KHKHOP1.js` thêm ca "mục `co:true` không có `truong` chứa `=`" để người lật cờ không dính bẫy.
- **BỎ**: `sed -i` / `cd` giữa lệnh / `git checkout <rev> -- file` bị người gác chặn (dùng Edit, lệnh đơn); lần sửa xoá nhầm dấu `};` của `docDon` (bắt ngay bằng `node --check`) — chỉ một lần.
- Dọn `KHUON_LOI.md`: không có lời dặn nào cần xoá.

## Cổng `node tu_chay/cong.js chay . 369d2d3^ HEAD viec/KH-GIAO-2` (máy mây, HEAD `18de19a`, cây sạch) — ĐỎ, 5 dòng (nguyên dòng ✗)
- `✗ [A11] bài thử cong_cu/thu_KHKHOP1.js XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá` và `✗ [A11] bài thử cong_cu/thu_KHMUA1b.js XANH trên code gốc — …` — **chờ chủ quán**: thêm `## Bài thử cũ sửa` (hai file trên) vào phiếu (C2); máy không tự sửa phiếu.
- `✗ [A13] npm test đỏ:` và `✗ [A13] node kiem_tra_truoc_khi_giao.js --day-du đỏ:` — đầu ra cổng chỉ chép 20 dòng cuối, mọi bài in ra đều xanh, KHÔNG có dòng ✗ nào và không tới dòng tổng; giống lần trước (bản 1). Nghi: vượt hạn 900 s mỗi lệnh của cổng (`tu_chay/cong.js:295`) vì máy mây chạy chậm — CHƯA chứng minh. Đối chứng cùng cây, chạy riêng: `npm test` = `82 đạt · 0 hỏng`, `--day-du` = `85 đạt · 0 hỏng`. Cần chạy lại cổng ở nơi nhanh hơn / GitHub để xác nhận.
- `✗ [A16] bang_chung_do.txt ghi "SỐ CA cong_cu/thu_KHGIAO2.js: 15" ≠ 57 ca ở head` — đã biết (CLAUDE.md §9): máy có Chromium đếm 57, GitHub không trình duyệt đếm 15 (`KHONG_TRINH_DUYET=1`); giữ 15. Chủ quán không sửa tay.

HEAD ĐÃ KIỂM: 18de19a
