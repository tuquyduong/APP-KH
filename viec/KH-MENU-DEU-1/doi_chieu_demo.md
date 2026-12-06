# KH-MENU-DEU-1 — đối chiếu demo (màn Menu, dữ liệu "khó")

Demo chuẩn: `thiet_ke/app_kh_demo.html` (patch39) — thẻ món `.prod-card/.prod-img/.prod-body/.prod-name/.prod-price` (dòng 168–183), ô nhóm `.ct`, tiêu đề nhóm `.cat-title`.
Ảnh: `so_anh/truoc/` (code gốc, cây e106b15) và `so_anh/sau/` (HEAD) — cùng bài thử `cong_cu/thu_KHMENUDEU1.js`, cùng dữ liệu POS giả (`LUU_ANH_DIR`), 360 · 390 · 430 · 1280:
`kho-menu_<cỡ>.png` (Tất cả), `kho-mot-nhom_<cỡ>.png` (chọn nhóm 1 món), `muoi-hai-nhom_<cỡ>.png` (12 nhóm).
Demo chỉ có dữ liệu mẫu ngắn, không có tên dài / liền chữ / nhóm hết hàng → các chỗ dưới đây là **khuôn demo giữ nguyên, thêm chỉ chỗ demo chưa có**.

## Menu — thẻ món (`.prod-card`)
| Khối trong demo | Đã làm | Khác gì · lý do |
|---|---|---|
| Ô ảnh `.prod-img` cao 100px, nền theo nhóm, vòng khung tranh | giữ nguyên; ảnh POS `object-fit: cover` (đã có từ KH-TOPPING-1) | không đổi. Phiếu viết "ô ảnh vuông" nhưng demo đặt cao 100px, rộng theo thẻ → giữ demo (CLAUDE.md §5); xem `## Phát hiện` |
| Tên `.prod-name` 12.5px/1.3 | giữ cỡ, độ đậm; thêm cắt "…" ở 2 dòng + bẻ chữ liền + chừa chỗ 2 dòng (`min-height: 2.6em`) | (a) dữ liệu POS dài hơn demo: demo không có tên > 2 dòng. Không đổi màu / phông |
| Giá `.prod-price` / thanh bậc giá `.lad` | giữ nguyên; cùng độ cao trong hàng nhờ tên chiếm đủ 2 dòng | thanh bậc giá có lề trên 7px (demo `.lad`), giá thường 5px → lệch 2px giữa hai kiểu giá — của demo, không sửa |
| Nhãn nhu cầu / Giờ vàng `.prod-tags`, "Hết hàng" `.stock-out` | giữ nguyên | không đổi |
| Hai thẻ cùng hàng | thẻ là cột flex, thân giãn đầy thẻ (hai thẻ cao bằng nhau kể cả khi một thẻ có nhãn) | cùng kết quả lưới của demo, chắc hơn khi nội dung khác nhau |

## Menu — ô nhóm (`.ct`) và tiêu đề nhóm (`.cat-title`)
| Khối trong demo | Đã làm | Khác gì · lý do |
|---|---|---|
| Ô nhóm: biểu tượng + tên 10.5px, 3 cột (điện thoại), một hàng (màn rộng) | giữ; tên cắt "…" ở 2 dòng, bẻ chữ liền, tên canh giữa như demo | (a) tên nhóm POS dài: ô không còn làm hàng ô cao 244px / thò khỏi màn |
| Tiêu đề nhóm + "n món" bên phải | giữ; tên dài xuống dòng trong khung, "n món" một dòng | (a) như trên |
| Nhóm không còn món đang bán | không có ô, không có khối (hàm `boNhomHetHang`, `src/menuLoc.js`) | (a) POS đổi số liệu: nhóm toàn `con_hang === false` — demo không có trường hợp này. Nhóm còn ≥ 1 món bán giữ cả món hết hàng (nhãn "Hết hàng") |

## Trang chủ (Bán chạy | Ưu đãi)
Dùng chung `MonO` + `.grid2` với Menu → hưởng cùng CSS (`menu_deu.css` nạp ở `Menu.jsx`, CSS toàn cục). Bán chạy lấy danh sách mã món từ nội dung `/admin` (`home.banChay`, mặc định rỗng) nên bài thử Chromium
không dựng được khối này; chỉ khoá bằng kiểm nguồn (cùng một thẻ MonO). Hàng "Ưu đãi" (`.dr`) không đổi.
