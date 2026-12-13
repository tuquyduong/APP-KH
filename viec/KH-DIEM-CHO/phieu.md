# KH-DIEM-CHO — thanh Điểm ở Ưu đãi không nhảy chữ khi kho quà về chậm (+ sổ quyết định 13.12)

## Mục tiêu
Ghi chú soát KH-DQ-LOI / bàn giao 13.12: khách đã đăng nhập mở Ưu đãi, thanh Điểm vẽ "120 Điểm tích lũy ›" rồi đổi sang "120 điểm · Đổi quà ›" khi GET /qua
về (chậm) — chữ nhảy. Sửa: /qua chưa về (chưa dữ liệu, chưa lỗi) → thanh chỉ hiện số điểm, nhãn + dấu › GIỮ CHỖ nhưng ẩn; về có quà → "điểm · Đổi quà ›";
về rỗng / lỗi → "Điểm tích lũy ›" như cũ (không kẹt ẩn). Công tắc `hien.dq` tắt / vãng lai → không chờ (như cũ, không gọi /qua).
Kèm: ghi sổ quyết định chủ quán 13.12 (14:53 Menu giữ nhóm "Nhiều ưu đãi nhất"; 14:5x duyệt đợt 2 sau khai trương).

## Nghiệm thu
- /qua chưa về: thanh Điểm hiện "120", nhãn + "›" ẩn bằng visibility (giữ chỗ — thanh không đổi chiều cao); không lần nào hiện chữ "Điểm tích lũy" rồi đổi (Chromium ghi mọi khung hình).
- /qua về có quà → "120 điểm · Đổi quà ›"; rỗng / lỗi 404 → "Điểm tích lũy ›"; /admin tắt `hien.dq` → "Điểm tích lũy ›" ngay.
- Luồng cũ không đổi (K5): thu_KHDQLOI, thu_KHUUDAIGON xanh (cả Chromium). Không chữ mới cho khách (K10), không màu / phông mới (K9); không đổi danh mục /admin.

## Phạm vi
- viec/KH-DIEM-CHO/phieu.md
- viec/KH-DIEM-CHO/bang_chung_do.txt
- viec/KH-DIEM-CHO/trang_thai.md
- src/pages/UuDai.jsx
- src/duLieuKhach.js
- src/giaoDien/uu_dai_gon.css
- cong_cu/thu_KHDIEMCHO.js
- thiet_ke/QUYET_DINH_APPKH.md

## Ngân sách
~12 dòng src + ~150 dòng thử.
**Phương án đơn giản nhất đã xét:** hàm `dungChoKhoQua(bat)` cạnh `dungCoQuaDoi` (cùng kho `cuaKhoQua`, không cửa mới) + prop `cho` của `Thanh` thêm lớp `cho-an`
vào khối chữ và dấu ›; CSS `visibility:hidden` (giữ chỗ). Không đổi giá trị trả về của `dungCoQuaDoi` (App.jsx dùng `=== false` để đá khỏi Kho quà).
