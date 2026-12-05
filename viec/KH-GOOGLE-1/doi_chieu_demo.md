# KH-GOOGLE-1 — đối chiếu demo

Demo (`thiet_ke/app_kh_demo.html`, patch39) KHÔNG có khối "mời đánh giá Google" (việc mới của POS v29, chủ quán chốt 28.10 · 03.12). Khối này dựng HOÀN TOÀN từ lớp / biến có sẵn của demo, không CSS mới.

## Màn Tài khoản (`#account`)
| Khối trong demo | Đã làm | Khác gì, vì sao |
|---|---|---|
| Thẻ tên + 3 ô nhanh (`.acc-card`) | giữ nguyên | không đổi |
| (không có) | Thẻ "Đánh giá quán": nhãn nhóm `.acc-g`, thẻ `.order-card`, câu mời `.items`, nút `.checkout-btn.giua`, nút nhỏ `.acc-out` | KHÁC demo vì lý do (a): dữ liệu mới của POS (`GET /danh-gia`), chỉ hiện khi POS có lời mời (mặc định TẮT) — `moi: null` / lỗi → không vẽ gì, màn giống hệt demo |
| Nhóm "Của tôi" … Đăng xuất | giữ nguyên | không đổi (thẻ mới chèn trên "Của tôi") |

Ảnh: `so_anh/the-danh-gia_{360,390,430}.png` (App, có lời mời mẫu). Không có ảnh demo ghép cạnh vì demo không có khối này — chat App KH so lại lần cuối.
