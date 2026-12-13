# KH-HANG-AN — đối chiếu demo (thiet_ke/app_kh_demo.html, patch39)

Ảnh: Chromium + Playwright có sẵn, tỉ lệ điểm ảnh 2, POS giả (viec/KH-THU-TONG-1/pos_gia.js) thêm hạng kiểu TEST `{id:7, phan_tram:0.1, chi_cap:false, goi:[]}` đứng ĐẦU
/hang (như POS thật 13.12) và dòng `gia_hang` hạng 7 cho mọi món. "Trước" = gốc 99cdaec, "sau" = nhánh. Công cụ chụp / ghép ở nháp (/tmp/chup_hangan — không thuộc kho).
- `so_anh/truoc_sau_hang_thanh_vien_<360|390|430>.png` — bảng So sánh nhanh: trước (trái, có cột TEST "Chưa mở bán", 4 hạng → bảng cuộn ngang) | sau (phải, Bạc · Vàng · Kim cương).
- `so_anh/truoc_menu_1280.png`, `so_anh/sau_menu_1280.png`, `so_anh/truoc_trangchu_1280.png`, `so_anh/sau_trangchu_1280.png` — màn rộng: thẻ món trước "THƯỜNG · TEST · BẠC · VÀNG",
  sau "THƯỜNG · BẠC · VÀNG".
- `so_anh/doi_chieu_the_mon_<360|390|430>.png` — thẻ món demo (`prodCard` có `.lad`, trái) | App sau (giữa) | tô chỗ lệch (phải, đỏ).

## Thẻ món (Menu / Trang chủ — demo prodCard `.lad`)
| Khối trong demo | Đã làm | Khác gì · lý do |
|---|---|---|
| Bậc giá `.lad` 3 cột (THƯỜNG · VÀNG · KIM CƯƠNG, ô của khách `.me`) | không đổi giao diện; số cột = số hạng MỞ POS trả (sau: Thường · Bạc · Vàng = 3 cột như demo) | Tên / số hạng là dữ liệu POS (lý do a/b — demo dùng số mẫu). Món khác, nhãn, mô tả 2 dòng: có từ trước (KH-THE-MON-1), không do việc này |
| Màu, phông, bóng, bo góc | không thêm CSS | — (K9 xanh) |

## Hạng thành viên — So sánh nhanh (bản thiết kế 14.11, KH-THE-2; demo không có bảng này)
| Khối | Đã làm | Khác gì · lý do |
|---|---|---|
| Cột từng hạng | chỉ hạng mở (+ hạng khách đang giữ) | Trước: hạng đã tắt hiện "Chưa mở bán". Sau 3 hạng → bảng vừa màn (không `ss-rong` cuộn ngang); giá dài xuống dòng ("150.000 / đ") là khuôn 3 cột sẵn có, không do việc này |

## Nghiệm thu /admin
Không thêm chữ / ảnh / khối mới cho khách → không khoá danh mục mới. Tên hạng, %, gói vẫn là nhóm A (🔒 POS).
