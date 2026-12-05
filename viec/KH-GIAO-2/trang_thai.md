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
