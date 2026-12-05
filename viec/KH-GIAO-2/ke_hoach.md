# KH-GIAO-2 — kế hoạch (05.12.2026)

Đã đọc code thật: `src/datDon.js` (docBaoGia, tenGiam, docDon), `src/pages/GioHang.jsx` (`BangTien` — Thanh toán cũng dùng), `src/pages/Don.jsx` (`DongGiao`, đọc JSON thô),
`src/pages/TheoDoiDon.jsx` (khối cuối khi không có tờ hoá đơn POS, đọc `docDon`), `src/giaoHang.js` (`VIEC_LOI`, `docBaoPhi`), `src/components/KhoiGiao.jsx` (`dungGiao.nhanLoi`, hộp phí),
`src/noiDung/nd/donHang.js` (`giam.*`) và `nd/giaoHang.js` (`loi.AHAMOVE_LOI`), `src/kiemKhop/canTuPos.js`, `cong_cu/thu_KHKHOP1.js`.

## Phát hiện về PHẠM VI (chặn một phần phiếu)
Phiếu ghi `ThanhToan.jsx` nhưng logic giao nằm ở HAI file KHÔNG có trong `## Phạm vi`:
- `src/giaoHang.js` — `VIEC_LOI` (mã lỗi → việc App làm: `AHAMOVE_KHOA_SAI` chưa có nên rơi vào nhánh "lạ" → hiện nguyên `error` POS + nút "Tính phí lại") và `docBaoPhi` (chưa đọc `giam_ma_ahamove`).
- `src/components/KhoiGiao.jsx` — `nhanLoi` (chọn lời hiện), hộp phí `.gh-phi` (chỗ thêm dòng nhỏ "Mã Ahamove của quán giảm X").
→ Mục 1 (`AHAMOVE_KHOA_SAI` + nút), mục 4 (dòng nhỏ ở báo phí), nghiệm thu A3 và phần "nút Lấy tại quầy" của K1/K2 KHÔNG làm được trong phạm vi. Ghi `## Câu hỏi` (xem `trang_thai.md`), kèm bản vá đề xuất sẵn.

## Phần LÀM ĐƯỢC trong phạm vi (mục 3 + A1 + A2 + A4 + A5 một phần)
| Phần | A — ít dòng | B | Chọn |
|---|---|---|---|
| Tên dòng | `tenGiam`: thêm 1 nhánh `ma_ahamove` → `nd('giam.maAhamove')` ("Mã Ahamove", KHÔNG hiện `ma`) | tự ghép chữ trong màn | **A** (+1 dòng + 1 mục danh mục) |
| Thứ tự dòng Thanh toán / báo giá | `BangTien`: tách `giam` làm hai bằng `tachGiamGiao` — dòng trừ tiền món (hạng, Giờ vàng, mã, voucher) đứng TRƯỚC dòng Phí giao; dòng trừ phí giao (`ma_ahamove`, `voucher_ship`) đứng SAU, đúng thứ tự mảng POS (không sắp) | chỉ vẽ `ma_ahamove` sau phí, để `voucher_ship` như cũ (trước phí) → thứ tự "Phí → Mã Ahamove → voucher ship" của mục 3 KHÔNG đạt | **A** (~15 dòng) — ghi rõ: `voucher_ship` nay đứng SAU Phí giao (hôm nay đứng trước) vì mục 3 / A1 đòi thứ tự đó |
| Chi tiết đơn / theo dõi đơn (không có tờ hoá đơn POS) | `docDon` đọc thêm `giam[]` + `phi_giao`; `tienGiaoDon(d)` → `{ phi (gốc), sau[] }` CHỈ khi có phần tử `ma_ahamove` VÀ `phi_giao` là số; ngược lại `null` → màn vẽ như cũ (một dòng "Phí giao" = `giao.phi`) | luôn vẽ dòng mới | **A** (đơn cũ / thiếu trường → như cũ — A2, K3 "không số bịa") |
| `canTuPos.js` | 1 mục `giam_ma_ahamove` (`POST /giao/bao-phi`, `co:false`, `moi:true`, `viec_pos:'GIAO-MA-1'`) | — | **A** — nhưng bài cũ `thu_KHKHOP1.js` dòng 57 đòi mục POST không có `truong` → phải nới 1 điều kiện (`m.moi ||`) → cần `## Bài thử cũ sửa` (ghi `## Câu hỏi`) |

Tổng ước lượng: ~45 dòng code + 1 mục danh mục + ~220 dòng bài thử (ngân sách phiếu ~80 + ~200).

## Ca thử (ánh xạ nghiệm thu) — `cong_cu/thu_KHGIAO2.js`
- A1: `tenGiam(ma_ahamove)`, không lộ `ma`; `tachGiamGiao` giữ thứ tự mảng (ma_ahamove trước voucher_ship; đảo mảng thì đảo theo — App không sắp); `docBaoGia` giữ `phiGiao` gốc + `tong` của POS (không tự trừ).
- A2: `docDon`/`tienGiaoDon`: có mã + `phi_giao` → { phi, sau }; không có phần tử / thiếu `phi_giao` → null (như cũ); Chromium 390: Thanh toán giao có `giam` = [ma_ahamove, voucher_ship] → thứ tự dòng Phí → Mã Ahamove → Giảm phí giao, tổng = số POS; không có mã → không dòng Mã Ahamove, voucher_ship vẫn hiện; Theo dõi đơn giao có / không `giam`.
- A4: `canTuPos` có mục giam_ma_ahamove đúng khuôn (`co:false`).
- A5: khoá `giam.maAhamove` sửa được (không khoá), `kiemDanhMuc` sạch, `data-nd` trên dòng.
- K3 cấm: App không trừ hai lần — `tong` hiện = `tong` POS; tĩnh: `datDon.js` / `GioHang.jsx` không có phép trừ từ `so_tien` của `ma_ahamove`.
- Đường song song: Thanh toán · Giỏ hàng (cùng `BangTien`) · `Don.jsx` · `TheoDoiDon.jsx` · lịch sử đơn (chỉ hiện `giao.phi` — không đổi).
- K5 (không chặn oan): voucher_ship đứng một mình (không mã Ahamove) vẫn hiện "Giảm phí giao"; đơn nhận tại quầy không đổi; `giam` rỗng như cũ.

## Đột biến (`viec/KH-GIAO-2/dot_bien_tay.js`, việc chỉ đổi `src/` — như KH-VC-2)
BV-KHONG-NHAN-MA-AHAMOVE (bỏ nhánh `tenGiam`) · VS-DAO-THU-TU (BangTien vẽ `sau` trước Phí giao) · VS-HIEN-MA (tên dòng kèm `ma`) · VS-TRU-HAI-LAN (`tienGiaoDon` lấy phí đã trừ mã) · VS-TU-SAP (tachGiamGiao sắp lại). Mỗi cái PHẢI ĐỎ; đối chứng gốc XANH.
Đột biến "không có nút Lấy tại quầy" CHỜ file `KhoiGiao.jsx` vào phạm vi.

## Soát kế hoạch (4 câu)
Ngoài phạm vi? có (đã tách ra, ghi câu hỏi). Có cách ngắn hơn? đã chọn A mọi phần. Ca nghiệm thu chưa có bài thử? A3 + phần K1/K2 "nút" — chờ phạm vi. Đường song song sót? Giỏ hàng cùng BangTien (đã gồm).
