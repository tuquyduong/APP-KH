# KH-DIP-LE — Áo dịp lễ chủ quán tự thêm ở /admin; màn mở thoáng; hoa ở nút đang chọn
<!-- Việc thường [Th] (giao diện). Chủ quán duyệt bản dùng thử 25.12 20:24 và 21:13. Model: Opus. -->
## Mục tiêu
1. /admin: mục "Áo dịp lễ" (`dip.ds`) — thêm / sửa / nhân bản / xoá dịp; tên, ngày bật, ngày hết, lặp (một lần / hằng năm dương / âm), chế độ (theo lịch / bật ngay / tắt), lời chúc, 5 màu, 4 ảnh (chỉ ảnh màn mở bắt buộc) + lời nhắc cỡ ảnh, nền trong suốt.
2. App tự mặc áo theo ngày POS; mỗi ngày MỘT áo. Trùng: dịp ngắn hơn hiện; chọn "Xen kẽ từng ngày" → thay nhau. Áo Tết giữ nguyên cách bật.
3. Màn mở của áo: logo, tên quán, một lời chúc (bỏ khẩu hiệu + dòng năm trên màn mở); ảnh phóng nhẹ, vài hình rơi. Mọi phần đúng giữa.
4. Hoa nhỏ ở góc nút đang chọn của thanh dưới (đi cùng công tắc "thanh tab"); Trang chủ khác màu.
5. Tần suất màn mở (chủ quán 26.12 08:13): ngày thường cách 10 ngày, dịp lễ mỗi ngày; sửa ở /admin (`splash.soNgay`, `splash.soNgayDip`, số nguyên 1–365). Lần đầu của dịp ~6 giây, các ngày sau ~3 giây. Mở từ thông báo / QR hoá đơn / link món, đơn → không hiện.
## Phạm vi
src/dipLe.js
src/ngayManDau.js
src/App.jsx
src/components/DipLe.jsx
src/components/DipSua.jsx
src/components/ManDau.jsx
src/components/CheDoSuaBang.jsx
src/pages/TrangChu.jsx
src/giaoDien/dip_tet.css
src/noiDung/nd.js
src/noiDung/quanTri.js
src/noiDung/nd/khungChung.js
public/anh/tet/*
kiem_tra_truoc_khi_giao.js
cong_cu/thu_KHDIPLE.js
cong_cu/thu_KHTET1.js
cong_cu/thu_KHADMIN1.js
cong_cu/thu_KHNHANH1.js
thiet_ke/QUYET_DINH_APPKH.md
viec/KH-DIP-LE/*
viec/KH-DIP-LE/so_anh/*
## Bài cũ đổi theo luật mới
cong_cu/thu_KHTET1.js — màn mở bỏ khẩu hiệu + dòng năm (chủ quán 25.12 chọn bố cục thoáng); khoá dip.tet.xuan bỏ
cong_cu/thu_KHNHANH1.js — C1: màn mở hiện theo số ngày ở /admin thay vì mỗi ngày (chủ quán 26.12 08:13)
## Bài thử cũ sửa
cong_cu/thu_KHADMIN1.js — ca Chromium "danh sách" bỏ qua mục có bảng sửa riêng (`bang`); bảng riêng có bài thu_KHDIPLE
## Nghiệm thu
- thu_KHDIPLE, thu_KHTET1 xanh (tĩnh + Chromium); `--day-du`, cổng xanh.
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin (Chữ của màn này / Tìm chữ "dịp"): `dip.ds`, `dip.tet.anhHoa`, `dip.tet.anhHoaNha`, `splash.soNgay`, `splash.soNgayDip` (hai mục số là cài đặt, không vẽ lên màn).
- Thử tay: /admin → Tìm chữ "dịp" → Áo dịp lễ → Thêm dịp → Lưu → Cập nhật toàn bộ.
## Câu hỏi
(không)
