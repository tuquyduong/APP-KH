# KH-NHU-CAU-2 — đối chiếu demo (`thiet_ke/app_kh_demo.html` patch39)
Ảnh: `so_anh/` — `demo_*` = demo, `app_*` = App (cùng cỡ 360 / 390 / 430, Chromium + Playwright, POS giả); `khac_need_*.png` = ảnh tô chỗ lệch (đỏ) giữa demo và App với POS cũ.

## Trang chủ — khối "Chăm sóc theo nhu cầu"
| Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|
| `.need-grid` 3 cột, ô `.need` (ảnh tròn 64px `.em.ph-need`, tên `.t`) | y nguyên khi POS chưa có `nhu_cau_ds` (6 nhu cầu cũ) — `so_anh/khac_need_{360,390,430}.png`: 0 điểm lệch | — |
| ô có ảnh riêng của quán | ảnh tròn 64px, `object-fit: cover` (`.need-ph`) | (a) dữ liệu POS: demo không có ảnh riêng |
| ô không ảnh | biểu tượng nét đơn `Ico` 34px trong vòng tròn 64px nền `--pink`, màu `--pink-deep` (như `.pill .ico` của demo) | (a) demo luôn dùng ảnh; 3 biểu tượng `leaf` / `heart` / `tea` vẽ thêm cùng nét `tq-d` / `tq-s` / `tq-g` với 6 biểu tượng `need-*` của demo |
| chú thích `.care-disclaimer` | giữ | — |
| khi POS trả `[]` | ẩn cả khối (tiêu đề + ô + chú thích) | (a) không chữ mẫu |

## Thẻ món (Menu, Trang chủ, kết quả trắc nghiệm) + Trang món
| Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|
| `.prod-card`, `.prod-img`, `.prod-tag` (-%), `.prod-tags .pill` nhu cầu | giữ; nhãn nhu cầu theo tên POS | (a) |
| `.stock-out` (nhãn hết trên ảnh) + `.prod-img.dim` | `.stock-out` giữ khuôn, chữ "Đã bán hết"; CẢ thẻ mờ `.prod-card.het{opacity:.55}` thay cho `.prod-img.dim` | chủ quán 06.12 22:16 (bổ sung phiếu) — chỉ `opacity`, không màu mới |
| (demo không có nhãn "Mới") | `.prod-tag.moi` dùng lớp / màu `.prod-tag` (nền `--coral`, chữ `--white`, cỡ 9px / 600) đặt bên PHẢI ảnh (`left:auto; right:6px`); Trang món: `.detail-hero .tag.moi` bên phải | (a) trường `moi` của POS (v37); đặt phải để không đè nhãn -% Giờ vàng bên trái |
Ảnh: `so_anh/app_the_moi_het_*.png` (thẻ Mới, thẻ mờ + "Đã bán hết", nhãn nhu cầu mới), `so_anh/app_need_posV37_*.png` (7 kiểu ô nhu cầu: biểu tượng leaf / tea / heart / flame / moon, icon lạ → mặc định).
