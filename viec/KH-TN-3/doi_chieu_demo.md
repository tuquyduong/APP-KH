# KH-TN-3 — Đối chiếu demo (khối Gợi ý món)

Ảnh: `viec/KH-TN-3/so_anh/` — `home_vanglai_A1co_<360|390|430>.png`, `home_vanglai_A1rong_*.png`, `home_dangnhap_tren80_*.png`, `ketqua_duoi80_*.png`.
Công cụ chụp ở nháp (`/tmp/may_tn3_chup.js`, dùng `dungMayRong` của thu_KHUI4, dữ liệu mẫu menu thật của bài thử). Khối mới KHÔNG có trong demo `app_kh_demo.html`
(chủ quán chọn 07.12) nên không có "ảnh demo" để tô chỗ lệch; khuôn từng phần chép nguyên từ khối `homeFeatured`: `.sec-head h2`, `.hseg`, `.grid2`, `.prod-card` (qua `MonO`, `.care-disclaimer`, `.more-l`).
Không thêm màu / phông / CSS mới (`src/giaoDien/goi_y.css` không tạo).

## Trang chủ — khối "Gợi ý hôm nay"
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| (không có) tiêu đề mục `.sec-head h2` | tiêu đề "Quán gợi ý hôm nay" / "Hợp với thể {thể} của bạn" | KHÁC demo vì chủ quán chọn 07.12 (khối mới, ghi trong phiếu A3) |
| `homeFeatured` lưới `.grid2` thẻ `prod-card` | tối đa 4 thẻ `MonO` | giống khuôn; số thẻ 4 theo phiếu |
| `home.disc` chú thích | dùng lại mục `home.disc` dưới khối | khối chỉ hiện khi có món; giống chú thích của "Chăm sóc theo nhu cầu" |
| dòng `.more-l` | "Xem kết quả ›" (mục `home.q.xem`) chỉ ở kiểu theo thể | khối mới |
| vị trí | sau hàng Giờ vàng / Trắc nghiệm, trước "Chăm sóc theo nhu cầu" | theo phiếu A3 |
Ẩn khi: A1 trống (ảnh `home_vanglai_A1rong_*`), công tắc `hien.home.goiY` tắt.

## Màn kết quả trắc nghiệm (Dưới 80% / chưa trả lời)
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| lưới "Thức uống gợi ý tại quán" (chỉ Trên 80%) | không đổi | — |
| (không có) | khối "Món quán gợi ý cho bạn": `.sec-head`, nút `.hseg` 3 phần, lưới `.grid2` `MonO` | KHÁC demo vì chủ quán chọn 07.12 (A2); nút chọn phần dùng `home.seg.*` |
Phần trống ẩn (chỉ còn 1 phần → không hiện nút chọn); cả ba trống → ẩn khối.

## Ghi chú trung thực
- Ảnh `home_dangnhap_tren80_*` hiện "Quán gợi ý hôm nay", KHÔNG phải "Hợp với thể …": xem `## Câu hỏi` trong `trang_thai.md` (App chưa truyền `phuHop` trong `klLuu`; một dòng ở `src/dungTracNghiem.js` ngoài Phạm vi).
- Nhãn "Ưu đãi nhiều nhất" xuống dòng ở 360–390 px (nút `.hseg` chia đều 3 phần) — cùng hành vi `.hseg` hiện có của Trang chủ.
