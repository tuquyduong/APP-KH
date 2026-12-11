# KH-IOS-GHIAM — trạng thái

## Đã làm
- `thiet_ke/HOP_DONG_CAU_NOI_IOS.md`: mục 2c (v3) — hàm 16 `luuTiengNhac` → `TQDKhung.luuTieng({ id, du_lieu })`, 17 `xoaTiengNhac` → `TQDKhung.xoaTieng({ id? })`, hàm 4 mở rộng
  (`am_thanh` → `sound`, `luc` có giây, `lap.giay` → `on.second`); khối máy đọc có 16 / 17 (`"tu_ban": 3`); mục 1 ghi luật lần tăng 2 → 3; nhật ký. `PHIEN_BAN` VẪN 2.
- `src/iphone.js`: một chỗ hỏi số cầu nối (`cauNoiKhung`) cho `khungV2` / `khungV3`; `daBietKhungV3()`; hàm 16 (base64 tự viết, ≤ 2 MB base64, hẹn 20 s, kiểm tên chuông), 17; `trong3` → khung < 3 / ngoài khung `{ bo_qua: true }`.
  `nhacChoMay`: `sound`, giây 0–59, `lap.giay`.
- `src/tiengNhac.js`: `ghiAmDuocPhep` (iPhone: v3 + `hien.ip.ghiAm`), `tiengLamChuongMay`, `hoiGhiAmMay`; `luuTieng` gọi hàm 16 (lỗi → bỏ bản trong kho, `{ loi: 'KHUNG' }`), `xoaTieng` → 17(id), `xoaKhoTieng` → 17() (luuMay Đăng xuất / khách khác + nút xoá Kế hoạch đi qua đây).
- `src/nhacMay.js`: `dsNhacMay(…, { tieng })` — `lan` nhắc cách 30 giây, `am_thanh`, ≤ 60 tổng cắt xa nhất; `tieng: false` ra y hệt cũ (cả thứ tự khoá).
- `src/components/dungKeHoach.js` (`dongBoNhac` truyền `tiengLamChuongMay()` đồng bộ), `src/App.jsx` (hỏi `khungV3` một lần → đồng bộ lại), `src/components/TiengNhac.jsx` (hỏi khung rồi vẽ lại; `tieng.loiMay`; `tieng.gioiHanIp` trong iPhone).
- Danh mục (`src/noiDung/nd/keHoach.js`, nhóm "Kế hoạch › Tiếng nhắc" — đã gắn tuyến kehoach / tienich): **`hien.ip.ghiAm`** (battat, mặc định BẬT), **`tieng.loiMay`**, **`tieng.gioiHanIp`**.
- Bài cũ sửa: `thu_KHIOSWEB1` A1, `thu_KHTBIOS` A1 đọc số cầu nối từ mã (bản gốc vẫn xanh trên code mới).

## LẦN GỘP v3 (chat chính, commit riêng khi chat iPhone báo đã gộp IOS-9 + KHUNG_CAU_NOI = 3)
Đổi 2 → 3 ở BỐN chỗ: `public/cau_noi.json` · `CAU_NOI_PHIEN_BAN` (`src/iphone.js`) · dòng `PHIEN_BAN:` và `"phien_ban":` của `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` (+ dòng nhật ký).
Đã thử tạm: kiem_tra 139/0 (K12b xanh), KHIOSWEB1 47/0, KHTBIOS 49/0, KHIOSGHIAM 40/0 — không bài nào phải sửa.

## Kết quả kiểm lần đầu (nhánh từ main a2c1cd7 — trước soát vòng 1)
- (trước soát vòng 1) thu_KHIOSGHIAM: KHONG_TRINH_DUYET=1 40 đạt · 0 hỏng · Chromium 60 đạt · 0 hỏng. Trên gốc a2c1cd7: 7 đạt · 33 hỏng.
- Chromium bài liên quan: KHIOSWEB1 165/0 · KHNHAC2 72/4 — 4 ca hỏng Y HỆT trên gốc a2c1cd7 (lỗi charset của bài, ghi Phát hiện ở phiếu).
- Node: KHIOSWEB1 47/0 · KHTBIOS 49/0 · KHNHAC2 38/0 · KHLUU1 22/0 · KHADMIN2 30/0 · KHIOSWEB3/4/5 · KHMAYCHUNG · KHTBWEB · KHTHONGBAO xanh.
- So ảnh web trước / sau (nháp /tmp, Chromium, 360 / 390 / 430, Kế hoạch + khung nhắc có khối tiếng): 0 điểm ảnh lệch (`so_anh/`).
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 142 đạt · 0 hỏng.

## Thử tay (chủ quán, CN 13.12, iPhone thật có IOS-9)
1. Kế hoạch → thêm việc → Hẹn giờ nhắc → "Ghi âm tiếng mới" → ghi 3–5 giây → Lưu tiếng → "3 lần" → Thêm.
2. Khoá máy chờ tới giờ: thông báo kêu bằng tiếng vừa ghi, 3 lần cách 30 giây.
3. /admin tắt "tiếng nhắc tự ghi âm TRONG APP IPHONE" → App iPhone không còn nút ghi âm, nhắc về chuông thường; web vẫn ghi âm được.

## Soát độc lập vòng 1 — KHÔNG ĐẠT, đã sửa (rebase lên main e8db606: có KH-CS-2-SAN, KH-NHAN-MON — không xung đột)
Báo cáo soát:
1. `src/nhacMay.js` — việc có `tieng` mà tiếng KHÔNG có trên máy (tệp chuyển dữ liệu KH-IOS-WEB-3 mang `kh_kehoach` có `tieng` nhưng không có âm; tiếng đã xoá ở việc khác mà việc B
   còn trỏ) vẫn ra `lan` nhắc + `am_thanh` tên chuông không tồn tại → iPhone kêu chuông mặc định 3 lần, ăn chỗ trong 60. Phải như web (`chonTiengPhat`).
2. `TiengNhac.jsx` — "Lưu tiếng" không chống bấm đôi / không trạng thái đang lưu; iPhone v3 chờ tới 20 giây → 2 bản IndexedDB + 2 lần hàm 16; "Ghi lại" trong lúc chờ bị `datPha('nghi')` đè.
3. Câu `tieng.loiMay` ở `<small role="status">` chưa gắn `data-nd`.
Nhỏ: `hoiGhiAmMay` chỉ là bí danh của `khungV3`. Thêm câu hỏi chat iPhone: danh sách tiếng để đối soát; chạm thông báo huỷ các lần lặp còn lại.
Cách sửa:
1. `src/tiengNhac.js`: tập id `idTrenMay` + `tiengCoTrenMay(id)` (đọc ngay) — cập nhật ở `dsTieng` (đặt lại theo kho), `luuTieng` (thêm khi hàm 16 xong), `xoaTieng` (bỏ), `xoaKhoTieng` (xoá hết).
   `hoiGhiAmMay()` = khung v3 → nạp tập id (dsTieng) → true (hết là bí danh; App.jsx dùng nó thay `khungV3` để lần đồng bộ sau khi biết khung đã có tập id).
   `nhacMay.dsNhacMay(…, { coTieng })`: chỉ lặp + `am_thanh` khi `coTieng(id) === true`; thiếu → một nhắc chuông App. `dungKeHoach.dongBoNhac` truyền `tiengLamChuongMay() ? tiengCoTrenMay : null`.
2. `TiengNhac.jsx`: ref `dangLuu` (chặn lần Lưu hai + chặn Ghi âm / Ghi lại khi đang lưu) + state `luuDang` → Lưu / Ghi lại / Nghe thử `disabled`, nút Lưu đổi chữ mục MỚI **`tieng.dangLuu`** "Đang lưu…".
3. `bao(khoa, loi, bien)` giữ KHOÁ câu báo; `<small role="status" {...ndDau(tb.khoa)}>` — mọi câu báo của khối (loiMay, khongLuu, daLuu, daXoa, tuChoi, loiGhi, daDay) có `data-nd`.
Ca thử mới: B7 ×2, C7 ×2, D2 ×2 (Node); E5 data-nd, E10 ×2 (Chromium, khung giữ lời hàm 16 tới khi bài cho xong). Phiếu: nghiệm thu B5 / B6, câu hỏi 8–9.

## Kết quả kiểm sau soát vòng 1 (nhánh rebase trên e8db606)
- thu_KHIOSGHIAM: KHONG_TRINH_DUYET=1 46 đạt · 0 hỏng · Chromium 70 đạt · 0 hỏng. Trước khi vá: 33/13 (Node), 53/15 (Chromium); trên gốc e8db606: 8/38.
- Node: KHNHAC2 38/0 · KHIOSWEB1 47/0 · KHTBIOS 49/0 · KHADMIN2 30/0 · KHLUU1 22/0. Chromium: KHIOSWEB1 165/0 · KHNHAC2 72/4 (4 ca hỏng y hệt trên gốc — Phát hiện).
- So ảnh web gốc e8db606 ↔ nhánh (360 / 390 / 430, Kế hoạch + khung nhắc có khối tiếng): 0 điểm ảnh lệch (một lần chạy lệch nền lịch SAU tấm bảng ở 430 — y 0–272, ngoài
  tấm bảng, do cuộn nền; chạy lại 0). Ảnh 390 thay bằng lần so với e8db606.
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 144 đạt · 0 hỏng.

## Soát độc lập vòng 2 — ĐẠT (12/12); sửa thêm 2 nghi ngờ nhỏ (vòng 3, gọn) — rebase main 4355809 (chỉ tài liệu KH-THU-TONG-2a)
1. `TiengNhac.jsx` `xoa()`: xoá tiếng (hàm 17) xong không đặt lại nhắc trên máy → nhắc đã đặt vẫn mang chuông đã xoá tới lần đồng bộ sau.
   Sửa: xoá thành công → `dongBoNhac()` (dungKeHoach.js; ngoài khung không làm gì) — việc trỏ tiếng đó về MỘT nhắc chuông App ngay (tiengCoTrenMay đã bỏ id).
2. `tiengNhac.luuTieng`: Đăng xuất / đổi khách / Xoá toàn bộ trong lúc chờ hàm 16 (tới 20 giây) → id vào lại tập, tệp caf giọng khách trước ở lại khung (trái §8).
   Sửa: số đếm `lanXoaKho` tăng trong `xoaKhoTieng`; `luuTieng` so số SAU khi ghi kho và SAU hàm 16 — đổi → `xoaTieng(id)` (bỏ bản IndexedDB + hàm 17(id) + bỏ khỏi tập), trả `{ loi: 'HUY' }`,
   không gọi hàm 16 nếu kho bị xoá trước đó.
Ca thử mới: C8 ×2 (luồng `v3_dua`: khung giữ lời hàm 16), D3 (nguồn), E6 nhắc đặt lại sau xoá (Chromium). Trước khi vá: 46/3 (Node), 70/4 (Chromium).

## Kết quả kiểm sau soát vòng 2 (nhánh rebase trên 4355809)
- thu_KHIOSGHIAM: KHONG_TRINH_DUYET=1 49 đạt · 0 hỏng · Chromium 74 đạt · 0 hỏng.
- Node: KHNHAC2 38/0 · KHLUU1 22/0 · KHIOSWEB1 47/0. Chromium KHNHAC2 72/4 (4 ca hỏng y hệt trên gốc — Phát hiện).
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 144 đạt · 0 hỏng.

## Cổng (mốc 4355809)
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 4355809 HEAD viec/KH-IOS-GHIAM`: ✓ CỔNG CHẠY ĐẠT (head 74a34eb; miễn A11 hai bài cũ sửa)

## Cổng (mốc e8db606)
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . e8db606 HEAD viec/KH-IOS-GHIAM`: ✓ CỔNG CHẠY ĐẠT (head f104b81; miễn A11 hai bài cũ sửa)

HEAD ĐÃ KIỂM: 6297766
