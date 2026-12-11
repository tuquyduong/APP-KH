# KH-DONG-Y-2 — thao tác bị POS chặn vì chưa đồng ý Chính sách → màn đồng ý → tự làm lại đúng thao tác
<!-- Chủ quán chọn A (10.12 18:52, thư THONG_BAO_POS_GUI_APPKH_11122026 dòng DONG-Y-2). Hợp đồng TẠM (POS chưa gộp 4/5 cửa; số hợp đồng chốt sau). Máy làm việc dựng sẵn 11.12 trên nhánh `viec/KH-DONG-Y-2` (gốc b5f3f22). -->
## Hợp đồng TẠM (nguyên văn phiếu chat)
- POS trả **403 `{ error, code: 'CHUA_DONG_Y' }`** ở 5 cửa: `POST /don`, `/nhan-diem`, `/nhan-ma-bill`, `POST /qua/:id/doi`, `/gift-card/nhap` khi khách chưa đồng ý bản Chính sách /
  Điều kiện đang áp dụng. `error` = câu giải thích cho khách.
- Chủ quán (A): App hiện câu POS + MỞ màn đồng ý (ManDongY); đồng ý xong App TỰ LÀM LẠI đúng thao tác đó (một lần); "Để sau" / đóng → thao tác dừng, câu lỗi như thường,
  KHÔNG thoát phiên (khác "Để sau" lúc mở App). Quầy không đổi.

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
- A8 bài `cong_cu/thu_KHDONGY2.js` ĐỎ trên gốc, XANH trên nhánh; `--day-du` + cổng ĐẠT.

## Câu hỏi (cần POS xác nhận khi chốt hợp đồng)
1. POS trả CHUA_DONG_Y TRƯỚC khi ghi `khoa_gui` của `POST /don` (và `ma_bam` của `/qua/:id/doi`)? App gửi lại CÙNG khoá — nếu POS đã ghi khoá lúc trả 403 thì lần gửi lại có thể
   nhận `KHOA_GUI_DA_DUNG` (App coi là "chưa rõ", mời xem Lịch sử đơn) thay vì tạo đơn.
2. Số bản bắt buộc POS so với gì? App gửi `phien_ban` = `PHIEN_BAN_CHINH_SACH` (hiện 1). Nếu POS đòi bản cao hơn bản App đang có (vd bật Điều kiện GD chung trước khi App
   phát hành bản 2) thì đồng ý xong POS vẫn chặn — App không lặp, chỉ hiện câu lỗi. Cần POS và App bật cùng một lần gộp (19:30 12.12).
3. Mã trạng thái 403 + `code` đúng tên `CHUA_DONG_Y` ở cả 5 cửa (App chỉ đọc `code`, không đọc mã trạng thái).
4. "Để sau" ở màn đồng ý của thao tác: App KHÔNG gỡ máy nhận thông báo (khác "Để sau" lúc mở App — quyết định 11.12 KH-MAY-CHUNG). POS đã tự không gửi tin cho khách chưa đồng ý.
5. Lượt 403 CHUA_DONG_Y của `POST /don` có tính vào trần 10 lượt / 10 phút của `/don` không? (Một lần bấm = 403 + một lần gửi lại = 2 lượt.)
