# KH-IOS-WEB-1 — App web chạy đúng trong khung App iPhone: `src/iphone.js` theo hợp đồng cầu nối v1, nhắc việc trên máy, link ngoài, không sw / không /admin trong khung

<!-- Chat App KH soạn 01.12.2026 tối. **Sonnet**, KHÔNG chờ duyệt kế hoạch. Máy làm 02–03.12; **GỘP tối CN 06.12 sau giờ đóng cửa** (cùng POS XOA-TK-1) — KHÔNG gộp trước.
     Chủ quán chốt "1a 2a 3a" thư `thiet_ke/trao_doi/TRA_LOI_APPKH_IOS_01122026.md`. HỢP ĐỒNG: `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` v1 (chủ = App KH; máy KHÔNG sửa `thiet_ke/**`).
     Bộ kiểm K12 / K12b đã có trong `kiem_tra_truoc_khi_giao.js` (commit chat mở việc): chữ khung chỉ ở `src/iphone.js`; `iphone.js` chỉ gọi đúng cặp plugin.hàm / sự kiện của khối
     `HOP_DONG_CAU_NOI_MAY_DOC`, viết thẳng `Plugins.<Ten>.<ham>(` (không `Plugins[...]`, không gán Plugins cho biến); `CAU_NOI_PHIEN_BAN` = `public/cau_noi.json` = hợp đồng.
     Mẫu cách viết qua K12: `viec/KH-IOS-WEB-1/iphone_mau.js` (chỉ là mẫu thử bộ kiểm — viết bản thật theo hợp đồng).
     Song song KH-GD-1 (giao diện) và KH-MUA-3 (địa chỉ giao): Phạm vi dưới KHÔNG chứa tệp của hai việc đó. Đọc CLAUDE.md §4, §5, §8, §11 + hợp đồng (đủ mục 0–5). -->

## Vì sao
Kho iPhone (`tuquyduong/APP-KH-IOS`) bọc App web main bằng Capacitor, nộp Apple T2 07.12. App web phải biết mình đang trong khung để: báo gói web chạy tốt (khung tự quay về
gói trước nếu không), nhắc việc thật trên điện thoại (giá trị riêng của App — luật 4.2 của Apple), mở link ngoài đúng cách, không đăng ký service worker, ẩn khu quản trị.
**Ngoài khung (Safari, Chrome, Zalo, máy tính) App web phải Y HỆT hôm nay** — khách web không thấy gì đổi.

## Nghiệm thu

### A. `src/iphone.js` — chỗ DUY NHẤT nói chuyện với khung
- A1 Đủ hàm 1–8 + 13 của hợp đồng v1, đúng tên / tham số / trả về / mã lỗi (mục 2, 2.1, 2.2, 3); `CAU_NOI_PHIEN_BAN = 1`; `public/cau_noi.json` = `{ "cau_noi": 1 }`.
- A2 `trongAppIphone()` đúng công thức hợp đồng mục 0.3. Ngoài khung: mọi hàm trả `{ bo_qua: true }` ngay, hàm nghe trả hàm gỡ rỗng, không ném lỗi.
- A3 Trong khung: mọi lời gọi plugin bọc try/catch → `{ loi: '<MÃ>' }`; thiếu plugin → `KHONG_CO_PLUGIN`. `layViTri()` đúng 2.2 (kiểm quyền → xin MỘT lần → lấy; `denied` → `TU_CHOI`
  ngay; hẹn giờ riêng 16 s → `HET_GIO`; định vị cả máy tắt → `KHONG_HO_TRO`). Chuỗi lỗi plugin chưa biết chắc → đọc mềm (cả `code` lẫn `message`), ghi rõ trong `trang_thai.md`.
- A4 `moNgoai(url)` chỉ nhận `tel:` `mailto:` `https:` `zalo:`; khác → `URL_LA`.
- A5 `batDauKhung({ moDuong })` (MỘT hàm App gọi lúc khởi động): trong khung — (1) nghe `khiMoTuLink` + `khiChamNhac` → `moDuong(duong_dan)` (chỉ đường bắt đầu `/`, không `//`);
  (2) MỘT bộ nghe bấm chung (`document`, pha capture) cho `<a href>` có `tel:` / `mailto:` / `zalo:` / `https:` khác máy chủ App và khác `tuquyduong.com` → `preventDefault` + `moNgoai`
  (không sửa từng nút gọi điện / Zalo / bản đồ rải ở các màn). Ngoài khung: không làm gì.

### B. App dùng khung (chỉ khi `trongAppIphone()`)
- B1 `src/App.jsx`: gọi `batDauKhung` một lần; `baoGoiSanSang()` ĐÚNG MỘT lần sau lần vẽ đầu thành công (không chờ màn mở tắt); `khiQuayLaiApp(dangMo)` → cùng hàm làm mới đang dùng
  cho `visibilitychange` (không nhân đôi làm mới khi cả hai cùng bắn — gom trong 1 giây).
- B2 `src/dangKySW.js`: trong khung KHÔNG đăng ký `sw.js` (và nếu đã có bản đăng ký cũ của gói → gỡ). Ngoài khung giữ nguyên.
- B3 Khu quản trị: trong khung `/admin` (và mọi lối vào chế độ sửa) không mở — về Trang chủ. Ngoài khung y hệt hôm nay.
- B4 Tài khoản (`src/pages/TaiKhoan.jsx`): trong khung, cuối trang một dòng nhỏ "Phiên bản App <phien_ban_app> · <7 ký tự ma_goi_web>" (từ `thongTinKhung()`; lỗi → ẩn dòng).

### C. Nhắc việc trên điện thoại (hàm 3–5)
- C1 Hàm thuần `dsNhacMay(keHoach, bayGio)` ở tệp mới `src/nhacMay.js`: đọc bản Kế hoạch trên máy qua các hàm SẴN CÓ của `src/kehoach.js` / `src/kehoachLap.js` (việc có `nhac`,
  thuốc chưa uống theo giờ, hạn xe, sinh nhật / ngày giỗ người thân, dịp văn khấn đang bật nhắc) → danh sách `{ id, tieu_de, noi_dung, luc | lap, duong_dan }` đúng hợp đồng 2.1:
  `id` số nguyên ổn định từ khoá việc; chữ từ danh mục nội dung (dùng lại chữ nhắc đang có ở màn Kế hoạch); ≤ 60 nhắc GẦN NHẤT tính từ `bayGio`; không nhắc trong quá khứ;
  `duong_dan` mở đúng màn (Kế hoạch / ngày đó). Không tự đặt luật nhắc mới — khớp đúng những gì màn Kế hoạch đang hiện là "có nhắc".
- C2 Đồng bộ: `dongBoNhacMay(dsNhacMay(...))` khi mở App (đã có quyền), khi khách quay lại App, sau mỗi lần LƯU Kế hoạch (MỘT chỗ — nơi bản Kế hoạch được ghi, vd `src/components/
  dungKeHoach.js`; không vá từng màn), và `dongBoNhacMay([])` khi không còn khách đăng nhập / khách khác đăng nhập (theo trạng thái khách ở `App.jsx` — KHÔNG sửa `luuMay.js`).
- C3 Quyền: màn Kế hoạch (`src/pages/KeHoach.jsx`), CHỈ trong khung, khi có ≥ 1 việc có nhắc và `quyenNhacMay()` = `chua_hoi` → dải nhỏ "Nhắc trên điện thoại" + nút "Bật" →
  `xinQuyenNhacMay()` → được thì đồng bộ ngay; `tu_choi` → một dòng hướng dẫn mở Cài đặt › Tứ Quý Đường › Thông báo (không hỏi lại). `cho_phep` → không hiện dải.
- C4 Chữ mới vào danh mục RIÊNG `src/noiDung/nd/iphone.js` (+ khai ở `src/noiDung/nd/index.js`) — KHÔNG sửa `nd/taiKhoan.js` / `nd/keHoach.js` (đụng việc khác). §11: mọi chữ / dải mới
  sửa được ở /admin (trên web).

### D. Kiểm
- D1 Bài MỚI `cong_cu/thu_KHIOSWEB1.js` (chạy cả `KHONG_TRINH_DUYET=1`; POS giả; khuôn `thu_KHGD1.js` / `thu_KHMK1.js`): ca thuần `iphone.js` với `window.Capacitor` GIẢ (đúng /
  ném lỗi / thiếu plugin / treo → HET_GIO / denied → TU_CHOI / URL_LA) + ngoài khung `{ bo_qua: true }` mọi hàm; ca thuần `dsNhacMay` (≤ 60, id ổn định, không quá khứ, đủ các loại
  nhắc, khớp màn Kế hoạch); Chromium có `window.Capacitor` giả (addInitScript, ghi lại mọi lời gọi plugin): gọi `goiSanSang` đúng 1 lần, không đăng ký sw, `/admin` về Trang chủ,
  bấm nút gọi điện / Zalo → `AppLauncher.openUrl` (không điều hướng trong trang), sự kiện `appUrlOpen` `https://tuquyduong.com/mathanhvien` → màn Mã thành viên, host lạ → bỏ qua,
  Kế hoạch có nhắc → `schedule` đúng danh sách, đăng xuất → huỷ hết, dải quyền C3; Chromium KHÔNG có Capacitor: mọi màn chính y hệt (ảnh trước / sau giống từng điểm ảnh trừ
  hiệu ứng đang chạy) + sw vẫn đăng ký như cũ (bản dựng). Đỏ trên gốc.
- D2 Đột biến tay (`viec/KH-IOS-WEB-1/dot_bien_tay.js`) ≥ 8, mỗi cái ĐỎ: `trongAppIphone` dò user-agent · ngoài khung ném lỗi · `goiSanSang` gọi 2 lần · bỏ hẹn giờ 16 s · nhắc > 60 ·
  không huỷ nhắc khi đăng xuất · bộ nghe bấm chặn cả link tuquyduong.com · đăng ký sw trong khung · `/admin` mở trong khung. (K12 / K12b chat đã thử 11 kiểu — không cần lặp.)
- D3 `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`) ĐẠT; K12 / K12b xanh; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>` trước `/ra-soat`.
- D4 Bài cũ chỉ đổi PHẦN TRÌNH DUYỆT (xanh trên gốc khi không trình duyệt) → máy ghi `## Câu hỏi` xin chủ quán thêm `## Bài thử cũ sửa` (đừng tự thêm ca để cổng đổi màu).
- D5 **Sau khi KH-MUA-3 gộp** (chat gộp main mới vào nhánh này trước tối 06.12): nối nút "Lấy địa chỉ giao hàng bằng vị trí của tôi" của MUA-3 — trong khung gọi `layViTri()` thay
  `navigator.geolocation`, cùng xử lý kết quả / lỗi. Chat sẽ ghi câu "làm D5" vào máy khi tới lúc; trước đó máy dừng ở D3.

## Phạm vi
- viec/KH-IOS-WEB-1/**
- src/iphone.js
- src/nhacMay.js
- public/cau_noi.json
- src/App.jsx
- src/dangKySW.js
- src/pages/TaiKhoan.jsx
- src/pages/KeHoach.jsx
- src/pages/QuanTri.jsx
- src/components/dungKeHoach.js
- src/kehoach.js
- src/kehoachLap.js
- src/noiDung/nd/iphone.js
- src/noiDung/nd/index.js
- cong_cu/thu_KHIOSWEB1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~220 dòng app (`iphone.js` ~110, `nhacMay.js` ~60, nối ~50) + ~400 dòng thử. **Phương án đơn giản nhất đã xét:** một tệp cầu nối + một hàm thuần lịch nhắc + MỘT bộ nghe bấm chung
cho link ngoài + MỘT chỗ đồng bộ nhắc (không vá từng màn / từng nút). Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không — KHÔNG cài `@capacitor/*` (khung tiêm `window.Capacitor`; K6 + K12 chặn).

## Cấm
- KHÔNG sửa tệp của KH-GD-1 / KH-MUA-3: `src/main.jsx`, `src/luuMay.js`, `src/luongDangNhap.js`, `src/giaHang.js`, `src/giaoHang.js`, `src/pages/DangNhap.jsx`, `src/pages/MatKhauPin.jsx`,
  `src/pages/Menu.jsx`, `src/pages/ThanhToan.jsx`, `src/pages/TheoDoiDon.jsx`, `src/components/TheHoiVien.jsx`, `src/components/KhoiGiao.jsx`, `src/giaoDien/**`, `src/noiDung/nd/taiKhoan.js`,
  `src/noiDung/nd/menu.js`, `src/noiDung/nd/theHang.js`, `src/noiDung/nd/giaoHang.js`, `src/noiDung/nd/donHang.js`, `src/noiDung/nd/keHoach.js`, `src/kiemKhop/**`.
  CSS mới (nếu thật cần cho dải C3) → dùng lớp có sẵn; không thêm tệp CSS.
- KHÔNG sửa `src/api.js` (không cửa mạng mới — K1), `thiet_ke/**`, `kiem_tra_truoc_khi_giao.js`, `CHECKLIST_CODE.md`, `tu_chay/**`, `public/sw.js`, `public/manifest.webmanifest`.
- KHÔNG làm: xoá tài khoản / chính sách / hỗ trợ / tệp `apple-app-site-association` (KH-IOS-WEB-2, chờ POS), thông báo đẩy / thẻ Ví (KH-TB-WEB, cầu nối v2), chuyển dữ liệu (KH-IOS-WEB-3),
  nút GPS (KH-MUA-3 — chỉ D5 nối sau). Không gọi hàm 9–12 (K12b chặn).
- Chỉ push `git push -u origin viec/KH-IOS-WEB-1`. Không đụng `main`, không merge, không tạo PR.
