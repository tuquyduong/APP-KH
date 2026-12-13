# KH-ANH-NHAN — đối chiếu demo (thiet_ke/app_kh_demo.html, patch39)

Ảnh: Chromium + Playwright có sẵn, 390 × 844, tỉ lệ điểm ảnh 2, POS giả (viec/KH-THU-TONG-1/pos_gia.js) bật `anhV43` + `dotCo`, nội dung /admin Kiểu Highlands với thứ tự
Bán chạy · Nhiều ưu đãi nhất · Món mới · Hot · Đặc biệt · *; `o_co_dinh` thêm 5 khoá hẹn trỏ ảnh mẫu có sẵn của POS giả (goi-1, qua-1, nhom-ep, nhom-topping, o-nap).
Chụp bằng chính bài thử: `LUU_ANH_DIR=<thư mục> node cong_cu/thu_KHANHNHAN.js` (gốc 66461ea → ảnh trước, nhánh → ảnh sau).
- `so_anh/tam_chon_nhom_390_truoc.png` — tấm "Chọn nhóm món" trên gốc: 5 nhóm đặc biệt là biểu tượng men (POS gửi ảnh nhưng App chưa đọc).
- `so_anh/tam_chon_nhom_390_sau.png` — trên nhánh: 5 nhóm đặc biệt vẽ ảnh POS.
- `so_anh/doi_chieu_tam_390.png` — trước | sau | ảnh tô chỗ lệch (đỏ): chỉ 5 ô nhóm đặc biệt đổi; nhóm quán, Thẻ, Nạp, Tất cả, Theo nhu cầu không lệch điểm ảnh nào.

## Menu — tấm "Chọn nhóm món" (kiểu Highlands)
| Khối | Đã làm | Khác gì · lý do |
|---|---|---|
| Ô nhóm đặc biệt (`.hl-o` 64 px) | ảnh POS khi `o_co_dinh.<khoá>` có; không có / null / ảnh lỗi → biểu tượng men cũ | Demo không có kiểu Highlands (đã duyệt ở KH-MENU-HL); ảnh là dữ liệu POS (a) — cùng khuôn `pimg` tròn của ảnh nhóm quán, không CSS mới (K9 xanh) |
| Nút chọn nhóm (`.hl-chon` 34 px), tiêu đề nhóm (`.cat-title` 22 px) | cùng ảnh qua `HinhO` | — |
| Nhóm quán, Thẻ thành viên, Nạp tiền, Tất cả, Theo nhu cầu | không đổi | — |

## Nghiệm thu /admin
Không chữ mới, không khoá mới. Ảnh nhóm đặc biệt là nhóm A (POS): vẽ qua `HinhO` → `AnhPos dau={ndDau('menu.nhom.anh')}` → `data-nd="menu.nhom.anh"` + `data-nd-khoa="pos"` (mục 🔒 sẵn có,
bài E1 đo). Mục tới được ở /admin: Đi tới màn Menu → Chữ của màn này / Tìm chữ "Ảnh nhóm món".
