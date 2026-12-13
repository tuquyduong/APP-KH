# KH-CHAN-TRANG-4 — chân trang máy tính (≥ 1024 px) hiện sẵn Điện thoại · Email trong khối hộ kinh doanh (Bộ Công Thương)

## Mục tiêu
Chủ quán 13.12 15:06 (ảnh màn máy tính 2048 px), đang làm thủ tục thông báo website với Bộ Công Thương: "Website cần hiển thị đủ thông tin theo yêu cầu của Bộ Công
Thương mà hiện nay còn thiếu cho bản xem bằng PC (điện thoại hiển thị khác — đã chốt thiết kế)." NĐ 52/2013 Điều 29 (sửa bởi NĐ 85/2021): trang chủ website bán hàng
phải có tối thiểu tên và địa chỉ trụ sở; số, ngày cấp, nơi cấp giấy chứng nhận đăng ký kinh doanh; số điện thoại; địa chỉ thư điện tử. Chân trang máy tính
(`src/components/PhapLy.jsx`, lớp `.ctw`) hiện giấu số điện thoại và email trong nút ▾ Liên hệ. Việc này thêm MỘT dòng hiện sẵn "Điện thoại: <số> · Email: <email>"
vào khối Hộ kinh doanh. < 1024 px giữ nguyên như đã chốt (KH-CHAN-TRANG-3, 12.12 08:41).

## Nghiệm thu
- A Khối Hộ kinh doanh của chân trang ≥ 1024 px (không phải bấm), thứ tự theo luật: Tên hộ (đậm) → "Địa chỉ: …" → "Đăng ký kinh doanh số: … · cấp ngày … tại …"
  (· MST khi khác) → "Chủ hộ: …" → MỚI "Điện thoại: <số> · Email: <email>". Phần nào POS null thì bỏ phần đó (không " · " mồ côi); cả hai null → không có dòng.
  Tên hộ giữ quy tắc đang có (chỉ `ten_ho_kd` của POS; trống → không dòng tên — không đổi quy tắc).
- A Nhãn mới vàng đậm cùng kiểu `ct.hkd.*` (`.ct-nhan`); giá trị gắn `data-nd-khoa` (ct.pos 🔒) như các giá trị POS khác; số là liên kết `tel:` (chỉ số và +),
  email là liên kết `mailto:`. Nút ▾ Liên hệ giữ nguyên (điện thoại, email, Zalo, giờ mở cửa, Chỉ đường).
- A Dữ liệu như POS thật 13.12 15:20 (6 ô hộ kinh doanh null, zalo / ban_do null, có địa chỉ, "024 2245 5565", "lienhe@tuquyduong.com") → khối chỉ "Địa chỉ: …" +
  "Điện thoại: 024 2245 5565 · Email: lienhe@tuquyduong.com"; không chữ mẫu, không "null".
- B Ở 1024, 1280, 1440, 2048 px: không tràn ngang, dòng mới nằm trong khung, cỡ chữ như các dòng hộ kinh doanh khác.
- B < 1024 px (360, 390, 430, 820): KHÔNG đổi — chân trang chỉ dòng gọn "© 2026 <tên hộ> · Thông tin quán ›", dòng mới không hiện (bài thử chứng minh; ảnh 390 trước = sau).
- C Danh mục /admin: MỚI `ct.hkd.dienThoai` "Điện thoại:", `ct.hkd.email` "Email:" (nhóm "Chân trang", loại chữ). Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin
  (kiemDanhMuc sạch). Mục mới tới được ở /admin: Đi tới màn Trang chủ → Chữ của màn này (nhóm "Chân trang" đã gắn trangchu trong manNhom) / Tìm chữ "Điện thoại:".
- Luồng hợp lệ không đổi (K5): các dòng hộ kinh doanh cũ, 3 nút tròn, trang Về Tứ Quý Đường, Tài khoản. K9 màu / phông chỉ của demo; K10 chữ cứng không tăng.

## Phạm vi
- viec/KH-CHAN-TRANG-4/phieu.md
- viec/KH-CHAN-TRANG-4/bang_chung_do.txt
- viec/KH-CHAN-TRANG-4/trang_thai.md
- viec/KH-CHAN-TRANG-4/doi_chieu_demo.md
- viec/KH-CHAN-TRANG-4/so_anh/*.png
- src/components/PhapLy.jsx
- src/noiDung/nd/phapLy.js
- src/giaoDien/phap_ly.css
- cong_cu/thu_KHCHANTRANG4.js
- cong_cu/thu_KHCHANTRANG3.js
- cong_cu/no_chu_cung.txt
- thiet_ke/QUYET_DINH_APPKH.md

## Bài thử cũ sửa
- cong_cu/thu_KHCHANTRANG3.js — chỉ ca Chromium B2 / D1–D3 / E1: khối Hộ kinh doanh ≥ 1024 px nay có thêm dòng "Điện thoại · Email" cuối khối (danh sách dòng, nhãn ct.hkd.*, số giá trị ct.pos); phần thuần không đổi

## Ngân sách
~15 dòng src + ~200 dòng thử.
**Phương án đơn giản nhất đã xét:** thêm một phần tử vào mảng `hkd` có sẵn trong `dungNhomPhapLy` (cùng hàm `nhan`, `gt` như các dòng hộ kinh doanh) + 2 mục danh mục.
Mảng này chỉ chân trang dùng (trang Về Tứ Quý Đường tự dựng khối riêng) và < 1024 px CSS đã ẩn mọi tầng trừ `.ctw-gon` → điện thoại không đổi, không cần CSS mới.

## Đổi cấu trúc DB
không
