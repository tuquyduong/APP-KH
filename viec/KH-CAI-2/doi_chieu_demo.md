# KH-CAI-2 — đối chiếu mẫu
Demo `thiet_ke/app_kh_demo.html` không có bảng Cài App; chuẩn là mẫu KH-CAI-1 chủ quán đã duyệt (`viec/KH-CAI-1/mau.html` bản 2). Việc này chỉ THÊM vào bảng có sẵn, không đổi màu / chữ / khoảng cách cũ.
| Màn | Khối | Đã làm | Khác mẫu KH-CAI-1, lý do |
|---|---|---|---|
| Bảng Android | nhãn "Bạn đang dùng …" | dùng lớp `.cai-chip` có sẵn (như "Đang mở trong Zalo") | khối mới theo yêu cầu chủ quán 07:54 17.12 |
| Bảng Android | bước 1–2 theo trình duyệt | lớp `.cai-b` có sẵn; Samsung / Huawei / Opera / Firefox chữ riêng; Chrome / Edge / Cốc Cốc giữ chữ cũ | chữ mới (sửa được ở /admin) |
| Bảng Android + Bảng Mở bằng trình duyệt (Android) | nút "Mở bằng Chrome để cài nhanh" | `.cai-chrome` = cùng kiểu nút `.cai-sao` (màu `--pink-dark`, chữ trắng, bo 14px) | khối mới; tắt được `hien.cai.moChrome` |
| Bảng Android | dòng nhỏ "Tên mục có thể hơi khác tuỳ máy." | lớp `.cai-nho-loi` có sẵn | khối mới |
| Trang /tai trong Zalo / Facebook | nút "Cài App Tứ Quý Đường" | nút `.tai-nut` có sẵn | trước không có nút ở nhánh này |
Ảnh: `so_anh/` (Zalo Android, Opera, Samsung, Huawei HarmonyOS, /tai trong Zalo, /cai-app Firefox) — 390×844, Chromium.
