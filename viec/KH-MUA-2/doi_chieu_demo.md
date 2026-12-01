# KH-MUA-2 — đối chiếu thiết kế (bản 2 chủ quán duyệt 30.11: `anh/d_g1b.webp`, `anh/d_g2.webp`, `anh/d_td.webp`)

Ảnh App 390 px (POS giả của `cong_cu/thu_KHMUA2.js`, `LUU_ANH_DIR=viec/KH-MUA-2/so_anh`): `so_anh/giao-hieu_390.png` (cạnh d_g1b), `so_anh/giao-phi_390.png` (cạnh d_g2),
`so_anh/theo-doi-tai-xe_390.png` (cạnh d_td). Lý do khác: (a) dữ liệu POS / việc sau · (b) chữ mẫu · (c) chưa có · (d) màn rộng · (P) phiếu / chủ quán ghi khác ảnh.

## Thanh toán — chọn cách nhận + khối "Giao đến" (d_g1b, d_g2)
| Khối thiết kế | Đã làm | Khác gì, lý do |
|---|---|---|
| Hai ô Giao tận nơi / Nhận tại quầy (`mode-row`) | Có, ô giao chọn được khi `mo` + `dang_nhan` | Ô quầy giữ chữ đang chạy "Lấy tại quầy · Miễn phí giao" (ảnh: "Nhận tại quầy · Không mất phí giao") — (P) F3 "nhận tại quầy y như cũ"; chữ sửa được ở /admin (`tt.nhan.quay*`). |
| "Ahamove · trong 10 km" | `gh.nhan.km` với `km_toi_da` POS | — |
| Mặc định chọn Giao (ảnh) | Mặc định "Lấy tại quầy" | (P) B1: mặc định Nhận tại quầy như hôm nay. |
| Ô Địa chỉ + "Ahamove hiểu là" + Đúng địa chỉ này / Sửa lại | Có (`gh-hieu`, `gh-dung`, `gh-sua`) | Thêm dòng gợi ý dưới ô (B2) và hàng chip 3 địa chỉ đã giao (5a) — (P). |
| Hộp phí "Phí giao 18.000đ · 3,2 km · giữ giá tới 10:00" + "Đổi địa chỉ" | Có (`gh-phi`), số POS | Hộp phí luôn ở CUỐI khối (như d_g2), không xen giữa ô địa chỉ và ô chi tiết như d_g1b — một vị trí cho cả hai trạng thái (đơn giản). |
| Ô "Số nhà, hẻm, tòa, tầng (cho tài xế)" | Có | — |
| Người nhận một ô "Linh · 0909 123 456" (d_g2) | Hai ô cạnh nhau: tên · SĐT | (P) B2 "tên + SĐT điền sẵn, sửa được"; App kiểm riêng từng ô (A3). |
| Ghi chú cho tài xế | Có (≤ 300) | — |
| Nút "Tính phí giao" | Có (`gh-tinh`, kiểu `ghost-btn`) | Ảnh không vẽ trạng thái trước khi tính — dùng nút phụ sẵn có của demo. |
| Bảng tiền: Tiền hàng / Phí giao Ahamove (3,2 km) / Tổng | Có (BangTien `phiChu`) | Trước khi xác nhận địa chỉ: bảng ghi "Tổng tiền sẽ hiện khi quán xác nhận" (ảnh d_g1b vẽ 99.000đ) — (P) B4 chỉ báo giá khi đã có báo phí + xác nhận. |
| Hộp "Lưu ý giao hàng" + câu không hoàn, ngay trên nút | Có (`gh-luu-y`), câu NGUYÊN của POS | — |
| Nút "Thanh toán qua QR 117.000đ" | Nút đặt sẵn có | — |

## Theo dõi đơn (d_td)
| Khối thiết kế | Đã làm | Khác gì, lý do |
|---|---|---|
| Ô số đơn to "#TQD48" | KHÔNG hiện cho đơn giao | (P) C1: "Không có ô Số đơn — đọc cho nhân viên (chỉ đơn tại quầy)". Số đơn vẫn ở tên màn "Đơn #…". |
| Thẻ "Ahamove · cập nhật 09:28" + dòng lớn | Có (`gh-td`), chữ theo `buocGiao` (9 trạng thái) | — |
| Tài xế: vòng chữ cái đầu, tên, "Xe máy · biển số", nút "Gọi tài xế" | Có (`gh-tx`, `a.gh-goi` tel:) | Không có `sdt` → ẩn nút (C1). |
| 5 bước (Chờ thanh toán … Đã giao thành công) | Khối `the-buoc` sẵn có, bước theo `giao.trang_thai` | — |
| Chi tiết đơn (món) | Như cũ | — |
| Bản đồ | Không | (P) chủ quán 30.11: không bản đồ. |

## Màn khác
- Chi tiết đơn / Lịch sử đơn: thêm dòng "Giao tận nơi · <địa chỉ>" (+ "Phí giao" ở Chi tiết) — chỉ đơn có `giao`; đơn tại quầy y như cũ.
- Nhận tại quầy: khi POS cũ / `mo: false` → chỉ một ô "Lấy tại quầy" (nút giao ẩn — B1), phần còn lại y như cũ.
