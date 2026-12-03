# KH-CAI-1 — trạng thái

## Bản chụp lúc mở phiên (bước 1)
- Nhánh: `viec/KH-CAI-1` · HEAD `57bee30` · FETCH_HEAD `57bee30` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `57bee30 PHIEU: KH-CAI-1`
  - `0393fdd TIEN-DO: mo lan A (chu quan 03.12 13:02, thu POS 03122026): KH-CAI-1 + KH-THU-2 + KH-CHU-MA-1 + KH-SUA-2 (Sonnet), KH-UI-4 (Opus); quyet dinh 03.12`
  - `c9bcaf1 TIEN-DO: mo KH-IOS-WEB-4 (Sonnet: chua vung tai tho phia tren trong App iPhone - bien CSS --an-tren, web khong doi; gop toi CN 06.12 cung WEB-1); quyet dinh 03.12`
- Có commit `PHIEU: KH-CAI-1` trong lịch sử: có (`57bee30`, đồng thời là mốc của cổng).

## Gắn manNhom khi gộp
`src/noiDung/manNhom.js` CHƯA có ở main (KH-ADMIN-2 chưa gộp). Khi gộp, chat gắn nhóm danh mục `Cài App` (khoá `cai.*`, `hien.cai.*`, `tieuDe.caiapp` ở `src/noiDung/nd/caiApp.js`) vào BA tuyến:
- `/` (Trang chủ) — dải mời: `hien.cai.dai`, `cai.dai.*`, và các bảng hướng dẫn (`cai.ios.*`, `cai.and.*`, `cai.nho.*`, `cai.appStore`) mở từ dải;
- `/taikhoan` (Tài khoản) — dòng: `hien.cai.taiKhoan`, `cai.tk.*`, cùng các bảng hướng dẫn mở từ dòng.
- `/cai-app` (trang quét mã QR) — `cai.trang.*` (+ `tieuDe.caiapp`), cùng các bảng hướng dẫn mở từ trang.
Mục "Tìm chữ" của /admin tìm toàn danh mục nên tới được cả khi chưa gắn tuyến.

## Câu hỏi

## Phát hiện
- (Ngoài phạm vi, không sửa) iPad dùng Chrome / Firefox / Edge ở chế độ "xem bản máy tính": UA giả Mac, không có `CriOS` → `loaiMay` coi là `ios-safari` (bảng 5 bước của Safari, hoặc đi thẳng App Store nếu có link). Không phân biệt được từ UA; chấp nhận.
- Android đã cài App nhưng mở lại bằng tab trình duyệt: Chrome không bắn `beforeinstallprompt` nữa → khách vẫn thấy dải `android-khac` (bấm ra bảng hướng dẫn); mở từ biểu tượng thì `da-cai`. Chấp nhận.
- Sự kiện `beforeinstallprompt` bắn TRƯỚC khi JS của trang chạy (rất hiếm) thì mất; `batDauNghe()` ở `main.jsx` chỉ bắt được từ lúc gói JS chạy. Muốn bắt sớm hơn phải thêm script nội tuyến ở `index.html` (Cấm sửa ở phiếu này).
- Trang `/cai-app` vẫn có thanh tab dưới (vỏ App chung, `App.jsx` chỉ cho gắn một dòng) — mẫu cảnh 6 vẽ không thanh tab. Nếu chủ quán muốn ẩn thanh tab riêng cho trang này: việc sau, sửa `App.jsx`.
