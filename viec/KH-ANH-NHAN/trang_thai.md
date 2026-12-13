# KH-ANH-NHAN — trạng thái
- Nhánh viec/KH-ANH-NHAN từ main 66461ea (KH-DIEU-SO). Máy w-anhnhan. Không push, không gộp.
- `KHONG_TRINH_DUYET=1 npm test`: 167 đạt · 0 hỏng. `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 170 đạt · 0 hỏng (vite build, K9 màu / phông chỉ từ demo, K10 chữ cứng không tăng).
- thu_KHANHNHAN (mới): gốc 7/8 → nhánh 15/0 (Chromium: gốc 22/21 → nhánh 43/0).

## Từng mục
1. src/menuLoc.js `anhNhomPos`: thêm `dacBiet { ban_chay, uu_dai, moi, hot, dac_biet }` đọc từ `o_co_dinh` bằng cùng hàm `co()` (= `duongAnhMon`) của `tat_ca / nap / the`
   — thiếu / null / sai dạng → "". Hằng `O_DAC_BIET` một chỗ. POS hôm nay chưa gửi → cả 5 "" → biểu tượng như cũ.
2. src/pages/Menu.jsx mảng `dacBiet` (MỘT chỗ ghép): Bán chạy ↔ `ban_chay`, Nhiều ưu đãi nhất ↔ `uu_dai`, Món mới ↔ `moi`, Hot ↔ `hot`, Đặc biệt ↔ `dac_biet`. Nút chọn nhóm,
   tấm "Chọn nhóm món", tiêu đề nhóm đều vẽ qua `HinhO` với chính đối tượng này (`AnhPos` có ảnh → <img>, lỗi / trống → `Med` cũ). Không CSS mới.
3. src/menuLuu.js KHÔNG sửa: `phanThem` đã lưu nguyên `o_co_dinh` → 5 khoá mới tự đi theo (bài A4 + E5: mất mạng mở lại từ bản lưu vẫn có ảnh).
4. Trang chủ: tab Bán chạy nhất · Món mới chỉ là chữ (src/pages/TrangChu.jsx dòng 145, 191–193) — không có biểu tượng nhóm, không đổi. Kiểu Menu hiện tại: không có nhóm đặc biệt
   (`dacBiet = !hl ? [] : …`) — không đổi.
5. Hợp đồng thiet_ke/HOP_DONG_API_KH.md GIỮ NGUYÊN (xem Phát hiện 1). Sổ quyết định: dòng 13.12 15:06.

## Chromium (từng bài một, máy 2 nhân) trên nhánh
KHANHNHAN 43/0 · KHMENUHL 44/0 · KHMENUHL2 46/0 · KHHD43 68/0 · KHDON3 12/0.

## Thử tay (chủ quán, điện thoại) — sau khi POS gộp ANH-O-2 và tải ảnh cho nhóm đặc biệt
1. /admin bật Kiểu Highlands (nếu chưa) → Menu: nút chọn nhóm "Bán chạy" có ảnh POS; chạm → tấm "Chọn nhóm món": 5 nhóm đặc biệt có ảnh, nhóm nào POS chưa có ảnh vẫn biểu tượng cũ.
2. Chọn "Món mới" → tiêu đề nhóm có ảnh Món mới.
3. Tắt mạng, mở lại App → Menu vẫn có ảnh nhóm đặc biệt.

## Phát hiện
1. Việc giao bảo ghi "HẸN ANH-O-2" vào thiet_ke/HOP_DONG_API_KH.md — KHÔNG làm: tệp phải trùng TỪNG BYTE bản chép mới nhất `viec/KH-HD56/hop_dong_v56.md` (10 bài canh:
   KHUI3b A1, KHMUA3 D1, KHHD47 A1, KHHD56, KHMUA1b, KHMUA1c, KHQC1, KHSODIACHI, KHSOHD1, KHTHE1 — đã thử, cả 10 đỏ). Trường HẸN ghi ở chú thích `anhNhomPos` + sổ quyết định;
   khi POS gộp ANH-O-2, chat chép bản hợp đồng mới (`hop_dong_v<N>.md`) như thường lệ. Xem ## Câu hỏi của phiếu.
2. src/kiemKhop/canTuPos.js chưa có dòng cho 5 khoá (dòng `menu_nhom_v43` chỉ `o_co_dinh.tat_ca / nap / the`) — thêm khi POS gộp (trang /kiemkhop báo POS đã gửi chưa).
3. Mục 🔒 `menu.nhom.anh` (src/noiDung/nd/menu.js dòng 52) đã phủ ảnh nhóm đặc biệt (cùng `HinhO`), nhưng tên / chỉ đường chỉ nói "nhóm món và ô Tất cả / Nạp tiền / Thẻ
   thành viên" — chưa biết màn POS tải ảnh nhóm đặc biệt; chat sửa chữ chỉ đường khi POS gộp báo chỗ.

## Cổng
- Cổng: clone mới /tmp/cong_anhnhan_16663 (npm ci thật), base 66461ea, trên 91e3f91: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 66461ea HEAD viec/KH-ANH-NHAN` → ✓ CỔNG CHẠY ĐẠT
  (không miễn, không cảnh báo).
HEAD ĐÃ KIỂM: 91e3f91
- Rebase lên main 11dd6ee (13.12, sau KH-DIA-CHI-CS · KH-DIEU-SO · KH-HKD-MST): `KHONG_TRINH_DUYET=1 npm test` 168 đạt · 0 hỏng; thu_KHANHNHAN Chromium 43/0.
  Cổng: clone mới /tmp/cong_an2_23936 (npm ci thật), base 11dd6ee, trên d704d3b → ✓ CỔNG CHẠY ĐẠT.
- Hợp đồng: chọn (a) — chờ POS gộp ANH-O-2 rồi chép bản hợp đồng mới (không sửa HOP_DONG_API_KH.md lúc này).
HEAD ĐÃ KIỂM: d704d3b
