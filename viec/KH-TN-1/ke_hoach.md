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

---
# BẢN 2 (05.12.2026, chủ quán chốt 11:15) — bỏ cảnh báo mang thai / dị ứng + bỏ câu hỏi "tình trạng đặc biệt"
Phiếu bản 2 KHÔNG chờ duyệt kế hoạch. Đã đọc code thật: `grep anToan|safeSolution|luuYAnToan|anToanTruoc|anToanSau|nenHanChe` trong `src/` — 18 chỗ ở 7 tệp (xem `trang_thai.md › Bản 2`).

## Phương án (A chọn — xoá hẳn, không đổ cờ)
| Phần | A (chọn) | B | 
|---|---|---|
| `tracNghiem.js` | `ketLuan` thôi nhận / trả `anToan`; `goiYMon` bỏ nhánh `kl.anToan.length` + trường `an`; `soanGopY` bỏ dòng "Tình trạng đặc biệt" — ~−8 dòng | giữ `anToan` trong `ketLuan` nhưng ngừng dùng — để lại khoá / trường chết, trái "không để code chết" — bỏ |
| `tracNghiemLuu.js` + hook | `rutGon` / `docKetQua` / `luuLai` bỏ `anToan`; hook bỏ `anToan` khỏi `bai`, bỏ `batTatAnToan`; bản cũ có `anToan` → `docKetQua` không đọc (bỏ qua) — ~−6 dòng | lọc `anToan` ở chỗ hiện — bản cũ vẫn mang trường chết — bỏ |
| Màn kết quả | bỏ khung vàng ở `GhiChu`; bỏ `luuYAnToan` (còn `luuYThuong`) — ~−3 dòng | — |
| Màn làm bài | "Hai câu cuối" → "Câu cuối": bỏ khối câu an toàn + danh sách ô — ~−8 dòng | — |
| Danh mục | xoá `tnk.anToanTruoc`, `tnk.anToanSau`, `tnk.luuYAnToan`, `tnl.cauAnToan`, `tnl.hoiAnToan`, `tnl.chuAnToan`; GIỮ `tnk.nenHanChe` (vẫn dùng cho "Nên hạn chế" của thể); đổi chữ `tnk.goiYTam` ("Thể tham khảo"), `tnl.cuoi` ("Câu cuối") — ~−10 dòng | — |
| Dữ liệu | `tracNghiemMenu.json` bỏ khoá `anToan` (Phạm vi cho). `tracNghiem.json` (`safeSolution`, `safetyChecklist`) NGOÀI Phạm vi + chép nguyên từ demo → để, ghi Phát hiện | — |
Tổng: code GIẢM ~35 dòng; bài thử thêm ~60 dòng (thu_KHTN1) + sửa ca ở thu_KHUI5a / thu_KHLUU1 / thu_KHUI5f (+ thu_KHND3c nếu `npm test` đỏ).

## Ca thử ↔ bản 2 (thêm vào `cong_cu/thu_KHTN1.js`, Phần 1e)
- B1 khung vàng: kết xuất kết quả với kết luận có tình trạng (ketLuan nhận `anToan` hay không đều thế) — KHÔNG có "sơn tra" / "bác sĩ" / tên tình trạng ở mọi `phuHop`.
- B2 `goiYMon`: kết luận có / không `anToan` cho cùng kết quả; không `an`, `nen` không bằng `safeSolution.nen`; màn Trên 80% không có "cà phê, rượu bia" / "tình trạng đặc biệt".
- B3 màn "Câu cuối": chỉ hỏi nóng / lạnh — không "Câu an toàn", không ô "Đang mang thai", không `chkopt`.
- B4 bản lưu: `rutGon` không có `anToan`; bản CŨ có `anToan` + `phuHop` vẫn đọc được, `anToan` bỏ qua; ghi lại (đổi câu trả lời) → trên máy hết `anToan`.
- B5 sao chép góp ý không có dòng "Tình trạng đặc biệt".
- B6 danh mục: 6 khoá bỏ không còn; `tnk.nenHanChe` còn; `tnk.goiYTam` / `tnl.cuoi` đổi chữ.
- B7 nguồn: `src/` (trừ `tracNghiem.json`) không còn `anToan` / `safeSolution` / `safetyChecklist` / `luuYAnToan`.
- Chromium: làm bài tới "Câu cuối" không có câu an toàn; bản cũ gieo `anToan: ['Đang mang thai']` → kết quả không khung vàng, gợi ý (Trên 80%) bình thường; đổi câu trả lời → khoá `kh_tracnghiem` không còn `anToan`.
Bài thử cũ phải sửa theo: `thu_KHUI5a` (ca an toàn / hai câu cuối / lưu `anToan` / bảng mẫu demo), `thu_KHLUU1` (B4, C1g), `thu_KHUI5f`, `thu_KHND3c` — liệt kê từng ca ở `trang_thai.md`.
Đột biến mới (≥ 3): khung vàng còn hiện · gợi ý đổi theo tình trạng · câu hỏi tình trạng còn · bản lưu còn ghi `anToan` · sao chép còn dòng tình trạng; gỡ `VS-AN-CA-LOI-NHAC-AN-TOAN-KHI-DUOI80` (phần đã bỏ).
