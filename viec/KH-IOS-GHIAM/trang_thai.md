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

## Kết quả kiểm (nhánh viec/KH-IOS-GHIAM từ main a2c1cd7)
- thu_KHIOSGHIAM: KHONG_TRINH_DUYET=1 40 đạt · 0 hỏng · Chromium 60 đạt · 0 hỏng. Trên gốc a2c1cd7: 7 đạt · 33 hỏng (bang_chung_do.txt).
- Chromium bài liên quan: KHIOSWEB1 165/0 · KHNHAC2 72/4 — 4 ca hỏng Y HỆT trên gốc a2c1cd7 (lỗi charset của bài, ghi Phát hiện ở phiếu).
- Node: KHIOSWEB1 47/0 · KHTBIOS 49/0 · KHNHAC2 38/0 · KHLUU1 22/0 · KHADMIN2 30/0 · KHIOSWEB3/4/5 · KHMAYCHUNG · KHTBWEB · KHTHONGBAO xanh.
- So ảnh web trước / sau (nháp /tmp, Chromium, 360 / 390 / 430, Kế hoạch + khung nhắc có khối tiếng): 0 điểm ảnh lệch (`so_anh/`).
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 142 đạt · 0 hỏng.

## Thử tay (chủ quán, CN 13.12, iPhone thật có IOS-9)
1. Kế hoạch → thêm việc → Hẹn giờ nhắc → "Ghi âm tiếng mới" → ghi 3–5 giây → Lưu tiếng → "3 lần" → Thêm.
2. Khoá máy chờ tới giờ: thông báo kêu bằng tiếng vừa ghi, 3 lần cách 30 giây.
3. /admin tắt "tiếng nhắc tự ghi âm TRONG APP IPHONE" → App iPhone không còn nút ghi âm, nhắc về chuông thường; web vẫn ghi âm được.

## Cổng (mốc a2c1cd7)
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . a2c1cd7 HEAD viec/KH-IOS-GHIAM`: ✓ CỔNG CHẠY ĐẠT (head 10253a2; miễn A11 hai bài cũ sửa) · `cong.js tinh`: ✓ CỔNG TĨNH ĐẠT

HEAD ĐÃ KIỂM: cffb113
