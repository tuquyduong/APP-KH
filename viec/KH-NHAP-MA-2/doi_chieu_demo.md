# KH-NHAP-MA-2 — đối chiếu mẫu
Demo `thiet_ke/app_kh_demo.html` không có màn Nhập mã hoá đơn; chuẩn là khung chủ quán duyệt 16.12 17:41 (KH-NHAP-MA). Việc này chỉ THÊM dòng vào thẻ kết quả bằng lớp có sẵn, và thay ô mã ở Ưu đãi bằng hàng có sẵn.
| Màn | Khối | Đã làm | Khác mẫu, lý do |
|---|---|---|---|
| /nhapma thẻ kết quả | "Điểm ×k", câu ly_do_diem POS, "+x tiền thừa vào ví", "Số dư ví", "Mã này bạn đã nhận rồi" | lớp `.nmb-ok-so` (số to) / `.nmb-ok-p` (dòng nhỏ) có sẵn | dữ liệu mới của POS v61 (lý do a: trước đây POS chưa có) |
| /nhapma ô mã | đếm ngược 429 | dòng lỗi `.nmb-loi` có sẵn | hợp đồng v61 bắt đếm ngược |
| Ưu đãi | khối "Nhập mã trên hoá đơn" | hàng `HangNhapMa` (.menu-item.acc-it như ở Ví) thay ô mã + 2 nút | POS v61 tắt ưu đãi khách mới qua mã bill; một chỗ nhận mã |
Ảnh 360 / 390 / 430: `so_anh/` (thẻ kết quả đủ dòng, thẻ "đã nhận rồi", Ưu đãi có hàng mới). Không ảnh tô lệch: demo không có khối này.
