# KH-IOS-GHIAM — App iPhone: ghi âm nhắc việc (phần WEB của cầu nối iPhone v3)
<!-- Nguồn: thư chat iPhone YEU_CAU_IOS_GUI_APPKH_11122026 (16:40) mục 1, 2, 4 — chủ quán chốt 15:47 "1 làm, câu micro OK". Mục 3 (huy hiệu Ví) KHÔNG làm ở đây.
     Phía iPhone: phiếu IOS-9. Việc thường [Th] — giao diện + cầu nối, không đụng tiền; dữ liệu khách (tiếng ghi âm) chỉ trên máy, không gửi đi đâu. -->

## Mục tiêu
1. Hợp đồng cầu nối: chép bản v3 của chat iPhone vào `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` mục 2c — hàm 16 `luuTiengNhac` (`TQDKhung.luuTieng`), 17 `xoaTiengNhac`
   (`TQDKhung.xoaTieng`), hàm 4 mở rộng (`am_thanh` → `sound`, `luc` có giây, `lap.giay`). Khối máy đọc có 16 / 17 để K12b cho gọi.
2. `ghiAmDuocPhep` trong App iPhone: hiện khi khung báo `cau_noi >= 3` VÀ công tắc /admin MỚI `hien.ip.ghiAm` (battat, mặc định BẬT, nhóm "Kế hoạch › Tiếng nhắc" — đã gắn manNhom).
3. Lưu tiếng → IndexedDB như web + hàm 16 (base64 ≤ 2 MB); hàm 16 lỗi → bỏ bản trong kho, báo câu dễ hiểu (mục danh mục `tieng.loiMay`), việc giữ Chuông của App.
4. `dongBoNhacMay`: việc có tiếng (khung v3 + công tắc bật) → `lan` nhắc cách 30 giây, mỗi nhắc `am_thanh`; ≤ 60 nhắc tổng (cắt xa nhất).
5. Xoá một tiếng → hàm 17(id); Đăng xuất / khách khác (luuMay → xoaKhoTieng) và "Xoá toàn bộ dữ liệu Kế hoạch" → hàm 17().
6. Ngoài khung (web thường) và khung v1 / v2: KHÔNG đổi hành vi (bài thử đối chứng; so ảnh web trước / sau).

## Phạm vi
- src/iphone.js
- src/tiengNhac.js
- src/nhacMay.js
- src/App.jsx
- src/components/TiengNhac.jsx
- src/components/dungKeHoach.js
- src/noiDung/nd/keHoach.js
- thiet_ke/HOP_DONG_CAU_NOI_IOS.md
- cong_cu/thu_KHIOSGHIAM.js
- cong_cu/thu_KHIOSWEB1.js
- cong_cu/thu_KHTBIOS.js
- viec/KH-IOS-GHIAM/**

## Cách làm
- Số cầu nối: GIỮ `public/cau_noi.json` = 2, `CAU_NOI_PHIEN_BAN = 2`, `PHIEN_BAN: 2` (dòng đầu + `phien_ban` khối máy đọc) trên nhánh này — K12b đòi ba số bằng nhau,
  và App KH chỉ gộp `cau_noi: 3` khi chat iPhone báo đã gộp IOS-9 + `KHUNG_CAU_NOI = 3` (thư mục 4). Code chạy được với khung v2 lẫn v3 (dò `thongTin().cau_noi >= 3`).
  **LẦN GỘP v3 (chat chính, commit riêng cuối cùng, khi chat iPhone báo): đổi 2 → 3 ở BỐN chỗ** — `public/cau_noi.json`, `CAU_NOI_PHIEN_BAN` (`src/iphone.js`),
  dòng `PHIEN_BAN:` và `"phien_ban":` của `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` (+ một dòng nhật ký). Bài thử đọc số từ mã nên không phải sửa bài nào.
- `iphone.js`: một chỗ hỏi số cầu nối (`cauNoiKhung`, một lần) cho `khungV2` / `khungV3`; `daBietKhungV3()` đọc ngay (đồng bộ) cho màn và cho đồng bộ nhắc.
  Hàm 16 / 17 bọc `trong3` — khung < 3 hoặc ngoài khung → `{ bo_qua: true }`, không gọi khung. base64 tự viết (K2c cấm btoa).
- `tiengNhac.js`: `ghiAmDuocPhep` thêm `v3`, `batIp`; `tiengLamChuongMay()`; `luuTieng` / `xoaTieng` / `xoaKhoTieng` gọi hàm 16 / 17 (ngoài khung trả bo_qua — y hệt cũ).
- `nhacMay.dsNhacMay(…, { tieng })`: tieng false → y hệt trước. `dungKeHoach.dongBoNhac` truyền `tiengLamChuongMay()` (đồng bộ — không chờ hỏi khung, để lần đăng xuất `[]`
  không bị lần cũ đè). `App.jsx`: hỏi `khungV3()` một lần, biết là v3 → đồng bộ lại.

## Bài thử cũ sửa
- cong_cu/thu_KHIOSWEB1.js — ca A1 ghim số cầu nối = 2: đọc số từ src/iphone.js (≥ 2, cau_noi.json bằng số đó) để lần gộp v3 không phải sửa bài; bản gốc vẫn xanh trên code mới
- cong_cu/thu_KHTBIOS.js — ca A1 ghim PHIEN_BAN 2 ở ba chỗ: đọc số từ mã (≥ 2, ba chỗ bằng nhau); bản gốc vẫn xanh trên code mới

## Nghiệm thu
- A1 Hợp đồng mục 2c + khối máy đọc (16, 17 `"tu_ban": 3`); K12 / K12b xanh; ba số cầu nối bằng nhau (2 trên nhánh).
- A2 `khungV3`: cau_noi 3 → true (hỏi khung một lần, chung với khungV2); 2 / 1 / thiếu plugin / ngoài khung → false.
- A3 Hàm 16: base64 đúng (so Buffer), trả `{ am_thanh, giay }`; sai id / rỗng / quá cỡ → LOI không gọi khung; lỗi khung (KHONG_HO_TRO, LOI, ném, tên chuông lạ) → `{ loi }`;
  treo → HET_GIO (20 s). Hàm 17: `{ id }` / `{}`. Khung v2 / ngoài khung: `{ bo_qua: true }`, 0 lời gọi.
- A4 Hàm 4: `am_thanh` → `sound`; `luc` có giây; `lap.giay` → `on.second`; nhắc dạng cũ ra y hệt (đối chứng).
- B1 Ghi âm hiện trong App iPhone khung v3 + công tắc bật; khung v2 / công tắc tắt → ẩn; web không đổi.
- B2 Lưu: IndexedDB + hàm 16 cùng id; hàm 16 lỗi → kho trống, câu `tieng.loiMay`, chip không thêm, hàm 17(id) dọn.
- B3 Nhắc: việc có tiếng lan 1 / 2 / 3 → 1 / 2 / 3 nhắc `…THH:mm`, `…:30`, phút kế `…:00`, cùng `am_thanh`; ≤ 60 tổng, cắt xa nhất; qua nửa đêm đúng ngày; tắt công tắc / khung v2 → như cũ.
- B4 Xoá tiếng → hàm 17(id); Đăng xuất / khách khác / xoá Kế hoạch → hàm 17(); cùng khách đăng nhập lại → không xoá.
- C1 Mọi chữ mới có khoá + `data-nd`, sửa được ở /admin: `hien.ip.ghiAm`, `tieng.loiMay`, `tieng.gioiHanIp`, `tieng.dangLuu` (nhóm "Kế hoạch › Tiếng nhắc"); câu báo của khối gắn `data-nd` đúng khoá; mục mới tới được ở /admin:
  Đi tới màn → Kế hoạch → Chữ của màn này / Tìm chữ. K9, K10 xanh.
- B5 (soát vòng 1) Việc trỏ tiếng KHÔNG có trên máy (tệp chuyển dữ liệu, tiếng đã xoá ở việc khác) → MỘT nhắc chuông App, không `am_thanh`, không ăn chỗ trong 60 — như web
  (`chonTiengPhat`); tập id `tiengCoTrenMay` (tiengNhac.js) nạp ở `hoiGhiAmMay`, cập nhật ở dsTieng / luuTieng / xoaTieng / xoaKhoTieng.
- B6 (soát vòng 1) "Lưu tiếng" chống bấm đôi: đang lưu → Lưu / Ghi lại / Nghe thử khoá, nút đổi "Đang lưu…"; một bản IndexedDB + một lần hàm 16.
- C2 Bài `thu_KHIOSGHIAM` đỏ trên gốc (a2c1cd7, sau rebase e8db606), xanh sau; bài cũ chạm tới xanh; `--day-du` + cổng ĐẠT.

## Thử tay (chủ quán, CN 13.12 trên iPhone thật — TestFlight có IOS-9)
1. Kế hoạch → thêm việc → Hẹn giờ nhắc → "Ghi âm tiếng mới" → iPhone hỏi micro (câu micro đã duyệt) → ghi 3–5 giây → Lưu tiếng → chọn "3 lần" → Thêm.
2. Khoá máy chờ tới giờ: thông báo kêu bằng tiếng vừa ghi, 3 lần cách 30 giây.
3. /admin tắt "tiếng nhắc tự ghi âm TRONG APP IPHONE" → mở lại App iPhone: không còn nút ghi âm, nhắc về chuông thường; web vẫn ghi âm được.

## Câu hỏi (gửi chat iPhone — App KH làm theo giả định ghi bên cạnh, đổi được không cần sửa lớn)
1. Hàm 4: `iphone.js` đặt `am_thanh` vào trường **`sound`** của `LocalNotifications.schedule` (trường chuẩn của plugin Capacitor; iOS tìm tệp ở Library/Sounds).
   Khung đọc đúng `sound` chứ? Nếu khung muốn trường khác (vd `extra.am_thanh`) → báo, App đổi một dòng trong `nhacChoMay`.
2. Hàm 16, giới hạn 2 MB: App đo trên **chuỗi base64** (tệp thô ≤ 1,5 MB; tiếng 25 giây AAC chỉ ~0,4 MB). Khung đo cùng cách hay đo tệp thô?
3. Hàm 16: App hẹn **20 giây** (khung đổi sang caf) → `HET_GIO`, rồi bỏ bản trong kho + gọi hàm 17(id) dọn. Đủ chưa? Khung trả `am_thanh` khác `tqd_tieng_<id>.caf` → App coi là `LOI`.
4. **Kêu đôi khi App đang mở:** tới giờ mà App đang mở, App web (dải nhắc `DaiNhacViec`) VẪN tự phát tiếng `lan` lần trong trang như web. Nếu khung cũng hiện banner + kêu
   `sound` cho nhắc cục bộ khi App ở trước (presentationOptions có sound) thì khách nghe hai lần. Đề nghị: khung KHÔNG kêu sound của nhắc cục bộ khi App đang ở trước
   (App tự phát), hoặc báo lại để App web thôi phát trong trang khi khung v3. App chưa đổi gì phần này.
5. **Micro trong WKWebView:** App ghi bằng `getUserMedia` + `MediaRecorder` ngay trong trang (Safari iOS cho `audio/mp4`). Ngoài `NSMicrophoneUsageDescription` (câu đã duyệt),
   khung cần `WKUIDelegate … requestMediaCapturePermissionFor` trả `.grant` (sau khi iOS đã cho App quyền micro) — nếu không, khách thấy HAI hộp hỏi (iOS + trang). CN 13.12 thử ca này.
6. `lap.giay`: App gửi MỌI nhắc bằng `luc` (việc lặp đã trải thành từng lần, hợp đồng 2.1) nên hiện không dùng `lap`; hàm 4 vẫn nhận `lap.giay` (→ `on.second`) theo hợp đồng.
7. Thứ tự gộp: App KH giữ `cau_noi` = 2 tới khi chat iPhone báo đã gộp IOS-9 + `KHUNG_CAU_NOI = 3`; lần gộp đổi 2 → 3 ở bốn chỗ (mục Cách làm). Gói web `cau_noi: 2` đã chạy đúng với
   khung v3 (dò `cau_noi >= 3`), nên khung v3 có thể lên TestFlight trước khi gói web đổi số.

8. (soát vòng 1) Khung có trả DANH SÁCH tiếng đang có (vd `TQDKhung.dsTieng()` → `{ id: [...] }`) để App đối soát lúc mở? Tệp caf mồ côi (App bỏ bản sau `HET_GIO`
   mà khung vẫn lưu xong muộn, hoặc lần hàm 17 hỏng) làm khung đếm "quá 10 tiếng" lệch với App. Hiện App chỉ dọn bằng hàm 17(id) / 17() — đủ cho thường lệ; nếu thêm hàm thì là v4.
9. (soát vòng 1, ghi cho rõ — App CHẤP NHẬN) Khách chạm thông báo lần 1 → App mở → đồng bộ nhắc (hàm 4 huỷ hết rồi đặt lại) sẽ HUỶ các lần lặp 30 giây còn lại của
   mốc đó (lần 2 / 3 đã qua? — chưa: chúng còn trong tương lai vài chục giây nhưng mốc nhắc của việc đã tới nên `dsNhacMay` không đặt lại). App coi là "khách đã thấy nhắc".

## Phát hiện (không làm trong việc này)
- Câu `bn.nhacGhiChu` "🔔 Nhắc hiện khi bạn đang mở App." trong khung Hẹn giờ nhắc KHÔNG đúng trong App iPhone (iPhone báo cả khi App đóng, từ KH-IOS-WEB-1) — có từ trước,
  cần một câu riêng cho App iPhone (việc nhỏ, giao diện).
- `thu_KHNHAC2` phần Chromium: 4 ca hỏng Y HỆT trên gốc a2c1cd7 (bó `/ham.js` không charset → regex chữ có dấu vỡ trong trang `/trong`) — lỗi của bài thử, không do việc này.
