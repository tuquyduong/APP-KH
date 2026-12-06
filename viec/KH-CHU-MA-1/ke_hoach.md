# KH-CHU-MA-1 — kế hoạch

Phiếu không chờ duyệt kế hoạch. Đã đọc: `src/dinhDang.js` (`loiTheoCode`, `LOI_DU_PHONG`), `src/api.js:28-33` (`loiApi`, CHỈ đọc), `src/noiDung/nd.js` (`lay`, `hopLe`, `muc` — khoá lạ ném ở bản dev),
`src/noiDung/nd/khungChung.js` (nhóm `loi.*`), `src/noiDung/nd/index.js`, `thiet_ke/HOP_DONG_API_KH.md` (khối "Phần máy đọc" `ma_loi` + mục "Mã lỗi"), mọi `e.code ===` trong `src/` (`datDon.js`, `ThanhToan.jsx`, `PinSheet.jsx`, `luongDangNhap.js`…).

## Phần 1 — nhóm danh mục `loiQuay.*`
- **A (chọn):** MỘT tệp `src/noiDung/nd/loiQuay.js` — bảng `{ MÃ: 'nghĩa' }` (~1 dòng / mã) sinh mục `chu('loiQuay.<MÃ>', '<nghĩa> (<MÃ>) — trống = dùng lời của quầy', '')`, xuất thêm tập `MA_LOI_QUAY`. ~100 dòng, 1 tệp mới + 1 dòng nhập + 1 nối mảng ở `nd/index.js`.
- B: viết tay 81 lệnh `chu(...)`. ~85 dòng nhưng lặp khuôn; A ngắn hơn khi thêm mã (một dòng) và `MA_LOI_QUAY` có sẵn cho bước 2 → chọn A.
- Mã nào làm ô: lấy `ma_loi` của hợp đồng trừ (a) mã chỉ xuất hiện trong `ma_giam_loi` / `voucher_loi[]` của báo giá (200, không qua `loiTheoCode`), (b) mã App tự xử lý / thay bằng câu riêng (`KH_TOKEN_SAI`, `GIA_DA_DOI`, `KHO_BAN`, `DANG_XU_LY`, `KHOA_GUI_DA_DUNG`, `CAN_TEN`), (c) mã hợp đồng ghi "không còn trả" (`MA_TRUNG`, `PIN_DA_CO`). Bảng đầy đủ ở `trang_thai.md` (A1).

## Phần 2 — `loiTheoCode`
- **A (chọn):** chèn đúng một nhánh (2) giữa nhánh không-code và nhánh `error`; tra `nd('loiQuay.<code>')` CHỈ khi `MA_LOI_QUAY.has(code)` (ở bản dev `nd()` ném với khoá lạ — mã lạ / mã App tự xử lý không có khoá). +4 dòng, không sửa `api.js`.
- B: bắt ngoại lệ quanh `nd()`. Che lỗi thật (khoá gõ sai), dài hơn → bỏ.

## Ca thử ↔ nghiệm thu (thu_KHCHUMA1.js)
| Mục | Ca |
|---|---|
| A1 | bảng mã ở `trang_thai.md`; ca "mã không làm ô đều có thật trong hợp đồng" |
| A2 | mỗi mã khách-thấy đúng một mục, không mục thừa, nhóm / loại / mặc định / toiDa / tên mục, `kiemDanhMuc` xanh |
| A3 | năm nhánh (không code · ô có chữ · ô chỉ dấu cách · có error · loi.<mã> · loi.chung), ô có `{…}` bị bỏ, ô mã khác không lây, mã lạ không ném, MỌI ô đều "sống" |
| A4 | ghi chú "Gắn manNhom khi gộp" ở `trang_thai.md`; ảnh bảng sửa (script `chup_bang_sua.js`) |
| A5 / K5 | mọi ô trống → mọi mã hợp đồng cho câu GIỐNG HỆT hôm nay; không-code như cũ; chữ POS gửi trong dữ liệu không nhắc `loiQuay`; Chromium: mặc định · gõ đè · ô mã khác |
| K2 | `dot_bien_tay.js` — 9 đột biến thuần + 1 Chromium, mỗi cái đỏ |

Đường song song canh: mọi nơi gọi `loiTheoCode` đều qua `loiApi` (`api.js`) — `grep loiTheoCode src` chỉ ra `api.js` + `dinhDang.js`. Luồng hợp lệ không bị chặn (K5): ô trống = đường cũ.
