# KH-IOS-WEB-2 — đối chiếu demo (`thiet_ke/app_kh_demo.html`, patch39)

Demo KHÔNG có bốn màn này (Chính sách riêng tư, Xoá tài khoản, màn đồng ý của khách cũ, ô đồng ý ở đăng ký) — chủ quán đặt thêm 02–03.12 nên không có khối nào để "chép nguyên".
Cách làm: dựng bằng các lớp / biến màu / phông CÓ SẴN của demo (`.topbar`, `.card.pf-card`, `.checkout-btn`, `.ghost-btn`, `.menu-item`, `.support-row`, `.nt-state`, `.sheet`; biến `--pink-dark`, `--ink`, `--muted`, `--line`, `--cream`, `--tq-red`), không màu / phông mới (K9 xanh, `thu_KHIOSWEB2` ca D4). Lý do khác demo: (a) khối chưa có trong demo.
Ảnh: `so_anh/` (360 · 390 · 430 · 768; riêng Hỗ trợ và Xoá tài khoản 360 · 390 · 768).

## Trang Chính sách riêng tư (`/chinh-sach-rieng-tu`) — `so_anh/chinh-sach_*.png`
| Khối | Đã làm | Khác gì / lý do |
|---|---|---|
| Đầu màn | `DauManCon` (nút lùi tròn + tên màn) như mọi màn con của demo | giống |
| Tiêu đề văn bản | căn giữa, đậm, `--pink-dark` | (a) kiểu văn bản pháp lý chủ quán chốt 03.12 07:33 |
| Dòng phụ "(Áp dụng cho …)" | căn giữa, nghiêng, có đường kẻ dưới | (a) |
| Đoạn mở đầu | căn đều, thụt đầu dòng, "(sau đây gọi là …)" nghiêng, tên quán đậm nghiêng | (a) |
| Điều 1–12 | tiêu đề đậm `--pink-dark`; đoạn căn đều; mục "–" thụt vào; thân 15px / dòng 1,65 / đậm 600, phông Inter của App | (a) |
| Ngày có hiệu lực | căn phải, đậm nghiêng | (a) |
| Màn rộng | cột chữ tối đa ~70 ký tự, canh giữa | (d) màn ≥ 768 |

## Xoá tài khoản (`/taikhoan/xoa`) — `so_anh/xoa-tai-khoan_*.png`
| Khối | Đã làm | Khác gì / lý do |
|---|---|---|
| Lối vào | chữ nhỏ "Xoá tài khoản" dưới "Đăng xuất" ở Tài khoản (vùng chạm ≥ 44px) | (a) |
| Khối "Khi xoá, bạn sẽ mất" | thẻ `pf-card`, danh sách có đường kẻ; chỉ dòng có giá trị (không số bịa — K3) | (a) dữ liệu từ POS `/toi/truoc-khi-xoa` |
| Ô xác nhận + mật khẩu / mã | `label` ô vuông không đánh sẵn; `OMatKhau` / `otp-in` có sẵn của App | (a) |
| Nút xoá | `checkout-btn` nền `--tq-red` (có trong demo), mờ tới khi đủ điều kiện | (a) |
| "Đã xoá tài khoản" | lớp phủ toàn màn, tiêu đề + một câu + nút "Về Trang chủ" | (a) |
| POS chưa có cửa | khối "đang tạm đóng" + nút Hỗ trợ | (a) việc POS XOA-TK-1 chưa gộp |

## Màn đồng ý của khách cũ — `so_anh/man-dong-y_*.png`
| Khối | Đã làm | Khác gì / lý do |
|---|---|---|
| Lớp che toàn trang (che cả thanh tab) | nền `--cream`, nội dung canh giữa dọc, cuộn được khi màn thấp / chữ to | (a) |
| Tiêu đề, một đoạn giải thích, "Đọc Chính sách riêng tư" (bảng nổi `.sheet`) | chữ chủ quán chốt | (a) |
| "Đồng ý và tiếp tục" / "Để sau" | hai nút cùng cỡ (`min-height:48px`), chính trên phụ dưới; dòng nhỏ giải thích dưới | (a) |

## Ô đồng ý ở đăng ký (bước "Thông tin của bạn") — `so_anh/dang-ky-dong-y_*.png`
| Khối | Đã làm | Khác gì / lý do |
|---|---|---|
| Ô vuông + "Tôi đã đọc và đồng ý với **Chính sách riêng tư**" (chữ đậm bấm được → bảng nổi, không rời màn) | bản 2 (06.12, gộp main): dưới ô Mã giới thiệu (KH-GT-1), trên nút "Hoàn tất" — thứ tự Tên · Xưng hô · Địa chỉ · Mã giới thiệu · ô đồng ý · nút (ảnh chụp lại 06.12) | (a) |
| Chưa đánh | nút "Hoàn tất" mờ + dòng nhỏ xám "Cần đồng ý Chính sách riêng tư để tạo tài khoản." | (a) |

## Hỗ trợ (A5) — `so_anh/ho-tro_*.png`
| Khối | Đã làm | Khác gì / lý do |
|---|---|---|
| Hàng liên hệ | chỉ biểu tượng men cỡ 48 + giá trị (không chữ tên hàng; tên nằm ở `aria-label`); thứ tự gọi · Zalo · email · địa chỉ · Chính sách | (a) chủ quán chốt 03.12 |
| Hàng ẩn khi trống | số / Zalo / email trống nên ẩn (không hiện số bịa — K3; không 1900 xxxx — mục (b)) | giống luật dữ liệu thiếu |
