# KH-ANH-NHAN — ảnh cho nhóm đặc biệt ở Menu (Bán chạy · Nhiều ưu đãi nhất · Món mới · Hot · Đặc biệt) lấy từ POS (hẹn ANH-O-2)

## Mục tiêu
Chủ quán 13.12 15:06: các nhóm đặc biệt ở Menu (kiểu Highlands — nút chọn nhóm, tấm "Chọn nhóm món", tiêu đề nhóm) có ẢNH như nhóm món của quán.
POS đồng ý (thư TRA_LOI_POS_GUI_APPKH_13122026 mục A2, việc POS ANH-O-2, CHƯA gộp): `GET /api/kh/menu` → `o_co_dinh` thêm đúng 5 khoá `ban_chay`, `moi`, `hot`,
`dac_biet`, `uu_dai` (đường ảnh | null, cùng luật / cùng kiểu đường ảnh công khai như `tat_ca`, `nap`, `the` — hợp đồng "Ghi chú v43").
App làm sẵn theo trường HẸN: có ảnh → vẽ ảnh POS; vắng khoá / null / sai dạng / ảnh lỗi → giữ nguyên biểu tượng như hôm nay (không vỡ, không ô trống).

## Nghiệm thu
- A `anhNhomPos` (src/menuLoc.js) đọc thêm 5 khoá → `dacBiet { ban_chay, uu_dai, moi, hot, dac_biet }` (URL đã ghép gốc POS; thiếu / null / sai dạng → "");
  `tatCa / nap / the`, ảnh nhóm, thứ tự nhóm giữ như cũ (K5). POS hôm nay (chưa gửi khoá mới) → cả 5 là "" = biểu tượng cũ.
- A Ghép MỘT chỗ (mảng `dacBiet` của src/pages/Menu.jsx): Bán chạy ↔ `ban_chay`, Nhiều ưu đãi nhất ↔ `uu_dai`, Món mới ↔ `moi`, Hot ↔ `hot`, Đặc biệt ↔ `dac_biet`.
  Mọi chỗ vẽ nhóm đặc biệt đi qua `HinhO` với chính đối tượng đó: nút chọn nhóm (`.hl-chon`), tấm "Chọn nhóm món" (`.hl-tam .hl-o`), tiêu đề nhóm (`.cat-title`).
  Trang chủ (tab Bán chạy nhất · Món mới) chỉ có chữ, không biểu tượng nhóm — không đổi.
- B Mất mạng: bản menu lưu trên máy (src/menuLuu.js, giữ nguyên cả `o_co_dinh`) còn 5 khoá → mở lại Menu từ bản lưu vẫn có ảnh nhóm đặc biệt.
- B Nhóm của quán, ô Tất cả / Nạp tiền / Thẻ thành viên, kiểu Menu hiện tại: không đổi.
- C Không chữ mới cho khách. Ảnh lấy từ POS = nhóm A: ảnh vẽ qua `HinhO` gắn sẵn mục khoá 🔒 `menu.nhom.anh` (data-nd + data-nd-khoa "pos") như ảnh nhóm món — không mục mới.
- C Hợp đồng thiet_ke/HOP_DONG_API_KH.md KHÔNG đổi (bản chép POS v56 — phải trùng từng byte `viec/KH-HD56/hop_dong_v56.md`, 10 bài canh: KHUI3b A1, KHMUA3 D1,
  KHHD47 A1, KHHD56, KHMUA1b, KHMUA1c, KHQC1, KHSODIACHI, KHSOHD1, KHTHE1). Trường HẸN ghi ở chú thích `anhNhomPos` (src/menuLoc.js) + sổ quyết định; vào hợp đồng khi POS gộp ANH-O-2
  (bản chép mới `hop_dong_v<N>.md`) — xem ## Câu hỏi.
- C Sổ thiet_ke/QUYET_DINH_APPKH.md mục 13.12.2026: một dòng 15:06.

## Phạm vi
- viec/KH-ANH-NHAN/phieu.md
- viec/KH-ANH-NHAN/bang_chung_do.txt
- viec/KH-ANH-NHAN/trang_thai.md
- viec/KH-ANH-NHAN/doi_chieu_demo.md
- viec/KH-ANH-NHAN/so_anh/*.png
- src/menuLoc.js
- src/pages/Menu.jsx
- thiet_ke/QUYET_DINH_APPKH.md
- cong_cu/thu_KHANHNHAN.js

## Câu hỏi
- Việc giao: "thêm ghi chú HẸN ANH-O-2 vào thiet_ke/HOP_DONG_API_KH.md, không đổi số phiên bản". Không làm được mà giữ luật kho: tệp này phải trùng TỪNG BYTE bản chép
  mới nhất `viec/*/hop_dong_v<N>.md` (v56 của KH-HD56) — sửa là 10 bài đỏ; thêm bản chép v56 thứ hai thì "bản mới nhất" tuỳ thứ tự thư mục (mong manh) và trái nguyên tắc
  "Chủ: POS". Máy để hợp đồng nguyên; chat chọn: (a) chờ POS gộp ANH-O-2 rồi chép bản mới (cách thường lệ), hoặc (b) chat cho phép thêm mục "Đã hẹn" kèm bản chép mới.

## Ngân sách
~6 dòng src + ~200 dòng thử.
**Phương án đơn giản nhất đã xét:** `anhNhomPos` có sẵn đọc thêm 5 khoá (cùng hàm `duongAnhMon` của `tat_ca / nap / the`); mảng `dacBiet` có sẵn thêm `anh:` —
`HinhO` / `AnhPos` có sẵn đã vẽ ảnh khi có và về biểu tượng `med` khi không. menuLuu.js đã lưu nguyên `o_co_dinh` → không sửa. Không cửa mới, không thư viện, không CSS mới.
