# KH-TN-1 — kế hoạch (04.12.2026, phiếu KHÔNG chờ duyệt kế hoạch)

## Đã đọc (code thật)
- `src/tracNghiemLuu.js` — `rutGon` / `ghiKetQua` / `docKetQua` / `xoaKetQua` (khoá `kh_tracnghiem`, đã nằm trong `KHOA_DU_LIEU` của `luuMay.js:12` → Đăng xuất / khách khác xoá sẵn; KHÔNG thêm khoá).
- `src/dungTracNghiem.js` — hook giữ `luu` (bản đã lưu), `moi` (kết quả vừa làm, chưa lưu), `hien = moi || luu`; `batDau` đặt `moi = null` (làm lại), `xoa` gọi `xoaKetQua`.
- `src/pages/TracNghiemKetQua.jsx` — nơi DUY NHẤT App hiện "gợi ý theo thể chất": (1) lưới "Thức uống gợi ý tại quán" (`goiYMon().mon`), (2) thẻ "Nên chọn / Nên hạn chế" + lưu ý, (3) dòng "Thức uống gợi ý:" / câu "mức còn nhẹ… thức uống X" trong `KhoiTheChat.jsx`.
- Menu (`Menu.jsx`, `menuLoc.js`) và Trang chủ (`TrangChu.jsx`) KHÔNG có khối gợi ý theo thể chất (demo có `homeQuiz` nhưng App chưa làm — việc sau, ngoài phiếu). Xem `## Phát hiện` trong `trang_thai.md`.

## Phương án
| Phần | A (chọn) | B | 
|---|---|---|
| Lưu `phuHop` | thêm 1 trường vào bản lưu đã có; `ghiKetQua` chỉ giữ 2 giá trị hợp lệ; `docKetQua` trả `phuHop` hoặc `null`; thêm hàm thuần `hienGoiYTheChat(phuHop)` (một chỗ quyết định) — ~12 dòng | khoá localStorage riêng `kh_phuhop` — phải thêm vào `luuMay.js` (ngoài Phạm vi) + dễ lệch với bản kết quả — bỏ |
| Hook | `datPhuHop(gt)`: kết quả chưa lưu → giữ trong `moi` (ghi cùng lúc "Đồng ý lưu"); đã lưu → ghi ngay; `luuLai` mang `moi.phuHop` — ~12 dòng | chặn chọn khi chưa lưu — khách phải lưu mới được trả lời, trái phiếu A2 "chọn xong ghi ngay" — bỏ |
| Màn kết quả | khối `KhoiPhuHop` (hai nút / dòng "Bạn đã chọn: … · Đổi") đặt SAU khối thể chính / phụ, NGAY TRƯỚC phần gợi ý (khách đọc mô tả → được hỏi → gợi ý hiện bên dưới); 3 phần gợi ý bọc `coGoiY` — ~30 dòng | đặt đầu màn (trước mô tả) — khách chưa đọc đã phải chấm % — bỏ |
| /admin | 7 mục mới trong `src/noiDung/nd/tienIch.js` (nhóm `man: 'Trắc nghiệm'` đã gắn `manNhom.js` cho 3 tuyến trắc nghiệm → không đổi `manNhom.js`); 6 chữ + 1 công tắc `hien.tnk.phuHop` | để vào `taiKhoan.js` (nơi các `tnk.*` khác) — NGOÀI Phạm vi — bỏ |

Tổng ước ~60 dòng code + ~200 dòng thử (ngân sách ~150 + ~200).

## Ca thử ↔ nghiệm thu (`cong_cu/thu_KHTN1.js`)
- A1: đọc / ghi `phuHop` (tren80 / duoi80 giữ; lạ, số, null, rỗng → bỏ), bản cũ không trường đọc được, các trường khác không đổi; `hienGoiYTheChat` chỉ `tren80` đúng.
- A2: kết xuất màn kết quả (react-dom/server, không cần trình duyệt): chưa trả lời có câu hỏi + 2 nút; đã chọn có "Bạn đã chọn: Trên/Dưới 80% · Đổi". Chromium: bấm nút → ghi ngay vào `kh_tracnghiem`.
- A3: kết xuất — `tren80` có lưới món / "Nên chọn" / "Thức uống gợi ý:"; `duoi80` và chưa trả lời KHÔNG có; mô tả thể + lưu ý an toàn vẫn còn. Chromium cùng ca trên App thật (có `/menu` giả).
- A4: không thêm khoá (`KHOA_DU_LIEU` giữ); Đăng xuất / khách khác → `kh_tracnghiem` mất (kèm `phuHop`) — Chromium.
- A5: 7 khoá có trong danh mục (`kiemDanhMuc`), `man` thuộc nhóm đã gắn `manNhom.js`, màn kết quả dùng `ndDau` / `nd()`; không chữ cứng (K10).
- A6: `src/api.js` không đổi; ba tệp trắc nghiệm không nhập `api.js` / không `fetch` / `sendBeacon` / `XMLHttpRequest`; Chromium: không có yêu cầu mạng nào mang chữ `phuHop` / `tren80`.
- Mọi luồng hợp lệ KHÔNG bị chặn (K5): kết quả chưa lưu vẫn chọn được; làm lại bài vẫn hỏi lại; đọc bản cũ không trường vẫn thấy kết quả.
- Đường song song cần canh: `luuLai` (bản mới mang `phuHop`), `xoa`, `nap` (đọc lại sau hết phiên), `donBoNho`, `App.jsx:117` (chưa biết khách → `luu: null`).

## Đột biến (`dot_bien_tay.js`, ≥ 5, mỗi cái ĐỎ)
gợi ý hiện khi `duoi80` · hiện khi chưa trả lời · `xoaKetQua` không xoá hết · gửi mạng · làm lại không hỏi lại (+ `ghiKetQua` nhận giá trị lạ, `luuLai` làm rơi `phuHop`).
