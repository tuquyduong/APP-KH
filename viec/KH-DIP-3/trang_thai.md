# KH-DIP-3 — trạng thái
- 21 dịp có sẵn tự mặc đúng ngày; dịp chủ quán tự thêm luôn thắng dịp có sẵn (`chonAo`). 23 tháng Chạp là áo Ông Táo, từ 24 là áo Tết. 2/9 trùng Vu Lan (2028, 2031) thì hiện 2/9.
- Ngày sale mặc định TẮT. Hồ Gươm cho Tết Dương lịch mặc định TẮT (chủ quán đang chọn).
- `public/dip-le.json` cho màn khách ở quầy, hết hạn cuối 2029: chạy lại `node cong_cu/tao_lich_dip.js`.

## Bài có trình duyệt trên cả kho
- 174 bài: đỏ do việc này đã sửa hết. Còn đỏ sẵn trên main 38e7793b, không thuộc việc này: thu_KHCT1 (5), thu_KHUI4 A3 (2), thu_KHVC2 ca nhan-ma (1).

## Soát độc lập lượt 1 — KHÔNG ĐẠT → đã sửa
- Dịp tự thêm bị dịp có sẵn đè; lời chúc chạm hình ở máy thấp; lặp vô hạn năm 2054; màn mở của áo mới chạy nhanh; nút ✎ ở banner sửa nhầm mục (nay `<picture>` + khoá của dịp); điện thoại nhỏ xoay ngang; ca A2 lỏng.
- Để lại: chưa "mặc thử" được dịp có sẵn ngoài ngày ở /admin; "Chữ của màn này" dài thêm khoảng 230 dòng (tách nhóm cần sửa manNhom.js, tệp của chat App KH). Dấu ✦ của Google trên ảnh giữ có chủ ý.
- Chưa kiểm được: Safari / iPhone / Zalo thật.

## Soát độc lập lượt 2 — KHÔNG ĐẠT → đã sửa
- Lớp phủ banner trên iPhone cũ (dùng `@supports`); máy tính bảng dọc và máy gập (hình neo mép trên, thêm 540×720, 768×1024 vào E2); trả mốc màn ngang về 600 px (máy rất nhỏ xoay ngang vẫn cắt logo như trước, để lại); "Xen kẽ từng ngày" chạy cả với dịp có sẵn (A11).
- Máy tính bảng dọc: phần dưới hình bị cắt (Trung thu chỉ thấy đầu các em bé), chữ không còn đè hình.

## Soát độc lập lượt 3 — ĐẠT
- Đã sửa câu chữ "Không xen kẽ" theo góp ý. Để lại: ba dịp cùng trùng mà chọn xen kẽ thì chia ngày không đều.
- `--day-du` 201 đạt · 0 hỏng; Chromium thu_KHDIP3 220 đạt · 0 hỏng.

HEAD ĐÃ KIỂM: 7fdd027b75d48f12a3bfad5de9ae57e51a904c1e

## 28.12.2026 13:40 — Hồ Gươm + ghép main mới
- Chủ quán 28.12 13:10 (nhắn ở chat POS, thư `THONG_BAO_POS_GUI_AODIPLE_APPKH_28122026_HOGUOM.md`) chọn Hồ Gươm cho Tết Dương lịch: `dip.duongLich.hoGuom` mặc định bật; tắt ở /admin thì về đỏ son. `public/dip-le.json`: mục `duongLich` nay là Hồ Gươm, vẻ đỏ son nằm ở `do_son`.
- Ghép main `b95ae034` (KH-DAUMAN-1, KH-HEN-1), không vướng. Sửa thêm: ô chọn "Khi trùng ngày" làm bảng sửa dịp tràn ngang ở 390 px (KHDIPLE G4 đỏ).
- `--day-du` 204 đạt · 0 hỏng; Chromium: KHDIP3 220/0, KHDIPLE 137/0, KHTET1 42/0.

HEAD ĐÃ KIỂM: 0090ec1a53ff8ea4958d323332d78baa279e04f5

## 28.12.2026 17:20 — App KH ghép main `1fe32355` (combo) để gộp
- Chủ quán 28.12 17:04: "Ok đưa hồ gươm lên". Dò từng ngày 28/12 → 05/02 trên App: áo Hồ Gươm 30/12 → 02/01, 03/01 → 28/01 ngày thường, 29/01 Ông Táo, 31/01 Tết.
- Phần đổi sau soát lượt 3 (`0090ec1a`: công tắc Hồ Gươm, tệp lịch, một dòng CSS) do chat App KH đọc lại, không phải người viết: đạt.
- `--day-du` 205 đạt · 0 hỏng; Chromium: KHDIP3 220/0, KHDIPLE 137/0, KHTET1 42/0, KHCOMBO1 45/0, KHGD1 211/0. Xem bằng mắt màn mở, Trang chủ, Menu, combo, Ưu đãi (390) và Trang chủ 1280.
- Chưa kiểm: iPhone, Zalo thật.

HEAD ĐÃ KIỂM: 4b13ef4b15fd59235c07bb1702dac44200c36d4a
