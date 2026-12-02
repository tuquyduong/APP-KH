# KH-MUA-3 — đối chiếu thiết kế (chủ quán duyệt 02.12: `anh/d1.webp` · `d2.webp` · `d3.webp` · `d4.webp`, mẫu HTML `mau.html`)

Ảnh App 390 px (POS giả + vị trí giả của `cong_cu/thu_KHMUA3.js`, `LUU_ANH_DIR=viec/KH-MUA-3/so_anh`): `so_anh/d1_390.png` … `d4_390.png` (vùng "Giao đến": tiêu đề + thẻ),
cặp ảnh thiết kế ↔ App: `so_anh/cap_d1.png` … `cap_d4.png`. Ảnh thiết kế vẽ ở cỡ 2× (780 px), App chụp 1× — so bằng mắt theo khối, không so điểm ảnh.
Khác chung mọi ảnh: chữ trong ô nhập / nhãn nhỏ hơn ảnh — ảnh vẽ theo cỡ của KH-GD-1 (ô 16px, nhãn 13px, sửa `giaoDien.css`) CHƯA gộp; phiếu cấm MUA-3 sửa `giaoDien.css` (P).
Ảnh App có thêm ô "Ghi chú cho tài xế" (P B1) và người nhận là tên / SĐT của POS giả.
Lý do khác: (a) dữ liệu POS / việc sau · (b) chữ mẫu · (c) chưa có · (d) màn rộng · (P) phiếu / quyết định chủ quán ghi khác ảnh · (T) công cụ kiểm của kho buộc.

## d1 — màn đầu (chưa định vị)
| Khối thiết kế | Đã làm | Khác gì, lý do |
|---|---|---|
| Nút hồng đặc "Lấy địa chỉ giao hàng bằng vị trí của tôi" + biểu tượng ngắm, ≥ 48 px | `.gh-gps` (CSS chép `mau.html`), SVG ngắm chép nguyên mẫu | — |
| Câu chủ quán dưới nút | `gh.gps.phu` đúng chữ 01.12 16:20 | — |
| Chip địa chỉ đã giao | Như KH-MUA-2, chữ "<đường>, <Phường …>" không mã; chip có mã dùng biểu tượng ngắm | (P) B6 |
| Vạch "hoặc nhập địa chỉ" | `.gh-hoac` | — |
| Ô "Số nhà, ngõ / ngách, tên đường *" | `.gh-dia-chi`, dấu * qua `.gh-bat::after` | — |
| Ô "Phường / Xã" có mũi tên ↓ + dòng nhỏ "Hà Nội có 126 …" | combobox `.gh-phuong` + `.gh-chon-o::after`; đã chọn (không đang gõ) → mũi tên đổi thành nút bỏ chọn ✕ (44 px), d3 / d4 vẽ mũi tên | (P) B2 "nút xoá nhỏ khi đã chọn" |
| Ô "Tòa, tầng, phòng (cho tài xế)" | `.gh-chi-tiet` (= chi tiết cũ, vào `giao.ghi_chu`) | — |
| Người nhận (một / hai ô) | Hai ô tên · SĐT như KH-MUA-2 | Giữ KH-MUA-2 (P) |
| Ghi chú cho tài xế | Có | Mẫu d1 không vẽ (P) B1 có |
| Nút "Tính phí giao" | Có | — |

## d2 — gõ tên phường cũ
| Khối thiết kế | Đã làm | Khác gì, lý do |
|---|---|---|
| Danh sách dưới ô, dòng vàng #FFF1E8 đầu "Phường **Kim Mã** cũ nay chia vào 3 phường dưới. **Không chắc…?** …" | `.gh-ds-bao` (không phải lựa chọn) — chữ `gh.chia` + `gh.chia.hoi` + `gh.chia.cach` | — |
| 3 dòng "Phường Giảng Võ / Ba Đình / Ngọc Hà" + "gồm một phần phường <mark>Kim Mã</mark> cũ (Ba Đình)" | Có, `<mark>` nền #fde8ee | Thứ tự theo dữ liệu (mã đơn vị): Ba Đình · Ngọc Hà · Giảng Võ — ảnh vẽ Giảng Võ đầu. Dữ liệu không có "phần lớn nằm ở đâu" để xếp khác; phiếu A2 nêu ba tên, bài thử so TẬP (P) |
| Dòng nhỏ "Hà Nội có 126…" ẩn khi danh sách mở | Có | — |

## d3 — đã định vị + phí
| Khối thiết kế | Đã làm | Khác gì, lý do |
|---|---|---|
| Ô xanh #E9F6EE "✓ Đã định vị · Cách quán 1,9 km" + "Bỏ vị trí" | `.gh-da-wrap` / `.gh-da`, km của báo phí POS | Số km theo POS (b) |
| "Xem vị trí trên bản đồ ›" | `.gh-ban-do` mở `https://www.google.com/maps?q=<lat>,<lng>` | Đường dẫn khác phiếu D3 (`/maps/search/?api=1&query=`) — (T) bộ kiểm K2 cấm chữ "api" đứng riêng ngoài `/api/kh`; xem Câu hỏi 2 trong trang_thai.md |
| Ô đường / Phường / Tòa / Người nhận | Như d1 | — |
| Hộp phí "Phí giao 18.000đ · 1,9 km · giữ giá tới 21:05" + "Đổi" | Như KH-MUA-2 (chữ nút "Đổi địa chỉ" của danh mục) | Giữ chữ KH-MUA-2 (P) |

## d4 — không lấy được vị trí + thiếu số nhà
| Khối thiết kế | Đã làm | Khác gì, lý do |
|---|---|---|
| Dòng đỏ ⚠ "Chưa lấy được vị trí chính xác…" dưới câu chủ quán | `.gh-bao.gh-bao-vi-tri` | — |
| Ô đường viền hồng + dòng ⚠ "Thêm số nhà (vd 12, 12A)…" | `.gh-o-loi` + `.gh-bao.gh-bao-so` | — |
| Phường đã chọn "Phường Giảng Võ" | Có | — |

## Mọi thứ mới có khoá + data-nd (sửa được ở /admin)
`hien.gh.gps` · `gh.gps` · `gh.gps.phu` · `gh.gps.dang` · `gh.hoac` · `gh.da` · `gh.da.km` · `gh.boViTri` · `gh.banDo` · `gh.viTri.loi` · `gh.viTri.tuChoi` · `gh.thieuSo` · `gh.phuong` ·
`gh.phuong.goiY` · `gh.phuong.phu` · `gh.phuong.bo` · `gh.cu.{p,x,tt}` · `gh.cuMot.{p,x,tt}` · `gh.chia` · `gh.chia.hoi` · `gh.chia.cach` · `gh.chiTiet.goiY` · `gh.ghim`;
khoá ĐỔI CHỮ (giữ khoá): `gh.diaChi`, `gh.diaChi.goiY` (nay là chữ mờ trong ô), `gh.diaChi.ngan`, `gh.chiTiet`; mục KHOÁ mới `gh.dvhc` (tên 126 phường / xã — dữ liệu hành chính, 🔒 "App tự tính").
