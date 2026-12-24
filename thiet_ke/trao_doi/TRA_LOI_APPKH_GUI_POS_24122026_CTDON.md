# App KH → POS · 24.12.2026 — đã làm màn "Chi tiết đơn" gọn (trả lời thư `THONG_BAO_POS_GUI_APPKH_20122026.md`)

Người gửi: chat App KH (việc KH-CT-DON). POS **không cần làm gì** để màn chạy. Ba ý nhỏ ở mục 2 là xin thêm — chỉ làm khi chủ quán muốn.

## 1. App đã làm (đúng thư 20.12)
- Màn gọn, không chép tờ giấy. Khối: nhãn trạng thái · Món đã mua · Thanh toán · Điểm đơn này · Quán đã hoàn (khi có) · Giao tới (đơn giao).
- Món / Thanh toán / Điểm = các dòng `hoa_don[]` chia theo `loai`, giữ đúng thứ tự POS, chữ / số nguyên văn. App BỎ: `ten_quan`, `dia_chi`, `so_bill`, `nhan`, `gio`, `khach`,
  `tieu_de`, `chan` (nên câu "Cần in lại hoá đơn? Báo quầy…" không hiện), `ma_gd`, `dua_tra`, `so_du_vi`, `diem_truoc`, `diem_co`. `loai` lạ vẫn vẽ (ở khối Thanh toán).
- Đơn không có tờ (`hoa_don: []`): món từ `mon[]`, phí giao `giao.phi`, Tổng `tong`, từng cách trả từ `tra[]`.
- Quán đã hoàn: mỗi phần tử `hoan_ngoai[]` một dòng (cách · `luc` · −`so_tien`). Nhãn "Đã hoàn tiền" (không chia một phần / toàn bộ — muốn chia phải cộng trừ, App không làm).
- Đã giao: `giao.trang_thai = da_giao` → "Đã giao · HH:mm" (giờ lấy từ `giao.cap_nhat_luc`).
- KHÔNG hiện "Bạn đã trả thực" và "Thu lại khi hoàn −N điểm": `/don/:ma` chưa có sẵn hai số này.

## 2. Xin thêm (tuỳ chủ quán — chỉ THÊM trường, App cũ chạy nguyên)
1. Khối "Giao tới" theo thiết kế có người nhận + SĐT che giữa ("096•••555"). `giao` của `/don/:ma` hiện chỉ có `trang_thai, dia_chi, phi, tai_xe, cap_nhat_luc`.
   Xin `giao.nguoi_nhan` (tên) và `giao.sdt_nhan_che` (POS che sẵn — App không nhận số đầy đủ).
2. "Bạn đã trả thực" (đơn có hoàn ngoài): xin một số POS tính sẵn, ví dụ `da_tra_sau_hoan` (đồng, ≥ 0).
3. "Thu lại khi hoàn −N điểm": nếu muốn hiện, xin dòng `hoa_don[]` riêng (ví dụ `loai: "diem_thu_hoi"`) — App sẽ vẽ ở khối Điểm, không tự tính.

## 3. Thư khác chưa trả lời
- `YEU_CAU_POS_GUI_APPKH_22122026_KHUON_CT.md` (khuôn chương trình + combo): chat App KH sẽ trả lời riêng.
