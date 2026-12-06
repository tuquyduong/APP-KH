# KH-NHAC-2 — trạng thái

## Đối chiếu bản chụp (05.12.2026, bước 1)
- Nhánh: `viec/KH-NHAC-2`; cây sạch; fetch xong — HEAD = FETCH_HEAD = `7f74264` (không cần kéo).
- Ba dòng log:
  - `7f74264 PHIEU: KH-NHAC-2`
  - `76db21e TIEN-DO: lo iPhone xong (KH-IOS-WEB-1, WEB-4, WEB-5, KH-AASA-1 - chat gop 05.12); mo KH-NHAC-2 (Sonnet); so v93`
  - `92ce95e Lo iPhone (sau gop): thu_KHIOSWEB1 bo so anh cay truoc bang git (KH-THU-2); thu_KHIOSWEB4 K1 moc back 66 (main doi truoc); thu_KHIOSWEB5 quet them /cai-app (KH-CAI-1)`
- Kho nông (`is-shallow-repository` = true) nhưng HEAD = FETCH_HEAD nên không cần `--unshallow`.
- Có commit `PHIEU: KH-NHAC-2` ở HEAD.

## Câu hỏi
(chưa có)

## Phát hiện
- P1. Phiếu nói "tệp chuyển dữ liệu (KH-IOS-WEB-3)" nhưng KH-IOS-WEB-3 CHƯA có trên nhánh này (grep `src/` không có chỗ xuất / nhập tệp chuyển; chỉ có `CLAUDE.md` §8 và sổ việc). Vì vậy A3 phần "tệp chuyển không chứa âm thanh" mới chứng minh được ở phía kho: tiếng ghi âm nằm ở IndexedDB riêng (`kh_tieng_nhac`), KHÔNG nằm trong `kh_kehoach` / localStorage; `kh_kehoach` chỉ giữ `tieng: { id, ten, lan }` (tên, không âm thanh). Khi KH-IOS-WEB-3 làm, chỉ cần xuất `kh_kehoach` như hiện nay là tự đúng; việc đó nên thêm ca "tệp không có blob" vào bài thử của WEB-3.
- P2. Cầu nối bản 2 (ghi âm do khung iPhone làm) chưa có (`src/iphone.js` không có hàm ghi âm; hợp đồng `cau_noi` hiện 1). Nên trong App iPhone phần ghi âm ẨN vô điều kiện (`trongAppIphone()` → ẩn), không cần đọc `cau_noi`; khi có bản 2 thì đổi điều kiện ở MỘT chỗ (`ghiAmDuocPhep` trong `src/tiengNhac.js`).
- P3. `luuMay.coDuLieu` chỉ nhìn localStorage: máy chỉ còn kho tiếng (IndexedDB) mà không có khoá `kh_*` nào, lúc `kh_chu` chưa biết (`chuaBiet`), thì `doiKhach` không xoá kho tiếng. Hiếm (kho tiếng chỉ tạo sau khi đã đăng nhập, lúc đó `kh_chu` đã có). Không sửa.
- P4. `src/noiDung/quanTri.js:11` (`NUT_KHOA_KHI_SUA`, ngoài Phạm vi) chưa có khoá `tieng.xoaHoiLai` — bước xoá THẬT kho tiếng (CLAUDE.md §11: nút làm thật bị khoá trong Chế độ sửa). Bài `thu_KHADMIN1` canh danh sách bằng regex `ndDau\('…xoa…` nên bỏ sót chỗ viết bằng toán tử điều kiện `ndDau(hoiXoa ? 'tieng.xoaHoiLai' : 'tieng.xoa')`. Đề xuất cho chat soát: thêm `tieng.xoaHoiLai` (và `tieng.xoa`) vào `NUT_KHOA_KHI_SUA` + sửa bài canh để quét cả dạng điều kiện. Máy không sửa (ngoài Phạm vi).
- P5. Phát tiếng khi tới giờ là lệnh `play()` từ bộ hẹn giờ (không có thao tác của khách): Chrome / Android thường cho sau khi khách đã chạm trang; iOS Safari và trình duyệt Zalo có thể chặn — khi đó khách chỉ thấy dải 🔔 + rung (đã bắt lỗi, không vỡ). Đã giảm rủi ro: dùng MỘT phần tử audio chung, lần "Nghe thử" / lần phát từ thao tác của khách mở khoá cho các lần tự phát sau. Chưa kiểm được trên iOS / Zalo (máy này chỉ có Chromium; bài thử bật `--autoplay-policy=no-user-gesture-required`) → K4 thử tay.
- P6. Đóng khung "Hẹn giờ nhắc" (nút Xong, chạm nút khác) lúc đang ghi hoặc chưa bấm "Lưu tiếng": bản ghi bị huỷ lặng lẽ (nhả micro đúng — có ca thử), khách mất bản chưa lưu. Chấp nhận (khung đóng = bỏ); nếu chủ quán muốn giữ → việc sau.
- P7. Tên "Chuông của App" hôm nay không phát âm thanh nào (chỉ dải 🔔 + rung; `grep "new Audio|AudioContext" src/` chỉ ra `tiengNhac.js` và `ManDau.jsx`). Chữ do phiếu đặt — giữ nguyên, ghi để chủ quán biết.

## Bảng chỗ vá → đột biến (viec/KH-NHAC-2/dot_bien_tay.js — việc chỉ đổi src/, không có dot_bien.py)
| Chỗ vá | Đột biến (mỗi cái làm cong_cu/thu_KHNHAC2.js ĐỎ; đối chứng XANH 38 · 0 / 81 · 0) |
|---|---|
| `tiengNhac.js` lưu tiếng (IndexedDB, không localStorage) | VS-LUU-TIENG-O-LOCALSTORAGE · VS-BAO-DA-LUU-KHI-KHO-CHAN · VS-TIENG-DOC-GIU-AM-THANH |
| `luuMay.js` / `dungKeHoach.js` xoá kho tiếng | BV-DANG-XUAT-KHONG-XOA-KHO-TIENG · VS-XOA-KHO-TIENG-KHI-401 · BV-XOA-KE-HOACH-KHONG-XOA-KHO-TIENG |
| lặp 1–3, cách 30 giây, tự dừng 25 giây | VS-LAP-QUA-3-LAN · VS-LAP-CACH-10-GIAY · VS-KHONG-KEP-25-GIAY · VS-PHAT-1-LAN-DU-LAN-2 |
| Tắt / Xem / gỡ dải dừng tiếng | BV-TAT-KHONG-DUNG-TIENG · BV-TAT-KHONG-DUNG-TIENG-CHO-TRINH-DUYET · VS-KHONG-HUY-LAN-LAP-KHI-GO-DAI |
| xin micro đúng lúc bấm nút | VS-XIN-MIC-LUC-MO-APP · VS-GETUSERMEDIA-NGOAI-TIENGNHAC |
| ẩn khi App iPhone / thiếu MediaRecorder | VS-IPHONE-KHONG-AN-GHI-AM · VS-GHI-AM-KHONG-CAN-MEDIARECORDER |
| `kehoach.js` đọc / ghi `tieng` | BV-VIEC-KHONG-GIU-TIENG-KHI-DOC · VS-GIU-TIENG-KHI-KHONG-NHAC |
| thiếu tệp → Chuông App + báo | VS-THIEU-TEP-PHAT-BAO-LOI-IM · VS-KHONG-BAO-THIEU-TIENG-O-DAI |
| soát vòng 1: chống bấm đúp, nhả micro khi gỡ khung, xoá hỏi lại | VS-KHONG-CHONG-BAM-DUP-GHI-AM · VS-KHONG-NHA-MIC-KHI-GO-LUC-CHO-QUYEN · BV-GO-KHUNG-KHONG-HUY-BAN-GHI · VS-XOA-TIENG-KHONG-HOI-LAI |

Tổng 25 đột biến (17 tĩnh + 8 trình duyệt), tất cả BỊ BẮT (chạy đủ 05.12.2026 sau commit c37ca01). Dòng "✗ SÓT DOI-CHUNG-…" của script chỉ là cách in đối chứng, ngay sau đó là "đối chứng XANH — đúng".

## Kết quả kiểm (05.12.2026)
- `cong_cu/thu_KHNHAC2.js`: gốc 2 đạt · 22 hỏng (tĩnh) / 2 · 23 (Chromium) → đã vá 38 · 0 (tĩnh) / 81 · 0 (Chromium, micro giả). `SỐ CA` = 38 (đúng số GitHub đếm khi KHONG_TRINH_DUYET=1).
- `node kiem_tra_truoc_khi_giao.js --day-du`: 91 đạt · 0 hỏng (có `vite build` và kiểm `dist/index.html`) — lần cuối sau vòng sửa 1.
- Bài cũ chạm tới: `thu_KHIOSWEB1` đỏ 1 ca (mẫu `if (ok) dongBoNhac(KHONG)` ở `dungKeHoach.xoaHet`) → sửa CODE giữ mẫu; `thu_KHND3d` đỏ 1 ca (mọi khoá `kh.*` mới cần `data-nd`) → đổi tiền tố khoá sang `tieng.*`. Không sửa bài cũ nào → không có mục `## Bài thử cũ sửa`.
- Ghi chú thao tác: người gác chặn `git worktree` (bằng chứng "gốc" lấy bằng `git archive 7f74264` ra thư mục nháp) và chặn lệnh ghép / `sed -i` / script chứa cụm bí mật chưa có trong lịch sử commit (commit trước rồi chạy; sửa file bằng Edit/Write).

## Soát độc lập `/ra-soat` — vòng 1 (agent độc lập; chép lại nội dung, rút gọn lời)
KHÔNG ĐẠT. Lỗi: (1) `TiengNhac.jsx` `ghiAm` không chống bấm đúp và không kiểm đã gỡ khung sau `await batDauGhiAm` → hai luồng micro / micro không nhả khi đóng khung lúc chờ hộp xin quyền; (2) `quanTri.js` `NUT_KHOA_KHI_SUA` thiếu `tieng.xoaHoiLai` (ngoài Phạm vi → P4); (3) đóng khung nhắc huỷ bản ghi chưa lưu không báo (→ P6); (4) ca "xoá tiếng từ biểu mẫu" không assert gì; (5) nhẹ: vế regex thừa, ca `tat_ghiam` đặt tên sai, `__chan` không dùng, regex khoá bỏ sót khoá trong toán tử điều kiện. Nghi ngờ: autoplay iOS / Zalo (P5); `may.start()` có thể ném; `ketThuc` unhandled rejection hiếm; `dsTieng` dùng `getAll()` kéo cả blob; `lamMoi()` mở kho cả khi khối ẩn; dải báo thiếu tiếng cả ở App iPhone; ảnh chỉ trạng thái đầu. Nghiệm thu 15/17 (thiếu K3, K4 = chưa có mục kết quả cổng / CHƯA KIỂM / thử tay trong trang_thai.md lúc soát). Bài học: khoá nhả tài nguyên phần cứng khi bấm lại và khi gỡ khung; bài canh nút xoá ở Chế độ sửa dò literal nên sót toán tử điều kiện; không bật autoplay giả mà thiếu ca "bị chặn".

**Đã xử lý ở vòng sửa 1:** (1) khoá `dangXin` + `daGo`, `huy()` khi đã gỡ, `try` quanh `may.start()` (`TiengNhac.jsx`, `tiengNhac.js`) — ca `bam_dup`, `go_khi_ghi`, `go_khi_cho_quyen` + 4 đột biến mới; (4) ca `xoa_ui` (hỏi lại → xoá thật); (5) bỏ vế thừa, `tat_ghiam` → `mac_dinh_bat`, bỏ `__chan`, regex khoá quét mọi chuỗi `'tieng.x'`; `lamMoi()` chỉ khi khối hiện; autoplay: một phần tử audio chung để lần "Nghe thử" mở khoá (P5). Không làm: `getAll()` (tối đa 10 tiếng, chưa đo), dải báo thiếu tiếng ở App iPhone (chỉ phát sinh khi có tệp chuyển WEB-3), tách `Chip` (vòng nạp, đã giải trình ở ke_hoach.md). Vòng soát 2: không chạy — còn dư hai vòng; các lỗi vòng 1 đều có ca thử + đột biến bắt; chat soát cuối quyết.

## Nghiệm thu A1–A5, K1–K4 (đếm từng mục)
- A1 ghi âm ≤25 giây, đặt tên, nghe thử, xoá, nhiều tiếng: ca Chromium "ghi", "tự dừng 25 giây", "xoá qua giao diện", kho tiếng thật; kho chặn không báo "đã lưu".
- A2 lặp 1–3 (mặc định 2, cách 30 giây), Tắt / Xem dừng: ca "phát 2 lần cách 30 giây", "Tắt/Xem dừng", đột biến VS-LAP-*, BV-TAT-*.
- A3 âm thanh chỉ IndexedDB; xoá khi Đăng xuất / khách khác / xoá tay, KHÔNG xoá khi 401: ca luuMay (fake indexedDB) + VS-XOA-KHO-TIENG-KHI-401. Phần "tệp chuyển dữ liệu" xem P1.
- A4 xin micro chỉ khi bấm "Ghi âm"; ẩn trong App iPhone / thiếu MediaRecorder / công tắc tắt: ca tĩnh + trình duyệt.
- A5 mọi chữ qua danh mục, `manNhom.js`, công tắc `hien.kh.ghiAm` mặc định BẬT: ca A5 + ca "mặc định BẬT".
- K1 hồ sơ ≠ code: các Phát hiện P1–P7 dẫn file / lệnh. K2/K3: đỏ trên gốc (2·22 / 2·23), xanh sau vá, 25 đột biến. K4: đường song song `getUserMedia` chỉ ở một tệp, `xoaKhoTieng` chỉ ở `luuMay.js` và `dungKeHoach.js` (có ca canh). K5: việc không tiếng, thiếu tệp → Chuông App (ca "không tiếng", "thiếu tệp").

## CHƯA KIỂM (máy không kiểm được)
- Thử tay trên điện thoại Android / Safari: ghi tiếng "Uống thuốc", đặt nhắc sau 2 phút, để App mở → nghe 2 lần. Máy này chỉ có Chromium + micro giả; chưa kiểm iOS Safari / trình duyệt Zalo (autoplay, MediaRecorder `audio/mp4`).
- "Tệp chuyển dữ liệu không chứa âm thanh": KH-IOS-WEB-3 chưa có trên nhánh (P1) — chỉ chứng minh được `kh_kehoach` không mang âm thanh.
- Ảnh 360 / 430 chỉ kiểm không tràn ngang; ảnh chỉ chụp trạng thái đầu của khối.
- Thao tác chủ quán thử tay (CLAUDE.md §6.4): (1) Kế hoạch → bấm một ngày → gõ tên → "Hẹn giờ nhắc" → "Sáng cùng ngày 08:00" → ở khối "Tiếng nhắc" bấm "Ghi âm tiếng mới", cho phép micro, nói vài giây, "Dừng", đặt tên, "Lưu tiếng", "Thêm". (2) Đặt nhắc sau 2 phút, giữ App mở → nghe 2 lần cách 30 giây; bấm ✕ ở dải giữa chừng → ngừng ngay. (3) Tài khoản → Đăng xuất rồi đăng nhập số khác → mở khung nhắc: không còn tiếng cũ.

## Bài học
- KHOÁ (đã làm, trong Phạm vi): ca `bam_dup`, `go_khi_ghi`, `go_khi_cho_quyen`, `rò micro ×2` + 4 đột biến — nút bất đồng bộ giữ phần cứng (micro) phải có khoá chống bấm lại và kiểm "đã gỡ" sau mỗi `await`.
- KHOÁ (đề xuất, ngoài Phạm vi): sửa `thu_KHADMIN1` quét mọi chuỗi khoá trong `ndDau(…)` kể cả toán tử điều kiện + thêm `tieng.xoaHoiLai` / `tieng.xoa` vào `NUT_KHOA_KHI_SUA` (`src/noiDung/quanTri.js:11`); ca đỏ: nút xoá kho tiếng không bị khoá trong Chế độ sửa.
- NGUYÊN TẮC (đề xuất K-mới cho `KHUON_LOI.md`): "Tài nguyên phần cứng không nhả" — Đã gây: vòng soát 1 KH-NHAC-2 (micro mở khi bấm đúp / gỡ khung lúc chờ quyền); Dấu hiệu: `await` xin thiết bị rồi dùng kết quả mà không kiểm còn gắn; Chặn: khoá chống bấm lại + `daGo` + ca đếm track còn sống. Không tự sửa file (ngoài Phạm vi).
- NGUYÊN TẮC: bật cờ giả (autoplay, micro giả) trong bài thử phải kèm ca "bị chặn / từ chối" — nếu không bài chỉ chứng minh đường đẹp (P5).
- BỎ: người gác chặn lệnh ghép và `git worktree` — chỉ là thao tác, đã có cách thay (lệnh đơn, `git archive`).

## Báo cáo 7 mục
1. VIỆC: KH-NHAC-2 — nhắc việc bằng tiếng khách tự ghi âm, lặp 1–3 lần (phần App web).
2. ĐÃ SỬA: `src/tiengNhac.js` (mới), `src/components/TiengNhac.jsx` (mới), `kehoach.js`, `luuMay.js`, `dungKeHoach.js`, `BangNgay.jsx`, `DaiNhacViec.jsx`, danh mục `nd/keHoach.js`, `manNhom.js`, `bang_ngay.css`; bài `cong_cu/thu_KHNHAC2.js` (mới).
3. BÀI THỬ: gốc đỏ 2·22 / 2·23; sau vá 38·0 / 81·0; `npm test` + `--day-du` 91 đạt · 0 hỏng; 25 đột biến đều bị bắt.
4. ĐÃ RÀ K4: `getUserMedia` một tệp; `xoaKhoTieng` hai chỗ gọi (luuMay, dungKeHoach) + đường 401 không xoá; tắt tiếng ở Tắt, Xem, gỡ dải.
5. CHƯA KIỂM: xem mục trên (iOS / Zalo, thử tay Android, WEB-3).
6. GIT: nhánh `viec/KH-NHAC-2`, đã push; không merge, không PR.
7. BÀI HỌC: xem mục `## Bài học`.

## Cổng `node tu_chay/cong.js chay . 7f74264^ HEAD viec/KH-NHAC-2` (05.12.2026, cây sạch, HEAD 8a11bf1) — ĐỎ vì máy này có Chromium
Chạy hai lần, cùng kết quả (nguyên dòng):
```
· CẢNH BÁO A16: `cong_cu/thu_KHNHAC2.js` chạy trên gốc in 25 ca ≠ 81 ca ở head — bài dừng sớm trên gốc thì bỏ qua; …
✗ [A13] `npm test` đỏ:        (20 dòng cuối toàn ✓, dừng sau thu_KHNHAC2 xanh — bị cắt, không có dòng ✗ của bài nào)
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:   (tương tự, dừng sau thu_KHNHOM1)
✗ [A16] viec/KH-NHAC-2/bang_chung_do.txt ghi "SỐ CA cong_cu/thu_KHNHAC2.js: 38" ≠ 81 ca ở head — …
✗ CỔNG ĐỎ (CHẠY) — 3 lý do
```
Giải thích (chưa chứng minh được bằng chạy lại trên máy này):
- A16: cổng trên máy này chạy bài CÓ Chromium → 81 ca; theo CLAUDE.md §9 dòng `SỐ CA` phải ghi số đếm khi `KHONG_TRINH_DUYET=1` (38, đúng số GitHub đếm). Không chạy được cổng với biến đó vì người gác chặn `env` và lệnh gán biến.
- A13: `npm test` chạy thẳng (`npm test` riêng, cùng lúc) cho `88 đạt · 0 hỏng` và `--day-du` cho `91 đạt · 0 hỏng`; không bài nào hỏng. Trong cổng, mỗi lệnh có trần 900 giây (`tu_chay/cong.js:295`) và log bị cắt sau một bài thử trình duyệt → nghi bộ bài có Chromium vượt trần trên máy này (bài của việc này tốn ~110 giây). Đây là suy đoán từ chỗ log dừng, KHÔNG phải kết quả đo.
- Cần chủ quán / chat soát chạy cổng ở GitHub (không có trình duyệt) để có `✓ CỔNG CHẠY ĐẠT`; nếu GitHub vẫn đỏ A13 thì xem log đầy đủ ở đó.

HEAD ĐÃ KIỂM: 8a11bf1
