# KH-CAI-2 — đối chiếu mẫu
Demo `thiet_ke/app_kh_demo.html` không có bảng Cài App; chuẩn là mẫu KH-CAI-1 chủ quán đã duyệt (`viec/KH-CAI-1/mau.html` bản 2). Việc này chỉ THÊM vào bảng có sẵn, không đổi màu / khoảng cách cũ; chữ bước cũ của Chrome / Edge / Cốc Cốc giữ nguyên.
| Màn | Khối | Đã làm | Khác mẫu KH-CAI-1, lý do |
|---|---|---|---|
| Bảng Android | nhãn "Bạn đang dùng …" | dùng lớp `.cai-chip` có sẵn (như "Đang mở trong Zalo") | khối mới theo yêu cầu chủ quán 07:54 17.12 |
| Bảng Android | bước 1–2 theo trình duyệt | lớp `.cai-b` có sẵn; Samsung / Huawei / Opera / Firefox chữ riêng; Chrome / Edge / Cốc Cốc giữ chữ cũ | chữ mới (sửa được ở /admin). KHÁC mẫu: bước riêng là MỘT câu một ô sửa (tên mục trong ngoặc kép, không in đậm như bước cũ) — cố ý cho gọn: mỗi trình duyệt 2 ô thay vì 6 |
| Bảng Android + Bảng Mở bằng trình duyệt (Android) | nút "Mở bằng Chrome để cài nhanh" | `.cai-chrome` = cùng kiểu nút `.cai-sao` (màu `--pink-dark`, chữ trắng, bo 14px) | khối mới; tắt được `hien.cai.moChrome` |
| Bảng Android | dòng nhỏ "Tên mục có thể hơi khác tuỳ máy." | lớp `.cai-nho-loi` có sẵn | khối mới |
| Trang /tai trong Zalo / Facebook | nút "Cài App Tứ Quý Đường" | nút `.tai-nut` có sẵn | trước không có nút ở nhánh này |
Ảnh: `so_anh/` — mỗi cảnh 3 cỡ 360 / 390 / 430 × 844 (Chromium): Zalo Android, Opera, Samsung, Huawei HarmonyOS, /tai trong Zalo (có / không mã), /cai-app Firefox; `ghep_kiem_co_man.png` ghép 4 cảnh ở 3 cỡ — không vỡ, không tràn. Không có ảnh tô chỗ lệch: demo không có khối này để so (chuẩn là mẫu KH-CAI-1, các lớp dùng lại giữ nguyên).
