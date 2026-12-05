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
| Chi tiết đơn / theo dõi đơn | **BẢN 2 (POS đính chính 05.12): KHÔNG đọc `giam[]` của đơn.** Bản 1 (`tienGiaoDon` ở `Don.jsx` / `TheoDoiDon.jsx`) đã BỎ; hai màn trả về bản gốc. Dòng "Mã Ahamove" của đơn là dòng `hoa_don[]` loai `ma_ahamove` do POS dựng: `src/hoaDon.js` xếp vào nhóm `tien` + `laDongGiam(loai)` (`giam_*` hoặc `ma_ahamove`); `HoaDonKhach.jsx` tô `.discount` theo `laDongGiam`. Chữ / số NGUYÊN POS | tự dựng dòng từ `giam[]` (POS không gửi) | **A** (~6 dòng; bỏ ~25 dòng của bản 1) |
| `canTuPos.js` | 3 mục `co:false`, `moi:true`, `viec_pos:'GIAO-MA-1'`: `giam_ma_ahamove` (`POST /giao/bao-phi`), `giam[].loai=ma_ahamove` (`POST /gio/bao-gia`), `don.hoa_don[].loai=ma_ahamove` (`GET /don/:ma`); KHÔNG mục nào ghi `giam[]` cho `POST /don` / `GET /don/:ma` | — | **A** — bài cũ `thu_KHKHOP1.js` dòng 57 đòi mục POST không có `truong` → nới 1 điều kiện (`!(m.moi && !m.co)`) → cần `## Bài thử cũ sửa` (C2) |

Tổng ước lượng (bản 2): ~25 dòng code + 1 mục danh mục + ~230 dòng bài thử (ngân sách phiếu ~80 + ~200).

## Ca thử (ánh xạ nghiệm thu) — `cong_cu/thu_KHGIAO2.js`
- A1: `tenGiam(ma_ahamove)`, không lộ `ma`; `tachGiamGiao` giữ thứ tự mảng (ma_ahamove trước voucher_ship; đảo mảng thì đảo theo — App không sắp); `docBaoGia` giữ `phiGiao` gốc + `tong` của POS (không tự trừ).
- A2 (bản 2): `nhomHoaDon('ma_ahamove')` = `tien`; `laDongGiam`; `docHoaDon` giữ dòng NGUYÊN chữ / số + thứ tự POS; nguồn `Don.jsx` / `TheoDoiDon.jsx` / `docDon` KHÔNG đọc `.giam` của đơn, `tienGiaoDon` không còn; Chromium: Theo dõi đơn + Chi tiết đơn có `hoa_don[]` → Phí giao → Mã Ahamove (`.discount`) → Giảm phí giao; đơn mang `giam[]` + `phi_giao` mà không có `hoa_don[]` → KHÔNG dòng Mã Ahamove (App không đọc); đơn cũ như cũ. Thanh toán giao có `giam` = [hang, ma_ahamove, voucher_ship] → thứ tự dòng Phí → Mã Ahamove → Giảm phí giao, tổng = số POS; không có mã → không dòng Mã Ahamove, voucher_ship vẫn hiện.
- A4: `canTuPos` có 3 mục đúng khuôn (`co:false`), không mục `giam[]` ở `/don`.
- A5: khoá `giam.maAhamove` sửa được (không khoá), `kiemDanhMuc` sạch, `data-nd` trên dòng.
- K3 cấm: App không trừ hai lần — `tong` hiện = `tong` POS; tĩnh: `datDon.js` / `GioHang.jsx` không có phép trừ từ `so_tien` của `ma_ahamove`.
- Đường song song: Thanh toán · Giỏ hàng (cùng `BangTien`) · `Don.jsx` · `TheoDoiDon.jsx` · lịch sử đơn (chỉ hiện `giao.phi` — không đổi).
- K5 (không chặn oan): voucher_ship đứng một mình (không mã Ahamove) vẫn hiện "Giảm phí giao"; đơn nhận tại quầy không đổi; `giam` rỗng như cũ.

## Đột biến (`viec/KH-GIAO-2/dot_bien_tay.js`, việc chỉ đổi `src/` — như KH-VC-2)
Bản 2 — 13 đột biến: BV-KHONG-NHAN-MA-AHAMOVE (bỏ nhánh `tenGiam`) · VS-DAO-THU-TU-DONG (`BangTien` vẽ mọi dòng giảm trước Phí giao) · VS-HIEN-MA (tên dòng kèm `ma`) · VS-TRU-LAI-TONG (`docBaoGia` tự trừ `tong`) · VS-VE-MA-0-DONG · VS-VOUCHER-SHIP-KHONG-SAU-PHI · **VS-DOC-GIAM-CUA-DON (`docDon` đọc `giam[]` của GET /don — phiếu bản 2 mục 4)** · BV-HOADON-KHONG-NHOM-TIEN · VS-LA-DONG-GIAM-THIEU-MA-AHAMOVE · VS-LA-DONG-GIAM-CA-PHI-GIAO · BV-HOADON-KHACH-KHONG-GOI-LA-DONG-GIAM · BV-MA-AHAMOVE-KHONG-SUA-DUOC · BV-HOADON-KHACH-KHONG-TO-DISCOUNT. Mỗi cái PHẢI ĐỎ; đối chứng gốc XANH. Các đột biến `tienGiaoDon` của bản 1 đã bỏ cùng code.
Đột biến "không có nút Lấy tại quầy" CHỜ file `KhoiGiao.jsx` vào phạm vi.

## Soát kế hoạch (4 câu)
Ngoài phạm vi? có (đã tách ra, ghi câu hỏi). Có cách ngắn hơn? đã chọn A mọi phần. Ca nghiệm thu chưa có bài thử? A3 + phần K1/K2 "nút" — chờ phạm vi. Đường song song sót? Giỏ hàng cùng BangTien (đã gồm).
