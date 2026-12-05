# KH-NHAC-2 — kế hoạch (05.12.2026)

Phiếu không chờ duyệt kế hoạch (chủ quán 05.12 13:22). Đã đọc code thật: `src/nhacMay.js`, `src/iphone.js`, `src/luuMay.js`, `src/kehoach.js` (viecHopLe / viecDoc / viecTuNhap / bangCoNhac), `src/components/BangNgay.jsx` (BieuMau), `src/components/DaiNhacViec.jsx` (chỗ hẹn giờ nhắc khi App mở), `src/components/dungKeHoach.js`, `src/noiDung/nd/keHoach.js`, `src/noiDung/manNhom.js`.

## Điều đã đọc được (làm nền cho kế hoạch)
- Chỗ "hẹn giờ nhắc khi App mở" CÓ SẴN: `DaiNhacViec.jsx` hỏi mỗi 15 giây, `mocNhacTrong(bangCoNhac(...))` ra các mốc vừa tới, hiện dải 🔔 + rung. `bangCoNhac` trả `{...bang, viec:[...bang.viec, ...ao]}` nên trường mới của việc (`tieng`) đi thẳng tới `x.v` — không phải sửa `kehoachLap.js`.
- Việc lưu ở `kh_kehoach`; đọc qua `viecHopLe` + `viecDoc`, ghi qua `viecTuNhap` → trường mới phải thêm ở 2 chỗ này, không thì bị bỏ khi đọc lại.
- `luuMay.js`: `xoaDuLieu` (gọi từ `doiKhach` khi KHÁC khách và `xoaTatCa` khi Đăng xuất) là chỗ DUY NHẤT xoá; hết phiên 401 không đi qua đó → "401 không xoá" tự đúng nếu chỉ thêm vào `xoaDuLieu`.
- KH-IOS-WEB-3 (tệp chuyển) chưa có trên nhánh → ghi `## Phát hiện` P1; iPhone cầu nối bản 2 chưa có → P2.

## Phương án
**Lưu trữ tiếng.** A: IndexedDB thuần, một DB `kh_tieng_nhac`, một kho `tieng` {id, ten, giay, mime, blob, luc}; xoá toàn bộ = `indexedDB.deleteDatabase` (1 lời gọi, không cần mở). B: lưu base64 ở localStorage — 25 giây ≈ 100–400 KB, vượt hạn mức 5 MB nhanh, phiếu cấm. → **A**.
**Gắn tiếng vào việc.** A: trường `tieng: { id, ten, lan }` trong việc (lan 1–3, mặc định 2; tên giữ để báo "Tiếng 'X' chưa có trên máy này"). B: bảng riêng id→tiếng. → **A** (~8 dòng ở kehoach.js).
**Phát.** A: `new Audio(URL.createObjectURL(blob))` + `setTimeout` lặp trong `DaiNhacViec` (đã có bộ hỏi 15 giây). B: Web Audio. → **A**. Lặp 1–3, cách 30 giây tính từ lúc bắt đầu lần trước. "Tắt" (✕ dải) và "Xem" → dừng ngay, xoá bộ hẹn.
**Giao diện.** A: khối mới `TiengNhac.jsx` đặt trong khung "Hẹn giờ nhắc" của `BieuMau` (chỉ hiện khi việc có nhắc, `hien.kh.ghiAm` bật, trình duyệt có MediaRecorder, không ở App iPhone). B: thêm nút thứ 4 ở hàng nút. → **A** (không đổi hàng nút của demo).

## Số file / dòng (ước lượng)
| File | Việc | Dòng |
|---|---|---|
| `src/tiengNhac.js` (mới) | hàm thuần (`soLanLap`, `lichLap`, `chuanTen`, `tiengDoc`, `chonTiengPhat`), kho IndexedDB (`luuTieng`, `dsTieng`, `docTieng`, `xoaTieng`, `xoaKhoTieng`), `ghiAmDuocPhep`, `batDauGhiAm` (tự dừng 25 giây), `phatTieng` (lặp, `tat()`) | ~170 |
| `src/components/TiengNhac.jsx` (mới) | chọn tiếng (Chuông của App / từng tiếng), ghi âm, nghe thử, đặt tên, xoá, chọn số lần lặp, câu giải thích micro + dòng giới hạn | ~110 |
| `src/kehoach.js` | `tieng` trong `viecDoc` + `viecTuNhap` (bỏ khi không có nhắc) | ~8 |
| `src/components/BangNgay.jsx` | state `tieng`, truyền vào `nhap`, vẽ `<TiengNhac>` | ~6 |
| `src/components/DaiNhacViec.jsx` | phát tiếng khi tới mốc; dừng khi Tắt / Xem; báo tiếng thiếu | ~15 |
| `src/luuMay.js` | `xoaDuLieu` gọi `xoaKhoTieng()` | 2 |
| `src/components/dungKeHoach.js` | `xoaHet` ("Xoá toàn bộ dữ liệu Kế hoạch") cũng xoá kho tiếng | 1 |
| `src/noiDung/nd/keHoach.js` + `manNhom.js` | ~24 khoá nhóm "Kế hoạch › Tiếng nhắc" + `hien.kh.ghiAm`; gắn nhóm vào KE_HOACH | ~30 |
| `src/giaoDien/bang_ngay.css` | vài luật cho khối tiếng (dùng lại màu / cỡ chữ của `.bn-*`) | ~12 |
| `cong_cu/thu_KHNHAC2.js` (mới) | bài thử (phần 1 thuần + nguồn; phần 2 Chromium micro giả) | ~300 |
| `viec/KH-NHAC-2/dot_bien_tay.js` (mới) | ≥ 6 đột biến + đối chứng | ~60 |
Tổng code ~350 dòng (phiếu ngân sách ~300): hơn ~50 vì giao diện ghi âm (đặt tên / nghe thử / xoá) cần ~110 dòng. Không bớt được mà vẫn đạt A1.

## Ca thử ↔ nghiệm thu (1-1)
- **A1** ghi/lưu/nghe/xoá: P1 hàm thuần (`chuanTen`, hạn 25 giây là hằng, kho bị chặn → `luuTieng` trả `{ loi: 'KHONG_LUU' }`, KHÔNG `{ ok }`); P2 Chromium micro giả: bấm Ghi âm → có tệp, tự dừng ≤ 25 giây (đồng hồ giả chạy 26 giây → đã dừng), đặt tên → nghe thử phát → lưu IndexedDB (đọc lại được) → xoá; ca "kho chặn" (IndexedDB ném lỗi) → câu báo, không thêm tiếng, không báo "đã lưu".
- **A2** chọn tiếng + phát + lặp: P1 `lichLap(1..3)` = [0], [0,30], [0,30,60] giây, ngoài 1–3 → kẹp, mặc định 2; `kehoach` đọc/ghi `tieng` (hỏng → bỏ, không nhắc → bỏ); `chonTiengPhat` thiếu tệp → Chuông của App. P2: đặt việc nhắc sau 2 phút với tiếng, để App mở, đồng hồ giả chạy → `Audio.play` được gọi đúng 2 lần cách 30 giây (đo qua `HTMLMediaElement.prototype.play` bọc); bấm ✕ "Tắt" giữa chừng → không còn lần sau; "Xem" cũng dừng.
- **A3** xoá: P1 `luuMay`: `xoaTatCa` và `doiKhach` (khác khách) → `deleteDatabase('kh_tieng_nhac')` đúng 1 lần; `doiKhach` cùng khách → 0 lần; mô phỏng 401 (không gọi hàm nào của luuMay) → 0. Nguồn: `kh_kehoach` không chứa blob / base64; kho tiếng không gửi mạng (K1 của bộ kiểm + grep `fetch|sendBeacon` ở tệp mới). Phần "tệp chuyển" → P1 ở `## Phát hiện`.
- **A4** ẩn: P1 `ghiAmDuocPhep({ iphone: true })` = false; `{ coMediaRecorder: false }` = false; P2: giả `window.Capacitor` (isNativePlatform true, getPlatform 'ios') → khối tiếng không có trong khung nhắc, `getUserMedia` không được gọi; xoá `window.MediaRecorder` → ẩn, chỉ Chuông App.
- **A5** ảnh 390/360/430 + /admin: P2 chụp biểu mẫu mở khung nhắc ở 3 cỡ → `viec/KH-NHAC-2/so_anh/`; P1 `kiemDanhMuc` + bài `thu_KHADMIN2` (nhóm mới gắn trong `manNhom.js`) + `hien.kh.ghiAm` tắt → khối ẩn.
- Mục 7 quyền micro: P2 theo dõi `navigator.mediaDevices.getUserMedia` — 0 lần khi mở App và khi mở khung nhắc; 1 lần chỉ sau khi bấm "Ghi âm"; từ chối (giả `NotAllowedError`) → câu báo + vẫn chọn được Chuông của App.
- Mọi luồng hợp lệ KHÔNG bị chặn (K5): việc có nhắc, không tiếng → hành vi cũ y nguyên (dải 🔔 + rung, không `Audio`); việc nhắc "Chuông của App" mặc định; tiếng đã chọn nhưng đã xoá → Chuông App + báo, dải vẫn hiện.

## Các đường song song cần canh
1. `nhacMay.js` / `dongBoNhacMay` (App iPhone): KHÔNG đổi — thông báo hệ thống của iPhone vẫn dùng tiếng mặc định (khách được nói thẳng ở dòng giới hạn).
2. Việc ảo (sinh nhật, thuốc, xe, chu kỳ) không có `tieng` → không phát (chỉ việc khách tự tạo có tiếng).
3. `doiKhach` cùng khách khác thiết bị: kho tiếng riêng từng máy → việc có `tieng` mà máy này không có tệp → Chuông App + câu báo.
4. Sửa việc / dời việc / đánh dấu xong qua `suaViec`, `dungKeHoach.luu`: `viecTuNhap` mới giữ `tieng` khi sửa. Đường `qh.*` (dời sang hôm nay / mai) đổi `ngay` bằng hàm khác — đã grep: không dựng lại việc từ đầu (spread), sẽ kiểm trong bài thử.
5. Khoá `kh_kehoach` trong tệp chuyển KH-IOS-WEB-3 (chưa có): `tieng` chỉ là { id, ten, lan } — không có âm thanh.

## K4 (rà cùng khuôn)
`grep -rn "getUserMedia\|MediaRecorder\|indexedDB" src` hôm nay = 0 chỗ → sau việc chỉ nằm trong `src/tiengNhac.js` (bài thử kiểm). `grep` các chỗ tạo viec từ nhập (`themViec`/`suaViec`/`viecTuNhap`) và chỗ đọc `v.nhac` để không sót đường nào bỏ rơi `tieng`.

## Bổ sung sau khi agent phụ soát kế hoạch (4 câu)
1. Ngoài phạm vi? KHÔNG (mọi file khớp `## Phạm vi`).
2. Cách ngắn hơn? Chỉ ~15 dòng: dùng lại `Chip` của `BangNgay.jsx` (thêm `export`) — nhận; `TiengNhac.jsx` import `Chip` từ BangNgay sẽ vòng nạp (BangNgay import TiengNhac) → KHÔNG xuất; giữ chip 3 dòng riêng trong TiengNhac.jsx (dùng `bam`).
3. Ca thử thêm: (a) `dungKeHoach.xoaHet` cũng xoá kho tiếng (ca nguồn + ca Chromium qua `xoaKhoTieng`); (b) dải bị gỡ (đăng xuất / 401 làm `DaiNhacViec` unmount) → tiếng đang phát + hẹn giờ lặp bị huỷ; (c) `play()` bị trình duyệt chặn (từ `setInterval`, không có thao tác) → bắt lỗi, dải vẫn hiện, không vỡ; (d) nhiều mốc cùng lúc / mốc mới thay mốc cũ → tắt tiếng cũ trước khi phát tiếng mới; (e) `xoaKhoTieng` không có `indexedDB` (Node) → không ném; (f) K4 thử tay ghi trong `trang_thai.md` mục CHƯA KIỂM.
4. Đường song song: `App.jsx` gắn `<DaiNhacViec>` chỉ khi đã đăng nhập → gỡ component = tắt tiếng (đã thêm ở 3b); xoá / tick xong / sửa việc trong lúc tiếng đang phát: tiếng gắn với dải, không với việc → để chạy hết lượt (nói ở BÀI HỌC / CHƯA KIỂM, không đổi hành vi nhắc). `doiKhach` khi `chuaBiet` mà máy chỉ có kho tiếng (không có khoá localStorage) → không xoá (`coDuLieu` chỉ nhìn localStorage; sửa nó thì ngoài phạm vi ý phiếu) → ghi `## Phát hiện` P3. Mọi kết nối IndexedDB mở rồi ĐÓNG ngay sau mỗi thao tác (`db.close()`), nên `deleteDatabase` không bị chặn.
5. K2 — 6 đột biến: lưu kho tiếng ở localStorage · không xoá khi Đăng xuất · xoá khi 401 (gọi `xoaKhoTieng` ở nhánh hết phiên) · lặp quá 3 · không dừng khi Tắt · xin micro lúc mở App; thêm: bỏ kẹp 25 giây, báo "đã lưu" khi kho chặn, không ẩn ở App iPhone.
