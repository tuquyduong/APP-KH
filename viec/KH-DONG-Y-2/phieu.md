# KH-DONG-Y-2 — thao tác bị POS chặn vì chưa đồng ý Chính sách → màn đồng ý → tự làm lại đúng thao tác
<!-- Chủ quán chọn A (10.12 18:52, thư THONG_BAO_POS_GUI_APPKH_11122026 dòng DONG-Y-2). Dựng theo hợp đồng TẠM, đối chiếu lại với v50 chính thức (11.12 tối). Máy làm việc dựng sẵn 11.12 trên nhánh `viec/KH-DONG-Y-2` (gốc b5f3f22). -->
## Hợp đồng — v50 chính thức (POS main 96d543b; App chép v52 ở e4e3c47 — thiet_ke/HOP_DONG_API_KH.md "Ghi chú v50")
- 403 `CHUA_DONG_Y` khi khách chưa đồng ý đủ bản bắt buộc (Cài đặt POS `dong_y_bat_buoc` = N, mặc định 0 = TẮT) ở 6 cửa: `POST /don`, `/nhan-diem`, `/nhan-ma-bill`,
  `/qua/:id/doi`, `/gift-card/nhap` (có token — App: màn đồng ý → `POST /toi/dong-y` → làm lại đúng thao tác) và `POST /dang-nhap/xac-minh` (chỉ khách MỚI, mã đúng, SAU `CAN_TEN`,
  `dong_y_chinh_sach` thiếu / < N; chưa tạo khách, mã chưa dùng — gửi lại CÙNG mã kèm số ≥ N là qua).
- Lời `error` ở mọi cửa: "Để tiếp tục, bạn cần đọc và đồng ý Chính sách của quán".
- Trả TRƯỚC mọi kiểm khác, không ghi gì; `/don`: trả TRƯỚC khi xét `khoa_gui` (gửi lại khoá của đơn ĐÃ tạo cũng nhận 403 — ngoại lệ "Luật 4xx": có thể đã có đơn; đồng ý xong
  gửi lại cùng khoá → nhận đúng đơn cũ) và KHÔNG tính vào trần 10 lần / 10 phút. Đổi quà: `ma_bam` chưa dùng.
- Chủ quán (A, 10.12 18:52): App hiện câu POS + mở màn đồng ý; đồng ý xong tự làm lại đúng thao tác (một lần); "Để sau" → thao tác dừng, câu lỗi như thường, KHÔNG thoát phiên.
  Quầy không đổi.

## Mục tiêu
Một chỗ chung (không sửa từng màn): lệnh gọi một trong 5 cửa nhận `CHUA_DONG_Y` → mở màn đồng ý kèm câu POS → chờ khách → đồng ý thì gửi lại ĐÚNG lệnh đó MỘT lần; không đồng ý → ném lỗi gốc.

## Thiết kế
- `src/api.js` › `goi`: cửa POST khớp `CUA_CAN_DONG_Y` (5 cửa) mà lỗi `code === 'CHUA_DONG_Y'` và còn token → `hoiDongY(e)` → `true` và phiên KHÔNG đổi (`doiPhien` + token y như
  lúc gửi) → gọi lại `mot()` với CÙNG `than` (đơn: cùng `khoa_gui` + `tong_da_xem` + `pin`; đổi quà: cùng `ma_bam`) — POS gặp lại khoá thì trả đơn cũ (`trung`), không tạo đơn
  thứ hai. Lần gửi lại vẫn CHUA_DONG_Y → ném thẳng (không hỏi lại). Lỗi khác / cửa khác / GET → không đụng. Lúc khách đọc màn đồng ý không đếm lượt chờ (`demCho` chỉ bọc
  từng lần gửi) → vòng xoay không che màn. Cờ ngầm đọc đồng bộ một lần.
- `src/hoiDongY.js` (mới) — kho nhỏ không React: `hoiDongY(loi)` → Promise<boolean> (đang hỏi thì dùng chung một câu hỏi), `traLoiDongY`, `docHoiDongY`, `ngheHoiDongY`.
- `src/App.jsx`: `useSyncExternalStore(ngheHoiDongY, docHoiDongY)` → `<ManDongY loiPos deSau={traLoiDongY(false)} khiDongY={traLoiDongY(true)} />`, đứng TRƯỚC (và thay) màn mở App;
  `donPhien` (đăng xuất / 401) gọi `traLoiDongY(false)`. "Để sau" ở đây KHÔNG gọi `goKhiDeSau` / `xoaToken` (không thoát phiên).
- `src/components/ManDongY.jsx`: prop `loiPos` (câu POS trên cùng, `role=alert`, data-nd `dy.pos` khi POS gửi lời, `loi.CHUA_DONG_Y` khi không), lớp `dy-tren`; `dungDongY(khiXong)`
  gọi `khiXong` sau `gopToi` + `cuaToi.layMoi()` (màn mở App tự tắt vì `/toi` đã có số mới).
- `src/giaoDien/chinh_sach.css`: `.dy-man.dy-tren{ z-index:97 }` (trên `.sheet` 90, dải báo 95, bảng PIN 96), `.dy-cau`.
- Soát vòng 1 (sửa): Thanh toán — POS trả CHUA_DONG_Y ở lần gửi ĐẦU của đơn MỚI (chắc chưa tạo) → `khiCho` xoá `kh_don_gui` TRƯỚC khi chờ khách (tải lại / tắt App lúc màn đồng ý
  đang mở không kẹt "chưa rõ"); đồng ý → `truocGuiLai` ghi lại ĐÚNG bản ghi đó (cùng `khoa_gui`) ngay trước lần gửi lại; trong lúc chờ đã có bản ghi KHOÁ KHÁC (cửa sổ khác vừa gửi hoặc vừa đặt xong — soát vòng 2) → thôi gửi, không báo lỗi đồng ý: màn vẽ lại theo luồng chặn có sẵn
  (`chanBoiBanGhi` → "chưa rõ" hoặc "Bạn vừa đặt đơn … ở cửa sổ khác", chữ `tt.donKhac.*`).
  Gửi lại đúng đơn cũ (`cu`) và 403 sau một lần chưa rõ (guiDonAnToan chỉ đưa `dongY` ở lần đầu) → GIỮ bản ghi. Lỗi 4xx chỉ xoá bản ghi CỦA chính lần gửi (`conChuaRo`).
  api.js: so cùng KHÁCH (dấu vết `kh_chu` qua `datDauKhach` — App đặt `docChu`) chứ không chỉ cùng token (gia hạn lúc khách đọc màn vẫn gửi lại); lệnh gửi TRƯỚC lúc khách vừa
  đồng ý (`baoDaDongY` / `soLanDongY` ở hoiDongY.js, gọi trong `dungDongY`) mà 403 về muộn → gửi lại thẳng, không mở màn lần hai.
- v50 (đối chiếu hợp đồng chính thức): (a) "Gửi lại đúng đơn này" (`cu`) gặp CHUA_DONG_Y mà khách "Để sau" → GIỮ bản ghi (Luật 4xx: đơn cũ có thể đã có; trước đây nhánh lỗi chung
  xoá bản ghi) — nhánh riêng như `CHUA_MO`. Đơn MỚI (khoá mới, lần gửi đầu) vẫn xoá bản ghi lúc chờ: khoá chưa từng gửi thì không thể có đơn. (b) `xac-minh` (đăng ký khách
  mới) KHÔNG qua màn đồng ý chung (chưa có token): ô đồng ý ở form đăng ký bắt buộc tích mới bấm được Hoàn tất và App đã gửi `dong_y_chinh_sach` = `PHIEN_BAN_CHINH_SACH` →
  chỉ gặp 403 khi N > bản App; gửi lại cùng số là vô ích → KHÔNG tự gửi lại, form hiện câu POS (`buocSauLoiXacMinh` giữ bước "Thông tin của bạn", không coi là hết mã); POS hạ
  / App lên bản thì khách bấm Hoàn tất lại với CÙNG mã là qua. (c) Khoá `data-nd` của câu trên màn đồng ý theo đúng thứ tự `loiTheoCode`: `loiQuay.CHUA_DONG_Y` (chủ quán gõ đè)
  → `dy.pos` (lời POS) → `loi.CHUA_DONG_Y` / `_DK`. (d) `canTuPos.js`: dòng `dong_y_bat_buoc` (co: true, DONG-Y-2). (e) POS giả: lời v50, `xac-minh` khách mới < N → 403.
- Đường lỗi của từng màn không đổi: Thanh toán (`guiDonAnToan`: 403 có code ở lần đầu = "chưa tạo" → xoá `kh_don_gui`, hiện câu), Nhập mã (NhanMa), Đổi quà (HopDoi), Nhận thẻ quà (NhapMaQua).
- Chế độ sửa /admin: không đụng (api.js chặn mọi lệnh ghi trước khi tới POS → không bao giờ có CHUA_DONG_Y).

## Phạm vi
src/api.js, src/hoiDongY.js (mới), src/App.jsx, src/components/ManDongY.jsx, src/giaoDien/chinh_sach.css, src/noiDung/nd/chinhSach.js (mục khoá `dy.pos`), src/pages/ThanhToan.jsx + src/datDon.js (soát vòng 1: bản ghi gửi),
viec/KH-THU-TONG-1/pos_gia.js (`tinh.banBatBuoc`, `tinh.cauDongY`), cong_cu/thu_KHDONGY2.js (mới).

## Nghiệm thu
- A1 mỗi cửa trong 5 cửa: CHUA_DONG_Y → màn đồng ý + câu POS → đồng ý → thao tác tự hoàn tất đúng MỘT lần (2 lượt POS: 403 + gửi lại; `/don` một đơn, cùng `khoa_gui`; đổi quà cùng `ma_bam`).
- A2 "Để sau" → không gửi lại, câu lỗi POS hiện ở màn như lỗi thường, VẪN đăng nhập, ở nguyên màn (Thanh toán: bản ghi gửi xoá, không đơn).
- A3 lỗi khác (400 / 403 khác / 404 / 500) → không mở màn đồng ý, không gửi lại; CHUA_DONG_Y ở cửa ngoài 5 cửa → không hỏi.
- A4 CHUA_DONG_Y lần hai (sau khi đồng ý) → không mở lại, không vòng lặp; `POST /toi/dong-y` một lần.
- A5 phiên đổi trong lúc hỏi (đăng xuất, 401, token khác) → không gửi bằng phiên mới; hai lượt cùng lúc → một màn đồng ý.
- A6 màn đồng ý nổi trên hộp đổi quà / bảng PIN; vòng xoay không che.
- A7 chữ mới có khoá + `data-nd`, sửa được ở /admin: `dy.pos` (mục KHOÁ "Lấy từ POS" — câu POS nguyên văn) ở nhóm màn "Đồng ý chính sách"; chữ dự phòng dùng mục có sẵn
  `loi.CHUA_DONG_Y`. Mục mới tới được ở /admin: Đi tới màn → Chữ của màn này (màn Đăng nhập — nhóm "Đồng ý chính sách" đã gắn ở manNhom) / Tìm chữ "Đồng ý" (thu_KHADMIN2 xanh).
- A9 (soát vòng 1) 403 → màn đồng ý mở → tải lại trang → Thanh toán không báo "chưa rõ", đặt được, POS một đơn; ví + PIN gặp CHUA_DONG_Y → một đơn trừ ví một lần;
  401 lúc đang hỏi → thoát phiên, không gửi lại, không đơn, không bản ghi "chưa rõ".
- A10 (soát vòng 2) hai cửa sổ: cửa sổ 2 đặt xong đơn B lúc cửa sổ 1 còn mở màn đồng ý → cửa sổ 1 đồng ý KHÔNG gửi đơn A, POS một đơn, bản ghi B còn nguyên,
  cửa sổ 1 hiện "Bạn vừa đặt đơn … ở cửa sổ khác" (không hiện lại câu "cần đồng ý").
- A11 (v50) đăng ký khách mới, bản bắt buộc > bản App → form hiện câu POS, không tạo khách, không tự gửi lại, không mở màn đồng ý chung; bản bắt buộc = bản App → bấm lại qua.
  (Ca B12 là bài GIỮ HÀNH VI — App đã làm đúng sẵn, không phải đỏ → xanh; ghi rõ ở KH-DONG-Y-2b.)
- A12 (v50 Luật 4xx) "Gửi lại đúng đơn này" gặp CHUA_DONG_Y → "Để sau" GIỮ bản ghi "chưa rõ"; đồng ý → gửi lại cùng khoá → một đơn.
- A8 bài `cong_cu/thu_KHDONGY2.js` ĐỎ trên gốc, XANH trên nhánh; `--day-du` + cổng ĐẠT.

## Ghi chú (câu hỏi POS 1, 2, 3, 5 đã được v50 trả lời — bỏ khỏi phiếu)
- Chủ quán chỉ gõ `dong_y_bat_buoc` = ĐÚNG số bản chính sách App đang hiện (`PHIEN_BAN_CHINH_SACH`), SAU khi App gộp việc này (v50). Gõ lớn hơn → khách đồng ý xong vẫn bị chặn
  (App không lặp, chỉ hiện câu lỗi).
- "Để sau" ở màn đồng ý của thao tác: App KHÔNG gỡ máy nhận thông báo (khác "Để sau" lúc mở App — quyết định 11.12 KH-MAY-CHUNG).
