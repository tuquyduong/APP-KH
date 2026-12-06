# KH-NGHI-1 — kế hoạch

Việc THƯỜNG (giao diện, không tiền) — chạy thẳng, không chờ duyệt. Phương án chọn = ít dòng nhất vẫn đạt mọi mục nghiệm thu.

## Phương án (A = chọn, B = bỏ)
| Phần | A (chọn) | B (bỏ) |
|---|---|---|
| Hàm `baoNghi(gh)` | thêm vào `src/gioHoatDong.js` cạnh `trangThaiQuan` (~8 dòng, hàm thuần) | tệp mới `baoNghi.js`: thêm tệp cho một hàm 8 dòng |
| Dòng chữ | trong `DauChung` của `TrangChu.jsx`, đọc từ `quan`/kho `khoGioHoatDong` đã có (~3 dòng) — không lời gọi mạng mới; vẽ lại theo nhịp `dungHeThong` (đang hỏi `gio-hoat-dong` mỗi PHUT_HOI_LAI + khi mở lại tab) | component riêng + kho riêng: trùng |
| CSS | dùng lại lớp `.topbar .sub` của demo (cỡ 12px, màu `--muted`); thêm 1 luật `.bao-nghi{overflow-wrap:anywhere}` (không màu mới → K9 giữ) | màu / cỡ mới: K9 chặn |
| /admin | `khoa('home.baoNghi', …, 'pos', 'POS › Cài đặt › Giờ mở cửa')` + `hien('home.baoNghi', …)` trong `src/noiDung/nd/trangChu.js` (nhóm "Trang chủ" đã gắn ở `manNhom.js` → KHÔNG thêm nhóm) | — |
| Hợp đồng | `canTuPos.js` dòng `gio_hoat_dong` thêm trường `bao_nghi` | dòng riêng: không cần, cùng cửa |

Cắt dài > 200 ký tự (A1): hiểu "cắt hiển thị gọn nhưng KHÔNG sửa chữ" = lấy 200 ký tự ĐẦU nguyên vẹn + "…" (không viết lại, không bỏ chữ giữa câu). Câu thật của POS ~60 ký tự nên ít khi tới ngưỡng. Hằng số `BAO_NGHI_TOI_DA = 200` đặt tên một chỗ.

## Ước lượng dòng
App ~14 (hàm 9 · TrangChu 3 · danh mục 2 · canTuPos 0 dòng mới, sửa 1 dòng · CSS 1). Thử `thu_KHNGHI1.js` ~110. Đột biến ~40. Dưới ngân sách 60 + 120.

## Ca thử ↔ nghiệm thu (xem `cong_cu/thu_KHNGHI1.js`)
- A1: `baoNghi` — rỗng, thiếu, số / object / null / mảng / boolean, khoảng trắng hai đầu, chuỗi toàn khoảng trắng, dài > 200 (đúng 200 giữ nguyên; 201 cắt), chữ giữa câu không đổi.
- A2: nguồn `TrangChu.jsx` gọi `baoNghi(`, đặt SAU `chao.dau`, KHÔNG thêm `fetch`/`api` mới; Chromium: POS giả đổi `bao_nghi` giữa hai lượt hỏi → dòng đổi theo (nhịp hiện có).
- A3: Chromium 360/390/430: dòng dài xuống hàng, `scrollWidth <= clientWidth`; chữ to 200% (đặt cỡ gốc) không tràn. Màn ≥ 1024: xem trạng thái nhánh UI-4 ở `trang_thai.md`.
- A4: Chromium chưa đăng nhập + đã đăng nhập: cùng hiện, không gửi Authorization cho `gio-hoat-dong`.
- A5: danh mục có `home.baoNghi` (khoá `pos`, chỉ đường Giờ mở cửa) + `hien.home.baoNghi` (mặc định bật); `datBanNoiDung({'hien.home.baoNghi': false})` → ẩn (Chromium); phần tử có `data-nd-khoa="pos"`; `kiemDanhMuc` + `thu_KHADMIN2` xanh.
- A6: `canTuPos.js` dòng `gio_hoat_dong` có `bao_nghi`; `thu_KHKHOP1` xanh.
- K1 `''` / thiếu → KHÔNG có phần tử `.bao-nghi`; K2 đột biến (xem `dot_bien_tay.js`): hiện khi `''` · đổi chữ POS (trim sai / thêm tiền tố) · hiện ở Giỏ hàng · dựng câu từ `ngay_nghi`; thêm: bỏ công tắc ẩn.

## Đường song song / luồng hợp lệ (K5)
- Dải "quán đang nghỉ" (`thong_bao`) và dòng "Quán đang mở cửa" giữ nguyên; `bao_nghi` đứng riêng (có thể cùng lúc đang mở + có báo nghỉ sắp tới).
- Chưa đăng nhập: `DauChung` dùng chung → hiện cho cả hai (không chặn oan).
- Chỉ Trang chủ: `DauChung` chỉ dùng ở Trang chủ; `ThanhToan.jsx` / `Menu` KHÔNG import `baoNghi` (bài thử canh).
- `bao_nghi` kiểu lạ → `''` → ẩn (không vỡ).

## Soát kế hoạch
Chưa nhờ agent phụ đọc riêng (đã có `/ra-soat` bản code ở bước 8) — ghi ở CHƯA KIỂM.
