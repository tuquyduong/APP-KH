# KH-TET-1 — đối chiếu demo

Áo Tết là ngoại lệ ngoài demo đã duyệt (chủ quán 24–25.12; màu chỉ trong `src/giaoDien/dip_tet.css`). Khi tắt áo (mặc định ngoài Tết) mọi màn giữ nguyên như demo — bài `thu_KHTET1` ca `ngoai-tet`, `tat-theo-lich` kiểm không còn lớp / phần tử Tết.
Ảnh: `so_anh/` — 390 / 360 / 430 / 1280 (dữ liệu mẫu, không phải số thật).

## Màn mở
| Khối trong demo | Khi áo Tết bật | Khác gì / lý do |
|---|---|---|
| Nền + mái đình + cột | Ảnh Canva mẫu B (đỏ) hoặc A (ngà, 1 công tắc) | mái / cột ẩn dưới ảnh — áo Tết (e) đã duyệt |
| Biểu tượng, chữ Tứ Quý Đường, khẩu hiệu B2.3, thanh tiến trình | GIỮ, nằm TRÊN ảnh | mẫu A: khẩu hiệu đổi đỏ son để đọc được trên nền ngà |
| Nút loa, "Bỏ qua" | giữ, trên ảnh | — |
| (mới) "Chúc Mừng Năm Mới · Xuân {năm}" | dưới thương hiệu (B) / trên biểu tượng (A) | sửa được ở /admin (`dip.tet.chuc`, `dip.tet.xuan`) |
| Màn rộng ≥ 1024 | ảnh gói trong cột giữa | theo mẫu màn to |

## Trang chủ / khung chung
| Khối | Khi áo Tết bật | Ghi chú |
|---|---|---|
| Dòng khẩu hiệu dưới lời chào | "Chúc Mừng Năm Mới — Xuân {năm}" | `dip.tet.chao`, tắt riêng được |
| Góc trên phải | cành mai | `hien.dip.tet.goc` |
| Banner Hôm nay | nhãn "Tết {năm}" | `dip.tet.nhan` |
| Thẻ hội viên (đã đăng nhập) | bông mai góc thẻ | khách vãng lai: KHÔNG gắn (để khỏi đè nút Đăng nhập) |
| Nền, cánh rơi, thanh tab, nút chính | điểm đỏ / vàng | mục tab đang chọn đỏ son |

Mọi chỗ có khoá `hien.dip.tet.<chỗ>` tắt riêng ở /admin; ảnh đổi được (`dip.tet.anh*`).
