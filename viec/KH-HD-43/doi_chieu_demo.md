# KH-HD-43 — đối chiếu demo + so ảnh

Demo `thiet_ke/app_kh_demo.html` (patch39) không có ảnh nhóm / ảnh thẻ hạng / ảnh gói nạp / ảnh quà / thông tin quán từ POS → mọi khối mới là **lý do (a)** (dữ liệu POS — hẹn v43 ANH-APP-1, CHƯA gộp).
Không màu mới (K9 xanh): ảnh nhóm dùng lớp `pimg` của demo (ảnh tròn viền vàng, khuôn ảnh món), ảnh quà dùng ô `.dq-the .ic` sẵn có; CSS mới `src/giaoDien/anh_pos.css` chỉ hình học.

## Ảnh (`viec/KH-HD-43/so_anh/`, 390 · 360 · 430 × 844, khách mẫu đăng nhập hạng Vàng, POS giả `viec/KH-THU-TONG-1/pos_gia.js`)
- `truoc_<màn>_<rộng>.png` — code gốc (9901cfa), POS v42 (không trường mới).
- `sau_<màn>_<rộng>.png` — code việc này, POS v42 (`tinh.v42`). **K5:** so bằng `so_anh_lech.py truoc sau` → 28/30 cặp **0 điểm ảnh lệch**;
  `menu_430` (81 điểm) và `taikhoan_430` (19 điểm) lệch ở góc phải dải quảng cáo trên cùng (hiệu ứng chạy theo thời gian của dải — không thuộc việc này; ảnh tô đỏ `lech_sau_*`).
- `moi_<màn>_<rộng>.png` — code việc này, POS có ảnh (`tinh.anhV43`: nhóm Trà / Nước ép / Topping có ảnh, Cà phê null, Ăn vặt ảnh 404; Tất cả + Nạp có ảnh, Thẻ null; hạng Bạc / Vàng có ảnh, Kim cương null; gói 1 có ảnh; quà 1 có ảnh; /quan có số + địa chỉ).
  Màn: `menu`, `menu_luoi`, `menu_the`, `menu_nap`, `uudai`, `hang`, `vi_goi`, `doiqua`, `taikhoan`, `hotro`.

## Menu — `moi_menu_*`, `moi_menu_luoi_*`, `moi_menu_the_*`, `moi_menu_nap_*`
| Khối demo | Đã làm | Khác demo / lý do |
|---|---|---|
| Ô nhóm (`.ct`, biểu tượng men 34) | có `nhom_ds[].anh` (khớp `ma` = `data[].nhom`) → ảnh tròn `pimg` 34 px; null / ảnh lỗi → biểu tượng cũ | (a) ảnh POS; cỡ giữ đúng 34 |
| Thanh nhóm thu nhỏ (`.cm`, 26) | cùng ảnh, 26 px | (a) |
| Tiêu đề nhóm (`.cat-title`, 22) | cùng ảnh nhóm, 22 px; tiêu đề Thẻ / Nạp dùng ảnh ô cố định | (a) |
| Ô Tất cả / Nạp tiền / Thẻ thành viên | `o_co_dinh.tat_ca / nap / the`; null → biểu tượng cũ | (a) |
| Ô Topping | Menu KHÔNG có ô riêng — nhóm `topping` là nhóm POS thường, nhận ảnh nhóm `topping` | — |
| Thứ tự nhóm | giữ `nhom_thu_tu` của món; chỉ món thiếu số mới dùng `nhom_ds[].thu_tu` | — |
| Thẻ hạng bán ở Menu | xem "Thẻ hạng" | |
| Gói ở nhóm Nạp tiền | ảnh 40 px bo 12 trước tên gói khi có `/goi-nap[].anh` | (a) |

## Thẻ hạng (TheHoiVien — Ưu đãi `moi_uudai_*`, Menu `moi_menu_the_*`, Hạng thành viên `moi_hang_*`, Thanh toán thẻ, Theo dõi đơn)
| Khối | Đã làm | Khác / lý do |
|---|---|---|
| Thẻ lớn 85,6 × 54 | **Lựa chọn: ảnh POS làm NỀN** phủ kín thẻ (`object-fit: cover`, bo góc theo thẻ — `overflow:hidden` sẵn có), ẩn vân / hoa văn / lấp lánh; chữ App (logo, tên hạng, −%, hội viên, hạn, giá) ĐÈ lên như thẻ hiện nay (lớp chữ z-index 2 — bài thử kiểm điểm giữa chữ "Vàng" là chữ, không phải ảnh) | (a). Ảnh lỗi → thẻ tô màu cũ |
| Thẻ nhỏ (mini / vừa) | cùng ảnh nền | (a) |
| Ảnh thẻ của quán có CHỮ in sẵn | App không dò được chữ trong ảnh → đề nghị quán tải ảnh nền trơn (xem Câu hỏi trong trang_thai.md) | — |
| Trang chủ — khối hội viên (`.points-card.pc-mini`) | KHÔNG đổi: không phải TheHoiVien và `TrangChu.jsx` ngoài Phạm vi; Tài khoản không có thẻ | Câu hỏi |

## Ví — `moi_vi_goi_*` · Đổi quà — `moi_doiqua_*`
| Khối | Đã làm | Khác / lý do |
|---|---|---|
| Bảng chọn gói (`.vt-goi`) | gói có `anh` → ảnh 40 px bo 12 giữa nút chọn và tên; không ảnh → không chèn gì | (a) |
| Thẻ quà (`.dq-the .ic` 48 px) | quà có `anh` → ảnh phủ ô (luật `.dq-the .ic img` sẵn có); không → huy hiệu vé / hộp quà cũ | (a) |

## Hỗ trợ — `moi_hotro_*` · Tài khoản — `moi_taikhoan_*`
| Khối | Đã làm | Khác / lý do |
|---|---|---|
| Hàng số điện thoại / địa chỉ / Zalo / email | `GET /quan` có giá trị → dùng giá trị POS (thắng /admin), hàng gắn mục khoá 🔒 `ht.pos` "POS › Cài đặt quán"; POS null / 404 / lỗi → bản lưu `kh_quan` → mục /admin như cũ | (a) |
| Dòng Hỗ trợ ở Tài khoản | hiện khi POS (hoặc /admin) có số / Zalo / email | như cũ |

Mọi thứ mới khách thấy có khoá + `data-nd` / `data-nd-khoa`: `menu.nhom.anh`, `the.thv.anh`, `vt.goi.anh`, `dq.anh`, `ht.pos` (đều 🔒 POS). Tới được ở /admin: Đi tới màn → Menu / Ưu đãi / Hạng thành viên /
Ví (Bảng chọn gói nạp) / Kho quà / Hỗ trợ → "Chữ của màn này", hoặc ô Tìm chữ "Ảnh" / "POS › Cài đặt quán".

## Thử tay trên điện thoại (sau khi POS gộp v43 và quán tải ảnh)
1. Mở Menu: ô nhóm có ảnh thì thấy ảnh tròn; nhóm chưa có ảnh vẫn biểu tượng cũ.
2. Ưu đãi (đã có hạng): thẻ hội viên dùng ảnh thẻ, chữ tên hạng / hạn vẫn đọc được.
3. Tài khoản › Hỗ trợ: số + địa chỉ là của POS › Cài đặt quán.
