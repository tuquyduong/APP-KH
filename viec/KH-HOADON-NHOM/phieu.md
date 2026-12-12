# KH-HOADON-NHOM — Tờ hoá đơn: dòng voucher hiện màu giảm như các dòng giảm khác
<!-- Chat App KH 12.12 (rà soát độc lập App↔POS mục 8). Việc thường [Th] — chỉ cách VẼ dòng POS dựng sẵn; App không tính tiền. -->
## Mục tiêu
`hoa_don[]` của `GET /don/:ma` (hợp đồng "Ghi chú v15", dòng 699–705) có `loai` `voucher`, `giam_ship`, `the` mà `src/hoaDon.js` chưa xếp nhóm:
dòng `voucher` ("Voucher <MÃ>  −x") vẽ như dòng thường, không màu giảm như `giam_ma` ngay trên nó. Xếp đủ: `voucher`, `giam_ship` vào nhóm tiền
(`voucher` là dòng giảm); `the` vào nhóm món. Chữ / số vẫn NGUYÊN POS, thứ tự NGUYÊN POS.
## Phạm vi
src/hoaDon.js (NHOM, laDongGiam)
cong_cu/thu_KHHOADONNHOM.js (bài mới)
viec/KH-HOADON-NHOM/bang_chung_do.txt
viec/KH-HOADON-NHOM/trang_thai.md
Không đổi chữ khách thấy (không khoá /admin mới).
## Nghiệm thu
- A1 `laDongGiam('voucher')` = true; `giam_*`, `ma_ahamove`, `uu_dai_dot` vẫn true; `phi_giao`, `tong`, `mon` vẫn false.
- A2 Mọi `loai` hợp đồng liệt kê cho `hoa_don[]` đều có nhóm (không rơi vào 'la'): `voucher`, `giam_ship` → tien; `the` → mon.
- A3 `docHoaDon` không đổi: giữ thứ tự, bỏ `ghi_no`.
