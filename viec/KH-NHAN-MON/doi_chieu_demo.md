# KH-NHAN-MON — đối chiếu demo
Demo có nhãn trên ẢNH (".prod-tag" Giờ vàng −%; nhãn "Mới" App tự vẽ từ `moi` đặt bên phải ảnh — KH-NHU-CAU-2) và hạng "#1 #2" (".rk") ở tab Bán chạy. Hợp đồng v52 đổi nguồn:
nhãn do POS đặt (tên + màu), "Mới" là một nhãn POS, Bán chạy theo nhãn POS. Màu chip là DỮ LIỆU POS (nhóm A, gán ở style) — CSS App chỉ dùng biến demo làm màu dự phòng (K9 xanh).

| Màn | Khối | Demo / đang chạy | Đã làm | Khác gì / lý do |
|---|---|---|---|---|
| Menu, Trang chủ (thẻ món) | nhãn món | "Mới" trên ảnh (từ `moi`); không nhãn khác | chip POS (≤ 2, màu POS) ngay trên tên; thẻ chừa một dòng khi menu có nhãn | (a) dữ liệu POS mới v52; chủ quán chốt nhãn món 10.12 15:53 — vị trí: Câu hỏi Q1 |
| Menu, Trang chủ (thẻ món) | "Mới" từ `moi` | có | bỏ | thư POS 11.12d: "không vẽ thêm chữ Mới từ trường moi" (tránh hai chữ Mới) |
| Trang chủ | tab Bán chạy | danh sách /admin + "#1 #2" | theo nhãn POS `ban_chay`, không "#1 #2" | chủ quán: một nguồn POS (bỏ danh sách /admin) |
| Trang chủ | tab Món mới / Hot / Đặc biệt | (KH-MENU-HL-2) theo nhãn (khớp tên hoặc mã) | theo `ma` POS; nhãn ma null không thành tab | hợp đồng v52 (mã cố định) |
| Trang món | nhãn | "Mới" trên ảnh | chip POS ngay trên tên | như thẻ món |
| Menu Highlands | nhóm Bán chạy / Món mới / Hot / Đặc biệt | như Trang chủ | theo `ma` POS | như trên |

Ảnh `so_anh/`: `menu-nhan_{360,390,430}.png` (Menu, chip trên tên, giá thẳng hàng), `trang-mon-nhan_390.png`, `trang-chu-tab-nhan_390.png`.
