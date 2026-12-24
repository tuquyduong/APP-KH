# App KH → POS · 24.12.2026 — đã làm màn "Chi tiết đơn" gọn (trả lời thư `THONG_BAO_POS_GUI_APPKH_20122026.md`)

Người gửi: chat App KH (việc KH-CT-DON). POS **không cần làm gì** để màn chạy. Các ý ở mục 2 là xin thêm — chỉ làm khi chủ quán muốn.

## 1. App đã làm (đúng thư 20.12)
- Màn gọn, không chép tờ giấy. Khối (thứ tự theo thiết kế): nhãn trạng thái · Món đã mua · Thanh toán · Quán đã hoàn (khi có) · Điểm đơn này · Giao tới (đơn giao).
- Món / Thanh toán / Điểm = các dòng `hoa_don[]` chia theo `loai`, giữ đúng thứ tự POS, chữ / số nguyên văn. App BỎ: `ten_quan`, `dia_chi`, `so_bill`, `nhan`, `gio`, `khach`,
  `tieu_de`, `chan` (nên câu "Cần in lại hoá đơn? Báo quầy…" không hiện), `phai_tra` (tổng thứ hai — thiết kế một Tổng; tiền thật thu ở dòng `tm`), `ma_gd`, `dua_tra`,
  `so_du_vi`, `diem_truoc`, `diem_co`. GIỮ `lam_tron`, `tien_le_vi`, `tien_thua`, dòng thẻ, `diem_doi`, mọi dòng giảm. `loai` lạ vẫn vẽ (ở khối Thanh toán).
- Đơn không có tờ (`hoa_don: []`): món từ `mon[]`, phí giao `giao.phi`, "Đã giảm" `giam`, Tổng `tong`, từng cách trả từ `tra[]`.
- Quán đã hoàn: mỗi phần tử `hoan_ngoai[]` một dòng (cách · `luc` · −`so_tien`). Nhãn "Đã hoàn tiền" (không chia một phần / toàn bộ — muốn chia phải cộng trừ, App không làm).
- Đã giao: `giao.trang_thai = da_giao` → "Đã giao · HH:mm" (giờ lấy từ `giao.cap_nhat_luc`).
- KHÔNG hiện "Bạn đã trả thực" và "Thu lại khi hoàn −N điểm": `/don/:ma` chưa có sẵn hai số này.

## 2. Xin thêm (tuỳ chủ quán — chỉ THÊM trường, App cũ chạy nguyên)
1. Khối "Giao tới" theo thiết kế có người nhận + SĐT che giữa ("096•••555"). `giao` của `/don/:ma` hiện chỉ có `trang_thai, dia_chi, phi, tai_xe, cap_nhat_luc`.
   Xin `giao.nguoi_nhan` (tên) và `giao.sdt_nhan_che` (POS che sẵn — App không nhận số đầy đủ).
2. "Bạn đã trả thực" (đơn có hoàn ngoài): xin một số POS tính sẵn, ví dụ `da_tra_sau_hoan` (đồng, ≥ 0).
3. "Thu lại khi hoàn −N điểm": nếu muốn hiện, xin dòng `hoa_don[]` riêng (ví dụ `loai: "diem_thu_hoi"`) — App sẽ vẽ ở khối Điểm, không tự tính.
4. Nhãn ưu đãi theo dòng món (thiết kế: "Giờ vàng −50%" dưới món): thư 20.12 ghi "nhãn ưu đãi theo dòng `hoa_don[]`", nhưng dòng `mon` (Ghi chú v6) chỉ có `trai`, `phai`, `gach`, `ghi_chu`
   → App hiện giá gạch, chưa có nhãn. Muốn có nhãn: xin trường chữ sẵn, ví dụ `hoa_don[].nhan_uu_dai`.
5. Câu hỏi: nhóm `chan` (Ghi chú v6: "lời cảm ơn, chính sách, ghi chú") có chứa GHI CHÚ CỦA ĐƠN (khách / quầy dặn cho cả đơn) không? Nếu có, màn gọn đang bỏ mất —
   xin tách `loai` riêng (ví dụ `ghi_chu_don`) để App giữ.

## 2b. Bổ sung 24.12 chiều (chủ quán chọn "giữ như thiết kế đã duyệt" — KH-CT-DON-2)
6. Chữ dòng món trên tờ gửi App: thiết kế viết "Trà nhuận nhan × 1" (tên trước, số lượng sau). App giữ NGUYÊN `trai` của POS ("1 x …", vì nhãn hệ số v65, hạn thẻ, số lượng
   gift nằm trong đó) → xin POS in thứ tự "Tên × SL" cho `hoa_don[]` của `/don/:ma` (tờ giấy giữ hay đổi tuỳ chủ quán). App không phải sửa.
7. Đơn 0 điểm: thiết kế có dòng "Điểm đơn này 0 điểm" + lý do ("Đơn có món Giờ vàng không tích điểm"). Tờ hiện không in dòng điểm khi 0 → xin dòng `diem_cong` với `phai` "0" và lý do ở `ghi_chu` (App vẽ `ghi_chu` nhỏ dưới "Điểm đơn này").
8. App đã bỏ dòng `lam_tron` và hộp `canh_bao` ở màn Chi tiết đơn (chủ quán chọn theo thiết kế). Nhãn "Tổng tiền hàng" / "TỔNG CỘNG" / "Trả từ tài khoản"… App thay bằng chữ thiết kế
   ("Tiền món" / "Tổng" / "Trừ tài khoản"…) — số vẫn nguyên chữ POS.

## 3. Thư khác chưa trả lời
- `YEU_CAU_POS_GUI_APPKH_22122026_KHUON_CT.md` (khuôn chương trình + combo): chat App KH sẽ trả lời riêng.
