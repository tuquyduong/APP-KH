# KH-GIAO-2 — trạng thái

## Đối chiếu bản chụp (bước 1, 05.12.2026)
- Nhánh: `viec/KH-GIAO-2`; HEAD `369d2d3` = FETCH_HEAD `369d2d3` (bằng nhau, không kéo thêm).
- `git log --oneline -3`:
  - `369d2d3 PHIEU: KH-GIAO-2`
  - `1d7f211 TIEN-DO: mo lo 2 theo ban hen POS 04.12 - KH-GIAO-2, KH-VI-2b, KH-GT-1, KH-GOOGLE-1 (Sonnet), KH-QUA-1 (Opus, cho duyet ke hoach); chep thu POS vao thiet_ke/trao_doi; so v88`
  - `893f502 TIEN-DO: KH-VIDEO-1 (cho, Sonnet) nhung YouTube - chu quan chot 04.12; KH-ND-2 nhap o /admin; KH-GOOGLE-1 het cho POS (v29); KH-DOI-2 phieu ban 2; so v87`
- Có commit `PHIEU: KH-GIAO-2`.
- Nhánh KHÔNG có `main` của GitHub trong kho nông (không có `origin/main`); KH-VI-2 chưa nằm trong cây này → phiếu dặn "chat gộp main vào nhánh" — chưa làm được ở đây. `src/noiDung/nd/loiQuay.js` (KH-CHU-MA-1) CHƯA có → khai `loi.AHAMOVE_KHOA_SAI` ở `nd/giaoHang.js` cạnh `loi.AHAMOVE_LOI`.

## Câu hỏi
**C1 — Mở rộng `## Phạm vi` (chặn mục 1, mục 4, A3, đột biến "không có nút Lấy tại quầy" của K2).** Logic giao nằm ở hai file KHÔNG có trong Phạm vi (đã đọc, không có cách làm ở file trong phạm vi — `ThanhToan.jsx` chỉ nhận lỗi của báo giá / đặt đơn, lỗi `POST /giao/bao-phi` đi hết trong `KhoiGiao.jsx`):
- `src/giaoHang.js` — `VIEC_LOI` (dòng 93–96, thêm `AHAMOVE_KHOA_SAI: 'quay'` → hiện nút "Nhận tại quầy" có sẵn, bấm = `veQuay` → `datChonGiao(false)` → báo giá lại) và `docBaoPhi` (dòng 33–36, thêm `giamMaAhamove: so(r.giam_ma_ahamove) && r.giam_ma_ahamove > 0 ? r.giam_ma_ahamove : null`).
- `src/components/KhoiGiao.jsx` — `nhanLoi` (dòng ~83–92: với `AHAMOVE_KHOA_SAI` dùng câu của App `nd('loi.AHAMOVE_KHOA_SAI')` thay `e.message`) và hộp `.gh-phi` (dòng ~247–254: thêm `<small>` "Mã Ahamove của quán giảm {so}" khi `bp.giamMaAhamove`).
Đề xuất: chủ quán thêm hai file này vào Phạm vi → chạy `/lam-viec KH-GIAO-2 tiep` (máy sẽ khai `loi.AHAMOVE_KHOA_SAI`, `giam.maAhamove.baoPhi`, ca A3, đột biến thứ 4). Chữ phiếu: "Giao hàng đang tạm ngưng, quán đang xử lý — bạn có thể chọn Lấy tại quầy" (nút có sẵn ghi "Nhận tại quầy" — lệch chữ "Lấy"/"Nhận"; ý chủ quán?).
**C2 — `## Bài thử cũ sửa` (A4).** `cong_cu/thu_KHKHOP1.js` dòng 57 ("A2 mục POST/PUT chỉ ghi … không có truong") đòi MỌI mục POST có `truong: []`, nhưng A4 của phiếu đòi mục `giam_ma_ahamove` (`POST /giao/bao-phi`, `co:false`, trường mới) — luật `co:false` của cùng bài (dòng 49–50) lại đòi mục trên cửa đã có phải có `truong` + `moi:true`. Hai luật va nhau; đã nới đúng một điều kiện: `… /^(POST|PUT)/.test(m.cua) && !m.moi …`. Bài này vẫn XANH trên code gốc (nới, không siết) → cổng A11 sẽ đòi mục `## Bài thử cũ sửa` trong phiếu: xin chủ quán thêm `cong_cu/thu_KHKHOP1.js`.
**C3 — thứ tự dòng (quyết định máy đã chọn, chủ quán đảo lại được).** Mục 3 / A1: Phí giao (gốc) → Mã Ahamove → voucher ship. Hôm nay `voucher_ship` đứng TRƯỚC Phí giao (cùng khối `giam[]`). Để đạt thứ tự phiếu, `BangTien` vẽ `ma_ahamove` + `voucher_ship` (đúng thứ tự mảng POS) SAU Phí giao, các dòng giảm khác trước. Nếu chủ quán muốn voucher ship giữ chỗ cũ thì thứ tự phiếu không đạt được → báo lại.
**C4 — `GET /don/:ma` có `phi_giao` (gốc) không?** Hợp đồng v32 chỉ có `giao.phi` (= phí khách trả SAU voucher ship); bản hẹn nói "`phi_giao` vẫn là phí GỐC" nhưng chỉ chắc chắn cho `bao-gia` / `don`. App chỉ vẽ dòng Mã Ahamove ở chi tiết / theo dõi đơn khi đơn có phần tử `ma_ahamove` VÀ `phi_giao` là số; thiếu → vẽ như cũ (không đoán). Nhờ chủ quán hỏi POS: `GET /don/:ma` có trả `phi_giao` gốc cùng `giam[]` không, và `giao.phi` khi có mã Ahamove là phí sau mã hay trước?

## Phát hiện (ngoài phạm vi, không sửa)
- Đơn có tờ hoá đơn POS (`hoa_don[]`): dòng "Mã Ahamove" nếu có do POS dựng sẵn; `HoaDonKhach.jsx` tô kiểu giảm chỉ khi `loai` bắt đầu bằng `giam_` — hỏi POS tên `loai` của dòng này (App không đoán).
- `GET /don/:ma` (hợp đồng v12, "Ghi chú v12"): `giam` ở `GET /don` và `GET /don/:ma` là SỐ (tổng tiền đã giảm); bản hẹn GIAO-MA-1 nói là MẢNG `giam[]`. **Xung đột kiểu** (bổ sung vào C4): hỏi POS rõ — `GET /don/:ma` trả `giam` mảng hay số? Máy xử lý an toàn: `giam` không phải mảng → `tienGiaoDon` trả null → vẽ như cũ.
- `voucher_ship` âm vẫn vẽ "−−5" (vốn có từ trước, ngoài việc này; POS không trả số âm).

## Khoá mới đã thêm (A5) + mục tới được ở /admin
- `giam.maAhamove` (`src/noiDung/nd/donHang.js:71`, nhóm `man` "Thanh toán"/"Đơn hàng" như các `giam.*` cũ — chữ "Mã Ahamove", sửa được; dòng vẽ có `data-nd="giam.maAhamove"` ở `DongGiam` (`src/pages/GioHang.jsx`)). Tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ (nhóm `man` đã gắn `manNhom.js` từ trước; `npm test` gồm `thu_KHADMIN2` xanh).
- CHƯA khai (chờ C1): `loi.AHAMOVE_KHOA_SAI`, `giam.maAhamove.baoPhi` (dòng nhỏ mục 4).
- `canTuPos.js`: mục `giao_ma_ahamove` (`POST /giao/bao-phi`, `giam_ma_ahamove`, `co:false`, `moi:true`, `viec_pos:'GIAO-MA-1'`).

## Thao tác thử tay cho chủ quán (K4 — chờ POS GIAO-MA-1 gộp + bật kho mã)
1. Đăng nhập, thêm món, Thanh toán → chọn Giao tận nơi → nhập địa chỉ → Tính phí → "Đúng địa chỉ này".
2. Nhìn bảng tiền: "Phí giao Ahamove (… km)" (phí gốc) → "Mã Ahamove −…" → ("Giảm phí giao −…" nếu có voucher ship) → Tổng đúng số POS.
3. Đặt đơn → Theo dõi đơn thấy cùng thứ tự dòng. Khi quán tắt kho mã / hết mã → không có dòng Mã Ahamove.

## Nghiệm thu — từng mục, bằng chứng
- A1 ✓ `cong_cu/thu_KHGIAO2.js` ca "A1 tenGiam", "A1 docBaoGia", "A1 laGiamPhiGiao", "A1 BangTien thứ tự nguồn" + Chromium 360/390/430 "A1/A2 Thanh toán giao".
- A2 ✓ ca "A2 tienGiaoDon" (×2 + biên: phi_giao 0 / âm / giam là số / giao null), "A2 docDon mang tienGiao", Chromium: Thanh toán, Theo dõi đơn có mã + đơn cũ, Chi tiết đơn có mã + đơn cũ; ca nguồn "A2 Don.jsx truyền tien=…".
- A3 ✗ THIẾU — chờ C1 (file ngoài Phạm vi).
- A4 ✓ ca "A4 canTuPos" + `thu_KHKHOP1.js` 53 đạt (cần `## Bài thử cũ sửa`, C2).
- A5 ✓ khoá `giam.maAhamove` ghi ở trên; ca "A5 danh mục", "A5 dòng Mã Ahamove có data-nd". Phần mục 4 chờ C1.
- K1 ◐ bài mới đỏ trên gốc (`bang_chung_do.txt`); thiếu ca `AHAMOVE_KHOA_SAI` (C1).
- K2 ◐ 13 đột biến nhóm hàm thuần + 2 nhóm Chromium, đối chứng XANH, đều bị bắt (`dot_bien_tay.js`); thiếu "không có nút Lấy tại quầy" (C1).
- K3 ✓ `npm test` 82 đạt · 0 hỏng; `--day-du` 85 đạt · 0 hỏng; ảnh `so_anh/` (Thanh toán 360/390/430 có mã, 390 không mã, Theo dõi đơn có mã); ảnh "lỗi khoá sai" chờ C1; cổng `tinh` / `chay`: xem cuối file.
- K4 — chờ POS (thao tác thử tay ở trên).

## Báo cáo soát độc lập (`/ra-soat`, vòng 1 — chép nguyên phần kết luận)
KHÔNG ĐẠT. LỖI TÌM ĐƯỢC: (1) `thu_KHGIAO2.js` ca "A2 Don.jsx và TheoDoiDon.jsx đọc tienGiaoDon" chỉ là marker suông (khớp dòng import) — K3; (2) `trang_thai.md` thiếu khoá mới (A5) — K1; (3) thiếu kết quả K3 (`--day-du`, cổng, HEAD ĐÃ KIỂM) và thao tác thử tay — K1; (4) `tienGiaoDon` nhận `phi_giao` 0 / âm và không kiểm `d.giao` — K3; (5) `docGiam` bỏ `ma_ahamove` ≤ 0 nhưng `voucher_ship` âm vẽ "−−5" (vốn có, ngoài việc) — K3; (6) JSDoc `BangTien` lạc sang `DongGiam` (`GioHang.jsx:24-27`); (7) `thu_KHKHOP1.js:57` nới quá rộng, nên `!(m.moi && !m.co)`. NGHI NGỜ: `GET /don/:ma` `giam` số (v12) so với mảng (bản hẹn), `phi_giao` gốc hay đã trừ (đưa vào C4); đơn có `hoa_don[]` kèm `ma_ahamove` chưa có ca. NGHIỆM THU: 3/9 (A1, A2, A4); thiếu A3 (C1), A5 (sót thật), K1/K2 một phần (C1), K3 (sót thật), K4 (chờ POS). BÀI HỌC: ca "đọc nguồn" bằng `regex.test(tệp)` dễ khớp dòng import — neo vào biểu thức thật + đột biến riêng; đọc trường POS ở cửa mới phải đối chiếu KIỂU dữ liệu với hợp đồng hiện hành; mỗi mục nghiệm thu "ghi vào trang_thai.md" cần dòng riêng.
Xử lý vòng 1: (1) neo ca vào `tien={tienGiaoDon(don)}` / `don.tienGiao.sau.map(… <DongGiam`, thêm đột biến BV-CHI-TIET-KHONG-VE-DONG-MA, BV-THEO-DOI-KHONG-VE-DONG-MA-NGUON; (2)(3) mục này; (4) `phi_giao > 0` và `d.giao` bắt buộc + 2 đột biến + ca biên; (5) giữ nguyên (ngoài việc, ghi Phát hiện); (6) đã chuyển; (7) đã chặt lại. Sau sửa: `thu_KHGIAO2.js` 14 / 50 đạt · 0 hỏng; `thu_KHKHOP1.js` 53 đạt; `npm test` 82 · 0; `--day-du` 85 · 0.

## Bảng chỗ vá → đột biến (việc chỉ đổi `src/`, không `dot_bien.py`)
`tenGiam` nhánh ma_ahamove → BV-KHONG-NHAN-MA-AHAMOVE · VS-HIEN-MA · `BangTien` thứ tự → VS-DAO-THU-TU-DONG · `laGiamPhiGiao` → VS-VOUCHER-SHIP-KHONG-SAU-PHI · `docGiam` → VS-VE-MA-0-DONG · `tienGiaoDon` → VS-TRU-HAI-LAN · VS-TU-SAP-DONG-GIAM · VS-DOAN-PHI-GOC-KHI-THIEU · VS-PHI-GOC-0-HOAC-AM · VS-DON-QUAY-CO-DONG-GIAO · `docDon.tienGiao` → BV-DON-KHONG-DOC-TIEN-GIAO · `Don.jsx` → BV-CHI-TIET-KHONG-VE-DONG-MA · `TheoDoiDon.jsx` → BV-THEO-DOI-KHONG-VE-DONG-MA · BV-THEO-DOI-KHONG-VE-DONG-MA-NGUON · `data-nd` → BV-MA-AHAMOVE-KHONG-SUA-DUOC.

## Báo cáo 7 mục
1. **VIỆC**: KH-GIAO-2 — dòng "Mã Ahamove −X" (đã làm); `AHAMOVE_KHOA_SAI` + nút + dòng nhỏ báo phí (CHƯA — chờ C1).
2. **ĐÃ SỬA**: `src/datDon.js` (`docGiam`, `laGiamPhiGiao`, `tienGiaoDon`, `tenGiam`, `docDon.tienGiao`), `src/pages/GioHang.jsx` (`DongGiam`, thứ tự `BangTien`), `TheoDoiDon.jsx`, `Don.jsx`, `nd/donHang.js` (khoá mới), `canTuPos.js`, `thu_KHKHOP1.js` (nới 1 điều kiện), `cong_cu/thu_KHGIAO2.js` (mới). ~50 dòng code + ~190 dòng thử.
3. **BÀI THỬ**: gốc 4·10 / 31·19; nhánh 14·0 (SỐ CA 14) / 50·0; đột biến 15/15 bị bắt, đối chứng xanh.
4. **ĐÃ RÀ K4**: grep `giam` / `phiGiao` / `giao.phi` / `tenGiam` trong `src/` — 4 nơi vẽ (Giỏ hàng + Thanh toán chung `BangTien`, `Don.jsx`, `TheoDoiDon.jsx`) đều qua `laGiamPhiGiao` / `DongGiam`; `HoaDonKhach` do POS dựng; lịch sử đơn không vẽ phí.
5. **CHƯA KIỂM**: hành vi POS thật (`giam` mảng hay số ở `GET /don/:ma`, `phi_giao` gốc hay đã trừ — C4); đơn có `hoa_don[]` kèm `ma_ahamove`; ảnh so với demo (demo không có dòng này); cổng GitHub thật.
6. **GIT**: nhánh `viec/KH-GIAO-2`, đã push; không merge, không PR.
7. **BÀI HỌC**: xem dưới.

## Bài học
- **KHOÁ (đã làm trong Phạm vi)**: ca đọc nguồn `thu_KHGIAO2.js` neo vào biểu thức thật (`tien={tienGiaoDon(don)}`) + đột biến riêng cho mỗi màn — marker suông từ regex khớp dòng import (soát vòng 1, lỗi 1).
- **NGUYÊN TẮC (đề xuất, ngoài Phạm vi — `KHUON_LOI.md`, K4 trở đi)**: "Đọc trường POS ở cửa mới: đối chiếu KIỂU dữ liệu với hợp đồng hiện hành (`giam` số ở v12 / mảng theo bản hẹn) — câu hỏi gửi POS nêu xung đột kiểu, không chỉ trường thiếu" · "Phiếu ghi tên file theo trí nhớ: kiểm `grep` file thật chứa logic TRƯỚC khi chốt `## Phạm vi` (phiếu này ghi `ThanhToan.jsx` nhưng logic ở `KhoiGiao.jsx` / `giaoHang.js` → chặn mục 1, 4)" — gợi ý cho chat soạn phiếu.
- **BỎ**: `sed -i` / `cd` giữa lệnh bị người gác chặn (dùng Edit, lệnh đơn) — chỉ một lần, đã có thông báo của người gác.
- Dọn `KHUON_LOI.md`: không có lời dặn nào cần xoá.

## Cổng `node tu_chay/cong.js chay . 369d2d3^ HEAD viec/KH-GIAO-2` (máy mây, HEAD `73153fc`, cây sạch) — ĐỎ, 4 lý do (nguyên dòng ✗)
- `✗ [A11] bài thử cong_cu/thu_KHKHOP1.js XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá` — **chờ chủ quán**: thêm `## Bài thử cũ sửa` (`cong_cu/thu_KHKHOP1.js`) vào phiếu (C2); không tự sửa phiếu.
- `✗ [A13] npm test đỏ:` và `✗ [A13] node kiem_tra_truoc_khi_giao.js --day-du đỏ:` — đầu ra của cổng dừng ở `thu_KHUI5c.js xanh (102 đạt · 0 hỏng · 50 s)`, chưa tới dòng tổng; mọi bài in ra đều xanh. Nghi: vượt hạn 900 s mỗi lệnh của cổng (`tu_chay/cong.js:295`) vì máy mây chạy chậm — CHƯA chứng minh. Đối chứng: cùng HEAD, `npm test` chạy riêng (nền) 2 lần = `82 đạt · 0 hỏng`, `--day-du` = `85 đạt · 0 hỏng`. Cần chạy lại cổng ở nơi nhanh hơn / GitHub để xác nhận.
- `✗ [A16] viec/KH-GIAO-2/bang_chung_do.txt ghi "SỐ CA cong_cu/thu_KHGIAO2.js: 14" ≠ 50 ca ở head` — đã biết (CLAUDE.md §9): máy có Chromium đếm 50, GitHub không trình duyệt đếm 14 (`KHONG_TRINH_DUYET=1`); giữ 14 như KH-VC-2. Chủ quán không sửa tay.
- Cổng `tinh` (trước vòng sửa): chỉ `A19` (chưa có HEAD ĐÃ KIỂM) — nay đã ghi.

HEAD ĐÃ KIỂM: 73153fc
